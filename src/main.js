import { createClient } from '@supabase/supabase-js';
import { mount } from './dc.js';
import { rollYear } from './years.js';
import template from './template.html?raw';
import { fromRows, startSync } from './sync.js';
import './app.css';

const URL = import.meta.env.VITE_SUPABASE_URL, KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const app = document.getElementById('app');

function screen(html) { app.innerHTML = '<div class="gate"><div class="card"><div class="brand">Sales tracker</div>' + html + '</div></div>'; }
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

if (!URL || !KEY) {
  screen('<h1>Not connected yet</h1><p>Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> (see README), then reload.</p>');
} else {
  const supabase = createClient(URL, KEY);
  let started = false;

  const showLogin = (msg, mode = 'in') => {
    const up = mode === 'up';
    screen('<h1>' + (up ? 'Set your password' : 'Sign in') + '</h1><p>' + (up ? 'First time here? Use the work email your manager added, and choose a password (8+ characters).' : 'Use your work email and password.') + '</p>' +
      '<form id="f"><label for="em">Work email</label><input id="em" type="email" required autocomplete="email" placeholder="you@company.com">' +
      '<label for="pw">Password</label><input id="pw" type="password" required minlength="8" autocomplete="' + (up ? 'new-password' : 'current-password') + '">' +
      (up ? '<label for="pw2">Confirm password</label><input id="pw2" type="password" required minlength="8" autocomplete="new-password">' : '') +
      '<button type="submit">' + (up ? 'Create login' : 'Sign in') + '</button></form>' +
      '<p id="msg" class="msg" role="status">' + (msg ? esc(msg) : '') + '</p>' +
      '<p class="alt">' + (up ? '<a href="#" id="sw">Already set a password? Sign in</a>' : '<a href="#" id="sw">First time? Set your password</a> · <a href="#" id="ml">Email me a sign-in link</a>') + '</p>' +
      (up ? '' : '<p class="alt small">Forgot your password? Ask your manager to reset it.</p>'));
    document.getElementById('sw').onclick = (e) => { e.preventDefault(); showLogin('', up ? 'in' : 'up'); };
    const ml = document.getElementById('ml');
    if (ml) ml.onclick = async (e) => {
      e.preventDefault(); const email = document.getElementById('em').value.trim().toLowerCase(), out = document.getElementById('msg');
      if (!email) { out.textContent = 'Enter your email first.'; out.className = 'msg err'; return; }
      out.textContent = 'Sending…'; out.className = 'msg';
      const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin + window.location.pathname } });
      if (error) { out.textContent = error.message; out.className = 'msg err'; } else { out.textContent = 'Check your inbox for a link from Supabase.'; out.className = 'msg ok'; }
    };
    document.getElementById('f').onsubmit = async (e) => {
      e.preventDefault();
      const email = document.getElementById('em').value.trim().toLowerCase(), pw = document.getElementById('pw').value, btn = e.target.querySelector('button'), out = document.getElementById('msg');
      if (up && pw !== document.getElementById('pw2').value) { out.textContent = 'Passwords don’t match.'; out.className = 'msg err'; return; }
      btn.disabled = true; out.textContent = up ? 'Creating your login…' : 'Signing in…'; out.className = 'msg';
      const { data, error } = up ? await supabase.auth.signUp({ email, password: pw }) : await supabase.auth.signInWithPassword({ email, password: pw });
      btn.disabled = false;
      if (error) {
        const m = /already registered|already been registered/i.test(error.message) ? 'You already have a login. Sign in instead, or ask your manager to reset it.' : /invalid login/i.test(error.message) ? 'Wrong email or password.' : error.message;
        out.textContent = m; out.className = 'msg err'; return;
      }
      if (data && data.session) start(data.session); else { out.textContent = 'Login created. Sign in now.'; out.className = 'msg ok'; }
    };
  };

  const signOut = async () => { await supabase.auth.signOut(); window.location.reload(); };

  async function start(session) {
    if (started) return; started = true;
    screen('<p>Loading your team…</p>');
    const email = (session.user.email || '').toLowerCase();
    const { data: me, error } = await supabase.from('members').select('*').eq('email', email).maybeSingle();
    if (error || !me) {
      screen('<h1>No access yet</h1><p><b>' + esc(email) + '</b> isn\'t on a team. Ask your manager to add this email in <b>Setup → Reps</b>, then sign in again.</p><button id="so">Sign out</button>' + (error ? '<p class="msg err">' + esc(error.message) + '</p>' : ''));
      document.getElementById('so').onclick = signOut; return;
    }
    const { data: rows, error: e2 } = await supabase.from('records').select('kind,rkey,owner,data').eq('team_id', me.team_id).limit(100000);
    if (e2) { screen('<h1>Couldn\'t load data</h1><p class="msg err">' + esc(e2.message) + '</p>'); return; }

    const loaded = fromRows(rows || []);
    const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const ry = rollYear(loaded.months, loaded.years, today);
    if (ry.changed || !loaded.months) { loaded.months = ry.months; loaded.years = ry.years; }
    globalThis.__BASE_MONTHS__ = ry.months;
    const { Component } = await import('./component.js');
    const comp = new Component({});
    Object.assign(comp.state, loaded);
    const isMgr = me.role === 'manager';
    comp.auth = { role: isMgr ? 'mgr' : 'rep', pid: me.pid, name: me.name || (isMgr ? 'Team manager' : email), email, signOut };
    if (isMgr && comp.state.reps && comp.state.reps.mgr && !comp.state.reps.mgr.email) comp.state.reps = { ...comp.state.reps, mgr: { ...comp.state.reps.mgr, email } };
    const firstRep = Object.keys(comp.state.reps || {}).find((id) => !comp.state.reps[id].pm);
    Object.assign(comp.state, isMgr ? { role: 'mgr', asRep: firstRep || 'mgr' } : { role: 'rep', asRep: me.pid, page: 'dash' });

    app.innerHTML = '';
    const badge = document.createElement('div'); badge.className = 'save'; badge.setAttribute('role', 'status'); document.body.appendChild(badge);
    let hide;
    const onStatus = (s, msg) => {
      clearTimeout(hide); badge.className = 'save show ' + s;
      badge.textContent = s === 'saving' ? 'Saving…' : s === 'saved' ? '✓ Saved' : 'Couldn’t save: ' + msg;
      if (s === 'saved') hide = setTimeout(() => (badge.className = 'save'), 1500);
    };
    mount(template, comp, app);
    startSync({ supabase, comp, teamId: me.team_id, me, rows: rows || [], onStatus });
  }

  supabase.auth.getSession().then(({ data }) => {
    const err = new URLSearchParams(window.location.hash.slice(1)).get('error_description');
    if (data.session) start(data.session); else showLogin(err);
  });
  supabase.auth.onAuthStateChange((ev, session) => { if (session && (ev === 'SIGNED_IN' || ev === 'INITIAL_SESSION')) start(session); });
}

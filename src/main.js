import { createClient } from '@supabase/supabase-js';
import { mount } from './dc.js';
import { Component } from './component.js';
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

  const showLogin = (msg) => {
    screen('<h1>Sign in</h1><p>We\'ll email you a sign-in link. No password needed.</p>' +
      '<form id="f"><label for="em">Work email</label><input id="em" type="email" required autocomplete="email" placeholder="you@company.com"><button type="submit">Email me a link</button></form>' +
      '<p id="msg" class="msg" role="status">' + (msg ? esc(msg) : '') + '</p>');
    document.getElementById('f').onsubmit = async (e) => {
      e.preventDefault();
      const email = document.getElementById('em').value.trim().toLowerCase(), btn = e.target.querySelector('button'), out = document.getElementById('msg');
      btn.disabled = true; out.textContent = 'Sending…'; out.className = 'msg';
      const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin + window.location.pathname } });
      btn.disabled = false;
      if (error) { out.textContent = error.message; out.className = 'msg err'; } else { out.textContent = 'Check your inbox for a link from Supabase. You can close this tab.'; out.className = 'msg ok'; }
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

    const comp = new Component({});
    const loaded = fromRows(rows || []);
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

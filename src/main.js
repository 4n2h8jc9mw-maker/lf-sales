import { createClient } from '@supabase/supabase-js';
import { mount } from './dc.js';
import { rollYear, moveBaseData } from './years.js';
import template from './template.html?raw';
import { fromRows, startSync } from './sync.js';
import './app.css';

const URL = import.meta.env.VITE_SUPABASE_URL, KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const app = document.getElementById('app');
// Invite / reset links land here with #...&type=invite|recovery; remember before Supabase clears it.
const linkType = new URLSearchParams(window.location.hash.slice(1)).get('type');

function screen(html) { app.innerHTML = '<div class="gate"><div class="card"><div class="brand">Sales tracker</div>' + html + '</div></div>'; }
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

if (!URL || !KEY) {
  screen('<h1>Not connected yet</h1><p>Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> (see README), then reload.</p>');
} else {
  const supabase = createClient(URL, KEY);
  let started = false;

  const showLogin = (msg) => {
    screen('<h1>Sign in</h1><p>Use your work email and password.</p>' +
      '<form id="f"><label for="em">Work email</label><input id="em" type="email" required autocomplete="email" placeholder="you@company.com">' +
      '<label for="pw">Password</label><input id="pw" type="password" required autocomplete="current-password">' +
      '<button type="submit">Sign in</button></form>' +
      '<p id="msg" class="msg" role="status">' + (msg ? esc(msg) : '') + '</p>' +
      '<p class="alt small">New here? Sign in with the temporary password your manager gave you, then choose your own.<br>Forgot your password? Ask your manager for a new temporary one.</p>');
    document.getElementById('f').onsubmit = async (e) => {
      e.preventDefault();
      const email = document.getElementById('em').value.trim().toLowerCase(), pw = document.getElementById('pw').value, btn = e.target.querySelector('button'), out = document.getElementById('msg');
      btn.disabled = true; out.textContent = 'Signing in…'; out.className = 'msg';
      const { data, error } = await supabase.auth.signInWithPassword({ email, password: pw });
      btn.disabled = false;
      if (error) { out.textContent = /invalid login/i.test(error.message) ? 'Wrong email or password.' : error.message; out.className = 'msg err'; return; }
      start(data.session);
    };
  };

  // After an invite or reset link: choose a password before entering the app.
  const setPassword = (session) => new Promise((done) => {
    const invite = linkType === 'invite' || !!(session.user.user_metadata || {}).must_change;
    screen('<h1>' + (invite ? 'Welcome! Choose your own password' : 'Choose a new password') + '</h1><p>For <b>' + esc(session.user.email) + '</b>. At least 8 characters.</p>' +
      '<form id="f"><label for="pw">Password</label><input id="pw" type="password" required minlength="8" autocomplete="new-password">' +
      '<label for="pw2">Confirm password</label><input id="pw2" type="password" required minlength="8" autocomplete="new-password">' +
      '<button type="submit">Save password</button></form><p id="msg" class="msg" role="status"></p>');
    document.getElementById('f').onsubmit = async (e) => {
      e.preventDefault();
      const pw = document.getElementById('pw').value, out = document.getElementById('msg'), btn = e.target.querySelector('button');
      if (pw !== document.getElementById('pw2').value) { out.textContent = 'Passwords don’t match.'; out.className = 'msg err'; return; }
      btn.disabled = true; out.textContent = 'Saving…'; out.className = 'msg';
      const { error } = await supabase.auth.updateUser({ password: pw, data: { must_change: false } });
      btn.disabled = false;
      if (error) { out.textContent = error.message; out.className = 'msg err'; return; }
      history.replaceState(null, '', window.location.pathname);
      done();
    };
  });

  const invite = async (email, action, extra = {}) => {
    const { data, error } = await supabase.functions.invoke('invite-rep', { body: { email, action, pid: extra.pid, name: extra.name, redirectTo: window.location.origin + window.location.pathname } });
    if (error) { let m = error.message; try { const j = await error.context.json(); if (j && j.error) m = j.error; } catch (e) {} return { error: m }; }
    return data;
  };

  const signOut = async () => { await supabase.auth.signOut(); window.location.reload(); };

  async function start(session) {
    if (started) return; started = true;
    if (linkType === 'invite' || linkType === 'recovery' || (session.user.user_metadata || {}).must_change) await setPassword(session);
    screen('<p>Loading your team…</p>');
    const email = (session.user.email || '').toLowerCase();
    window.__signedAs = email;
    const { data: me, error } = await supabase.from('members').select('*').eq('email', email).maybeSingle();
    if (error || !me) {
      screen('<h1>No access yet</h1><p><b>' + esc(email) + '</b> isn\'t on a team. Ask your manager to add this email in <b>Setup → Reps</b>, then sign in again.</p><button id="so">Sign out</button>' + (error ? '<p class="msg err">' + esc(error.message) + '</p>' : ''));
      document.getElementById('so').onclick = signOut; return;
    }
    // The database returns at most 1,000 rows per request, so load in pages until everything is in.
    const rows = []; let e2 = null;
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from('records').select('kind,rkey,owner,data,updated_at').eq('team_id', me.team_id).order('kind').order('rkey').range(from, from + 999);
      if (error) { e2 = error; break; }
      rows.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    if (e2) { screen('<h1>Couldn\'t load data</h1><p class="msg err">' + esc(e2.message) + '</p>'); return; }

    const loaded = fromRows(rows || []);
    const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const ry = rollYear(loaded.months, loaded.years, today);
    if (ry.changed && loaded.months && loaded.reps) loaded.reps = moveBaseData(loaded.reps, loaded.months[11].to.slice(0, 4), ry.months[11].to.slice(0, 4));
    if (ry.changed || !loaded.months) { loaded.months = ry.months; loaded.years = ry.years; }
    globalThis.__BASE_MONTHS__ = ry.months;
    const { Component } = await import('./component.js');
    const comp = new Component({});
    Object.assign(comp.state, loaded);
    const isMgr = me.role === 'manager';
    // Manager-only: download every record as a file, straight from the database (a copy off Supabase).
    const backup = async () => {
      const all = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await supabase.from('records').select('kind,rkey,owner,data,updated_at').eq('team_id', me.team_id).order('kind').order('rkey').range(from, from + 999);
        if (error) throw error;
        all.push(...data); if (data.length < 1000) break;
      }
      const { data: mem } = await supabase.from('members').select('email,pid,role,name').eq('team_id', me.team_id);
      const file = new Blob([JSON.stringify({ app: 'Sales tracker', exported: new Date().toISOString(), team: me.team_id, members: mem || [], records: all }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = 'sales-tracker-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      return all.length;
    };
    comp.auth = { role: isMgr ? 'mgr' : 'rep', pid: me.pid, name: me.name || (isMgr ? 'Team manager' : email), email, signOut, invite: isMgr ? invite : null, backup: isMgr ? backup : null,
      history: isMgr ? async () => { const { data, error } = await supabase.from('records_history').select('id,kind,rkey,owner,data,op,changed_at,changed_by_email').eq('team_id', me.team_id).order('changed_at', { ascending: false }).limit(150); if (error) throw error; return data || []; } : null,
      restore: isMgr ? async (hid) => { const { error } = await supabase.rpc('restore_record', { hid }); if (error) throw error; } : null };
    if (isMgr && comp.state.reps && comp.state.reps.mgr && !comp.state.reps.mgr.email) comp.state.reps = { ...comp.state.reps, mgr: { ...comp.state.reps.mgr, email } };
    const firstRep = Object.keys(comp.state.reps || {}).find((id) => !comp.state.reps[id].pm);
    Object.assign(comp.state, isMgr ? { role: 'mgr', asRep: firstRep || 'mgr', page: 'perf' } : { role: 'rep', asRep: me.pid, page: 'perf' });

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
  supabase.auth.onAuthStateChange((ev, session) => {
    // Another tab signed in as someone else (or signed out): this tab would save as the wrong person, so stop it.
    const now = session && session.user ? (session.user.email || '').toLowerCase() : '';
    if (started && window.__signedAs && now !== window.__signedAs) {
      if (document.getElementById('acct-switch')) return;
      const d = document.createElement('div'); d.id = 'acct-switch';
      d.setAttribute('role', 'alertdialog');
      d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(14,10,31,.6);display:grid;place-items:center;font-family:inherit';
      d.innerHTML = '<div style="background:var(--surface);border-radius:var(--radius-xl);padding:28px;max-width:420px;box-shadow:var(--shadow-glass)"><h2 style="margin:0 0 8px;font-size:20px">Signed in somewhere else</h2><p style="margin:0 0 16px;color:var(--ink-muted);font-size:14px;line-height:1.5">' + (now ? 'Another tab in this browser signed in as <b>' + esc(now) + '</b>.' : 'This browser was signed out.') + ' This tab was ' + esc(window.__signedAs) + ', so it has stopped saving. Use a private window to be signed in as two people at once.</p><button id="acct-reload" style="height:44px;padding:0 20px;border:0;border-radius:var(--radius-md);background:var(--brand);color:var(--on-brand);box-shadow:var(--shadow-glow);font:inherit;font-weight:600;cursor:pointer">Reload</button></div>';
      document.body.appendChild(d); document.getElementById('acct-reload').onclick = () => window.location.reload();
      return;
    }
    if (session && (ev === 'SIGNED_IN' || ev === 'INITIAL_SESSION' || ev === 'PASSWORD_RECOVERY')) start(session);
  });
}

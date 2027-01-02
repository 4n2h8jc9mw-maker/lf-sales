// Saves the app's data to Supabase and keeps it live across users.
// Each deal, deal edit, daily log and setting is its own row in `records`,
// so two people saving at once only clash if they edit the same thing.
const SETTINGS = ['reps', 'hols', 'months', 'years', 'exp', 'expY', 'sexp', 'sexpY', 'scripts', 'objs', 'demos', 'devItems'];
const REP_KINDS = new Set(['opp', 'oppEd', 'log', 'note', 'call']);

export function toRecords(st) {
  const out = new Map(), put = (kind, rkey, owner, data) => out.set(kind + '|' + rkey, { kind, rkey, owner, data });
  const ownerOf = {};
  for (const o of st.oppNew || []) { ownerOf[o.key] = o.pid; put('opp', o.key, o.pid, o); }
  for (const [k, e] of Object.entries(st.oppEd || {})) if (e) put('oppEd', k, ownerOf[k] || null, e);
  for (const [pid, days] of Object.entries(st.edits || {})) for (const [d, v] of Object.entries(days || {})) if (v) put('log', pid + '|' + d, pid, v);
  for (const c of st.calls || []) put('call', c.id, c.training ? 'team' : (c.pid && c.pid !== 'mgr' ? c.pid : c.by) || null, c);
  for (const [k, v] of Object.entries(st.callNotes || {})) if (v) put('note', k, k.split('|')[1] || null, v);
  for (const k of SETTINGS) if (st[k] !== undefined) put('setting', k, null, st[k]);
  return out;
}

export function applyRecord(st, row, del) {
  const { kind, rkey, data } = row;
  if (kind === 'opp') { const rest = (st.oppNew || []).filter((o) => o.key !== rkey); return { oppNew: del ? rest : [...rest, data].sort((a, b) => String(a.booked || '').localeCompare(String(b.booked || ''))) }; }
  if (kind === 'oppEd') { const m = { ...(st.oppEd || {}) }; if (del) delete m[rkey]; else m[rkey] = data; return { oppEd: m }; }
  if (kind === 'log') { const [pid, d] = rkey.split('|'); const m = { ...(st.edits || {}) }; const days = { ...(m[pid] || {}) }; if (del) delete days[d]; else days[d] = data; m[pid] = days; return { edits: m }; }
  if (kind === 'note') { const m = { ...(st.callNotes || {}) }; if (del) delete m[rkey]; else m[rkey] = data; return { callNotes: m }; }
  if (kind === 'call') { const rest = (st.calls || []).filter((c) => c.id !== rkey); return { calls: del ? rest : [data, ...rest] }; }
  if (kind === 'setting' && !del && rkey !== 'calls') return { [rkey]: data };
  return {};
}

export function fromRows(rows) {
  let st = { oppNew: [], oppEd: {}, edits: {}, calls: [] };
  for (const r of rows) st = { ...st, ...applyRecord(st, r, false) };
  return st;
}

export function startSync({ supabase, comp, teamId, me, rows, onStatus }) {
  const last = new Map();
  for (const r of rows) last.set(r.kind + '|' + r.rkey, JSON.stringify(r.data));
  let timer = null, busy = false, again = false, retryMs = 5000, dirty = false;
  const canWrite = (r) => me.role === 'manager' || (REP_KINDS.has(r.kind) && r.owner === me.pid);

  async function flush() {
    if (busy) { again = true; return; }
    busy = true;
    try {
      const cur = toRecords(comp.state), ups = [], dels = [];
      for (const [k, r] of cur) { const j = JSON.stringify(r.data); if (last.get(k) !== j && canWrite(r)) ups.push({ ...r, j, k }); }
      for (const k of last.keys()) if (!cur.has(k)) { const [kind, ...rest] = k.split('|'); const rkey = rest.join('|'); dels.push({ kind, rkey, k }); }
      if (!ups.length && !dels.length) { dirty = false; return; }
      // Safety: never let one save wipe a large part of the data (e.g. after a glitch).
      if (dels.length > 5 && dels.length > last.size * 0.2) { dirty = true; onStatus('error', 'Blocked: this would delete ' + dels.length + ' items. Reload the page; nothing was deleted.'); return; }
      onStatus('saving');
      if (ups.length) {
        const { error } = await supabase.from('records').upsert(ups.map((r) => ({ team_id: teamId, kind: r.kind, rkey: r.rkey, owner: r.owner, data: r.data, updated_at: new Date().toISOString() })), { onConflict: 'team_id,kind,rkey' });
        if (error) throw error;
        ups.forEach((r) => last.set(r.k, r.j));
      }
      for (const d of dels) {
        const { error } = await supabase.from('records').delete().match({ team_id: teamId, kind: d.kind, rkey: d.rkey });
        if (error) throw error;
        last.delete(d.k);
      }
      if (ups.some((r) => r.kind === 'setting' && r.rkey === 'reps') && me.role === 'manager') await syncMembers();
      dirty = false; retryMs = 5000; onStatus('saved');
    } catch (err) {
      console.error(err); dirty = true;
      onStatus('error', (navigator.onLine === false ? 'You’re offline. ' : '') + (err.message || String(err)) + ' · retrying…');
      clearTimeout(timer); timer = setTimeout(flush, retryMs); retryMs = Math.min(retryMs * 2, 60000);
    } finally {
      busy = false;
      if (again) { again = false; schedule(); }
    }
  }

  // Reps added in Setup → Reps (with an email) get access; leavers lose it.
  async function syncMembers() {
    const reps = comp.state.reps || {};
    const want = Object.entries(reps).filter(([, r]) => !r.pm && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((r.email || '').trim()) && r.status !== 'Left')
      .map(([pid, r]) => ({ email: r.email.trim().toLowerCase(), team_id: teamId, pid, role: 'rep', name: r.name || '' }));
    const { data: have, error } = await supabase.from('members').select('email,pid').eq('team_id', teamId).eq('role', 'rep');
    if (error) throw error;
    // Remove old rows first (a changed email keeps the same pid, which must stay unique), then add or update.
    const keep = new Set(want.map((w) => w.email));
    for (const x of have || []) if (!keep.has(x.email)) { const { error: e3 } = await supabase.from('members').delete().match({ email: x.email, team_id: teamId }); if (e3) throw new Error('Rep access: ' + e3.message); }
    if (want.length) { const { error: e2 } = await supabase.from('members').upsert(want, { onConflict: 'email' }); if (e2) throw new Error('Rep access: ' + e2.message); }
  }

  function schedule() { dirty = true; clearTimeout(timer); timer = setTimeout(flush, 600); }
  window.addEventListener('online', () => { if (dirty) flush(); });
  comp.onChange(schedule);
  window.addEventListener('beforeunload', (e) => { if (dirty || busy) { flush(); e.preventDefault(); e.returnValue = ''; } });

  // Live updates from teammates.
  supabase.channel('records-' + teamId)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'records', filter: 'team_id=eq.' + teamId }, (p) => {
      const del = p.eventType === 'DELETE', row = del ? p.old : p.new;
      if (!row || !row.kind) return;
      const k = row.kind + '|' + row.rkey, j = del ? undefined : JSON.stringify(row.data);
      if (last.get(k) === j) return;
      if (del) last.delete(k); else last.set(k, j);
      comp.setState(applyRecord(comp.state, row, del));
    })
    .subscribe();
}

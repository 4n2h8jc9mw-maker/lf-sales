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

// A row's owner column is what the database checks; the data inside must agree with it,
// so a rep can't file numbers, deals or deal updates under someone else's name.
export function trusted(row, oppOwner) {
  const { kind, rkey, owner, data } = row, d = data || {};
  if (kind === 'opp') return !d.pid || d.pid === owner;
  if (kind === 'oppEd') { const o = oppOwner ? oppOwner(rkey) : undefined; return owner == null || o === undefined || o === owner; }
  if (kind === 'log') return String(rkey).split('|')[0] === owner;
  if (kind === 'note') return (String(rkey).split('|')[1] || null) === owner;
  if (kind === 'call') return owner === 'team' ? !!d.training : owner === ((d.pid && d.pid !== 'mgr' ? d.pid : d.by) || null);
  return true;
}

export function fromRows(rows) {
  let st = { oppNew: [], oppEd: {}, edits: {}, calls: [] };
  const own = {}; for (const r of rows) if (r.kind === 'opp' && trusted(r)) own[r.rkey] = r.owner;
  rows = rows.filter((r) => { const ok = trusted(r, (k) => own[k]); if (!ok) console.warn('Ignored a record whose owner does not match its data:', r.kind, r.rkey); return ok; });
  for (const r of rows) st = { ...st, ...applyRecord(st, r, false) };
  return st;
}

export function startSync({ supabase, comp, teamId, me, rows, onStatus }) {
  // last: what the server holds (as JSON) for each record; ver: the server's version stamp for it.
  // A save only goes through if the record is still at the version this screen last saw, so a
  // laptop that slept, or an old tab, can never save old data over newer data.
  const last = new Map(), ver = new Map();
  for (const r of rows) { const k = r.kind + '|' + r.rkey; last.set(k, JSON.stringify(r.data)); if (r.updated_at) ver.set(k, r.updated_at); }
  let timer = null, busy = false, again = false, retryMs = 5000, dirty = false;
  const canWrite = (r) => me.role === 'manager' || (REP_KINDS.has(r.kind) && r.owner === me.pid);
  const oppOwner = (k) => { const o = (comp.state.oppNew || []).find((x) => x.key === k); return o ? o.pid : undefined; };
  const label = { opp: 'a deal', oppEd: 'a deal update', log: 'daily numbers', note: 'call notes', call: 'a call', setting: 'settings' };

  // Take the server's copy of one record (or its absence) into the app.
  function takeServer(kind, rkey, row) {
    const k = kind + '|' + rkey;
    if (row) { last.set(k, JSON.stringify(row.data)); ver.set(k, row.updated_at); if (trusted(row, oppOwner)) comp.setState(applyRecord(comp.state, row, false)); }
    else { last.delete(k); ver.delete(k); comp.setState(applyRecord(comp.state, { kind, rkey }, true)); }
  }
  async function fetchOne(kind, rkey) {
    const { data, error } = await supabase.from('records').select('kind,rkey,owner,data,updated_at').match({ team_id: teamId, kind, rkey }).maybeSingle();
    if (error) throw error;
    return data;
  }

  async function flush() {
    if (busy) { again = true; return; }
    busy = true;
    try {
      const cur = toRecords(comp.state), ups = [], dels = [], clashes = [];
      for (const [k, r] of cur) { const j = JSON.stringify(r.data); if (last.get(k) !== j && canWrite(r)) ups.push({ ...r, j, k }); }
      for (const k of last.keys()) if (!cur.has(k)) { const [kind, ...rest] = k.split('|'); const rkey = rest.join('|'); dels.push({ kind, rkey, k }); }
      if (!ups.length && !dels.length) { dirty = false; return; }
      // Safety: never let one save wipe a large part of the data (e.g. after a glitch).
      if (dels.length > 5 && dels.length > last.size * 0.2) { dirty = true; onStatus('error', 'Blocked: this would delete ' + dels.length + ' items. Reload the page; nothing was deleted.'); return; }
      onStatus('saving');
      for (const r of ups) {
        const base = ver.get(r.k), row = { team_id: teamId, kind: r.kind, rkey: r.rkey, owner: r.owner, data: r.data };
        let res;
        if (base) res = await supabase.from('records').update({ owner: r.owner, data: r.data }).match({ team_id: teamId, kind: r.kind, rkey: r.rkey }).eq('updated_at', base).select('updated_at');
        else res = await supabase.from('records').insert(row).select('updated_at');
        if (res.error && res.error.code !== '23505') throw res.error;
        const got = !res.error && res.data && res.data[0];
        if (got) { last.set(r.k, r.j); ver.set(r.k, got.updated_at); continue; }
        // Someone saved a newer version first (or the record was created elsewhere): keep theirs.
        const srv = await fetchOne(r.kind, r.rkey);
        if (!srv && base) { const ins = await supabase.from('records').insert(row).select('updated_at'); if (ins.error) throw ins.error; last.set(r.k, r.j); ver.set(r.k, ins.data[0].updated_at); continue; }
        takeServer(r.kind, r.rkey, srv); clashes.push(label[r.kind] || 'an item');
      }
      for (const d of dels) {
        const base = ver.get(d.k);
        let q = supabase.from('records').delete().match({ team_id: teamId, kind: d.kind, rkey: d.rkey });
        if (base) q = q.eq('updated_at', base);
        const { data, error } = await q.select('rkey');
        if (error) throw error;
        if (base && !(data && data.length)) { const srv = await fetchOne(d.kind, d.rkey); if (srv) { takeServer(d.kind, d.rkey, srv); clashes.push(label[d.kind] || 'an item'); continue; } }
        last.delete(d.k); ver.delete(d.k);
      }
      if (ups.some((r) => r.kind === 'setting' && r.rkey === 'reps') && me.role === 'manager') await syncMembers();
      dirty = false; retryMs = 5000;
      if (clashes.length) onStatus('error', 'Newer changes to ' + [...new Set(clashes)].join(', ') + ' were saved from another device or person, so this screen now shows theirs. Check and redo your change if needed.');
      else onStatus('saved');
    } catch (err) {
      console.error(err); dirty = true;
      onStatus('error', (navigator.onLine === false ? 'You’re offline. ' : '') + (err.message || String(err)) + ' · retrying…');
      clearTimeout(timer); timer = setTimeout(flush, retryMs); retryMs = Math.min(retryMs * 2, 60000);
    } finally {
      busy = false;
      if (again) { again = false; schedule(); }
    }
  }

  // Catch up with anything missed while the laptop slept or the connection dropped.
  async function catchUp() {
    try {
      const all = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await supabase.from('records').select('kind,rkey,updated_at').eq('team_id', teamId).range(from, from + 999);
        if (error) return;
        all.push(...data); if (data.length < 1000) break;
      }
      const seen = new Set();
      for (const r of all) {
        const k = r.kind + '|' + r.rkey; seen.add(k);
        if (ver.get(k) !== r.updated_at) { const srv = await fetchOne(r.kind, r.rkey); if (srv && last.get(k) !== JSON.stringify(srv.data)) takeServer(r.kind, r.rkey, srv); else if (srv) ver.set(k, srv.updated_at); }
      }
      for (const k of [...ver.keys()]) if (!seen.has(k)) { const [kind, ...rest] = k.split('|'); takeServer(kind, rest.join('|'), null); }
    } catch (e) { console.error(e); }
  }
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && Date.now() - hiddenAt > 60000) catchUp(); });
  window.addEventListener('online', catchUp);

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
  let dropped = false;
  supabase.channel('records-' + teamId)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'records', filter: 'team_id=eq.' + teamId }, (p) => {
      const del = p.eventType === 'DELETE', row = del ? p.old : p.new;
      if (!row || !row.kind) return;
      if (!del && !trusted(row, (k) => { const o = (comp.state.oppNew || []).find((x) => x.key === k); return o ? o.pid : undefined; })) return;
      const k = row.kind + '|' + row.rkey, j = del ? undefined : JSON.stringify(row.data);
      if (!del && row.updated_at) ver.set(k, row.updated_at); else if (del) ver.delete(k);
      if (last.get(k) === j) return;
      if (del) last.delete(k); else last.set(k, j);
      comp.setState(applyRecord(comp.state, row, del));
    })
    .subscribe((status) => { if (status === 'SUBSCRIBED' && dropped) { dropped = false; catchUp(); } if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') dropped = true; });
}

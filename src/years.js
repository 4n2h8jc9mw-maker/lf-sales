// Business-year roll-over: make the year that contains today the app's "current" year,
// creating it (52 weeks after the last one) if the manager hasn't set it up yet.
export const DEFAULT_MONTHS = [['2025-12-29','2026-02-01'],['2026-02-02','2026-03-01'],['2026-03-02','2026-03-29'],['2026-03-30','2026-04-26'],['2026-04-27','2026-05-24'],['2026-05-25','2026-06-28'],['2026-06-29','2026-07-26'],['2026-07-27','2026-08-23'],['2026-08-24','2026-09-27'],['2026-09-28','2026-10-25'],['2026-10-26','2026-11-22'],['2026-11-23','2026-12-27']].map(([from, to]) => ({ from, to }));
const addDays = (d, n) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const yr = (ms) => ms[11].to.slice(0, 4);
const has = (ms, d) => ms[0].from <= d && ms[11].to >= d;

export function rollYear(months, years, today) {
  months = months && months.length === 12 ? months : DEFAULT_MONTHS;
  years = years || {};
  if (has(months, today) || today < months[0].from) return { months, years, changed: false };
  const all = { ...years, [yr(months)]: months };
  let hit = Object.values(all).find((ms) => has(ms, today));
  for (let guard = 0; !hit && guard < 10; guard++) {
    const last = Object.values(all).sort((a, b) => a[11].to.localeCompare(b[11].to)).pop();
    const nm = last.map((m) => ({ from: addDays(m.from, 364), to: addDays(m.to, 364) }));
    all[yr(nm)] = nm;
    if (has(nm, today)) hit = nm;
  }
  if (!hit) return { months, years, changed: false };
  const out = { ...all }; delete out[yr(hit)];
  return { months: hit, years: out, changed: true };
}

// When the current year moves (rollYear swapped `months`), the per-rep targets keyed to the base
// year move with it: base arrays (rev, satT, liveT) go to `<k>Y[old]`, and `<k>Y[new]` becomes base.
export function moveBaseData(reps, oldY, newY) {
  if (!reps || oldY === newY) return reps;
  const out = {};
  for (const [id, r0] of Object.entries(reps)) {
    const r = { ...r0 };
    for (const [k, blank] of [['rev', 0], ['satT', ''], ['liveT', '']]) {
      const kY = k + 'Y', m = { ...(r[kY] || {}) };
      if (r[k] != null && m[oldY] == null) m[oldY] = r[k];
      r[k] = m[newY] != null ? m[newY] : Array(12).fill(blank);
      delete m[newY]; r[kY] = m;
    }
    out[id] = r;
  }
  return out;
}

import { DCLogic } from './dc.js';
const REAL = true;

const ACC_TABS = [['dash', 'Prospecting dashboard'], ['log', 'Productivity'], ['sales', 'Sales dashboard'], ['pipe', 'Pipeline'], ['opp', 'Opportunities'], ['dev', 'Training']];
const BLOCK_TYPES = [['sec', '## ', 'Section', 'Section title, e.g. Discovery (10 min)'], ['sub', '### ', 'Sub-heading', 'Sub-heading'], ['say', '', 'What to say', 'What the rep says'], ['bul', '- ', 'Bullet', 'Bullet point'], ['cue', '! ', 'Cue', 'e.g. Pause and wait for their answer'], ['coach', '> ', 'Coach note', 'Tip for the rep']];
const toBlocks = (src) => { const out = (src || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const t = BLOCK_TYPES.slice().sort((a, b) => b[1].length - a[1].length).find(([, p]) => p && l.startsWith(p)); return t ? { k: t[0], t: l.slice(t[1].length) } : { k: 'say', t: l }; }); return out.length ? out : [{ k: 'sec', t: '' }, { k: 'say', t: '' }]; };
const fromBlocks = (bl) => (bl || []).filter((b) => (b.t || '').trim()).map((b) => (BLOCK_TYPES.find((x) => x[0] === b.k) || ['', ''])[1] + b.t.trim()).join('\n');
const MN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const pd = (s) => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const add = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); };
const fmt = (s, o) => pd(s).toLocaleDateString('en-GB', o || { day: 'numeric', month: 'short' });
const isWE = (s) => pd(s).getDay() % 6 === 0;
const TODAY = ymd(new Date());
const q = (a, b) => (b ? a / b : 0);
const pct = (v) => (v * 100).toFixed(1) + '%';
const dec = (v) => v.toFixed(2);
const PURPLE = 'var(--brand)', LILAC = 'var(--brand-tint)', GREEN = 'var(--mint-ink)', RED = 'var(--danger)';
const DEF_MONTHS = (REAL && globalThis.__BASE_MONTHS__) || [['2025-12-29','2026-02-01'],['2026-02-02','2026-03-01'],['2026-03-02','2026-03-29'],['2026-03-30','2026-04-26'],['2026-04-27','2026-05-24'],['2026-05-25','2026-06-28'],['2026-06-29','2026-07-26'],['2026-07-27','2026-08-23'],['2026-08-24','2026-09-27'],['2026-09-28','2026-10-25'],['2026-10-26','2026-11-22'],['2026-11-23','2026-12-27']].map(([from, to]) => ({ from, to }));
const PEOPLE = [{ id: 'p1', name: 'Priya' }, { id: 'p2', name: 'Sam' }, { id: 'p3', name: 'Jordan' }, { id: 'p4', name: 'Leo' }];
const CAMPAIGNS = ['UK SMB', 'UK Mid-market', 'Enterprise', 'Partnerships'];
const STATUSES = ['Active', 'Ramping', 'On leave', 'Left'];
const DEF_REPS = REAL ? { mgr: { name: "Team manager", email: "", campaign: "", start: "", leave: "", status: "Active", pm: true, de: 0, dc: 0, dcn: 0, rev: Array(12).fill(0) } } : {
  mgr: { name: 'Team manager', email: 'manager@example.com', campaign: 'UK Mid-market', start: '2023-01-02', leave: '', status: 'Active', pm: true, de: 0, dc: 0, dcn: 0, rev: Array(12).fill(10000) },
  p1: { name: 'Priya', email: 'priya@example.com', campaign: 'UK Mid-market', start: '2024-03-04', leave: '', status: 'Active', de: 60, dc: 45, dcn: 10, rev: Array(12).fill(20000) },
  p2: { name: 'Sam', email: 'sam@example.com', campaign: 'UK SMB', start: '2025-01-06', leave: '2026-10-16', why: 'Moved to another campaign', status: 'Active', de: 70, dc: 60, dcn: 12, rev: Array(12).fill(18000) },
  p3: { name: 'Jordan', email: 'jordan@example.com', campaign: 'Enterprise', start: '2024-09-02', leave: '', status: 'Active', de: 50, dc: 40, dcn: 10, rev: Array(12).fill(22000) },
  p4: { name: 'Leo', email: 'leo@example.com', campaign: 'UK SMB', start: '2026-01-05', leave: '', status: 'Ramping', de: 50, dc: 35, dcn: 8, rev: [5000, 6000, 8000, 10000, 12000, 14000, 15000, 15000, 15000, 15000, 15000, 15000] }
};
const DEF_HOLS = REAL ? {} : {
  p1: [{ from: '2026-01-02', to: '2026-01-05', why: 'Egypt' }, { from: '2026-02-02', to: '2026-02-02', why: 'New Forest' }, { from: '2026-04-13', to: '2026-04-13', why: 'Birthday' }, { from: '2026-05-30', to: '2026-06-06', why: 'Freya holiday' }, { from: '2026-08-20', to: '2026-08-27', why: 'Greece' }],
  p2: [{ from: '2026-07-13', to: '2026-07-17', why: 'Summer' }],
  p3: [{ from: '2026-08-03', to: '2026-08-07', why: 'Summer' }],
  p4: [{ from: '2026-10-19', to: '2026-10-23', why: 'Half term' }]
};
const PERIODS = [...MN.map((n, i) => [n.slice(0, 3), [i], n]), ['Q1', [0, 1, 2], 'Quarter 1'], ['Q2', [3, 4, 5], 'Quarter 2'], ['Q3', [6, 7, 8], 'Quarter 3'], ['Q4', [9, 10, 11], 'Quarter 4'], ['H1', [0, 1, 2, 3, 4, 5], 'Half 1'], ['H2', [6, 7, 8, 9, 10, 11], 'Half 2'], ['Year', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 'Year']];
const SEED = REAL ? new Proxy({}, { get: (t, k) => (typeof k === "string" ? {} : undefined) }) : (() => {
  let s = 9; const r = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  const out = {};
  [['p1', 1.05, 0.25, 0.135], ['p2', 1.45, 0.2, 0.115], ['p3', 0.95, 0.27, 0.14], ['p4', 0.7, 0.22, 0.2]].forEach(([id, vol, con, bk]) => {
    const o = {};
    for (let d = DEF_MONTHS[0].from; d <= TODAY && d <= DEF_MONTHS[11].to; d = add(d, 1)) {
      if (DEF_HOLS[id].some((h) => d >= h.from && d <= h.to)) continue;
      if (isWE(d)) { if (r() < 0.2) o[d] = { e: Math.round(20 + r() * 30), c: 0, cn: 0, p: 0, b: 0 }; continue; }
      if (r() < 0.05) continue;
      const grow = 1 + (pd(d) - pd(DEF_MONTHS[0].from)) / 3.15e10 * 0.4;
      const part = d === TODAY ? 0.6 : 1;
      const c = Math.round((36 + r() * 22) * vol * part), cn = Math.round(c * con * (0.8 + r() * 0.4)), p = Math.round(cn * (0.52 + r() * 0.2)), b = Math.floor(p * bk * grow * 0.62 * (0.5 + r()) + r());
      o[d] = { e: Math.round(c * (1.15 + r() * 0.35)), c, cn, p, b, s: Math.max(0, Math.floor(b * (0.6 + r() * 0.35) + r())) };
    }
    out[id] = o;
  });
  return out;
})();
const pill = (on) => 'min-height:40px;padding:0 14px;border-radius:100px;font-size:14px;font-weight:700;cursor:pointer;border:2px solid ' + (on ? PURPLE : 'var(--line)') + ';background:' + (on ? PURPLE : '#fff') + ';color:' + (on ? '#fff' : 'var(--ink)');
const tabSt = (on) => 'flex:none;min-height:48px;padding:0 18px;background:transparent;border:0;border-bottom:4px solid ' + (on ? 'var(--brand-tint)' : 'transparent') + ';color:' + (on ? 'var(--brand-ink)' : 'var(--ink-subtle)') + ';font-size:16px;font-weight:700;cursor:pointer';
const monday = (s) => { const d = pd(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); };
const wdays = (a, b) => { let n = 0; for (let d = a; d <= b; d = add(d, 1)) if (!isWE(d)) n++; return n; };

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { oppNew: [], oppEd: {}, sopen: -1, asRep: 'p1', years: {}, ySel: null, exp: { epd: 60, cpd: 45, cc: 22, cp: 60, pb: 10, bs: 90, bpd: 0.5 }, sexp: { lr: '70', lc: '30', adv: '4900', my: '60' }, reps: JSON.parse(JSON.stringify(DEF_REPS)), suTab: 'year', editRep: null, lmonth: null, page: 'dash', mode: 'kpi', role: 'mgr', view: 'm', allConv: false, open: null, focus: null, tab: 'dash', pid: 'p1', per: null, tper: null, date: TODAY, week: monday(TODAY), months: DEF_MONTHS.map((m) => ({ ...m })), edits: {}, hols: JSON.parse(JSON.stringify(DEF_HOLS)), hf: { from: '', to: '', why: '' }, saved: '' };
  }
  monthOf(s) { return this.state.months.findIndex((m) => s >= m.from && s <= m.to); }
  weekOf(s) { return Math.floor(Math.round((pd(s) - pd(this.state.months[0].from)) / 864e5) / 7) + 1; }
  curYear() { const base = this.state.months[11].to.slice(0, 4), all = { [base]: this.state.months, ...this.state.years }; return Object.keys(all).find((y) => all[y][0].from <= TODAY && all[y][11].to >= TODAY) || base; }
  async loadHist() {
    if (!this.auth || !this.auth.history) return this.setState({ hist: [], histMsg: 'History loads in the live app.' });
    this.setState({ histMsg: 'Loading…' });
    try { const h = await this.auth.history(); this.setState({ hist: h, histMsg: h.length + ' latest changes' }); } catch (e) { this.setState({ histMsg: 'Couldn’t load: ' + (e.message || e) }); }
  }
  async restoreHist(id) {
    if (!this.auth || !this.auth.restore) return;
    this.setState({ histBusy: id });
    try { await this.auth.restore(id); this.setState({ histBusy: null, histDone: id, histMsg: 'Restored. It shows for everyone straight away.' }); } catch (e) { this.setState({ histBusy: null, histMsg: 'Couldn’t restore: ' + (e.message || e) }); }
  }
  async createRep() {
    // Reps can be added with just a name: no email, no account. Create login (in their profile) makes the account later.
    const n = this.state.newRep || {}, name = (n.name || '').trim(), email = (n.email || '').trim().toLowerCase();
    if (!name) return this.setState({ newRepErr: 'Enter their full name.' });
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return this.setState({ newRepErr: 'That email doesn’t look right. Leave it blank if you don’t have it yet.' });
    if (email && Object.values(this.state.reps).some((x) => (x.email || '').toLowerCase() === email)) return this.setState({ newRepErr: 'Someone on the team already uses that email.' });
    const id = 'r' + Date.now().toString(36);
    const rep = { name, email, campaign: CAMPAIGNS[0], start: n.start || TODAY, leave: '', status: 'Ramping', de: 50, dc: 40, dcn: 8, rev: Array(12).fill(0) };
    this.setState({ reps: { ...this.state.reps, [id]: rep }, newRep: null, newRepBusy: false, newRepErr: '', editRep: id,
      inv: { id, msg: email ? 'Rep added. They can’t log in yet: press Create login when you want them to.' : 'Rep added without an email. Add their email and press Create login when they need to log in.' } });
  }

  async inviteRep(id, email, action) {
    if (!email) return this.setState({ inv: { id, err: true, msg: 'Add their work email first.' } });
    if (!this.auth || !this.auth.invite) return this.setState({ inv: { id, err: true, msg: 'Invites work in the live app.' } });
    this.setState({ inv: { id, busy: true, msg: action === 'create' ? 'Creating login…' : action === 'reset' ? 'Sending reset…' : 'Sending invite…' } });
    try {
      const res = await this.auth.invite(email, action, { pid: id, name: (this.state.reps[id] || {}).name || '' });
      if (res.error) return this.setState({ inv: { id, err: true, msg: res.error } });
      if (res.password) return this.setState({ inv: { id, email, pw: res.password, msg: (res.existed ? 'New temporary password set. ' : 'Login created. ') + 'Send these details to ' + ((this.state.reps[id] || {}).name || 'the rep') + '. They choose their own password when they first sign in.' } });
      if (res.sent) return this.setState({ inv: { id, msg: (action === 'reset' ? 'Reset email sent to ' : 'Invite emailed to ') + email + '. They click the link and choose a password.' } });
      this.setState({ inv: { id, link: res.link, msg: 'Email couldn’t be sent from here yet, so here’s their personal link. Copy it and send it to them. It works once.' } });
    } catch (e) { this.setState({ inv: { id, err: true, msg: String(e.message || e) } }); }
  }
  curMonth() { const i = this.monthOf(TODAY); return i < 0 ? 11 : i; }
  satAdj() { const st = this.state; if (this._sa && this._saN === st.oppNew && this._saE === st.oppEd) return this._sa; const m = {};
    const inc = (p, d, v) => { if (!p || p === 'mgr' || !d) return; m[p] = m[p] || {}; m[p][d] = (m[p][d] || 0) + v; };
    (st.oppNew || []).forEach((n) => { if (n.sat) inc(n.pid, n.sat, 1); });
    Object.entries(st.oppEd || {}).forEach(([k, e]) => { if (e && e.satD && /^\d{4}-\d\d-\d\dp\d/.test(k)) { const o = k.slice(0, 10), p = k.slice(10, 12); if (e.satD !== o) { inc(p, o, -1); inc(p, e.satD, 1); } } });
    this._saN = st.oppNew; this._saE = st.oppEd; return (this._sa = m); }
  day(pid, d) { const e = this.state.edits[pid]; const b = (e && e[d]) || (SEED[pid] || {})[d] || null; if (this._noAdj) return b; const a = (this.satAdj()[pid] || {})[d]; if (!a) return b; return { e: 0, c: 0, cn: 0, p: 0, b: 0, ...(b || {}), s: Math.max(0, (+((b || {}).s) || 0) + a) }; }
  dates(pid) { return [...new Set([...Object.keys(SEED[pid] || {}), ...Object.keys(this.state.edits[pid] || {}), ...(this._noAdj ? [] : Object.keys(this.satAdj()[pid] || {}))])]; }
  holUsed(pid, a, b) { let n = 0; for (const h of this.state.hols[pid] || []) { const x = h.from > a ? h.from : a, y = h.to < b ? h.to : b; if (x <= y) n += h.half ? 0.5 : wdays(x, y); } return n; }
  cal(pid, i) {
    const m = this.state.months[i]; const hol = this.holUsed(pid, m.from, m.to);
    if (TODAY < m.from) return { net: 0, hol, used: 0, md: 0 };
    const end = m.to < TODAY ? m.to : TODAY, net = wdays(m.from, end), used = this.holUsed(pid, m.from, end);
    return { net, hol, used, md: net - used };
  }
  agg(pid, idx) {
    const t = { e: 0, c: 0, cn: 0, p: 0, b: 0, s: 0, md: 0 }, set = new Set(idx);
    for (const d of this.dates(pid)) { if (!set.has(this.monthOf(d))) continue; const v = this.day(pid, d) || {}; t.e += +v.e || 0; if (!isWE(d)) for (const k of ['c', 'cn', 'p', 'b', 's']) t[k] += +v[k] || 0; }
    for (const i of idx) t.md += this.cal(pid, i).md;
    return t;
  }
  setVal(d, k, val) {
    const pid = this.state.pid, cur = { e: 0, c: 0, cn: 0, p: 0, b: 0, ...(this.day(pid, d) || {}) };
    cur[k] = Math.max(0, Math.round(+val || 0));
    const mine = { ...(this.state.edits[pid] || {}), [d]: cur };
    this.setState({ edits: { ...this.state.edits, [pid]: mine }, saved: 'Saved ' + fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }) + ' at ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) });
  }
  setMonth(i, f, v) { if (!v) return; const ms = this.state.months.map((m) => ({ ...m })); ms[i][f] = v; this.setState({ months: ms }); }
  aggMany(ids, idx) { const t = { e: 0, c: 0, cn: 0, p: 0, b: 0, s: 0, md: 0 }; for (const id of ids) { const a = this.agg(id, idx); for (const k in t) t[k] += a[k]; } return t; }
  renderVals() {
    const S0 = this.state, baseKey = S0.months[11].to.slice(0, 4), yrsAll = { ...(S0.years || {}), [baseKey]: S0.months };
    const vy = S0.page === 'opp' && S0.oppY && S0.oppY !== baseKey && yrsAll[S0.oppY] ? S0.oppY : null, VM = vy ? yrsAll[vy] : S0.months;
    const inMo = (d) => (d ? VM.findIndex((mm) => d >= mm.from && d <= mm.to) : -1);
    // Each deal belongs to the business month (and year) its sat or booked date falls in.
    const S = { ...S0, months: VM, oppNew: (S0.oppNew || []).map((nw) => { const k = inMo(nw.sat || nw.booked); return k === nw.m ? nw : { ...nw, m: k }; }) };
    const cm = this.curMonth(), ocm = vy ? (VM[11].to < TODAY ? 12 : VM[0].from > TODAY ? -1 : cm) : cm, open = S.open == null ? -1 : S.open;
    const oppYears = Object.keys(yrsAll).sort().map((y) => { const on = y === (vy || baseKey); return { label: y, on, go: () => this.setState({ oppY: y, oppM: null, oppSel: null }), style: 'height:34px;padding:0 14px;border:0;border-radius:8px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;background:' + (on ? 'var(--brand-tint)' : 'transparent') + ';color:' + (on ? 'var(--brand-ink)' : 'var(--ink-muted)') }; });
    const PEOPLE = Object.keys(S.reps).filter((id) => !S.reps[id].pm).filter((id) => S.reps[id].status !== 'Left').map((id) => ({ id, name: S.reps[id].name || 'New rep' })), ids = PEOPLE.map((p) => p.id);
    const n = (v) => v.toLocaleString('en-GB');
    const KPI = [['Enrich', (a) => a.e], ['Calls', (a) => a.c], ['Connects', (a) => a.cn], ['Pitches', (a) => a.p], ['Bookings', (a) => a.b], ['Sats', (a) => a.s]];
    const CONV = [
      ['Conversions', 'Call → Connect', (a) => pct(q(a.cn, a.c))], ['Conversions', 'Connect → Pitch', (a) => pct(q(a.p, a.cn))], ['Conversions', 'Pitch → Book', (a) => pct(q(a.b, a.p))],
      ['Conversions', 'Connect → Book', (a) => pct(q(a.b, a.cn))], ['Conversions', 'Book → Sat', (a) => pct(q(a.s, a.b))], ['Per day', 'SPD', (a) => dec(q(a.s, a.md))]
    ];
    const conv = !!S.convOn, mode = 'kpi';
    const CV = { cc: ['Call → Connect', (a) => pct(q(a.cn, a.c))], cp: ['Connect → Pitch', (a) => pct(q(a.p, a.cn))], pb: ['Pitch → Book', (a) => pct(q(a.b, a.p))], bs: ['Book → Sat', (a) => pct(q(a.s, a.b))], bpd: ['SPD', (a) => dec(q(a.s, a.md))] };
    const SEQ = [['k', 0], ['k', 1], ['c', 'cc'], ['k', 2], ['c', 'cp'], ['k', 3], ['c', 'pb'], ['k', 4], ['c', 'bs'], ['k', 5], ['c', 'bpd']];
    const HB = 'height:60px;box-sizing:border-box;vertical-align:middle;background:var(--bg);border-bottom:1px solid var(--line);position:sticky;top:0;z-index:2;';
    const CH = HB + 'width:6.4%;padding:0 4px;text-align:center;white-space:normal;line-height:1.2;font-size:11px;font-weight:600;color:' + (conv ? 'var(--ink-subtle)' : 'transparent') + ';';
    const head = [
      { label: 'Period', st: HB + 'width:14%;text-align:left;color:var(--ink-muted);padding:0 16px;' },
      ...SEQ.map(([t, k]) => (t === 'k' ? { label: KPI[k][0], st: HB + 'width:8.4%;color:var(--ink-muted);padding:0 10px;white-space:nowrap;' } : { label: conv ? CV[k][0] : '', st: CH }))
    ];
    const X = Object.fromEntries(Object.entries(S.exp).map(([k, v]) => [k, parseFloat(v) || 0]));
    X.bpd = X.cpd * X.cc / 100 * X.cp / 100 * X.pb / 100 * X.bs / 100;
    // Per-rep daily calls target (Setup → rep); blank = the team's Expected KPIs. Connects, pitches, bookings and sats scale with it.
    const cpdOf = (id) => { const v = parseFloat(((S.reps || {})[id] || {}).cpd); return v > 0 ? v : X.cpd; }, cpdF = (id) => (X.cpd ? cpdOf(id) / X.cpd : 1);
    const wdRep = (id, i) => { const m = S.months[i]; return m ? Math.max(0, wdays(m.from, m.to) - this.holUsed(id, m.from, m.to)) : 0; };
    const RAW = { cc: (a) => 100 * q(a.cn, a.c), cp: (a) => 100 * q(a.p, a.cn), pb: (a) => 100 * q(a.b, a.p), bs: (a) => 100 * q(a.s, a.b), bpd: (a) => q(a.s, a.md) };
    const low = (k, a) => a.c > 0 && a.md > 0 && RAW[k](a) < X[k];
    const kLow = [(a) => a.md > 0 && q(a.e, a.md) < X.epd, (a) => a.md > 0 && q(a.c, a.md) < X.cpd, (a) => low('cc', a), (a) => low('cp', a), (a) => low('pb', a), (a) => low('bs', a)];
    const kpiCell = (k, v, bad, cur) => ({ v: n(v), st: '', inner: (k === 5 ? 'font-weight:700;font-size:17px;' : 'font-weight:600;') + 'color:' + (bad ? (cur ? 'var(--danger)' : 'var(--danger)') : k === 5 ? (cur ? '#fff' : 'var(--brand)') : 'var(--ink)') });
    const PILL = 'display:inline-block;min-width:52px;padding:3px 8px;border-radius:100px;font-size:12px;font-weight:700;line-height:1.3;';
    const cellsFor = (a, cur) => SEQ.map(([t, k]) => (t === 'k' ? kpiCell(k, KPI[k][1](a), kLow[k](a), cur) : { v: conv ? CV[k][1](a) : '', st: 'text-align:center;padding-left:2px;padding-right:2px;', inner: conv ? PILL + (low(k, a) ? (cur ? 'background:#fff;color:var(--danger)' : 'background:var(--danger-tint);color:var(--danger)') : (cur ? 'background:rgba(255,255,255,.28);color:#fff' : 'background:var(--brand-tint);color:var(--brand)')) : '' }));
    const yrLabel = (i) => PERIODS[i][2];
    const pick = { m: [...Array(12).keys()], q: [12, 13, 14, 15], h: [16, 17], y: [18] }[S.view].filter((i) => S.months[PERIODS[i][1][0]].from <= TODAY).reverse();
    const mine = S.role === 'rep' && (S.repTab || 'me') === 'me';
    const anyOpen = !mine && pick.includes(open);
    const rows = pick.map((i) => {
      const [, idx, label] = PERIODS[i], a = mine ? this.agg(S.asRep, idx) : this.aggMany(ids, idx), isOpen = !mine && open === i;
      const yr = i === 18 && S.view !== 'y';
      const st = 'padding-top:14px;padding-bottom:14px;' + (yr ? 'border-top:3px solid var(--ink);' : '') + (isOpen ? 'background:var(--bg);' : anyOpen ? 'opacity:.4;filter:blur(0.7px);transition:opacity .2s, filter .2s;' : 'transition:opacity .2s, filter .2s;');
      const R = PEOPLE.filter((p) => { const r = S.reps[p.id]; return idx.some((i) => (!r.start || r.start <= S.months[i].to) && (!r.leave || r.leave >= S.months[i].from)); }).map((p) => ({ p, a: this.agg(p.id, idx) })).sort((x, y) => y.a.s - x.a.s || y.a.b - x.a.b);
      return {
        label: yr ? 'Year total' : label, open: isOpen, caret: mine ? '' : isOpen ? '▼' : '▶', caretBg: mine ? 'transparent' : isOpen ? 'var(--ink)' : 'var(--bg)', caretFg: isOpen ? '#fff' : 'var(--ink)', st: st + (idx.length === 1 && idx[0] === cm && !isOpen ? 'background:var(--brand-tint);' : ''),
        toggle: () => { if (!mine) this.setState({ open: isOpen ? -1 : i }); }, cells: cellsFor(a, idx.length === 1 && idx[0] === cm && !isOpen),
        board: R.map((x, k) => ({ rank: String(k + 1), rankCol: x.p.id === S.asRep && S.role === 'rep' ? 'var(--brand)' : 'var(--ink-muted)', name: x.p.id === S.asRep && S.role === 'rep' ? x.p.name + ' (you)' : x.p.name, last: (k === R.length - 1 ? 'border-bottom:2px solid var(--ink);' : '') + (x.p.id === S.asRep && S.role === 'rep' ? 'background:var(--brand-tint);font-weight:700;' : ''), cells: cellsFor(x.a) }))
      };
    });
    const defP = { m: cm, q: 12 + Math.floor(cm / 3), h: cm < 6 ? 16 : 17, y: 18 }, pk = (S.pPick || {})[S.view], curP = pk != null && PERIODS[pk] ? pk : defP[S.view];
    const PV_OPTS = { m: [...Array(12).keys()], q: [12, 13, 14, 15], h: [16, 17], y: [18] };
    const views = [['m', 'Months'], ['q', 'Quarters'], ['h', 'Halves'], ['y', 'Year']].map(([k, l]) => ({ label: S.view === k && k !== 'y' ? PERIODS[curP][2].replace('Quarter ', 'Q').replace('Half ', 'H') + (curP === defP[k] ? '' : ' ▾') : l, on: S.view === k, go: () => this.setState({ view: k, pPick: { ...(S.pPick || {}), [k]: null } }), hasMenu: k !== 'y',
      opts: PV_OPTS[k].map((i) => { const sel = S.view === k && i === curP, fut = S.months[PERIODS[i][1][0]].from > TODAY; return { l: PERIODS[i][2] + (i === defP[k] ? ' (now)' : ''), sel: sel ? 'true' : 'false', go: () => { try { document.activeElement && document.activeElement.blur(); } catch (e) {} this.setState({ view: k, pPick: { ...(S.pPick || {}), [k]: i } }); }, st: 'display:block;width:100%;text-align:left;border:0;border-radius:6px;padding:7px 10px;font:inherit;font-size:13px;cursor:pointer;white-space:nowrap;' + (sel ? 'background:var(--hover);font-weight:600;color:var(--ink)' : 'background:transparent;color:' + (fut ? 'var(--ink-subtle)' : 'var(--ink)')) }; }), style: 'height:36px;outline:none;font-family:inherit;padding:0 14px;border:0;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;background:' + (S.view === k ? 'var(--brand-tint)' : 'transparent') + ';color:' + (S.view === k ? 'var(--brand-ink)' : 'var(--ink)') }));
    const tabSt = (on) => 'min-height:44px;padding:0 18px;border:0;background:transparent;font-size:14px;font-weight:700;cursor:pointer;margin-bottom:-1px;border-bottom:2px solid ' + (on ? 'var(--brand)' : 'transparent') + ';color:' + (on ? 'var(--ink)' : 'var(--ink-subtle)') + ';';
    const tabs = [{ k: 'kpi', label: 'KPIs', mgr: false }, ...(S.role === 'mgr' ? [{ k: 'conv', label: 'Conversions', mgr: true }] : [])].map((t) => ({ ...t, on: mode === t.k, style: tabSt(mode === t.k), go: () => this.setState({ mode: t.k }) }));
    const roles = [['mgr', 'Manager'], ['rep', 'Rep']].map(([k, l]) => ({ label: l, on: S.role === k, go: () => this.setState({ role: k }), style: 'flex:1;min-height:32px;padding:0 10px;border:0;border-radius:100px;font-size:12px;font-weight:700;cursor:pointer;background:' + (S.role === k ? '#fff' : 'transparent') + ';color:' + (S.role === k ? 'var(--ink)' : 'var(--ink-subtle)') }));
    const tabNote = mode === 'conv' ? 'Conversion rate at each step, plus SPD (sats per working day). Only managers see this tab.' : S.role === 'mgr' ? 'Counts of what the team did. Open Conversions for the rates.' : '';
    /* my results (rep) */
    const myMode = 'kpi', repTab = S.repTab || 'me', me = S.asRep;
    const myHead = [{ label: 'Period', st: 'width:14%;text-align:left;background:var(--bg);color:var(--ink-muted);padding:12px 16px;border-bottom:1px solid var(--line);' },
      ...(myMode === 'kpi' ? KPI.map(([l]) => ({ label: l, st: 'background:var(--bg);color:var(--ink-muted);padding:12px 14px;border-bottom:1px solid var(--line);' })) : CONV.map(([, l]) => ({ label: l, st: 'background:var(--bg);color:var(--ink-muted);padding:12px;border-bottom:1px solid var(--line);text-align:center;white-space:nowrap;' })))];
    const myRows = pick.map((i) => {
      const [, idx, label] = PERIODS[i], a = this.agg(me, idx), t = this.aggMany(ids, idx), cur = idx.length === 1 && idx[0] === cm;
      const st = 'padding-top:10px;padding-bottom:10px;' + (cur ? 'background:var(--brand-tint);' : '');
      const cells = myMode === 'kpi'
        ? KPI.map(([l, f]) => ({ v: n(f(a)), sub: '', st: '', inner: l === 'Sats' ? 'font-weight:700;font-size:17px;color:var(--brand)' : 'font-weight:600;color:var(--ink)' }))
        : CONV.map(([, , f]) => ({ v: f(a), sub: 'Team ' + f(t), st: 'text-align:center;', inner: 'font-weight:700;color:var(--ink)' }));
      return { label: yrLabel(i), st, cells };
    });
    const myTabs = [['me', 'My KPIs'], ['team', 'Team KPIs']].map(([k, l]) => ({ label: l, on: repTab === k, style: tabSt(repTab === k), go: () => this.setState({ repTab: k }) }));
    const myNote = repTab === 'me' ? 'Your own activity for each period.' : 'Everyone\'s activity. Click a period to see the leaderboard, ranked by sats. You\'re highlighted.';
    /* weekly log */
    const lpid = S.asRep, lname = (S.reps[S.asRep] || {}).name || 'Rep';
    const LK = [['e', 'Enrichments'], ['c', 'Calls'], ['cn', 'Connects'], ['p', 'Pitches'], ['b', 'Bookings']];
    const mk = (d, k, l, dis) => { const v = this.day(lpid, d) || {}; return { show: !dis, dash: !!dis, val: v[k] ? String(v[k]) : '', label: fmt(d) + ' ' + l, set: (e) => { const pid0 = this.state.pid; this.state.pid = lpid; this.setVal(d, k, e.target.value); this.state.pid = pid0; } }; };
    const isHol = (d) => (S.hols[lpid] || []).some((h) => !h.half && d >= h.from && d <= h.to);
    const PYK = Object.keys(S0.years || {}).filter((y) => S0.years[y][11].to < S0.months[0].from).sort().pop(), PYM = PYK ? S0.years[PYK] : null, LMS = PYM ? [...PYM, ...S0.months] : S0.months, LOFF = PYM ? 12 : 0;
    const lmIdx = (d) => LMS.findIndex((m) => d >= m.from && d <= m.to), wkIn = (d) => { const st = LMS[lmIdx(d) >= LOFF ? LOFF : 0].from; return Math.floor(Math.round((pd(d) - pd(st)) / 864e5) / 7) + 1; };
    const lmi = S.lmon == null || !LMS[S.lmon] ? cm + LOFF : S.lmon, lm = LMS[lmi];
    const sumOf = (ds) => { const t = { e: 0, c: 0, cn: 0, p: 0, b: 0 }; ds.forEach((d) => { const v = this.day(lpid, d) || {}; t.e += +v.e || 0; if (!isWE(d)) ['c', 'cn', 'p', 'b'].forEach((k) => { t[k] += +v[k] || 0; }); }); return t; };
    const lrows = [], all = [];
    for (let w = lm.from; w <= lm.to; w = add(w, 7)) {
      const wdays = [0, 1, 2, 3, 4, 5, 6].map((k) => add(w, k)).filter((d) => d <= lm.to);
      all.push(...wdays);
      const st = sumOf(wdays);
      lrows.push({ isWeek: true, isDay: false, label: 'Week ' + wkIn(w) + ' · ' + fmt(w) + ' – ' + fmt(wdays[Math.min(4, wdays.length - 1)]), sub: LK.map(([k]) => String(st[k])) });
      wdays.filter((d) => !isWE(d)).forEach((d) => {
        const hol = isHol(d), fut = d > TODAY, tag = d === TODAY ? 'Today' : hol ? 'Holiday' : '';
        lrows.push({ isWeek: false, isDay: true, label: fmt(d, { weekday: 'short', day: 'numeric' }), tag, tagBg: d === TODAY ? '#fff' : 'var(--bg)', tagFg: d === TODAY ? 'var(--brand)' : 'var(--ink-muted)', st: d === TODAY ? 'background:var(--brand-tint);font-weight:700;' : '', inputs: LK.map(([k, l]) => mk(d, k, l, hol || fut)) });
      });
      const sat = add(w, 5);
      const weToday = TODAY === sat || TODAY === add(w, 6);
      if (sat <= lm.to) lrows.push({ isWeek: false, isDay: true, label: 'Sat–Sun', tag: weToday ? 'Today' : '', tagBg: '#fff', tagFg: 'var(--brand)', st: weToday ? 'background:var(--brand-tint);font-weight:700;' : 'color:var(--ink-muted);', inputs: LK.map(([k, l]) => mk(sat, k, l, k !== 'e' || sat > TODAY)) });
    }
    const lt = sumOf(all);
    const wdn = all.filter((d) => !isWE(d) && !isHol(d)).length, wdDone = all.filter((d) => !isWE(d) && !isHol(d) && d <= TODAY).length;
    const lg = {
      who: lname, date: S.date, monthLabel: MN[lmi % 12] + ' ' + lm.to.slice(0, 4), context: fmt(lm.from) + ' – ' + fmt(lm.to) + ' · ' + wdDone + ' of ' + wdn + ' working days done',
      rows: lrows, tot: LK.map(([k]) => lt[k].toLocaleString('en-GB')), totLabel: MN[lmi % 12] + ' total',
      saved: S.saved || 'Autosave on', savedIcon: S.saved ? '✓' : '●', savedFg: S.saved ? 'var(--mint-ink)' : 'var(--ink-muted)',
      pickDate: (e) => { const v = e.target.value; const i = lmIdx(v); if (v && i >= 0) this.setState({ date: v, lmon: i, saved: '' }); },
      prev: () => this.setState({ lmon: Math.max(0, lmi - 1), saved: '' }),
      next: () => this.setState({ lmon: Math.min(LMS.length - 1, lmi + 1), saved: '' }),
      thisMonth: () => this.setState({ lmon: cm + LOFF, date: TODAY, saved: '' })
    };

    /* team numbers (manager) */
    const tlWho = S.tlWho || 'team', tlIds = tlWho === 'team' ? Object.keys(S.reps).filter((id) => !S.reps[id].pm && SEED[id]) : [tlWho];
    const tmi = S.tlmon == null || !LMS[S.tlmon] ? cm + LOFF : S.tlmon, tmm = LMS[tmi];
    const TK = [['e', 'Enrich'], ['c', 'Calls'], ['cn', 'Connects'], ['p', 'Pitches'], ['b', 'Bookings'], ['s', 'Sats']];
    const xpd = { e: X.epd, c: X.cpd, cn: X.cpd * X.cc / 100, p: X.cpd * X.cc / 100 * X.cp / 100, b: X.cpd * X.cc / 100 * X.cp / 100 * X.pb / 100, s: X.bpd };
    const onHol = (id, d) => (S.hols[id] || []).some((h) => !h.half && d >= h.from && d <= h.to);
    const working = (id, d) => { const rr = S.reps[id]; return rr && (!rr.start || rr.start <= d) && (!rr.leave || rr.leave >= d) && !onHol(id, d); };
    const dayTot = (d) => { const t = { e: 0, c: 0, cn: 0, p: 0, b: 0, s: 0 }; tlIds.forEach((id) => { const v = this.day(id, d) || {}; t.e += +v.e || 0; if (!isWE(d)) ['c', 'cn', 'p', 'b', 's'].forEach((k) => { t[k] += +v[k] || 0; }); }); return t; };
    const heads = (d) => tlIds.filter((id) => working(id, d)).length; const hw = (d) => tlIds.filter((id) => working(id, d)).reduce((t, id) => t + cpdF(id), 0);
    const cell = (v, exp, done) => ({ v: v.toLocaleString('en-GB'), col: done && exp > 0 && v < exp * 0.995 ? 'var(--danger)' : 'var(--ink)', bg: done && exp > 0 && v < exp * 0.995 ? 'var(--danger-tint)' : 'transparent' });
    const tlRows = []; const allT = { e: 0, c: 0, cn: 0, p: 0, b: 0, s: 0 }, allX = { e: 0, c: 0, cn: 0, p: 0, b: 0, s: 0 };
    for (let w = tmm.from; w <= tmm.to; w = add(w, 7)) {
      const days = [0, 1, 2, 3, 4].map((k) => add(w, k)).filter((d) => d <= tmm.to);
      const wt = { e: 0, c: 0, cn: 0, p: 0, b: 0, s: 0 }, wx = { e: 0, c: 0, cn: 0, p: 0, b: 0, s: 0 }, rowsW = [];
      days.forEach((d) => { const t = dayTot(d), h = heads(d), done = d <= TODAY; TK.forEach(([k]) => { if (done) { wt[k] += t[k]; wx[k] += xpd[k] * (k === 'e' ? h : hw(d)); } });
        const hol = tlWho !== 'team' && onHol(tlWho, d);
        rowsW.push({ isWeek: false, isDay: true, label: fmt(d, { weekday: 'short', day: 'numeric' }), tag: d === TODAY ? 'Today' : hol ? 'Holiday' : '', rowBg: d === TODAY ? 'var(--brand-tint)' : '', cells: TK.map(([k]) => (d > TODAY || hol ? { v: '—', col: 'var(--ink-subtle)', bg: 'transparent' } : cell(t[k], xpd[k] * (k === 'e' ? h : hw(d)), true))) }); });
      const we = add(w, 5); if (we <= tmm.to && we <= TODAY) { const t1 = dayTot(we), t2 = dayTot(add(w, 6)); wt.e += t1.e + t2.e; }
      TK.forEach(([k]) => { allT[k] += wt[k]; allX[k] += wx[k]; });
      tlRows.push({ isWeek: true, isDay: false, label: 'Week ' + wkIn(w) + ' · ' + fmt(w) + ' – ' + fmt(days[days.length - 1]), cells: TK.map(([k]) => (w > TODAY ? { v: '', col: 'var(--ink-subtle)', bg: 'transparent' } : cell(wt[k], wx[k], true))) }, ...rowsW);
    }
    const tl = { title: tlWho === 'team' ? 'Team productivity' : ((S.reps[tlWho] || {}).name || '') + "'s productivity",
      who: [{ id: 'team', name: 'Team' }, ...Object.keys(S.reps).filter((id) => !S.reps[id].pm).map((id) => ({ id, name: S.reps[id].name }))].map((o) => ({ label: o.name, on: o.id === tlWho, go: () => this.setState({ tlWho: o.id }), style: 'height:34px;padding:0 14px;border:0;border-radius:8px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;background:' + (o.id === tlWho ? 'var(--brand-tint)' : 'transparent') + ';color:' + (o.id === tlWho ? 'var(--brand-ink)' : 'var(--ink-muted)') })),
      heads: TK.map(([, l]) => l), rows: tlRows, monthLabel: MN[tmi % 12] + ' ' + tmm.to.slice(0, 4), range: fmt(tmm.from) + ' – ' + fmt(tmm.to),
      tot: TK.map(([k]) => ({ v: allT[k].toLocaleString('en-GB'), exp: 'of ' + Math.round(allX[k]).toLocaleString('en-GB'), col: allX[k] > 0 && allT[k] < allX[k] * 0.995 ? 'var(--danger)' : 'var(--mint-ink)' })),
      prev: () => this.setState({ tlmon: Math.max(0, tmi - 1) }), next: () => this.setState({ tlmon: Math.min(LMS.length - 1, tmi + 1) }), thisMonth: () => this.setState({ tlmon: cm + LOFF }) };

    const SOURCES = ['Own Business', 'Inbound', 'Outbound', 'Partnership'];
const ST_CHIP = { 'In Play/Live': ['var(--info-tint)', 'var(--info-ink)'], Upside: ['var(--warn-tint)', 'var(--warn-ink)'], Pledge: ['#E8DEEE', '#6940A5'], 'Closed won': ['var(--mint-tint)', 'var(--mint-ink)'], 'Old & Cold': ['var(--danger-tint)', 'var(--danger)'], Dead: ['var(--bg)', 'var(--ink-subtle)'] };
const SRC_IC = { 'Own Business': '', Inbound: '', Outbound: '', Partnership: '' };
const DEV_CATS = [['script', 'Scripts', ''], ['calls', 'Calls to watch', '']];
    const devCat = S.devCat === 'calls' ? 'calls' : 'script', isMgrD = S.role !== 'rep', meD = S.role === 'rep' ? S.asRep : 'mgr';
    const devItems = S.devItems || [];
    const SCRIPTS = S.scripts || [{ id: 'demo', label: 'Demo script', gdoc: 'https://docs.google.com/document/d/1vUmUsE6zHgVuOrDdP4vcAw7UP9yv2mypBay3Z0C0ZVw/edit' }];
    const MDS = SCRIPTS.filter((x) => !x.gdoc);
    const parseScr = (src) => { const secs = []; let cur = null; (src || '').split('\n').map((l) => l.trim()).filter(Boolean).forEach((l) => { if (l.startsWith('## ')) { const m = l.slice(3).match(/^(.*?)\s*\((\d+)\s*min\)$/); cur = { h: m ? m[1] : l.slice(3), mins: m ? +m[2] : 0, items: [] }; secs.push(cur); return; } if (!cur) { cur = { h: '', mins: 0, items: [] }; secs.push(cur); } const k = l.startsWith('### ') ? 'sub' : l.startsWith('- ') ? 'bullet' : l.startsWith('! ') ? 'cue' : l.startsWith('> ') ? 'coach' : 'say'; cur.items.push({ k, t: k === 'say' ? l : l.replace(/^(###|-|!|>)\s*/, '') }); }); return secs; };
    const OBJS = S.objs || [];
    const DEMOS = S.demos || [];
    const OBJ_TAGS = OBJS.length ? ['All', ...[...new Set(OBJS.map((o) => o.tag))]] : [], objF = S.objF || 'All', DEMO_TAGS = ['All', 'Discovery', 'Demo', 'Objections', 'Closing', 'Multi-stakeholder'], demoF = S.demoF || 'All';
    const scrSel = SCRIPTS.find((x) => x.id === S.scrSel) || SCRIPTS[0] || { id: '', label: '', src: '' }, scrEd = S.scrEd, nr = S.newRes, team = Object.keys(S.reps).filter((id) => !S.reps[id].pm && S.reps[id].status !== 'Left');
    const pill = (on) => 'height:32px;padding:0 12px;border-radius:100px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;border:1px solid ' + (on ? 'var(--brand)' : 'var(--line)') + ';background:' + (on ? 'var(--brand-tint)' : '#fff') + ';color:' + (on ? 'var(--brand-ink)' : 'var(--ink-muted)');
    const TAGC = { Discovery: ['var(--info-tint)', 'var(--info-ink)'], Demo: ['var(--brand-tint)', 'var(--brand)'], Objections: ['var(--warn-tint)', 'var(--warn-ink)'], Closing: ['var(--mint-tint)', 'var(--mint-ink)'], 'Multi-stakeholder': ['var(--line)', 'var(--ink-muted)'] };
    const myW = DEMOS.filter((d) => d.watched[meD]).length;
    const dev = { cats: DEV_CATS.map(([k, l, ic]) => ({ label: l, icon: ic, on: k === devCat, go: () => this.setState({ devCat: k, newRes: null }), st: 'display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 16px;border-radius:10px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;border:1px solid ' + (k === devCat ? 'var(--ink)' : 'var(--line)') + ';background:' + (k === devCat ? 'var(--ink)' : '#fff') + ';color:' + (k === devCat ? '#fff' : 'var(--ink)') })),
      multiCat: DEV_CATS.length > 1, showObj: false, notScr: devCat !== 'script' && devCat !== 'calls', isCalls: devCat === 'calls', title: (DEV_CATS.find((c) => c[0] === devCat) || [])[1], canAdd: isMgrD, isScr: devCat === 'script', isDemo: devCat === 'demo', isLib: devCat === 'sop' || devCat === 'train',
      scrTabs: MDS.map((x) => ({ label: x.label, go: () => this.setState({ scrSel: x.id, scrEd: null }), st: pill(x.id === scrSel.id) })), scrLabel: scrSel.label, hasScr: SCRIPTS.length > 0, noScr: !SCRIPTS.length, noObj: !OBJS.length, hasObj: OBJS.length > 0, noDemo: !DEMOS.length, noItems: !devItems.filter((x) => x.cat === devCat).length, delScr: () => this.setState({ scripts: SCRIPTS.filter((x) => x.id !== scrSel.id), scrSel: null, scrEd: null, scrRm: null }),
      links: SCRIPTS.filter((x) => x.gdoc).map((x) => ({ label: x.label, href: x.gdoc, del: () => this.setState({ scripts: SCRIPTS.filter((y) => y.id !== x.id) }) })), hasLinks: SCRIPTS.some((x) => x.gdoc), hasMd: MDS.length > 0,
      scrList: SCRIPTS.map((x) => { const on = x.id === scrSel.id; return { label: x.label, isDoc: !!x.gdoc, isTxt: !x.gdoc, on: on ? 'page' : 'false', go: () => this.setState({ scrSel: x.id, scrEd: null, scrFull: false }), st: 'display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border:0;border-radius:10px;font:inherit;font-size:14px;font-weight:' + (on ? '800' : '600') + ';text-align:left;cursor:pointer;background:' + (on ? 'var(--brand-tint)' : 'transparent') + ';color:' + (on ? 'var(--brand-ink)' : 'var(--ink-muted)') }; }),
      fullOn: S.scrFull ? 'true' : 'false', fullLabel: S.scrFull ? 'Exit full screen' : 'Full screen', fullIcon: S.scrFull ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', toggleFull: () => this.setState({ scrFull: !S.scrFull }),
      paneSt: S.scrFull ? 'position:fixed;inset:0;z-index:80;background:#fff;display:flex;flex-direction:column;min-width:0' : 'min-width:0;display:flex;flex-direction:column',
      selDoc: !!scrSel.gdoc, docUrl: scrSel.gdoc || '', docEmbed: (() => { const m = /\/d\/([\w-]+)/.exec(scrSel.gdoc || ''); return m ? 'https://docs.google.com/document/d/' + m[1] + '/preview' : ''; })(), selLabel: scrSel.label || '', selTxt: !scrSel.gdoc && SCRIPTS.length > 0,
      secs: parseScr(scrSel.src).map((x, i) => ({ n: String(i + 1), id: 'scr-sec-' + i, href: '#scr-sec-' + i, h: x.h || 'Intro', hasMin: x.mins > 0, mins: x.mins + ' min', items: x.items.map((it) => ({ t: it.t, say: it.k === 'say', sub: it.k === 'sub', bullet: it.k === 'bullet', cue: it.k === 'cue', coach: it.k === 'coach' })) })),
      totMin: (() => { const m = parseScr(scrSel.src).reduce((t, x) => t + x.mins, 0); return m ? '~' + m + ' min' : ''; })(), hasTot: parseScr(scrSel.src).some((x) => x.mins > 0),
      scrEditing: scrEd != null && !scrSel.gdoc && SCRIPTS.length > 0, scrView: scrEd == null && !scrSel.gdoc && SCRIPTS.length > 0, editScr: () => this.setState({ scrEd: toBlocks(scrSel.src) }), cancelScr: () => this.setState({ scrEd: null }),
      edRows: (Array.isArray(scrEd) ? scrEd : []).map((b, i, all) => { const setB = (patch) => this.setState({ scrEd: this.state.scrEd.map((x, j) => (j === i ? { ...x, ...patch } : x)) }); const move = (d) => { const a = [...this.state.scrEd]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; this.setState({ scrEd: a }); };
        const sec = b.k === 'sec'; return { t: b.t, ph: (BLOCK_TYPES.find((x) => x[0] === b.k) || [])[3] || '', opts: BLOCK_TYPES.map(([v, , l]) => ({ v, l, sel: v === b.k })), setK: (e) => setB({ k: e.target.value }), setT: (e) => setB({ t: e.target.value }),
          up: () => move(-1), down: () => move(1), del: () => this.setState({ scrEd: this.state.scrEd.filter((_, j) => j !== i) }), noUp: i === 0, canDown: i < all.length - 1,
          rowSt: 'display:grid;grid-template-columns:160px minmax(0,1fr) auto;gap:8px;align-items:start;padding:8px;border-radius:10px;' + (sec ? 'margin-top:10px;background:var(--brand-tint);border:1px solid var(--brand-tint)' : 'background:#fff;border:1px solid var(--line)'), fw: sec || b.k === 'sub' ? '800' : '500' }; }),
      addSec: () => this.setState({ scrEd: [...(this.state.scrEd || []), { k: 'sec', t: '' }, { k: 'say', t: '' }] }), addLine: () => this.setState({ scrEd: [...(this.state.scrEd || []), { k: 'say', t: '' }] }),
      confirmDel: S.scrRm === scrSel.id, notConfirmDel: S.scrRm !== scrSel.id, askDel: () => this.setState({ scrRm: scrSel.id }), keepScr: () => this.setState({ scrRm: null }),
      saveScr: () => this.setState({ scripts: SCRIPTS.map((x) => x.id === scrSel.id ? { ...x, src: fromBlocks(this.state.scrEd) } : x), scrEd: null }),
      objTabs: OBJ_TAGS.map((t) => ({ label: t === 'All' ? 'All ' + OBJS.length : t, go: () => this.setState({ objF: t }), st: pill(t === objF) })),
      objs: OBJS.filter((o) => objF === 'All' || o.tag === objF).map((o, i) => { const op = S.objOpen === o.id; return { n: String(OBJS.indexOf(o) + 1), q: o.q, a: o.a, tag: o.tag, open: op, exp: op ? 'true' : 'false', rot: op ? '180deg' : '0deg', bg: op ? 'var(--brand-tint)' : '#fff', go: () => this.setState({ objOpen: op ? null : o.id }), del: () => this.setState({ objs: OBJS.filter((y) => y.id !== o.id) }) }; }),
      demoTabs: (DEMOS.length ? DEMO_TAGS : []).map((t) => ({ label: t === 'All' ? 'All ' + DEMOS.length : t + ' ' + DEMOS.filter((d) => d.tags.includes(t)).length, go: () => this.setState({ demoF: t }), st: pill(t === demoF) })),
      myW: String(myW), totW: String(DEMOS.length), wPct: (DEMOS.length ? Math.round(myW / DEMOS.length * 100) : 0) + '%', isRepV: !isMgrD,
      demos: DEMOS.filter((d) => demoF === 'All' || d.tags.includes(demoF)).map((d) => { const w = !!d.watched[meD], wn = team.filter((id) => d.watched[id]); return { ...d, won: d.out === 'Closed won', outBg: d.out === 'Closed won' ? 'var(--mint-tint)' : 'var(--brand-tint)', outCol: d.out === 'Closed won' ? 'var(--mint-ink)' : 'var(--brand)',
        tagL: d.tags.map((t) => ({ t, bg: (TAGC[t] || TAGC.Demo)[0], col: (TAGC[t] || TAGC.Demo)[1] })), mom: (d.moments || '').split(';').map((x) => x.trim()).filter(Boolean).map((x) => { const m = x.match(/^(\d{1,2}:\d{2})\s*(.*)$/); return { t: m ? m[1] : '•', l: m ? m[2] : x }; }), hasMom: !!(d.moments || '').trim(),
        hasLink: !!d.link, noLink: !d.link, w, wLabel: w ? '✓ Watched' : 'Mark as watched', wBg: w ? 'var(--mint-tint)' : '#fff', wCol: w ? 'var(--mint-ink)' : 'var(--ink)', wBd: w ? 'var(--mint-tint)' : 'var(--line)', toggleW: () => this.setState({ demos: DEMOS.map((y) => y.id === d.id ? { ...y, watched: { ...y.watched, [meD]: !w } } : y) }),
        wBy: 'Watched by ' + wn.length + '/' + team.length + (wn.length ? ': ' + wn.map((id) => S.reps[id].name).join(', ') : ''), del: () => this.setState({ demos: DEMOS.filter((y) => y.id !== d.id) }) }; }),
      items: devItems.filter((x) => x.cat === devCat).map((x) => ({ ...x, icon: (DEV_CATS.find((c) => c[0] === x.cat) || [])[2], updTxt: 'Updated ' + fmt(x.upd, { day: 'numeric', month: 'short' }), hasLink: !!x.link, del: () => this.setState({ devItems: devItems.filter((y) => y.id !== x.id) }) })),
      kind: nr ? nr.kind : '', btnLabel: devCat === 'script' ? '+ Add objection' : devCat === 'demo' ? '+ Add demo' : '+ Add resource', addLabel: nr && nr.kind === 'scr' ? '+ Add script' : devCat === 'script' ? '+ Add objection' : devCat === 'demo' ? '+ Add demo' : '+ Add resource',
      adding: !!nr, nr: nr || {}, aObj: devCat === 'script' && !!nr && nr.kind !== 'scr', aScr: !!nr && nr.kind === 'scr', openScr: () => this.setState({ newRes: { kind: 'scr', title: '', desc: '' }, nrErr: '' }), aDemo: devCat === 'demo', aLib: devCat === 'sop' || devCat === 'train',
      openAdd: () => this.setState({ newRes: { title: '', desc: '', link: '', len: '', q: '', a: '', tag: '', rep: '', out: 'Closed won', val: '', why: '', moments: '', tags: [] }, nrErr: '' }), cancel: () => this.setState({ newRes: null }), err: S.nrErr || '', hasErr: !!S.nrErr,
      setNr: Object.fromEntries(['title', 'desc', 'link', 'len', 'q', 'a', 'tag', 'rep', 'out', 'val', 'why', 'moments'].map((k) => [k, (e) => this.setState({ newRes: { ...S.newRes, [k]: e.target.value }, nrErr: '' })])),
      nrTags: DEMO_TAGS.slice(1).map((t) => { const on = !!nr && (nr.tags || []).includes(t); return { t, st: pill(on), on: on ? 'true' : 'false', go: () => this.setState({ newRes: { ...S.newRes, tags: on ? S.newRes.tags.filter((x) => x !== t) : [...(S.newRes.tags || []), t] } }) }; }),
      repOpts: team.map((id) => ({ v: S.reps[id].name, sel: !!nr && nr.rep === S.reps[id].name })), outOpts: ['Closed won', 'Pledge', 'Upside', 'In Play/Live'].map((v) => ({ v, sel: !!nr && nr.out === v })),
      save: () => { const T = (x) => (x || '').trim(), L = T(nr.link); if (L && !/^https?:\/\//i.test(L)) return this.setState({ nrErr: 'Links must start with https://' });
        if (nr.kind === 'scr') { if (!T(nr.title)) return this.setState({ nrErr: 'Name the script.' }); if (!/docs\.google\.com\/document\/d\//.test(L)) return this.setState({ nrErr: 'Paste the Google Doc link.' }); const id = 's' + Date.now(); return this.setState({ scripts: [...SCRIPTS, L ? { id, label: T(nr.title), gdoc: L } : { id, label: T(nr.title), src: '' }], scrSel: id, newRes: null, scrEd: L ? null : [{ k: 'sec', t: '' }, { k: 'say', t: '' }] }); }
        if (devCat === 'script') { if (!T(nr.q) || !T(nr.a)) return this.setState({ nrErr: 'Add the objection and the answer.' }); return this.setState({ objs: [...OBJS, { id: 'o' + Date.now(), tag: T(nr.tag) || 'Other', q: T(nr.q), a: T(nr.a) }], newRes: null }); }
        if (devCat === 'demo') { if (!T(nr.title)) return this.setState({ nrErr: 'Add a title.' }); if (!(nr.tags || []).length) return this.setState({ nrErr: 'Pick at least one skill.' }); return this.setState({ demos: [{ id: 'v' + Date.now(), title: T(nr.title), rep: nr.rep || (team[0] ? S.reps[team[0]].name : ''), len: T(nr.len), tags: nr.tags, out: nr.out, val: T(nr.val) ? (T(nr.val).startsWith('£') ? T(nr.val) : '£' + T(nr.val)) : '', why: T(nr.why), moments: T(nr.moments), link: L, watched: {} }, ...DEMOS], newRes: null, demoF: 'All' }); }
        if (!T(nr.title)) return this.setState({ nrErr: 'Add a title.' });
        this.setState({ devItems: [{ id: 'd' + Date.now(), cat: devCat, title: T(nr.title), desc: T(nr.desc), link: L, len: T(nr.len), who: 'Team manager', upd: TODAY }, ...devItems], newRes: null }); } };

    // ---------- Calls to watch ----------
    const TOUR = [
      { hl: 'tab', title: 'Calls to watch', body: 'Your library of great calls lives in Training. Reps learn from real examples: discovery, objections, closing.', go: { page: 'dev', devCat: 'calls', callSel: null, newCall: null } },
      { hl: 'add', title: 'Add a call', body: 'Reps drop their calls in for review. + Add call: pick the opportunity, choose the call type (Demo, Results Non DM, Results DM), the date it happened, and paste the Salesloft or Teams link.', go: { callSel: null } },
      { hl: 'card', title: 'Your calls', body: 'Each row is one call: date, opportunity, type, rep and review status. ▶ Play opens it beside the app; click the row for notes.', go: { callSel: null } },
      { hl: 'actions', title: 'Watch it', body: '▶ Play call opens it in a Salesloft or Teams window beside the app, so you watch and take notes side by side. Managers click Mark as reviewed when done, and the rep sees ✓ Reviewed.', go: { callSel: '__first' } },
      { hl: 'moments', title: 'Manager’s notes', body: 'You write what the rep should know, with a time if it points to a moment (e.g. 11:30 Dig deeper here). Only that rep sees them when they open their call.', go: { callSel: '__first' } },
      { hl: 'notes', title: 'Notes with timestamps', body: 'Reps write their own notes on their calls. As manager you see the rep’s notes next to yours. Reps only ever see their own calls and notes.', go: { callSel: '__first' } },
      { hl: 'opp', title: 'Linked opportunity', body: 'Every call belongs to an opportunity. Opportunity → jumps to the deal, and the deal page links back to its calls.', go: { callSel: '__first' } },
    ];
    const CALL_TYPES = ['Demo', 'Results (Non DM)', 'Results (DM)'];
    const tourOn = S.tour != null, TOUR_DEMO = { id: 'demo-call', title: 'Discovery that finds the real pain', link: '', src: 'Salesloft', pid: Object.keys(S.reps).find((k) => !S.reps[k].pm) || 'mgr', len: '32:10', why: 'Asks 3 layers deep on one challenge before showing anything.', type: 'Demo', opp: ((S.oppNew || [])[0] || {}).key || '', moments: [{ ts: '04:10', text: 'Sets a clear agenda' }, { ts: '11:30', text: 'Finds the real pain' }, { ts: '27:00', text: 'Locks the next step' }] };
    const CALLS0 = S.calls || [], CALLSM = S.role === 'rep' ? CALLS0.filter((c) => c.training || c.pid === S.asRep || c.by === S.asRep) : CALLS0, CALLS = tourOn && !CALLSM.length ? [TOUR_DEMO] : CALLSM;
    const CN = S.callNotes || {}, cnOf = (cid, pid) => CN[cid + '|' + pid] || { watched: false, notes: [] };
    const setCN = (cid, pid, patch) => { const k = cid + '|' + pid; this.setState({ callNotes: { ...(this.state.callNotes || {}), [k]: { ...cnOf(cid, pid), ...patch } } }); };
    const srcOf = (l) => /salesloft/i.test(l) ? 'Salesloft' : /teams|sharepoint|microsoft|stream/i.test(l) ? 'Teams' : 'Call';
    const SRC_COL = { Salesloft: ['var(--brand-ink)', 'var(--brand-tint)', 'var(--brand-ink)'], Teams: ['var(--mint-ink)', 'var(--mint-tint)', 'var(--mint-ink)'], Call: ['var(--ink)', 'var(--line)', 'var(--ink-muted)'] };
    const tsSec = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec((t || '').trim()); return m ? +m[1] * 60 + +m[2] : 1e9; };
    const teamIds = Object.keys(S.reps).filter((id) => !S.reps[id].pm && S.reps[id].status !== 'Left');
    const oppName = (k) => ((S0.oppNew || []).find((o) => o.key === k) || {}).name || '';
    const goOppK = (k) => { const o = (S0.oppNew || []).find((x) => x.key === k); if (!o) return; const mi = S0.months.findIndex((mm) => (o.sat || o.booked) >= mm.from && (o.sat || o.booked) <= mm.to); this.setState({ page: 'opp', oppY: null, oppM: mi < 0 ? o.m : mi, oppSel: k, tour: null }); };
    const cf = S.callF || 'All', csel0 = CALLS.find((c) => c.id === S.callSel) || null, csel = csel0 && (isMgrD || csel0.training || csel0.pid === meD || csel0.by === meD || csel0.id === 'demo-call') ? csel0 : null, callRep = csel && csel.pid && csel.pid !== 'mgr' ? csel.pid : null, nwho = isMgrD ? (callRep || 'all') : meD;
    const whoName = (id) => id === 'mgr' ? 'Manager' : ((S.reps[id] || {}).name || 'Rep');
    const hl = (k) => (tourOn && TOUR[S.tour] && TOUR[S.tour].hl === k ? 'box-shadow:0 0 0 3px var(--brand),0 0 0 8px rgba(155,0,255,.18);position:relative;z-index:61;border-radius:12px;' : '');
    const ownCall = (c) => isMgrD || !!c.training || c.pid === meD || c.by === meD;
    const callCard = (c) => { const own = ownCall(c), sc = SRC_COL[c.src] || SRC_COL.Call, mine = cnOf(c.id, meD), wn = teamIds.filter((id) => cnOf(c.id, id).watched).length;
      const ttl = oppName(c.opp) || c.title || 'Call'; const d = c.date || c.added; return { ...c, title: ttl, dateTxt: d ? fmt(d, { day: 'numeric', month: 'short', year: 'numeric' }) : '', play: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); if (!c.link) return; const w = Math.min(980, Math.round(screen.availWidth * 0.55)), h = Math.round(screen.availHeight * 0.85); try { window.open(c.link, 'lfcall', 'popup=yes,width=' + w + ',height=' + h + ',left=' + (screen.availWidth - w) + ',top=20'); } catch (e) {} }, meta: [c.type, (S.reps[c.pid] || {}).name || (c.pid === 'mgr' ? 'Manager' : ''), d ? fmt(d, { day: 'numeric', month: 'short', year: 'numeric' }) : ''].filter(Boolean).join(' · '), embed: c.link || '', thumbBg: sc[0], badgeBg: sc[1], badgeCol: sc[2], repName: c.training ? 'Whole team' : (S.reps[c.pid] || {}).name || '', watched: !!mine.watched, notWatched: !mine.watched, nNotes: (() => { const n = isMgrD ? [...teamIds, 'mgr'].reduce((t, id) => t + (cnOf(c.id, id).notes || []).length, 0) : (mine.notes || []).length; return n + ' note' + (n === 1 ? '' : 's'); })(), wBy: wn + '/' + teamIds.length + ' watched', hasOpp: !!(c.opp && oppName(c.opp)), oppName: oppName(c.opp), tagL: c.type || '', typeTxt: c.type || '—', revTxt: c.training ? '● Training' : c.reviewed ? '✓ Reviewed' : (isMgrD ? 'To review' : 'Waiting for review'), revSt: c.training ? 'background:var(--brand-tint);color:var(--brand-ink)' : c.reviewed ? 'background:var(--mint-tint);color:var(--mint-ink)' : 'background:var(--warn-tint);color:var(--warn-ink)', wTxt: mine.watched ? '✓ Watched' : 'Not watched', wPressed: mine.watched ? 'true' : 'false', wSt: mine.watched ? 'border:1px solid var(--mint-tint);background:var(--mint-tint);color:var(--mint-ink)' : 'border:1px solid var(--line);background:#fff;color:var(--ink-subtle)', toggleW: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); setCN(c.id, meD, { watched: !cnOf(c.id, meD).watched }); }, open: own ? () => this.setState({ callSel: c.id, noteTs: '', noteTxt: '', momTs: '', momTxt: '', notesWho: null }) : () => {}, cur: own ? 'pointer' : 'default', rowTip: own ? 'Open call' : 'Only the rep on this call and the manager can open it', hl: hl('card') }; };
    const nc = S.newCall;
    const rf = isMgrD ? (S.callRepF || '') : '', repOk = (c) => !rf || c.training || c.pid === rf || (!c.pid && c.by === rf);
    const fOk = (c, t) => !repOk(c) ? false : t === 'All' || (t === 'Training' ? !!c.training : t === 'To review' ? !c.reviewed && !c.training : t === 'Reviewed' ? !!c.reviewed && !c.training : c.type === t);
    const calls = { list: CALLS.filter((c) => fOk(c, cf)).slice().sort((a, b) => String(b.date || b.added || '').localeCompare(String(a.date || a.added || ''))).map(callCard), none: !CALLS.length, some: CALLS.length > 0, isLib: !csel, isDetail: !!csel, canAdd: true, isMgr: isMgrD, notMgr: !isMgrD, pickRep: (e) => this.setState({ callRepF: e.target.value }), repF: [{ v: '', l: 'All reps' }, ...teamIds.map((id) => ({ v: id, l: S.reps[id].name + ' (' + CALLS0.filter((c) => c.pid === id && !c.reviewed).length + ' to review)' }))].map((o) => ({ ...o, sel: o.v === rf })), noneTxt: isMgrD ? 'When reps add their calls, they appear here for you to review.' : 'Click + Add call to send a call to your manager for review.',
      filters: ['All', 'To review', 'Reviewed', ...CALL_TYPES].map((t) => ({ label: t + ' ' + CALLS.filter((c) => fOk(c, t)).length, go: () => this.setState({ callF: t }), st: pill(t === cf) })),
      openAdd: () => this.setState({ newCall: { link: '', opp: '', type: '', date: TODAY }, ncErr: '' }), adding: !!nc, nc: nc || {}, ncErr: S.ncErr || '', hasNcErr: !!S.ncErr,
      setNc: Object.fromEntries(['link', 'opp', 'date', 'name'].map((k) => [k, (e) => this.setState({ newCall: { ...this.state.newCall, [k]: e.target.value }, ncErr: '' })])),
      ncTypes: CALL_TYPES.map((t) => { const on = !!nc && nc.type === t; return { t, on: on ? 'true' : 'false', st: pill(on), go: () => this.setState({ newCall: { ...this.state.newCall, type: t }, ncErr: '' }) }; }),
      repOpts: [...teamIds, 'mgr'].map((id) => ({ v: id, l: id === 'mgr' ? 'Me (manager)' : S.reps[id].name, sel: !!nc && nc.pid === id })),
      isTrainNc: !!nc && nc.opp === '__training', oppOpts: [{ v: '', l: 'Choose an opportunity', sel: !!nc && !nc.opp }, ...(isMgrD ? [{ v: '__training', l: 'No opportunity – training call for the whole team', sel: !!nc && nc.opp === '__training' }] : []), ...(S0.oppNew || []).filter((o) => isMgrD || o.pid === meD).slice().sort((a, b) => String(b.sat || b.booked).localeCompare(String(a.sat || a.booked))).map((o) => ({ v: o.key, l: o.name + ' · ' + ((S.reps[o.pid] || {}).name || 'Manager') + ' · ' + fmt(o.sat || o.booked, { day: 'numeric', month: 'short' }), sel: !!nc && nc.opp === o.key }))],
      cancelAdd: () => this.setState({ newCall: null, ncErr: '' }),
      saveAdd: () => { const l = (nc.link || '').trim(), tr = isMgrD && nc.opp === '__training', o = (S0.oppNew || []).find((x) => x.key === nc.opp); if (tr && !(nc.name || '').trim()) return this.setState({ ncErr: 'Give the training call a name.' }); if (!o && !tr) return this.setState({ ncErr: 'Choose the opportunity this call is for.' }); if (!nc.type) return this.setState({ ncErr: 'Choose the call type.' }); if (!nc.date) return this.setState({ ncErr: 'Add the date the call happened.' }); if (nc.date > TODAY) return this.setState({ ncErr: 'The call date can’t be in the future.' }); if (!/^https?:\/\//i.test(l)) return this.setState({ ncErr: 'Paste the full Salesloft or Teams link (starting https://).' });
        const base = { title: tr ? nc.name.trim() : o.name, link: l, src: srcOf(l), pid: tr ? 'mgr' : o.pid, opp: tr ? '' : o.key, training: tr, type: nc.type, date: nc.date };
        if (nc.editId) return this.setState({ calls: CALLS0.map((x) => (x.id === nc.editId ? { ...x, ...base } : x)), newCall: null, callSel: nc.editId });
        const id = 'c' + Date.now().toString(36); this.setState({ calls: [{ id, ...base, by: meD, moments: [], added: TODAY }, ...CALLS0], newCall: null, callSel: id }); }, ncTitle: nc && nc.editId ? 'Edit call' : 'Add a call to watch', ncBtn: nc && nc.editId ? 'Save changes' : 'Add call',
      tourBtn: () => this.setState({ tour: 0, page: 'dev', devCat: 'calls', callSel: null, newCall: null }), hlAdd: hl('add'), hlTab: hl('tab') };
    if (csel) { const c = callCard(csel), isAll = nwho === 'all', my = isAll ? { notes: [...teamIds, 'mgr'].flatMap((id) => (cnOf(csel.id, id).notes || []).map((n) => ({ ...n, who: whoName(id), whoId: id }))) } : cnOf(csel.id, nwho), isMe = nwho === meD, srcBy = isAll ? 'Everyone’s notes' : isMe ? 'My notes' : whoName(nwho) + '’s notes';
      Object.assign(calls, { c, back: () => this.setState({ callSel: null }), hasLink: !!csel.link, mine: isMe || isAll, canDel: isMgrD || csel.by === meD, popOut: () => { if (!csel.link) return; const w = Math.min(980, Math.round(screen.availWidth * 0.55)), h = Math.round(screen.availHeight * 0.85); try { window.open(csel.link, 'lfcall', 'popup=yes,width=' + w + ',height=' + h + ',left=' + (screen.availWidth - w) + ',top=20'); } catch (e) {} },
        showRev: isMgrD && !csel.training, toggleRev: () => this.setState({ calls: CALLS0.map((x) => (x.id === csel.id ? { ...x, reviewed: x.reviewed ? null : { by: meD, at: TODAY } } : x)) }), revBtn: csel.reviewed ? '✓ Reviewed' : 'Mark as reviewed', revBtnSt: csel.reviewed ? 'border:1px solid var(--mint-tint);background:var(--mint-tint);color:var(--mint-ink)' : 'border:0;background:var(--mint-ink);color:#fff', wLabel: cnOf(csel.id, meD).watched ? '✓ Watched' : 'Mark as watched', wBg: cnOf(csel.id, meD).watched ? 'var(--mint-tint)' : '#fff', wCol: cnOf(csel.id, meD).watched ? 'var(--mint-ink)' : 'var(--ink)',
        moments: (csel.moments || []).slice().sort((a, b) => tsSec(a.ts) - tsSec(b.ts)).map((m) => ({ ...m, ts: m.ts === '--:--' ? '' : m.ts, del: () => this.setState({ calls: CALLS0.map((x) => (x.id === csel.id ? { ...x, moments: (x.moments || []).filter((y) => y !== m) } : x)) }) })), noMoments: !(csel.moments || []).length,
        momTs: S.momTs || '', momTxt: S.momTxt || '', setMomTs: (e) => this.setState({ momTs: e.target.value }), setMomTxt: (e) => this.setState({ momTxt: e.target.value }),
        addMoment: () => { const ts = (this.state.momTs || '').trim(), tx = (this.state.momTxt || '').trim(); if (!tx) return this.setState({ momErr: 'Write what they should know.' }); if (ts && tsSec(ts) === 1e9) return this.setState({ momErr: 'Use mm:ss for the time, e.g. 04:10.' }); this.setState({ calls: CALLS0.map((x) => (x.id === csel.id ? { ...x, moments: [...(x.moments || []), { ts: ts || '--:--', text: tx }] } : x)), momTs: '', momTxt: '', momErr: '' }); }, hasMomErr: !!S.momErr, momErrTxt: S.momErr || '',
        momSub: csel.training ? 'the whole team sees these' : isMgrD ? (callRep ? 'only ' + whoName(callRep) + ' and you see these' : 'shown to the rep on this call') : 'from your manager', noMomTxt: isMgrD ? 'Add what ' + (csel.training ? 'the team' : callRep ? whoName(callRep) : 'the rep') + ' should know. Add a time to point to a moment in the call.' : 'No notes from your manager yet.',
        notesTitle: srcBy, notes: (my.notes || []).slice().sort((a, b) => tsSec(a.ts) - tsSec(b.ts)).map((n) => ({ ...n, ts: n.ts === '--:--' ? '' : n.ts, hasWho: isAll, canDel: isMe || (isAll && n.whoId === meD), del: () => setCN(csel.id, meD, { notes: (cnOf(csel.id, meD).notes || []).filter((y) => y.id !== n.id) }) })), noNotes: !(my.notes || []).length, noNotesTxt: isAll ? 'No one has added notes yet.' : !isMe ? whoName(nwho) + ' hasn’t added notes yet.' : 'No notes yet. Add a time and what you noticed as you watch.',
        noteTs: S.noteTs || '', noteTxt: S.noteTxt || '', setNoteTs: (e) => this.setState({ noteTs: e.target.value }), setNoteTxt: (e) => this.setState({ noteTxt: e.target.value }),
        addNote: () => { const ts = (this.state.noteTs || '').trim(), tx = (this.state.noteTxt || '').trim(); if (!tx) return this.setState({ callErr: 'Write what you noticed.' }); if (ts && tsSec(ts) === 1e9) return this.setState({ callErr: 'Use mm:ss for the time, e.g. 12:45.' }); setCN(csel.id, meD, { notes: [...(cnOf(csel.id, meD).notes || []), { id: 'n' + Date.now().toString(36), ts: ts || '--:--', text: tx }] }); this.setState({ noteTs: '', noteTxt: '', callErr: '' }); },
        callErr: S.callErr || '', callErrTxt: S.callErr || '', hasCallErr: !!S.callErr, notesSub: isMgrD ? (isAll ? 'each rep’s own notes' : isMe ? 'only you see these' : 'written by ' + whoName(nwho)) : 'only you and your manager see these',
        whoOpts: [{ v: 'all', l: 'Everyone' }, { v: meD, l: 'Me' }, ...teamIds.filter((id) => id !== meD).map((id) => ({ v: id, l: S.reps[id].name + (cnOf(csel.id, id).watched ? ' ✓' : '') }))].map((o) => ({ ...o, sel: o.v === nwho })), pickWho: (e) => this.setState({ notesWho: e.target.value }),
        canEdit: isMgrD || csel.by === meD, edit: () => this.setState({ newCall: { opp: csel.training ? '__training' : csel.opp, type: csel.type || '', date: csel.date || TODAY, link: csel.link || '', name: csel.training ? csel.title : '', editId: csel.id }, ncErr: '' }), goOpp: () => goOppK(csel.opp), del: () => this.setState({ calls: CALLS0.filter((x) => x.id !== csel.id), callSel: null }), hlActions: hl('actions'), hlMoments: hl('moments'), hlNotes: hl('notes'), hlOpp: hl('opp') }); }
    // ---------- guided tour ----------
    const tour = tourOn ? (() => { const i = Math.min(S.tour, TOUR.length - 1), st = TOUR[i]; const apply = (k) => { const g = { ...TOUR[k].go }; if (g.callSel === '__first') g.callSel = (CALLS[0] || TOUR_DEMO).id; this.setState({ tour: k, ...g }); };
      return { on: true, n: (i + 1) + ' of ' + TOUR.length, title: st.title, body: st.body, canBack: i > 0, last: i === TOUR.length - 1, notLast: i < TOUR.length - 1, next: () => apply(i + 1), back: () => apply(i - 1), close: () => this.setState({ tour: null, callSel: CALLS0.find((c) => c.id === this.state.callSel) ? this.state.callSel : null }), demoNote: !CALLS0.length }; })() : { on: false };
    const pageSt = (on) => 'display:flex;align-items:center;gap:8px;width:100%;text-align:left;min-height:44px;padding:0 12px;margin-bottom:2px;border:0;border-radius:10px;font-size:15px;font-weight:700;cursor:pointer;background:' + (on ? 'var(--brand-tint)' : 'transparent') + ';color:' + (on ? 'var(--brand-ink)' : 'var(--ink)');
    const pages = [['dash', 'Performance', '▦'], ['log', 'Productivity', '✎']].map(([k, l, ic]) => ({ label: l, icon: ic, cur: S.page === k ? 'page' : 'false', style: pageSt(S.page === k), go: () => this.setState({ page: k }) }));
    /* setup */
    const spid = S.spid || 'p1', baseY = S0.months[11].to.slice(0, 4);
    const ALLY = { [baseY]: S0.months, ...S0.years }, ylist = Object.keys(ALLY).sort(), ySel = S.ySel && ALLY[S.ySel] ? S.ySel : this.curYear(), ME = ALLY[ySel];
    const wkOf = (d) => Math.floor(Math.round((pd(d) - pd(ME[0].from)) / 864e5) / 7) + 1;
    const setM = (i, f, v) => { if (!v) return; if (ySel === baseY) return this.setMonth(i, f, v); const ms = ME.map((m) => ({ ...m })); ms[i][f] = v; this.setState({ years: { ...this.state.years, [ySel]: ms } }); };
    const surows = ME.map((m, i) => ({ name: MN[i], from: m.from, to: m.to, labFrom: MN[i] + ' starts', labTo: MN[i] + ' ends', st: ySel === baseY && i === cm ? 'background:var(--brand-tint);' : '', weeks: String(Math.round((Math.round((pd(m.to) - pd(m.from)) / 864e5) + 1) / 7)), net: String(wdays(m.from, m.to)), wk: wkOf(m.from) + '–' + wkOf(m.to), setFrom: (e) => setM(i, 'from', e.target.value), setTo: (e) => setM(i, 'to', e.target.value) }));
    const HL = (S.hols[spid] || []).map((h, i) => ({ h, i })).sort((a, b) => (a.h.from < b.h.from ? -1 : 1));
    const lastY = ylist[ylist.length - 1], nextY = String(+lastY + 1);
    const ytab = (on) => 'min-height:36px;padding:0 14px;border:0;border-radius:8px;font-size:14px;font-weight:700;cursor:pointer;background:' + (on ? 'var(--brand-tint)' : 'transparent') + ';color:' + (on ? 'var(--brand-ink)' : 'var(--ink-muted)');
    const su = {
      year: ySel, rows: surows, weeks: String(surows.reduce((x, r) => x + +r.weeks, 0)), net: String(surows.reduce((x, r) => x + +r.net, 0)),
      years: ylist.map((y) => ({ label: y, on: y === ySel, cur: y === this.curYear(), tagBg: y === ySel ? 'rgba(255,255,255,.2)' : 'var(--brand-tint)', tagFg: y === ySel ? '#fff' : 'var(--brand)', style: ytab(y === ySel), go: () => this.setState({ ySel: y }) })),
      nextYear: nextY, addYear: () => this.setState({ years: { ...this.state.years, [nextY]: ALLY[lastY].map((m) => ({ from: add(m.from, 364), to: add(m.to, 364) })) }, ySel: nextY }),
      canRemove: ySel !== baseY && ySel === lastY, removeLabel: 'Remove ' + ySel, removeYear: () => { const y = { ...this.state.years }; delete y[ySel]; this.setState({ years: y, ySel: baseY }); },
      reset: () => this.setState({ months: DEF_MONTHS.map((m) => ({ ...m })) }),
      pid: spid, people: PEOPLE.map((p) => ({ id: p.id, name: p.name })), pickPerson: (e) => this.setState({ spid: e.target.value }),
      holNote: '',
      hf: S.hf, hfFrom: (e) => this.setState({ hf: { ...S.hf, from: e.target.value } }), hfTo: (e) => this.setState({ hf: { ...S.hf, to: e.target.value } }), hfWhy: (e) => this.setState({ hf: { ...S.hf, why: e.target.value } }),
      addHol: () => { const f = S.hf; if (!f.from) return; const to = f.to || f.from, h = { from: f.from < to ? f.from : to, to: f.from < to ? to : f.from, why: f.why.trim() }; this.setState({ hols: { ...S.hols, [spid]: [...(S.hols[spid] || []), h] }, hf: { from: '', to: '', why: '' } }); },
      hols: HL.map(({ h, i }) => ({ dates: h.from === h.to ? fmt(h.from, { day: 'numeric', month: 'short', year: 'numeric' }) : fmt(h.from) + ' – ' + fmt(h.to, { day: 'numeric', month: 'short', year: 'numeric' }), days: String(wdays(h.from, h.to)), why: h.why || '–', remove: () => { const L = [...S.hols[spid]]; L.splice(i, 1); this.setState({ hols: { ...S.hols, [spid]: L } }); } })),
      holTotal: HL.reduce((x, { h }) => x + wdays(h.from, h.to), 0) + ' holiday days this year'
    };
    /* setup: reps */
    const ini = (nm) => (nm || '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    const SC = { Active: ['var(--mint-tint)', 'var(--mint-ink)'], Ramping: ['var(--brand-tint)', 'var(--brand)'], 'On leave': ['var(--warn-tint)', 'var(--warn-ink)'], Left: ['var(--bg)', 'var(--ink-muted)'] };
    const sum = (a) => a.reduce((x, y) => x + (+y || 0), 0), gbp = (v) => '£' + Math.round(v).toLocaleString('en-GB');
    const upd = (id, patch) => this.setState({ reps: { ...this.state.reps, [id]: { ...this.state.reps[id], ...patch } } });
    const setRev = (id, arr) => (tY === baseY2 ? upd(id, { rev: arr }) : upd(id, { revY: { ...(this.state.reps[id].revY || {}), [tY]: arr } }));
    const baseY2 = S0.months[11].to.slice(0, 4), YM = { [baseY2]: S0.months, ...S0.years }, yl = Object.keys(YM).sort(), tY = S.tYear && YM[S.tYear] ? S.tYear : this.curYear(), TM = YM[tY], isBase = tY === baseY2;
    const revOf = (r, y = tY) => (y === baseY2 ? r.rev : (r.revY || {})[y] || Array(12).fill(0));
    const SX0 = { lr: parseFloat((S.sexp || {}).lr) || 70 };
    const arrOf = (r, k, y = tY) => (y === baseY2 ? r[k] : (r[k + 'Y'] || {})[y]) || Array(12).fill('');
    const setArr = (id, k, arr) => (tY === baseY2 ? upd(id, { [k]: arr }) : upd(id, { [k + 'Y']: { ...(this.state.reps[id][k + 'Y'] || {}), [tY]: arr } }));
    const emp = (r, i) => { const m = TM[i]; return (!r.start || r.start <= m.to) && (!r.leave || r.leave >= m.from); };
    const tgt = (r, i) => (emp(r, i) ? +revOf(r)[i] || 0 : 0);
    const tIn = (r, i) => !r.pm || ((r.stints || []).some((t) => t.from && t.from <= TM[i].to && (!t.to || t.to >= TM[i].from)));
    const mTot = MN.map((_, i) => Object.values(S.reps).filter((r) => tIn(r, i)).reduce((x, r) => x + tgt(r, i), 0)), mHeads = MN.map((_, i) => Object.values(S.reps).filter((r) => tIn(r, i)).filter((r) => emp(r, i)).length);
    const tt = { year: gbp(sum(mTot)), quarters: [0, 1, 2, 3].map((k) => ({ label: 'Q' + (k + 1), total: gbp(sum(mTot.slice(k * 3, k * 3 + 3))), months: [0, 1, 2].map((j) => { const i = k * 3 + j; return { short: MN[i].slice(0, 3), heads: mHeads[i] + (mHeads[i] === 1 ? ' rep' : ' reps'), total: gbp(mTot[i]), col: isBase && i === cm ? 'var(--brand)' : 'var(--ink-muted)', w: isBase && i === cm ? 800 : 600 }; }) })) };
    const prevY = yl[yl.indexOf(tY) - 1];
    const ytb = (on) => 'min-height:36px;padding:0 14px;border:0;border-radius:8px;font-size:14px;font-weight:700;cursor:pointer;background:' + (on ? 'var(--brand-tint)' : 'transparent') + ';color:' + (on ? 'var(--brand-ink)' : 'var(--ink-muted)');
    const tyr = { list: yl.map((y) => ({ label: y, on: y === tY, style: ytb(y === tY), go: () => this.setState({ tYear: y }) })), pills: yl.map((y) => ({ label: y, on: y === tY, go: () => this.setState({ tYear: y }), style: 'min-height:30px;padding:0 14px;border-radius:100px;font-size:13px;font-weight:700;cursor:pointer;border:1px solid ' + (y === tY ? 'var(--brand)' : 'var(--line)') + ';background:' + (y === tY ? 'var(--brand-tint)' : '#fff') + ';color:' + (y === tY ? 'var(--brand-ink)' : 'var(--ink-muted)') })), year: tY, prev: () => { if (prevY) this.setState({ tYear: prevY }); }, next: () => { const n = yl[yl.indexOf(tY) + 1]; if (n) this.setState({ tYear: n }); }, prevCol: prevY ? 'var(--ink)' : 'var(--line)', nextCol: yl[yl.indexOf(tY) + 1] ? 'var(--ink)' : 'var(--line)', canCopy: !!prevY, copyLabel: 'Copy ' + (prevY || '') + ' targets to ' + tY,
      copy: () => { const reps = { ...this.state.reps }; Object.keys(reps).forEach((id) => { const r = reps[id]; if (tY !== baseY2) reps[id] = { ...r, revY: { ...(r.revY || {}), [tY]: [...revOf(r, prevY)] } }; }); this.setState({ reps }); } };
    const rp = {
      count: String(Object.keys(S.reps).filter((id) => !S.reps[id].pm).length), monthHead: (isBase ? MN[cm].slice(0, 3) : 'Jan') + ' revenue target',
      rows: Object.keys(S.reps).sort((a, b) => (S.reps[b].pm ? 1 : 0) - (S.reps[a].pm ? 1 : 0)).map((id) => { const r = S.reps[id], on = S.editRep === id; return { name: r.name || 'New rep', pm: !!r.pm, pmTag: (r.stints || []).some((t) => !t.to || t.to >= TODAY) ? 'Manager · in team target' : 'Manager · not in team target', ini: ini(r.name), email: r.email || '–', start: r.start ? fmt(r.start, { day: 'numeric', month: 'short', year: 'numeric' }) : '–', mt: gbp(tgt(r, isBase ? cm : 0)), yt: gbp(sum(MN.map((_, i) => tgt(r, i)))), leave: r.leave ? fmt(r.leave, { day: 'numeric', month: 'short', year: 'numeric' }) : '—', why: r.leave ? (r.why || 'Performance') : '', leaveCol: r.leave ? 'var(--danger)' : 'var(--ink-subtle)', leaveW: r.leave ? 700 : 400, st: on ? 'background:var(--brand-tint);' : '', editLabel: on ? 'Editing' : 'Edit', edit: () => this.setState({ editRep: on ? null : id }) }; }),
      add: () => this.setState({ newRep: { name: '', email: '', start: TODAY }, newRepErr: '', newRepBusy: false, editRep: null })
    };
    const er = S.editRep && S.reps[S.editRep];
    const ed = { open: !!er };
    if (er) {
      const id = S.editRep;
      Object.assign(ed, { name: er.name || 'new rep', ini: ini(er.name), campaign: er.campaign, status: er.status, campaigns: CAMPAIGNS, statuses: STATUSES, close: () => this.setState({ editRep: null }),
        fillSats: () => setRev(id, Array(12).fill(revOf(er)[0])), copyPrev: () => { if (prevY) setRev(id, [...revOf(er, prevY)]); }, copyPrevLabel: 'Copy ' + (prevY || '') + ' for this rep',
        yr: gbp(sum(MN.map((_, i) => tgt(er, i)))), hasLeave: !!er.leave, pm: !!er.pm, inTeam: !!(er.stints || []).length, toggleTeam: () => upd(id, { stints: (er.stints || []).length ? [] : [{ from: S.months[cm].from, to: '' }] }), teamTrack: (er.stints || []).length ? 'var(--brand)' : 'var(--line)', teamKnob: (er.stints || []).length ? '19px' : '3px',
        teamNote: (er.stints || []).length ? 'Your targets count toward the team only inside these dates.' : 'Your targets are yours only and stay out of team totals.',
        stints: (er.stints || []).map((t, k) => ({ n: 'Stint ' + (k + 1), from: t.from, to: t.to || '', live: !t.to, setFrom: (e) => upd(id, { stints: er.stints.map((x, j) => (j === k ? { ...x, from: e.target.value } : x)) }), setTo: (e) => upd(id, { stints: er.stints.map((x, j) => (j === k ? { ...x, to: e.target.value } : x)) }), del: () => upd(id, { stints: er.stints.filter((_, j) => j !== k) }) })),
        addStint: () => upd(id, { stints: [...(er.stints || []), { from: TODAY, to: '' }] }),
        showInvite: !er.pm, inv: (S.inv && S.inv.id === id) ? S.inv : {}, invBusy: !!(S.inv && S.inv.id === id && S.inv.busy), invHasMsg: !!(S.inv && S.inv.id === id && S.inv.msg), invHasLink: !!(S.inv && S.inv.id === id && S.inv.link),
        invCol: S.inv && S.inv.id === id && S.inv.err ? 'var(--danger)' : 'var(--mint-ink)',
        sendInvite: () => this.inviteRep(id, er.email, 'invite'), sendReset: () => this.inviteRep(id, er.email, 'reset'), createLogin: () => this.inviteRep(id, (er.email || '').trim(), 'create'), invHasPw: !!(S.inv && S.inv.id === id && S.inv.pw), siteUrl: (typeof location !== 'undefined' ? location.origin + location.pathname : ''),
        copyLogin: () => { const t = 'Sales tracker login\nSite: ' + location.origin + location.pathname + '\nEmail: ' + S.inv.email + '\nTemporary password: ' + S.inv.pw + '\nYou\'ll choose your own password when you first sign in.'; try { navigator.clipboard.writeText(t); this.setState({ inv: { ...S.inv, msg: 'Copied. Send it to ' + (er.name || 'the rep') + ' by Teams, Slack or text.' } }); } catch (e) {} },
        copyLink: () => { try { navigator.clipboard.writeText(S.inv.link); this.setState({ inv: { ...S.inv, msg: 'Link copied. Send it to ' + (er.name || 'the rep') + ' by Teams, Slack or text.' } }); } catch (e) {} },
        accAll: ACC_TABS.every(([k]) => (er.access || {})[k] !== false) ? 'true' : 'false', accAllTrack: ACC_TABS.every(([k]) => (er.access || {})[k] !== false) ? 'var(--brand)' : 'var(--line)', accAllKnob: ACC_TABS.every(([k]) => (er.access || {})[k] !== false) ? '19px' : '3px',
        toggleAll: () => { const all = ACC_TABS.every(([k]) => (er.access || {})[k] !== false); upd(id, { access: Object.fromEntries(ACC_TABS.map(([k]) => [k, !all])) }); },
        canRemove: !er.pm, confirmRm: S.rmRep === id, notConfirm: S.rmRep !== id, askRemove: () => this.setState({ rmRep: id }), cancelRemove: () => this.setState({ rmRep: null }),
        doRemove: () => { const reps = { ...this.state.reps }; delete reps[id]; this.setState({ reps, editRep: null, rmRep: null }); },
        showAccess: !er.pm, ...(() => { const F = S.toF || { type: 'Holiday', from: '', to: '', half: false }, TY = { Holiday: ['var(--info-tint)', 'var(--info-ink)'], Sick: ['var(--danger-tint)', 'var(--danger)'], Training: ['var(--mint-tint)', 'var(--mint-ink)'], Other: ['var(--hover)', 'var(--ink-muted)'] };
          const setF = (o) => this.setState({ toF: { ...F, ...o } }), dd = (d) => fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }), nd = (h) => h.half ? 0.5 : wdays(h.from, h.to), dl = (n) => n + (n === 1 ? ' day' : ' days');
          const to = F.half ? F.from : (F.to || F.from), lo = F.from && to < F.from ? to : F.from, hi = F.from && to < F.from ? F.from : to, n = F.from ? (F.half ? 0.5 : wdays(lo, hi)) : 0;
          const HL2 = (S.hols[id] || []).map((h, i) => ({ h, i })).sort((a, b) => (a.h.from < b.h.from ? 1 : -1));
          return { toOpen: !!S.toOpen, toBtn: S.toOpen ? 'Cancel' : '+ Add time off', toToggle: () => this.setState({ toOpen: !S.toOpen, toF: { type: 'Holiday', from: '', to: '', half: false } }), toF: F, toFrom_v: F.from, toTo_v: F.half ? F.from : F.to, toHalf: !!F.half,
            toTypes: Object.keys(TY).map((k) => ({ label: k, pick: () => setF({ type: k }), st: k === F.type ? 'border:1px solid var(--ink);background:var(--ink);color:#fff' : 'border:1px solid var(--line);background:#fff;color:var(--ink)' })),
            toFrom: (e) => setF({ from: e.target.value }), toTo: (e) => setF({ to: e.target.value }), toHalfT: (e) => setF({ half: e.target.checked }),
            toPrev: F.from ? (n ? dl(n) + ' off' : 'Weekend: no working days') : '', toNoSave: !F.from || !n,
            toSave: () => { if (!F.from || !n) return; this.setState({ hols: { ...S.hols, [id]: [...(S.hols[id] || []), { from: lo, to: hi, half: !!F.half, type: F.type, why: F.type }] }, toOpen: false, toF: null }); },
            toList: HL2.map(({ h, i }) => { const t = TY[h.type] ? h.type : 'Holiday'; return { type: t, bg: TY[t][0], fg: TY[t][1], dates: h.from === h.to ? dd(h.from) + (h.half ? ' (half day)' : '') : dd(h.from) + ' – ' + dd(h.to), days: dl(nd(h)), del: () => { const L = [...S.hols[id]]; L.splice(i, 1); this.setState({ hols: { ...S.hols, [id]: L } }); } }; }),
            toNone: !HL2.length };
        })(), access: ACC_TABS.filter(([k]) => k !== 'tlog').map(([k, label]) => { const on = (er.access || {})[k] !== false; return { label, on: on ? 'true' : 'false', track: on ? 'var(--brand)' : 'var(--line)', knob: on ? '19px' : '3px', state: on ? 'Can see' : 'Hidden', stCol: on ? 'var(--mint-ink)' : 'var(--ink-subtle)', toggle: () => upd(id, { access: { ...(er.access || {}), [k]: !on } }) }; }), reasons: ['Performance', 'Moved to another campaign'] });
      ['name', 'email', 'start', 'leave', 'why', 'campaign', 'status'].forEach((k) => { ed[k] = k === 'why' ? (er.why || 'Performance') : er[k]; ed['set_' + k] = (e) => upd(id, { [k]: e.target.value }); });
      ed.cpd = er.cpd ? String(er.cpd) : ''; ed.cpdTeam = String(X.cpd); ed.set_cpd = (e) => { const v = String(e.target.value).replace(/[^0-9]/g, ''); upd(id, { cpd: v ? +v : '' }); };
      ['de', 'dc', 'dcn'].forEach((k) => { ed[k] = String(er[k]); ed['set_' + k] = (e) => upd(id, { [k]: Math.max(0, +e.target.value || 0) }); });
      ed.name = er.name; ed.months = MN.map((nm, i) => ({ id: 'rt' + i, short: nm.slice(0, 3), r: emp(er, i) ? (revOf(er)[i] || 0).toLocaleString('en-GB') : '', off: !emp(er, i), tip: emp(er, i) ? '' : 'Not employed this month', col: isBase && i === cm ? 'var(--brand)' : 'var(--ink-muted)', w: isBase && i === cm ? 800 : 600, setR: (e) => { const a = [...revOf(er)]; a[i] = Math.max(0, +String(e.target.value).replace(/[^0-9]/g, '') || 0); setRev(id, a); },
        ...(() => { const wd = wdays(S.months[i].from, S.months[i].to), es = emp(er, i) ? wdRep(id, i) * X.bpd * cpdF(id) : 0, ss = arrOf(er, 'satT')[i], ls = arrOf(er, 'liveT')[i], baseS = ss !== '' && ss != null ? +ss : es;
          const mk = (k) => (e) => { const a = [...arrOf(er, k)]; const v = String(e.target.value).replace(/[^0-9.]/g, ''); a[i] = v === '' ? '' : +v; setArr(id, k, a); };
          return { sat: ss === '' || ss == null ? '' : String(ss), satPh: emp(er, i) ? String(Math.round(es)) : '', setSat: mk('satT'), live: ls === '' || ls == null ? '' : String(ls), livePh: emp(er, i) ? String(Math.round(baseS * SX0.lr / 100)) : '', setLive: mk('liveT') }; })() }));
      ed.quarters = [0, 1, 2, 3].map((k) => ({ label: 'Q' + (k + 1), total: gbp(sum([0, 1, 2].map((j) => tgt(er, k * 3 + j)))), months: ed.months.slice(k * 3, k * 3 + 3) }));
    }
    const suTab = S.suTab || 'year';
    const hi = (() => {
      const H = S.hist || [], only = S.histDel, nameOf = (h) => { const d = h.data || {}; const rn = (id) => ((S.reps || {})[id] || {}).name || (id === 'mgr' ? 'Manager' : id);
        if (h.kind === 'opp') return 'Deal · ' + (d.name || h.rkey) + ' (' + rn(d.pid || h.owner) + ')';
        if (h.kind === 'oppEd') { const o = (S0.oppNew || []).find((x) => x.key === h.rkey); return 'Deal update · ' + (o ? o.name : h.rkey) + (d.status ? ' · ' + d.status : ''); }
        if (h.kind === 'log') { const [pid, day] = String(h.rkey).split('|'); return 'Numbers · ' + rn(pid) + ' · ' + fmt(day, { weekday: 'short', day: 'numeric', month: 'short' }); }
        if (h.kind === 'call') return 'Call · ' + (d.title || h.rkey);
        if (h.kind === 'note') return 'Call notes';
        return 'Settings · ' + ({ reps: 'Reps and targets', hols: 'Time off', months: 'Business year', years: 'Other years', exp: 'Expected KPIs', sexp: 'Sales KPIs' }[h.rkey] || h.rkey); };
      const OP = { INSERT: ['Added', 'var(--mint-tint)', 'var(--mint-ink)'], UPDATE: ['Changed', 'var(--info-tint)', 'var(--info-ink)'], DELETE: ['Deleted', 'var(--danger-tint)', 'var(--danger)'] };
      const rows = H.filter((h) => !only || h.op === 'DELETE').map((h) => { const o = OP[h.op] || OP.UPDATE, t = new Date(h.changed_at); return { when: t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' + t.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), what: nameOf(h), op: o[0], bg: o[1], fg: o[2], by: h.changed_by_email || '', busy: S.histBusy === h.id, btn: S.histDone === h.id ? '✓ Restored' : h.op === 'DELETE' ? 'Bring back' : 'Restore', restore: () => this.restoreHist(h.id) }; });
      const seg = (on) => 'height:30px;padding:0 12px;border:1px solid ' + (on ? 'var(--ink)' : 'var(--line)') + ';border-radius:999px;font:inherit;font-size:13px;cursor:pointer;background:' + (on ? 'var(--ink);color:#fff' : '#fff;color:var(--ink)');
      return { rows, none: !rows.length, msg: S.histMsg || '', load: () => this.loadHist(), filters: [[false, 'Everything'], [true, 'Deletes only']].map(([v, l]) => ({ l, on: !!only === v ? 'true' : 'false', go: () => this.setState({ histDel: v }), st: seg(!!only === v) })) };
    })();

    const suNav = [['year', 'Business year', '12 months · dates'], ['exp', 'Expected KPIs', 'Prospecting · Sales'], ['reps', 'Reps', 'People and revenue targets'], ['hist', 'History', 'Undo changes and deletes']].map(([k, l, sub]) => ({ label: l, sub, cur: suTab === k ? 'page' : 'false', go: () => { this.setState({ suTab: k, ySel: null, tYear: null, xYear: null }); if (k === 'hist') this.loadHist(); }, style: 'display:block;width:100%;text-align:left;padding:10px 12px;margin-bottom:2px;border:0;border-radius:10px;font-size:14px;cursor:pointer;color:var(--ink);background:' + (suTab === k ? 'var(--brand-tint)' : 'transparent') + ';box-shadow:' + (suTab === k ? 'inset 3px 0 0 var(--brand)' : 'none') }));
    const XR = [
      ['epd', 'Enrichments', 'Activity', 'Enrichments ÷ working days', 'per day', 1, 'Enrich count'],
      ['cpd', 'Calls', 'Activity', 'Calls ÷ working days', 'per day', 1, 'Calls count'],
      ['cc', 'Call → Connect', 'Conversion', 'Connects ÷ calls', '%', 0.5, 'Rate and Connects count'],
      ['cp', 'Connect → Pitch', 'Conversion', 'Pitches ÷ connects', '%', 0.5, 'Rate and Pitches count'],
      ['pb', 'Pitch → Book', 'Conversion', 'Bookings ÷ pitches', '%', 0.5, 'Rate and Bookings count'],
      ['bs', 'Book → Sat', 'Conversion', 'Sats ÷ bookings', '%', 0.5, 'Rate and Sats count'],
      ['bpd', 'Sats per day', 'Output', 'Sats ÷ working days', 'per day', 0.05, 'SPD']
    ];
    const xBase = S0.months[11].to.slice(0, 4), xYears = Object.keys({ [xBase]: 1, ...S0.years }).sort(), xY = S.xYear && xYears.includes(S.xYear) ? S.xYear : this.curYear();
    const expFor = (y) => { if (y === xBase) return S.exp; const e = (S.expY || {})[y]; if (e) return e; const i = xYears.indexOf(y); return i > 0 ? expFor(xYears[i - 1]) : S.exp; };
    const EX = expFor(xY);
    const setX = (k, v) => (xY === xBase ? this.setState({ exp: { ...this.state.exp, [k]: v } }) : this.setState({ expY: { ...(this.state.expY || {}), [xY]: { ...EX, [k]: v } } }));
    const xp = { pills: xYears.map((y) => ({ label: y, on: y === xY, go: () => this.setState({ xYear: y }), style: 'min-height:30px;padding:0 14px;border-radius:100px;font-size:13px;font-weight:700;cursor:pointer;border:1px solid ' + (y === xY ? 'var(--brand)' : 'var(--line)') + ';background:' + (y === xY ? 'var(--brand-tint)' : '#fff') + ';color:' + (y === xY ? 'var(--brand-ink)' : 'var(--ink-muted)') })) };
    { const f = (k) => parseFloat(EX[k]) || 0, cn = f('cpd') * f('cc') / 100, p = cn * f('cp') / 100, b = p * f('pb') / 100; const fx = (v) => (v < 10 ? v.toFixed(2) : v.toFixed(1)); xp.dcn = fx(cn); xp.dp = fx(p); xp.db = fx(b); const sd = b * f('bs') / 100; xp.ds = fx(sd); xp.dsw = (sd * 5).toFixed(1); xp.ds4 = (sd * 20).toFixed(1); xp.ds5 = (sd * 25).toFixed(1); }
    ['epd', 'cpd', 'cc', 'cp', 'pb', 'bs', 'bpd'].forEach((k) => { xp[k] = String(EX[k]); xp['set_' + k] = (e) => setX(k, String(e.target.value).replace(/[^0-9.]/g, '')); });
    const sexpFor = (y) => { if (y === xBase) return S.sexp; const e = (S.sexpY || {})[y]; if (e) return e; const i = xYears.indexOf(y); return i > 0 ? sexpFor(xYears[i - 1]) : S.sexp; };
    const SXE = sexpFor(xY), sf = (o, k) => parseFloat(o[k]) || 0;
    const setSX = (k, v) => (xY === xBase ? this.setState({ sexp: { ...this.state.sexp, [k]: v } }) : this.setState({ sexpY: { ...(this.state.sexpY || {}), [xY]: { ...SXE, [k]: v } } }));
    const sx = {};
    { const sats = (() => { const E2 = expFor(xY), g = (k) => parseFloat(E2[k]) || 0; return g('cpd') * g('cc') / 100 * g('cp') / 100 * g('pb') / 100 * g('bs') / 100 * 20; })();
      const lv = sats * sf(SXE, 'lr') / 100, dl = lv * sf(SXE, 'lc') / 100, r12 = dl * sf(SXE, 'adv'), r24 = r12 * sf(SXE, 'my') / 100;
      const gk = (v) => '£' + Math.round(v).toLocaleString('en-GB');
      Object.assign(sx, { sats: sats.toFixed(1), lives: lv.toFixed(1), deals: dl.toFixed(1), r12: gk(r12), r24: gk(r24), sc: (sats ? dl / sats * 100 : 0).toFixed(1) + '%', rpd: gk(sats ? r12 / sats : 0) }); }
    ['lr', 'lc', 'adv', 'my'].forEach((k) => { sx[k] = String(SXE[k]); sx['set_' + k] = (e) => setSX(k, String(e.target.value).replace(/[^0-9.]/g, '')); });
    /* sales */
    const sMemo = {};
    const sMonth = (pid, i) => { const key = pid + i; if (sMemo[key]) return sMemo[key];
      if (REAL) { const mo = S.months[i]; let l = 0, c = 0, r12 = 0, r24 = 0; for (const nw of S.oppNew || []) { if (nw.pid !== pid) continue; const e = (S.oppEd || {})[nw.key] || {}; const live = e.liveD !== undefined ? e.liveD : nw.live; if (live && live >= mo.from && live <= mo.to) l++; const st = e.status || nw.status; if (st === 'Closed won') { const cd = e.closeD || live || nw.sat; if (cd && cd >= mo.from && cd <= mo.to) { c++; const v = +e.val || 0; r12 += v; if (String(e.term) === '24') r24 += v; } } } return (sMemo[key] = { s: this.agg(pid, [i]).s, l, c, r12, r24 }); } let seed = 7; for (const ch of key) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const sats0 = (() => { this._noAdj = true; const v = this.agg(pid, [i]).s; this._noAdj = false; return v; })(), sats = sats0, l = Math.round(sats * (0.6 + r() * 0.3)), c = Math.round(l * (0.24 + r() * 0.16)); let r12 = 0; for (let k = 0; k < c; k++) r12 += Math.round((2800 + r() * 4200) / 100) * 100; const r24 = Math.round(r12 * (0.3 + r() * 0.6) / 100) * 100;
      const sAll = this.agg(pid, [i]).s, mo = S.months[i], xl = (S.oppNew || []).filter((n) => n.pid === pid && n.live && n.live >= mo.from && n.live <= mo.to).length;
      return (sMemo[key] = { s: sAll, l: l + xl, c, r12, r24 }); };
    const sAgg = (pids, idx) => { const t = { s: 0, l: 0, c: 0, r12: 0, r24: 0 }; for (const p of pids) for (const i of idx) { const m = sMonth(p, i); for (const k in t) t[k] += m[k]; } return t; };
    const mgrSatN = (idx) => (S0.oppNew || []).filter((nw) => nw.pid === 'mgr').filter((nw) => { const d = ((S.oppEd || {})[nw.key] || {}).satD || nw.sat; return d && idx.some((i) => d >= S.months[i].from && d <= S.months[i].to); }).length;
    const sAggX = (pids, idx) => { const a = sAgg(pids, idx); if (pids.includes('mgr')) a.s += mgrSatN(idx); return a; };
    const mgrIn = (i, d) => { const r = S.reps.mgr, m = S.months[i], a = m ? m.from : d, b = m ? m.to : d; return !!r && !!a && (r.stints || []).some((t) => t.from && t.from <= b && (!t.to || t.to >= a)); };
    const sAggT = (pids, idx) => { const a = sAgg(pids.filter((id) => id !== 'mgr'), idx); if (pids.includes('mgr')) { const mi = idx.filter((i) => mgrIn(i)); if (mi.length) { const b = sAggX(['mgr'], mi); for (const k in a) a[k] += b[k]; } } return a; };
    const sScope = S.role === 'rep' ? ((S.repTab || 'me') === 'me' ? 'me' : 'team') : (S.salesScope || 'team'), sSolo = sScope !== 'team';
    const sRowPids = sScope === 'me' ? [S.asRep] : sScope === 'mine' ? ['mgr'] : [...ids, 'mgr'], sAggS = sScope === 'mine' ? sAggX : sAggT;
    const salesTabs = (S.role === 'rep' ? [['me', 'Mine', 'repTab'], ['team', 'Team', 'repTab']] : [['team', 'Team', 'salesScope'], ['mine', 'Mine', 'salesScope']]).map(([k, l, key]) => ({ label: l, on: sScope === k, style: tabSt(sScope === k), go: () => this.setState({ [key]: k, sopen: -1 }) }));
    const inStint = (r, m) => (r.stints || []).some((t) => t.from && t.from <= m.to && (!t.to || t.to >= m.from));
    const sEmp = (r, i) => { const m = S.months[i]; return (!r.start || r.start <= m.to) && (!r.leave || r.leave >= m.from) && (!r.pm || inStint(r, m)); };
    const sTgt = (idx, pids) => idx.reduce((x, i) => x + pids.reduce((y, id) => { const r = S.reps[id]; return y + (r && sEmp(r, i) ? +r.rev[i] || 0 : 0); }, 0), 0);
    const g0 = (v) => '£' + Math.round(v).toLocaleString('en-GB');
    const cPids = S.role === 'rep' && (S.repTab || 'me') === 'me' ? [S.asRep] : sScope === 'mine' ? (S.reps.mgr ? ['mgr'] : []) : Object.keys(S.reps).filter((id) => !S.reps[id].pm || (S.reps[id].stints || []).length);
    const SXC = sexpFor(this.curYear()), SX = { lr: parseFloat(SXC.lr) || 0, lc: parseFloat(SXC.lc) || 0 };
    const [, pIdx, pLabel] = PERIODS[curP];
    const wdIn = (idx, upto) => idx.reduce((x, i) => { const m = S.months[i]; if (upto && m.from > TODAY) return x; return x + wdays(m.from, upto && m.to > TODAY ? TODAY : m.to); }, 0);
    const pf = wdIn(pIdx, true) / (wdIn(pIdx, false) || 1);
    const repDays = pIdx.reduce((x, i) => x + cPids.reduce((y, id) => { const r = S.reps[id]; return y + (r && sEmp(r, i) ? wdRep(id, i) : 0); }, 0), 0), repCallDays = pIdx.reduce((x, i) => x + cPids.reduce((y, id) => { const r = S.reps[id]; return y + (r && sEmp(r, i) ? wdRep(id, i) * cpdF(id) : 0); }, 0), 0);
    let tS = 0, tL = 0; pIdx.forEach((i) => cPids.forEach((id) => { const r = S.reps[id]; if (!r || !sEmp(r, i)) return; const st = (r.satT || [])[i], lt = (r.liveT || [])[i]; const sv = st !== '' && st != null ? +st : wdRep(id, i) * X.bpd * cpdF(id); tS += sv; tL += lt !== '' && lt != null ? +lt : sv * SX.lr / 100; }));
    const tSats = Math.round(tS), tLives = Math.round(tL), tDeals = Math.round(tLives * SX.lc / 100), tRev = sTgt(pIdx, cPids);
    const actual = sAggS(sRowPids.filter((id) => id === 'mgr' || SEED[id]), pIdx.filter((i) => i <= cm));
    const m0 = S.months[pIdx[0]], m1 = S.months[pIdx[pIdx.length - 1]], range = pLabel + ' · ' + fmt(m0.from) + ' – ' + fmt(m1.to);
    const card = (label, ach, tg, f) => { const pace = tg * pf, ok = ach >= pace;
      return { label, range, ach: f(ach), tgt: f(tg), pc: tg ? Math.round(q(ach, tg) * 100) + '%' : '—', pcCol: !tg ? 'var(--ink-subtle)' : ach >= tg ? 'var(--mint-ink)' : 'var(--danger)', w: (!tg ? 0 : ach >= tg ? q(tg, ach) * 100 : q(ach, tg) * 100).toFixed(1) + '%', exCol: !tg ? 'var(--brand-tint)' : ach > tg ? 'var(--mint-ink)' : ach === tg ? 'var(--brand)' : 'var(--danger)', barCol: ok ? 'var(--brand)' : 'var(--brand-glow)', pace: Math.min(100, pf * 100).toFixed(1) + '%', paceTxt: 'Should be at ' + f(pace) + ' today', find: !tg ? 'No target set' : ach > tg ? '+' + f(ach - tg) + ' over target' : ach === tg ? 'Target hit' : f(tg - ach) + ' short', findCol: !tg ? 'var(--ink-subtle)' : ach >= tg ? 'var(--mint-ink)' : 'var(--danger)' }; };
    const nn = (v) => Math.round(v).toLocaleString('en-GB');
    const cmM = S.months[cm], wkN = Math.floor(Math.round((pd(TODAY) - pd(cmM.from)) / 864e5) / 7) + 1, wkT = Math.round((Math.round((pd(cmM.to) - pd(cmM.from)) / 864e5) + 1) / 7), dealWk = wkN >= wkT;
    const sl = { who: (sSolo ? 'You · ' : 'Team · ') + pLabel.toLowerCase().replace(/^./, (c) => c.toUpperCase()), wk: dealWk ? 'DEAL WEEK · ' + wkN + ' of ' + wkT : 'Week ' + wkN + ' of ' + wkT, wkBg: dealWk ? 'var(--brand)' : 'var(--brand-tint)', wkCol: dealWk ? '#fff' : 'var(--brand)', wkLs: dealWk ? '.04em' : '0', cardMax: S.role === 'rep' ? 'calc(100vh - 470px)' : 'calc(100vh - 410px)',
      cards: [card('Sats', actual.s, tSats, nn), card('Lives', actual.l, tLives, nn), card('Deals', actual.c, tDeals, nn), card('12M Revenue', actual.r12, tRev, g0)] };
    const pA = (S.role === 'rep' && (S.repTab || 'me') === 'me') ? this.agg(S.asRep, pIdx) : this.aggMany(Object.keys(S.reps).filter((id) => !S.reps[id].pm).filter((id) => SEED[id]), pIdx);
    const tE = Math.round(repDays * X.epd), tC = Math.round(repCallDays * X.cpd), tP = Math.round(tC * X.cc / 100 * X.cp / 100), tB = Math.round(tP * X.pb / 100);
    const pl = { ...sl, cards: [card('Enrichments', pA.e, tE, nn), card('Calls', pA.c, tC, nn), card('Pitches', pA.p, tP, nn), card('Bookings', pA.b, tB, nn)] };
    const sp = (() => {
      const kk = (v) => '£' + (v >= 1e6 ? (v / 1e6).toFixed(1) + 'm' : v >= 1000 ? (Math.round(v / 100) / 10).toFixed(1).replace(/\.0$/, '') + 'k' : Math.round(v)), nn2 = (v) => Math.round(v).toLocaleString('en-GB');
      const F = [['Sats', actual.s, tSats, false], ['Lives', actual.l, tLives, false], ['Deals', actual.c, tDeals, false], ['12M revenue', actual.r12, tRev, true]];
      const kpis = F.map(([label, v, t, money]) => { const need = t * pf, gap = need - v, pc = t ? v / t : 0, fm = money ? kk : nn2;
        const col = t && v >= t ? 'var(--mint-ink)' : 'var(--ink-subtle)';
        const note = !t ? 'No target set' : v >= t ? 'Target hit' : Math.round(pc * 100) + '% · ' + fm(money ? t - v : Math.ceil(t - v)) + ' to go';
        return { label, val: fm(v), tgt: fm(t), pct: t ? Math.round(pc * 100) + '%' : '—', w: Math.min(100, pc * 100).toFixed(1) + '%', pace: Math.min(99.4, pf * 100).toFixed(1) + '%', col, note }; });
      const inPd = (d, idx) => !!d && idx.some((i) => d >= S.months[i].from && d <= S.months[i].to);
      const pScope = sScope === 'me' ? [S.asRep] : sScope === 'mine' ? ['mgr'] : [...ids, 'mgr'];
      const OEs = S.oppEd || {}, deals = (S.oppNew || []).filter((nw) => pScope.includes(nw.pid) && (sScope !== 'team' || nw.pid !== 'mgr' || mgrIn(nw.m, nw.booked))).map((nw) => { const e = OEs[nw.key] || {}; return { nw, e, st: e.status || nw.status, sat: e.satD || nw.sat, live: e.liveD !== undefined ? e.liveD : nw.live }; });
      const SG = [['In play', 'In Play/Live', 'var(--ink-subtle)'], ['Upside', 'Upside', 'var(--warn)'], ['Pledge', 'Pledge', 'var(--brand-glow)'], ['Won', 'Closed won', 'var(--mint-ink)']];
      const rawP = SG.map(([l, st, dot]) => { const won = st === 'Closed won', list = deals.filter((x) => x.st === st && (won ? inPd(x.e.closeD || x.live || x.sat, pIdx) : x.nw.m === cm)); return { l, dot, n: list.length, val: list.reduce((t, x) => t + (won ? +x.e.val || 0 : +(st === 'Pledge' && x.e.upVal) || +x.e.expVal || 0), 0) }; });
      const pMax = Math.max(1, ...rawP.map((x) => x.val));
      const pipe = rawP.map((x) => ({ l: x.l, dot: x.dot, n: String(x.n), v: kk(x.val), w: (x.val / pMax * 100).toFixed(1) + '%' }));
      const pN = rawP.reduce((t, x) => t + x.n, 0), over = deals.filter((x) => x.nw.m === cm && ['In Play/Live', 'Upside', 'Pledge'].includes(x.st) && x.e.nextD && x.e.nextD < TODAY).length;
      const pipeTot = kk(rawP.reduce((t, x) => t + x.val, 0)), pipeCnt = pN + ' deal' + (pN === 1 ? '' : 's') + ' in pipeline';
      const overTxt = over ? over + ' deal' + (over === 1 ? ' has' : 's have') + ' an overdue next action' : 'No overdue next actions';
      const lbFor = (idx) => [...PEOPLE.filter((p) => idx.some((j) => sEmp(S.reps[p.id], j))), { id: 'mgr', name: S.role !== 'rep' ? 'You (manager)' : 'Manager' }].map((p) => ({ p, a: p.id === 'mgr' ? sAggX(['mgr'], idx.filter(mgrIn)) : sAggX([p.id], idx) })).filter((x) => x.p.id !== 'mgr' || x.a.s || x.a.l || x.a.c || x.a.r12).sort((x, y) => y.a.r12 - x.a.r12 || y.a.s - x.a.s);
      const rankIn = (R, id) => { const m = R.find((x) => x.p.id === id); if (!m || !R.some((x) => x.a.r12 || x.a.s)) return 0; return 1 + R.filter((x) => x.a.r12 > m.a.r12 || (x.a.r12 === m.a.r12 && x.a.s > m.a.s)).length; };
      const LB = lbFor(pIdx.filter((i) => i <= cm)), medals = ['var(--warn)', 'var(--line)', 'var(--warn)'];
      const mkBoard = (L) => L.map((x, k) => { const you = S.role === 'rep' ? x.p.id === S.asRep : x.p.id === 'mgr'; return { rank: k + 1, name: S.role === 'rep' && you ? x.p.name + ' (you)' : x.p.name, main: kk(x.a.r12), sub: x.a.s + ' sat' + (x.a.s === 1 ? '' : 's'), bg: you ? 'var(--brand-tint)' : 'transparent', fw: you ? 800 : 600, rb: medals[k] || 'var(--bg)', rf: k < 3 ? 'var(--warn-ink)' : 'var(--ink-subtle)' }; }); const board = mkBoard(LB), homeBoard = mkBoard(lbFor([cm]));
      const myRank = sScope === 'me' ? rankIn(LB, S.asRep) : 0;
      const rp = sRowPids.filter((id) => id === 'mgr' || SEED[id]), MS = [...Array(12).keys()];
      const mv = MS.map((i) => (i <= cm ? sAggS(rp, [i]) : null)), mt = MS.map((i) => sTgt([i], cPids));
      const tMax = Math.max(1, ...mv.map((a, i) => Math.max(a ? a.r12 : 0, mt[i]))), nz = mt.filter((x) => x), tAvg = nz.length ? nz.reduce((x, y) => x + y, 0) / nz.length : 0;
      const selM = S.spSel != null && S.spSel <= cm ? S.spSel : cm;
      const trend = MS.map((i) => { const a = mv[i], fut = !a, v = a ? a.r12 : 0, on = i === selM, hit = a && mt[i] && v >= mt[i];
        return { m: MN[i].slice(0, 3), h: fut ? '0%' : Math.max(2, v / (tMax * 1.15) * 100).toFixed(1) + '%', bg: i === cm ? 'var(--brand)' : hit ? 'var(--brand-glow)' : 'var(--brand-tint)', ol: on ? '2px solid var(--ink)' : 'none', on: on ? 'true' : 'false', dis: fut, aria: MN[i] + ': ' + (fut ? 'not started' : kk(v)), fw: on ? 800 : 600, lc: fut ? 'var(--ink-subtle)' : on ? 'var(--ink)' : 'var(--ink-subtle)', go: () => { if (!fut) this.setState({ spSel: i }); } }; });
      const sa = mv[selM] || {}, sRk = sScope === 'me' ? rankIn(lbFor([selM]), S.asRep) : 0, sLB = sRk ? lbFor([selM]).length : 0;
      const selStats = [['Sats', nn2(sa.s || 0)], ['Lives', nn2(sa.l || 0)], ['Deals', nn2(sa.c || 0)], ['12M revenue', kk(sa.r12 || 0)]].map(([l, v]) => ({ l, v })).concat(sRk ? [{ l: 'Rank', v: '#' + sRk + ' of ' + sLB }] : []);
      const scopes = salesTabs.map((t) => ({ l: t.label, on: t.on ? 'true' : 'false', go: t.go, st: 'height:36px;padding:0 14px;border:0;border-radius:8px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;' + (t.on ? 'background:var(--brand-tint);color:var(--brand-ink)' : 'background:transparent;color:var(--ink)') }));
      return { kpis, pipe, pipeTot, pipeCnt, overTxt, overCol: over ? 'var(--warn-ink)' : 'var(--ink-subtle)', board, noBoard: !board.length, lbRaw: LB, homeBoard, homeNoBoard: !homeBoard.length, pLabel, showRank: myRank > 0, rankTxt: '#' + myRank + ' of ' + LB.length + ' in team', rankBg: myRank === 1 ? 'var(--warn-tint)' : 'var(--brand-tint)', rankFg: myRank === 1 ? 'var(--warn-ink)' : 'var(--brand)', scopes,
        trend, tgtLine: tAvg ? (tAvg / (tMax * 1.15) * 100).toFixed(1) + '%' : '0%', tgtShow: tAvg ? 'block' : 'none', trendWho: sSolo ? 'you' : 'team', selTitle: MN[selM] + ' ' + S.months[selM].to.slice(0, 4), selStats, goPipe: () => this.setState({ page: 'pipe' }) };
    })();
    const pr = (() => {
      const isRepP = S.role === 'rep', meOnly = isRepP && (S.repTab || 'me') === 'me', pids = meOnly ? [S.asRep] : ids;
      const aggP = (idx) => (meOnly ? this.agg(S.asRep, idx) : this.aggMany(ids, idx));
      const daysFor = (idx, ps) => idx.reduce((x, i) => x + ps.reduce((y, id) => { const r = S.reps[id]; return y + (r && sEmp(r, i) ? wdRep(id, i) : 0); }, 0), 0), callDaysFor = (idx, ps) => idx.reduce((x, i) => x + ps.reduce((y, id) => { const r = S.reps[id]; return y + (r && sEmp(r, i) ? wdRep(id, i) * cpdF(id) : 0); }, 0), 0);
      const tgtFor = (idx, ps) => { const c = callDaysFor(idx, ps) * X.cpd, cn = c * X.cc / 100, p = cn * X.cp / 100, b = p * X.pb / 100; return { c: Math.round(c), cn: Math.round(cn), p: Math.round(p), b: Math.round(b), s: Math.round(b * X.bs / 100) }; };
      const A = aggP(pIdx.filter((i) => i <= cm)), T = tgtFor(pIdx, pids), PF = pf, nn2 = (v) => Math.round(v).toLocaleString('en-GB');
      const left = Math.max(0, wdIn(pIdx, false) - wdIn(pIdx, true)), perDay = Math.max(1, left);
      const KS = [['Calls', 'c'], ['Connects', 'cn'], ['Pitches', 'p'], ['Bookings', 'b']];
      const kpis = KS.map(([label, k]) => { const v = A[k] || 0, t = T[k], need = t * PF, gap = need - v, pc = t ? v / t : 0;
        const col = t && v >= t ? 'var(--mint-ink)' : 'var(--ink-subtle)';
        const note = !t ? 'No target set' : v >= t ? 'Target hit' : Math.round(pc * 100) + '% · ' + nn2(Math.ceil(t - v)) + ' to go';
        return { label, k, val: nn2(v), tgt: nn2(t), pct: t ? Math.round(pc * 100) + '%' : '—', w: Math.min(100, pc * 100).toFixed(1) + '%', pace: Math.min(99.4, PF * 100).toFixed(1) + '%', col, note, rem: Math.max(0, t - v) }; });
      const needs = kpis.filter((k) => k.rem > 0).slice(0, 3).map((k) => nn2(Math.ceil(k.rem / perDay)) + ' ' + k.label.toLowerCase() + '/day');
      const allT = kpis.every((k) => !T[k.k]);
      const pWord = S.view === 'y' ? 'the year' : pLabel; const daysTxt = left === 0 ? pLabel + ' is complete' : left + ' working day' + (left === 1 ? '' : 's') + ' left in ' + pWord;
      const needLead = allT ? 'No targets set yet. Add them in Setup → Targets.' : needs.length ? (left ? 'To hit target you need' : 'Finished short by') : 'Every target hit. Nice work.';
      const FS = [['Calls', A.c || 0], ['Connects', A.cn || 0], ['Pitches', A.p || 0], ['Bookings', A.b || 0], ['Sats', A.s || 0]], bench = [1, X.cc / 100, X.cp / 100, X.pb / 100, X.bs / 100];
      const rate = FS.map(([, v], i) => (i && FS[i - 1][1] ? v / FS[i - 1][1] : null));
      let leakI = -1, worst = 0.75; rate.forEach((r0, i) => { if (i && r0 !== null && bench[i] && FS[i - 1][1] >= 5 && r0 / bench[i] < worst) { worst = r0 / bench[i]; leakI = i; } });
      const fMax = Math.max(1, FS[0][1]), FC = ['var(--brand-tint)', 'var(--brand-glow)', 'var(--brand-glow)', 'var(--brand-glow)', 'var(--brand)'];
      const funnel = FS.map(([l, v], i) => ({ l, v: nn2(v), rate: rate[i] === null ? '' : Math.round(rate[i] * 100) + '%', h: Math.max(3, Math.sqrt(v / fMax) * 100).toFixed(0) + '%', bg: i === leakI ? 'var(--danger)' : FC[i], rc: i === leakI ? 'var(--danger)' : 'var(--ink-subtle)', lc: i === leakI ? 'var(--danger)' : 'var(--ink-muted)' }));
      const leakTxt = leakI > 0 ? FS[leakI - 1][0] + ' → ' + FS[leakI][0].toLowerCase() + ' is ' + Math.round(rate[leakI] * 100) + '% against a target of ' + Math.round(bench[leakI] * 100) + '%. That\'s the biggest lever.' : '';
      const lbRows = (idx) => PEOPLE.filter((p) => idx.some((i) => sEmp(S.reps[p.id], i))).map((p) => ({ p, a: this.agg(p.id, idx) })).sort((x, y) => y.a.s - x.a.s || y.a.b - x.a.b);
      const rankOf = (R, id) => { const m = R.find((x) => x.p.id === id); if (!m || !R.some((x) => x.a.s || x.a.b)) return 0; return 1 + R.filter((x) => x.a.s > m.a.s || (x.a.s === m.a.s && x.a.b > m.a.b)).length; };
      const LB = lbRows(pIdx.filter((i) => i <= cm)), medals = ['var(--warn)', 'var(--line)', 'var(--warn)'];
      const board = LB.map((x, k) => { const you = isRepP && x.p.id === S.asRep; return { rank: k + 1, name: you ? x.p.name + ' (you)' : x.p.name, sats: x.a.s + ' sat' + (x.a.s === 1 ? '' : 's'), sub: x.a.b + ' booked', bg: you ? 'var(--brand-tint)' : 'transparent', fw: you ? 800 : 600, rb: medals[k] || 'var(--bg)', rf: k < 3 ? 'var(--warn-ink)' : 'var(--ink-subtle)' }; });
      const myRank = isRepP ? rankOf(LB, S.asRep) : 0;
      const selM = S.prSel != null && S.prSel <= cm ? S.prSel : cm, MS = [...Array(12).keys()];
      const mv = MS.map((i) => (i <= cm ? aggP([i]) : null)), mt = MS.map((i) => tgtFor([i], pids).b);
      const tMax = Math.max(1, ...mv.map((a, i) => Math.max(a ? a.b : 0, mt[i])));
      const tAvg = mt.filter((x) => x).length ? mt.reduce((x, y) => x + y, 0) / mt.filter((x) => x).length : 0;
      const trend = MS.map((i) => { const a = mv[i], on = i === selM, v = a ? a.b : 0, hit = a && mt[i] && v >= mt[i], fut = !a;
        return { m: MN[i].slice(0, 3), v: fut ? '' : String(v), h: fut ? '0%' : Math.max(2, v / (tMax * 1.15) * 100).toFixed(1) + '%', bg: i === cm ? 'var(--brand)' : hit ? 'var(--brand-glow)' : 'var(--brand-tint)', ol: on ? '2px solid var(--ink)' : 'none', on: on ? 'true' : 'false', aria: MN[i] + ': ' + (fut ? 'not started' : v + ' bookings'), fw: on ? 800 : 600, lc: fut ? 'var(--ink-subtle)' : on ? 'var(--ink)' : 'var(--ink-subtle)', dis: fut, go: () => { if (!fut) this.setState({ prSel: i }); } }; });
      const sa = mv[selM] || {}, sR = lbRows([selM]), sRank = isRepP && meOnly ? rankOf(sR, S.asRep) : 0;
      const selStats = [['Calls', sa.c], ['Connects', sa.cn], ['Pitches', sa.p], ['Bookings', sa.b], ['Sats', sa.s]].map(([l, v]) => ({ l, v: nn2(v || 0) })).concat(sRank ? [{ l: 'Rank', v: '#' + sRank + ' of ' + sR.length }] : []);
      const scopes = isRepP ? [['me', 'Mine'], ['team', 'Team']].map(([k, l]) => { const on = (S.repTab || 'me') === k; return { l, on: on ? 'true' : 'false', go: () => this.setState({ repTab: k }), st: 'height:36px;padding:0 14px;border:0;border-radius:8px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;' + (on ? 'background:var(--brand-tint);color:var(--brand-ink)' : 'background:transparent;color:var(--ink)') }; }) : [];
      return { title: meOnly ? 'My prospecting' : 'Team prospecting', isRepP, scopes, showRank: meOnly && myRank > 0, rankTxt: '#' + myRank + ' of ' + LB.length + ' in team', rankBg: myRank === 1 ? 'var(--warn-tint)' : 'var(--brand-tint)', rankFg: myRank === 1 ? 'var(--warn-ink)' : 'var(--brand)',
        daysTxt, needLead, needs: allT ? [] : needs, kpis, funnel, hasLeak: leakI > 0, leakTxt, pLabel, board, noBoard: !board.length, trend, tgtLine: tAvg ? (tAvg / (tMax * 1.15) * 100).toFixed(1) + '%' : '0%', tgtShow: tAvg ? 'block' : 'none', trendWho: meOnly ? 'you' : 'team', selTitle: MN[selM] + ' ' + S.months[selM].to.slice(0, 4), selStats, A, lbRaw: LB };
    })();
    // Results: prospecting + sales on one page
    const rs = (() => {
      const isRep = S.role === 'rep', mine = isRep ? (S.repTab || 'me') === 'me' : sScope === 'mine';
      const A = pr.A || {}, ac = actual, n = (v) => Math.round(v).toLocaleString('en-GB'), kk = (v) => '£' + (v >= 1e6 ? (v / 1e6).toFixed(1) + 'm' : v >= 1000 ? (Math.round(v / 100) / 10).toFixed(1).replace(/\.0$/, '') + 'k' : Math.round(v));
      const pct = (a, b) => (b ? Math.round(a / b * 100) + '%' : '–');
      const convs = [['Call → pitch', pct(A.p || 0, A.c || 0)], ['Pitch → booked', pct(A.b || 0, A.p || 0)], ['Booked → sat', pct(ac.s, A.b || 0)], ['Sat → live', pct(ac.l, ac.s)], ['Avg deal', ac.c ? kk(ac.r12 / ac.c) : '–']].map(([l, v]) => ({ l, v }));
      const pa = {}; (pr.lbRaw || []).forEach((x) => { pa[x.p.id] = x.a; });
      const P = pIdx.filter((i) => i <= cm);
      const rows = (sp.lbRaw || []).map((x) => { const p = pa[x.p.id] || {}, t = x.p.id === 'mgr' ? 0 : sTgt(pIdx, [x.p.id]); return { id: x.p.id, name: x.p.name, c: p.c || 0, b: p.b || 0, s: x.a.s || 0, l: x.a.l || 0, r: x.a.r12 || 0, t, pc: t ? Math.round((x.a.r12 || 0) / t * 100) : -1 }; });
      (pr.lbRaw || []).forEach((x) => { if (!rows.some((r) => r.id === x.p.id)) rows.push({ id: x.p.id, name: x.p.name, c: x.a.c || 0, b: x.a.b || 0, s: x.a.s || 0, l: 0, r: 0, t: sTgt(pIdx, [x.p.id]), pc: 0 }); });
      const by = S.rsSort || 'r', C = [['c', 'Calls', n], ['b', 'Booked', n], ['s', 'Sats', n], ['l', 'Lives', n], ['r', '12M rev', kk], ['pc', 'vs target', (v) => (v < 0 ? '–' : v + '%')]];
      rows.sort((a, b) => b[by] - a[by] || b.r - a.r || b.s - a.s);
      const meId = isRep ? S.asRep : 'mgr';
      const cols = C.map(([k, l]) => ({ l: l + (k === by ? ' ↓' : ''), on: k === by ? 'true' : 'false', go: () => this.setState({ rsSort: k }), col: k === by ? 'var(--ink)' : 'var(--ink-subtle)', fw: k === by ? 600 : 400 }));
      const board = rows.map((x, i) => { const you = x.id === meId; return { rank: i + 1, name: x.name + (you && isRep ? ' (you)' : ''), fw: you ? 700 : 500, bg: you ? 'var(--hover)' : 'transparent',
        cells: C.map(([k, , f]) => ({ v: f(x[k]), fw: k === by ? 700 : 400, col: k === 'pc' && x.pc >= 0 ? (x.pc >= 100 ? 'var(--mint-ink)' : x.pc < 50 ? 'var(--danger)' : 'var(--ink)') : 'var(--ink)' })) }; });
      return { title: mine ? 'My results' : 'Team results', scopes: isRep ? pr.scopes : sp.scopes, showPro: !(!isRep && mine), proLabel: isRep && !mine ? 'Prospecting · team' : 'Prospecting', convs, cols, board, noBoard: !board.length };
    })();
    const perfV = (() => {
      const PV = 'm', qs = Math.floor(cm / 3) * 3, PIX = { m: [cm], q: [qs, qs + 1, qs + 2], h: cm < 6 ? [0, 1, 2, 3, 4, 5] : [6, 7, 8, 9, 10, 11], y: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }, pI = PIX[PV], upto = pI.filter((i) => i <= cm);
      const isRepV = S.role === 'rep', teamIds = Object.keys(S.reps).filter((id) => id !== 'mgr' || (S.reps[id].stints || []).length).filter((id) => !S.reps[id].pm || (S.reps[id].stints || []).length);
      const mgrSells = (S0.oppNew || []).some((nw) => nw.pid === 'mgr'), repIds = teamIds.filter((id) => id !== 'mgr'), allIds = [...repIds, ...(pI.some(mgrIn) ? ['mgr'] : [])];
      const who = isRepV ? S.asRep : (S.perfWho && (S.perfWho === 'team' || S.perfWho === 'mgr' || S.reps[S.perfWho]) ? S.perfWho : (repIds.length ? 'team' : 'mgr')), wP = who === 'team' ? allIds : [who];
      const mSat = (pids, idx) => pids.includes('mgr') ? (S0.oppNew || []).filter((nw) => nw.pid === 'mgr').filter((nw) => { const d = ((S.oppEd || {})[nw.key] || {}).satD || nw.sat; return d && idx.some((i) => d >= S.months[i].from && d <= S.months[i].to); }).length : 0;
      const sAggM = (pids, idx) => { const a = { ...sAgg(pids, idx) }; a.s += mSat(pids, idx); return a; };
      const m0 = S.months[pI[0]], m1 = S.months[pI[pI.length - 1]], inP = (d) => !!d && d >= m0.from && d <= m1.to;
      const pName = { m: MN[cm], q: 'Q' + (qs / 3 + 1), h: cm < 6 ? 'H1' : 'H2', y: m1.to.slice(0, 4) }[PV];
      const fy = (d) => fmt(d, { day: 'numeric', month: 'short', year: 'numeric' });
      const rangeTxt = { m: MN[cm], q: 'Quarter ' + (qs / 3 + 1), h: cm < 6 ? 'First half' : 'Second half', y: 'Business year ' + m1.to.slice(0, 4) }[PV] + ' · ' + (PV === 'y' ? fy(m0.from) + ' – ' + fy(m1.to) : fmt(m0.from) + ' – ' + fmt(m1.to));
      const tot = wdIn(pI, false), done = wdIn(pI, true), elapsed = tot ? Math.round(done / tot * 100) : 0;
      const tg = (pids, idx) => { let ts = 0, tl = 0; idx.forEach((i) => pids.forEach((id) => { const rr = S.reps[id]; if (!rr || !sEmp(rr, i)) return; const st = (rr.satT || [])[i], lt = (rr.liveT || [])[i]; const sv = st !== '' && st != null ? +st : wdRep(id, i) * X.bpd * cpdF(id); ts += sv; tl += lt !== '' && lt != null ? +lt : sv * SX.lr / 100; })); return { s: Math.round(ts), l: Math.round(tl), c: Math.round(tl * SX.lc / 100), r: sTgt(idx, pids) }; };
      const A = who === 'team' ? sAggT(wP, upto) : sAggM(wP, upto), T0 = tg(wP, pI), C2 = 2 * Math.PI * 34, kk = (v) => '£' + (v >= 1e6 ? (v / 1e6).toFixed(1) + 'm' : v >= 1000 ? (Math.round(v / 100) / 10).toFixed(1).replace(/\.0$/, '') + 'k' : Math.round(v));
      const kpis = [['12M revenue', A.r12, T0.r, 'var(--brand)', true], ['Sat demos', A.s, T0.s, 'var(--ink)'], ['Codes live', A.l, T0.l, 'var(--info-ink)'], ['Deals closed', A.c, T0.c, 'var(--mint-ink)']].map(([label, v, t, col, money], i) => { const pc = t ? Math.round(v / t * 100) : 0, len = (Math.min(pc, 100) / 100 * C2).toFixed(1), dl = (0.04 + i * 0.05).toFixed(2) + 's';
        return { label, col, pct: pc, val: money ? kk(v) : String(v), target: money ? kk(t) : String(t), barW: Math.min(100, pc) + '%', dash: len + ' ' + C2.toFixed(1), ringSt: '--len:' + len + ';animation-delay:' + dl, aria: label + ' ' + pc + ' percent of target' }; });
      const OEp = S.oppEd || {}, mine = (S.oppNew || []).filter((nw) => wP.includes(nw.pid) && (who !== 'team' || nw.pid !== 'mgr' || mgrIn(nw.m, nw.booked))).map((nw) => { const e = OEp[nw.key] || {}; return { nw, e, st: e.status || nw.status, sat: e.satD || nw.sat, live: e.liveD !== undefined ? e.liveD : nw.live }; });
      const SG = [['In Play/Live', 'var(--ink-muted)', 'var(--bg)', 'var(--line)'], ['Upside', 'var(--warn-ink)', 'var(--warn-tint)', 'var(--warn-tint)'], ['Pledge', 'var(--brand)', 'var(--brand-tint)', 'var(--brand-tint)'], ['Closed won', 'var(--mint-ink)', 'var(--mint-tint)', 'var(--mint-tint)']];
      const stages = SG.map(([label, col, tint, line]) => { const won = label === 'Closed won', list = mine.filter((x) => x.st === label && (won ? inP(x.e.closeD || x.live || x.sat) : x.nw.m === cm)); const v = list.reduce((t, x) => t + (won ? +x.e.val || 0 : +(label === 'Pledge' && x.e.upVal) || +x.e.expVal || 0), 0), over = won ? 0 : list.filter((x) => x.e.nextD && x.e.nextD < TODAY).length;
        return { label, col, tint, line, n: list.length, v: kk(v), hasOver: over > 0, overN: over, aria: 'Open Pipeline (' + label + ', ' + list.length + ')', go: () => this.setState({ page: 'pipe', pWon: won ? true : this.state.pWon }) }; });
      const openL = mine.filter((x) => x.nw.m === cm && ['In Play/Live', 'Upside', 'Pledge'].includes(x.st));
      const by = S.perfLb || 'rev', ix = { rev: 'r12', sats: 's', lives: 'l' }[by], medals = ['var(--warn)', 'var(--line)', 'var(--warn)'];
      const board = allIds.map((id) => ({ id, a: id === 'mgr' ? sAggM(['mgr'], upto.filter(mgrIn)) : sAggM([id], upto), t: sTgt(pI, [id]) })).sort((x, y) => y.a[ix] - x.a[ix] || y.a.r12 - x.a.r12).map((x, i) => { const me = isRepV ? x.id === S.asRep : x.id === who, pc = x.t ? Math.round(x.a.r12 / x.t * 100) : 0;
        return { rank: i + 1, name: x.id === 'mgr' ? ((S.reps.mgr || {}).name && S.reps.mgr.name !== 'Team manager' ? S.reps.mgr.name : 'Me (manager)') : (S.reps[x.id] || {}).name || 'Rep', me, rev: kk(x.a.r12), sats: x.a.s, lives: x.a.l, pct: x.t ? pc + '%' : '—', w: Math.min(100, pc), barCol: pc >= 100 ? 'var(--mint-ink)' : 'var(--brand)', rankBg: medals[i] || 'var(--bg)', rankCol: medals[i] ? 'var(--warn-ink)' : 'var(--ink-subtle)', rowBg: me ? 'var(--brand-tint)' : 'transparent', wRev: by === 'rev' ? 800 : 500, wSat: by === 'sats' ? 800 : 500, wLive: by === 'lives' ? 800 : 500 }; });
      const PA = this.aggMany(wP, pI), rd = pI.reduce((x, i) => x + wP.reduce((y, id) => { const rr = S.reps[id]; return y + (rr && sEmp(rr, i) ? wdRep(id, i) * cpdF(id) : 0); }, 0), 0);
      const tC = Math.round(rd * X.cpd), tCn = Math.round(tC * X.cc / 100), tP = Math.round(tCn * X.cp / 100), tB = Math.round(tP * X.pb / 100);
      const acts = [['Calls', PA.c, tC], ['Connects', PA.cn, tCn], ['Pitches', PA.p, tP], ['Bookings', PA.b, tB]].map(([label, v, t]) => { const pc = t ? v / t * 100 : 0, ok = pc >= elapsed - 3, gap = Math.round(t * elapsed / 100 - v);
        return { label, val: v.toLocaleString('en-GB'), target: t.toLocaleString('en-GB'), w: Math.min(100, pc).toFixed(0), pace: elapsed, col: ok ? 'var(--mint-ink)' : 'var(--warn)', note: !t ? 'No target set' : v >= t ? 'Target hit' : Math.round(pc) + '% · ' + Math.ceil(t - v).toLocaleString('en-GB') + ' to go', noteCol: t && v >= t ? 'var(--mint-ink)' : 'var(--ink-subtle)' }; });
      const BG = { 'In Play/Live': ['var(--bg)', 'var(--ink-muted)'], Upside: ['var(--warn-tint)', 'var(--warn-ink)'], Pledge: ['#E8DEEE', '#6940A5'], 'Closed won': ['var(--mint-tint)', 'var(--mint-ink)'], 'Old & Cold': ['var(--info-tint)', 'var(--info-ink)'] };
      const satL = mine.filter((x) => inP(x.sat)).sort((x, y) => (y.sat > x.sat ? 1 : -1));
      const sats = satL.slice(0, 5).map((x) => { const d = new Date(x.sat + 'T12:00:00'), b = BG[x.st] || BG['In Play/Live']; return { mon: d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase(), day: String(d.getDate()).padStart(2, '0'), name: x.nw.name, sub: (who === 'team' && !isRepV ? ((S.reps[x.nw.pid] || {}).name || '') + ' · ' : '') + (x.live ? 'Live ' + fmt(x.live) : 'Code not live'), status: x.st, bg: b[0], col: b[1], go: () => this.setState({ page: 'opp', oppY: null, oppM: x.nw.m, oppSel: x.nw.key, adding: false }) }; });
      const pill = (on) => 'position:relative;z-index:1;height:34px;padding:0 10px;border:0;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;background:' + (on ? '#fff' : 'transparent') + ';color:' + (on ? 'var(--ink)' : 'var(--ink-subtle)') + ';' + (on ? 'box-shadow:0 1px 3px rgba(7,20,36,.12)' : '');
      const keys = ['m', 'q', 'h', 'y'], whoName = who === 'team' ? 'Team' : who === 'mgr' ? 'My deals' : ((S.reps[who] || {}).name || 'Rep');
      return { isMgr: !isRepV, range: rangeTxt, short: pName, title: isRepV ? 'My ' + pName : whoName + ' · ' + pName, daysLeft: tot - done, daysTotal: tot, elapsed, kpis, stages, board, noBoard: !board.length, acts, sats, noSats: !sats.length, satCount: satL.length,
        pipeTotal: openL.length + ' open deals · ' + kk(openL.reduce((t, x) => t + (+(x.st === 'Pledge' && x.e.upVal) || +x.e.expVal || 0), 0)) + ' open value',
        segX: 'translateX(' + keys.indexOf(PV) * 88 + 'px)', periods: keys.map((k2) => ({ label: { m: 'Month', q: 'Quarter', h: 'Half', y: 'Year' }[k2], on: PV === k2 ? 'true' : 'false', go: () => this.setState({ perfP: k2 }), st: 'position:relative;z-index:1;height:34px;border:0;border-radius:9px;background:transparent;font-size:13px;font-weight:700;cursor:pointer;color:' + (PV === k2 ? 'var(--brand-ink)' : 'var(--ink-muted)') })),
        lbTabs: [['rev', 'Revenue'], ['sats', 'Sats'], ['lives', 'Live']].map(([k2, l]) => ({ label: l, on: by === k2 ? 'true' : 'false', st: pill(by === k2), go: () => this.setState({ perfLb: k2 }) })),
        whoOpts: [{ v: 'team', l: 'Whole team', sel: who === 'team' }, { v: 'mgr', l: 'Me (manager)', sel: who === 'mgr' }, ...repIds.map((id) => ({ v: id, l: S.reps[id].name, sel: who === id }))], pickWho: (e) => this.setState({ perfWho: e.target.value }) };
    })();
    const SK = [['Sats', 's'], ['Lives', 'l'], ['Deals', 'c'], ['12M Revenue', 'r12'], ['24M Revenue', 'r24']];
    const SC2 = { sl: ['Live rate', (a) => pct(q(a.l, a.s))], lc: ['Live → Close', (a) => pct(q(a.c, a.l))], rpd: ['RPD', () => '—'], my: ['Multi-yr %', (a) => pct(q(a.r24, a.r12))] };
    const SSEQ = [['k', 0], ['c', 'sl'], ['k', 1], ['c', 'lc'], ['k', 2], ['k', 3], ['c', 'rpd'], ['k', 4], ['c', 'my']];
    const sHB = 'height:60px;box-sizing:border-box;vertical-align:middle;background:var(--bg);border-bottom:1px solid var(--line);position:sticky;top:0;z-index:2;';
    sl.head = [{ label: 'Period', st: sHB + 'width:14%;text-align:left;color:var(--ink-muted);padding:0 16px;' }, ...SSEQ.map(([t, k]) => (t === 'k' ? { label: SK[k][0], st: sHB + 'width:' + (k >= 3 ? '12%' : '9%') + ';color:var(--ink-muted);padding:0 10px;white-space:nowrap;text-align:center;' } : { label: conv ? SC2[k][0] : '', st: sHB + 'width:7.5%;padding:0 4px;text-align:center;white-space:normal;line-height:1.2;font-size:11px;font-weight:600;color:' + (conv ? 'var(--ink-subtle)' : 'transparent') + ';' }))];
    const sCells = (a, cur) => SSEQ.map(([t, k]) => (t === 'k' ? { v: k >= 3 ? g0(a[SK[k][1]]) : n(a[SK[k][1]]), st: 'text-align:center;', inner: (k === 3 ? 'font-weight:700;font-size:16px;color:' + (cur ? '#fff' : 'var(--brand)') : 'font-weight:600;color:var(--ink)') } : { v: conv ? SC2[k][1](a) : '', st: 'text-align:center;padding-left:2px;padding-right:2px;', inner: conv ? 'display:inline-block;min-width:52px;padding:3px 8px;border-radius:100px;font-size:12px;font-weight:700;line-height:1.3;' + (cur ? 'background:rgba(255,255,255,.28);color:#fff' : 'background:var(--brand-tint);color:var(--brand)') : '' }));
    const sMine = sSolo, sAny = !sMine && pick.includes(S.sopen);
    sl.rows = pick.map((i) => { const [, idx, label] = PERIODS[i], a = sAggS(sRowPids.filter((id) => id === 'mgr' || SEED[id]), idx), isOpen = !sMine && S.sopen === i, cur = idx.length === 1 && idx[0] === cm && !isOpen;
      const st = 'padding-top:14px;padding-bottom:14px;' + (isOpen ? 'background:var(--bg);' : sAny ? 'opacity:.4;filter:blur(0.7px);transition:opacity .2s, filter .2s;' : '') + (cur ? 'background:var(--brand-tint);' : '');
      const R = [...PEOPLE.filter((p) => { const r = S.reps[p.id]; return idx.some((j) => sEmp(r, j)); }), { id: 'mgr', name: S.role !== 'rep' ? 'You (manager)' : 'Manager' }].map((p) => ({ p, a: p.id === 'mgr' ? sAggX(['mgr'], idx.filter(mgrIn)) : sAggX([p.id], idx) })).filter((x) => x.p.id !== 'mgr' || x.a.s || x.a.l || x.a.c).sort((x, y) => y.a.r12 - x.a.r12 || y.a.s - x.a.s); const meA = R.find((x) => x.p.id === S.asRep), anyA = R.some((x) => x.a.s || x.a.l || x.a.c || x.a.r12), myRk = sScope === 'me' && meA && anyA ? R.filter((x) => x.a.r12 > meA.a.r12 || (x.a.r12 === meA.a.r12 && x.a.s > meA.a.s)).length : -1;
      return { label, rank: myRk >= 0 ? '#' + (myRk + 1) + ' of ' + R.length : '', rankBg: myRk === 0 ? 'var(--warn-tint)' : 'var(--brand-tint)', rankFg: myRk === 0 ? 'var(--warn-ink)' : 'var(--brand)', open: isOpen, caret: sMine ? '' : isOpen ? '▼' : '▶', caretBg: sMine ? 'transparent' : isOpen ? 'var(--ink)' : 'var(--bg)', caretFg: isOpen ? '#fff' : 'var(--ink)', st, toggle: () => { if (!sMine) this.setState({ sopen: isOpen ? -1 : i }); }, cells: sCells(a, cur),
        board: R.map((x, k) => ({ rank: String(k + 1), rankCol: x.p.id === S.asRep && S.role === 'rep' ? 'var(--brand)' : 'var(--ink-muted)', name: x.p.id === S.asRep && S.role === 'rep' ? x.p.name + ' (you)' : x.p.name, last: (k === R.length - 1 ? 'border-bottom:2px solid var(--ink);' : ''), cells: sCells(x.a, false) })) }; });
    const oScope = S.role === 'rep' ? 'mine' : S.pScope || 'team', opPids = S.role === 'rep' ? [S.asRep] : oScope === 'mine' ? ['mgr'] : Object.keys(S.reps).filter((id) => !S.reps[id].pm);
    const opOf = (pid, i) => { let seed = 11; for (const ch of pid + 'o' + i) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; if (i < cm) { const m = SEED[pid] ? sMonth(pid, i) : { c: 0, r12: 0 }; return { n: Math.round(m.c), v: m.r12 }; } const n = i === cm ? 4 + Math.floor(r() * 5) : Math.max(0, 5 - (i - cm) * 2 + Math.floor(r() * 3)); let v = 0; for (let k = 0; k < n; k++) v += 2800 + Math.round(r() * 42) * 100; return { n, v }; };
    const opSum = (i) => { if (REAL) { const mo = S.months[i], inM = (d) => d && d >= mo.from && d <= mo.to; const list = (S.oppNew || []).filter((nw) => nw.m === i && (S.role !== 'rep' && oScope === 'mine' ? nw.pid === 'mgr' : opPids.includes(nw.pid) || (S.role === 'rep' && nw.pid === S.asRep))); let l = 0, v = 0; for (const nw of S.oppNew || []) { if (!(S.role !== 'rep' && oScope === 'mine' ? nw.pid === 'mgr' : opPids.includes(nw.pid) || (S.role === 'rep' && nw.pid === S.asRep))) continue; const e = (S.oppEd || {})[nw.key] || {}; const live = e.liveD !== undefined ? e.liveD : nw.live; if (inM(live)) l++; if ((e.status || nw.status) === 'Closed won' && inM(e.closeD || live || nw.sat)) v += +e.val || 0; } return { n: list.length, l, v }; } const mineN = (S.oppNew || []).filter((nw) => nw.m === i && opPids.includes(nw.pid)), extra = mineN.filter((nw) => nw.pid === 'mgr' || !nw.sat).length; if (S.role !== 'rep' && oScope === 'mine') return { n: extra, l: mineN.filter((nw) => nw.live).length, v: 0 }; if (i > cm) return { n: extra, l: 0, v: 0 }; const a = sAgg(opPids.filter((id) => SEED[id]), [i]); return { n: Math.round(a.s) + extra, l: Math.round(a.l), v: a.r12 }; };
    const oM = S.oppM == null ? -1 : S.oppM;
    const opMonths = S.months.map((m, i) => { const o = opSum(i), cur = i === ocm, past = i < ocm, wks = Math.round((Math.round((pd(m.to) - pd(m.from)) / 864e5) + 1) / 7);
      return { name: MN[i], range: fmt(m.from) + ' – ' + fmt(m.to), wks, n: o.n, l: o.l, v: '£' + Math.round(o.v).toLocaleString('en-GB'), isCur: cur, isPast: past, nLbl: past ? 'deals won' : 'open opps', vLbl: past ? '12M revenue won' : 'pipeline value', cur: cur ? 'date' : 'false', go: () => this.setState({ oppM: i, oppF: 'All', oppSel: null }),
        sub: cur ? 'var(--brand)' : 'var(--ink-subtle)', big: i > ocm ? 'var(--ink-subtle)' : 'var(--ink)',
        st: 'text-align:left;font:inherit;color:var(--ink);cursor:pointer;padding:16px 18px;border-radius:14px;box-shadow:var(--shadow-card);border:1px solid ' + (cur ? 'var(--brand-tint)' : 'var(--line)') + ';background:' + (cur ? 'var(--brand-tint)' : i > cm ? 'var(--bg)' : '#fff') }; });
    const opQs = [0, 1, 2, 3].filter((k) => S.months[k * 3].from <= TODAY || true).map((k) => { const ms = opMonths.slice(k * 3, k * 3 + 3), won = [0, 1, 2].map((j) => k * 3 + j).filter((i) => i < cm), open = [0, 1, 2].map((j) => k * 3 + j).filter((i) => i >= cm);
      const sw = won.reduce((t, i) => { const o = opSum(i); return { n: t.n + o.n, v: t.v + o.v }; }, { n: 0, v: 0 }), so = open.reduce((t, i) => { const o = opSum(i); return { n: t.n + o.n, v: t.v + o.v }; }, { n: 0, v: 0 });
      const g = (v) => '£' + Math.round(v).toLocaleString('en-GB'), parts = [];
      if (won.length) parts.push(sw.n + ' won · ' + g(sw.v)); if (open.length) parts.push(so.n + ' open · ' + g(so.v));
      return { label: 'Q' + (k + 1), sum: parts.join('   |   '), months: ms }; });
    const opTot = S.months.reduce((t, m, i) => { if (i < cm) return t; const o = opSum(i); return { n: t.n + o.n, v: t.v + o.v }; }, { n: 0, v: 0 });
    const CO_A = ['Northgate','Brightwell','Copperleaf','Harbourline','Kestrel','Meridian','Oakridge','Pennant','Quayside','Redfern','Silverbirch','Thistle','Wexford','Ashcombe','Bramley','Calder','Dunmore','Elmstead','Fairhaven','Greystone','Larkspur','Marston','Newbold','Orchard'];
    const CO_B = [['Logistics','Logistics'],['Recruitment','Recruitment'],['Engineering','Engineering'],['Legal','Legal services'],['Digital','Marketing'],['IT','IT services'],['Consulting','Consulting'],['Manufacturing','Manufacturing'],['Finance','Financial services'],['Facilities','Facilities'],['Media','Media'],['Packaging','Packaging']];
    const LOGO = ['var(--brand)','var(--brand)','var(--ink)','var(--info-ink)','var(--mint-ink)','var(--warn)','var(--danger)','var(--warn-ink)'];
    const NEXT_OPEN = [['Chase code live', 0], ['Install check call', -2], ['Send onboarding pack', 1], ['Follow-up demo', 3]];
    const NEXT_LIVE = [['Trial review call', 0], ['Send proposal', -1], ['Decision-maker call', 2], ['Chase signed order', 1]];
    const naD = (n) => { let d = TODAY; const st = n < 0 ? -1 : 1; while (n !== 0) { d = add(d, st); if (!isWE(d)) n -= st; } return d; };
    const oppRows = (i) => { const out = []; for (const pid of opPids) { if (!SEED[pid] || !S.months[i]) continue; const m = sMonth(pid, i), mon = S.months[i];
        let seed = 97; for (const ch of pid + 'L' + i) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647; const rr = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        const dates = []; for (let d = mon.from; d <= mon.to; d = add(d, 1)) { const x = (SEED[pid] || {})[d]; if (x && x.s) for (let k = 0; k < x.s; k++) dates.push(d); }
        const wts = Array.from({ length: m.c }, () => 0.5 + rr()), wsum = wts.reduce((a, b) => a + b, 0) || 1; let left = m.r12;
        dates.forEach((sat, k) => { const isLive = k < m.l, won = k < m.c, ci = Math.floor(rr() * CO_A.length), sb = CO_B[Math.floor(rr() * CO_B.length)];
          let live = isLive ? add(sat, 2 + Math.floor(rr() * 12)) : null; if (live && live > TODAY) live = add(TODAY, -1); while (live && isWE(live)) live = add(live, -1);
          let val = 0; if (won) { val = k === m.c - 1 ? left : Math.round(m.r12 * wts[k] / wsum / 100) * 100; left -= val; }
          const lost = !isLive && sat < add(TODAY, -21) && rr() < 0.7;
          const pr = rr(), status = won ? 'Closed won' : lost ? 'Old & Cold' : !isLive ? 'In Play/Live' : pr < 0.7 ? 'Upside' : 'Pledge';
          const rk = rr(), na = won ? null : lost ? (rk < 0.08 ? [['Re-engage: new budget year', 1], ['Check in with new MD', 3], ['Share Q1 case study', 0], ['Rekindle: trial offer', -1]][Math.floor(rr() * 4)] : null) : (isLive ? NEXT_LIVE : NEXT_OPEN)[Math.floor(rr() * 4)];
          out.push({ key: sat + pid + k, satD: sat, liveD: live, bookedD: ((d) => { let n = 3 + Math.floor(rr() * 6); while (n > 0) { d = add(d, -1); if (!isWE(d)) n--; } return d; })(sat), pid, contact: ['Sarah','James','Amira','Tom','Hannah','Raj','Ellie','Mark'][Math.floor(rr() * 8)] + ' ' + ['Turner','Hughes','Patel','Clarke','Wright','Evans','Ahmed','Lewis'][Math.floor(rr() * 8)] + ' · ' + ['Sales Director','MD','Head of Marketing','Ops Director','CEO'][Math.floor(rr() * 5)], name: CO_A[ci] + ' ' + sb[0] + ' Ltd', ini: CO_A[ci][0] + sb[0][0], sector: sb[1], rep: (S.reps[pid] || {}).name || '', repIni: ((S.reps[pid] || {}).name || '?').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(), logoBg: LOGO[ci % LOGO.length],
            sat: fmt(sat), live: live ? fmt(live) : '—', liveCol: live ? 'var(--ink)' : 'var(--ink-subtle)',
            next: na ? na[0] : won ? 'Handover to account manager' : 'None', task: na ? na[0] : '', taskCol: 'var(--ink-subtle)', nextCol: na ? 'var(--ink)' : 'var(--ink-subtle)', nextD: na ? naD(na[1]) : '9999', nextDate: na ? fmt(naD(na[1]), { weekday: 'short', day: 'numeric', month: 'short' }) : '—',
            pval: ['Pledge', 'Upside', 'In Play/Live'].includes(status) ? 2800 + Math.round(rr() * 42) * 100 : 0, status, stBg: { 'Closed won': 'var(--mint-ink)', 'Old & Cold': 'var(--info-tint)', 'In Play/Live': 'var(--line)', 'In Month': 'var(--ink)', Upside: 'var(--warn-tint)', Pledge: 'var(--brand-tint)' }[status], stCol: { 'Closed won': '#fff', 'Old & Cold': 'var(--info-ink)', 'In Play/Live': 'var(--ink-muted)', 'In Month': '#fff', Upside: 'var(--warn-ink)', Pledge: 'var(--brand)' }[status],
            val: won ? '£' + val.toLocaleString('en-GB') : '—', valCol: won ? 'var(--ink)' : 'var(--ink-subtle)' }); }); }
      for (const nw of (S.oppNew || [])) { if (nw.m !== i || !opPids.includes(nw.pid)) continue; const nm = nw.name, ci = nm.length % LOGO.length;
        out.push({ key: nw.key, satD: nw.sat || nw.booked, hasSat: !!nw.sat, bookedD: nw.booked, liveD: nw.live || null, pid: nw.pid, domain: nw.domain, rec: nw.rec, notes0: nw.notes0, contact: '—', name: nm, ini: nm.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase(), sector: nw.domain, rep: nw.pid === 'mgr' ? 'You (manager)' : (S.reps[nw.pid] || {}).name || '', repIni: nw.pid === 'mgr' ? 'TM' : ((S.reps[nw.pid] || {}).name || '?')[0].toUpperCase(), logoBg: LOGO[ci],
          sat: nw.sat ? fmt(nw.sat) : 'Booked ' + fmt(nw.booked), live: nw.live ? fmt(nw.live) : '—', liveCol: nw.live ? 'var(--ink)' : 'var(--ink-subtle)', nextD: '9999', nextDate: '—', task: '', taskCol: 'var(--ink-subtle)', nextCol: 'var(--ink-subtle)', status: nw.status, stBg: '', stCol: '', val: '—', valCol: 'var(--ink-subtle)', src: nw.src || '', isNew: true }); }
      const RK = { 'Closed won': 0, Pledge: 1, Upside: 2, 'In Play/Live': 3, 'Old & Cold': 4, Dead: 5 }; return out.sort((a, b) => (a.satD < b.satD ? -1 : a.satD > b.satD ? 1 : 0) || RK[a.status] - RK[b.status]); };
    const STBG = { Dead: 'var(--hover)', 'Closed won': 'var(--mint-tint)', 'Old & Cold': 'var(--hover)', 'In Play/Live': 'var(--info-tint)', Upside: 'var(--warn-tint)', Pledge: '#E8DEEE' }, STCOL = { Dead: 'var(--ink-subtle)', 'Closed won': 'var(--mint-ink)', 'Old & Cold': 'var(--ink-muted)', 'In Play/Live': 'var(--info-ink)', Upside: 'var(--warn-ink)', Pledge: '#6940A5' };
    const OE = S.oppEd || {};
    const edRow = (o) => { const e = OE[o.key]; const x = { ...o, baseStatus: o.status, go: () => this.setState({ oppSel: o.key, upd: false, u: null, uErr: '', focus: false }) }; if (e && e.expVal) x.pval = e.expVal; if (e && e.upVal && (e.status || o.status) === 'Pledge') x.pval = e.upVal; if (o.isNew) { x.stBg = STBG[o.status]; x.stCol = STCOL[o.status]; } if (!e) return x;
      if (e.satD) { x.satD = e.satD; x.sat = fmt(e.satD); }
      if (e.liveD !== undefined) { x.liveD = e.liveD || null; x.live = e.liveD ? fmt(e.liveD) : '—'; x.liveCol = e.liveD ? 'var(--ink)' : 'var(--ink-subtle)'; }
      if (e.task !== undefined) x.task = e.task;
      if (x.nextD !== '9999' && !x.task) { x.task = 'No task set'; x.taskCol = 'var(--danger)'; }
      if (e.status) { x.status = e.status; x.stBg = STBG[e.status]; x.stCol = STCOL[e.status]; }
      if (e.nextD !== undefined) { x.nextD = e.nextD || '9999'; x.nextDate = e.nextD ? fmt(e.nextD, { weekday: 'short', day: 'numeric', month: 'short' }) : '—'; x.nextCol = e.nextD ? 'var(--ink)' : 'var(--ink-subtle)'; }
      if (e.val !== undefined) { const n = +String(e.val).replace(/[^0-9.]/g, ''); x.valNum = n; x.val = n ? (e.cur === 'USD' ? '$' : '£') + n.toLocaleString('en-GB') : '—'; x.valCol = n ? 'var(--ink)' : 'var(--ink-subtle)'; }
      return x; };
    const allRows = (oM >= 0 ? oppRows(oM) : S.page === 'pipe' ? oppRows(-1) : []).map(edRow).map((o) => { const c = ST_CHIP[o.status] || ST_CHIP['In Play/Live']; return { ...o, chipBg: c[0], chipCol: c[1] }; }), oF = S.oppF || 'All';
    const PG = ['Pledge', 'Upside', 'In Play/Live', 'Closed won', 'Old & Cold'];
    const pScope = S.role === 'rep' ? 'mine' : S.pScope || 'team', pipeAll = S.page === 'pipe' ? [-1, ...Array(cm + 1).keys()].flatMap((i) => oppRows(i).map((o) => ({ ...edRow(o), m: i }))).filter((o) => (S.role === 'rep' || (pScope === 'mine' ? o.pid === 'mgr' : o.pid !== 'mgr')) && (o.status === 'Old & Cold' ? o.nextD !== '9999' : o.status === 'Closed won' ? o.m === cm : PG.includes(o.status))) : [];
    // A deal from an earlier year (m = -1) opens in that year's view.
    const oppAt = (o) => { if (o.m >= 0) return { oppY: null, oppM: o.m }; const d = o.satD || o.bookedD || ''; for (const [y, ms] of Object.entries(yrsAll)) { const k = ms.findIndex((mm) => d >= mm.from && d <= mm.to); if (k >= 0) return { oppY: y, oppM: k }; } return { oppY: null, oppM: null }; };
    const pOpen = (o) => () => this.setState({ page: 'opp', ...oppAt(o), oppSel: o.key, upd: false, u: null, focus: false });
    const pRow = (o) => { const od2 = o.nextD !== '9999' && o.nextD < TODAY, td = o.nextD === TODAY; return { name: o.name, rep: S.role === 'mgr' ? o.rep : '', task: o.nextD === '9999' ? 'No next action' : o.task, date: o.nextD === '9999' ? '—' : fmt(o.nextD, { weekday: 'short', day: 'numeric', month: 'short' }), dateCol: od2 ? 'var(--danger)' : td ? 'var(--brand)' : 'var(--ink)', taskCol: o.nextD === '9999' || o.task === 'No task set' ? 'var(--danger)' : 'var(--ink-muted)', val: o.status !== 'Old & Cold' && o.pval ? '£' + o.pval.toLocaleString('en-GB') : '—', valCol: o.status === 'Pledge' ? 'var(--brand)' : o.status !== 'Old & Cold' && o.pval ? 'var(--ink)' : 'var(--ink-subtle)', stBg: o.stBg, stCol: o.stCol, status: o.status, tag: od2 ? 'Overdue' : td ? 'Today' : 'Soon', tagBg: od2 ? 'var(--danger-tint)' : td ? 'var(--brand-tint)' : 'var(--bg)', tagCol: od2 ? 'var(--danger)' : td ? 'var(--brand)' : 'var(--ink-muted)', go: pOpen(o) }; };
    const byNext = (a, b) => (a.nextD < b.nextD ? -1 : a.nextD > b.nextD ? 1 : 0);
    const soon = naD(3);
    const dow = pd(TODAY).getDay(), wkEnd = add(TODAY, dow === 0 ? 7 : dow === 6 ? 8 : 7 - dow);
    const actsRaw = pipeAll.filter((o) => o.nextD !== '9999' && o.nextD <= wkEnd).sort(byNext), acts = actsRaw.map(pRow);
    const pSt = S.pStage || 'Pledge';
    const dueOn = !!S.pDue, k$ = (v) => '£' + (v / 1000).toFixed(1) + 'k';
    const kCard = (o) => { const won = o.status === 'Closed won', none = !won && o.nextD === '9999', od2 = !won && !none && o.nextD < TODAY, td = !won && o.nextD === TODAY, tm = !won && !none && o.nextD === naD(1);
      const v = won ? (o.valNum || +String(o.val).replace(/[^0-9.]/g, '') || 0) : o.pval || 0;
      return { v, name: o.name, ini: o.ini, logoBg: o.logoBg, rep: S.role === 'mgr' && pScope !== 'mine' ? o.rep : '', task: won ? 'Closed won' : none ? 'No next action' : o.task, date: tm ? 'Tomorrow' : won ? fmt(((OE[o.key] || {}).closeD) || (add(o.liveD || o.satD, 6) > TODAY ? TODAY : add(o.liveD || o.satD, 6))) : none ? '' : o.nextD === TODAY ? 'Today' : fmt(o.nextD, { weekday: 'short', day: 'numeric' }),
        bg: od2 ? 'var(--danger-tint)' : td ? 'var(--warn-tint)' : tm ? 'var(--info-tint)' : '#fff', bd: od2 ? 'var(--danger-tint)' : td ? 'var(--warn)' : tm ? 'var(--info-tint)' : 'var(--line)', dot: won ? 'var(--mint-ink)' : none ? 'var(--warn)' : od2 ? 'var(--danger)' : td ? 'var(--warn)' : tm ? 'var(--info-ink)' : 'var(--mint-ink)', upd: (ev) => { ev.stopPropagation(); this.setState({ oppM: o.m >= 0 ? o.m : null, oppSel: o.key, upd: true, uErr: '', u: null }); }, dragStart: (ev) => { this._drag = { key: o.key, m: o.m, status: o.status, at: oppAt(o) }; try { ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', o.key); } catch (x) {} }, dragEnd: () => { this._drag = null; if (this.state.dropCol) this.setState({ dropCol: null }); },
        dateCol: od2 ? 'var(--danger)' : td ? 'var(--warn-ink)' : tm ? 'var(--info-ink)' : 'var(--ink-muted)', val: v ? k$(v) : '—', valCol: won ? 'var(--mint-ink)' : o.status === 'Pledge' ? 'var(--brand)' : 'var(--ink)', go: pOpen(o) }; };
    const open2 = pipeAll.filter((o) => o.status !== 'Closed won' && o.nextD !== '9999');
    const pipe = { title: S.role === 'rep' || pScope === 'mine' ? 'My pipeline' : 'Team pipeline', isMgrV: S.role !== 'rep', scopes: [['team', 'Team'], ['mine', 'Mine']].map(([k, l]) => ({ label: l, on: pScope === k, go: () => this.setState({ pScope: k }), style: 'height:34px;padding:0 14px;border:0;border-radius:8px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;background:' + (pScope === k ? 'var(--brand-tint)' : 'transparent') + ';color:' + (pScope === k ? 'var(--brand-ink)' : 'var(--ink-muted)') })), dueOn, toggleDue: () => this.setState({ pDue: !S.pDue }), dueTrack: dueOn ? 'var(--brand)' : 'var(--line)', dueKnob: dueOn ? '16px' : '2px',
      nOd: open2.filter((o) => o.nextD < TODAY).length, nTd: open2.filter((o) => o.nextD === TODAY).length, nWk: open2.filter((o) => o.nextD > TODAY && o.nextD <= wkEnd).length,
      wonOn: !!S.pWon, toggleWon: () => this.setState({ pWon: !S.pWon }), wonTrack: S.pWon ? 'var(--mint-ink)' : 'var(--line)', wonKnob: S.pWon ? '16px' : '2px', grid: 'repeat(' + (S.pWon ? 5 : 4) + ',minmax(0,1fr))',
      cols: ['Old & Cold', 'In Play/Live', 'Upside', 'Pledge', ...(S.pWon ? ['Closed won'] : [])].map((g) => { let rows = pipeAll.filter((o) => o.status === g); if (dueOn) rows = rows.filter((o) => g !== 'Closed won' && o.nextD !== '9999' && o.nextD <= S.months[cm].to);
        rows.sort(g === 'Closed won' ? (a, b) => (a.satD < b.satD ? 1 : -1) : byNext); const cards = rows.map(kCard); const tot = cards.reduce((t, k) => t + k.v, 0);
        const hot = S.dropCol === g;
        return { name: g, n: cards.length, tot: g === 'Old & Cold' ? '' : k$(tot), bg: STBG[g], col: STCOL[g], cards, empty: !cards.length, zoneBg: hot ? 'var(--hover)' : 'transparent', zoneBd: hot ? (STCOL[g] === '#fff' ? STBG[g] : STCOL[g]) : 'transparent',
          over: (ev) => { ev.preventDefault(); if (this.state.dropCol !== g) this.setState({ dropCol: g }); },
          leave: (ev) => { if (!ev.currentTarget.contains(ev.relatedTarget) && this.state.dropCol === g) this.setState({ dropCol: null }); },
          drop: (ev) => { ev.preventDefault(); const d = this._drag; this._drag = null; if (!d || d.status === g) return this.setState({ dropCol: null });
            this.setState({ dropCol: null, oppM: d.m >= 0 ? d.m : null, oppSel: d.key, upd: true, uErr: '', u: { status: g, nextD: '', task: '' } }); } }; }) };
    const sel = allRows.find((o) => o.key === S.oppSel);
    const edit = (patch) => this.setState({ oppEd: { ...OE, [sel.key]: { ...(OE[sel.key] || {}), ...patch } } });
    const EVC = { 'Pledge case': ['var(--brand)', 'var(--brand-tint)'], 'Next action': ['var(--brand)', 'var(--brand-tint)'], Booked: ['var(--brand)', 'var(--brand-tint)'], Sat: ['var(--brand)', 'var(--brand-tint)'], 'Code live': ['var(--brand)', 'var(--brand-tint)'], Call: ['var(--ink)', 'var(--line)'], Email: ['var(--info-ink)', 'var(--info-tint)'], Meeting: ['var(--warn-ink)', 'var(--warn-tint)'], Note: ['var(--ink-subtle)', 'var(--bg)'], 'Status change': ['var(--mint-ink)', 'var(--mint-tint)'], 'Closed won': ['var(--mint-ink)', 'var(--mint-tint)'] };
    let od = {};
    if (sel) { const e = OE[sel.key] || {}, evType = S.evType || 'Call';
      const base = sel.isNew ? [{ d: sel.bookedD, type: 'Booked', text: 'Demo booked' + (sel.rec ? ' · Salesloft recording attached' : ' · No recording, notes added') }, ...(sel.hasSat ? [{ d: sel.satD, type: 'Sat', text: 'Demo sat' }] : []), ...(sel.liveD ? [{ d: sel.liveD, type: 'Code live', text: 'Tracking code installed, data flowing' }] : [])] : [{ d: sel.bookedD, type: 'Booked', text: 'Demo booked' }, { d: sel.satD, type: 'Sat', text: 'Demo sat with ' + sel.contact.split(' · ')[0] }];
      if (sel.liveD && !sel.isNew) base.push({ d: sel.liveD, type: 'Code live', text: 'Tracking code installed, data flowing' });
      const wdc = (d) => { while (isWE(d)) d = add(d, -1); return d; }; if (sel.liveD && !sel.isNew) base.push({ d: wdc(add(sel.liveD, 2) > TODAY ? TODAY : add(sel.liveD, 2)), type: 'Call', text: 'Walked through first visitor results' });
      if (sel.status === 'Closed won' && !e.status) base.push({ d: wdc(add(sel.liveD || sel.satD, 6) > TODAY ? TODAY : add(sel.liveD || sel.satD, 6)), type: 'Closed won', text: 'Order signed · ' + sel.val });
      const evs = [...base, ...(e.ev || []).filter((x) => x.type !== 'Sat')].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
      const satKnown = !sel.isNew || sel.hasSat;
      const updNew = (patch, extra) => { const list = (S0.oppNew || []).map((n) => (n.key === sel.key ? { ...n, ...patch } : n)); const nn = list.find((n) => n.key === sel.key); const d = nn.sat || nn.booked, m = S.months.findIndex((mm) => d >= mm.from && d <= mm.to); nn.m = m < 0 ? nn.m : m; this.setState({ oppNew: list, oppM: nn.m, ...(extra || {}) }); };
      const ROLES = { 'Decision maker': ['var(--ink)', '#fff'], Champion: ['var(--brand-tint)', 'var(--brand)'], Influencer: ['var(--warn-tint)', 'var(--warn-ink)'], User: ['var(--line)', 'var(--ink-muted)'] };
      const seedC = sel.isNew || sel.contact === '—' ? [] : [{ name: sel.contact.split(' · ')[0], title: sel.contact.split(' · ')[1] || '', role: 'Decision maker', email: sel.contact.split(' · ')[0].toLowerCase().replace(' ', '.') + '@' + (sel.domain || sel.name.split(' ')[0].toLowerCase() + '-' + (sel.sector || '').split(' ')[0].toLowerCase() + '.co.uk'), phone: '07' + String(700000000 + (sel.name.length * 7919 % 99999999)).slice(0, 9) }];
      const cl = e.contacts || seedC, nc = { name: '', title: '', role: 'Champion', email: '', phone: '', ...(S.nc || {}) };
      od = { ...sel, cCount: cl.length, noC: !cl.length && !S.addingC, addingC: !!S.addingC, nc, ncErr: S.ncErr || '',
        contacts: cl.map((c, k) => ({ c, k })).sort((a, b) => Object.keys(ROLES).indexOf(a.c.role) - Object.keys(ROLES).indexOf(b.c.role) || (a.c.added || 0) - (b.c.added || 0) || a.k - b.k).map(({ c, k }) => ({ ...c, title: c.title || '—', email: c.email || '', phone: c.phone || '', ini: c.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase(), roleBg: ROLES[c.role][0], roleCol: ROLES[c.role][1], del: () => edit({ contacts: cl.filter((_, j) => j !== k) }) })),
        roleOpts: Object.keys(ROLES).map((v) => ({ v, sel: v === nc.role })),
        setNc: Object.fromEntries(['name', 'title', 'role', 'email', 'phone'].map((k) => [k, (ev) => this.setState({ nc: { ...nc, [k]: ev.target.value }, ncErr: '' })])),
        openC: () => this.setState({ addingC: true, nc: null, ncErr: '' }), cancelC: () => this.setState({ addingC: false, nc: null, ncErr: '' }),
        saveC: () => { if (!nc.name.trim()) return this.setState({ ncErr: 'Add a name.' }); if (nc.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(nc.email)) return this.setState({ ncErr: 'Check the email address.' });
          this.setState({ addingC: false, nc: null, ncErr: '', oppEd: { ...OE, [sel.key]: { ...(OE[sel.key] || {}), contacts: [...cl, { ...nc, name: nc.name.trim(), added: Date.now() }] } } }); },
        bookedD: sel.bookedD, bookedTxt: fmt(sel.bookedD, { weekday: 'short', day: 'numeric', month: 'short' }), today: TODAY,
        isNewD: !!sel.isNew, srcOpts: [{ v: '', l: 'Not set', sel: !sel.src }, ...SOURCES.map((x) => ({ v: x, l: x, sel: sel.src === x }))], setSrc: (ev) => updNew({ src: ev.target.value }),
        satIn: satKnown ? sel.satD : '', liveIn: sel.liveD || '', liveOff: !satKnown, liveOp: satKnown ? 1 : 0.45,
        setSat: (ev) => { const v = ev.target.value; if (v && (v > TODAY || v < sel.bookedD)) { ev.target.value = sel.hasSat ? sel.satD : ''; return this.setState({ dateErrK: sel.key, dateErr: v > TODAY ? 'Sat date can’t be in the future.' : 'Sat date can’t be before the booked date (' + fmt(sel.bookedD) + ').' }); } if (S.dateErr) this.setState({ dateErr: '' }); const satEd = v ? { status: 'In Play/Live', nextD: '', task: '', prompt: true, ev: [...(e.ev || []).filter((x) => x.type !== 'Sat'), { d: v, type: 'Sat', text: 'Demo sat · status set to In Play/Live' }] } : { prompt: false };
          if (sel.isNew) updNew({ sat: v, status: v ? 'In Play/Live' : sel.status, ...(sel.liveD && v && sel.liveD < v ? { live: '' } : {}) }, { oppEd: { ...OE, [sel.key]: { ...(OE[sel.key] || {}), ...satEd } } });
          else if (v) { const m0 = S.months[oM]; if (v < m0.from || v > m0.to) return; edit({ satD: v, ...satEd }); } },
        setLive: (ev) => { const v = ev.target.value; if (v && (v > TODAY || v < (sel.hasSat ? sel.satD : sel.bookedD))) { ev.target.value = sel.liveD || ''; return this.setState({ dateErrK: sel.key, dateErr: v > TODAY ? 'Live date can’t be in the future.' : 'Live date can’t be before the Sat date.' }); } if (S.dateErr) this.setState({ dateErr: '' }); if (sel.isNew) updNew({ live: v }); else edit({ liveD: v }); }, domain: sel.domain || sel.name.split(' ')[0].toLowerCase() + '-' + (sel.sector || '').split(' ')[0].toLowerCase() + '.co.uk', hasRec: !!sel.rec, month: MN[oM], back: () => this.setState({ oppSel: null, addingC: false, upd: false, u: null, notesOpen: false, focus: false }),
        ...(() => { const open = !!S.upd || !!e.prompt; const u = { expVal: e.expVal ? '£' + e.expVal.toLocaleString('en-GB') : sel.pval ? '£' + sel.pval.toLocaleString('en-GB') : '', closeD: e.closeD || TODAY, cur: e.cur || 'GBP', mVal: e.mVal ? String(e.mVal) : '', term: e.term || '', pay: e.pay || '', reason: e.reason || '', upVal: e.upVal ? '£' + e.upVal.toLocaleString('en-GB') : '', urgency: e.urgency || '', status: e.prompt ? 'In Play/Live' : sel.status, nextD: sel.nextD === '9999' ? '' : sel.nextD, task: sel.task === 'No task set' ? '' : sel.task, val: sel.val === '—' ? '' : sel.val, ...(S.u || {}) };
          const needNext = u.status !== 'Closed won', needVal = u.status === 'Closed won', needUp = u.status === 'Pledge', needExp = u.status === 'In Play/Live' || u.status === 'Upside';
          const SEGST = (on) => 'height:40px;padding:0 12px;border-radius:10px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;border:1px solid ' + (on ? 'var(--mint-ink)' : 'var(--line)') + ';background:' + (on ? 'var(--mint-ink)' : '#fff') + ';color:' + (on ? '#fff' : 'var(--ink)');
          const segs = (key, list) => list.map(([v, label]) => ({ label, on: u[key] === v, st: SEGST(u[key] === v), go: () => this.setState({ u: { ...u, [key]: v }, uErr: '' }) }));
          const sym = u.cur === 'USD' ? '$' : '£', mv = +String(u.mVal).replace(/[^0-9.]/g, '');
          const cwExtra = { curSym: sym, curOpts: segs('cur', [['GBP', '£ GBP'], ['USD', '$ USD']]), termOpts: segs('term', [['12', '12 months'], ['24', '24 months']]), payOpts: segs('pay', [['Monthly', 'Monthly'], ['6 Monthly', '6 Monthly'], ['Annual', 'Annual'], ['Upfront', 'Upfront']]),
            cwSum: mv ? '12M value ' + sym + (mv * 12).toLocaleString('en-GB') + (u.term === '24' ? ' · 24M value ' + sym + (mv * 24).toLocaleString('en-GB') : '') : '' };
          return { ...cwExtra, tCount: (u.task || '').length, tcCol: (u.task || '').length >= 90 ? 'var(--danger)' : 'var(--ink-subtle)', upd: open, showUpdBtn: !open, u, uNeedNext: needNext, uNeedVal: needVal, uNeedUp: needUp, uNeedExp: needExp, uBg: STBG[u.status], uCol: STCOL[u.status], uErr: S.uErr || '', uHasErr: !!S.uErr, canCancel: !e.prompt,
            stOpts: ['Closed won', 'Pledge', 'Upside', 'In Play/Live', 'Old & Cold'].map((v) => ({ v, sel: v === u.status })),
            uSet: Object.fromEntries(['status', 'nextD', 'task', 'val', 'reason', 'upVal', 'urgency', 'closeD', 'mVal', 'expVal'].map((k) => [k, (ev) => this.setState({ u: { ...u, [k]: ev.target.value, ...(k === 'status' && ev.target.value !== u.status ? { nextD: '', task: '' } : {}) }, uErr: '' })])),
            openUpd: () => this.setState({ upd: true, u: null, uErr: '' }), cancelUpd: () => this.setState({ upd: false, u: null, uErr: '' }),
            saveUpd: () => { if (needNext && (!u.nextD || !u.task.trim())) return this.setState({ uErr: 'Set the next action date and next task/action.' });
              const vn = mv * 12; if (needVal && (!u.closeD || !mv || !u.term || !u.pay)) return this.setState({ uErr: 'Add date closed, monthly value, term length and payment terms.' }); if (needVal && u.closeD > TODAY) return this.setState({ uErr: 'Date closed can’t be in the future.' });
              const ev = +String(u.expVal).replace(/[^0-9.]/g, ''); if (needExp && !ev) return this.setState({ uErr: 'Add the expected value.' });
              const uv = +String(u.upVal).replace(/[^0-9.]/g, ''); if (needUp && (!u.reason.trim() || !u.urgency.trim() || !uv)) return this.setState({ uErr: 'Pledge needs why they’ll buy, why this week, and the pledged value.' });
              const evAdd = [...(u.status !== sel.status ? [{ d: needVal ? u.closeD : TODAY, type: 'Status change', text: sel.status + ' → ' + u.status }] : []), ...(needNext ? [{ d: TODAY, type: 'Next action', text: fmt(u.nextD, { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + u.task.trim() }] : []), ...(needVal ? [{ d: u.closeD, type: 'Closed won', text: sym + mv.toLocaleString('en-GB') + '/month · ' + u.term + ' months' + ' · ' + u.pay + ' payments' }] : []), ...(needUp ? [{ d: TODAY, type: 'Pledge case', text: 'Pledged £' + uv.toLocaleString('en-GB') + ' · Why: ' + u.reason.trim() + ' · This week: ' + u.urgency.trim() }] : [])];
              this.setState({ upd: false, u: null, uErr: '', oppEd: { ...OE, [sel.key]: { ...(OE[sel.key] || {}), status: u.status, nextD: needNext ? u.nextD : '', task: needNext ? u.task.trim() : '', val: needVal ? vn : '', ...(needVal ? { closeD: u.closeD, cur: u.cur, mVal: mv, term: u.term, pay: u.pay } : {}), ...(needUp ? { reason: u.reason.trim(), upVal: uv, urgency: u.urgency.trim(), expVal: uv } : {}), ...(needExp ? { expVal: ev } : {}), prompt: false, ev: [...(e.ev || []), ...evAdd] } } }); } }; })(),
        ...(() => { const TPL = [['CUSTOMER ICP', ['Regions', 'Industry', 'Details of Size', 'Persona']], ['How do they generate business?', ['Marketing', 'Ad Spend', 'CRM']], ['Sales', ['Current Sales Process', 'Sales Reps', 'AOV']], ['Business Goals / Challenges', ["What's the Focus", 'Mentioned Challenges']], ['How would they use the data?', ['New Business', 'Existing', 'Other & How']]];
          const tv = e.tpl || {}; let filled = 0, total = 0;
          const tplSecs = TPL.map(([title, fields]) => { let sf = 0; const rows = fields.map((f) => { const v = tv[f] || '', ok = !!v.trim(); total++; if (ok) { filled++; sf++; }
            return { label: f, v, rows: Math.max(1, v.split('\n').reduce((n, l) => n + 1 + Math.floor(l.length / 45), 0)), col: ok ? 'var(--ink)' : 'var(--danger)', line: ok ? 'var(--line)' : 'var(--danger-tint)', bg: ok ? '#fff' : 'var(--danger-tint)', dot: ok ? 'var(--mint-ink)' : 'var(--danger)', set: (ev) => this.setState({ oppEd: { ...OE, [sel.key]: { ...(OE[sel.key] || {}), tpl: { ...tv, [f]: ev.target.value }, saved: true } } }) }; });
            const all = sf === fields.length; return { title, rows, done: sf + '/' + fields.length, pillBg: all ? 'var(--mint-tint)' : 'var(--danger-tint)', pillCol: all ? 'var(--mint-ink)' : 'var(--danger)' }; });
          return { tplSecs, tplCols: [{ secs: [tplSecs[0]] }, { secs: [tplSecs[1], tplSecs[2]] }, { secs: [tplSecs[3], tplSecs[4]] }], tplDone: filled + '/' + total + ' filled', tplPct: Math.round(filled / total * 100) + '%', tplCol: filled === total ? 'var(--mint-ink)' : 'var(--danger)' }; })(),
        notesRows: Math.max(3, (e.notes !== undefined ? e.notes : sel.notes0 || '').split('\n').reduce((n, l) => n + 1 + Math.floor(l.length / 70), 0)),
        focus: false, toggleFocus: () => this.setState({ focus: !S.focus }), focusLabel: S.focus ? 'Exit full screen' : 'Full screen', focusIcon: S.focus ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
        notesWrap: false ? 'position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;min-height:0;background:#fff;padding:24px 40px' : 'display:flex;flex-direction:column;min-height:0;background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:var(--shadow-card);padding:16px 18px',
        notesOpen: !!S.notesOpen, openNotes: () => this.setState({ notesOpen: true }), closeNotes: () => this.setState({ notesOpen: false }),
        taskShow: sel.nextD === '9999' ? '' : sel.task, isWon: sel.status === 'Closed won', isUp: sel.status === 'Pledge' && !!e.upVal, upValTxt: e.upVal ? 'Pledged £' + e.upVal.toLocaleString('en-GB') : '', urgTxt: e.urgency || '', reasonTxt: e.reason || '',
        isDead: sel.status === 'Dead', canDead: sel.status !== 'Dead' && sel.status !== 'Closed won', deadAsk: S.deadAsk === sel.key, deadIdle: S.deadAsk !== sel.key, prevSt: e.prevStatus || 'In Play/Live',
        deadOpen: () => this.setState({ deadAsk: sel.key }), deadNo: () => this.setState({ deadAsk: null }),
        deadYes: () => { this.setState({ deadAsk: null }); edit({ status: 'Dead', prevStatus: sel.status, ev: [...(e.ev || []), { d: TODAY, type: 'Status change', text: sel.status + ' → Dead' }] }); },
        revive: () => { const v = e.prevStatus || 'In Play/Live'; edit({ status: v, prevStatus: null, ev: [...(e.ev || []), { d: TODAY, type: 'Status change', text: 'Dead → ' + v }] }); },
        setStatus: (ev) => { const v = ev.target.value; if (v === sel.status) return; edit({ status: v, ev: [...(e.ev || []), { d: TODAY, type: 'Status change', text: sel.status + ' → ' + v }] }); },
        nextD: sel.nextD === '9999' ? '' : sel.nextD, setNext: (ev) => edit({ nextD: ev.target.value }), task: sel.task === 'No task set' ? '' : sel.task, setTask: (ev) => edit({ task: ev.target.value }), taskMsg: !e.prompt && sel.nextD !== '9999' && (!sel.task || sel.task === 'No task set'), prompt: !!e.prompt && (sel.nextD === '9999' || !sel.task || sel.task === 'No task set'), taskMissing: sel.nextD !== '9999' && (!sel.task || sel.task === 'No task set'), taskBd: e.prompt && (sel.nextD === '9999' || !sel.task || sel.task === 'No task set') ? 'var(--brand)' : sel.nextD !== '9999' && (!sel.task || sel.task === 'No task set') ? 'var(--danger-tint)' : 'var(--line)', taskBg: e.prompt && (sel.nextD === '9999' || !sel.task || sel.task === 'No task set') ? 'var(--brand-tint)' : 'var(--bg)',
        valIn: sel.val === '—' ? '' : sel.val, setVal: (ev) => edit({ val: ev.target.value }),
        notes: e.notes !== undefined ? e.notes : sel.notes0 || '', setNotes: (ev) => edit({ notes: ev.target.value, saved: true }), saved: e.saved ? '✓ Saved' : '',
        evTypes: ['Call', 'Email', 'Meeting', 'Note'].map((v) => ({ v, sel: v === evType })), setEvType: (ev) => this.setState({ evType: ev.target.value }),
        evText: S.evText || '', setEvText: (ev) => this.setState({ evText: ev.target.value }),
        addEv: () => { const t = (this.state.evText || '').trim(); if (!t) return; this.setState({ evText: '', oppEd: { ...OE, [sel.key]: { ...(OE[sel.key] || {}), ev: [...(e.ev || []), { d: TODAY, type: this.state.evType || 'Call', text: t }] } } }); },
        ...(() => { const ev2 = [...(e.ev || [])]; const lastTo = (st) => { const m = ev2.filter((x) => x.type === 'Status change' && x.text.endsWith('→ ' + st)); return m.length ? m[m.length - 1].d : null; };
          const satOK = !sel.isNew || sel.hasSat, bs = sel.isNew ? null : sel.baseStatus, lv = sel.liveD;
          const D = { Booked: sel.bookedD, Sat: satOK ? sel.satD : null, Live: lv || lastTo('In Play/Live'),
            Upside: lastTo('Upside') || (bs === 'Upside' && lv ? wdc(add(lv, 2) > TODAY ? TODAY : add(lv, 2)) : null),
            Pledge: lastTo('Pledge') || (bs === 'Pledge' && lv ? wdc(add(lv, 3) > TODAY ? TODAY : add(lv, 3)) : null),
            Closed: lastTo('Closed won') || (bs === 'Closed won' && !e.status ? wdc(add(lv || sel.satD, 6) > TODAY ? TODAY : add(lv || sel.satD, 6)) : null) };
          const cold = sel.status === 'Old & Cold', SI = { Dead: 2, 'Old & Cold': 2, 'In Play/Live': 2, Upside: 3, Pledge: 4, 'Closed won': 5 }[sel.status]; Object.keys(D).forEach((k, i) => { if (i > 2 && i > SI) D[k] = null; });
          const keys = Object.keys(D), lastI = keys.reduce((m, k, i) => (D[k] ? i : m), -1);
          const SC = { Booked: 'var(--ink)', Sat: 'var(--brand)', Live: 'var(--mint-ink)', Upside: 'var(--warn)', Pledge: 'var(--brand)', Closed: 'var(--mint-ink)' };
          const LC = { 'In Play/Live': 'var(--ink-subtle)', Upside: 'var(--warn)', Pledge: 'var(--brand)', 'Closed won': 'var(--mint-ink)', 'Old & Cold': 'var(--info-ink)', Dead: 'var(--ink-subtle)' }[sel.status] || 'var(--brand)';
          const steps = keys.map((k, i) => { const on = !!D[k], cur = i === lastI, col = LC;
            return { label: k, tag: cold && cur ? 'Old & Cold' : '', date: on ? fmt(D[k], { day: 'numeric', month: 'short' }) : '—', dot: on ? col : '#fff', ring: on ? (cur ? '#fff' : col) : 'var(--line)', shadow: on && cur ? '0 0 0 2px ' + LC : 'none', labCol: on ? 'var(--ink)' : 'var(--ink-subtle)', dateCol: on ? 'var(--ink-muted)' : 'var(--ink-subtle)',
              lineL: i === 0 ? 'transparent' : i <= lastI ? LC : 'var(--line)', lineR: i === keys.length - 1 ? 'transparent' : i < lastI ? LC : 'var(--line)' }; });
          const hasNA = sel.nextD !== '9999';
          return { steps, naBg: hasNA ? 'var(--brand)' : 'var(--bg)', naBd: hasNA ? 'var(--brand)' : 'var(--line)', naCol: hasNA ? '#fff' : 'var(--ink-subtle)', naLab: hasNA ? 'var(--brand-tint)' : 'var(--ink-subtle)' }; })(),
        events: evs.map((x) => ({ date: fmt(x.d, { weekday: 'short', day: 'numeric', month: 'short' }), type: x.type, text: x.text, dot: (EVC[x.type] || EVC.Note)[0], ring: (EVC[x.type] || EVC.Note)[1] })) }; }
    const FL = ['All', 'Closed won', 'Pledge', 'Upside', 'In Play/Live', 'Old & Cold', 'Dead'];
    const opFilters = FL.map((f) => ({ label: f, n: f === 'All' ? allRows.length : allRows.filter((o) => o.status === f).length, on: oF === f, go: () => this.setState({ oppF: f }), st: 'height:36px;padding:0 14px;border-radius:100px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;border:1px solid ' + (oF === f ? 'var(--ink)' : 'var(--line)') + ';background:' + (oF === f ? 'var(--ink)' : '#fff') + ';color:' + (oF === f ? '#fff' : 'var(--ink)') }));
    const nd = { name: '', domain: '', li: '', booked: TODAY, rec: '', noRec: false, notes: '', pid: S.role === 'rep' ? S.asRep : (Object.keys(S.reps).filter((id) => !S.reps[id].pm)[0] || 'mgr'), ...(S.nd || {}) };
    const ndF = (() => { for (const [y, ms] of [[baseKey, S0.months], ...Object.entries(S0.years || {})]) { const i = ms.findIndex((m) => nd.booked >= m.from && nd.booked <= m.to); if (i >= 0 && (y === baseKey || ms[11].to < S0.months[0].from)) return { y, ms, i }; } return null; })();
    const ndMi = ndF ? ndF.i : -1, ndMs = ndF ? ndF.ms : S.months;
    const setNd = Object.fromEntries(['name', 'domain', 'li', 'booked', 'rec', 'pid', 'notes'].map((k) => [k, (ev) => this.setState({ nd: { ...nd, [k]: ev.target.value }, ndErr: '' })]));
    const opAdd = { inAdd: !!S.adding, nd, setNd, showRec: !nd.noRec, toggleNoRec: () => this.setState({ nd: { ...nd, noRec: !nd.noRec }, ndErr: '' }), ndErr: S.ndErr || '', hasErr: !!S.ndErr, ndMonth: ndMi >= 0 ? 'Goes into ' + MN[ndMi] + ' ' + new Date((new Date(ndMs[ndMi].from).getTime() + new Date(ndMs[ndMi].to).getTime()) / 2).getFullYear() + ' ('  + fmt(ndMs[ndMi].from) + ' – ' + fmt(ndMs[ndMi].to) + ')' : 'Outside this business year and last year',
      srcOpts: SOURCES.map((x) => ({ l: x, ic: SRC_IC[x], on: nd.src === x ? 'true' : 'false', go: () => this.setState({ nd: { ...nd, src: x }, ndErr: '' }), st: 'display:flex;align-items:center;gap:8px;height:48px;padding:0 12px;border-radius:12px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap;transition:all .15s;' + (nd.src === x ? 'background:var(--brand-tint);color:var(--brand);border:1.5px solid var(--brand);box-shadow:0 0 0 3px var(--brand-tint)' : 'background:var(--bg);color:var(--ink);border:1.5px solid var(--line)') })),
      ndReps: [{ id: 'mgr', name: 'Me (manager)', sel: nd.pid === 'mgr' }, ...Object.keys(S.reps).filter((id) => !S.reps[id].pm).map((id) => ({ id, name: S.reps[id].name, sel: id === nd.pid }))],
      openAdd: () => this.setState({ adding: true, addFrom: oM, nd: oM >= 0 && !(TODAY >= S.months[oM].from && TODAY <= S.months[oM].to) ? { booked: S.months[oM].from } : null, ndErr: '', oppSel: null }),
      cancelAdd: () => this.setState({ adding: false, nd: null, ndErr: '', oppM: S.addFrom == null || S.addFrom < 0 ? null : S.addFrom }),
      saveAdd: () => { const dm = nd.domain.trim().replace(/^https?:\/\//, '').replace(/^www\./i, '').replace(/\/.*$/, '');
        if (!nd.name.trim()) return this.setState({ ndErr: 'Add the business name.' });
        if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(dm)) return this.setState({ ndErr: 'Add a valid domain, e.g. company.co.uk' });
        if (!nd.src) return this.setState({ ndErr: 'Choose the source: Own Business, Inbound, Outbound or Partnership.' }); if (nd.booked > TODAY) return this.setState({ ndErr: 'Booked date can’t be in the future.' }); if (ndMi < 0) return this.setState({ ndErr: 'Booked date must be in this business year or last year.' });
        if (!nd.noRec && !nd.rec.trim()) return this.setState({ ndErr: 'Add the Salesloft recording, or tick “No call recording” and add notes.' });
        if (!nd.noRec && !/^https?:\/\//i.test(nd.rec.trim())) return this.setState({ ndErr: 'The recording link must start with https://' });
        if (nd.noRec && !nd.notes.trim()) return this.setState({ ndErr: 'No recording, so notes are required.' });
        const key = 'new' + Date.now(); this.setState({ oppNew: [...(S0.oppNew || []), { name: nd.name.trim(), domain: dm.toLowerCase(), booked: nd.booked, rec: nd.noRec ? '' : nd.rec.trim(), notes0: nd.noRec ? 'Salesloft call recording: none\n\n' + nd.notes.trim() : 'Salesloft call recording: ' + nd.rec.trim() + '\n', pid: nd.pid || (S.role === 'rep' ? S.asRep : 'mgr'), src: nd.src, status: 'In Play/Live', key, m: ndMi }], adding: false, nd: null, ...(S.role === 'rep' ? {} : { pScope: (nd.pid || 'mgr') === 'mgr' ? 'mine' : 'team' }), oppY: ndF.y === baseKey ? null : ndF.y, oppM: ndMi, oppSel: key }); } };
    const op = { ...opAdd, filters: opFilters, rows: allRows, th: 'position:sticky;top:0;z-index:1;background:var(--bg);border-bottom:1px solid var(--line);height:44px;padding:0 12px;font-size:13px;font-weight:400;color:var(--ink-subtle);text-align:center;white-space:nowrap;', qs: opQs, pickMonth: oM < 0 && !S.adding, inMonth: oM >= 0, inList: oM >= 0 && !sel && !S.adding, inOpp: !!sel && !S.adding, title: S.role === 'rep' || oScope === 'mine' ? 'My opportunities' : 'Team opportunities', isMgrV: S.role !== 'rep', scopes: [['team', 'Team'], ['mine', 'Mine']].map(([k, l]) => ({ label: l, on: oScope === k, go: () => this.setState({ pScope: k, oppSel: null }), style: 'height:34px;padding:0 14px;border:0;border-radius:8px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;background:' + (oScope === k ? 'var(--brand-tint)' : 'transparent') + ';color:' + (oScope === k ? 'var(--brand-ink)' : 'var(--ink-muted)') })), months: opMonths, years: oppYears, multiYear: oppYears.length > 1, totN: opTot.n, totV: '£' + Math.round(opTot.v).toLocaleString('en-GB'),
      mTitle: oM >= 0 ? MN[oM] + ' opportunities' : '', mSub: oM >= 0 ? opMonths[oM].range + ' · ' + opMonths[oM].n + ' opps · ' + opMonths[oM].l + ' lives · ' + opMonths[oM].v : '', n: oM >= 0 ? opMonths[oM].n : 0, back: () => this.setState({ oppM: null, oppF: 'All', oppSel: null, adding: false }) };
    const navSt = (on) => 'display:flex;align-items:center;gap:8px;width:100%;text-align:left;min-height:34px;padding:0 8px;margin:0;border:0;border-radius:6px;font:inherit;font-size:14px;font-weight:' + (on ? 600 : 400) + ';cursor:pointer;background:' + (on ? 'var(--hover)' : 'transparent') + ';color:var(--ink);';
    const acc = {};
    const can = (k) => S.role !== 'rep' || acc[k] !== false;
    const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
    const navHide = S.navHide !== undefined ? S.navHide : lsGet('st.navHide') === '1', scrOpen = S.scrPane !== undefined ? S.scrPane : lsGet('st.scrPane') === '1', scrWide = S.scrWide !== undefined ? S.scrWide : lsGet('st.scrWide') === '1';
    const SCR_ALL = SCRIPTS, scrCan = can('dev') && S.page === 'opp' && !!S.oppSel;
    const zoomL = [1, 1.1, 1.2, 1.3, 1.4, 1.5], zRaw = S.scrZoom !== undefined ? S.scrZoom : parseFloat(lsGet('st.scrZoom') || '1'), zi = Math.max(0, zoomL.indexOf(zoomL.reduce((a, b) => (Math.abs(b - zRaw) < Math.abs(a - zRaw) ? b : a)))), Z = zoomL[zi], setZ = (v) => { lsSet('st.scrZoom', String(v)); this.setState({ scrZoom: v }); };
    const sp2 = { z: String(Z), zTxt: Math.round(Z * 100) + '%', zMin: zi === 0, zMax: zi === zoomL.length - 1, zIn: () => setZ(zoomL[Math.min(zoomL.length - 1, zi + 1)]), zOut: () => setZ(zoomL[Math.max(0, zi - 1)]),
      sizer: 'position:absolute;top:0;height:100%;width:' + (Z * 100) + '%;left:' + ((1 - Z) * 50) + '%', frame: 'display:block;border:0;background:#fff;width:' + (100 / Z) + '%;height:' + (100 / Z) + '%;transform:scale(' + Z + ');transform-origin:0 0',
      on: scrOpen && scrCan, w: scrWide ? '640px' : '420px', wideTxt: scrWide ? 'Narrow' : 'Wider', wideLabel: scrWide ? 'Make the scripts panel narrower' : 'Make the scripts panel wider', wide: () => { lsSet('st.scrWide', scrWide ? '0' : '1'); this.setState({ scrWide: !scrWide }); },
      tabs: SCR_ALL.map((x) => { const on = x.id === (S.scrSel || (SCR_ALL[0] || {}).id); return { l: x.label, on: on ? 'true' : 'false', go: () => this.setState({ scrSel: x.id, scrEd: null }), st: 'flex:none;height:30px;padding:0 10px;border:0;border-radius:6px;font:inherit;font-size:13px;white-space:nowrap;cursor:pointer;color:var(--ink);background:' + (on ? 'var(--hover)' : 'transparent') + ';font-weight:' + (on ? 600 : 400) }; }), none: !SCR_ALL.length, md: SCR_ALL.length > 0 && !dev.selDoc };
    const hm = (() => {
      const isRepH = S.role === 'rep', myId = S.asRep, OEh = S.oppEd || {};
      const first = ((isRepH ? (S.reps[myId] || {}).name : (this.auth && this.auth.name)) || '').split(/\s+/)[0];
      const hr = new Date().getHours(), greet = (hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + (first ? ', ' + first : '');
      const dt = new Date(TODAY + 'T12:00:00'), dLabel = dt.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
      const mine = (S.oppNew || []).filter((nw) => !isRepH || nw.pid === myId).map((nw) => { const e = OEh[nw.key] || {}; return { nw, e, st: e.status || nw.status, task: e.task !== undefined ? e.task : nw.task, nextD: e.nextD !== undefined ? e.nextD : nw.nextD }; });
      const OPEN = ['In Play/Live', 'Upside', 'Pledge', 'Old & Cold'], TG = { 'In Play/Live': ['var(--info-tint)', 'var(--info-ink)'], Upside: ['var(--warn-tint)', 'var(--warn-ink)'], Pledge: ['#E8DEEE', '#6940A5'], 'Old & Cold': ['var(--hover)', 'var(--ink-muted)'] };
      const dueL = mine.filter((x) => OPEN.includes(x.st) && x.nextD && x.nextD !== '9999' && x.nextD <= TODAY).sort((a, b) => (a.nextD < b.nextD ? -1 : 1));
      const due = dueL.slice(0, 8).map((x) => ({ task: x.task && x.task !== 'No task set' ? x.task : 'Next action', co: x.nw.name, late: x.nextD < TODAY ? 'Overdue' : '', st: x.st === 'In Play/Live' ? 'In play' : x.st, bg: (TG[x.st] || TG['In Play/Live'])[0], fg: (TG[x.st] || TG['In Play/Live'])[1], go: () => this.setState({ page: 'opp', ...oppAt({ m: x.nw.m, satD: x.nw.sat, bookedD: x.nw.booked }), oppSel: x.nw.key }) }));
      const openM = mine.filter((x) => ['In Play/Live', 'Upside', 'Pledge'].includes(x.st)), openV = openM.reduce((t, x) => t + (+x.e.expVal || 0), 0);
      const kk = (v) => '£' + (v >= 1000 ? (Math.round(v / 100) / 10).toFixed(1).replace(/\.0$/, '') + 'k' : Math.round(v));
      const ed = S.edits || {}, logged = isRepH ? !!(ed[myId] && ed[myId][TODAY]) : false, repsN = ids.length, loggedN = ids.filter((id) => ed[id] && ed[id][TODAY]).length;
      const callsL = (S.calls || []).filter((c) => !c.training), toRev = callsL.filter((c) => !c.reviewed).length, myRev = callsL.filter((c) => c.pid === myId && c.reviewed).length;
      const IC = { log: 'M4 20h4L19 9l-4-4L4 16z', pipe: 'M3 5h18M3 12h12M3 19h6', opp: 'M4 6h16M4 12h16M4 18h16', pro: 'M4 19l6-6 4 4 6-8', sal: 'M4 20V10M10 20V4M16 20v-7M22 20H2', calls: 'M7 4l13 8-13 8z', scr: 'M4 5h16v11H8l-4 4z' };
      const cP = can('dash') || can('log') || S.role !== 'rep', cSS = can('sales') || can('pipe') || can('opp');
      const T = [
        [isRepH ? 'Productivity' : 'Team productivity', 'log', isRepH ? (logged ? 'Today: logged' : 'Today: not logged yet') : loggedN + ' of ' + repsN + ' reps logged today', () => this.setState({ page: isRepH ? 'log' : 'tlog' }), cP],
        ['Pipeline', 'pipe', openM.length + ' open deal' + (openM.length === 1 ? '' : 's') + ' · ' + kk(openV), () => this.setState({ page: 'pipe' }), can('pipe')],
        ['Opportunities', 'opp', dueL.length ? dueL.length + ' need' + (dueL.length === 1 ? 's' : '') + ' action today' : 'Nothing due today', () => this.setState({ page: 'opp' }), can('opp')],
        ['Results', 'sal', pr.kpis[0].val + ' calls · ' + (sp.showRank ? sp.rankTxt : sp.kpis[3].val + ' 12M revenue'), () => this.setState({ page: 'dash' }), true],
        ['Scripts', 'scr', 'Open the call scripts', () => this.setState({ page: 'dev', devCat: 'script' }), can('dev')],
        ['Calls to watch', 'calls', isRepH ? myRev + ' call' + (myRev === 1 ? '' : 's') + ' reviewed for you' : toRev + ' waiting for review', () => this.setState({ page: 'dev', devCat: 'calls' }), can('dev')]
      ].filter((t) => t[4]).map(([l, k, d, go]) => ({ l, d, go, ic: IC[k] }));
      return { greet, dateLine: dLabel + ' · ' + MN[cm] + ' · ' + perfV.daysLeft + ' working day' + (perfV.daysLeft === 1 ? '' : 's') + ' left', tiles: T, mName: MN[cm], goSales: () => this.setState({ page: 'dash' }), due, noDue: !due.length, moreDue: dueL.length > 8 ? '+ ' + (dueL.length - 8) + ' more in Opportunities' : '' };
    })();
    const page0 = (S.page === 'setup' && S.role !== 'mgr') || (S.page === 'log' && S.role === 'mgr') ? 'dash' : S.page;
    const page = can(page0) ? page0 : ((ACC_TABS.find(([k]) => can(k)) || ['none'])[0]);
    const navKey = S.navSec || (['sales', 'pipe', 'opp'].includes(page) ? 'sales' : page === 'dev' ? 'dev' : 'pro');
    const nrp = S.newRep;
    const newRep = { open: !!nrp, name: nrp ? nrp.name : '', email: nrp ? nrp.email : '', start: nrp ? nrp.start : '', err: S.newRepErr || '', hasErr: !!S.newRepErr, busy: !!S.newRepBusy, btn: 'Add rep',
      set: Object.fromEntries(['name', 'email', 'start'].map((k) => [k, (e) => this.setState({ newRep: { ...this.state.newRep, [k]: e.target.value }, newRepErr: '' })])),
      cancel: () => this.setState({ newRep: null, newRepErr: '' }), create: () => this.createRep() };
    const nCallsOf = sel ? CALLS0.filter((c) => c.opp === sel.key).length : 0;
    const dd = { can: S.role === 'mgr' && !!sel, idle: !S.oppDelAsk, asking: !!sel && S.oppDelAsk === sel.key, callsTxt: nCallsOf ? ' Its ' + nCallsOf + ' call' + (nCallsOf === 1 ? '' : 's') + ' will stay in Calls to watch.' : '', ask: () => this.setState({ oppDelAsk: sel.key }), no: () => this.setState({ oppDelAsk: null }),
      yes: () => { const k = sel.key, ed = { ...(S0.oppEd || {}) }; delete ed[k]; this.setState({ oppNew: (S0.oppNew || []).filter((o) => o.key !== k), oppEd: ed, oppSel: null, oppDelAsk: null }); } };
    return { hasDateErr: !!S.dateErr && !!sel && S.dateErrK === sel.key, dateErrTxt: S.dateErr || '', dd, calls, tour, oppCalls: sel ? CALLS0.filter((c) => c.opp === sel.key).map((c) => ({ title: c.title, go: () => this.setState({ page: 'dev', devCat: 'calls', callSel: c.id }) })) : [], hasOppCalls: !!sel && CALLS0.some((c) => c.opp === sel.key), newRep, canDash: can('dash'), canLog: can('log'), canSales: can('sales'), canPipe: can('pipe'), canOpp: can('opp'), canDev: can('dev'), canPro: can('dash') || can('log') || S.role !== 'rep', canSalesSec: can('sales') || can('pipe') || can('opp'), noAccess: page === 'none',
      dev, navOpen: true, isDev: page === 'dev', devNav: DEV_CATS.map(([k, l, ic]) => ({ label: l, icon: ic, isScript: k === 'script', isCalls: k === 'calls', cur: page === 'dev' && devCat === k ? 'page' : 'false', st: navSt(page === 'dev' && devCat === k), go: () => this.setState({ page: 'dev', devCat: k }) })), navDev: navKey === 'dev', openDev: () => this.setState({ navSec: navKey === 'dev' ? 'none' : 'dev' }), navDevBg: navKey === 'dev' ? '#fff' : 'var(--ink-subtle)', navDevRot: navKey === 'dev' ? '0deg' : '-90deg', tl, isTlog: page === 'tlog', goTlog: () => this.setState({ page: 'tlog' }), tlogCur: page === 'tlog' ? 'page' : 'false', tlogSt: navSt(page === 'tlog'), navPro: navKey === 'pro', navSales: navKey === 'sales', openPro: () => this.setState({ navSec: navKey === 'pro' ? 'none' : 'pro' }), openSales: () => this.setState({ navSec: navKey === 'sales' ? 'none' : 'sales' }),
      navProBg: navKey === 'pro' ? '#fff' : 'var(--ink-subtle)', navSalesBg: navKey === 'sales' ? '#fff' : 'var(--ink-subtle)', navProRot: navKey === 'pro' ? '0deg' : '-90deg', navSalesRot: navKey === 'sales' ? '0deg' : '-90deg',
      viewOpts: [{ id: 'mgr', name: 'My view (manager)', sel: S.role !== 'rep' }, ...PEOPLE.map((p) => ({ id: p.id, name: p.name, sel: S.role === 'rep' && S.asRep === p.id }))],
      pickView: (e) => { const v = e.target.value; if (v === 'mgr') this.setState({ role: 'mgr' }); else this.setState({ role: 'rep', asRep: v, page: S.page === 'setup' ? 'dash' : S.page }); },
      backToMe: () => this.setState({ role: 'mgr' }), viewName: (S.reps[S.asRep] || PEOPLE.find((p) => p.id === S.asRep) || {}).name || 'Rep',
      showUpd: !!sel && !!od.upd && (page === 'opp' || page === 'pipe'), pipe, pf: perfV, pr, sp, rs, hm, sp2, hi, bkMsg: S.bkMsg || '', dlBackup: async () => { if (!this.auth || !this.auth.backup) return this.setState({ bkMsg: 'Backups download from the live app.' }); this.setState({ bkMsg: 'Preparing…' }); try { const n = await this.auth.backup(); this.setState({ bkMsg: '✓ ' + n + ' records downloaded' }); } catch (e) { this.setState({ bkMsg: 'Couldn’t download: ' + (e.message || e) }); } }, navOn: !navHide, navPressed: navHide ? 'true' : 'false', navLabel: navHide ? 'Show menu' : 'Hide menu', toggleNav: () => { lsSet('st.navHide', navHide ? '0' : '1'); this.setState({ navHide: !navHide }); }, scrBtn: scrCan, scrPressed: scrOpen ? 'true' : 'false', scrBtnBg: scrOpen ? 'var(--hover)' : '#fff', scrBtnTxt: scrOpen ? 'Hide scripts' : 'Show scripts', scrollCls: scrCan ? 'app-scroll wide' : 'app-scroll', dealMx: scrOpen && scrCan ? '' : 'margin-left:auto;margin-right:auto', toggleScr: () => { lsSet('st.scrPane', scrOpen ? '0' : '1'); this.setState({ scrPane: !scrOpen }); }, salesTitle: sSolo ? 'My sales metrics' : 'Team sales metrics', salesTabs, isPerf: page === 'perf', goPerf: () => this.setState({ page: 'perf' }), perfCur: page === 'perf' ? 'page' : 'false', perfSt: navSt(page === 'perf'), perfLabel: S.role === 'rep' ? 'My performance' : 'Team performance', isPipe: page === 'pipe', goPipe: () => this.setState({ page: 'pipe' }), pipeCur: page === 'pipe' ? 'page' : 'false', pipeSt: navSt(page === 'pipe'), contentPad: page === 'opp' && sel && !S.adding ? '20px 32px 32px' : '20px max(32px, calc((100% - 1360px) / 2)) 32px', op, od, isOpp: page === 'opp', goOpp: () => this.setState({ page: 'opp', oppM: null, oppSel: null, adding: false }), oppCur: page === 'opp' ? 'page' : 'false', oppSt: navSt(page === 'opp'), crumbs: (() => { const root = page === 'perf' ? 'Today' : page === 'log' || page === 'tlog' ? 'Results' : page === 'dev' ? 'Training' : page === 'opp' || page === 'pipe' ? 'Deals' : page === 'dash' || page === 'sales' ? 'Results' : page === 'setup' ? 'Setup' : 'Today', leaf = page === 'perf' ? 'Home' : page === 'dash' || page === 'sales' ? 'Overview' : page === 'log' ? 'Productivity' : page === 'opp' ? 'Opportunities' : page === 'pipe' ? 'Pipeline' : page === 'tlog' ? 'Team productivity' : page === 'dev' ? (dev.title || 'Library') : 'Setup'; const L = [{ label: root }, { label: leaf, go: page === 'opp' && oM >= 0 ? () => this.setState({ oppM: null, oppSel: null }) : null }]; if (page === 'opp' && S.adding) { L[1].go = () => this.setState({ adding: false, nd: null, oppM: null }); L.push({ label: 'New opportunity' }); } else if (page === 'opp' && oM >= 0) L.push({ label: MN[oM], go: sel ? () => this.setState({ oppSel: null }) : null }); if (page === 'opp' && sel && !S.adding) L.push({ label: sel.name }); return L.map((c, k) => { const last = k === L.length - 1, link = !!c.go; return { label: c.label, sep: k > 0, link, plain: !link, go: c.go || (() => {}), col: last ? 'var(--ink)' : 'var(--ink-subtle)', fw: last ? 700 : 400 }; }); })(), sl, pl, isSales: false, goSales: () => this.setState({ page: 'sales' }), salesCur: page === 'sales' ? 'page' : 'false', salesSt: navSt(page === 'sales'), showMgrTabs: false, convOn: conv, toggleConv: () => this.setState({ convOn: !conv }), convTrack: conv ? 'var(--brand)' : 'var(--line)', convKnob: conv ? '16px' : '2px', convWord: conv ? 'on' : 'off', cardMax: S.role === 'rep' ? 'calc(100vh - 470px)' : 'calc(100vh - 380px)', tyr, tt, rp, ed, suNav, xp, suExp: suTab === 'exp', suSexp: suTab === 'exp', sx, suYear: suTab === 'year', suReps: suTab === 'reps', suHist: suTab === 'hist', su, isSetup: page === 'setup', goSetup: () => this.setState({ page: 'setup', ySel: null, tYear: null, xYear: null }), setupCur: page === 'setup' ? 'page' : 'false', setupSt: navSt(page === 'setup'), myHead, myRows, myTabs, myNote, isRep: S.role === 'rep', isMgr: S.role === 'mgr', dashTitle: S.role === 'rep' ? 'My prospecting' : 'Team prospecting metrics', dashSub: S.role === 'rep' ? '' : 'Click a period to open its leaderboard, ranked by sats.', head, rows, views, tabs, roles, tabNote, lg, isDash: page === 'dash' || page === 'sales', isLog: page === 'log',
      goDash: () => this.setState({ page: 'dash' }), goLog: () => this.setState({ page: 'log' }), dashCur: page === 'dash' || page === 'sales' ? 'page' : 'false', logCur: page === 'log' ? 'page' : 'false', dashSt: navSt(page === 'dash' || page === 'sales'), logSt: navSt(page === 'log'),
      crumb: page === 'dash' ? 'Performance' : page === 'log' ? 'Productivity' : page === 'sales' ? 'Performance' : 'Setup', crumbRoot: page === 'sales' ? 'Sales' : page === 'setup' ? 'Setup' : 'Prospecting', roleLabel: this.auth && this.auth.role === 'rep' ? 'Sales rep' : S.role === 'mgr' ? 'Sales manager' : 'Rep view', meName: (this.auth && this.auth.name) || 'Team manager', meIni: ((this.auth && this.auth.name) || 'Team manager').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase(), meEmail: (this.auth && this.auth.email) || '', signOut: () => this.auth && this.auth.signOut(), canSwitch: !this.auth || this.auth.role === 'mgr', viewBanner: S.role === 'rep' && (!this.auth || this.auth.role === 'mgr'), asRep: S.asRep, pickRep: (e) => this.setState({ asRep: e.target.value, edits: this.state.edits }), repOpts: PEOPLE.map((p) => ({ id: p.id, name: p.name })),
      todayLabel: fmt(TODAY, { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + MN[cm] + ' · Week ' + this.weekOf(TODAY) };
  }
}

export { Component };

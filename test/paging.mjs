// Checks the page-by-page loader gets every row when there are more than 1,000.
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const loop = src.slice(src.indexOf('const rows = []'), src.indexOf("if (e2) { screen("));
const all = Array.from({ length: 3001 }, (_, i) => ({ kind: 'log', rkey: 'r1|' + String(i).padStart(5, '0'), owner: 'r1', data: { c: i } }));
let calls = 0;
const q = { select() { return q; }, eq() { return q; }, order() { return q; }, range(a, b) { calls++; return Promise.resolve({ data: all.slice(a, Math.min(b + 1, a + 1000)), error: null }); } };
const supabase = { from: () => q }, me = { team_id: 't' };
const fn = new Function('supabase', 'me', 'return (async () => { ' + loop + ' return { rows, e2 }; })();');
const { rows, e2 } = await fn(supabase, me);
if (e2 || rows.length !== 3001 || new Set(rows.map((r) => r.rkey)).size !== 3001) { console.error('BAD paging', rows.length, calls); process.exit(1); }
console.log('paging ok: 3001 rows in', calls, 'requests');

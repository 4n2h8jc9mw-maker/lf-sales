import { readFileSync } from 'fs';
import { h } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { renderToTree } from '/home/claude/sales-tracker/src/dc.js';
import { Component } from '/home/claude/sales-tracker/src/component.js';
import { toRecords, fromRows } from '/home/claude/sales-tracker/src/sync.js';
const tpl = readFileSync('/home/claude/sales-tracker/src/template.html','utf8');
const out = (c, label) => { const v = c.renderVals(); const html = renderToString(h('div', null, ...renderToTree(tpl, v))); console.log(label.padEnd(28), html.length, /undefined|NaN|\[object/.test(html.replace(/<[^>]*>/g,'')) ? 'BAD TEXT' : 'ok'); return html; };
for (const role of ['mgr','rep']) {
  const c = new Component({}); c.auth = { role, pid: role==='mgr'?'mgr':'r1', name: role==='mgr'?'Alex Manager':'Rita Rep', email:'x@y.com', signOut(){} };
  if (role==='rep') { c.state.reps = { ...c.state.reps, r1: { name:'Rita Rep', email:'r@y.com', campaign:'', start:'2026-01-01', leave:'', status:'Active', de:50, dc:40, dcn:10, rev:Array(12).fill(10000) } }; Object.assign(c.state,{role:'rep',asRep:'r1'}); }
  for (const p of ['dash','log','tlog','sales','pipe','opp','setup','dev']) { c.state.page = p; try { out(c, role+' '+p); } catch(e) { console.log(role, p, 'ERR', e.message, e.stack.split('\n')[1]); } }
}
// manager adds a rep and an opp, then sync records round-trip
const c = new Component({}); c.auth={role:'mgr',pid:'mgr',name:'A',email:'a@b.com',signOut(){}};
c.state.reps = { ...c.state.reps, r1: { name:'Rita', email:'rita@b.com', campaign:'', start:'2026-01-01', leave:'', status:'Active', de:50, dc:40, dcn:10, rev:Array(12).fill(10000) } };
c.state.oppNew = [{ key:'n1', name:'Acme Ltd', domain:'acme.com', booked:'2026-12-01', sat:'2026-12-03', live:'2026-12-08', rec:'', notes0:'', pid:'r1', status:'In Play/Live', m:11 }];
c.state.oppEd = { n1: { status:'Closed won', closeD:'2026-12-10', val: 6000, term:'24', mVal:500 } };
c.state.edits = { r1: { '2026-12-14': { e: 50, c: 40, cn: 10, p: 6, b: 2 } } };
for (const p of ['dash','sales','pipe','opp','tlog']) { c.state.page=p; out(c,'mgr+data '+p); }
c.state.page='sales'; const html = out(c,'sales'); console.log('£6,000 shown:', html.includes('6,000'));
const recs = toRecords(c.state); console.log([...recs.keys()].join(', '));
const back = fromRows([...recs.values()]); console.log('roundtrip', JSON.stringify(back.oppEd)===JSON.stringify(c.state.oppEd), back.edits.r1['2026-12-14'].b, back.oppNew.length);

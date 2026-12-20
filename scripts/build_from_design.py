#!/usr/bin/env python3
"""Turn design/Main.dc.html into src/template.html + src/component.js.

Run after changing the design:  python3 scripts/build_from_design.py
It switches the design from sample data to real data and wires in login.
Each patch must match exactly once, so a design change that breaks a patch
fails loudly here instead of silently in the app.
"""
import re, sys, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'design' / 'Main.dc.html').read_text(encoding='utf-8')

a = src.index('<x-dc>'); b = src.index('</x-dc>') + len('</x-dc>')
tpl = src[a:b]
m = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', src, re.S)
js = m.group(1)


def patch(text, old, new, label):
    n = text.count(old)
    if n != 1:
        sys.exit(f'build_from_design: patch "{label}" matched {n} times (expected 1)')
    return text.replace(old, new)


# ---------- template ----------
tpl = patch(tpl, '<sc-if value="{{isRep}}" hint-placeholder-val="{{ false }}"><div role="status"',
            '<sc-if value="{{viewBanner}}" hint-placeholder-val="{{ false }}"><div role="status"', 'view banner')
tpl = patch(tpl, '<div><label for="asrep"', '<sc-if value="{{canSwitch}}" hint-placeholder-val="{{ true }}"><div><label for="asrep"', 'view-as open')
i = tpl.index('<sc-if value="{{canSwitch}}"'); j = tpl.index('</select></div>', i) + len('</select></div>')
tpl = tpl[:j] + '</sc-if>' + tpl[j:]
tpl = patch(tpl, '<div class="side-spacer" style="flex:1;min-height:40px"></div>',
            '<div class="side-spacer" style="flex:1;min-height:40px"></div>', 'spacer')
# sign-out icon inside the profile card, next to the name
tpl = patch(tpl, '<span style="font-size:12px;color:var(--ink-subtle)">{{roleLabel}}</span></span></div>',
            '<span style="font-size:12px;color:var(--ink-subtle)">{{roleLabel}}</span></span><button type="button" onClick="{{signOut}}" aria-label="Sign out" title="Sign out" style="margin-left:auto;width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:8px;background:transparent;color:var(--ink-subtle);cursor:pointer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><path d="M16 17l5-5-5-5"></path><path d="M21 12H9"></path></svg></button></div>', 'sign out')

# ---------- script: real data instead of samples ----------
js = patch(js, 'const SEED = (() => {', 'const SEED = REAL ? new Proxy({}, { get: (t, k) => (typeof k === "string" ? {} : undefined) }) : (() => {', 'seed proxy')
js = patch(js, 'const DEF_REPS = {', 'const DEF_REPS = REAL ? { mgr: { name: "Team manager", email: "", campaign: "", start: "", leave: "", status: "Active", pm: true, de: 0, dc: 0, dcn: 0, rev: Array(12).fill(0) } } : {', 'reps')
js = patch(js, 'const DEF_HOLS = {', 'const DEF_HOLS = REAL ? {} : {', 'hols')
js = patch(js, 'const DEF_MONTHS = [', 'const DEF_MONTHS = (REAL && globalThis.__BASE_MONTHS__) || [', 'base year')
# constructor: no sample deals
js = re.sub(r"this\.state = \{ oppNew: \[.*?\],\n    oppEd: \{.*?\},\n    sopen:", "this.state = { oppNew: [], oppEd: {}, sopen:", js, count=1, flags=re.S)
if 'this.state = { oppNew: [], oppEd: {}, sopen:' not in js:
    sys.exit('build_from_design: constructor patch failed')

# sales numbers from real opportunities
js = patch(js, "const sMonth = (pid, i) => { const key = pid + i; if (sMemo[key]) return sMemo[key];",
           "const sMonth = (pid, i) => { const key = pid + i; if (sMemo[key]) return sMemo[key];\n"
           "      if (REAL) { const mo = S.months[i]; let l = 0, c = 0, r12 = 0, r24 = 0; for (const nw of S.oppNew || []) { if (nw.pid !== pid) continue; const e = (S.oppEd || {})[nw.key] || {}; const live = e.liveD !== undefined ? e.liveD : nw.live; if (live && live >= mo.from && live <= mo.to) l++; const st = e.status || nw.status; if (st === 'Closed won') { const cd = e.closeD || live || nw.sat; if (cd && cd >= mo.from && cd <= mo.to) { c++; const v = +e.val || 0; r12 += v; if (String(e.term) === '24') r24 += v; } } } return (sMemo[key] = { s: this.agg(pid, [i]).s, l, c, r12, r24 }); }",
           'sMonth')


# Opportunity month cards: count real deals (by date) rather than sample-based numbers.
js = patch(js, "const opSum = (i) => {",
           "const opSum = (i) => { if (REAL) { const mo = S.months[i], inM = (d) => d && d >= mo.from && d <= mo.to; const list = (S.oppNew || []).filter((nw) => nw.m === i && (S.role !== 'rep' && oScope === 'mine' ? nw.pid === 'mgr' : opPids.includes(nw.pid) || (S.role === 'rep' && nw.pid === S.asRep))); let l = 0, v = 0; for (const nw of S.oppNew || []) { if (!(S.role !== 'rep' && oScope === 'mine' ? nw.pid === 'mgr' : opPids.includes(nw.pid) || (S.role === 'rep' && nw.pid === S.asRep))) continue; const e = (S.oppEd || {})[nw.key] || {}; const live = e.liveD !== undefined ? e.liveD : nw.live; if (inM(live)) l++; if ((e.status || nw.status) === 'Closed won' && inM(e.closeD || live || nw.sat)) v += +e.val || 0; } return { n: list.length, l, v }; }", 'opSum real')
# who is logged in
js = patch(js, "meName: 'Team manager', meIni: 'TM',",
           "meName: (this.auth && this.auth.name) || 'Team manager', meIni: ((this.auth && this.auth.name) || 'Team manager').split(/\\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase(), meEmail: (this.auth && this.auth.email) || '', signOut: () => this.auth && this.auth.signOut(), canSwitch: !this.auth || this.auth.role === 'mgr', viewBanner: S.role === 'rep' && (!this.auth || this.auth.role === 'mgr'),",
           'me')
js = patch(js, "roleLabel: S.role === 'mgr' ? 'Sales manager' : 'Rep view',",
           "roleLabel: this.auth && this.auth.role === 'rep' ? 'Sales rep' : S.role === 'mgr' ? 'Sales manager' : 'Rep view',", 'role label')

out = "import { DCLogic } from './dc.js';\nconst REAL = true;\n" + js + "\nexport { Component };\n"
(root / 'src' / 'component.js').write_text(out, encoding='utf-8')
(root / 'src' / 'template.html').write_text(tpl, encoding='utf-8')
print('ok: src/component.js', len(out), 'chars; src/template.html', len(tpl), 'chars')

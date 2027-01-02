// Minimal runtime for the design's template format:
//   {{path}} holes, <sc-if value>, <sc-for list as>, on* handlers.
// Renders with Preact so the DOM is diffed (inputs keep focus while typing).
import { h, render, Component as PComponent } from 'preact';

export class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; this._listeners = []; }
  setState(partial) {
    Object.assign(this.state, typeof partial === 'function' ? partial(this.state) : partial);
    this._listeners.forEach((fn) => fn());
  }
  onChange(fn) { this._listeners.push(fn); }
}

// ---------- tiny HTML parser (the template is machine-written, well-formed) ----------
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', mdash: '—', ndash: '–', hellip: '…', rarr: '→', larr: '←', times: '×', pound: '£', copy: '©', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', bull: '•', check: '✓' };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
  if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1));
  return ENT[e] !== undefined ? ENT[e] : m;
});

export function parse(html) {
  const root = { tag: '#root', attrs: {}, children: [] }, stack = [root];
  const re = /<!--[\s\S]*?-->|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s+[^\s=/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)/g;
  const attrRe = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let m;
  while ((m = re.exec(html))) {
    const top = stack[stack.length - 1];
    if (m[0].startsWith('<!--')) continue;
    if (m[1]) { // close tag
      const t = m[1].toLowerCase();
      for (let i = stack.length - 1; i > 0; i--) if (stack[i].tag === t) { stack.length = i; break; }
      continue;
    }
    if (m[2]) {
      const tag = m[2].toLowerCase(), attrs = {}; let a;
      attrRe.lastIndex = 0;
      while ((a = attrRe.exec(m[3] || ''))) attrs[a[1]] = a[2] !== undefined ? decode(a[2]) : a[3] !== undefined ? decode(a[3]) : a[4] !== undefined ? decode(a[4]) : true;
      const node = { tag, attrs, children: [] };
      top.children.push(node);
      if (!VOID.has(tag) && !m[4]) stack.push(node);
      continue;
    }
    if (m[5]) top.children.push({ text: decode(m[5]) });
  }
  return root;
}

// ---------- holes ----------
const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
function lookup(path, scope) {
  if (path === 'true') return true; if (path === 'false') return false; if (path === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(path)) return +path;
  const parts = path.split('.');
  let v;
  for (let i = scope.length - 1; i >= 0; i--) if (scope[i] && parts[0] in scope[i]) { v = scope[i][parts[0]]; break; }
  for (let k = 1; k < parts.length && v != null; k++) v = v[parts[k]];
  return v;
}
const single = (s) => { const m = /^\{\{\s*([^}]+?)\s*\}\}$/.exec(s); return m ? m[1] : null; };
const interp = (s, scope) => s.replace(HOLE, (_, p) => { const v = lookup(p, scope); return v == null || v === false ? '' : String(v); });

// ---------- render ----------
const PROP = { 'class': 'class', 'for': 'for', 'maxlength': 'maxLength', 'readonly': 'readOnly', 'tabindex': 'tabIndex', 'colspan': 'colSpan', 'rowspan': 'rowSpan' };
function toVNodes(nodes, scope, out) {
  for (const n of nodes) {
    if (n.text !== undefined) { if (n.text.includes('{{')) out.push(interp(n.text, scope)); else out.push(n.text); continue; }
    if (n.tag === 'helmet' || n.tag === 'script') continue;
    if (n.tag === 'x-dc' || n.tag === '#root') { toVNodes(n.children, scope, out); continue; }
    if (n.tag === 'sc-if') { const p = single(n.attrs.value || ''); if (p ? lookup(p, scope) : n.attrs.value) toVNodes(n.children, scope, out); continue; }
    if (n.tag === 'sc-for') {
      const list = lookup(single(n.attrs.list || '') || '', scope) || [], as = n.attrs.as || 'item';
      list.forEach((item) => toVNodes(n.children, [...scope, { [as]: item }], out));
      continue;
    }
    const props = {};
    for (const [k, raw] of Object.entries(n.attrs)) {
      if (k.startsWith('hint-')) continue;
      const name = PROP[k] || k;
      if (raw === true) { props[name] = true; continue; }
      const p = single(raw);
      if (/^on[A-Z]/.test(k)) { const fn = p ? lookup(p, scope) : null; if (typeof fn === 'function') props[k] = fn; continue; }
      if (p) { const v = lookup(p, scope); if (k.startsWith('aria-') && typeof v === 'boolean') props[name] = String(v); else if (v != null) props[name] = v; else if (k === 'value') props[name] = ''; continue; }
      props[name] = raw.includes('{{') ? interp(raw, scope) : raw;
    }
    // Links and frames only ever open web pages: a stored "javascript:" or "data:" link is neutralised.
    for (const k of ['href', 'src', 'action', 'formaction']) if (typeof props[k] === 'string' && /^\s*(javascript|data|vbscript):/i.test(props[k].replace(/[\u0000-\u001f\s]+/g, ''))) props[k] = '#';
    const kids = [];
    if (n.tag === 'textarea') { const t = []; toVNodes(n.children, scope, t); props.value = t.join(''); }
    else toVNodes(n.children, scope, kids);
    out.push(h(n.tag, props, ...kids));
  }
  return out;
}

export function headFrom(tree) {
  const helmet = (function find(n) { if (n.tag === 'helmet') return n; for (const c of n.children || []) { const f = find(c); if (f) return f; } return null; })(tree);
  return helmet ? helmet.children.filter((c) => c.tag) : [];
}

export function mount(templateHtml, comp, el) {
  const tree = parse(templateHtml);
  for (const n of headFrom(tree)) {
    const e = document.createElement(n.tag);
    for (const [k, v] of Object.entries(n.attrs)) e.setAttribute(k, v === true ? '' : v);
    if (n.children.length) e.textContent = n.children.map((c) => c.text || '').join('');
    document.head.appendChild(e);
  }
  class App extends PComponent {
    componentDidMount() { comp.onChange(() => this.forceUpdate()); }
    render() { let vals; try { vals = comp.renderVals(); } catch (err) { console.error(err); return h('pre', { style: 'padding:24px;color:var(--danger);white-space:pre-wrap' }, 'Something went wrong: ' + err.message); } return h('div', { style: 'display:contents' }, ...toVNodes([tree], [vals], [])); }
  }
  render(h(App), el);
}

export function renderToTree(templateHtml, vals) { return toVNodes([parse(templateHtml)], [vals], []); }

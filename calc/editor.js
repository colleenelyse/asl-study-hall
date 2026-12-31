/* Calc: the math editor. One Field = one row of math you can type into, with stacked fractions, roots, and exponents.
   It never opens the phone's own keyboard: every key comes from the calculator's keypad (or a real keyboard). */
(function (root) {
'use strict';
const LABEL = { '*': '×', '/': '÷', '-': '−', asin: 'sin⁻¹', acos: 'cos⁻¹', atan: 'tan⁻¹', gcf: 'GCF', lcm: 'LCM', E: 'ᴇ' };
const SAY = { '*': 'times', '/': 'divided by', '-': 'minus', '+': 'plus', '=': 'equals', '<': 'is less than', '>': 'is greater than', '≤': 'is less than or equal to', '≥': 'is greater than or equal to', 'π': 'pi', '(': 'open parenthesis', ')': 'close parenthesis', '%': 'percent', '!': 'factorial', ',': 'comma', '.': 'point', E: 'times 10 to the power', sin: 'sine', cos: 'cosine', tan: 'tangent', asin: 'inverse sine', acos: 'inverse cosine', atan: 'inverse tangent', nCr: 'choose', nPr: 'permute', '{': 'where', '}': '' };
const box = t => t && typeof t === 'object';
const OPS = ['+', '-', '*', '/', '=', '<', '>', '≤', '≥', ',', '{', '(', 'nPr', 'nCr'];
const FN = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot', 'asin', 'acos', 'atan', 'ln', 'log', 'gcf', 'lcm', 'f', 'g', 'p', 'q'];
const h = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; kids.forEach(k => k != null && e.append(k)); return e; };

/* draws a row. cur: { row, i } shows the cursor there */
function draw(row, cur, tapped) {
  const el = h('span', 'row'); el._row = row;
  const at = i => { if (cur && cur.row === row && cur.i === i) el.append(h('i', 'cur')); };
  const tall = tallParens(row);
  row.forEach((t, i) => {
    at(i); let n;
    if (box(t)) {
      const k = t.a.map(r => draw(r, cur)); k.forEach((e, j) => { if (!t.a[j].length) e.classList.add('void'); });
      if (t.t === 'frac') n = h('span', 'frac', h('span', 'nu', k[0]), h('span', 'de', k[1]));
      else if (t.t === 'mixed') n = h('span', 'mixed', k[0], h('span', 'frac', h('span', 'nu', k[1]), h('span', 'de', k[2])));
      else if (t.t === 'sup') n = h('span', 'sup' + (i && box(row[i - 1]) && row[i - 1].t === 'frac' ? ' hi' : ''), k[0]);
      else if (t.t === 'sqrt' || t.t === 'root') { const s = h('span', 'surd'); s.innerHTML = '<svg viewBox="0 0 12 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.6 12.2 L3 10.6 L6.4 18.6 L11.6 0.7 L12 0.7" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>'; n = h('span', 'root', t.t === 'root' ? h('span', 'idx', k[0]) : null, s, h('span', 'rad', k[k.length - 1])); }
      else if (t.t === 'abs') n = h('span', 'abs', k[0]);
      else if (t.t === 'logb') n = h('span', 'fn', 'log', h('span', 'sub', k[0]));
      else if (t.t === 'sum') n = h('span', 'sum', h('span', 'sig', h('span', 'lim', k[1]), h('b', '', 'Σ'), h('span', 'lim', h('span', 'neq', 'n='), k[0])), h('span', 'par', '('), k[2], h('span', 'par', ')'));
    } else {
      const c = /^[a-zA-Z]$/.test(t) && t !== 'E' ? 'v' : t.length > 1 ? 'fn' : ['+', '-', '*', '/', '=', '<', '>', '≤', '≥'].includes(t) ? (t === '-' && (!i || OPS.includes(row[i - 1])) ? 'neg' : 'op') : t === '(' || t === ')' || t === '{' || t === '}' ? 'par' + (tall.has(i) ? ' tall' : '') : 'd';
      n = h('span', c, LABEL[t] || t);
    }
    n._i = i; el.append(n);
  });
  at(row.length); return el;
}
function tallParens(row) {
  const s = new Set(), st = [];
  row.forEach((t, i) => { if (t === '(') st.push([i, false]); else if (box(t) && (t.t === 'frac' || t.t === 'mixed')) st.forEach(p => { p[1] = true; }); else if (t === ')' && st.length) { const p = st.pop(); if (p[1]) { s.add(p[0]); s.add(i); } } });
  st.forEach(p => { if (p[1]) s.add(p[0]); }); return s;
}
function say(row) {
  return row.map((t, i) => {
    if (!box(t)) return t === '-' && (!i || OPS.includes(row[i - 1])) ? 'negative' : SAY[t] || t;
    const s = t.a.map(r => say(r) || 'empty box');
    if (t.t === 'frac') return `the fraction ${s[0]} over ${s[1]}`;
    if (t.t === 'mixed') return `${s[0]} and ${s[1]} over ${s[2]}`;
    if (t.t === 'sup') return s[0] === '2' ? 'squared' : s[0] === '3' ? 'cubed' : `to the power ${s[0]}`;
    if (t.t === 'sqrt') return `square root of ${s[0]},`;
    if (t.t === 'root') return s[0] === '3' ? `cube root of ${s[1]},` : `root ${s[0]} of ${s[1]},`;
    if (t.t === 'abs') return `absolute value of ${s[0]},`;
    if (t.t === 'logb') return `log base ${s[0]} of`;
    return `sum from n equals ${s[0]} to ${s[1]} of ${s[2]}`;
  }).join(' ').replace(/(\d) (?=\d)/g, '$1').replace(/(\d*) ?point ?(?=\d)/g, '$1.').replace(/\. ?(?=\d)/g, '.');
}
const clone = r => JSON.parse(JSON.stringify(r));

class Field {
  constructor(o = {}) {
    this.o = o; this.row = o.row ? clone(o.row) : []; this.cur = { row: this.row, i: this.row.length }; this.on = false;
    this.el = h('div', 'field' + (o.cls ? ' ' + o.cls : '')); this.el.tabIndex = 0; this.el.setAttribute('role', 'textbox'); this.el._field = this;
    this.name = o.name || 'Math'; this.el.dataset.ph = o.ph || '';
    this.el.addEventListener('pointerdown', e => { this._x = e.clientX; this._y = e.clientY; });
    this.el.addEventListener('click', e => { this.tap(e); if (o.focus) o.focus(this); });
    this.el.addEventListener('focus', () => { if (!this.on && o.focus) o.focus(this); });
    this.paint();
  }
  tap(e) {
    let r = e.target.closest('.row'); if (!r || !this.el.contains(r)) { r = this.el.querySelector('.row'); if (!r) return; }
    let i = r._row.length;
    for (const k of r.children) { if (k._i === undefined) continue; const b = k.getBoundingClientRect(); if (e.clientX < b.left + b.width / 2) { i = k._i; break; } }
    this.cur = { row: r._row, i }; this.paint();
  }
  paint() {
    this.el.replaceChildren(draw(this.row, this.on ? this.cur : null)); this.el.classList.toggle('on', this.on); this.el.classList.toggle('blank', !this.row.length);
    this.el.setAttribute('aria-label', this.name + ': ' + (say(this.row) || 'empty'));
    if (this.on) { const c = this.el.querySelector('.cur'); if (c) { const a = c.getBoundingClientRect(), b = this.el.getBoundingClientRect(); if (a.right > b.right - 14) this.el.scrollLeft += a.right - b.right + 40; else if (a.left < b.left + 14) this.el.scrollLeft -= b.left - a.left + 40; } }
  }
  changed() { this.paint(); if (this.o.change) this.o.change(this); }
  set(row, quiet) { this.row = clone(row); this.cur = { row: this.row, i: this.row.length }; quiet ? this.paint() : this.changed(); }
  clear() { this.set([]); }
  /* where a row lives: { row, i, k } = box row[i], its k-th slot */
  home(target, row = this.row) {
    for (let i = 0; i < row.length; i++) if (box(row[i])) for (let k = 0; k < row[i].a.length; k++) { if (row[i].a[k] === target) return { row, i, k }; const d = this.home(target, row[i].a[k]); if (d) return d; }
    return null;
  }
  order(t) { return t.t === 'sum' ? [0, 1, 2] : t.a.map((_, i) => i); }
  move(d) {
    const { row, i } = this.cur, t = d < 0 ? row[i - 1] : row[i];
    if (t !== undefined) {
      if (box(t)) { const r = d < 0 ? t.a[t.a.length - 1] : t.a[0]; this.cur = { row: r, i: d < 0 ? r.length : 0 }; }
      else this.cur = { row, i: i + d };
    } else {
      const p = this.home(row); if (!p) return this.paint(), false;
      const n = p.k + d, a = p.row[p.i].a; this.cur = a[n] ? { row: a[n], i: d < 0 ? a[n].length : 0 } : { row: p.row, i: p.i + (d < 0 ? 0 : p.row[p.i].t === 'logb' && p.row[p.i + 1] === '(' ? 2 : 1) };
    }
    this.paint(); return true;
  }
  vert(d) {                         // up and down inside a fraction
    let r = this.cur.row; for (;;) { const p = this.home(r); if (!p) return; const t = p.row[p.i], n = p.k + d; if ((t.t === 'frac' && t.a[n]) || (t.t === 'mixed' && p.k && n > 0 && t.a[n])) { this.cur = { row: t.a[n], i: t.a[n].length }; return this.paint(); } r = p.row; }
  }
  put(...ts) { this.cur.row.splice(this.cur.i, 0, ...clone(ts)); this.cur.i += ts.length; }
  type(...ts) { this.put(...ts); this.changed(); }
  /* adds a box and moves the cursor into slot k */
  open(t, k = 0) { this.put(t); const n = this.cur.row[this.cur.i - 1]; this.cur = { row: n.a[k], i: n.a[k].length }; this.changed(); }
  frac() {                          // like Desmos: what you just typed goes on top
    const { row, i } = this.cur; let j = i, d = 0;
    while (j > 0) { const t = row[j - 1]; if (t === ')') d++; else if (t === '(') { if (!d) break; d--; } else if (!d && OPS.includes(t)) break; j--; }
    let top = row.splice(j, i - j); this.cur.i = j;
    if (top[0] === '(' && top[top.length - 1] === ')') { let k = 0, whole = true; top.forEach((t, n) => { if (t === '(') k++; if (t === ')') k--; if (!k && n < top.length - 1) whole = false; }); if (whole) top = top.slice(1, -1); }
    this.open({ t: 'frac', a: [top, []] }, top.length ? 1 : 0);
  }
  back() {
    const { row, i } = this.cur;
    if (i > 0) {
      const t = row[i - 1];
      if (box(t)) {
        if (t.a.every(r => !r.length) || (t.t === 'root' && !t.a[1].length) || (t.t === 'sup' && t.a[0].length === 1 && !box(t.a[0][0]))) { row.splice(i - 1, 1); this.cur.i--; }
        else { const r = t.a[t.a.length - 1]; this.cur = { row: r, i: r.length }; if (r.length && !box(r[r.length - 1])) return this.back(); }
      } else { let n = 1; if (t === '(' && i > 1 && (FN.includes(row[i - 2]) || (box(row[i - 2]) && row[i - 2].t === 'logb'))) n = 2; row.splice(i - n, n); this.cur.i -= n; }
    } else {
      const p = this.home(row); if (!p) return;
      const t = p.row[p.i];
      if (p.k > 0 && t.a.some((r, k) => k !== p.k && r.length)) { if (t.t === 'frac' && !row.length) { p.row.splice(p.i, 1, ...t.a[0]); this.cur = { row: p.row, i: p.i + t.a[0].length }; } else { const r = t.a[p.k - 1]; this.cur = { row: r, i: r.length }; } }
      else { const kids = [].concat(...t.a.filter((r, k) => !(t.t === 'root' && k === 0))); p.row.splice(p.i, 1, ...kids); this.cur = { row: p.row, i: p.i }; }
    }
    this.changed();
  }
}
root.MATH = { Field, draw, say, clone, h, OPS, box };
})(this);

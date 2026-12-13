/* Geometry Figure Maker (asl.cool/geometry/maker.html), teacher tool, 2026-12-11.
   Plain ES5. Draws with SVG; exports a tight, transparent PNG or SVG, or copies the PNG to the clipboard.
   Nothing is sent anywhere: figures live in this browser's localStorage only. */
(function () {
'use strict';

var KEY = 'aslcool-geometry-maker-v1';
var U = 30;                       // pixels per unit at zoom 1 (also the PNG size at 1x)
var FONTS = { sans: "Arial, Helvetica, 'Liberation Sans', sans-serif", serif: "'Times New Roman', Times, 'Liberation Serif', serif" };
var COLORS = ['#1d4ed8', '#dc2626', '#059669', '#7c3aed', '#d97706', '#db2777', '#0891b2', '#111111'];
var SYMS = ['°', '∠', '△', '≅', '∥', '⊥', '∼', 'π', '√', '²', '³', '′', '″', '≠', '≤', '≥', '±', '·', '×', '÷', 'θ', '⌒', '→', '↔'];
var DEG = Math.PI / 180;

var fig, sel = [], tool = 'select', drawing = null, drag = null;
var undoStack = [], redoStack = [], pendingSnap = false;
var view = { x: -300, y: -200, z: 1 };
var ui = { bg: 'check', scale: 2, xf: { k: 'reflect', how: 'y', deg: 90, dx: 3, dy: -2, f: 2, c: '' }, rpolyN: 6, lastInput: null, unit: 'all', cat: 'lines', open: {} };
var store = { cur: null, saved: [], ui: null };
var P = {}, BY = {};
var spaceDown = false;
var svg, stagewrap, panel, hint;

/* ---------------- small helpers ---------------- */
function $(s) { return document.querySelector(s); }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function r2(n) { return Math.round(n * 100) / 100; }
function dist(p, q) { return Math.sqrt((p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y)); }
function sub(p, q) { return { x: p.x - q.x, y: p.y - q.y }; }
function add2(p, q) { return { x: p.x + q.x, y: p.y + q.y }; }
function mul(p, k) { return { x: p.x * k, y: p.y * k }; }
function unit(v) { var l = Math.sqrt(v.x * v.x + v.y * v.y) || 1; return { x: v.x / l, y: v.y / l }; }
function perp(v) { return { x: -v.y, y: v.x }; }
function rot(v, a) { var c = Math.cos(a), s = Math.sin(a); return { x: v.x * c - v.y * s, y: v.x * s + v.y * c }; }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function normA(a) { while (a <= -Math.PI) a += 2 * Math.PI; while (a > Math.PI) a -= 2 * Math.PI; return a; }
function fmt(v, dec) {
  if (dec == null) dec = fig.set.dec;
  var s = v.toFixed(dec);
  if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
  if (s === '-0') s = '0';
  return s;
}
function toast(msg, ms) {
  var t = $('#toast'); t.textContent = msg; t.className = 'show';
  clearTimeout(toast.tm); toast.tm = setTimeout(function () { t.className = ''; }, ms || 2600);
}

/* ---------------- figure model ---------------- */
function blankSet() { return { print: true, font: 'sans', lsize: 18, lw: 2, snap: 'half', deg: 0, grid: true, auto: true, dec: 1, unit: '', nts: false }; }
function blankFig() { return { v: 1, name: '', nid: 1, items: [], set: blankSet() }; }
var DEFAULTS = {
  pt: { x: 0, y: 0, label: '', showLabel: true, style: 'dot', hidden: false, lx: null, ly: null, coords: false },
  seg: { kind: 'seg', dash: 'solid', ticks: 0, par: 0, mpos: 0.5, label: '', auto: false, flip: false },
  poly: { pts: [], dash: 'solid', fill: 'none', ticks: [], par: [], labels: [], auto: false },
  circ: { dash: 'solid', fill: 'none' },
  arc: { mode: 'arc', major: false, fill: 'none', label: '', auto: false, dash: 'solid' },
  ang: { mark: 'arc', arcs: 1, r: 22, label: '', auto: false, fill: false, reflex: false, ticks: 0 },
  txt: { x: 0, y: 0, text: 'Text', size: 18, bold: false, italic: false },
  plane: { x: 0, y: 0, xmin: -6, xmax: 6, ymin: -6, ymax: 6, step: 1, every: 1, grid: true, nums: true, axLab: true },
  nline: { x: 0, y: 0, min: -5, max: 5, step: 1, every: 1 },
  solid: { kind: 'prism', x: 0, y: 0, w: 4, h: 2.5, d: 3, l1: 'l', l2: 'w', l3: 'h', hid: true, dash: 'solid' },
  net: { kind: 'cube', x: 0, y: 0, a: 2, b: 3, c: 1.5, labels: true, fill: 'none', dash: 'solid' },
  comp: { span: 60, dash: 'solid' },
  pic: { img: '', name: '', x: 0, y: 0, w: 12, ar: 0.667, op: 1, lock: false }
};
var TYPE_NAMES = { pt: 'Point', seg: 'Segment', poly: 'Polygon', circ: 'Circle', arc: 'Arc', ang: 'Angle', txt: 'Text', plane: 'Coordinate plane', nline: 'Number line', solid: '3D solid', net: 'Net', comp: 'Compass arc', pic: 'Picture' };

function nid() { return 'i' + (fig.nid++); }
function addItem(t, props) {
  var it = clone(DEFAULTS[t]); it.t = t; it.id = nid(); it.color = null; it.w = null;
  if (props) for (var k in props) if (props.hasOwnProperty(k)) it[k] = props[k];
  fig.items.push(it); BY[it.id] = it;
  return it.id;
}
function idx() { BY = {}; for (var i = 0; i < fig.items.length; i++) BY[fig.items[i].id] = fig.items[i]; return BY; }
function usedLabels() { var u = {}; fig.items.forEach(function (it) { if (it.t === 'pt' && it.label) u[it.label] = 1; }); return u; }
function nextLabel(pref) {
  var u = usedLabels(), i, L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (pref && !u[pref]) return pref;
  for (i = 0; i < 26; i++) if (!u[L[i]]) return L[i];
  for (var n = 1; n < 99; n++) for (i = 0; i < 26; i++) if (!u[L[i] + n]) return L[i] + n;
  return '';
}
function primeOf(l) {
  if (!l) return '';
  var u = usedLabels(), c = prime1(l), n = 0;
  while (u[c] && n < 3) { c = prime1(c); n++; }
  return c;
}
function prime1(l) {
  if (/‴$/.test(l)) return l;
  if (/″$/.test(l)) return l.slice(0, -1) + '‴';
  if (/′$/.test(l)) return l.slice(0, -1) + '″';
  return l + '′';
}
function mkPt(x, y, o) {
  var p = { x: x, y: y, label: fig.set.auto ? nextLabel() : '' };
  if (o) for (var k in o) if (o.hasOwnProperty(k)) p[k] = o[k];
  return addItem('pt', p);
}
var REFKEYS = ['a', 'b', 'c', 'd', 'p', 'v', 'q', 'base', 'src', 'circ', 'la', 'lb', 'pl'];
function refsOf(it) {
  var r = [];
  function grab(o) { if (!o) return; REFKEYS.forEach(function (k) { if (typeof o[k] === 'string' && o[k]) r.push(o[k]); }); }
  if (it.t !== 'pt') grab(it);
  if (it.pts) r = r.concat(it.pts);
  if (it.on) r.push(it.on);
  if (it.dep) { grab(it.dep); if (it.dep.xf) grab(it.dep.xf); }
  return r;
}
function planeItem() { for (var i = 0; i < fig.items.length; i++) if (fig.items[i].t === 'plane') return fig.items[i]; return null; }
function toMath(p) { var pl = planeItem(); var o = pl ? { x: pl.x, y: pl.y } : { x: 0, y: 0 }; return { x: (p.x - o.x) / U, y: -(p.y - o.y) / U }; }
function fromMath(m) { var pl = planeItem(); var o = pl ? { x: pl.x, y: pl.y } : { x: 0, y: 0 }; return { x: o.x + m.x * U, y: o.y - m.y * U }; }

/* ---------------- positions (free, on-circle, and dependent points) ---------------- */
function resolveAll() {
  idx(); P = {};
  var busy = {};
  function pos(id) {
    if (P[id]) return P[id];
    var it = BY[id]; if (!it || it.t !== 'pt') return null;
    if (busy[id]) return { x: it.x, y: it.y };
    busy[id] = 1;
    var r = calcPt(it, pos);
    busy[id] = 0;
    if (!r || isNaN(r.x) || isNaN(r.y)) r = { x: it.x, y: it.y };
    if (it.dep || it.on) { it.x = r.x; it.y = r.y; }
    P[id] = r; return r;
  }
  fig.items.forEach(function (it) { if (it.t === 'pt') pos(it.id); });
  return P;
}
function lineInt(a, b, c, d) {
  var r = sub(b, a), s = sub(d, c), den = r.x * s.y - r.y * s.x;
  if (Math.abs(den) < 1e-9) return null;
  var t = ((c.x - a.x) * s.y - (c.y - a.y) * s.x) / den;
  return add2(a, mul(r, t));
}
function foot(p, a, b) { var d = sub(b, a), l2 = d.x * d.x + d.y * d.y || 1, t = ((p.x - a.x) * d.x + (p.y - a.y) * d.y) / l2; return add2(a, mul(d, t)); }
function reflectLine(p, a, b) { var f = foot(p, a, b); return { x: 2 * f.x - p.x, y: 2 * f.y - p.y }; }
function calcPt(it, pos) {
  if (it.on) {
    var ci = BY[it.on]; if (!ci) return { x: it.x, y: it.y };
    var cc = pos(ci.c), cp = pos(ci.p); if (!cc || !cp) return { x: it.x, y: it.y };
    var r = dist(cc, cp), a = Math.atan2(it.y - cc.y, it.x - cc.x);
    return { x: cc.x + r * Math.cos(a), y: cc.y + r * Math.sin(a) };
  }
  var d = it.dep; if (!d) return { x: it.x, y: it.y };
  var A = d.a && pos(d.a), B = d.b && pos(d.b);
  switch (d.t) {
    case 'mid': return A && B ? mul(add2(A, B), 0.5) : null;
    case 'foot': var p = pos(d.p); return p && A && B ? foot(p, A, B) : null;
    case 'int': var C = pos(d.c), D = pos(d.d); return A && B && C && D ? lineInt(A, B, C, D) : null;
    case 'off': var base = pos(d.base); if (!base || !A || !B) return null;
      return add2(base, mul(rot(unit(sub(B, A)), (d.rot || 0) * DEG), (d.len || 3) * U));
    case 'bis': var V = pos(d.v); if (!A || !B || !V) return null;
      var u1 = unit(sub(A, V)), u2 = unit(sub(B, V)), s = add2(u1, u2);
      if (Math.abs(s.x) + Math.abs(s.y) < 1e-6) s = perp(u1);
      return add2(V, mul(unit(s), (d.len || 4) * U));
    case 'tan': var c0 = pos(d.c), p0 = pos(d.p); if (!c0 || !p0) return null;
      return add2(p0, mul(perp(unit(sub(p0, c0))), (d.s || 1) * (d.len || 3) * U));
    case 'tpt': var ci2 = BY[d.circ]; if (!ci2) return null;
      var cc2 = pos(ci2.c), cr = pos(ci2.p), q = pos(d.q); if (!cc2 || !cr || !q) return null;
      var rr = dist(cc2, cr), dd = dist(cc2, q); if (dd <= rr) return null;
      return add2(cc2, mul(rot(unit(sub(q, cc2)), (d.s || 1) * Math.acos(rr / dd)), rr));
    case 'xf': var src = pos(d.src); return src ? applyXf(src, d.xf, pos) : null;
  }
  return { x: it.x, y: it.y };
}
function xfOrigin(xf, pos) {
  if (xf.c && pos(xf.c)) return pos(xf.c);
  var pl = xf.pl && BY[xf.pl]; if (pl) return { x: pl.x, y: pl.y };
  pl = planeItem(); if (pl) return { x: pl.x, y: pl.y };
  return { x: 0, y: 0 };
}
function applyXf(p, xf, pos) {
  if (xf.k === 'reflect' && xf.how === 'line') { var A = pos(xf.la), B = pos(xf.lb); return A && B ? reflectLine(p, A, B) : null; }
  var o = xfOrigin(xf, pos), X = (p.x - o.x) / U, Y = -(p.y - o.y) / U, nx = X, ny = Y;
  if (xf.k === 'reflect') {
    if (xf.how === 'x') ny = -Y; else if (xf.how === 'y') nx = -X;
    else if (xf.how === 'yx') { nx = Y; ny = X; } else if (xf.how === 'ynx') { nx = -Y; ny = -X; }
  } else if (xf.k === 'rotate') {
    var a = (+xf.deg || 0) * DEG, c = Math.cos(a), s = Math.sin(a); nx = X * c - Y * s; ny = X * s + Y * c;
  } else if (xf.k === 'translate') { nx = X + (+xf.dx || 0); ny = Y + (+xf.dy || 0); }
  else if (xf.k === 'dilate') { nx = X * (+xf.f || 1); ny = Y * (+xf.f || 1); }
  return { x: o.x + nx * U, y: o.y - ny * U };
}

/* ---------------- rendering ---------------- */
var R; // render context
function inkOf(it) {
  if (R.inkOver) return R.inkOver;
  if (fig.set.print) return '#000';
  return it.color || (it.t === 'pt' || it.t === 'txt' ? '#111111' : '#1d4ed8');
}
function lwOf(it) { return it.w || fig.set.lw; }
function sa(col, w, dash) {
  var s = ' fill="none" stroke="' + col + '" stroke-width="' + r2(w) + '" stroke-linecap="round" stroke-linejoin="round"';
  if (dash === 'dashed') s += ' stroke-dasharray="' + r2(w * 3 + 3) + ' ' + r2(w * 2 + 3) + '"';
  else if (dash === 'dotted') s += ' stroke-dasharray="0.01 ' + r2(w * 2.4 + 2.5) + '"';
  return s;
}
function pt2(p) { return r2(p.x) + ',' + r2(p.y); }
function pathD(pts, close) { var d = ''; for (var i = 0; i < pts.length; i++) d += (i ? 'L' : 'M') + pt2(pts[i]); return d + (close ? 'Z' : ''); }
function fillOf(it, mode) {
  var col = inkOf(it);
  if (mode === 'light') {
    if (R.inkOver) return ' fill="rgba(255,255,255,.22)"';
    return fig.set.print ? ' fill="#d6d6d6"' : ' fill="' + col + '" fill-opacity="0.2"';
  }
  if (mode === 'hatch') {
    var id = 'gmh' + col.replace(/[^0-9a-z]/gi, '');
    R.defs[id] = '<pattern id="' + id + '" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="' + col + '" stroke-width="1.3"/></pattern>';
    return ' fill="url(#' + id + ')"';
  }
  if (mode === 'dark') return ' fill="' + col + '" fill-opacity="0.55"';
  return ' fill="none"';
}
function text(x, y, s, o) {
  o = o || {};
  var fam = o.fam || FONTS[fig.set.font] || FONTS.sans;
  var st = o.italic ? ' font-style="italic"' : '';
  if (o.bold) st += ' font-weight="bold"';
  var cls = o.cls ? ' class="' + o.cls + '"' : '';
  var dp = o.part ? ' data-part="' + o.part + '"' : '';
  if (R && R.halo) st += ' stroke="' + (o.col === '#ffffff' || o.col === '#f2f2f2' ? '#000000' : '#ffffff') + '" stroke-width="' + r2(Math.max(3, (o.size || fig.set.lsize) * 0.22)) + '" stroke-linejoin="round" paint-order="stroke"';
  return '<text x="' + r2(x) + '" y="' + r2(y) + '" dy="0.35em" text-anchor="' + (o.anchor || 'middle') + '" font-family="' + fam + '" font-size="' + r2(o.size || fig.set.lsize) + '" fill="' + o.col + '"' + st + cls + dp + '>' + esc(s) + '</text>';
}
function arrowHead(e, u, w, col) {
  var k = 0.75 + w * 0.25, n = perp(u), b = sub(e, mul(u, 11 * k));
  return '<path d="' + pathD([e, add2(b, mul(n, 4.6 * k)), add2(b, mul(n, -4.6 * k))], true) + '" fill="' + col + '" stroke="' + col + '" stroke-width="1" stroke-linejoin="round"/>';
}
function ticksAt(m, u, n, col, w) {
  var s = '', nn = perp(u);
  for (var k = 0; k < n; k++) {
    var o = add2(m, mul(u, (k - (n - 1) / 2) * 5));
    s += '<path d="' + pathD([add2(o, mul(nn, 6.5)), add2(o, mul(nn, -6.5))]) + '"' + sa(col, Math.max(1.4, w * 0.8)) + '/>';
  }
  return s;
}
function chevrons(m, u, n, col, w) {
  var s = '', nn = perp(u);
  for (var k = 0; k < n; k++) {
    var tip = add2(m, mul(u, (k - (n - 1) / 2) * 6 + 3));
    var back = sub(tip, mul(u, 7));
    s += '<path d="' + pathD([add2(back, mul(nn, 5)), tip, add2(back, mul(nn, -5))]) + '"' + sa(col, Math.max(1.4, w * 0.8)) + '/>';
  }
  return s;
}
function measLen(p, q) { return fmt(dist(p, q) / U) + (fig.set.unit ? ' ' + fig.set.unit : ''); }
function angleAt(a, v, b) { var d = normA(Math.atan2(b.y - v.y, b.x - v.x) - Math.atan2(a.y - v.y, a.x - v.x)); return Math.abs(d) / DEG; }

function adjacency() {
  var adj = {};
  function link(a, b) { if (!a || !b || a === b) return; (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); }
  fig.items.forEach(function (it) {
    if (it.t === 'seg') link(it.a, it.b);
    if (it.t === 'poly') for (var i = 0; i < it.pts.length; i++) link(it.pts[i], it.pts[(i + 1) % it.pts.length]);
    if (it.t === 'arc') { link(it.c, it.a); link(it.c, it.b); }
  });
  return adj;
}
function labelPos(it, adj) {
  var p = P[it.id], off = 13 + fig.set.lsize * 0.25;
  if (it.lx != null && it.ly != null) return { x: p.x + it.lx, y: p.y + it.ly };
  var nb = adj[it.id] || [], s = { x: 0, y: 0 }, first = null;
  nb.forEach(function (q) { if (P[q]) { var u = unit(sub(P[q], p)); if (!first) first = u; s = add2(s, u); } });
  if (it.on && BY[it.on] && P[BY[it.on].c]) { var uc = unit(sub(P[BY[it.on].c], p)); s = add2(s, mul(uc, 1.5)); if (!first) first = uc; }
  /* a point where lines cross: put the letter in the widest open gap between them */
  if (it.dep && it.dep.t === 'int') {
    var an = [];
    ['a', 'b', 'c', 'd'].forEach(function (k) { var q = P[it.dep[k]]; if (q && dist(q, p) > 1) { an.push(Math.atan2(q.y - p.y, q.x - p.x)); an.push(Math.atan2(p.y - q.y, p.x - q.x)); } });
    nb.forEach(function (q) { if (P[q]) an.push(Math.atan2(P[q].y - p.y, P[q].x - p.x)); });
    if (an.length) {
      an.sort(function (x, y) { return x - y; });
      var best = -1, mid = 0;
      for (var i = 0; i < an.length; i++) { var a0 = an[i], a1 = i + 1 < an.length ? an[i + 1] : an[0] + 2 * Math.PI; if (a1 - a0 > best) { best = a1 - a0; mid = (a0 + a1) / 2; } }
      return { x: p.x + Math.cos(mid) * off * 1.15, y: p.y + Math.sin(mid) * off * 1.15 };
    }
  }
  var d, tip = null;
  /* the far end of a ray or line has an arrowhead past it: put the letter beside the point, not on the arrow */
  fig.items.forEach(function (o) { if (!tip && o.t === 'seg' && (o.kind === 'ray' || o.kind === 'line') && (o.b === it.id || (o.kind === 'line' && o.a === it.id)) && P[o.a] && P[o.b]) tip = o; });
  if (tip && nb.length <= 1) {
    var other = tip.a === it.id ? tip.b : tip.a, u2 = unit(sub(p, P[other])), pd = perp(u2), away = { x: 0, y: 0 };
    (adj[other] || []).forEach(function (q) { if (q !== it.id && P[q]) away = add2(away, sub(P[q], P[other])); });
    if (Math.abs(away.x) + Math.abs(away.y) > 0.1) { if (pd.x * away.x + pd.y * away.y > 0) pd = mul(pd, -1); }
    else if (pd.y > 0) pd = mul(pd, -1);
    return { x: p.x + pd.x * off, y: p.y + pd.y * off };
  }
  if (Math.abs(s.x) + Math.abs(s.y) < 0.3) {
    if (first) { d = perp(first); if (d.y > 0) d = mul(d, -1); }
    else d = unit({ x: 0.75, y: -0.65 });
  } else d = mul(unit(s), -1);
  var extra = it.coords ? 1.6 : 1;
  return { x: p.x + d.x * off * (Math.abs(d.x) > 0.5 ? extra : 1) + (it.coords ? d.x * 22 : 0), y: p.y + d.y * off };
}
function ptLabelText(it) {
  var s = it.label || '';
  if (it.coords) { var m = toMath(P[it.id]); s += '(' + fmt(m.x, 2) + ', ' + fmt(m.y, 2) + ')'; }
  return s;
}

function g(it, body, hit) {
  if (R.exp) return body;
  return '<g data-id="' + it.id + '"' + (R.sel[it.id] ? ' class="sel"' : '') + '>' + body + (hit || '') + '</g>';
}
function hitPath(d) { return R.exp ? '' : '<path class="hit" d="' + d + '"/>'; }
function hitRect(x, y, w, h) { return R.exp ? '' : '<rect class="hitf" x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(w) + '" height="' + r2(h) + '"/>'; }

function rSeg(it) {
  var a = P[it.a], b = P[it.b]; if (!a || !b || dist(a, b) < 0.5) return '';
  var col = inkOf(it), w = lwOf(it), u = unit(sub(b, a)), ext = 0.9 * U, s = '', p0 = a, p1 = b;
  if (it.kind === 'ray') p1 = add2(b, mul(u, ext));
  if (it.kind === 'line') { p0 = sub(a, mul(u, ext)); p1 = add2(b, mul(u, ext)); }
  var d = pathD([p0, p1]);
  var k = 0.75 + w * 0.25, q0 = p0, q1 = p1;
  if (it.kind === 'ray' || it.kind === 'line' || it.kind === 'vec') q1 = sub(p1, mul(u, 8 * k));
  if (it.kind === 'line') q0 = add2(p0, mul(u, 8 * k));
  s += '<path d="' + pathD([q0, q1]) + '"' + sa(col, w, it.dash) + '/>';
  if (it.kind === 'ray' || it.kind === 'line' || it.kind === 'vec') s += arrowHead(p1, u, w, col);
  if (it.kind === 'line') s += arrowHead(p0, mul(u, -1), w, col);
  s += segMarks(a, b, it.ticks, it.par, it.mpos, col, w);
  var lab = it.auto ? measLen(a, b) : it.label;
  if (lab) {
    var n = perp(u); if (n.y > 0 || (Math.abs(n.y) < 1e-6 && n.x > 0)) n = mul(n, -1);
    if (it.flip) n = mul(n, -1);
    var m = mul(add2(a, b), 0.5), off = fig.set.lsize * 0.62 + 6 + Math.abs(n.x) * fig.set.lsize * 0.5 * Math.min(lab.length, 4) / 2;
    s += text(m.x + n.x * off, m.y + n.y * off, lab, { col: col, size: fig.set.lsize * 0.9 });
  }
  return g(it, s, hitPath(d));
}
function segMarks(a, b, ticks, par, mpos, col, w) {
  var s = '', u = unit(sub(b, a)), t = mpos == null ? 0.5 : mpos, m = add2(a, mul(sub(b, a), t));
  if (ticks && par) { s += ticksAt(sub(m, mul(u, 9)), u, ticks, col, w); s += chevrons(add2(m, mul(u, 9)), u, par, col, w); }
  else if (ticks) s += ticksAt(m, u, ticks, col, w);
  else if (par) s += chevrons(m, u, par, col, w);
  return s;
}
function rPoly(it) {
  var pts = [], i;
  for (i = 0; i < it.pts.length; i++) { if (!P[it.pts[i]]) return ''; pts.push(P[it.pts[i]]); }
  if (pts.length < 2) return '';
  var col = inkOf(it), w = lwOf(it), d = pathD(pts, true), s = '';
  if (it.fill && it.fill !== 'none') s += '<path d="' + d + '"' + fillOf(it, it.fill) + ' stroke="none"/>';
  s += '<path d="' + d + '"' + sa(col, w, it.dash) + '/>';
  var cen = { x: 0, y: 0 }; pts.forEach(function (p) { cen = add2(cen, p); }); cen = mul(cen, 1 / pts.length);
  for (i = 0; i < pts.length; i++) {
    var a = pts[i], b = pts[(i + 1) % pts.length];
    s += segMarks(a, b, it.ticks[i] || 0, it.par[i] || 0, 0.5, col, w);
    var lab = it.auto ? measLen(a, b) : (it.labels[i] || '');
    if (lab) {
      var m = mul(add2(a, b), 0.5), n = perp(unit(sub(b, a)));
      if ((m.x + n.x - cen.x) * (m.x + n.x - cen.x) + (m.y + n.y - cen.y) * (m.y + n.y - cen.y) < (m.x - cen.x) * (m.x - cen.x) + (m.y - cen.y) * (m.y - cen.y)) n = mul(n, -1);
      var off = fig.set.lsize * 0.6 + 6 + Math.abs(n.x) * fig.set.lsize * 0.28 * Math.min(lab.length, 5);
      s += text(m.x + n.x * off, m.y + n.y * off, lab, { col: col, size: fig.set.lsize * 0.9 });
    }
  }
  return g(it, s, hitPath(d));
}
function rCirc(it) {
  var c = P[it.c], p = P[it.p]; if (!c || !p) return '';
  var r = dist(c, p), col = inkOf(it), w = lwOf(it), s = '';
  if (it.fill && it.fill !== 'none') s += '<circle cx="' + r2(c.x) + '" cy="' + r2(c.y) + '" r="' + r2(r) + '"' + fillOf(it, it.fill) + ' stroke="none"/>';
  s += '<circle cx="' + r2(c.x) + '" cy="' + r2(c.y) + '" r="' + r2(r) + '"' + sa(col, w, it.dash) + '/>';
  var hd = 'M' + r2(c.x - r) + ',' + r2(c.y) + 'a' + r2(r) + ',' + r2(r) + ' 0 1,0 ' + r2(2 * r) + ',0a' + r2(r) + ',' + r2(r) + ' 0 1,0 ' + r2(-2 * r) + ',0';
  return g(it, s, hitPath(hd));
}
function arcGeom(c, a, b, major) {
  var r = dist(c, a), ta = Math.atan2(a.y - c.y, a.x - c.x), tb = Math.atan2(b.y - c.y, b.x - c.x), d = normA(tb - ta);
  if (major) d = d > 0 ? d - 2 * Math.PI : d + 2 * Math.PI;
  return { r: r, ta: ta, d: d, pa: a, pb: { x: c.x + r * Math.cos(ta + d), y: c.y + r * Math.sin(ta + d) } };
}
function arcD(c, gm) {
  return 'A' + r2(gm.r) + ',' + r2(gm.r) + ' 0 ' + (Math.abs(gm.d) > Math.PI ? 1 : 0) + ',' + (gm.d > 0 ? 1 : 0) + ' ' + pt2(gm.pb);
}
function rArc(it) {
  var c = P[it.c], a = P[it.a], b = P[it.b]; if (!c || !a || !b) return '';
  var gm = arcGeom(c, a, b, it.major), col = inkOf(it), w = lwOf(it), s = '';
  var open = 'M' + pt2(gm.pa) + arcD(c, gm);
  var shape = it.mode === 'sector' ? 'M' + pt2(c) + 'L' + pt2(gm.pa) + arcD(c, gm) + 'Z' : it.mode === 'cseg' ? open + 'Z' : open;
  if (it.mode !== 'arc' && it.fill && it.fill !== 'none') s += '<path d="' + shape + '"' + fillOf(it, it.fill) + ' stroke="none"/>';
  s += '<path d="' + shape + '"' + sa(col, it.mode === 'arc' ? w + 1 : w, it.dash) + '/>';
  var lab = it.auto ? fmt(Math.abs(gm.d) / DEG, 0) + '°' : it.label;
  if (lab) {
    var mid = gm.ta + gm.d / 2, rr = gm.r + fig.set.lsize * 0.8 + 4;
    s += text(c.x + rr * Math.cos(mid), c.y + rr * Math.sin(mid), lab, { col: col, size: fig.set.lsize * 0.9 });
  }
  return g(it, s, hitPath(shape));
}
function rAng(it) {
  var a = P[it.a], v = P[it.v], b = P[it.b]; if (!a || !v || !b) return '';
  var col = inkOf(it), w = Math.max(1.3, lwOf(it) * 0.75), s = '', hd = '';
  var ta = Math.atan2(a.y - v.y, a.x - v.x), d = normA(Math.atan2(b.y - v.y, b.x - v.x) - ta);
  if (it.reflex) d = d > 0 ? d - 2 * Math.PI : d + 2 * Math.PI;
  var r = it.r || 22, mid = ta + d / 2, i;
  function arcAt(rr) {
    var p0 = { x: v.x + rr * Math.cos(ta), y: v.y + rr * Math.sin(ta) }, p1 = { x: v.x + rr * Math.cos(ta + d), y: v.y + rr * Math.sin(ta + d) };
    return 'M' + pt2(p0) + 'A' + r2(rr) + ',' + r2(rr) + ' 0 ' + (Math.abs(d) > Math.PI ? 1 : 0) + ',' + (d > 0 ? 1 : 0) + ' ' + pt2(p1);
  }
  var lr = r + 6;
  if (it.mark === 'box') {
    var bs = Math.min(r * 0.6, 13), u1 = unit(sub(a, v)), u2 = unit(sub(b, v));
    var bd = pathD([add2(v, mul(u1, bs)), add2(add2(v, mul(u1, bs)), mul(u2, bs)), add2(v, mul(u2, bs))]);
    if (it.fill) s += '<path d="' + pathD([v, add2(v, mul(u1, bs)), add2(add2(v, mul(u1, bs)), mul(u2, bs)), add2(v, mul(u2, bs))], true) + '"' + fillOf(it, 'light') + ' stroke="none"/>';
    s += '<path d="' + bd + '"' + sa(col, w) + '/>'; hd = bd; lr = bs * 1.5 + 8;
  } else if (it.mark === 'arc') {
    if (it.fill) s += '<path d="M' + pt2(v) + 'L' + arcAt(r).slice(1) + 'Z"' + fillOf(it, 'light') + ' stroke="none"/>';
    for (i = 0; i < (it.arcs || 1); i++) s += '<path d="' + arcAt(r + i * 4) + '"' + sa(col, w) + '/>';
    hd = arcAt(r);
    if (it.ticks) {
      for (i = 0; i < it.ticks; i++) {
        var ta2 = mid + (i - (it.ticks - 1) / 2) * (7 / r) * (d > 0 ? 1 : -1);
        var c0 = { x: v.x + (r - 5) * Math.cos(ta2), y: v.y + (r - 5) * Math.sin(ta2) }, c1 = { x: v.x + (r + 5 + (it.arcs - 1) * 4) * Math.cos(ta2), y: v.y + (r + 5 + (it.arcs - 1) * 4) * Math.sin(ta2) };
        s += '<path d="' + pathD([c0, c1]) + '"' + sa(col, w) + '/>';
      }
    }
    lr = r + (it.arcs - 1) * 4 + fig.set.lsize * 0.6 + 4;
  } else {
    hd = arcAt(r); lr = r;
  }
  var lab = it.auto ? fmt(Math.abs(d) / DEG, fig.set.dec) + '°' : it.label;
  if (lab) {
    var ex = Math.abs(Math.cos(mid)) * Math.min(lab.length, 6) * fig.set.lsize * 0.17;
    s += text(v.x + (lr + ex) * Math.cos(mid), v.y + (lr + ex) * Math.sin(mid), lab, { col: col, size: fig.set.lsize * 0.85 });
  }
  if (!R.exp) hd = '<path class="hit" d="' + hd + '"/>';
  return g(it, s, R.exp ? '' : hd);
}
function rTxt(it) {
  var col = inkOf(it), lines = String(it.text || '').split('\n'), s = '', lh = it.size * 1.25;
  for (var i = 0; i < lines.length; i++) s += text(it.x, it.y + i * lh, lines[i], { col: col, size: it.size, bold: it.bold, italic: it.italic, anchor: 'start' });
  var wEst = 0; lines.forEach(function (l) { wEst = Math.max(wEst, l.length * it.size * 0.55); });
  return g(it, s, hitRect(it.x - 4, it.y - it.size * 0.7, wEst + 8, lh * lines.length + 2));
}
function rComp(it) {
  var c = P[it.c], p = P[it.p]; if (!c || !p) return '';
  var r = dist(c, p), t = Math.atan2(p.y - c.y, p.x - c.x), h = (it.span || 60) * DEG / 2;
  var p0 = { x: c.x + r * Math.cos(t - h), y: c.y + r * Math.sin(t - h) }, p1 = { x: c.x + r * Math.cos(t + h), y: c.y + r * Math.sin(t + h) };
  var d = 'M' + pt2(p0) + 'A' + r2(r) + ',' + r2(r) + ' 0 ' + (h * 2 > Math.PI ? 1 : 0) + ',1 ' + pt2(p1);
  return g(it, '<path d="' + d + '"' + sa(inkOf(it), Math.max(1.2, lwOf(it) * 0.65), it.dash) + '/>', hitPath(d));
}
function rPlane(it) {
  var col = inkOf(it), s = '', x, y, X0 = it.x, Y0 = it.y, st = Math.max(0.1, +it.step || 1), ev = Math.max(1, Math.round(+it.every || 1));
  var gx0 = X0 + it.xmin * U, gx1 = X0 + it.xmax * U, gy0 = Y0 - it.ymax * U, gy1 = Y0 - it.ymin * U;
  var gcol = R.inkOver ? 'rgba(255,255,255,.35)' : (fig.set.print ? '#9a9a9a' : '#b9c3d6');
  var n, k;
  if (it.grid) {
    var gd = '';
    for (k = Math.ceil(it.xmin / st); k * st <= it.xmax + 1e-9; k++) { x = X0 + k * st * U; gd += 'M' + r2(x) + ',' + r2(gy0) + 'V' + r2(gy1); }
    for (k = Math.ceil(it.ymin / st); k * st <= it.ymax + 1e-9; k++) { y = Y0 - k * st * U; gd += 'M' + r2(gx0) + ',' + r2(y) + 'H' + r2(gx1); }
    s += '<path d="' + gd + '" fill="none" stroke="' + gcol + '" stroke-width="0.8"/>';
  }
  var w = Math.max(1.4, lwOf(it) * 0.8), ext = 14, hd = '';
  if (it.ymin <= 0 && it.ymax >= 0) {
    s += '<path d="M' + r2(gx0 - ext + 9) + ',' + r2(Y0) + 'H' + r2(gx1 + ext - 9) + '"' + sa(col, w) + '/>';
    s += arrowHead({ x: gx1 + ext, y: Y0 }, { x: 1, y: 0 }, w, col) + arrowHead({ x: gx0 - ext, y: Y0 }, { x: -1, y: 0 }, w, col);
    hd += 'M' + r2(gx0) + ',' + r2(Y0) + 'H' + r2(gx1);
    if (it.axLab) s += text(gx1 + ext + 10, Y0, 'x', { col: col, italic: true, size: 17, fam: FONTS.serif });
  }
  if (it.xmin <= 0 && it.xmax >= 0) {
    s += '<path d="M' + r2(X0) + ',' + r2(gy1 + ext - 9) + 'V' + r2(gy0 - ext + 9) + '"' + sa(col, w) + '/>';
    s += arrowHead({ x: X0, y: gy0 - ext }, { x: 0, y: -1 }, w, col) + arrowHead({ x: X0, y: gy1 + ext }, { x: 0, y: 1 }, w, col);
    hd += 'M' + r2(X0) + ',' + r2(gy0) + 'V' + r2(gy1);
    if (it.axLab) s += text(X0, gy0 - ext - 11, 'y', { col: col, italic: true, size: 17, fam: FONTS.serif });
  }
  if (it.nums) {
    var td = '';
    for (k = Math.ceil(it.xmin / st), n = 0; k * st <= it.xmax + 1e-9; k++) {
      if (k === 0 || k % ev) continue; x = X0 + k * st * U;
      td += 'M' + r2(x) + ',' + r2(Y0 - 4) + 'V' + r2(Y0 + 4);
      s += text(x, Y0 + 14, fmt(k * st, 2).replace('-', '−'), { col: col, size: 12, fam: FONTS.sans });
    }
    for (k = Math.ceil(it.ymin / st); k * st <= it.ymax + 1e-9; k++) {
      if (k === 0 || k % ev) continue; y = Y0 - k * st * U;
      td += 'M' + r2(X0 - 4) + ',' + r2(y) + 'H' + r2(X0 + 4);
      s += text(X0 - 7, y, fmt(k * st, 2).replace('-', '−'), { col: col, size: 12, anchor: 'end', fam: FONTS.sans });
    }
    if (td) s += '<path d="' + td + '"' + sa(col, 1.2) + '/>';
  }
  return g(it, s, hitPath(hd));
}
function rNline(it) {
  var col = inkOf(it), w = Math.max(1.5, lwOf(it) * 0.9), s = '', st = Math.max(0.1, +it.step || 1), ev = Math.max(1, Math.round(+it.every || 1));
  var x0 = it.x + it.min / st * U, x1 = it.x + it.max / st * U, y = it.y, ext = 22;
  s += '<path d="M' + r2(x0 - ext + 9) + ',' + r2(y) + 'H' + r2(x1 + ext - 9) + '"' + sa(col, w) + '/>';
  s += arrowHead({ x: x1 + ext, y: y }, { x: 1, y: 0 }, w, col) + arrowHead({ x: x0 - ext, y: y }, { x: -1, y: 0 }, w, col);
  var td = '';
  for (var k = Math.ceil(it.min / st - 1e-9); k * st <= it.max + 1e-9; k++) {
    var x = it.x + k * U; td += 'M' + r2(x) + ',' + r2(y - 7) + 'V' + r2(y + 7);
    if (k % ev === 0) s += text(x, y + 20, fmt(k * st, 2).replace('-', '−'), { col: col, size: 14, fam: FONTS.sans });
  }
  s += '<path d="' + td + '"' + sa(col, 1.4) + '/>';
  return g(it, s, hitPath('M' + r2(x0 - ext) + ',' + r2(y) + 'H' + r2(x1 + ext)));
}
function solidLab(x, y, s, col, anchor) { return s ? text(x, y, s, { col: col, size: fig.set.lsize * 0.9, anchor: anchor || 'middle' }) : ''; }
function rSolid(it) {
  var col = inkOf(it), w = lwOf(it), s = '', x = it.x, y = it.y, W = it.w * U, H = it.h * U, D = it.d * U;
  var hidS = it.hid ? sa(col, Math.max(1, w * 0.7), 'dashed') : '';
  function E(p, q) { return '<path d="' + pathD([p, q]) + '"' + sa(col, w, it.dash) + '/>'; }
  function Hd(p, q) { return it.hid ? '<path d="' + pathD([p, q]) + '"' + hidS + '/>' : ''; }
  var ox = D * 0.42, oy = -D * 0.32, bb, L = fig.set.lsize;
  var k = it.kind;
  if (k === 'cube') { H = W; D = W; ox = D * 0.42; oy = -D * 0.32; }
  if (k === 'prism' || k === 'cube') {
    var F = [{ x: x, y: y }, { x: x + W, y: y }, { x: x + W, y: y - H }, { x: x, y: y - H }], B = F.map(function (p) { return { x: p.x + ox, y: p.y + oy }; });
    s += '<path d="' + pathD(F, true) + '"' + sa(col, w, it.dash) + '/>' + E(F[1], B[1]) + E(F[2], B[2]) + E(F[3], B[3]) + E(B[1], B[2]) + E(B[2], B[3]);
    s += Hd(B[0], B[1]) + Hd(B[0], B[3]) + Hd(F[0], B[0]);
    s += solidLab(x + W / 2, y + L * 0.8, it.l1, col) + solidLab(x + W + ox / 2 + 8, y + oy / 2 + L * 0.5, it.l2, col, 'start') + solidLab(x - 8, y - H / 2, it.l3, col, 'end');
    bb = [x, y - H + oy, W + ox, H - oy];
  } else if (k === 'triprism') {
    var T = [{ x: x, y: y }, { x: x + W, y: y }, { x: x + W / 2, y: y - H }], TB = T.map(function (p) { return { x: p.x + ox, y: p.y + oy }; });
    s += '<path d="' + pathD(T, true) + '"' + sa(col, w, it.dash) + '/>' + E(T[1], TB[1]) + E(T[2], TB[2]) + E(TB[1], TB[2]);
    s += Hd(TB[0], TB[1]) + Hd(TB[0], TB[2]) + Hd(T[0], TB[0]);
    if (it.l3) s += '<path d="' + pathD([T[2], { x: x + W / 2, y: y }]) + '"' + sa(col, Math.max(1, w * 0.7), 'dashed') + '/>';
    s += solidLab(x + W / 2, y + L * 0.8, it.l1, col) + solidLab(x + W + ox / 2 + 8, y + oy / 2 + L * 0.5, it.l2, col, 'start') + solidLab(x + W / 2 + 6, y - H / 3, it.l3, col, 'start');
    bb = [x, y - H + oy, W + ox, H - oy];
  } else if (k === 'cylinder' || k === 'cone') {
    var r = W, ry = Math.max(6, r * 0.32), cx = x, top = y - H;
    var front = 'M' + r2(cx - r) + ',' + r2(y) + 'A' + r2(r) + ',' + r2(ry) + ' 0 0,0 ' + r2(cx + r) + ',' + r2(y);
    var back = 'M' + r2(cx - r) + ',' + r2(y) + 'A' + r2(r) + ',' + r2(ry) + ' 0 0,1 ' + r2(cx + r) + ',' + r2(y);
    s += '<path d="' + front + '"' + sa(col, w, it.dash) + '/>';
    s += it.hid ? '<path d="' + back + '"' + hidS + '/>' : '<path d="' + back + '"' + sa(col, w, it.dash) + '/>';
    if (k === 'cylinder') {
      s += '<ellipse cx="' + r2(cx) + '" cy="' + r2(top) + '" rx="' + r2(r) + '" ry="' + r2(ry) + '"' + sa(col, w, it.dash) + '/>';
      s += E({ x: cx - r, y: y }, { x: cx - r, y: top }) + E({ x: cx + r, y: y }, { x: cx + r, y: top });
      if (it.l1) s += '<path d="' + pathD([{ x: cx, y: top }, { x: cx + r, y: top }]) + '"' + sa(col, Math.max(1.2, w * 0.75)) + '/><circle cx="' + r2(cx) + '" cy="' + r2(top) + '" r="2.5" fill="' + col + '"/>';
      s += solidLab(cx + r / 2, top - L * 0.85, it.l1, col) + solidLab(cx + r + 8, y - H / 2, it.l2, col, 'start');
      bb = [cx - r, top - ry, 2 * r, H + 2 * ry];
    } else {
      var apex = { x: cx, y: top };
      s += E({ x: cx - r, y: y }, apex) + E({ x: cx + r, y: y }, apex);
      s += '<path d="' + pathD([apex, { x: cx, y: y }, { x: cx + r, y: y }]) + '"' + sa(col, Math.max(1, w * 0.7), 'dashed') + '/><circle cx="' + r2(cx) + '" cy="' + r2(y) + '" r="2.5" fill="' + col + '"/>';
      var cm = { x: cx, y: y }, sq = 8;
      s += '<path d="' + pathD([{ x: cx, y: y - sq }, { x: cx + sq, y: y - sq }, { x: cx + sq, y: y }]) + '"' + sa(col, 1.2) + '/>';
      s += solidLab(cx + r * 0.62, y - L * 0.8, it.l1, col) + solidLab(cx - 6, y - H / 2, it.l2, col, 'end') + solidLab(cx + r / 2 + 10, y - H / 2 - 4, it.l3, col, 'start');
      bb = [cx - r, top, 2 * r, H + ry];
      cm = cm;
    }
  } else if (k === 'pyramid') {
    var FL = { x: x - W / 2, y: y }, FR = { x: x + W / 2, y: y }, BR = { x: FR.x + ox, y: y + oy }, BL = { x: FL.x + ox, y: y + oy };
    var cen = { x: x + ox / 2, y: y + oy / 2 }, ap = { x: cen.x, y: cen.y - H };
    s += E(FL, FR) + E(FR, BR) + E(ap, FL) + E(ap, FR) + E(ap, BR);
    s += Hd(BR, BL) + Hd(BL, FL) + Hd(ap, BL);
    if (it.l2) s += '<path d="' + pathD([ap, cen]) + '"' + sa(col, Math.max(1, w * 0.7), 'dashed') + '/>';
    s += solidLab(x, y + L * 0.8, it.l1, col) + solidLab(cen.x + 6, cen.y - H * 0.4, it.l2, col, 'start') + solidLab((ap.x + FR.x) / 2 + 10, (ap.y + FR.y) / 2, it.l3, col, 'start');
    bb = [FL.x, ap.y, W + ox, H - oy + 0];
  } else if (k === 'sphere') {
    var R0 = W, ry2 = R0 * 0.3;
    s += '<circle cx="' + r2(x) + '" cy="' + r2(y) + '" r="' + r2(R0) + '"' + sa(col, w, it.dash) + '/>';
    s += '<path d="M' + r2(x - R0) + ',' + r2(y) + 'A' + r2(R0) + ',' + r2(ry2) + ' 0 0,0 ' + r2(x + R0) + ',' + r2(y) + '"' + sa(col, Math.max(1.2, w * 0.8)) + '/>';
    s += '<path d="M' + r2(x - R0) + ',' + r2(y) + 'A' + r2(R0) + ',' + r2(ry2) + ' 0 0,1 ' + r2(x + R0) + ',' + r2(y) + '"' + (it.hid ? hidS : sa(col, Math.max(1.2, w * 0.8))) + '/>';
    if (it.l1) s += '<path d="' + pathD([{ x: x, y: y }, { x: x + R0, y: y }]) + '"' + sa(col, Math.max(1.2, w * 0.75)) + '/><circle cx="' + r2(x) + '" cy="' + r2(y) + '" r="2.5" fill="' + col + '"/>';
    s += solidLab(x + R0 / 2, y - L * 0.65, it.l1, col);
    bb = [x - R0, y - R0, 2 * R0, 2 * R0];
  }
  if (!bb) return '';
  return g(it, s, hitRect(bb[0] - 4, bb[1] - 4, bb[2] + 8, bb[3] + 8));
}
function rNet(it) {
  var col = inkOf(it), w = lwOf(it), s = '', x = it.x, y = it.y, rects = [], labs = [], L = fig.set.lsize;
  if (it.kind === 'cube') {
    var a = it.a * U;
    [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]].forEach(function (c) { rects.push([x + c[0] * a, y + c[1] * a, a, a]); });
    if (it.labels) labs.push([x + a * 1.5, y - L * 0.7, fmt(it.a) + (fig.set.unit ? ' ' + fig.set.unit : '')]);
  } else {
    var l = it.a * U, wd = it.b * U, h = it.c * U, xs = [0, wd, wd + l, wd + l + wd, 2 * wd + 2 * l];
    rects.push([x, y + wd, wd, h], [x + wd, y + wd, l, h], [x + wd + l, y + wd, wd, h], [x + 2 * wd + l, y + wd, l, h]);
    rects.push([x + wd, y, l, wd], [x + wd, y + wd + h, l, wd]);
    var un = fig.set.unit ? ' ' + fig.set.unit : '';
    if (it.labels) {
      labs.push([x + wd + l / 2, y - L * 0.7, fmt(it.a) + un]);
      labs.push([x + wd + l + 8, y + wd / 2, fmt(it.b) + un, 'start']);
      labs.push([x - 8, y + wd + h / 2, fmt(it.c) + un, 'end']);
    }
    xs = xs;
  }
  var minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
  rects.forEach(function (r) {
    s += '<rect x="' + r2(r[0]) + '" y="' + r2(r[1]) + '" width="' + r2(r[2]) + '" height="' + r2(r[3]) + '"' + (it.fill !== 'none' ? fillOf(it, it.fill).replace(' fill="none"', '') : '') + sa(col, w, it.dash).replace(' fill="none"', it.fill !== 'none' ? '' : ' fill="none"') + '/>';
    minx = Math.min(minx, r[0]); miny = Math.min(miny, r[1]); maxx = Math.max(maxx, r[0] + r[2]); maxy = Math.max(maxy, r[1] + r[3]);
  });
  labs.forEach(function (lb) { s += text(lb[0], lb[1], lb[2], { col: col, size: L * 0.9, anchor: lb[3] || 'middle' }); });
  return g(it, s, hitRect(minx - 3, miny - 3, maxx - minx + 6, maxy - miny + 6));
}
function rPoint(it) {
  var p = P[it.id]; if (!p) return '';
  var col = inkOf(it), rr = it.size || 3.6, s = '';
  if (it.hidden || it.style === 'none') {
    if (R.exp) return '';
    s = '<circle cx="' + r2(p.x) + '" cy="' + r2(p.y) + '" r="4" fill="none" stroke="#8a8fb0" stroke-width="1.2" stroke-dasharray="2 2"/>';
  } else if (it.style === 'open') {
    s = '<circle cx="' + r2(p.x) + '" cy="' + r2(p.y) + '" r="' + r2(rr + 0.6) + '" fill="#fff" stroke="' + col + '" stroke-width="1.8"/>';
  } else {
    s = '<circle cx="' + r2(p.x) + '" cy="' + r2(p.y) + '" r="' + r2(rr) + '" fill="' + col + '"/>';
  }
  if (R.exp) return s;
  var cls = R.sel[it.id] ? ' class="sel"' : '';
  var ring = R.sel[it.id] ? '<circle cx="' + r2(p.x) + '" cy="' + r2(p.y) + '" r="9" fill="rgba(20,160,150,.25)" stroke="#0f9488" stroke-width="2"/>' : '';
  var fixed = (it.dep && !R.exp) ? '<circle cx="' + r2(p.x) + '" cy="' + r2(p.y) + '" r="6.5" fill="none" stroke="#a685f2" stroke-width="1.2"/>' : '';
  return '<g data-id="' + it.id + '"' + cls + '>' + ring + fixed + s + '<circle class="hitf" cx="' + r2(p.x) + '" cy="' + r2(p.y) + '" r="10"/></g>';
}
function rPointLabel(it, adj) {
  if (!it.showLabel || it.hidden) return '';
  var s = ptLabelText(it); if (!s) return '';
  var lp = labelPos(it, adj), col = inkOf(it);
  var t = text(lp.x, lp.y, s, { col: col, italic: fig.set.font === 'serif', part: R.exp ? '' : 'lab', cls: R.exp ? '' : 'lab' });
  return R.exp ? t : '<g data-id="' + it.id + '">' + t + '</g>';
}
function rPic(it) {
  if (!it.img) return '';
  var W = it.w * U, H = W * it.ar, x = it.x - W / 2, y = it.y - H / 2;
  var body = '<image href="' + it.img + '" x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(W) + '" height="' + r2(H) + '" preserveAspectRatio="none"' + (it.op < 1 ? ' opacity="' + it.op + '"' : '') + '/>';
  if (R.exp) return body;
  if (it.lock) return '<g data-id="' + it.id + '" pointer-events="none">' + body + '</g>';
  return g(it, body + (R.sel[it.id] ? '<rect x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(W) + '" height="' + r2(H) + '" fill="none" stroke="#0f9488" stroke-width="2" stroke-dasharray="6 4"/>' : ''), hitRect(x, y, W, H));
}
var RENDER = { pic: rPic, seg: rSeg, poly: rPoly, circ: rCirc, arc: rArc, ang: rAng, txt: rTxt, comp: rComp, plane: rPlane, nline: rNline, solid: rSolid, net: rNet };

/* o: {exp:true for export, inkOver:color, sel:{}} -> {defs, body} */
function renderFig(o) {
  R = { exp: !!o.exp, inkOver: o.inkOver || null, sel: o.sel || {}, defs: {}, halo: fig.items.some(function (x) { return x.t === 'pic' && x.img; }) && fig.set.halo !== false };
  resolveAll();
  var adj = adjacency(), body = '', pts = '', labs = '';
  fig.items.forEach(function (it) {
    if (it.t === 'pt') { pts += rPoint(it); labs += rPointLabel(it, adj); }
    else if (RENDER[it.t]) { try { body += RENDER[it.t](it); } catch (e) { if (window.console) console.error(e); } }
  });
  var defs = ''; for (var k in R.defs) defs += R.defs[k];
  return { defs: defs, body: body + pts + labs };
}

/* ---------------- stage ---------------- */
function stageSize() { var r = stagewrap.getBoundingClientRect(); return { w: Math.max(100, r.width), h: Math.max(100, r.height) }; }
function setViewBox() { var s = stageSize(); svg.setAttribute('viewBox', r2(view.x) + ' ' + r2(view.y) + ' ' + r2(s.w / view.z) + ' ' + r2(s.h / view.z)); }
function gridDefs() {
  var st = fig.set.snap === 'whole' ? U : U / 2;
  var big = U;
  var dot = ui.bg === 'dark' ? 'rgba(255,255,255,.18)' : 'rgba(40,50,90,.18)';
  var dot2 = ui.bg === 'dark' ? 'rgba(255,255,255,.08)' : 'rgba(40,50,90,.08)';
  return '<pattern id="gmgrid" patternUnits="userSpaceOnUse" width="' + big + '" height="' + big + '">' +
    '<circle cx="0" cy="0" r="1.4" fill="' + dot + '"/><circle cx="' + big + '" cy="0" r="1.4" fill="' + dot + '"/><circle cx="0" cy="' + big + '" r="1.4" fill="' + dot + '"/><circle cx="' + big + '" cy="' + big + '" r="1.4" fill="' + dot + '"/>' +
    (st < big ? '<circle cx="' + st + '" cy="' + st + '" r="1" fill="' + dot2 + '"/>' : '') + '</pattern>';
}
function selMap() { var m = {}; sel.forEach(function (id) { m[id] = 1; }); return m; }
function renderStage() {
  setViewBox();
  var inkOver = (ui.bg === 'dark' && fig.set.print) ? '#f2f2f2' : null;
  var r = renderFig({ sel: selMap(), inkOver: inkOver });
  var s = stageSize(), gridRect = '';
  if (fig.set.grid) gridRect = '<rect x="' + r2(view.x) + '" y="' + r2(view.y) + '" width="' + r2(s.w / view.z) + '" height="' + r2(s.h / view.z) + '" fill="url(#gmgrid)" pointer-events="none"/>';
  var nts = '';
  svg.innerHTML = '<defs>' + gridDefs() + r.defs + '</defs>' + gridRect + '<g id="figg">' + r.body + '</g><g id="ntsg"></g><g id="uig">' + uiLayer() + '</g>';
  if (fig.set.nts) {
    var gg = svg.querySelector('#figg'), bb = null;
    try { bb = gg.getBBox(); } catch (e) { bb = null; }
    if (bb && bb.width > 0) { nts = ntsText(bb, inkOver); svg.querySelector('#ntsg').innerHTML = nts; }
  }
  updateReadouts(); scheduleSave(); updateUndoBtns();
}
function ntsText(bb, inkOver) {
  var col = inkOver || '#000';
  if (!fig.set.print && !inkOver) col = '#111111';
  return text(bb.x, bb.y + bb.height + 20, 'Not drawn to scale', { col: col, size: 14, italic: true, anchor: 'start', fam: FONTS.sans });
}
function uiLayer() {
  var s = '';
  if (drag && drag.type === 'box') {
    var a = drag.w0, b = drag.w1;
    s += '<rect x="' + r2(Math.min(a.x, b.x)) + '" y="' + r2(Math.min(a.y, b.y)) + '" width="' + r2(Math.abs(a.x - b.x)) + '" height="' + r2(Math.abs(a.y - b.y)) + '" fill="rgba(79,209,197,.12)" stroke="#0f9488" stroke-dasharray="4 3"/>';
  }
  if (drawing && drawing.cur) {
    var cur = drawing.cur, st = ' fill="none" stroke="#0f9488" stroke-width="1.6" stroke-dasharray="5 4"', last = drawing.pts.length ? P[drawing.pts[drawing.pts.length - 1]] : null;
    var t = drawing.tool;
    if (t === 'rpoly' && drawing.center) {
      var vs = rpolyPts(drawing.center, cur, ui.rpolyN); s += '<path d="' + pathD(vs, true) + '"' + st + '/>';
    } else if ((t === 'circ' || t === 'comp') && last) {
      s += '<circle cx="' + r2(last.x) + '" cy="' + r2(last.y) + '" r="' + r2(dist(last, cur)) + '"' + st + '/>';
    } else if ((t === 'arc' || t === 'sector') && drawing.pts.length === 2) {
      var c = P[drawing.pts[0]], a0 = P[drawing.pts[1]], gm = arcGeom(c, a0, cur, false);
      s += '<path d="M' + pt2(gm.pa) + arcD(c, gm) + '"' + st + '/>';
    } else if (last) {
      s += '<path d="' + pathD([last, cur]) + '"' + st + '/>';
      if (t === 'poly' && drawing.pts.length >= 2) s += '<path d="' + pathD([cur, P[drawing.pts[0]]]) + '"' + st + ' opacity=".5"/>';
      if (t === 'ang' && drawing.pts.length === 2) s += '';
    }
    s += '<circle cx="' + r2(cur.x) + '" cy="' + r2(cur.y) + '" r="4" fill="#0f9488"/>';
  }
  return s;
}

/* ---------------- undo / redo / save ---------------- */
function snapshot() { return JSON.stringify(fig); }
function snap() { undoStack.push(snapshot()); if (undoStack.length > 200) undoStack.shift(); redoStack = []; }
function undo() {
  if (drawing) { cancelDrawing(); return; }
  if (!undoStack.length) return;
  redoStack.push(snapshot()); fig = JSON.parse(undoStack.pop()); afterLoad();
}
function redo() { if (!redoStack.length) return; undoStack.push(snapshot()); fig = JSON.parse(redoStack.pop()); afterLoad(); }
function afterLoad() { idx(); sel = sel.filter(function (id) { return BY[id]; }); renderStage(); buildPanel(); }
function updateUndoBtns() { $('#bUndo').disabled = !undoStack.length && !drawing; $('#bRedo').disabled = !redoStack.length; }
function loadStore() {
  try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') store = s; } catch (e) { }
  if (!store.saved) store.saved = [];
  if (store.ui) { ui.bg = store.ui.bg || ui.bg; ui.scale = store.ui.scale || ui.scale; ui.unit = store.ui.unit || 'all'; ui.cat = store.ui.cat == null ? 'lines' : store.ui.cat; ui.open = store.ui.open || {}; }
  fig = store.cur && store.cur.items ? store.cur : blankFig();
  var b = blankSet(); for (var k in b) if (!(k in fig.set)) fig.set[k] = b[k];
}
function saveStore() {
  store.cur = fig; store.ui = { bg: ui.bg, scale: ui.scale, unit: ui.unit, cat: ui.cat, open: ui.open };
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { toast('Could not save in this browser (storage full or blocked).'); }
}
function scheduleSave() { clearTimeout(scheduleSave.t); scheduleSave.t = setTimeout(saveStore, 400); }

/* ---------------- coordinates, snapping, hit testing ---------------- */
function toWorld(e) {
  var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
  var m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 };
  var q = p.matrixTransform(m.inverse()); return { x: q.x, y: q.y };
}
function snapStep() { return fig.set.snap === 'whole' ? U : fig.set.snap === 'half' ? U / 2 : 0; }
function snapXY(p) { var s = snapStep(); return s ? { x: Math.round(p.x / s) * s, y: Math.round(p.y / s) * s } : { x: p.x, y: p.y }; }
function snapDeg(p, q) {
  var step = +fig.set.deg; if (!step || !q) return null;
  var a = Math.atan2(p.y - q.y, p.x - q.x), L = dist(p, q), s = snapStep() || 0;
  a = Math.round(a / DEG / step) * step * DEG;
  if (s) L = Math.max(s, Math.round(L / s) * s);
  return { x: q.x + L * Math.cos(a), y: q.y + L * Math.sin(a) };
}
function placeAt(w, anchor) { return snapDeg(w, anchor) || snapXY(w); }
function nearestPoint(w, exclude, skipHidden) {
  var best = null, bd = 12 / view.z;
  fig.items.forEach(function (it) {
    if (it.t !== 'pt' || it.id === exclude || !P[it.id] || (skipHidden && it.hidden)) return;
    var d = dist(P[it.id], w); if (d < bd) { bd = d; best = it.id; }
  });
  return best;
}
function nearestCircle(w) {
  var best = null, bd = 8 / view.z;
  fig.items.forEach(function (it) {
    if (it.t !== 'circ' || !P[it.c] || !P[it.p]) return;
    var d = Math.abs(dist(P[it.c], w) - dist(P[it.c], P[it.p])); if (d < bd) { bd = d; best = it.id; }
  });
  return best;
}
function getOrMakePt(w, anchor, opts) {
  opts = opts || {};
  var near = nearestPoint(w, null, true); if (near) return near;
  if (!opts.noCircle) {
    var ci = nearestCircle(w);
    if (ci) return mkPt(w.x, w.y, { on: ci, hidden: !!opts.hidden, label: opts.hidden ? '' : (fig.set.auto ? nextLabel() : '') });
  }
  var p = placeAt(w, anchor);
  return mkPt(p.x, p.y, opts.hidden ? { hidden: true, label: '' } : null);
}
function hitInfo(target) {
  if (!target || !target.closest) return null;
  var el = target.closest('[data-id]'); if (!el) return null;
  return { id: el.getAttribute('data-id'), part: target.getAttribute('data-part') || '' };
}
function freePointsOf(ids) {
  var out = {}, seen = {};
  function walk(id) {
    if (seen[id]) return; seen[id] = 1;
    var it = BY[id]; if (!it) return;
    if (it.t === 'pt') { if (!it.dep) out[id] = 1; return; }
    if (it.t === 'ang') return;
    refsOf(it).forEach(function (r) { if (BY[r] && BY[r].t === 'pt') walk(r); });
  }
  ids.forEach(walk);
  return Object.keys(out);
}
function boxItemsOf(ids) { return ids.filter(function (id) { var it = BY[id]; return it && 'x' in it && it.t !== 'pt'; }); }

/* ---------------- pointer handling ---------------- */
function onDown(e) {
  if (e.button === 2) return;
  svg.focus();
  var w = toWorld(e);
  try { svg.setPointerCapture(e.pointerId); } catch (er) { }
  if (e.button === 1 || tool === 'pan' || spaceDown) { drag = { type: 'pan', sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y }; e.preventDefault(); return; }
  if (tool === 'select') {
    var h = hitInfo(e.target);
    if (h && BY[h.id]) {
      if (e.shiftKey) {
        var i = sel.indexOf(h.id);
        if (i >= 0) { sel.splice(i, 1); renderStage(); buildPanel(); return; }
        sel.push(h.id);
      } else if (sel.indexOf(h.id) < 0) sel = [h.id];
      var it = BY[h.id];
      if (h.part === 'lab') { drag = { type: 'lab', id: h.id, w0: w, moved: false }; }
      else if (it.t === 'ang' && sel.length === 1) { drag = { type: 'angr', id: h.id, w0: w, r0: it.r, moved: false }; }
      else {
        var pts = freePointsOf(sel), boxes = boxItemsOf(sel), start = {};
        if (sel.some(function (id) { return BY[id].t === 'plane'; })) {
          pts = freePointsOf(fig.items.filter(function (x) { return x.t === 'pt'; }).map(function (x) { return x.id; }));
          boxes = boxItemsOf(fig.items.map(function (x) { return x.id; }));
        }
        pts.forEach(function (id) { start[id] = { x: BY[id].x, y: BY[id].y }; });
        boxes.forEach(function (id) { start[id] = { x: BY[id].x, y: BY[id].y }; });
        drag = { type: 'move', pts: pts, boxes: boxes, start: start, w0: w, moved: false, single: (it.t === 'pt' && sel.length === 1) ? h.id : null };
      }
      renderStage(); buildPanel();
    } else {
      if (!e.shiftKey) sel = [];
      drag = { type: 'box', w0: w, w1: w, add: e.shiftKey };
      renderStage(); buildPanel();
    }
    return;
  }
  toolClick(w, e);
}
function onMove(e) {
  var w = toWorld(e);
  if (drag) {
    if (drag.type === 'pan') { view.x = drag.vx - (e.clientX - drag.sx) / view.z; view.y = drag.vy - (e.clientY - drag.sy) / view.z; renderStage(); return; }
    var dx = w.x - drag.w0.x, dy = w.y - drag.w0.y;
    if (!drag.moved && Math.abs(dx) * view.z < 3 && Math.abs(dy) * view.z < 3) return;
    if (!drag.moved && drag.type !== 'box') { snap(); }
    drag.moved = true;
    if (drag.type === 'box') { drag.w1 = w; renderStage(); return; }
    if (drag.type === 'lab') { var it = BY[drag.id], p = P[drag.id]; it.lx = w.x - p.x; it.ly = w.y - p.y; renderStage(); return; }
    if (drag.type === 'angr') { var a = BY[drag.id], v = P[a.v]; a.r = Math.max(8, Math.min(120, Math.round(dist(w, v)))); renderStage(); return; }
    if (drag.type === 'move') {
      if (drag.single && drag.pts.length === 1) {
        var pid = drag.single, adj = adjacency(), anc = (adj[pid] || [])[0], np = placeAt(w, anc ? P[anc] : null);
        if (BY[pid].on) np = w;
        BY[pid].x = np.x; BY[pid].y = np.y;
        showDragHint(pid, anc);
      } else {
        var s = snapStep(); if (s) { dx = Math.round(dx / s) * s; dy = Math.round(dy / s) * s; }
        drag.pts.forEach(function (id) { BY[id].x = drag.start[id].x + dx; BY[id].y = drag.start[id].y + dy; });
        drag.boxes.forEach(function (id) { BY[id].x = drag.start[id].x + dx; BY[id].y = drag.start[id].y + dy; });
      }
      renderStage();
    }
    return;
  }
  if (drawing) {
    var last = drawing.pts.length ? P[drawing.pts[drawing.pts.length - 1]] : null;
    var near = nearestPoint(w);
    drawing.cur = near ? P[near] : (drawing.tool === 'rpoly' && drawing.center ? snapDeg(w, drawing.center) || snapXY(w) : placeAt(w, last));
    if ((drawing.tool === 'arc' || drawing.tool === 'sector') && drawing.pts.length === 2) drawing.cur = w;
    renderStage();
    if (last && drawing.cur) setHintLive('Length ' + fmt(dist(last, drawing.cur) / U) + ' · direction ' + fmt(dirDeg(last, drawing.cur), 0) + '°');
  }
}
function dirDeg(p, q) { var a = Math.atan2(-(q.y - p.y), q.x - p.x) / DEG; if (a < 0) a += 360; return a; }
function showDragHint(pid, anc) {
  var p = P[pid], m = toMath(p), s = '(' + fmt(m.x, 2) + ', ' + fmt(m.y, 2) + ')';
  if (anc && P[anc]) s += ' · length ' + fmt(dist(P[anc], p) / U) + ' from ' + (BY[anc].label || 'its neighbor');
  setHintLive(s);
}
function onUp(e) {
  if (!drag) return;
  var d = drag; drag = null;
  if (d.type === 'box') {
    var a = d.w0, b = d.w1, x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y);
    if (x1 - x0 > 3 || y1 - y0 > 3) {
      var inside = function (p) { return p && p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1; };
      fig.items.forEach(function (it) {
        var ok;
        if (it.t === 'pt') ok = inside(P[it.id]) && !it.hidden;
        else if ('x' in it) ok = inside(it);
        else { var rs = refsOf(it).filter(function (r) { return BY[r] && BY[r].t === 'pt'; }); ok = rs.length && rs.every(function (r) { return inside(P[r]); }); }
        if (ok && sel.indexOf(it.id) < 0) sel.push(it.id);
      });
    }
  }
  setHint(); renderStage(); buildPanel();
}
function onWheel(e) {
  e.preventDefault();
  if (e.ctrlKey || e.metaKey) {
    var f = Math.exp(-e.deltaY * 0.01); zoomAt(e.clientX, e.clientY, view.z * f);
  } else { view.x += e.deltaX / view.z; view.y += e.deltaY / view.z; renderStage(); }
}
function zoomAt(cx, cy, nz) {
  nz = Math.max(0.25, Math.min(6, nz));
  var r = stagewrap.getBoundingClientRect(), sx = cx - r.left, sy = cy - r.top;
  var wx = view.x + sx / view.z, wy = view.y + sy / view.z;
  view.z = nz; view.x = wx - sx / nz; view.y = wy - sy / nz; renderStage();
}
function zoomBy(f) { var r = stagewrap.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, view.z * f); }
function fitView() {
  var gg = svg.querySelector('#figg'), bb = null;
  try { bb = gg.getBBox(); } catch (e) { }
  var s = stageSize();
  if (!bb || bb.width < 1) { view.z = 1; view.x = -s.w / 2; view.y = -s.h / 2; renderStage(); return; }
  var z = Math.min((s.w - 80) / bb.width, (s.h - 110) / bb.height, 2.2); z = Math.max(0.3, z);
  view.z = z; view.x = bb.x + bb.width / 2 - s.w / 2 / z; view.y = bb.y + bb.height / 2 - (s.h - 50) / 2 / z; renderStage();
}
function viewCenter() { var s = stageSize(); return snapXY({ x: view.x + s.w / 2 / view.z, y: view.y + (s.h - 50) / 2 / view.z }); }

/* ---------------- drawing tools ---------------- */
var TOOLS = [
  { g: 'Edit', id: 'select', n: 'Select', key: 'v', hint: 'Click to select. Drag to move. Shift-click or drag a box to pick several. Drag a letter to move its label.' },
  { g: 'Edit', id: 'pan', n: 'Pan', key: 'h', hint: 'Drag to move around the page. (You can also hold the space bar, or scroll.)' },
  { g: 'Draw', id: 'point', n: 'Point', key: 'p', hint: 'Click to place a point. Click on a circle to put the point on it.' },
  { g: 'Draw', id: 'seg', n: 'Segment', key: 's', hint: 'Click two places (or two points) for a segment.' },
  { g: 'Draw', id: 'ray', n: 'Ray', key: 'r', hint: 'Click the starting point, then a point it goes through.' },
  { g: 'Draw', id: 'line', n: 'Line', key: 'l', hint: 'Click two points the line goes through.' },
  { g: 'Draw', id: 'vec', n: 'Arrow', hint: 'Click the start, then the tip (vectors, translations, number line rays).' },
  { g: 'Draw', id: 'poly', n: 'Polygon', key: 'g', hint: 'Click each corner. Click the first corner again (or press Enter) to finish.' },
  { g: 'Draw', id: 'rpoly', n: 'Regular polygon', hint: 'Click the center, then a corner.' },
  { g: 'Draw', id: 'circ', n: 'Circle', key: 'c', hint: 'Click the center, then a point on the circle.' },
  { g: 'Draw', id: 'chord', n: 'Chord', hint: 'Click two places on a circle.' },
  { g: 'Draw', id: 'secant', n: 'Secant', hint: 'Click two places on a circle; the line keeps going.' },
  { g: 'Draw', id: 'arc', n: 'Arc', hint: 'Click the center, the start of the arc, then the end (counterclockwise is the short way).' },
  { g: 'Draw', id: 'sector', n: 'Sector', hint: 'Click the center, the start, then the end. Shading is in the panel.' },
  { g: 'Draw', id: 'ang', n: 'Angle', key: 'a', hint: 'Click a point on one side, then the corner, then a point on the other side. Missing sides are drawn for you.' },
  { g: 'Draw', id: 'comp', n: 'Compass arc', hint: 'Click the compass point (center), then where the pencil swings.' },
  { g: 'Draw', id: 'txt', n: 'Text', key: 't', hint: 'Click where the words should go.' }
];
var ICONS = {
  select: '<path d="M5 3l13 8-6 1.5L9 19z" fill="currentColor"/>',
  pan: '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3" stroke="currentColor" stroke-width="1.8" fill="none"/>',
  point: '<circle cx="12" cy="12" r="4" fill="currentColor"/>',
  seg: '<path d="M4 18L20 6" stroke="currentColor" stroke-width="2"/><circle cx="4" cy="18" r="2.5" fill="currentColor"/><circle cx="20" cy="6" r="2.5" fill="currentColor"/>',
  ray: '<path d="M4 18L19 7" stroke="currentColor" stroke-width="2"/><circle cx="4" cy="18" r="2.5" fill="currentColor"/><path d="M21 5l-6 1 3 4z" fill="currentColor"/>',
  line: '<path d="M5 17L19 7" stroke="currentColor" stroke-width="2"/><path d="M21 5l-6 1 3 4zM3 19l6-1-3-4z" fill="currentColor"/>',
  vec: '<path d="M4 18L18 8" stroke="currentColor" stroke-width="2"/><path d="M21 5l-7 1.5 3.5 4z" fill="currentColor"/>',
  poly: '<path d="M4 18L7 6l9-2 4 9-7 6z" stroke="currentColor" stroke-width="2" fill="none"/>',
  rpoly: '<path d="M12 3l8 6-3 10H7L4 9z" stroke="currentColor" stroke-width="2" fill="none"/>',
  circ: '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>',
  chord: '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.5" fill="none" opacity=".6"/><path d="M5 15L18 7" stroke="currentColor" stroke-width="2.2"/>',
  secant: '<circle cx="12" cy="12" r="7" stroke="currentColor" stroke-width="1.5" fill="none" opacity=".6"/><path d="M2 18L22 6" stroke="currentColor" stroke-width="2.2"/>',
  arc: '<path d="M4 16A9 9 0 0 1 20 16" stroke="currentColor" stroke-width="2.4" fill="none"/>',
  sector: '<path d="M12 18L4 10A10 10 0 0 1 20 10Z" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity=".3"/>',
  ang: '<path d="M4 19H20M4 19L15 5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M11 19A7 7 0 0 0 8.4 13.5" stroke="currentColor" stroke-width="2" fill="none"/>',
  comp: '<path d="M12 3L6 20M12 3l6 17" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M3 14a10 10 0 0 0 18 0" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2" fill="none"/>',
  txt: '<path d="M5 6h14M12 6v13" stroke="currentColor" stroke-width="2.4"/>',
  tri: '<path d="M3 19L12 5l9 14z" stroke="currentColor" stroke-width="2" fill="none"/>',
  quad: '<path d="M6 18L4 7h14l2 11z" stroke="currentColor" stroke-width="2" fill="none"/>',
  plane: '<path d="M12 3v18M3 12h18" stroke="currentColor" stroke-width="2"/><path d="M7 3v18M17 3v18M3 7h18M3 17h18" stroke="currentColor" stroke-width=".8" opacity=".6"/>',
  nline: '<path d="M3 12h18M6 9v6M10 9v6M14 9v6M18 9v6" stroke="currentColor" stroke-width="1.8"/>',
  solid: '<path d="M4 9h11v11H4zM4 9l5-5h11l-5 5M20 4v11l-5 5" stroke="currentColor" stroke-width="1.8" fill="none"/>',
  net: '<path d="M8 3h5v5H8zM3 8h5v5H3zM8 8h5v5H8zM13 8h5v5h-5zM18 8h3v5h-3M8 13h5v5H8z" stroke="currentColor" stroke-width="1.6" fill="none"/>',
  build: '<path d="M4 20L20 4M12 4v16M4 12h16" stroke="currentColor" stroke-width="1.6" fill="none"/>',
  pic: '<rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="9" cy="10" r="1.8" fill="currentColor"/><path d="M4 18l5-5 3 3 3-4 5 6" stroke="currentColor" stroke-width="1.6" fill="none"/>',
  xf: '<path d="M4 18l4-9 4 9zM20 18l-4-9-4 9" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M12 3v18" stroke="currentColor" stroke-dasharray="2 2"/>'
};
function icon(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[k] || '') + '</svg>'; }
function setTool(t) {
  if (drawing) cancelDrawing();
  tool = t;
  Array.prototype.forEach.call(document.querySelectorAll('.tb[data-tool]'), function (b) { b.classList.toggle('on', b.getAttribute('data-tool') === t); b.setAttribute('aria-pressed', b.getAttribute('data-tool') === t ? 'true' : 'false'); });
  svg.setAttribute('class', t === 'select' ? 'select' : t === 'pan' ? 'pan' : '');
  setHint();
}
function toolDef(t) { for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].id === t) return TOOLS[i]; return null; }
function setHint(extra) {
  var d = toolDef(tool), h = d ? '<b>' + esc(d.n) + ':</b> ' + esc(d.hint) : '';
  if (tool === 'rpoly') h += ' <label>Sides <input type="number" id="rpN" min="3" max="20" value="' + ui.rpolyN + '"></label>';
  if (drawing && drawing.tool === 'poly' && drawing.pts.length >= 3) h += ' <button type="button" id="polyDone">Finish polygon</button>';
  if (extra) h += ' <span class="ro">' + esc(extra) + '</span>';
  hint.innerHTML = h;
  var n = $('#rpN'); if (n) n.addEventListener('input', function () { var v = parseInt(n.value, 10); if (v >= 3 && v <= 20) ui.rpolyN = v; });
  var b = $('#polyDone'); if (b) b.addEventListener('click', finishPoly);
}
function setHintLive(s) { var r = hint.querySelector('.ro'); if (r) r.textContent = s; else setHint(s); }
function rpolyPts(c, v, n) {
  var r = dist(c, v), a0 = Math.atan2(v.y - c.y, v.x - c.x), out = [];
  for (var i = 0; i < n; i++) out.push({ x: c.x + r * Math.cos(a0 - i * 2 * Math.PI / n), y: c.y + r * Math.sin(a0 - i * 2 * Math.PI / n) });
  return out;
}
function startDrawing(t) { snap(); drawing = { tool: t, pts: [], cur: null }; }
function cancelDrawing() {
  if (!drawing) return;
  var had = drawing.pts.length || drawing.center;
  drawing = null;
  if (had && undoStack.length) { fig = JSON.parse(undoStack.pop()); idx(); }
  else if (undoStack.length) undoStack.pop();
  setHint(); renderStage(); buildPanel();
}
function finishDrawing(newIds) {
  drawing = null;
  if (newIds) sel = newIds.slice();
  setHint(); renderStage(); buildPanel();
}
function toolClick(w, e) {
  var t = tool;
  if (!drawing) startDrawing(t);
  var last = drawing.pts.length ? P[drawing.pts[drawing.pts.length - 1]] : null, id;
  if (t === 'point') { id = getOrMakePt(w, null); finishDrawing([id]); return; }
  if (t === 'txt') {
    var p = snapXY(w), tid = addItem('txt', { x: p.x, y: p.y, text: 'Text' });
    finishDrawing([tid]); setTool('select');
    setTimeout(function () { var el = panel.querySelector('[data-k="text"]'); if (el) { el.focus(); el.select(); } }, 30);
    return;
  }
  if (t === 'rpoly') {
    if (!drawing.center) { drawing.center = snapXY(w); drawing.cur = drawing.center; renderStage(); return; }
    var v = snapDeg(w, drawing.center) || snapXY(w), vs = rpolyPts(drawing.center, v, ui.rpolyN), ids = [];
    if (dist(v, drawing.center) < 4) return;
    vs.forEach(function (q) { ids.push(mkPt(q.x, q.y)); });
    var pid = addItem('poly', { pts: ids, ticks: ids.map(function () { return 1; }) });
    finishDrawing([pid]); return;
  }
  if (t === 'arc' || t === 'sector') {
    if (drawing.pts.length === 2) {
      var c = P[drawing.pts[0]], a = P[drawing.pts[1]], r = dist(c, a), near = nearestPoint(w);
      if (near && Math.abs(dist(P[near], c) - r) < 2) id = near;
      else { var ang = Math.atan2(w.y - c.y, w.x - c.x); id = mkPt(c.x + r * Math.cos(ang), c.y + r * Math.sin(ang)); }
      var aid = addItem('arc', { c: drawing.pts[0], a: drawing.pts[1], b: id, mode: t === 'sector' ? 'sector' : 'arc', fill: t === 'sector' ? 'light' : 'none' });
      finishDrawing([aid]); return;
    }
    id = getOrMakePt(w, last, { noCircle: drawing.pts.length === 0 });
    drawing.pts.push(id); resolveAll(); renderStage(); return;
  }
  if (t === 'circ' || t === 'comp') {
    if (drawing.pts.length === 0) { id = getOrMakePt(w, null, { noCircle: true }); drawing.pts.push(id); resolveAll(); renderStage(); return; }
    var near2 = nearestPoint(w), pid2;
    if (near2 && near2 !== drawing.pts[0]) pid2 = near2;
    else { var q = placeAt(w, last); if (dist(q, last) < 4) return; pid2 = mkPt(q.x, q.y, { hidden: true, label: '' }); }
    var cid = t === 'circ' ? addItem('circ', { c: drawing.pts[0], p: pid2 }) : addItem('comp', { c: drawing.pts[0], p: pid2 });
    finishDrawing([cid]); return;
  }
  var needCircle = (t === 'chord' || t === 'secant');
  if (needCircle && !nearestCircle(w) && !nearestPoint(w)) { toast('Click on a circle (draw one first with the Circle tool).'); return; }
  id = getOrMakePt(w, last);
  if (t === 'poly') {
    if (drawing.pts.length >= 3 && id === drawing.pts[0]) { finishPoly(); return; }
    if (drawing.pts.length && id === drawing.pts[drawing.pts.length - 1]) { if (drawing.pts.length >= 3) finishPoly(); return; }
    drawing.pts.push(id); resolveAll(); setHint(); renderStage(); return;
  }
  if (drawing.pts.length && id === drawing.pts[drawing.pts.length - 1]) return;
  drawing.pts.push(id); resolveAll();
  if ((t === 'seg' || t === 'ray' || t === 'line' || t === 'vec' || t === 'chord' || t === 'secant') && drawing.pts.length === 2) {
    var kind = t === 'chord' ? 'seg' : t === 'secant' ? 'line' : t;
    var sid = addItem('seg', { a: drawing.pts[0], b: drawing.pts[1], kind: kind });
    finishDrawing([sid]); return;
  }
  if (t === 'ang' && drawing.pts.length === 3) {
    var A = P[drawing.pts[0]], V = P[drawing.pts[1]], B = P[drawing.pts[2]], m = angleAt(A, V, B);
    [drawing.pts[0], drawing.pts[2]].forEach(function (q) { if (!joined(drawing.pts[1], q)) addItem('seg', { a: drawing.pts[1], b: q, kind: 'ray' }); });
    var gid = addItem('ang', { a: drawing.pts[0], v: drawing.pts[1], b: drawing.pts[2], mark: Math.abs(m - 90) < 0.6 ? 'box' : 'arc' });
    finishDrawing([gid]); return;
  }
  renderStage();
}
/* is there already a side from point v through point q? (a segment, ray, line, or polygon edge) */
function joined(v, q) {
  var V = P[v], Q = P[q]; if (!V || !Q) return false;
  function onIt(X, A, B, kind) {
    var dx = B.x - A.x, dy = B.y - A.y, L = Math.sqrt(dx * dx + dy * dy); if (L < 1) return false;
    if (Math.abs((X.x - A.x) * dy - (X.y - A.y) * dx) / L > 2) return false;
    var t = ((X.x - A.x) * dx + (X.y - A.y) * dy) / (L * L);
    return kind === 'line' || (kind === 'ray' && t > -0.01) || (t > -0.01 && t < 1.01);
  }
  return fig.items.some(function (it) {
    if (it.t === 'seg' && P[it.a] && P[it.b]) {
      if (onIt(V, P[it.a], P[it.b], it.kind) && onIt(Q, P[it.a], P[it.b], it.kind)) return true;
      /* a piece that starts at v and points toward q (like AD when D is on AC) */
      if ((it.a === v || it.b === v) && onIt(Q, P[it.a], P[it.b], 'line')) { var o = P[it.a === v ? it.b : it.a]; return (o.x - V.x) * (Q.x - V.x) + (o.y - V.y) * (Q.y - V.y) > 0; }
      return false;
    }
    if (it.t === 'poly') { for (var i = 0; i < it.pts.length; i++) { var a = it.pts[i], b = it.pts[(i + 1) % it.pts.length]; if ((a === v && b === q) || (a === q && b === v)) return true; } }
    return false;
  });
}
function finishPoly() {
  if (!drawing || drawing.pts.length < 3) return;
  var pid = addItem('poly', { pts: drawing.pts.slice() });
  finishDrawing([pid]);
}

/* ---------------- add-a-shape presets ---------------- */
function placeShape(coords, labelsStart, polyProps, extra) {
  snap();
  var c = viewCenter(), ids = [];
  var cx = 0, cy = 0; coords.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= coords.length; cy /= coords.length;
  var rx = Math.round(cx * 2) / 2, ry = Math.round(cy * 2) / 2;
  coords.forEach(function (p) { ids.push(mkPt(c.x + (p[0] - rx) * U, c.y - (p[1] - ry) * U)); });
  var pp = { pts: ids }; if (polyProps) for (var k in polyProps) pp[k] = polyProps[k];
  var pid = addItem('poly', pp);
  if (extra) extra(ids, pid);
  resolveAll(); sel = [pid]; setTool('select'); renderStage(); buildPanel();
}
function corners(ids, box) { for (var i = 0; i < ids.length; i++) addItem('ang', { a: ids[(i + ids.length - 1) % ids.length], v: ids[i], b: ids[(i + 1) % ids.length], mark: box ? 'box' : 'arc' }); }
var SHAPES = {
  tri: [
    ['Right', function () { placeShape([[0, 0], [4, 0], [0, 3]], 0, null, function (ids) { addItem('ang', { a: ids[1], v: ids[0], b: ids[2], mark: 'box' }); }); }],
    ['Isosceles', function () { placeShape([[0, 0], [4, 0], [2, 3.5]], 0, { ticks: [0, 1, 1] }, function (ids) { addItem('ang', { a: ids[2], v: ids[0], b: ids[1] }); addItem('ang', { a: ids[0], v: ids[1], b: ids[2] }); }); }],
    ['Equilateral', function () { placeShape([[0, 0], [4, 0], [2, 2 * Math.sqrt(3)]], 0, { ticks: [1, 1, 1] }); }],
    ['Scalene', function () { placeShape([[0, 0], [5, 0], [1.5, 3]]); }],
    ['Obtuse', function () { placeShape([[0, 0], [5, 0], [-1.5, 2.5]]); }],
    ['Acute', function () { placeShape([[0, 0], [4.5, 0], [2.8, 3.2]]); }],
    ['30-60-90', function () { placeShape([[0, 0], [2 * Math.sqrt(3), 0], [0, 2]], 0, null, function (ids) { addItem('ang', { a: ids[1], v: ids[0], b: ids[2], mark: 'box' }); }); }],
    ['45-45-90', function () { placeShape([[0, 0], [3, 0], [0, 3]], 0, { ticks: [1, 0, 1] }, function (ids) { addItem('ang', { a: ids[1], v: ids[0], b: ids[2], mark: 'box' }); }); }]
  ],
  quad: [
    ['Square', function () { placeShape([[0, 0], [4, 0], [4, 4], [0, 4]], 0, { ticks: [1, 1, 1, 1] }, function (ids) { corners(ids, true); }); }],
    ['Rectangle', function () { placeShape([[0, 0], [5, 0], [5, 3], [0, 3]], 0, null, function (ids) { corners(ids, true); }); }],
    ['Parallelogram', function () { placeShape([[0, 0], [5, 0], [6.5, 3], [1.5, 3]], 0, { par: [1, 2, 1, 2] }); }],
    ['Rhombus', function () { placeShape([[0, 0], [4, 0], [6.4, 3.2], [2.4, 3.2]], 0, { ticks: [1, 1, 1, 1] }); }],
    ['Trapezoid', function () { placeShape([[0, 0], [6, 0], [4.5, 3], [1, 3]], 0, { par: [1, 0, 1, 0] }); }],
    ['Isosceles trapezoid', function () { placeShape([[0, 0], [6, 0], [4.5, 3], [1.5, 3]], 0, { par: [1, 0, 1, 0], ticks: [0, 1, 0, 1] }); }],
    ['Kite', function () { placeShape([[0, 0], [2, 1.5], [0, 5], [-2, 1.5]], 0, { ticks: [1, 2, 2, 1] }); }],
    ['Any 4 sides', function () { placeShape([[0, 0], [5, 0.5], [4, 3.5], [0.5, 3]]); }]
  ],
  solid: [['Rectangular prism', 'prism'], ['Cube', 'cube'], ['Triangular prism', 'triprism'], ['Cylinder', 'cylinder'], ['Cone', 'cone'], ['Pyramid', 'pyramid'], ['Sphere', 'sphere']],
  net: [['Cube net', 'cube'], ['Rectangular prism net', 'rect']]
};
var SOLID_DEF = {
  prism: { w: 4, h: 2.5, d: 3, l1: 'l', l2: 'w', l3: 'h' }, cube: { w: 3, h: 3, d: 3, l1: 's', l2: '', l3: '' },
  triprism: { w: 4, h: 3, d: 4, l1: 'b', l2: 'l', l3: 'h' }, cylinder: { w: 1.5, h: 3.5, d: 0, l1: 'r', l2: 'h', l3: '' },
  cone: { w: 1.6, h: 3.5, d: 0, l1: 'r', l2: 'h', l3: '' }, pyramid: { w: 3.5, h: 3.5, d: 3, l1: 'b', l2: 'h', l3: '' },
  sphere: { w: 2, h: 0, d: 0, l1: 'r', l2: '', l3: '' }
};
var SOLID_LABELS = { prism: ['Length', 'Width', 'Height'], cube: ['Side', '', ''], triprism: ['Base', 'Length', 'Height'], cylinder: ['Radius', 'Height', ''], cone: ['Radius', 'Height', 'Slant'], pyramid: ['Base', 'Height', 'Slant'], sphere: ['Radius', '', ''] };
function addSolid(kind) {
  snap(); var c = viewCenter(), d = SOLID_DEF[kind], props = { kind: kind, x: c.x, y: c.y };
  for (var k in d) props[k] = d[k];
  if (kind === 'prism' || kind === 'cube' || kind === 'triprism') { props.x = c.x - d.w * U / 2; props.y = c.y + d.h * U / 2; }
  if (kind === 'cylinder' || kind === 'cone' || kind === 'pyramid') props.y = c.y + d.h * U / 2;
  var id = addItem('solid', props); sel = [id]; setTool('select'); renderStage(); buildPanel();
}
function addNet(kind) {
  snap(); var c = viewCenter();
  var id = addItem('net', { kind: kind, x: c.x - (kind === 'cube' ? 4 : 7) * U, y: c.y - (kind === 'cube' ? 3 : 3.5) * U });
  sel = [id]; setTool('select'); renderStage(); buildPanel();
}
function addPlane() {
  snap(); var c = viewCenter(); var id = addItem('plane', { x: Math.round(c.x / U) * U, y: Math.round(c.y / U) * U });
  fig.items.splice(fig.items.length - 1, 1); fig.items.unshift(BY[id]);
  sel = [id]; setTool('select'); renderStage(); buildPanel(); toast('Coordinate plane added. Points snap to whole numbers when Snap is on.');
}
function addNline() { snap(); var c = viewCenter(); var id = addItem('nline', { x: Math.round(c.x / U) * U, y: c.y }); sel = [id]; setTool('select'); renderStage(); buildPanel(); }
function openMenu(kind, btn) {
  var pop = $('#pop'), h = '';
  if (kind === 'plane') { closePop(); addPlane(); return; }
  if (kind === 'nline') { closePop(); addNline(); return; }
  (SHAPES[kind] || []).forEach(function (s, i) { h += '<button type="button" data-i="' + i + '">' + esc(s[0]) + '</button>'; });
  pop.className = 'pop'; pop.removeAttribute('data-for'); pop.innerHTML = h; pop.hidden = false;
  var r = btn.getBoundingClientRect();
  pop.style.left = (r.right + 6) + 'px'; pop.style.top = Math.max(8, Math.min(window.innerHeight - pop.offsetHeight - 8, r.top)) + 'px';
  pop.onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var s = SHAPES[kind][+b.getAttribute('data-i')]; closePop();
    if (kind === 'solid') addSolid(s[1]); else if (kind === 'net') addNet(s[1]); else s[1]();
  };
  var f = pop.querySelector('button'); if (f) f.focus();
}
function openDl(btn) {
  var pop = $('#pop');
  if (!pop.hidden && pop.getAttribute('data-for') === 'dl') { closePop(); return; }
  function draw(step) {
    var h;
    if (step === 'png') {
      h = '<p class="phead">PNG picture: how sharp?</p>';
      [[1, 'Normal', 'slides'], [2, 'Sharp', 'printed tests'], [3, 'Extra sharp', 'posters']].forEach(function (o) { h += '<button type="button" data-png="' + o[0] + '"' + (ui.scale === o[0] ? ' class="on"' : '') + '>' + o[1] + '<small>' + o[2] + '</small></button>'; });
      h += '<button type="button" class="back" data-dl="back">← Back</button>';
    } else {
      h = '<button type="button" data-dl="png">PNG picture<small>See-through. Works everywhere.</small></button><button type="button" data-dl="svg">SVG drawing<small>Stays crisp at any size (Word, Slides).</small></button>';
    }
    pop.innerHTML = h; var f = pop.querySelector('button'); if (f) f.focus();
  }
  pop.className = 'pop dl'; pop.setAttribute('data-for', 'dl'); pop.hidden = false; draw('');
  var r = btn.getBoundingClientRect();
  pop.style.left = Math.max(8, Math.min(window.innerWidth - 268, r.right - 260)) + 'px'; pop.style.top = (r.bottom + 6) + 'px';
  pop.onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var d = b.getAttribute('data-dl');
    if (d === 'png') draw('png'); else if (d === 'back') draw('');
    else if (d === 'svg') { closePop(); doSVG(); }
    else if (b.getAttribute('data-png')) { ui.scale = +b.getAttribute('data-png'); saveStore(); closePop(); doPNG(); }
  };
}
function closePop() { var p = $('#pop'); p.className = 'pop'; p.removeAttribute('data-for'); $('#pop').hidden = true; }

/* ---------------- constructions ---------------- */
function selOf(t) { return sel.filter(function (id) { return BY[id] && BY[id].t === t; }); }
function vertexAndBase() {
  var pts = selOf('pt'), segs = selOf('seg'), polys = selOf('poly');
  if (pts.length >= 1 && segs.length >= 1) return { v: pts[0], a: BY[segs[0]].a, b: BY[segs[0]].b };
  if (pts.length === 3) return { v: pts[0], a: pts[1], b: pts[2] };
  if (polys.length && pts.length === 1) {
    var pp = BY[polys[0]].pts, i = pp.indexOf(pts[0]);
    if (i >= 0 && pp.length === 3) return { v: pts[0], a: pp[(i + 1) % 3], b: pp[(i + 2) % 3] };
  }
  return null;
}
function twoPts() {
  var segs = selOf('seg'), pts = selOf('pt');
  if (segs.length) return [BY[segs[0]].a, BY[segs[0]].b];
  if (pts.length >= 2) return [pts[0], pts[1]];
  return null;
}
function build(kind) {
  resolveAll();
  var tp, vb, out = [], m, q1, q2;
  if (kind === 'mid') {
    tp = twoPts(); if (!tp) return toast('Select a segment, or two points, first.');
    snap(); m = mkPt(0, 0, { dep: { t: 'mid', a: tp[0], b: tp[1] }, label: nextLabel('M') }); out = [m];
  } else if (kind === 'perpbis') {
    tp = twoPts(); if (!tp) return toast('Select a segment, or two points, first.');
    snap(); m = mkPt(0, 0, { dep: { t: 'mid', a: tp[0], b: tp[1] }, label: nextLabel('M') });
    var L = Math.max(2, dist(P[tp[0]], P[tp[1]]) / U * 0.6);
    q1 = mkPt(0, 0, { dep: { t: 'off', base: m, a: tp[0], b: tp[1], rot: -90, len: L }, hidden: true, label: '' });
    q2 = mkPt(0, 0, { dep: { t: 'off', base: m, a: tp[0], b: tp[1], rot: 90, len: L }, hidden: true, label: '' });
    out = [addItem('seg', { a: q1, b: q2, kind: 'line' }), addItem('ang', { a: tp[1], v: m, b: q1, mark: 'box' }), m];
  } else if (kind === 'anglebis') {
    var angs = selOf('ang'), a, v, b, pts = selOf('pt');
    if (angs.length) { a = BY[angs[0]].a; v = BY[angs[0]].v; b = BY[angs[0]].b; }
    else if (pts.length === 3) { a = pts[0]; v = pts[1]; b = pts[2]; }
    else return toast('Select an angle, or three points (side, vertex, side) in that order.');
    snap(); q1 = mkPt(0, 0, { dep: { t: 'bis', a: a, v: v, b: b, len: 4 }, hidden: true, label: '' });
    out = [addItem('seg', { a: v, b: q1, kind: 'ray' }), addItem('ang', { a: a, v: v, b: q1, arcs: 1, ticks: 1, r: 26 }), addItem('ang', { a: q1, v: v, b: b, arcs: 1, ticks: 1, r: 26 })];
  } else if (kind === 'alt' || kind === 'median') {
    vb = vertexAndBase(); if (!vb) return toast('Select the vertex point and the opposite side (or a triangle and one of its corners).');
    snap();
    if (kind === 'alt') {
      m = mkPt(0, 0, { dep: { t: 'foot', p: vb.v, a: vb.a, b: vb.b }, label: nextLabel('D') });
      resolveAll();
      var A = P[vb.a], B = P[vb.b], F = P[m], t = ((F.x - A.x) * (B.x - A.x) + (F.y - A.y) * (B.y - A.y)) / (dist(A, B) * dist(A, B) || 1);
      out = [addItem('seg', { a: vb.v, b: m, dash: 'dashed' }), addItem('ang', { a: vb.v, v: m, b: t < 0.5 ? vb.b : vb.a, mark: 'box' }), m];
      if (t < 0) out.push(addItem('seg', { a: vb.a, b: m, dash: 'dashed' }));
      if (t > 1) out.push(addItem('seg', { a: vb.b, b: m, dash: 'dashed' }));
    } else {
      m = mkPt(0, 0, { dep: { t: 'mid', a: vb.a, b: vb.b }, label: nextLabel('M') });
      out = [addItem('seg', { a: vb.v, b: m }), m];
    }
  } else if (kind === 'par' || kind === 'perp') {
    var segs = selOf('seg'), pp = selOf('pt'), base, ln;
    if (segs.length && pp.length) { ln = [BY[segs[0]].a, BY[segs[0]].b]; base = pp[0]; }
    else if (pp.length === 3) { ln = [pp[1], pp[2]]; base = pp[0]; }
    else return toast('Select a point and a segment or line (or a point, then two points on the line).');
    snap();
    if (kind === 'par') {
      q1 = mkPt(0, 0, { dep: { t: 'off', base: base, a: ln[0], b: ln[1], rot: 0, len: 3 }, hidden: true, label: '' });
      q2 = mkPt(0, 0, { dep: { t: 'off', base: base, a: ln[0], b: ln[1], rot: 180, len: 3 }, hidden: true, label: '' });
      out = [addItem('seg', { a: q2, b: q1, kind: 'line' })];
    } else {
      var f = mkPt(0, 0, { dep: { t: 'foot', p: base, a: ln[0], b: ln[1] }, hidden: false, label: nextLabel() });
      q1 = mkPt(0, 0, { dep: { t: 'off', base: base, a: ln[0], b: ln[1], rot: -90, len: 1.5 }, hidden: true, label: '' });
      out = [addItem('seg', { a: f, b: q1, kind: 'line' }), addItem('ang', { a: ln[1], v: f, b: base, mark: 'box' }), f];
    }
  } else if (kind === 'int') {
    var pr = crossPair(); if (!pr) return toast(selOf('seg').length >= 2 ? 'Those two are parallel, so they never cross.' : 'Select two lines or segments first (click one, then Shift-click the other).');
    snap(); m = mkPt(0, 0, { dep: { t: 'int', a: pr[0].a, b: pr[0].b, c: pr[1].a, d: pr[1].b }, label: nextLabel() }); out = [m];
  } else if (kind === 'tangent') {
    var cs = selOf('circ'), p0 = selOf('pt');
    if (!cs.length || !p0.length) return toast('Select a circle and a point (on the circle, or outside it).');
    var ci = BY[cs[0]], P0 = P[p0[0]], rr = dist(P[ci.c], P[ci.p]), dd = dist(P[ci.c], P0);
    snap();
    if (Math.abs(dd - rr) < 3 || BY[p0[0]].on === ci.id) {
      q1 = mkPt(0, 0, { dep: { t: 'tan', c: ci.c, p: p0[0], s: 1, len: 2.5 }, hidden: true, label: '' });
      q2 = mkPt(0, 0, { dep: { t: 'tan', c: ci.c, p: p0[0], s: -1, len: 2.5 }, hidden: true, label: '' });
      out = [addItem('seg', { a: q2, b: q1, kind: 'line' }), addItem('seg', { a: ci.c, b: p0[0], dash: 'solid' }), addItem('ang', { a: ci.c, v: p0[0], b: q1, mark: 'box' })];
    } else if (dd > rr) {
      q1 = mkPt(0, 0, { dep: { t: 'tpt', circ: ci.id, q: p0[0], s: 1 }, label: nextLabel() });
      q2 = mkPt(0, 0, { dep: { t: 'tpt', circ: ci.id, q: p0[0], s: -1 }, label: nextLabel() });
      out = [addItem('seg', { a: p0[0], b: q1 }), addItem('seg', { a: p0[0], b: q2 }), q1, q2];
    } else { undoStack.pop(); return toast('That point is inside the circle, so there is no tangent through it.'); }
  }
  sel = out.slice(0, 1); setTool('select'); renderStage(); buildPanel();
}

/* ---------------- tool rail: unit picker, categories, live narrowing ---------------- */
var UNIT_OPTS = [
  ['all', 'All units'],
  ['1', 'Unit 1: Tools of Geometry'], ['2', 'Unit 2: Reasoning and Proof'], ['3', 'Unit 3: Parallel and Perpendicular Lines'],
  ['4', 'Unit 4: Transformations'], ['5', 'Unit 5: Congruent Triangles'], ['6', 'Unit 6: Relationships Within Triangles'],
  ['rt', 'Right triangles'], ['circ', 'Circles'], ['vol', 'Area and volume (3D)']
];
var UNIT_ITEMS = {
  '1': ['ray', 'line', 'ang', 'int', 'mid', 'comp', 'circ', 'perpbis', 'anglebis', 'plane', 'nline', 'poly', 'tri', 'quad'],
  '2': ['ray', 'line', 'ang', 'int', 'mid', 'anglebis', 'perp', 'par', 'tri', 'nline'],
  '3': ['ray', 'line', 'ang', 'int', 'par', 'perp', 'plane', 'comp'],
  '4': ['plane', 'tri', 'quad', 'poly', 'rpoly', 'line', 'vec', 'ang'],
  '5': ['tri', 'quad', 'poly', 'ang', 'mid', 'anglebis', 'alt', 'plane'],
  '6': ['tri', 'ang', 'int', 'perpbis', 'anglebis', 'median', 'alt', 'mid', 'circ', 'comp', 'plane'],
  'rt': ['tri', 'ang', 'poly', 'alt', 'plane'],
  'circ': ['circ', 'chord', 'secant', 'arc', 'sector', 'tangent', 'ang', 'tri', 'poly', 'rpoly'],
  'vol': ['solid', 'net', 'poly', 'rpoly', 'quad', 'tri', 'circ', 'sector']
};
/* which units each template fits, by template name */
var TPL_UNITS = {
  'Parallel lines and a transversal': ['3', '2'], 'Two triangles: congruence proof': ['5', '2'], 'Isosceles triangle': ['5'],
  'Right triangle a, b, c': ['rt'], 'Inscribed angle': ['circ'], 'Central angle and arc': ['circ'], 'Tangent to a circle': ['circ'],
  'Two chords that cross': ['circ'], 'Coordinate grid with a triangle': ['1', '3', '4', '5'], 'Reflection over the y-axis': ['4'],
  'Similar triangles': ['4', 'rt'], 'Exterior angle': ['5', '6'], 'Triangle midsegment': ['6'], '30°-60°-90° triangle': ['rt'],
  'Parallelogram with diagonals': ['5'], 'Cylinder with r and h': ['vol'], 'Rectangular prism': ['vol'], 'Cone': ['vol'],
  'Square pyramid': ['vol'], 'Sphere': ['vol'], 'Cube net': ['vol'], 'Rectangular prism net': ['vol'],
  'Number line inequality': ['1', '2'], 'Empty coordinate plane': ['1', '3', '4', '5'], 'Angle bisector': ['1', '6'], 'Vertical angles': ['1', '2', '3']
};
var BASICS = ['select', 'pan', 'point', 'seg', 'txt', 'ang'];
var MENUS = { tri: 'Triangle', quad: 'Quadrilateral', plane: 'Coordinate plane', nline: 'Number line', solid: '3D solid', net: 'Net' };
var BUILDS = {
  mid: ['Midpoint', 'a segment, or two points'], perpbis: ['Perpendicular bisector', 'a segment, or two points'],
  anglebis: ['Angle bisector', 'an angle, or 3 points'], alt: ['Altitude', 'a corner and the opposite side'],
  median: ['Median', 'a corner and the opposite side'], par: ['Parallel line', 'a point and a line'],
  perp: ['Perpendicular line', 'a point and a line'], tangent: ['Tangent', 'a circle and a point'],
  int: ['Where they cross', 'two lines or segments (Shift-click)']
};
var CATS = [
  { id: 'lines', n: 'Lines and angles', ic: 'line', items: ['ray', 'line', 'vec', 'ang', 'int', 'par', 'perp', 'anglebis', 'mid'] },
  { id: 'tri', n: 'Triangles', ic: 'tri', items: ['tri', 'poly', 'alt', 'median', 'perpbis', 'anglebis', 'mid'] },
  { id: 'poly', n: 'Polygons', ic: 'quad', items: ['quad', 'poly', 'rpoly'] },
  { id: 'graph', n: 'Graphs and number lines', ic: 'plane', items: ['plane', 'nline', 'vec'] },
  { id: 'circ', n: 'Circles', ic: 'circ', items: ['circ', 'chord', 'secant', 'arc', 'sector', 'tangent'] },
  { id: 'solid', n: '3D solids and nets', ic: 'solid', items: ['solid', 'net'] },
  { id: 'cons', n: 'Constructions', ic: 'comp', items: ['comp', 'mid', 'perpbis', 'anglebis', 'par', 'perp', 'alt', 'median', 'tangent', 'int'] }
];
function crossPair() {
  var segs = selOf('seg'); if (segs.length < 2) return null;
  var s1 = BY[segs[0]], s2 = BY[segs[1]], A = P[s1.a], B = P[s1.b], C = P[s2.a], D = P[s2.b];
  if (!A || !B || !C || !D) return null;
  var den = (B.x - A.x) * (D.y - C.y) - (B.y - A.y) * (D.x - C.x);
  if (Math.abs(den) < 1e-6 * dist(A, B) * dist(C, D)) return null;
  return [s1, s2];
}
function canBuild(k) {
  if (!sel.length) return false;
  var segs = selOf('seg'), pts = selOf('pt');
  if (k === 'mid' || k === 'perpbis') return !!twoPts();
  if (k === 'anglebis') return selOf('ang').length > 0 || pts.length === 3;
  if (k === 'alt' || k === 'median') return !!vertexAndBase();
  if (k === 'par' || k === 'perp') return (segs.length > 0 && pts.length > 0) || pts.length === 3;
  if (k === 'tangent') return selOf('circ').length > 0 && pts.length > 0;
  if (k === 'int') return crossPair() !== null;
  return false;
}
function unitHas(id) { return ui.unit === 'all' || (UNIT_ITEMS[ui.unit] || []).indexOf(id) >= 0; }
function tplFits(t) { return ui.unit === 'all' || (TPL_UNITS[t.n] || []).indexOf(ui.unit) >= 0; }
function railBtn(id, dim) {
  var t = toolDef(id);
  if (t) return '<button type="button" class="tb" data-tool="' + id + '" title="' + esc(t.n + (t.key ? ' (' + t.key.toUpperCase() + ')' : '')) + '">' + icon(id) + '<span>' + esc(t.n) + '</span></button>';
  if (MENUS[id]) return '<button type="button" class="tb" data-menu="' + id + '">' + icon(id) + '<span>' + MENUS[id] + '</span></button>';
  var b = BUILDS[id]; if (!b) return '';
  if (dim) return '<button type="button" class="tb need" data-build="' + id + '" title="First select ' + esc(b[1]) + '">' + icon('build') + '<span>' + b[0] + '</span><small>Select ' + esc(b[1]) + '</small></button>';
  return '<button type="button" class="tb go" data-build="' + id + '" title="Use what you selected">' + icon('build') + '<span>' + b[0] + '</span></button>';
}
var railSig = '';
function buildTools(force) {
  var ready = Object.keys(BUILDS).filter(function (k) { return unitHas(k) && canBuild(k); });
  var sig = ui.unit + '|' + ui.cat + '|' + ready.join(',') + '|' + (sel.length ? 1 : 0);
  if (!force && sig === railSig) return;
  railSig = sig;
  var h = '<h2>Basics</h2><div class="grid g3">';
  BASICS.forEach(function (id) { if (id === 'ang' && ui.unit === 'vol') return; h += railBtn(id); });
  h += '</div>';
  if (ready.length) {
    h += '<div class="ready"><h2>For what you selected</h2><div class="grid">';
    ready.forEach(function (k) { h += railBtn(k); });
    h += '</div></div>';
  }
  if (ui.unit !== 'all') {
    var tp = []; TEMPLATES.forEach(function (t, i) { if (tplFits(t)) tp.push(i); });
    if (tp.length) {
      h += '<details class="cat" data-cat="tpl"' + (ui.cat === 'tpl' ? ' open' : '') + '><summary>' + icon('build') + '<span>Ready-made figures</span><b>' + tp.length + '</b></summary><div class="tlist">';
      tp.forEach(function (i) { h += '<button type="button" data-tpl="' + i + '">' + esc(TEMPLATES[i].n) + '</button>'; });
      h += '</div></details>';
    }
  }
  h += '<details class="cat" data-cat="pics"' + (ui.cat === 'pics' ? ' open' : '') + '><summary>' + icon('pic') + '<span>Pictures</span><b>1</b></summary><div class="grid"><button type="button" class="tb" data-addpic="1">' + icon('pic') + '<span>Add a picture</span></button></div><p class="mute tip">Put a photo (yours or ours) behind your drawing, then draw and label on it.</p></details>';
  var shown = 0;
  CATS.forEach(function (c) {
    var items = c.items.filter(unitHas);
    if (!items.length) return;
    shown++;
    var now = items.filter(function (id) { return !BUILDS[id] || canBuild(id); }), later = items.filter(function (id) { return BUILDS[id] && !canBuild(id); });
    h += '<details class="cat" data-cat="' + c.id + '"' + (ui.cat === c.id ? ' open' : '') + '><summary>' + icon(c.ic) + '<span>' + esc(c.n) + '</span><b>' + items.length + '</b></summary>';
    if (now.length) { h += '<div class="grid">'; now.forEach(function (id) { h += railBtn(id); }); h += '</div>'; }
    if (later.length) {
      h += '<div class="later"><p>' + (now.length ? 'After you select something:' : 'Select part of your drawing first, then:') + '</p>';
      later.forEach(function (id) { h += '<button type="button" class="needchip" data-build="' + id + '" title="First select ' + esc(BUILDS[id][1]) + '">' + esc(BUILDS[id][0]) + '<small>' + esc(BUILDS[id][1]) + '</small></button>'; });
      h += '</div>';
    }
    if (c.id === 'poly' || c.id === 'tri' || c.id === 'graph') { if (unitHas('vec') || ui.unit === '4') h += '<p class="mute tip">To reflect, rotate, slide, or dilate: select a shape, then look on the right.</p>'; }
    h += '</details>';
  });
  if (ui.unit !== 'all') h += '<p class="mute unitnote">Showing only what ' + esc(unitName(ui.unit)) + ' needs. <button type="button" class="linkbtn" data-unit="all">Show every tool</button></p>';
  $('#tools').innerHTML = h;
  Array.prototype.forEach.call(document.querySelectorAll('#tools .tb[data-tool]'), function (b) { var on = b.getAttribute('data-tool') === tool; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
}
function unitName(u) { for (var i = 0; i < UNIT_OPTS.length; i++) if (UNIT_OPTS[i][0] === u) return UNIT_OPTS[i][0].length === 1 ? 'Unit ' + u : UNIT_OPTS[i][1]; return ''; }
function firstCat() {
  if (ui.unit !== 'all' && TEMPLATES.some(tplFits)) return 'tpl';
  for (var i = 0; i < CATS.length; i++) if (CATS[i].items.some(unitHas)) return CATS[i].id;
  return '';
}
function setUnit(u) {
  ui.unit = u; ui.cat = firstCat();
  var s = $('#unitSel'); if (s) s.value = u;
  saveStore(); buildTools(true); buildPanel();
}
function railToggle(e) {
  var d = e.target; if (!d.classList || !d.classList.contains('cat')) return;
  if (d.open) {
    ui.cat = d.getAttribute('data-cat');
    Array.prototype.forEach.call(document.querySelectorAll('#tools details.cat'), function (o) { if (o !== d && o.open) o.open = false; });
  } else if (ui.cat === d.getAttribute('data-cat')) ui.cat = '';
  railSig = ''; saveStore();
}


/* ---------------- pictures: draw and label on a photo or drawing ---------------- */
var PICS = [
  ['img/real/ladder-wall.jpg', 'Ladder against a wall'], ['img/real/wheelchair-ramp.jpg', 'Wheelchair ramp'], ['img/real/flagpole-person-shadow.jpg', 'Flagpole and shadows'],
  ['img/real/railroad-tracks.jpg', 'Railroad tracks'], ['img/real/street-intersection.jpg', 'Street crossing (from above)'], ['img/real/pizza-slice.jpg', 'Pizza slices'],
  ['img/real/rectangular-garden.jpg', 'Fenced garden'], ['img/real/cardboard-box.jpg', 'Cardboard box'], ['img/real/diamond-kite.jpg', 'Kite'], ['img/real/trapezoid-table.jpg', 'Table seen at an angle'],
  ['img/real/rectangular-table.jpg', 'Table from straight above'], ['img/real/railroad-tracks-overhead.jpg', 'Railroad tracks from above'], ['img/real/suspension-bridge.jpg', 'Suspension bridge'],
  ['img/real/building-cross-braces.jpg', 'Building with X braces'], ['img/real/honeycomb.jpg', 'Honeycomb'], ['img/real/spiral-seashell.jpg', 'Spiral seashell'],
  ['img/real/seashell-spiral-alt.jpg', 'Seashell (spiral facing you)'], ['img/real/bicycle-wheel.jpg', 'Bicycle wheel'], ['img/real/hexagonal-tiles.jpg', 'Hexagon floor tiles'],
  ['img/real/roof-truss.jpg', 'Roof truss'], ['img/real/railroad-tracks-perspective-alt.jpg', 'Railroad tracks (another view)'], ['img/real/rectangular-table-overhead.jpg', 'Table from above (another view)'],
  ['img/real/broken-tree.jpg', 'Broken tree'], ['img/real/flagpole-rope.jpg', 'Flagpole with a rope'], ['img/real/tree-person-shadow.jpg', 'Tree, person, and shadows'],
  ['img/real/ladder-wall-v2.jpg', 'Ladder against a wall (another view)'], ['img/real/flagpole-person-shadow-v2.jpg', 'Flagpole and shadows (another view)'], ['img/real/wheelchair-ramp-v2.jpg', 'Wheelchair ramp (another view)'],
  ['img/cartoon/pizza-slice.jpg', 'Cartoon: Pizza'], ['img/cartoon/cardboard-box.jpg', 'Cartoon: Cardboard box'], ['img/cartoon/rectangular-garden.jpg', 'Cartoon: Garden'], ['img/cartoon/street-intersection.jpg', 'Cartoon: Street crossing'], ['img/cartoon/railroad-tracks.jpg', 'Cartoon: Railroad tracks'], ['img/cartoon/wheelchair-ramp.jpg', 'Cartoon: Wheelchair ramp'], ['img/cartoon/flagpole-person-shadow.jpg', 'Cartoon: Flagpole and shadows'], ['img/cartoon/ladder-wall.jpg', 'Cartoon: Ladder against a wall'], ['img/cartoon/diamond-kite.jpg', 'Cartoon: Kite'], ['img/cartoon/bicycle-wheel.jpg', 'Cartoon: Bicycle wheel'], ['img/cartoon/broken-tree.jpg', 'Cartoon: Broken tree'], ['img/cartoon/ferris-wheel.jpg', 'Cartoon: Ferris wheel'], ['img/cartoon/running-track.jpg', 'Cartoon: Running track'], ['img/cartoon/soda-can.jpg', 'Cartoon: Soda can'], ['img/cartoon/telephone-pole-wire.jpg', 'Cartoon: Telephone pole and wire'], ['img/cartoon/triangular-tent.jpg', 'Cartoon: Tent'], ['img/cartoon/tree-person-shadow.jpg', 'Cartoon: Tree and shadows'], ['img/cartoon/ladder-wall-alternate.jpg', 'Cartoon: Ladder (another view)'], ['img/cartoon/flying-kite.jpg', 'Cartoon: Flying a kite'], ['img/cartoon/hot-air-balloon.jpg', 'Cartoon: Hot air balloon'], ['img/cartoon/pizza-single-slice.jpg', 'Cartoon: Pizza slice'], ['img/cartoon/swimming-pool-deck.jpg', 'Cartoon: Pool and deck'], ['img/cartoon/triangular-sign-brace.jpg', 'Cartoon: Sign with a brace'], ['img/cartoon/basketball-court.jpg', 'Cartoon: Basketball court'], ['img/cartoon/gazebo.jpg', 'Cartoon: Gazebo'], ['img/cartoon/intersecting-sidewalks.jpg', 'Cartoon: Crossing sidewalks'], ['img/cartoon/playground-swings.jpg', 'Cartoon: Swing set'], ['img/cartoon/roof-pitch.jpg', 'Cartoon: Peaked roof'], ['img/cartoon/staircase.jpg', 'Cartoon: Stairs'], ['img/cartoon/triangular-sail.jpg', 'Cartoon: Sailboat'], ['img/cartoon/truss-bridge.jpg', 'Cartoon: Truss bridge'], ['img/cartoon/whole-pizza.jpg', 'Cartoon: Whole pizza'], ['img/cartoon/barn.jpg', 'Cartoon: Barn'], ['img/cartoon/ferris-wheel-alt.jpg', 'Cartoon: Ferris wheel (another view)'], ['img/cartoon/grain-silo.jpg', 'Cartoon: Grain silo'], ['img/cartoon/lighthouse.jpg', 'Cartoon: Lighthouse'], ['img/cartoon/raised-garden-bed.jpg', 'Cartoon: Raised garden bed'], ['img/cartoon/roller-coaster.jpg', 'Cartoon: Roller coaster'], ['img/cartoon/satellite-dish.jpg', 'Cartoon: Satellite dish'], ['img/cartoon/swimming-pool-perspective.jpg', 'Cartoon: Swimming pool'], ['img/cartoon/water-slide.jpg', 'Cartoon: Water slide'], ['img/cartoon/suspension-bridge.jpg', 'Cartoon: Suspension bridge'], ['img/cartoon/cable-stayed-bridge.jpg', 'Cartoon: Bridge with one tower'], ['img/cartoon/diving-platform.jpg', 'Cartoon: Diving platform'], ['img/cartoon/dome-tent.jpg', 'Cartoon: Dome tent'], ['img/cartoon/greenhouse.jpg', 'Cartoon: Greenhouse'], ['img/cartoon/triangular-window.jpg', 'Cartoon: Triangle window'], ['img/cartoon/water-tower.jpg', 'Cartoon: Water tower'], ['img/cartoon/wheelchair-ramp-alt.jpg', 'Cartoon: Wooden ramp'], ['img/cartoon/windmill.jpg', 'Cartoon: Windmill'], ['img/cartoon/a-frame-cabin.jpg', 'Cartoon: A-frame cabin'], ['img/cartoon/bleachers.jpg', 'Cartoon: Bleachers'], ['img/cartoon/geodesic-dome.jpg', 'Cartoon: Dome'], ['img/cartoon/irrigation-truss.jpg', 'Cartoon: Farm sprinkler'], ['img/cartoon/rope-climbing-pyramid.jpg', 'Cartoon: Rope pyramid'], ['img/cartoon/seesaw.jpg', 'Cartoon: Seesaw'], ['img/cartoon/ski-lift.jpg', 'Cartoon: Ski lift'], ['img/cartoon/soccer-goal.jpg', 'Cartoon: Soccer goal'], ['img/cartoon/truck-loading-ramp.jpg', 'Cartoon: Truck ramp'], ['img/cartoon/rectangular-brick-building.jpg', 'Cartoon: Brick building'], ['img/cartoon/treehouse.jpg', 'Cartoon: Treehouse'], ['img/cartoon/water-slide-alternate.jpg', 'Cartoon: Water slide (another view)'], ['img/cartoon/grain-silo-alternate.jpg', 'Cartoon: Grain silo (another view)'], ['img/cartoon/horizontal-storage-tank.jpg', 'Cartoon: Storage tank'], ['img/cartoon/skateboard-quarterpipe.jpg', 'Cartoon: Skate ramp'], ['img/cartoon/two-flight-staircase.jpg', 'Cartoon: Two flights of stairs'], ['img/cartoon/traffic-cone.jpg', 'Cartoon: Traffic cone'], ['img/cartoon/stone-arch-bridge.jpg', 'Cartoon: Stone arch bridge'], ['img/cartoon/clock-face.jpg', 'Cartoon: Clock'], ['img/cartoon/open-scissors.jpg', 'Cartoon: Scissors'], ['img/cartoon/picture-frame.jpg', 'Cartoon: Picture frame'], ['img/cartoon/open-aquarium.jpg', 'Cartoon: Fish tank'], ['img/cartoon/round-table.jpg', 'Cartoon: Round table'], ['img/cartoon/basketball.jpg', 'Cartoon: Basketball'], ['img/cartoon/pyramid.jpg', 'Cartoon: Pyramid'], ['img/cartoon/gift-box.jpg', 'Cartoon: Gift box'], ['img/cartoon/ice-cream-cone.jpg', 'Cartoon: Ice cream cone'], ['img/cartoon/clock-face-alt.jpg', 'Cartoon: Clock on a brick wall'], ['img/cartoon/open-scissors-alt.jpg', 'Cartoon: Scissors (another view)'], ['img/cartoon/picture-frame-alt.jpg', 'Cartoon: Picture frame with a painting'], ['img/cartoon/aquarium-alt.jpg', 'Cartoon: Fish tank with a fish'], ['img/cartoon/round-table-alt.jpg', 'Cartoon: Round table (another view)'], ['img/cartoon/basketball-alt.jpg', 'Cartoon: Basketball (another view)'], ['img/cartoon/pyramid-alt.jpg', 'Cartoon: Pyramid (another view)'], ['img/cartoon/gift-box-alt.jpg', 'Cartoon: Gift box (another view)'], ['img/cartoon/ice-cream-cone-alt.jpg', 'Cartoon: Ice cream cone (another view)'], ['img/cartoon/trapezoid-table.jpg', 'Cartoon: Table at an angle'], ['img/cartoon/picnic-table.jpg', 'Cartoon: Picnic table'], ['img/cartoon/l-shaped-room.jpg', 'Cartoon: L-shaped room'], ['img/cartoon/diamond-tile-pattern.jpg', 'Cartoon: Diamond tiles'], ['img/cartoon/open-cardboard-net.jpg', 'Cartoon: Box pattern (net)'], ['img/cartoon/arched-window.jpg', 'Cartoon: Arched window'], ['img/cartoon/concentric-target.jpg', 'Cartoon: Target'], ['img/cartoon/circular-fountain.jpg', 'Cartoon: Fountain'], ['img/cartoon/scaled-photographs.jpg', 'Cartoon: Big and small photos'], ['img/cartoon/model-car.jpg', 'Cartoon: Car and model car'], ['img/cartoon/model-building.jpg', 'Cartoon: House and model house'], ['img/cartoon/folding-fan.jpg', 'Cartoon: Folding fan'], ['img/cartoon/airplane-observer.jpg', 'Cartoon: Watching an airplane'], ['img/cartoon/sprinkler.jpg', 'Cartoon: Lawn sprinkler'], ['img/cartoon/baseball-diamond.jpg', 'Cartoon: Baseball field'], ['img/cartoon/river-survey.jpg', 'Cartoon: Surveying a river'], ['img/cartoon/diagonal-intersection.jpg', 'Cartoon: Diagonal road'], ['img/cartoon/open-door.jpg', 'Cartoon: Open door'], ['img/cartoon/mirror-building-height.jpg', 'Cartoon: Mirror and building'], ['img/cartoon/lighthouse-boat.jpg', 'Cartoon: Lighthouse and boat'], ['img/cartoon/hexagonal-patio.jpg', 'Cartoon: Hexagon patio'], ['img/cartoon/triangular-garden.jpg', 'Cartoon: Triangle garden'], ['img/cartoon/circular-garden.jpg', 'Cartoon: Round garden'], ['img/cartoon/above-ground-pool.jpg', 'Cartoon: Round pool'], ['img/cartoon/television-screen.jpg', 'Cartoon: TV screen'], ['img/cartoon/soccer-field.jpg', 'Cartoon: Soccer field'], ['img/cartoon/square-tiles.jpg', 'Cartoon: Checkerboard tiles'], ['img/cartoon/flower-pot.jpg', 'Cartoon: Flower pot'], ['img/cartoon/capsule-container.jpg', 'Cartoon: Capsule tank'], ['img/cartoon/bicycle-frame.jpg', 'Cartoon: Bicycle frame'], ['img/cartoon/building-observer.jpg', 'Cartoon: Looking up at a building'], ['img/cartoon/garden-walkway.jpg', 'Cartoon: Garden walkway'], ['img/cartoon/honeycomb.jpg', 'Cartoon: Honeycomb'], ['img/cartoon/rectangle-shortcut.jpg', 'Cartoon: Lawn shortcut'], ['img/cartoon/camera-tripod.jpg', 'Cartoon: Camera tripod'], ['img/cartoon/stop-sign.jpg', 'Cartoon: Stop sign'], ['img/cartoon/rectangular-window.jpg', 'Cartoon: Window grid'], ['img/cartoon/circular-window.jpg', 'Cartoon: Round window'], ['img/cartoon/l-shaped-pool-steps.jpg', 'Cartoon: L-shaped pool in 3 steps'], ['img/cartoon/garden-walkway-steps.jpg', 'Cartoon: Garden walkway in 3 steps'], ['img/cartoon/ladder-wall-steps.jpg', 'Cartoon: Ladder and wall in 3 steps'], ['img/cartoon/lifeguard-tower.jpg', 'Cartoon: Lifeguard tower'], ['img/cartoon/circular-running-track.jpg', 'Cartoon: Running track'], ['img/cartoon/trapezoid-yard.jpg', 'Cartoon: Trapezoid yard'], ['img/cartoon/flagpole-rope.jpg', 'Cartoon: Flagpole and rope'], ['img/cartoon/ski-slope.jpg', 'Cartoon: Ski slope'], ['img/cartoon/rotating-windshield-wiper.jpg', 'Cartoon: Windshield wipers'], ['img/cartoon/floor-plan.jpg', 'Cartoon: Floor plan'], ['img/cartoon/nested-triangles.jpg', 'Cartoon: Nested triangles'], ['img/cartoon/building-person-shadow.jpg', 'Cartoon: Building and shadow'],
  ['img/cartoon/lifeguard-tower-alt.jpg', 'Cartoon: Lifeguard tower (another view)'], ['img/cartoon/ski-slope-alt.jpg', 'Cartoon: Ski slope (another view)'], ['img/cartoon/rotating-windshield-wiper-alt.jpg', 'Cartoon: Windshield wipers (another view)'], ['img/cartoon/floor-plan-alt.jpg', 'Cartoon: Floor plan and model house (another view)'], ['img/cartoon/nested-triangles-alt.jpg', 'Cartoon: Nested triangles (another view)'],
  ['img/plan/square-tabletop.jpg', 'Plan: Square tabletop'], ['img/plan/square-tabletop-bw.jpg', 'Plan: Square tabletop (black and white)'], ['img/plan/rectangular-tabletop.jpg', 'Plan: Rectangular tabletop'], ['img/plan/rectangular-tabletop-bw.jpg', 'Plan: Rectangular tabletop (black and white)'],
  ['img/plan/trapezoid-tabletop.jpg', 'Plan: Trapezoid tabletop'], ['img/plan/trapezoid-tabletop-bw.jpg', 'Plan: Trapezoid tabletop (black and white)'], ['img/plan/round-tabletop.jpg', 'Plan: Round tabletop'], ['img/plan/round-tabletop-bw.jpg', 'Plan: Round tabletop (black and white)'],
  ['img/plan/garden-walkway.jpg', 'Plan: Garden with a walkway'], ['img/plan/garden-walkway-bw.jpg', 'Plan: Garden with a walkway (black and white)'], ['img/plan/l-shaped-pool.jpg', 'Plan: L-shaped pool'], ['img/plan/l-shaped-pool-bw.jpg', 'Plan: L-shaped pool (black and white)'],
  ['img/plan/regular-hexagonal-patio.jpg', 'Plan: Hexagon patio'], ['img/plan/regular-hexagonal-patio-bw.jpg', 'Plan: Hexagon patio (black and white)'], ['img/plan/trapezoid-yard.jpg', 'Plan: Trapezoid yard'], ['img/plan/trapezoid-yard-bw.jpg', 'Plan: Trapezoid yard (black and white)'],
  ['img/plan/triangular-garden.jpg', 'Plan: Triangle garden'], ['img/plan/triangular-garden-bw.jpg', 'Plan: Triangle garden (black and white)'], ['img/plan/circular-fountain.jpg', 'Plan: Round fountain (two circles)'], ['img/plan/circular-fountain-bw.jpg', 'Plan: Round fountain (two circles) (black and white)'],
  ['img/plan/stadium-running-track.jpg', 'Plan: Running track'], ['img/plan/stadium-running-track-bw.jpg', 'Plan: Running track (black and white)'], ['img/plan/straight-ramp.jpg', 'Plan: Ramp (side view)'], ['img/plan/straight-ramp-bw.jpg', 'Plan: Ramp (side view) (black and white)'],
  ['img/plan/ladder-wall.jpg', 'Plan: Ladder and wall (side view)'], ['img/plan/ladder-wall-bw.jpg', 'Plan: Ladder and wall (side view) (black and white)'], ['img/plan/rectangular-prism-box.jpg', 'Plan: Box (rectangular prism)'], ['img/plan/rectangular-prism-box-bw.jpg', 'Plan: Box (rectangular prism) (black and white)'],
  ['img/plan/right-cylinder.jpg', 'Plan: Cylinder'], ['img/plan/right-cylinder-bw.jpg', 'Plan: Cylinder (black and white)'], ['img/plan/right-cone.jpg', 'Plan: Cone'], ['img/plan/right-cone-bw.jpg', 'Plan: Cone (black and white)'],
];
function openPics() {
  var h = '<p class="mute">Pick a picture to draw and label on, or use your own. It goes behind your drawing. Your own pictures stay in this browser; nothing is uploaded.</p>';
  h += '<div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px"><button type="button" class="k-btn k-primary" data-pic="upload">Use my own picture…</button></div>';
  h += '<h3 style="margin:6px 0 8px">Real-life photos</h3><div class="tgal">';
  PICS.forEach(function (p, i) { h += '<button type="button" class="tcard" data-pic="' + i + '"><span class="th"><img src="' + p[0] + '" alt="" style="max-width:100%;max-height:126px;object-fit:cover"></span>' + esc(p[1]) + '</button>'; });
  openModal('Add a picture', h + '</div>');
}
function shrinkImage(src, cb, keepPng) {
  var im = new Image();
  im.onload = function () {
    var max = 1400, k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    var ctx = c.getContext('2d'); ctx.drawImage(im, 0, 0, c.width, c.height);
    var url;
    try { url = keepPng ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.82); if (keepPng && url.length > 900000) url = c.toDataURL('image/jpeg', 0.82); }
    catch (e) { cb(null); return; }
    cb(url, c.height / c.width);
  };
  im.onerror = function () { cb(null); };
  im.src = src;
}
function placePic(url, ar, name) {
  if (!url) return toast('That picture could not be opened. Try a JPG or PNG.');
  snap();
  var s = stageSize(), wu = Math.max(4, Math.min(30, (s.w - 120) / view.z / U)), hu = wu * ar, maxH = (s.h - 140) / view.z / U;
  if (hu > maxH) wu = maxH / ar;
  var c = viewCenter(), id = addItem('pic', { img: url, ar: ar, w: Math.round(wu * 2) / 2, x: c.x, y: c.y, name: name || '' });
  fig.items.splice(fig.items.length - 1, 1); fig.items.unshift(BY[id]);
  if (!fig.name && name) fig.name = name;
  sel = [id]; closeModal(); setTool('select'); renderStage(); buildPanel();
  toast('Picture added. Size and fade it on the right, then lock it and start drawing.', 4200);
}
function picFromLibrary(i, fresh) {
  var p = PICS[i]; if (!p) return;
  shrinkImage(p[0], function (url, ar) {
    if (fresh) { snap(); var st = fig.set; fig = blankFig(); fig.set = st; fig.set.nts = false; sel = []; idx(); }
    placePic(url, ar, p[1]);
  });
}
function picUpload() {
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/' + '*';
  inp.onchange = function () {
    var f = inp.files && inp.files[0]; if (!f) return;
    if (!/^image\//.test(f.type)) return toast('Please pick a picture file (JPG or PNG).');
    var rd = new FileReader();
    rd.onload = function () { shrinkImage(rd.result, function (url, ar) { placePic(url, ar, f.name.replace(/\.[a-z0-9]+$/i, '')); }, /png|gif|webp/i.test(f.type)); };
    rd.readAsDataURL(f);
  };
  inp.click();
}

/* ---------------- transformations ---------------- */
function makeImage() {
  var xf = { k: ui.xf.k };
  if (xf.k === 'reflect') {
    if (/^seg:/.test(ui.xf.how)) { var s = BY[ui.xf.how.slice(4)]; if (!s) return toast('Pick a line to reflect over.'); xf.how = 'line'; xf.la = s.a; xf.lb = s.b; }
    else { xf.how = ui.xf.how; if (!planeItem()) return toast('Add a coordinate plane first, or reflect over a segment or line in your figure.'); }
  } else if (xf.k === 'rotate') { xf.deg = +ui.xf.deg || 0; if (ui.xf.c) xf.c = ui.xf.c; }
  else if (xf.k === 'translate') { xf.dx = +ui.xf.dx || 0; xf.dy = +ui.xf.dy || 0; }
  else if (xf.k === 'dilate') { xf.f = +ui.xf.f || 1; if (ui.xf.c) xf.c = ui.xf.c; }
  if ((xf.k === 'rotate' || xf.k === 'dilate') && !xf.c && !planeItem()) return toast('Pick a center point (or add a coordinate plane to use the origin).');
  var shapes = sel.filter(function (id) { var t = BY[id] && BY[id].t; return t === 'pt' || t === 'seg' || t === 'poly' || t === 'circ' || t === 'arc' || t === 'ang'; });
  if (!shapes.length) return toast('Select a shape first.');
  snap();
  var map = {};
  function img(pid) {
    if (map[pid]) return map[pid];
    var o = BY[pid];
    map[pid] = mkPt(0, 0, { dep: { t: 'xf', src: pid, xf: clone(xf) }, label: primeOf(o.label), hidden: !!o.hidden, style: o.style, showLabel: o.showLabel });
    return map[pid];
  }
  var out = [];
  shapes.forEach(function (id) {
    var it = BY[id];
    if (it.t === 'pt') { out.push(img(id)); return; }
    var c = clone(it); delete c.id; delete c.t;
    ['a', 'b', 'c', 'p', 'v'].forEach(function (k) { if (c[k] && BY[c[k]] && BY[c[k]].t === 'pt') c[k] = img(c[k]); });
    if (c.pts) c.pts = c.pts.map(img);
    out.push(addItem(it.t, c));
  });
  sel = out; renderStage(); buildPanel(); toast('Image made. It moves when you move the original.');
}

/* ---------------- edit commands ---------------- */
function deleteSel() {
  if (!sel.length) return;
  snap();
  var gone = {}, used = {};
  sel.forEach(function (id) { gone[id] = 1; });
  sel.forEach(function (id) { var it = BY[id]; if (it && it.t !== 'pt') refsOf(it).forEach(function (r) { used[r] = 1; }); });
  var changed = true;
  while (changed) {
    changed = false;
    fig.items.forEach(function (it) {
      if (gone[it.id]) return;
      var rs = refsOf(it);
      if (rs.some(function (r) { return gone[r]; })) { gone[it.id] = 1; changed = true; }
    });
  }
  fig.items = fig.items.filter(function (it) { return !gone[it.id]; });
  idx();
  var still = {}; fig.items.forEach(function (it) { refsOf(it).forEach(function (r) { still[r] = 1; }); });
  fig.items = fig.items.filter(function (it) { return !(it.t === 'pt' && used[it.id] && !still[it.id] && !sel.some(function (s) { return s === it.id; })); });
  sel = []; idx(); renderStage(); buildPanel();
}
function duplicateSel() {
  if (!sel.length) return;
  snap();
  var map = {}, out = [], off = U;
  var need = {}; sel.forEach(function (id) { need[id] = 1; var it = BY[id]; if (it && it.t !== 'pt') refsOf(it).forEach(function (r) { if (BY[r] && BY[r].t === 'pt') need[r] = 1; }); });
  fig.items.slice().forEach(function (it) {
    if (!need[it.id] || it.t !== 'pt') return;
    var c = clone(it); c.x = P[it.id].x + off; c.y = P[it.id].y + off; delete c.dep; delete c.on; c.label = it.label ? nextLabel() : '';
    delete c.id; delete c.t; map[it.id] = addItem('pt', c);
  });
  fig.items.slice().forEach(function (it) {
    if (!need[it.id] || it.t === 'pt') return;
    var c = clone(it); delete c.id; delete c.t;
    ['a', 'b', 'c', 'p', 'v'].forEach(function (k) { if (c[k] && map[c[k]]) c[k] = map[c[k]]; });
    if (c.pts) c.pts = c.pts.map(function (p) { return map[p] || p; });
    if ('x' in c && it.t !== 'pt') { c.x += off; c.y += off; }
    out.push(addItem(it.t, c));
  });
  sel.forEach(function (id) { if (BY[id] && BY[id].t === 'pt') out.push(map[id]); });
  sel = out.filter(Boolean); renderStage(); buildPanel();
}
function zorder(front) {
  if (!sel.length) return; snap();
  var picked = fig.items.filter(function (it) { return sel.indexOf(it.id) >= 0; }), rest = fig.items.filter(function (it) { return sel.indexOf(it.id) < 0; });
  fig.items = front ? rest.concat(picked) : picked.concat(rest); renderStage();
}
function nudge(dx, dy) {
  if (!sel.length) return;
  snap(); var pts = freePointsOf(sel), boxes = boxItemsOf(sel);
  pts.forEach(function (id) { BY[id].x += dx; BY[id].y += dy; });
  boxes.forEach(function (id) { BY[id].x += dx; BY[id].y += dy; });
  renderStage(); buildPanel();
}
function cornerArcs(pid) {
  var p = BY[pid]; snap();
  for (var i = 0; i < p.pts.length; i++) {
    var a = p.pts[(i + p.pts.length - 1) % p.pts.length], v = p.pts[i], b = p.pts[(i + 1) % p.pts.length];
    var m = angleAt(P[a], P[v], P[b]);
    addItem('ang', { a: a, v: v, b: b, mark: Math.abs(m - 90) < 0.6 ? 'box' : 'arc' });
  }
  renderStage(); buildPanel();
}

/* ---------------- exact measuring ---------------- */
function isFree(id) { var it = BY[id]; return it && it.t === 'pt' && !it.dep && !it.on; }
function setLen(a, b, L) {
  resolveAll(); var A = P[a], B = P[b]; if (!(L > 0)) return;
  var mover = isFree(b) ? b : isFree(a) ? a : null; if (!mover) return toast('Those points are built from other points, so they cannot move.');
  var fixed = mover === b ? A : B, mv = P[mover], u = unit(sub(mv, fixed)); snap();
  BY[mover].x = fixed.x + u.x * L * U; BY[mover].y = fixed.y + u.y * L * U;
  renderStage(); buildPanel();
}
function setAng(a, v, b, deg) {
  resolveAll(); var A = P[a], V = P[v], B = P[b]; if (!(deg > 0 && deg < 360)) return;
  var mover = isFree(b) ? b : isFree(a) ? a : null; if (!mover) return toast('Those points are built from other points, so they cannot move.');
  var other = mover === b ? A : B, M = P[mover];
  var ta = Math.atan2(other.y - V.y, other.x - V.x), d = normA(Math.atan2(M.y - V.y, M.x - V.x) - ta), sg = d >= 0 ? 1 : -1, r = dist(V, M);
  snap(); BY[mover].x = V.x + r * Math.cos(ta + sg * deg * DEG); BY[mover].y = V.y + r * Math.sin(ta + sg * deg * DEG);
  renderStage(); buildPanel();
}
function setRad(c, p, r) { setLen(c, p, r); }
function setXY(id, x, y) {
  if (!isFree(id)) return toast('This point is built from other points, so it cannot move by itself.');
  if (isNaN(x) || isNaN(y)) return;
  snap(); var w = fromMath({ x: x, y: y }); BY[id].x = w.x; BY[id].y = w.y; renderStage(); buildPanel();
}
function roVal(key) {
  var k = key.split(':');
  if (k[0] === 'len' && P[k[1]] && P[k[2]]) return fmt(dist(P[k[1]], P[k[2]]) / U, 2);
  if (k[0] === 'ang' && P[k[1]] && P[k[2]] && P[k[3]]) { var it = BY[k[4]], m = angleAt(P[k[1]], P[k[2]], P[k[3]]); if (it && it.reflex) m = 360 - m; return fmt(m, 1) + '°'; }
  if (k[0] === 'xy' && P[k[1]]) { var m2 = toMath(P[k[1]]); return '(' + fmt(m2.x, 2) + ', ' + fmt(m2.y, 2) + ')'; }
  if (k[0] === 'arc' && BY[k[1]]) { var ar = BY[k[1]]; if (!P[ar.c]) return ''; return fmt(Math.abs(arcGeom(P[ar.c], P[ar.a], P[ar.b], ar.major).d) / DEG, 1) + '°'; }
  if (k[0] === 'circ' && BY[k[1]]) { var ci = BY[k[1]], r = dist(P[ci.c], P[ci.p]) / U; return 'r = ' + fmt(r, 2) + ' · d = ' + fmt(2 * r, 2) + ' · C ≈ ' + fmt(2 * Math.PI * r, 2) + ' · A ≈ ' + fmt(Math.PI * r * r, 2); }
  if (k[0] === 'area' && BY[k[1]]) { var pts = BY[k[1]].pts.map(function (id) { return P[id]; }), A = 0, per = 0; for (var i = 0; i < pts.length; i++) { var p = pts[i], q = pts[(i + 1) % pts.length]; A += p.x * q.y - q.x * p.y; per += dist(p, q); } return 'Area ' + fmt(Math.abs(A) / 2 / U / U, 2) + ' · Perimeter ' + fmt(per / U, 2); }
  return '';
}
function updateReadouts() {
  if (!panel) return;
  Array.prototype.forEach.call(panel.querySelectorAll('[data-ro]'), function (el) { el.textContent = roVal(el.getAttribute('data-ro')); });
}

/* ---------------- properties panel ---------------- */
function segBtns(key, opts, cur, attr) {
  attr = attr || 'data-k';
  var h = '<div class="seg" role="group">';
  opts.forEach(function (o) { h += '<button type="button" ' + attr + '="' + key + '" data-v="' + esc(String(o[0])) + '" class="' + (String(cur) === String(o[0]) ? 'on' : '') + '" aria-pressed="' + (String(cur) === String(o[0])) + '">' + esc(o[1]) + '</button>'; });
  return h + '</div>';
}
function fRow(label, inner) { return '<div class="f"><label>' + label + '</label>' + inner + '</div>'; }
function inText(key, val, ph, attr) { return '<input type="text" ' + (attr || 'data-k') + '="' + key + '" value="' + esc(val) + '" placeholder="' + esc(ph || '') + '">'; }
function inNum(key, val, step, attr) { return '<input type="number" ' + (attr || 'data-k') + '="' + key + '" value="' + esc(val) + '" step="' + (step || 1) + '">'; }
function chk(key, val, label, attr) { return '<label class="chk"><input type="checkbox" ' + (attr || 'data-k') + '="' + key + '"' + (val ? ' checked' : '') + '> ' + label + '</label>'; }
function styleBlock(it) {
  var h = '<h3>Look</h3>';
  if (!fig.set.print) {
    h += '<div class="f"><label>Color</label><div class="sw">';
    COLORS.forEach(function (c) { h += '<button type="button" data-color="' + c + '" style="background:' + c + '" class="' + ((it.color || '') === c ? 'on' : '') + '" aria-label="Color ' + c + '"></button>'; });
    h += '</div></div>';
  }
  if (it.t !== 'pt' && it.t !== 'txt') {
    h += fRow('Thickness', segBtns('w', [[1.25, 'Thin'], ['', 'Normal'], [3, 'Thick'], [4.5, 'Bold']], it.w == null ? '' : it.w));
    if ('dash' in it) h += fRow('Line', segBtns('dash', [['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted']], it.dash));
  }
  return h;
}
function symPalette() {
  var h = '<h3>Math symbols</h3><p class="mute" style="margin:0 0 4px">Click in a text box, then a symbol.</p><div class="syms">';
  SYMS.forEach(function (s) { h += '<button type="button" data-sym="' + esc(s) + '" title="Insert ' + esc(s) + '">' + esc(s) + '</button>'; });
  return h + '</div>';
}
function lbl(id) { return BY[id] ? (BY[id].label || '•') : '?'; }
function setRow(kind, keyAttr, cur, unitTxt) {
  return '<div class="f"><label>Make it exactly</label><input type="number" step="any" data-set="' + keyAttr + '" value="' + esc(cur) + '"><span class="mute">' + unitTxt + '</span><button type="button" class="mini" data-setgo="' + keyAttr + '">Set</button></div>';
}
function xfBlock() {
  var x = ui.xf, h = '<h3>Make a transformed copy</h3>';
  h += fRow('Move', segBtns('k', [['reflect', 'Reflect'], ['rotate', 'Rotate'], ['translate', 'Slide'], ['dilate', 'Dilate']], x.k, 'data-xf'));
  var ptsOpts = '<option value="">' + (planeItem() ? 'Origin (0, 0)' : 'Pick a point') + '</option>';
  fig.items.forEach(function (it) { if (it.t === 'pt' && it.label) ptsOpts += '<option value="' + it.id + '"' + (x.c === it.id ? ' selected' : '') + '>Point ' + esc(it.label) + '</option>'; });
  if (x.k === 'reflect') {
    var o = '';
    if (planeItem()) [['x', 'x-axis'], ['y', 'y-axis'], ['yx', 'line y = x'], ['ynx', 'line y = −x']].forEach(function (a) { o += '<option value="' + a[0] + '"' + (x.how === a[0] ? ' selected' : '') + '>' + a[1] + '</option>'; });
    fig.items.forEach(function (it) { if (it.t === 'seg') o += '<option value="seg:' + it.id + '"' + (x.how === 'seg:' + it.id ? ' selected' : '') + '>Line through ' + esc(lbl(it.a) + lbl(it.b)) + '</option>'; });
    if (!o) o = '<option value="">Add a coordinate plane or a line first</option>';
    var vals = o.match(/value="[^"]*"/g) || [], ok = false;
    vals.forEach(function (vv) { if (vv === 'value="' + x.how + '"') ok = true; });
    if (!ok && vals.length) x.how = vals[0].slice(7, -1);
    h += fRow('Over', '<select data-xf="how">' + o + '</select>');
  } else if (x.k === 'rotate') {
    h += fRow('Degrees', inNum('deg', x.deg, 1, 'data-xf') + '<span class="mute">+ = counterclockwise</span>');
    h += fRow('Around', '<select data-xf="c">' + ptsOpts + '</select>');
  } else if (x.k === 'translate') {
    h += fRow('Right/left', inNum('dx', x.dx, 0.5, 'data-xf') + '<span class="mute">units (− = left)</span>');
    h += fRow('Up/down', inNum('dy', x.dy, 0.5, 'data-xf') + '<span class="mute">units (− = down)</span>');
  } else {
    h += fRow('Scale factor', inNum('f', x.f, 0.25, 'data-xf'));
    h += fRow('Center', '<select data-xf="c">' + ptsOpts + '</select>');
  }
  h += '<div class="btns"><button type="button" class="k-btn k-secondary" data-act="xf">Make the image (A → A′)</button></div>';
  return h;
}
function actionsBlock() {
  return '<div class="btns"><button type="button" class="k-btn k-secondary" data-act="dup">Duplicate</button><button type="button" class="k-btn k-secondary" data-act="del">Delete</button><button type="button" class="k-btn k-secondary" data-act="front">To front</button><button type="button" class="k-btn k-secondary" data-act="back">To back</button></div>';
}
function figSettings() {
  var s = fig.set, h = '<h2>Figure settings</h2><p class="mute">Nothing selected. Click part of your drawing to change just that part. These settings are for the whole picture.</p>';
  h += fRow('Name', inText('name', fig.name, 'Untitled figure', 'data-fig'));
  fig.items.forEach(function (it) { if (it.t === 'pic' && it.lock) h += '<div class="btns"><button type="button" class="k-btn k-secondary" data-unlock="' + it.id + '" title="' + esc(it.name || 'Picture') + '">Unlock the picture</button></div>'; });
  h += '<h3>Picture</h3>';
  h += fRow('Style', segBtns('print', [['true', 'Print (black)'], ['false', 'Color']], String(s.print), 'data-s'));
  h += fRow('Preview', segBtns('bg', [['check', 'Clear'], ['white', 'White'], ['dark', 'Dark']], ui.bg, 'data-ui'));
  h += '<p class="mute" style="margin:0 0 6px">The download is always see-through (transparent). Preview only changes what you see here.</p>';
  h += chk('nts', s.nts, 'Write “Not drawn to scale” under the figure', 'data-s');
  h += '<h3>Labels</h3>';
  h += fRow('Letters', segBtns('font', [['sans', 'Plain A'], ['serif', 'Textbook A']], s.font, 'data-s'));
  h += fRow('Label size', inNum('lsize', s.lsize, 1, 'data-s'));
  h += fRow('Lines', segBtns('lw', [[1.25, 'Thin'], [2, 'Normal'], [3, 'Thick']], s.lw, 'data-s'));
  h += chk('auto', s.auto, 'Name new points A, B, C… automatically', 'data-s');
  h += '<h3>Measuring</h3>';
  h += fRow('Decimals', segBtns('dec', [[0, '0'], [1, '0.1'], [2, '0.01']], s.dec, 'data-s'));
  h += fRow('Units word', inText('unit', s.unit, 'none, cm, in, ft…', 'data-s'));
  h += '<p class="mute" style="margin:0 0 6px">One grid square = 1 unit.</p>';
  h += '<h3>Snapping</h3>';
  h += fRow('Snap to grid', segBtns('snap', [['off', 'Off'], ['half', '½ unit'], ['whole', '1 unit']], s.snap, 'data-s'));
  if (ui.unit !== 'vol') h += fRow('Snap angles', segBtns('deg', [[0, 'Off'], [1, '1°'], [5, '5°'], [15, '15°']], s.deg, 'data-s'));
  h += chk('grid', s.grid, 'Show dot grid while editing (never in the picture)', 'data-s');
  h += '<h3>Keyboard</h3><p class="mute">Delete removes · Ctrl+Z undo · Ctrl+Shift+Z redo · Ctrl+D duplicate · arrow keys nudge · Esc stops drawing · V select · P point · S segment · L line · R ray · G polygon · C circle · A angle · T text</p>';
  return h;
}
function picPanel(it) {
  var h = '<h2>Picture' + (it.name ? ': ' + esc(it.name) : '') + '</h2><p class="mute">Draw and label on top of it with any tool. When it is where you want it, lock it so clicks go to your drawing.</p>';
  h += chk('lock', it.lock, 'Lock it in place');
  h += fRow('Size', '<input type="range" min="3" max="40" step="0.5" data-k="w" value="' + it.w + '" style="flex:1">');
  h += fRow('Fade', segBtns('op', [[1, 'None'], [0.7, 'Some'], [0.45, 'More'], [0.25, 'Faint']], it.op));
  h += '<p class="mute">Fading the picture makes your lines and letters easier to see.</p>';
  h += chk('halo', fig.set.halo !== false, 'White outline around letters (easier to read on a photo)', 'data-s');
  return h;
}
function ptPanel(it) {
  var h = '<h2>Point ' + esc(it.label || '') + '</h2>';
  h += fRow('Label', inText('label', it.label, 'A, B, A′…'));
  h += chk('showLabel', it.showLabel, 'Show the label');
  h += fRow('Dot', segBtns('style', [['dot', 'Filled'], ['open', 'Open'], ['none', 'Hidden']], it.hidden ? 'none' : it.style));
  if (planeItem()) h += chk('coords', it.coords, 'Show coordinates, like A(2, 3)');
  if (it.lx != null) h += '<div class="btns"><button type="button" class="mini" data-act="lauto">Put label back automatically</button></div>';
  h += '<h3>Exact position</h3><div class="meas"><div class="f"><label>Now at</label><span class="ro" data-ro="xy:' + it.id + '"></span></div>';
  if (isFree(it.id)) {
    var m = toMath(P[it.id]);
    h += '<div class="f"><label>Move to</label>x <input type="number" step="any" id="setX" value="' + fmt(m.x, 2) + '"> y <input type="number" step="any" id="setY" value="' + fmt(m.y, 2) + '"><button type="button" class="mini" data-act="setxy">Set</button></div>';
  } else h += '<p class="mute">' + (it.on ? 'This point rides on a circle; drag it around.' : 'This point is built from other points (purple ring). It moves when they move.') + '</p>';
  h += '</div>';
  return h;
}
function segPanel(it) {
  var names = { seg: 'Segment', ray: 'Ray', line: 'Line', vec: 'Arrow' };
  var h = '<h2>' + names[it.kind] + ' ' + esc(lbl(it.a) + lbl(it.b)) + '</h2>';
  h += fRow('Kind', segBtns('kind', [['seg', 'Segment'], ['ray', 'Ray'], ['line', 'Line'], ['vec', 'Arrow']], it.kind));
  h += '<h3>Marks</h3>';
  h += fRow('Tick marks', segBtns('ticks', [[0, 'None'], [1, '|'], [2, '||'], [3, '|||']], it.ticks));
  h += fRow('Parallel', segBtns('par', [[0, 'None'], [1, '>'], [2, '>>'], [3, '>>>']], it.par));
  if (it.ticks || it.par) h += fRow('Mark spot', '<input type="range" min="0.1" max="0.9" step="0.05" data-k="mpos" value="' + it.mpos + '" style="flex:1">');
  h += '<h3>Label on the side</h3>';
  h += chk('auto', it.auto, 'Show the length (updates when you drag)');
  if (!it.auto) h += fRow('Text', inText('label', it.label, 'x + 4, 12 cm, 2x…'));
  h += chk('flip', it.flip, 'Put the label on the other side');
  h += '<h3>Measure</h3><div class="meas"><div class="f"><label>Length</label><span class="ro" data-ro="len:' + it.a + ':' + it.b + '"></span><span class="mute">units</span></div>' + setRow('len', 'len:' + it.a + ':' + it.b, fmt(dist(P[it.a], P[it.b]) / U, 2), 'units') + '</div>';
  return h;
}
function polyPanel(it) {
  var n = it.pts.length, names = { 3: 'Triangle', 4: 'Quadrilateral', 5: 'Pentagon', 6: 'Hexagon', 7: 'Heptagon', 8: 'Octagon', 10: 'Decagon', 12: 'Dodecagon' };
  var nm = it.pts.map(lbl).join('');
  var h = '<h2>' + (names[n] || n + '-gon') + ' ' + esc(nm) + '</h2>';
  h += fRow('Shading', segBtns('fill', [['none', 'None'], ['light', 'Gray'], ['hatch', 'Lines']], it.fill));
  h += '<h3>Sides</h3>' + chk('auto', it.auto, 'Show every side length (updates when you drag)');
  h += '<table class="sides"><tr><td class="mute">Side</td><td class="mute">Ticks</td><td class="mute">∥</td><td class="mute">' + (it.auto ? 'Length' : 'Label') + '</td></tr>';
  for (var i = 0; i < n; i++) {
    var a = it.pts[i], b = it.pts[(i + 1) % n], o = '', o2 = '';
    for (var k = 0; k <= 3; k++) { o += '<option value="' + k + '"' + ((it.ticks[i] || 0) === k ? ' selected' : '') + '>' + (k ? new Array(k + 1).join('|') : '–') + '</option>'; o2 += '<option value="' + k + '"' + ((it.par[i] || 0) === k ? ' selected' : '') + '>' + (k ? new Array(k + 1).join('>') : '–') + '</option>'; }
    h += '<tr><td><b>' + esc(lbl(a) + lbl(b)) + '</b></td><td><select data-k="ticks.' + i + '" aria-label="Tick marks on ' + esc(lbl(a) + lbl(b)) + '">' + o + '</select></td><td><select data-k="par.' + i + '" aria-label="Parallel arrows on ' + esc(lbl(a) + lbl(b)) + '">' + o2 + '</select></td><td>' + (it.auto ? '<span class="ro" data-ro="len:' + a + ':' + b + '"></span>' : '<input type="text" data-k="labels.' + i + '" value="' + esc(it.labels[i] || '') + '" placeholder="' + fmt(dist(P[a], P[b]) / U) + '" aria-label="Label for ' + esc(lbl(a) + lbl(b)) + '">') + '</td></tr>';
  }
  h += '</table><div class="btns"><button type="button" class="mini" data-act="filllens">Type the lengths in as labels</button><button type="button" class="mini" data-act="corners">Add angle marks at every corner</button></div>';
  h += '<h3>Measure</h3><div class="meas">';
  for (i = 0; i < n; i++) {
    var A = it.pts[(i + n - 1) % n], V = it.pts[i], B = it.pts[(i + 1) % n];
    h += '<div class="f"><label>∠' + esc(lbl(V)) + '</label><span class="ro" data-ro="ang:' + A + ':' + V + ':' + B + '"></span></div>';
  }
  h += '<div class="f"><span class="ro" data-ro="area:' + it.id + '"></span></div>';
  var so = '', ao = '';
  for (i = 0; i < n; i++) { so += '<option value="' + i + '">' + esc(lbl(it.pts[i]) + lbl(it.pts[(i + 1) % n])) + '</option>'; ao += '<option value="' + i + '">∠' + esc(lbl(it.pts[i])) + '</option>'; }
  h += '<div class="f"><label>Side</label><select id="pSide">' + so + '</select><input type="number" step="any" id="pSideV" placeholder="5"><button type="button" class="mini" data-act="pside">Set</button></div>';
  h += '<div class="f"><label>Angle</label><select id="pAng">' + ao + '</select><input type="number" step="any" id="pAngV" placeholder="40"><button type="button" class="mini" data-act="pang">Set</button></div>';
  h += '<p class="mute">Setting a side or angle moves the next corner.</p></div>';
  return h;
}
function circPanel(it) {
  var h = '<h2>Circle ' + esc(lbl(it.c)) + '</h2>';
  h += fRow('Shading', segBtns('fill', [['none', 'None'], ['light', 'Gray'], ['hatch', 'Lines']], it.fill));
  h += '<div class="btns"><button type="button" class="mini" data-act="radius">Draw the radius</button><button type="button" class="mini" data-act="showp">Show the point on the circle</button></div>';
  h += '<h3>Measure</h3><div class="meas"><div class="f"><span class="ro" data-ro="circ:' + it.id + '"></span></div>' + setRow('r', 'len:' + it.c + ':' + it.p, fmt(dist(P[it.c], P[it.p]) / U, 2), 'radius') + '</div>';
  return h;
}
function arcPanel(it) {
  var h = '<h2>' + (it.mode === 'sector' ? 'Sector' : it.mode === 'cseg' ? 'Segment of a circle' : 'Arc') + ' ' + esc(lbl(it.a) + lbl(it.b)) + '</h2>';
  h += fRow('Kind', segBtns('mode', [['arc', 'Arc'], ['sector', 'Sector'], ['cseg', 'Segment']], it.mode));
  h += chk('major', it.major, 'Go the long way (major arc)');
  if (it.mode !== 'arc') h += fRow('Shading', segBtns('fill', [['none', 'None'], ['light', 'Gray'], ['hatch', 'Lines']], it.fill));
  h += '<h3>Label</h3>' + chk('auto', it.auto, 'Show the arc measure in degrees');
  if (!it.auto) h += fRow('Text', inText('label', it.label, '80°, x°…'));
  h += '<h3>Measure</h3><div class="meas"><div class="f"><label>Arc</label><span class="ro" data-ro="arc:' + it.id + '"></span></div></div>';
  return h;
}
function angPanel(it) {
  var h = '<h2>Angle ∠' + esc(lbl(it.a) + lbl(it.v) + lbl(it.b)) + '</h2>';
  h += fRow('Mark', segBtns('mark', [['arc', 'Arc'], ['box', 'Right ∟'], ['none', 'Label only']], it.mark));
  if (it.mark === 'arc') {
    h += fRow('Arcs', segBtns('arcs', [[1, '1'], [2, '2'], [3, '3']], it.arcs));
    h += fRow('Tick on arc', segBtns('ticks', [[0, 'None'], [1, '1'], [2, '2']], it.ticks));
  }
  h += fRow('Size', '<input type="range" min="10" max="70" step="1" data-k="r" value="' + it.r + '" style="flex:1">');
  h += chk('fill', it.fill, 'Shade the angle') + chk('reflex', it.reflex, 'Mark the big (reflex) side');
  h += '<h3>Label</h3>' + chk('auto', it.auto, 'Show the measure in degrees');
  if (!it.auto) h += fRow('Text', inText('label', it.label, '3x + 5°, ∠1, 1, 40°…'));
  var m = angleAt(P[it.a], P[it.v], P[it.b]); if (it.reflex) m = 360 - m;
  h += '<h3>Measure</h3><div class="meas"><div class="f"><label>Angle</label><span class="ro" data-ro="ang:' + it.a + ':' + it.v + ':' + it.b + ':' + it.id + '"></span></div>' + setRow('ang', 'ang:' + it.a + ':' + it.v + ':' + it.b, fmt(m, 1), 'degrees') + '</div>';
  return h;
}
function txtPanel(it) {
  var h = '<h2>Text</h2>';
  h += '<div class="f"><label>Words</label><textarea data-k="text" rows="2" style="flex:1;min-height:56px;background:var(--k-bg);border:1px solid var(--k-line);border-radius:6px;padding:4px 7px">' + esc(it.text) + '</textarea></div>';
  h += fRow('Size', inNum('size', it.size, 1)) + chk('bold', it.bold, 'Bold') + chk('italic', it.italic, 'Italic (like x or y)');
  return h;
}
function planePanel(it) {
  var h = '<h2>Coordinate plane</h2>';
  h += fRow('x from', inNum('xmin', it.xmin) + ' to ' + inNum('xmax', it.xmax));
  h += fRow('y from', inNum('ymin', it.ymin) + ' to ' + inNum('ymax', it.ymax));
  h += fRow('Grid step', inNum('step', it.step, 0.5)) + fRow('Number every', inNum('every', it.every, 1));
  h += chk('grid', it.grid, 'Grid lines') + chk('nums', it.nums, 'Numbers on the axes') + chk('axLab', it.axLab, 'x and y labels');
  h += '<p class="mute">Grid step 1 keeps points on whole numbers. Drag the axes to move the plane.</p>';
  return h;
}
function nlinePanel(it) {
  var h = '<h2>Number line</h2>';
  h += fRow('From', inNum('min', it.min) + ' to ' + inNum('max', it.max));
  h += fRow('Step', inNum('step', it.step, 0.5)) + fRow('Number every', inNum('every', it.every));
  h += '<p class="mute">Add an open or filled point on it with the Point tool, then an Arrow for inequalities.</p>';
  return h;
}
function solidPanel(it) {
  var L = SOLID_LABELS[it.kind] || ['', '', ''];
  var h = '<h2>3D solid</h2>';
  var o = ''; SHAPES.solid.forEach(function (s) { o += '<option value="' + s[1] + '"' + (it.kind === s[1] ? ' selected' : '') + '>' + s[0] + '</option>'; });
  h += fRow('Shape', '<select data-k="kind" data-rebuild="1">' + o + '</select>');
  var dims = { prism: [['w', 'Length'], ['d', 'Depth'], ['h', 'Height']], cube: [['w', 'Side']], triprism: [['w', 'Base'], ['d', 'Length'], ['h', 'Height']], cylinder: [['w', 'Radius'], ['h', 'Height']], cone: [['w', 'Radius'], ['h', 'Height']], pyramid: [['w', 'Base'], ['d', 'Depth'], ['h', 'Height']], sphere: [['w', 'Radius']] }[it.kind] || [];
  h += '<h3>Size (grid units)</h3>';
  dims.forEach(function (d) { h += fRow(d[1], inNum(d[0], it[d[0]], 0.5)); });
  h += '<h3>Labels</h3>';
  ['l1', 'l2', 'l3'].forEach(function (k, i) { if (L[i]) h += fRow(L[i], inText(k, it[k], 'leave empty for none')); });
  h += chk('hid', it.hid, 'Show hidden edges as dashes');
  return h;
}
function netPanel(it) {
  var h = '<h2>Net</h2>' + fRow('Kind', segBtns('kind', [['cube', 'Cube'], ['rect', 'Rectangular prism']], it.kind));
  if (it.kind === 'cube') h += fRow('Side', inNum('a', it.a, 0.5));
  else h += fRow('Length', inNum('a', it.a, 0.5)) + fRow('Width', inNum('b', it.b, 0.5)) + fRow('Height', inNum('c', it.c, 0.5));
  h += chk('labels', it.labels, 'Show the measurements') + fRow('Shading', segBtns('fill', [['none', 'None'], ['light', 'Gray'], ['hatch', 'Lines']], it.fill));
  return h;
}
function compPanel(it) { return '<h2>Compass arc</h2>' + fRow('Swing (°)', inNum('span', it.span, 5)) + '<p class="mute">Drag the dashed point to change the radius or direction.</p>'; }
/* fold the panel into sections people can open and close; closed ones start closed */
var FOLD_CLOSED = { 'fig:Labels': 1, 'fig:Measuring': 1, 'fig:Snapping': 1, 'fig:Keyboard': 1, 'it:Look': 1, 'it:Math symbols': 1, 'it:Exact position': 1 };
function foldPanel(h, ctx) {
  var parts = h.split('<h3>'), out = parts[0];
  for (var i = 1; i < parts.length; i++) {
    var j = parts[i].indexOf('</h3>'), title = parts[i].slice(0, j), body = parts[i].slice(j + 5), key = ctx + ':' + title.replace(/<[^>]*>/g, '');
    var open = key in ui.open ? ui.open[key] : !FOLD_CLOSED[key];
    if (key === 'it:Make a transformed copy' && !(key in ui.open)) open = ui.unit === '4' || !!planeItem();
    out += '<details class="sec" data-sec="' + esc(key) + '"' + (open ? ' open' : '') + '><summary>' + title + '</summary><div class="secb">' + body + '</div></details>';
  }
  return out;
}
function buildPanel() {
  if (!panel) return;
  var h = '';
  if (!sel.length) h = figSettings();
  else if (sel.length === 1) {
    var it = BY[sel[0]];
    if (!it) { sel = []; return buildPanel(); }
    var fn = { pic: picPanel, pt: ptPanel, seg: segPanel, poly: polyPanel, circ: circPanel, arc: arcPanel, ang: angPanel, txt: txtPanel, plane: planePanel, nline: nlinePanel, solid: solidPanel, net: netPanel, comp: compPanel }[it.t];
    h = fn(it) + styleBlock(it);
    if (/^(pt|seg|poly|circ|arc)$/.test(it.t)) h += xfBlock();
    h += '<h3>Actions</h3>' + actionsBlock();
    if (/^(pt|seg|poly|arc|ang|txt|solid)$/.test(it.t)) h += symPalette();
  } else {
    h = '<h2>' + sel.length + ' things selected</h2><p class="mute">Changes here apply to all of them.</p>';
    var first = BY[sel[0]] || {};
    h += styleBlock({ t: 'multi', color: first.color, w: first.w, dash: first.dash || 'solid' });
    h += xfBlock() + '<h3>Actions</h3>' + actionsBlock();
  }
  h = foldPanel(h, sel.length ? 'it' : 'fig');
  h += '<p class="privacy">Private: your figures stay in this browser. Nothing is uploaded or sent anywhere.</p>';
  panel.innerHTML = h;
  updateReadouts();
  buildTools();
}
function setProp(k, v) {
  var parts = k.split('.');
  sel.forEach(function (id) {
    var it = BY[id]; if (!it) return;
    if (parts.length === 2) { if (!it[parts[0]]) return; it[parts[0]][+parts[1]] = v; return; }
    if (k === 'style' && it.t === 'pt') { if (v === 'none') { it.hidden = true; } else { it.hidden = false; it.style = v; } return; }
    if (k === 'w' || k === 'color' || k === 'dash') { if (it.t === 'pt' && k !== 'color') return; if (k === 'dash' && !('dash' in it)) return; it[k] = v; return; }
    if (k in it) it[k] = v;
  });
}
function readVal(el) {
  if (el.type === 'checkbox') return el.checked;
  if (el.type === 'number' || el.type === 'range') { var n = parseFloat(el.value); return isNaN(n) ? null : n; }
  return el.value;
}
function panelInput(e) {
  var el = e.target, v;
  if (el.getAttribute('data-k')) {
    v = readVal(el); if (v === null) return;
    if (!pendingSnap) { snap(); pendingSnap = true; }
    var k = el.getAttribute('data-k');
    if (/^(ticks|par)\.\d+$/.test(k)) v = parseInt(v, 10) || 0;
    if (k === 'kind' && BY[sel[0]] && BY[sel[0]].t === 'solid') {
      var it = BY[sel[0]], d = SOLID_DEF[v]; it.kind = v; for (var q in d) it[q] = d[q]; renderStage(); buildPanel(); pendingSnap = false; return;
    }
    if ((k === 'step' || k === 'every') && v <= 0) return;
    setProp(k, v); renderStage();
    if (el.type === 'checkbox' || el.tagName === 'SELECT' || el.getAttribute('data-rebuild')) { buildPanel(); pendingSnap = false; }
    return;
  }
  if (el.getAttribute('data-s')) {
    v = readVal(el); if (v === null) return; snap(); fig.set[el.getAttribute('data-s')] = v; renderStage(); if (el.type === 'checkbox') buildPanel(); return;
  }
  if (el.getAttribute('data-fig')) { fig.name = el.value; scheduleSave(); return; }
  if (el.getAttribute('data-xf')) { ui.xf[el.getAttribute('data-xf')] = el.value; return; }
}
function panelClick(e) {
  var b = e.target.closest('button,a'); if (!b) return;
  var k = b.getAttribute('data-k'), v = b.getAttribute('data-v');
  if (k != null && v != null) {
    snap();
    var val = v === '' ? null : (isNaN(+v) || /^(seg|ray|line|vec|arc|box|none|dot|open|solid|dashed|dotted|light|hatch|cube|rect|sector|cseg)$/.test(v) ? v : +v);
    setProp(k, val); renderStage(); buildPanel(); return;
  }
  if (b.getAttribute('data-s')) {
    snap(); var sk = b.getAttribute('data-s'), sv = b.getAttribute('data-v');
    fig.set[sk] = sk === 'print' ? sv === 'true' : (isNaN(+sv) || sk === 'snap' || sk === 'font' ? sv : +sv);
    renderStage(); buildPanel(); return;
  }
  if (b.getAttribute('data-ui')) {
    var uk = b.getAttribute('data-ui'), uv = b.getAttribute('data-v');
    ui[uk] = uk === 'scale' ? +uv : uv;
    if (uk === 'bg') stagewrap.className = 'bg-' + uv;
    saveStore(); renderStage(); buildPanel(); return;
  }
  if (b.getAttribute('data-xf')) { ui.xf[b.getAttribute('data-xf')] = b.getAttribute('data-v'); if (ui.xf.k === 'reflect' && !ui.xf.how) ui.xf.how = 'y'; buildPanel(); return; }
  if (b.getAttribute('data-color')) { snap(); setProp('color', b.getAttribute('data-color')); renderStage(); buildPanel(); return; }
  if (b.getAttribute('data-sym')) { insertSym(b.getAttribute('data-sym')); return; }
  if (b.getAttribute('data-setgo')) { doSet(b.getAttribute('data-setgo')); return; }
  if (b.getAttribute('data-unlock')) { var pu = BY[b.getAttribute('data-unlock')]; if (pu) { snap(); pu.lock = false; sel = [pu.id]; renderStage(); buildPanel(); } return; }
  var act = b.getAttribute('data-act'); if (!act) return;
  e.preventDefault();
  var it = BY[sel[0]];
  if (act === 'templates') openTemplates();
  else if (act === 'dup') duplicateSel();
  else if (act === 'del') deleteSel();
  else if (act === 'front') zorder(true);
  else if (act === 'back') zorder(false);
  else if (act === 'xf') makeImage();
  else if (act === 'lauto') { snap(); it.lx = null; it.ly = null; renderStage(); buildPanel(); }
  else if (act === 'setxy') setXY(it.id, parseFloat($('#setX').value), parseFloat($('#setY').value));
  else if (act === 'corners') cornerArcs(it.id);
  else if (act === 'filllens') { snap(); it.auto = false; it.labels = it.pts.map(function (p, i) { return fmt(dist(P[p], P[it.pts[(i + 1) % it.pts.length]]) / U) + (fig.set.unit ? ' ' + fig.set.unit : ''); }); renderStage(); buildPanel(); }
  else if (act === 'pside') { var i = +$('#pSide').value; setLen(it.pts[i], it.pts[(i + 1) % it.pts.length], parseFloat($('#pSideV').value)); }
  else if (act === 'pang') { var j = +$('#pAng').value, n = it.pts.length; setAng(it.pts[(j + n - 1) % n], it.pts[j], it.pts[(j + 1) % n], parseFloat($('#pAngV').value)); }
  else if (act === 'radius') { snap(); var sid = addItem('seg', { a: it.c, b: it.p }); sel = [sid]; renderStage(); buildPanel(); }
  else if (act === 'showp') { snap(); BY[it.p].hidden = false; if (!BY[it.p].label && fig.set.auto) BY[it.p].label = nextLabel(); renderStage(); }
}
function doSet(key) {
  var el = panel.querySelector('[data-set="' + key + '"]'); if (!el) return;
  var v = parseFloat(el.value), k = key.split(':');
  if (k[0] === 'len') setLen(k[1], k[2], v);
  else if (k[0] === 'ang') setAng(k[1], k[2], k[3], v);
}
function insertSym(s) {
  var el = ui.lastInput;
  if (!el || !document.body.contains(el)) { el = panel.querySelector('input[data-k="label"],textarea[data-k="text"],input[data-k^="labels"],input[data-k="l1"]'); }
  if (!el) return toast('Click in a text box first.');
  var a = el.selectionStart == null ? el.value.length : el.selectionStart, b = el.selectionEnd == null ? a : el.selectionEnd;
  el.value = el.value.slice(0, a) + s + el.value.slice(b);
  el.focus(); try { el.setSelectionRange(a + s.length, a + s.length); } catch (er) { }
  el.dispatchEvent(new Event('input', { bubbles: true }));
  pendingSnap = false;
}

/* ---------------- export ---------------- */
function measureBox(defs, body) {
  var ns = 'http://www.w3.org/2000/svg', m = document.createElementNS(ns, 'svg');
  m.setAttribute('width', '10'); m.setAttribute('height', '10');
  m.style.cssText = 'position:absolute;left:-10000px;top:0;visibility:hidden';
  m.innerHTML = '<defs>' + defs + '</defs><g>' + body + '</g>';
  document.body.appendChild(m);
  var bb = null; try { bb = m.querySelector('g').getBBox(); } catch (e) { }
  document.body.removeChild(m);
  return bb;
}
function buildSVG(forFig) {
  var keep = fig; if (forFig) fig = forFig;
  try {
    var r = renderFig({ exp: true });
    var bb = measureBox(r.defs, r.body);
    if (!bb || bb.width < 1) return null;
    var body = r.body;
    if (fig.set.nts) { body += ntsText(bb, null); bb = measureBox(r.defs, body); }
    var m = 12, x = Math.floor(bb.x - m), y = Math.floor(bb.y - m), w = Math.ceil(bb.width + 2 * m), h = Math.ceil(bb.height + 2 * m);
    return { svg: '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="' + x + ' ' + y + ' ' + w + ' ' + h + '">' + (r.defs ? '<defs>' + r.defs + '</defs>' : '') + body + '</svg>', w: w, h: h };
  } finally { fig = keep; resolveAll(); }
}
function crc32(bytes) {
  var c, t = crc32.t;
  if (!t) { t = crc32.t = []; for (var n = 0; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } }
  c = 0xFFFFFFFF; for (var i = 0; i < bytes.length; i++) c = t[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
/* add a pHYs chunk so Word and Docs place a 2x/3x picture at its natural size */
function withDpi(dataUrl, scale) {
  try {
    var bin = atob(dataUrl.split(',')[1]), n = bin.length, src = new Uint8Array(n), i;
    for (i = 0; i < n; i++) src[i] = bin.charCodeAt(i);
    var ppm = Math.round(3779.5275 * scale), chunk = new Uint8Array(21), dv = new DataView(chunk.buffer);
    dv.setUint32(0, 9); chunk.set([112, 72, 89, 115], 4); dv.setUint32(8, ppm); dv.setUint32(12, ppm); chunk[16] = 1;
    dv.setUint32(17, crc32(chunk.subarray(4, 17)));
    var out = new Uint8Array(n + 21); out.set(src.subarray(0, 33), 0); out.set(chunk, 33); out.set(src.subarray(33), 54);
    return out;
  } catch (e) { return null; }
}
function makePNG(scale, cb, forFig) {
  var s = buildSVG(forFig); if (!s) { cb(null); return; }
  var img = new Image();
  img.onload = function () {
    var c = document.createElement('canvas'); c.width = Math.round(s.w * scale); c.height = Math.round(s.h * scale);
    var ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, c.width, c.height);
    var url = c.toDataURL('image/png'), bytes = withDpi(url, scale);
    cb({ url: url, bytes: bytes, w: c.width, h: c.height, blob: bytes ? new Blob([bytes], { type: 'image/png' }) : null, canvas: c });
  };
  img.onerror = function () { cb(null); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.svg);
}
function fileBase() { return (fig.name || 'geometry-figure').replace(/[^a-z0-9 _-]+/gi, '').trim().replace(/\s+/g, '-').toLowerCase() || 'geometry-figure'; }
function download(blob, name) {
  var a = document.createElement('a'), u = URL.createObjectURL(blob);
  a.href = u; a.download = name; document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
}
function emptyMsg() { toast('The figure is empty. Draw something or pick a template first.'); }
function doPNG() {
  makePNG(ui.scale, function (r) {
    if (!r) return emptyMsg();
    var blob = r.blob; if (!blob) { r.canvas.toBlob(function (b) { download(b, fileBase() + '.png'); }); return; }
    download(blob, fileBase() + '.png'); toast('PNG downloaded (' + r.w + ' × ' + r.h + ', see-through background).');
  });
}
function doSVG() {
  var s = buildSVG(); if (!s) return emptyMsg();
  download(new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + s.svg], { type: 'image/svg+xml' }), fileBase() + '.svg'); toast('SVG downloaded.');
}
function doCopy() {
  if (!buildSVG()) return emptyMsg();
  var scale = ui.scale;
  if (!navigator.clipboard || !window.ClipboardItem || !navigator.clipboard.write) { copyFallback('This browser does not let websites copy pictures.'); return; }
  var p = new Promise(function (res, rej) { makePNG(scale, function (r) { if (!r) rej(new Error('empty')); else res(r.blob || dataToBlob(r.url)); }); });
  var item;
  try { item = new ClipboardItem({ 'image/png': p }); } catch (e) { copyFallback('Copying was blocked.'); return; }
  navigator.clipboard.write([item]).then(function () {
    toast('Copied! Now click in your document and press Ctrl+V (Cmd+V on a Mac).', 4200);
  }, function () { copyFallback('Copying was blocked by the browser.'); });
}
function dataToBlob(url) { var bin = atob(url.split(',')[1]), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: 'image/png' }); }
function copyFallback(why) {
  makePNG(ui.scale, function (r) {
    if (!r) return emptyMsg();
    openModal('Copy the picture by hand', '<p>' + esc(why) + ' You can still copy it:</p><ol><li>Right-click the picture below (on a Chromebook, tap with two fingers).</li><li>Choose <b>Copy image</b>.</li><li>Go to your document and press <b>Ctrl+V</b>.</li></ol><p>Or use <b>Download › PNG picture</b> and insert the file.</p><div style="background:#fff;border-radius:8px;padding:10px;text-align:center"><img src="' + r.url + '" alt="Your figure" style="max-width:100%;height:auto;width:' + Math.round(r.w / ui.scale) + 'px"></div>');
  });
}

/* ---------------- modals: templates, my figures, help ---------------- */
function openModal(title, html) { $('#toast').className = ''; $('#mTitle').textContent = title; $('#mBody').innerHTML = html; $('#modal').hidden = false; setTimeout(function () { $('#mClose').focus(); }, 20); }
function closeModal() { $('#modal').hidden = true; svg.focus(); }
function thumbSVG(f) { var s = buildSVG(f); return s ? s.svg.replace(/width="\d+" height="\d+"/, 'width="100%" preserveAspectRatio="xMidYMid meet"') : '<span class="mute">Empty</span>'; }
var TPL_TOPIC = { lines: /parallel|transversal|vertical|bisector|number line/i, tri: /triangle|isosceles|exterior|midsegment|30°/i, poly: /parallelogram/i, graph: /coordinate|reflection|number line/i, circ: /circle|inscribed|central|tangent|chord/i, solid: /cylinder|prism|cone|pyramid|sphere|net/i };
var tplView = { all: false, topic: '' };
function openTemplates(keep) {
  if (!keep) { tplView.all = ui.unit === 'all'; tplView.topic = ''; }
  var list = [];
  TEMPLATES.forEach(function (t, i) { if ((tplView.all || tplFits(t)) && (!tplView.topic || TPL_TOPIC[tplView.topic].test(t.n + ' ' + t.d))) list.push(i); });
  var h = '<div class="tfilt" role="group" aria-label="Narrow the templates">';
  if (ui.unit !== 'all') h += '<button type="button" class="chip' + (!tplView.all ? ' on' : '') + '" data-tv="unit">' + esc(unitName(ui.unit)) + '</button><button type="button" class="chip' + (tplView.all ? ' on' : '') + '" data-tv="every">Every unit</button><span class="sep"></span>';
  h += '<button type="button" class="chip' + (!tplView.topic ? ' on' : '') + '" data-tt="">Any topic</button>';
  CATS.forEach(function (c) {
    if (!TPL_TOPIC[c.id]) return;
    var n = TEMPLATES.filter(function (t) { return (tplView.all || tplFits(t)) && TPL_TOPIC[c.id].test(t.n + ' ' + t.d); }).length;
    if (n) h += '<button type="button" class="chip' + (tplView.topic === c.id ? ' on' : '') + '" data-tt="' + c.id + '">' + esc(c.n) + ' <b>' + n + '</b></button>';
  });
  h += '</div><p class="mute">Click one to start from it. Your current figure is replaced (Undo brings it back). Everything stays editable.</p><div class="tgal">';
  list.forEach(function (i) {
    var t = TEMPLATES[i], f = buildTemplateFig(t);
    h += '<button type="button" class="tcard" data-tpl="' + i + '"><span class="th">' + thumbSVG(f) + '</span>' + esc(t.n) + '<small>' + esc(t.d) + '</small></button>';
  });
  if (!list.length) h += '<p>No templates match. Pick “Any topic” or “Every unit.”</p>';
  var wasOpen = !$('#modal').hidden, sc = $('#modal .mbox').scrollTop;
  openModal('Templates' + (tplView.all ? '' : ' for ' + unitName(ui.unit)), h + '</div>');
  if (wasOpen && keep) { $('#modal .mbox').scrollTop = sc; var f0 = $('#mBody .chip.on[data-tt]'); if (f0) f0.focus(); }
}
function buildTemplateFig(t) {
  var keep = fig, f = blankFig(); f.set.print = keep.set.print; f.set.font = keep.set.font; f.name = t.n;
  fig = f; idx();
  try { t.f(); } catch (e) { if (window.console) console.error(e); }
  fig = keep; idx();
  return f;
}
function useTemplate(i) {
  snap(); fig = buildTemplateFig(TEMPLATES[i]); sel = []; idx(); closeModal(); setTool('select'); renderStage(); fitView(); buildPanel();
  toast('Template loaded. Click any part to change it.');
}
function openMine() {
  var h = '<div class="f" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 10px"><label for="saveName"><b>Save this figure as</b></label><input type="text" id="saveName" value="' + esc(fig.name || '') + '" placeholder="Unit 3 quiz, question 4" style="flex:1 1 220px;min-height:44px;background:var(--k-bg);border:1px solid var(--k-line);border-radius:8px;padding:6px 10px;color:var(--k-ink)"><button type="button" class="k-btn k-primary" data-mine="save">Save</button></div>';
  h += '<div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px"><button type="button" class="k-btn k-secondary" data-mine="export">Download figure file (.json) to share</button><button type="button" class="k-btn k-secondary" data-mine="import">Open a figure file…</button></div>';
  if (!store.saved.length) h += '<p class="mute">No saved figures yet. (The figure you are working on is always kept automatically, even if you close the page.)</p>';
  else {
    h += '<table class="mine">';
    store.saved.slice().sort(function (a, b) { return (b.date || 0) - (a.date || 0); }).forEach(function (s) {
      h += '<tr><td><div class="th">' + thumbSVG(s.fig) + '</div></td><td><b>' + esc(s.name) + '</b><br><span class="mute">' + new Date(s.date).toLocaleString() + '</span></td><td style="white-space:nowrap"><button type="button" class="k-btn k-secondary" data-mine="open" data-sid="' + s.id + '">Open</button> <button type="button" class="k-btn k-secondary" data-mine="copy" data-sid="' + s.id + '">Duplicate</button> <button type="button" class="k-btn k-secondary" data-mine="del" data-sid="' + s.id + '">Delete</button></td></tr>';
    });
    h += '</table>';
  }
  h += '<p class="mute" style="margin-top:12px">Saved figures live only in this browser on this computer. To move one to another computer or teacher, download the figure file and open it there.</p>';
  openModal('My figures', h);
}
function mineAct(b) {
  var a = b.getAttribute('data-mine'), sid = b.getAttribute('data-sid'), s = null, i;
  for (i = 0; i < store.saved.length; i++) if (store.saved[i].id === sid) s = store.saved[i];
  if (a === 'save') {
    var nm = ($('#saveName').value || '').trim() || 'Untitled figure'; fig.name = nm;
    var ex = null; store.saved.forEach(function (x) { if (x.name === nm) ex = x; });
    if (ex) { ex.fig = clone(fig); ex.date = Date.now(); } else store.saved.push({ id: 's' + Date.now(), name: nm, date: Date.now(), fig: clone(fig) });
    saveStore(); toast('Saved “' + nm + '”.'); openMine(); buildPanel();
  } else if (a === 'open' && s) { snap(); fig = clone(s.fig); sel = []; idx(); closeModal(); renderStage(); fitView(); buildPanel(); toast('Opened “' + s.name + '”.'); }
  else if (a === 'copy' && s) { store.saved.push({ id: 's' + Date.now(), name: s.name + ' (copy)', date: Date.now(), fig: clone(s.fig) }); saveStore(); openMine(); }
  else if (a === 'del' && s) { if (window.confirm('Delete “' + s.name + '” from My figures? This cannot be undone.')) { store.saved = store.saved.filter(function (x) { return x.id !== sid; }); saveStore(); openMine(); } }
  else if (a === 'export') { download(new Blob([JSON.stringify({ app: 'aslcool-geometry-maker', v: 1, fig: fig }, null, 1)], { type: 'application/json' }), fileBase() + '.json'); }
  else if (a === 'import') $('#fileIn').click();
}
function importFile(f) {
  var rd = new FileReader();
  rd.onload = function () {
    try {
      var o = JSON.parse(rd.result), nf = o.fig || o;
      if (!nf.items || !nf.set) throw new Error('bad');
      snap(); fig = nf; var b = blankSet(); for (var k in b) if (!(k in fig.set)) fig.set[k] = b[k];
      sel = []; idx(); closeModal(); renderStage(); fitView(); buildPanel(); toast('Figure opened.');
    } catch (e) { toast('That file is not a Geometry Figure Maker file.'); }
  };
  rd.readAsText(f);
}
function openHelp() {
  openModal('Help: making and pasting figures', '<div class="help">' +
    '<h3>Make a figure</h3><ol><li>Start from <b>Templates</b>, or pick a tool on the left (Segment, Polygon, Circle…).</li><li>Click the <b>Select</b> arrow, then click any part to change it in the right panel: labels, tick marks, angle marks, shading, exact lengths and angles.</li><li>Drag points to reshape. Drag a letter to move just the label.</li><li>To make an image for a transformation question, select the shape and use <b>Make a transformed copy</b> in the right panel.</li></ol>' +
    '<h3>Draw on a photo</h3><ol><li>Open <b>Pictures</b> on the left and click <b>Add a picture</b>.</li><li>Pick one of the real-life photos, or <b>Use my own picture</b>.</li><li>Size and fade it on the right, then tick <b>Lock it in place</b>.</li><li>Draw and label on top with any tool. Copy picture and Download include the photo.</li></ol><h3>Paste into Google Docs</h3><ol><li>Click <b>Copy picture</b> (top right).</li><li>In your Google Doc, click where the picture goes.</li><li>Press <b>Ctrl+V</b> (Cmd+V on a Mac). Drag a corner of the picture to resize it.</li></ol>' +
    '<h3>Canvas quiz (New Quizzes or Classic)</h3><ol><li>Click <b>Copy picture</b>, click in the question box, and press <b>Ctrl+V</b>.</li><li>If Canvas will not paste it: click <b>Download › PNG picture</b>, then in the question editor choose the image button (<b>Upload Image</b>) and pick the file from Downloads.</li></ol>' +
    '<h3>Google Forms</h3><ol><li>Forms do not take pasted pictures. Click <b>Download › PNG picture</b>.</li><li>In the question, click the picture icon (<b>Add image</b>) and upload the file.</li></ol>' +
    '<h3>Microsoft Word</h3><ol><li>Click <b>Copy picture</b>, then press <b>Ctrl+V</b> in Word. Or use <b>Insert › Pictures</b> with the downloaded PNG.</li></ol>' +
    '<h3>Good to know</h3><ul><li>The picture is cropped close to your drawing and the background is see-through, so it sits nicely on a white test page.</li><li><b>Print (black)</b> style is best for paper tests. <b>Color</b> is nice for slides.</li><li><b>Sharp</b> (under Download › PNG picture) stays crisp when printed. Extra sharp is for posters.</li><li><b>Download › SVG drawing</b> gives a picture that stays crisp at any size (for Word, Slides, or design apps).</li><li>Your current figure is saved automatically. Use <b>My figures</b> to keep a library and to share figure files with other teachers.</li><li>Want a figure that is <b>not</b> to scale? Type any labels you like and turn on “Not drawn to scale” in Figure settings (click an empty spot to see them).</li></ul>' +
    '<p class="mute">Private: nothing you make here is uploaded or sent anywhere.</p></div>');
}

/* ---------------- templates ---------------- */
function tp(x, y, label, o) { var p = { x: x * U, y: -y * U, label: label == null ? '' : label }; if (o) for (var k in o) p[k] = o[k]; if (label === null) { p.hidden = true; p.label = ''; } return addItem('pt', p); }
function onC(c, cid, r, deg, label) { var C = BY[c]; return addItem('pt', { x: C.x + r * U * Math.cos(-deg * DEG), y: C.y + r * U * Math.sin(-deg * DEG), on: cid, label: label || '' }); }
function seg(a, b, o) { var p = { a: a, b: b }; if (o) for (var k in o) p[k] = o[k]; return addItem('seg', p); }
function poly(pts, o) { var p = { pts: pts }; if (o) for (var k in o) p[k] = o[k]; return addItem('poly', p); }
function ang(a, v, b, o) { var p = { a: a, v: v, b: b }; if (o) for (var k in o) p[k] = o[k]; return addItem('ang', p); }
function txt(x, y, s, o) { var p = { x: x * U, y: -y * U, text: s }; if (o) for (var k in o) p[k] = o[k]; return addItem('txt', p); }
var TEMPLATES = [
  { n: 'Parallel lines and a transversal', d: 'Angles numbered 1–8', f: function () {
    var A = tp(-5, 2, null), B = tp(4, 2, null), C = tp(-5, -1.5, null), D = tp(4, -1.5, null), T1 = tp(-1.2, -4, null), T2 = tp(2.2, 4.4, null);
    seg(A, B, { kind: 'line', par: 1, mpos: 0.2 }); seg(C, D, { kind: 'line', par: 1, mpos: 0.2 }); seg(T1, T2, { kind: 'line' });
    var p = addItem('pt', { dep: { t: 'int', a: A, b: B, c: T1, d: T2 }, label: '', hidden: true }), q = addItem('pt', { dep: { t: 'int', a: C, b: D, c: T1, d: T2 }, label: '', hidden: true });
    var lab = [[A, T2, '1'], [T2, B, '2'], [T1, A, '3'], [B, T1, '4']];
    lab.forEach(function (l) { ang(l[0], p, l[1], { mark: 'none', label: l[2], r: 20 }); });
    [[C, T2, '5'], [T2, D, '6'], [T1, C, '7'], [D, T1, '8']].forEach(function (l) { ang(l[0], q, l[1], { mark: 'none', label: l[2], r: 20 }); });
    txt(5.3, 2, 'ℓ', { italic: true, size: 20 }); txt(5.3, -1.5, 'm', { italic: true, size: 20 }); txt(2.95, 5.15, 't', { italic: true, size: 20 });
  } },
  { n: 'Two triangles: congruence proof', d: 'Tick marks and angle arcs (SAS)', f: function () {
    var A = tp(-7, 0, 'A'), B = tp(-3, 0, 'B'), C = tp(-6, 3, 'C'), D = tp(0, 0, 'D'), E = tp(4, 0, 'E'), F = tp(1, 3, 'F');
    poly([A, B, C], { ticks: [1, 0, 2] }); poly([D, E, F], { ticks: [1, 0, 2] }); ang(B, A, C); ang(E, D, F);
  } },
  { n: 'Isosceles triangle', d: 'Congruent legs and base angles', f: function () {
    var A = tp(0, 4, 'A'), B = tp(-2.5, 0, 'B'), C = tp(2.5, 0, 'C');
    poly([A, B, C], { ticks: [1, 0, 1] }); ang(A, B, C, { label: '' }); ang(B, C, A, { label: '' }); ang(B, A, C, { mark: 'none', label: 'x°', r: 26 });
  } },
  { n: 'Right triangle a, b, c', d: 'Pythagorean theorem', f: function () {
    var A = tp(0, 3, 'A'), C = tp(0, 0, 'C'), B = tp(4, 0, 'B');
    poly([A, B, C], { labels: ['c', 'a', 'b'] }); ang(A, C, B, { mark: 'box' });
  } },
  { n: 'Inscribed angle', d: 'Circle with an inscribed angle and its arc', f: function () {
    var O = tp(0, 0, 'O'), R = tp(3, 0, null), cid = addItem('circ', { c: O, p: R });
    var A = onC(O, cid, 3, 110, 'A'), B = onC(O, cid, 3, 225, 'B'), C = onC(O, cid, 3, 325, 'C');
    seg(A, B); seg(A, C); ang(B, A, C, { label: 'x°', r: 24 }); addItem('arc', { c: O, a: B, b: C, label: '100°' });
  } },
  { n: 'Central angle and arc', d: 'Sector shaded', f: function () {
    var O = tp(0, 0, 'O'), R = tp(3, 0, null), cid = addItem('circ', { c: O, p: R });
    var A = onC(O, cid, 3, 20, 'A'), B = onC(O, cid, 3, 120, 'B');
    addItem('arc', { c: O, a: A, b: B, mode: 'sector', fill: 'light' }); ang(A, O, B, { label: '100°' });
  } },
  { n: 'Tangent to a circle', d: 'Radius meets the tangent at 90°', f: function () {
    var O = tp(0, 0, 'O'), R = tp(2.5, 0, null), cid = addItem('circ', { c: O, p: R }), P0 = onC(O, cid, 2.5, 50, 'P');
    var t1 = addItem('pt', { dep: { t: 'tan', c: O, p: P0, s: 1, len: 3 }, hidden: true, label: '' }), t2 = addItem('pt', { dep: { t: 'tan', c: O, p: P0, s: -1, len: 2.5 }, hidden: true, label: '' });
    seg(t2, t1, { kind: 'line' }); seg(O, P0, { label: 'r' }); ang(O, P0, t1, { mark: 'box' });
  } },
  { n: 'Two chords that cross', d: 'Segment parts labeled', f: function () {
    var O = tp(0, 0, '', { hidden: true }), R = tp(3, 0, null), cid = addItem('circ', { c: O, p: R });
    var A = onC(O, cid, 3, 150, 'A'), C = onC(O, cid, 3, 330 - 25, 'C'), B = onC(O, cid, 3, 60, 'B'), D = onC(O, cid, 3, 245, 'D');
    var E = addItem('pt', { dep: { t: 'int', a: A, b: C, c: B, d: D }, label: 'E' });
    seg(A, E, { label: '3' }); seg(E, C, { label: 'x' }); seg(B, E, { label: '4' }); seg(E, D, { label: '6' });
  } },
  { n: 'Coordinate grid with a triangle', d: 'Plane from −6 to 6', f: function () {
    addItem('plane', { x: 0, y: 0 });
    var A = tp(1, 1, 'A'), B = tp(5, 2, 'B'), C = tp(2, 5, 'C'); poly([A, B, C]);
  } },
  { n: 'Reflection over the y-axis', d: 'Triangle and its image A′B′C′', f: function () {
    var pl = addItem('plane', { x: 0, y: 0 });
    var A = tp(2, 1, 'A'), B = tp(5, 2, 'B'), C = tp(3, 4, 'C'); poly([A, B, C]);
    var xf = { k: 'reflect', how: 'y', pl: pl };
    var A2 = addItem('pt', { dep: { t: 'xf', src: A, xf: xf }, label: 'A′' }), B2 = addItem('pt', { dep: { t: 'xf', src: B, xf: xf }, label: 'B′' }), C2 = addItem('pt', { dep: { t: 'xf', src: C, xf: xf }, label: 'C′' });
    poly([A2, B2, C2], { dash: 'dashed' });
  } },
  { n: 'Similar triangles', d: 'Side lengths for a proportion', f: function () {
    var A = tp(-6, 0, 'A'), B = tp(-2, 0, 'B'), C = tp(-5, 2.5, 'C'), D = tp(0, 0, 'D'), E = tp(6, 0, 'E'), F = tp(1.5, 3.75, 'F');
    poly([A, B, C], { labels: ['8', '', '6'] }); poly([D, E, F], { labels: ['12', '', 'x'] }); ang(B, A, C); ang(E, D, F); ang(C, B, A, { arcs: 2 }); ang(F, E, D, { arcs: 2 });
  } },
  { n: 'Exterior angle', d: 'Triangle with one side extended', f: function () {
    var A = tp(0, 0, 'A'), B = tp(4, 0, 'B'), C = tp(1.5, 3, 'C'), D = tp(6.5, 0, 'D');
    poly([A, B, C]); seg(B, D); ang(B, A, C, { label: '50°' }); ang(A, C, B, { label: '65°' }); ang(C, B, D, { label: 'x°', r: 20 });
  } },
  { n: 'Triangle midsegment', d: 'D and E are midpoints', f: function () {
    var A = tp(0, 0, 'A'), B = tp(6, 0, 'B'), C = tp(2, 4, 'C');
    var D = addItem('pt', { dep: { t: 'mid', a: A, b: C }, label: 'D' }), E = addItem('pt', { dep: { t: 'mid', a: B, b: C }, label: 'E' });
    seg(A, B, { par: 1 }); seg(A, D, { ticks: 1 }); seg(D, C, { ticks: 1 }); seg(C, E, { ticks: 2 }); seg(E, B, { ticks: 2 }); seg(D, E, { par: 1 });
  } },
  { n: '30°-60°-90° triangle', d: 'Special right triangle', f: function () {
    var C = tp(0, 0, 'C'), B = tp(2 * Math.sqrt(3), 0, 'B'), A = tp(0, 2, 'A');
    poly([A, B, C], { labels: ['2x', 'x√3', 'x'] }); ang(A, C, B, { mark: 'box' }); ang(C, B, A, { label: '30°', r: 34 }); ang(B, A, C, { label: '60°' });
  } },
  { n: 'Parallelogram with diagonals', d: 'Diagonals bisect each other', f: function () {
    var A = tp(0, 0, 'A'), B = tp(5, 0, 'B'), C = tp(6.5, 3, 'C'), D = tp(1.5, 3, 'D');
    poly([A, B, C, D], { par: [1, 2, 1, 2] });
    var E = addItem('pt', { dep: { t: 'int', a: A, b: C, c: B, d: D }, label: 'E' });
    seg(A, E, { ticks: 1 }); seg(E, C, { ticks: 1 }); seg(B, E, { ticks: 2 }); seg(E, D, { ticks: 2 });
  } },
  { n: 'Cylinder with r and h', d: 'Volume and surface area', f: function () { addItem('solid', { kind: 'cylinder', x: 0, y: 0, w: 1.5, h: 3.5, d: 0, l1: 'r', l2: 'h', l3: '' }); } },
  { n: 'Rectangular prism', d: 'Length, width, height', f: function () { addItem('solid', { kind: 'prism', x: 0, y: 0, w: 4, h: 2.5, d: 3, l1: '8 in', l2: '5 in', l3: '4 in' }); } },
  { n: 'Cone', d: 'Radius, height, slant height', f: function () { addItem('solid', { kind: 'cone', x: 0, y: 0, w: 1.6, h: 3.5, d: 0, l1: 'r', l2: 'h', l3: 'ℓ' }); } },
  { n: 'Square pyramid', d: 'Base and height', f: function () { addItem('solid', { kind: 'pyramid', x: 0, y: 0, w: 3.5, h: 3.5, d: 3, l1: '6 cm', l2: '8 cm', l3: '' }); } },
  { n: 'Sphere', d: 'Radius shown', f: function () { addItem('solid', { kind: 'sphere', x: 0, y: 0, w: 2, h: 0, d: 0, l1: 'r', l2: '', l3: '' }); } },
  { n: 'Cube net', d: 'Six squares', f: function () { addItem('net', { kind: 'cube', x: 0, y: 0, a: 2 }); } },
  { n: 'Rectangular prism net', d: 'With measurements', f: function () { addItem('net', { kind: 'rect', x: 0, y: 0, a: 3, b: 2, c: 1.5 }); } },
  { n: 'Number line inequality', d: 'x < 2 with an open dot', f: function () {
    addItem('nline', { x: 0, y: 0, min: -5, max: 5 }); var p = tp(2, 0, '', { style: 'open', showLabel: false, label: '' }), q = tp(-5.7, 0, null);
    var s = seg(p, q, { kind: 'vec', w: 4 }); fig.items.splice(fig.items.indexOf(BY[s]), 1); fig.items.splice(1, 0, BY[s]);
    txt(-0.6, 1.2, 'x < 2', { italic: true, size: 20 });
  } },
  { n: 'Empty coordinate plane', d: '−10 to 10, numbers every 2', f: function () { addItem('plane', { x: 0, y: 0, xmin: -10, xmax: 10, ymin: -10, ymax: 10, every: 2 }); } },
  { n: 'Angle bisector', d: 'Ray splits the angle in two', f: function () {
    var A = tp(5, 0, 'A'), V = tp(0, 0, 'B'), C = tp(2.2, 4, 'C'); seg(V, A, { kind: 'ray' }); seg(V, C, { kind: 'ray' });
    var D = addItem('pt', { dep: { t: 'bis', a: A, v: V, b: C, len: 4.3 }, label: 'D' }); seg(V, D, { kind: 'ray' });
    ang(A, V, D, { ticks: 1, r: 30 }); ang(D, V, C, { ticks: 1, r: 30 });
  } },
  { n: 'Vertical angles', d: 'Two lines crossing', f: function () {
    var A = tp(-4, -1.5, null), B = tp(4, 1.5, null), C = tp(-3, 2.5, null), D = tp(3, -2.5, null); seg(A, B, { kind: 'line' }); seg(C, D, { kind: 'line' });
    var E = addItem('pt', { dep: { t: 'int', a: A, b: B, c: C, d: D }, label: '' });
    ang(C, E, A, { label: '(2x + 10)°', r: 22 }); ang(D, E, B, { label: '(3x − 15)°', r: 22 });
  } }
];

/* ---------------- keyboard ---------------- */
function inField(e) { var t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT'); }
function onKey(e) {
  if (!$('#modal').hidden) { if (e.key === 'Escape') closeModal(); return; }
  if (e.key === 'Escape') { closePop(); if (drawing) cancelDrawing(); else if (sel.length) { sel = []; renderStage(); buildPanel(); } return; }
  var mod = e.ctrlKey || e.metaKey;
  if (mod && (e.key === 'z' || e.key === 'Z')) { if (inField(e)) return; e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
  if (mod && (e.key === 'y' || e.key === 'Y')) { if (inField(e)) return; e.preventDefault(); redo(); return; }
  if (inField(e)) return;
  if (mod && (e.key === 'd' || e.key === 'D')) { e.preventDefault(); duplicateSel(); return; }
  if (mod) return;
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSel(); return; }
  if (e.key === 'Enter' && drawing && drawing.tool === 'poly') { finishPoly(); return; }
  if (e.key === ' ') { spaceDown = true; e.preventDefault(); return; }
  var arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (arrows[e.key] && sel.length) { e.preventDefault(); var st = e.shiftKey ? U : (snapStep() || 1); nudge(arrows[e.key][0] * st, arrows[e.key][1] * st); return; }
  var k = e.key.toLowerCase();
  for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].key === k) { setTool(TOOLS[i].id); return; }
}

/* ---------------- start ---------------- */
function init() {
  svg = $('#stage'); stagewrap = $('#stagewrap'); panel = $('#panel'); hint = $('#hint');
  loadStore(); idx();
  stagewrap.className = 'bg-' + ui.bg;
  var us = $('#unitSel'); us.innerHTML = UNIT_OPTS.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === ui.unit ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('');
  us.addEventListener('change', function () { setUnit(us.value); });
  buildTools(true);
  $('#tools').addEventListener('toggle', railToggle, true);
  panel.addEventListener('toggle', function (e) { var d = e.target; if (d.classList && d.classList.contains('sec')) { ui.open[d.getAttribute('data-sec')] = d.open; saveStore(); } }, true);
  $('#tools').addEventListener('click', function (e) {
    var ub = e.target.closest('[data-unit]'); if (ub) { setUnit(ub.getAttribute('data-unit')); return; }
    if (e.target.closest('[data-addpic]')) { openPics(); return; }
    var tb = e.target.closest('[data-tpl]'); if (tb) { if (fig.items.length && !window.confirm('Replace your drawing with “' + TEMPLATES[+tb.getAttribute('data-tpl')].n + '”? (Undo brings it back.)')) return; useTemplate(+tb.getAttribute('data-tpl')); return; }
    var b = e.target.closest('button'); if (!b) return;
    if (b.getAttribute('data-tool')) setTool(b.getAttribute('data-tool'));
    else if (b.getAttribute('data-menu')) openMenu(b.getAttribute('data-menu'), b);
    else if (b.getAttribute('data-build')) build(b.getAttribute('data-build'));
  });
  svg.addEventListener('pointerdown', onDown);
  svg.addEventListener('pointermove', onMove);
  svg.addEventListener('pointerup', onUp);
  svg.addEventListener('pointercancel', onUp);
  svg.addEventListener('wheel', onWheel, { passive: false });
  svg.addEventListener('dblclick', function () { if (drawing && drawing.tool === 'poly') finishPoly(); });
  svg.addEventListener('contextmenu', function (e) { e.preventDefault(); if (drawing) cancelDrawing(); });
  document.addEventListener('keydown', onKey);
  document.addEventListener('keyup', function (e) { if (e.key === ' ') spaceDown = false; });
  document.addEventListener('pointerdown', function (e) { if (!$('#pop').hidden && !e.target.closest('#pop') && !e.target.closest('[data-menu]') && !e.target.closest('#bDl')) closePop(); });
  panel.addEventListener('input', panelInput);
  panel.addEventListener('change', function () { pendingSnap = false; buildPanelSoon(); });
  panel.addEventListener('click', panelClick);
  panel.addEventListener('focusin', function (e) { var t = e.target; if ((t.tagName === 'INPUT' && t.type === 'text') || t.tagName === 'TEXTAREA') ui.lastInput = t; });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.getAttribute('data-set')) { e.preventDefault(); doSet(e.target.getAttribute('data-set')); } });
  $('#bUndo').onclick = undo; $('#bRedo').onclick = redo;
  $('#bCopy').onclick = doCopy; $('#bDl').onclick = function () { openDl(this); };
  $('#bTemplates').onclick = function () { openTemplates(); }; $('#bMine').onclick = openMine; $('#bHelp').onclick = openHelp;
  $('#bNew').onclick = function () {
    if (fig.items.length && !window.confirm('Start a new, empty figure? (Undo can bring this one back. Use My figures to keep it for later.)')) return;
    snap(); var s = fig.set; fig = blankFig(); fig.set = s; fig.set.nts = false; sel = []; idx(); setTool('select'); renderStage(); fitView(); buildPanel();
  };
  $('#mClose').onclick = closeModal;
  $('#modal').addEventListener('click', function (e) {
    if (e.target.id === 'modal') { closeModal(); return; }
    var b = e.target.closest('button'); if (!b) return;
    if (b.getAttribute('data-pic')) { var pv = b.getAttribute('data-pic'); if (pv === 'upload') picUpload(); else picFromLibrary(+pv); return; }
    if (b.getAttribute('data-tv')) { tplView.all = b.getAttribute('data-tv') === 'every'; tplView.topic = ''; openTemplates(true); return; }
    if (b.getAttribute('data-tt') != null) { tplView.topic = b.getAttribute('data-tt'); openTemplates(true); return; }
    if (b.getAttribute('data-tpl') != null) useTemplate(+b.getAttribute('data-tpl'));
    else if (b.getAttribute('data-mine')) mineAct(b);
  });
  $('#fileIn').addEventListener('change', function () { if (this.files && this.files[0]) importFile(this.files[0]); this.value = ''; });
  $('#zIn').onclick = function () { zoomBy(1.25); }; $('#zOut').onclick = function () { zoomBy(0.8); }; $('#zFit').onclick = fitView;
  window.addEventListener('resize', renderStage);
  setTool('select');
  renderStage(); fitView(); buildPanel();
  var qp = /[?&]pic=([a-z0-9-]+)/i.exec(location.search);
  if (qp) { for (var pi = 0; pi < PICS.length; pi++) if (PICS[pi][0].indexOf('/' + qp[1] + '.') > 0) { picFromLibrary(pi, true); break; } }
  else if (!fig.items.length) toast('Tip: start from Templates, or pick a tool on the left.', 3500);
}
function buildPanelSoon() { clearTimeout(buildPanelSoon.t); buildPanelSoon.t = setTimeout(function () { var a = document.activeElement; if (a && panel.contains(a) && (a.type === 'text' || a.tagName === 'TEXTAREA' || a.type === 'number')) return; buildPanel(); }, 50); }

/* test hooks (used by the headless checks; harmless for teachers) */
window.GM = {
  get fig() { return fig; }, set fig(f) { fig = f; idx(); renderStage(); },
  template: function (i) { useTemplate(i); }, templates: function () { return TEMPLATES.map(function (t) { return t.n; }); },
  png: function (scale) { return new Promise(function (res) { makePNG(scale || ui.scale, function (r) { res(r ? { url: r.url, w: r.w, h: r.h } : null); }); }); },
  pngDpiB64: function (scale) { return new Promise(function (res) { makePNG(scale || ui.scale, function (r) { var s = ''; for (var i = 0; i < r.bytes.length; i++) s += String.fromCharCode(r.bytes[i]); res(btoa(s)); }); }); },
  svg: function () { var s = buildSVG(); return s && s.svg; },
  setTool: setTool, build: build, select: function (ids) { sel = ids.slice(); renderStage(); buildPanel(); },
  addSolid: addSolid, addNet: addNet, addPlane: addPlane, shape: function (k, i) { SHAPES[k][i][1](); }, makeImage: makeImage, ui: ui,
  joined: function (a, b) { return joined(a, b); }, undo: undo, redo: redo, del: deleteSel, dup: duplicateSel, fit: fitView, P: function () { return P; }
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

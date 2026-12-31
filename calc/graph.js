/* Calc: the graph screen's canvas. Curves come in ready to draw; this file handles the view, touches, and points of interest. */
(function (root) {
'use strict';
const E = root.ENG;
const nice = s => { const p = Math.pow(10, Math.floor(Math.log10(s))), m = s / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };
const fmt = (v, sig = 5) => { const s = E.decString(Math.abs(v) < 1e-10 ? 0 : v, sig).replace('E', '×10^'); return s.replace('-', '−'); };

/* turns a parsed line into something to draw */
function build(line, env, color, name) {
  const e2 = Object.assign({}, env, { free: true }), conds = line.conds.map(c => E.compileCond(c, e2)), ok = (x, y) => conds.every(c => c(x, y));
  const C = { color, name, conds: conds.length > 0, ok, rel: line.rel || '=' };
  if (line.type !== 'rel') { const f = E.compile(line.ast, e2); C.raw = f; C.f = conds.length ? x => { const y = f(x, NaN); return ok(x, y) ? y : NaN; } : x => f(x, NaN); C.side = line.rel; return C; }
  const l = E.compile(line.l, e2), r = E.compile(line.r, e2), F = (x, y) => l(x, y) - r(x, y); C.F = F;
  const xs = [-3.7, -1.3, .6, 2.1, 5.9], sl = xs.map(x => F(x, 1) - F(x, 0)), lin = xs.every((x, i) => Math.abs(F(x, 3) - F(x, 0) - 3 * sl[i]) < 1e-8 * (1 + Math.abs(sl[i])));
  if (lin && sl.every(s => Math.abs(s) > 1e-12)) {
    const same = sl.every(s => (s > 0) === (sl[0] > 0)), f = x => { const a = F(x, 1) - F(x, 0); return Math.abs(a) < 1e-12 ? NaN : -F(x, 0) / a; };
    if (C.rel === '=' || same) { C.raw = f; C.f = conds.length ? x => { const y = f(x); return ok(x, y) ? y : NaN; } : f; if (C.rel !== '=') C.side = sl[0] > 0 ? C.rel : { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }[C.rel]; return C; }
  }
  if (sl.every(s => Math.abs(s) < 1e-12)) C.vert = true;
  return C;
}

class Graph {
  constructor(cv, o) {
    this.cv = cv; this.o = o; this.c = cv.getContext('2d'); this.curves = []; this.pts = []; this.scatter = []; this.view = o.view || { x0: -10, x1: 10, y0: -10, y1: 10, sq: true }; this.ptr = new Map(); this.mark = null; this.sel = -1;
    new ResizeObserver(() => this.size()).observe(cv);
    cv.addEventListener('pointerdown', e => this.down(e)); cv.addEventListener('pointermove', e => this.moveP(e));
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => this.up(e)));
    cv.addEventListener('wheel', e => { e.preventDefault(); const b = cv.getBoundingClientRect(); this.zoom(e.deltaY > 0 ? 1.12 : 1 / 1.12, this.X(e.clientX - b.left), this.Y(e.clientY - b.top)); }, { passive: false });
    cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-.1, 0], ArrowRight: [.1, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); const v = this.view, w = v.x1 - v.x0, h = v.y1 - v.y0; v.x0 += k[0] * w; v.x1 += k[0] * w; v.y0 += k[1] * h; v.y1 += k[1] * h; this.later(); } });
  }
  size() { const b = this.cv.getBoundingClientRect(); if (!b.width || !b.height) return; const d = window.devicePixelRatio || 1; this.w = b.width; this.h = b.height; this.cv.width = Math.round(b.width * d); this.cv.height = Math.round(b.height * d); this.d = d; this.square(); this.later(); }
  square() { const v = this.view; if (!v.sq || !this.w) return; const m = (v.y0 + v.y1) / 2, h = (v.x1 - v.x0) * this.h / this.w / 2; v.y0 = m - h; v.y1 = m + h; }
  px(x) { return (x - this.view.x0) / (this.view.x1 - this.view.x0) * this.w; }
  py(y) { return (this.view.y1 - y) / (this.view.y1 - this.view.y0) * this.h; }
  X(p) { return this.view.x0 + p / this.w * (this.view.x1 - this.view.x0); }
  Y(p) { return this.view.y1 - p / this.h * (this.view.y1 - this.view.y0); }
  set(curves, scatter) { this.curves = curves; this.scatter = scatter || []; this.mark = null; this.later(); }
  home() { this.view = { x0: -10, x1: 10, y0: -10, y1: 10, sq: true }; this.mark = null; this.square(); this.later(); }
  fit() {                             // show the points, or the zeros and turning points
    let P = this.scatter.map(p => p.slice()); if (!P.length) { const keep = this.view; this.view = { x0: -60, x1: 60, y0: -1e5, y1: 1e5 }; this.poi(); P = this.pts.filter(p => p.k !== 'cross' || Math.abs(p.y) < 1e4).map(p => [p.x, p.y]); this.view = keep; }
    if (!P.length) return this.home();
    const r = (a, min) => { let lo = Math.min(0, ...a), hi = Math.max(0, ...a); const w = Math.max(hi - lo, min); return [lo - w * .15, hi + w * .15]; };
    const [x0, x1] = r(P.map(p => p[0]), 4), [y0, y1] = r(P.map(p => p[1]), 4); this.view = { x0, x1, y0, y1, sq: false }; this.mark = null; this.later();
  }
  zoom(k, cx, cy) { const v = this.view; if (cx === undefined) { cx = (v.x0 + v.x1) / 2; cy = (v.y0 + v.y1) / 2; } const w = (v.x1 - v.x0) * k; if (w < 1e-5 || w > 1e8) return; v.x0 = cx + (v.x0 - cx) * k; v.x1 = cx + (v.x1 - cx) * k; v.y0 = cy + (v.y0 - cy) * k; v.y1 = cy + (v.y1 - cy) * k; this.later(); }
  later() { if (this.raf) return; this.raf = requestAnimationFrame(() => { this.raf = 0; this.draw(); clearTimeout(this.pt); this.pt = setTimeout(() => { this.poi(); this.draw(); if (this.o.moved) this.o.moved(this.view); }, 140); }); }
  poi() {
    const v = this.view, P = [], add = (x, y, k, t) => { x = E.snap(x); if (!Number.isFinite(y) || y < v.y0 - 1e-9 || y > v.y1 + 1e-9 || x < v.x0 || x > v.x1) return; const near = P.find(p => Math.abs(p.x - x) < 1e-6 && Math.abs(p.y - y) < 1e-6); if (near) { if (!near.t.includes(t)) near.t += ', ' + t; } else P.push({ x, y: E.snap(y), k, t }); };
    const L = this.curves.filter(c => c.f), N = 500;
    L.forEach(c => {
      const f = c.f;
      const zs = E.zeros(f, v.x0, v.x1, N); if (zs.length < 40) zs.forEach(x => add(x, 0, 'zero', 'x-intercept'));
      const y0 = f(0); add(0, y0, 'yint', 'y-intercept');
      const dx = (v.x1 - v.x0) / N; let n = 0;
      for (let i = 1; i < N && n < 40; i++) {
        const x = v.x0 + i * dx, a = f(x - dx), b = f(x), d = f(x + dx); if (![a, b, d].every(Number.isFinite)) continue;
        const s = b >= a && b > d ? -1 : b <= a && b < d ? 1 : 0; if (!s || (a === b && b === f(x - 2 * dx))) continue;
        const m = E.golden(t => { const y = f(t); return Number.isNaN(y) ? Infinity : s * y; }, x - dx, x + dx), sm = E.snap(m), use = Math.abs(sm - m) < 2e-6 * Math.max(1, Math.abs(m)) && Number.isFinite(f(sm)) ? sm : m, ym = f(use);
        if (Math.abs(ym - b) > (v.y1 - v.y0) * 2) continue; add(use, ym, 'turn', s < 0 ? 'maximum' : 'minimum'); n++;
      }
    });
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const zs = E.zeros(x => L[i].f(x) - L[j].f(x), v.x0, v.x1, N); if (zs.length < 40) zs.forEach(x => add(x, L[i].f(x), 'cross', 'the graphs cross')); }
    this.pts = P;
  }
  css(n) { return getComputedStyle(this.cv).getPropertyValue(n).trim(); }
  draw() {
    if (!this.w) return; const c = this.c, v = this.view, W = this.w, H = this.h; c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, W, H); c.lineJoin = 'round';
    const ink = this.css('--ink'), grid = this.css('--grid'), grid2 = this.css('--grid2'), paper = this.css('--screen');
    const sx = nice((v.x1 - v.x0) / (W / 46)), sy = v.sq ? sx : nice((v.y1 - v.y0) / (H / 40));
    const lines = (step, lo, hi, fn, col) => { c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); for (let k = Math.ceil(lo / step); k * step <= hi; k++) fn(k * step); c.stroke(); };
    const vx = x => { const p = Math.round(this.px(x)) + .5; c.moveTo(p, 0); c.lineTo(p, H); }, hy = y => { const p = Math.round(this.py(y)) + .5; c.moveTo(0, p); c.lineTo(W, p); };
    const minor = s => /^2/.test(String(s / Math.pow(10, Math.floor(Math.log10(s) + 1e-9)))) ? s / 2 : s / 5;
    if (W / ((v.x1 - v.x0) / minor(sx)) > 7) { lines(minor(sx), v.x0, v.x1, vx, grid2); lines(minor(sy), v.y0, v.y1, hy, grid2); }
    lines(sx, v.x0, v.x1, vx, grid); lines(sy, v.y0, v.y1, hy, grid);
    this.curves.forEach(k => this.shade(k));
    c.strokeStyle = ink; c.lineWidth = 1.6; c.beginPath(); vx(0); hy(0); c.stroke();
    c.font = '600 11px ui-rounded, "SF Pro Rounded", system-ui, sans-serif'; c.lineWidth = 3; c.strokeStyle = paper; c.fillStyle = ink;
    const text = (s, x, y, al, bl) => { c.textAlign = al; c.textBaseline = bl; c.lineWidth = 3; c.strokeStyle = paper; c.strokeText(s, x, y); c.fillText(s, x, y); };
    const ay = Math.min(H - 16, Math.max(2, this.py(0) + 4)), ax = Math.min(W - 6, Math.max(26, this.px(0) - 5));
    for (let k = Math.ceil(v.x0 / sx); k * sx <= v.x1; k++) if (k) { const p = this.px(k * sx); if (p > 12 && p < W - 12) text(fmt(k * sx, 6), p, ay, 'center', 'top'); }
    for (let k = Math.ceil(v.y0 / sy); k * sy <= v.y1; k++) if (k) { const p = this.py(k * sy); if (p > 10 && p < H - 10) text(fmt(k * sy, 6), ax, p, 'right', 'middle'); }
    this.curves.forEach((k, i) => this.curve(k, i === this.sel));
    this.scatter.forEach(p => { c.fillStyle = ink; c.beginPath(); c.arc(this.px(p[0]), this.py(p[1]), 4.5, 0, 7); c.fill(); });
    this.pts.forEach(p => { c.fillStyle = paper; c.strokeStyle = this.css('--muted'); c.lineWidth = 2; c.beginPath(); c.arc(this.px(p.x), this.py(p.y), 4, 0, 7); c.fill(); c.stroke(); });
    if (this.mark) this.label(this.mark, ink, paper);
  }
  label(m, ink, paper) {
    const c = this.c, x = this.px(m.x), y = this.py(m.y), s = `(${fmt(m.x)}, ${fmt(m.y)})`; c.fillStyle = m.color || ink; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.strokeStyle = paper; c.lineWidth = 2; c.stroke();
    c.font = '700 15px ui-rounded, "SF Pro Rounded", system-ui, sans-serif'; const w1 = c.measureText(s).width; c.font = '600 12px ui-rounded, "SF Pro Rounded", system-ui, sans-serif'; const w = Math.max(w1, m.t ? c.measureText(m.t).width : 0) + 18, h = m.t ? 42 : 27;
    let bx = Math.min(this.w - w - 4, Math.max(4, x - w / 2)), by = y - h - 12; if (by < 4) by = Math.min(this.h - h - 4, y + 14);
    c.fillStyle = ink; c.beginPath(); c.roundRect ? c.roundRect(bx, by, w, h, 8) : c.rect(bx, by, w, h); c.fill(); c.fillStyle = paper; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 15px ui-rounded, "SF Pro Rounded", system-ui, sans-serif'; c.fillText(s, bx + w / 2, by + 14); if (m.t) { c.font = '600 12px ui-rounded, "SF Pro Rounded", system-ui, sans-serif'; c.fillText(m.t, bx + w / 2, by + 31); }
  }
  shade(k) {
    if (k.rel === '=' || k.hide) return; const c = this.c, W = this.w, H = this.h; c.save(); c.globalAlpha = .2; c.fillStyle = k.color;
    if (k.side && !k.conds) {
      const up = k.side === '>' || k.side === '≥'; let open = false; c.beginPath();
      const end = up ? 0 : H; let last = 0;
      for (let p = 0; p <= W + 1; p++) { const y = k.f(this.X(p)); if (Number.isFinite(y)) { const q = Math.max(-5, Math.min(H + 5, this.py(y))); if (!open) { c.moveTo(p, end); open = true; } c.lineTo(p, q); last = p; } else if (open) { c.lineTo(last, end); c.closePath(); open = false; } }
      if (open) { c.lineTo(last, end); c.closePath(); } c.fill();
    } else {
      const s = 3, T = { '<': v => v < 0, '≤': v => v <= 0, '>': v => v > 0, '≥': v => v >= 0 }, F = k.F || ((x, y) => y - k.raw(x, NaN)), t = T[k.rel];
      for (let px = 0; px < W; px += s) { let from = -1; const x = this.X(px + s / 2); for (let py = 0; py <= H + s; py += s) { const y = this.Y(py + s / 2), on = py < H && t(F(x, y)) && k.ok(x, y); if (on && from < 0) from = py; if (!on && from >= 0) { c.fillRect(px, from, s, py - from); from = -1; } } }
    }
    c.restore();
  }
  curve(k, sel) {
    if (k.hide) return; const c = this.c, W = this.w, H = this.h, v = this.view; c.save(); c.strokeStyle = k.color; c.lineWidth = sel ? 3.6 : 2.6; if (k.rel === '<' || k.rel === '>') c.setLineDash([8, 6]);
    c.beginPath(); const dots = [];
    if (k.f) {
      const f = k.f, clip = y => Math.max(-1e4, Math.min(1e4, this.py(y))); let y0 = NaN, x0 = 0, pen = false;
      const edge = (a, b) => { for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (Number.isFinite(f(m))) a = m; else b = m; } return a; };
      const mark = e => { if (!k.conds) return; const s = E.snap(e), yy = k.raw(s, NaN); if (Number.isFinite(yy)) dots.push([s, yy, k.ok(s, yy)]); };
      for (let p = -1; p <= W + 1; p += .75) {
        const x = this.X(p), y = f(x);
        if (Number.isFinite(y)) {
          if (!pen) { if (p > -1) { const e = edge(x, x0); c.moveTo(this.px(e), clip(f(e))); c.lineTo(p, clip(y)); mark(e); } else c.moveTo(p, clip(y)); pen = true; }
          else {
            const a = this.py(y0), b = this.py(y); let cut = false;
            if (Math.abs(a - b) > H * .6) { const m = this.py(f((x + x0) / 2)); cut = !(m >= Math.min(a, b) - 1 && m <= Math.max(a, b) + 1) || (((a < 0 && b > H) || (b < 0 && a > H)) && Math.abs(f((x + x0) / 2 + (x - x0) * .01)) > Math.abs(y) * 5); if (!cut && (y0 > 0) !== (y > 0)) { let l = x0, r = x, yl = y0; for (let i = 0; i < 24; i++) { const mm = (l + r) / 2, ym = f(mm); if ((ym > 0) === (yl > 0)) { l = mm; yl = ym; } else r = mm; } cut = Math.abs(f(l) - f(r)) > (v.y1 - v.y0) * 2; } }
            else if (k.name && Math.abs(a - b) > 6) { let l = x0, r = x; for (let i = 0; i < 24; i++) { const mm = (l + r) / 2, ym = f(mm); if (Math.abs(ym - f(l)) < Math.abs(ym - f(r))) l = mm; else r = mm; } cut = Math.abs(this.py(f(l)) - this.py(f(r))) > 5; }
            cut ? c.moveTo(p, clip(y)) : c.lineTo(p, clip(y));
          }
        } else if (pen) { const e = edge(x0, x); c.lineTo(this.px(e), clip(f(e))); mark(e); pen = false; }
        x0 = x; y0 = y;
      }
    } else if (k.vert) {
      E.zeros(x => k.F(x, 0), v.x0, v.x1, 800).forEach(x => { if (!k.conds) { c.moveTo(this.px(x), 0); c.lineTo(this.px(x), H); return; } let on = false; for (let p = 0; p <= H; p++) { const g = k.ok(x, this.Y(p)); if (g && !on) c.moveTo(this.px(x), p); if (g) c.lineTo(this.px(x), p); on = g; } });
    } else {
      const s = 4, nx = Math.ceil(W / s), ny = Math.ceil(H / s), V = []; for (let j = 0; j <= ny; j++) { const r = new Float64Array(nx + 1), y = this.Y(j * s); for (let i = 0; i <= nx; i++) r[i] = k.F(this.X(i * s), y); V.push(r); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const q = [V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]]; if (q.some(Number.isNaN)) continue; if (k.conds && !k.ok(this.X((i + .5) * s), this.Y((j + .5) * s))) continue;
        const e = [], t = (a, b) => a / (a - b); if (q[0] > 0 !== q[1] > 0) e.push([i + t(q[0], q[1]), j]); if (q[1] > 0 !== q[2] > 0) e.push([i + 1, j + t(q[1], q[2])]); if (q[3] > 0 !== q[2] > 0) e.push([i + t(q[3], q[2]), j + 1]); if (q[0] > 0 !== q[3] > 0) e.push([i, j + t(q[0], q[3])]);
        for (let n = 0; n + 1 < e.length; n += 2) { c.moveTo(e[n][0] * s, e[n][1] * s); c.lineTo(e[n + 1][0] * s, e[n + 1][1] * s); }
      }
    }
    c.stroke(); c.setLineDash([]); dots.forEach(d => { c.beginPath(); c.arc(this.px(d[0]), this.py(d[1]), 4.6, 0, 7); c.fillStyle = d[2] ? k.color : this.css('--screen'); c.fill(); c.lineWidth = 2.2; c.stroke(); }); c.restore();
  }
  hit(x, y) { let best = null, bd = 24; this.curves.forEach((k, i) => { if (!k.f || k.hide) return; for (let d = -10; d <= 10; d += 2) { const yy = k.f(this.X(x + d)); if (Number.isFinite(yy)) { const q = Math.hypot(d, this.py(yy) - y); if (q < bd) { bd = q; best = i; } } } }); return best; }
  at(e) { const b = this.cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  down(e) { try { this.cv.setPointerCapture(e.pointerId); } catch (x) {} const p = this.at(e); this.ptr.set(e.pointerId, p); this.st = { p, moved: false, trace: this.ptr.size === 1 ? this.hit(p[0], p[1]) : null }; if (this.ptr.size === 2) this.st.moved = true; }
  moveP(e) {
    if (!this.ptr.has(e.pointerId)) return; const was = this.ptr.get(e.pointerId), p = this.at(e), v = this.view;
    if (this.ptr.size === 2) { const o = [...this.ptr].find(q => q[0] !== e.pointerId)[1], d0 = Math.hypot(was[0] - o[0], was[1] - o[1]), d1 = Math.hypot(p[0] - o[0], p[1] - o[1]); this.ptr.set(e.pointerId, p); if (d0 > 10 && d1 > 10) this.zoom(d0 / d1, this.X((p[0] + o[0]) / 2), this.Y((p[1] + o[1]) / 2)); return; }
    if (!this.st.moved && Math.hypot(p[0] - this.st.p[0], p[1] - this.st.p[1]) < 6) return; this.st.moved = true; this.ptr.set(e.pointerId, p);
    if (this.st.trace !== null) { const k = this.curves[this.st.trace], x = Number(this.X(p[0]).toPrecision(4)), y = k.f(x); if (Number.isFinite(y)) { this.mark = { x, y, color: k.color, t: k.name ? k.name + '(x)' : '' }; const near = this.pts.find(q => Math.abs(this.px(q.x) - p[0]) < 7 && Math.abs(q.y - k.f(q.x)) < 1e-6); if (near) this.mark = { ...near, color: k.color }; } return this.later(); }
    const dx = (was[0] - p[0]) / this.w * (v.x1 - v.x0), dy = (p[1] - was[1]) / this.h * (v.y1 - v.y0); v.x0 += dx; v.x1 += dx; v.y0 += dy; v.y1 += dy; this.later();
  }
  up(e) {
    const p = this.at(e), st = this.st; this.ptr.delete(e.pointerId); if (!st || e.type === 'pointercancel') return;
    if (!st.moved) {
      let best = null, bd = 26; this.pts.forEach(q => { const d = Math.hypot(this.px(q.x) - p[0], this.py(q.y) - p[1]); if (d < bd) { bd = d; best = q; } });
      if (best) this.mark = { ...best }; else { const i = this.hit(p[0], p[1]); if (i !== null) { const k = this.curves[i], x = Number(this.X(p[0]).toPrecision(4)); this.mark = { x, y: k.f(x), color: k.color, t: k.name ? k.name + '(x)' : '' }; } else this.mark = null; }
      if (this.o.tap) this.o.tap(this.mark); this.later();
    } else if (this.mark && this.o.tap) this.o.tap(this.mark, true);
  }
}
root.GRAPH = { Graph, build, fmt };
})(this);

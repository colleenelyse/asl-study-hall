/* asl.cool/algebra1 (copied from algebra2/grid.js 2026-12-15) — grid walks and scratch paper starts (2026-12-15, Colleen). Plain ES5. Uses GEO.fig (fig.js) and KGRID (kit/gridwalk.js).
   GEO.walk(it, pick, right) → options for KGRID.html, or null. Every walk works the answer out from the figure or table itself and checks it
   against the question's own right answer; if they disagree, or the question is a kind it does not know, it returns null and the page shows
   the written steps as before.
   GEO.start(it) → { html } the blank setup for Scratch Paper ("Show Me How to Start"), or null. It sets up the work; it never fills in the answer. */
(function (root) {
  var GEO = root.GEO, E = 1e-6;
  function pl(t) { return String(t == null ? '' : t).replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/²/g, '^2').replace(/³/g, '^3').replace(/[−–]/g, '-').replace(/\s+/g, ' ').trim(); }
  function near(a, b) { return Math.abs(a - b) < 1e-4; }
  function N(v) {
    if (near(v, Math.round(v))) return String(Math.round(v)).replace('-', '−');
    var s = v < 0 ? '−' : '', a = Math.abs(v), d;
    if (near(a * 10, Math.round(a * 10))) return s + Math.round(a * 10) / 10;
    for (d = 3; d <= 12; d++) if (near(a * d, Math.round(a * d))) return s + Math.round(a * d) + '/' + d;
    return s + Math.round(a * 100) / 100;
  }
  function par(v) { return v < 0 ? '(' + N(v) + ')' : N(v); }
  function P(x, y) { return '(' + N(x) + ', ' + N(y) + ')'; }
  function num(t) { var u = pl(t).replace(/^.*=\s*/, '').replace(/[$,]/g, ''), m = u.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?(?![\d.)(x])/); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; }
  function nums(t) { var o = [], m, re = /(±)?(-?\d+(?:\.\d+)?)(?:\/(\d+))?/g, s = pl(t).replace(/[a-z]\(x\)/g, ''); while ((m = re.exec(s))) { var v = +m[2] / (m[3] ? +m[3] : 1); o.push(v); if (m[1]) o.push(-v); } return o; }
  function pairs(t) { var o = [], m, re = /\((-?\d+(?:\.\d+)?), ?(-?\d+(?:\.\d+)?)\)/g, s = pl(t); while ((m = re.exec(s))) o.push([+m[1], +m[2]]); return o; }
  function sameSet(a, b) { a = a.slice().sort(cmp); b = b.slice().sort(cmp); return a.length === b.length && a.every(function (v, i) { return near(v, b[i]); }); }
  function cmp(a, b) { return a - b; }
  function list(a) { a = a.slice(); return a.length < 2 ? a.join('') : a.length === 2 ? a.join(' and ') : a.slice(0, -1).join(', ') + ', and ' + a[a.length - 1]; }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function uniq(a) { var o = []; a.forEach(function (v) { if (!o.some(function (w) { return near(v, w); })) o.push(v); }); return o; }
  function js(t) { var s = pl(t).replace(/\|([^|]+)\|/g, 'abs($1)').replace(/ /g, '').replace(/(\d)(?=[a-z(])/g, '$1*').replace(/([xh)])(?=[x(])/g, '$1*').replace(/h/g, 'x'); s = s.replace(/(x|\([^()]*\))\^(\d)/g, 'pow($1,$2)'); if (/[^\d+\-*\/().,xabspow]/.test(s)) return null; try { GEO.fnOf(s)(1); return s; } catch (e) { return null; } }

  /* the drawn function: every piece, its ends, and any extra dots */
  function curve(f, which) {
    var fns = [].concat(f.fn || []); if (which != null) fns = [fns[which]]; if (!fns[0]) return null;
    var g = f.grid, dots = which != null ? [] : (f.pt || []), xa = g[0], xb = g[1];
    function at(x, loose) {
      var d = dots.filter(function (z) { return near(z[0], x) && z[2] === 'closed'; })[0]; if (d) return d[1];
      for (var pass = 0; pass < (loose ? 2 : 1); pass++) for (var i = 0; i < fns.length; i++) { var F = fns[i], D = F.d; if (D && (x < D[0] - E || x > D[1] + E)) continue; if (!pass && D && ((near(x, D[0]) && F.l === 'open') || (near(x, D[1]) && F.r === 'open'))) continue; var y = GEO.fnOf(F.e)(x); if (isFinite(y)) return Math.abs(y) < 1e-9 ? 0 : y; }
      return NaN;
    }
    function hits(c) {
      var o = []; fns.forEach(function (F) {
        var h = GEO.fnOf(F.e), a = Math.max(xa, F.d ? F.d[0] : xa), b = Math.min(xb, F.d ? F.d[1] : xb), n = 2400, pv = NaN, pd = NaN, px = a;
        for (var i = 0; i <= n; i++) { var x = a + (b - a) * i / n, d = h(x) - c; if (Math.abs(d) < 1e-9) o.push(x); else if (isFinite(pv) && pv * d < 0 && Math.abs(pv) > 1e-9) { var lo = px, hi = x; for (var k = 0; k < 60; k++) { var m = (lo + hi) / 2; if ((h(m) - c) * pv > 0) lo = m; else hi = m; } o.push((lo + hi) / 2); } else if (i > 1 && Math.abs(pv) < 1e-3 && Math.abs(pv) < Math.abs(d) && Math.abs(pv) < Math.abs(pd)) { var sn = Math.round(px * 6) / 6; if (Math.abs(h(sn) - c) < 1e-7) o.push(sn); } pd = pv; pv = d; px = x; }
        for (i = Math.ceil(a * 6); i <= b * 6; i++) if (Math.abs(h(i / 6) - c) < 1e-9) o.push(i / 6);
      });
      dots.forEach(function (z) { if (z[2] === 'closed' && near(z[1], c)) o.push(z[0]); });
      return uniq(o).filter(function (x) { return near(at(x), c); }).sort(cmp);
    }
    function trace(lo, hi, col, back, arrow) { return fns.filter(function (F) { var a = Math.max(lo, F.d ? F.d[0] : xa), b = Math.min(hi, F.d ? F.d[1] : xb); return b > a + E; }).map(function (F) { return ['tr', F.e, Math.max(lo, F.d ? F.d[0] : xa), Math.min(hi, F.d ? F.d[1] : xb), col, back, arrow]; }); }
    return { at: at, hits: hits, trace: trace, g: g, fns: fns, e: fns[0].e, inY: function (y) { return y >= g[2] && y <= g[3]; }, inX: function (x) { return x >= g[0] && x <= g[1]; } };
  }
  function touch(K, r) { var d = 0.02, a = K.at(r - d), b = K.at(r + d); return isFinite(a) && isFinite(b) && a * b > 0; }
  function vertex(K) { /* the one turning point of a V or a parabola */
    var lo = K.g[0], hi = K.g[1], f = GEO.fnOf(K.e), best = null; for (var i = Math.ceil(lo * 12); i <= hi * 12; i++) { var x = i / 12, y = f(x), l = f(x - 1 / 12), r = f(x + 1 / 12); if ((y < l && y < r) || (y > l && y > r)) { if (best) return null; best = [x, y, y < l ? 1 : -1]; } } return best; }
  function iv(seg) {
    var t = pl(seg).replace(/,\s*or\s.*$/i, ''), out = [], m, n = function (v) { return /∞/.test(v) ? (v.charAt(0) === '-' ? -Infinity : Infinity) : +v; }; if (/all real/i.test(t)) return [{ lo: -Infinity, hi: Infinity }];
    var re = /([\[(])\s*(-?∞|-?\d+(?:\.\d+)?)\s*,\s*(-?∞|-?\d+(?:\.\d+)?)\s*([\])])/g; while ((m = re.exec(t))) { if (!(n(m[2]) < n(m[3]))) return null; out.push({ lo: n(m[2]), hi: n(m[3]), lc: m[1] === '[', hc: m[4] === ']' }); } if (out.length) return out;
    if ((m = t.match(/(-?\d+(?:\.\d+)?)\s*(<|≤)\s*[a-z]\s*(<|≤)\s*(-?\d+(?:\.\d+)?)/))) return [{ lo: +m[1], hi: +m[4], lc: m[2] === '≤', hc: m[3] === '≤' }];
    if ((m = t.match(/[a-z]\s*(<|≤|>|≥)\s*(-?\d+(?:\.\d+)?)/))) return /[<≤]/.test(m[1]) ? [{ lo: -Infinity, hi: +m[2], hc: m[1] === '≤' }] : [{ lo: +m[2], hi: Infinity, lc: m[1] === '≥' }];
    return null;
  }

  /* ---------- pieces of a walk ---------- */
  /* find f(a): over on the x-axis, up or down to the graph, across to the y-axis */
  function evalSteps(K, a, f, words) {
    var y = K.at(a), s = [], w = words || {}; f = f || 'f';
    s.push({ h: w.a || '<b>' + f + '(' + N(a) + ')</b> means x = ' + N(a) + '. Find <b>' + N(a) + '</b> on the x-axis.', m: [['ring', a, 0], ['dot', a, 0]] });
    if (!isFinite(y)) { s.push({ h: 'Look straight up and down from x = ' + N(a) + '. There is <b>no filled dot and no line</b> here, so ' + f + '(' + N(a) + ') is <b>undefined</b>.', m: [['vl', a, 'bad']].concat(isFinite(K.at(a, 1)) ? [['ring', a, K.at(a, 1), 'bad']] : []) }); return { s: s, y: y }; }
    if (near(y, 0)) s.push({ h: 'The graph is right on the x-axis here, so you don’t go up or down: y = <b>0</b>.', m: [['ring', a, 0], ['dot', a, 0, P(a, 0), 'good']] });
    else {
      s.push({ h: 'Go straight <b>' + (y > 0 ? 'up' : 'down') + '</b> until you hit the graph.', m: [['seg', a, 0, a, y, 'look'], ['dot', a, y, '', 'good'], ['ring', a, y]] });
      s.push({ h: near(a, 0) ? 'You are already on the y-axis. Read the height: <b>' + N(y) + '</b>.' : 'Slide straight <b>across to the y-axis</b> and read the number: <b>' + N(y) + '</b>.', m: (near(a, 0) ? [] : [['seg', a, y, 0, y, 'b']]).concat([['ring', 0, y], ['dot', a, y, P(a, y), 'good', null]]) });
    }
    s.push({ h: w.end ? w.end(y) : '<b>' + f + '(' + N(a) + ') = ' + N(y) + '</b>', m: [['ring', a, y, 'good']], end: 1 });
    return { s: s, y: y };
  }
  /* find x when f(x) = c */
  function solveSteps(K, c, w) {
    var R = K.hits(c), s = []; w = w || {};
    s.push({ h: w.a || '<b>f(x) = ' + N(c) + '</b> means y = ' + N(c) + '. Find <b>' + N(c) + '</b> on the y-axis and slide across.', m: [['ring', 0, c], ['hl', c, 'look']] });
    if (!R.length) return { s: s, R: R };
    s.push({ h: 'Stop everywhere that line hits the graph: <b>' + R.length + (R.length > 1 ? ' places' : ' place') + '</b>.', m: R.map(function (x) { return ['dot', x, c, '', 'good']; }).concat(R.map(function (x) { return ['ring', x, c]; })) });
    if (!near(c, 0)) s.push({ h: 'From each one, go straight to the <b>x-axis</b> and read x.', m: R.map(function (x) { return ['seg', x, c, x, 0, 'b']; }).concat(R.map(function (x) { return ['dot', x, 0, 'x = ' + N(x), 'b', 's']; })) });
    s.push({ h: w.end || '<b>x = ' + list(R.map(N)) + '</b>', m: R.map(function (x) { return ['ring', x, 0, 'good']; }), end: 1 });
    return { s: s, R: R };
  }
  function rootSteps(K, R, say) {
    var s = [{ h: say || 'An x-intercept is where the graph meets the <b>x-axis</b>. On that line, y = 0. Trace along it.', m: [['axis', 'x']] }];
    R.forEach(function (r) { var b = touch(K, r); s.push({ h: (b ? 'It <b>touches and bounces</b> at' : 'It <b>crosses</b> at') + (near(r * 2, Math.round(r * 2)) ? ' x = <b>' + N(r) + '</b>, the point ' + P(r, 0) : ' about x = <b>' + N(r) + '</b>') + '.', m: [['ring', r, 0], ['dot', r, 0, N(r), b ? 'look' : 'good', 'n']] }); });
    return s;
  }
  function domSteps(K, ivs, ax) {
    var s = [], X = ax === 'x', w = X ? ['left', 'right'] : ['down', 'up'], g = K.g;
    s.push({ h: X ? '<b>Domain</b> is every x the graph uses. Follow the graph from its <b>left</b> end to its <b>right</b> end.' : '<b>Range</b> is every y the graph uses. Find its <b>lowest</b> point and its <b>highest</b> point.', m: K.trace(g[0], g[1], 'look') });
    function spot(v) { if (X) return [v, K.at(v, 1)]; var best = null, bd = 1e9; for (var i = 0; i <= 2000; i++) { var x = g[0] + (g[1] - g[0]) * i / 2000, y = K.at(x, 1); if (Math.abs(y - v) < bd - 1e-7) { bd = Math.abs(y - v); best = x; } } return [Math.round(best * 60) / 60, v]; }
    ivs.forEach(function (b, n) {
      [['lo', 'lc', 0], ['hi', 'hc', 1]].forEach(function (e) {
        var v = b[e[0]], c = b[e[1]], p, edge = X ? (e[2] ? 'right' : 'left') : (e[2] ? 'top' : 'bottom');
        if (!isFinite(v)) { s.push({ h: 'At the ' + edge + ', the arrow means it keeps going ' + w[e[2]] + ' <b>forever</b>: ' + (e[2] ? '∞' : '−∞') + '. Infinity always gets ( ).', m: X ? K.trace(e[2] ? g[1] - (g[1] - g[0]) * 0.3 : g[0], e[2] ? g[1] : g[0] + (g[1] - g[0]) * 0.3, 'b', !e[2], 1) : [['axis', 'y']] }); return; }
        p = spot(v); s.push({ h: 'The ' + (ivs.length > 1 ? (n ? 'next' : 'first') + ' part’s ' : '') + edge + ' end is at ' + (X ? 'x' : 'y') + ' = <b>' + N(v) + '</b>. ' + (c ? 'It is included (filled dot or solid graph), so use <b>' + (e[2] ? ']' : '[') + '</b>.' : 'Open circle: not included, so use <b>' + (e[2] ? ')' : '(') + '</b>.'), m: [['ring', p[0], p[1]], X ? ['seg', p[0], p[1], p[0], 0, 'look'] : ['seg', p[0], p[1], 0, p[1], 'look']] });
      });
    });
    s.push({ h: (X ? 'Domain' : 'Range') + ': mark it on the <b>' + ax + '-axis</b>. <b>' + ivs.map(function (b) { return (b.lc ? '[' : '(') + (isFinite(b.lo) ? N(b.lo) : '−∞') + ', ' + (isFinite(b.hi) ? N(b.hi) : '∞') + (b.hc ? ']' : ')'); }).join(' ∪ ') + '</b>', m: ivs.map(function (b) { return ['band', ax, b.lo, b.hi, b.lc, b.hc, 'good']; }), end: 1 });
    return s;
  }
  function incSteps(K, ivs, up) {
    var s = [{ h: 'Put your finger on the <b>left</b> end and move <b>right</b>. Watch for where the graph goes <b>' + (up ? 'up' : 'down') + '</b>.', m: [['axis', 'x']] }], g = K.g, ok = true;
    ivs.forEach(function (b) {
      var lo = Math.max(b.lo, g[0]), hi = Math.min(b.hi, g[1]), y1 = K.at(lo + (hi - lo) * 0.4, 1), y2 = K.at(lo + (hi - lo) * 0.6, 1); if ((y2 > y1) !== up) ok = false;
      s.push({ h: 'Here it goes <b>' + (up ? 'up' : 'down') + '</b>: ' + (isFinite(b.lo) ? 'from x = ' + N(b.lo) : 'from the far left') + (isFinite(b.hi) ? ' to x = ' + N(b.hi) : ' and on forever to the right') + '.', m: K.trace(lo, hi, 'look', false, 1).concat([b.lo, b.hi].filter(function (v) { return isFinite(v); }).map(function (v) { return ['ring', v, K.at(v, 1)]; })) });
      s.push({ h: 'Answer with <b>x-values</b>: drop to the x-axis and mark it there, not on the y-axis.', m: [b.lo, b.hi].filter(function (v) { return isFinite(v); }).map(function (v) { return ['seg', v, K.at(v, 1), v, 0, 'b']; }).concat([['band', 'x', b.lo, b.hi, b.lc, b.hc, 'good']]) });
    });
    if (ok) s[s.length - 1].end = 1; return ok ? s : null;
  }
  function vertSteps(V, say) { return [{ h: say || 'Find the <b>turning point</b>. That is the vertex.', m: [['ring', V[0], V[1]], ['dot', V[0], V[1], P(V[0], V[1]), 'good', V[2] > 0 ? 's' : 'n']] }]; }

  function slopeWalk(x1, y1, x2, y2, R, spec, unit) {
    if (x1 > x2) { var t = x1; x1 = x2; x2 = t; t = y1; y1 = y2; y2 = t; } var dy = y2 - y1, dx = x2 - x1; if (!near(dy / dx, R)) return null;
    if (!spec) { var ns = function (r) { var e = Math.pow(10, Math.floor(Math.log(r / 7) / Math.LN10)), f = r / 7 / e; return Math.max(1, (f < 1.2 ? 1 : f < 2.4 ? 2 : f < 6 ? 5 : 10) * e); }, big = Math.max(Math.abs(y1), Math.abs(y2)) > 40 || Math.abs(x1) > 40, lo = Math.min(y1, y2), hi = Math.max(y1, y2), padx = Math.max(1, dx * 0.3), sy = ns((hi - lo) * 1.5 + 1), sx = ns(dx * 1.6); spec = { grid: big ? [x1 - padx, x2 + padx, Math.floor((lo - sy * 1.2) / sy) * sy, Math.ceil((hi + sy * 1.2) / sy) * sy] : [Math.min(0, x1) - 2, Math.max(0, x2) + 2, Math.min(0, lo) - 2, Math.max(0, hi) + 2], step: big ? [sx, sy] : [1, (Math.max(0, hi) - Math.min(0, lo)) > 14 ? 2 : 1] }; }
    var dirw = dy > 0 ? 'up' : 'down';
    return { f: spec, s: [
      { h: 'Find the first point. At x = <b>' + N(x1) + '</b>, y = <b>' + N(y1) + '</b>.', m: [['ring', x1, y1], ['dot', x1, y1, P(x1, y1), 'look', dy > 0 ? 's' : 'n']] },
      { h: 'Find the second point. At x = <b>' + N(x2) + '</b>, y = <b>' + N(y2) + '</b>.', m: [['ring', x2, y2], ['dot', x2, y2, P(x2, y2), 'look', dy > 0 ? 'n' : 's']] },
      { h: 'Connect them with a straight line. You want the <b>slope of this line</b>.', m: [['line', x1, y1, x2, y2, 'p']] },
      { h: '<b>Change in y</b>: from ' + N(y1) + ' to ' + N(y2) + ' is ' + N(y2) + ' − ' + par(y1) + ' = <b>' + N(dy) + '</b>' + (dy ? ' (' + dirw + ').' : ' (flat).'), m: [['seg', x1, y1, x1, y2, 'bad', (dy > 0 ? '+' : '') + N(dy)]] },
      { h: '<b>Change in x</b>: from ' + N(x1) + ' to ' + N(x2) + ' is ' + N(x2) + ' − ' + par(x1) + ' = <b>' + N(dx) + '</b> (right).', m: [['seg', x1, y2, x2, y2, 'b', '+' + N(dx)]] },
      { h: 'y on top, x on the bottom: <b>' + N(dy) + '/' + N(dx) + (N(dy) + '/' + N(dx) === (/\d\.\d/.test(unit) ? N(Math.round(R * 100) / 100) : N(R)) ? '' : ' = ' + (/\d\.\d/.test(unit) ? N(Math.round(R * 100) / 100) : N(R))) + '</b>' + (dy ? '. The line goes ' + dirw + ', so it is ' + (dy > 0 ? 'positive.' : 'negative.') : '.'), m: [['ring', x1, y1, 'good'], ['ring', x2, y2, 'good']], end: 1 }] };
  }



  /* ---------- Algebra 1 tables (2026-12-15) ---------- */
  function a1pts(R) {
    var o = [], i, j;
    if (R.length === 2 && R[0].length >= 3) { for (j = 1; j < R[0].length; j++) { var x = num(R[0][j]), y = num(R[1][j]); if (!isFinite(y)) return null; o.push({ x: x, y: y, xc: [0, j], yc: [1, j] }); } return { pts: o, lay: 'h' }; }
    if (R.length >= 3 && R[0].length === 3 && R[0][1] === '' && R[1][1] === '→') { for (i = 1; i < R.length; i++) o.push({ x: num(R[i][0]), y: num(R[i][2]), xs: R[i][0], ys: R[i][2], xc: [i, 0], yc: [i, 2] }); return { pts: o, lay: 'm' }; }
    if (R.length >= 3 && R[0].length === 3 && !isNaN(num(R[1][1])) && !isNaN(num(R[1][2]))) { for (i = 1; i < R.length; i++) o.push({ x: num(R[i][1]), y: num(R[i][2]), xc: [i, 1], yc: [i, 2] }); return { pts: o, lay: 'v' }; }
    return null;
  }
  function a1Table(it, q, right, r) {
    var R = rows(it.q), m, i, j, T; if (!R) return null; var D = show(R), A = a1pts(R), mk = function (t, s2, opt) { opt = opt || {}; opt.title = t; opt.s = s2; opt.table = D; if (A && A.lay === 'm') opt.headRow = 1; else opt.head = 1; return opt; };
    var P = A && A.pts, cellc = function (c, col) { return ['cell', c[0], c[1], col]; };
    /* h(2), solve h(x) = 8 on a horizontal table */
    if (A && A.lay === 'h' && (m = q.match(/(?:Find|What is) ([a-z])\((-?\d+)\)/))) { var pt = P.filter(function (z) { return near(z.x, +m[2]); })[0]; if (!pt || !near(pt.y, num(right))) return null; return mk('Follow It in the Table', [{ h: '<b>' + m[1] + '(' + N(pt.x) + ')</b> means the input is x = ' + N(pt.x) + '. Look in the <b>x row</b>.', m: [['look', 0, 0]] }, { h: 'Find <b>' + N(pt.x) + '</b>.', m: [cellc(pt.xc), ['look', pt.xc[0], pt.xc[1]]] }, { h: 'Look straight <b>down</b>: <b>' + m[1] + '(' + N(pt.x) + ') = ' + N(pt.y) + '</b>', m: [cellc(pt.yc, 'good')], end: 1 }]); }
    if (A && A.lay === 'h' && (m = q.match(/Solve ([a-z])\(x\) = (-?\d+)/))) { var hs = P.filter(function (z) { return near(z.y, +m[2]); }); if (!hs.length || !hs.some(function (z) { return near(z.x, num(right)); })) return null; return mk('Follow It in the Table', [{ h: '<b>' + m[1] + '(x) = ' + N(+m[2]) + '</b> says the <b>output</b> is ' + N(+m[2]) + '. Look in the <b>' + m[1] + '(x) row</b>.', m: [['look', 1, 0]] }, { h: 'Slide along that row to find <b>' + N(+m[2]) + '</b>.', m: hs.map(function (z) { return cellc(z.yc); }) }, { h: 'Look straight <b>up</b> to the x row: <b>x = ' + hs.map(function (z) { return N(z.x); }).join(' and ') + '</b>', m: hs.map(function (z) { return cellc(z.xc, 'good'); }), end: 1 }]); }
    /* is it a function? */
    if (P && /function/.test(q) && (/Which input|Which value of k|Is .* a function/.test(q))) {
      var kcol = -1; for (j = 0; j < R[0].length; j++) if (R[0][j] === 'k') kcol = j; var xs = P.map(function (z, n) { return { x: kcol === j && false ? 0 : z.x, n: n }; });
      var kv = /k =/.test(right) ? num(right) : null, vals = P.map(function (z, n) { return (kcol > 0 && z.xc[1] === kcol) ? kv : z.x; }), dups = [];
      if (kcol > 0 && kv == null) return null; var seen = {}, bad = null;
      vals.forEach(function (v, n) { var key = A.lay === 'h' && isNaN(v) ? R[0][n + 1] : v; if (A.lay === 'h' && isNaN(v)) key = R[0][n + 1]; if (seen[key] != null && !near(P[seen[key]].y, P[n].y)) bad = bad || [seen[key], n, key]; else if (seen[key] == null) seen[key] = n; });
      var isF = !bad;
      if (/Which input|Which value of k/.test(q)) { if (!bad) return null; if (kv != null ? !near(bad[2], kv) : !near(num(String(bad[2])), num(right))) return null; }
      else if (isF !== /^Yes/.test(r)) return null;
      var lab = function (n) { return A.lay === 'm' ? N(P[n].x) : (isNaN(P[n].x) ? R[0][n + 1] : N(vals[n])); };
      var s2 = [{ h: 'A <b>function</b> gives every input <b>only one</b> output. So look at the <b>inputs</b> (' + (A.lay === 'm' ? 'the left column' : 'the top row') + ') and watch for one that shows up <b>twice</b>.', m: A.lay === 'm' ? [['look', 0, 0]] : [['look', 0, 0]] }];
      if (kv != null) s2.push({ h: 'The unknown <b>k</b> is an input too. If k = <b>' + N(kv) + '</b>, then ' + N(kv) + ' is an input <b>twice</b>.', m: [cellc(P[bad[0]].xc, 'look'), cellc(P[bad[1]].xc, 'look')] });
      else if (bad) s2.push({ h: 'The input <b>' + lab(bad[0]) + '</b> shows up <b>twice</b>.', m: [cellc(P[bad[0]].xc, 'look'), cellc(P[bad[1]].xc, 'look')] });
      else s2.push({ h: 'Check each input. <b>None</b> of them shows up twice' + (P.some(function (a, n) { return P.some(function (b, k2) { return k2 > n && near(a.y, b.y); }); }) + '' === 'true' ? '. The <b>outputs</b> can repeat, and that is fine. Only inputs matter.' : '.'), m: P.map(function (z) { return cellc(z.xc); }) });
      if (bad) s2.push({ h: 'Their outputs: <b>' + N(P[bad[0]].y) + '</b> and <b>' + N(P[bad[1]].y) + '</b>. One input, <b>two different outputs</b>.', m: [cellc(P[bad[0]].yc, 'bad'), cellc(P[bad[1]].yc, 'bad')] }, { h: 'That breaks the rule, so it is <b>not a function</b>. <b>' + right + '</b>', m: [cellc(P[bad[0]].xc, 'bad'), cellc(P[bad[1]].xc, 'bad')], end: 1 });
      else s2.push({ h: 'Every input has exactly one output, so it <b>is a function</b>.', m: P.map(function (z) { return cellc(z.yc, 'good'); }), end: 1 });
      return mk('Does Each Input Have One Output?', s2);
    }
    /* domain and range of a table or mapping */
    if (P && /Find the (domain|range)/.test(q) && P.every(function (z) { return isFinite(z.x); })) {
      var dom = /domain/.test(q), vs = [], ids = [], seenV = {}; P.forEach(function (z) { var v = dom ? z.x : z.y, k = String(v); if (!seenV[k]) { seenV[k] = 1; vs.push(v); } ids.push(dom ? z.xc : z.yc); });
      var want = nums(right); if (!sameSet(vs, want)) return null;
      return mk('Find the ' + (dom ? 'Domain' : 'Range'), [{ h: dom ? 'The <b>domain</b> is every <b>input</b> (x). Look at the ' + (A.lay === 'm' ? '<b>input</b> column' : '<b>top row</b>') + '.' : 'The <b>range</b> is every <b>output</b> (y). Look at the ' + (A.lay === 'm' ? '<b>output</b> column' : '<b>bottom row</b>') + '.', m: [['look', dom || A.lay !== 'h' ? 0 : 1, A.lay === 'm' ? (dom ? 0 : 2) : 0]] }, { h: 'Write down each one, <b>once</b>' + (vs.length < P.length ? ' (a repeat only counts one time)' : '') + '.', m: ids.map(function (c) { return cellc(c); }) }, { h: '<b>' + right + '</b>', m: ids.map(function (c) { return cellc(c, 'good'); }), end: 1 }]);
    }
    /* growth or decay as a percent */
    if (A && A.lay === 'h' && P.length >= 3 && (m = r.match(/^(Growth|Decay) of (\d+)%/)) && P.every(function (z) { return isFinite(z.x) && z.y > 0; })) {
      var rg = P.slice(1).map(function (z, n) { return z.y / P[n].y; }); if (!rg.every(function (v) { return near(v, rg[0]); }) || !near(Math.abs(rg[0] - 1) * 100, +m[2]) || (rg[0] > 1) !== (m[1] === 'Growth')) return null;
      return mk('Find the Multiplier, Then the Percent', [{ h: 'Divide each y by the one before it: <b>' + rg.map(N).join(', ') + '</b>.', m: rg.map(function (v, n) { return ['arr', 1, n + 1, 1, n + 2, '×' + N(v)]; }) }, { h: 'The same <b>multiplier</b> every time: <b>' + N(rg[0]) + '</b>.', m: P.map(function (z) { return cellc(z.yc, 'b'); }) }, { h: N(rg[0]) + ' is ' + (rg[0] > 1 ? '1 + ' + N(rg[0] - 1) + ', so each year adds <b>' + N((rg[0] - 1) * 100) + '%</b>' : '1 − ' + N(1 - rg[0]) + ', so each year loses <b>' + N((1 - rg[0]) * 100) + '%</b>') + '. <b>' + right + '</b>', m: P.map(function (z) { return cellc(z.yc, 'good'); }), end: 1 }]);
    }
    /* what kind of function: linear, exponential, quadratic */
    if (A && A.lay === 'h' && P.length >= 3 && /(linear|nonlinear|exponential|quadratic|kind of function|describes the function|growth linear)/i.test(q + ' ' + r) && !/equation|matches/.test(q)) {
      var xsu = P.map(function (z) { return z.x; }), h = xsu[1] - xsu[0]; if (!xsu.every(function (v, n) { return !n || near(v - xsu[n - 1], h); })) return null;
      var d1 = P.slice(1).map(function (z, n) { return z.y - P[n].y; }), d2 = d1.slice(1).map(function (v, n) { return v - d1[n]; }), rt = P.slice(1).map(function (z, n) { return P[n].y ? z.y / P[n].y : NaN; });
      var same = function (a) { return a.length > 0 && a.every(function (v) { return near(v, a[0]); }); }, kind = same(d1) ? 'lin' : same(rt) && rt[0] > 0 && !near(rt[0], 1) ? 'exp' : same(d2) ? 'quad' : 'other';
      var rr = r.toLowerCase(); if (kind === 'lin' ? !/^linear|linear and/.test(rr) : kind === 'exp' ? !/^(exponential|nonlinear)/.test(rr) : kind === 'quad' ? !/^(quadratic|nonlinear)/.test(rr) : true) return null;
      var arrs = function (a, fmt) { return a.map(function (v, n) { return ['arr', 1, n + 1, 1, n + 2, fmt(v)]; }); }, xa = P.slice(1).map(function (z, n) { return ['arr', 0, n + 1, 0, n + 2, '+' + N(h)]; });
      var s3 = [{ h: 'First check the <b>x row</b>. It goes up by <b>' + N(h) + '</b> every time. That is steady, so we can compare the y changes fairly.', m: xa }];
      if (kind === 'lin') s3.push({ h: 'Now the <b>y row</b>. Find how much y <b>changes</b> each step: <b>' + d1.map(function (v) { return (v > 0 ? '+' : '') + N(v); }).join(', ') + '</b>.', m: arrs(d1, function (v) { return (v > 0 ? '+' : '') + N(v); }) }, { h: 'The change is the <b>same every time</b> (' + (d1[0] > 0 ? '+' : '') + N(d1[0]) + '), so the table is <b>linear</b>' + (/increasing/.test(rr) ? ' and <b>increasing</b> (y keeps going up)' : '') + '. A line.', m: P.map(function (z) { return cellc(z.yc, 'good'); }), end: 1 });
      else { s3.push({ h: 'Now the <b>y row</b>. Find how much y <b>changes</b> each step: <b>' + d1.map(function (v) { return (v > 0 ? '+' : '') + N(v); }).join(', ') + '</b>.', m: arrs(d1, function (v) { return (v > 0 ? '+' : '') + N(v); }) }, { h: 'The changes are <b>not the same</b>, so it is <b>not linear</b>.', m: P.map(function (z) { return cellc(z.yc, 'bad'); }) });
        if (kind === 'exp') s3.push({ h: 'Try <b>multiplying</b> instead. Divide each y by the one before: <b>' + rt.map(N).join(', ') + '</b>.', m: arrs(rt, function (v) { return '×' + N(v); }) }, { h: 'Same number every time: y is <b>multiplied by ' + N(rt[0]) + '</b>. That is <b>exponential</b>.', m: P.map(function (z) { return cellc(z.yc, 'good'); }), end: 1 });
        else s3.push({ h: 'Look at how the <b>changes</b> change: <b>' + d2.map(function (v) { return (v > 0 ? '+' : '') + N(v); }).join(', ') + '</b>. The <b>second differences</b> are all the same, so it is <b>quadratic</b>.', m: arrs(d1, function (v) { return (v > 0 ? '+' : '') + N(v); }), end: 1 }); }
      return mk('Look at the Changes in y', s3);
    }
    /* match an exponential or quadratic equation to the table */
    if (A && A.lay === 'h' && /(equation|function) .*(matches|fits)|matches the table|Which function fits|Which equation/.test(q) && !/linear model/.test(q)) {
      var x0 = P.filter(function (z) { return near(z.x, 0); })[0], rts = P.slice(1).map(function (z, n) { return P[n].y ? z.y / P[n].y : NaN; }), eqn = nums(right);
      if (x0 && rts.length && rts.every(function (v) { return near(v, rts[0]); }) && P[1].x - P[0].x === 1 && eqn.some(function (z) { return near(z, x0.y); }) && eqn.some(function (z) { return near(z, rts[0]); }))
        return mk('Find the Starting Amount and the Multiplier', [{ h: 'Find <b>x = 0</b>. The y under it is the <b>starting amount</b>: <b>' + N(x0.y) + '</b>.', m: [cellc(x0.xc), cellc(x0.yc, 'good')] }, { h: 'Divide each y by the one before it: <b>' + rts.map(N).join(', ') + '</b>. The <b>multiplier</b> is <b>' + N(rts[0]) + '</b>.', m: rts.map(function (v, n) { return ['arr', 1, n + 1, 1, n + 2, '×' + N(v)]; }) }, { h: 'Exponential form: y = (start)(multiplier)<sup>x</sup>. <b>' + right + '</b>', m: [cellc(x0.yc, 'good')], end: 1 }]);
      var pq = P.filter(function (z) { return z.x && Math.abs(z.x) > 0; })[0]; if (pq && /x\^2|x²/.test(r.replace(/\s/g, '')) && P.every(function (z) { return near(z.y, +(r.match(/=\s*(\d+(?:\.\d+)?)x/) || [])[1] * z.x * z.x); })) { var qa = pq.y / (pq.x * pq.x); return mk('Find the Number in Front of x²', [{ h: 'This is y = a·x². Pick a column and find <b>a</b>.', m: [cellc(pq.xc), cellc(pq.yc)] }, { h: 'Divide y by x²: ' + N(pq.y) + ' ÷ ' + N(pq.x) + '² = ' + N(pq.y) + ' ÷ ' + N(pq.x * pq.x) + ' = <b>' + N(qa) + '</b>.', m: [cellc(pq.yc, 'b')] }, { h: 'Check another column to be sure. <b>' + right + '</b>', m: P.filter(function (z) { return z !== pq; }).map(function (z) { return cellc(z.yc, 'good'); }), end: 1 }]); }
    }
    /* rate of change / linear model */
    if (P && P.length >= 2 && (/rate|monthly|linear model|Which model|Which linear/.test(q)) ) {
      var a = P[0], b2 = P[1], dy = b2.y - a.y, dx = b2.x - a.x; if (!dx) return null; var ms = dy / dx; if (!P.every(function (z) { return near(z.y - a.y, ms * (z.x - a.x)); })) return null; var bb = a.y - ms * a.x, mdl = /model/i.test(q);
      if (mdl) { var el = eqLine(right); if (!el || !near(el.m, ms) || !near(el.b, bb)) return null; } else if (!near(num(right), ms)) return null;
      var s4 = [{ h: 'Pick two rows and look at how <b>y changes</b>: ' + N(a.y) + ' → ' + N(b2.y) + ' is <b>' + (dy >= 0 ? '+' : '') + N(dy) + '</b>.', m: [cellc(a.yc), cellc(b2.yc), A.lay === 'h' ? ['arr', 1, a.yc[1], 1, b2.yc[1], (dy >= 0 ? '+' : '') + N(dy)] : null] }, { h: 'Now how much <b>x changes</b>: ' + N(a.x) + ' → ' + N(b2.x) + ' is <b>+' + N(dx) + '</b>.', m: [cellc(a.xc, 'b'), cellc(b2.xc, 'b'), A.lay === 'h' ? ['arr', 0, a.xc[1], 0, b2.xc[1], '+' + N(dx)] : null] }, { h: '<b>Rate = change in y ÷ change in x</b> = ' + N(dy) + ' ÷ ' + N(dx) + ' = <b>' + N(ms) + '</b> per 1.', m: [cellc(a.yc, 'good'), cellc(b2.yc, 'good')], end: !mdl }];
      if (mdl) s4.push({ h: 'That is the slope m = <b>' + N(ms) + '</b>. For b, use one row in y = mx + b: ' + N(a.y) + ' = ' + N(ms) + '(' + N(a.x) + ') + b, so b = ' + N(a.y) + ' − ' + par(ms * a.x) + ' = <b>' + N(bb) + '</b>.', m: [cellc(a.xc, 'b'), cellc(a.yc, 'p')] }, { h: '<b>' + right + '</b>', m: [cellc(a.yc, 'good')], end: 1 });
      s4.forEach(function (z) { z.m = z.m.filter(Boolean); }); return mk(mdl ? 'Build the Model from the Table' : 'Find the Rate in the Table', s4);
    }
    /* two rows: when do they match? */
    if (R.length === 3 && R[0].length >= 4 && /same amount|ever have the same|When will/.test(q)) {
      var cols = [], xs3 = R[0].slice(1).map(num), ra = R[1].slice(1).map(num), rb = R[2].slice(1).map(num); if (xs3.concat(ra, rb).some(isNaN)) return null; for (j = 0; j < xs3.length; j++) if (near(ra[j], rb[j])) cols.push(j);
      var gap = ra.map(function (v, n) { return v - rb[n]; });
      if (cols.length) { j = cols[0]; if (!nums(right).some(function (z) { return near(z, xs3[j]); })) return null; return mk('Find the Column Where They Match', [{ h: 'Compare the <b>two rows</b>, one column at a time.', m: [['look', 1, 0], ['look', 2, 0]] }, { h: 'At first they are <b>different</b>: ' + N(ra[0]) + ' and ' + N(rb[0]) + '.', m: [['cell', 1, 1, 'bad'], ['cell', 2, 1, 'bad']] }, { h: 'In the column for <b>' + N(xs3[j]) + '</b> both say <b>' + N(ra[j]) + '</b>. They match!', m: [['cell', 0, j + 1], ['cell', 1, j + 1, 'good'], ['cell', 2, j + 1, 'good']] }, { h: '<b>' + right + '</b>', m: [['cell', 1, j + 1, 'good'], ['cell', 2, j + 1, 'good']], end: 1 }]); }
      if (!/^No/.test(r) || !gap.every(function (v) { return near(v, gap[0]); })) return null;
      return mk('Do the Rows Ever Match?', [{ h: 'Compare the <b>two rows</b>, one column at a time.', m: [['look', 1, 0], ['look', 2, 0]] }, { h: 'The gap in the first column is <b>' + N(Math.abs(gap[0])) + '</b>.', m: [['cell', 1, 1], ['cell', 2, 1]] }, { h: 'In the last column the gap is <b>still ' + N(Math.abs(gap[0])) + '</b>. They go up by the same amount each time, so the gap never closes.', m: [['cell', 1, xs3.length, 'bad'], ['cell', 2, xs3.length, 'bad']] }, { h: '<b>' + right + '</b>', m: [], end: 1 }]);
    }
    return null;
  }

  /* ---------- Algebra 1 (2026-12-15): lines, intercepts, systems ---------- */
  function frac(v) { for (var d = 1; d <= 6; d++) if (near(v * d, Math.round(v * d))) return { n: Math.round(v * d), d: d }; return null; }
  function lineOfE(e) { var f; try { f = GEO.fnOf(e); } catch (x) { return null; } var b = f(0), m = f(1) - b; if (!isFinite(b) || !isFinite(m) || !near(f(4) - f(3), m)) return null; return { m: m, b: b }; }
  function eqLine(t) { var u = pl(t); if (!/^y ?= ?/.test(u) || /[<>≤≥|]/.test(u)) return null; var e = js(u.replace(/^y ?= ?/, '')); return e ? lineOfE(e) : null; }
  function lineStr(m, b) { var a = Math.abs(m), ms = near(a, 1) ? '' : near(a, Math.round(a)) ? N(a) : frac(a) ? '(' + frac(a).n + '/' + frac(a).d + ')' : N(a); return 'y = ' + (near(m, 0) ? N(b) : (m < 0 ? '−' : '') + ms + 'x' + (near(b, 0) ? '' : (b < 0 ? ' − ' : ' + ') + N(Math.abs(b)))); }
  function a1Walk(it, q, right, r) {
    var f = it.f, K = curve(f), g = f.grid, m, s, L, i, x, pr, done = function (t, s2) { return s2 && s2.length ? { title: t, s: s2, f: f } : null; };
    if (!K) return null; var two = K.fns.length === 2, pts = (f.pt || []).filter(function (z) { return z[2] === 'closed'; });
    /* one line: slope from two points on it */
    if (!two && /(slope|rate)/i.test(q) && !/equation|y-intercept|mean/i.test(q)) {
      L = lineOfE(K.e); var R0 = num(right); if (!L || !isFinite(R0) || !near(L.m, R0)) return null;
      var ps = pts.length >= 2 ? [pts[0], pts[1]] : null; if (!ps) { var a0 = Math.ceil(g[0]); for (x = a0; x + 1 <= g[1] && !ps; x++) { var ya = K.at(x), yb = K.at(x + 1 + Math.round(1 / (frac(L.m) || { d: 1 }).d * 0) + ((frac(L.m) || { d: 1 }).d - 1)); if (near(ya, Math.round(ya)) && near(yb, Math.round(yb)) && yb >= g[2] && ya >= g[2] && yb <= g[3] && ya <= g[3]) ps = [[x, ya], [x + (frac(L.m) || { d: 1 }).d, yb]]; } }
      if (!ps) return null; var o = slopeWalk(ps[0][0], ps[0][1], ps[1][0], ps[1][1], R0, f, ''); if (!o) return null;
      o.f = copy(f); o.f.pt = (f.pt || []).slice(); if (!pts.length) { o.f.pt = ps.map(function (z) { return [z[0], z[1], 'closed', P(z[0], z[1]), 'a', 'ne']; }); } else o.f.pt = pts; return { title: 'Find the Slope on the Graph', s: o.s, f: o.f };
    }
    /* intercepts */
    if (!two && /(x|y)-intercept(s)? (of|on) (the|this)/.test(q) && !/mean|slope and/.test(q)) {
      var isY = /y-intercept/.test(q), tgt = pairs(right); if (!tgt.length) return null; var hs = isY ? [K.at(0)] : K.hits(0);
      if (!isY && !hs.length) return null; var want = isY ? [[0, hs[0]]] : hs.map(function (z) { return [z, 0]; }); if (want.length !== tgt.length || !want.every(function (w) { return tgt.some(function (t) { return near(t[0], w[0]) && near(t[1], w[1]); }); })) return null;
      s = [{ h: isY ? 'The <b>y-intercept</b> is where the line crosses the <b>y-axis</b>, the up-and-down line.' : 'The <b>x-intercept</b> is where the line crosses the <b>x-axis</b>, the flat line.', m: [['axis', isY ? 'y' : 'x']] },
        { h: 'Follow the line until it <b>meets the ' + (isY ? 'y' : 'x') + '-axis</b>.', m: K.trace(g[0], g[1], 'look', false, 1).concat(want.map(function (w) { return ['ring', w[0], w[1]]; })) },
        { h: 'Read the point: <b>' + want.map(function (w) { return P(w[0], w[1]); }).join(' and ') + '</b>. ' + (isY ? 'On the y-axis, x is always 0.' : 'On the x-axis, y is always 0.'), m: want.map(function (w) { return ['dot', w[0], w[1], P(w[0], w[1]), 'good']; }), end: 1 }];
      return done('Find the ' + (isY ? 'y' : 'x') + '-Intercept', s);
    }
    /* which equation matches this line */
    if (!two && /(Which|What is the) .*equation|Which (standard-form )?equation|slope and y-intercept/.test(q) && (L = lineOfE(K.e))) {
      var rl = eqLine(right), sl = /slope and y-intercept/.test(q) ? nums(right) : null;
      if (sl) { if (sl.length !== 2 || !near(sl[0], L.m) || !near(sl[1], L.b)) return null; } else if (!rl || !near(rl.m, L.m) || !near(rl.b, L.b)) return null;
      var fr = frac(L.m); if (!fr) return null; var run = fr.d, rise = fr.n; if (Math.abs(L.b + rise) > Math.max(Math.abs(g[2]), Math.abs(g[3])) || L.b + rise > g[3] || L.b + rise < g[2] || run > g[1]) { run = 1; rise = L.m; }
      s = [{ h: 'Find where the line crosses the <b>y-axis</b>. That number is <b>b</b>, the y-intercept.', m: [['axis', 'y'], ['ring', 0, L.b], ['dot', 0, L.b, P(0, L.b), 'look']] },
        { h: 'So <b>b = ' + N(L.b) + '</b>.', m: [['dot', 0, L.b, 'b = ' + N(L.b), 'good']] }];
      if (!near(L.m, 0)) s.push({ h: 'For the slope, start at the y-intercept and count <b>' + (L.m > 0 ? 'up' : 'down') + ' ' + N(Math.abs(rise)) + '</b> (rise) for every <b>' + N(run) + ' across</b> (run).', m: [['seg', 0, L.b, run, L.b, 'b', 'run ' + N(run)], ['seg', run, L.b, run, L.b + rise, 'bad', 'rise ' + N(rise)], ['dot', run, L.b + rise, '', 'look']] }, { h: 'Slope = rise/run = ' + N(rise) + '/' + N(run) + (run === 1 ? ' = <b>' + N(L.m) + '</b>' : '') + '.', m: [['line', 0, L.b, run, L.b + rise, 'p']] });
      else s.push({ h: 'The line is <b>flat</b>, so the slope is <b>0</b>.', m: K.trace(g[0], g[1], 'look') });
      s.push({ h: 'Put them in y = mx + b: <b>m = ' + N(L.m) + '</b> and <b>b = ' + N(L.b) + '</b>. ' + (sl ? '<b>' + right + '</b>' : '<b>' + right + '</b>'), m: [['ring', 0, L.b, 'good']], end: 1 });
      return done('Build the Equation from the Graph', s);
    }
    /* two lines: compare them at one x */
    if (two && /(Which|cheaper|better|more|less|taller|shorter)/.test(q) && !/solution|meet|same/.test(q)) {
      var A2 = curve(f, 0), B2 = curve(f, 1), qn = nums(q.replace(/\$/g, '')), rn2 = nums(right), hit = null;
      qn.forEach(function (v) { if (hit || v < g[0] || v > g[1] || !near(v, Math.round(v))) return; var ya = A2.at(v), yb = B2.at(v); if (!isFinite(ya) || !isFinite(yb)) return; var has = function (z) { return rn2.some(function (y) { return near(y, z); }); }; if ((has(ya) && has(yb)) || has(Math.abs(ya - yb))) hit = [v, ya, yb]; });
      if (!hit) return null; var xv2 = hit[0], lo = Math.min(hit[1], hit[2]), hi = Math.max(hit[1], hit[2]);
      return done('Compare the Two Lines at x = ' + N(xv2), [{ h: 'Find <b>' + N(xv2) + '</b> on the x-axis and draw a line straight up.', m: [['vl', xv2, 'look'], ['ring', xv2, 0]] }, { h: 'Where it hits the <b>first line</b>: <b>' + N(hit[1]) + '</b>.', m: [['dot', xv2, hit[1], N(hit[1]), 'b'], ['seg', xv2, hit[1], g[0], hit[1], 'b']] }, { h: 'Where it hits the <b>second line</b>: <b>' + N(hit[2]) + '</b>.', m: [['dot', xv2, hit[2], N(hit[2]), 'p'], ['seg', xv2, hit[2], g[0], hit[2], 'p']] }, { h: 'Compare the heights: ' + N(lo) + ' and ' + N(hi) + ' (they are ' + N(hi - lo) + ' apart). <b>' + right + '</b>', m: [['ring', xv2, hit[1], 'good'], ['ring', xv2, hit[2], 'good']], end: 1 }]);
    }
    /* two lines: where they meet */
    if (two && /solution of the system|Solve by graphing|How many solutions|do the two .* cost the same|same amount|At how many|After how many|When will|When are they|same height|break even|How many .* must/.test(q)) {
      var A = curve(f, 0), B = curve(f, 1), xs = [], ys = []; for (x = g[0] * 4; x <= g[1] * 4; x++) { var xv = x / 4; if (near(A.at(xv), B.at(xv))) { xs.push(xv); ys.push(A.at(xv)); } }
      var parl = lineOfE(A.e) && lineOfE(B.e) && near(lineOfE(A.e).m, lineOfE(B.e).m);
      if (parl && !xs.length) { if (!/No solution|Never|No\./i.test(r)) return null; return done('Do the Lines Ever Meet?', [{ h: 'Look at the <b>first line</b>.', m: A.trace(g[0], g[1], 'b') }, { h: 'Now the <b>second line</b>. It goes the same direction, always the same distance apart.', m: B.trace(g[0], g[1], 'p') }, { h: 'Parallel lines <b>never meet</b>, so there is <b>no solution</b>.', m: [['axis', 'x']], end: 1 }]); }
      if (parl && xs.length > 4) { if (!/Infinitely/i.test(r)) return null; return done('Are They the Same Line?', [{ h: 'Trace the <b>first line</b>.', m: A.trace(g[0], g[1], 'b') }, { h: 'Trace the <b>second line</b>. It lands right on top of the first.', m: B.trace(g[0], g[1], 'p') }, { h: 'Every point is on <b>both</b> lines, so there are <b>infinitely many solutions</b>.', m: A.trace(g[0], g[1], 'good'), end: 1 }]); }
      if (xs.length !== 1) return null; var xm = xs[0], ym = ys[0], rp = pairs(right)[0], rn = nums(right); if (!(rp ? near(rp[0], xm) && near(rp[1], ym) : rn.some(function (z) { return near(z, xm); }))) return null;
      return done('Where Do the Lines Meet?', [{ h: 'Trace the <b>first line</b>.', m: A.trace(g[0], g[1], 'b') }, { h: 'Trace the <b>second line</b>.', m: B.trace(g[0], g[1], 'p') }, { h: 'The solution is where they <b>cross</b>, the one point on <b>both</b> lines.', m: [['ring', xm, ym], ['dot', xm, ym, '', 'good']] }, { h: 'Read the point: <b>' + P(xm, ym) + '</b>. x = ' + N(xm) + ' goes across, y = ' + N(ym) + ' goes up.', m: [['seg', xm, 0, xm, ym, 'b', 'x = ' + N(xm)], ['seg', 0, ym, xm, ym, 'bad', 'y = ' + N(ym)], ['dot', xm, ym, P(xm, ym), 'good']], end: 1 }]);
    }
    return null;
  }


  /* ---------- Algebra 1 leftovers (2026-12-15): shading, scatter plots, word-problem graphs ---------- */
  function lsq(pts) { var n = pts.length, sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0; pts.forEach(function (z) { sx += z[0]; sy += z[1]; sxx += z[0] * z[0]; sxy += z[0] * z[1]; syy += z[1] * z[1]; }); var d = n * sxx - sx * sx, m = d ? (n * sxy - sx * sy) / d : 0, b = (sy - m * sx) / n, rd = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy)); return { m: m, b: b, r: rd ? (n * sxy - sx * sy) / rd : 0 }; }
  function exprOf(m, b) { return m + '*x + ' + b; }
  function inRegion(R, x, y) { var v = R.x != null ? x : GEO.fnOf(R.e)(x), yy = R.x != null ? x : y, a = R.x != null ? x : y; if (R.x != null) { var d = x - R.x; return R.side === 'left' ? (R.dash ? d < -1e-9 : d <= 1e-9) : (R.dash ? d > 1e-9 : d >= -1e-9); } var d2 = y - v; return R.side === 'above' ? (R.dash ? d2 > 1e-9 : d2 >= -1e-9) : (R.dash ? d2 < -1e-9 : d2 <= 1e-9); }
  function regionsOf(f) { var fns = [].concat(f.fn || []); return [].concat(f.sh || []).map(function (S) { var F = fns.filter(function (z) { return S.e && z.e === S.e; })[0]; return { e: S.e, x: S.x, side: S.side, dash: !!(F && F.dash) || (S.x != null && !!S.dash) }; }); }
  function relOf(R) { return R.x != null ? (R.side === 'left' ? (R.dash ? '<' : '≤') : (R.dash ? '>' : '≥')) : (R.side === 'above' ? (R.dash ? '>' : '≥') : (R.dash ? '<' : '≤')); }
  function a1Walk2(it, q, right, r) {
    if (it.f && it.f.vx && it.f.vx.length === 1 && it.f.pt && it.f.pt.length === 1 && /axis of symmetry/.test(q) && /other point/.test(q)) { var ax0 = it.f.vx[0][0], p0 = it.f.pt[0], mp = pairs(right)[0], d0 = ax0 - p0[0]; if (!mp || !near(mp[0], ax0 + d0) || !near(mp[1], p0[1])) return null;
      return { title: 'Mirror the Point', f: it.f, s: [{ h: 'The dashed line <b>x = ' + N(ax0) + '</b> is the mirror (axis of symmetry).', m: [['vl', ax0, 'look']] }, { h: 'The point <b>' + P(p0[0], p0[1]) + '</b> is <b>' + N(Math.abs(d0)) + '</b> ' + (d0 > 0 ? 'to the left of' : 'to the right of') + ' the mirror line.', m: [['seg', p0[0], p0[1], ax0, p0[1], 'b', N(Math.abs(d0))], ['ring', p0[0], p0[1]]] }, { h: 'A parabola is the same on both sides. Go the <b>same distance on the other side</b>: ' + N(Math.abs(d0)) + ' past the line, at the <b>same height</b>.', m: [['seg', ax0, p0[1], ax0 + d0, p0[1], 'good', N(Math.abs(d0))], ['dot', ax0 + d0, p0[1], P(ax0 + d0, p0[1]), 'good']] }, { h: '<b>' + right + '</b>', m: [['ring', ax0 + d0, p0[1], 'good']], end: 1 }] }; }
    var f = it.f, K = curve(f), g = K ? K.g : f.grid, m, s, x, i, done = function (t, s2, spec) { return s2 && s2.length ? { title: t, s: s2, f: spec || f } : null; }; if (!K && !(f.pt && f.pt.length >= 6)) return null;
    var pts = (f.pt || []).filter(function (z) { return z[2] === 'closed'; }), RG = regionsOf(f), rn = nums(right), qn = nums(q.replace(/\$/g, ''));
    /* ---- inequalities with shading ---- */
    if (RG.length && RG.every(function (z) { return z.e != null; })) {
      if (/Which inequality is graphed/.test(q) && RG.length === 1) {
        var R1 = RG[0], L1 = lineOfE(R1.e), op = relOf(R1), rr = r.replace(/ /g, '').match(/^y([<>≤≥])/); if (!L1 || !rr || rr[1] !== op) return null; var el = eqLine(r.replace(/[<>≤≥]/, '=')); if (!el || !near(el.m, L1.m) || !near(el.b, L1.b)) return null;
        var fr1 = frac(L1.m); s = [{ h: 'First find the <b>boundary line</b>. It crosses the y-axis at <b>' + N(L1.b) + '</b>.', m: [['axis', 'y'], ['ring', 0, L1.b], ['dot', 0, L1.b, P(0, L1.b), 'look']] }];
        if (fr1 && near(L1.m, 0) === false) { var rn1 = fr1.n, ru1 = fr1.d; if (L1.b + rn1 <= g[3] && L1.b + rn1 >= g[2] && ru1 <= g[1]) s.push({ h: 'The slope: from the y-intercept go <b>' + (rn1 > 0 ? 'up ' : 'down ') + N(Math.abs(rn1)) + '</b> for every <b>' + N(ru1) + '</b> across. m = <b>' + N(L1.m) + '</b>.', m: [['seg', 0, L1.b, ru1, L1.b, 'b'], ['seg', ru1, L1.b, ru1, L1.b + rn1, 'bad'], ['line', 0, L1.b, ru1, L1.b + rn1, 'p']] }); }
        s.push({ h: 'So the line is <b>y = ' + N(L1.m).replace(/^1$/, '') + 'x ' + (L1.b < 0 ? '− ' + N(-L1.b) : L1.b > 0 ? '+ ' + N(L1.b) : '').trim() + '</b>.', m: R1.e ? K.trace(g[0], g[1], 'look') : [] });
        s.push({ h: R1.dash ? 'The line is <b>dashed</b>, so points on it do <b>not</b> count: use &lt; or &gt; (no “or equal”).' : 'The line is <b>solid</b>, so points on it count: use ≤ or ≥.', m: K.trace(g[0], g[1], R1.dash ? 'bad' : 'good') });
        s.push({ h: 'The shaded part is <b>' + (R1.side === 'above' ? 'above' : 'below') + '</b> the line, so y is ' + (R1.side === 'above' ? 'greater' : 'less') + ' than the line: <b>' + right + '</b>', m: [], end: 1 }); return done('Read the Inequality off the Graph', s);
      }
      var cand = null, yes = null;
      if (/Is \(.*\) a solution|a solution of|Can (she|he|they)|Which (plan|point)|Which .* solution/.test(q) || /Yes|No\./.test(r.slice(0, 4))) {
        var qp = pairs(q), rp = pairs(right);
        if (/^(Yes|No)/.test(r)) { cand = qp[0] || (pts[0] ? [pts[0][0], pts[0][1]] : null) || (qn.length >= 2 ? [qn[qn.length - 2], qn[qn.length - 1]] : null); yes = /^Yes/.test(r); }
        else if (rp.length === 1) cand = rp[0]; else if (rn.length === 2 && !/[()]/.test(right)) cand = [rn[0], rn[1]];
        if (cand) {
          var ins = RG.map(function (z) { return inRegion(z, cand[0], cand[1]); }), all = ins.every(Boolean); if (yes != null ? all !== yes : !all) return null;
          s = [{ h: 'The shaded part is <b>' + (RG.length > 1 ? 'where all the shading overlaps' : 'the answer region') + '</b>. Plot the point <b>' + P(cand[0], cand[1]) + '</b>.', m: [['ring', cand[0], cand[1]], ['dot', cand[0], cand[1], P(cand[0], cand[1]), 'look']] }];
          RG.forEach(function (z, k) { if (z.e == null) return; var lv = GEO.fnOf(z.e)(cand[0]), st = cand[1] > lv + 1e-9 ? 'above' : cand[1] < lv - 1e-9 ? 'below' : 'on'; s.push({ h: 'At x = <b>' + N(cand[0]) + '</b> the ' + (RG.length > 1 ? (k ? 'second' : 'first') + ' ' : '') + 'line is at y = <b>' + N(lv) + '</b>. The point is at y = ' + N(cand[1]) + ', so it is <b>' + (st === 'on' ? 'right on the line' + (z.dash ? ' (dashed: does not count)' : ' (solid: counts)') : st + ' the line') + '</b>. ' + (ins[k] ? 'That is the <b>shaded side</b>.' : 'The shading is ' + (z.side === 'above' ? 'above' : 'below') + ', so it is <b>outside</b>.'), m: [['vl', cand[0], 'look'], ['dot', cand[0], lv, N(lv), 'b'], ['dot', cand[0], cand[1], '', ins[k] ? 'good' : 'bad']] }); });
          s.push({ h: all ? '<b>Inside the shading, so it is a solution.</b> ' + right : '<b>Outside the shading, so it is NOT a solution.</b> ' + right, m: [['ring', cand[0], cand[1], all ? 'good' : 'bad']], end: 1 }); return done('Is the Point in the Shaded Part?', s);
        }
      }
    }
    /* ---- scatter plots ---- */
    var dots = pts.filter(function (z) { return !f.pt || true; }).map(function (z) { return [z[0], z[1]]; });
    if (dots.length >= 6 && /correlation/.test(q)) {
      var L = lsq(dots), kind = L.r > 0.6 ? 'positive' : L.r < -0.6 ? 'negative' : Math.abs(L.r) < 0.45 ? 'no' : null; if (!kind || !new RegExp('^' + kind, 'i').test(r)) return null;
      var ex = exprOf(L.m, L.b);
      return done('Which Way Do the Dots Go?', [{ h: 'Read the dots from <b>left to right</b>. As x gets bigger, what do the y-values do?', m: [['axis', 'x']] }, { h: kind === 'positive' ? 'The dots <b>climb</b>. Bigger x goes with bigger y.' : kind === 'negative' ? 'The dots <b>fall</b>. Bigger x goes with smaller y.' : 'The dots are <b>scattered</b>. There is no line they follow.', m: kind === 'no' ? dots.map(function (z) { return ['ring', z[0], z[1]]; }) : [['tr', ex, g[0], g[1], 'look']] }, { h: kind === 'no' ? 'No line fits, so there is <b>no correlation</b>.' : 'A line through the middle of the dots goes <b>' + (kind === 'positive' ? 'up' : 'down') + '</b>, so the correlation is <b>' + kind + '</b>' + (Math.abs(L.r) > 0.85 ? ' (and strong: the dots hug the line).' : '.'), m: [], end: 1 }]);
    }
    if (dots.length >= 6 && /best line of fit/.test(q) && K && K.fns.length >= 3) {
      var L2 = lsq(dots), fl = [].concat(f.fn), sse = fl.map(function (F) { var h = GEO.fnOf(F.e); return dots.reduce(function (a, z) { return a + Math.pow(z[1] - h(z[0]), 2); }, 0); }), best = sse.indexOf(Math.min.apply(null, sse)), lab = function (k) { return fl[k].lab || 'ABCD'[k]; }; if (('Line ' + lab(best)) !== r.replace(/\.$/, '')) return null;
      s = [{ h: 'A good line of fit goes through the <b>middle</b> of the dots, with dots on <b>both sides</b>, and points the <b>same way</b>.', m: dots.map(function (z) { return ['ring', z[0], z[1]]; }) }];
      fl.forEach(function (F, k) { var h = GEO.fnOf(F.e), ab = dots.filter(function (z) { return z[1] > h(z[0]) + 1e-9; }).length, be = dots.length - ab, lm = lineOfE(F.e).m, txt;
        if (lm * L2.m <= 0) txt = 'goes the <b>wrong way</b>: the dots ' + (L2.m > 0 ? 'rise' : 'fall') + ' but this line ' + (lm > 0 ? 'rises' : 'falls') + '.'; else if (!ab) txt = 'has <b>every dot below</b> it. It is too high.'; else if (!be) txt = 'has <b>every dot above</b> it. It is too low.'; else if (k !== best) txt = 'is the <b>wrong steepness</b>. It drifts away from the dots.'; else txt = 'passes through the <b>middle</b>. Dots are above and below, and it follows their direction.';
        s.push({ h: '<b>Line ' + lab(k) + '</b> ' + txt, m: K.trace(g[0], g[1], k === best ? 'good' : 'bad').filter(function (z) { return z[1] === F.e; }) }); });
      s.push({ h: '<b>' + right + '</b>', m: [], end: 1 }); return done('Pick the Line Through the Middle', s);
    }
    if (dots.length >= 6 && /outlier/.test(q)) {
      var pp = pairs(right)[0]; if (!pp) return null; var rest = dots.filter(function (z) { return !(near(z[0], pp[0]) && near(z[1], pp[1])); }), Lo = lsq(rest), res = function (z, Lf) { return Math.abs(z[1] - (Lf.m * z[0] + Lf.b)); };
      var mr = Math.max.apply(null, rest.map(function (z) { return res(z, Lo); })); if (!(res(pp, Lo) > 2 * mr + 0.5)) return null;
      return done('Find the Dot That Does Not Fit', [{ h: 'Look at the <b>pattern</b> the dots make.', m: [['tr', exprOf(Lo.m, Lo.b), g[0], g[1], 'look']] }, { h: 'Almost every dot sits on or near that pattern.', m: rest.map(function (z) { return ['dot', z[0], z[1], '', 'good']; }) }, { h: 'One dot is <b>far away</b> from it: <b>' + P(pp[0], pp[1]) + '</b>. That is the <b>outlier</b>.', m: [['seg', pp[0], pp[1], pp[0], Lo.m * pp[0] + Lo.b, 'bad'], ['ring', pp[0], pp[1], 'bad'], ['dot', pp[0], pp[1], P(pp[0], pp[1]), 'bad']], end: 1 }]);
    }
    /* ---- read a value off the graph: word problems ---- */
    var wrd = /(week|month|hour|year|day|second|minute|bike|savings|rabbit|medicine|mg|views|battery|graph shows|graph)/i.test(q);
    if (wrd && K && K.fns.length === 1 && !/slope|mean|equation|rate of|model|function|growth or decay|range|domain|when is|going up|going down|constant|increasing|decreasing|system|inequalit|graphed|solution/i.test(q) && (m = right.match(/./))) {
      var cs = qn.slice().reverse().concat(/land|ground|empty|gone|run out|runs out|reach(es)? 0/.test(q) ? [0] : []), tgt = rn.filter(function (z) { return isFinite(z); });
      for (i = 0; i < cs.length; i++) { var c = cs[i], hs = K.hits(c).filter(function (z) { return z >= 0 || g[0] < 0; }); var hx = hs.filter(function (z) { return tgt.some(function (t) { return near(t, z); }); })[0]; if (hx != null && !(near(c, hx))) { var so = solveSteps(K, c, { a: 'Find <b>' + N(c) + '</b> on the y-axis (the up-and-down numbers) and slide across to the graph.', end: '<b>' + right + '</b>' }); if (so.R.some(function (z) { return near(z, hx); })) { so.s.forEach(function (z) { z.m = z.m.filter(function (mm) { return !(mm[0] === 'dot' && mm[1] !== undefined && !near(mm[1], hx) && false); }); }); return done('Find It on the Graph', so.s); } } }
      var xc = qn.concat([0]).filter(function (z) { return near(z, Math.round(z)) && z >= g[0] && z <= g[1]; });
      for (i = 0; i < xc.length; i++) { var yv = K.at(xc[i]); if (isFinite(yv) && tgt.some(function (t) { return near(t, yv); }) && K.inY(yv)) { var ev = evalSteps(K, xc[i], 'the graph', { a: 'Find <b>' + N(xc[i]) + '</b> on the x-axis (the across numbers).', end: function () { return '<b>' + right + '</b>'; } }); return done('Read It off the Graph', ev.s); } }
    }
    /* ---- the meaning of an intercept or the slope ---- */
    if (K && /what does (the )?(x|y)-intercept/i.test(q) && K.fns.length >= 1) {
      var isY = /y-intercept/.test(q), pp2 = pairs(q)[0] || (isY ? [0, K.at(0)] : null); if (!pp2 || !isFinite(pp2[1])) return null; var ax = f.ax || ['x', 'y'];
      return done('What Is That Point Saying?', [{ h: 'Find the ' + (isY ? 'y' : 'x') + '-intercept: <b>' + P(pp2[0], pp2[1]) + '</b>.', m: [['axis', isY ? 'y' : 'x'], ['ring', pp2[0], pp2[1]], ['dot', pp2[0], pp2[1], P(pp2[0], pp2[1]), 'look']] }, { h: 'The first number is ' + (ax[0] ? '<b>' + ax[0] + '</b>' : 'x') + ': <b>' + N(pp2[0]) + '</b>. The second is ' + (ax[1] ? '<b>' + ax[1] + '</b>' : 'y') + ': <b>' + N(pp2[1]) + '</b>.', m: [['seg', pp2[0], 0, pp2[0], pp2[1], 'b'], ['seg', 0, pp2[1], pp2[0], pp2[1], 'bad']] }, { h: 'Put that in words: <b>' + right + '</b>', m: [['ring', pp2[0], pp2[1], 'good']], end: 1 }]);
    }
    return null;
  }


  /* ---------- Algebra 1 exponential and parabola words (2026-12-16) ---------- */
  function a1Walk3(it, q, right, r) {
    var f = it.f, K = curve(f), m, s, V, i; if (!K || K.fns.length !== 1) return null; var g = K.g, e = K.e, rc = nums(String(right).replace(/(\d),(?=\d{3})/g, '$1')), has = function (v) { return rc.some(function (z) { return near(z, v); }); }, done = function (t, s2) { return s2 && s2.length ? { title: t, s: s2, f: f } : null; }, ax = f.ax || ['x', 'y'];
    var ex = e.match(/^(?:(-?[\d.]+)\*)?pow\(([\d.]+), ?x\)$/);
    if (ex) {
      var a = ex[1] == null ? 1 : +ex[1], b = +ex[2], y1 = a * b, pct = Math.round(Math.abs(1 - b) * 10000) / 100;
      var rd = function () { return [{ h: 'Find where the graph crosses the <b>y-axis</b> (x = 0). That is the <b>starting amount</b>: <b>' + N(a) + '</b>.', m: [['axis', 'y'], ['ring', 0, a], ['dot', 0, a, P(0, a), 'look']] }, { h: 'Move <b>right 1</b>. The graph is now at y = <b>' + N(y1) + '</b>.', m: [['seg', 0, a, 1, a, 'b', 'right 1'], ['dot', 1, y1, P(1, y1), 'look']] }, { h: 'Divide the new y by the old y: ' + N(y1) + ' ÷ ' + N(a) + ' = <b>' + String(b) + '</b>. That is the <b>multiplier</b> each step.', m: [['ring', 0, a], ['ring', 1, y1]] }]; };
      var okR = K.inY(a) && K.inY(y1) && g[1] >= 1 && g[0] <= 0;
      if (okR && /growth or decay/.test(q)) { if (!new RegExp('^' + (b < 1 ? 'Decay' : 'Growth')).test(r)) return null; s = rd(); s.push({ h: 'The multiplier is <b>' + N(b) + '</b>, ' + (b < 1 ? 'between 0 and 1, so each step the amount gets <b>smaller</b>' : 'bigger than 1, so each step the amount gets <b>bigger</b>') + '. The graph ' + (b < 1 ? 'falls' : 'rises') + ' as you read to the right.', m: K.trace(g[0], g[1], b < 1 ? 'bad' : 'good') }, { h: '<b>' + right + '</b>', m: [], end: 1 }); return done(b < 1 ? 'Decay: The Multiplier Is Under 1' : 'Growth: The Multiplier Is Over 1', s); }
      if (okR && /(what does the|tell you)/.test(q) && has(b) && r.indexOf('%') > -1 || okR && /what does the .* tell you/i.test(q)) { if (!(new RegExp(Math.round(b * 100) + '%').test(r) || new RegExp(pct + '%').test(r))) return null; s = rd(); s.push({ h: String(b) + ' is the multiplier. Each step the amount is multiplied by <b>' + String(b) + '</b>, which is <b>' + Math.round(b * 100) + '%</b> of what it was. It ' + (b < 1 ? 'loses <b>' + pct + '%</b>.' : 'grows <b>' + pct + '%</b>.'), m: [['ring', 1, y1, 'good']] }, { h: '<b>' + right + '</b>', m: [], end: 1 }); return done('What the Multiplier Means', s); }
      if (okR && /Which function|models it|gives the|function gives/.test(q) && has(a) && has(b)) { s = rd(); s.push({ h: 'Write it as <b>y = start × multiplier<sup>x</sup></b>: <b>' + N(a) + '</b> × <b>' + String(b) + '</b><sup>x</sup>. (' + (b < 1 ? 'Losing ' + pct + '% means keeping ' + N(b) + ' = 1 − ' + N(1 - b) + '.' : 'Growing ' + pct + '% means 1 + ' + N(b - 1) + ' = ' + N(b) + '.') + ')', m: [['ring', 0, a, 'good'], ['ring', 1, y1, 'good']] }, { h: '<b>' + right + '</b>', m: [], end: 1 }); return done('Turn the Percent into a Multiplier', s); }
      var af = q.match(/after (\d+)/);
      if (af && /How many|How much|What is/.test(q) && !/Which function/.test(q)) { var n = +af[1], yn = a * Math.pow(b, n); if (!has(yn) && !has(Math.round(yn))) return null; if (!K.inX(n) || !K.inY(yn) || !isFinite(yn)) return null; var ev = evalSteps(K, n, 'the graph', { a: 'Find <b>' + N(n) + '</b> on the x-axis (' + ax[0] + ').', end: function () { return '<b>' + right + '</b>'; } }); return done('Read It off the Graph', ev.s); }
      if (/range of y/.test(q) && a > 0 && /^y ?(&gt;|>) ?0/.test(r)) return done('How Low Does It Go?', [{ h: 'Look at the <b>left</b> side. The graph gets closer and closer to the x-axis (y = 0) but <b>never touches it</b>.', m: [['hl', 0, 'bad']].concat(K.trace(g[0], 0, 'look')) }, { h: 'Look to the right: it keeps climbing <b>forever</b>.', m: K.trace(0, g[1], 'good') }, { h: 'Every y is <b>above 0</b>, but never 0 itself. Range: <b>' + right + '</b>', m: [['hl', 0, 'bad']], end: 1 }]);
      if (/What kind of function is graphed/.test(q) && /^Exponential/.test(r)) return done('Name the Curve', [{ h: 'Read from <b>left to right</b>. Does the graph ever turn around?', m: [['axis', 'x']] }, { h: 'No. It stays <b>almost flat</b> on the left, then gets <b>steeper and steeper</b>. It never turns back.', m: K.trace(g[0], g[1], 'look') }, { h: 'A curve that grows faster and faster without turning around is <b>exponential</b>.', m: [], end: 1 }]);
      return null;
    }
    V = vertex(K);
    if (V && /parabola|x\*x|x ?\* ?x/.test(e + ' parabola') && !/pow\(/.test(e)) {
      var mx = V[2] < 0, vtxLab = '<b>' + P(V[0], V[1]) + '</b>';
      var wantX = /axis of symmetry|how many seconds|how long after|At what (time|distance)/i.test(q), wantY = /greatest|maximum value|largest|how high|lowest|minimum value|greatest height|maximum height/i.test(q);
      if ((wantX || wantY) && !/discriminant|Which (point|other)/.test(q)) {
        if ((wantX && !has(V[0])) || (wantY && !has(V[1]))) return null; if (wantX && wantY && !(has(V[0]) && has(V[1]))) return null; if (!K.inY(V[1]) || !K.inX(V[0])) return null;
        s = [{ h: 'The ' + (mx ? 'highest' : 'lowest') + ' point of a parabola is its <b>vertex</b>, the turning point.', m: [['ring', V[0], V[1]], ['dot', V[0], V[1], P(V[0], V[1]), 'good', mx ? 's' : 'n']] }];
        if (wantX) s.push({ h: 'Go straight down to the <b>x-axis</b>: x = <b>' + N(V[0]) + '</b>. That is the <b>axis of symmetry</b> (' + (ax[0] || 'x') + ' where the vertex sits).', m: [['vl', V[0], 'look'], ['seg', V[0], V[1], V[0], 0, 'b'], ['dot', V[0], 0, 'x = ' + N(V[0]), 'b', 's']] });
        if (wantY) s.push({ h: 'Go straight across to the <b>y-axis</b>: ' + (mx ? 'maximum' : 'minimum') + ' = <b>' + N(V[1]) + '</b>.', m: [['seg', V[0], V[1], 0, V[1], 'b'], ['dot', 0, V[1], 'y = ' + N(V[1]), 'b', 'e']] });
        s.push({ h: '<b>' + right + '</b>', m: [['ring', V[0], V[1], 'good']], end: 1 }); return done('Read the Vertex', s);
      }
      if (/(No real solutions|solutions of .*= 0|discriminant)/i.test(q)) { var zs = K.hits(0), want = zs.length === 0 ? /No real|negative/i : zs.length === 2 ? /two|positive/i : /one|zero/i; if (!want.test(r)) return null; if (zs.length === 0 && (/positive|zero/i.test(r) && !/No real|negative/i.test(r))) return null;
        s = [{ h: 'Solutions of the equation = 0 are the places where the graph meets the <b>x-axis</b> (y = 0).', m: [['hl', 0, 'look'], ['axis', 'x']] }, { h: zs.length ? 'The graph crosses the x-axis <b>' + (zs.length === 1 ? 'once' : zs.length + ' times') + '</b>, at x = <b>' + zs.map(N).join(' and ') + '</b>.' : 'Follow the whole curve. It stays <b>' + (V[2] > 0 ? 'above' : 'below') + '</b> the x-axis and <b>never touches it</b>.', m: zs.length ? zs.map(function (z) { return ['dot', z, 0, 'x = ' + N(z), 'good', 's']; }) : K.trace(g[0], g[1], 'bad') }, { h: zs.length === 0 ? 'No x-intercepts means <b>no real solutions</b>, and the discriminant is <b>negative</b>. <b>' + right + '</b>' : zs.length === 1 ? 'One touch point means one solution, and the discriminant is <b>0</b>. <b>' + right + '</b>' : 'Two crossings mean two solutions, and the discriminant is <b>positive</b>. <b>' + right + '</b>', m: [], end: 1 }]; return done(zs.length ? 'Count the x-Intercepts' : 'It Never Touches the x-Axis', s); }
      if (/What kind of function is graphed|Which model fits/.test(q) && /^Quadratic/.test(r)) return done('Name the Curve', [{ h: 'Read from left to right. The graph goes ' + (mx ? 'up, then turns around and comes down' : 'down, then turns around and goes up') + ' at the <b>vertex</b>.', m: [['ring', V[0], V[1]], ['dot', V[0], V[1], P(V[0], V[1]), 'look']] }, { h: 'The two sides are <b>mirror images</b>. That <b>U shape</b> is a <b>parabola</b>.', m: [['vl', V[0], 'b']].concat(K.trace(g[0], g[1], 'good')) }, { h: 'A parabola is the graph of a <b>quadratic</b> function.', m: [], end: 1 }]);
    }
    return null;
  }


  /* ---------- Algebra 1 unit 7: the box, the T-chart, subtracting in columns (2026-12-16) ---------- */
  var SUPN = { 2: '²', 3: '³', 4: '⁴' };
  function mono(t) { var m = String(t).replace(/[\s()]/g, '').replace(/[−–]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').match(/^([+-]?)(\d*)(x?)(?:\^(\d))?$/); if (!m || (!m[2] && !m[3])) return null; return { c: (m[1] === '-' ? -1 : 1) * (m[2] ? +m[2] : 1), p: m[3] ? (m[4] ? +m[4] : 1) : 0 }; }
  function mfmt(z, lead) { var a = Math.abs(z.c), b = (a === 1 && z.p ? '' : N(a)) + (z.p ? 'x' + (SUPN[z.p] || (z.p > 1 ? '^' + z.p : '')) : ''); return (z.c < 0 ? (lead ? '−' : '− ') : (lead ? '' : '+ ')) + b; }
  function mcell(z) { return (z.c < 0 ? '−' : z.p === 0 || true ? '' : '') + (Math.abs(z.c) === 1 && z.p ? '' : N(Math.abs(z.c))) + (z.p ? 'x' + (SUPN[z.p] || '') : ''); }
  function pparse(t) { var s = String(t).replace(/[\s]/g, '').replace(/[−–]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3'), ts = s.match(/[+-]?[^+-]+/g) || [], o = {}, i, z; for (i = 0; i < ts.length; i++) { z = mono(ts[i]); if (!z) return null; o[z.p] = (o[z.p] || 0) + z.c; } return o; }
  function pstr(o) { var ps = Object.keys(o).map(Number).filter(function (p) { return o[p]; }).sort(function (a, b) { return b - a; }), s = ''; ps.forEach(function (p, i) { s += (i ? ' ' : '') + mfmt({ c: o[p], p: p }, i === 0); }); return s || '0'; }
  function pnorm(t) { return String(t).replace(/[\s]/g, '').replace(/[−–]/g, '-').replace(/\^2/g, '²').replace(/\^3/g, '³'); }
  function mmul(a, b) { return { c: a.c * b.c, p: a.p + b.p }; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function expandProduct(str) { var fs = String(str).replace(/[−–]/g, '-').match(/\([^()]+\)/g); if (!fs || fs.length < 2) return null; var acc = pparse(fs[0].slice(1, -1)), i, k, j; if (!acc) return null; for (i = 1; i < fs.length; i++) { var nx = pparse(fs[i].slice(1, -1)), o = {}; if (!nx) return null; for (k in acc) for (j in nx) o[+k + +j] = (o[+k + +j] || 0) + acc[k] * nx[j]; acc = o; } return acc; }
  function a1Box(it, q, right, r) {
    var R = rows(it.q), m, i, j, s = [], T; if (!R || !R.length) return null; T = show(R);
    var mk = function (title, st, tb) { return { title: title, s: st, table: tb || T, head: 1, headRow: 1 }; };
    var rr = pnorm(r);
    /* multiply with the box */
    if (R[0][0] === '×' && (/multiply|find \(|product/i.test(q)) && R.length >= 3 && /^Use the box|Multiply|The box is filled|Use the box to/.test(q)) {
      var top = R[0].slice(1).map(mono), side = R.slice(1).map(function (z) { return mono(z[0]); }); if (top.some(function (z) { return !z; }) || side.some(function (z) { return !z; })) return null;
      var filled = R[1].slice(1).every(function (c) { return c !== '?'; }), prod = side.map(function (a) { return top.map(function (b) { return mmul(a, b); }); }), pw = {}; prod.forEach(function (row) { row.forEach(function (z) { pw[z.p] = (pw[z.p] || 0) + z.c; }); });
      var ex = pstr(pw); if (pnorm(ex) !== rr) return null;
      var tb = T.map(function (z) { return z.slice(); });
      if (!filled) { side.forEach(function (a, ri) { s.push({ h: 'Row <b>' + T[ri + 1][0] + '</b>: multiply it by each term on top: ' + top.map(function (b, ci) { return '<b>' + mfmt(a, true) + '</b> · ' + par2(b) + ' = <b>' + mcell(prod[ri][ci]) + '</b>'; }).join(', ') + '.', m: [['look', ri + 1, 0]].concat(top.map(function (b, ci) { return ['put', ri + 1, ci + 1, mcell(prod[ri][ci]), 'p']; })) }); }); }
      else s.push({ h: 'The box is already filled in. Each cell is its row term times its column term.', m: prod.reduce(function (acc, row, ri) { return acc.concat(row.map(function (z, ci) { return ['cell', ri + 1, ci + 1, 'b']; })); }, []) });
      var pws = Object.keys(pw).map(Number).sort(function (a, b) { return b - a; }), combined = false;
      pws.forEach(function (p) { var cs = []; prod.forEach(function (row, ri) { row.forEach(function (z, ci) { if (z.p === p) cs.push([ri + 1, ci + 1, z]); }); }); if (cs.length > 1) { combined = true; s.push({ h: 'Cells with the <b>same power of x</b> are like terms: <b>' + cs.map(function (c) { return par2(c[2]); }).join(' + ') + '</b> = <b>' + mcell({ c: pw[p], p: p }) + '</b>.', m: cs.map(function (c) { return ['cell', c[0], c[1], 'good']; }) }); } });
      if (!combined) s.push({ h: 'No two cells have the same power of x, so there is nothing to combine.', m: [] });
      s.push({ h: 'Write the terms from the <b>highest power to the lowest</b>: <b>' + right + '</b>', m: [], end: 1 }); return mk('Multiply with the Box', s, tb);
    }
    /* factor out the GCF */
    if (/^Factor/.test(q) && (m = q.match(/^Factor (.+?)\.(?: Use the box.*)?$/)) && !/T-chart/.test(q) && !/^Factor x\^?2? ?[+-]/.test(q)) {
      var po = pparse(m[1]); if (!po) return null; var ps = Object.keys(po).map(Number).sort(function (a, b) { return b - a; }); if (ps.length < 2) return null;
      var g = ps.reduce(function (a, p) { return gcd(a, po[p]); }, 0), mp = Math.min.apply(null, ps); if (g < 2 && mp < 1) return null;
      var inner = {}; ps.forEach(function (p) { inner[p - mp] = po[p] / g; }); var gs = (g > 1 ? N(g) : '') + (mp ? 'x' + (SUPN[mp] || '') : ''), ans = gs + '(' + pstr(inner) + ')'; if (pnorm(ans) !== rr) return null;
      var tb2 = [['×'].concat(ps.map(function () { return '?'; })), ['GCF'].concat(ps.map(function (p) { return mfmt({ c: po[p], p: p }, false).replace(/^\+ /, '+').replace(/^− /, '−'); }))];
      s.push({ h: 'Look at the <b>numbers</b>: ' + ps.map(function (p) { return Math.abs(po[p]); }).join(', ') + '. The biggest number that goes into all of them is <b>' + N(g) + '</b>.', m: ps.map(function (p, k) { return ['cell', 1, k + 1, 'b']; }) });
      s.push({ h: mp ? 'Every term has <b>x</b>. The lowest power is <b>x' + (SUPN[mp] || '') + '</b>, so x' + (SUPN[mp] || '') + ' is part of the GCF.' : 'Not every term has an x, so the GCF is <b>just the number</b>.', m: [['look', 1, 0]] });
      s.push({ h: 'The <b>GCF</b> is <b>' + gs + '</b>. Write it on the side.', m: [['put', 1, 0, gs, 'good']] });
      s.push({ h: '<b>Divide each term by the GCF</b> to fill the top: ' + ps.map(function (p) { return mfmt({ c: po[p], p: p }, true) + ' ÷ ' + gs + ' = <b>' + mcell({ c: inner[p - mp], p: p - mp }) + '</b>'; }).join(', ') + '.', m: ps.map(function (p, k) { return ['put', 0, k + 1, mcell({ c: inner[p - mp], p: p - mp }), 'p']; }) });
      s.push({ h: 'Write the GCF, then the top row in parentheses: <b>' + right + '</b>', m: [], end: 1 }); return mk('Factor Out the GCF', s, tb2);
    }

    /* factor x² + bx + c with the T-chart (or fill the empty cells) */
    if ((/Factor/.test(q) && /T-chart/.test(q)) || (/^Factor x\^?2? ?[+-]/.test(q)) || /The box shows x\^2 [+-] \d+x [+-] \d+\. What goes in the two empty cells/.test(q)) {
      var pt = (q.match(/(x\^2 ?[+-] ?\d*x ?[+-] ?\d+)/) || [])[1]; if (!pt) return null; var pq = pparse(pt); if (!pq || pq[2] !== 1) return null; var bb = pq[1] || 0, cc = pq[0] || 0, pairs2 = [], a1, d1;
      for (a1 = 1; a1 <= Math.abs(cc); a1++) if (cc % a1 === 0) { d1 = cc / a1; if (cc > 0) { if (a1 <= Math.abs(d1) || true) { var sg = bb < 0 ? -1 : 1; if (a1 <= Math.abs(d1)) pairs2.push([sg * a1, sg * d1]); } } else { var dd = Math.abs(cc) / a1; if (a1 <= dd) { pairs2.push([-a1, dd]); if (a1 !== dd) pairs2.push([a1, -dd]); } } }
      var hit = pairs2.filter(function (z) { return z[0] + z[1] === bb; })[0]; if (!hit) return null; var h0 = Math.min(hit[0], hit[1]), h1 = Math.max(hit[0], hit[1]), ok = false;
      if (/empty cells/.test(q)) ok = new RegExp(N(Math.abs(hit[0])) + 'x').test(r) && new RegExp(N(Math.abs(hit[1])) + 'x').test(r); else { var fa = expandProduct(right); ok = fa && pnorm(pstr(fa)) === pnorm(pstr(pq)); }
      if (!ok) return null; var tb3 = [['multiply to ' + N(cc), 'add']].concat(pairs2.map(function (z) { return [N(z[0]) + ' and ' + N(z[1]), '?']; })).map(function (z) { return z.map(function (c) { return String(c).replace(/-/g, '−'); }); });
      s.push({ h: 'You need two numbers that <b>multiply to ' + N(cc) + '</b> (the last number) and <b>add to ' + N(bb) + '</b> (the number in front of x).', m: [['look', 0, 0], ['look', 0, 1]] });
      var shown = 0; for (i = 0; i < pairs2.length; i++) { var sm = pairs2[i][0] + pairs2[i][1], hitI = sm === bb; s.push({ h: N(pairs2[i][0]) + ' · ' + par(pairs2[i][1]) + ' = ' + N(cc) + ' ✓, and ' + N(pairs2[i][0]) + ' + ' + par(pairs2[i][1]) + ' = <b>' + N(sm) + '</b>' + (hitI ? ' <b>That is ' + N(bb) + '!</b>' : ', not ' + N(bb) + '.'), m: [['put', i + 1, 1, N(sm), hitI ? 'good' : 'bad'], ['cell', i + 1, 0, hitI ? 'good' : 'b']] }); if (hitI) break; }
      s.push(/empty cells/.test(q) ? { h: 'The two numbers are <b>' + N(hit[0]) + '</b> and <b>' + N(hit[1]) + '</b>, so the two cells are <b>' + N(hit[0]) + 'x</b> and <b>' + N(hit[1]) + 'x</b>. <b>' + right + '</b>', m: [], end: 1 } : { h: 'Put each number after an x, keeping its sign: <b>' + right + '</b>', m: [], end: 1 });
      return mk('Find the Two Numbers (T-Chart)', s, tb3);
    }
    /* split the middle: find each side with the box */
    if (/split into/.test(q) && R[0][0] === '×' && R.length === 3 && R[1].length === 3) {
      var c11 = mono(R[1][1]), c12 = mono(R[1][2]), c21 = mono(R[2][1]), c22 = mono(R[2][2]); if (!c11 || !c12 || !c21 || !c22) return null;
      var gp = Math.min(c11.p, c12.p), g1 = { c: gcd(c11.c, c12.c), p: gp }, cA = { c: c11.c / g1.c, p: c11.p - gp }, cB = { c: c12.c / g1.c, p: c12.p - gp }, g2 = { c: c21.c / cA.c, p: c21.p - cA.p };
      if (g2.p < 0 || !near(g2.c * cB.c, c22.c) || g2.p + cB.p !== c22.p || !Number.isInteger(g2.c)) return null; var fx = '(' + pstr(pparse(mfmt(g1, true) + mfmt(g2, false).replace(/^([+-]) /, '$1'))) + ')(' + pstr(pparse(mfmt(cA, true) + mfmt(cB, false).replace(/^([+-]) /, '$1'))) + ')';
      var ee = expandProduct(right), e2 = expandProduct(fx); if (!ee || !e2 || pnorm(pstr(ee)) !== pnorm(pstr(e2))) return null; var tb4 = T.map(function (z) { return z.slice(); });
      s.push({ h: 'Top row: what is the <b>GCF</b> of ' + T[1][1] + ' and ' + T[1][2] + '? It is <b>' + mcell(g1) + '</b>. Write it on the side.', m: [['cell', 1, 1, 'b'], ['cell', 1, 2, 'b'], ['put', 1, 0, mcell(g1), 'good']] });
      s.push({ h: 'Bottom row: what is the GCF of ' + T[2][1] + ' and ' + T[2][2] + '? It is <b>' + mcell(g2) + '</b>. Write it on the side.', m: [['cell', 2, 1, 'b'], ['cell', 2, 2, 'b'], ['put', 2, 0, mcell(g2), 'good']] });
      s.push({ h: 'Now the columns: <b>' + T[1][1] + ' ÷ ' + mcell(g1) + ' = ' + mcell(cA) + '</b> and <b>' + T[1][2] + ' ÷ ' + mcell(g1) + ' = ' + mcell(cB) + '</b>. Write them on top.', m: [['put', 0, 1, mcell(cA), 'p'], ['put', 0, 2, (cB.c < 0 ? '' : '+') + mcell(cB), 'p']] });
      s.push({ h: 'Check the bottom row: ' + mcell(g2) + ' · ' + mcell(cA) + ' = ' + T[2][1] + ' ✓ and ' + mcell(g2) + ' · ' + mcell(cB) + ' = ' + T[2][2] + ' ✓.', m: [['cell', 2, 1, 'good'], ['cell', 2, 2, 'good']] });
      s.push({ h: 'The sides make one factor and the top makes the other: <b>' + right + '</b>', m: [], end: 1 }); return mk('Split the Middle, Then Factor', s, tb4);
    }
    /* subtract in columns */
    if (/^Subtract/.test(q) && R.length === 3 && R[0].length >= 3) {
      var cols = R[0].length - 1, A = [], Bb = [], k; for (k = 1; k <= cols; k++) { A.push(mono(R[1][k])); Bb.push(mono(R[2][k])); } if (A.some(function (z) { return !z; }) || Bb.some(function (z) { return !z; })) return null; var res = A.map(function (z, k2) { return { c: z.c - Bb[k2].c, p: z.p }; }), o3 = {}; res.forEach(function (z) { o3[z.p] = (o3[z.p] || 0) + z.c; }); if (pnorm(pstr(o3)) !== rr) return null;
      var tb5 = T.map(function (z) { return z.slice(); }); tb5.push(['answer'].concat(A.map(function () { return ''; })));
      s.push({ h: 'Subtracting a whole group <b>flips every sign</b> inside it. Change the signs in the bottom row.', m: Bb.map(function (z, k2) { return ['put', 2, k2 + 1, (z.c > 0 ? '−' : '+') + mcell({ c: Math.abs(z.c), p: z.p }), 'p']; }) });
      res.forEach(function (z, k2) { s.push({ h: 'Column <b>' + T[0][k2 + 1] + '</b>: ' + par2(A[k2]) + ' + ' + par2({ c: -Bb[k2].c, p: Bb[k2].p }) + ' = <b>' + mcell(z) + '</b>.', m: [['look', 0, k2 + 1], ['put', 3, k2 + 1, mcell(z), 'good']] }); });
      s.push({ h: 'Read the answer across the bottom row: <b>' + right + '</b>', m: [], end: 1 }); return mk('Subtract in Columns', s, tb5);
    }
    return null;
  }
  function par2(z) { return z.c < 0 ? '(' + mcell(z) + ')' : mcell(z); }

  /* ---------- graph questions ---------- */
  function graphWalk(it, q, right, r) {
    var f = it.f, K = curve(f), g = K && K.g, m, a, R = num(right), s = [], T = '', out, V, rs, two = [].concat(f.fn || []).length === 2 && /both sides|graph shows y = .* and y = |^Solve x = √/.test(q); if (!K) return null;
    var done = function (t, s2, spec) { return s2 && s2.length ? { title: t, s: s2, f: spec || f } : null; };
    if (/average rate of change/i.test(q)) { m = q.match(/x = (-?\d+).*?x = (-?\d+)/) || q.match(/from (-?\d+) to (-?\d+)/); if (!m) return null; out = slopeWalk(+m[1], K.at(+m[1], 1), +m[2], K.at(+m[2], 1), R, f, r); return out && done('See the Slope on the Graph', out.s); }
    /* two functions */
    if (/graphs? of f \(the line\)/.test(q)) {
      var fs = { f: curve(f, 0), g: curve(f, 1) }, opw = { '+': ['Add', '+'], '-': ['Subtract', '−'], '·': ['Multiply', '·'] }, kt;
      if ((m = q.match(/\(([fg]) ([+\-·]) ([fg])\)\((-?\d+)\)/))) {
        a = +m[4]; var ya = fs[m[1]].at(a), yb = fs[m[3]].at(a), v = m[2] === '+' ? ya + yb : m[2] === '-' ? ya - yb : ya * yb; if (!near(v, R)) return null;
        return done('Read Both Graphs, Then Combine', [{ h: 'Both functions use the <b>same x</b>: x = ' + N(a) + '. Draw a line straight through it.', m: [['ring', a, 0], ['vl', a, 'look']] }, { h: 'Where it hits <b>' + m[1] + '</b> (' + (m[1] === 'f' ? 'the line' : 'the curve') + '): <b>' + m[1] + '(' + N(a) + ') = ' + N(ya) + '</b>.', m: [['ring', a, ya], ['dot', a, ya, m[1] + ' = ' + N(ya), 'b']] }, { h: 'Where it hits <b>' + m[3] + '</b> (' + (m[3] === 'f' ? 'the line' : 'the curve') + '): <b>' + m[3] + '(' + N(a) + ') = ' + N(yb) + '</b>.', m: [['ring', a, yb], ['dot', a, yb, m[3] + ' = ' + N(yb), 'p', a > 0 ? 'w' : 'e']] }, { h: opw[m[2]][0] + ' in order: ' + N(ya) + ' ' + opw[m[2]][1] + ' ' + par(yb) + ' = <b>' + N(v) + '</b>', m: [['ring', a, ya, 'good'], ['ring', a, yb, 'good']], end: 1 }]);
      }
      if ((m = q.match(/([fg])\(([fg])\((-?\d+)\)\)/))) {
        a = +m[3]; var y1 = fs[m[2]].at(a), y2 = fs[m[1]].at(y1); if (!near(y2, R)) return null; var nm = { f: 'f (the line)', g: 'g (the other graph)' };
        return done('Inside First, Then Outside', [{ h: 'Start <b>inside</b>: ' + m[2] + '(' + N(a) + '). Find x = ' + N(a) + '.', m: [['ring', a, 0], ['dot', a, 0, '', 'look']] }, { h: 'Go to the graph of <b>' + nm[m[2]] + '</b>. ' + m[2] + '(' + N(a) + ') = <b>' + N(y1) + '</b>.', m: [['seg', a, 0, a, y1, 'look'], ['ring', a, y1], ['dot', a, y1, m[2] + '(' + N(a) + ') = ' + N(y1), 'look']] }, { h: 'That answer, <b>' + N(y1) + '</b>, is the <b>new x</b>. Go back to the x-axis at ' + N(y1) + '.', m: [['ring', y1, 0], ['dot', y1, 0, '', 'b']] }, { h: 'Now use the graph of <b>' + nm[m[1]] + '</b>. ' + m[1] + '(' + N(y1) + ') = <b>' + N(y2) + '</b>.', m: [['seg', y1, 0, y1, y2, 'b'], ['ring', y1, y2], ['dot', y1, y2, m[1] + '(' + N(y1) + ') = ' + N(y2), 'good']] }, { h: '<b>' + m[1] + '(' + m[2] + '(' + N(a) + ')) = ' + N(y2) + '</b>', m: [['ring', y1, y2, 'good']], end: 1 }]);
      }
    }
    if ((m = q.match(/graph of f and the table for k\. Find \(f \+ k\)\((-?\d+)\)/))) { a = +m[1]; var tb = rows(it.q), j = tb ? tb[0].indexOf(String(a)) : -1; if (j < 0) return null; var kv = num(tb[1][j]), fa = K.at(a); if (!near(fa + kv, R)) return null; out = evalSteps(K, a); out.s.push({ h: 'Now the <b>table</b>: under x = ' + a + ', k(' + a + ') = <b>' + N(kv) + '</b>.', m: [] }, { h: 'Add: ' + N(fa) + ' + ' + par(kv) + ' = <b>' + N(R) + '</b>', m: [['ring', a, fa, 'good']], end: 1 }); out.s[out.s.length - 3].end = 0; return done('Read the Graph, Then the Table', out.s); }
    /* both sides of an equation graphed */
    if (two) {
      var A = curve(f, 0), B = curve(f, 1), xs = []; for (a = K.g[0] * 4; a <= K.g[1] * 4; a++) if (near(A.at(a / 4), B.at(a / 4))) xs.push(a / 4); xs = uniq(xs);
      if (/No solution/i.test(r) ? xs.length : !sameSet(xs, nums(r.replace(/only/, '')))) return null;
      s = [{ h: 'One side of the equation is this graph.', m: A.trace(K.g[0], K.g[1], 'b') }, { h: 'The other side is this graph. The solutions are where they <b>meet</b>.', m: B.trace(K.g[0], K.g[1], 'p') }];
      if (!xs.length) s.push({ h: 'They <b>never meet</b>, so there is <b>no solution</b>.', m: [['axis', 'x']], end: 1 });
      else s.push({ h: 'They meet ' + (xs.length > 1 ? 'at ' + xs.length + ' points' : 'once') + '.', m: xs.map(function (x) { return ['dot', x, A.at(x), '', 'good']; }).concat(xs.map(function (x) { return ['ring', x, A.at(x)]; })) }, { h: 'Drop straight to the <b>x-axis</b> and read x: <b>' + list(xs.map(N)) + '</b>.', m: xs.map(function (x) { return ['seg', x, A.at(x), x, 0, 'look']; }).concat(xs.map(function (x) { return ['ring', x, 0, 'good']; })), end: 1 });
      return done('Where Do the Graphs Meet?', s);
    }
    /* moving a point */
    if (/where does the point/.test(q)) {
      var p0 = pairs(q)[0], p1 = pairs(right)[0]; if (!p0 || !p1) return null; s = [{ h: 'Start at the point <b>' + P(p0[0], p0[1]) + '</b>.', m: [['ring', p0[0], p0[1]], ['dot', p0[0], p0[1], P(p0[0], p0[1]), 'look']] }];
      if ((m = q.match(/f\(x ([+-]) (\d+)\) ([+-]) (\d+)/))) { var hh = m[1] === '-' ? +m[2] : -m[2], kk = m[3] === '-' ? -m[4] : +m[4]; if (!near(p0[0] + hh, p1[0]) || !near(p0[1] + kk, p1[1])) return null; s.push({ h: '<b>Inside</b> the parentheses moves left or right, the opposite of its sign: ' + N(Math.abs(hh)) + ' ' + (hh > 0 ? 'right' : 'left') + '.', m: [['seg', p0[0], p0[1], p1[0], p0[1], 'b', Math.abs(hh) + (hh > 0 ? ' right' : ' left')]] }, { h: '<b>Outside</b> moves up or down, just as it says: ' + N(Math.abs(kk)) + ' ' + (kk > 0 ? 'up' : 'down') + '.', m: [['seg', p1[0], p0[1], p1[0], p1[1], 'look', Math.abs(kk) + (kk > 0 ? ' up' : ' down')]] }); }
      else { m = q.match(/= (-?\d+)f\(x\)/); if (!m || !near(p0[1] * m[1], p1[1]) || !near(p0[0], p1[0])) return null; s.push({ h: 'The ' + N(+m[1]) + ' is <b>outside</b> f(x), so it multiplies only the <b>height</b> (y). x stays ' + N(p0[0]) + '.', m: [['seg', p0[0], 0, p0[0], p0[1], 'b', 'y = ' + N(p0[1])]] }, { h: 'New height: ' + N(+m[1]) + ' · ' + par(p0[1]) + ' = <b>' + N(p1[1]) + '</b>.', m: K.inY(p1[1]) ? [['seg', p0[0], p0[1], p1[0], p1[1], 'look']] : [] }); }
      s.push({ h: 'It lands on <b>' + P(p1[0], p1[1]) + '</b>.', m: K.inY(p1[1]) ? [['ring', p1[0], p1[1], 'good'], ['dot', p1[0], p1[1], P(p1[0], p1[1]), 'good']] : [], end: 1 }); return done('Move the Point', s);
    }
    if (/symmetric to|symmetric point/.test(q)) {
      V = vertex(K); var t1 = pairs(right)[0], y0 = K.at(0); if (!V || !t1 || !near(t1[0], 2 * V[0]) || !near(t1[1], y0)) return null; var d = Math.abs(V[0]), L = V[0] > 0 ? 'right' : 'left';
      return done('Fold the Graph in Half', [{ h: 'Start at the y-intercept, <b>' + P(0, y0) + '</b>.', m: [['ring', 0, y0], ['dot', 0, y0, '', 'look']] }, { h: 'The fold line goes through the vertex: <b>x = ' + N(V[0]) + '</b>.', m: [['ring', V[0], V[1]], ['vl', V[0], 'p']] }, { h: 'Count from the point to the fold line: <b>' + N(d) + '</b>.', m: [['seg', 0, y0, V[0], y0, 'look', N(d)]] }, { h: 'Go the <b>same distance</b> again on the other side: ' + N(d) + ' more to the ' + L + '.', m: [['seg', V[0], y0, t1[0], y0, 'b', N(d)]] }, { h: 'Same height, other side: <b>' + P(t1[0], t1[1]) + '</b>.', m: [['ring', t1[0], t1[1], 'good'], ['dot', t1[0], t1[1], P(t1[0], t1[1]), 'good', V[2] > 0 ? 's' : 'n']], end: 1 }]);
    }
    if (/vertex in the middle/.test(q)) { rs = K.hits(0); V = vertex(K); if (rs.length !== 2 || !near(pairs(right)[0][0], V[0])) return null; s = rootSteps(K, rs); s.push({ h: 'The vertex is exactly <b>halfway</b> between them: (' + N(rs[0]) + ' + ' + N(rs[1]) + ') ÷ 2 = <b>' + N(V[0]) + '</b>.', m: [['seg', rs[0], 0, V[0], 0, 'look'], ['seg', rs[1], 0, V[0], 0, 'look']] }, { h: 'Go from x = ' + N(V[0]) + ' to the graph and read y. Vertex: <b>' + P(V[0], V[1]) + '</b>', m: [['seg', V[0], 0, V[0], V[1], 'b'], ['ring', V[0], V[1], 'good'], ['dot', V[0], V[1], P(V[0], V[1]), 'good', 'n']], end: 1 }); return done('The Vertex Is in the Middle', s); }
    /* word problems on a path */
    if (f.ax && K.fns.length === 1 && /rocket|balloon|ball |fountain/.test(q)) {
      V = vertex(K); rs = K.hits(0).filter(function (x) { return x >= 0; }); y0 = K.at(0); var last = rs[rs.length - 1], top = { h: 'The <b>highest point</b> is the vertex.', m: [['ring', V[0], V[1]], ['dot', V[0], V[1], '', 'good']] }, high = { h: 'Across to the y-axis: the maximum height is <b>' + N(V[1]) + '</b>.', m: [['seg', V[0], V[1], 0, V[1], 'look', N(V[1])], ['ring', 0, V[1]]] };
      var gnd = [{ h: 'The ground is the <b>x-axis</b>, where the height is 0.', m: [['axis', 'x']] }, { h: 'The path comes down to the ground at <b>' + N(last) + '</b>.', m: K.trace(V[0], last, 'look', false, 1).concat([['ring', last, 0], ['dot', last, 0, N(last), 'good', 'n']]) }], rn = nums(right), has = function (v) { return rn.some(function (z) { return near(z, v); }); };
      if (/How high is the (roof|balcony)/.test(q)) { if (!has(y0)) return null; return done('Find It on the Path', [{ h: 'The start is <b>time 0</b>, at the left end of the path.', m: [['ring', 0, y0], ['dot', 0, y0, '', 'good']] }, { h: 'Time 0 is on the y-axis. Read the height there: <b>' + N(y0) + '</b>.', m: [['seg', 0, 0, 0, y0, 'look', N(y0)]], end: 1 }]); }
      if (/maximum height/.test(q)) { if (!has(V[0]) || !has(V[1])) return null; return done('Find It on the Path', [top, high, { h: 'Straight down to the x-axis: it gets there at <b>' + N(V[0]) + '</b>. Height comes from the y-axis, time from the x-axis.', m: [['seg', V[0], V[1], V[0], 0, 'b'], ['ring', V[0], 0]], end: 1 }]); }
      if (/At what times/.test(q)) { var hh2 = +(q.match(/(\d+) feet high/) || [])[1], so = solveSteps(K, hh2, { a: 'Find height <b>' + N(hh2) + '</b> on the y-axis and slide across.' }); if (!so.R.every(has)) return null; return done('Find It on the Path', so.s); }
      if (/make sense/.test(q)) { if (!has(last)) return null; return done('Find It on the Path', [{ h: 'Time starts at <b>0</b>. There is no negative time.', m: [['ring', 0, y0], ['dot', 0, y0, '', 'good']] }].concat(gnd, [{ h: 'The model works from start to landing: <b>' + right + '</b>', m: [['band', 'x', 0, last, 1, 1, 'good']], end: 1 }])); }
      if (/how far|How far/.test(q)) { if (!has(V[1]) || !has(last)) return null; s = [top, high].concat(gnd); s[3].end = 1; return done('Find It on the Path', s); }
      if (/hit the ground|in the air/.test(q)) { if (!has(last)) return null; gnd[1].end = 1; return done('Find It on the Path', gnd); }
      return null;
    }
    if (/T\(15\) = 72/.test(q)) return done('Read the Point', [{ h: 'T(<b>15</b>): the inside number is the <b>x</b>, the time. Find 15.', m: [['ring', 15, K.g[2] + 1], ['vl', 15, 'b']] }, { h: 'The answer, <b>72</b>, is the <b>y</b>, the temperature.', m: [['seg', 15, 72, 0, 72, 'look'], ['ring', 15, 72]] }, { h: '15 hours after midnight is 3 p.m. <b>' + right + '</b>', m: [['dot', 15, 72, '(15, 72)', 'good', 'n']], end: 1 }]);
    if (/During what time was the temperature increasing/.test(q)) return done('Where Does It Go Up?', [{ h: 'Put your finger on the left end and move right. At first it goes <b>down</b>.', m: K.trace(0, 6, 'bad', false, 1) }, { h: 'At x = <b>6</b> it turns and starts going <b>up</b>. It keeps going up until x = <b>15</b>.', m: K.trace(6, 15, 'good').concat([['ring', 6, 44], ['ring', 15, 72]]) }, { h: 'Read the times on the x-axis: 6 is 6 a.m., and 15 is 3 p.m. <b>' + right + '</b>', m: [['dot', 6, 44, 'x = 6', 'look', 's'], ['dot', 15, 72, 'x = 15', 'look', 'n']], end: 1 }]);

    /* vertical line test */
    if (/vertical line test|Is this graph a function/.test(q)) {
      var fl = [].concat(f.fn || []), ys = function (x) { var o = []; fl.forEach(function (F) { if (F.d && (x < F.d[0] - 1e-9 || x > F.d[1] + 1e-9)) return; var y = GEO.fnOf(F.e)(x); if (isFinite(y) && y >= g[2] && y <= g[3] && !o.some(function (z) { return near(z, y); })) o.push(y); }); return o; }, tx = [], cand = [-2, -1, 0, 1, 2, 3].filter(function (v) { return v >= g[0] && v <= g[1]; });
      var multi = cand.filter(function (v) { return ys(v).length > 1; }); var isF = !multi.length; if (isF !== /^Yes/.test(r)) return null;
      var pick1 = isF ? cand.filter(function (v) { return ys(v).length === 1; }).slice(0, 3) : [cand.filter(function (v) { return ys(v).length === 1; })[0], multi[0]].filter(function (v) { return v != null; });
      s = [{ h: 'The <b>vertical line test</b>: slide an up-and-down line across the graph. A function is hit <b>at most once</b> by every vertical line.', m: [['vl', pick1[0] != null ? pick1[0] : 0, 'look']] }];
      pick1.forEach(function (v) { var hs = ys(v); s.push({ h: 'At x = <b>' + N(v) + '</b> the line hits the graph <b>' + (hs.length === 1 ? 'once' : hs.length + ' times') + '</b>' + (hs.length > 1 ? ': at y = <b>' + hs.map(N).join('</b> and <b>') + '</b>. One x, two y-values.' : '.'), m: [['vl', v, hs.length > 1 ? 'bad' : 'good']].concat(hs.map(function (y) { return ['dot', v, y, '', hs.length > 1 ? 'bad' : 'good']; })) }); });
      s.push({ h: isF ? 'Every vertical line hits it once, so it <b>is a function</b>.' : 'A vertical line hits it <b>twice</b>, so it is <b>not a function</b>.', m: [], end: 1 }); return done('The Vertical Line Test', s);
    }
    /* where a parabola goes up or down */
    if (/Where is this function (increasing|decreasing)/.test(q) && (V = vertex(K))) {
      var inc = /increasing/.test(q), op = V[2] > 0, goesUp = function (side) { return op ? side > 0 : side < 0; }, rm = r.match(/^x ([<>]) (-?\d+)/); if (!rm || !near(+rm[2], V[0])) return null; var rightSide = rm[1] === '>'; if (goesUp(rightSide ? 1 : -1) !== inc) return null;
      return done('Where Does It Go ' + (inc ? 'Up' : 'Down') + '?', [{ h: 'Read the graph from <b>left to right</b>, like reading a sentence.', m: [['axis', 'x']] }, { h: 'Find the <b>turning point</b>, the vertex: <b>' + P(V[0], V[1]) + '</b>. The direction changes here.', m: [['ring', V[0], V[1]], ['dot', V[0], V[1], P(V[0], V[1]), 'good']] }, { h: 'To the <b>' + (rightSide ? 'right' : 'left') + '</b> of the vertex (x ' + (rightSide ? '>' : '<') + ' ' + N(V[0]) + ') the graph is going <b>' + (inc ? 'up' : 'down') + '</b> as you read to the right.', m: K.trace(rightSide ? V[0] : g[0], rightSide ? g[1] : V[0], 'good', false, 1) }, { h: 'It is ' + (inc ? 'increasing' : 'decreasing') + ' when <b>x ' + (rightSide ? '>' : '<') + ' ' + N(V[0]) + '</b>. Answer with <b>x</b>, not y.', m: [['axis', 'x']], end: 1 }]);
    }
    /* exponential graphs: starting value and multiplier */
    if (!two && (m = K.e.match(/^(?:(-?[\d.]+)\*)?pow\(([\d.]+), ?x\)$/)) && /initial value|factor b|rate of decay|Which equation matches the graph/.test(q)) {
      var ea = m[1] == null ? 1 : +m[1], eb = +m[2], ey1 = ea * eb, en = nums(right), lab = function (v) { return N(v); };
      if (!K.inY(ea) || !K.inY(ey1) || g[1] < 1) return null; var kind2 = /rate of decay/.test(q) ? 'rate' : /initial value/.test(q) ? 'ab' : 'eq';
      if (kind2 === 'rate') { var pc = r.match(/^(\d+)%/); if (!pc || !near(+pc[1], Math.abs(1 - eb) * 100)) return null; } else if (!en.some(function (z) { return near(z, ea); }) || !en.some(function (z) { return near(z, eb); })) return null;
      s = [{ h: 'Find where the graph crosses the <b>y-axis</b> (x = 0). That is the <b>starting amount</b>: <b>' + N(ea) + '</b>.', m: [['axis', 'y'], ['ring', 0, ea], ['dot', 0, ea, P(0, ea), 'look']] }, { h: 'Move <b>right 1</b>. The graph is now at y = <b>' + N(ey1) + '</b>.', m: [['seg', 0, ea, 1, ea, 'b', 'right 1'], ['dot', 1, ey1, P(1, ey1), 'look']] }, { h: 'Divide the new y by the old y: ' + N(ey1) + ' ÷ ' + N(ea) + ' = <b>' + N(eb) + '</b>. That is the <b>multiplier</b> each step.', m: [['ring', 0, ea], ['ring', 1, ey1]] }];
      s.push(kind2 === 'rate' ? { h: N(eb) + ' is ' + (eb < 1 ? '1 − ' + N(1 - eb) + ', so it <b>loses ' + N(Math.round((1 - eb) * 10000) / 100) + '%</b> each step.' : '1 + ' + N(eb - 1) + ', so it grows ' + N(Math.round((eb - 1) * 10000) / 100) + '% each step.') + ' <b>' + right + '</b>', m: [['ring', 1, ey1, 'good']], end: 1 } : { h: 'Start = <b>' + N(ea) + '</b>, multiplier = <b>' + N(eb) + '</b>. <b>' + right + '</b>', m: [['ring', 0, ea, 'good'], ['ring', 1, ey1, 'good']], end: 1 });
      return done('Read the Start and the Multiplier', s);
    }
    /* evaluate, solve, points */
    if ((m = q.match(/(?:Evaluate|What is|Find) ([a-z])\((-?\d+)\)[.?]?$/))) { out = evalSteps(K, +m[2], m[1]); if (/UND/i.test(r) ? isFinite(out.y) : !near(out.y, R)) return null; out.s[out.s.length - 1].end = 1; return done('Find ' + m[1] + '(' + N(+m[2]) + ') on the Graph', out.s); }
    if ((m = q.match(/(?:Solve [a-z]\(x\) = |where [a-z]\(x\) = )(-?\d+)/))) { out = solveSteps(K, +m[1], { end: '<b>' + right + '</b>' }); if (!sameSet(out.R, nums(right))) return null; return done('Find It on the Graph', near(+m[1], 0) ? rootSteps(K, out.R, '<b>f(x) = 0</b> means the height is 0. That is the <b>x-axis</b>. Trace along it.').concat([{ h: '<b>' + right + '</b>', m: out.R.map(function (x) { return ['ring', x, 0, 'good']; }), end: 1 }]) : out.s); }
    if (/Which point is on the graph/.test(q)) { var tp = pairs(right)[0]; if (!near(K.at(tp[0]), tp[1])) return null; out = evalSteps(K, tp[0], 'f', { a: 'A point is <b>(x, y)</b>. Test ' + P(tp[0], tp[1]) + ': first go to x = <b>' + N(tp[0]) + '</b>.', end: function () { return 'It lands right <b>on the graph</b>: ' + P(tp[0], tp[1]); } }); return done('Test the Point on the Graph', out.s); }
    if (/Which is true\?|Which statement is true/.test(q) && (m = r.match(/^([a-z])\((-?\d+)\) = (-?\d+)/))) { out = evalSteps(K, +m[2], m[1]); if (!near(out.y, +m[3])) return null; return done('Test It on the Graph', out.s); }
    if ((m = q.match(/passes through the point shown.*divided by \(x ([+-]) (\d+)\)/))) { a = m[1] === '-' ? +m[2] : -m[2]; out = evalSteps(K, a, 'f', { a: 'Dividing by (x ' + m[1].replace('-', '−') + ' ' + m[2] + ') means look at x = <b>' + N(a) + '</b>.', end: function (y) { return 'The remainder is f(' + N(a) + ') = <b>' + N(y) + '</b>'; } }); if (!near(out.y, R)) return null; return done('The Remainder Is a Height', out.s); }
    if (/y-intercept\?|What is c\?/.test(q)) { a = K.at(0); if (!nums(right).some(function (z) { return near(z, a); })) return null; return done('Find the y-Intercept', [{ h: 'The y-intercept is where the graph crosses the <b>y-axis</b>, the up-and-down line. There, x = 0.', m: [['axis', 'y']] }, { h: 'It crosses at <b>' + N(a) + '</b>.', m: [['ring', 0, a], ['dot', 0, a, P(0, a), 'good']] }, { h: /What is c/.test(q) ? 'In y = x² + bx + c, <b>c is the y-intercept</b>: c = <b>' + N(a) + '</b>' : 'The y-intercept is <b>' + right + '</b>', m: [['ring', 0, a, 'good']], end: 1 }]); }
    /* combined reading questions */
    if (/domain|range|increasing|decreasing/i.test(q)) {
      var segs = right.split(';'), qs = q.split(/[.] /).pop(), ok = segs.every(function (sg) { var t = pl(sg), k = /^range/i.test(t) ? 'r' : /^domain/i.test(t) ? 'd' : /decreas/i.test(t) ? '-' : /increas/i.test(t) ? '+' : /range/i.test(qs) ? 'r' : /domain/i.test(qs) ? 'd' : /decreas/i.test(qs) ? '-' : '+', v = iv(t.replace(/^(domain|range):?|(in|de)creasing( for)?/gi, '')), part = v && (k === 'r' ? domSteps(K, v, 'y') : k === 'd' ? domSteps(K, v, 'x') : incSteps(K, v, k === '+')); if (!part) return false; T = T || (k === 'r' ? 'Find the Range' : k === 'd' ? 'Find the Domain' : 'Where Does It Go ' + (k === '+' ? 'Up?' : 'Down?')); s = s.concat(part); return true; });
      if (ok && segs.length === 1 && /creasing/.test(q)) { s[s.length - 1].end = 0; s.push({ h: '<b>' + right + '</b>', m: [['axis', 'x']], end: 1 }); }
      return ok ? done(T, s) : null;
    }
    V = K.fns.length === 1 ? vertex(K) : null;
    if (/maximum|minimum/.test(q)) {
      var mx = /minimum/.test(q) && !/maximum/.test(q) ? -1 : /maximum/.test(q) && !/minimum/.test(q) ? 1 : V ? -V[2] : 1, best = null; for (a = K.g[0] * 12; a <= K.g[1] * 12; a++) { var yy = K.at(a / 12, 1); if (isFinite(yy) && (best == null || (yy - best[1]) * mx > 1e-9)) best = [a / 12, yy]; } var rv = nums(right)[0]; if (!best || !near(best[1], rv)) return null;
      return done('Find the ' + (mx > 0 ? 'Highest' : 'Lowest') + ' Point', [{ h: 'The ' + (mx > 0 ? 'maximum is the <b>highest</b>' : 'minimum is the <b>lowest</b>') + ' point on the graph.', m: [['ring', best[0], best[1]], ['dot', best[0], best[1], '', 'good']] }, { h: 'The question wants the <b>value</b>, which is the height (y). Slide across to the y-axis.', m: [['seg', best[0], best[1], 0, best[1], 'look'], ['ring', 0, best[1]]] }, { h: '<b>' + right + '</b>. (The x-value, ' + N(best[0]) + ', only tells you where it happens.)', m: [['dot', best[0], best[1], P(best[0], best[1]), 'good', mx > 0 ? 'n' : 's']], end: 1 }]);
    }
    if (/vertex\?|axis of symmetry/.test(q) && V) { if (!nums(right).some(function (z) { return near(z, V[1]); })) return null; return done('Find the Vertex', vertSteps(V).concat([{ h: 'The <b>axis of symmetry</b> is the up-and-down line through the vertex. It cuts the graph in half: <b>x = ' + N(V[0]) + '</b>.', m: [['vl', V[0], 'b']] }, { h: '<b>' + right + '</b>', m: [['ring', V[0], V[1], 'good']], end: 1 }])); }
    if (/a is (positive|negative) and c/.test(r) && V) return done('Read a and c', [{ h: 'Which way does it open? <b>' + (V[2] > 0 ? 'Up, so a is positive' : 'Down, so a is negative') + '</b>.', m: K.trace(V[0], K.g[1], 'look', false, 1).concat(K.trace(K.g[0], V[0], 'look', true, 1)) }, { h: '<b>c is the y-intercept</b>. It crosses the y-axis at ' + N(K.at(0)) + '.', m: [['ring', 0, K.at(0)], ['dot', 0, K.at(0), 'c = ' + N(K.at(0)), 'good', 'w']] }, { h: '<b>' + right + '</b>', m: [['ring', 0, K.at(0), 'good']], end: 1 }]);
    rs = K.fns.length === 1 || /intercept/.test(q) ? K.hits(0) : [];
    if (/cannot|can you write it in intercept form/.test(q)) return rs.length ? null : done('Does It Touch the x-Axis?', [{ h: 'Trace along the <b>x-axis</b>. x-intercepts happen only there.', m: [['axis', 'x']] }, { h: 'The lowest point is ' + P(V[0], V[1]) + ', still <b>above</b> the x-axis. It never touches.', m: [['ring', V[0], V[1]], ['dot', V[0], V[1], P(V[0], V[1]), 'look', 'n']] }, { h: '<b>' + right + '</b>', m: [['axis', 'x']], end: 1 }]);
    /* ends and degree */
    var fe = GEO.fnOf(K.e), Lr = fe(-1000), Rr = fe(1000), gw = K.g[1] - K.g[0], end = function (sd) { var up = sd > 0 ? Rr > 0 : Lr > 0; return { h: 'Follow the <b>' + (sd > 0 ? 'right' : 'left') + '</b> end. It goes <b>' + (up ? 'up' : 'down') + '</b> forever.', m: sd > 0 ? K.trace(K.g[1] - gw * 0.35, K.g[1], up ? 'good' : 'bad', false, 1) : K.trace(K.g[0], K.g[0] + gw * 0.35, up ? 'good' : 'bad', true, 1) }; };
    if ((m = q.match(/as x → (-?)∞/))) { if (((m[1] ? Lr : Rr) > 0) === /-/.test(r)) return null; return done('Follow the End of the Graph', [{ h: 'x → ' + (m[1] ? '−∞' : '∞') + ' means go as far <b>' + (m[1] ? 'left' : 'right') + '</b> as you can.', m: [['axis', 'x']] }, end(m[1] ? -1 : 1), { h: 'So f(x) → <b>' + right + '</b>', m: [], end: 1 }]); }
    if (/degree/i.test(q + r) && /(even|odd) degree/i.test(r)) { var ev = Lr * Rr > 0; if (ev !== /even/i.test(r) || (Rr > 0) !== /positive/i.test(r)) return null; return done('Look at the Two Ends', [end(-1), end(1), { h: 'The ends go <b>' + (ev ? 'the same way, so the degree is even' : 'opposite ways, so the degree is odd') + '</b>.', m: [] }, { h: 'The <b>right</b> end goes ' + (Rr > 0 ? 'up, so the leading coefficient is <b>positive</b>.' : 'down, so the leading coefficient is <b>negative</b>.'), m: end(1).m, end: 1 }]); }
    if (/REAL zeros/.test(q)) { if (rs.length) return null; return done('Does It Touch the x-Axis?', [{ h: 'A real zero is where the graph meets the <b>x-axis</b>. Trace along it.', m: [['axis', 'x']] }, { h: 'The whole graph stays <b>above</b> the x-axis. It never touches it.', m: K.trace(K.g[0], K.g[1], 'look') }, { h: 'Real zeros: <b>' + right + '</b>', m: [['axis', 'x']], end: 1 }]); }
    if (/multiplicity of the zero/.test(q)) return done('Look at How It Crosses', [{ h: 'Look right at the zero, x = <b>' + N(rs[0]) + '</b>.', m: [['ring', rs[0], 0], ['dot', rs[0], 0, '', 'good']] }, { h: 'It <b>flattens out</b> but still goes <b>through</b> to the other side.', m: K.trace(rs[0] - 1.2, rs[0] + 1.2, 'look') }, { h: 'Through means odd. Flat means more than 1. So the multiplicity is <b>' + right + '</b>', m: [['ring', rs[0], 0, 'good']], end: 1 }]);
    if (/(least|smallest) possible degree/.test(q)) { var tot = 0; rs.forEach(function (z) { tot += touch(K, z) ? 2 : 1; }); if (tot !== R) return null; s = rootSteps(K, rs, 'Count along the <b>x-axis</b>. Each crossing counts <b>1</b>. Each bounce counts <b>2</b>.'); s.push({ h: 'Add them: ' + rs.map(function (z) { return touch(K, z) ? 2 : 1; }).join(' + ') + ' = <b>' + right + '</b>', m: rs.map(function (x) { return ['ring', x, 0, 'good']; }), end: 1 }); return done('Count the Crossings', s); }
    if (/does the graph bounce/.test(q)) { rs = rs.filter(function (z) { return touch(K, z); }); if (!sameSet(rs, nums(right))) return null; var al = K.hits(0); s = rootSteps(K, al, 'Look at each place the graph meets the <b>x-axis</b>.'); s.push({ h: 'It bounces at <b>' + right + '</b>', m: [['ring', rs[0], 0, 'good']], end: 1 }); return done('Cross or Bounce?', s); }
    /* match the equation */
    if (/Which (equation|function)|Which is its equation|equation in (standard|vertex|intercept) form|Describe the transformations|written as a product|equation of the graph|possible equation/.test(q)) {
      var rp = r.replace(/ /g, ''), facs = /\(x[+-]\d+\)(\^\d)?\(|x(\^2)?\(x|\(x[+-]\d+\)\^2\(|\(x[+-]\d+\)\(/.test(rp), isV = /abs/.test(K.e);
      if ((facs || /Which function has this graph/.test(q)) && rs.length) {
        s = rootSteps(K, rs, 'The zeros tell you the factors. Trace along the <b>x-axis</b>.').map(function (z, i) { if (!i) return z; var w = rs[i - 1], b = touch(K, w), fac = near(w, 0) ? 'x' : '(x ' + (w < 0 ? '+ ' + N(-w) : '− ' + N(w)) + ')'; z.h += ' Factor: <b>' + fac + (b ? '²' : '') + '</b>' + (near(w, 0) ? '' : ' (opposite sign)') + '.'; return z; });
        if (V && Math.abs(Rr) > 0) s.push({ h: 'It opens <b>' + (V[2] > 0 ? 'up' : 'down') + '</b>, so the number in front is <b>' + (V[2] > 0 ? 'positive' : 'negative') + '</b>.', m: end(1).m }); else { s.push(end(1)); s[s.length - 1].h += ' So the number in front is <b>' + (Rr > 0 ? 'positive' : 'negative') + '</b>.'; }
        if (V) { var a1 = fe(V[0] + 1) - V[1]; if (!near(Math.abs(a1), 1) && near(a1, Math.round(a1))) s.push({ h: 'How steep? From the vertex go <b>right 1</b>. The graph goes <b>' + (a1 > 0 ? 'up ' : 'down ') + N(Math.abs(a1)) + '</b>, so a = <b>' + N(a1) + '</b>.', m: [['seg', V[0], V[1], V[0] + 1, V[1], 'b', 'right 1'], ['seg', V[0] + 1, V[1], V[0] + 1, V[1] + a1, 'look', (a1 > 0 ? 'up ' : 'down ') + N(Math.abs(a1))]] }); }
        s.push({ h: '<b>' + right + '</b>', m: rs.map(function (x) { return ['ring', x, 0, 'good']; }), end: 1 }); return done('Zeros → Factors → Equation', s);
      }
      if (!V) return null; var av = fe(V[0] + 1) - V[1], run = 1; if (!near(av, Math.round(av))) { run = 2; av = fe(V[0] + 2) - V[1]; } var aa = av / run, h0 = V[0], k0 = V[1], ins = near(h0, 0) ? 'x' : 'x ' + (h0 < 0 ? '+ ' + N(-h0) : '− ' + N(h0)); if (!isV && run !== 1) return null;
      if (/transformations/.test(q)) { s = vertSteps(V, 'Start at (0, 0), where y = |x| has its corner. This corner moved to here.'); s.push({ h: 'It moved <b>' + N(Math.abs(h0)) + ' ' + (h0 < 0 ? 'left' : 'right') + '</b>…', m: [['seg', 0, 0, h0, 0, 'b', N(Math.abs(h0)) + (h0 < 0 ? ' left' : ' right')]] }, { h: '…and <b>' + N(Math.abs(k0)) + ' ' + (k0 < 0 ? 'down' : 'up') + '</b>.', m: [['seg', h0, 0, h0, k0, 'look', N(Math.abs(k0)) + (k0 < 0 ? ' down' : ' up')]] }, { h: aa < 0 ? 'The V opens <b>down</b>, so it was also flipped (a reflection).' : 'The V opens up, so it was not flipped.', m: K.trace(h0, K.g[1], 'p', false, 1).concat(K.trace(K.g[0], h0, 'p', true, 1)) }, { h: '<b>' + right + '</b>', m: [['ring', h0, k0, 'good']], end: 1 }); return done('Follow the Corner', s); }
      s = vertSteps(V); s.push({ h: 'Inside, the sign is the <b>opposite</b>: ' + (isV ? '|' + ins + '|' : '(' + ins + ')²') + '. Outside, it is the <b>same</b>: ' + (k0 < 0 ? '− ' + N(-k0) : '+ ' + N(k0)) + '.', m: [['ring', h0, k0]] });
      if (K.inX(h0 + run) && K.inY(k0 + av)) s.push({ h: 'From the vertex go <b>right ' + run + '</b>, then <b>' + (av > 0 ? 'up ' : 'down ') + N(Math.abs(av)) + '</b> to get back to the graph. So a = <b>' + (run === 2 ? (av < 0 ? '−' : '') + Math.abs(av) + '/2' : N(aa)) + '</b>.', m: [['seg', h0, k0, h0 + run, k0, 'b', 'right ' + run], ['seg', h0 + run, k0, h0 + run, k0 + av, 'look', (av > 0 ? 'up ' : 'down ') + N(Math.abs(av))], ['ring', h0 + run, k0 + av]] });
      if (/standard form/.test(q)) { var cc = K.at(0); s.push({ h: 'Write it: y = ' + (aa === -1 ? '−' : aa === 1 ? '' : N(aa)) + '(' + ins + ')²' + (k0 ? (k0 < 0 ? ' − ' + N(-k0) : ' + ' + N(k0)) : '') + '. Multiply it out to get standard form.', m: [] }, { h: 'Check with the <b>y-intercept</b>: c should be ' + N(cc) + '. <b>' + right + '</b>', m: K.inY(cc) ? [['ring', 0, cc, 'good'], ['dot', 0, cc, 'c = ' + N(cc), 'good']] : [], end: 1 }); }
      else s.push({ h: '<b>' + right + '</b>', m: [['ring', h0, k0, 'good']], end: 1 });
      return done('Build the Equation from the Graph', s);
    }
    /* zeros, solutions, factors */
    if (/solutions?|Solve|zeros?|x-intercepts|factor/i.test(q)) {
      if (/factor of/.test(q)) { m = r.match(/^\(x ([+-]) (\d+)\)/); if (!m) return null; a = m[1] === '-' ? +m[2] : -m[2]; if (!rs.some(function (z) { return near(z, a); })) return null; s = rootSteps(K, rs, 'Factors come from the zeros. Trace along the <b>x-axis</b>.'); s.push({ h: 'A zero at x = ' + N(a) + ' gives the factor <b>' + right + '</b>. The sign flips.', m: [['ring', a, 0, 'good']], end: 1 }); return done('Zeros Give You Factors', s); }
      var im = /i\b|i[√,]|±\d*i/.test(r), dg = Math.max.apply(null, (q.match(/x\^(\d)/g) || ['x^0']).map(function (z) { return +z.slice(2); })); if (/quartic/.test(q)) dg = 4;
      if (!rs.length) { if (!im) return null; return done('Does It Touch the x-Axis?', [{ h: 'Solutions you can see are where the graph meets the <b>x-axis</b>. Trace along it.', m: [['axis', 'x']] }, { h: 'This graph <b>never touches</b> the x-axis, so there are no real solutions. Both are imaginary.', m: K.trace(K.g[0], K.g[1], 'look') }, { h: 'Solve it with algebra: <b>' + right + '</b>', m: [['axis', 'x']], end: 1 }]); }
      var rat = rs.every(function (z) { return near(z * 2, Math.round(z * 2)); }), prs = pairs(right), rn2 = prs.length && !/√|i/.test(r) ? prs.map(function (z) { return z[0]; }) : nums(r.replace(/^\d+ solutions?:/, '').replace(/√\d+|\d*i\S*/g, '').replace(/x\^\d/g, '')), q0 = /How many|imaginary|miss/.test(q);
      if (rat && !q0 && !/i\b|i√/.test(r) && !sameSet(rs, rn2) && !/√/.test(r)) return null;
      if (rat && !q0 && (im || /√/.test(r)) && !rs.every(function (z) { return rn2.some(function (y) { return near(y, z); }); })) return null;
      s = rootSteps(K, rs, 'Solutions (zeros) are where the graph meets the <b>x-axis</b>. Trace along it.');
      if (dg > 2 && (im || q0 && !/miss/.test(q))) { var cnt = 0; rs.forEach(function (z) { cnt += touch(K, z) ? 2 : 1; }); s.push({ h: 'The highest power is <b>' + dg + '</b>, so there are ' + dg + ' zeros in all. The graph shows ' + cnt + '. The other <b>' + (dg - cnt) + '</b> are imaginary: you can’t see them on the graph.', m: [['axis', 'x']] }); }
      else if (!rat && /synthetic/.test(q)) s.push({ h: 'Synthetic division works best with <b>whole numbers</b>. Skip the messy decimals.', m: rs.filter(function (z) { return near(z, Math.round(z)); }).map(function (z) { return ['ring', z, 0, 'good']; }) });
      else if (!rat) s.push({ h: (rs.some(function (z) { return near(z, Math.round(z)); }) ? 'Some of these are' : 'These are') + ' <b>not whole numbers</b>, so the graph only gives decimals. Use algebra for the exact answers.', m: [] });
      s.push({ h: '<b>' + right + '</b>', m: rs.map(function (x) { return ['ring', x, 0, 'good']; }), end: 1 }); return done('Find the Zeros on the Graph', s);
    }
    return null;
  }

  /* ---------- tables ---------- */
  function rows(h) { var t = String(h).match(/<table class="dt">(.*?)<\/table>/); if (!t) return null; return (t[1].match(/<tr>.*?<\/tr>/g) || []).map(function (r) { return (r.match(/<t[dh]>.*?<\/t[dh]>/g) || []).map(function (c) { return pl(c); }); }); }
  function show(R) { return R.map(function (r) { return r.map(function (c) { return String(c).replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/\^4/g, '⁴').replace(/-/g, '−'); }); }); }
  function tableWalk(it, q, right, r) {
    var R = rows(it.q), m, a, j, v = num(right), k, i; if (!R) return null; var D = show(R), mk = function (t, s, o) { o = o || {}; o.title = t; o.s = s; o.table = D; return o; };
    if (/domain/.test(R[0].join())) {
      var use = function (x) { var s = [], hit = -1; for (i = 1; i < R.length && hit < 0; i++) { var c = R[i][1], p = c.match(/^(?:(-?\d+) ?([<≤]) ?)?[a-z] ?([<≤>≥])? ?(-?\d+)?$/), t = function (u, o, w) { return o === '<' ? u < w : o === '≤' ? u <= w : o === '>' ? u > w : u >= w; }, ok = p && (p[1] == null || t(+p[1], p[2], x)) && (p[3] == null || t(x, p[3], +p[4])); if (!p) return null; if (ok) hit = i; s.push({ h: 'Is ' + N(x) + ' in <b>' + esc(D[i][1]) + '</b>? ' + (ok ? '<b>Yes.</b> Use this row only.' : 'No. Skip this row.'), m: ok ? [['look', i, 1], ['cell', i, 1, 'good']] : [['bad', i, 1]] }); } if (hit < 0) return null; var e = js(R[hit][0]), y = e && GEO.fnOf(e)(x); if (y == null) return null; s.push({ h: !/[xh]/.test(R[hit][0]) ? 'This row is always <b>' + D[hit][0] + '</b>. There is no x to replace.' : 'Put ' + N(x) + ' into <b>' + D[hit][0] + '</b>' + (': ' + D[hit][0].replace(/[xh]/g, /\|x\|/.test(D[hit][0]) ? N(x) : '(' + N(x) + ')').replace(/\(\((−?\d+)\)/g, '($1')) + ' = <b>' + N(y) + '</b>', m: [['look', hit, 0], ['cell', hit, 0, 'good']] }); return { s: s, y: y }; };
      if ((m = q.match(/Find f\((-?\d+)\) \+ f\((-?\d+)\)/))) { var u1 = use(+m[1]), u2 = use(+m[2]); if (!u1 || !u2 || !near(u1.y + u2.y, v)) return null; return mk('Pick the Right Row', [{ h: 'First find <b>f(' + N(+m[1]) + ')</b>. Check the domain column.', m: [['look', 0, 1]] }].concat(u1.s, [{ h: 'Now find <b>f(' + N(+m[2]) + ')</b>. Check the domain column again.', m: [['look', 0, 1]] }], u2.s, [{ h: 'Add: ' + N(u1.y) + ' + ' + par(u2.y) + ' = <b>' + right + '</b>', m: [], end: 1 }]), { headRow: 1 }); }
      m = q.match(/([a-zA-Z])\((-?\d+)\)/); while (m && /^[a-z]$/.test(m[2])) m = null; if (!m) return null; a = +m[2]; var u = use(a); if (!u || !near(u.y, v)) return null;
      return mk('Pick the Right Row', [{ h: '<b>' + m[1] + '(' + N(a) + ')</b> means the input is ' + N(a) + '. Check the <b>domain</b> column first.', m: [['look', 0, 1]] }].concat(u.s, [{ h: '<b>' + m[1] + '(' + N(a) + ') = ' + right + '</b>', m: [], end: 1 }]), { headRow: 1 });
    }
    var X = R[0].map(function (c, n) { return n ? num(c) : NaN; }), row = function (n) { for (var i = 1; i < R.length; i++) if (R[i][0].charAt(0) === n) return i; return R.length === 2 ? 1 : -1; }, col = function (x) { for (var i = 1; i < X.length; i++) if (near(X[i], x)) return i; return -1; }, val = function (f, x) { var c = col(x); return c < 0 ? NaN : num(R[row(f)][c]); };
    if (/average rate/.test(q)) {
      m = q.match(/x = (-?\d+).*?x = (-?\d+)/) || q.match(/from (-?\d+) to (-?\d+)/); if (!m) return null; i = col(+m[1]); j = col(+m[2]); if (i < 0 || j < 0) return null; var ya = num(R[1][i]), yb = num(R[1][j]), dy = yb - ya, dx = m[2] - m[1]; if (!near(dy / dx, v)) return null;
      return mk('Follow It in the Table', [{ h: 'Find x = <b>' + N(+m[1]) + '</b>. Right under it, y = <b>' + N(ya) + '</b>.', m: [['cell', 0, i], ['cell', 1, i]] }, { h: 'Find x = <b>' + N(+m[2]) + '</b>. Right under it, y = <b>' + N(yb) + '</b>.', m: [['cell', 0, j, 'b'], ['cell', 1, j, 'b']] }, { h: '<b>Change in y</b> (bottom row): ' + N(yb) + ' − ' + par(ya) + ' = <b>' + N(dy) + '</b>', m: [['look', 1, i], ['look', 1, j]] }, { h: '<b>Change in x</b> (top row): ' + N(+m[2]) + ' − ' + par(+m[1]) + ' = <b>' + N(dx) + '</b>', m: [['look', 0, i], ['look', 0, j]] }, { h: 'y change ÷ x change: ' + N(dy) + ' ÷ ' + N(dx) + ' = <b>' + right + '</b>', m: [['cell', 1, i, 'good'], ['cell', 1, j, 'good']], end: 1 }], { head: 1 });
    }
    if ((m = q.match(/If f\(x\) = (-?\d+), what is x/))) { for (j = 1; j < R[1].length && !near(num(R[1][j]), +m[1]);) j++; if (!near(X[j], v)) return null; return mk('Follow It in the Table', [{ h: '<b>f(x) = ' + N(+m[1]) + '</b> tells you the <b>output</b>. Look in the <b>f(x) row</b>.', m: [['look', 1, 0]] }, { h: 'Slide along that row until you find <b>' + N(+m[1]) + '</b>.', m: [['cell', 1, j]] }, { h: 'Look straight <b>up</b> to the x row: <b>x = ' + right + '</b>', m: [['cell', 0, j, 'good'], ['look', 0, j]], end: 1 }], { head: 1 }); }
    var comp = q.match(/([fg])\(([fg])\((-?\d+)\)\)/); if (!comp && (m = q.match(/\(([fg]) ∘ ([fg])\)\((-?\d+)\)/))) comp = m;
    if (comp) { a = +comp[3]; var y1 = val(comp[2], a), y2 = val(comp[1], y1), r1 = row(comp[2]), r2 = row(comp[1]), c1 = col(a), c2 = col(y1); if (!near(y2, v)) return null; return mk('Inside First, Then Outside', [{ h: (/∘/.test(q) ? '(' + comp[1] + ' ∘ ' + comp[2] + ')(' + N(a) + ') means ' + comp[1] + '(' + comp[2] + '(' + N(a) + ')). ' : '') + 'Start <b>inside</b>: ' + comp[2] + '(' + N(a) + '). Find x = ' + N(a) + '.', m: [['cell', 0, c1], ['look', 0, c1]] }, { h: 'Go down to the <b>' + comp[2] + ' row</b>: ' + comp[2] + '(' + N(a) + ') = <b>' + N(y1) + '</b>.', m: [['cell', r1, c1], ['look', r1, c1]] }, { h: 'That <b>' + N(y1) + '</b> is the <b>new x</b>. Go back to the x row and find ' + N(y1) + '.', m: [['cell', 0, c2, 'b'], ['look', 0, c2]] }, { h: 'Go down to the <b>' + comp[1] + ' row</b>: ' + comp[1] + '(' + N(y1) + ') = <b>' + N(y2) + '</b>.', m: [['cell', r2, c2, 'good'], ['look', r2, c2]], end: 1 }], { head: 1 }); }
    if ((m = q.match(/\(([fg]) ?([+-]?) ?([fg])\)\((-?\d+)\)/))) { a = +m[4]; j = col(a); var p = val(m[1], a), w = val(m[3], a), z = m[2] === '+' ? p + w : m[2] === '-' ? p - w : p * w; if (!near(z, v)) return null; return mk('Follow It in the Table', [{ h: 'Find x = <b>' + N(a) + '</b> in the top row. Stay in this <b>column</b>.', m: [['cell', 0, j], ['look', 0, j]] }, { h: '<b>' + m[1] + '(' + N(a) + ') = ' + N(p) + '</b>', m: [['cell', row(m[1]), j, 'b'], ['look', row(m[1]), j]] }, { h: '<b>' + m[3] + '(' + N(a) + ') = ' + N(w) + '</b>', m: [['cell', row(m[3]), j, 'p'], ['look', row(m[3]), j]] }, { h: (m[2] === '+' ? 'Add' : m[2] === '-' ? 'Subtract, in that order' : 'Side by side means multiply') + ': ' + N(p) + (m[2] === '+' ? ' + ' : m[2] === '-' ? ' − ' : ' · ') + par(w) + ' = <b>' + right + '</b>', m: [['cell', row(m[1]), j, 'good'], ['cell', row(m[3]), j, 'good']], end: 1 }], { head: 1 }); }
    if ((m = q.match(/Find f\((-?\d+)\)/))) { j = col(+m[1]); if (j < 0 || !near(num(R[1][j]), v)) return null; return mk('Follow It in the Table', [{ h: '<b>f(' + N(+m[1]) + ')</b> means x = ' + N(+m[1]) + '. Look in the <b>x row</b>.', m: [['look', 0, 0]] }, { h: 'Find <b>' + N(+m[1]) + '</b>.', m: [['cell', 0, j], ['look', 0, j]] }, { h: 'Look straight <b>down</b>: <b>f(' + N(+m[1]) + ') = ' + right + '</b>', m: [['cell', 1, j, 'good'], ['look', 1, j]], end: 1 }], { head: 1 }); }
    return null;
  }
  function esc(s) { return String(s).replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* ---------- synthetic division ---------- */
  function coefs(t) { var s = pl(t).replace(/ /g, '').replace(/^([^+-])/, '+$1'), m, re = /([+-])(\d*)(x?)(?:\^(\d))?/g, o = {}, d = 0, u = 0; while ((m = re.exec(s))) { if (!m[0]) break; if (!m[2] && !m[3]) return null; u += m[0].length; var p = m[3] ? (m[4] ? +m[4] : 1) : 0; o[p] = (o[p] || 0) + (m[1] === '-' ? -1 : 1) * (m[2] ? +m[2] : 1); if (p > d) d = p; } if (u !== s.length || d < 2) return null; for (var a = [], i = d; i >= 0; i--) a.push(o[i] || 0); return a; }
  function synParse(q) {
    var m, z = function (s, n) { return s === '-' ? +n : -n; };
    if ((m = q.match(/^Divide:? \(?(.+?)\)? ÷ \(x ([+-]) (\d+)\)/))) return { c: coefs(m[1]), r: z(m[2], m[3]), k: 'div', sg: m[2], n: m[3] };
    if ((m = q.match(/^Is \(x ([+-]) (\d+)\) a factor of (?:f\(x\) = )?(.+?)\?/))) return { c: coefs(m[3]), r: z(m[1], m[2]), k: 'is', sg: m[1], n: m[2] };
    if ((m = q.match(/^\(x ([+-]) (\d+)\) is a factor of (?:f\(x\) = )?(.+?)\. Factor/))) return { c: coefs(m[3]), r: z(m[1], m[2]), k: 'fac', sg: m[1], n: m[2] };
    if ((m = q.match(/f\(x\) = (.+?)\. (?:Without dividing, find|Mia divides|What is) .*?\(x ([+-]) (\d+)\)/))) return { c: coefs(m[1]), r: z(m[2], m[3]), k: 'rem', sg: m[2], n: m[3] };
    if ((m = q.match(/^You divide (.+?) by \(x ([+-]) (\d+)\)\. What goes across the top row/))) return { c: coefs(m[1]), r: z(m[2], m[3]), k: 'top', sg: m[2], n: m[3] };
    if ((m = q.match(/^f\(x\) = (.+?)\. What goes across the top row/))) return { c: coefs(m[1]), r: 0, k: 'top', sg: '-', n: 'a' };
    if ((m = q.match(/divide by \(x ([+-]) (\d+)\)\. What number goes in the box/))) return { c: null, r: z(m[1], m[2]), k: 'box', sg: m[1], n: m[2] };
    return null;
  }
  function pw(n) { return n === 0 ? '#' : n === 1 ? 'x' : 'x' + (n === 2 ? '²' : n === 3 ? '³' : n === 4 ? '⁴' : '⁵'); }
  function quo(b) { var d = b.length - 1, s = ''; b.forEach(function (v, i) { if (!v) return; var p = d - i, t = p ? pw(p) : '', a = Math.abs(v); s += (s ? (v < 0 ? ' − ' : ' + ') : v < 0 ? '−' : '') + (a === 1 && p ? '' : N(a)) + t; }); return s || '0'; }
  function synWalk(it, q, right, r) {
    var p = synParse(q); if (!p || (p.k !== 'box' && !p.c)) { /* a finished division to read */
      if (!/What does this synthetic division show/.test(q)) return null; var T = show(rows(it.q)), L = T[2].length - 1; return { title: 'Read the Synthetic Division', syn: 1, table: T, s: [{ h: 'The <b>box</b> is the zero. Box 3 means x = 3, so the divisor is <b>(x − 3)</b>.', m: [['look', 0, 0], ['cell', 0, 0]] }, { h: 'The <b>top row</b> is what was divided: 1, −4, 1, 6 is x³ − 4x² + x + 6.', m: [1, 2, 3, 4].map(function (c) { return ['look', 0, c]; }) }, { h: 'The <b>last number</b> is the remainder. It is <b>0</b>, so (x − 3) <b>is</b> a factor.', m: [['look', 2, L], ['cell', 2, L, 'good']] }, { h: 'The rest of the bottom row is the answer, <b>one power lower</b>: 1, −1, −2 is <b>x² − x − 2</b>.', m: [1, 2, 3].map(function (c) { return ['cell', 2, c, 'b']; }), end: 1 }] }; }
    var dv = '(x ' + p.sg.replace('-', '−') + ' ' + p.n + ')', zs = 'x ' + p.sg.replace('-', '−') + ' ' + p.n + ' = 0', c = p.c, s = [];
    if (p.k === 'box') { if (!near(num(right), p.r)) return null; return { title: 'Set Up the Box', syn: 1, table: [['', '', '', '', ''], ['', '', '', '', ''], ['', '', '', '', '']], s: [{ h: 'This is the <b>box</b>. It holds the number that makes ' + dv + ' equal 0.', m: [['look', 0, 0]] }, { h: 'Set the divisor equal to 0: <b>' + zs + '</b>.', m: [['look', 0, 0]] }, { h: 'Solve it: x = <b>' + N(p.r) + '</b>. The box gets the <b>opposite</b> sign.', m: [['put', 0, 0, N(p.r), 'good']], end: 1 }] }; }
    var d = c.length - 1, e = c.map(function () { return ''; }), tb = [[''].concat(e), [''].concat(e), [''].concat(e)], miss = c.map(function (v, i) { return v ? '' : pw(d - i); }).filter(Boolean), b = [c[0]], i;
    for (i = 1; i <= d; i++) b.push(c[i] + b[i - 1] * p.r); var rem = b[d];
    if (p.k === 'rem' && !/Mia/.test(q)) { var je = js((q.match(/f\(x\) = (.+?)\. /) || [])[1]), gs = je && { grid: [Math.min(0, p.r) - 3, Math.max(0, p.r) + 3, Math.min(0, rem) - 5, Math.max(0, rem) + 6], step: Math.abs(rem) > 12 ? [1, 4] : [1, 2], fn: [{ e: je, c: 'a' }] }; if (!gs || !near(rem, num(right)) || Math.abs(rem) > 60) return null; var es = evalSteps(curve(gs), p.r, 'f', { a: 'Shortcut: no dividing. Set ' + zs + ', so look at x = <b>' + N(p.r) + '</b>. The remainder is f(' + N(p.r) + ').', end: function (y) { return 'The remainder is f(' + N(p.r) + ') = <b>' + N(y) + '</b>'; } }); return { title: 'The Remainder Is a Height', s: es.s, f: gs }; }
    if (p.k !== 'top') s.push({ h: 'The <b>box</b>: set ' + zs + '. So x = <b>' + N(p.r) + '</b> goes in the box.', m: [['look', 0, 0], ['put', 0, 0, N(p.r)]] });
    s.push({ h: 'The <b>top row</b>: write the number in front of each power, highest to lowest (' + c.map(function (v, i) { return pw(d - i); }).join(', ').replace('#', 'number') + '). Keep the signs.' + (miss.length && p.k !== 'top' ? ' There is no ' + list(miss) + ', so write <b>0</b>.' : ''), m: c.map(function (v, i) { return ['put', 0, i + 1, N(v), p.k === 'top' ? 'look' : 'b']; }) });
    if (p.k === 'top') { if (c.map(N).join(', ') !== r.replace(/-/g, '−')) return null; s.push({ h: miss.length ? 'There is no <b>' + list(miss) + '</b> in the problem. Put a <b>0</b> there to hold its place.' : 'Check the signs.', m: c.map(function (v, i) { return v ? null : ['cell', 0, i + 1]; }).filter(Boolean).concat(c.map(function (v, i) { return v ? null : ['look', 0, i + 1]; }).filter(Boolean)) }, { h: 'Top row: <b>' + right + '</b>', m: [], end: 1 }); return { title: 'Set Up the Top Row', syn: 1, table: tb, s: s }; }
    if (p.k === 'rem' && !near(rem, num(right)) && !/Mia/.test(q)) return null;
    s.push({ h: '<b>Bring down</b> the first number: ' + N(c[0]) + '.', m: [['arr', 0, 1, 2, 1], ['put', 2, 1, N(b[0]), 'good']] });
    for (i = 1; i <= d; i++) { var pr = b[i - 1] * p.r; if (i < 3) { s.push({ h: '<b>Multiply</b> by the box: ' + N(p.r) + ' · ' + par(b[i - 1]) + ' = <b>' + N(pr) + '</b>. Write it in the next column.', m: [['look', 0, 0], ['arr', 2, i, 1, i + 1], ['put', 1, i + 1, N(pr), 'p']] }, { h: '<b>Add down</b> the column: ' + N(c[i]) + ' + ' + par(pr) + ' = <b>' + N(b[i]) + '</b>.', m: [['look', 0, i + 1], ['look', 1, i + 1], ['put', 2, i + 1, N(b[i]), 'good']] }); } else s.push({ h: 'Again. Multiply: ' + N(p.r) + ' · ' + par(b[i - 1]) + ' = <b>' + N(pr) + '</b>. Add: ' + N(c[i]) + ' + ' + par(pr) + ' = <b>' + N(b[i]) + '</b>.', m: [['arr', 2, i, 1, i + 1], ['put', 1, i + 1, N(pr), 'p'], ['put', 2, i + 1, N(b[i]), 'good']] }); }
    s.push({ h: 'The <b>last number</b> is the remainder: <b>' + N(rem) + '</b>. ' + (rem === 0 ? 'Zero means ' + dv + ' <b>is</b> a factor.' : 'Not zero, so ' + dv + ' is <b>not</b> a factor.'), m: [['look', 2, d + 1], ['cell', 2, d + 1]] });
    if (p.k === 'is' && (rem === 0) !== /^yes/i.test(r)) return null; if (p.k === 'fac' && rem) return null;
    if (p.k !== 'rem' && !(p.k === 'is' && rem)) s.push({ h: 'The rest of the bottom row is the answer, <b>one power lower</b>: <b>' + quo(b.slice(0, -1)) + '</b>' + (p.k === 'div' && rem ? ', with remainder ' + N(rem) : '') + '.', m: b.slice(0, -1).map(function (v, i) { return ['cell', 2, i + 1, 'b']; }) });
    s.push({ h: '<b>' + right + '</b>', m: [], end: 1 });
    return { title: 'Synthetic Division, One Box at a Time', syn: 1, table: tb, s: s };
  }
  function rateWalk(q, right, r) {
    var m, e, v = num(right), x1, x2, f, sp; if (!/average rate of change/i.test(q) || !isFinite(v)) return null;
    if ((m = q.match(/between \((-?\d+), (-?\d+)\) and \((-?\d+), (-?\d+)\)/))) sp = slopeWalk(+m[1], +m[2], +m[3], +m[4], v, null, r);
    else if ((m = q.match(/had (\d+) million users in (\d{4}) and (\d+) million users in (\d{4})/))) sp = slopeWalk(+m[2], +m[1], +m[4], +m[3], v, null, r);
    else if ((m = q.match(/f\(x\) = ([^.]+?)(?:\. Find.*?| from )(?:from )?(?:x = |over )(-?\d+)(?: to x = | ≤ x ≤ )(-?\d+)/)) && (e = js(m[1]))) { x1 = +m[2]; x2 = +m[3]; f = GEO.fnOf(e); var ys = [f(x1), f(x2), 0], lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), tall = hi - lo > 12; sp = slopeWalk(x1, f(x1), x2, f(x2), v, { grid: [Math.min(0, x1) - 2, Math.max(0, x2) + 2, lo - (tall ? 4 : 2), hi + (tall ? 4 : 2)], step: tall ? [1, 4] : 1, fn: [{ e: e, c: 'a' }] }, r); }
    return sp ? { title: 'See the Slope on the Graph', s: sp.s, f: sp.f } : null;
  }

  /* where the student's answer would be, in pink, when it can be drawn */
  function mineMarks(it, q, pick, w) {
    if (!w.f) return []; var g = w.f.grid, m, K = w.f.fn && curve(w.f), y = num(pick), inn = function (a, b) { return a >= g[0] && a <= g[1] && b >= g[2] && b <= g[3]; }, p = pairs(pick), v;
    if (/domain|range|increasing|decreasing/i.test(q)) { if (/;/.test(pick)) return []; v = iv(pick); return v ? v.map(function (b) { return ['band', /range/i.test(q) ? 'y' : 'x', b.lo, b.hi, b.lc, b.hc, 'bad']; }) : []; }
    if (p.length && !/Solve|zeros/.test(q)) return p.filter(function (a) { return inn(a[0], a[1]); }).map(function (a) { return ['no', a[0], a[1], P(a[0], a[1])]; });
    if ((m = q.match(/(?:Evaluate|What is|Find) [a-z]\((-?\d+)\)[.?]?$/)) && isFinite(y) && inn(+m[1], y)) return [['no', +m[1], y, P(+m[1], y)]];
    if ((/f\(x\) = |solutions of|x-intercepts/.test(q)) && /^x = |^\(/.test(pl(pick)) && !/[i√]/.test(pl(pick))) { m = q.match(/(?:Solve|where) f\(x\) = (-?\d+)/); var c = m ? +m[1] : 0; return uniq(nums(pick)).filter(function (x) { return inn(x, c) && !(K && near(K.at(x), c)); }).map(function (x) { return ['no', x, c, 'x = ' + N(x)]; }); }
    return [];
  }
  GEO.walk = function (it, pick, right) {
    var q = pl(String(it.q).replace(/<table.*?<\/table>/g, '')), r = pl(right), w = null;
    try { w = synWalk(it, q, right, r); if (!w && !it.f) w = a1Table(it, q, right, r) || tableWalk(it, q, right, r) || rateWalk(q, right, r) || a1Box(it, q, right, r); if (!w && it.f && it.f.grid) w = a1Walk(it, q, right, r) || a1Walk2(it, q, right, r) || a1Walk3(it, q, right, r) || graphWalk(it, q, right, r); } catch (e) { if (GEO.walkDebug) throw e; w = null; }
    if (!w) return null;
    var L0 = (q.match(/\b([gh])\(x\)/) || [])[1], fx = !/f\(x\)/.test(q) && L0 ? function (t) { return t.replace(/\bf\(x\)/g, L0 + '(x)'); } : function (t) { return t; };
    var steps = w.s.map(function (s) { return { h: fx(s.h), m: (s.m || []).filter(Boolean), end: !!s.end, bad: false }; });
    if (pick != null) { var c = (it.ch || []).filter(function (z) { return z.t === pick; })[0]; steps.push({ h: '✗ You picked <b>' + pick + '</b>. ' + (c && c.why ? c.why : ''), m: mineMarks(it, q, pick, w), bad: true }); }
    var o = { title: w.title, steps: steps, auto: pick != null };
    if (w.table) { o.table = w.table; o.syn = w.syn; o.arrows = w.syn; o.head = w.head; o.headRow = w.headRow; }
    else { var sp = copy(w.f); sp.pt = (sp.pt || []).map(function (z) { return z.slice(0, 3).concat(['', z[4]]); }); sp.vx = null; if (!sp.fn) sp.fn = []; o.svg = GEO.fig(sp); }
    return o;
  };

  /* ---------- Scratch Paper: "Show Me How to Start" ---------- */
  GEO.start = function (it) {
    var q = pl(String(it.q).replace(/<table.*?<\/table>/g, '')), p = synParse(q), m, B = '<span class="bl"></span>', fr = function (a, b) { return '<span class="fr"><span>' + a + '</span><span>' + b + '</span></span>'; }, li = function (a) { return '<ol>' + a.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>'; }, ax;
    var pretty = function (s) { return s.replace(/\^(\d)/g, '<sup>$1</sup>').replace(/-/g, '−'); };
    if (it.f && /point-slope|standard-form/.test(q)) return null;
    if (it.f && it.f.grid && /(Which|What) .*equation.*(matches|graph)|Which equation matches/.test(q) && !/point-slope|standard-form/.test(q)) { var K1 = curve(it.f), L1 = K1 && K1.fns.length === 1 && lineOfE(K1.e); if (L1) return { html: li(['y-intercept: where the line crosses the y-axis. b = ' + B, 'Slope: from there, count rise ' + B + ' for every run ' + B + '. m = ' + B]) + '<p class="big">y = ( &nbsp;' + B + '&nbsp; ) x + ( &nbsp;' + B + '&nbsp; )</p>' }; }
    if (p && (p.c || p.k === 'box')) {
      var c = p.c || [1, 1, 1, 1], d = c.length - 1, zs = 'x ' + p.sg.replace('-', '−') + ' ' + p.n + ' = 0';
      var t = '<table class="syn"><tr class="pw"><td></td>' + c.map(function (v, i) { return '<td>' + (d - i === 0 ? 'number' : d - i === 1 ? 'x' : 'x<sup>' + (d - i) + '</sup>') + '</td>'; }).join('') + '</tr><tr><td class="bx"></td>' + c.map(function () { return '<td class="u"></td>'; }).join('') + '</tr><tr class="md"><td></td>' + c.map(function () { return '<td></td>'; }).join('') + '</tr><tr class="bt"><td></td>' + c.map(function () { return '<td></td>'; }).join('') + '</tr></table>';
      return { html: (p.k === 'rem' && !/Mia/.test(q) ? li(['Solve for the box: ' + zs, 'Plug that number in for x: f( ' + B + ' ) = ' + B]) + '<p>Or divide and look at the last number:</p>' : '') + t + (p.k === 'rem' && !/Mia/.test(q) ? '' : li((p.n === 'a' ? [] : ['Box: solve ' + zs]).concat(p.k === 'box' ? [] : ['Top row: the number in front of each power. Missing power? Write 0.'], p.k === 'box' || p.k === 'top' ? [] : ['Bring down, multiply by the box, add down. Repeat.']))) };
    }
    if (/average rate of change/i.test(q) && /Find|What is the average/.test(q)) return { html: li(['Point 1: ( ' + B + ' , ' + B + ' )', 'Point 2: ( ' + B + ' , ' + B + ' )']) + '<p class="big">m = ' + fr('y₂ − y₁', 'x₂ − x₁') + ' = ' + fr(B + ' − ' + B, B + ' − ' + B) + ' = ' + B + '</p>' };
    if ((m = q.match(/f\(x\) = ([^.]+)\. Find f\((-?\d+)\)/))) return { html: li(['What is x? &nbsp; x = ' + B, 'Put ( ) everywhere you see x:']) + '<p class="big">f( ' + B + ' ) = ' + pretty(m[1]).replace(/x/g, '( &nbsp;&nbsp; )') + '</p>' };
    if (/\(([fg]) ∘ ([fg])\)|[fg]\([fg]\(/.test(q)) { m = q.match(/([fg])\(([fg])\((-?\d+)\)\)/) || q.match(/\(([fg]) ∘ ([fg])\)\((-?\d+)\)/); if (m) return { html: li(['Inside first: ' + m[2] + '(' + N(+m[3]) + ') = ' + B, 'Use that answer: ' + m[1] + '( ' + B + ' ) = ' + B]) }; }
    if ((m = q.match(/\(([fg]) ?([+\-·]) ?([fg])\)\((-?\d+)\)/))) return { html: li([m[1] + '(' + N(+m[4]) + ') = ' + B, m[3] + '(' + N(+m[4]) + ') = ' + B]) + '<p class="big">' + B + ' ' + m[2].replace('-', '−') + ' ' + B + ' = ' + B + '</p>' };
    if (/^(Solve|Choose the best method)/.test(q) && (m = q.match(/(-?\d*)x\^2 ?([+-] ?\d*x)? ?([+-] ?\d+)? = 0/)) && !/x\^[34]/.test(q)) { if (/quadratic formula|3\.5|3\.6/.test(q + it.t)) return { html: li(['a = ' + B + ' &nbsp; b = ' + B + ' &nbsp; c = ' + B]) + '<p class="big">x = ' + fr('−( ' + B + ' ) ± √( ( ' + B + ' )² − 4( ' + B + ' )( ' + B + ' ) )', '2( ' + B + ' )') + '</p>' };
      if (m[2] && m[3]) return { html: li(['Find two numbers that', '<b>multiply</b> to a · c = ' + B, '<b>add</b> to b = ' + B]).replace('<li>Find two numbers that</li>', '<p>Find two numbers that:</p>').replace('<ol><p>Find two numbers that:</p>', '<p>Find two numbers that:</p><ol>') + '<p class="big">( &nbsp;' + B + '&nbsp; )( &nbsp;' + B + '&nbsp; ) = 0</p>' };
      if (m[2]) return { html: li(['What goes into <b>both</b> terms? Pull it out:']) + '<p class="big">' + B + ' ( &nbsp;' + B + ' ' + (m[2].charAt(0) === '-' ? '−' : '+') + ' ' + B + '&nbsp; ) = 0</p>' }; }
    if ((m = q.match(/^Factor(?: completely)?:? (-?\d*)x\^2 ([+-]) \d*x ([+-]) \d+\.?$/))) return { html: '<p>Find two numbers that:</p>' + li(['<b>multiply</b> to a · c = ' + B, '<b>add</b> to b = ' + B]) + '<p class="big">( &nbsp;' + B + '&nbsp; )( &nbsp;' + B + '&nbsp; )</p>' };
    if ((m = q.match(/^(?:Multiply|Simplify|Expand)[^(]*\((-?\d*x(?:\^\d)?) ([+-]) (\d*x?)\)\((-?\d*x(?:\^\d)?) ([+-]) (\d*x?)\)/))) { ax = function (s, n) { return pretty((s === '-' ? '-' : '+') + n); }; return { html: '<p>Draw a box. Multiply to fill each square, then add:</p><table class="ar"><tr><td></td><th>' + pretty(m[4]) + '</th><th>' + ax(m[5], m[6]) + '</th></tr><tr><th>' + pretty(m[1]) + '</th><td></td><td></td></tr><tr><th>' + ax(m[2], m[3]) + '</th><td></td><td></td></tr></table>' }; }
    if (/^Solve/.test(q) && /√|∛/.test(q)) return { html: li(['Get the root <b>by itself</b>.', 'Raise both sides to the same power to undo the root.', 'Solve.', 'Plug your answer back in to check.']) };
    if (/^Solve/.test(q) && /x\^[34]/.test(q)) return { html: li(['Make one side <b>0</b>.', 'Pull out what every term shares.', 'Factor what is left.', 'Set <b>each</b> factor equal to 0.']) };
    if (/Which equation.*(matches|matches it)|Which is its equation/.test(q) && it.f) { var K = curve(it.f), V = K && vertex(K); if (V) return { html: li(['Vertex: ( ' + B + ' , ' + B + ' )', 'Opens up (+) or down (−)? ' + B, 'From the vertex, go right 1. How far up or down to the graph? a = ' + B]) + '<p class="big">' + (/abs/.test(K.e) ? 'y = ' + B + ' | x − ' + B + ' | + ' + B : 'y = ' + B + ' ( x − ' + B + ' )² + ' + B) + '</p>' }; return null;}
    /* ---- Algebra 1 (2026-12-15) ---- */
    var sl = function () { return '<p class="big">m = ' + fr('y₂ − y₁', 'x₂ − x₁') + ' = ' + fr(B + ' − ' + B, B + ' − ' + B) + ' = ' + B + '</p>'; };
    if (it.f && /^Find the slope of the line\.?$|At what rate/.test(q) && it.f.grid) return { html: li(['Pick two points the line passes through exactly.', 'Point 1: ( ' + B + ' , ' + B + ' )', 'Point 2: ( ' + B + ' , ' + B + ' )', 'Rise (up or down): ' + B + ' &nbsp; Run (across): ' + B]) + '<p class="big">m = ' + fr('rise', 'run') + ' = ' + fr(B, B) + ' = ' + B + '</p>' };
    if (/slope of the line through/i.test(q) && !it.f) return { html: li(['Point 1: ( ' + B + ' , ' + B + ' )', 'Point 2: ( ' + B + ' , ' + B + ' )']) + sl() };
    if (!it.f && /^(Write|Find) (the )?(an )?(equation|line)|slope-intercept form|^Write the line/i.test(q) && /\(-?\d/.test(q)) return { html: li(['Slope: m = ' + fr('y₂ − y₁', 'x₂ − x₁') + ' = ' + B, 'Use y = mx + b. Plug in m and one point to find b: ' + B + ' = ( ' + B + ' )( ' + B + ' ) + b']) + '<p class="big">y = ( &nbsp;' + B + '&nbsp; ) x + ( &nbsp;' + B + '&nbsp; )</p>' };
    if ((m = q.match(/^Solve .* for ([a-z])\b/))) return { html: li(['<b>Circle</b> the letter you want alone: <b>' + m[1] + '</b>.', 'Undo what is <b>added or subtracted</b> to it. Do the same to <b>both</b> sides.', 'Then undo what it is <b>multiplied or divided</b> by, on <b>both</b> sides.']) + '<p class="big">' + m[1] + ' = ' + B + '</p>' };
    if (!it.f && /^Solve/.test(q) && /system|substitution|elimination|and y ?=|^Solve:? ?[^=]*=[^=]*(,|and)[^=]*=/.test(q) && !/x\^|√/.test(q)) return { html: li(['Pick a way: <b>substitution</b> (swap one in) or <b>elimination</b> (add the equations).', 'Find <b>one</b> variable first: ' + B + ' = ' + B, 'Plug it back in to find the other: ' + B + ' = ' + B, 'Check your answer in <b>both</b> equations.']) + '<p class="big">( &nbsp;' + B + ' , ' + B + '&nbsp; )</p>' };
    if (!it.f && /^Solve/.test(q) && /^Solve [\dx\s+\-−·×÷*()\/=<>≤≥.,]+\.?$/.test(q) && /x/.test(q) && /(=|<|>|≤|≥)/.test(q) && !/x\^|√|\||and|or /.test(q)) { var ineq = /[<>≤≥]/.test(q); return { html: li(['Clean up each side: distribute, then combine like terms.', 'Get the <b>x</b> terms on <b>one</b> side.', 'Get the plain numbers on the <b>other</b> side.', 'Divide by the number in front of x.' + (ineq ? ' <b>Flip the sign</b> if you divide by a negative.' : '')]) + '<p class="big">x ' + (ineq ? '&nbsp;&lt; &gt; ≤ ≥&nbsp;' : '=') + ' ' + B + '</p>' }; }
    if (!it.f && /^Simplify/.test(q) && !/[a-z]/.test(q.replace(/^Simplify/, '')) && /\d/.test(q)) return { html: li(['<b>P</b>arentheses and fraction bars first.', '<b>E</b>xponents next.', '<b>M</b>ultiply and <b>D</b>ivide, left to right.', '<b>A</b>dd and <b>S</b>ubtract, left to right.']) + '<p>Rewrite the problem after <b>each</b> step:</p><p class="big">' + B + ' → ' + B + ' → ' + B + '</p>' };
    if (!it.f && /^Simplify/.test(q) && /x/.test(q) && !/\^[3-9]|√|\//.test(q.replace(/\d\/\d/g, '')) && !/\)\(/.test(q)) return { html: li(['Distribute: multiply the number outside into <b>every</b> term inside the ( ).', 'Circle <b>like terms</b>: same letter, same power.', 'Combine them. Keep each sign with its number.']) + '<p class="big">' + B + 'x &nbsp;+&nbsp; ' + B + '</p>' };
    if (!it.f && /^Evaluate/.test(q) && / when /.test(q)) return { html: li(['Rewrite it with <b>( )</b> where the letter was.', 'Put the number inside the ( ).', 'Exponents first, then multiply, then add or subtract.']) + '<p class="big">' + B + ' = ' + B + '</p>' };
    return null;
  };
})(typeof window !== 'undefined' ? window : this);

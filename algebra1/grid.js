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
      { h: 'y on top, x on the bottom: <b>' + N(dy) + '/' + N(dx) + ' = ' + (/\d\.\d/.test(unit) ? N(Math.round(R * 100) / 100) : N(R)) + '</b>' + (dy ? '. The line goes ' + dirw + ', so it is ' + (dy > 0 ? 'positive.' : 'negative.') : '.'), m: [['ring', x1, y1, 'good'], ['ring', x2, y2, 'good']], end: 1 }] };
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

  /* ---------- graph questions ---------- */
  function graphWalk(it, q, right, r) {
    var f = it.f, K = curve(f), m, a, R = num(right), s = [], T = '', out, V, rs, two = [].concat(f.fn || []).length === 2 && /both sides|graph shows y = .* and y = |^Solve x = √/.test(q); if (!K) return null;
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
    /* evaluate, solve, points */
    if ((m = q.match(/(?:Evaluate|What is|Find) ([a-z])\((-?\d+)\)[.?]?$/))) { out = evalSteps(K, +m[2], m[1]); if (/UND/i.test(r) ? isFinite(out.y) : !near(out.y, R)) return null; out.s[out.s.length - 1].end = 1; return done('Find ' + m[1] + '(' + N(+m[2]) + ') on the Graph', out.s); }
    if ((m = q.match(/(?:Solve f\(x\) = |where f\(x\) = )(-?\d+)/))) { out = solveSteps(K, +m[1], { end: '<b>' + right + '</b>' }); if (!sameSet(out.R, nums(right))) return null; return done('Find It on the Graph', near(+m[1], 0) ? rootSteps(K, out.R, '<b>f(x) = 0</b> means the height is 0. That is the <b>x-axis</b>. Trace along it.').concat([{ h: '<b>' + right + '</b>', m: out.R.map(function (x) { return ['ring', x, 0, 'good']; }), end: 1 }]) : out.s); }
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
    try { w = synWalk(it, q, right, r); if (!w && !it.f) w = tableWalk(it, q, right, r) || rateWalk(q, right, r); if (!w && it.f && it.f.grid) w = a1Walk(it, q, right, r) || graphWalk(it, q, right, r); } catch (e) { if (GEO.walkDebug) throw e; w = null; }
    if (!w) return null;
    var steps = w.s.map(function (s) { return { h: s.h, m: (s.m || []).filter(Boolean), end: !!s.end, bad: false }; });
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

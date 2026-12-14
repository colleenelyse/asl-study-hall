/* asl.cool/geometry — moving pictures, part 4 (2026-12-12, Colleen: "keep going").
   1. SLOPE (3.5, 3.6): a staircase walks from one point to the other (run across, rise up or down); two lines compare slopes
      (same slope = parallel, flipped and negated = perpendicular); equation questions find the y-intercept too
   2. DISTANCE TO A LINE (3.4): a dashed drop goes straight to the line and meets it at a right angle; count the squares
   3. SIMILAR TRIANGLES (4.6): the small triangle grows into the big one; every side gets multiplied by the same scale factor
   4. CONGRUENT PARTS (5.2): matching marks find which corner goes with which, then one triangle slides onto the other;
      the matching parts give x, and a missing angle comes from the 180° rule
   5. BIGGEST SIDE, BIGGEST ANGLE (6.5): each side lights up with the angle across from it, from smallest to largest
   6. HINGE (6.6): same two sides, opening the angle wider like a door pushes the third side longer
   Plain ES5. Needs anim.js, anim2.js (GEO.anim.K). */
(function () {
  if (!window.GEO || !GEO.anim || !GEO.anim.K) return;
  var H = GEO.anim.H, K = GEO.anim.K, C = H.C, f1 = H.f1, esc = H.esc, unit = H.unit, sub = H.sub, seg = H.seg, along = H.along;
  var lin = K.lin, hasX = K.hasX, solveCap = K.solveCap, asks = K.asks, fit = K.fit, gridDraw = K.gridDraw, label = K.label, dot0 = K.dot0,
    clean = K.clean, fmt = K.fmt, neg = K.neg, paren = K.paren, lerp = K.lerp, ease = K.ease, deg = K.deg, dot = K.dot;
  function rv(k) { return k.split('').reverse().join(''); }
  function nm(x) { return typeof x === 'string' ? x : x[0]; }
  function len(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function frac(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); n /= g; d /= g; return d === 1 ? neg(n) : (n < 0 ? '−' : '') + Math.abs(n) + '/' + d; }
  function poly(pts, c, op, w, dash) { return '<path d="M' + pts.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z" fill="' + c + '" fill-opacity="' + (op || 0) + '" stroke="' + c + '" stroke-width="' + (w || 3) + '"' + (dash ? ' stroke-dasharray="7 6"' : '') + ' stroke-linejoin="round"/>'; }
  function segLab(A, B, t, c, side, off) { var m = lerp(A, B, .5), d = unit(sub(B, A)), nn = [-d[1], d[0]]; if (side) nn = [-nn[0], -nn[1]]; return label([m[0] + nn[0] * (off || 18), m[1] + nn[1] * (off || 18) + 5], t, c, 15); }
  function ticks(A, B, n, c) { var h = '', m = lerp(A, B, .5), d = unit(sub(B, A)), nn = [-d[1], d[0]]; for (var j = 0; j < n; j++) { var p = along(m, d, (j - (n - 1) / 2) * 7); h += seg(along(p, nn, -8), along(p, nn, 8), 3, c || C.INK); } return h; }
  function arcs(Vp, Ap, Bp, n, c, r0) { var h = ''; for (var j = 0; j < (n || 1); j++) h += '<path d="' + H.sector(H.A3(Vp, Ap, Bp), (r0 || 22) + j * 6).replace(/^M[^L]+L/, 'M') + '" fill="none" stroke="' + (c || C.INK) + '" stroke-width="3"/>'; return h; }
  function wedge(Vp, Ap, Bp, c, r, op) { return '<path d="' + H.sector(H.A3(Vp, Ap, Bp), r || 26) + '" fill="' + c + '" opacity="' + (op || .55) + '"/>'; }
  function box(P, pad, w, h) { var pts = []; for (var k in P) if (k.charAt(0) !== '_') pts.push(P[k]); var F = fit(pts, pad || 1.1, w || 480, h || 290), Q = {}; for (k in P) Q[k] = F.X(P[k]); F.Q = Q; return F; }
  function nameDots(Q, list, cenOf) { var h = ''; list.forEach(function (k) { var c = cenOf(k), o = unit(sub(Q[k], c)); if (!isFinite(o[0])) o = [0, -1]; h += '<circle cx="' + f1(Q[k][0]) + '" cy="' + f1(Q[k][1]) + '" r="3.5" fill="' + C.INK + '"/>' + label([Q[k][0] + o[0] * 17, Q[k][1] + o[1] * 17 + 6], k, C.MUTE, 15); }); return h; }
  function cen3(Q, t) { return [(Q[t[0]][0] + Q[t[1]][0] + Q[t[2]][0]) / 3, (Q[t[0]][1] + Q[t[1]][1] + Q[t[2]][1]) / 3]; }
  function tris(f) {      // ['ABCA', ...] or poly [['ABC', 'a'], ...] → [['A','B','C'], ...]
    var out = [];
    (f.s || []).forEach(function (s) { s = nm(s); if (s.length === 4 && s.charAt(0) === s.charAt(3)) out.push(s.slice(0, 3).split('')); });
    (f.poly || []).forEach(function (p) { p = nm(p); if (p.length === 3) out.push(p.split('')); });
    if (!out.length) {
      var E2 = {}; (f.s || []).forEach(function (s) { s = nm(s); if (s.length === 2) E2[s.split('').sort().join('')] = 1; });
      var V = Object.keys(f.P || {}).filter(function (k) { return k.charAt(0) !== '_'; });
      var e = function (a, b) { return E2[[a, b].sort().join('')]; };
      for (var i = 0; i < V.length; i++) for (var j = i + 1; j < V.length; j++) for (var k = j + 1; k < V.length; k++) if (e(V[i], V[j]) && e(V[j], V[k]) && e(V[i], V[k])) out.push([V[i], V[j], V[k]]);
    }
    return out;
  }
  function labs(f) { var o = {}; (f.sl || []).forEach(function (s) { var t = clean(s[1]); if (t && t !== '?') { o[s[0]] = t; o[rv(s[0])] = t; } }); return o; }
  function angAt(f, v, tri) { var o = tri.filter(function (x) { return x !== v; }).sort().join(''), r = null; (f.ang || []).forEach(function (a) { if (a[0].charAt(1) === v && [a[0].charAt(0), a[0].charAt(2)].sort().join('') === o) r = { t: clean(a[1]), n: a[2] || 0 }; }); return r; }
  function angLab(f) { var o = {}; (f.ang || []).forEach(function (a) { o[a[0].charAt(1)] = { t: clean(a[1]), n: a[2] || 0 }; }); return o; }

  /* ======================= 1. SLOPE ======================= */
  function lineSlope(P, l) { var a = P[l.charAt(0)], b = P[l.charAt(1)]; if (a[0] > b[0]) { var t = a; a = b; b = t; } return { a: a, b: b, A: a === P[l.charAt(0)] ? l.charAt(0) : l.charAt(1), B: a === P[l.charAt(0)] ? l.charAt(1) : l.charAt(0), run: b[0] - a[0], rise: b[1] - a[1] }; }
  function slopeScene(f, pair, q) {
    if (!f.grid || !f.l || !f.P) return null;
    var qt = clean(q).toLowerCase(); if (!/slope|parallel|perpendicular|related|equation|steep/.test(qt)) return null;
    if (/perpendicular to y|parallel to y|goes through p\(|through \(/.test(qt) && !/slope of/.test(qt)) return null;      // writing a new line: another kind of problem
    var Ls = f.l.map(nm).filter(function (l) { return l.length === 2 && l.charAt(0) !== '_' && l.charAt(1) !== '_' && f.P[l.charAt(0)] && f.P[l.charAt(1)]; });
    if (!Ls.length || Ls.length > 2) return null;
    var S = Ls.map(function (l) { return lineSlope(f.P, l); }); if (S.some(function (s) { return !s.run; })) return null;
    var G = gridDraw(f), g = { W: G.W, H: G.H, A: function () { return null; } }, cols = [C.U, C.G];
    var full = function (s) { var gr = f.grid, m = s.rise / s.run, x0 = gr[0], x1 = gr[1], y = function (x) { return s.a[1] + m * (x - s.a[0]); }; var p0 = [x0, y(x0)], p1 = [x1, y(x1)]; var clip = function (p, o) { if (p[1] > gr[3]) return [s.a[0] + (gr[3] - s.a[1]) / m, gr[3]]; if (p[1] < gr[2]) return [s.a[0] + (gr[2] - s.a[1]) / m, gr[2]]; return p; }; return [clip(p0), clip(p1)]; };
    g.base = function () { var h = G.base(); S.forEach(function (s, i) { var e = full(s); h += seg(G.X(e[0]), G.X(e[1]), 3, cols[i]); h += dot0(G.X(s.a), cols[i]) + dot0(G.X(s.b), cols[i]) + label([G.X(s.a)[0] + (G.X(s.a)[0] < 90 ? 8 : -10), G.X(s.a)[1] + (G.X(s.a)[0] < 90 ? 24 : -10)], s.A + '(' + neg(s.a[0]) + ', ' + neg(s.a[1]) + ')', cols[i], 13, G.X(s.a)[0] < 90 ? 'start' : 'end') + label([G.X(s.b)[0] + (G.X(s.b)[0] > G.W - 90 ? -10 : 10), G.X(s.b)[1] - 10], s.B + '(' + neg(s.b[0]) + ', ' + neg(s.b[1]) + ')', cols[i], 13, G.X(s.b)[0] > G.W - 90 ? 'end' : 'start'); }); return h; };
    var stair = function (s, t, c) { var corner = [s.b[0], s.a[1]], h = '', t1 = Math.min(1, t * 2), t2 = Math.max(0, t * 2 - 1); h += seg(G.X(s.a), G.X(lerp(s.a, corner, t1)), 5, C.H); if (t1 >= 1) h += label([(G.X(s.a)[0] + G.X(corner)[0]) / 2, G.X(corner)[1] + (s.rise > 0 ? 20 : -10)], 'run ' + s.run, C.H, 14); if (t2 > 0) h += seg(G.X(corner), G.X(lerp(corner, s.b, t2)), 5, C.P); if (t2 >= 1) h += label([G.X(corner)[0] + 12, (G.X(corner)[1] + G.X(s.b)[1]) / 2 + 5], 'rise ' + neg(s.rise), C.P, 14, 'start'); return h; };
    var mS = S.map(function (s) { return frac(s.rise, s.run); }), Fr = [];
    var eqn = /equation/.test(qt) && S.length === 1;
    if (S.length === 1) {
      var s = S[0];
      Fr.push({ cap: 'Slope = <b>rise ÷ run</b>: how far up (or down) the line goes for each step to the right. Start at the left point, ' + s.A + '.' });
      Fr.push({ move: 1, dur: 2000, draw: function (t) { return stair(s, t); }, cap: 'Walk across to under ' + s.B + ' (the <b>run</b>), then ' + (s.rise >= 0 ? 'up' : 'down') + ' to ' + s.B + ' (the <b>rise</b>)…' });
      var cap = 'Run = ' + neg(s.b[0]) + ' − ' + paren(s.a[0]) + ' = ' + s.run + '. Rise = ' + neg(s.b[1]) + ' − ' + paren(s.a[1]) + ' = ' + neg(s.rise) + '. Slope = ' + (frac(s.rise, s.run) !== neg(s.rise) + '/' + s.run ? neg(s.rise) + '/' + s.run + ' = ' : '') + '<b>' + mS[0] + '</b>.';
      Fr.push({ draw: function () { return stair(s, 1); }, cap: cap + (eqn ? '' : ' <span class="ga-rule">' + (s.rise > 0 ? 'Uphill from left to right: positive slope.' : s.rise < 0 ? 'Downhill from left to right: negative slope.' : 'Flat: slope 0.') + '</span>') });
      if (eqn) {
        var m = s.rise / s.run, b = s.a[1] - m * s.a[0], bp = G.X([0, b]);
        if (Math.abs(b * 2 - Math.round(b * 2)) > 1e-9) return null;
        var bt = Math.abs(b) < 1e-9 ? '' : b < 0 ? ' − ' + fmt(-b) : ' + ' + fmt(b), mt = mS[0] === '1' ? '' : mS[0] === '−1' ? '−' : /\//.test(mS[0]) ? '(' + mS[0] + ')' : mS[0];
        Fr.push({ draw: function () { return stair(s, 1) + '<circle cx="' + f1(bp[0]) + '" cy="' + f1(bp[1]) + '" r="8" fill="none" stroke="' + C.S + '" stroke-width="4"/>' + (s.a[0] === 0 || s.b[0] === 0 ? '' : label([bp[0] - 12, bp[1] + 5], 'b = ' + neg(fmt(b)), C.S, 15, 'end')); },
          cap: 'The line crosses the y-axis at ' + neg(fmt(b)) + ': that is the <b>y-intercept</b>, b. So the equation is <b>y = ' + mt + 'x' + bt + '</b>. <span class="ga-rule">Slope-intercept form: y = mx + b (m = slope, b = where it crosses the y-axis).</span>' });
      }
      return { g: g, frames: Fr };
    }
    var m1 = S[0].rise / S[0].run, m2 = S[1].rise / S[1].run, par = Math.abs(m1 - m2) < 1e-9, perp = Math.abs(m1 * m2 + 1) < 1e-9;
    Fr.push({ cap: 'To compare two lines, find each slope (rise ÷ run).' });
    Fr.push({ move: 1, dur: 1800, draw: function (t) { return stair(S[0], t); }, cap: 'Line ' + Ls[0] + ' (blue): rise ' + neg(S[0].rise) + ', run ' + S[0].run + ', slope <b>' + mS[0] + '</b>.' });
    Fr.push({ move: 1, dur: 1800, draw: function (t) { return stair(S[0], 1) + stair(S[1], t); }, cap: 'Line ' + Ls[1] + ' (yellow): rise ' + neg(S[1].rise) + ', run ' + S[1].run + ', slope <b>' + mS[1] + '</b>.' });
    Fr.push({ draw: function () { return stair(S[0], 1) + stair(S[1], 1); }, cap: (par ? 'Same slope (' + mS[0] + '), so the lines are <b>parallel</b>.' : perp ? mS[0] + ' and ' + mS[1] + ' flip and switch sign (their product is −1), so the lines are <b>perpendicular</b>.' : mS[0] + ' and ' + mS[1] + ' are not equal and do not multiply to −1, so the lines are <b>neither</b> parallel nor perpendicular.') + ' <span class="ga-rule">Parallel: same slope. Perpendicular: opposite reciprocals (slopes multiply to −1).</span>' });
    return { g: g, frames: Fr };
  }

  /* ======================= 2. DISTANCE FROM A POINT TO A LINE ======================= */
  function distScene(f, pair, q) {
    if (!f.grid || !f.l || !f.P || !/distance/i.test(clean(q))) return null;
    var pts = Object.keys(f.P).filter(function (k) { return k.charAt(0) !== '_'; }); if (pts.length < 1) return null;
    var Pn = /from (?:point )?([A-Z])/.exec(clean(q)); Pn = Pn ? Pn[1] : pts[0]; if (!f.P[Pn]) return null;
    var line = f.l.map(nm).filter(function (l) { return l.indexOf(Pn) < 0; })[0]; if (!line) return null;
    var ln = line.match(/_?[A-Za-z0-9]/g); if (!ln || ln.length !== 2) return null;
    var a = f.P[ln[0]], b = f.P[ln[1]]; if (!a || !b) return null;
    var vert = a[0] === b[0], hor = a[1] === b[1]; if (!vert && !hor) return null;
    var p = f.P[Pn], foot = vert ? [a[0], p[1]] : [p[0], a[1]], d = vert ? Math.abs(p[0] - a[0]) : Math.abs(p[1] - a[1]);
    var G = gridDraw(f), g = { W: G.W, H: G.H, A: function () { return null; } }, gr = f.grid;
    var L0 = vert ? [a[0], gr[2]] : [gr[0], a[1]], L1 = vert ? [a[0], gr[3]] : [gr[1], a[1]], lname = vert ? 'x = ' + neg(a[0]) : 'y = ' + neg(a[1]);
    var slant = vert ? [a[0], p[1] + (p[1] - 2 >= gr[2] ? -2 : 2)] : [p[0] + (p[0] + 2 <= gr[1] ? 2 : -2), a[1]];
    g.base = function () { return G.base() + seg(G.X(L0), G.X(L1), 4, C.U) + dot0(G.X(p), C.G) + label([G.X(p)[0], G.X(p)[1] - 12], Pn + '(' + neg(p[0]) + ', ' + neg(p[1]) + ')', C.G, 14); };
    var sq = function () { var F0 = G.X(foot), u = unit(sub(G.X(p), F0)), w = vert ? [0, -1] : [1, 0], s = 14; return '<path d="M' + f1(F0[0] + u[0] * s) + ' ' + f1(F0[1] + u[1] * s) + 'L' + f1(F0[0] + u[0] * s + w[0] * s) + ' ' + f1(F0[1] + u[1] * s + w[1] * s) + 'L' + f1(F0[0] + w[0] * s) + ' ' + f1(F0[1] + w[1] * s) + '" fill="none" stroke="' + C.S + '" stroke-width="3"/>'; };
    var Fr = [];
    Fr.push({ draw: function () { return seg(G.X(p), G.X(slant), 3, C.MUTE, 1); }, cap: 'The distance from ' + Pn + ' to the line ' + lname + ' is the <b>shortest</b> path. A slanted path (gray) is longer.' });
    Fr.push({ move: 1, dur: 1500, draw: function (t) { return seg(G.X(p), G.X(lerp(p, foot, t)), 5, C.H); }, cap: 'Go straight to the line, at a right angle…' });
    Fr.push({ draw: function () { return seg(G.X(p), G.X(foot), 5, C.H) + sq() + label(lerp(G.X(p), G.X(foot), .5).map(function (v, i) { return v + (i ? 5 : vert ? 0 : 14); }), String(d), C.H, 16, vert ? 'middle' : 'start'); },
      cap: 'It meets the line at (' + neg(foot[0]) + ', ' + neg(foot[1]) + '). Count the squares: ' + (vert ? '|' + neg(p[0]) + ' − ' + paren(a[0]) + '|' : '|' + neg(p[1]) + ' − ' + paren(a[1]) + '|') + ' = <b>' + d + ' units</b>. <span class="ga-rule">Distance from a point to a line = the length of the PERPENDICULAR segment.</span>' });
    return { g: g, frames: Fr };
  }

  /* ======================= shared: which corner matches which ======================= */
  function perms(t) { return [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(function (p) { return [t[p[0]], t[p[1]], t[p[2]]]; }); }
  function matchOf(f, t1, t2, q) {      // returns t2 reordered so t1[i] ↔ out[i]
    var st = /△([A-Z]{3}) ?[≅~∼] ?△([A-Z]{3})/.exec(clean(q));
    if (st) { var a = st[1].split(''), b = st[2].split(''); if (a.every(function (v) { return t1.indexOf(v) >= 0; }) && b.every(function (v) { return t2.indexOf(v) >= 0; })) return t1.map(function (v) { return b[a.indexOf(v)]; }); }
    var tick = {}; (f.tick || []).forEach(function (t) { tick[t[0].split('').sort().join('')] = t[1]; });
    var arcN = {}; (f.ang || []).forEach(function (x) { if (x[2]) arcN[x[0].charAt(1)] = x[2]; });
    (f.rt || []).forEach(function (r) { arcN[r.charAt(1)] = 'rt'; });
    var key = function (u, v) { return [u, v].sort().join(''); }, good = [];
    perms(t2).forEach(function (p) {
      var ok = true, used = 0;
      for (var i = 0; i < 3 && ok; i++) { var j = (i + 1) % 3, k1 = key(t1[i], t1[j]), k2 = key(p[i], p[j]); if (tick[k1] || tick[k2]) { used++; if (tick[k1] !== tick[k2]) ok = false; } if (arcN[t1[i]] || arcN[p[i]]) { used++; if (arcN[t1[i]] !== arcN[p[i]]) ok = false; } }
      if (ok && used) good.push(p);
    });
    if (good.length === 1) return good[0];
    if (good.length > 1 && good.some(function (p) { return p.join('') === t2.join(''); })) return t2;      // marks allow the listed order
    return null;
  }
  function morph(Q, t1, t2, t) { var e = ease(t); return t1.map(function (v, i) { return lerp(Q[v], Q[t2[i]], e); }); }

  /* ======================= 3. SIMILAR TRIANGLES ======================= */
  function simScene(f, pair, q) {
    if (f.grid || !f.P || !f.sl) return null;
    var T = tris(f); if (T.length !== 2) return null;
    var qt = clean(q); if (!/~|∼|similar/i.test(qt)) return null;
    var t1 = T[0], t2 = matchOf(f, T[0], T[1], q); if (!t2) return null;
    var L = labs(f), sides = [0, 1, 2].map(function (i) { var j = (i + 1) % 3; return { s1: t1[i] + t1[j], s2: t2[i] + t2[j] }; });
    sides.forEach(function (s) { s.l1 = L[s.s1]; s.l2 = L[s.s2]; });
    var known = sides.filter(function (s) { return s.l1 && s.l2 && lin(s.l1) && !lin(s.l1)[0] && lin(s.l2) && !lin(s.l2)[0]; })[0]; if (!known) return null;
    var k = lin(known.l2)[1] / lin(known.l1)[1];
    var F = box(f.P, 1.0), Q = F.Q, g = { W: F.W, H: F.H, A: function () { return null; } };
    var sideLabs = function (hl) { var h = ''; sides.forEach(function (s) { if (s.l1) h += segLab(Q[s.s1.charAt(0)], Q[s.s1.charAt(1)], s.l1, hl === s ? C.H : C.U, false); if (s.l2) h += segLab(Q[s.s2.charAt(0)], Q[s.s2.charAt(1)], s.l2, hl === s ? C.H : C.G, false); }); return h; };
    g.base = function () { var h = poly(t1.map(function (v) { return Q[v]; }), C.U, .15) + poly(t2.map(function (v) { return Q[v]; }), C.G, .15); (f.rt || []).forEach(function (r) { var V = Q[r.charAt(1)], u = unit(sub(Q[r.charAt(0)], V)), w = unit(sub(Q[r.charAt(2)], V)), s = 12; h += '<path d="M' + f1(V[0] + u[0] * s) + ' ' + f1(V[1] + u[1] * s) + 'L' + f1(V[0] + u[0] * s + w[0] * s) + ' ' + f1(V[1] + u[1] * s + w[1] * s) + 'L' + f1(V[0] + w[0] * s) + ' ' + f1(V[1] + w[1] * s) + '" fill="none" stroke="' + C.INK + '" stroke-width="2"/>'; }); return h + nameDots(Q, t1, function () { return cen3(Q, t1); }) + nameDots(Q, t2, function () { return cen3(Q, t2); }); };
    var Fr = [], kt = fmt(k);
    Fr.push({ draw: function () { return sideLabs(null); }, cap: '△' + t1.join('') + ' ~ △' + t2.join('') + ': the same shape, different size. Matching corners: ' + t1.map(function (v, i) { return v + ' ↔ ' + t2[i]; }).join(', ') + '.' });
    Fr.push({ draw: function () { return sideLabs(known) + seg(Q[known.s1.charAt(0)], Q[known.s1.charAt(1)], 6, C.H) + seg(Q[known.s2.charAt(0)], Q[known.s2.charAt(1)], 6, C.H); }, cap: 'Find a matching pair you know: ' + known.s1 + ' = ' + known.l1 + ' and ' + known.s2 + ' = ' + known.l2 + '. Scale factor = ' + known.l2 + ' ÷ ' + known.l1 + ' = <b>' + kt + '</b>.' });
    Fr.push({ move: 1, dur: 2000, draw: function (t) { return sideLabs(null) + poly(morph(Q, t1, t2, t), C.H, .3, 3); }, cap: 'Watch △' + t1.join('') + ' grow by ' + kt + ' and land on △' + t2.join('') + '. EVERY side is multiplied by ' + kt + '.' });
    var unk = sides.filter(function (s) { return s !== known && (s.l1 || s.l2) && (hasX(s.l1 || '') || hasX(s.l2 || '') || !s.l1 || !s.l2); })[0], cap;
    if (unk && unk.l1 && unk.l2 && lin(unk.l1) && !lin(unk.l1)[0] && lin(unk.l2) && lin(unk.l2)[0]) cap = 'So ' + unk.s2 + ' = ' + kt + ' × ' + lin(unk.l1)[1] + ' = <b>' + fmt(k * lin(unk.l1)[1]) + '</b>' + (/^x$/.test(unk.l2) ? ', and x = ' + fmt(k * lin(unk.l1)[1]) + '.' : '. ') + (/^x$/.test(unk.l2) ? '' : solveCap([unk.l2], [String(fmt(k * lin(unk.l1)[1]))], asks(q), function (z) { return z; }, function () { return null; }) || '');
    else if (unk && unk.l1 && unk.l2 && lin(unk.l2) && !lin(unk.l2)[0] && lin(unk.l1) && lin(unk.l1)[0]) cap = 'So ' + unk.s1 + ' = ' + lin(unk.l2)[1] + ' ÷ ' + kt + ' = <b>' + fmt(lin(unk.l2)[1] / k) + '</b>' + (/^x$/.test(unk.l1) ? ', and x = ' + fmt(lin(unk.l2)[1] / k) + '.' : '. ') + (/^x$/.test(unk.l1) ? '' : solveCap([unk.l1], [String(fmt(lin(unk.l2)[1] / k))], asks(q), function (z) { return z; }, function () { return null; }) || '');
    else cap = 'Multiply by ' + kt + ' to go from △' + t1.join('') + ' to △' + t2.join('') + '; divide by ' + kt + ' to go back.';
    Fr.push({ draw: function () { return sideLabs(unk) + poly(t2.map(function (v) { return Q[v]; }), C.S, .25, 4); }, cap: cap + ' <span class="ga-rule">Similar figures: matching sides are proportional (all multiplied by the same scale factor).</span>' });
    return { g: g, frames: Fr };
  }

  /* ======================= 4. CONGRUENT PARTS ======================= */
  function cpScene(f, pair, q) {
    if (f.grid || !f.P) return null;
    var qt = clean(q); if (/~|∼|similar|SAS|SSS|ASA|AAS|HL|postulate|theorem|prove/i.test(qt)) return null;
    var T = tris(f); if (T.length !== 2) return null;
    var statement = /which congruence statement/i.test(qt), findx = /find (x|m∠)/i.test(qt.replace(/⁠/g, ''));
    if (!statement && !findx) return null;
    var t1 = T[0], t2 = matchOf(f, T[0], T[1], statement ? '' : q); if (!t2) return null;
    var F = box(f.P, 1.0), Q = F.Q, g = { W: F.W, H: F.H, A: function () { return null; } }, L = labs(f), A = angLab(f);
    var marks = function () { var h = ''; (f.tick || []).forEach(function (t) { h += ticks(Q[t[0].charAt(0)], Q[t[0].charAt(1)], t[1]); }); (f.ang || []).forEach(function (x) { if (x[2]) h += arcs(Q[x[0].charAt(1)], Q[x[0].charAt(0)], Q[x[0].charAt(2)], x[2]); if (clean(x[1])) h += label(H.labPos(H.A3(Q[x[0].charAt(1)], Q[x[0].charAt(0)], Q[x[0].charAt(2)]), 44), clean(x[1]), C.H, 14); }); (f.sl || []).forEach(function (s) { if (clean(s[1])) h += segLab(Q[s[0].charAt(0)], Q[s[0].charAt(1)], clean(s[1]), C.G, s[2] === -1); }); return h; };
    g.base = function () { return poly(t1.map(function (v) { return Q[v]; }), C.U, .12) + poly(t2.map(function (v) { return Q[v]; }), C.LINE, 0) + marks() + nameDots(Q, t1, function () { return cen3(Q, t1); }) + nameDots(Q, t2, function () { return cen3(Q, t2); }); };
    var cols = [C.G, C.U, C.H], Fr = [];
    var pairs = function (n) { var h = ''; for (var i = 0; i < n; i++) h += '<circle cx="' + f1(Q[t1[i]][0]) + '" cy="' + f1(Q[t1[i]][1]) + '" r="10" fill="none" stroke="' + cols[i] + '" stroke-width="4"/><circle cx="' + f1(Q[t2[i]][0]) + '" cy="' + f1(Q[t2[i]][1]) + '" r="10" fill="none" stroke="' + cols[i] + '" stroke-width="4"/>'; return h; };
    Fr.push({ cap: 'Congruent triangles: same size, same shape. First find which corner matches which, using the marks.' });
    Fr.push({ move: 1, dur: 2100, draw: function (t) { return pairs(Math.ceil(t * 3 - 1e-6)); }, cap: 'Matching corners: ' + t1.map(function (v, i) { return '<b>' + v + ' ↔ ' + t2[i] + '</b>'; }).join(', ') + '.' });
    Fr.push({ move: 1, dur: 1900, draw: function (t) { return pairs(3) + poly(morph(Q, t1, t2, t), C.G, .3, 3); }, cap: 'Slide △' + t1.join('') + ' onto its match: every part lands on its partner.' });
    var cap;
    if (statement) cap = 'List the corners in matching order: <b>△' + t1.join('') + ' ≅ △' + t2.join('') + '</b>. <span class="ga-rule">In a congruence statement, the order of the letters shows which parts match.</span>';
    else {
      var sk = function (u, v) { return [u, v].sort().join(''); }, done = null;
      for (var i = 0; i < 3 && !done; i++) { var j = (i + 1) % 3, s1 = t1[i] + t1[j], s2 = t2[i] + t2[j];      // a side with x on one triangle and a value on the other
        if (L[s1] && L[s2] && (hasX(L[s1]) || hasX(L[s2]))) done = { a: s1, b: s2, la: L[s1], lb: L[s2] }; }
      if (done) cap = done.a + ' matches ' + done.b + ', so ' + esc(done.la) + ' = ' + esc(done.lb) + '. ' + (solveCap([done.la], [done.lb], asks(q) || 'x', function (z) { return z; }, function (z) { return z === done.a || z === rv(done.a) ? done.la : z === done.b || z === rv(done.b) ? done.lb : null; }) || '');
      else {      // an angle: use matching corners, then the 180° rule
        var tv = [0, 1, 2].map(function (i) { var a = A[t2[i]] && deg(A[t2[i]].t) != null ? deg(A[t2[i]].t) : A[t1[i]] && deg(A[t1[i]].t) != null ? deg(A[t1[i]].t) : null; return a; });
        var xi = [0, 1, 2].filter(function (i) { return (A[t2[i]] && hasX(A[t2[i]].t)) || (A[t1[i]] && hasX(A[t1[i]].t)); })[0];
        if (xi == null) { var fm = /m∠([A-Z])\b/.exec(qt.replace(/\u2060/g, '')); if (fm) xi = t2.indexOf(fm[1]) >= 0 ? t2.indexOf(fm[1]) : t1.indexOf(fm[1]); if (xi < 0) xi = null; }
        if (xi == null) return null;
        var direct = A[t1[xi]] && deg(A[t1[xi]].t) != null ? deg(A[t1[xi]].t) : A[t2[xi]] && deg(A[t2[xi]].t) != null ? deg(A[t2[xi]].t) : null;
        var lines = [0, 1, 2].filter(function (i) { return i !== xi && tv[i] != null; }).map(function (i) { return '∠' + t2[i] + ' = ∠' + t1[i] + ' = ' + tv[i] + '°'; });
        var la = A[t1[xi]] ? A[t1[xi]].t : null, lb = A[t2[xi]] ? A[t2[xi]].t : null;
        if (la && lb && (hasX(la) || hasX(lb)) && lin(la) && lin(lb)) cap = '∠' + t2[xi] + ' matches ∠' + t1[xi] + ', so ' + esc(la) + ' = ' + esc(lb) + '. ' + (solveCap([la], [lb], asks(q) || 'x', function (z) { return '∠' + z; }, function (z) { var v = z.length === 3 ? z.charAt(1) : z; return v === t1[xi] ? la : v === t2[xi] ? lb : null; }) || '');      // 2026-12-12: an expression on one side means solve, not copy
        else if (direct != null) cap = '∠' + t2[xi] + ' matches ∠' + t1[xi] + ', so <b>x = ' + direct + '</b>.';
        else if (lines.length === 2) { var v = 180 - tv.filter(function (z, i) { return i !== xi; }).reduce(function (a, b) { return a + b; }, 0); cap = lines.join(' and ') + ' (matching corners). The angles add to 180°, so ∠' + t2[xi] + ' = 180° − ' + tv.filter(function (z, i) { return i !== xi; }).join('° − ') + '° = <b>' + v + '°</b>' + (/^x°?$/.test(A[t2[xi]] ? A[t2[xi]].t : '') ? ', and x = ' + v : '') + '.'; }
        else return null;
      }
      cap += ' <span class="ga-rule">Corresponding parts of congruent triangles are congruent (CPCTC).</span>';
    }
    Fr.push({ draw: function () { return pairs(3) + poly(t2.map(function (v) { return Q[v]; }), C.S, .25, 4); }, cap: cap });
    return { g: g, frames: Fr };
  }

  /* ======================= 5. BIGGEST SIDE ↔ BIGGEST ANGLE ======================= */
  function ineqScene(f, pair, q) {
    if (f.grid || !f.P) return null;
    var T = tris(f); if (T.length !== 1) return null;
    var qt = clean(q); if (!/largest|smallest|longest|shortest/i.test(qt)) return null;
    var t = T[0], L = labs(f), A = angLab(f), F = box(f.P, 1.1), Q = F.Q, g = { W: F.W, H: F.H, A: function () { return null; } };
    var opp = function (v) { var o = t.filter(function (x) { return x !== v; }); return o.join(''); };
    var sideV = t.map(function (v) { var s = opp(v), x = L[s]; return x && lin(x) && !lin(x)[0] ? lin(x)[1] : null; });
    var angV = t.map(function (v) { return A[v] && deg(A[v].t) != null ? deg(A[v].t) : null; });
    var useSides = sideV.every(function (x) { return x != null; });
    if (!useSides) { var kn = angV.filter(function (x) { return x != null; }); if (kn.length === 2) angV = angV.map(function (x) { return x == null ? 180 - kn[0] - kn[1] : x; }); if (angV.some(function (x) { return x == null; })) return null; }
    var vals = useSides ? sideV : angV, order = [0, 1, 2].sort(function (a, b) { return vals[a] - vals[b]; });
    if (vals[order[0]] === vals[order[1]] || vals[order[1]] === vals[order[2]]) return null;
    var cols = [C.U, C.G, C.H];
    g.base = function () { var h = poly(t.map(function (v) { return Q[v]; }), C.LINE, 0, 3); t.forEach(function (v, i) { var s = opp(v); if (L[s]) h += segLab(Q[s.charAt(0)], Q[s.charAt(1)], L[s], C.MUTE, dot(sub(cen3(Q, t), lerp(Q[s.charAt(0)], Q[s.charAt(1)], .5)), [-(unit(sub(Q[s.charAt(1)], Q[s.charAt(0)]))[1]), unit(sub(Q[s.charAt(1)], Q[s.charAt(0)]))[0]]) > 0); if (A[v] && A[v].t) h += label(H.labPos(H.A3(Q[v], Q[s.charAt(0)], Q[s.charAt(1)]), 40), A[v].t, C.MUTE, 14); }); return h + nameDots(Q, t, function () { return cen3(Q, t); }); };
    var light = function (n) { var h = ''; for (var r = 0; r < n; r++) { var i = order[r], v = t[i], s = opp(v); h += seg(Q[s.charAt(0)], Q[s.charAt(1)], 7, cols[r]) + wedge(Q[v], Q[s.charAt(0)], Q[s.charAt(1)], cols[r], 30); } return h; };
    var Fr = [], word = ['smallest', 'middle', 'largest'], sw = ['shortest', 'middle', 'longest'];
    Fr.push({ cap: (useSides ? 'We know the three sides.' : 'We know the angles' + (angV.length && kn && kn.length === 2 ? ' (the third is 180° − ' + kn[0] + '° − ' + kn[1] + '° = ' + (180 - kn[0] - kn[1]) + '°)' : '') + '.') + ' Each side sits <b>across from</b> one angle: the corner it does not touch.' });
    for (var r = 0; r < 3; r++) (function (r) { var i = order[r], v = t[i], s = opp(v); Fr.push({ draw: function () { return light(r + 1); }, cap: (useSides ? 'The ' + sw[r] + ' side, ' + s + ' (' + sideV[i] + '), is across from ∠' + v + ', so ∠' + v + ' is the ' + word[r] + ' angle.' : 'The ' + word[r] + ' angle, ∠' + v + ' (' + angV[i] + '°), is across from ' + s + ', so ' + s + ' is the ' + sw[r] + ' side.') }); })(r);
    var list = useSides ? order.map(function (i) { return '∠' + t[i]; }) : order.map(function (i) { return opp(t[i]); });
    Fr.push({ draw: function () { return light(3); }, cap: (useSides ? 'Angles from smallest to largest: <b>' : 'Sides from shortest to longest: <b>') + list.join(', ') + '</b>. <span class="ga-rule">The longest side is across from the largest angle; the shortest side is across from the smallest angle.</span>' });
    return { g: g, frames: Fr };
  }

  /* ======================= 6. HINGE ======================= */
  function hingeScene(f, pair, q) {
    if (f.grid || !f.P || !f.ang) return null;
    var T = tris(f); if (T.length !== 2) return null;
    var t1 = T[0], t2 = matchOf(f, T[0], T[1], ''); if (!t2) t2 = T[1];
    var L = labs(f), hv = null;
    for (var i = 0; i < 3; i++) if (angAt(f, t1[i], t1) && angAt(f, t2[i], t2)) hv = i; if (hv == null) return null;
    var V1 = t1[hv], V2 = t2[hv], o1 = t1.filter(function (x) { return x !== V1; }), o2 = t2.filter(function (x, j) { return j !== hv; });
    if (o1[0] !== o2[0] && o1[1] === o2[1]) { o1 = [o1[1], o1[0]]; o2 = [o2[1], o2[0]]; }      // keep the shared side fixed; swing the other
    var s1 = o1.join(''), s2 = o2.join(''), a1 = angAt(f, V1, t1).t, a2 = angAt(f, V2, t2).t, l1 = L[s1], l2 = L[s2];
    var N1 = V1 === V2 ? '∠' + o1[0] + V1 + o1[1] : '∠' + V1, N2 = V1 === V2 ? '∠' + o2[0] + V2 + o2[1] : '∠' + V2;
    var P = f.P, F = box(P, 1.1), Q = F.Q, g = { W: F.W, H: F.H, A: function () { return null; } };
    g.base = function () { var h = poly(t1.map(function (v) { return Q[v]; }), C.LINE, 0) + poly(t2.map(function (v) { return Q[v]; }), C.LINE, 0); (f.tick || []).forEach(function (t) { h += ticks(Q[t[0].charAt(0)], Q[t[0].charAt(1)], t[1]); }); [[V1, o1, a1], [V2, o2, a2]].forEach(function (x) { h += wedge(Q[x[0]], Q[x[1][0]], Q[x[1][1]], C.P, 26, .45); if (x[2]) h += label(H.labPos(H.A3(Q[x[0]], Q[x[1][0]], Q[x[1][1]]), 46), x[2], C.P, 14); }); (f.sl || []).forEach(function (s) { if (clean(s[1])) h += segLab(Q[s[0].charAt(0)], Q[s[0].charAt(1)], clean(s[1]), C.MUTE, s[2] === -1); }); return h + nameDots(Q, t1, function () { return cen3(Q, t1); }) + nameDots(Q, t2, function () { return cen3(Q, t2); }); };
    // the door: in triangle 1, swing the side V1–o1[1] from angle 1 to angle 2 around V1
    var m1 = H.A3(P[V1], P[o1[0]], P[o1[1]]), m2 = H.A3(P[V2], P[o2[0]], P[o2[1]]);
    var ang = function (a) { return Math.acos(Math.max(-1, Math.min(1, dot(a.d1, a.d2)))) * 180 / Math.PI; };
    var A1 = ang(m1), A2 = ang(m2); if (Math.abs(A1 - A2) < 1) return null;
    var base = sub(P[o1[0]], P[V1]), r = len(P[V1], P[o1[1]]), sgn = (base[0] * (P[o1[1]][1] - P[V1][1]) - base[1] * (P[o1[1]][0] - P[V1][0])) > 0 ? 1 : -1;
    var tip = function (a) { var u = unit(base), c = Math.cos(sgn * a * Math.PI / 180), s = Math.sin(sgn * a * Math.PI / 180); return F.X([P[V1][0] + r * (u[0] * c - u[1] * s), P[V1][1] + r * (u[0] * s + u[1] * c)]); };
    var door = function (a, c) { var tp = tip(a); return seg(Q[V1], tp, 6, C.G) + seg(Q[o1[0]], tp, 6, c) + dot0(tp, C.G); };
    if (deg(a1) != null && deg(a2) != null) { A1 = deg(a1); A2 = deg(a2); }
    var big1 = A1 > A2, sideCmp = big1 ? s1 + ' &gt; ' + s2 : s1 + ' &lt; ' + s2;
    var Fr = [];
    Fr.push({ cap: 'Two pairs of sides match (tick marks), like the two boards of a door joined at a hinge: corner ' + V1 + ' and corner ' + V2 + '.' });
    Fr.push({ move: 1, dur: 2200, draw: function (t) { return door(A1 + (A2 - A1) * ease(t), C.H); }, cap: 'Swing ' + V1 + o1[1] + ' from ' + (deg(a1) != null ? a1 : N1) + ' to ' + (deg(a2) != null ? a2 : 'the size of ' + N2) + '. Watch the third side (pink) ' + (A2 > A1 ? 'stretch longer' : 'shrink') + '.' });
    var cap = big1 ? N1 + ' is bigger than ' + N2 + ', so the side across from it is longer: <b>' + sideCmp + '</b>.' : N1 + ' is smaller than ' + N2 + ', so the side across from it is shorter: <b>' + sideCmp + '</b>.';
    var conv = !deg(a1) && !deg(a2) && !hasX(a1) && !hasX(a2);
    if (conv) { var v1 = lin(l1 || ''), v2 = lin(l2 || ''); if (!v1 || !v2) return null; cap = s1 + ' = ' + v1[1] + ' and ' + s2 + ' = ' + v2[1] + '. The longer third side needs the wider opening: <b>m' + N1 + (v1[1] > v2[1] ? ' &gt; ' : ' &lt; ') + 'm' + N2 + '</b>.'; }
    else if (hasX(l1 || '') || hasX(a1 || '')) {      // an inequality with x
      var ex = hasX(l1 || '') ? l1 : a1, other = hasX(l1 || '') ? l2 : a2, v = lin(ex), w = lin(other); if (!v || !w || !v[0]) return null;
      var d1 = deg(a1), d2 = deg(a2), n1 = lin(l1 || ''), n2 = lin(l2 || '');
      var dir = hasX(l1 || '') ? (d1 != null && d2 != null ? (d1 > d2 ? '>' : '<') : null) : (n1 && n2 && !n1[0] && !n2[0] ? (n1[1] > n2[1] ? '>' : '<') : null); if (!dir) return null;
      var dir0 = dir;
      if (v[0] < 0) dir = dir === '>' ? '<' : '>';
      var xb = (w[1] - v[1]) / v[0], E = function (d) { return d === '>' ? '&gt;' : '&lt;'; };
      cap = (hasX(l1 || '') ? N1 + ' (' + esc(a1) + ') is ' + (dir0 === '>' ? 'bigger' : 'smaller') + ' than ' + N2 + ' (' + esc(a2) + '), so <b>' + esc(l1) + ' ' + E(dir0) + ' ' + esc(l2) + '</b>.' : s1 + ' (' + esc(l1) + ') is ' + (dir0 === '>' ? 'longer' : 'shorter') + ' than ' + s2 + ' (' + esc(l2) + '), so <b>' + esc(a1) + ' ' + E(dir0) + ' ' + esc(a2) + '</b>.') + ' Solve it like an equation: <b>x ' + E(dir) + ' ' + fmt(xb) + '</b>.';
    }
    Fr.push({ draw: function () { return door(A2, C.S); }, cap: cap + ' <span class="ga-rule">Hinge Theorem: same two sides, wider angle → longer third side (and the converse).</span>' });
    return { g: g, frames: Fr };
  }

  GEO.anim.scene(hingeScene, 1);
  GEO.anim.scene(ineqScene, 1);
  GEO.anim.K4 = { tris: tris, matchOf: matchOf, morph: morph, box: box, labs: labs, angAt: angAt, poly: poly, ticks: ticks, arcs: arcs, wedge: wedge, nameDots: nameDots, cen3: cen3, perms: perms, len: len };      // shared with anim5.js
  GEO.anim.scene(cpScene, 1);
  GEO.anim.scene(simScene, 1);
  GEO.anim.scene(distScene, 1);
  GEO.anim.scene(slopeScene, 1);
})();

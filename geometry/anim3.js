/* asl.cool/geometry — moving pictures, part 3 (2026-12-12, Colleen: "keep going").
   1. AREA AND PERIMETER on the grid (1.4): unit squares fill a rectangle row by row · walking the edges for perimeter ·
      a spun copy of a triangle makes a parallelogram (so a triangle is half of base × height) · the box method for a tilted square
   2. MIDSEGMENT (6.4): two copies of DE slide down and line up along the third side
   3. CENTROID (6.3): the median splits into 3 equal chunks; the vertex side gets 2, the midpoint side gets 1
   4. FOLD (6.1): fold along the perpendicular bisector / angle bisector / midpoint line and one length lands on the other
   5. CIRCLE CENTERS (6.2): the circumcircle goes through every vertex; the incircle touches every side
   Plain ES5. Needs anim.js and anim2.js (GEO.anim.K). */
(function () {
  if (!window.GEO || !GEO.anim || !GEO.anim.K) return;
  var H = GEO.anim.H, K = GEO.anim.K, C = H.C, f1 = H.f1, esc = H.esc, unit = H.unit, sub = H.sub, seg = H.seg, along = H.along;
  var lin = K.lin, hasX = K.hasX, solveX = K.solveX, solveCap = K.solveCap, plug = K.plug, asks = K.asks, fit = K.fit, gridDraw = K.gridDraw,
    label = K.label, dot0 = K.dot0, clean = K.clean, fmt = K.fmt, neg = K.neg, lerp = K.lerp, ease = K.ease, dot = K.dot;
  function rv(k) { return k.split('').reverse().join(''); }
  function poly(pts, c, op, w, dash) { return '<path d="M' + pts.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z" fill="' + c + '" fill-opacity="' + (op || 0) + '" stroke="' + c + '" stroke-width="' + (w || 3) + '"' + (dash ? ' stroke-dasharray="7 6"' : '') + ' stroke-linejoin="round"/>'; }
  function rot180(p, m, t) { var a = Math.PI * t, x = p[0] - m[0], y = p[1] - m[1]; return [m[0] + x * Math.cos(a) - y * Math.sin(a), m[1] + x * Math.sin(a) + y * Math.cos(a)]; }
  function len(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
  function nice(v) { return Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : '≈ ' + Math.round(v * 10) / 10; }
  function segs(f) { return (f.s || []).map(function (s) { return typeof s === 'string' ? s : s[0]; }); }
  function labels(f) { var o = {}; (f.sl || []).forEach(function (s) { var t = clean(s[1]); if (t && t !== '?') { o[s[0]] = t; o[rv(s[0])] = t; } }); return o; }
  function onSeg(p, a, b) { var ab = len(a, b); return Math.abs(len(a, p) + len(p, b) - ab) < 1e-3 * Math.max(1, ab); }
  function same(p, q) { return Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6; }
  /* a box for math points with y up, plus names drawn around a center */
  function box(f, pad, w, h) { var pts = []; for (var k in f.P) pts.push(f.P[k]); var F = fit(pts, pad || 1.1, w || 470, h || 290), Q = {}; for (k in f.P) Q[k] = F.X(f.P[k]); F.Q = Q; return F; }
  function names(f, Q, skip) {
    var h = '', cen = [0, 0], n = 0, hide = typeof f.hide === 'string' ? f.hide : '';
    for (var k in Q) { cen[0] += Q[k][0]; cen[1] += Q[k][1]; n++; } cen = [cen[0] / n, cen[1] / n];
    for (k in Q) if (hide.indexOf(k) < 0 && (!skip || skip.indexOf(k) < 0)) { var o = unit(sub(Q[k], cen)); if (!isFinite(o[0])) o = [0, -1]; h += label([Q[k][0] + o[0] * 17, Q[k][1] + o[1] * 17 + 6], k, C.MUTE, 15) + '<circle cx="' + f1(Q[k][0]) + '" cy="' + f1(Q[k][1]) + '" r="3.5" fill="' + C.INK + '"/>'; }
    return h;
  }
  function ticks(A, B, n, c) { var h = '', m = lerp(A, B, .5), d = unit(sub(B, A)), nn = [-d[1], d[0]]; for (var j = 0; j < n; j++) { var p = along(m, d, (j - (n - 1) / 2) * 7); h += seg(along(p, nn, -8), along(p, nn, 8), 3, c || C.INK); } return h; }
  function segLab(A, B, t, c, side) { var m = lerp(A, B, .5), d = unit(sub(B, A)), nn = [-d[1], d[0]]; if (side) nn = [-nn[0], -nn[1]]; return label([m[0] + nn[0] * 18, m[1] + nn[1] * 18 + 5], t, c, 15); }

  /* ======================= 1. AREA AND PERIMETER ======================= */
  function areaScene(f, pair, q) {
    if (!f.grid || !f.poly || f.poly.length !== 1) return null;
    var qt = clean(q).toLowerCase(), per = /perimeter/.test(qt), area = /\barea\b/.test(qt); if (per === area) return null;
    var V = f.poly[0][0].split(''), P = V.map(function (v) { return f.P[v]; }); if (P.some(function (p) { return !p; })) return null;
    var G = gridDraw(f), S = P.map(G.X), g = { W: G.W, H: G.H, A: function () { return null; } }, Fr = [];
    var axis = function (a, b) { return a[0] === b[0] || a[1] === b[1]; };
    var sides = P.map(function (p, i) { return [p, P[(i + 1) % P.length]]; });
    g.base = function () { var h = G.base() + poly(S, C.U, .12); V.forEach(function (v, i) { var c = 0, cx = 0, cy = 0; S.forEach(function (p) { cx += p[0]; cy += p[1]; c++; }); var o = unit(sub(S[i], [cx / c, cy / c])); h += dot0(S[i], C.U) + label([S[i][0] + o[0] * 16, S[i][1] + o[1] * 16 + 6], v, C.MUTE, 14); }); return h; };
    var name = V.join('');
    // ---- rectangle with sides on the grid lines ----
    if (P.length === 4 && sides.every(function (s) { return axis(s[0], s[1]); })) {
      var w = Math.abs(P[1][0] - P[0][0]) || Math.abs(P[2][0] - P[1][0]), h = Math.abs(P[1][1] - P[0][1]) || Math.abs(P[2][1] - P[1][1]);
      var x0 = Math.min.apply(null, P.map(function (p) { return p[0]; })), y0 = Math.min.apply(null, P.map(function (p) { return p[1]; }));
      if (area) {
        var N = w * h, sq = function (k) { var r = Math.floor(k / w), c = k % w, a = G.X([x0 + c, y0 + r + 1]); return '<rect x="' + f1(a[0] + 2) + '" y="' + f1(a[1] + 2) + '" width="' + f1(G.sc - 4) + '" height="' + f1(G.sc - 4) + '" rx="3" fill="' + C.G + '" opacity=".75"/>'; };
        Fr.push({ cap: 'Area = how many <b>unit squares</b> fit inside ' + name + '. Each grid square is 1 square unit.' });
        Fr.push({ move: 1, dur: Math.min(3600, 500 + N * 110), draw: function (t) { var n = Math.floor(N * t + 1e-6), out = ''; for (var k = 0; k < n; k++) out += sq(k); return out + label([G.W - 10, 24], n + ' squares', C.G, 17, 'end'); }, cap: 'Fill it, one row at a time…' });
        Fr.push({ draw: function () { var out = ''; for (var k = 0; k < N; k++) out += sq(k); return out + label([G.W - 10, 24], N + ' squares', C.G, 17, 'end'); },
          cap: h + ' rows of ' + w + ' squares = ' + w + ' × ' + h + ' = <b>' + N + ' square units</b>. <span class="ga-rule">Area of a rectangle = length × width.</span>' });
        return { g: g, frames: Fr };
      }
      var L4 = sides.map(function (s) { return len(s[0], s[1]); }), tot = L4.reduce(function (a, b) { return a + b; }, 0);
      var walk = function (t) { var out = '', k = t * 4; for (var i = 0; i < 4; i++) { var a = S[i], b = S[(i + 1) % 4]; if (k <= i) break; var e = lerp(a, b, Math.min(1, k - i)); out += seg(a, e, 6, C.H); if (k >= i + 1) out += segLab(a, b, String(L4[i]), C.H, true); } return out; };
      Fr.push({ cap: 'Perimeter = the distance <b>all the way around</b> ' + name + '. Count the grid spaces along each side.' });
      Fr.push({ move: 1, dur: 2800, draw: walk, cap: 'Walk around the edge, one side at a time…' });
      Fr.push({ draw: function () { return walk(1); }, cap: L4.join(' + ') + ' = <b>' + tot + ' units</b>. <span class="ga-rule">Perimeter of a rectangle = 2 × length + 2 × width.</span>' });
      return { g: g, frames: Fr };
    }
    // ---- triangle ----
    if (P.length === 3) {
      if (per) {
        var Ls = sides.map(function (s) { return len(s[0], s[1]); });
        if (!Ls.every(function (v) { return Math.abs(v - Math.round(v)) < 1e-9; })) return null;
        var hyp = sides.map(function (s) { return !axis(s[0], s[1]); });
        var walk3 = function (t) { var out = '', k = t * 3; for (var i = 0; i < 3; i++) { var a = S[i], b = S[(i + 1) % 3]; if (k <= i) break; out += seg(a, lerp(a, b, Math.min(1, k - i)), 6, hyp[i] ? C.S : C.H); if (k >= i + 1) out += segLab(a, b, String(Ls[i]), hyp[i] ? C.S : C.H, true); } return out; };
        Fr.push({ cap: 'Perimeter = all the way around. Two sides run along the grid, so count them.' + (hyp.some(Boolean) ? ' The slanted side needs the Pythagorean Theorem.' : '') });
        Fr.push({ move: 1, dur: 2400, draw: walk3, cap: 'Walk around the edge…' });
        var hi = hyp.indexOf(true), legs = Ls.filter(function (v, i) { return i !== hi; });
        Fr.push({ draw: function () { return walk3(1); }, cap: (hi >= 0 ? 'Slanted side: √(' + legs[0] + '² + ' + legs[1] + '²) = √' + (legs[0] * legs[0] + legs[1] * legs[1]) + ' = ' + Ls[hi] + '. ' : '') + 'Perimeter = ' + Ls.join(' + ') + ' = <b>' + Ls.reduce(function (a, b) { return a + b; }, 0) + ' units</b>.' });
        return { g: g, frames: Fr };
      }
      // area: find a side on a grid line to use as the base
      var bi = -1; sides.forEach(function (s, i) { if (bi < 0 && s[0][1] === s[1][1]) bi = i; }); if (bi < 0) return null;
      var Bs = sides[bi], apexI = (bi + 2) % 3, apex = P[apexI], b = Math.abs(Bs[1][0] - Bs[0][0]), ht = Math.abs(apex[1] - Bs[0][1]);
      var foot = G.X([apex[0], Bs[0][1]]), Sa = S[apexI], A0 = S[bi], B0 = S[(bi + 1) % 3];
      var M = lerp(Sa, B0, .5), copy = function (t) { return [A0, B0, Sa].map(function (p) { return rot180(p, M, t); }); };
      var bh = function () { var lineEnd = foot; var out = seg(A0, B0, 6, C.H) + segLab(A0, B0, 'base ' + b, C.H, true) + seg(Sa, foot, 3, C.P, 1) + label([foot[0] + 8, (foot[1] + Sa[1]) / 2], 'height ' + ht, C.P, 14, 'start'); if (foot[0] < Math.min(A0[0], B0[0]) - 1 || foot[0] > Math.max(A0[0], B0[0]) + 1) out += seg(foot, Math.abs(foot[0] - A0[0]) < Math.abs(foot[0] - B0[0]) ? A0 : B0, 2, C.P, 1); return out; };
      Fr.push({ draw: bh, cap: 'Base ' + V[bi] + V[(bi + 1) % 3] + ' runs along the grid: <b>' + b + '</b>. The height goes straight up from the base line to ' + V[apexI] + ': <b>' + ht + '</b>.' });
      Fr.push({ move: 1, dur: 2000, draw: function (t) { return bh() + poly(copy(ease(t)), C.G, .3); }, cap: 'Spin a copy of the triangle half a turn around the middle of side ' + V[(bi + 1) % 3] + V[apexI] + '…' });
      Fr.push({ draw: function () { return bh() + poly(copy(1), C.G, .3); }, cap: 'The triangle and its copy make a <b>parallelogram</b> with the same base and height. Its area is base × height = ' + b + ' × ' + ht + ' = ' + b * ht + '.' });
      Fr.push({ draw: function () { return poly(copy(1), C.G, .12, 2, 1) + poly(S, C.S, .3) + bh(); }, cap: 'The triangle is <b>half</b> of it: ½ × ' + b + ' × ' + ht + ' = <b>' + fmt(b * ht / 2) + ' square units</b>. <span class="ga-rule">Area of a triangle = ½ × base × height.</span>' });
      return { g: g, frames: Fr };
    }
    // ---- tilted square: the box method ----
    if (P.length === 4 && area) {
      var Ls4 = sides.map(function (s) { return len(s[0], s[1]); }); if (Ls4.some(function (v) { return Math.abs(v - Ls4[0]) > 1e-6; })) return null;
      var xs = P.map(function (p) { return p[0]; }), ys = P.map(function (p) { return p[1]; }), bx0 = Math.min.apply(null, xs), bx1 = Math.max.apply(null, xs), by0 = Math.min.apply(null, ys), by1 = Math.max.apply(null, ys);
      if (bx1 - bx0 !== by1 - by0) return null;
      var side = bx1 - bx0, corners = [[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]];
      var tri = sides.map(function (s) { var c = corners.filter(function (k) { return (k[0] === s[0][0] || k[0] === s[1][0]) && (k[1] === s[0][1] || k[1] === s[1][1]) && !same(k, s[0]) && !same(k, s[1]); })[0]; return c ? [s[0], s[1], c] : null; });
      if (tri.some(function (t) { return !t; })) return null;
      var leg = [Math.abs(sides[0][1][0] - sides[0][0][0]), Math.abs(sides[0][1][1] - sides[0][0][1])], one = leg[0] * leg[1] / 2;
      var boxD = function () { return poly(corners.map(G.X), C.P, 0, 3, 1); };
      Fr.push({ draw: boxD, cap: 'The square is tilted, so its squares are hard to count. Draw a <b>box</b> around it (purple): ' + side + ' by ' + side + ' = ' + side * side + ' squares.' });
      Fr.push({ move: 1, dur: 1800, draw: function (t) { var n = Math.ceil(t * 4 - 1e-6), out = boxD(); for (var i = 0; i < n; i++) out += poly(tri[i].map(G.X), C.H, .45, 2); return out; }, cap: 'The box has 4 extra corner triangles (pink). Each one is ½ × ' + leg[0] + ' × ' + leg[1] + ' = ' + fmt(one) + '.' });
      Fr.push({ draw: function () { var out = boxD(); tri.forEach(function (t) { out += poly(t.map(G.X), C.H, .45, 2); }); return out + poly(S, C.S, .35); },
        cap: 'Square = box − corners = ' + side * side + ' − 4 × ' + fmt(one) + ' = <b>' + fmt(side * side - 4 * one) + ' square units</b>. <span class="ga-rule">Box method: area of the box minus the pieces you do not want.</span>' });
      return { g: g, frames: Fr };
    }
    return null;
  }

  /* ======================= 2. MIDSEGMENT ======================= */
  function midScene(f, pair, q) {
    if (f.grid || f.ang || !f.P) return null;
    var qt = clean(q).toLowerCase(); if (!/midsegment|midpoint/.test(qt)) return null;
    var S = segs(f), tri = S.filter(function (s) { return s.length === 4 && s.charAt(0) === s.charAt(3); })[0]; if (!tri) return null;
    var T = tri.slice(0, 3).split(''), P = f.P, found = null;
    S.forEach(function (s) {
      if (s.length !== 2 || found) return; var d = s.charAt(0), e = s.charAt(1); if (!P[d] || !P[e]) return;
      for (var i = 0; i < 3; i++) { var a = T[i], b = T[(i + 1) % 3], c = T[(i + 2) % 3];      // d is the midpoint of ca, e of cb, so de ∥ ab
        var md = function (x, y, z) { return same(P[x], lerp(P[y], P[z], .5)); };
        if (md(d, c, a) && md(e, c, b)) found = { D: d, E: e, A: a, B: b, C: c }; else if (md(e, c, a) && md(d, c, b)) found = { D: e, E: d, A: a, B: b, C: c };
      }
    });
    if (!found) return null;
    var F = box(f, 1.2), Q = F.Q, D = found.D, E = found.E, A = found.A, B = found.B, Cc = found.C, lab = labels(f);
    var tDE = lab[D + E], tAB = lab[A + B]; if (!tDE && !tAB) return null;
    var g = { W: F.W, H: F.H, A: function () { return null; } };
    g.base = function () { return poly([Q[A], Q[B], Q[Cc]], C.LINE, 0, 3) + ticks(Q[A], Q[D], 1) + ticks(Q[D], Q[Cc], 1) + ticks(Q[Cc], Q[E], 2) + ticks(Q[E], Q[B], 2) + seg(Q[D], Q[E], 5, C.G) + segLab(Q[D], Q[E], tDE || '?', C.G) + names(f, Q); };
    var v = sub(Q[E], Q[D]), dirAB = unit(sub(Q[B], Q[A])); if (dot(unit(v), dirAB) < 0) v = [-v[0], -v[1]];
    var c1 = [Q[A], [Q[A][0] + v[0], Q[A][1] + v[1]]], c2 = [c1[1], [c1[1][0] + v[0], c1[1][1] + v[1]]];
    var slideTo = function (from, to, t) { var e = ease(t); return [lerp(from[0], to[0], e), lerp(from[1], to[1], e)]; };
    var DEp = dot(unit(sub(Q[E], Q[D])), dirAB) < 0 ? [Q[E], Q[D]] : [Q[D], Q[E]];
    var Fr = [];
    Fr.push({ cap: D + ' and ' + E + ' are <b>midpoints</b> (the tick marks show equal halves). The segment joining them, <b>' + D + E + '</b>, is a <b>midsegment</b>. It runs parallel to ' + A + B + '.' });
    Fr.push({ move: 1, dur: 1600, draw: function (t) { var s = slideTo(DEp, c1, t); return seg(s[0], s[1], 7, C.G); }, cap: 'Slide a copy of ' + D + E + ' down onto ' + A + B + '…' });
    Fr.push({ move: 1, dur: 1600, draw: function (t) { var s = slideTo(DEp, c2, t); return seg(c1[0], c1[1], 7, C.G) + seg(s[0], s[1], 7, C.U); }, cap: '…and a second copy right after it.' });
    var cap, vDE = lin(tDE || ''), vAB = lin(tAB || '');
    if (vDE && !vDE[0] && !tAB) cap = 'So ' + A + B + ' = 2 × ' + vDE[1] + ' = <b>' + 2 * vDE[1] + '</b>.';
    else if (vAB && !vAB[0] && !tDE) cap = 'So ' + D + E + ' = ' + vAB[1] + ' ÷ 2 = <b>' + fmt(vAB[1] / 2) + '</b>.';
    else if (tDE && tAB) { var ask = asks(q), vals = {}; vals[D + E] = vals[E + D] = tDE; vals[A + B] = vals[B + A] = tAB; cap = solveCap([tDE, tDE], [tAB], ask, function (a) { return a; }, function (a) { return vals[a]; }) || 'So 2(' + esc(tDE) + ') = ' + esc(tAB) + '.'; }
    else cap = 'So ' + A + B + ' = 2 × ' + D + E + '.';
    Fr.push({ draw: function () { return seg(c1[0], c1[1], 7, C.G) + seg(c2[0], c2[1], 7, C.U) + segLab(Q[A], Q[B], tAB || '?', C.H, true); }, cap: 'Two copies of ' + D + E + ' fit exactly along ' + A + B + '. ' + cap + ' <span class="ga-rule">Triangle Midsegment Theorem: the midsegment is parallel to the third side and HALF as long.</span>' });
    return { g: g, frames: Fr };
  }

  /* ======================= 3. CENTROID ======================= */
  function centScene(f, pair, q) {
    if (f.grid || !f.P || !f.P.G || !/centroid/i.test(clean(q))) return null;
    var lab = labels(f), S = segs(f), P = f.P, med = null;
    S.forEach(function (s) { if (s.length !== 2 || med) return; var a = s.charAt(0), b = s.charAt(1); if (P[a] && P[b] && onSeg(P.G, P[a], P[b]) && (lab[a + 'G'] || lab['G' + b] || lab['G' + a] || lab[b + 'G'])) med = s; });
    if (!med) return null;
    var a = med.charAt(0), b = med.charAt(1), Vx = len(P.G, P[a]) > len(P.G, P[b]) ? a : b, M = Vx === a ? b : a;      // the vertex is the far end
    var tVG = lab[Vx + 'G'], tGM = lab['G' + M], tVM = lab[Vx + M]; if (!tVG && !tGM) return null;
    var F = box(f, 1.2), Q = F.Q, g = { W: F.W, H: F.H, A: function () { return null; } };
    var hide = typeof f.hide === 'string' ? f.hide : '';
    g.base = function () { var h = ''; S.forEach(function (s) { if (s.length === 4) h += poly([Q[s.charAt(0)], Q[s.charAt(1)], Q[s.charAt(2)]], C.LINE, 0, 3); else if (s.length === 2 && s !== med && hide.indexOf(s.charAt(0)) < 0 && hide.indexOf(s.charAt(1)) < 0) h += seg(Q[s.charAt(0)], Q[s.charAt(1)], 2, C.MUTE, 1); }); (f.tick || []).forEach(function (t) { h += ticks(Q[t[0].charAt(0)], Q[t[0].charAt(1)], t[1]); }); return h + names(f, Q); };
    var pV = Q[Vx], pM = Q[M], chunk = function (i, c) { return seg(lerp(pV, pM, i / 3), lerp(pV, pM, (i + 1) / 3), 8, c); };
    var Fr = [];
    Fr.push({ draw: function () { return seg(pV, pM, 5, C.U); }, cap: '<b>G</b> is the centroid: where the three medians cross. ' + Vx + M + ' is a median: it goes from corner ' + Vx + ' to the midpoint ' + M + ' of the opposite side.' });
    Fr.push({ move: 1, dur: 1800, draw: function (t) { var n = Math.ceil(t * 3 - 1e-6), h = seg(pV, pM, 3, C.MUTE); for (var i = 0; i < n; i++) h += chunk(i, i < 2 ? C.G : C.H); for (i = 1; i < 3; i++) if (n > i) h += dot0(lerp(pV, pM, i / 3), C.INK); return h; }, cap: 'Cut the median into <b>3 equal chunks</b>…' });
    var cap, vVG = lin(tVG || ''), vGM = lin(tGM || '');
    var vals = {}; vals[Vx + 'G'] = vals['G' + Vx] = tVG; vals['G' + M] = vals[M + 'G'] = tGM; vals[Vx + M] = vals[M + Vx] = tVM;
    if (vVG && !vVG[0] && !tGM) cap = 'So G' + M + ' = ' + vVG[1] + ' ÷ 2 = <b>' + fmt(vVG[1] / 2) + '</b>' + ', and the whole median is ' + fmt(vVG[1] * 1.5) + '.';
    else if (vGM && !vGM[0] && !tVG) cap = 'So ' + Vx + 'G = 2 × ' + vGM[1] + ' = <b>' + 2 * vGM[1] + '</b>' + ', and the whole median is ' + 3 * vGM[1] + '.';
    else if (tVG && tGM) {
      var ask = asks(q); if (ask && !vals[ask] && (ask === Vx + M || ask === M + Vx)) { var a1 = lin(tVG), a2 = lin(tGM); if (a1 && a2) vals[ask] = '(' + (a1[0] + a2[0]) + 'x + ' + (a1[1] + a2[1]) + ')'; }
      cap = solveCap([tVG], [tGM, tGM], ask, function (z) { return z; }, function (z) { return vals[z]; }) || 'So ' + esc(tVG) + ' = 2(' + esc(tGM) + ').';
    } else cap = 'So ' + Vx + 'G = 2 × G' + M + '.';
    Fr.push({ draw: function () { return chunk(0, C.G) + chunk(1, C.G) + chunk(2, C.H) + segLab(pV, Q.G, Vx + 'G: 2 chunks', C.G) + segLab(Q.G, pM, 'G' + M + ': 1', C.H); },
      cap: Vx + 'G (corner to centroid) is <b>2 chunks</b>; G' + M + ' (centroid to midpoint) is <b>1 chunk</b>. ' + cap + ' <span class="ga-rule">The centroid is ⅔ of the way from each corner: corner part = 2 × midpoint part.</span>' });
    return { g: g, frames: Fr };
  }

  /* ======================= 4. FOLD (equal distances) ======================= */
  function reflect(p, a, b) { var d = unit(sub(b, a)), v = sub(p, a), k = dot(v, d); return [a[0] + 2 * k * d[0] - v[0], a[1] + 2 * k * d[1] - v[1]]; }
  function foldScene(f, pair, q) {
    if (f.grid || !f.P || !f.sl || f.sl.length < 2) return null;
    if (/centroid|circumcenter|incenter|midsegment/i.test(clean(q))) return null;
    var P = f.P, lab = labels(f), keys = f.sl.map(function (s) { return s[0]; }).filter(function (k) { return lab[k]; });
    var mirrors = (f.l || []).concat(f.r || []).map(function (x) { return typeof x === 'string' ? x : x[0]; });
    var hit = null;
    keys.forEach(function (k1, i) { keys.forEach(function (k2, j) {
      if (hit || j <= i) return; var sh = k1.split('').filter(function (c) { return k2.indexOf(c) >= 0; }); if (sh.length !== 1) return;
      var Sx = sh[0], Y = k1.replace(Sx, ''), Z = k2.replace(Sx, '');
      mirrors.forEach(function (m) { if (hit || m.indexOf(Sx) < 0) return; var o = m.replace(Sx, ''); if (!P[o]) return; var r = reflect(P[Y], P[Sx], P[o]); if (same(r, P[Z]) || Math.abs(r[0] - P[Z][0]) + Math.abs(r[1] - P[Z][1]) < 0.02) hit = { S: Sx, Y: Y, Z: Z, k1: k1, k2: k2, m: m }; else {      // feet of perpendiculars (angle bisector): equal if both reflect onto each other's lines
        var rz = reflect(P[Z], P[Sx], P[o]); if (Math.abs(len(P[Sx], P[Y]) - len(P[Sx], P[Z])) < 0.05 && Math.abs(len(rz, P[Y])) < 0.05) hit = { S: Sx, Y: Y, Z: Z, k1: k1, k2: k2, m: m }; } });
      if (!hit) {      // M is the midpoint of YZ with a perpendicular line through it
        var mid = mirrors.filter(function (m) { return m.indexOf(Sx) >= 0; })[0];
        if (mid && same(P[Sx], lerp(P[Y], P[Z], .5))) hit = { S: Sx, Y: Y, Z: Z, k1: k1, k2: k2, m: mid, midpt: 1 };
      }
    }); });
    if (!hit) return null;
    var F = box(f, 1.3), Q = F.Q, g = { W: F.W, H: F.H, A: function () { return null; } }, S = segs(f);
    var o = hit.m.replace(hit.S, ''), mA = Q[hit.S], mB = Q[o], md = unit(sub(mB, mA));
    var angBis = (f.r || []).some(function (r) { return (typeof r === 'string' ? r : r[0]) === hit.m; }) && !hit.midpt;
    var perpBis = !angBis && !hit.midpt;
    g.base = function () {
      var h = ''; S.forEach(function (s) { if (s.length >= 2) for (var i = 0; i + 1 < s.length; i++) h += seg(Q[s.charAt(i)], Q[s.charAt(i + 1)], 3, C.LINE); });
      (f.r || []).forEach(function (r) { r = typeof r === 'string' ? r : r[0]; var a = Q[r.charAt(0)], b = Q[r.charAt(1)]; h += seg(a, along(b, unit(sub(b, a)), 20), 3, C.LINE); });
      h += seg(along(mA, md, -40), along(mB, md, 60), 4, C.P, 1);
      (f.tick || []).forEach(function (t) { h += ticks(Q[t[0].charAt(0)], Q[t[0].charAt(1)], t[1]); });
      return h + names(f, Q);
    };
    var pS = Q[hit.S], pY = Q[hit.Y], pZ = Q[hit.Z], L1 = lab[hit.k1], L2 = lab[hit.k2];
    var two = function () { return seg(pS, pY, 6, C.G) + segLab(pS, pY, L1, C.G) + seg(pS, pZ, 6, C.U) + segLab(pS, pZ, L2, C.U, true); };
    var what = angBis ? 'the angle bisector' : hit.midpt ? 'the line through the midpoint ' + hit.S : 'the perpendicular bisector';
    var Fr = [];
    Fr.push({ draw: two, cap: hit.k1 + ' (' + esc(L1) + ') and ' + hit.k2 + ' (' + esc(L2) + '). The purple line is <b>' + what + '</b>.' });
    Fr.push({ move: 1, dur: 1900, draw: function (t) { var e = ease(t), p = lerp(pY, reflect(pY, mA, mB), e); return two() + seg(pS, p, 7, C.G) + dot0(p, C.G); }, cap: 'Fold the picture along the purple line. Watch ' + hit.k1 + ' flip over…' });
    var rule = angBis ? 'Angle Bisector Theorem: a point on the bisector of an angle is the same distance from both sides.' : hit.midpt ? 'A midpoint cuts a segment into two equal halves.' : 'Perpendicular Bisector Theorem: a point on the perpendicular bisector is the same distance from both endpoints.';
    var cap = 'It lands exactly on ' + hit.k2 + ', so <b>' + hit.k1 + ' = ' + hit.k2 + '</b>.';
    if (hasX(L1) || hasX(L2)) {
      var vals = {}; vals[hit.k1] = vals[rv(hit.k1)] = L1; vals[hit.k2] = vals[rv(hit.k2)] = L2;
      var whole = hit.Y + hit.Z, a1 = lin(L1), a2 = lin(L2); if (a1 && a2) { var bb = a1[1] + a2[1]; vals[whole] = vals[rv(whole)] = '(' + (a1[0] + a2[0]) + 'x' + (bb < 0 ? ' − ' + -bb : bb ? ' + ' + bb : '') + ')'; }
      var ask = asks(q), other = ask && !vals[ask] && ask.length === 2 && ask.indexOf(hit.S) >= 0 ? L1 : null; if (other) vals[ask] = L1;
      var sc = solveCap([L1], [L2], ask, function (z) { return z; }, function (z) { return vals[z]; }); if (sc) cap += ' ' + sc;
    } else if (lin(L1) && !lin(L1)[0]) cap += ' Both are ' + esc(L1) + '.';
    Fr.push({ draw: function () { return two() + seg(pS, pZ, 7, C.S); }, cap: cap + ' <span class="ga-rule">' + rule + '</span>' });
    return { g: g, frames: Fr };
  }

  /* ======================= 5. CIRCLE CENTERS ======================= */
  function circScene(f, pair, q) {
    if (f.grid || !f.P || !f.sl) return null;
    var qt = clean(q), circ = /circumcenter/i.test(qt), inc = /incenter/i.test(qt); if (!circ && !inc) return null;
    var P = f.P, lab = labels(f), cen = circ ? (P.P ? 'P' : null) : (P.I ? 'I' : null); if (!cen) return null;
    var S = segs(f), tri = S.filter(function (s) { return s.length === 4 && s.charAt(0) === s.charAt(3); })[0]; if (!tri) return null;
    var T = tri.slice(0, 3).split(''), rads = S.filter(function (s) { return s.length === 2 && s.indexOf(cen) >= 0 && (inc ? (f.rt || []).some(function (r) { return r.indexOf(s.replace(cen, '')) >= 0; }) : T.indexOf(s.replace(cen, '')) >= 0); });
    var kl = rads.filter(function (s) { return lab[s]; }); if (kl.length < 2) return null;
    var rm = len(P[cen], P[rads[0].replace(cen, '')]), pts = [[P[cen][0] - rm, P[cen][1] - rm], [P[cen][0] + rm, P[cen][1] + rm]]; for (var kk in P) pts.push(P[kk]);
    var F = fit(pts, 0.6, 470, 300), Q = {}; for (kk in P) Q[kk] = F.X(P[kk]); var g = { W: F.W, H: F.H, A: function () { return null; } };
    var r = len(Q[cen], Q[rads[0].replace(cen, '')]);
    g.base = function () { var h = poly(T.map(function (v) { return Q[v]; }), C.LINE, 0, 3); S.forEach(function (s) { if (s.length === 2 && rads.indexOf(s) < 0) h += seg(Q[s.charAt(0)], Q[s.charAt(1)], 2, C.MUTE, 1); }); return h + names(f, Q); };
    var radD = function (hl) { var h = ''; rads.forEach(function (s, i) { var e = Q[s.replace(cen, '')]; h += seg(Q[cen], e, hl ? 5 : 3, hl ? C.G : C.U) + (lab[s] ? segLab(Q[cen], e, lab[s], C.G) : ''); }); return h; };
    var circle = function (t) { var c = Q[cen], a0 = -Math.PI / 2, a1 = a0 + 2 * Math.PI * t, big = t > .5 ? 1 : 0; if (t >= .999) return '<circle cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" r="' + f1(r) + '" fill="none" stroke="' + C.P + '" stroke-width="4"/>'; return '<path d="M' + f1(c[0] + r * Math.cos(a0)) + ' ' + f1(c[1] + r * Math.sin(a0)) + 'A' + f1(r) + ' ' + f1(r) + ' 0 ' + big + ' 1 ' + f1(c[0] + r * Math.cos(a1)) + ' ' + f1(c[1] + r * Math.sin(a1)) + '" fill="none" stroke="' + C.P + '" stroke-width="4"/>'; };
    var Fr = [];
    Fr.push({ draw: function () { return radD(false); }, cap: circ ? '<b>' + cen + '</b> is the circumcenter: where the perpendicular bisectors of the sides meet. The blue segments go from ' + cen + ' to each corner.' : '<b>' + cen + '</b> is the incenter: where the angle bisectors meet. The blue segments go straight (at right angles) from ' + cen + ' to each side.' });
    Fr.push({ move: 1, dur: 2000, draw: function (t) { return radD(false) + circle(t); }, cap: 'Draw a circle centered at ' + cen + '…' });
    var L1 = lab[kl[0]], L2 = lab[kl[1]], cap = circ ? 'It passes through <b>all three corners</b>, so each segment from ' + cen + ' is a radius of the same circle: ' + rads.join(' = ') + '.' : 'It touches <b>all three sides</b> from the inside, so each segment from ' + cen + ' is a radius: ' + rads.join(' = ') + '.';
    if (hasX(L1) || hasX(L2)) { var vals = {}; rads.forEach(function (s) { vals[s] = vals[rv(s)] = L1; }); var sc = solveCap([L1], [L2], asks(q), function (z) { return z; }, function (z) { return vals[z]; }); if (sc) cap += ' ' + sc; }
    Fr.push({ draw: function () { return circle(1) + radD(true); }, cap: cap + ' <span class="ga-rule">' + (circ ? 'The circumcenter is the same distance from all three VERTICES.' : 'The incenter is the same distance from all three SIDES.') + '</span>' });
    return { g: g, frames: Fr };
  }

  /* ======================= 6. ALTITUDE: the right angle ======================= */
  function altScene(f, pair, q) {
    if (f.grid || !f.P || !f.ang || f.ang.length !== 1 || !/altitude/i.test(clean(q))) return null;
    var k = f.ang[0][0], L = clean(f.ang[0][1]); if (!hasX(L)) return null;
    var F = box(f, 1.2), Q = F.Q, Sg = segs(f), g = { W: F.W, H: F.H, A: function () { return null; } };
    g.base = function () { var h = ''; Sg.forEach(function (s) { for (var i = 0; i + 1 < s.length; i++) h += seg(Q[s.charAt(i)], Q[s.charAt(i + 1)], 3, C.LINE); }); return h + names(f, Q); };
    var Dp = Q[k.charAt(1)], u = unit(sub(Q[k.charAt(0)], Dp)), w = unit(sub(Q[k.charAt(2)], Dp)), sq = 20;
    var boxD = function (c) { return '<path d="M' + f1(Dp[0] + u[0] * sq) + ' ' + f1(Dp[1] + u[1] * sq) + 'L' + f1(Dp[0] + u[0] * sq + w[0] * sq) + ' ' + f1(Dp[1] + u[1] * sq + w[1] * sq) + 'L' + f1(Dp[0] + w[0] * sq) + ' ' + f1(Dp[1] + w[1] * sq) + '" fill="none" stroke="' + c + '" stroke-width="4"/>'; };
    var alt = Sg.filter(function (s) { return s.length === 2 && s.indexOf(k.charAt(1)) >= 0; })[0] || k.slice(1);
    var Fr = [], sc = solveCap([L], ['90'], asks(q) || 'x', function (z) { return z; }, function () { return null; });
    Fr.push({ draw: function () { return seg(Q[alt.charAt(0)], Q[alt.charAt(1)], 6, C.G) + label(lerp(Dp, Q[k.charAt(2)], .5), L, C.U, 15); }, cap: '<b>' + alt + '</b> is an <b>altitude</b>: it goes from a corner straight down to the opposite side.' });
    Fr.push({ move: 1, dur: 1200, draw: function (t) { return seg(Q[alt.charAt(0)], Q[alt.charAt(1)], 6, C.G) + (t > .3 ? boxD(C.P) : ''); }, cap: '"Straight down" means it meets the side at a <b>right angle</b>.' });
    Fr.push({ draw: function () { return seg(Q[alt.charAt(0)], Q[alt.charAt(1)], 6, C.G) + boxD(C.S); }, cap: 'So ∠' + k + ' = 90°. ' + (sc || 'Set ' + esc(L) + ' = 90 and solve.') + ' <span class="ga-rule">An altitude is PERPENDICULAR to the side: it makes 90° angles.</span>' });
    return { g: g, frames: Fr };
  }

  GEO.anim.scene(altScene, 1);
  GEO.anim.scene(areaScene, 1);
  GEO.anim.scene(midScene, 1);
  GEO.anim.scene(centScene, 1);
  GEO.anim.scene(circScene, 1);
  GEO.anim.scene(foldScene, 1);
})();

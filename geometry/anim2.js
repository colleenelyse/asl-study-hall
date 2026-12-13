/* asl.cool/geometry — more moving-picture explanations (2026-12-12, Colleen: "Yes, start those").
   Scenes that plug into anim.js (GEO.anim.scene):
   1. ANGLES (1.5, 1.6, 2.5, 2.6): classify one angle against a right angle · angle addition (the parts sweep into the whole)
      · a part of a whole (whole − part) · linear pair (half turn, 180°) · complementary (quarter turn, 90°) · vertical angles (spin)
   2. SEGMENTS (1.2, 1.3, 2.5): length on a number line (a bar grows, units counted) · midpoint on a number line (two walkers meet)
      · segment addition (the pieces drop and line up into the whole) · distance and midpoint on the grid (legs draw in, then
      the slanted side; halfway marks meet at the midpoint)
   3. TRANSFORMATIONS (Unit 4): reads the rule from the question (translate, reflect, rotate, dilate) or works it out from the
      two shapes, then moves the point or shape there step by step with its coordinates showing
   4. CONGRUENT TRIANGLES (5.3 to 5.6): the matching marks light up pair by pair and spell the shortcut (SAS, ASA, ...);
      a real shortcut ends with one triangle sliding (or flipping) exactly onto the other; SSA and AAA explain why they don't work
   Plain ES5. */
(function () {
  if (!window.GEO || !GEO.anim || !GEO.anim.scene) return;
  var H = GEO.anim.H, C = H.C, f1 = H.f1, esc = H.esc, unit = H.unit, sub = H.sub, txt = H.txt, seg = H.seg, along = H.along, isNum = H.isNum, num = H.num;
  var DEG = 180 / Math.PI;
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1]; }
  function angBetween(u, v) { return Math.acos(Math.max(-1, Math.min(1, dot(u, v)))) * DEG; }
  function same(u, v) { return dot(u, v) > 0.999; }
  function opp(u, v) { return dot(u, v) < -0.999; }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clean(s) { return String(s == null ? '' : s).replace(/<[^>]+>/g, '').trim(); }
  function deg(s) { return isNum(s) ? num(s) : null; }
  function isQ(s) { return s === '?' || s === '' || s == null; }
  function fmt(v) { return Math.round(v * 100) / 100; }
  function neg(v) { return v < 0 ? '−' + Math.abs(v) : String(v); }
  function paren(v) { return v < 0 ? '(' + neg(v) + ')' : String(v); }
  function lin(t) {      // '(4x + 8)°' → [4, 8]; '25' → [0, 25]; anything else → null
    t = clean(t).replace(/°/g, '').replace(/−/g, '-').replace(/[()\s]/g, '');
    if (/^-?\d+(\.\d+)?$/.test(t)) return [0, +t];
    var m = t.match(/^(-?\d*\.?\d*)x([+-]\d+(?:\.\d+)?)?$/); if (!m) return null;
    return [m[1] === '' ? 1 : m[1] === '-' ? -1 : +m[1], m[2] ? +m[2] : 0];
  }
  function hasX(t) { return /x/.test(clean(t)); }
  function solveX(L, Rr) {      // sum of L = sum of Rr → x (or null)
    var a = 0, b = 0, ok = true;
    L.forEach(function (t) { var v = lin(t); if (!v) ok = false; else { a += v[0]; b += v[1]; } });
    Rr.forEach(function (t) { var v = lin(t); if (!v) ok = false; else { a -= v[0]; b -= v[1]; } });
    if (!ok || !a) return null; var x = -b / a; return Math.abs(x - Math.round(x * 100) / 100) < 1e-9 ? x : null;
  }
  function plug(t, x) {      // '(4x + 8)°', 16 → '4(16) + 8 = 72'
    var v = lin(t); if (!v) return null; var r = fmt(v[0] * x + v[1]);
    if (!v[0]) return String(r);
    var head = v[0] === 1 ? (x < 0 ? '(' + neg(x) + ')' : String(x)) : (v[0] === -1 ? '−' : neg(v[0])) + '(' + neg(x) + ')';
    return head + (v[1] ? (v[1] < 0 ? ' − ' + -v[1] : ' + ' + v[1]) : '') + ' = ' + neg(r);
  }
  function asks(q) { var t = clean(q).replace(/⁠/g, ''); var m = t.match(/[Ff]ind (?:the value of )?(?:m∠|∠)?\s*([A-Z]{2,3}|x)\b/); return m ? m[1] : null; }
  function given(q) {      // 'm∠ABC = 120°', 'AC = 32' in the question → { ABC: '120°', CBA: '120°', AC: '32', CA: '32' }
    var t = clean(q).replace(/⁠/g, ''), out = {}, re = /(?:m∠|∠)?\b([A-Z]{2,3}) = ([^,;]+?)(?=, |\. |\.$| and |;|$)/g, m;
    while ((m = re.exec(t))) { var v = m[2].trim(); if (!/[A-Z]{2}/.test(v)) { out[m[1]] = v; out[m[1].split('').reverse().join('')] = v; } }
    return out;
  }
  function solveCap(L, Rr, ask, nameOf, valOf) {      // 'Solve: … so x = 16. Then ∠ABD = 4(16) + 8 = 72°.'
    var x = solveX(L, Rr); if (x == null) return null;
    var side = function (arr) { arr = arr.map(clean); return arr.length === 2 && arr[0] === arr[1] ? (/^\d*x$|^\d+$/.test(arr[0].replace(/°/g, '')) ? '2 · ' + arr[0] : '2(' + arr[0].replace(/^\((.*)\)(°?)$/, '$1') + ')') : arr.join(' + '); };
    var c = 'Solve: ' + side(L) + ' = ' + side(Rr) + ', so <b>x = ' + neg(fmt(x)) + '</b>.';
    if (ask && ask !== 'x') { var t = valOf(ask); if (t) { var pz = plug(t, x); if (pz) { var unit2 = nameOf(ask).charAt(0) === '∠' ? '°' : ''; c += ' Then ' + nameOf(ask) + ' = ' + pz.replace(/= ([^=]+)$/, '= <b>$1' + unit2 + '</b>') + '.'; } } }
    return c;
  }
  function dot0(p, c) { return '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="5" fill="' + (c || C.INK) + '"/>'; }
  function label(p, t, c, size, anchor) { return '<text x="' + f1(p[0]) + '" y="' + f1(p[1]) + '" text-anchor="' + (anchor || 'middle') + '" fill="' + (c || C.MUTE) + '" font-size="' + (size || 16) + '" font-weight="800" stroke="' + C.BG + '" stroke-width="5" paint-order="stroke">' + esc(t) + '</text>'; }

  /* fit math points into a box about 480 × 320 pixels (y up) */
  function fit(pts, pad, maxW, maxH) {
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    pts.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
    var sc = Math.min(70, (maxW || 480) / (x1 - x0 || 1), (maxH || 320) / (y1 - y0 || 1));
    return { sc: sc, W: (x1 - x0) * sc, H: (y1 - y0) * sc, X: function (p) { return [(p[0] - x0) * sc, (y1 - p[1]) * sc]; } };
  }

  /* ======================= 1. ANGLES ======================= */
  function angScene(f, pair, q) {
    if (f.grid || f.nl || f.tv || !f.ang || !f.P) return null;
    if (f.s && f.s.some(function (s) { return s.length > 2; })) return null;      // triangles and polygons belong to other scenes
    var ang = f.ang.filter(function (a) { return a[0] && a[0].length === 3; });
    if (!ang.length || ang.length > 3) return null;
    var V = ang[0][0].charAt(1); if (ang.some(function (a) { return a[0].charAt(1) !== V; })) return null;
    var nmz = function (x) { return typeof x === 'string' ? x : x[0]; };
    f = { P: f.P, l: (f.l || []).map(nmz), r: (f.r || []).map(nmz), s: (f.s || []).map(nmz), hide: f.hide, ang: f.ang, rt: f.rt };      // entries can be [name, color]
    var P = f.P, pts = []; for (var k in P) pts.push(P[k]);
    var F = fit(pts, 1.6, 470, 300), Q = {}; for (k in P) Q[k] = F.X(P[k]);
    var hide = f.hide || '';
    var g = { W: F.W, H: F.H };
    g.A = function (key) { return H.A3(Q[key.charAt(1)], Q[key.charAt(0)], Q[key.charAt(2)]); };
    g.base = function () {
      var h = '';
      (f.l || []).forEach(function (l) { var a = Q[l.charAt(0)], b = Q[l.charAt(1)], d = unit(sub(b, a)); h += seg(along(a, d, -30), along(b, d, 30), 3); });
      (f.r || []).forEach(function (r) { var a = Q[r.charAt(0)], b = Q[r.charAt(1)], d = unit(sub(b, a)); h += seg(a, along(b, d, 24), 3); });
      (f.s || []).forEach(function (s) { h += seg(Q[s.charAt(0)], Q[s.charAt(1)], 3); });
      for (var n in Q) if (hide.indexOf(n) < 0) { var o = n === V ? [-0.7, 0.7] : unit(sub(Q[n], Q[V])); h += label([Q[n][0] + o[0] * 18, Q[n][1] + o[1] * 18 + 6], n, C.MUTE, 16); }
      return h;
    };
    g.dots = function () { var h = ''; for (var n in Q) if (hide.indexOf(n) < 0) h += '<circle cx="' + f1(Q[n][0]) + '" cy="' + f1(Q[n][1]) + '" r="3.5" fill="' + C.INK + '"/>'; return h; };
    var nm = function (key) { return '∠' + key; };
    var GV = given(q), ASK = asks(q), wholeK = null, wholeT = null, bis = /bisect/i.test(clean(q));
    var L = ang.map(function (a) { var t = clean(a[1]); return (!t || t === '?') && GV[a[0]] ? GV[a[0]] : t; });
    var Fr = [];
    // ---- one angle: classify it ----
    if (ang.length === 1) {
      var d0 = deg(L[0]); if (d0 == null || !/classif|acute|obtuse|right angle|straight angle|kind of angle|type of angle/i.test(clean(q))) return null;
      var a1 = g.A(ang[0][0]), sh = {}; sh[ang[0][0]] = { t: L[0], c: C.G };
      var perp = H.rotDir(a1.d1, (a1.d1[0] * a1.d2[1] - a1.d1[1] * a1.d2[0] > 0 ? 90 : -90));
      var box = function () { var p = a1.V, s = 22, u = a1.d1, w = perp; return '<path d="M' + f1(p[0] + u[0] * s) + ' ' + f1(p[1] + u[1] * s) + 'L' + f1(p[0] + u[0] * s + w[0] * s) + ' ' + f1(p[1] + u[1] * s + w[1] * s) + 'L' + f1(p[0] + w[0] * s) + ' ' + f1(p[1] + w[1] * s) + '" fill="none" stroke="' + C.P + '" stroke-width="3"/>' + seg(p, along(p, perp, 120), 3, C.P, 1) + label(along(p, perp, 136), '90°', C.P, 15); };
      var cls = d0 < 90 ? 'acute' : d0 === 90 ? 'right' : d0 < 180 ? 'obtuse' : 'straight';
      Fr.push({ show: sh, cap: 'This angle measures <b>' + esc(L[0]) + '</b>. To name its type, compare it with a <b>right angle</b> (90°, the corner of a sheet of paper).' });
      Fr.push({ show: {}, move: 1, dur: 1700, draw: function (t) { var r = 40, a = { V: a1.V, d1: a1.d1, d2: H.rotDir(a1.d1, (a1.d1[0] * a1.d2[1] - a1.d1[1] * a1.d2[0] > 0 ? 1 : -1) * d0 * t) }; return box() + '<path d="' + H.sector(a, r) + '" fill="' + C.G + '" opacity=".5"/>' + seg(a.V, along(a.V, a.d2, 130), 4, C.G) + txt(H.labPos(a, 58), Math.round(d0 * t) + '°', C.G); },
        cap: 'Here is a right angle (purple). Watch the angle open up from 0°…' });
      Fr.push({ show: sh, draw: box, glow: [ang[0][0]], cap: d0 < 90 ? esc(L[0]) + ' is <b>smaller</b> than the right angle.' : d0 === 90 ? esc(L[0]) + ' fits the right angle <b>exactly</b>.' : d0 < 180 ? esc(L[0]) + ' opens <b>wider</b> than the right angle, but it is not a straight line.' : esc(L[0]) + ' is a straight line.' });
      Fr.push({ show: sh, draw: box, cap: 'So it is <b>' + cls + '</b>. <span class="ga-rule">Acute: less than 90° · Right: exactly 90° · Obtuse: between 90° and 180° · Straight: 180°</span>' });
      return { g: g, frames: Fr };
    }
    // ---- two angles at the same vertex ----
    if (ang.length !== 2) return null;
    var k1 = ang[0][0], k2 = ang[1][0], A1 = g.A(k1), A2 = g.A(k2), L1 = L[0], L2 = L[1];
    var u1 = deg(L1), u2 = deg(L2), q1 = isQ(L1) || /^[a-z]°?$/.test(L1), q2 = isQ(L2) || /^[a-z]°?$/.test(L2);
    if (!L1) return null;
    if (q1 && !q2) { var tk = k1; k1 = k2; k2 = tk; var tA = A1; A1 = A2; A2 = tA; var tL = L1; L1 = L2; L2 = tL; var tu = u1; u1 = u2; u2 = tu; q1 = false; q2 = true; }
    if (!L1 && !L2) return null;      // nothing to work with: the plain picture is clearer
    var show = {}; show[k1] = { t: L1 || '', c: C.G }; show[k2] = { t: q2 ? '?' : L2, c: C.U };
    var shared = same(A1.d1, A2.d1) || same(A1.d1, A2.d2) || same(A1.d2, A2.d1) || same(A1.d2, A2.d2);
    var vert = !shared && (opp(A1.d1, A2.d1) || opp(A1.d1, A2.d2)) && (opp(A1.d2, A2.d1) || opp(A1.d2, A2.d2));
    var m1 = angBetween(A1.d1, A1.d2), m2 = angBetween(A2.d1, A2.d2);
    var pw = function (t) { return /^\(.*\)°?$/.test(t) ? ' = ' + esc(t) : ' (' + esc(t) + ')'; };
    Fr.push({ show: show, cap: 'Two angles that share the corner <b>' + V + '</b>: ' + nm(k1) + pw(L1) + ' and ' + nm(k2) + (q2 ? ' (the one to find)' : pw(L2)) + '.' });
    var rule, eq, kind;
    if (vert) {
      kind = 'vert';
      var gh = { k: k1, how: { c: A1.V } };
      Fr.push({ show: show, ghosts: [gh], cap: 'They are <b>vertical angles</b>: across from each other where two lines cross. Watch ' + nm(k1) + ' spin half a turn around the crossing.' });
      Fr.push({ show: show, ghosts: [H.done(gh)], glow: [k2], cap: 'It lands exactly on ' + nm(k2) + '. <b>Vertical angles are equal.</b>' });
      rule = 'Vertical angles are equal.'; eq = 'eq';
    } else if (shared) {
      var sh2 = same(A1.d1, A2.d1) || same(A1.d1, A2.d2) ? A1.d1 : A1.d2, o1 = same(sh2, A1.d1) ? A1.d2 : A1.d1, o2 = same(A2.d1, sh2) ? A2.d2 : A2.d1;
      var outer = angBetween(o1, o2), nested = Math.abs(Math.max(m1, m2) - Math.min(m1, m2) - outer) < 1.5;
      if (nested) {
        kind = 'part';
        var big = m1 > m2 ? k1 : k2, small = big === k1 ? k2 : k1, Lb = big === k1 ? L1 : L2, Ls = big === k1 ? L2 : L1, other = { V: A1.V, d1: o1, d2: o2 };
        Fr.push({ show: show, glow: [big], cap: nm(big) + ' is the <b>whole</b> angle. ' + nm(small) + ' is one <b>part</b> of it.' });
        Fr.push({ show: show, move: 1, draw: function (t) { return '<path d="' + H.sector({ V: other.V, d1: other.d1, d2: H.rotDir(other.d1, (other.d1[0] * other.d2[1] - other.d1[1] * other.d2[0] > 0 ? 1 : -1) * outer * t) }, 46) + '" fill="' + C.H + '" opacity=".45"/>'; }, cap: 'The other part is what is left: the whole minus the part you know.' });
        var vb = deg(Lb), vs = deg(Ls);
        rule = 'Angle Addition Postulate: part + part = whole.';
        Fr.push({ show: show, draw: function () { return '<path d="' + H.sector(other, 46) + '" fill="' + C.H + '" opacity=".45"/>' + txt(H.labPos(other, 70), vb != null && vs != null ? fmt(vb - vs) + '°' : '?', C.H); },
          cap: (vb != null && vs != null ? 'So the other part = ' + vb + '° − ' + vs + '° = <b>' + fmt(vb - vs) + '°</b>.' : 'So part + part = whole. Write that equation and solve it.') + ' <span class="ga-rule">' + rule + '</span>' });
        return { g: g, frames: Fr };
      }
      var total = m1 + m2, H0 = { V: A1.V, o1: o1, o2: o2, mid: sh2 };
      if (Math.abs(total - 180) < 2) {
        kind = 'lin'; eq = 'supp'; rule = 'A linear pair adds to 180°.';
        Fr.push({ show: show, half: H0, cap: 'They sit side by side and their outside sides make one <b>straight line</b>: a <b>linear pair</b>. Together they fill a half turn, <b>180°</b>.' });
      } else if (Math.abs(total - 90) < 2 || (u1 != null && u2 != null && u1 + u2 === 90)) {
        kind = 'comp'; eq = 'comp'; rule = 'Complementary angles add to 90°.';
        Fr.push({ show: show, move: 1, draw: function (t) { var a = { V: A1.V, d1: o1, d2: H.rotDir(o1, (o1[0] * o2[1] - o1[1] * o2[0] > 0 ? 1 : -1) * 90 * t) }; return '<path class="" d="' + H.sector(a, 50) + '" fill="none" stroke="' + C.H + '" stroke-width="5"/>' + (t > .98 ? label(along(A1.V, unit([o1[0] + o2[0], o1[1] + o2[1]]), 78), '90°', C.H, 18) : ''); },
          cap: 'Together they fill a <b>right angle</b>, a quarter turn: <b>90°</b>. Angles that add to 90° are <b>complementary</b>.' });
      } else {
        kind = 'add'; eq = 'add'; rule = 'Angle Addition Postulate: the parts add up to the whole.';
        var rv = function (z) { return z.split('').reverse().join(''); };
        for (var kk in GV) if (kk.length === 3 && kk.charAt(1) === V && kk !== k1 && kk !== k2 && kk !== rv(k1) && kk !== rv(k2)) wholeK = kk;
        wholeT = wholeK ? GV[wholeK] : null;
        if (bis) rule = 'A bisector cuts an angle into two EQUAL parts.';
        Fr.push({ show: show, move: 1, draw: function (t) { var a = { V: A1.V, d1: o1, d2: H.rotDir(o1, (o1[0] * o2[1] - o1[1] * o2[0] > 0 ? 1 : -1) * total * t) }; return '<path d="' + H.sector(a, 54) + '" fill="none" stroke="' + C.H + '" stroke-width="5"/>'; },
          cap: 'They sit side by side, so together they make the <b>whole</b> angle (pink).' });
      }
    } else return null;
    // conclusion
    var cap;
    if (eq === 'eq') cap = u1 != null && q2 ? 'So ' + nm(k2) + ' = <b>' + u1 + '°</b>.' : u1 != null && u2 != null ? 'Both are ' + u1 + '°.' : 'So ' + esc(L1) + ' = ' + esc(L2) + '. Write that equation and solve it.';
    else {
      var tot = eq === 'supp' ? 180 : eq === 'comp' ? 90 : null;
      if (tot != null) cap = u1 != null && q2 ? 'So ' + nm(k2) + ' = ' + tot + '° − ' + u1 + '° = <b>' + (tot - u1) + '°</b>.' : u1 != null && u2 != null ? 'Check: ' + u1 + '° + ' + u2 + '° = ' + (u1 + u2) + '°.' : 'So ' + esc(L1) + ' + ' + esc(L2) + ' = ' + tot + '. Write that equation and solve it.';
      else {
        var w0 = wholeT ? deg(wholeT) : null;
        if (bis && u1 != null && !(u2 != null)) cap = 'The bisector makes two equal parts, so the whole angle = 2 × ' + u1 + '° = <b>' + 2 * u1 + '°</b>.';
        else if (u1 != null && u2 != null) cap = 'So the whole angle = ' + u1 + '° + ' + u2 + '° = <b>' + (u1 + u2) + '°</b>.';
        else if (u1 != null && q2 && w0 != null) cap = 'The whole angle is ' + w0 + '°. So ' + nm(k2) + ' = ' + w0 + '° − ' + u1 + '° = <b>' + (w0 - u1) + '°</b>.';
        else cap = 'So the two parts add up to the whole. Write that equation and solve it.';
      }
    }
    if (hasX(L1) || hasX(L2) || (wholeT && hasX(wholeT))) {
      var Ls = [L1, L2], Rs = eq === 'supp' ? ['180'] : eq === 'comp' ? ['90'] : wholeT ? [wholeT] : null;
      if (eq === 'eq' || bis) { Ls = [L1]; Rs = [L2]; }
      var nameOf = function (a) { return a === 'x' ? 'x' : a.length === 3 ? '∠' + a : a; };
      var rv2 = function (z) { return z.split('').reverse().join(''); }, keyLab = {}; keyLab[k1] = L1; keyLab[k2] = L2; keyLab[rv2(k1)] = L1; keyLab[rv2(k2)] = L2;
      var valOf = function (a) {
        if (keyLab[a]) return keyLab[a]; if (wholeK && (a === wholeK || a === rv2(wholeK))) return wholeT;
        if (a.length === 3 && a.charAt(1) === V) { var v1 = lin(L1), v2 = lin(L2); if (v1 && v2) { var bb = v1[1] + v2[1]; return '(' + (v1[0] + v2[0]) + 'x' + (bb < 0 ? ' − ' + -bb : bb ? ' + ' + bb : '') + ')'; } }
        return null;
      };
      if (!ASK && eq === 'eq' && /measure|angle/i.test(clean(q))) ASK = k1;
      var sc = Rs ? solveCap(Ls, Rs, ASK, nameOf, valOf) : null;
      if (sc && (!ASK || /both|each/i.test(clean(q))) && eq !== 'eq') { var xx2 = solveX(Ls, Rs), p1 = plug(L1, xx2), p2 = plug(L2, xx2); if (p1 && p2) sc += ' Then ' + nm(k1) + ' = ' + p1.replace(/= ([^=]+)$/, '= <b>$1°</b>') + ' and ' + nm(k2) + ' = ' + p2.replace(/= ([^=]+)$/, '= <b>$1°</b>') + '.'; }
      if (sc) cap = sc;
    }
    var end = {}; for (var x in show) end[x] = show[x];
    if (q2 && u1 != null) { var vv = eq === 'eq' ? u1 : eq === 'supp' ? 180 - u1 : eq === 'comp' ? 90 - u1 : null; if (vv != null) end[k2] = { t: vv + '°', c: C.S }; }
    var last = { show: end, glow: [k2], cap: cap + ' <span class="ga-rule">' + rule + '</span>' };
    if (kind === 'lin') last.half = H0;
    if ((kind === 'add' || kind === 'comp') && Fr[1] && Fr[1].draw) last.draw = Fr[1].draw;      // keep the whole angle (pink) showing
    Fr.push(last);
    return { g: g, frames: Fr };
  }

  /* ======================= 2. SEGMENTS ======================= */
  function segScene(f, pair, q) {
    var qt = clean(q).toLowerCase(), mid = /midpoint/.test(qt);
    if (mid && !/find (the )?(coordinate of the )?midpoint/.test(qt)) return null;      // working backward from a midpoint, or midpoint algebra: not this movie
    if (f.nl) return nlScene(f, mid, qt);
    if (f.grid) return gridSeg(f, mid, qt);
    if (!f.sl || !f.P || f.ang) return null;
    // points on one line with labeled pieces (Segment Addition)
    var names = Object.keys(f.P); if (names.length !== 3) return null;
    var P = f.P, base = P[names[0]], dir = unit(sub(P[names[2]], base));
    names.sort(function (a, b) { return dot(sub(P[a], base), dir) - dot(sub(P[b], base), dir); });
    var A = names[0], B = names[1], Cn = names[2], lab = {};
    var GV = given(q); f.sl.forEach(function (s) { var k = s[0], t = clean(s[1]); if (t === '?' || t === '') return; lab[k] = t; lab[k.split('').reverse().join('')] = t; });
    for (var gk in GV) if (gk.length === 2 && lab[gk] == null) lab[gk] = GV[gk];
    var tAB = lab[A + B], tBC = lab[B + Cn], tAC = lab[A + Cn];
    if (tAB == null && tBC == null) return null;
    var F = fit([P[A], P[Cn], [P[A][0], P[A][1] - 3], [P[Cn][0], P[Cn][1] + 1.5]], 0.8, 480, 230), Q = {}; names.forEach(function (n) { Q[n] = F.X(P[n]); });
    var y0 = Q[A][1], yB = y0 + 70;
    var g = { W: F.W, H: F.H, A: function () { return null; } };
    g.base = function () { var h = seg(Q[A], Q[Cn], 3); names.forEach(function (n) { h += dot0(Q[n]) + label([Q[n][0], y0 - 14], n, C.MUTE); }); return h; };
    function bar(x0, x1, y, c, t) { return '<rect x="' + f1(Math.min(x0, x1)) + '" y="' + f1(y - 7) + '" width="' + f1(Math.abs(x1 - x0)) + '" height="14" rx="7" fill="' + c + '" opacity=".85"/>' + (t ? label([(x0 + x1) / 2, y - 14], t, c, 16) : ''); }
    var Fr = [], nA = Q[A][0], nB = Q[B][0], nC = Q[Cn][0];
    var vAB = tAB != null && /^\d+(\.\d+)?$/.test(tAB) ? +tAB : null, vBC = tBC != null && /^\d+(\.\d+)?$/.test(tBC) ? +tBC : null, vAC = tAC != null && /^\d+(\.\d+)?$/.test(tAC) ? +tAC : null;
    Fr.push({ draw: function () { return bar(nA, nB, y0 + 26, C.G, tAB || '?') + bar(nB, nC, y0 + 26, C.U, tBC || '?'); }, cap: B + ' is between ' + A + ' and ' + Cn + '. The two pieces are <b>' + A + B + '</b> (yellow' + (tAB ? ', ' + esc(tAB) : '') + ') and <b>' + B + Cn + '</b> (blue' + (tBC ? ', ' + esc(tBC) : '') + ').' });
    Fr.push({ move: 1, dur: 1400, draw: function (t) { var e = ease(t); return bar(nA, nB, y0 + 26 + (yB - y0 - 26) * e, C.G, tAB || '?') + bar(nB, nC, y0 + 26 + (yB - y0 - 26) * e, C.U, tBC || '?'); }, cap: 'Drop both pieces down: end to end, they make one long bar.' });
    Fr.push({ draw: function () { return bar(nA, nB, yB, C.G, tAB || '?') + bar(nB, nC, yB, C.U, tBC || '?') + '<path d="M' + f1(nA) + ' ' + f1(yB + 22) + 'L' + f1(nA) + ' ' + f1(yB + 30) + 'L' + f1(nC) + ' ' + f1(yB + 30) + 'L' + f1(nC) + ' ' + f1(yB + 22) + '" fill="none" stroke="' + C.H + '" stroke-width="3"/>' + label([(nA + nC) / 2, yB + 52], A + Cn + (tAC ? ' = ' + tAC : ''), C.H, 17); },
      cap: 'The two pieces together are exactly as long as the whole segment <b>' + A + Cn + '</b>.' });
    var cap;
    if (vAB != null && vBC != null) cap = 'So ' + A + Cn + ' = ' + vAB + ' + ' + vBC + ' = <b>' + (vAB + vBC) + '</b>.';
    else if (vAC != null && vAB != null && tBC == null) cap = 'So ' + B + Cn + ' = ' + vAC + ' − ' + vAB + ' = <b>' + (vAC - vAB) + '</b>.';
    else if (vAC != null && vBC != null && tAB == null) cap = 'So ' + A + B + ' = ' + vAC + ' − ' + vBC + ' = <b>' + (vAC - vBC) + '</b>.';
    else {
      cap = 'So ' + esc(tAB || A + B) + ' + ' + esc(tBC || B + Cn) + ' = ' + esc(tAC || A + Cn) + '.';
      var sc = tAB && tBC && tAC ? solveCap([tAB, tBC], [tAC], asks(q), function (a) { return a; }, function (a) { return lab[a]; }) : null;
      cap += sc ? ' ' + sc : ' Write that equation and solve it.';
    }
    Fr.push({ draw: Fr[2].draw, cap: cap + ' <span class="ga-rule">Segment Addition Postulate: part + part = whole.</span>' });
    return { g: g, frames: Fr };
  }
  function nlScene(f, mid, qt) {
    var names = Object.keys(f.P || {}); if (names.length !== 2) return null;
    var a = f.P[names[0]], b = f.P[names[1]]; if (typeof a !== 'number' || typeof b !== 'number') return null;
    var lo = f.nl[0], hi = f.nl[1], W = 480, sc = (W - 40) / (hi - lo), X = function (v) { return 20 + (v - lo) * sc; }, y = 70;
    var L = a < b ? names[0] : names[1], R = L === names[0] ? names[1] : names[0], vL = Math.min(a, b), vR = Math.max(a, b);
    var g = { W: W, H: 140, A: function () { return null; } };
    g.base = function () {
      var h = seg([8, y], [W - 8, y], 3);
      for (var v = lo; v <= hi; v++) h += seg([X(v), y - 7], [X(v), y + 7], 2) + label([X(v), y + 28], neg(v), C.MUTE, 13);
      h += dot0([X(vL), y], C.G) + dot0([X(vR), y], C.U) + label([X(vL), y - 16], L, C.G) + label([X(vR), y - 16], R, C.U);
      return h;
    };
    var Fr = [];
    if (!mid) {
      Fr.push({ cap: L + ' is at <b>' + neg(vL) + '</b> and ' + R + ' is at <b>' + neg(vR) + '</b>. The length ' + L + R + ' is how far apart they are.' });
      Fr.push({ move: 1, dur: Math.min(3200, 400 + (vR - vL) * 260), draw: function (t) { var cur = vL + (vR - vL) * t, n = Math.floor((vR - vL) * t + 1e-6), h = '<rect x="' + f1(X(vL)) + '" y="' + (y - 5) + '" width="' + f1(X(cur) - X(vL)) + '" height="10" rx="5" fill="' + C.H + '" opacity=".8"/>'; for (var i = 1; i <= n; i++) h += label([X(vL + i - 0.5), y - 30], String(i), C.H, 14); return h; },
        cap: 'Count the spaces from ' + L + ' to ' + R + '…' });
      var d = vR - vL;
      Fr.push({ draw: function () { var h = '<rect x="' + f1(X(vL)) + '" y="' + (y - 5) + '" width="' + f1(X(vR) - X(vL)) + '" height="10" rx="5" fill="' + C.H + '" opacity=".8"/>'; for (var i = 1; i <= d; i++) h += label([X(vL + i - 0.5), y - 30], String(i), C.H, 14); return h; },
        cap: L + R + ' = ' + d + '. The quick way: subtract, bigger minus smaller: ' + neg(vR) + ' − ' + paren(vL) + ' = <b>' + d + '</b>. <span class="ga-rule">Length is never negative: subtract and take the absolute value, |a − b|.</span>' });
      return { g: g, frames: Fr };
    }
    var m = (vL + vR) / 2;
    Fr.push({ cap: 'The midpoint is the point exactly halfway between ' + L + ' (' + neg(vL) + ') and ' + R + ' (' + neg(vR) + ').' });
    Fr.push({ move: 1, dur: 1800, draw: function (t) { var p1 = vL + (m - vL) * t, p2 = vR - (vR - m) * t; return dot0([X(p1), y], C.G) + dot0([X(p2), y], C.U) + seg([X(vL), y], [X(p1), y], 5, C.G) + seg([X(vR), y], [X(p2), y], 5, C.U); },
      cap: 'Two walkers start at ' + L + ' and ' + R + ' and walk toward each other at the same speed…' });
    Fr.push({ draw: function () { return seg([X(vL), y], [X(m), y], 5, C.G) + seg([X(vR), y], [X(m), y], 5, C.U) + dot0([X(m), y], C.S) + label([X(m), y - 34], 'M = ' + neg(fmt(m)), C.S, 17); },
      cap: 'They meet in the middle at <b>' + neg(fmt(m)) + '</b>. The quick way: average the two numbers, (' + neg(vL) + ' + ' + paren(vR) + ') ÷ 2 = ' + neg(vL + vR) + ' ÷ 2 = <b>' + neg(fmt(m)) + '</b>. <span class="ga-rule">Midpoint = add the two coordinates, then divide by 2.</span>' });
    return { g: g, frames: Fr };
  }
  function gridDraw(f, extraPts) {
    var gr = f.grid, x0 = gr[0], x1 = gr[1], y0 = gr[2], y1 = gr[3];
    var sc = Math.min(44, 470 / (x1 - x0 + 1), 330 / (y1 - y0 + 1));
    var W = (x1 - x0 + 1) * sc, Hh = (y1 - y0 + 1) * sc;
    var X = function (p) { return [(p[0] - x0 + 0.5) * sc, (y1 - p[1] + 0.5) * sc]; };
    var base = function () {
      var h = '';
      for (var x = x0; x <= x1; x++) h += seg(X([x, y0]), X([x, y1]), 1, '#2c3058');
      for (var y = y0; y <= y1; y++) h += seg(X([x0, y]), X([x1, y]), 1, '#2c3058');
      if (x0 <= 0 && x1 >= 0) h += seg(X([0, y0]), X([0, y1]), 2, '#7a809f');
      if (y0 <= 0 && y1 >= 0) h += seg(X([x0, 0]), X([x1, 0]), 2, '#7a809f');
      return h;
    };
    return { W: W, H: Hh, X: X, base: base, sc: sc };
  }
  function gridSeg(f, mid, qt) {
    var names = Object.keys(f.P || {}).filter(function (n) { return n.charAt(0) !== '_'; }), extra = '';
    if (names.length !== 2 || f.poly) {      // a shape on the grid: only 'Find AC' style questions, one side at a time
      var fm = !mid && qt.match(/^find ([a-z])([a-z])\.?$/); if (!fm) return null;
      var n1 = fm[1].toUpperCase(), n2 = fm[2].toUpperCase(); if (!f.P[n1] || !f.P[n2]) return null;
      (f.poly || []).forEach(function (pl) { var k = pl[0].split(''); k.forEach(function (v, i) { extra += '|' + v + k[(i + 1) % k.length]; }); });
      names = [n1, n2];
    }
    if (!mid && !/find [a-z]{2}\b|distance|length|how long|how far/.test(qt)) return null;
    var A = names[0], B = names[1], a = f.P[A], b = f.P[B], G = gridDraw(f), pa = G.X(a), pb = G.X(b), corner = G.X([b[0], a[1]]);
    var g = { W: G.W, H: G.H, A: function () { return null; } };
    var faint = function () { var h = ''; extra.split('|').forEach(function (e) { if (e.length === 2 && f.P[e.charAt(0)] && f.P[e.charAt(1)]) h += seg(G.X(f.P[e.charAt(0)]), G.X(f.P[e.charAt(1)]), 2, C.MUTE) + label(lerp(G.X(f.P[e.charAt(0)]), G.X(f.P[e.charAt(1)]), 0), e.charAt(0), C.MUTE, 13); }); return h; };
    g.base = function () { return G.base() + faint() + seg(pa, pb, 3, C.LINE) + dot0(pa, C.G) + dot0(pb, C.U) + label([pa[0], pa[1] - 12], A + '(' + neg(a[0]) + ', ' + neg(a[1]) + ')', C.G, 14) + label([pb[0], pb[1] - 12], B + '(' + neg(b[0]) + ', ' + neg(b[1]) + ')', C.U, 14); };
    var dx = b[0] - a[0], dy = b[1] - a[1], Fr = [];
    var legs = function (t1, t2) { var h = ''; var e1 = lerp(pa, corner, Math.min(1, t1)); h += seg(pa, e1, 5, C.H); if (t1 >= 1) h += label([(pa[0] + corner[0]) / 2, pa[1] + (dy >= 0 ? 22 : -10)], 'run ' + Math.abs(dx), C.H, 14); if (t2 > 0) { var e2 = lerp(corner, pb, Math.min(1, t2)); h += seg(corner, e2, 5, C.P); if (t2 >= 1) h += label([corner[0] + (dx >= 0 ? 34 : -34), (corner[1] + pb[1]) / 2], 'rise ' + Math.abs(dy), C.P, 14); } return h; };
    if (!mid) {
      var d2 = dx * dx + dy * dy, d = Math.sqrt(d2), exact = Math.abs(d - Math.round(d)) < 1e-9;
      Fr.push({ cap: 'How long is the slanted segment ' + A + B + '? Turn it into a right triangle.' });
      Fr.push({ move: 1, dur: 1800, draw: function (t) { return legs(t * 2, t * 2 - 1); }, cap: 'Go across, then up: across ' + Math.abs(dx) + ' (' + neg(b[0]) + ' − ' + paren(a[0]) + '), up ' + Math.abs(dy) + ' (' + neg(b[1]) + ' − ' + paren(a[1]) + ').' });
      Fr.push({ draw: function () { return legs(1, 1) + seg(pa, pb, 6, C.S); }, glow: [], cap: A + B + ' is the long side (hypotenuse) of a right triangle with legs ' + Math.abs(dx) + ' and ' + Math.abs(dy) + '.' });
      Fr.push({ draw: function () { return legs(1, 1) + seg(pa, pb, 6, C.S) + label(lerp(pa, pb, .5), exact ? String(Math.round(d)) : '≈ ' + Math.round(d * 10) / 10, C.S, 17); },
        cap: 'So ' + A + B + ' = √(' + Math.abs(dx) + '² + ' + Math.abs(dy) + '²) = √' + d2 + ' = <b>' + (exact ? Math.round(d) : '≈ ' + Math.round(d * 10) / 10) + '</b>. <span class="ga-rule">Distance formula = the Pythagorean Theorem on the grid: d = √(run² + rise²).</span>' });
      return { g: g, frames: Fr };
    }
    var M = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], pm = G.X(M), mx = G.X([M[0], a[1]]), my = G.X([b[0], M[1]]);
    Fr.push({ cap: 'The midpoint of ' + A + B + ' is halfway along it: halfway across and halfway up.' });
    Fr.push({ move: 1, dur: 1800, draw: function (t) { return legs(t * 2, t * 2 - 1); }, cap: 'Draw the run (across ' + Math.abs(dx) + ') and the rise (up ' + Math.abs(dy) + ').' });
    Fr.push({ move: 1, dur: 1400, draw: function (t) { return legs(1, 1) + dot0(mx, C.H) + dot0(my, C.P) + seg(mx, lerp(mx, pm, t), 3, C.H, 1) + seg(my, lerp(my, pm, t), 3, C.P, 1); },
      cap: 'Mark the halfway point of each: x halfway is ' + neg(fmt(M[0])) + ', y halfway is ' + neg(fmt(M[1])) + '. The dashed lines meet on ' + A + B + '.' });
    Fr.push({ draw: function () { return legs(1, 1) + seg(mx, pm, 3, C.H, 1) + seg(my, pm, 3, C.P, 1) + dot0(pm, C.S) + label([pm[0] + 14, pm[1] - 12], 'M(' + neg(fmt(M[0])) + ', ' + neg(fmt(M[1])) + ')', C.S, 16, 'start'); },
      cap: 'M = ((' + neg(a[0]) + ' + ' + paren(b[0]) + ') ÷ 2, (' + neg(a[1]) + ' + ' + paren(b[1]) + ') ÷ 2) = <b>(' + neg(fmt(M[0])) + ', ' + neg(fmt(M[1])) + ')</b>. <span class="ga-rule">Midpoint: average the x\'s, average the y\'s.</span>' });
    return { g: g, frames: Fr };
  }

  /* ======================= 3. TRANSFORMATIONS ======================= */
  function frac(s) { s = String(s).replace(/−/g, '-'); var m = s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/); return m ? +m[1] / +m[2] : parseFloat(s); }
  function parseRule(qt) {
    var t = qt.replace(/−/g, '-').replace(/\s+/g, ' ');
    var m = t.match(/\(x, ?y\) ?→ ?\(x ?([+-]) ?(\d+), ?y ?([+-]) ?(\d+)\)/);
    if (m) return { k: 'tr', dx: (m[1] === '-' ? -1 : 1) * +m[2], dy: (m[3] === '-' ? -1 : 1) * +m[4] };
    m = t.match(/\(x, ?y\) ?→ ?\(x ?([+-]) ?(\d+), ?y\)/); if (m) return { k: 'tr', dx: (m[1] === '-' ? -1 : 1) * +m[2], dy: 0 };
    m = t.match(/\(x, ?y\) ?→ ?\(x, ?y ?([+-]) ?(\d+)\)/); if (m) return { k: 'tr', dx: 0, dy: (m[1] === '-' ? -1 : 1) * +m[2] };
    m = t.match(/⟨ ?(-?\d+), ?(-?\d+) ?⟩/); if (m && /translat|vector/.test(t)) return { k: 'tr', dx: +m[1], dy: +m[2] };
    if (/reflect/.test(t)) {
      if (/x-axis/.test(t)) return { k: 'rx' }; if (/y-axis/.test(t)) return { k: 'ry' };
      if (/y ?= ?-x/.test(t)) return { k: 'rnd' }; if (/y ?= ?x/.test(t)) return { k: 'rd' };
    }
    m = t.match(/rotat\w* .*?(90|180|270)°? ?(counterclockwise|clockwise)?/);
    if (m && /origin/.test(t)) { var a = +m[1]; if (m[2] === 'clockwise') a = 360 - a; return { k: 'rot', a: a % 360 }; }
    m = t.match(/scale factor (?:of )?(\d+(?:\.\d+)?(?: ?\/ ?\d+)?)/);
    if (m && /dilat/.test(t)) return { k: 'dil', s: frac(m[1].replace(/ /g, '')) };
    return null;
  }
  function apply(r, p) {
    var x = p[0], y = p[1];
    switch (r.k) { case 'tr': return [x + r.dx, y + r.dy]; case 'rx': return [x, -y]; case 'ry': return [-x, y]; case 'rd': return [y, x]; case 'rnd': return [-y, -x];
      case 'rot': return r.a === 90 ? [-y, x] : r.a === 180 ? [-x, -y] : [y, -x]; case 'dil': return [x * r.s, y * r.s]; }
    return p;
  }
  function at(r, p, t) {      // where the point is part way through the move
    if (r.k === 'tr') return [p[0] + r.dx * t, p[1] + r.dy * t];
    if (r.k === 'rot') { var a = r.a * t * Math.PI / 180; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; }
    if (r.k === 'dil') { var s = 1 + (r.s - 1) * t; return [p[0] * s, p[1] * s]; }
    return lerp(p, apply(r, p), t);      // reflections: straight across the mirror
  }
  var RULE = { rx: { name: 'Reflect in the x-axis', rule: '(x, y) → (x, −y)', why: 'x stays the same; y flips its sign.' }, ry: { name: 'Reflect in the y-axis', rule: '(x, y) → (−x, y)', why: 'y stays the same; x flips its sign.' },
    rd: { name: 'Reflect in y = x', rule: '(x, y) → (y, x)', why: 'x and y trade places.' }, rnd: { name: 'Reflect in y = −x', rule: '(x, y) → (−y, −x)', why: 'trade places and flip both signs.' } };
  function describe(r) {
    if (r.k === 'tr') return { name: 'Translate', rule: '(x, y) → (' + (r.dx ? 'x ' + (r.dx < 0 ? '− ' + -r.dx : '+ ' + r.dx) : 'x') + ', ' + (r.dy ? 'y ' + (r.dy < 0 ? '− ' + -r.dy : '+ ' + r.dy) : 'y') + ')', why: (r.dx ? Math.abs(r.dx) + (r.dx > 0 ? ' right' : ' left') : 'no left or right') + ', ' + (r.dy ? Math.abs(r.dy) + (r.dy > 0 ? ' up' : ' down') : 'no up or down') + '.' };
    if (RULE[r.k]) return RULE[r.k];
    if (r.k === 'rot') return { name: 'Rotate ' + r.a + '° counterclockwise about the origin', rule: r.a === 90 ? '(x, y) → (−y, x)' : r.a === 180 ? '(x, y) → (−x, −y)' : '(x, y) → (y, −x)', why: r.a === 90 ? 'trade places, then the new x flips its sign.' : r.a === 180 ? 'both signs flip.' : 'trade places, then the new y flips its sign.' };
    if (r.k === 'dil') return { name: 'Dilate by ' + fmt(r.s) + ' from the origin', rule: '(x, y) → (' + fmt(r.s) + 'x, ' + fmt(r.s) + 'y)', why: 'multiply both coordinates by ' + fmt(r.s) + (r.s > 1 ? ' (bigger, farther from the origin).' : ' (smaller, closer to the origin).') };
    return null;
  }
  function infer(pre, img, noSlide) {      // work out the rule from a shape and its image (one lone point: any slide fits, so try the others first)
    var tries = [{ k: 'rx' }, { k: 'ry' }, { k: 'rd' }, { k: 'rnd' }, { k: 'rot', a: 90 }, { k: 'rot', a: 180 }, { k: 'rot', a: 270 }];
    if (pre[0][0]) tries.push({ k: 'dil', s: img[0][0] / pre[0][0] }); else if (pre[0][1]) tries.push({ k: 'dil', s: img[0][1] / pre[0][1] });
    var slide = { k: 'tr', dx: img[0][0] - pre[0][0], dy: img[0][1] - pre[0][1] };
    if (pre.length > 1) tries.unshift(slide); else if (!noSlide) tries.push(slide);
    for (var i = 0; i < tries.length; i++) { var ok = pre.every(function (p, j) { var q = apply(tries[i], p); return Math.abs(q[0] - img[j][0]) < 1e-6 && Math.abs(q[1] - img[j][1]) < 1e-6; }); if (ok) return tries[i]; }
    return null;
  }
  function transScene(f, pair, q) {
    if (!f.grid || !f.P) return null;
    var qt = clean(q), names = Object.keys(f.P).filter(function (n) { return n.charAt(0) !== '_'; }), pre = [], img = [], preN = [], low = qt.toLowerCase();
    var pieces = low.split(/\bthen\b/), rules = pieces.map(parseRule).filter(Boolean);
    if (pieces.length > 1 && rules.length !== pieces.length) rules = [];
    if (rules.length === 1 && /twice|two times/.test(low)) rules = [rules[0], rules[0]];      // a two-step move we can't read fully: no movie
    var r = rules.length ? rules[0] : null;
    var primes = names.filter(function (n) { return /′|'/.test(n); });
    if (primes.length) { primes.forEach(function (pn) { var b = pn.replace(/′|'/g, ''); if (f.P[b]) { pre.push(f.P[b]); img.push(f.P[pn]); preN.push(b); } }); var fits = function (x) { return x && pre.every(function (p, j) { var o = apply(x, p); return Math.abs(o[0] - img[j][0]) < 1e-6 && Math.abs(o[1] - img[j][1]) < 1e-6; }); };
      r = rules.length === 1 && fits(rules[0]) ? rules[0] : pre.length ? infer(pre, img, pre.length === 1 && !/translat|slide/.test(low)) : null; rules = r ? [r] : []; }
    else { if (!r) return null; names.forEach(function (n) { pre.push(f.P[n]); preN.push(n); }); }
    if (!r || !pre.length || pre.length > 4) return null;
    if (rules.length < 2 && /glide|composition|then|double prime/.test(low)) return null;      // the text is about two moves; one alone would mislead
    if (rules.some(function (x) { return !describe(x); })) return null;
    var stages = [pre]; rules.forEach(function (x) { stages.push(stages[stages.length - 1].map(function (p) { return apply(x, p); })); });
    var out = stages[stages.length - 1];
    var G = gridDraw(f), closed = pre.length >= 3;
    var g = { W: G.W, H: G.H, A: function () { return null; } };
    var mirror = function (r) { var gr = f.grid, h = ''; if (r.k === 'rx') h = seg(G.X([gr[0], 0]), G.X([gr[1], 0]), 5, C.P); if (r.k === 'ry') h = seg(G.X([0, gr[2]]), G.X([0, gr[3]]), 5, C.P); var lo = Math.max(gr[0], gr[2]), hi = Math.min(gr[1], gr[3]); if (r.k === 'rd') h = seg(G.X([lo, lo]), G.X([hi, hi]), 4, C.P, 1); if (r.k === 'rnd') { var lo2 = Math.max(gr[0], -gr[3]), hi2 = Math.min(gr[1], -gr[2]); h = seg(G.X([lo2, -lo2]), G.X([hi2, -hi2]), 4, C.P, 1); } if (r.k === 'rot' || r.k === 'dil') h = dot0(G.X([0, 0]), C.P); return h; };
    var shape = function (pts, c, labels, op) {
      var h = '', S = pts.map(G.X);
      if (closed) h += '<path d="M' + S.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z" fill="' + c + '" fill-opacity="' + (op || .25) + '" stroke="' + c + '" stroke-width="3"/>';
      S.forEach(function (p, i) { h += dot0(p, c); if (labels) h += label([p[0] + 8, p[1] - 10], labels[i], c, 14, 'start'); });
      return h;
    };
    var cl = function (p, n) { return n + '(' + neg(fmt(p[0])) + ', ' + neg(fmt(p[1])) + ')'; };
    var primeN = function (k) { return k ? new Array(k + 1).join('′') : ''; };
    var labs = function (pts, k) { return pts.map(function (p, i) { return pre.length === 1 ? cl(p, '') : preN[i] + primeN(k); }); };
    var list = function (pts, k) { return pre.length === 1 ? '<b>' + cl(pts[0], '') + '</b>' : pts.map(function (p, i) { return cl(p, preN[i] + primeN(k)); }).join(', '); };
    g.base = function () { return G.base(); };
    var Fr = [], two = rules.length > 1;
    Fr.push({ draw: function () { return shape(pre, C.U, labs(pre, 0)); }, cap: 'Start: ' + (pre.length === 1 ? 'the point ' : 'shape ' + preN.join('') + ' (blue): ') + list(pre, 0) + '.' + (two ? ' This is <b>two moves</b>, one after the other.' : '') });
    rules.forEach(function (x, si) {
      var D = describe(x), from = stages[si], to = stages[si + 1], kept = si ? function () { return shape(pre, C.U, null, .08); } : function () { return ''; };
      var hint = x.k === 'rx' || x.k === 'ry' || x.k === 'rd' || x.k === 'rnd' ? ' The mirror line is purple.' : x.k === 'rot' || x.k === 'dil' ? ' The origin (purple dot) stays put.' : '';
      Fr.push({ draw: function () { return mirror(x) + kept() + shape(from, si ? C.G : C.U, labs(from, si)); }, cap: (two ? 'Move ' + (si + 1) + ': ' : '') + '<b>' + D.name + '</b>: ' + D.rule + '. In words: ' + D.why + hint });
      Fr.push({ move: 1, dur: x.k === 'tr' ? 1600 : 1800, draw: function (t) {
        var cur = from.map(function (p) { return at(x, p, t); }), h = mirror(x) + kept() + shape(from, si ? C.G : C.U, null, .1);
        if (x.k === 'rot' || x.k === 'dil') cur.forEach(function (p) { h += seg(G.X([0, 0]), G.X(p), 2, C.P, 1); });
        if (x.k === 'tr' && pre.length === 1) h += seg(G.X(from[0]), G.X([from[0][0] + x.dx * t, from[0][1]]), 4, C.H) + (t > 0.01 ? seg(G.X([from[0][0] + x.dx * t, from[0][1]]), G.X(cur[0]), 4, C.H) : '');
        return h + shape(cur, C.G, null, .35);
      }, cap: 'Watch it move.' });
      var last = si === rules.length - 1;
      Fr.push({ draw: function () { var rays = x.k === 'rot' || x.k === 'dil' ? from.map(function (p, j) { return seg(G.X([0, 0]), G.X(p), 2, C.P, 1) + seg(G.X([0, 0]), G.X(to[j]), 2, C.P, 1); }).join('') : ''; return mirror(x) + kept() + rays + shape(from, si ? C.G : C.U, labs(from, si), .1) + shape(to, last ? C.S : C.G, labs(to, si + 1), .35); },
        cap: (two && !last ? 'After move 1: ' : 'The image: ') + (pre.length === 1 ? '(' + neg(fmt(from[0][0])) + ', ' + neg(fmt(from[0][1])) + ') → ' : '') + list(to, si + 1) + '.' + (last ? ' <span class="ga-rule">' + rules.map(function (y) { var d = describe(y); return d.name + ': ' + d.rule; }).join(', then ') + '</span>' : '') });
    });
    return { g: g, frames: Fr };
  }

  /* ======================= 4. CONGRUENT TRIANGLES ======================= */
  function congScene(f, pair, q) {
    if (!f.s || !f.P || f.grid) return null;
    var tris = f.s.filter(function (s) { return s.length >= 3; }), t1, t2;
    if (tris.length >= 2 && tris[0].length === 4 && tris[1].length === 4 && tris[0].charAt(0) === tris[0].charAt(3)) { t1 = tris[0].slice(0, 3).split(''); t2 = tris[1].slice(0, 3).split(''); }
    else if (tris.length >= 2 && tris[0].length === 3 && tris[1].length === 3) {      // two triangles sharing a side: ['BAD', 'BCD', 'BD']
      var a0 = tris[0].split(''), b0 = tris[1].split(''), common = a0.filter(function (x) { return b0.indexOf(x) >= 0; });
      if (common.length !== 2) return null;
      t1 = [common[0], a0.filter(function (x) { return common.indexOf(x) < 0; })[0], common[1]];
      t2 = [common[0], b0.filter(function (x) { return common.indexOf(x) < 0; })[0], common[1]];
    } else return null;
    if (!(f.tick || f.ang)) return null;
    if (/value of x|find x|solve/i.test(clean(q))) return null;
    var P = f.P, pts = []; for (var k in P) pts.push(P[k]);
    var F = fit(pts, 1.2, 500, 280), Q = {}; for (k in P) Q[k] = F.X(P[k]);
    var map = {}; t1.forEach(function (v, i) { map[v] = t2[i]; });
    var sideKey = function (a, b) { return [a, b].sort().join(''); };
    var tick = {}; (f.tick || []).forEach(function (t) { tick[sideKey(t[0].charAt(0), t[0].charAt(1))] = t[1]; });
    var angM = {}; (f.ang || []).forEach(function (a) { angM[a[0].charAt(1) + '|' + sideKey(a[0].charAt(0), a[0].charAt(2))] = a[2] || 1; });
    var rt = {}; (f.rt || []).forEach(function (r) { rt[r.charAt(1)] = 1; });
    var angAt = function (v, tri) { var o = tri.filter(function (x) { return x !== v; }); return angM[v + '|' + sideKey(o[0], o[1])] || (rt[v] ? 'rt' : 0); };
    var parts = [];      // around triangle 1: vertex, side, vertex, side, vertex, side
    for (var i = 0; i < 3; i++) {
      var v = t1[i], w = t1[(i + 1) % 3], mv = map[v], mw = map[w];
      var av = angAt(v, t1), av2 = angAt(mv, t2);
      if (av && av2) parts.push({ t: 'A', v: v, mv: mv, cnt: av, i: 2 * i });
      var sk = sideKey(v, w), sk2 = sideKey(mv, mw), shared = sk === sk2;
      if ((tick[sk] && tick[sk2]) || shared) parts.push({ t: 'S', a: v, b: w, ma: mv, mb: mw, cnt: shared ? 0 : tick[sk], shared: shared, i: 2 * i + 1 });
    }
    if (parts.length < 2) return null;
    var nS = parts.filter(function (p) { return p.t === 'S'; }).length, nA = parts.length - nS, name, valid = true, why = '';
    var touches = function (s, v) { return s.a === v || s.b === v; };
    if (nS === 3) name = 'SSS';
    else if (nS === 2 && nA === 1) {
      var an = parts.filter(function (p) { return p.t === 'A'; })[0], ss = parts.filter(function (p) { return p.t === 'S'; });
      if (touches(ss[0], an.v) && touches(ss[1], an.v)) name = 'SAS';
      else if (an.cnt === 'rt' || rt[an.v]) name = 'HL';
      else { name = 'SSA'; valid = false; why = 'The angle is NOT between the two sides. SSA is not a shortcut: the third side can swing to two different places, making two different triangles.'; }
    } else if (nS === 1 && nA === 2) {
      var s1 = parts.filter(function (p) { return p.t === 'S'; })[0], as = parts.filter(function (p) { return p.t === 'A'; });
      name = touches(s1, as[0].v) && touches(s1, as[1].v) ? 'ASA' : 'AAS';
    } else if (nA === 3 && nS === 0) { name = 'AAA'; valid = false; why = 'AAA is not a shortcut: same angles make the same SHAPE, but one triangle can be bigger (similar, not congruent).'; }
    else if (nS === 2 && nA === 0) { name = 'SS'; valid = false; why = 'Two sides are not enough. We need a third part.'; }
    else if (nS === 1 && nA === 1) { name = 'SA'; valid = false; why = 'Two parts are not enough. We need three.'; }
    else if (nS === 0 && nA === 2) { name = 'AA'; valid = false; why = 'Two matching angles alone do not prove congruence: the triangles could be different sizes.'; }
    else { name = parts.map(function (p) { return p.t; }).join(''); }
    // order the letters the way they sit around the triangle
    parts.sort(function (a, b) { return a.i - b.i; });
    var g = { W: F.W, H: F.H, A: function () { return null; } };
    var tri = function (t, c, w, op) { var S = t.map(function (n) { return Q[n]; }); return '<path d="M' + S.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z" fill="' + (op ? c : 'none') + '" fill-opacity="' + (op || 0) + '" stroke="' + c + '" stroke-width="' + (w || 3) + '" stroke-linejoin="round"/>'; };
    var ticks = function (a, b, n, c) { var h = '', A = Q[a], B = Q[b], m = lerp(A, B, .5), d = unit(sub(B, A)), nn = [-d[1], d[0]]; for (var j = 0; j < n; j++) { var o = (j - (n - 1) / 2) * 7, p = along(m, d, o); h += seg(along(p, nn, -9), along(p, nn, 9), 3, c || C.INK); } return h; };
    var arc = function (v, o1, o2, n, c, r0) { var h = ''; for (var j = 0; j < (n === 'rt' ? 1 : n); j++) { var a = H.A3(Q[v], Q[o1], Q[o2]); h += '<path d="' + H.sector(a, (r0 || 22) + j * 6).replace(/^M[^L]+L/, 'M') + '" fill="none" stroke="' + (c || C.INK) + '" stroke-width="3"/>'; } return h; };
    var others = function (v, t) { return t.filter(function (x) { return x !== v; }); };
    var marks = function (hl) {
      var h = '';
      parts.forEach(function (p, j) {
        var c = hl && hl.indexOf(j) >= 0 ? (p.t === 'S' ? C.G : C.U) : C.MUTE;
        if (p.t === 'S') { if (!p.shared) h += ticks(p.a, p.b, p.cnt, c) + ticks(p.ma, p.mb, p.cnt, c); if (hl && hl.indexOf(j) >= 0) h += seg(Q[p.a], Q[p.b], 6, C.G) + (p.shared ? '' : seg(Q[p.ma], Q[p.mb], 6, C.G)); }
        else { var o = others(p.v, t1), o2 = others(p.mv, t2); h += arc(p.v, o[0], o[1], p.cnt, c) + arc(p.mv, o2[0], o2[1], p.cnt, c); }
      });
      return h;
    };
    var names2 = function () { var h = ''; for (var n in Q) { var cen = [0, 0], tr = t1.indexOf(n) >= 0 ? t1 : t2; tr.forEach(function (x) { cen[0] += Q[x][0] / 3; cen[1] += Q[x][1] / 3; }); var o = unit(sub(Q[n], cen)); h += label([Q[n][0] + o[0] * 16, Q[n][1] + o[1] * 16 + 6], n, C.MUTE, 15); } return h; };
    g.base = function () { return tri(t1, C.LINE) + tri(t2, C.LINE) + names2(); };
    var Fr = [], word = '';
    Fr.push({ draw: function () { return marks(null); }, cap: 'Two triangles: △' + t1.join('') + ' and △' + t2.join('') + '. Matching marks mean matching (congruent) parts. Let\'s find them one at a time.' });
    var lit = [];
    parts.forEach(function (p, j) {
      lit = lit.concat([j]); word += p.t; var L2 = lit.slice(), w2 = word;
      var cap = p.t === 'S' ? (p.shared ? '<b>' + p.a + p.b + '</b> is in BOTH triangles, so it matches itself (Reflexive Property). That is an <b>S</b>.' : '<b>' + p.a + p.b + ' ≅ ' + p.ma + p.mb + '</b> (' + p.cnt + ' tick mark' + (p.cnt > 1 ? 's' : '') + ' each). That is a side: <b>S</b>.')
        : '<b>∠' + p.v + ' ≅ ∠' + p.mv + '</b> (' + (p.cnt === 'rt' ? 'both right angles' : p.cnt + ' arc' + (p.cnt > 1 ? 's' : '') + ' each') + '). That is an angle: <b>A</b>.';
      Fr.push({ draw: function () { return marks(L2) + label([F.W - 12, 26], w2, C.H, 22, 'end'); }, cap: cap });
    });
    var spell = parts.map(function (p) { return p.t; }).join(' ');
    var inc = name === 'SAS' ? ' The angle is <b>between</b> the two sides (the included angle).' : name === 'ASA' ? ' The side is <b>between</b> the two angles (the included side).' : name === 'AAS' ? ' The side is NOT between the two angles, and that is fine for AAS.' : name === 'HL' ? ' Right triangles: the <b>hypotenuse</b> and a <b>leg</b> match.' : '';
    Fr.push({ draw: function () { return marks(parts.map(function (p, j) { return j; })) + label([F.W - 12, 26], name, valid ? C.S : C.H, 22, 'end'); }, cap: 'Read the letters around the triangle: <b>' + spell + '</b> → <b>' + name + '</b>.' + inc });
    if (valid) {
      var s1 = t1.map(function (n) { return P[n]; }), s2 = t2.map(function (n) { return P[n]; });
      var area = function (s) { return (s[1][0] - s[0][0]) * (s[2][1] - s[0][1]) - (s[2][0] - s[0][0]) * (s[1][1] - s[0][1]); };
      var flip = area(s1) * area(s2) < 0;
      Fr.push({ move: 1, dur: 1900, draw: function (t) { var e = ease(t), S = t1.map(function (n, j) { return lerp(Q[n], Q[t2[j]], e); }); return marks(null) + '<path d="M' + S.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z" fill="' + C.G + '" fill-opacity=".35" stroke="' + C.G + '" stroke-width="3"/>'; },
        cap: (flip ? 'Flip' : 'Slide') + ' a copy of △' + t1.join('') + ' onto △' + t2.join('') + '…' });
      Fr.push({ draw: function () { return marks(parts.map(function (p, j) { return j; })) + tri(t2, C.S, 4, .25) + label([F.W - 12, 26], name, C.S, 22, 'end'); },
        cap: 'Every part lands on its match. <b>△' + t1.join('') + ' ≅ △' + t2.join('') + '</b> by <b>' + name + '</b>. <span class="ga-rule">Shortcuts that work: SSS, SAS, ASA, AAS, HL. Not shortcuts: SSA, AAA.</span>' });
    } else Fr.push({ draw: function () { return marks(parts.map(function (p, j) { return j; })) + label([F.W - 12, 26], name + ' ✗', C.H, 22, 'end'); },
      cap: why + ' So there is <b>not enough information</b> to prove the triangles congruent. <span class="ga-rule">Shortcuts that work: SSS, SAS, ASA, AAS, HL. Not shortcuts: SSA, AAA.</span>' });
    return { g: g, frames: Fr };
  }

  GEO.anim.K = { lin: lin, hasX: hasX, solveX: solveX, solveCap: solveCap, plug: plug, given: given, asks: asks, fit: fit, gridDraw: gridDraw, label: label, dot0: dot0, clean: clean, fmt: fmt, neg: neg, paren: paren, lerp: lerp, ease: ease, deg: deg, dot: dot };      // shared with anim3.js
  GEO.anim.scene(transScene);
  GEO.anim.scene(congScene);
  GEO.anim.scene(segScene);
  GEO.anim.scene(angScene);
})();

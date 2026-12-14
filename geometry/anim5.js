/* Moving pictures for the last lessons without any (2026-12-12). Plain ES5. Uses GEO.anim (anim.js), GEO.anim.K (anim2.js), GEO.anim.K4 (anim4.js).
   cpctcScene  (5.7): prove the triangles congruent from the marks, slide one onto the other, then the matching part (CPCTC) carries its value.
   pointScene  (1.1): collinear points, naming a line, opposite rays, intersections, a point off a plane, PQ vs QP.
   assumeScene (2.3): what a diagram lets you assume (collinear, crossing, adjacent) and what it does not (right angles, equal lengths, parallel) without marks.
   Text-only lessons get a pretend figure { tx: lesson, a: right answer } from app.js:
   logicScene  (2.1, 2.2): circle diagrams for if-then statements, converse / inverse / contrapositive, counterexamples, detachment, syllogism; number-pattern hops.
   propScene   (2.4): a balance scale for equation steps; swap, mirror, chain, slide, and arrow pictures for the named properties. */
(function () {
  var A = GEO.anim; if (!A || !A.K || !A.K4) return;
  var H = A.H, K = A.K, K4 = A.K4, C = H.C, f1 = H.f1, esc = H.esc;
  var G = C.G, U = C.U, PK = C.H, S = C.S, PU = C.P, INK = C.INK, MUTE = C.MUTE, LN = C.LINE, BG = C.BG;
  function cl(t) { return K.clean(String(t || '')).replace(/⁠/g, '').replace(/\s+/g, ' ').trim(); }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function L(a, b, c, w, t, dash) { var e = t == null ? b : lerp(a, b, t); return '<line x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(e[0]) + '" y2="' + f1(e[1]) + '" stroke="' + (c || LN) + '" stroke-width="' + (w || 4) + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="9 8"' : '') + '/>'; }
  function T(p, s, c, size, anchor) { return '<text x="' + f1(p[0]) + '" y="' + f1(p[1] + 6) + '" text-anchor="' + (anchor || 'middle') + '" fill="' + (c || INK) + '" font-size="' + (size || 20) + '" font-weight="800" stroke="' + BG + '" stroke-width="5" paint-order="stroke">' + esc(s) + '</text>'; }
  function DOT(p, c, r) { return '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + (r || 6) + '" fill="' + (c || INK) + '"/>'; }
  function RING(p, c, r) { return '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + (r || 13) + '" fill="none" stroke="' + c + '" stroke-width="4"/>'; }
  function CIR(c, r, stroke, fill, op, sw) { return '<circle cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" r="' + f1(r) + '" fill="' + (fill || 'none') + '" fill-opacity="' + (op == null ? 1 : op) + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 4) + '"/>'; }
  function BOX(x, y, w, h, c, op) { return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="12" fill="' + c + '" fill-opacity="' + (op == null ? .25 : op) + '" stroke="' + c + '" stroke-width="3"/>'; }
  function arrowHead(a, b, c) { var d = [b[0] - a[0], b[1] - a[1]], l = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1, u = [d[0] / l, d[1] / l], n = [-u[1], u[0]], p1 = [b[0] - u[0] * 16 + n[0] * 9, b[1] - u[1] * 16 + n[1] * 9], p2 = [b[0] - u[0] * 16 - n[0] * 9, b[1] - u[1] * 16 - n[1] * 9]; return '<polygon points="' + f1(b[0]) + ',' + f1(b[1]) + ' ' + f1(p1[0]) + ',' + f1(p1[1]) + ' ' + f1(p2[0]) + ',' + f1(p2[1]) + '" fill="' + c + '"/>'; }
  function ARROW(a, b, c, w, t) { var e = t == null ? b : lerp(a, b, t); return L(a, e, c, w || 5) + arrowHead(a, e, c); }
  function wrap(s, n) { var w = String(s).split(' '), out = [], cur = ''; w.forEach(function (x) { if ((cur + ' ' + x).trim().length > n && cur) { out.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); }); if (cur) out.push(cur); return out; }
  function TW(p, s, c, size, n) { var ls = wrap(s, n || 26), h = '', lh = (size || 20) * 1.25; ls.forEach(function (x, i) { h += T([p[0], p[1] + (i - (ls.length - 1) / 2) * lh], x, c, size); }); return h; }
  function mv(frames, W, Ht) { return { g: { W: W || 800, H: Ht || 460, base: function () { return ''; } }, frames: frames }; }
  function F(cap, draw, move, dur) { return { cap: cap, draw: draw || function () { return ''; }, move: move ? 1 : 0, dur: dur }; }
  function key(a, b) { return [a, b].sort().join(''); }
  function bold(s) { return '<b>' + esc(cl(s)) + '</b>'; }
  var RULE = function (s) { return ' <span class="ga-rule">' + s + '</span>'; };

  /* ===================== 1. CPCTC (5.7) ===================== */
  function segInfo(f) {
    var E = {}, lines = [];
    (f.s || []).forEach(function (s) {
      s = typeof s === 'string' ? s : s[0]; var ch = s.split(''), closed = ch.length > 2 && ch[0] === ch[ch.length - 1];
      if (closed) ch.pop();
      var straight = !closed && ch.length > 2 && ch.every(function (v) { var a = f.P[ch[0]], b = f.P[ch[ch.length - 1]], p = f.P[v]; if (!a || !b || !p) return false; var dx = b[0] - a[0], dy = b[1] - a[1]; return Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / (Math.sqrt(dx * dx + dy * dy) || 1) < 0.08; });
      if (straight) lines.push(ch);      // 'AED' is a line through E; 'BAD' is a path B → A → D
      for (var i = 0; i < ch.length; i++) for (var j = i + 1; j < ch.length; j++) { if (!straight && j - i !== 1 && !(closed && i === 0 && j === ch.length - 1)) continue; E[key(ch[i], ch[j])] = 1; }
    });
    (f.poly || []).forEach(function (p) { p = typeof p === 'string' ? p : p[0]; var ch = p.split(''); for (var i = 0; i < ch.length; i++) E[key(ch[i], ch[(i + 1) % ch.length])] = 1; });
    return { E: E, lines: lines };
  }
  function allTris(f) {
    var g = segInfo(f), V = Object.keys(f.P || {}).filter(function (k) { return k.charAt(0) !== '_'; }), out = [];
    var on1 = function (a, b, c) { return g.lines.some(function (l) { return l.indexOf(a) >= 0 && l.indexOf(b) >= 0 && l.indexOf(c) >= 0; }); };
    for (var i = 0; i < V.length; i++) for (var j = i + 1; j < V.length; j++) for (var k = j + 1; k < V.length; k++) {
      var a = V[i], b = V[j], c = V[k];
      if (g.E[key(a, b)] && g.E[key(b, c)] && g.E[key(a, c)] && !on1(a, b, c)) out.push([a, b, c]);
    }
    return { tris: out, lines: g.lines };
  }
  function pickPair(f, q) {
    var at = allTris(f), T2 = at.tris, P = f.P, len = function (a, b) { return K4.len(P[a], P[b]); }; if (T2.length < 2) return null;
    var st = /△([A-Z]{3}) ?≅ ?△([A-Z]{3})/.exec(cl(q)), same = function (t, s) { return s.split('').sort().join('') === t.slice().sort().join(''); };
    if (st) { var a = null, b = null; T2.forEach(function (t) { if (same(t, st[1])) a = 1; if (same(t, st[2])) b = 1; }); if (a && b) return { t1: st[1].split(''), t2: st[2].split(''), lines: at.lines }; }
    var best = null;
    for (var i = 0; i < T2.length; i++) for (var j = i + 1; j < T2.length; j++) {
      var t1 = T2[i]; if (T2[j].join('') === t1.join('')) continue;
      K4.perms(T2[j]).forEach(function (p) {
        var per = 0, err = 0; for (var k = 0; k < 3; k++) { var a1 = len(t1[k], t1[(k + 1) % 3]), a2 = len(p[k], p[(k + 1) % 3]); per += a1; err += Math.abs(a1 - a2); }
        if (!best || err / per < best.e) best = { e: err / per, t1: t1, t2: p };
      });
    }
    return best && best.e < 0.06 ? { t1: best.t1, t2: best.t2, lines: at.lines } : null;
  }
  function cpctcScene(f, pair, q) {
    if (!f || f.tx || f.grid || !f.P) return null;
    var qt = cl(q);
    var trig = /CPCTC|pond|how wide|wires|same length|marks prove|conclude about|bisects|Prove: ?(?:[A-Z]{2}|∠[A-Z]{3}) ≅/i.test(qt) || (/Statements/.test(qt) && /△[A-Z]{3} ≅ △[A-Z]{3}/.test(qt) && (function () {      // only a step AFTER the congruence row (earlier steps belong to the 5.3-5.6 movies)
      var sn = /step (\d)/i.exec(qt), rows = String(q).split(/<tr>/).slice(2), ci = -1; rows.forEach(function (r, k) { if (ci < 0 && /△[A-Z]{3} ≅ △/.test(cl(r.split(/<\/td>/)[0]))) ci = k + 1; });
      return /has a mistake/i.test(qt) ? /CPCTC/.test(qt) : !!(sn && ci > 0 && +sn[1] > ci);
    })());
    if (!trig) return null;
    var pp = pickPair(f, q); if (!pp) return null;
    var t1 = pp.t1, t2 = pp.t2, lines = pp.lines;
    var Fx = K4.box(f.P, 1.0), Q = Fx.Q, W = Fx.W, Ht = Fx.H;
    /* equal parts from the marks (and "E is the midpoint of AD" in the givens) */
    var tick = {}; (f.tick || []).forEach(function (t) { tick[key(t[0].charAt(0), t[0].charAt(1))] = 't' + t[1]; });
    var given = qt.split(/Prove|Which|What|Why|How|Find/)[0], mre = /([A-Z]) is the midpoint of ([A-Z]{2})(?: and of ([A-Z]{2}))?/g, mm, mid = 0;
    while ((mm = mre.exec(qt))) { [mm[2], mm[3]].forEach(function (sgm) { if (!sgm) return; mid++; tick[key(sgm.charAt(0), mm[1])] = 'm' + mid; tick[key(mm[1], sgm.charAt(1))] = 'm' + mid; }); }
    var arcN = {}; (f.ang || []).forEach(function (x) { if (x[2]) arcN[x[0].charAt(1) + [x[0].charAt(0), x[0].charAt(2)].sort().join('')] = 'a' + x[2]; });
    (f.rt || []).forEach(function (r) { arcN[r.charAt(1) + [r.charAt(0), r.charAt(2)].sort().join('')] = 'rt'; });
    var angKey = function (t, i) { return t[i] + [t[(i + 1) % 3], t[(i + 2) % 3]].sort().join(''); };
    var collin = function (a, b, c) { return lines.some(function (l) { return l.indexOf(a) >= 0 && l.indexOf(b) >= 0 && l.indexOf(c) >= 0; }); };
    var sides = [], angs = [];
    for (var i = 0; i < 3; i++) {
      var j = (i + 1) % 3, s1 = key(t1[i], t1[j]), s2 = key(t2[i], t2[j]);
      if (s1 === s2) sides.push({ i: i, why: 'shared side' });
      else if (tick[s1] && tick[s1] === tick[s2]) sides.push({ i: i, why: tick[s1].charAt(0) === 'm' ? 'midpoint' : 'tick marks' });
      var k1 = angKey(t1, i), k2 = angKey(t2, i);
      if (arcN[k1] && arcN[k1] === arcN[k2]) angs.push({ i: i, why: arcN[k1] === 'rt' ? 'right angles' : 'arc marks' });
      else if (t1[i] === t2[i] && collin(t1[(i + 1) % 3], t1[i], t2[(i + 1) % 3]) && collin(t1[(i + 2) % 3], t1[i], t2[(i + 2) % 3])) angs.push({ i: i, why: 'vertical angles' });
      else if (t1[i] === t2[i] && k1 === k2) angs.push({ i: i, why: 'shared angle' });
    }
    var sc = null, mt = /\b(SSS|SAS|ASA|AAS|HL)\b/.exec(given + ' ' + (qt.match(/\d\. △[A-Z]{3} ≅ △[A-Z]{3} \d\. (SSS|SAS|ASA|AAS|HL)/) || [''])[0]);
    var has = function (arr, i) { return arr.some(function (x) { return x.i === i; }); };
    if (mt) sc = mt[1];
    else if (sides.length === 3) sc = 'SSS';
    else if (sides.length === 2 && angs.length) { angs.forEach(function (a) { if (has(sides, a.i) && has(sides, (a.i + 2) % 3)) sc = 'SAS'; }); }
    else if (sides.length >= 1 && angs.length >= 2) { var sI = sides[0].i; sc = has(angs, sI) && has(angs, (sI + 1) % 3) ? 'ASA' : 'AAS'; }
    var nm2 = function (t, i) { return t[i] + t[(i + 1) % 3]; }, nmA = function (t, i) { return t[(i + 2) % 3] + t[i] + t[(i + 1) % 3]; };
    var pieces = sides.map(function (s) { return nm2(t1, s.i) + ' ≅ ' + nm2(t2, s.i) + ' (' + s.why + ')'; }).concat(angs.map(function (a) { return '∠' + nmA(t1, a.i) + ' ≅ ∠' + nmA(t2, a.i) + ' (' + a.why + ')'; }));
    if (!pieces.length && !mt) return null;
    var cols = [G, U, PK];
    var marks = function () {
      var h = ''; (f.tick || []).forEach(function (t) { h += K4.ticks(Q[t[0].charAt(0)], Q[t[0].charAt(1)], t[1]); });
      (f.ang || []).forEach(function (x) { var V = Q[x[0].charAt(1)], P1 = Q[x[0].charAt(0)], P2 = Q[x[0].charAt(2)]; if (x[2]) h += K4.arcs(V, P1, P2, x[2]); if (x[1] && x[1] !== '?') { var c = H.A3(V, P1, P2); h += T(H.labPos(c, 44), cl(x[1]), G, 15); } });
      (f.sl || []).forEach(function (s) { var a = Q[s[0].charAt(0)], b = Q[s[0].charAt(1)]; if (a && b && s[1]) { var m = lerp(a, b, .5); h += T([m[0], m[1] - 14], cl(s[1]), G, 15); } });
      return h;
    };
    var allSegs = function () { var h = '', g = segInfo(f); Object.keys(g.E).forEach(function (k) { if (Q[k.charAt(0)] && Q[k.charAt(1)]) h += L(Q[k.charAt(0)], Q[k.charAt(1)], LN, 2.5); }); return h; };
    var names = function () { return K4.nameDots(Q, t1, function () { return K4.cen3(Q, t1); }) + K4.nameDots(Q, t2.filter(function (v) { return t1.indexOf(v) < 0; }), function () { return K4.cen3(Q, t2); }); };
    var base = function () { return K4.poly(t1.map(function (v) { return Q[v]; }), U, .14) + K4.poly(t2.map(function (v) { return Q[v]; }), PU, .1) + allSegs() + marks(); };
    var glowPart = function (p, c, isAng) { if (isAng) { var i = p.i; return K4.wedge(Q[t1[i]], Q[t1[(i + 1) % 3]], Q[t1[(i + 2) % 3]], c, 30, .6) + K4.wedge(Q[t2[i]], Q[t2[(i + 1) % 3]], Q[t2[(i + 2) % 3]], c, 30, .6); } var i2 = p.i, j2 = (i2 + 1) % 3; return L(Q[t1[i2]], Q[t1[j2]], c, 8) + L(Q[t2[i2]], Q[t2[j2]], c, 8); };
    var parts = sides.map(function (s) { return { p: s, a: 0 }; }).concat(angs.map(function (a) { return { p: a, a: 1 }; }));
    var Fr = [];
    Fr.push(F('Step 1: prove the triangles congruent. ' + (pieces.length ? pieces.join(', ') + ' → ' : '') + '<b>△' + t1.join('') + ' ≅ △' + t2.join('') + '</b>' + (sc ? ' by <b>' + sc + '</b>' : '') + '.',
      function (t) { var n = Math.ceil(t * parts.length - 1e-6), h = base(); for (var k = 0; k < n; k++) h += glowPart(parts[k].p, cols[k % 3], parts[k].a); return h + names(); }, 1, 900 * Math.max(1, parts.length)));
    Fr.push(F('Slide △' + t1.join('') + ' onto △' + t2.join('') + ': every part lands on its matching part (' + t1.map(function (v, i) { return v + ' ↔ ' + t2[i]; }).join(', ') + ').',
      function (t) { return base() + K4.poly(K4.morph(Q, t1, t2, t), G, .3, 3) + names(); }, 1, 1900));
    /* step 3: the part CPCTC gives */
    var cap = null, hi = null, Lb = K4.labs(f), gv = {}, gre = /\b([A-Z]{2}) = (\d+(?:\.\d+)?) ?(m|ft|cm|in|yd)?\b/g, gm;
    while ((gm = gre.exec(qt))) { gv[gm[1]] = gm[2] + (gm[3] ? ' ' + gm[3] : ''); gv[gm[1].split('').reverse().join('')] = gv[gm[1]]; }
    for (i = 0; i < 3 && !cap; i++) {      // an equation across matching angles or sides
      var a1 = K4.angAt(f, t1[i], t1), a2 = K4.angAt(f, t2[i], t2);
      if (a1 && a2 && a1.t && a2.t && (K.hasX(a1.t) || K.hasX(a2.t)) && K.lin(a1.t) && K.lin(a2.t)) {
        var vi = i; cap = 'By CPCTC, ∠' + nmA(t1, i) + ' ≅ ∠' + nmA(t2, i) + ', so ' + esc(a1.t) + ' = ' + esc(a2.t) + '. ' + (K.solveCap([a1.t], [a2.t], K.asks(q) || 'x', function (z) { return '∠' + z; }, function (z) { var v = z.length === 3 ? z.charAt(1) : z; return v === t1[vi] ? a1.t : v === t2[vi] ? a2.t : null; }) || '');
        hi = { p: { i: i }, a: 1 };
      }
      var s1n = nm2(t1, i), s2n = nm2(t2, i);
      if (!cap && Lb[s1n] && Lb[s2n] && (K.hasX(Lb[s1n]) || K.hasX(Lb[s2n]))) { cap = 'By CPCTC, ' + s1n + ' ≅ ' + s2n + ', so ' + esc(Lb[s1n]) + ' = ' + esc(Lb[s2n]) + '. ' + (K.solveCap([Lb[s1n]], [Lb[s2n]], 'x', function (z) { return z; }, function () { return null; }) || ''); hi = { p: { i: i }, a: 0 }; }
    }
    var ft = /from ([A-Z]) to ([A-Z])/.exec(qt);
    if (!cap && ft && /how (wide|far|long)/i.test(qt)) {
      for (i = 0; i < 3; i++) { var x1 = nm2(t1, i), x2 = nm2(t2, i), want = key(ft[1], ft[2]);
        if (key(x1.charAt(0), x1.charAt(1)) === want || key(x2.charAt(0), x2.charAt(1)) === want) { var me = key(x1.charAt(0), x1.charAt(1)) === want ? x1 : x2, other = me === x1 ? x2 : x1, val = Lb[other] || gv[other];
          if (val) { cap = 'By CPCTC, ' + ft[1] + ft[2] + ' matches ' + other + ', so <b>' + ft[1] + ft[2] + ' = ' + esc(val) + '</b>.'; hi = { p: { i: i }, a: 0 }; } } }
    }
    var cz = /conclude about ([A-Z])/.exec(qt);
    if (!cap && cz) { for (i = 0; i < 3 && !cap; i++) { var y1 = nm2(t1, i), y2 = nm2(t2, i); if (y1.indexOf(cz[1]) >= 0 && y2.indexOf(cz[1]) >= 0 && y1 !== y2) { var ends = (y1 + y2).replace(new RegExp(cz[1], 'g'), ''); cap = y1 + ' ≅ ' + y2 + ' and ' + cz[1] + ' is on ' + ends + ', so ' + cz[1] + ' cuts ' + ends + ' into two equal parts: ' + cz[1] + ' is the <b>midpoint</b> of ' + ends + '.'; hi = { p: { i: i }, a: 0 }; } } }
    if (!cap) {      // the matching parts nobody marked: those are what CPCTC proves
      var free = [0, 1, 2].filter(function (k) { return !has(sides, k); });
      if (free.length && !/bisects/.test(qt)) { i = free[0]; cap = 'Now the other matching parts are congruent too: <b>' + nm2(t1, i) + ' ≅ ' + nm2(t2, i) + '</b>. That reason is <b>CPCTC</b>.'; hi = { p: { i: i }, a: 0 }; }
      else { var fa = [0, 1, 2].filter(function (k) { return !has(angs, k) && t1[k] === t2[k]; }).concat([0, 1, 2].filter(function (k) { return !has(angs, k); }))[0];
        if (fa != null) { cap = 'Now the other matching parts are congruent too: <b>∠' + nmA(t1, fa) + ' ≅ ∠' + nmA(t2, fa) + '</b> (CPCTC).' + (/bisects/.test(qt) && t1[fa] === t2[fa] ? ' The two equal angles split ∠' + (function () { var u = [0, 1, 2].filter(function (k) { return t1[k] !== t2[k]; })[0]; return t1[u] + t1[fa] + t2[u]; })() + ' in half, so the shared side <b>bisects</b> it.' : ''); hi = { p: { i: fa }, a: 1 }; } }
    }
    if (!cap) return null;
    if (/has a mistake/i.test(qt)) {      // find the CPCTC step that comes before the congruence step
      var rows = [], cong = 99, early = 0; String(q).replace(/<tr>([\s\S]*?)<\/tr>/g, function (z, r) { var td = []; r.replace(/<td[^>]*>([\s\S]*?)<\/td>/g, function (z2, c) { td.push(cl(c)); return z2; }); if (td.length === 2) rows.push(td); return z; });
      rows.forEach(function (r, k) { if (/△[A-Z]{3} ≅ △/.test(r[0]) && cong === 99) cong = k; });
      rows.forEach(function (r, k) { if (!early && /CPCTC/.test(r[1]) && k < cong) early = k + 1; });
      if (!early) return null;
      cap = 'A proof must show the triangles are congruent BEFORE it uses CPCTC. <b>Step ' + early + '</b> uses CPCTC too early, so step ' + early + ' is the mistake. ' + cap.replace(/^Now the other matching parts are/, 'Only after that are the other matching parts');
    }
    Fr.push(F(cap + RULE('CPCTC: Corresponding Parts of Congruent Triangles are Congruent. Use it only AFTER the triangles are proved congruent.'),
      function () { return base() + glowPart(hi.p, PK, hi.a) + names(); }));
    return mv(Fr, W, Ht);
  }

  /* ===================== 2. POINTS, LINES, PLANES (1.1) and DIAGRAM ASSUMPTIONS (2.3) ===================== */
  function geo(f) {
    var Fx = K4.box(f.P, 1.3), Q = Fx.Q, W = Fx.W, Ht = Fx.H, V = Object.keys(f.P).filter(function (k) { return k.charAt(0) !== '_'; });
    var lineNames = (f.l || []).map(function (l) { return typeof l === 'string' ? l : l[0]; });
    var segNames = (f.s || []).map(function (s) { return typeof s === 'string' ? s : s[0]; }).filter(function (s) { return s.length >= 2 && s.charAt(0) !== s.charAt(s.length - 1); });
    var rayNames = (f.r || []).map(function (s) { return typeof s === 'string' ? s : s[0]; });
    var onLine = function (a, b) { var A0 = f.P[a], B0 = f.P[b], d = [B0[0] - A0[0], B0[1] - A0[1]], l = Math.sqrt(d[0] * d[0] + d[1] * d[1]); return V.filter(function (v) { var p = f.P[v], c = Math.abs((p[0] - A0[0]) * d[1] - (p[1] - A0[1]) * d[0]) / l; return c < 0.08; }).sort(function (u, w) { var pu = f.P[u], pw = f.P[w]; return ((pu[0] - A0[0]) * d[0] + (pu[1] - A0[1]) * d[1]) - ((pw[0] - A0[0]) * d[0] + (pw[1] - A0[1]) * d[1]); }); };
    var full = function (a, b, ext) { var A0 = Q[a], B0 = Q[b], d = [B0[0] - A0[0], B0[1] - A0[1]], l = Math.sqrt(d[0] * d[0] + d[1] * d[1]), u = [d[0] / l, d[1] / l], e = ext || 900; return [[A0[0] - u[0] * e, A0[1] - u[1] * e], [B0[0] + u[0] * e, B0[1] + u[1] * e]]; };
    var names = function (list, c) { var h = '', cx = 0, cy = 0; V.forEach(function (v) { cx += Q[v][0]; cy += Q[v][1]; }); cx /= V.length; cy /= V.length; (list || V).forEach(function (v) { var o = [Q[v][0] - cx, Q[v][1] - cy], l = Math.sqrt(o[0] * o[0] + o[1] * o[1]) || 1; o = l < 5 ? [0, -1] : [o[0] / l, o[1] / l]; if (Math.abs(o[1]) < .35) o = [o[0] * .4, -1]; h += DOT(Q[v], c || INK, 5) + T([Q[v][0] + o[0] * 22, Q[v][1] + o[1] * 22], v, c || INK, 18); }); return h; };
    return { Q: Q, W: W, H: Ht, V: V, lines: lineNames, segs: segNames, rays: rayNames, onLine: onLine, full: full, names: names };
  }
  function pointScene(f, pair, q) {
    if (!f || f.tx || f.grid || !f.P) return null;
    var qt = cl(q), g = geo(f), Q = g.Q, Fr = [];
    var drawLines = function (c, w) { var h = ''; g.lines.forEach(function (l) { var e = g.full(l.charAt(0), l.charAt(1)); h += L(e[0], e[1], c || LN, w || 3); }); g.segs.forEach(function (s) { h += L(Q[s.charAt(0)], Q[s.charAt(s.length - 1)], c || LN, w || 3); }); return h; };
    var planePts = Object.keys(f.P).filter(function (k) { return /^_p/.test(k); }).sort().map(function (k) { return Q[k]; });
    var plane = function (op) { return planePts.length > 2 ? '<polygon points="' + planePts.map(function (p) { return f1(p[0]) + ',' + f1(p[1]); }).join(' ') + '" fill="' + U + '" fill-opacity="' + (op == null ? .14 : op) + '" stroke="' + U + '" stroke-width="3"/>' : ''; };
    var m;
    if (/which three points are collinear|three points .*collinear/i.test(qt)) {
      var best = null; g.lines.concat(g.segs).forEach(function (l) { var on = g.onLine(l.charAt(0), l.charAt(l.length - 1)); if (on.length >= 3 && (!best || on.length > best.length)) best = on; });
      if (!best) return null; var off = g.V.filter(function (v) { return best.indexOf(v) < 0; }), e = g.full(best[0], best[best.length - 1], 60);
      var lst = best.slice(0, -1).join(', ') + ', and ' + best[best.length - 1];
      Fr.push(F('Collinear means "on the same line." Look for one straight line through three points.', function () { return plane() + drawLines() + g.names(); }));
      Fr.push(F('Trace the line: it passes through ' + lst + '.', function (t) { var h = plane() + drawLines() + L(e[0], e[1], G, 7, t) + g.names(); best.forEach(function (v, k) { if (t > (k + .5) / best.length) h += RING(Q[v], G); }); return h; }, 1, 1800));
      Fr.push(F('<b>' + lst + '</b> are collinear.' + (off.length ? ' ' + off.join(' and ') + (off.length > 1 ? ' are' : ' is') + ' not on that line.' : ''), function () { var h = plane() + drawLines() + L(e[0], e[1], G, 7) + g.names(); best.forEach(function (v) { h += RING(Q[v], G); }); off.forEach(function (v) { h += RING(Q[v], PK, 16); }); return h; }));
      return mv(Fr, g.W, g.H);
    }
    if ((m = /opposite to ([A-Z])([A-Z])/.exec(qt))) {
      var E0 = m[1], thr = m[2], o = null; if (!f.P[E0] || !f.P[thr]) return null;
      g.V.forEach(function (v) { if (v === E0 || v === thr) return; var a = f.P[E0], b = f.P[thr], p = f.P[v], d = (b[0] - a[0]) * (p[0] - a[0]) + (b[1] - a[1]) * (p[1] - a[1]), c = Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])); if (d < 0 && c < .1) o = v; });
      if (!o) return null; var r1 = g.full(E0, thr, 80)[1], r2 = g.full(E0, o, 80)[1];
      Fr.push(F('Ray ' + E0 + thr + ' starts at ' + E0 + ' and goes through ' + thr + ' forever.', function (t) { return drawLines(MUTE, 2) + ARROW(Q[E0], r1, G, 6, t) + g.names(); }, 1));
      Fr.push(F('The opposite ray starts at the SAME point, ' + E0 + ', and goes the other way, through ' + o + '.', function (t) { return drawLines(MUTE, 2) + ARROW(Q[E0], r1, G, 6) + ARROW(Q[E0], r2, PK, 6, t) + g.names(); }, 1));
      Fr.push(F('So the ray opposite to ' + E0 + thr + ' is <b>' + E0 + o + '</b>. Together the two rays make a line.', function () { return ARROW(Q[E0], r1, G, 6) + ARROW(Q[E0], r2, PK, 6) + g.names() + RING(Q[E0], INK); }));
      return mv(Fr, g.W, g.H);
    }
    if ((m = /same ray/i.exec(qt)) && (m = /([A-Z])([A-Z]) and ([A-Z])([A-Z])/.exec(qt)) && m[1] === m[4] && m[2] === m[3]) {
      var a = m[1], b = m[2], ra = g.full(a, b, 80)[1], rb = g.full(b, a, 80)[1];
      Fr.push(F('Ray ' + a + b + ' starts at ' + a + ' (the first letter) and goes through ' + b + '.', function (t) { return drawLines(MUTE, 2) + ARROW(Q[a], ra, G, 6, t) + g.names(); }, 1));
      Fr.push(F('Ray ' + b + a + ' starts at ' + b + ' and goes through ' + a + ': the other way.', function (t) { return drawLines(MUTE, 2) + ARROW(Q[a], ra, G, 6) + ARROW(Q[b], rb, PK, 6, t) + g.names(); }, 1));
      Fr.push(F('<b>No</b>: different starting points and different directions. The first letter of a ray is always its endpoint.', function () { return ARROW(Q[a], ra, G, 6) + ARROW(Q[b], rb, PK, 6) + g.names(); }));
      return mv(Fr, g.W, g.H);
    }
    if (/correct name for this line|name the line/i.test(qt) && g.lines.length === 1) {
      var on2 = g.onLine(g.lines[0].charAt(0), g.lines[0].charAt(1)), e2 = g.full(on2[0], on2[on2.length - 1], 70);
      Fr.push(F('A line goes on forever in both directions. That is why it has an arrow on each end.', function (t) { var m0 = lerp(Q[on2[0]], Q[on2[on2.length - 1]], .5); return ARROW(m0, lerp(m0, e2[0], 1), G, 5, t) + ARROW(m0, lerp(m0, e2[1], 1), G, 5, t) + g.names(on2); }, 1));
      var pairs = []; for (var i = 0; i < on2.length; i++) for (var j = i + 1; j < on2.length; j++) pairs.push(on2[i] + on2[j], on2[j] + on2[i]);
      Fr.push(F('Name it with ANY two points on it, in either order: ' + pairs.slice(0, 6).join(', ') + '. A name that uses a point not on the line is wrong.', function () { return ARROW(Q[on2[0]], e2[0], G, 5) + ARROW(Q[on2[0]], e2[1], G, 5) + g.names(on2); }));
      return mv(Fr, g.W, g.H);
    }
    if (/intersect|intersection/i.test(qt) && g.lines.length === 2) {
      var X = g.V.filter(function (v) { return g.onLine(g.lines[0].charAt(0), g.lines[0].charAt(1)).indexOf(v) >= 0 && g.onLine(g.lines[1].charAt(0), g.lines[1].charAt(1)).indexOf(v) >= 0; })[0];
      var e3 = g.full(g.lines[0].charAt(0), g.lines[0].charAt(1)), e4 = g.full(g.lines[1].charAt(0), g.lines[1].charAt(1));
      Fr.push(F('Two lines, each going on forever.', function (t) { return L(lerp(e3[0], e3[1], .5 - t / 2), lerp(e3[0], e3[1], .5 + t / 2), G, 5) + L(lerp(e4[0], e4[1], .5 - t / 2), lerp(e4[0], e4[1], .5 + t / 2), U, 5) + g.names(); }, 1));
      Fr.push(F('They cross at exactly one spot.' + (X ? ' The intersection is <b>point ' + X + '</b>.' : ' Two lines meet in <b>a point</b>.') + RULE('Two lines meet in a point. Two planes meet in a line.'), function () { return L(e3[0], e3[1], G, 5) + L(e4[0], e4[1], U, 5) + g.names() + (X ? RING(Q[X], PK, 16) : ''); }));
      return mv(Fr, g.W, g.H);
    }
    if (/NOT in plane/i.test(qt) && planePts.length > 2) {
      var inside = function (p) { var c = false; for (var i2 = 0, j2 = planePts.length - 1; i2 < planePts.length; j2 = i2++) { var a2 = planePts[i2], b2 = planePts[j2]; if ((a2[1] > p[1]) !== (b2[1] > p[1]) && p[0] < (b2[0] - a2[0]) * (p[1] - a2[1]) / (b2[1] - a2[1]) + a2[0]) c = !c; } return c; };
      var outs = g.V.filter(function (v) { return !inside(Q[v]); });
      if (outs.length !== 1) return null;
      Fr.push(F('A plane is a flat surface that goes on forever. Here it is drawn as a slanted rectangle.', function (t) { return plane(.14 + .2 * t) + g.names(); }, 1));
      Fr.push(F('Points drawn inside the plane are in the plane. <b>' + outs[0] + '</b> sits off it, so it is NOT in the plane.', function () { var h = plane() + g.names(); g.V.forEach(function (v) { h += RING(Q[v], v === outs[0] ? PK : G, v === outs[0] ? 17 : 12); }); return h; }));
      return mv(Fr, g.W, g.H);
    }
    return null;
  }
  function assumeScene(f, pair, q) {
    if (!f || f.tx || f.grid || !f.P) return null;
    var qt = cl(q); if (!/assume|supported|conclude/i.test(qt) || /△/.test(qt)) return null;
    var g = geo(f), Q = g.Q, Fr = [], drawAll = function (c) { var h = ''; g.lines.forEach(function (l) { var e = g.full(l.charAt(0), l.charAt(1), 60); h += L(e[0], e[1], c || LN, 3) + arrowHead(e[1], e[0], c || LN) + arrowHead(e[0], e[1], c || LN); }); g.segs.forEach(function (s) { h += L(Q[s.charAt(0)], Q[s.charAt(s.length - 1)], c || LN, 3); }); g.rays.forEach(function (r) { var e = g.full(r.charAt(0), r.charAt(1), 50); h += L(Q[r.charAt(0)], e[1], c || LN, 3) + arrowHead(Q[r.charAt(0)], e[1], c || LN); }); return h; };
    var marks = function () { var h = ''; (f.tick || []).forEach(function (t) { h += K4.ticks(Q[t[0].charAt(0)], Q[t[0].charAt(1)], t[1]); }); (f.rt || []).forEach(function (r) { var V = Q[r.charAt(1)], a = Q[r.charAt(0)], b = Q[r.charAt(2)], u = H.unit(H.sub(a, V)), w = H.unit(H.sub(b, V)), s = 18, p1 = [V[0] + u[0] * s, V[1] + u[1] * s], p2 = [p1[0] + w[0] * s, p1[1] + w[1] * s], p3 = [V[0] + w[0] * s, V[1] + w[1] * s]; h += '<polyline points="' + f1(p1[0]) + ',' + f1(p1[1]) + ' ' + f1(p2[0]) + ',' + f1(p2[1]) + ' ' + f1(p3[0]) + ',' + f1(p3[1]) + '" fill="none" stroke="' + G + '" stroke-width="3"/>'; }); return h; };
    var cross = null; if (g.lines.length === 2) cross = g.V.filter(function (v) { return g.onLine(g.lines[0].charAt(0), g.lines[0].charAt(1)).indexOf(v) >= 0 && g.onLine(g.lines[1].charAt(0), g.lines[1].charAt(1)).indexOf(v) >= 0; })[0];
    var colLine = null; g.lines.concat(g.segs).forEach(function (l) { var on = g.onLine(l.charAt(0), l.charAt(l.length - 1)); if (on.length >= 3 && !colLine) colLine = on; });
    var CAN = 'You CAN assume what the drawing shows for sure: points on a line are collinear, lines that cross intersect, angles side by side are adjacent.';
    var CANT = 'You can NOT assume what only LOOKS true: right angles, equal lengths, or parallel lines, unless a mark or the words say so.';
    var m;
    if (/parallel/i.test(qt) && /no arrow|nothing is given/i.test(qt)) {
      Fr.push(F('The lines look parallel...', function () { return drawAll() + g.names(); }));
      Fr.push(F(CANT, function () { return drawAll() + g.names() + T([g.W / 2, 30], 'parallel? no ▶▶ marks', PK, 20); }));
      Fr.push(F('<b>No</b>: there are no parallel arrows and it is not given.', function () { return drawAll() + g.names() + T([g.W / 2, 30], 'not marked, not given', PK, 20); }));
      return mv(Fr, g.W, g.H);
    }
    if ((m = /Ray ([A-Z])([A-Z]) is between rays ([A-Z])([A-Z]) and ([A-Z])([A-Z])/.exec(qt))) {
      var V0 = m[1], Dd = m[2], a = m[4], c = m[6];
      Fr.push(F('Ray ' + V0 + Dd + ' sits between rays ' + V0 + a + ' and ' + V0 + c + '.', function () { return drawAll() + g.names(); }));
      Fr.push(F('∠' + a + V0 + Dd + ' and ∠' + Dd + V0 + c + ' share the vertex ' + V0 + ' and the ray ' + V0 + Dd + ', with no overlap: they are <b>adjacent angles</b>.', function (t) { return drawAll() + K4.wedge(Q[V0], Q[a], Q[Dd], G, 46, .55 * t) + K4.wedge(Q[V0], Q[Dd], Q[c], U, 46, .55 * t) + g.names(); }, 1));
      Fr.push(F('So you can assume <b>∠' + a + V0 + Dd + ' and ∠' + Dd + V0 + c + ' are adjacent angles</b>. You can NOT assume they are equal: there are no arc marks.', function () { return drawAll() + K4.wedge(Q[V0], Q[a], Q[Dd], G, 46) + K4.wedge(Q[V0], Q[Dd], Q[c], U, 46) + g.names(); }));
      return mv(Fr, g.W, g.H);
    }
    if ((f.tick || []).length || (f.rt || []).length) {
      var out = [];
      (f.rt || []).forEach(function (r) { var l1 = g.segs.concat(g.lines).filter(function (s) { return s.indexOf(r.charAt(0)) >= 0 && s.indexOf(r.charAt(1)) >= 0; })[0], l2 = g.segs.concat(g.lines).filter(function (s) { return s.indexOf(r.charAt(2)) >= 0 && s.indexOf(r.charAt(1)) >= 0; })[0]; if (l1 && l2) out.push('the right-angle mark shows <b>' + l2.charAt(0) + l2.charAt(l2.length - 1) + ' ⊥ ' + l1.charAt(0) + l1.charAt(l1.length - 1) + '</b>'); });
      var tk = (f.tick || []).filter(function (t) { return t[1] === 1; });
      if (tk.length === 2) { var s1 = tk[0][0], s2 = tk[1][0], com = s1.split('').filter(function (x) { return s2.indexOf(x) >= 0; })[0]; if (com) { var ends = (s1 + s2).replace(new RegExp(com, 'g'), ''); if (colLine && colLine.indexOf(ends.charAt(0)) >= 0 && colLine.indexOf(ends.charAt(1)) >= 0) out.push('the tick marks show ' + s1 + ' ≅ ' + s2 + ', so <b>' + com + ' is the midpoint of ' + ends.split('').sort().join('') + '</b>'); else out.push('the tick marks show <b>' + s1 + ' ≅ ' + s2 + '</b>'); } }
      if (!out.length) return null;
      Fr.push(F(CAN + ' ' + CANT, function () { return drawAll() + g.names(); }));
      Fr.push(F('Read the marks: ' + out.join('; ') + '.', function (t) { return drawAll() + (t > .2 ? marks() : '') + g.names(); }, 1));
      return mv(Fr, g.W, g.H);
    }
    if (cross && colLine) {
      var l0 = colLine, ask = /⊥|perpendicular|right angle/i.test(qt), lp = /linear pair/i.test(qt);
      Fr.push(F(CAN, function (t) { var e = g.full(l0[0], l0[l0.length - 1], 40); return drawAll() + L(e[0], e[1], G, 7, t) + g.names() + (t > .9 ? RING(Q[cross], G, 15) : ''); }, 1, 1700));
      Fr.push(F(CANT, function () { return drawAll() + g.names() + T([Q[cross][0] + 36, Q[cross][1] - 30], '90°?', PK, 22); }));
      var fin = ask || lp ? (ask ? 'There is no right-angle mark, so you can <b>NOT</b> assume the lines are perpendicular. ' : '') + (lp ? 'The two angles share a side and their outer sides make a straight line, so they <b>are a linear pair</b>.' : '') :
        'You can assume <b>points ' + l0.slice(0, -1).join(', ') + ', and ' + l0[l0.length - 1] + ' are collinear</b>' + (/collinear/i.test(qt) ? '.' : ', and that the lines intersect at ' + cross + '.');
      Fr.push(F(fin, function () { var e = g.full(l0[0], l0[l0.length - 1], 40); return drawAll() + L(e[0], e[1], G, 7) + g.names() + RING(Q[cross], G, 15); }));
      return mv(Fr, g.W, g.H);
    }
    return null;
  }

  /* ===================== 3. IF-THEN LOGIC and PATTERNS (2.1, 2.2) ===================== */
  function ifThen(s) { var m = /If (.+?), then (.+?)[.?]?$/.exec(s.replace(/[“”"]/g, '').trim()); return m ? [m[1], m[2]] : null; }
  function quotes(qt) { var out = [], re = /“([^”]+)”/g, m; while ((m = re.exec(qt))) out.push(m[1]); return out; }
  function euler(p, q, opts) {      // q (big circle) holds p (small circle) unless opts.apart
    opts = opts || {}; var h = '';
    if (opts.apart) { h += CIR([320, 285], 125, G, G, .14) + CIR([480, 285], 125, U, U, .14) + TW([270, 285], p, G, 17, 14) + TW([530, 285], q, U, 17, 14); }
    else { h += CIR([400, 285], 165, U, U, .12) + CIR([360, 310], 82, G, G, .22) + TW([400, 160], q, U, 17, 30) + TW([360, 310], p, G, 16, 14); }
    return h;
  }
  function stmt(p, q, y, cp, cq) { return TW([400, y || 40], 'IF ' + p + ',', cp || G, 20, 60) + TW([400, (y || 40) + 34 + (wrap('IF ' + p, 60).length - 1) * 12], 'THEN ' + q + '.', cq || U, 20, 60); }
  function logicScene(f, pair, q) {
    if (!f || !f.tx || (f.tx !== '2.1' && f.tx !== '2.2')) return null;
    var qt = cl(q), a = cl(f.a || ''), Q = quotes(qt), st = Q.length ? ifThen(Q[0]) : ifThen(qt), Fr = [];
    var dotDrop = function (lab, to, t) { var p = lerp([640, 70], to, t); return DOT(p, PK, 11) + T([p[0], p[1] + 28], lab, PK, 17); };
    /* number patterns */
    var pm = /pattern\??\s*((?:-?\d+(?:\.\d+)?,\s*){2,}-?\d+(?:\.\d+)?)/.exec(qt) || /next (?:two )?numbers?: ((?:-?\d+(?:\.\d+)?,\s*){2,}-?\d+(?:\.\d+)?)/.exec(qt);
    if (pm) {
      var nums = pm[1].split(/,\s*/).map(Number), d = nums.map(function (v, i) { return i ? v - nums[i - 1] : null; }).slice(1), r = nums.map(function (v, i) { return i ? v / nums[i - 1] : null; }).slice(1);
      var add = d.every(function (x) { return x === d[0]; }), mul = !add && r.every(function (x) { return x === r[0]; });
      if (!add && !mul) return null;
      var two = /next two/i.test(qt), nxt = [nums[nums.length - 1]]; for (var k = 0; k < (two ? 2 : 1); k++) nxt.push(add ? nxt[nxt.length - 1] + d[0] : nxt[nxt.length - 1] * r[0]);
      nxt.shift(); var all = nums.concat(nxt), n = all.length, xs = function (i) { return 80 + i * (640 / (n - 1)); }, lab = add ? (d[0] < 0 ? '− ' + -d[0] : '+ ' + d[0]) : '× ' + r[0];
      var draw = function (shown, hops) { var h = ''; for (var i = 0; i < shown; i++) h += CIR([xs(i), 300], 30, i >= nums.length ? PK : U, i >= nums.length ? PK : U, .2, 3) + T([xs(i), 300], String(all[i]), INK, 20); for (i = 0; i < hops; i++) { var x0 = xs(i), x1 = xs(i + 1); h += '<path d="M' + f1(x0 + 10) + ' 268 Q ' + f1((x0 + x1) / 2) + ' 190 ' + f1(x1 - 10) + ' 268" fill="none" stroke="' + G + '" stroke-width="4"/>' + T([(x0 + x1) / 2, 196], lab, G, 18); } return h; };
      Fr.push(F('Look at how each number changes to get the next one.', function (t) { return draw(nums.length, Math.round(t * (nums.length - 1))); }, 1, 1800));
      Fr.push(F('Every step is the same: <b>' + lab + '</b>. Keep the pattern going: ' + nxt.map(function (v) { return '<b>' + v + '</b>'; }).join(', ') + '.' + RULE('Finding a pattern from examples is inductive reasoning.'), function (t) { return draw(nums.length + Math.ceil(t * nxt.length - 1e-6), nums.length - 1 + Math.ceil(t * nxt.length - 1e-6)); }, 1, 1500));
      return mv(Fr);
    }
    var kind = /converse/i.test(qt) ? 'conv' : /contrapositive|~q → ~p|must also be true/i.test(qt) ? 'contra' : /inverse/i.test(qt) ? 'inv' : /counterexample|shows the conjecture is false/i.test(qt) ? 'ce' : /biconditional/i.test(qt) ? 'bi' : /false only when/i.test(qt) ? 'fo' : /hypothesis|conclusion of/i.test(qt) ? 'hc' : /if-then/i.test(qt) ? 'rw' : /Syllogism/i.test(qt) && Q.length >= 2 ? 'syl' : /kind of reasoning/i.test(qt) ? 'kind' : (/conclude|So |What can you/i.test(qt) && st) ? 'det' : null;
    if (!kind) return null;
    var p = st ? st[0] : 'p', qq = st ? st[1] : 'q';
    if (kind === 'hc') {
      if (!st) return null;
      Fr.push(F('Every if-then statement has two parts.', function () { return stmt(p, qq, 150, INK, INK); }));
      Fr.push(F('The <b>hypothesis</b> is the part after “if”: ' + esc(p) + '.', function (t) { return stmt(p, qq, 150, G, INK) + BOX(60, 112, 680, 54, G, .12 * t) + T([400, 240], 'hypothesis', G, 22); }, 1));
      Fr.push(F('The <b>conclusion</b> is the part after “then”: ' + esc(qq) + '. So the ' + (/hypothesis/i.test(qt) ? 'hypothesis is “<b>' + esc(p) + '</b>.”' : 'conclusion is “<b>' + esc(qq) + '</b>.”'), function () { return stmt(p, qq, 150, G, U) + T([400, 300], 'hypothesis → conclusion', INK, 22); }));
      return mv(Fr);
    }
    if (kind === 'rw') {
      var am = /“All (.+?) are (.+?)\.?”/.exec(qt), pi = am ? am[1] : 'p', qi = am ? am[2] : 'q';
      Fr.push(F('“All ' + esc(pi) + ' are ' + esc(qi) + '” means the group of ' + esc(pi) + ' sits completely inside the group of things that are ' + esc(qi) + '.', function (t) { return euler(pi, qi) + (t < 1 ? '' : ''); }));
      Fr.push(F('The inside group becomes the hypothesis (if), the outside group the conclusion (then): <b>' + esc(a) + '</b>', function () { return euler(pi, qi) + T([400, 40], 'inside → if,  outside → then', INK, 20); }));
      return mv(Fr);
    }
    if (kind === 'conv' || kind === 'inv' || kind === 'contra') {
      var sym = !st && /~q → ~p|p → q/.test(qt), P0 = st ? p : 'p', Q0 = st ? qq : 'q';
      var rule = kind === 'conv' ? 'Converse: SWITCH the two parts.' : kind === 'inv' ? 'Inverse: put NOT in front of both parts.' : 'Contrapositive: SWITCH the parts AND put NOT in front of both.';
      Fr.push(F('Start with the statement: if ' + esc(P0) + ', then ' + esc(Q0) + '. In the picture, everything that makes the hypothesis true sits inside the conclusion\'s circle.', function () { return euler(P0, Q0); }));
      Fr.push(F(rule, function (t) {
        var sw = kind !== 'inv' ? t : 0, nt = kind !== 'conv' ? t : 0, yA = 50 + 60 * sw, yB = 110 - 60 * sw, h = euler(P0, Q0, {}).replace(/^/, '');
        h = TW([400, yA], (nt > .5 ? 'NOT ' : '') + P0, G, 19, 56) + TW([400, yB], (nt > .5 ? 'NOT ' : '') + Q0, U, 19, 56) + T([90, 50], 'IF', INK, 20) + T([90, 110], 'THEN', INK, 20);
        return h + CIR([400, 330], 110, U, U, .1) + CIR([380, 345], 52, G, G, .2);
      }, 1, 1800));
      var note = kind === 'contra' ? 'Anything OUTSIDE the big circle is outside the small one too, so the contrapositive is true whenever the statement is.' : 'Something can be inside the big circle but outside the small one, so the ' + (kind === 'conv' ? 'converse' : 'inverse') + ' can be false even when the statement is true.';
      var nm = kind === 'conv' ? 'converse' : kind === 'inv' ? 'inverse' : 'contrapositive';
      Fr.push(F((!a ? '' : /^If /.test(a) ? 'The ' + nm + ': <b>' + esc(a) + '</b> ' : 'So: <b>' + esc(a.replace(/\.$/, '')) + '</b>. ') + note, function () { return euler(P0, Q0) + (kind === 'contra' ? DOT([700, 420], PK, 11) + T([700, 395], 'outside both', PK, 16) : DOT([480, 210], PK, 11) + T([480, 186], 'in the big, not the small', PK, 16)); }));
      return mv(Fr);
    }
    if (kind === 'ce' || kind === 'fo') {
      var cp = st ? p : (/“(.+?)”/.exec(qt) || [0, 'the hypothesis'])[1], cq = st ? qq : 'the conclusion', lab = a.split(/[;(,]/)[0].slice(0, 26);
      Fr.push(F(kind === 'ce' ? 'A counterexample is ONE case that breaks the statement.' : 'When can an if-then statement be false?', function () { return euler(cp, cq, { apart: true }); }));
      Fr.push(F('It must make the hypothesis TRUE (inside the left circle) and the conclusion FALSE (outside the right circle).', function (t) { return euler(cp, cq, { apart: true }) + dotDrop(kind === 'ce' ? lab : '', [250, 372], t); }, 1, 1600));
      Fr.push(F((kind === 'ce' ? 'That case is <b>' + esc(a) + '</b>.' : 'Only when <b>' + esc(a) + '</b>.') + RULE('One counterexample is enough to prove a statement false.'), function () { return euler(cp, cq, { apart: true }) + dotDrop(kind === 'ce' ? lab : '', [250, 372], 1); }));
      return mv(Fr);
    }
    if (kind === 'bi') {
      var no = /^No/.test(a), bs = no ? (Q.length ? ifThen(Q[0]) : null) : ifThen(a); if (!bs) return null;
      if (no) {
        Fr.push(F('A biconditional (“if and only if”) needs the statement AND its converse to be true.', function () { return stmt(bs[0], bs[1], 120); }));
        Fr.push(F('Check forward: if ' + esc(bs[0]) + ', then ' + esc(bs[1]) + '. True.', function (t) { return stmt(bs[0], bs[1], 120) + ARROW([250, 300], [550, 300], G, 6, t) + T([400, 340], 'true', G); }, 1));
        Fr.push(F('Check backward (the converse): if ' + esc(bs[1]) + ', then ' + esc(bs[0]) + '. That one fails, so: <b>' + esc(a) + '</b>', function (t) { return stmt(bs[0], bs[1], 120) + ARROW([250, 300], [550, 300], G, 6) + ARROW([550, 370], [250, 370], PK, 6, t) + (t > .8 ? T([400, 420], '✗ false backward', PK) : ''); }, 1));
        return mv(Fr);
      }
      Fr.push(F('A biconditional (“if and only if”) needs the statement AND its converse to be true.', function () { return stmt(bs[0], bs[1], 120) ; }));
      Fr.push(F('Check forward: if ' + esc(bs[0]) + ', then ' + esc(bs[1]) + '. True.', function (t) { return stmt(bs[0], bs[1], 120) + ARROW([250, 300], [550, 300], G, 6, t) + T([400, 340], 'true', G); }, 1));
      Fr.push(F('Check backward (the converse): if ' + esc(bs[1]) + ', then ' + esc(bs[0]) + '. Also true, so “<b>' + esc(a.replace(/\.$/, '')) + '</b>” can be a true biconditional.', function (t) { return stmt(bs[0], bs[1], 120) + ARROW([250, 300], [550, 300], G, 6) + ARROW([550, 360], [250, 360], U, 6, t) + T([400, 410], 'true both ways ↔', U); }, 1));
      return mv(Fr);
    }
    if (kind === 'syl') {
      var s1 = ifThen(Q[0]), s2 = ifThen(Q[1]); if (!s1 || !s2) return null;
      var circ = function (n) { return (n > 2 ? CIR([400, 270], 180, PU, PU, .1) + TW([400, 120], s2[1], PU, 16, 34) : '') + (n > 1 ? CIR([380, 290], 115, U, U, .14) + TW([380, 210], s1[1], U, 15, 22) : '') + CIR([360, 320], 55, G, G, .25) + TW([360, 320], s1[0], G, 14, 12); };
      Fr.push(F('First statement: if ' + esc(s1[0]) + ', then ' + esc(s1[1]) + '.', function () { return circ(2); }));
      Fr.push(F('Second statement starts where the first one ends: if ' + esc(s2[0]) + ', then ' + esc(s2[1]) + '.', function (t) { return circ(t > .3 ? 3 : 2); }, 1));
      Fr.push(F('The circles nest, so jump from the first “if” to the last “then”: <b>' + esc(a) + '</b>' + RULE('Law of Syllogism: if p → q and q → r, then p → r.'), function () { return circ(3); }));
      return mv(Fr);
    }
    if (kind === 'kind') {
      if (/Inductive/i.test(a)) {
        Fr.push(F('Inductive reasoning looks at examples and guesses a pattern.', function (t) { var h = ''; ['Mon', 'Tue', 'Wed'].forEach(function (d, i) { if (t > i / 3) h += BOX(110 + i * 150, 200, 120, 80, U) + T([170 + i * 150, 240], d, INK, 22); }); return h; }, 1, 1600));
        Fr.push(F('A few examples, then a guess about the next one: that is <b>' + esc(a) + '</b>. The guess might be wrong!', function () { var h = ''; ['Mon', 'Tue', 'Wed'].forEach(function (d, i) { h += BOX(110 + i * 150, 200, 120, 80, U) + T([170 + i * 150, 240], d, INK, 22); }); return h + BOX(560, 200, 120, 80, PK) + T([620, 240], 'Thu?', PK, 22); }));
        return mv(Fr);
      }
      kind = 'det';
    }
    if (kind === 'det') {
      var rs = st || (Q.length ? ifThen(Q[0]) : null); if (!rs) return null;
      var after = qt.split('”').slice(1).join('”'), subj = ((/m∠[A-Z0-9] = \d+°/.exec(after) || /∠\d and ∠\d/.exec(after) || /∠[A-Z0-9](?= is)/.exec(after) || /Figure [A-Z]/.exec(after) || /\b(?!You\b|What\b|Which\b|True\b|So\b|Is\b|Can\b|Use\b)[A-Z][a-z]+\b/.exec(after) || ['it'])[0]), nothing = /^Nothing/i.test(a);
      Fr.push(F('The rule: if ' + esc(rs[0]) + ', then ' + esc(rs[1]) + '. Everything in the small circle is also in the big one.', function () { return euler(rs[0], rs[1]); }));
      Fr.push(F(nothing ? 'Check ' + esc(subj) + ' against the rule: only the THEN part matches. That puts it in the big circle, but maybe not in the small one.' : 'Check ' + esc(subj) + ' against the rule: the IF part matches. That puts it in the small circle.', function (t) { return euler(rs[0], rs[1]) + dotDrop(subj, nothing ? [500, 230] : [340, 368], t); }, 1, 1600));
      Fr.push(F(nothing ? '<b>' + esc(a) + '</b> Matching the conclusion does not prove the hypothesis.' : 'Inside the small circle means inside the big one: <b>' + esc(a) + '</b>' + RULE('Law of Detachment: if p → q is true and p is true, then q is true.'), function () { return euler(rs[0], rs[1]) + dotDrop(subj, nothing ? [500, 230] : [340, 368], 1); }));
      return mv(Fr);
    }
    return null;
  }

  /* ===================== 4. PROPERTIES and EQUATION STEPS (2.4) ===================== */
  function scale(lt, rt, tilt) {
    var y = 240 + (tilt || 0), h = '<polygon points="400,250 370,320 430,320" fill="' + LN + '"/>' + L([170, 240 - (tilt || 0)], [630, y], LN, 6);
    return h + L([170, 240 - (tilt || 0)], [170, 190 - (tilt || 0)], LN, 3) + L([630, y], [630, y - 50], LN, 3) + BOX(70, 120 - (tilt || 0), 200, 70, G, .18) + BOX(530, y - 120, 200, 70, U, .18) + T([170, 155 - (tilt || 0)], lt, INK, 24) + T([630, y - 85], rt, INK, 24);
  }
  function propScene(f, pair, q) {
    if (!f || f.tx !== '2.4') return null;
    var raw = String(q || ''), qt = cl(q), a = cl(f.a || ''), Fr = [], m;
    if ((m = /([^?]+?) = ([^,]+?), so x = (-?−?\d+(?:\.\d+)?)/.exec(qt.replace(/.*\?/, '')))) {
      var lt = m[1].trim(), rt = m[2].trim(), x = m[3], op = null, amt = '';
      var lv = K.lin(lt.replace(/÷/g, '/'));
      if (/Addition/.test(a)) { amt = (/− ?(\d+)/.exec(lt) || [0, ''])[1]; op = '+ ' + amt; }
      else if (/Subtraction/.test(a)) { amt = (/\+ ?(\d+)/.exec(lt) || [0, ''])[1]; op = '− ' + amt; }
      else if (/Division/.test(a)) { amt = (/^(−?-?\d+)x/.exec(lt) || [0, ''])[1]; op = '÷ ' + amt; }
      else if (/Multiplication/.test(a)) { amt = (/÷ ?(\d+)/.exec(lt) || [0, ''])[1]; op = '× ' + amt; }
      if (!op || !amt) return null;
      Fr.push(F('An equation is a balanced scale: both sides weigh the same.', function () { return scale(lt, rt); }));
      Fr.push(F('To get x alone, do the SAME thing to both sides: ' + op + ' on each side. The scale stays balanced.', function (t) { var y = 30 + 40 * t; return scale(lt, rt) + BOX(110, y, 120, 44, PK, .4) + T([170, y + 22], op, INK, 22) + BOX(570, y, 120, 44, PK, .4) + T([630, y + 22], op, INK, 22); }, 1, 1600));
      Fr.push(F('Now it reads x = ' + esc(x) + '. Doing the same ' + (/Addition/.test(a) ? 'addition' : /Subtraction/.test(a) ? 'subtraction' : /Division/.test(a) ? 'division' : 'multiplication') + ' to both sides is the <b>' + esc(a) + '</b>.', function () { return scale('x', x); }));
      return mv(Fr);
    }
    var cells = []; raw.replace(/<td[^>]*>([\s\S]*?)<\/td>/g, function (z, c) { cells.push(cl(c)); return z; });
    if ((m = /reason goes in step (\d)/.exec(qt)) && cells.length >= 4) {
      var n = +m[1], stmts = [], i; for (i = 0; i + 1 < cells.length; i += 2) stmts.push(cells[i].replace(/^\d+\.\s*/, ''));
      var s0 = stmts[n - 2], s1 = stmts[n - 1]; if (!s0 || !s1) return null;
      Fr.push(F('Step ' + (n - 1) + ': ' + esc(s0) + '. What changed to get step ' + n + '?', function () { return BOX(150, 110, 500, 70, U) + T([400, 145], s0, INK, 26); }));
      var how = /Distributive/.test(a) ? 'The number outside the parentheses multiplies EACH term inside.' : /Subtraction/.test(a) ? 'The same amount was subtracted from both sides.' : /Addition/.test(a) ? 'The same amount was added to both sides.' : /Division/.test(a) ? 'Both sides were divided by the same number.' : /Multiplication/.test(a) ? 'Both sides were multiplied by the same number.' : /Simplify|Combine/.test(a) ? 'Like terms were combined.' : 'Look at what changed from one line to the next.';
      Fr.push(F(how, function (t) { return BOX(150, 110, 500, 70, U) + T([400, 145], s0, INK, 26) + ARROW([400, 190], [400, 190 + 80 * t], G, 6) + (t > .9 ? BOX(150, 280, 500, 70, PK) + T([400, 315], s1, INK, 26) : ''); }, 1));
      Fr.push(F('Step ' + n + ': ' + esc(s1) + '. The reason is the <b>' + esc(a) + '</b>.', function () { return BOX(150, 110, 500, 70, U) + T([400, 145], s0, INK, 26) + ARROW([400, 190], [400, 270], G, 6) + BOX(150, 280, 500, 70, PK) + T([400, 315], s1, INK, 26) + T([400, 410], a, G, 22); }));
      return mv(Fr);
    }
    var src = /shows the (\w+) Property/.test(qt) ? a : qt.replace(/^.*?\?/, '').trim();
    var it = ifThen(src), parts = it ? it[0].split(/ and /) : [src];
    if (/Symmetric/.test(a) && it) {
      var sm = /(.+?) (=|≅) (.+)/.exec(it[0]); if (!sm) return null;
      Fr.push(F('Start with ' + esc(it[0]) + '.', function () { return T([260, 230], sm[1], G, 34) + T([400, 230], sm[2], INK, 34) + T([540, 230], sm[3], U, 34); }));
      Fr.push(F('The two sides trade places. It is still true: <b>Symmetric Property</b> (' + esc(it[1]) + ').', function (t) { var x1 = 260 + 280 * t, x2 = 540 - 280 * t, yo = Math.sin(t * Math.PI) * 60; return T([x1, 230 - yo], sm[1], G, 34) + T([400, 230], sm[2], INK, 34) + T([x2, 230 + yo], sm[3], U, 34); }, 1, 1600));
      return mv(Fr);
    }
    if (/Reflexive/.test(a)) {
      var rm = /(.+?) (=|≅) (.+)/.exec(src); if (!rm) return null;
      Fr.push(F('Anything is equal (or congruent) to ITSELF, like looking in a mirror: <b>' + esc(a) + '</b>.', function (t) { return T([280, 230], rm[1], G, 34) + L([400, 140], [400, 320], LN, 3, t, 1) + T([400, 230], rm[2], INK, 30) + '<g opacity="' + t + '">' + T([520, 230], rm[3], G, 34) + '</g>'; }, 1, 1500));
      return mv(Fr);
    }
    if (/Transitive/.test(a) && it && parts.length === 2) {
      var p1 = /(.+?) (=|≅) (.+)/.exec(parts[0]), p2 = /(.+?) (=|≅) (.+)/.exec(parts[1]); if (!p1 || !p2) return null;
      var chain = function (t) { return BOX(80, 190, 160, 70, G) + T([160, 225], p1[1], INK, 26) + BOX(320, 190, 160, 70, U, .25 * (1 - t)) + '<g opacity="' + (1 - t * .8) + '">' + T([400, 225], p1[3], INK, 26) + '</g>' + BOX(560, 190, 160, 70, PU) + T([640, 225], p2[3], INK, 26) + L([240, 225], [320, 225], INK, 4) + L([480, 225], [560, 225], INK, 4) + T([280, 200], '=', INK, 22) + T([520, 200], '=', INK, 22); };
      Fr.push(F(esc(parts[0]) + ' and ' + esc(parts[1]) + ': a chain with ' + esc(p1[3]) + ' in the middle.', function () { return chain(0); }));
      Fr.push(F('Skip the middle link: <b>' + esc(it[1]) + '</b>. That is the <b>Transitive Property</b>.', function (t) { return chain(t) + (t > .6 ? '<path d="M160 290 Q 400 400 640 290" fill="none" stroke="' + PK + '" stroke-width="5"/>' + T([400, 380], '=', PK, 26) : ''); }, 1, 1700));
      return mv(Fr);
    }
    if (/Substitution/.test(a) && it && parts.length === 2) {
      var v = /(\w+) = (.+)/.exec(parts[0]); if (!v) return null;
      Fr.push(F('You know ' + esc(parts[0]) + ', and ' + esc(parts[1]) + '.', function () { return T([400, 150], parts[0], G, 30) + T([400, 260], parts[1], U, 30); }));
      Fr.push(F('Swap ' + esc(v[2]) + ' in for ' + esc(v[1]) + ': ' + esc(it[1]) + '. Putting an equal value in its place is the <b>Substitution Property</b>.', function (t) { return T([400, 150], parts[0], G, 30) + T([400, 260], t > .95 ? it[1] : parts[1], U, 30) + (t < .95 ? T(lerp([440, 150], [360, 260], t), v[2], PK, 30) : ''); }, 1, 1600));
      return mv(Fr);
    }
    if (/Distributive/.test(a)) {
      var dm = /(−?\d+)\((.+?) ([+−-]) (.+?)\)/.exec(src); if (!dm) return null;
      Fr.push(F('The number outside, ' + esc(dm[1]) + ', multiplies EACH term inside the parentheses.', function (t) { return T([400, 150], dm[1] + '(' + dm[2] + ' ' + dm[3] + ' ' + dm[4] + ')', INK, 38) + '<path d="M332 120 Q 370 ' + f1(120 - 60 * t) + ' 405 120" fill="none" stroke="' + G + '" stroke-width="4"/>' + '<path d="M332 120 Q 420 ' + f1(120 - 90 * t) + ' 480 120" fill="none" stroke="' + U + '" stroke-width="4"/>'; }, 1, 1500));
      Fr.push(F('So ' + esc(src) + '. That is the <b>Distributive Property</b>.', function () { return T([400, 150], dm[1] + '(' + dm[2] + ' ' + dm[3] + ' ' + dm[4] + ')', INK, 38) + T([400, 290], src.split('=').slice(1).join('=').trim(), G, 38); }));
      return mv(Fr);
    }
    return null;
  }

  A.scene(propScene, 1); A.scene(logicScene, 1); A.scene(pointScene, 1); A.scene(assumeScene, 1); A.scene(cpctcScene, 1);
})();

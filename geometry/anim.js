/* asl.cool/geometry — animated explanations (2026-12-12, Colleen: "make explanations as visual and animated as possible,
   with clear explanations, when students are learning or when they make a mistake").
   First scene type: two parallel lines and a transversal (the TV() figures of Unit 3). For any two marked angles it builds
   a short step-by-step movie that SHOWS why they are equal or add to 180°:
     corresponding  → slide one angle along the transversal onto the other
     alternate      → spin one angle half a turn around the middle of the transversal onto the other
     vertical       → spin half a turn around the crossing point
     linear pair    → the two angles fill a half turn (180°)
     anything else  → slide first, then a linear pair
   Students step through it with Back / Next / Replay; nothing moves faster than they choose. Reduced motion = no movement.
   window.GEO.anim = { can(f), player(el, f, opts), explain(f) }. Plain ES5. */
(function () {
  var GEO = window.GEO = window.GEO || {};
  var S = 40, INK = '#eef0fa', MUTE = '#a4aaca', LINE = '#c9cdea';
  var CG = '#f5c537', CU = '#4fd1c5', CH = '#f2668b', CS = '#3ecf8e';
  var CORNER = ['top left', 'top right', 'bottom left', 'bottom right'];
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function lab(a, k) { var g = a[k]; if (g == null) return null; return String([].concat(g)[0]); }
  function marked(tv) { var out = []; for (var k = 1; k <= 8; k++) if (lab(tv.a, k) != null) out.push(k); return out; }
  function isNum(s) { return /^\d+(\.\d+)?°$/.test(s); }
  function unknown(s, k) { return s === String(k) || s === '?' || /^[a-z]$/.test(s); }

  /* ---------- the picture (same geometry as TV() in u3.js) ---------- */
  function geo(tv) {
    var th = (tv.th || 60) * Math.PI / 180, lean = tv.lean || 1, G = tv.gap || 3, dx = (G / 2) / Math.tan(th);
    var P = { a: [0, G], b: [9, G], e: [0, 0], f: [9, 0], p: [4.5 + lean * dx, G], q: [4.5 - lean * dx, 0] };
    var ux = lean * Math.cos(th) * 1.7, uy = Math.sin(th) * 1.7;
    P.t = [P.p[0] + ux, G + uy]; P.u = [P.q[0] - ux, -uy];
    P.t2 = [P.p[0] + ux * 1.35, G + uy * 1.35]; P.u2 = [P.q[0] - ux * 1.35, -uy * 1.35];
    var C = { 1: ['t', 'p', 'a'], 2: ['b', 'p', 't'], 3: ['a', 'p', 'q'], 4: ['q', 'p', 'b'], 5: ['p', 'q', 'e'], 6: ['f', 'q', 'p'], 7: ['e', 'q', 'u'], 8: ['u', 'q', 'f'] };
    var x0 = Math.min(-0.7, P.u2[0] - 0.3, P.t2[0] - 0.3), x1 = Math.max(10.4, P.t2[0] + 0.6, P.u2[0] + 0.6), y0 = P.u2[1] - 0.5, y1 = P.t2[1] + 0.5;
    function X(p) { return [(p[0] - x0) * S, (y1 - p[1]) * S]; }
    var Q = {}; for (var k in P) Q[k] = X(P[k]);
    return { P: Q, C: C, W: (x1 - x0) * S, H: (y1 - y0) * S, lean: lean, M: [(Q.p[0] + Q.q[0]) / 2, (Q.p[1] + Q.q[1]) / 2],
      acute: lean > 0 ? [2, 3, 6, 7] : [1, 4, 5, 8], ln: tv.ln === false ? null : (tv.ln || ['m', 'n', 't']) };
  }
  function unit(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1]) || 1; return [v[0] / l, v[1] / l]; }
  function rays(g, k) { var c = g.C[k], V = g.P[c[1]]; return { V: V, d1: unit([g.P[c[0]][0] - V[0], g.P[c[0]][1] - V[1]]), d2: unit([g.P[c[2]][0] - V[0], g.P[c[2]][1] - V[1]]), r1: c[0], r2: c[2] }; }
  function sector(g, k, r) {
    var R = rays(g, k), V = R.V, a = [V[0] + R.d1[0] * r, V[1] + R.d1[1] * r], b = [V[0] + R.d2[0] * r, V[1] + R.d2[1] * r];
    var sw = R.d1[0] * R.d2[1] - R.d1[1] * R.d2[0] > 0 ? 1 : 0;
    return 'M' + f1(V[0]) + ' ' + f1(V[1]) + 'L' + f1(a[0]) + ' ' + f1(a[1]) + 'A' + r + ' ' + r + ' 0 0 ' + sw + ' ' + f1(b[0]) + ' ' + f1(b[1]) + 'Z';
  }
  function labPos(g, k, r) { var R = rays(g, k), m = unit([R.d1[0] + R.d2[0], R.d1[1] + R.d2[1]]); return [R.V[0] + m[0] * r, R.V[1] + m[1] * r]; }
  function f1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ---------- which pair is it? ---------- */
  function corner(k) { return (k - 1) % 4; }
  function atP(k) { return k <= 4; }
  function inside(k) { return atP(k) ? corner(k) >= 2 : corner(k) <= 1; }
  function partner(k) { return atP(k) ? k + 4 : k - 4; }
  function kind(i, j) {
    if (atP(i) === atP(j)) return corner(i) + corner(j) === 3 ? 'vertical' : 'linear';
    if (corner(i) === corner(j)) return 'corresponding';
    if (corner(i) + corner(j) === 3) return inside(i) ? 'alt-int' : 'alt-ext';
    if (corner(i) % 2 === corner(j) % 2 && inside(i) === inside(j)) return inside(i) ? 'cons-int' : 'cons-ext';
    return 'other';
  }
  var NAME = { corresponding: 'corresponding angles', 'alt-int': 'alternate interior angles', 'alt-ext': 'alternate exterior angles', 'cons-int': 'consecutive interior angles', 'cons-ext': 'consecutive exterior angles', vertical: 'vertical angles', linear: 'a linear pair' };

  /* ---------- the movie: a list of frames ---------- */
  function explain(f) {
    var tv = f.tv, m = marked(tv); if (m.length !== 2) return null;
    var i = m[0], j = m[1], Li = lab(tv.a, i), Lj = lab(tv.a, j);
    if (unknown(Li, i) && !unknown(Lj, j)) { var t = i; i = j; j = t; t = Li; Li = Lj; Lj = t; }      // start from the angle we know
    var g = geo(tv), eq = (g.acute.indexOf(i) >= 0) === (g.acute.indexOf(j) >= 0), k = kind(i, j);
    var bare = unknown(Li, i) && unknown(Lj, j), ask = unknown(Lj, j) && !bare, v = isNum(Li) ? parseFloat(Li) : null, ans = v != null && ask ? (eq ? v : 180 - v) : null;
    var A = '∠' + i, B = '∠' + j, show = {}; show[i] = { t: bare ? String(i) : Li, c: CG }; show[j] = { t: ask ? '?' : bare ? String(j) : Lj, c: CU };
    function S2(extra) { var o = {}, x; for (x in show) o[x] = show[x]; for (x in extra || {}) o[x] = extra[x]; return o; }
    var F = [{ show: S2(), cap: 'Here are the two angles: <b>' + A + '</b> (' + (bare ? '' : esc(Li) + ', ') + 'yellow) and <b>' + B + '</b> (' + (ask ? 'the one to find, ' : bare ? '' : esc(Lj) + ', ') + 'blue). Lines <i>' + (g.ln ? g.ln[0] : 'm') + '</i> and <i>' + (g.ln ? g.ln[1] : 'n') + '</i> are parallel.' }];
    var cornerI = CORNER[corner(i)], cornerJ = CORNER[corner(j)];
    if (k === 'corresponding') {
      F.push({ show: S2(), ghost: { k: i, how: 'slide', to: j }, cap: A + ' and ' + B + ' are <b>corresponding angles</b>: both sit in the <b>' + cornerI + '</b> corner of their crossing. Watch ' + A + ' slide along the transversal to the other crossing.' });
      F.push({ show: S2(), ghost: { k: i, how: 'slide', to: j, done: 1 }, glow: [j], cap: 'It lands exactly on ' + B + '. Parallel lines make the same angles at both crossings, so <b>corresponding angles are equal</b>.' });
    } else if (k === 'alt-int' || k === 'alt-ext') {
      F.push({ show: S2(), band: 1, cap: A + ' and ' + B + ' are <b>' + NAME[k] + '</b>: both are ' + (k === 'alt-int' ? '<b>between</b>' : '<b>outside</b>') + ' the parallel lines, on <b>opposite sides</b> of the transversal (a ' + (k === 'alt-int' ? 'Z' : 'stretched Z') + ' shape).' });
      F.push({ show: S2(), ghost: { k: i, how: 'spin', to: j }, cap: 'Watch: spin ' + A + ' half a turn around the middle point of the transversal.' });
      F.push({ show: S2(), ghost: { k: i, how: 'spin', to: j, done: 1 }, glow: [j], cap: 'It lands exactly on ' + B + '. So <b>' + NAME[k] + ' are equal</b> when the lines are parallel.' });
    } else if (k === 'vertical') {
      F.push({ show: S2(), ghost: { k: i, how: 'vert', to: j }, cap: A + ' and ' + B + ' are <b>vertical angles</b>: across from each other at the same crossing. Watch ' + A + ' spin half a turn around the crossing point.' });
      F.push({ show: S2(), ghost: { k: i, how: 'vert', to: j, done: 1 }, glow: [j], cap: 'It lands exactly on ' + B + '. <b>Vertical angles are equal.</b>' });
    } else if (k === 'linear') {
      F.push({ show: S2(), half: [i, j], cap: A + ' and ' + B + ' sit side by side and make one straight line: a <b>linear pair</b>. Together they fill a half turn, <b>180°</b>.' });
    } else {
      var p2 = partner(i), sh = {}; sh[p2] = { t: Li, c: CG, ghost: 1 };
      F.push({ show: S2(), ghost: { k: i, how: 'slide', to: p2 }, cap: (k === 'other' ? A + ' and ' + B + ' are not a named pair, but we can still connect them. ' : A + ' and ' + B + ' are <b>' + NAME[k] + '</b>: on the <b>same side</b> of the transversal, ' + (k === 'cons-int' ? 'both between' : 'both outside') + ' the parallel lines. ') + 'First, slide ' + A + ' along the transversal to the other crossing.' });
      F.push({ show: S2(sh), glow: [p2], cap: 'It lands on <b>∠' + p2 + '</b> (corresponding angles are equal), so ∠' + p2 + ' is ' + (bare ? 'the same size as ' + A : 'also ' + esc(Li)) + '.' });
      F.push({ show: S2(sh), half: [p2, j], cap: 'Now ∠' + p2 + ' and ' + B + ' sit side by side on one straight line: a <b>linear pair</b>. Together they make <b>180°</b>.' });
    }
    // the conclusion
    var end = {}; if (ans != null) end[j] = { t: ans + '°', c: CS };
    var cap;
    if (bare) cap = eq ? 'So ' + A + ' and ' + B + ' are <b>equal</b>.' : 'So ' + A + ' and ' + B + ' <b>add to 180°</b>.';
    else if (eq) cap = ans != null ? 'So ' + B + ' = ' + A + ' = <b>' + ans + '°</b>.' : 'So the two angles are <b>equal</b>: ' + esc(Li) + ' = ' + esc(Lj) + '. Write that equation and solve it.';
    else if (!eq) cap = ans != null ? 'So ' + A + ' + ' + B + ' = 180°, and ' + B + ' = 180° − ' + v + '° = <b>' + ans + '°</b>.' : 'So the two angles <b>add to 180°</b>: ' + esc(Li) + ' + ' + esc(Lj) + ' = 180. Write that equation and solve it.';
    cap += eq ? ' <span class="ga-rule">Same look, same size: both ' + (g.acute.indexOf(i) >= 0 ? 'small (acute)' : 'big (obtuse)') + '.</span>' : ' <span class="ga-rule">One small angle and one big angle: they add to 180°, they are NOT equal.</span>';
    F.push({ show: S2(end), glow: [j], cap: cap });
    return { g: g, frames: F, eq: eq };
  }

  /* ---------- drawing one frame ---------- */
  function svgFrame(g, fr, ghostT) {
    var P = g.P, h = '<svg viewBox="0 0 ' + f1(g.W) + ' ' + f1(g.H) + '" class="ga-svg" role="img" aria-hidden="true">';
    if (fr.band) h += '<rect x="0" y="' + f1(P.a[1]) + '" width="' + f1(g.W) + '" height="' + f1(P.e[1] - P.a[1]) + '" fill="' + CU + '" opacity=".10"/>' +
      '<text x="8" y="' + f1((P.a[1] + P.e[1]) / 2 + 5) + '" fill="' + MUTE + '" font-size="13" font-weight="700">between the lines</text>';
    // lines
    function seg(A, B, w, c) { return '<line x1="' + f1(A[0]) + '" y1="' + f1(A[1]) + '" x2="' + f1(B[0]) + '" y2="' + f1(B[1]) + '" stroke="' + (c || LINE) + '" stroke-width="' + (w || 2.5) + '" stroke-linecap="round"/>'; }
    var L0 = [0, P.a[1]], L1 = [g.W, P.a[1]], N0 = [0, P.e[1]], N1 = [g.W, P.e[1]];
    h += seg(L0, L1) + seg(N0, N1) + seg(P.u2, P.t2);
    [P.a[1], P.e[1]].forEach(function (y) { var x = 0.22 * g.W; h += '<path d="M' + f1(x - 7) + ' ' + f1(y - 6) + 'L' + f1(x + 2) + ' ' + f1(y) + 'L' + f1(x - 7) + ' ' + f1(y + 6) + '" fill="none" stroke="' + LINE + '" stroke-width="2.5" stroke-linejoin="round"/>'; });
    if (g.ln) h += '<text x="' + f1(g.W - 16) + '" y="' + f1(P.a[1] - 8) + '" fill="' + MUTE + '" font-size="17" font-style="italic" font-weight="700">' + esc(g.ln[0]) + '</text>' +
      '<text x="' + f1(g.W - 16) + '" y="' + f1(P.e[1] - 8) + '" fill="' + MUTE + '" font-size="17" font-style="italic" font-weight="700">' + esc(g.ln[1]) + '</text>' +
      '<text x="' + f1(P.t2[0] + 8) + '" y="' + f1(P.t2[1] + 12) + '" fill="' + MUTE + '" font-size="17" font-style="italic" font-weight="700">' + esc(g.ln[2]) + '</text>';
    // half turn
    if (fr.half) {
      var a = rays(g, fr.half[0]), b = rays(g, fr.half[1]), sh = a.r1 === b.r1 || a.r1 === b.r2 ? a.r1 : a.r2, o1 = a.r1 === sh ? a.d2 : a.d1, o2 = b.r1 === sh ? b.d2 : b.d1, V = a.V, r = 40;
      var ds = rays(g, fr.half[0]), sd = unit([P[sh][0] - V[0], P[sh][1] - V[1]]);
      var sw = o1[0] * sd[1] - o1[1] * sd[0] > 0 ? 1 : 0;
      h += '<path d="' + sector(g, fr.half[0], r) + '" fill="' + CH + '" opacity=".28"/><path d="' + sector(g, fr.half[1], r) + '" fill="' + CH + '" opacity=".28"/>' +
        '<path class="ga-sweep" pathLength="1" d="M' + f1(V[0] + o1[0] * r) + ' ' + f1(V[1] + o1[1] * r) + 'A' + r + ' ' + r + ' 0 0 ' + sw + ' ' + f1(V[0] + o2[0] * r) + ' ' + f1(V[1] + o2[1] * r) + '" fill="none" stroke="' + CH + '" stroke-width="5" stroke-linecap="round"/>' +
        seg([V[0] + o1[0] * 70, V[1] + o1[1] * 70], [V[0] + o2[0] * 70, V[1] + o2[1] * 70], 5, CH);
      var lp = [V[0] + sd[0] * 70, V[1] + sd[1] * 70];
      h += '<text x="' + f1(lp[0]) + '" y="' + f1(lp[1] + 6) + '" text-anchor="middle" fill="' + CH + '" font-size="18" font-weight="800" stroke="#12142a" stroke-width="5" paint-order="stroke">180°</text>';
      void ds;
    }
    // marked angles
    var k, sh2 = fr.show || {};
    for (k in sh2) {
      var s = sh2[k], glow = (fr.glow || []).indexOf(+k) >= 0, r2 = 30;
      h += '<path d="' + sector(g, +k, r2) + '" fill="' + s.c + '" opacity="' + (s.ghost ? '.30' : '.42') + '"' + (glow ? ' class="ga-glow"' : '') + '/>';
      var lp2 = labPos(g, +k, s.t.length > 4 ? 52 : 40);
      h += '<text x="' + f1(lp2[0]) + '" y="' + f1(lp2[1] + 6) + '" text-anchor="middle" fill="' + s.c + '" font-size="16" font-weight="800" stroke="#12142a" stroke-width="5" paint-order="stroke">' + esc(s.t) + '</text>';
    }
    // the moving copy
    if (fr.ghost) {
      var gh = fr.ghost, R0 = rays(g, gh.k), R1 = rays(g, gh.to), tr = '', T = gh.done ? 1 : ghostT, c0, lp3 = labPos(g, gh.k, 40), lpt;
      if (gh.how === 'slide') { var dx = (R1.V[0] - R0.V[0]) * T, dy = (R1.V[1] - R0.V[1]) * T; tr = 'translate(' + f1(dx) + ' ' + f1(dy) + ')'; lpt = [lp3[0] + dx, lp3[1] + dy]; }
      else { c0 = gh.how === 'spin' ? g.M : R0.V; var an = 180 * T; tr = 'rotate(' + f1(an) + ' ' + f1(c0[0]) + ' ' + f1(c0[1]) + ')'; var rad = an * Math.PI / 180, cx = lp3[0] - c0[0], cy = lp3[1] - c0[1]; lpt = [c0[0] + cx * Math.cos(rad) - cy * Math.sin(rad), c0[1] + cx * Math.sin(rad) + cy * Math.cos(rad)]; }
      if (gh.how === 'spin') h += '<circle cx="' + f1(g.M[0]) + '" cy="' + f1(g.M[1]) + '" r="5" fill="' + CH + '"/>';
      h += '<g class="ga-ghost" transform="' + tr + '"><path d="' + sector(g, gh.k, 30) + '" fill="' + CG + '" opacity=".75" stroke="' + CG + '" stroke-width="2"/>' +
        '<line x1="' + f1(R0.V[0]) + '" y1="' + f1(R0.V[1]) + '" x2="' + f1(R0.V[0] + R0.d1[0] * 60) + '" y2="' + f1(R0.V[1] + R0.d1[1] * 60) + '" stroke="' + CG + '" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="' + f1(R0.V[0]) + '" y1="' + f1(R0.V[1]) + '" x2="' + f1(R0.V[0] + R0.d2[0] * 60) + '" y2="' + f1(R0.V[1] + R0.d2[1] * 60) + '" stroke="' + CG + '" stroke-width="4" stroke-linecap="round"/></g>' +
        '<text class="ga-glab" x="' + f1(lpt[0]) + '" y="' + f1(lpt[1] + 6) + '" text-anchor="middle" fill="' + CG + '" font-size="16" font-weight="800" stroke="#12142a" stroke-width="5" paint-order="stroke">' + esc(fr.show[gh.k] ? fr.show[gh.k].t : '') + '</text>';
    }
    // crossing points
    h += '<circle cx="' + f1(P.p[0]) + '" cy="' + f1(P.p[1]) + '" r="3.5" fill="' + INK + '"/><circle cx="' + f1(P.q[0]) + '" cy="' + f1(P.q[1]) + '" r="3.5" fill="' + INK + '"/>';
    return h + '</svg>';
  }
  function plainCap(html) { return String(html).replace(/<[^>]+>/g, '').replace(/∠/g, 'angle ').replace(/°/g, ' degrees').replace(/−/g, ' minus ').replace(/\s+/g, ' ').trim(); }

  /* ---------- the player ---------- */
  function player(el, f, opts) {
    opts = opts || {};
    var mv = explain(f); if (!mv) return null;
    var g = mv.g, F = mv.frames, i = 0, raf = 0;
    el.classList.add('ga');
    el.innerHTML = (opts.title ? '<div class="ga-title">' + opts.title + '</div>' : '') + '<div class="ga-pic"></div><p class="ga-cap" aria-live="polite"></p>' +
      '<div class="ga-ctl"><button type="button" class="k-btn k-tertiary ga-back">◀ Back</button><span class="ga-n"></span>' +
      '<button type="button" class="k-spk ga-say">🔊 <span>Read</span></button><button type="button" class="k-btn k-primary ga-next">Next ▶</button></div>';
    var pic = el.querySelector('.ga-pic'), cap = el.querySelector('.ga-cap'), nb = el.querySelector('.ga-next'), bb = el.querySelector('.ga-back'), n = el.querySelector('.ga-n'), say = el.querySelector('.ga-say');
    function draw(t) { pic.innerHTML = svgFrame(g, F[i], t); }
    function go(k, animate) {
      cancelAnimationFrame(raf); i = k; var fr = F[i];
      cap.innerHTML = fr.cap.replace(/([∠∥])/g, '<span class="sym">$1</span>'); say.setAttribute('data-say', plainCap(fr.cap));
      pic.setAttribute('aria-label', plainCap(fr.cap));
      n.textContent = 'Step ' + (i + 1) + ' of ' + F.length;
      bb.disabled = i === 0; nb.innerHTML = i === F.length - 1 ? '↺ Watch Again' : 'Next ▶';
      if (fr.ghost && !fr.ghost.done && animate && !RM) {
        var t0 = null, dur = 1500;
        var step = function (ts) { if (t0 == null) t0 = ts; var p = Math.min(1, (ts - t0) / dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; draw(e); if (p < 1) raf = requestAnimationFrame(step); };
        draw(0); raf = requestAnimationFrame(step);
      } else draw(1);
      if (RM) el.classList.add('ga-still');
    }
    nb.onclick = function () { go(i === F.length - 1 ? 0 : i + 1, true); };
    bb.onclick = function () { if (i > 0) go(i - 1, true); };
    pic.setAttribute('role', 'img');
    go(0, true);
    return { go: go, frames: F };
  }

  GEO.anim = {
    can: function (f) { return !!(f && f.tv && f.tv.par !== false && marked(f.tv).length === 2); },
    explain: explain,
    player: player
  };
})();

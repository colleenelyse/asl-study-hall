/* asl.cool/geometry — simulators, part C (2026-12-11), built on sim.js:
   SSS, SAS, ASA Tester (5.3), Triangle Centers (6.3), and Can It Be a Triangle? (6.5).
   Plain ES5, no backticks, no slash-star inside strings. */
(function () {
  var GEO = window.GEO, M = GEO.m;
  function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function sind(d) { return Math.sin(d * Math.PI / 180); }
  function cosd(d) { return Math.cos(d * Math.PI / 180); }
  function acosd(x) { return Math.acos(cl(x, -1, 1)) * 180 / Math.PI; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1]; }
  function cross(a, b) { return a[0] * b[1] - a[1] * b[0]; }
  /* a point label pushed away from the point away */
  function lab(S, p, s, away, col) { if (!S.opts.labels) return; var d = M.unit(M.sub(p, away)); if (!d[0] && !d[1]) d = [0, 1]; S.text(M.add(p, M.mul(d, 22 / S.sc())), s, col || 'ink'); }
  function cen3(T) { return [(T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][1] + T[1][1] + T[2][1]) / 3]; }
  /* sides and angles of a triangle [p0, p1, p2]: s01, s12, s20 and the angles at p0, p1, p2 */
  function meas3(T) { return { s01: M.d(T[0], T[1]), s12: M.d(T[1], T[2]), s20: M.d(T[2], T[0]), a0: M.ang(T[1], T[0], T[2]), a1: M.ang(T[0], T[1], T[2]), a2: M.ang(T[0], T[2], T[1]) }; }

  /* =====================================================================
     1. SSS, SAS, ASA Tester (Unit 5, lesson 5.3)
     The original △ABC is on the left. △DEF on the right already copies some of the
     given parts; one point is free to move along a path. Every spot where the last
     given part also matches is found ahead of time (roots), so the point can snap there.
     ===================================================================== */
  /* wide screens: the original on the left, yours on the right. Narrow screens (phones): the original on top. */
  var A0 = [0.6, 0.8], D0 = [8.6, 0.8];
  function setLayout(stack) { if (stack) { A0 = [0.8, 7.9]; D0 = [0.8, 0.8]; } else { A0 = [0.6, 0.8]; D0 = [8.6, 0.8]; } }
  var ORDER = ['SSS', 'SAS', 'ASA', 'AAS', 'HL', 'SSA', 'AAA'];
  /* t = the original: AB = c, AC = b, angle A. Side keys: AB, BC, CA. Angle keys: A, B, C. */
  var CG = {
    SSS: { full: 'Side-Side-Side', ok: true, t: { c: 6, b: 4, A: acosd(27 / 48) }, kind: 'swing', base: 6, r: 4, chk: 'BC', lo: 15, hi: 120, start: 100,
      sides: [['AB', 1], ['BC', 2], ['CA', 3]], angs: [], built: ['AB', 'CA'],
      given: 'all three sides: AB, BC, and CA.', task: 'DE = AB and DF = CA are already built. Swing point F around D until EF = BC.' },
    SAS: { full: 'Side-Angle-Side', ok: true, t: { c: 6, b: 5, A: 50 }, kind: 'ray', base: 6, ang: 50, chk: 'CA', lo: 0.5, hi: 7, start: 3,
      sides: [['AB', 1], ['CA', 2]], angs: [['A', 1]], built: ['AB', 'A'],
      given: 'sides AB and CA, and ∠A, the angle <b>between</b> them.', task: 'DE = AB and ∠D = ∠A are already built. Slide point F along its ray until DF = CA.' },
    ASA: { full: 'Angle-Side-Angle', ok: true, t: { c: 6, b: 6 * sind(60) / sind(70), A: 50 }, kind: 'ray', base: 6, ang: 50, chk: 'B', lo: 0.5, hi: 7, start: 3,
      sides: [['AB', 1]], angs: [['A', 1], ['B', 2]], built: ['AB', 'A'],
      given: '∠A and ∠B, and side AB, the side <b>between</b> them.', task: 'DE = AB and ∠D = ∠A are already built. Slide point F along its ray until ∠E = ∠B.' },
    AAS: { full: 'Angle-Angle-Side', ok: true, t: { c: 5 * sind(70) / sind(50), b: 5 * sind(60) / sind(50), A: 50 }, kind: 'scale', aA: 50, aB: 60, chk: 'BC', lo: 2, hi: 7, start: 4,
      sides: [['BC', 1]], angs: [['A', 1], ['B', 2]], built: ['A', 'B'],
      given: '∠A and ∠B, and side BC, which is <b>not</b> between them.', task: '∠D = ∠A and ∠E = ∠B are already built. Slide point E along the bottom until EF = BC.' },
    HL: { full: 'Hypotenuse-Leg', ok: true, t: { c: 4, b: 3, A: 90 }, kind: 'ray', base: 4, ang: 90, chk: 'BC', lo: 0.5, hi: 5.8, start: 5,
      sides: [['AB', 1], ['BC', 2]], angs: [['A', 1]], built: ['AB', 'A'],
      given: 'a right angle at A, leg AB, and hypotenuse BC.', task: '∠D = 90° and DE = AB are already built. Slide point F up until EF = BC.' },
    SSA: { full: 'Side-Side-Angle', ok: false, t: { c: 6, b: 6 * cosd(35) + Math.sqrt(16 - 36 * sind(35) * sind(35)), A: 35 }, kind: 'ray', base: 6, ang: 35, chk: 'BC', lo: 0.5, hi: 7.5, start: 4.5,
      sides: [['AB', 1], ['BC', 2]], angs: [['A', 1]], built: ['AB', 'A'],
      given: 'sides AB and BC, and ∠A, which is <b>not</b> between them.', task: 'DE = AB and ∠D = ∠A are already built. Slide point F along its ray until EF = BC. Is there only one spot?' },
    AAA: { full: 'Angle-Angle-Angle', ok: false, t: { c: 5, b: 5 * sind(60) / sind(70), A: 50 }, kind: 'scale', aA: 50, aB: 60, chk: null, lo: 2, hi: 7, start: 5,
      sides: [], angs: [['A', 1], ['B', 2], ['C', 3]], built: ['A', 'B', 'C'],
      given: 'all three angles, and no sides.', task: '∠D = ∠A and ∠E = ∠B are already built, so ∠F = ∠C too. Slide point E along the bottom to make the triangle bigger or smaller.' }
  };
  var SIDX = { AB: [0, 1], BC: [1, 2], CA: [2, 0] }, AIDX = { A: 0, B: 1, C: 2 };
  var SKEY = { AB: 's01', BC: 's12', CA: 's20', A: 'a0', B: 'a1', C: 'a2' };
  var TO_DEF = { A: 'D', B: 'E', C: 'F' };
  function defName(k) { return k.replace(/[ABC]/g, function (x) { return TO_DEF[x]; }); }
  function target(cfg) { var t = cfg.t; return [A0.slice(), [A0[0] + t.c, A0[1]], M.polar(A0, t.b, t.A)]; }
  function build(cfg, t) {
    if (cfg.kind === 'scale') { var E = [D0[0] + t, D0[1]]; return [D0.slice(), E, M.meet(D0, M.polar(D0, 1, cfg.aA), E, M.polar(E, 1, 180 - cfg.aB))]; }
    var E2 = [D0[0] + cfg.base, D0[1]];
    return [D0.slice(), E2, cfg.kind === 'swing' ? M.polar(D0, cfg.r, t) : M.polar(D0, t, cfg.ang)];
  }
  function hname(cfg) { return cfg.kind === 'scale' ? 'E' : 'F'; }
  function param(cfg, q) {
    if (cfg.kind === 'swing') return M.deg(M.dir(D0, q));
    if (cfg.kind === 'scale') return q[0] - D0[0];
    return dot(M.sub(q, D0), [cosd(cfg.ang), sind(cfg.ang)]);
  }
  function chkGap(cfg, t) { var k = SKEY[cfg.chk]; return meas3(build(cfg, t))[k] - meas3(target(cfg))[k]; }
  function roots(cfg) {
    if (cfg._r) return cfg._r;
    var out = [], N = 700, prev = null, pt = 0;
    if (!cfg.chk) return (cfg._r = [cfg.t.c]);
    for (var i = 0; i <= N; i++) {
      var t = cfg.lo + (cfg.hi - cfg.lo) * i / N, f = chkGap(cfg, t);
      if (prev !== null && (prev < 0) !== (f < 0)) { var a = pt, b = t, fa = prev; for (var j = 0; j < 60; j++) { var m = (a + b) / 2, fm = chkGap(cfg, m); if ((fa < 0) === (fm < 0)) { a = m; fa = fm; } else b = m; } out.push((a + b) / 2); }
      prev = f; pt = t;
    }
    return (cfg._r = out);
  }
  function stepOf(cfg) { return cfg.kind === 'swing' ? 1 : 0.1; }
  function gridT(cfg, t) { var s = stepOf(cfg); return Math.round(t / s) * s; }
  function snapT(cfg, t, snap) {
    t = cl(t, cfg.lo, cfg.hi);
    var R = roots(cfg), win = (cfg.kind === 'swing' ? 1.5 : 0.15) * (snap ? 1 : 0.35);
    for (var i = 0; i < R.length; i++) if (Math.abs(t - R[i]) < win) return R[i];
    return snap ? cl(gridT(cfg, t), cfg.lo, cfg.hi) : t;
  }
  function stepT(cfg, t, dir, shift, snap) {
    var st = stepOf(cfg) * (shift ? 5 : 1) * (snap ? 1 : 0.5), cand = t + dir * st, R = roots(cfg), best = null;
    for (var i = 0; i < R.length; i++) {
      var r = R[i];
      if ((dir > 0 && r > t + 1e-7 && r <= cand + 1e-7) || (dir < 0 && r < t - 1e-7 && r >= cand - 1e-7)) { if (best === null || Math.abs(r - t) < Math.abs(best - t)) best = r; }
    }
    if (best !== null) return best;
    return cl(snap ? gridT(cfg, cand) : cand, cfg.lo, cfg.hi);
  }
  function setMode(S, m) {
    var cfg = CG[m]; S.state.mode = m;
    var Q = build(cfg, cfg.start); S.P.E = Q[1]; S.P.F = Q[2]; S.state.t = cfg.start;
  }
  /* a dashed arc around c from angle a0 to a1 (degrees, counterclockwise) */
  function arcPath(S, c, r, a0, a1, col) {
    var p1 = S.px(M.polar(c, r, a0)), p2 = S.px(M.polar(c, r, a1)), R = r * S.sc();
    S.raw('<path d="M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' A' + R.toFixed(1) + ' ' + R.toFixed(1) + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 0 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) + '" fill="none" stroke="' + S.color(col) + '" stroke-width="1.5" stroke-dasharray="3 7"/>');
  }
  /* a length label beside segment ab, on the side away from the point away (a bit farther out than S.seglen, to clear tick marks) */
  function slab(S, a, b, s, col, away) {
    if (!S.opts.meas) return; var m = M.mid(a, b), d = M.unit(M.sub(b, a)), nn = [-d[1], d[0]];
    if (((m[0] - away[0]) * nn[0] + (m[1] - away[1]) * nn[1]) < 0) nn = M.mul(nn, -1);
    S.text(M.add(m, M.mul(nn, 26 / S.sc())), s, col, { size: 15 });
  }
  function markSide(S, T, k, n, col) { var ix = SIDX[k]; S.ticks(T[ix[0]], T[ix[1]], n, col); }
  function markAng(S, T, k, n, col, label) { var i = AIDX[k]; S.arc(T[(i + 1) % 3], T[i], T[(i + 2) % 3], col, label, { r: 24, n: Math.max(1, n), lr: 24 + 6 * Math.max(1, n) }); }

  GEO.labs.congruence = GEO.sim.make({
    id: 'congruence', u: 5, lesson: '5.3', name: 'SSS, SAS, ASA Tester',
    blurb: 'Pick a shortcut, then build a second triangle that matches the given parts. If you can build a different triangle that still matches, that shortcut does not prove congruence. See why SSS, SAS, ASA, AAS, and HL work, and why SSA and AAA don’t.',
    view: function (S) {
      var st = S.state, stack = window.innerWidth < 620;
      if (stack !== !!st.stack) { st.stack = stack; setLayout(stack); if (st.t != null && st.mode) { var Q = build(CG[st.mode], st.t); S.P.E = Q[1]; S.P.F = Q[2]; } }
      return stack ? [-0.7, 8.4, 0, 14.3] : [-0.5, 16, 0, 7];
    },
    round: 1,
    show: ['meas', 'labels', 'grid', 'marks', 'formula', 'snap', 'estimate'],
    opts: [{ k: 'ghost', label: 'Ghost of the original', on: true, tip: 'A dashed copy of △ABC on top of your triangle' },
      { k: 'guide', label: 'Where it must land', on: true, tip: 'A dashed guide showing where the moving point has to be for the last part to match' }],
    points: { E: [14.6, 0.8], F: [8, 3] },
    init: function (S) { setMode(S, S.state.mode || 'SSS'); },
    handles: function (S) { return [hname(CG[S.state.mode || 'SSS'])]; },
    move: function (S, n, q, snap) { var cfg = CG[S.state.mode]; return build(cfg, snapT(cfg, param(cfg, q), snap))[n === 'E' ? 1 : 2]; },
    keyMove: function (S, n, d, shift) {
      var cfg = CG[S.state.mode], t = param(cfg, S.P[n]), dir;
      if (cfg.kind === 'swing') dir = (d[0] < 0 || d[1] > 0) ? 1 : -1; else dir = (d[0] > 0 || d[1] > 0) ? 1 : -1;
      return build(cfg, stepT(cfg, t, dir, shift, S.opts.snap))[n === 'E' ? 1 : 2];
    },
    action: function (S, a) {
      if (a.charAt(0) === 'm' && CG[a.slice(1)]) { setMode(S, a.slice(1)); return true; }
      if (a === 'other') {
        var m = S.state.mode, cfg = CG[m], t = param(cfg, S.P[hname(cfg)]), nt;
        if (m === 'SSA') {
          /* the root farthest from the original is the other triangle; pressing again goes back to the original */
          var R = roots(cfg), oth = R[0], org = R[0];
          for (var i = 1; i < R.length; i++) { if (Math.abs(R[i] - cfg.t.b) > Math.abs(oth - cfg.t.b)) oth = R[i]; if (Math.abs(R[i] - cfg.t.b) < Math.abs(org - cfg.t.b)) org = R[i]; }
          nt = Math.abs(t - oth) < 1e-6 ? org : oth;
        }
        else if (m === 'AAA') nt = Math.abs(t - 3.5) < 0.01 ? 7 : 3.5;
        else return false;
        var Q = build(cfg, nt); S.P.E = Q[1]; S.P.F = Q[2]; return true;
      }
      return false;
    },
    draw: function (S) {
      var st = S.state, mode = st.mode || 'SSS', cfg = CG[mode], T = target(cfg), t = param(cfg, S.P[hname(cfg)]);
      var Q = build(cfg, t); S.P.E = Q[1]; S.P.F = Q[2]; st.t = t;
      var mt = meas3(T), mq = meas3(Q), gap = cfg.chk ? mq[SKEY[cfg.chk]] - mt[SKEY[cfg.chk]] : 0;
      var match = Math.abs(gap) < (cfg.chk && cfg.chk.length === 1 ? 0.05 : 0.005);
      var cong = Math.abs(mq.s01 - mt.s01) < 0.01 && Math.abs(mq.s12 - mt.s12) < 0.01 && Math.abs(mq.s20 - mt.s20) < 0.01;
      st.mt = mt; st.mq = mq; st.match = match; st.cong = match && cong; st.diff = match && !cong;
      st.found = st.found || {}; var f = st.found[mode] = st.found[mode] || {};
      if (st.cong) f.same = true; if (st.diff) f.diff = true;
      var tc = cen3(T), qc = cen3(Q), qcol = !match ? 'e' : (cong ? 'f' : 'c');
      /* divider and captions */
      if (st.stack) { S.seg([-0.5, 7.15], [8.2, 7.15], 'grid', { w: 2, dash: '6 6' }); S.text([8.1, 13.85], 'The original', 'mute', { size: 15, anchor: 'end' }); S.text([8.1, 6.75], 'Your triangle', 'mute', { size: 15, anchor: 'end' }); }
      else { S.seg([8, 0.15], [8, 6.85], 'grid', { w: 2, dash: '6 6' }); S.text([4, 6.55], 'The original', 'mute', { size: 15 }); S.text([12.3, 6.55], 'Your triangle', 'mute', { size: 15 }); }
      /* the path the free point moves on */
      if (cfg.kind === 'swing') arcPath(S, D0, cfg.r, cfg.lo, cfg.hi, 'mute');
      else if (cfg.kind === 'ray') S.seg(D0, M.polar(D0, cfg.hi + 0.2, cfg.ang), 'mute', { dash: '3 7', w: 1.5 });
      else { S.seg([D0[0], D0[1]], [D0[0] + cfg.hi + 0.2, D0[1]], 'mute', { dash: '3 7', w: 1.5 }); S.seg(D0, M.polar(D0, 7.5, cfg.aA), 'mute', { dash: '3 7', w: 1.5, op: 0.6 }); }
      /* where the moving point has to land */
      if (S.opts.guide && cfg.chk) {
        if (cfg.chk === 'BC') S.circle(Q[1], mt.s12, 'f', { dash: '5 6', w: 1.5 });
        else if (cfg.chk === 'CA') S.circle(D0, mt.s20, 'f', { dash: '5 6', w: 1.5 });
        else if (cfg.chk === 'B') S.seg(Q[1], M.polar(Q[1], 6.4, 180 - mt.a1), 'f', { dash: '5 6', w: 1.5 });
      }
      /* the original */
      S.poly(T, 'a', { fill: 'a', fop: 0.12 });
      var i, k;
      for (i = 0; i < cfg.sides.length; i++) { k = cfg.sides[i][0]; markSide(S, T, k, cfg.sides[i][1], 'b'); slab(S, T[SIDX[k][0]], T[SIDX[k][1]], S.num(S.len(mt[SKEY[k]])), 'b', tc); }
      for (i = 0; i < cfg.angs.length; i++) { k = cfg.angs[i][0]; markAng(S, T, k, cfg.angs[i][1], 'b', null); }
      lab(S, T[0], 'A', tc); lab(S, T[1], 'B', tc); lab(S, T[2], 'C', tc);
      /* the ghost of the original, slid over onto D */
      if (S.opts.ghost) S.poly(T.map(function (p) { return M.add(p, M.sub(D0, A0)); }), 'mute', { dash: '6 5', w: 2 });
      /* your triangle */
      S.poly(Q, qcol, { fill: qcol, fop: 0.14 });
      var built = {}; cfg.built.forEach(function (b) { built[b] = true; });
      for (i = 0; i < cfg.sides.length; i++) { k = cfg.sides[i][0]; if (built[k] || (k === cfg.chk && match)) markSide(S, Q, k, cfg.sides[i][1], 'b'); }
      for (i = 0; i < cfg.angs.length; i++) { k = cfg.angs[i][0]; if (built[k] || (k === cfg.chk && match)) markAng(S, Q, k, cfg.angs[i][1], 'b', k === cfg.chk ? null : false); }
      if (cfg.chk && cfg.chk.length === 2) { var ix = SIDX[cfg.chk]; slab(S, Q[ix[0]], Q[ix[1]], S.num(S.len(mq[SKEY[cfg.chk]])), match ? 'f' : 'c', qc); }
      if (cfg.chk === 'B' && !match) S.arc(Q[0], Q[1], Q[2], 'c', null, { r: 26 });
      lab(S, Q[0], 'D', qc); lab(S, Q[1], 'E', qc); lab(S, Q[2], 'F', qc);
      var word = !match ? 'does not match yet' : (cong ? 'matches and is congruent to triangle A B C' : 'matches every given part but is a different triangle');
      return { alt: mode + ' tester. The original triangle A B C is on the left. Your triangle D E F is on the right and ' + word + '.', say: mode + '. Your triangle ' + word + '.' };
    },
    side: function (S) {
      var st = S.state, mode = st.mode || 'SSS', cfg = CG[mode], mt = st.mt, mq = st.mq, h = '';
      h += '<p style="margin:0 0 6px"><b>Pick a shortcut:</b></p><div class="chips" role="group" aria-label="Pick a shortcut">' + ORDER.map(function (m) { return '<button class="k-btn ' + (m === mode ? 'k-primary' : 'k-tertiary') + '" type="button" data-a="m' + m + '" aria-pressed="' + (m === mode) + '">' + m + '</button>'; }).join('') + '</div>';
      h += '<p class="big">' + mode + ': ' + cfg.full + '</p>';
      h += '<p><b>Given:</b> ' + cfg.given + '</p><p>' + cfg.task + '</p>';
      var rows = [['AB', 'Side'], ['BC', 'Side'], ['CA', 'Side'], ['A', 'Angle'], ['B', 'Angle'], ['C', 'Angle']], giv = {};
      cfg.sides.forEach(function (x) { giv[x[0]] = 1; }); cfg.angs.forEach(function (x) { giv[x[0]] = 1; });
      h += '<table><tr><th>Part</th><th>△ABC</th><th>△DEF</th></tr>' + rows.map(function (r) {
        var k = r[0], isA = k.length === 1, kk = SKEY[k], v1 = isA ? S.deg(mt[kk]) : S.len(mt[kk]), v2 = isA ? S.deg(mq[kk]) : S.len(mq[kk]);
        var same = Math.abs(mt[kk] - mq[kk]) < (isA ? 0.05 : 0.005);
        var n1 = (isA ? '∠' : '') + k, n2 = (isA ? '∠' : '') + defName(k);
        return '<tr' + (giv[k] ? ' style="font-weight:700"' : '') + '><td>' + n1 + ' / ' + n2 + (giv[k] ? ' (given)' : '') + '</td><td>' + S.num(v1) + '</td><td>' + S.num(v2) + (same && !S.hidden() ? ' ✓' : '') + '</td></tr>';
      }).join('') + '</table>';
      if (!st.match) {
        var k = cfg.chk, isA = k.length === 1, kk = SKEY[k];
        h += '<p class="chno">Not a match yet: ' + (isA ? '∠' : '') + defName(k) + ' is ' + S.num(isA ? S.deg(mq[kk]) : S.len(mq[kk])) + ', but it must be ' + S.num(isA ? S.deg(mt[kk]) : S.len(mt[kk])) + ' (the same as ' + (isA ? '∠' : '') + k + ').</p>';
      } else if (st.diff) {
        h += '<p class="chno"><b>A different triangle!</b> △DEF matches every given part, but it is NOT congruent to △ABC. So ' + mode + ' does NOT prove triangles congruent.</p>';
      } else if (cfg.ok) {
        h += '<p class="chok">✓ Match! △DEF ≅ △ABC. Keep dragging: no other spot matches, so ' + mode + ' proves the triangles are congruent.</p>';
      } else {
        h += '<p class="chok">✓ Match, and △DEF ≅ △ABC. But is this the only triangle that matches? Keep looking.</p>';
      }
      if (mode === 'SSA') h += '<button class="k-btn k-secondary" type="button" data-a="other">Show the other possible triangle</button>';
      if (mode === 'AAA') h += '<button class="k-btn k-secondary" type="button" data-a="other">Show another possible triangle</button>';
      if (S.opts.formula) {
        var R = {
          SSS: '<b>SSS Congruence Theorem:</b> if three sides of one triangle are congruent to three sides of another triangle, then the triangles are congruent.',
          SAS: '<b>SAS Congruence Theorem:</b> if two sides and the <b>included angle</b> (the angle between them) of one triangle are congruent to two sides and the included angle of another triangle, then the triangles are congruent.',
          ASA: '<b>ASA Congruence Theorem:</b> if two angles and the <b>included side</b> (the side between them) of one triangle are congruent to two angles and the included side of another triangle, then the triangles are congruent.',
          AAS: '<b>AAS Congruence Theorem:</b> if two angles and a side that is NOT between them are congruent to the matching parts of another triangle, then the triangles are congruent. (By the Third Angles Theorem, the third angles match too, so it becomes ASA.)',
          HL: '<b>HL Congruence Theorem:</b> if the hypotenuse and one leg of a right triangle are congruent to the hypotenuse and one leg of another right triangle, then the triangles are congruent. It only works for right triangles.',
          SSA: '<b>SSA is not a congruence theorem.</b> The side across from the angle can swing in to two different places, so two different triangles can match. (When the angle is a right angle, this is HL, which does work.)',
          AAA: '<b>AAA is not a congruence theorem.</b> Matching angles give the same shape, but not always the same size. Triangles like these are <b>similar</b>, not congruent.'
        };
        h += '<p class="rule">' + R[mode] + '</p>';
      }
      return h;
    },
    predict: { q: 'Two triangles have two matching sides and a matching angle that is NOT between those sides (SSA). Must the triangles be congruent?', c: ['Yes, always', 'No, not always', 'Only if the sides are long'], a: 1,
      why: 'SSA does not always work. The side across from the angle can swing in to two different places, making two different triangles. Try it with the SSA button.' },
    challenges: [
      { text: 'SSS: build a triangle that matches all three sides. Then try to find a second spot that also matches.', setup: function (S) { setMode(S, 'SSS'); },
        check: function (S) { return S.state.mode === 'SSS' && S.state.cong; }, hint: 'Swing point F until the green dashed circle passes through it. That is where EF = BC.', why: 'There is only one spot. Three side lengths lock the triangle into one size and shape, so SSS proves congruence.' },
      { text: 'SSA: find a triangle that matches every given part but is NOT congruent to △ABC.', setup: function (S) { setMode(S, 'SSA'); },
        check: function (S) { return S.state.mode === 'SSA' && S.state.diff; }, hint: 'The green dashed circle crosses F’s ray in two places. Try the spot closer to D.', why: 'Two different triangles match the same two sides and angle, so SSA does not prove congruence.' },
      { text: 'AAA: make a triangle with the same three angles as △ABC that is a different size.', setup: function (S) { setMode(S, 'AAA'); },
        check: function (S) { return S.state.mode === 'AAA' && S.state.diff; }, hint: 'Slide point E left or right.', why: 'Same angles, same shape, different size. The triangles are similar, not congruent, so AAA does not prove congruence.' },
      { text: 'HL: build the right triangle that matches the leg and the hypotenuse.', setup: function (S) { setMode(S, 'HL'); },
        check: function (S) { return S.state.mode === 'HL' && S.state.cong; }, hint: 'Slide F up or down until EF = BC. Look at where the green circle crosses the vertical side.', why: 'The hypotenuse can reach the vertical leg at only one spot, so HL works for right triangles.' },
      { text: 'AAS: build a triangle that matches ∠A, ∠B, and side BC.', setup: function (S) { setMode(S, 'AAS'); },
        check: function (S) { return S.state.mode === 'AAS' && S.state.cong; }, hint: 'The angles are already right. Slide E until EF = BC.', why: 'Only one size fits that side, so AAS works. The third angles match too, so it is really ASA in disguise.' }
    ]
  });

  /* =====================================================================
     2. Triangle Centers (Unit 6, lessons 6.2 and 6.3)
     ===================================================================== */
  function circumO(A, B, C) {
    var d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
    var a2 = A[0] * A[0] + A[1] * A[1], b2 = B[0] * B[0] + B[1] * B[1], c2 = C[0] * C[0] + C[1] * C[1];
    return [(a2 * (B[1] - C[1]) + b2 * (C[1] - A[1]) + c2 * (A[1] - B[1])) / d, (a2 * (C[0] - B[0]) + b2 * (A[0] - C[0]) + c2 * (B[0] - A[0])) / d];
  }
  var VN = ['A', 'B', 'C'], SN = ['BC', 'CA', 'AB']; /* side i is across from vertex i */
  /* where is X compared with triangle T? {k:'in'|'on'|'out'|'vertex', i: side or vertex index} */
  function whereIs(X, T) {
    var o = M.area(T) > 0 ? 1 : -1, tol = 0.02, i, d = [];
    for (i = 0; i < 3; i++) if (M.d(X, T[i]) < tol) return { k: 'vertex', i: i };
    for (i = 0; i < 3; i++) { var p = T[(i + 1) % 3], q = T[(i + 2) % 3]; d.push(o * cross(M.sub(q, p), M.sub(X, p)) / M.d(p, q)); }
    var mn = Math.min(d[0], d[1], d[2]), mi = d.indexOf(mn);
    if (mn > tol) return { k: 'in' };
    if (mn < -tol) { var neg = d.filter(function (x) { return x < -tol; }).length; if (neg === 2) { for (i = 0; i < 3; i++) if (d[i] >= -tol) return { k: 'beyond', i: i }; } return { k: 'out', i: mi }; }
    return { k: 'on', i: mi };
  }
  function triOK(T) { var a = Math.abs(M.area(T)); return a > 0.9 && M.d(T[0], T[1]) > 0.9 && M.d(T[1], T[2]) > 0.9 && M.d(T[2], T[0]) > 0.9; }
  function centers(T) {
    var A = T[0], B = T[1], C = T[2], a = M.d(B, C), b = M.d(C, A), c = M.d(A, B), per = a + b + c;
    var O = circumO(A, B, C), I = [(a * A[0] + b * B[0] + c * C[0]) / per, (a * A[1] + b * B[1] + c * C[1]) / per];
    var G = cen3(T), H = [A[0] + B[0] + C[0] - 2 * O[0], A[1] + B[1] + C[1] - 2 * O[1]];
    var ang = [M.ang(B, A, C), M.ang(A, B, C), M.ang(A, C, B)];
    var cs = [dot(M.sub(B, A), M.sub(C, A)) / (b * c), dot(M.sub(A, B), M.sub(C, B)) / (a * c), dot(M.sub(A, C), M.sub(B, C)) / (a * b)];
    var big = 0; for (var i = 1; i < 3; i++) if (ang[i] > ang[big]) big = i;
    var type = Math.abs(cs[big]) < 1e-6 ? 'right' : (cs[big] < 0 ? 'obtuse' : 'acute');
    return { O: O, I: I, G: G, H: H, R: M.d(O, A), r: 2 * Math.abs(M.area(T)) / per, ang: ang, big: big, type: type, s: [a, b, c] };
  }
  function inView(p) { return p[0] > -6.6 && p[0] < 6.6 && p[1] > -4.7 && p[1] < 4.7; }
  GEO.labs.centers = GEO.sim.make({
    id: 'centers', u: 6, lesson: '6.3', name: 'Triangle Centers',
    blurb: 'Drag the corners and watch the four centers move: the circumcenter and incenter (lesson 6.2) and the centroid and orthocenter (lesson 6.3). Turn each one on in the Show panel, and find when they line up on the Euler line.',
    view: [-6.6, 6.6, -4.7, 4.7], round: 1, show: ['meas', 'labels', 'grid', 'marks', 'formula', 'snap', 'estimate'],
    opts: [{ k: 'circ', label: 'Circumcenter', on: true, tip: 'Perpendicular bisectors of the sides and the circle through the three corners' },
      { k: 'inc', label: 'Incenter', on: false, tip: 'Angle bisectors and the circle that fits inside' },
      { k: 'cen', label: 'Centroid', on: false, tip: 'Medians, with the 2 : 1 split' },
      { k: 'orth', label: 'Orthocenter', on: false, tip: 'Altitudes, extended when the triangle is obtuse' },
      { k: 'euler', label: 'Euler line', on: false, tip: 'The line through the circumcenter, centroid, and orthocenter' }],
    points: { A: [-4, -3], B: [4, -3], C: [-1, 3] },
    random: function () { for (var n = 0; n < 200; n++) { var T = [[rnd(-6, -1), rnd(-4, 0)], [rnd(1, 6), rnd(-4, 0)], [rnd(-4, 4), rnd(1, 4)]]; if (triOK(T) && Math.abs(M.area(T)) > 8) return { A: T[0], B: T[1], C: T[2] }; } return { A: [-4, -3], B: [4, -3], C: [-1, 3] }; },
    move: function (S, n, q, snap) {
      q = [cl(q[0], -6.2, 6.2), cl(q[1], -4.3, 4.3)];
      if (snap) q = [Math.round(q[0]), Math.round(q[1])];
      var T = ['A', 'B', 'C'].map(function (k) { return k === n ? q : S.P[k]; });
      return triOK(T) ? q : S.P[n].slice();
    },
    draw: function (S) {
      var P = S.P, T = [P.A, P.B, P.C], K = centers(T), o = S.opts, i, st = S.state;
      st.K = K; st.T = T;
      var G0 = K.G;
      /* circumcenter: perpendicular bisectors + circumscribed circle */
      if (o.circ) {
        S.circle(K.O, K.R, 'a', { w: 2 });
        for (i = 0; i < 3; i++) { var p = T[(i + 1) % 3], q = T[(i + 2) % 3], m = M.mid(p, q), nv = [-(q[1] - p[1]), q[0] - p[0]]; S.line(m, M.add(m, nv), 'a', { dash: '7 6', w: 2 }); S.arc(q, m, M.add(m, nv), 'a', false, { r: 14 }); S.ticks(p, m, i + 1, 'a'); S.ticks(m, q, i + 1, 'a'); }
      }
      /* incenter: angle bisectors + inscribed circle */
      if (o.inc) {
        S.circle(K.I, K.r, 'e', { w: 2 });
        for (i = 0; i < 3; i++) {
          var v = T[i], p1 = T[(i + 1) % 3], p2 = T[(i + 2) % 3], l1 = M.d(v, p1), l2 = M.d(v, p2), ft = M.add(p1, M.mul(M.sub(p2, p1), l1 / (l1 + l2)));
          S.seg(v, ft, 'e', { dash: '7 6', w: 2 });
          S.arc(p1, v, ft, 'e', false, { r: 20 + i * 4, n: 1 }); S.arc(ft, v, p2, 'e', false, { r: 20 + i * 4, n: 1 });
          if (i === 0) { var fI = M.foot(K.I, p1, p2); S.seg(K.I, fI, 'e', { w: 1.5 }); }
        }
      }
      /* orthocenter: altitudes (and side lines extended when needed) */
      if (o.orth) {
        for (i = 0; i < 3; i++) {
          var vv = T[i], s1 = T[(i + 1) % 3], s2 = T[(i + 2) % 3], f = M.foot(vv, s1, s2);
          var u = dot(M.sub(f, s1), M.sub(s2, s1)) / dot(M.sub(s2, s1), M.sub(s2, s1));
          if (u < -0.001) S.seg(s1, f, 'mute', { dash: '4 5', w: 1.5 }); else if (u > 1.001) S.seg(s2, f, 'mute', { dash: '4 5', w: 1.5 });
          S.seg(vv, f, 'd', { w: 2.5 });
          var far = M.d(f, s1) > M.d(f, s2) ? s1 : s2; S.arc(vv, f, far, 'd', false, { r: 12 });
          /* if H is not between the corner and the foot, extend the altitude out to H */
          var hu = dot(M.sub(K.H, vv), M.sub(f, vv)) / (dot(M.sub(f, vv), M.sub(f, vv)) || 1);
          if (hu > 1.001) S.seg(f, K.H, 'd', { dash: '4 5', w: 1.5 }); else if (hu < -0.001) S.seg(vv, K.H, 'd', { dash: '4 5', w: 1.5 });
        }
      }
      /* centroid: medians */
      if (o.cen) {
        for (i = 0; i < 3; i++) { var mm = M.mid(T[(i + 1) % 3], T[(i + 2) % 3]); S.seg(T[i], mm, 'b', { w: 2.5 }); S.dot(mm, 'b', 4); }
        var ma = M.mid(T[1], T[2]), nrm = M.unit([-(ma[1] - T[0][1]), ma[0] - T[0][0]]);
        if (dot(nrm, M.sub(T[1], T[0])) < 0) nrm = M.mul(nrm, -1);
        var off = M.mul(nrm, 16 / S.sc());
        S.text(M.add(M.mid(T[0], K.G), off), S.opts.meas ? S.num(S.len(M.d(T[0], K.G))) : '2', 'b', { size: 15 });
        S.text(M.add(M.mid(K.G, ma), off), S.opts.meas ? S.num(S.len(M.d(K.G, ma))) : '1', 'b', { size: 15 });
      }
      /* Euler line */
      var eu = M.d(K.O, K.H) > 0.05;
      if (o.euler && eu) S.line(K.O, K.H, 'f', { w: 2.5 });
      S.poly(T, 'ink', { fill: 'ink', fop: 0.06, w: 3 });
      /* center dots and names */
      function cdot(p, c, s) { if (!inView(p)) return; S.dot(p, c, 6); S.text(M.add(p, [0.32, 0.32]), s, c, { size: 16 }); }
      if (o.circ || o.euler) cdot(K.O, 'a', 'P');
      if (o.inc) cdot(K.I, 'e', 'I');
      if (o.cen || o.euler) cdot(K.G, 'b', 'G');
      if (o.orth || o.euler) cdot(K.H, 'd', 'H');
      lab(S, P.A, 'A', G0); lab(S, P.B, 'B', G0); lab(S, P.C, 'C', G0);
      var wO = whereIs(K.O, T), wH = whereIs(K.H, T);
      st.wO = wO; st.wH = wH;
      st.spread = Math.max(M.d(K.O, K.I), M.d(K.O, K.G), M.d(K.O, K.H), M.d(K.I, K.G), M.d(K.I, K.H), M.d(K.G, K.H));
      var s = K.s; st.iso = Math.abs(s[0] - s[1]) < 1e-6 || Math.abs(s[1] - s[2]) < 1e-6 || Math.abs(s[0] - s[2]) < 1e-6;
      return { alt: 'Triangle ABC, ' + K.type + '. The circumcenter is ' + (wO.k === 'in' ? 'inside' : wO.k !== 'on' && wO.k !== 'vertex' ? 'outside' : 'on the triangle') + '.', say: 'This is ' + (K.type === 'right' ? 'a ' : 'an ') + K.type + ' triangle. The circumcenter is ' + (wO.k === 'in' ? 'inside' : wO.k !== 'on' && wO.k !== 'vertex' ? 'outside' : 'on the triangle') + '. The orthocenter is ' + (wH.k === 'in' ? 'inside' : wH.k !== 'on' && wH.k !== 'vertex' ? 'outside' : 'on a corner') + '.' };
    },
    side: function (S) {
      var st = S.state, K = st.K, o = S.opts, h = '', bigN = VN[K.big];
      var art = K.type === 'acute' ? 'An acute' : (K.type === 'right' ? 'A right' : 'An obtuse');
      h += '<p class="big">' + art + ' triangle</p>';
      h += '<p>The largest angle is ∠' + bigN + ' = ' + S.num(S.deg(K.ang[K.big])) + '. ' + (K.type === 'acute' ? 'Every angle is less than 90°.' : K.type === 'right' ? '∠' + bigN + ' is a right angle, so side ' + SN[K.big] + ' is the hypotenuse.' : 'It is more than 90°.') + '</p>';
      function where(w, name) {
        if (w.k === 'in') return 'inside';
        if (w.k === 'vertex') return 'on corner ' + VN[w.i];
        if (w.k === 'on') return 'on side ' + SN[w.i] + (name === 'P' ? ', at its midpoint' : '');
        if (w.k === 'beyond') return 'outside, beyond corner ' + VN[w.i];
        return 'outside, past side ' + SN[w.i];
      }
      var rows = [];
      if (o.circ) rows.push(['a', 'Circumcenter P', where(st.wO, 'P'), 'perpendicular bisectors', K.O]);
      if (o.inc) rows.push(['e', 'Incenter I', 'inside', 'angle bisectors', K.I]);
      if (o.cen) rows.push(['b', 'Centroid G', 'inside', 'medians', K.G]);
      if (o.orth) rows.push(['d', 'Orthocenter H', where(st.wH, 'H'), 'altitudes', K.H]);
      if (!rows.length) h += '<p class="chno">Turn on a center in the Show panel below.</p>';
      else h += '<table><tr><th>Center</th><th>Where</th><th>Where these meet</th></tr>' + rows.map(function (r) {
        return '<tr><td><span style="color:' + S.color(r[0]) + '">●</span> ' + r[1] + '</td><td>' + r[2] + (inView(r[4]) ? '' : ' (off the screen)') + '</td><td>' + r[3] + '</td></tr>';
      }).join('') + '</table>';
      if (o.circ) {
        h += '<p><b>Circumcenter:</b> PA = PB = PC = ' + S.num(S.len(K.R)) + '. The circle through all three corners is centered at P.';
        if (K.type === 'right') h += ' In a right triangle, P is the midpoint of the hypotenuse.';
        h += '</p>';
      }
      if (o.inc) h += '<p><b>Incenter:</b> I is ' + S.num(S.len(K.r)) + ' from every side. The circle inside touches all three sides. The incenter is always inside.</p>';
      if (o.cen) { var ma = M.mid(st.T[1], st.T[2]); h += '<p><b>Centroid:</b> on the median from A, AG = ' + S.num(S.len(M.d(st.T[0], K.G))) + ' and G to the midpoint of BC = ' + S.num(S.len(M.d(K.G, ma))) + '. Divide: ' + S.num(S.fmt(M.d(st.T[0], K.G) / M.d(K.G, ma))) + '. The corner piece is always twice as long (2 : 1). The centroid is always inside.</p>'; }
      if (o.orth) h += '<p><b>Orthocenter:</b> ' + (K.type === 'acute' ? 'inside, because the triangle is acute.' : K.type === 'right' ? 'on the corner with the right angle, because the two legs are altitudes.' : 'outside, because the triangle is obtuse. The dashed lines extend the altitudes until they meet.') + '</p>';
      if (o.euler) h += M.d(K.O, K.H) > 0.05 ? '<p><b>Euler line:</b> P, G, and H are on one line. PG = ' + S.num(S.len(M.d(K.O, K.G))) + ' and GH = ' + S.num(S.len(M.d(K.G, K.H))) + '. GH ÷ PG = ' + S.num(S.fmt(M.d(K.G, K.H) / M.d(K.O, K.G))) + ': GH is always twice PG.</p>'
        : '<p><b>Euler line:</b> P, G, and H are the same point here, so there is no line. That happens in an equilateral triangle.</p>';
      if (st.spread < 0.3) h += '<p class="chok">All four centers are (almost) the same point. The triangle is (almost) equilateral.</p>';
      if (o.formula) {
        var R = [];
        if (o.circ) R.push('<b>Circumcenter Theorem:</b> the perpendicular bisectors of a triangle meet at a point that is equidistant from the vertices (PA = PB = PC).');
        if (o.inc) R.push('<b>Incenter Theorem:</b> the angle bisectors of a triangle meet at a point that is equidistant from the sides.');
        if (o.cen) R.push('<b>Centroid Theorem:</b> the centroid is 2/3 of the way from each vertex to the midpoint of the opposite side.');
        if (o.orth) R.push('The lines containing the altitudes of a triangle meet at one point, the <b>orthocenter</b>.');
        if (o.euler) R.push('In any triangle that is not equilateral, the circumcenter, centroid, and orthocenter lie on one line, the <b>Euler line</b>.');
        if (R.length) h += '<p class="rule">' + R.join('<br>') + '</p>';
      }
      return h;
    },
    predict: { q: 'You stretch a triangle until one angle is obtuse (more than 90°). Where does the circumcenter go?', c: ['Inside the triangle', 'On one of the sides', 'Outside the triangle'], a: 2,
      why: 'In an obtuse triangle, the perpendicular bisectors meet outside, past the longest side. In a right triangle they meet on the hypotenuse, and in an acute triangle they meet inside.' },
    challenges: [
      { text: 'Move the corners so the circumcenter P is outside the triangle.', setup: function (S) { S.opts.circ = true; }, check: function (S) { return S.opts.circ && (S.state.wO.k === 'out' || S.state.wO.k === 'beyond'); },
        hint: 'Make one angle wide (more than 90°).', why: 'The triangle is obtuse. The circumcenter lands outside, past the longest side.' },
      { text: 'Turn on Orthocenter, and move the corners so H lands exactly on a corner.', check: function (S) { return S.opts.orth && S.state.wH.k === 'vertex'; },
        hint: 'Make a right angle. Grid lines can help: one side straight across and one straight up.', why: 'In a right triangle, the two legs are altitudes, so they meet at the right angle’s corner. The circumcenter is at the midpoint of the hypotenuse.' },
      { text: 'Turn on the Euler line. Make an isosceles triangle (two equal sides) and watch where the line goes.', check: function (S) { return S.opts.euler && S.state.iso && S.state.spread > 0.05; },
        hint: 'Try A at (−3, −3), B at (3, −3), and C anywhere on the line x = 0.', why: 'In an isosceles triangle, the Euler line is the line of symmetry. It runs straight through the top corner and the midpoint of the base.' },
      { text: 'Turn on all four centers. Make them all land on (almost) the same point.', setup: function (S) { S.opts.circ = S.opts.inc = S.opts.cen = S.opts.orth = true; }, check: function (S) { return S.state.spread < 0.3; },
        hint: 'Make all three sides about the same length. Dots on grid points can’t make a perfect equilateral triangle, so close counts.', why: 'In an equilateral triangle, all four centers are the same point.' },
      { text: 'Make the orthocenter H land outside the triangle.', setup: function (S) { S.opts.orth = true; }, check: function (S) { return S.opts.orth && (S.state.wH.k === 'out' || S.state.wH.k === 'beyond'); },
        hint: 'Same trick as the first challenge.', why: 'An obtuse triangle’s altitudes have to be extended, and they meet outside the triangle.' }
    ]
  });

  /* =====================================================================
     3. Can It Be a Triangle? (Unit 6, lesson 6.5)
     Three sticks a, b, c. Drag the end of each stick on the bars at the bottom.
     The longest stick becomes the base; the other two hinge at its ends and swing up.
     Side a is across from A, b across from B, c across from C.
     ===================================================================== */
  var ROW = { a: -1.2, b: -2.2, c: -3.2 }, SCOL = { a: 'a', b: 'd', c: 'c' }, MAXL = 10;
  function L10(S, k) { return Math.round(S.P[k][0] * 10); }
  function lt(v10) { return String(v10 / 10); }
  function semi(S, c, r, col) {
    var p1 = S.px([c[0] + r, c[1]]), p2 = S.px([c[0] - r, c[1]]), R = r * S.sc();
    S.raw('<path d="M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' A' + R.toFixed(1) + ' ' + R.toFixed(1) + ' 0 0 0 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) + '" fill="none" stroke="' + S.color(col) + '" stroke-width="1.5" stroke-dasharray="4 6" opacity=".8"/>');
  }
  function stickState(S) {
    var v = { a: L10(S, 'a'), b: L10(S, 'b'), c: L10(S, 'c') };
    var big = v.c >= v.a && v.c >= v.b ? 'c' : (v.b >= v.a ? 'b' : 'a');
    var others = { a: ['c', 'b'], b: ['c', 'a'], c: ['b', 'a'] }[big]; /* [stick hinged at the left end, stick hinged at the right end] */
    var sum = v[others[0]] + v[others[1]];
    return { v: v, big: big, others: others, sum: sum, close: sum > v[big], flat: sum === v[big] };
  }
  GEO.labs.inequality = GEO.sim.make({
    id: 'inequality', u: 6, lesson: '6.5', name: 'Can It Be a Triangle?',
    blurb: 'Set three stick lengths and try to close the triangle. It only closes when the two shorter sticks add up to more than the longest one. Then see why the longest side is across from the largest angle.',
    view: [-1.4, 11.4, -4.1, 9.5], show: ['meas', 'labels', 'grid', 'marks', 'formula', 'snap', 'estimate'],
    opts: [{ k: 'checks', label: 'Show the three checks', on: true, tip: 'Test a + b > c, a + c > b, and b + c > a' },
      { k: 'swing', label: 'Swing paths', on: true, tip: 'Dashed arcs show every spot the tip of each hinged stick can reach' }],
    points: { a: [5, ROW.a], b: [6, ROW.b], c: [7, ROW.c] },
    handleName: function (n) { return 'End of stick ' + n; },
    random: function () { return { a: [rnd(2, 9), ROW.a], b: [rnd(2, 9), ROW.b], c: [rnd(2, 9), ROW.c] }; },
    move: function (S, n, q, snap) { var x = snap ? Math.round(q[0]) : Math.round(q[0] * 10) / 10; return [cl(x, 1, MAXL), ROW[n]]; },
    keyMove: function (S, n, d, shift) { var dir = (d[0] > 0 || d[1] > 0) ? 1 : -1, st = (S.opts.snap ? 1 : 0.1) * (shift ? 5 : 1), x = Math.round((S.P[n][0] + dir * st) * 10) / 10; if (S.opts.snap) x = Math.round(x); return [cl(x, 1, MAXL), ROW[n]]; },
    draw: function (S) {
      var K = stickState(S), v = K.v, st = S.state, k;
      st.K = K;
      /* the three length bars */
      ['a', 'b', 'c'].forEach(function (n) {
        var y = ROW[n];
        S.seg([0, y], [MAXL, y], 'grid', { w: 10 });
        S.seg([0, y], [v[n] / 10, y], SCOL[n], { w: 8 });
        S.text([-0.7, y], n, SCOL[n], { size: 18 });
        S.text([v[n] / 10 + 0.55, y + 0.42], S.num(lt(v[n])), SCOL[n], { size: 14, anchor: 'start' });
      });
      for (var x = 0; x <= MAXL; x += 2) S.text([x, -3.8], String(x), 'mute', { size: 12, bold: false });
      /* base = the longest stick, centered */
      var Lb = v[K.big] / 10, u = [5 - Lb / 2, 0], w = [5 + Lb / 2, 0];
      var leftS = K.others[0], rightS = K.others[1], s1 = v[leftS] / 10, s2 = v[rightS] / 10;
      /* vertex names: side x is across from vertex X */
      var VX = { a: 'A', b: 'B', c: 'C' }, apexN = VX[K.big], leftN = VX[rightS], rightN = VX[leftS];
      if (S.opts.swing) { semi(S, u, s1, SCOL[leftS]); semi(S, w, s2, SCOL[rightS]); }
      S.seg(u, w, SCOL[K.big], { w: 8 });
      var apex = null;
      if (K.close) {
        var dx = (Lb * Lb + s1 * s1 - s2 * s2) / (2 * Lb); apex = [u[0] + dx, Math.sqrt(Math.max(0, s1 * s1 - dx * dx))];
        S.poly([u, w, apex], 'ink', { fill: 'ink', fop: 0.06, w: 0.01 });
        S.seg(u, apex, SCOL[leftS], { w: 8 }); S.seg(w, apex, SCOL[rightS], { w: 8 });
        var T = { }; T[leftN] = u; T[rightN] = w; T[apexN] = apex;
        var angs = { A: M.ang(T.B, T.A, T.C), B: M.ang(T.A, T.B, T.C), C: M.ang(T.A, T.C, T.B) };
        st.angs = angs;
        ['A', 'B', 'C'].forEach(function (V) { var o2 = ['A', 'B', 'C'].filter(function (z) { return z !== V; }); S.arc(T[o2[0]], T[V], T[o2[1]], SCOL[V.toLowerCase()], null, { r: 24 }); });
        var gc = cen3([u, w, apex]);
        S.seglen(u, apex, S.num(lt(v[leftS])), SCOL[leftS], gc); S.seglen(w, apex, S.num(lt(v[rightS])), SCOL[rightS], gc); if (S.opts.meas) S.text([5, 18 / S.sc()], S.num(lt(v[K.big])), SCOL[K.big], { size: 15 });
        lab(S, u, leftN, gc); lab(S, w, rightN, gc); lab(S, apex, apexN, gc);
      } else {
        /* the best try: both sticks lie flat, pointing at each other */
        var y0 = 0.32, tipL = [u[0] + s1, y0], tipR = [w[0] - s2, y0];
        S.seg([u[0], y0], tipL, SCOL[leftS], { w: 7 }); S.seg([w[0], y0], tipR, SCOL[rightS], { w: 7 });
        if (K.flat) { S.dot(tipL, 'ink', 5); S.text([tipL[0], 1.05], S.num('flat: ' + lt(v[leftS]) + ' + ' + lt(v[rightS]) + ' = ' + lt(v[K.big])), 'b', { size: 15 }); }
        else {
          S.seg([tipL[0], 0.85], [tipR[0], 0.85], 'c', { w: 2.5 }); S.seg([tipL[0], 0.65], [tipL[0], 1.05], 'c', { w: 2.5 }); S.seg([tipR[0], 0.65], [tipR[0], 1.05], 'c', { w: 2.5 });
          S.text([(tipL[0] + tipR[0]) / 2, 1.4], S.num('short by ' + lt(v[K.big] - K.sum)), 'c', { size: 15 });
        }
        lab(S, u, leftN, [u[0] + 1, 1]); lab(S, w, rightN, [w[0] - 1, 1]);
      }
      var say = 'Sticks ' + lt(v.a) + ', ' + lt(v.b) + ', and ' + lt(v.c) + '. ' + (K.close ? 'They make a triangle.' : K.flat ? 'They lie flat. Not a triangle.' : 'They fall short. Not a triangle.');
      return { alt: say + ' The longest stick, ' + K.big + ', is the base.', say: say };
    },
    side: function (S) {
      var st = S.state, K = st.K, v = K.v, h = '', o1 = K.others[0], o2 = K.others[1];
      h += '<p class="big">' + (K.close ? '✓ It’s a triangle!' : '✗ Not a triangle') + '</p>';
      h += '<p>The longest stick (' + K.big + ' = ' + S.num(lt(v[K.big])) + ') is the base. ';
      if (K.close) h += 'The other two add up to ' + S.num(lt(v[o1])) + ' + ' + S.num(lt(v[o2])) + ' = ' + S.num(lt(K.sum)) + ', which is <b>more than</b> ' + S.num(lt(v[K.big])) + ', so they meet above the base.</p>';
      else if (K.flat) h += 'The other two add up to ' + S.num(lt(v[o1])) + ' + ' + S.num(lt(v[o2])) + ' = ' + S.num(lt(K.sum)) + ', <b>exactly</b> the base. They meet, but they lie flat on the base. A flat shape is not a triangle.</p>';
      else h += 'The other two add up to only ' + S.num(lt(v[o1])) + ' + ' + S.num(lt(v[o2])) + ' = ' + S.num(lt(K.sum)) + ', which is <b>less than</b> ' + S.num(lt(v[K.big])) + '. Even lying flat, they fall short by ' + S.num(lt(v[K.big] - K.sum)) + '.</p>';
      if (S.opts.checks) {
        var C3 = [['a', 'b', 'c'], ['a', 'c', 'b'], ['b', 'c', 'a']];
        h += '<table><tr><th>Check</th><th>Numbers</th><th></th></tr>' + C3.map(function (r) {
          var s = v[r[0]] + v[r[1]], ok = s > v[r[2]];
          return '<tr><td>' + r[0] + ' + ' + r[1] + ' > ' + r[2] + '</td><td>' + S.num(lt(v[r[0]])) + ' + ' + S.num(lt(v[r[1]])) + ' = ' + S.num(lt(s)) + (s > v[r[2]] ? ' > ' : (s === v[r[2]] ? ' = ' : ' < ')) + S.num(lt(v[r[2]])) + '</td><td>' + (S.hidden() ? '?' : (ok ? '✓' : '✗')) + '</td></tr>';
        }).join('') + '</table><p class="mute">All three must be ✓. Shortcut: just check the two shorter sticks against the longest one.</p>';
      }
      var lo = Math.abs(v.a - v.b), hi = v.a + v.b, cIn = v.c > lo && v.c < hi;
      h += '<p><b>Range for c</b> (if a and b stay the same): ' + S.num(lt(v.a > v.b ? v.a : v.b)) + ' − ' + S.num(lt(v.a > v.b ? v.b : v.a)) + ' &lt; c &lt; ' + S.num(lt(v.a)) + ' + ' + S.num(lt(v.b)) + ', so <b>' + S.num(lt(lo)) + ' &lt; c &lt; ' + S.num(lt(hi)) + '</b>. ';
      h += 'Right now c = ' + S.num(lt(v.c)) + (S.hidden() ? '.' : (cIn ? ', inside the range ✓' : (v.c === lo || v.c === hi ? ', right at the edge, so it lies flat ✗' : (v.c < lo ? ', too short ✗' : ', too long ✗')))) + '</p>';
      if (K.close) {
        var A = st.angs, sides = ['a', 'b', 'c'].sort(function (x, y) { return v[x] - v[y]; });
        var sep = function (x, y, eq) { return eq ? ' = ' : ' &lt; '; };
        var sl = sides[0] + sep(0, 0, v[sides[0]] === v[sides[1]]) + sides[1] + sep(0, 0, v[sides[1]] === v[sides[2]]) + sides[2];
        var al = '∠' + sides[0].toUpperCase() + sep(0, 0, v[sides[0]] === v[sides[1]]) + '∠' + sides[1].toUpperCase() + sep(0, 0, v[sides[1]] === v[sides[2]]) + '∠' + sides[2].toUpperCase();
        h += '<table><tr><th></th><th>Smallest to largest</th></tr><tr><td>Sides</td><td>' + sl + '</td></tr><tr><td>Angles</td><td>' + al + '</td></tr></table>';
        h += '<p>Angle sizes: ∠A = ' + S.num(S.deg(A.A)) + ', ∠B = ' + S.num(S.deg(A.B)) + ', ∠C = ' + S.num(S.deg(A.C)) + '. Each angle has the same color as the side across from it.</p>';
        var L = sides[2];
        if (v[sides[1]] === v[L]) h += '<p>The two longest sides are equal, so the angles across from them are equal too.</p>';
        else h += '<p>The longest side, <b>' + L + '</b>, is across from the largest angle, <b>∠' + L.toUpperCase() + '</b>. The shortest side, ' + sides[0] + ', is across from the smallest angle, ∠' + sides[0].toUpperCase() + '.</p>';
      }
      if (S.opts.formula) {
        h += '<p class="rule"><b>Triangle Inequality Theorem:</b> the sum of the lengths of any two sides of a triangle is greater than the length of the third side. So the third side is between the difference and the sum of the other two.';
        if (K.close) h += '<br><b>Triangle Longer Side Theorem:</b> if one side is longer than another, the angle across from the longer side is larger.<br><b>Triangle Larger Angle Theorem:</b> if one angle is larger than another, the side across from the larger angle is longer.';
        h += '</p>';
      }
      return h;
    },
    predict: { q: 'Can sticks that are 3, 4, and 8 long make a triangle?', c: ['Yes', 'No', 'Only if you tilt them'], a: 1,
      why: '3 + 4 = 7, which is less than 8. The two short sticks can’t reach each other across the long one, no matter how you tilt them.' },
    challenges: [
      { text: 'Make three sticks that just barely FAIL: the two shorter sticks add up to exactly the longest one.', check: function (S) { return S.state.K.flat; },
        hint: 'Try 3 and 5 for two of the sticks. What should the third one be?', why: 'When the two shorter sticks add up to exactly the longest one, they lie flat. The sum has to be MORE than the third side.' },
      { text: 'Sticks b and c are 4 and 7. Drag stick a to the SMALLEST whole-number length that still makes a triangle.', setup: function (S) { S.P.a = [2, ROW.a]; S.P.b = [4, ROW.b]; S.P.c = [7, ROW.c]; },
        check: function (S) { var v = S.state.K.v; return v.b === 40 && v.c === 70 && v.a === 40; }, hint: 'Stick a has to be MORE than 7 − 4.', why: '7 − 4 = 3, and a must be more than 3, so 4 is the smallest whole number. The full range is 3 < a < 11.' },
      { text: 'Sticks b and c are 3 and 5. Drag stick a to the LARGEST whole-number length that still makes a triangle.', setup: function (S) { S.P.a = [4, ROW.a]; S.P.b = [3, ROW.b]; S.P.c = [5, ROW.c]; },
        check: function (S) { var v = S.state.K.v; return v.b === 30 && v.c === 50 && v.a === 70; }, hint: 'Stick a has to be LESS than 3 + 5.', why: 'a must be less than 3 + 5 = 8, so 7 is the largest whole number. At 8, the sticks lie flat.' },
      { text: 'Make a triangle where ∠B is the largest angle.', check: function (S) { var K = S.state.K, v = K.v; return K.close && v.b > v.a && v.b > v.c; },
        hint: 'Which side is across from ∠B?', why: 'The largest angle is across from the longest side, so stick b has to be the longest.' }
    ]
  });
})();

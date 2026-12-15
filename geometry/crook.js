/* asl.cool/geometry — Crook Crossing (2026-12-14), a solo puzzle game for lesson 3.7 (crook problems).
   Approved description: "Each path bends between parallel lines, and you set the angles so it lands exactly on a target door.
   The paths get more bends as you go. It practices the crook trick with alternate interior angles."

   app.js calls GEOCROOK.run(app, H) with H = { page(html, title), esc, back(href, label), spk(text, label) }.
   Optional: H.backHref / H.backLabel (where "← ..." on the title screen goes; default '#/' Home).
   Progress (best stars per level, nothing else) stays in this browser: localStorage 'aslcool-geometry-crook'. Nothing is sent anywhere.

   The math. Rails are horizontal parallel lines. The path is made of pieces; piece j makes the angle p[j] with the rails
   (measured on the side toward its bend). Bend i (between rail i-1 and rail i) = p[i-1] + p[i]: the crook rule, because a third
   parallel line through the bend splits it into two alternate interior angles. Every picture is drawn from the true angles,
   so the arcs on the board are the real angles, not just labels. Pieces alternate right and left, so the path zigzags.
   What drives the runner: the start angle p[0] and each bend. A wrong value bends the runner the wrong way, and it misses the
   gate or the door. Levels are checked by dev script (see the report): whole-number answers, every label true. */
(function () {
  'use strict';
  var KEY = 'aslcool-geometry-crook';
  var W = 480, DEG = Math.PI / 180, TOP = 58;
  var RN = ['ℓ', 'm', 'n', 'p'];
  var C = { bg: '#0f1230', rail: '#f5c537', plan: 'rgba(238,240,250,.5)', run: '#4fd1c5', given: '#ff9a6b', unk: '#f2668b',
    third: '#f5c537', two: '#b9a2ff', door: '#3ecf8e', bad: '#f2668b', ink: '#eef0fa', mute: '#b4b9d6' };
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------------- levels ----------------
     k: bends.  p: true piece angles (k + 1 of them).  f: where each bend sits between its two rails (0 to 1).
     mx: -1 mirrors left-right.  my: -1 turns it upside down (the start is on the bottom line).
     show: given labels. Keys: S (start angle at line ℓ), SO (the start angle's outside partner, 180 − p0), Bi (bend i),
       Xi (where the path crosses rail i; Xk is the door). Numbers are degrees.
     xe: labels written with x, [m, c] means (mx + c)°. If the key is S or Bi, it also drives the runner.
     un: what the student sets: 'S', 'Bi', or 'x'.  x: the answer for x.
     split: for the hint picture, per unknown: [bend number, top part label, bottom part label]. */
  var LEVELS = [
    { name: 'First Crook', k: 1, p: [40, 35], f: [0.5], show: { S: 40, X1: 35 }, un: ['B1'],
      ask: 'The path leaves line ℓ at 40° and must reach the door on line <i>m</i> at 35°. Set the bend angle so it lands on the door.',
      hint: { B1: 'Draw a third parallel line through the bend. The bend splits into two alternate interior angles: 40° + 35°.' },
      split: { B1: [1, '40°', '35°'] },
      why: '40° + 35° = 75°. The third parallel line splits the bend into two alternate interior angles.',
      steps: ['Draw line <i>k</i> through the bend, parallel to ℓ and <i>m</i>.', 'The top part of the bend = 40°. Reason: If lines are ∥, then alternate interior angles are ≅.', 'The bottom part of the bend = 35°, for the same reason.', 'Bend = 40 + 35 = 75° (Angle Addition Postulate).'] },
    { name: 'Mirror Path', k: 1, p: [28, 50], f: [0.45], mx: -1, show: { S: 28, X1: 50 }, un: ['B1'],
      ask: 'This path bends the other way. It leaves line ℓ at 28° and must reach the door on line <i>m</i> at 50°. Set the bend angle.',
      hint: { B1: 'A mirror does not change the rule. Draw a third parallel line through the bend. The bend splits into two alternate interior angles: 28° + 50°.' },
      split: { B1: [1, '28°', '50°'] },
      why: '28° + 50° = 78°. The crook rule works the same way when the path bends the other way.',
      steps: ['Draw line <i>k</i> through the bend, parallel to ℓ and <i>m</i>.', 'The two parts of the bend are alternate interior angles with 28° and 50°.', 'Bend = 28 + 50 = 78°.'] },
    { name: 'The Wide Angle', k: 1, p: [35, 47], f: [0.5], show: { SO: 145, X1: 47 }, un: ['B1'],
      ask: 'At line ℓ, the 145° angle is on the OUTSIDE of the path (the side away from the bend). The path must reach line <i>m</i> at 47°. Set the bend angle.',
      hint: { B1: 'The 145° angle is on the wrong side of the path. Find its partner first: 180° − 145° (they form a linear pair). Then the bend = that angle + 47°.' },
      split: { B1: [1, '?', '47°'] },
      why: '180° − 145° = 35°. Then 35° + 47° = 82°.',
      steps: ['145° is on the outside of the path. The angle on the bend’s side is its supplement: 180 − 145 = 35° (linear pair).', 'Draw line <i>k</i> through the bend, parallel to ℓ and <i>m</i>.', 'The bend splits into two alternate interior angles: 35° and 47°.', 'Bend = 35 + 47 = 82°.'] },
    { name: 'Work Backward', k: 1, p: [37, 55], f: [0.5], show: { B1: 92, X1: 55 }, un: ['S'],
      ask: 'Now you know the bend: 92°. The path must reach line <i>m</i> at 55°. At what angle should the path leave line ℓ? Set the start angle.',
      hint: { S: 'Draw a third parallel line through the bend. The 92° bend splits into two alternate interior angles: the start angle and 55°. So start + 55 = 92.' },
      split: { S: [1, '?', '55°'] },
      why: 'Start + 55 = 92, so the start angle is 92° − 55° = 37°.',
      steps: ['Crook rule: start + end = bend.', 'start + 55 = 92.', 'Subtract 55: start = 37°.'] },
    { name: 'Upside Down', k: 1, p: [65, 35], f: [0.55], my: -1, show: { B1: 100, X1: 35 }, un: ['S'],
      ask: 'Upside down! The path starts on line ℓ at the bottom and climbs. The bend is 100°, and the path must reach line <i>m</i> at 35°. Set the start angle.',
      hint: { S: 'Upside down works the same way. The 100° bend splits into two alternate interior angles: the start angle and 35°. So start + 35 = 100.' },
      split: { S: [1, '?', '35°'] },
      why: 'Start + 35 = 100, so the start angle is 100° − 35° = 65°.',
      steps: ['Crook rule: start + end = bend, no matter which way the picture turns.', 'start + 35 = 100.', 'Subtract 35: start = 65°.'] },
    { name: 'Meet x', k: 1, p: [60, 45], f: [0.5], xe: { S: [2, 0], X1: [1, 15] }, show: { B1: 105 }, un: ['x'], x: 30,
      ask: 'The angles are written with <i>x</i>. The path leaves line ℓ at (2x)°, the bend is 105°, and the path reaches line <i>m</i> at (x + 15)°. Set <i>x</i>.',
      hint: { x: 'Crook rule: the two alternate interior angles add up to the bend. Write (2x) + (x + 15) = 105, then solve for x.' },
      split: { x: [1, '(2x)°', '(x + 15)°'] },
      why: '2x + x + 15 = 105, so 3x = 90 and x = 30. The angles are 60° and 45°.',
      steps: ['Crook rule: start + end = bend.', '2x + (x + 15) = 105, so 3x + 15 = 105.', 'Subtract 15: 3x = 90. Divide by 3: x = 30.', 'Check: 2(30) = 60 and 30 + 15 = 45. 60 + 45 = 105. ✓'] },
    { name: 'x on Both Sides', k: 1, p: [36, 39], f: [0.45], mx: -1, xe: { S: [2, 6], B1: [5, 0] }, show: { X1: 39 }, un: ['x'], x: 15,
      ask: 'The path leaves line ℓ at (2x + 6)°, reaches line <i>m</i> at 39°, and the bend is (5x)°. Set <i>x</i>.',
      hint: { x: 'Crook rule: (2x + 6) + 39 = 5x. Get the x terms on one side, then solve.' },
      split: { x: [1, '(2x + 6)°', '39°'] },
      why: '2x + 45 = 5x, so 45 = 3x and x = 15. The bend is 5(15) = 75°.',
      steps: ['Crook rule: start + end = bend.', '(2x + 6) + 39 = 5x, so 2x + 45 = 5x.', 'Subtract 2x: 45 = 3x. Divide by 3: x = 15.', 'Check: start = 2(15) + 6 = 36°, bend = 5(15) = 75°. 36 + 39 = 75. ✓'] },
    { name: 'Balance It', k: 1, p: [49, 51], f: [0.55], xe: { S: [3, -5], X1: [2, 15] }, show: { B1: 100 }, un: ['x'], x: 18,
      ask: 'The path leaves line ℓ at (3x − 5)°, reaches line <i>m</i> at (2x + 15)°, and the bend is 100°. Set <i>x</i>.',
      hint: { x: 'Crook rule: (3x − 5) + (2x + 15) = 100. Combine like terms first.' },
      split: { x: [1, '(3x − 5)°', '(2x + 15)°'] },
      why: '5x + 10 = 100, so 5x = 90 and x = 18. The angles are 49° and 51°.',
      steps: ['Crook rule: start + end = bend.', '(3x − 5) + (2x + 15) = 100, so 5x + 10 = 100.', 'Subtract 10: 5x = 90. Divide by 5: x = 18.', 'Check: 3(18) − 5 = 49 and 2(18) + 15 = 51. 49 + 51 = 100. ✓'] },
    { name: 'Two Crooks', k: 2, p: [30, 55, 40], f: [0.5, 0.5], show: { S: 30, B1: 85, X2: 40 }, un: ['B2'],
      ask: 'Two bends and three parallel lines. The path leaves line ℓ at 30°, bend 1 is 85°, and the path must pass the gate in line <i>m</i> and reach the door on line <i>n</i> at 40°. Set bend 2.',
      hint: { B2: 'Work one crook at a time. First crook: 30° + (the angle at line m) = 85°, so the path crosses line m at 85° − 30°. Below line m, the angle is the same (vertical angles). Second crook: bend 2 = that angle + 40°.' },
      split: { B2: [2, '?', '40°'] },
      why: 'The path crosses line m at 85° − 30° = 55°. Then bend 2 = 55° + 40° = 95°.',
      steps: ['First crook (lines ℓ and <i>m</i>): 30 + crossing = 85, so the path crosses line <i>m</i> at 55°.', 'At line <i>m</i>, the angle on the other side of the crossing is also 55° (vertical angles are ≅).', 'Second crook (lines <i>m</i> and <i>n</i>): bend 2 = 55 + 40 = 95°.'] },
    { name: 'Through the Gate', k: 2, p: [42, 33, 58], f: [0.5, 0.5], mx: -1, show: { S: 42, X1: 33, X2: 58 }, un: ['B1', 'B2'],
      ask: 'Set both bends. The path leaves line ℓ at 42°, must cross the gate in line <i>m</i> at 33°, and must reach the door on line <i>n</i> at 58°.',
      hint: { B1: 'First crook: draw a third parallel line through bend 1. It splits into two alternate interior angles: 42° + 33°.',
        B2: 'At line m, the 33° angle has a vertical angle on the other side of the path, so it is 33° too. Second crook: bend 2 = 33° + 58°.' },
      split: { B1: [1, '42°', '33°'], B2: [2, '33°', '58°'] },
      why: 'Bend 1 = 42 + 33 = 75°. Bend 2 = 33 + 58 = 91°.',
      steps: ['First crook (lines ℓ and <i>m</i>): bend 1 = 42 + 33 = 75°.', 'At line <i>m</i>, the angle below the crossing is also 33° (vertical angles are ≅).', 'Second crook (lines <i>m</i> and <i>n</i>): bend 2 = 33 + 58 = 91°.'] },
    { name: 'Long Way Down', k: 3, p: [32, 48, 37, 55], f: [0.5, 0.45, 0.55], show: { S: 32, X1: 48, B2: 85, X3: 55 }, un: ['B1', 'B3'],
      ask: 'Three bends and four parallel lines. You know the start (32°), the crossing at line <i>m</i> (48°), bend 2 (85°), and the door angle on line <i>p</i> (55°). Set bend 1 and bend 3.',
      hint: { B1: 'First crook: bend 1 = 32° + 48°.',
        B3: 'Second crook: 48° + (the angle at line n) = 85°, so the path crosses line n at 85° − 48°. Third crook: bend 3 = that angle + 55°.' },
      split: { B1: [1, '32°', '48°'], B3: [3, '?', '55°'] },
      why: 'Bend 1 = 32 + 48 = 80°. At line n: 85 − 48 = 37°. Bend 3 = 37 + 55 = 92°.',
      steps: ['First crook: bend 1 = 32 + 48 = 80°.', 'Below line <i>m</i>, the angle is also 48° (vertical angles). Second crook: 48 + crossing = 85, so the path crosses line <i>n</i> at 37°.', 'Below line <i>n</i>, the angle is also 37°. Third crook: bend 3 = 37 + 55 = 92°.'] },
    { name: 'Final Crossing', k: 3, p: [36, 45, 58, 34], f: [0.5, 0.5, 0.45], mx: -1, xe: { B1: [4, 1], B2: [5, 3] }, show: { S: 36, X1: 45, X3: 34 }, un: ['x', 'B3'], x: 20,
      ask: 'Final crossing! Bends 1 and 2 are written with <i>x</i>. The path leaves line ℓ at 36°, crosses line <i>m</i> at 45°, and must reach the door on line <i>p</i> at 34°. Set <i>x</i>, then set bend 3.',
      hint: { x: 'First crook: 36 + 45 = 4x + 1. Solve for x.',
        B3: 'Use x to find bend 2 = 5x + 3. Second crook: 45° + (the angle at line n) = bend 2. Third crook: bend 3 = (the angle at line n) + 34°.' },
      split: { x: [1, '36°', '45°'], B3: [3, '?', '34°'] },
      why: '36 + 45 = 81 = 4x + 1, so x = 20. Bend 2 = 5(20) + 3 = 103°, so the path crosses line n at 103 − 45 = 58°. Bend 3 = 58 + 34 = 92°.',
      steps: ['First crook: 36 + 45 = 4x + 1, so 81 = 4x + 1, 80 = 4x, and x = 20.', 'Bend 2 = 5(20) + 3 = 103°. Below line <i>m</i>, the angle is 45° (vertical angles).', 'Second crook: 45 + crossing = 103, so the path crosses line <i>n</i> at 58°.', 'Third crook: bend 3 = 58 + 34 = 92°.'] }
  ];

  /* ---------------- the math ---------------- */
  function gap(k) { return k === 1 ? 170 : k === 2 ? 140 : 118; }
  function boardH(Lv) { return TOP * 2 + Lv.k * gap(Lv.k); }
  function answer(Lv, key) {
    if (key === 'x') return Lv.x;
    if (key === 'S') return Lv.p[0];
    var i = +key.slice(1); return Lv.p[i - 1] + Lv.p[i];
  }
  function evalX(e, x) { return e[0] * x + e[1]; }
  // what drives the runner: the start angle and each bend. vals holds the student's numbers (or nothing = the true picture)
  function drivers(Lv, vals) {
    vals = vals || {};
    function one(key) {
      if (vals[key] != null) return vals[key];
      if (Lv.xe && Lv.xe[key] && vals.x != null) return evalX(Lv.xe[key], vals.x);
      return answer(Lv, key);
    }
    var d = { p0: one('S'), b: [] };
    for (var i = 1; i <= Lv.k; i++) d.b.push(one('B' + i));
    return d;
  }
  // trace the path in model space: start at (0, 0), y grows downward, rail r at y = r * gap
  function trace(Lv, d) {
    var k = Lv.k, G = gap(k), out = { pts: [[0, 0]], bends: [], cross: [], piece: [], lost: -1 };
    var pos = [0, 0], pj = d.p0;
    for (var j = 0; j <= k; j++) {
      if (j > 0) pj = d.b[j - 1] - pj;          // crook rule, turned around: next piece = bend − last piece
      out.piece.push(pj);
      var s = j % 2 ? -1 : 1, dx = s * Math.cos(pj * DEG), dy = Math.sin(pj * DEG), t;
      if (dy < 1e-6) { out.pts.push([pos[0] + dx * 3000, pos[1] + dy * 3000]); out.lost = j; return out; }
      if (j >= 1) { t = (j * G - pos[1]) / dy; out.cross.push([pos[0] + dx * t, j * G]); }
      if (j < k) { var by = (j + Lv.f[j]) * G; t = (by - pos[1]) / dy; pos = [pos[0] + dx * t, by]; out.pts.push(pos); out.bends.push(pos); }
      else out.pts.push(out.cross[j - 1]);
    }
    return out;
  }
  // the true picture and how model space maps onto the board
  function layout(Lv) {
    var tr = trace(Lv, drivers(Lv)), lo = 1e9, hi = -1e9, all = tr.pts.concat(tr.cross);
    all.forEach(function (q) { lo = Math.min(lo, q[0]); hi = Math.max(hi, q[0]); });
    var cx = (lo + hi) / 2, mx = Lv.mx || 1, my = Lv.my || 1, span = Lv.k * gap(Lv.k);
    var cxs = W / 2 - 14;                                  // a little left of center: the line names sit on the right
    return { tr: tr, H: boardH(Lv), width: hi - lo,
      T: function (q) { return [cxs + mx * (q[0] - cx), TOP + (my === 1 ? q[1] : span - q[1])]; } };
  }
  // run the student's numbers: where does the runner go, and where does it stop?
  function run(Lv, vals) {
    var lay = layout(Lv), tr = trace(Lv, drivers(Lv, vals)), truth = lay.tr, r = { pts: [], ok: false, stopAt: 0, kind: '', miss: 0 };
    var pts = [tr.pts[0]];
    if (tr.lost === 0) { r.pts = [tr.pts[0], tr.pts[1]]; r.kind = 'lost'; r.stopAt = 1; return r; }
    for (var j = 1; j <= Lv.k; j++) {
      pts.push(tr.pts[j]);                                  // reach bend j (always reachable: pieces before were right)
      if (tr.lost === j) { pts.push(tr.pts[j + 1]); r.kind = 'lost'; r.stopAt = j; r.pts = pts; return r; }
      var c = tr.cross[j - 1], t = truth.cross[j - 1];
      if (Math.abs(tr.piece[j] - truth.piece[j]) > 1e-9 || Math.abs(c[0] - t[0]) > 1e-6) {
        pts.push(c); r.kind = 'miss'; r.stopAt = j; r.miss = lay.T(c)[0] - lay.T(t)[0]; r.pts = pts; return r;
      }
      if (j === Lv.k) { pts.push(c); r.ok = true; r.kind = 'door'; r.pts = pts; return r; }
    }
    r.pts = pts; return r;
  }

  /* ---------------- progress ---------------- */
  var store = { best: {}, how: 0 };
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') { store.best = s.best || {}; store.how = s.how || 0; } } catch (e) {} }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  function solvedCount() { var n = 0; for (var i = 1; i <= LEVELS.length; i++) if (store.best[i]) n++; return n; }
  function nextLevel() { for (var i = 1; i <= LEVELS.length; i++) if (!store.best[i]) return i; return 0; }
  function stars(n) { var s = ''; for (var i = 1; i <= 3; i++) s += i <= n ? '★' : '☆'; return s; }

  /* ---------------- words ---------------- */
  function fmtX(e) {
    var m = e[0], c = e[1];
    return '(' + (m === 1 ? '' : m) + 'x' + (c > 0 ? ' + ' + c : c < 0 ? ' − ' + (-c) : '') + ')°';
  }
  function labelOf(Lv, key, solved) {
    if (Lv.un.indexOf(key) >= 0) return solved && key !== 'x' ? answer(Lv, key) + '°' : '?';
    if (Lv.xe && Lv.xe[key]) return fmtX(Lv.xe[key]);
    if (Lv.show[key] != null) return Lv.show[key] + '°';
    return null;
  }
  function unkName(Lv, key, cap) {
    var s = key === 'x' ? 'x' : key === 'S' ? 'start angle' : (Lv.k > 1 ? 'bend ' + key.slice(1) + ' angle' : 'bend angle');
    return cap && key !== 'x' ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }
  function said(t) { return String(t).replace(/°/g, ' degrees').replace(/−/g, 'minus').replace(/\?/g, 'unknown'); }
  function describe(Lv) {
    var k = Lv.k, names = RN.slice(0, k + 1), my = Lv.my || 1, out = [];
    out.push('There are ' + (k + 1) + ' parallel lines: ' + (k === 1 ? names.join(' and ') : names.slice(0, -1).join(', ') + ', and ' + names[k]) +
      ', with ℓ ' + (my === 1 ? 'on top' : 'at the bottom') + '.');
    var gates = names.slice(1, k);
    out.push('The path starts on line ℓ, ' + (k === 1 ? 'bends once between the lines' : 'bends ' + k + ' times') +
      (gates.length ? ', passes through a gate in line ' + gates.join(' and line ') : '') + ', and ends at a door on line ' + names[k] + '.');
    var order = ['S', 'SO'];
    for (var i = 1; i <= k; i++) order.push('B' + i, 'X' + i);
    order.forEach(function (key) {
      var t = labelOf(Lv, key); if (t == null) return;
      var v = t === '?' ? 'unknown (you set it)' : said(t), i = +key.slice(1);
      if (key === 'S') out.push('The path leaves line ℓ at ' + v + ', measured on the side toward the bend.');
      else if (key === 'SO') out.push('At line ℓ, the angle on the outside of the path, away from the bend, is ' + v + '.');
      else if (key.charAt(0) === 'B') out.push((k > 1 ? 'Bend ' + i : 'The bend angle') + ' is ' + v + '.');
      else if (i < k) out.push('Where the path crosses line ' + names[i] + ', it makes ' + (t === '?' ? 'an unknown angle' : 'a ' + said(t) + ' angle') + ' on the side toward bend ' + i + '.');
      else out.push('The path must reach the door on line ' + names[k] + ' at ' + v + ', on the side toward the ' + (k > 1 ? 'last bend' : 'bend') + '.');
    });
    return out.join(' ');
  }

  /* ---------------- drawing ---------------- */
  function n1(v) { return Math.round(v * 10) / 10; }
  function P(q) { return n1(q[0]) + ',' + n1(q[1]); }
  function fs() { return window.innerWidth < 600 ? 23 : 17; }
  function txt(q, s, col, size, extra) {
    return '<text x="' + n1(q[0]) + '" y="' + n1(q[1]) + '" fill="' + col + '" font-size="' + size + '" font-weight="800" text-anchor="middle" dominant-baseline="central" stroke="' + C.bg + '" stroke-width="5" paint-order="stroke" stroke-linejoin="round"' + (extra || '') + '>' + s + '</text>';
  }
  // angle arc at V from ray V→A to ray V→B (the smaller turn), with a light wedge and a label on the middle ray
  function arc(V, A, B, r, col, label, o) {
    o = o || {};
    var a1 = Math.atan2(A[1] - V[1], A[0] - V[0]), a2 = Math.atan2(B[1] - V[1], B[0] - V[0]), d = a2 - a1;
    while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI;
    var p1 = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)], p2 = [V[0] + r * Math.cos(a1 + d), V[1] + r * Math.sin(a1 + d)];
    var sw = d > 0 ? 1 : 0, cls = o.cls ? ' class="' + o.cls + '"' : '';
    var s = '<g' + cls + '><path d="M' + P(V) + ' L' + P(p1) + ' A' + r + ' ' + r + ' 0 0 ' + sw + ' ' + P(p2) + ' Z" fill="' + col + '" fill-opacity="' + (o.op || 0.16) + '"/>' +
      '<path d="M' + P(p1) + ' A' + r + ' ' + r + ' 0 0 ' + sw + ' ' + P(p2) + '" fill="none" stroke="' + col + '" stroke-width="' + (o.w || 3) + '"/>';
    if (label) {
      var m = a1 + d / 2, deg = Math.abs(d) / DEG, size = o.size || fs();
      var rr = r + 10 + label.length * size * 0.24 + (deg < 45 ? 10 : 0) + (deg < 30 ? 8 : 0);
      s += txt([V[0] + rr * Math.cos(m), V[1] + rr * Math.sin(m)], label, label === '?' ? C.unk : col, label === '?' ? size + 5 : size);
    }
    return s + '</g>';
  }
  function railSvg(y, x0, x1, gapX) {
    var s = '';
    if (gapX == null) s += '<line x1="' + x0 + '" y1="' + n1(y) + '" x2="' + x1 + '" y2="' + n1(y) + '" stroke="' + C.rail + '" stroke-width="4" stroke-linecap="round"/>';
    else {
      s += '<line x1="' + x0 + '" y1="' + n1(y) + '" x2="' + n1(gapX - 9) + '" y2="' + n1(y) + '" stroke="' + C.rail + '" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="' + n1(gapX + 9) + '" y1="' + n1(y) + '" x2="' + x1 + '" y2="' + n1(y) + '" stroke="' + C.rail + '" stroke-width="4" stroke-linecap="round"/>';
      [-1, 1].forEach(function (sd) {
        s += '<rect x="' + n1(gapX + sd * 10 - 3) + '" y="' + n1(y - 9) + '" width="6" height="18" rx="2" fill="' + C.rail + '"/>';
      });
    }
    // the parallel arrow mark (every rail gets one: they are all parallel)
    s += '<path d="M' + (x0 + 26) + ',' + n1(y - 7) + ' L' + (x0 + 35) + ',' + n1(y) + ' L' + (x0 + 26) + ',' + n1(y + 7) + '" fill="none" stroke="' + C.rail + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    return s;
  }
  function doorSvg(q, dir, cls) {
    var x0 = q[0] - 14, x1 = q[0] + 14, yN = q[1] + dir * 5, yF = q[1] + dir * 42, yt = Math.min(yN, yF), yb = Math.max(yN, yF);
    return '<g class="' + (cls || '') + '"><ellipse cx="' + n1(q[0]) + '" cy="' + n1(q[1]) + '" rx="18" ry="6" fill="' + C.door + '" fill-opacity=".4"/>' +
      '<path d="M' + n1(x0) + ',' + n1(yb) + ' L' + n1(x0) + ',' + n1(yt + 14) + ' A14 14 0 0 1 ' + n1(x1) + ',' + n1(yt + 14) + ' L' + n1(x1) + ',' + n1(yb) + ' Z" fill="#123b30" stroke="' + C.door + '" stroke-width="3"/>' +
      '<circle cx="' + n1(x1 - 7) + '" cy="' + n1((yt + yb) / 2 + 4) + '" r="2.6" fill="' + C.door + '"/></g>';
  }
  // the whole board. st: { hint: unknown key or null, path: run() result or null, still: true = draw the student path fully }
  function boardSvg(Lv, st) {
    st = st || {};
    var lay = layout(Lv), T = lay.T, tr = lay.tr, H = lay.H, k = Lv.k, mx = Lv.mx || 1, my = Lv.my || 1, size = fs();
    var S = T(tr.pts[0]), bends = tr.bends.map(T), cross = tr.cross.map(T), dir = my;      // dir: +1 = the path moves down the screen
    function railPt(q, sgn) { return T([q[0] + sgn * 60, q[1]]); }
    function prevOf(i) { return i === 1 ? S : bends[i - 2]; }
    function nextOf(i) { return i < k ? bends[i] : cross[k - 1]; }
    var x0 = 16, x1 = W - 44, s = '';
    s += '<defs><pattern id="crkDots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#ffffff" fill-opacity=".07"/></pattern>' +
      '<clipPath id="crkClip"><rect x="0" y="0" width="' + W + '" height="' + H + '" rx="14"/></clipPath></defs>';
    s += '<g id="crkW" clip-path="url(#crkClip)"><rect width="' + W + '" height="' + H + '" rx="14" fill="' + C.bg + '"/><rect width="' + W + '" height="' + H + '" fill="url(#crkDots)"/>';
    // rails, gates, names
    for (var r = 0; r <= k; r++) {
      var y = T([0, r * gap(k)])[1];
      s += railSvg(y, x0, x1, r > 0 && r < k ? cross[r - 1][0] : null);
      s += '<text x="' + (W - 24) + '" y="' + n1(y) + '" fill="' + C.rail + '" font-size="' + (size + 5) + '" font-style="italic" font-family="Georgia,serif" font-weight="700" text-anchor="middle" dominant-baseline="central">' + RN[r] + '</text>';
    }
    // the plan (true path), dashed
    s += '<polyline points="' + tr.pts.map(function (q) { return P(T(q)); }).join(' ') + '" fill="none" stroke="' + C.plan + '" stroke-width="3" stroke-dasharray="8 7" stroke-linejoin="round"/>';
    bends.forEach(function (b, i) {
      s += '<circle cx="' + n1(b[0]) + '" cy="' + n1(b[1]) + '" r="4" fill="' + C.ink + '"/>';
      if (k > 1) {      // a small numbered tag on the point side of each bend
        var sgn = (i % 2 ? -1 : 1), tq = T([tr.bends[i][0] + sgn * 26, tr.bends[i][1]]);
        s += '<circle cx="' + n1(tq[0]) + '" cy="' + n1(tq[1]) + '" r="' + (size * 0.62) + '" fill="#2c3058" stroke="' + C.mute + '" stroke-width="1.5"/>' + txt(tq, String(i + 1), C.ink, size * 0.8);
      }
    });
    // door and start pad
    s += doorSvg(cross[k - 1], dir, 'crk-door' + (st.path && st.path.ok && st.still ? ' crk-win' : ''));
    s += '<circle cx="' + n1(S[0]) + '" cy="' + n1(S[1]) + '" r="10" fill="none" stroke="' + C.run + '" stroke-width="3"/>' +
      txt([S[0], S[1] - dir * 22], 'start', C.run, size * 0.8);
    var R = size > 20 ? 34 : 28;
    // hint: the third parallel line through the bend, and the two alternate interior angles it makes
    if (st.hint && Lv.split[st.hint]) {
      var sp = Lv.split[st.hint], bi = sp[0], B = bends[bi - 1], mB = tr.bends[bi - 1], sgPrev = (bi - 1) % 2 ? -1 : 1;
      var kp = railPt(mB, -sgPrev);
      s += '<g class="crk-hint"><line x1="' + x0 + '" y1="' + n1(B[1]) + '" x2="' + x1 + '" y2="' + n1(B[1]) + '" stroke="' + C.third + '" stroke-width="3" stroke-dasharray="10 8" class="crk-kline"/>' +
        '<text x="' + (W - 24) + '" y="' + n1(B[1]) + '" fill="' + C.third + '" font-size="' + (size + 3) + '" font-style="italic" font-family="Georgia,serif" font-weight="700" text-anchor="middle" dominant-baseline="central">k</text>';
      // partners: the top part copies the angle at the line above (at S or the crossing above), the bottom part the angle at the line below
      var topV = bi === 1 ? S : cross[bi - 2], topM = bi === 1 ? tr.pts[0] : tr.cross[bi - 2];
      s += arc(topV, railPt(topM, sgPrev), B, R + 8, C.given, '', { w: 5, op: 0.32 });
      s += arc(cross[bi - 1], B, railPt(tr.cross[bi - 1], sgPrev), R + 8, C.two, '', { w: 5, op: 0.32 });
      s += arc(B, prevOf(bi), kp, R + 10, C.given, sp[1], { w: 5, op: 0.32 });
      s += arc(B, kp, nextOf(bi), R + 10, C.two, sp[2], { w: 5, op: 0.32 });
      s += '</g>';
    }
    // angle labels (the given angles and the ? to find)
    var hb = st.hint && Lv.split[st.hint] ? Lv.split[st.hint][0] : 0, won = !!(st.path && st.path.ok && st.still);
    function lab(key) { return key === 'B' + hb ? null : labelOf(Lv, key, won); }
    if (lab('S') != null) s += arc(S, railPt(tr.pts[0], 1), bends[0], R, won && Lv.un.indexOf('S') >= 0 ? C.door : C.given, lab('S'));
    if (lab('SO') != null) s += arc(S, railPt(tr.pts[0], -1), bends[0], R - 6, C.given, lab('SO'));
    for (var i = 1; i <= k; i++) {
      var sg = i % 2 ? -1 : 1;                                    // piece i goes this way (model x)
      if (lab('B' + i) != null) s += arc(bends[i - 1], prevOf(i), nextOf(i), R - 4, lab('B' + i) === '?' ? C.unk : won && Lv.un.indexOf('B' + i) >= 0 ? C.door : C.given, lab('B' + i));
      if (lab('X' + i) != null) s += arc(cross[i - 1], bends[i - 1], railPt(tr.cross[i - 1], -sg), R, C.given, lab('X' + i));
    }
    // the runner (the student's path)
    var sp2 = st.path, trail = '', ball = S;
    if (sp2 && st.still) {
      var spts = sp2.pts.map(T); spts[spts.length - 1] = clipEnd(spts[spts.length - 2], spts[spts.length - 1], H);
      trail = spts.map(P).join(' '); ball = spts[spts.length - 1];
    }
    s += '<polyline id="crkTrail" points="' + trail + '" fill="none" stroke="' + C.run + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
    if (sp2 && st.still && !sp2.ok) s += missMark(ball);
    s += '</g><g id="crkBall" transform="translate(' + P(ball) + ')"' + (sp2 && st.still && sp2.ok ? ' opacity="0"' : '') + '><circle r="13" fill="' + C.run + '" fill-opacity=".25"/><circle r="7.5" fill="' + C.run + '"/><circle r="2.6" cx="-2" cy="-2" fill="#fff"/></g>';
    // close-up for a near miss: where the path hit (pink X) next to the door or gate (green), drawn bigger
    if (sp2 && st.still && sp2.kind === 'miss' && Math.abs(sp2.miss) < 18) {
      var j = sp2.stopAt, hq = ball, tq = cross[j - 1], hp = T(sp2.pts[sp2.pts.length - 2]), tp = bends[j - 1];
      var lo = 1e9, hi = -1e9; tr.pts.concat(tr.cross).forEach(function (q) { var x = T(q)[0]; lo = Math.min(lo, x); hi = Math.max(hi, x); });
      var left = lo - 16, right = x1 - hi, mr = Math.max(34, Math.min(50, Math.max(left, right) / 2 - 6));
      var mcx = left >= right ? 16 + left / 2 : hi + right / 2, mcy = Math.max(mr + 6, Math.min(H - mr - 24, tq[1]));
      var mz = Math.min(8, mr / Math.max(1, Math.abs(sp2.miss))), Z = [(hq[0] + tq[0]) / 2, tq[1]], ry = mcy + dir * mr * 0.45;
      function zm(q) { return [mcx + mz * (q[0] - Z[0]), ry + mz * (q[1] - Z[1])]; }
      s += '<clipPath id="crkMag"><circle cx="' + n1(mcx) + '" cy="' + n1(mcy) + '" r="' + n1(mr) + '"/></clipPath><g clip-path="url(#crkMag)">' +
        '<rect x="' + n1(mcx - mr) + '" y="' + n1(mcy - mr) + '" width="' + n1(2 * mr) + '" height="' + n1(2 * mr) + '" fill="#0b0d24"/>' +
        '<line x1="' + n1(mcx - mr) + '" y1="' + n1(ry) + '" x2="' + n1(mcx + mr) + '" y2="' + n1(ry) + '" stroke="' + C.rail + '" stroke-width="5"/>' +
        '<line x1="' + P(zm(tp)).replace(',', '" y1="') + '" x2="' + P(zm(tq)).replace(',', '" y2="') + '" stroke="' + C.plan + '" stroke-width="3" stroke-dasharray="7 6"/>' +
        '<line x1="' + P(zm(hp)).replace(',', '" y1="') + '" x2="' + P(zm(hq)).replace(',', '" y2="') + '" stroke="' + C.run + '" stroke-width="4"/>' +
        '<circle cx="' + P(zm(tq)).replace(',', '" cy="') + '" r="7" fill="' + C.door + '"/>' + missMark(zm(hq)) + '</g>' +
        '<circle cx="' + n1(mcx) + '" cy="' + n1(mcy) + '" r="' + n1(mr) + '" fill="none" stroke="' + C.ink + '" stroke-width="3"/>' +
        txt([mcx, mcy + mr + 13], 'close-up', C.ink, size * 0.72);
    }
    return '<svg id="crkSvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="crkT crkD"><title id="crkT">Level ' + (LEVELS.indexOf(Lv) + 1) + ' board</title><desc id="crkD">' +
      describe(Lv) + '</desc>' + s + '</svg>';
  }
  function missMark(q) {
    return '<g stroke="' + C.bad + '" stroke-width="4" stroke-linecap="round"><line x1="' + n1(q[0] - 9) + '" y1="' + n1(q[1] - 9) + '" x2="' + n1(q[0] + 9) + '" y2="' + n1(q[1] + 9) + '"/><line x1="' + n1(q[0] + 9) + '" y1="' + n1(q[1] - 9) + '" x2="' + n1(q[0] - 9) + '" y2="' + n1(q[1] + 9) + '"/></g>';
  }
  // a runner that never reaches the next line: stop it at the edge of the board
  function clipEnd(a, b, H) {
    var dx = b[0] - a[0], dy = b[1] - a[1], t = 1;
    if (dx > 0) t = Math.min(t, (W - 6 - a[0]) / dx); if (dx < 0) t = Math.min(t, (6 - a[0]) / dx);
    if (dy > 0) t = Math.min(t, (H - 6 - a[1]) / dy); if (dy < 0) t = Math.min(t, (6 - a[1]) / dy);
    t = Math.max(0, t);
    return [a[0] + dx * t, a[1] + dy * t];
  }

  /* ---------------- How It Works (animated example) ---------------- */
  function howSvg() {
    var Lv = { k: 1, p: [40, 35], f: [0.5], show: { S: 40, X1: 35 }, un: ['B1'] };
    var lay = layout(Lv), T = lay.T, tr = lay.tr, H = lay.H, S = T(tr.pts[0]), B = T(tr.bends[0]), X = T(tr.cross[0]), size = fs(), R = size > 20 ? 34 : 30;
    var sR = T([tr.pts[0][0] + 60, 0]), xR = T([tr.cross[0][0] + 60, tr.cross[0][1]]), kL = T([tr.bends[0][0] - 60, tr.bends[0][1]]);
    var s = '<rect width="' + W + '" height="' + H + '" rx="14" fill="' + C.bg + '"/>';
    s += railSvg(S[1], 16, W - 44) + railSvg(X[1], 16, W - 44);
    s += '<text x="' + (W - 24) + '" y="' + n1(S[1]) + '" fill="' + C.rail + '" font-size="22" font-style="italic" font-family="Georgia,serif" font-weight="700" text-anchor="middle" dominant-baseline="central">ℓ</text>' +
      '<text x="' + (W - 24) + '" y="' + n1(X[1]) + '" fill="' + C.rail + '" font-size="22" font-style="italic" font-family="Georgia,serif" font-weight="700" text-anchor="middle" dominant-baseline="central">m</text>';
    s += '<polyline points="' + [S, B, X].map(P).join(' ') + '" fill="none" stroke="' + C.run + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>';
    s += arc(S, sR, B, R, C.given, '40°', { size: size }) + arc(X, B, xR, R, C.two, '35°', { size: size });
    s += '<g class="crk-st crk-s1">' + arc(B, S, X, 24, C.unk, '?', { size: size }) + '</g>';
    s += '<g class="crk-st crk-s2"><line class="crk-kline" x1="16" y1="' + n1(B[1]) + '" x2="' + (W - 44) + '" y2="' + n1(B[1]) + '" stroke="' + C.third + '" stroke-width="3" stroke-dasharray="10 8"/>' +
      '<text x="' + (W - 24) + '" y="' + n1(B[1]) + '" fill="' + C.third + '" font-size="20" font-style="italic" font-family="Georgia,serif" font-weight="700" text-anchor="middle" dominant-baseline="central">k</text></g>';
    // the Z shapes that show the alternate interior angles
    s += '<g class="crk-st crk-s3"><polyline points="' + [[S[0] + 80, S[1]], S, B, [B[0] - 80, B[1]]].map(P).join(' ') + '" fill="none" stroke="' + C.given + '" stroke-opacity=".55" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>' +
      arc(B, S, kL, R + 16, C.given, '40°', { w: 5, op: 0.35, size: size }) + '</g>';
    s += '<g class="crk-st crk-s4"><polyline points="' + [[B[0] - 80, B[1]], B, X, [X[0] + 80, X[1]]].map(P).join(' ') + '" fill="none" stroke="' + C.two + '" stroke-opacity=".55" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>' +
      arc(B, kL, X, R + 16, C.two, '35°', { w: 5, op: 0.35, size: size }) + '</g>';
    s += '<g class="crk-st crk-s5">' + txt([(B[0] + W - 44) / 2 + 8, B[1] - 40], '40° + 35° = 75°', C.ink, size + 3) + '</g>';
    return '<svg id="crkHow" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="crkHT crkHD"><title id="crkHT">How a crook works</title><desc id="crkHD">Two parallel lines, ℓ on top and m below. A path leaves line ℓ at 40 degrees, bends, and reaches line m at 35 degrees. A dashed third line k is drawn through the bend, parallel to ℓ and m. The top part of the bend matches the 40 degree angle and the bottom part matches the 35 degree angle, because they are alternate interior angles. So the bend is 40 + 35 = 75 degrees.</desc>' + s + '</svg>';
  }
  var HOW_STEPS = [
    'A <b>crook</b> is a path that bends between two parallel lines. This one leaves line ℓ at 40° and reaches line <i>m</i> at 35°. What is the angle at the bend?',
    'Draw a third line <i>k</i> through the bend, parallel to ℓ and <i>m</i>. (The Parallel Postulate says there is exactly one.)',
    'Look for the Z. The top part of the bend and the 40° angle are <b>alternate interior angles</b>, so the top part is 40°.',
    'The bottom part of the bend and the 35° angle make another Z, so the bottom part is 35°.',
    'Add the parts: the bend is 40° + 35° = <b>75°</b>. In the game, set the angle, press Check, and watch the path try to land on the door.'
  ];

  /* ---------------- styles (added once) ---------------- */
  function addCss() {
    if (document.getElementById('crk-style')) return;
    var css = document.createElement('style'); css.id = 'crk-style';
    var sv = ''; for (var i = 1; i <= 5; i++) sv += 'svg.s' + i + ' .crk-s' + i + '{opacity:1}';
    sv += 'svg.s3 .crk-s1{opacity:0}';
    css.textContent =
      '.crk-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:20px;align-items:center}' +
      '.crk-hero img{width:100%;height:auto;border-radius:10px;display:block}' +
      '.crk-hero .row{margin-top:12px}' +
      '@media (max-width:760px){.crk-hero{grid-template-columns:1fr}}' +
      '.crk-levels{display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:10px;margin:0 0 16px}' +
      '.crk-lv{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-height:88px;padding:12px 14px;border-radius:12px;border:2px solid var(--k-line);background:var(--k-surface);color:var(--k-ink);text-align:left;cursor:pointer;font:inherit}' +
      '.crk-lv:hover{border-color:var(--k-accent);background:var(--k-surface2)}' +
      '.crk-lv .n{font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--k-mute)}' +
      '.crk-lv b{font-size:17px;line-height:1.25}' +
      '.crk-lv .st{color:#f5c537;font-size:19px;letter-spacing:2px;line-height:1}' +
      '.crk-lv .st.none{color:var(--k-mute);font-size:14px;letter-spacing:0;font-weight:700}' +
      '.crk-lv.done{border-color:rgba(62,207,142,.55)}' +
      '.crk-lv.nx{border-color:var(--k-accent);box-shadow:0 0 0 3px var(--k-accent-soft)}' +
      '@media (max-width:600px){.crk-levels{grid-template-columns:1fr 1fr;gap:8px}.crk-lv{min-height:0;padding:10px 12px}.crk-lv .n{font-size:12px;letter-spacing:.04em}.crk-lv b{font-size:16px}}' +
      '.crk-ask{display:flex;gap:16px;align-items:flex-start}.crk-askt{flex:1;min-width:0}' +
      '.crk-ask p{margin:0;font-size:18px;line-height:1.5;max-width:80ch}' +
      '.crk-ask .k-spk{flex:none}' +
      '.crk-ask h2{margin-bottom:6px}' +
      '.crk-play{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(290px,1fr);gap:16px;align-items:start}' +
      '@media (max-width:880px){.crk-play{grid-template-columns:1fr}}' +
      '.crk-board{padding:8px}' +
      '.crk-board svg{display:block;width:100%;height:auto;max-height:max(360px,calc(100vh - 290px))}' +
      '.crk-board details{margin:8px 6px 4px;font-size:15px;color:var(--k-mute)}' +
      '.crk-board summary{cursor:pointer;font-weight:700;min-height:32px;padding-top:4px}' +
      '.crk-ctl{margin:0 0 16px}' +
      '.crk-ctl label{display:block;font-weight:800;font-size:18px;margin:0 0 6px}' +
      '.crk-step{display:flex;align-items:center;gap:8px}' +
      '.crk-pm{flex:none;width:56px;height:56px;border-radius:12px;border:2px solid var(--k-line);background:var(--k-surface2);color:var(--k-ink);font-size:30px;font-weight:800;cursor:pointer;line-height:1;display:grid;place-items:center}' +
      '.crk-pm:hover{border-color:var(--k-accent);background:var(--k-accent-soft)}' +
      '.crk-num{width:100px;height:56px;font:inherit;font-size:26px;font-weight:800;text-align:center;border-radius:12px;border:2px solid var(--k-line);background:var(--k-bg);color:var(--k-ink);padding:0 4px;-moz-appearance:textfield}' +
      '.crk-num::-webkit-inner-spin-button,.crk-num::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}' +
      '.crk-unit{font-size:26px;font-weight:800;min-width:14px}' +
      '.crk-range{display:block;width:100%;margin:12px 0 0;height:32px;accent-color:#4fd1c5;cursor:pointer}' +
      '.crk-ro{font-size:15px;color:var(--k-mute);margin:-6px 0 14px;line-height:1.5}' +
      '.crk-check{width:100%;min-height:58px;font-size:20px}' +
      '.crk-fb .k-fb{margin-top:14px}' +
      '.crk-fb .k-actions,.crk-fb .row{margin-top:10px}' +
      '.crk-steps{margin:8px 0 0;padding-left:22px}.crk-steps li{margin:0 0 4px}' +
      '.crk-how{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:20px;align-items:start}' +
      '@media (max-width:760px){.crk-how{grid-template-columns:1fr}}' +
      '.crk-how svg{display:block;width:100%;height:auto;border-radius:12px}' +
      '.crk-how ol{margin:0;padding-left:24px}' +
      '.crk-how li{margin:0 0 10px;color:var(--k-mute);line-height:1.5;transition:color .3s}' +
      '.crk-how li.on{color:var(--k-ink)}' +
      '.crk-how li.on::marker{color:var(--k-accent);font-weight:800}' +
      'svg .crk-st{opacity:0;transition:opacity .6s}' + sv +
      '.crk-kline{transform-box:fill-box;transform-origin:left center}' +
      '#crkHow .crk-kline{transform:scaleX(0);transition:transform 1.1s ease}#crkHow.s2 .crk-kline{transform:scaleX(1)}' +
      '.crk-win{animation:crkGlow 1s ease 2}' +
      '@keyframes crkGlow{50%{filter:drop-shadow(0 0 10px #3ecf8e)}}' +
      '@media (prefers-reduced-motion:reduce){svg .crk-st,#crkHow .crk-kline,.crk-how li{transition:none}.crk-win{animation:none}}';
    document.head.appendChild(css);
  }

  /* ---------------- screens ---------------- */
  var H, root, timers = [];
  function clearTimers() { timers.forEach(function (t) { clearTimeout(t); }); timers = []; if (anim) { cancelAnimationFrame(anim); anim = 0; } }
  var anim = 0;
  function esc(s) { return H.esc ? H.esc(s) : String(s); }
  function show(html, title) {
    clearTimers();
    H.page('<div class="crk" id="crkRoot">' + html + '</div>', title || 'Crook Crossing');
    root = document.getElementById('crkRoot');
    var h = root.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) {} }
  }
  function bar(backLabel, name) {
    return '<div class="k-bar"><button class="k-btn k-tertiary" type="button" data-act="' + (backLabel === 'All Levels' ? 'levels' : 'title') + '">← ' + backLabel + '</button>' +
      (name ? '<span class="k-name">Crook Crossing · <b>' + name + '</b></span>' : '') + '</div>';
  }

  function title() {
    load();
    var nx = nextLevel(), done = solvedCount(), total = 0;
    for (var i = 1; i <= LEVELS.length; i++) total += store.best[i] || 0;
    var desc = 'Each path bends between parallel lines, and you set the angles so it lands exactly on a target door. The paths get more bends as you go. It practices the crook trick with alternate interior angles.';
    var start = !store.how ? '<button class="k-btn k-primary" type="button" data-act="how">How It Works</button>' +
        '<button class="k-btn k-secondary" type="button" data-lv="' + (nx || 1) + '">Skip to Level ' + (nx || 1) + '</button>'
      : (nx ? '<button class="k-btn k-primary" type="button" data-lv="' + nx + '">' + (done ? 'Continue: Level ' + nx : 'Start Level 1') + '</button>'
        : '<button class="k-btn k-primary" type="button" data-lv="1">Play Level 1 Again</button>') +
        '<button class="k-btn k-secondary" type="button" data-act="how">How It Works</button>';
    var html = (H.back ? H.back(H.backHref || '#/', H.backLabel || 'Home') : '') +
      '<div class="card crk-hero"><img src="img/features/crook-crossing.webp" width="1536" height="1024" alt="A teal path bends to a point between two yellow parallel lines. A dashed line through the bend splits the angle in two.">' +
      '<div><h2>Crook Crossing</h2><p class="lead" style="margin-bottom:10px">' + desc + '</p>' + (H.spk ? H.spk(desc, 'Read Aloud') : '') +
      '<div class="row">' + start + '</div>' +
      '<p class="mute" style="margin:12px 0 0">' + done + ' of ' + LEVELS.length + ' levels solved' + (total ? ' · ' + total + ' of ' + LEVELS.length * 3 + ' stars' : '') + '. Lesson 3.7.</p></div></div>' +
      '<h3 class="sec">Levels</h3><div class="crk-levels">';
    LEVELS.forEach(function (Lv, j) {
      var n = j + 1, b = store.best[n] || 0, kind = Lv.k === 1 ? (Lv.un[0] === 'x' ? 'Solve for x' : Lv.un[0] === 'S' ? 'Find a piece' : 'Find the bend') : Lv.k + ' bends';
      html += '<button type="button" class="crk-lv' + (b ? ' done' : '') + (n === nx ? ' nx' : '') + '" data-lv="' + n + '" aria-label="Level ' + n + ': ' + esc(Lv.name) + '. ' + kind + '. ' +
        (b ? 'Solved, ' + b + ' of 3 stars.' : 'Not solved yet.') + '"><span class="n">Level ' + n + ' · ' + kind + '</span><b>' + esc(Lv.name) + '</b>' +
        '<span class="st' + (b ? '' : ' none') + '" aria-hidden="true">' + (b ? stars(b) : 'Not solved yet') + '</span></button>';
    });
    html += '</div><p class="mute" style="font-size:15px">Stars: 3 for the first try, 2 for the second, 1 after that. Your progress stays in this browser.</p>';
    show(html, 'Crook Crossing');
    wire();
  }

  function how() {
    load(); store.how = 1; save();
    var html = bar('Crook Crossing') + '<div class="card"><h2>How It Works</h2><div class="crk-how"><div>' + howSvg() + '</div><div><ol id="crkHowList">' +
      HOW_STEPS.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>' +
      (H.spk ? H.spk(HOW_STEPS.join(' '), 'Read Aloud') : '') + '</div></div>' +
      '<div class="row" style="margin-top:14px"><button class="k-btn k-primary" type="button" data-lv="1">Start Level 1</button>' +
      '<button class="k-btn k-secondary" type="button" data-act="replay">Play Again</button></div></div>';
    show(html, 'How It Works · Crook Crossing');
    wire();
    play();
    function play() {
      clearTimers();
      var svg = document.getElementById('crkHow'), lis = root.querySelectorAll('#crkHowList li');
      function step(n) {
        var c = []; for (var i = 1; i <= n; i++) c.push('s' + i);
        svg.setAttribute('class', c.join(' '));
        for (i = 0; i < lis.length; i++) lis[i].className = i === n - 1 || (RM && i < n) ? 'on' : '';
      }
      if (RM) { step(5); return; }
      step(0);
      [1, 2, 3, 4, 5].forEach(function (n, i) { timers.push(setTimeout(function () { step(n); }, 400 + i * 2300)); });
    }
    root.querySelector('[data-act="replay"]').onclick = play;
  }

  var cur = null;   // { n, Lv, vals, tries, solved }
  function level(n) {
    load();
    var Lv = LEVELS[n - 1]; if (!Lv) return title();
    cur = { n: n, Lv: Lv, vals: {}, tries: 0, solved: false };
    Lv.un.forEach(function (key) { cur.vals[key] = key === 'x' ? 10 : key === 'S' ? 45 : 90; });
    var name = 'Level ' + n + ' of ' + LEVELS.length + ': ' + esc(Lv.name);
    var plain = Lv.ask.replace(/<[^>]+>/g, '');
    var ctl = Lv.un.map(function (key) {
      var isX = key === 'x', lo = isX ? 0 : 1, hi = isX ? 60 : 179, nm = unkName(Lv, key, true), id = 'crkIn-' + key;
      return '<div class="crk-ctl" data-key="' + key + '"><label for="' + id + '">' + (isX ? 'Set <i>x</i>' : 'Set the ' + unkName(Lv, key)) + '</label>' +
        '<div class="crk-step">' + (isX ? '<span class="crk-unit"><i>x</i> =</span>' : '') +
        '<button class="crk-pm" type="button" data-pm="-1" data-key="' + key + '" aria-label="' + nm + ': 1 less">−</button>' +
        '<input class="crk-num" id="' + id + '" type="number" inputmode="numeric" step="1" value="' + cur.vals[key] + '" data-key="' + key + '" aria-describedby="crkAsk">' +
        (isX ? '' : '<span class="crk-unit" aria-hidden="true">°</span>') +
        '<button class="crk-pm" type="button" data-pm="1" data-key="' + key + '" aria-label="' + nm + ': 1 more">+</button></div>' +
        '<input class="crk-range" type="range" min="' + lo + '" max="' + hi + '" step="1" value="' + cur.vals[key] + '" data-key="' + key + '" aria-label="' + nm + ' slider"></div>';
    }).join('');
    var html = bar('All Levels', name) +
      '<div class="card crk-ask"><div class="crk-askt"><h2>Level ' + n + ': ' + esc(Lv.name) + '</h2><p id="crkAsk">' + Lv.ask + '</p></div>' + (H.spk ? H.spk(plain, 'Read Aloud') : '') + '</div>' +
      '<div class="crk-play"><div class="card crk-board"><div id="crkBoard">' + boardSvg(Lv) + '</div>' +
      '<details><summary>The picture in words</summary><p>' + describe(Lv) + '</p></details></div>' +
      '<div class="card crk-side"><p class="label">Your move</p>' + ctl + '<p class="crk-ro" id="crkRo"></p>' +
      '<button class="k-btn k-primary crk-check" type="button" id="crkCheck">Check</button>' +
      '<div class="crk-fb" id="crkFb" aria-live="polite"></div></div></div>';
    show(html, 'Level ' + n + ' · Crook Crossing');
    wire();
    readout();
    [].forEach.call(root.querySelectorAll('.crk-num'), function (inp) {
      inp.addEventListener('input', function () { var v = parseFloat(inp.value); if (!isNaN(v)) setVal(inp.getAttribute('data-key'), v, inp); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(); } });
    });
    [].forEach.call(root.querySelectorAll('.crk-range'), function (rg) { rg.addEventListener('input', function () { setVal(rg.getAttribute('data-key'), +rg.value, rg); }); });
    document.getElementById('crkCheck').onclick = check;
  }
  function setVal(key, v, from) {
    cur.vals[key] = v;
    var box = root.querySelector('.crk-ctl[data-key="' + key + '"]'), inp = box.querySelector('.crk-num'), rg = box.querySelector('.crk-range');
    if (from !== inp) inp.value = v;
    if (from !== rg) rg.value = v;
    readout();
  }
  // for x levels: what each x angle equals right now (still the student's job to make them fit the crook rule)
  function readout() {
    var Lv = cur.Lv, el = document.getElementById('crkRo'); if (!el) return;
    if (!Lv.xe || cur.vals.x == null || isNaN(cur.vals.x)) { el.style.display = 'none'; return; }
    var parts = [];
    Object.keys(Lv.xe).forEach(function (key) {
      var nm = key === 'S' ? 'start' : key.charAt(0) === 'B' ? (Lv.k > 1 ? 'bend ' + key.slice(1) : 'bend') : 'end';
      parts.push(nm + ' ' + fmtX(Lv.xe[key]).replace(/[()°]/g, '') + ' = ' + n1(evalX(Lv.xe[key], cur.vals.x)) + '°');
    });
    el.style.display = '';
    el.innerHTML = 'With <i>x</i> = ' + n1(cur.vals.x) + ': ' + parts.join(', ') + '.';
  }

  function check() {
    var Lv = cur.Lv, fb = document.getElementById('crkFb'), btn = document.getElementById('crkCheck');
    if (anim || btn.disabled) return;
    // read and check the typed values
    for (var i = 0; i < Lv.un.length; i++) {
      var key = Lv.un[i], inp = root.querySelector('.crk-num[data-key="' + key + '"]'), v = parseFloat(inp.value);
      if (isNaN(v) || String(inp.value).trim() === '') { fb.innerHTML = '<div class="k-fb k-no" role="status">Type a number for the ' + unkName(Lv, key) + ' first.</div>'; inp.focus(); return; }
      if (Math.round(v) !== v) { fb.innerHTML = '<div class="k-fb k-no" role="status">Use a whole number. Every answer in this game is a whole number.</div>'; inp.focus(); return; }
      if (key !== 'x' && (v < 1 || v > 179)) { fb.innerHTML = '<div class="k-fb k-no" role="status">An angle here must be between 1° and 179°.</div>'; inp.focus(); return; }
      cur.vals[key] = v;
    }
    cur.tries++;
    var res = run(Lv, cur.vals);
    fb.innerHTML = '<p class="mute" style="margin:12px 0 0">The path is moving…</p>';
    btn.disabled = true;
    var bd = document.getElementById('crkBoard');
    bd.innerHTML = boardSvg(Lv);
    seen(bd);                                                     // phones: bring the board into view while the path moves
    animate(res, function () { btn.disabled = false; finish(res); seen(fb); });
  }
  function animate(res, done) {
    var Lv = cur.Lv, lay = layout(Lv), pts = res.pts.map(lay.T), H0 = lay.H;
    pts[pts.length - 1] = clipEnd(pts[pts.length - 2], pts[pts.length - 1], H0);
    if (res.ok) { var dq = pts[pts.length - 1], dir = Lv.my || 1; pts.push([dq[0], dq[1] + dir * 22]); }
    var trail = document.getElementById('crkTrail'), ball = document.getElementById('crkBall');
    if (RM || !trail) { done(); return; }
    var seg = [], total = 0;
    for (var i = 1; i < pts.length; i++) { var ddx = pts[i][0] - pts[i - 1][0], ddy = pts[i][1] - pts[i - 1][1], L = Math.sqrt(ddx * ddx + ddy * ddy); seg.push(L); total += L; }
    var dur = Math.max(1100, total / 0.42), t0 = 0;
    function frame(ts) {
      if (!t0) t0 = ts;
      var u = Math.min(1, (ts - t0) / dur), dist = total * (u < 1 ? u * (2 - u) * 0.15 + u * 0.85 : 1), acc = 0, out = [pts[0]], here = pts[0];
      for (var j = 0; j < seg.length; j++) {
        if (acc + seg[j] >= dist) { var f = seg[j] ? (dist - acc) / seg[j] : 0; here = [pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f]; out.push(here); break; }
        acc += seg[j]; out.push(pts[j + 1]); here = pts[j + 1];
      }
      // a win: the last little step goes into the door, so keep the trail on the line and fade the ball
      var inDoor = res.ok && dist > total - seg[seg.length - 1];
      trail.setAttribute('points', (inDoor ? pts.slice(0, pts.length - 1) : out).map(P).join(' '));
      ball.setAttribute('transform', 'translate(' + P(here) + ')');
      if (inDoor) ball.setAttribute('opacity', String(Math.max(0, (total - dist) / seg[seg.length - 1])));
      if (u < 1) anim = requestAnimationFrame(frame); else { anim = 0; done(); }
    }
    anim = requestAnimationFrame(frame);
  }
  // scroll something into view only if part of it is off the screen
  function seen(el) {
    if (!el || !el.getBoundingClientRect) return;
    var r = el.getBoundingClientRect(), vh = window.innerHeight || 800;
    if (r.top < 0 || r.bottom > vh) { try { el.scrollIntoView({ block: r.height > vh ? 'start' : 'nearest', behavior: RM ? 'auto' : 'smooth' }); } catch (e) { el.scrollIntoView(); } }
  }
  function finish(res) {
    var Lv = cur.Lv, n = cur.n, fb = document.getElementById('crkFb'), k = Lv.k;
    var wrong = null;
    Lv.un.forEach(function (key) { if (!wrong && cur.vals[key] !== answer(Lv, key)) wrong = key; });
    if (res.ok) {
      cur.solved = true;
      var st = cur.tries === 1 ? 3 : cur.tries === 2 ? 2 : 1;
      if (!store.best[n] || st > store.best[n]) store.best[n] = st;
      save();
      document.getElementById('crkBoard').innerHTML = boardSvg(Lv, { path: res, still: true });
      var last = n === LEVELS.length, nx = nextLevel();
      fb.innerHTML = '<div class="k-fb k-ok" role="status"><div class="k-head">✓ Solved! Right on the door.</div>' +
        '<div class="k-line" style="font-size:22px;letter-spacing:2px;color:#f5c537" aria-label="' + st + ' of 3 stars">' + stars(st) + '</div>' +
        '<div class="k-line">' + Lv.why + '</div></div>' +
        (last ? '<p style="margin:10px 0 0"><b>' + (nx ? 'That was the last level.' : 'You crossed every crook!') + '</b>' + (nx ? ' Level ' + nx + ' is still waiting.' : '') + '</p>' : '') +
        '<div class="row">' + (last ? (nx ? '<button class="k-btn k-primary" type="button" data-lv="' + nx + '">Play Level ' + nx + '</button>' : '<a class="k-btn k-primary" href="#/l/3.7">Review Lesson 3.7</a>')
          : '<button class="k-btn k-primary" type="button" data-lv="' + (n + 1) + '" id="crkNext">Next Level</button>') +
        '<button class="k-btn k-tertiary" type="button" data-act="levels">All Levels</button></div>';
      wire();
      var nb = document.getElementById('crkNext') || fb.querySelector('.k-btn'); if (nb) nb.focus();
      return;
    }
    // missed: where it went, how far off, and a hint picture
    var rail = RN[res.stopAt], at = res.stopAt < k ? 'the gate' : 'the door', where;
    if (res.kind === 'lost') where = 'With that ' + (wrong === 'x' ? 'value of x' : 'angle') + ', the path turned too far and never reached line ' + rail + '.';
    else {
      var near = Math.abs(res.miss) < 18;
      where = 'The path hit line ' + rail + (near ? ' just' : '') + ' to the ' + (res.miss < 0 ? 'left' : 'right') + ' of ' + at + (near ? '. Look at the close-up.' : '.');
    }
    var key = wrong || Lv.un[0], v = cur.vals[key], a = answer(Lv, key), off = v - a, unit = key === 'x' ? '' : '°';
    var offLine = key === 'x' ? 'Your <i>x</i> = ' + v + '. That is ' + Math.abs(off) + ' too ' + (off > 0 ? 'big' : 'small') + '.'
      : 'Your ' + unkName(Lv, key) + ': ' + v + '°. That is ' + Math.abs(off) + unit + ' too ' + (off > 0 ? 'big' : 'small') + '.';
    var more = '';
    if (Lv.un.length > 1) {
      var others = Lv.un.filter(function (q) { return q !== key && cur.vals[q] !== answer(Lv, q); });
      var okOnes = Lv.un.filter(function (q) { return cur.vals[q] === answer(Lv, q); });
      if (okOnes.length) more = '<div class="k-line">Your ' + okOnes.map(function (q) { return unkName(Lv, q); }).join(' and ') + ' ' + (okOnes.length > 1 ? 'are' : 'is') + ' right. ✓</div>';
      else if (others.length) more = '<div class="k-line">Fix this one first. The path stops at the first place it goes wrong.</div>';
    }
    document.getElementById('crkBoard').innerHTML = boardSvg(Lv, { path: res, still: true, hint: key });
    fb.innerHTML = '<div class="k-fb k-no" role="status"><div class="k-head">Not quite. Try Again.</div><div class="k-line">' + where + '</div>' +
      '<div class="k-line">' + offLine + '</div>' + more + '<div class="k-line"><b>Hint:</b> ' + Lv.hint[key] + '</div></div>' +
      '<div class="row"><button class="k-btn k-secondary" type="button" id="crkSteps" aria-expanded="false">Show the Steps</button></div><div id="crkStepBox" hidden><ol class="crk-steps">' +
      Lv.steps.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol></div>';
    var sb = document.getElementById('crkSteps');
    sb.onclick = function () { var bx = document.getElementById('crkStepBox'), open = bx.hidden; bx.hidden = !open; sb.setAttribute('aria-expanded', String(open)); sb.textContent = open ? 'Hide the Steps' : 'Show the Steps'; };
  }

  function wire() {
    if (!root || root.getAttribute('data-wired')) return;
    root.setAttribute('data-wired', '1');
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      var lv = b.getAttribute('data-lv'), act = b.getAttribute('data-act'), pm = b.getAttribute('data-pm');
      if (lv) { e.preventDefault(); level(+lv); }
      else if (act === 'how') how();
      else if (act === 'levels' || act === 'title') title();
      else if (pm) {
        var key = b.getAttribute('data-key'), isX = key === 'x', v = (cur.vals[key] || 0) + (+pm);
        v = Math.round(v); if (!isX) v = Math.max(1, Math.min(179, v));
        setVal(key, v, null);
      }
    });
  }

  window.GEOCROOK = {
    run: function (app, helpers) { H = helpers || {}; if (!H.page) H.page = function (html) { (app && app.nodeType ? app : document.getElementById('app')).innerHTML = html; }; addCss(); load(); title(); },
    // for dev checks only (node): the level data and the math
    _dev: { LEVELS: LEVELS, answer: answer, drivers: drivers, trace: trace, layout: layout, run: run, labelOf: labelOf, describe: describe, boardSvg: boardSvg, gap: gap, W: W }
  };
})();

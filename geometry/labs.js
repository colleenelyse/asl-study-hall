/* asl.cool/geometry — hands-on labs (2026-12-11). Sliders and buttons only (no drag-only controls), drawn with GEO.fig. */
(function () {
  var GEO = window.GEO;
  GEO.labs = {};
  function r1(x) { return Math.round(x); }
  function rad(d) { return d * Math.PI / 180; }
  function slider(id, label, min, max, val, step) { return '<label class="lab-sl"><span>' + label + ': <b id="' + id + 'v">' + val + '</b></span><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + (step || 1) + '" value="' + val + '"></label>'; }

  /* ---------- 1. Parallel lines and a transversal ---------- */
  GEO.labs.transversal = {
    u: 3, lesson: '3.2', name: 'Parallel Lines Explorer', blurb: 'Tilt the transversal and watch which angles stay equal and which add up to 180°.',
    render: function (el) {
      var PAIRS = [
        ['corresponding', 'Corresponding angles', [[1, 5], [2, 6], [3, 7], [4, 8]], 'They sit in the SAME corner at each crossing. Congruent when the lines are parallel.'],
        ['altint', 'Alternate interior angles', [[3, 6], [4, 5]], 'Between the lines, on opposite sides of the transversal. Congruent when the lines are parallel.'],
        ['altext', 'Alternate exterior angles', [[1, 8], [2, 7]], 'Outside the lines, on opposite sides of the transversal. Congruent when the lines are parallel.'],
        ['consec', 'Consecutive (same-side) interior angles', [[3, 5], [4, 6]], 'Between the lines, on the SAME side of the transversal. They ADD to 180° (supplementary) when the lines are parallel.'],
        ['vertical', 'Vertical angles', [[1, 4], [2, 3], [5, 8], [6, 7]], 'Across from each other at one crossing. Always congruent, parallel lines or not.'],
        ['linear', 'Linear pair', [[1, 2], [3, 4], [5, 6], [7, 8]], 'Side by side on a straight line. Always add to 180°.']
      ];
      el.innerHTML = '<div class="lab"><div class="labfig" id="tf"></div><div class="labside">' + slider('ta', 'Tilt of the transversal', 35, 145, 62) +
        '<label class="lab-sl"><span>The two lines are</span><select id="tp"><option value="0">parallel</option><option value="12">NOT parallel</option></select></label>' +
        '<div class="label" style="margin-top:12px">Highlight a pair</div><div class="chips" id="tc">' + PAIRS.map(function (p, i) { return '<button class="k-btn k-secondary" type="button" data-p="' + i + '" aria-pressed="false">' + p[1] + '</button>'; }).join('') + '</div>' +
        '<div class="labout" id="to" aria-live="polite"></div></div></div>';
      var sel = 0, pi = 0;
      function draw() {
        var a = +document.getElementById('ta').value, tilt = +document.getElementById('tp').value; document.getElementById('tav').textContent = a + '°';
        // top line y = 4 (horizontal); bottom line through (4.5, 0) tilted by `tilt` degrees
        var m = Math.tan(rad(a)), G = [4.5 + 2 / m, 4], H = [4.5 - 2 / m, 0];
        var bt = rad(tilt), bdx = Math.cos(bt), bdy = Math.sin(bt);
        // transversal through G and H
        var d = [G[0] - H[0], G[1] - H[1]], L = Math.hypot(d[0], d[1]); d = [d[0] / L, d[1] / L];
        var k1 = (-0.5 - H[0]) / bdx, k2 = (9.5 - H[0]) / bdx;
        var P = { G: G, H: H, _l1: [-0.5, 4], _r1: [9.5, 4], _l2: [H[0] + k1 * bdx, H[1] + k1 * bdy], _r2: [H[0] + k2 * bdx, H[1] + k2 * bdy], _t1: [G[0] + d[0] * 1.6, G[1] + d[1] * 1.6], _t2: [H[0] - d[0] * 1.6, H[1] - d[1] * 1.6] };
        // angle k at G: 1 above-left, 2 above-right, 3 below-left, 4 below-right; same 5-8 at H
        var A = [['_l1G_t1'], ['_t1G_r1'], ['_t2G_l1'], ['_r1G_t2'], ['_l2H_t1'], ['_t1H_r2'], ['_t2H_l2'], ['_r2H_t2']];
        var top = a; // angle 2 (above right) = a, angle 1 = 180 - a
        var bot = a - tilt;
        var meas = [180 - top, top, top, 180 - top, 180 - bot, bot, bot, 180 - bot];
        var hl = PAIRS[sel][2], on = {}, cur = hl[pi % hl.length];
        on[cur[0]] = 'b'; on[cur[1]] = 'b';
        var ang = A.map(function (x, i) { var k = i + 1; return [x[0], on[k] ? k + ': ' + r1(meas[i]) + '°' : String(k), on[k] ? 2 : 0, on[k] || 'e', on[k] ? 30 : 22]; });
        var spec = { alt: 'Two lines cut by a transversal, with angles 1 to 8 numbered.', P: P, l: [['_l1_r1'], ['_l2_r2'], ['_t2_t1', 'b']], hide: 'GH', ang: ang, pad: 0.6 };
        if (!tilt) spec.par = [['_l1_r1', 1, 0.15], ['_l2_r2', 1, 0.15]];
        document.getElementById('tf').innerHTML = GEO.fig(spec);
        var p = PAIRS[sel], sums = hl.map(function (pr) { var x = meas[pr[0] - 1], y = meas[pr[1] - 1]; return '∠' + pr[0] + ' = ' + r1(x) + '° and ∠' + pr[1] + ' = ' + r1(y) + '°' + (Math.abs(x - y) < 0.5 ? ' → equal' : Math.abs(x + y - 180) < 0.5 ? ' → add to 180°' : ' → neither'); });
        document.getElementById('to').innerHTML = '<b>' + p[1] + '</b><p>' + p[3] + '</p><ul>' + sums.map(function (s, i) { return '<li' + (i === pi % hl.length ? ' style="font-weight:800;color:#f5c537"' : '') + '>' + s + '</li>'; }).join('') + '</ul>' +
          (hl.length > 1 ? '<button class="k-btn k-secondary" type="button" id="tn">Show the Next Pair (' + ((pi % hl.length) + 1) + ' of ' + hl.length + ')</button>' : '') + (tilt ? '<p class="hint"><b>The lines are not parallel now.</b> Corresponding, alternate, and same-side pairs stop following the rules. Vertical angles and linear pairs still work.</p>' : '');
      }
      el.addEventListener('click', function (e) { if (e.target.id === 'tn') { pi++; draw(); document.getElementById('tn').focus(); } });
      el.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { sel = +b.dataset.p; pi = 0; el.querySelectorAll('[data-p]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); x.classList.toggle('k-primary', x === b); x.classList.toggle('k-secondary', x !== b); }); draw(); }; });
      el.querySelector('[data-p="0"]').click();
      document.getElementById('ta').oninput = draw; document.getElementById('tp').onchange = draw;
    }
  };

  /* ---------- 2. Triangle angle sum and exterior angle ---------- */
  GEO.labs.trisum = {
    u: 5, lesson: '5.1', name: 'Triangle Angle Lab', blurb: 'Reshape a triangle. The three angles always add to 180°, and the exterior angle always equals the two far angles.',
    render: function (el) {
      el.innerHTML = '<div class="lab"><div class="labfig" id="sf"></div><div class="labside">' + slider('sa', 'Angle A', 20, 120, 50) + slider('sb', 'Angle B', 20, 120, 65) +
        '<label class="lab-sl chkrow"><input type="checkbox" id="sx"> Show the exterior angle at C</label><div class="labout" id="so" aria-live="polite"></div></div></div>';
      function draw() {
        var a = +document.getElementById('sa').value, b = +document.getElementById('sb').value;
        if (a + b > 160) { b = 160 - a; document.getElementById('sb').value = b; }
        document.getElementById('sav').textContent = a + '°'; document.getElementById('sbv').textContent = b + '°';
        var c = 180 - a - b, AB = 6;
        // law of sines: AC = AB sin B / sin C
        var AC = AB * Math.sin(rad(b)) / Math.sin(rad(c));
        var P = { A: [0, 0], B: [AB, 0], C: [AC * Math.cos(rad(a)), AC * Math.sin(rad(a))] };
        var ex = document.getElementById('sx').checked;
        var spec = { alt: 'Triangle ABC with angle A ' + a + ' degrees, angle B ' + b + ' degrees, and angle C ' + c + ' degrees.', P: P, poly: [['ABC', 'a']], ang: [['BAC', a + '°', 1, 'b'], ['CBA', b + '°', 1, 'c'], ['ACB', c + '°', 1, 'd']] };
        if (ex) { var dir = [P.C[0] - P.A[0], P.C[1] - P.A[1]], L = Math.hypot(dir[0], dir[1]); P.D = [P.C[0] + dir[0] / L * 2.5, P.C[1] + dir[1] / L * 2.5]; spec.s = ['CD']; spec.ang.push(['BCD', (a + b) + '°', 2, 'e']); }
        document.getElementById('sf').innerHTML = GEO.fig(spec);
        document.getElementById('so').innerHTML = '<p><b>' + a + '° + ' + b + '° + ' + c + '° = 180°</b></p><p>Triangle Sum Theorem: the three inside angles of ANY triangle add to 180°.</p>' +
          (ex ? '<p><b>Exterior angle at C = ' + (a + b) + '° = ' + a + '° + ' + b + '°</b></p><p>Exterior Angle Theorem: an outside angle equals the two inside angles that are NOT next to it. It also makes a linear pair with ∠C: ' + c + '° + ' + (a + b) + '° = 180°.</p>' : '') +
          '<p class="mute">This triangle is ' + (Math.max(a, b, c) > 90 ? 'obtuse' : Math.max(a, b, c) === 90 ? 'right' : 'acute') + (a === b || b === c || a === c ? ' and isosceles (two equal angles)' : '') + '.</p>';
      }
      ['sa', 'sb'].forEach(function (id) { document.getElementById(id).oninput = draw; }); document.getElementById('sx').onchange = draw; draw();
    }
  };

  /* ---------- 3. Transformation machine ---------- */
  GEO.labs.transform = {
    u: 4, lesson: '4.4', name: 'Transformation Machine', blurb: 'Pick a move and watch triangle ABC become A′B′C′. See the rule for every move.',
    render: function (el) {
      var MOVES = [
        ['Translate right 3, down 2', function (p) { return [p[0] + 3, p[1] - 2]; }, '(x, y) → (x + 3, y − 2)'],
        ['Reflect in the x-axis', function (p) { return [p[0], -p[1]]; }, '(x, y) → (x, −y)'],
        ['Reflect in the y-axis', function (p) { return [-p[0], p[1]]; }, '(x, y) → (−x, y)'],
        ['Reflect in y = x', function (p) { return [p[1], p[0]]; }, '(x, y) → (y, x)'],
        ['Rotate 90° counterclockwise', function (p) { return [-p[1], p[0]]; }, '(x, y) → (−y, x)'],
        ['Rotate 180°', function (p) { return [-p[0], -p[1]]; }, '(x, y) → (−x, −y)'],
        ['Rotate 270° counterclockwise', function (p) { return [p[1], -p[0]]; }, '(x, y) → (y, −x)'],
        ['Dilate by scale factor 2', function (p) { return [2 * p[0], 2 * p[1]]; }, '(x, y) → (2x, 2y)'],
        ['Dilate by scale factor ½', function (p) { return [p[0] / 2, p[1] / 2]; }, '(x, y) → (½x, ½y)']
      ];
      var SH = [[[1, 1], [4, 1], [2, 3]], [[2, 1], [4, 2], [1, 4]], [[-3, 1], [-1, 1], [-1, 4]]];
      el.innerHTML = '<div class="lab"><div class="labfig" id="mf"></div><div class="labside"><label class="lab-sl"><span>Move</span><select id="mm">' + MOVES.map(function (m, i) { return '<option value="' + i + '">' + m[0] + '</option>'; }).join('') + '</select></label>' +
        '<label class="lab-sl"><span>Triangle</span><select id="ms"><option value="0">Triangle 1</option><option value="1">Triangle 2</option><option value="2">Triangle 3</option></select></label><div class="labout" id="mo" aria-live="polite"></div></div></div>';
      function fmt(v) { return (v < 0 ? '−' : '') + (Math.abs(v) % 1 ? Math.abs(v).toFixed(1) : Math.abs(v)); }
      function draw() {
        var m = MOVES[+document.getElementById('mm').value], s = SH[+document.getElementById('ms').value];
        var img = s.map(m[1]), P = { A: s[0], B: s[1], C: s[2], "A'": img[0], "B'": img[1], "C'": img[2] }, L = {};
        var all = s.concat(img), mx = 1;
        all.forEach(function (p) { mx = Math.max(mx, Math.abs(p[0]), Math.abs(p[1])); }); mx = Math.min(9, Math.ceil(mx) + 1);
        var spec = { alt: 'Triangle ABC and its image after this move: ' + m[0] + '.', grid: [-mx, mx, -mx, mx], P: P, poly: [['ABC', 'a'], ["A'B'C'", 'b', 0.25, 'dash']], step: mx > 7 ? 2 : 1 };
        if (/y = x/.test(m[0])) { P._p = [-mx, -mx]; P._q = [mx, mx]; spec.l = [['_p_q', 'cdash']]; }
        document.getElementById('mf').innerHTML = GEO.fig(spec);
        var rigid = !/Dilate/.test(m[0]);
        document.getElementById('mo').innerHTML = '<p><b>Rule: ' + m[2] + '</b></p><table class="dt"><tr><th>Before</th><th>After</th></tr>' + ['A', 'B', 'C'].map(function (n, i) { return '<tr><td>' + n + '(' + fmt(s[i][0]) + ', ' + fmt(s[i][1]) + ')</td><td>' + n + '′(' + fmt(img[i][0]) + ', ' + fmt(img[i][1]) + ')</td></tr>'; }).join('') + '</table>' +
          '<p>' + (rigid ? '<b>Rigid motion:</b> same size and same shape, so the image is <b>congruent</b> (≅).' : '<b>Not rigid:</b> the size changes, so the image is <b>similar</b> (∼), not congruent. Every side is multiplied by the scale factor.') + '</p>';
      }
      document.getElementById('mm').onchange = draw; document.getElementById('ms').onchange = draw; draw();
    }
  };
})();

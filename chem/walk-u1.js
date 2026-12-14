/* asl.cool/chem: "Watch it step by step" walkthroughs for Unit 1 (Gases and Density). Player and helpers: walk.js.
   Each walkthrough uses its OWN example numbers, so it never gives away a student's own problem.
   Skills: g-kmt, g-rel, g-graph, g-data, g-acc (+ g-acc:ideal, g-acc:stp, g-acc:dal), d-lab, d-block, d-graph, d-word.
   ('g-calc', Boyle's law, is in walk.js.) */
(function () {
  var C = window.Chem; if (!C || !C.walk) return;
  var W = C.wd, K = C.WC;
  var GLASS = '#5d6390', STEEL = '#a4aaca', ORANGE = '#fb923c';
  /* same temperature colors as gases.js: cold blue, warm yellow, hot pink; hotter = faster */
  var TCOL = { cold: K.blue, warm: K.yellow, hot: K.bad }, TSP = { cold: 0.55, warm: 1, hot: 2 };

  /* ---------- shared drawings ---------- */
  function piston(x, w, top) {
    return '<rect x="' + (x - 2) + '" y="' + (top - 12) + '" width="' + (w + 4) + '" height="12" rx="3" fill="' + STEEL + '"/>' +
      '<rect x="' + (x + w / 2 - 5) + '" y="' + (top - 52) + '" width="10" height="40" fill="' + STEEL + '"/>';
  }
  /* a cylinder (x, y, w, h); f = how full (piston height 0-1); lid: true = a closed can, no piston */
  function cylS(x, y, w, h, f, temp, n, now, seed, lid) {
    var bot = y + h, top = lid ? y : bot - h * f;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="none" stroke="' + GLASS + '" stroke-width="3"/>' +
      '<rect x="' + (x + 2) + '" y="' + top + '" width="' + (w - 4) + '" height="' + (bot - top - 2) + '" fill="rgba(74,176,245,.08)"/>' +
      W.particles(x + 2, top + 2, w - 4, bot - top - 4, n, TSP[temp], now, TCOL[temp], seed) +
      (lid ? '<rect x="' + (x - 3) + '" y="' + (y - 8) + '" width="' + (w + 6) + '" height="10" rx="3" fill="' + STEEL + '"/>' : piston(x, w, top));
  }
  /* the same cylinder changing: the piston slides from f1 to f2 and the particles change speed and color (t1 to t2) */
  function cylMove(x, y, w, h, f1, f2, t1, t2, n, now, seed) {
    if (!now) return cylS(x, y, w, h, f2, t2, n, false, seed);
    var bot = y + h, a = bot - h * f1, b = bot - h * f2;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="none" stroke="' + GLASS + '" stroke-width="3"/>' +
      '<g><animate attributeName="opacity" from="1" to="0" begin=".9s" dur=".3s" fill="freeze"/>' + W.particles(x + 2, a + 2, w - 4, bot - a - 4, n, TSP[t1], true, TCOL[t1], seed) + '</g>' +
      '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="1.1s" dur=".3s" fill="freeze"/>' + W.particles(x + 2, b + 2, w - 4, bot - b - 4, n, TSP[t2], true, TCOL[t2], seed) + '</g>' +
      '<g><animateTransform attributeName="transform" type="translate" from="0 0" to="0 ' + (b - a).toFixed(1) + '" dur="1.3s" fill="freeze" calcMode="spline" keySplines=".4 0 .2 1" keyTimes="0;1"/>' + piston(x, w, a) + '</g>';
  }
  function flames(cx, y, now) {
    return '<g' + (now ? ' class="w-in"' : '') + '>' + [-18, 0, 18].map(function (dx) { return '<path d="M' + (cx + dx) + ' ' + (y + 20) + ' q-8 -9 0 -20 q8 11 0 20z" fill="' + ORANGE + '"/>'; }).join('') + '</g>';
  }
  /* a pressure gauge; the needle swings from p1 to p2 (pmax = full scale) */
  function gauge(cx, cy, r, p1, p2, pmax, now) {
    var ang = function (p) { return (-120 + 240 * Math.min(1, p / pmax)).toFixed(1); }, out = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#1e2142" stroke="' + STEEL + '" stroke-width="2.5"/>';
    for (var q = 0; q <= 8; q++) { var aa = (-120 + q * 30 - 90) * Math.PI / 180; out += '<line x1="' + (cx + Math.cos(aa) * (r - 7)).toFixed(1) + '" y1="' + (cy + Math.sin(aa) * (r - 7)).toFixed(1) + '" x2="' + (cx + Math.cos(aa) * (r - 2)).toFixed(1) + '" y2="' + (cy + Math.sin(aa) * (r - 2)).toFixed(1) + '" stroke="' + STEEL + '" stroke-width="1.5"/>'; }
    var a1 = now ? ang(p1) : ang(p2);
    out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - r + 9) + '" stroke="' + K.bad + '" stroke-width="3.5" stroke-linecap="round" transform="rotate(' + a1 + ' ' + cx + ' ' + cy + ')">' +
      (now && p1 !== p2 ? '<animateTransform attributeName="transform" type="rotate" from="' + ang(p1) + ' ' + cx + ' ' + cy + '" to="' + ang(p2) + ' ' + cx + ' ' + cy + '" begin=".3s" dur="1.4s" fill="freeze"/>' : '') + '</line>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="' + STEEL + '"/>';
    return out;
  }
  /* graph axes: origin (x0, y0), width w, height h, labels */
  function axes(x0, y0, w, h, xl, yl, xo, yo) {
    xo = xo || 26; yo = yo || 14;
    return '<line x1="' + x0 + '" y1="' + (y0 - h) + '" x2="' + x0 + '" y2="' + y0 + '" stroke="' + STEEL + '" stroke-width="2"/>' +
      '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + (x0 + w) + '" y2="' + y0 + '" stroke="' + STEEL + '" stroke-width="2"/>' +
      W.t(x0 + w / 2, y0 + xo, xl, { size: 16, c: K.mute }) +
      '<text x="' + (x0 - yo) + '" y="' + (y0 - h / 2) + '" text-anchor="middle" font-size="16" font-weight="700" fill="' + K.mute + '" transform="rotate(-90 ' + (x0 - yo) + ' ' + (y0 - h / 2) + ')">' + yl + '</text>';
  }
  function dots(pts, col, now) {
    return pts.map(function (p, i) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="6" fill="' + col + '"' + (now ? ' class="w-pop" style="animation-delay:' + (i * 0.25).toFixed(2) + 's"' : '') + '/>'; }).join('');
  }
  function path(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' '); }
  function line(x1, y1, x2, y2, c, o) { o = o || {}; return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="' + (o.sw || 2) + '"' + (o.dash ? ' stroke-dasharray="6 5"' : '') + (o.cls ? ' class="' + o.cls + '"' : '') + ' stroke-linecap="round"/>'; }
  /* a lab balance: pan center (x, y), the reading appears on the screen */
  function balance(x, y, mass, col, now) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="70" ry="8" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>' +
      '<rect x="' + (x - 26) + '" y="' + (y - 34) + '" width="52" height="30" rx="4" fill="' + col + '" stroke="#334155" stroke-width="2"/>' +
      '<rect x="' + (x - 8) + '" y="' + (y + 6) + '" width="16" height="14" fill="#94a3b8"/><rect x="' + (x - 85) + '" y="' + (y + 20) + '" width="170" height="50" rx="10" fill="#334155"/>' +
      '<rect x="' + (x - 52) + '" y="' + (y + 30) + '" width="104" height="30" rx="5" fill="#bbf7d0"/>' +
      '<text x="' + (x + 44) + '" y="' + (y + 52) + '" text-anchor="end" font-family="ui-monospace,Menlo,monospace" font-size="20" font-weight="700" fill="#14532d"' + (now ? ' class="w-pop" style="animation-delay:.4s"' : '') + '>' + mass + '</text>';
  }

  /* =================== GASES =================== */

  /* g-kmt: what gas particles do */
  function hits(x, y, w, h) {
    var spots = [[x, y + h * 0.3, 0], [x + w, y + h * 0.6, 0], [x + w * 0.35, y, 1], [x + w * 0.7, y + h, 1], [x, y + h * 0.75, 0], [x + w, y + h * 0.2, 0], [x + w * 0.6, y, 1], [x + w * 0.25, y + h, 1]];
    return spots.map(function (s, i) {
      var ln = s[2] ? line(s[0] - 9, s[1], s[0] + 9, s[1], K.yellow, { sw: 4 }) : line(s[0], s[1] - 9, s[0], s[1] + 9, K.yellow, { sw: 4 });
      return '<g opacity="0"><animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.15;.4;1" dur="1.6s" begin="' + (i * 0.2).toFixed(1) + 's" repeatCount="indefinite"/>' + ln + '</g>';
    }).join('');
  }
  C.walk.reg('g-kmt', { title: 'What gas particles do', steps: [
    { cap: 'A gas is made of tiny <b>particles</b>. They are <b>always moving</b>. Each one flies in a straight line until it hits something.', svg: function (now) {
      return W.box(60, 40, 280, 220, { c: GLASS, sw: 3 }) + W.particles(62, 42, 276, 216, 9, 1, true, K.yellow, 11) + W.t(480, 120, 'always moving', { size: 22, c: K.yellow, cls: now ? 'w-in' : '' });
    } },
    { cap: 'The particles are <b>far apart</b>. Most of a gas is <b>empty space</b>, and the particles barely pull on each other. That is why you can squeeze a gas.', svg: function (now) {
      return '<g' + (now ? ' class="w-in"' : '') + '>' + W.t(480, 170, 'far apart:', { size: 22, c: K.blue }) + W.t(480, 200, 'lots of empty space', { size: 20, c: K.blue }) + '</g>';
    } },
    { cap: 'Every time a particle hits a wall, it gives a tiny push. All the pushes together are the <b>pressure</b>.', svg: function (now) {
      return hits(60, 40, 280, 220) + '<g' + (now ? ' class="w-in"' : '') + '>' + W.t(480, 245, 'hits on the walls', { size: 20, c: K.bad }) + W.t(480, 272, '= pressure', { size: 22, c: K.bad }) + '</g>';
    } },
    { clear: true, cap: 'Heat the gas: the particles move <b>faster</b>. They hit the walls <b>harder and more often</b>. Temperature = how fast the particles move on average.', svg: function (now) {
      return W.box(40, 40, 240, 200, { c: GLASS, sw: 3 }) + W.particles(42, 42, 236, 196, 9, TSP.cold, true, K.blue, 21) + W.t(160, 270, 'cold: slow', { size: 20, c: K.blue }) +
        W.box(360, 40, 240, 200, { c: GLASS, sw: 3 }) + W.particles(362, 42, 236, 196, 9, TSP.hot, true, K.bad, 21) + hits(360, 40, 240, 200) +
        flames(480, 246, now) + W.t(560, 285, 'hot: fast', { size: 20, c: K.bad });
    } },
    { clear: true, cap: 'Same box, same temperature, but <b>more particles</b>: more hits on the walls, so <b>more pressure</b>. Check: more hits always means more pressure.', svg: function (now) {
      return W.box(40, 40, 240, 200, { c: GLASS, sw: 3 }) + W.particles(42, 42, 236, 196, 5, 1, true, K.yellow, 31) + W.t(160, 270, '5 particles: fewer hits', { size: 18, c: K.mute }) +
        W.box(360, 40, 240, 200, { c: GLASS, sw: 3 }) + W.particles(362, 42, 236, 196, 15, 1, true, K.yellow, 31) + hits(360, 40, 240, 200) +
        '<g' + (now ? ' class="w-pop"' : '') + '>' + W.t(480, 275, '15 particles: more pressure', { size: 18, c: K.good }) + '</g>';
    } }
  ] });

  /* g-rel: what happens to P, V and T (Boyle, Charles, Gay-Lussac) */
  function relCol(i) { return 20 + i * 213; }
  C.walk.reg('g-rel', { title: 'What happens to P, V and T?', steps: [
    { cap: 'Always <b>picture the particles</b>. Hotter means faster. Less room means more hits on the walls. More hits means more pressure.', svg: function (now) {
      return cylS(90, 70, 130, 190, 0.75, 'warm', 10, true, 41) +
        '<g' + (now ? ' class="w-in"' : '') + '>' + W.t(300, 110, 'hotter → faster', { size: 22, c: K.bad, a: 'start' }) +
        W.t(300, 160, 'less room → more hits', { size: 22, c: K.blue, a: 'start' }) + W.t(300, 210, 'more hits → more pressure', { size: 22, c: K.yellow, a: 'start' }) + '</g>';
    } },
    { clear: true, cap: 'A basketball goes from a cold garage into a warm gym. The particles speed up and push out, so the <b>volume goes up</b>. V and T: <b>direct</b> (Charles’s law).', svg: function (now) {
      var x = relCol(0);
      return W.t(x + 100, 30, 'Charles', { size: 20 }) + cylMove(x + 10, 70, 80, 140, 0.5, 0.8, 'cold', 'hot', 7, now, 51) + flames(x + 50, 214, now) +
        '<g' + (now ? ' class="w-in" style="animation-delay:1s"' : '') + '>' + W.t(x + 150, 110, 'T ↑', { size: 24, c: K.bad }) + W.t(x + 150, 150, 'V ↑', { size: 24, c: K.blue }) +
        W.t(x + 100, 262, 'V and T: direct', { size: 18, c: K.good }) + '</g>';
    } },
    { cap: 'Push a syringe in. Same particles, less room, so they hit the walls more often: the <b>pressure goes up</b>. P and V: <b>inverse</b> (Boyle’s law).', svg: function (now) {
      var x = relCol(1);
      return W.t(x + 100, 30, 'Boyle', { size: 20 }) + cylMove(x + 10, 70, 80, 140, 0.8, 0.45, 'warm', 'warm', 7, now, 61) +
        '<g' + (now ? ' class="w-in" style="animation-delay:1s"' : '') + '>' + W.t(x + 150, 110, 'V ↓', { size: 24, c: K.blue }) + W.t(x + 150, 150, 'P ↑', { size: 24, c: K.bad }) +
        W.t(x + 100, 262, 'P and V: inverse', { size: 18, c: K.purple }) + '</g>';
    } },
    { cap: 'Heat a closed can that cannot grow. The particles move faster and hit harder: the <b>pressure goes up</b>. P and T: <b>direct</b> (Gay-Lussac’s law).', svg: function (now) {
      var x = relCol(2);
      return W.t(x + 100, 30, 'Gay-Lussac', { size: 20 }) + (now ?
        '<g><animate attributeName="opacity" from="1" to="0" begin=".9s" dur=".3s" fill="freeze"/>' + cylS(x + 10, 80, 80, 130, 1, 'cold', 7, true, 71, true) + '</g>' +
        '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="1.1s" dur=".3s" fill="freeze"/>' + cylS(x + 10, 80, 80, 130, 1, 'hot', 7, true, 71, true) + '</g>'
        : cylS(x + 10, 80, 80, 130, 1, 'hot', 7, false, 71, true)) + flames(x + 50, 214, now) +
        gauge(x + 150, 90, 30, 1, 2, 2.6, now) +
        '<g' + (now ? ' class="w-in" style="animation-delay:1s"' : '') + '>' + W.t(x + 150, 160, 'T ↑', { size: 24, c: K.bad }) + W.t(x + 150, 196, 'P ↑', { size: 24, c: K.bad }) +
        W.t(x + 100, 262, 'P and T: direct', { size: 18, c: K.good }) + '</g>';
    } },
    { cap: 'Rule: find the <b>two things that change</b>. P and V → Boyle (<b>inverse</b>). V and T → Charles. P and T → Gay-Lussac (both <b>direct</b>).', svg: function (now) {
      return '<g' + (now ? ' class="w-pop"' : '') + '>' + W.box(110, 272, 420, 26, { c: K.yellow, r: 6 }) + W.t(320, 291, 'Find the two things that change.', { size: 18, c: K.yellow }) + '</g>';
    } }
  ] });

  /* g-graph: direct = straight line up, inverse = curve down */
  var GA = { x0: 80, y0: 240, w: 210, h: 170 }, GB = { x0: 400, y0: 240, w: 210, h: 170 };
  function gaPt(T, V) { return [GA.x0 + T / 500 * GA.w, GA.y0 - V / 5 * GA.h]; }
  function gbPt(V, P) { return [GB.x0 + V / 6.5 * GB.w, GB.y0 - P / 13 * GB.h]; }
  function gbCurve() { var pts = []; for (var v = 0.95; v <= 6.41; v += 0.15) pts.push(gbPt(v, 12 / v)); return pts; }
  C.walk.reg('g-graph', { title: 'Gas law graphs', steps: [
    { cap: 'A class heats a gas and measures its <b>volume</b> (up the side) at each <b>temperature in kelvin</b> (along the bottom). Each dot is one reading.', svg: function (now) {
      return axes(GA.x0, GA.y0, GA.w, GA.h, 'Temperature (K)', 'Volume (L)') + dots([gaPt(200, 2), gaPt(300, 3), gaPt(400, 4)], K.yellow, now);
    } },
    { cap: 'Connect the dots: a <b>straight line going up</b>. Both go up together, so it is a <b>direct</b> relationship (Charles’s law).', svg: function (now) {
      return '<path d="' + path([gaPt(0, 0), gaPt(480, 4.8)]) + '" fill="none" stroke="' + K.purple + '" stroke-width="4"' + (now ? ' class="w-tr"' : '') + '/>' +
        '<g' + (now ? ' class="w-in" style="animation-delay:1s"' : '') + '>' + W.t(185, 40, 'line goes up = direct', { size: 18, c: K.good }) + '</g>';
    } },
    { cap: 'Now a different gas: <b>pressure</b> (up the side) and <b>volume</b> (along the bottom). When the volume goes up, the pressure goes down.', svg: function (now) {
      return axes(GB.x0, GB.y0, GB.w, GB.h, 'Volume (L)', 'Pressure (atm)') + dots([gbPt(1, 12), gbPt(2, 6), gbPt(3, 4), gbPt(4, 3), gbPt(6, 2)], K.yellow, now);
    } },
    { cap: 'Connect the dots: a <b>curve going down</b>. One goes up while the other goes down, so it is <b>inverse</b> (Boyle’s law).', svg: function (now) {
      return '<path d="' + path(gbCurve()) + '" fill="none" stroke="' + K.purple + '" stroke-width="4"' + (now ? ' class="w-tr"' : '') + '/>' +
        '<g' + (now ? ' class="w-in" style="animation-delay:1s"' : '') + '>' + W.t(505, 40, 'curve goes down = inverse', { size: 18, c: K.purple }) + '</g>';
    } },
    { cap: 'Check: follow the line from <b>left to right</b>. It climbs → <b>direct</b>. It falls → <b>inverse</b>.', svg: function (now) {
      var a = path([gaPt(0, 0), gaPt(480, 4.8)]), b = path(gbCurve());
      return '<circle r="9" fill="' + K.yellow + '" stroke="#12142a" stroke-width="2"><animateMotion dur="2.4s" repeatCount="indefinite" path="' + a + '"/></circle>' +
        '<circle r="9" fill="' + K.yellow + '" stroke="#12142a" stroke-width="2"><animateMotion dur="2.4s" repeatCount="indefinite" path="' + b + '"/></circle>';
    } }
  ] });

  /* g-data: P × V constant = inverse; V ÷ T constant = direct */
  function dtable(h1, h2, rows, now) {
    var out = '<g' + (now ? ' class="w-in"' : '') + '>' + '<rect x="30" y="30" width="300" height="40" fill="#1e2142"/>' + W.t(105, 56, h1, { size: 16, c: K.mute }) + W.t(255, 56, h2, { size: 16, c: K.mute });
    rows.forEach(function (r, i) { var y = 70 + i * 42; out += line(30, y, 330, y, '#353a62') + W.t(105, y + 29, r[0], { size: 20 }) + (r[1] === '?' ? W.t(255, y + 29, '?', { size: 22, c: K.yellow }) : W.t(255, y + 29, r[1], { size: 20 })); });
    return out + line(180, 30, 180, 238, '#353a62') + W.box(30, 30, 300, 208, { c: GLASS, r: 6 }) + '</g>';
  }
  C.walk.reg('g-data', { title: 'Gas law data tables', steps: [
    { cap: 'A class squeezed a gas. Read down both columns: pressure goes <b>up</b>, volume goes <b>down</b>. That is an <b>inverse</b> relationship.', svg: function (now) {
      return dtable('Pressure (atm)', 'Volume (L)', [['1', '30'], ['2', '15'], ['3', '10'], ['5', '?']], now) +
        '<g' + (now ? ' class="w-in" style="animation-delay:.6s"' : '') + '>' + W.t(105, 270, 'goes up ↓', { size: 18, c: K.good }) + W.t(255, 270, 'goes down ↓', { size: 18, c: K.bad }) + '</g>';
    } },
    { cap: 'For an inverse relationship, <b>P × V stays the same</b>. Multiply across each row: you get <b>30</b> every time.', svg: function (now) {
      return [['1 × 30 = 30', 0], ['2 × 15 = 30', 1], ['3 × 10 = 30', 2]].map(function (r) {
        return '<g' + (now ? ' class="w-in" style="animation-delay:' + (r[1] * 0.5) + 's"' : '') + '>' + W.arrow(338, 91 + r[1] * 42, 380, 91 + r[1] * 42, { c: K.mute, sw: 2 }) + W.t(395, 99 + r[1] * 42, r[0], { size: 20, c: K.yellow, a: 'start' }) + '</g>';
      }).join('');
    } },
    { cap: 'Find the <b>?</b>: P × V must still be 30. So V = 30 ÷ 5 = <b>6 L</b>.', svg: function (now) {
      return '<g' + (now ? ' class="w-in"' : '') + '>' + W.arrow(338, 217, 380, 217, { c: K.mute, sw: 2 }) + W.t(395, 225, '30 ÷ 5 = 6', { size: 20, c: K.good, a: 'start' }) + '</g>' +
        '<rect x="200" y="200" width="110" height="36" fill="#12142a"/>' + W.slide(W.t(255, 225, '6', { size: 22, c: K.good }), 220, 0, 0, 0, now, 1.1, 0.6);
    } },
    { clear: true, cap: 'Now a gas is heated. Temperature (K) and volume both go <b>up</b>: <b>direct</b>. For direct, <b>V ÷ T stays the same</b>: 0.015 in every row.', svg: function (now) {
      return dtable('Temperature (K)', 'Volume (L)', [['200', '3'], ['300', '4.5'], ['400', '6'], ['600', '?']], false) +
        [['3 ÷ 200 = 0.015', 0], ['4.5 ÷ 300 = 0.015', 1], ['6 ÷ 400 = 0.015', 2]].map(function (r) {
          return '<g' + (now ? ' class="w-in" style="animation-delay:' + (0.4 + r[1] * 0.5) + 's"' : '') + '>' + W.arrow(338, 91 + r[1] * 42, 380, 91 + r[1] * 42, { c: K.mute, sw: 2 }) + W.t(395, 99 + r[1] * 42, r[0], { size: 20, c: K.yellow, a: 'start' }) + '</g>';
        }).join('');
    } },
    { cap: 'Find the <b>?</b>: V = 0.015 × 600 = <b>9 L</b>. Rule: <b>P × V</b> the same → inverse. <b>V ÷ T</b> (or P ÷ T) the same → direct.', svg: function (now) {
      return '<g' + (now ? ' class="w-in"' : '') + '>' + W.arrow(338, 217, 380, 217, { c: K.mute, sw: 2 }) + W.t(395, 225, '0.015 × 600 = 9', { size: 20, c: K.good, a: 'start' }) + '</g>' +
        '<rect x="200" y="200" width="110" height="36" fill="#12142a"/>' + W.slide(W.t(255, 225, '9', { size: 22, c: K.good }), 220, 0, 0, 0, now, 1.1, 0.6) +
        '<g' + (now ? ' class="w-pop" style="animation-delay:1.4s"' : '') + '>' + W.t(170, 278, 'P × V same → inverse', { size: 18, c: K.purple }) + W.t(470, 278, 'V ÷ T same → direct', { size: 18, c: K.good }) + '</g>';
    } }
  ] });

  /* ---------- ⚡ Accel: PV = nRT, STP and partial pressures ---------- */
  var IDEAL = { title: 'PV = nRT: find the volume', steps: [
    { cap: 'A gas: <b>2.0 mol</b> at <b>27 °C</b> and <b>4.0 atm</b>. What volume does it fill? First write what you know. PV = nRT needs <b>atm, L, mol and K</b>.', svg: function (now) {
      return cylS(40, 70, 130, 190, 0.8, 'warm', 12, true, 81) + '<g' + (now ? ' class="w-in"' : '') + '>' +
        W.t(220, 70, 'P = 4.0 atm', { size: 20, a: 'start' }) + W.t(220, 103, 'V = ? L', { size: 20, a: 'start', c: K.yellow }) +
        W.t(220, 136, 'n = 2.0 mol', { size: 20, a: 'start' }) + W.t(220, 169, 'T = 27 °C', { size: 20, a: 'start' }) + '</g>';
    } },
    { cap: 'Change °C to <b>kelvin</b>: 27 + 273 = <b>300 K</b>. Gas laws never use °C.', svg: function (now) {
      return '<g' + (now ? ' class="w-in"' : '') + '>' + W.arrow(335, 163, 375, 163, { c: K.yellow, sw: 2.5 }) + W.t(385, 169, '27 + 273 = 300 K', { size: 20, c: K.yellow, a: 'start' }) + '</g>';
    } },
    { cap: 'Get V alone: <b>divide both sides by P</b>. PV = nRT becomes <b>V = nRT ÷ P</b>.', svg: function (now) {
      return W.t(220, 215, 'PV = nRT', { size: 22, a: 'start' }) + W.t(340, 215, '→', { size: 22, c: K.mute }) +
        W.slide(W.t(370, 215, 'V = nRT ÷ P', { size: 22, c: K.purple, a: 'start' }), -150, 0, 0, 0, now, 1.2, 0.2);
    } },
    { cap: 'Plug in. R is always <b>0.0821</b> L·atm/(mol·K).', svg: function (now) {
      return '<g' + (now ? ' class="w-in"' : '') + '>' + W.t(220, 250, 'V = 2.0 × 0.0821 × 300 ÷ 4.0', { size: 20, a: 'start' }) + '</g>';
    } },
    { cap: 'Multiply the top: 49.26. Divide by 4.0: <b>V ≈ 12.3 L</b>. Check: R = 0.0821 only works with liters, atm, moles and <b>kelvin</b>.', svg: function (now) {
      return '<g' + (now ? ' class="w-pop"' : '') + '>' + W.t(220, 286, 'V = 49.26 ÷ 4.0 ≈ 12.3 L', { size: 22, c: K.good, a: 'start' }) + '</g>';
    } }
  ] };
  function balloon(cx, cy, r, pr, label, now, begin) {
    var body = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="rgba(166,133,242,.18)" stroke="' + K.purple + '" stroke-width="3"/>' +
      W.particles(cx - r * 0.65, cy - r * 0.75, r * 1.3, r * 0.95, 6, 0.6, true, K.blue, 90 + pr).replace(/r="5"/g, 'r="' + pr + '"') + W.t(cx, cy + r * 0.6, '22.4 L', { size: 18, c: K.yellow });
    var grow = now ? '<g transform="translate(' + cx + ' ' + cy + ')"><g><animateTransform attributeName="transform" type="scale" from="0.1" to="1" begin="' + begin + 's" dur="1.2s" fill="freeze"/><g transform="translate(' + (-cx) + ' ' + (-cy) + ')">' + body + '</g></g></g>' : body;
    return line(cx, cy + r, cx, cy + r + 30, K.mute) + grow + W.t(cx, cy + r + 52, label, { size: 18 });
  }
  var STP = { title: 'STP: 1 mole = 22.4 L', steps: [
    { cap: '<b>STP</b> means standard temperature and pressure: <b>0 °C (273 K)</b> and <b>1 atm</b>.', svg: function (now) {
      return '<g' + (now ? ' class="w-pop"' : '') + '>' + W.box(130, 18, 380, 40, { c: K.yellow }) + W.t(320, 45, 'STP = 0 °C (273 K) and 1 atm', { size: 22, c: K.yellow }) + '</g>';
    } },
    { cap: 'At STP, <b>1 mol of ANY gas</b> fills <b>22.4 L</b>. Tiny helium or big carbon dioxide: only the <b>number of particles</b> matters.', svg: function (now) {
      return balloon(140, 135, 60, 3, '1 mol He', now, 0) + balloon(320, 135, 60, 5, '1 mol N₂', now, 0.3) + balloon(500, 135, 60, 7, '1 mol CO₂', now, 0.6);
    } },
    { clear: true, cap: 'How many moles are in <b>56.0 L</b> of a gas at STP? Fill it up one 22.4 L box at a time.', svg: function (now) {
      var out = W.t(320, 32, '56.0 L at STP = ? mol', { size: 22 });
      [[60, 1, '22.4 L', '1 mol'], [245, 1, '22.4 L', '1 mol'], [430, 0.5, '11.2 L', '0.5 mol']].forEach(function (b, i) {
        var h = 120 * b[1], y = 180 - h;
        out += W.box(b[0], 60, 150, 120, { c: GLASS, dash: b[1] < 1 }) +
          '<rect x="' + (b[0] + 2) + '" y="' + y + '" width="146" height="' + (h - 2) + '" fill="rgba(74,176,245,.35)">' +
          (now ? '<animate attributeName="height" from="0" to="' + (h - 2) + '" begin="' + (i * 0.7) + 's" dur=".6s" fill="freeze"/><animate attributeName="y" from="178" to="' + y + '" begin="' + (i * 0.7) + 's" dur=".6s" fill="freeze"/>' : '') + '</rect>' +
          W.t(b[0] + 75, 205, b[2], { size: 18, c: K.mute }) + W.t(b[0] + 75, 130, b[3], { size: 20, c: K.yellow, cls: now ? 'w-pop' : '', st: now ? 'animation-delay:' + (i * 0.7 + 0.5) + 's' : '' });
      });
      return out;
    } },
    { cap: 'Liters → moles: <b>divide</b> by 22.4. 56.0 ÷ 22.4 = <b>2.5 mol</b>.', svg: function (now) {
      return '<g' + (now ? ' class="w-in"' : '') + '>' + W.t(320, 245, '56.0 L ÷ 22.4 L/mol = 2.5 mol', { size: 22, c: K.good }) + '</g>';
    } },
    { cap: 'Moles → liters: <b>multiply</b> by 22.4. 0.75 mol × 22.4 = <b>16.8 L</b>. Check: at STP the liters number is always <b>bigger</b> than the moles number.', svg: function (now) {
      return '<g' + (now ? ' class="w-in"' : '') + '>' + W.t(320, 284, '0.75 mol × 22.4 L/mol = 16.8 L', { size: 22, c: K.yellow }) + '</g>';
    } }
  ] };
  /* Dalton: the whole scene is redrawn each step (the gauge and bar change) */
  var DG = [['O₂', K.bad, 0.30, 3], ['N₂', K.blue, 0.50, 5], ['He', K.yellow, 0.40, 4]];
  function dalScene(s, now) {
    var gases = s >= 4 ? 3 : s >= 2 ? 2 : 1, p = [0, 0.30, 0.80, 0.80, 1.20, 1.20][s], p0 = [0, 0.30, 0.30, 0.80, 0.80, 1.20][s];
    var out = W.box(40, 30, 260, 220, { c: GLASS, sw: 3 });
    for (var i = 0; i < gases; i++) {
      var fresh = now && ((s === 2 && i === 1) || (s === 4 && i === 2) || (s === 1 && i === 0));
      out += '<g' + (fresh ? ' class="w-pop"' : '') + '>' + W.particles(42, 32, 256, 216, DG[i][3], 1, true, DG[i][1], 100 + i * 17) + '</g>';
    }
    out += DG.slice(0, gases).map(function (g, j) { return '<circle cx="' + (70 + j * 85) + '" cy="276" r="7" fill="' + g[1] + '"/>' + W.t(84 + j * 85, 282, g[0], { size: 18, a: 'start' }); }).join('');
    out += gauge(480, 85, 50, p0, p, 1.5, now) + W.t(480, 165, p.toFixed(2) + ' atm', { size: 20, c: s === 5 ? K.good : K.ink });
    if (s >= 3) {
      var sc = 225, x = 365;
      out += DG.map(function (g, j) {
        if (j === 2 && s < 4) return '';
        var wd = g[2] * sc, cell, known = j < 2 || s === 5;
        cell = known ? '<rect x="' + x + '" y="196" width="' + wd + '" height="30" fill="' + g[1] + '"' + (now && ((s === 3 && j < 2) || (s === 5 && j === 2)) ? ' class="w-pop" style="animation-delay:' + (j * 0.3) + 's"' : '') + '/>' + W.t(x + wd / 2, 250, g[2].toFixed(2), { size: 16, c: g[1] })
          : W.box(x, 196, wd, 30, { c: K.yellow, dash: true, r: 0 }) + W.t(x + wd / 2, 218, '?', { size: 20, c: K.yellow });
        x += wd; return cell;
      }).join('');
      out += W.t(495, 286, s === 3 ? '0.30 + 0.50 = 0.80 atm' : s === 4 ? 'total 1.20 atm: He = ?' : '1.20 − 0.30 − 0.50 = 0.40', { size: 18, c: s === 5 ? K.good : K.yellow });
    }
    return out;
  }
  var DAL = { title: 'Partial pressures (Dalton’s law)', steps: [
    { cap: 'A box holds only <b>oxygen</b>. Its particles hit the walls and make <b>0.30 atm</b> of pressure.', svg: function (now) { return dalScene(1, now); } },
    { clear: true, cap: 'Add <b>nitrogen</b>. Each gas hits the walls <b>on its own</b>, as if the others were not there. Nitrogen adds <b>0.50 atm</b>.', svg: function (now) { return dalScene(2, now); } },
    { clear: true, cap: '<b>Dalton’s law</b>: the total pressure = the partial pressures added up. 0.30 + 0.50 = <b>0.80 atm</b>.', svg: function (now) { return dalScene(3, now); } },
    { clear: true, cap: 'Now some <b>helium</b> goes in, and the gauge reads <b>1.20 atm</b> total. What is helium’s part?', svg: function (now) { return dalScene(4, now); } },
    { clear: true, cap: 'Subtract the gases you know from the total: 1.20 − 0.30 − 0.50 = <b>0.40 atm</b>. Check: the parts add up to the total.', svg: function (now) { return dalScene(5, now); } }
  ] };
  /* the three ⚡ tools in one tour (an Accel problem from the mixed review can be any of the three) */
  function cards(hi) {
    return [['PV = nRT', 'P, V, T, n: one missing'], ['STP: 22.4 L', '0 °C and 1 atm'], ['Dalton', 'add the pressures']].map(function (c, i) {
      var x = 25 + i * 200, on = hi === i || hi === 9;
      return W.box(x, 20, 190, 86, { c: on ? K.yellow : GLASS, sw: on ? 3 : 2, fill: on ? 'rgba(245,197,55,.08)' : 'none', cls: hi === i ? 'w-pulse' : '' }) +
        W.t(x + 95, 54, c[0], { size: 22, c: on ? K.yellow : K.ink }) + W.t(x + 95, 84, c[1], { size: 16, c: K.mute });
    }).join('');
  }
  C.walk.reg('g-acc', { title: 'PV = nRT, STP and partial pressures', steps: [
    { cap: '⚡ Accel gas problems use <b>three tools</b>. First, read what the problem gives you, then pick the tool.', svg: function (now) { return '<g' + (now ? ' class="w-in"' : '') + '>' + cards(-1) + '</g>'; } },
    { clear: true, cap: 'Given P, V, T and moles, with one missing? Use <b>PV = nRT</b>, with T in <b>kelvin</b> and R = 0.0821. Here: 1.0 mol at 0 °C and 1.0 atm.', svg: function (now) {
      return cards(0) + '<g' + (now ? ' class="w-in"' : '') + '>' + W.t(320, 160, '1.0 mol, 0 °C = 273 K, 1.0 atm', { size: 20 }) + W.t(320, 200, 'V = nRT ÷ P = 1.0 × 0.0821 × 273 ÷ 1.0', { size: 20 }) + '</g>' +
        '<g' + (now ? ' class="w-pop" style="animation-delay:.8s"' : '') + '>' + W.t(320, 245, 'V ≈ 22.4 L', { size: 24, c: K.good }) + '</g>';
    } },
    { clear: true, cap: 'That was STP! At <b>0 °C and 1 atm</b>, 1 mol of any gas fills <b>22.4 L</b>. Liters → moles: <b>÷ 22.4</b>. Moles → liters: <b>× 22.4</b>.', svg: function (now) {
      return cards(1) + '<g' + (now ? ' class="w-in"' : '') + '>' + W.t(320, 160, '1 mol at STP = 22.4 L', { size: 22, c: K.yellow }) + W.t(320, 205, '44.8 L ÷ 22.4 = 2.0 mol', { size: 20 }) + W.t(320, 245, '1.5 mol × 22.4 = 33.6 L', { size: 20 }) + '</g>';
    } },
    { clear: true, cap: 'A mixture of gases? Each gas pushes on its own, so <b>add</b> the partial pressures (Dalton’s law): 0.25 + 0.60 = <b>0.85 atm</b>.', svg: function (now) {
      var a = 0.25 * 400, b = 0.60 * 400, x = 150;
      return cards(2) + '<rect x="' + x + '" y="150" width="' + a + '" height="36" fill="' + K.bad + '"' + (now ? ' class="w-pop"' : '') + '/>' +
        '<rect x="' + (x + a) + '" y="150" width="' + b + '" height="36" fill="' + K.blue + '"' + (now ? ' class="w-pop" style="animation-delay:.5s"' : '') + '/>' +
        W.t(x + a / 2, 210, 'O₂ 0.25', { size: 18, c: K.bad }) + W.t(x + a + b / 2, 210, 'N₂ 0.60', { size: 18, c: K.blue }) +
        '<g' + (now ? ' class="w-in" style="animation-delay:1s"' : '') + '>' + W.t(320, 255, 'total = 0.25 + 0.60 = 0.85 atm', { size: 22, c: K.good }) + '</g>';
    } },
    { clear: true, cap: 'Check: <b>kelvin</b> in PV = nRT, <b>÷ or × 22.4</b> only at STP, and the partial pressures <b>add up to the total</b>.', svg: function (now) {
      return cards(9) + '<g' + (now ? ' class="w-in"' : '') + '>' + W.t(60, 160, '✓ PV = nRT: atm, L, mol, K (R = 0.0821)', { size: 20, a: 'start' }) +
        W.t(60, 205, '✓ STP: liters ÷ 22.4 = moles', { size: 20, a: 'start' }) + W.t(60, 250, '✓ Dalton: P total = P₁ + P₂ + P₃ …', { size: 20, a: 'start' }) + '</g>';
    } }
  ] });
  C.walk.reg('g-acc:ideal', IDEAL);
  C.walk.reg('g-acc:stp', STP);
  C.walk.reg('g-acc:dal', DAL);

  /* =================== DENSITY =================== */

  /* d-lab: water displacement. Cylinder 0-50 mL from y 270 (0) to y 30 (50): 4.8 px per mL */
  function yml(v) { return 270 - v * 4.8; }
  function water(level) {
    var y = yml(level);
    return '<rect x="92" y="' + y.toFixed(1) + '" width="76" height="' + (268 - y).toFixed(1) + '" fill="#4ab0f5" fill-opacity=".55"/>' + meniscus(y);
  }
  function meniscus(y) { return '<path d="M92 ' + (y - 5).toFixed(1) + ' Q96 ' + y.toFixed(1) + ' 106 ' + y.toFixed(1) + ' L154 ' + y.toFixed(1) + ' Q164 ' + y.toFixed(1) + ' 168 ' + (y - 5).toFixed(1) + '" fill="none" stroke="#9fd4fb" stroke-width="2"/>';
  }
  function gradCyl() {
    var out = '<rect x="90" y="30" width="80" height="240" fill="#1e2142" stroke="' + STEEL + '" stroke-width="2"/>';
    for (var v = 0; v <= 50; v += 5) { var y = yml(v); out += line(90, y, 90 + (v % 10 ? 9 : 16), y, K.ink, { sw: v % 10 ? 1 : 1.8 }); if (v % 10 === 0) out += W.t(80, y + 6, String(v), { size: 16, c: K.mute, a: 'end' }); }
    return out + W.t(130, 292, 'mL', { size: 16, c: K.mute });
  }
  C.walk.reg('d-lab', { title: 'Water displacement', steps: [
    { cap: 'Read the water <b>before</b> the object goes in: <b>22 mL</b>. Read the bottom of the curve (the <b>meniscus</b>), at eye level.', svg: function (now) {
      return gradCyl() + water(22) + '<g' + (now ? ' class="w-in"' : '') + '>' + W.arrow(250, yml(22), 172, yml(22), { c: K.mute, sw: 2 }) + W.t(420, 70, 'Before: 22 mL', { size: 20, c: K.mute }) + '</g>';
    } },
    { clear: true, cap: 'Drop the object in. It takes up space and pushes the water <b>up</b>. Now the water reads <b>30 mL</b>.', svg: function (now) {
      var y0 = yml(22), y1 = yml(30), lift = (y0 - y1).toFixed(1);
      var obj = '<rect x="110" y="236" width="40" height="32" rx="4" fill="#cbd5e1" stroke="#334155" stroke-width="1.5"/>';
      var wat = !now ? water(30) : '<rect x="92" y="' + y0.toFixed(1) + '" width="76" height="' + (268 - y0).toFixed(1) + '" fill="#4ab0f5" fill-opacity=".55">' +
        '<animate attributeName="y" from="' + y0.toFixed(1) + '" to="' + y1.toFixed(1) + '" begin=".7s" dur=".7s" fill="freeze"/><animate attributeName="height" from="' + (268 - y0).toFixed(1) + '" to="' + (268 - y1).toFixed(1) + '" begin=".7s" dur=".7s" fill="freeze"/></rect>' +
        '<g><animateTransform attributeName="transform" type="translate" from="0 0" to="0 -' + lift + '" begin=".7s" dur=".7s" fill="freeze"/>' + meniscus(y0) + '</g>';
      return gradCyl() + wat +
        (now ? W.slide(obj, 0, -230, 0, 0, true, 0.8, 0) : obj) + W.t(420, 70, 'Before: 22 mL', { size: 20, c: K.mute }) +
        '<g' + (now ? ' class="w-in" style="animation-delay:1.3s"' : '') + '>' + W.arrow(250, y1, 172, y1, { c: K.ink, sw: 2 }) + W.t(420, 104, 'After: 30 mL', { size: 20 }) + '</g>';
    } },
    { cap: 'The water rose because of the object. <b>Volume = after − before</b> = 30 − 22 = <b>8 mL</b>.', svg: function (now) {
      var y0 = yml(22), y1 = yml(30);
      return line(86, y0, 176, y0, K.yellow, { dash: true }) + '<g' + (now ? ' class="w-in"' : '') + '>' +
        '<path d="M182 ' + y1 + ' h10 v' + (y0 - y1) + ' h-10" fill="none" stroke="' + K.yellow + '" stroke-width="2.5"/>' + W.t(200, (y0 + y1) / 2 + 6, '8 mL', { size: 18, c: K.yellow, a: 'start' }) +
        W.t(420, 140, 'V = 30 − 22 = 8 mL', { size: 22, c: K.yellow }) + '</g>';
    } },
    { cap: 'The balance gives the <b>mass</b>: <b>21.6 g</b>.', svg: function (now) {
      return '<g' + (now ? ' class="w-in"' : '') + '>' + balance(420, 180, '21.6 g', '#cbd5e1', now) + '</g>';
    } },
    { cap: 'Density = mass ÷ volume = 21.6 ÷ 8 = <b>2.70 g/mL</b> (aluminum). Check: never use 30 mL alone. That is the water <b>and</b> the object.', svg: function (now) {
      return '<g' + (now ? ' class="w-pop"' : '') + '>' + W.box(290, 262, 330, 34, { c: K.good, sw: 3 }) + W.t(455, 286, 'D = 21.6 ÷ 8 = 2.70 g/mL', { size: 20, c: K.good }) + '</g>';
    } }
  ] });

  /* d-block: V = l × w × h, then D = m ÷ V. Block 5 × 2 × 2 cm, 40 px per cm, depth drawn at half size */
  function blockPic() {
    var c = '#9ca3af', s = '#334155', out = '';
    out += '<polygon points="60,110 100,70 300,70 260,110" fill="#c7cdd6" stroke="' + s + '" stroke-width="2"/>';
    out += '<polygon points="260,110 300,70 300,150 260,190" fill="#7b8494" stroke="' + s + '" stroke-width="2"/>';
    out += '<rect x="60" y="110" width="200" height="80" fill="' + c + '" stroke="' + s + '" stroke-width="2"/>';
    for (var i = 1; i < 5; i++) out += line(60 + i * 40, 110, 60 + i * 40, 190, s, { sw: 1 }) + line(60 + i * 40, 110, 100 + i * 40, 70, s, { sw: 1 });
    out += line(60, 150, 260, 150, s, { sw: 1 }) + line(80, 90, 280, 90, s, { sw: 1 }) + line(280, 90, 280, 170, s, { sw: 1 }) + line(260, 150, 300, 110, s, { sw: 1 });
    return out;
  }
  C.walk.reg('d-block', { title: 'Measure a block', steps: [
    { cap: 'Measure the block with a ruler: <b>length 5 cm</b>, <b>width 2 cm</b>, <b>height 2 cm</b>.', svg: function (now) {
      return blockPic() + '<g' + (now ? ' class="w-in"' : '') + '>' + W.t(160, 218, 'length 5 cm', { size: 18, c: K.yellow }) +
        W.t(52, 142, 'height', { size: 16, c: K.yellow, a: 'end' }) + W.t(52, 166, '2 cm', { size: 18, c: K.yellow, a: 'end' }) + W.t(306, 72, 'width 2 cm', { size: 18, c: K.yellow, a: 'start' }) + '</g>';
    } },
    { cap: 'Volume counts the <b>1 cm³ cubes</b> that fit inside. One layer is 5 × 2 = <b>10 cubes</b>.', svg: function (now) {
      var out = '';
      for (var r = 0; r < 2; r++) for (var c = 0; c < 5; c++) out += '<rect x="' + (430 + c * 34) + '" y="' + (40 + r * 34) + '" width="30" height="30" rx="3" fill="#9ca3af" stroke="#334155" stroke-width="1.5"' + (now ? ' class="w-pop" style="animation-delay:' + ((r * 5 + c) * 0.12).toFixed(2) + 's"' : '') + '/>';
      return out + W.t(512, 135, '1 layer = 5 × 2 = 10', { size: 18 });
    } },
    { cap: 'There are <b>2 layers</b>: V = l × w × h = 5 × 2 × 2 = <b>20 cm³</b>. Multiply. Never add.', svg: function (now) {
      return '<g' + (now ? ' class="w-in"' : '') + '>' + W.t(512, 170, '2 layers × 10 = 20', { size: 18 }) + W.t(512, 215, 'V = 5 × 2 × 2 = 20 cm³', { size: 22, c: K.yellow }) + '</g>';
    } },
    { clear: true, cap: 'Put the block on the balance: its <b>mass</b> is <b>142.8 g</b>.', svg: function (now) {
      return balance(170, 150, '142.8 g', '#9ca3af', now) + W.t(450, 90, 'V = 20 cm³', { size: 22, c: K.yellow }) +
        '<g' + (now ? ' class="w-in" style="animation-delay:.5s"' : '') + '>' + W.t(450, 130, 'm = 142.8 g', { size: 22 }) + '</g>';
    } },
    { cap: 'D = m ÷ V = 142.8 ÷ 20 = <b>7.14 g/cm³</b> (zinc). Check: 7.14 is more than 1.00 (water), so the block <b>sinks</b>.', svg: function (now) {
      return '<g' + (now ? ' class="w-pop"' : '') + '>' + W.box(320, 160, 270, 44, { c: K.good, sw: 3 }) + W.t(455, 190, 'D = 142.8 ÷ 20 = 7.14', { size: 20, c: K.good }) + '</g>' +
        '<g' + (now ? ' class="w-in" style="animation-delay:.8s"' : '') + '>' + W.t(455, 240, '7.14 g/cm³ > 1.00: sinks', { size: 20, c: K.blue }) + '</g>';
    } }
  ] });

  /* d-graph: the slope of mass vs. volume is the density. x: 0-10 cm³ (30 px each), y: 0-30 g (7 px each) */
  function dX(v) { return 80 + v * 30; }
  function dY(m) { return 250 - m * 7; }
  function dAxes() {
    var out = axes(80, 250, 310, 215, 'Volume (cm³)', 'Mass (g)', 44, 46);
    for (var v = 2; v <= 10; v += 2) out += line(dX(v), 250, dX(v), 35, '#353a62', { sw: 1 }) + W.t(dX(v), 270, String(v), { size: 16, c: K.mute });
    for (var m = 10; m <= 30; m += 10) out += line(80, dY(m), 390, dY(m), '#353a62', { sw: 1 }) + W.t(72, dY(m) + 6, String(m), { size: 16, c: K.mute, a: 'end' });
    return out;
  }
  C.walk.reg('d-graph', { title: 'Density graphs', steps: [
    { cap: 'A class measured different-sized pieces of one substance, <b>A</b>. Each dot is one piece: its <b>volume</b> (along the bottom) and <b>mass</b> (up the side).', svg: function (now) {
      return dAxes() +
        dots([2, 4, 6, 8, 10].map(function (v) { return [dX(v), dY(2.7 * v)]; }), K.bad, now);
    } },
    { cap: 'The dots make a <b>straight line</b> that starts at 0. Bigger pieces have more mass, but every cm³ has the <b>same mass</b>.', svg: function (now) {
      return '<path d="M80 250 L' + dX(10) + ' ' + dY(27) + '" stroke="' + K.bad + '" stroke-width="3.5" fill="none"' + (now ? ' class="w-tr"' : '') + '/>' + W.t(dX(10) + 8, dY(27) + 6, 'A', { size: 18, c: K.bad, a: 'start' });
    } },
    { cap: 'Pick a point on the line. At <b>6 cm³</b>, go up to the line, then left: the mass is <b>16.2 g</b>.', svg: function (now) {
      return '<g' + (now ? ' class="w-in"' : '') + '><path d="M' + dX(6) + ' 250 L' + dX(6) + ' ' + dY(16.2) + ' L80 ' + dY(16.2) + '" fill="none" stroke="' + K.yellow + '" stroke-width="2.5" stroke-dasharray="7 5"/></g>' +
        '<circle cx="' + dX(6) + '" cy="' + dY(16.2) + '" r="7" fill="' + K.yellow + '"' + (now ? ' class="w-pop" style="animation-delay:1.2s"' : '') + '/>' +
        '<g' + (now ? ' class="w-in" style="animation-delay:1.2s"' : '') + '>' + W.t(530, 70, '6 cm³ → 16.2 g', { size: 20, c: K.yellow }) + '</g>';
    } },
    { cap: 'The <b>slope</b> of the line is the density: mass ÷ volume = 16.2 ÷ 6 = <b>2.70 g/cm³</b>. Any point on the line gives the same answer.', svg: function (now) {
      return '<g' + (now ? ' class="w-in"' : '') + '>' + W.t(530, 110, 'slope = m ÷ V', { size: 20 }) + W.t(530, 145, '16.2 ÷ 6 = 2.70 g/cm³', { size: 20, c: K.good }) + '</g>';
    } },
    { cap: 'Substance <b>B</b> makes a <b>flatter</b> line: less mass in each cm³. It is flatter than water’s line (1.00 g/cm³), so B floats. Check: <b>steeper line = denser</b>.', svg: function (now) {
      return '<path d="M80 250 L' + dX(10) + ' ' + dY(10) + '" stroke="' + K.blue + '" stroke-width="2.5" stroke-dasharray="7 5" fill="none"' + (now ? ' class="w-in"' : '') + '/>' + W.t(dX(10) + 8, dY(10) + 2, 'water', { size: 16, c: K.blue, a: 'start' }) +
        '<path d="M80 250 L' + dX(10) + ' ' + dY(7.5) + '" stroke="' + K.purple + '" stroke-width="3.5" fill="none"' + (now ? ' class="w-tr" style="animation-delay:.5s"' : '') + '/>' + W.t(dX(10) + 8, dY(7.5) + 16, 'B', { size: 18, c: K.purple, a: 'start' }) +
        '<g' + (now ? ' class="w-pop" style="animation-delay:1.4s"' : '') + '>' + W.t(530, 200, 'steeper = denser', { size: 20, c: K.yellow }) + W.t(530, 232, 'B: 6 g ÷ 8 cm³ = 0.75', { size: 18, c: K.purple }) + '</g>';
    } }
  ] });

  /* d-word: the density triangle (m on top, D and V on the bottom), same as density.js */
  function tri() {
    return '<path d="M150 40 L260 260 L40 260 Z" fill="rgba(166,133,242,.15)" stroke="' + K.purple + '" stroke-width="3"/>' + line(95, 150, 205, 150, K.purple, { sw: 3 }) + line(150, 150, 150, 260, K.purple, { sw: 3 }) +
      W.t(150, 122, 'm', { size: 40, c: '#d9ccff', w: 800 }) + W.t(112, 228, 'D', { size: 40, c: '#d9ccff', w: 800 }) + W.t(188, 228, 'V', { size: 40, c: '#d9ccff', w: 800 });
  }
  /* a hand-sized card that covers one letter */
  function cover(which, now) {
    var r = { m: [120, 92, 60, 48], D: [86, 190, 54, 50], V: [162, 190, 54, 50] }[which];
    return now ? '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" rx="6" fill="' + K.yellow + '" opacity=".92" class="w-pop"/>' : '';
  }
  C.walk.reg('d-word', { title: 'D = m ÷ V word problems', steps: [
    { cap: 'Use the <b>density triangle</b>: <b>m</b> (mass) on top, <b>D</b> (density) and <b>V</b> (volume) on the bottom.', svg: function (now) {
      return '<g' + (now ? ' class="w-pop"' : '') + '>' + tri() + '</g>';
    } },
    { cap: 'Cover what you want to find. Cover <b>D</b>: m is over V, so <b>D = m ÷ V</b>.', svg: function (now) {
      return cover('D', now) + '<g' + (now ? ' class="w-in" style="animation-delay:.5s"' : '') + '>' + W.t(450, 70, 'D = m ÷ V', { size: 26, c: K.yellow }) + '</g>';
    } },
    { cap: 'Cover <b>m</b>: D and V sit side by side, so multiply: <b>m = D × V</b>.', svg: function (now) {
      return cover('m', now) + '<g' + (now ? ' class="w-in" style="animation-delay:.5s"' : '') + '>' + W.t(450, 115, 'm = D × V', { size: 26, c: K.yellow }) + '</g>';
    } },
    { cap: 'Cover <b>V</b>: m is over D, so <b>V = m ÷ D</b>.', svg: function (now) {
      return cover('V', now) + '<g' + (now ? ' class="w-in" style="animation-delay:.5s"' : '') + '>' + W.t(450, 160, 'V = m ÷ D', { size: 26, c: K.yellow }) + '</g>';
    } },
    { cap: 'Glass is <b>2.50 g/cm³</b>. A piece is <b>12.0 cm³</b>. What is its mass? Cover m: m = D × V = 2.50 × 12.0 = <b>30.0 g</b>.', svg: function (now) {
      return cover('m', now) + '<g' + (now ? ' class="w-in" style="animation-delay:.4s"' : '') + '>' + W.t(450, 210, 'glass: D = 2.50, V = 12.0', { size: 18, c: K.mute }) + W.t(450, 242, 'm = 2.50 × 12.0', { size: 20 }) + '</g>' +
        '<g' + (now ? ' class="w-pop" style="animation-delay:1.2s"' : '') + '>' + W.t(450, 280, '= 30.0 g', { size: 24, c: K.good }) + '</g>';
    } },
    { cap: 'Check the units: mass in <b>g</b>, volume in <b>cm³</b> (or mL), density in <b>g/cm³</b>. Grams always go on top.', svg: function (now) {
      return '<g' + (now ? ' class="w-pulse"' : '') + '>' + W.t(150, 143, 'g', { size: 16, c: K.good }) + W.t(112, 252, 'g/cm³', { size: 16, c: K.good }) + W.t(190, 252, 'cm³', { size: 16, c: K.good }) + '</g>';
    } }
  ] });
})();

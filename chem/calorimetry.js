/* asl.cool/chem: Calorimetry (Chem Prep Unit 2.4). Heat lost by the hot thing = heat gained by the water.
   Modes: Hot metal in water (find the metal's specific heat and name the metal), Burning food (q of the water → food Calories),
   Big ideas (which loses heat, same final temperature, equal heat, foam cup + lid). Calories first, like the class;
   the Joules choice is shared with Heat & Energy (localStorage aslcool-chem-heatunit). Our own problems only.
   Done screens move: the hot block drops in and heat dots flow into the water until both thermometers meet;
   the snack burns under the can while the water's thermometer climbs. */
(function () {
  'use strict';
  var C = window.Chem;
  var TX = ' font-family="system-ui,sans-serif"';
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function sig(v) { var a = Math.abs(v); return a >= 100 ? String(Math.round(v)) : a >= 10 ? String(r1(v)) : String(Math.round(v * 1000) / 1000); }
  var UKEY = 'aslcool-chem-heatunit';
  function hu() { try { return localStorage.getItem(UKEY) || 'cal'; } catch (e) { return 'cal'; } }
  function U() { return hu() === 'cal' ? 'cal' : 'J'; }
  function CW() { return hu() === 'cal' ? 1.00 : 4.18; }
  /* [name, J/g·°C, cal/g·°C] same numbers as Heat & Energy */
  var MET = [['aluminum', 0.897, 0.215], ['iron', 0.449, 0.108], ['copper', 0.385, 0.092], ['gold', 0.129, 0.031], ['silver', 0.235, 0.056], ['glass', 0.84, 0.20]];
  function cOf(x) { return hu() === 'cal' ? x[2] : x[1]; }
  function an(attr, vals, ts, D) {
    if (ts[0] !== 0) { ts = [0].concat(ts); vals = [vals[0]].concat(vals); }
    if (ts[ts.length - 1] !== D) { ts = ts.concat([D]); vals = vals.concat([vals[vals.length - 1]]); }
    return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + ts.map(function (t) { return (t / D).toFixed(4); }).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>';
  }
  function svg(W, H, inner, label, dw) { return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + Math.round(dw || W) + '" style="max-width:100%;height:auto" role="img" aria-label="' + label + '">' + inner + '</svg>'; }
  /* a thermometer whose liquid moves from t1 to t2 between times a and b; label swaps at b */
  function gauge(x, name, t1, t2, a, b, D, col1, col2) {
    var y = function (t) { return 168 - t * 1.35; }, h = '';
    h += '<rect x="' + (x - 7) + '" y="26" width="14" height="146" rx="7" fill="#232a4d" stroke="#a4aaca"/><circle cx="' + x + '" cy="176" r="11" fill="' + col1 + '">' + an('fill', [col1, col1, col2, col2], [0, a, b, D], D) + '</circle>';
    h += '<rect x="' + (x - 4) + '" width="8" y="' + y(t1).toFixed(1) + '" height="' + (176 - y(t1)).toFixed(1) + '" fill="' + col1 + '">' + an('y', [y(t1).toFixed(1), y(t1).toFixed(1), y(t2).toFixed(1), y(t2).toFixed(1)], [0, a, b, D], D) + an('height', [(176 - y(t1)).toFixed(1), (176 - y(t1)).toFixed(1), (176 - y(t2)).toFixed(1), (176 - y(t2)).toFixed(1)], [0, a, b, D], D) + an('fill', [col1, col1, col2, col2], [0, a, b, D], D) + '</rect>';
    h += '<text x="' + x + '" y="14" text-anchor="middle" font-size="10.5" fill="#a4aaca"' + TX + '>' + name + '</text>';
    h += '<text x="' + x + '" y="206" text-anchor="middle" font-size="12" font-weight="800" fill="' + col1 + '"' + TX + '>' + t1 + ' °C' + an('opacity', [1, 1, 0, 0], [0, b - 0.1, b, D], D) + '</text>' +
      '<text x="' + x + '" y="206" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537"' + TX + ' opacity="0">' + t2 + ' °C' + an('opacity', [0, 0, 1, 1], [0, b - 0.1, b, D], D) + '</text>';
    return h;
  }
  /* coffee-cup calorimeter: a hot block drops into the water, heat dots flow out until the temperatures meet */
  function cupPic(name, Tm, Tw, Tf) {
    var W = 340, H = 214, D = 6.5, h = '', i;
    h += gauge(28, name, Tm, Tf, 1.4, 4.6, D, '#f97316', '#fbbf24') + gauge(312, 'water', Tw, Tf, 1.4, 4.6, D, '#38bdf8', '#fbbf24');
    /* foam cup + lid */
    h += '<path d="M112 70 L124 186 L216 186 L228 70 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>' +
      '<path d="M118 100 L126 180 L214 180 L222 100 Z" fill="#3b82f6" opacity=".75">' + an('fill', ['#3b82f6', '#3b82f6', '#7dd3fc', '#7dd3fc'], [0, 1.4, 4.6, D], D) + '</path>' +
      '<rect x="104" y="58" width="132" height="10" rx="4" fill="#cbd5e1" stroke="#94a3b8"/><text x="170" y="200" text-anchor="middle" font-size="10" fill="#a4aaca"' + TX + '>foam cup with a lid</text>';
    /* the block */
    h += '<rect x="152" width="36" height="26" rx="4" fill="#f97316" stroke="#141833" stroke-width="1.5" y="20">' + an('y', [20, 20, 140, 140], [0, 0.5, 1.3, D], D) + an('fill', ['#f97316', '#f97316', '#94a3b8', '#94a3b8'], [0, 1.4, 4.6, D], D) + '</rect>';
    h += '<text x="170" y="14" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fdba74"' + TX + '>hot ' + name + an('opacity', [1, 1, 0, 0, 1], [0, 0.6, 0.8, D - 0.2, D], D) + '</text>';
    /* heat dots flowing out of the block */
    for (i = 0; i < 10; i++) {
      var ang = i / 10 * Math.PI * 2, b0 = 1.5 + (i % 5) * 0.55, ex = 170 + Math.cos(ang) * 44, ey = 153 + Math.sin(ang) * 22;
      h += '<circle r="3.5" fill="#ef4444" opacity="0" cx="170" cy="153">' + an('cx', [170, 170, ex.toFixed(1), ex.toFixed(1)], [0, b0, b0 + 0.9, D], D) + an('cy', [153, 153, ey.toFixed(1), ey.toFixed(1)], [0, b0, b0 + 0.9, D], D) + an('opacity', [0, 0, 1, 0, 0], [0, b0, b0 + 0.1, b0 + 0.9, D], D) + '</circle>';
    }
    h += '<text x="170" y="94" text-anchor="middle" font-size="11.5" font-weight="800" fill="#141833"' + TX + ' opacity="0">' + an('opacity', [0, 0, 1, 1, 0], [0, 1.6, 1.7, 4.5, 4.6], D) + 'heat → water</text>' +
      '<text x="170" y="94" text-anchor="middle" font-size="11.5" font-weight="800" fill="#141833"' + TX + ' opacity="0">' + an('opacity', [0, 0, 1, 1], [0, 4.6, 4.7, D], D) + 'same temperature!</text>';
    return svg(W, H, h, 'hot ' + name + ' dropped into water in a calorimeter', W * 1.3);
  }
  /* burning snack under a can of water */
  function foodPic(snack, Tw, Tf) {
    var W = 340, H = 214, D = 6, h = '', i;
    h += gauge(300, 'water', Tw, Tf, 0.8, 5, D, '#38bdf8', '#f97316');
    h += '<line x1="70" y1="30" x2="70" y2="200" stroke="#64748b" stroke-width="4"/><line x1="70" y1="60" x2="128" y2="60" stroke="#64748b" stroke-width="3"/><line x1="40" y1="200" x2="240" y2="200" stroke="#64748b" stroke-width="4"/>';
    h += '<rect x="120" y="40" width="90" height="76" rx="6" fill="#cbd5e1" stroke="#94a3b8" stroke-width="2"/><rect x="124" y="56" width="82" height="56" rx="3" fill="#3b82f6" opacity=".8">' + an('fill', ['#3b82f6', '#3b82f6', '#7dd3fc', '#7dd3fc'], [0, 0.8, 5, D], D) + '</rect><text x="165" y="34" text-anchor="middle" font-size="10" fill="#a4aaca"' + TX + '>can of water</text>';
    h += '<line x1="165" y1="176" x2="165" y2="196" stroke="#94a3b8" stroke-width="2"/>';
    h += '<ellipse cx="165" cy="172" rx="13" ry="6" fill="#d6a35c">' + an('rx', [13, 13, 5, 5, 13], [0, 0.8, 5, D - 0.2, D], D) + an('fill', ['#d6a35c', '#d6a35c', '#1f2937', '#1f2937', '#d6a35c'], [0, 0.8, 5, D - 0.2, D], D) + '</ellipse>';
    h += '<path d="M165 128 C150 150 155 165 165 168 C175 165 180 150 165 128 Z" fill="#f97316" opacity="0">' + an('opacity', [0, 0, 1, 0.8, 1, 0.8, 0, 0], [0, 0.6, 0.8, 2, 3, 4.5, 5, D], D) + '</path>' +
      '<path d="M165 142 C158 155 160 164 165 166 C170 164 172 155 165 142 Z" fill="#fde047" opacity="0">' + an('opacity', [0, 0, 1, 0.7, 1, 0, 0], [0, 0.6, 0.8, 2.5, 4.5, 5, D], D) + '</path>';
    for (i = 0; i < 6; i++) { var b0 = 1 + i * 0.6, x = 152 + (i * 9) % 28; h += '<circle r="3" fill="#ef4444" opacity="0" cx="' + x + '" cy="140">' + an('cy', [140, 140, 118, 118], [0, b0, b0 + 0.7, D], D) + an('opacity', [0, 0, 1, 0, 0], [0, b0, b0 + 0.1, b0 + 0.7, D], D) + '</circle>'; }
    h += '<text x="190" y="156" font-size="11" font-weight="800" fill="#fdba74"' + TX + '>burning</text><text x="190" y="170" font-size="11" font-weight="800" fill="#fdba74"' + TX + '>' + snack + '</text>';
    return svg(W, H, h, 'a snack burning under a can of water', W * 1.3);
  }

  /* ---------- hot metal in water ---------- */
  function metalProb() {
    var x, mm, mw, Tm, Tw, Tf, tries = 0;
    do {
      x = C.pick(MET.slice(0, 5)); /* metals only: glass stays in the table */ mm = C.pick([50, 75, 100, 120, 150, 200, 250]); mw = C.pick([50, 60, 75, 80, 100, 125, 150]); Tm = C.pick([95, 98, 100, 100]); Tw = ri(18, 25);
      var k = mm * x[2]; Tf = r1((k * Tm + mw * Tw) / (k + mw)); tries++;
    } while ((Tf - Tw < 3 || Tm - Tf < 15) && tries < 200);
    var cw = CW(), u = U(), dTw = r1(Tf - Tw), qw = mw * cw * dTw, dTm = r1(Tm - Tf), cm = qw / (mm * dTm);
    var tbl = MET.map(function (m) { return [m[0], cOf(m)]; });
    var best = tbl.slice().sort(function (a, b) { return Math.abs(a[1] - cm) - Math.abs(b[1] - cm); })[0][0];
    var steps = [
      { type: 'choice', label: 'Heat flows:', q: 'Which way does the heat flow?', cols: 1, opts: C.opts('From the hot metal into the cool water', [{ h: 'From the cool water into the hot metal', fb: 'Heat always flows from HOT to COLD.' }, { h: 'No heat flows: they are both in the cup', fb: 'They start at different temperatures, so heat flows from hot to cold until they match.' }]),
        hint: 'Heat flows from hot to cold, always.', why: 'From the <b>hot metal</b> into the <b>cool water</b>.' },
      { type: 'num', label: 'Water ΔT:', q: 'How many degrees did the <b>water</b> warm up?', unit: '°C', ans: dTw, tol: 0.05, hint: Tf + ' − ' + Tw + '.', fb: function (v) { return Math.abs(v - dTm) < 0.05 ? 'That is the metal’s change. The water went from ' + Tw + ' to ' + Tf + '.' : ''; }, why: Tf + ' − ' + Tw + ' = <b>' + dTw + ' °C</b>' },
      { type: 'num', label: 'Heat gained by water:', q: 'q = m × c × ΔT for the water = ' + mw + ' × ' + cw + ' × ' + dTw, unit: u, ans: qw, tol: Math.max(1, qw * 0.015), hint: 'Water’s specific heat is ' + cw + ' ' + u + '/g·°C. Multiply all three.', why: mw + ' × ' + cw + ' × ' + dTw + ' = <b>' + sig(qw) + ' ' + u + '</b>' },
      { type: 'num', label: 'Heat lost by metal:', q: 'How much heat did the <b>metal</b> lose?', unit: u, ans: qw, tol: Math.max(1, qw * 0.015), hint: 'Heat lost by the hot thing = heat gained by the water.', fb: function (v) { return Math.abs(v + qw) < qw * 0.02 ? 'Type it as a positive amount: it LOST ' + sig(qw) + ' ' + u + '.' : ''; }, why: 'The same amount: <b>' + sig(qw) + ' ' + u + '</b>' },
      { type: 'num', label: 'Metal ΔT:', q: 'How many degrees did the <b>metal</b> cool down?', unit: '°C', ans: dTm, tol: 0.05, hint: Tm + ' − ' + Tf + '. Both end at the same temperature.', fb: function (v) { return Math.abs(v - dTw) < 0.05 ? 'That is the water’s change. The metal went from ' + Tm + ' down to ' + Tf + '.' : ''; }, why: Tm + ' − ' + Tf + ' = <b>' + dTm + ' °C</b>' },
      { type: 'num', label: 'Specific heat:', q: 'c = q ÷ (m × ΔT) = ' + sig(qw) + ' ÷ (' + mm + ' × ' + dTm + ')', unit: u + '/g·°C', ans: cm, tol: Math.max(0.002, cm * 0.04), hint: 'First multiply ' + mm + ' × ' + dTm + ' = ' + sig(mm * dTm) + '. Then divide ' + sig(qw) + ' by that.', fb: function (v) { return Math.abs(v - qw / mm) < qw / mm * 0.05 ? 'Divide by the mass AND the ΔT (multiply them first).' : ''; }, why: sig(qw) + ' ÷ ' + sig(mm * dTm) + ' = <b>' + sig(cm) + ' ' + u + '/g·°C</b>' },
      { type: 'choice', label: 'The metal is:', q: 'Your answer is about ' + sig(cm) + '. Which metal in the table is closest?', cols: 2, art: '<table class="dtab"><tr><th>Substance</th><th>c (' + u + '/g·°C)</th></tr>' + tbl.map(function (t) { return '<tr><td>' + t[0] + '</td><td>' + t[1] + '</td></tr>'; }).join('') + '</table>',
        opts: C.opts(best, tbl.filter(function (t) { return t[0] !== best; }).sort(function (a, b) { return Math.abs(a[1] - cm) - Math.abs(b[1] - cm); }).slice(0, 3).map(function (t) { return { h: t[0], fb: t[0] + ' is ' + t[1] + '. Which number is closest to ' + sig(cm) + '?' }; })),
        hint: 'Find the number in the table closest to ' + sig(cm) + '.', why: '<b>' + best + '</b> (' + cOf(MET.filter(function (m) { return m[0] === best; })[0]) + ')' }];
    return {
      intro: '<p class="given-line">A <b>' + mm + ' g</b> piece of an unknown metal is heated to <b>' + Tm + ' °C</b>. It is dropped into <b>' + mw + ' g</b> of water at <b>' + Tw + ' °C</b> in a foam-cup calorimeter. Both end at <b>' + Tf + ' °C</b>. What is the metal?</p>',
      steps: steps, _m: x[0] === best,
      done: '<div class="art center">' + cupPic('metal', Tm, Tw, Tf) + '</div><div class="final">It is ' + best + ': c ≈ ' + sig(cm) + ' ' + u + '/g·°C</div><p class="labnote">Heat lost by the hot metal = heat gained by the water. They stop when they reach the same temperature.</p>'
    };
  }

  /* ---------- burning food ---------- */
  var SNACK = [['cheese puff', [0.8, 1.0, 1.2, 1.5]], ['marshmallow', [2.0, 2.5, 3.0]], ['peanut', [0.5, 0.6, 0.8, 1.0]], ['cashew', [1.0, 1.2, 1.5]], ['tortilla chip', [1.5, 2.0, 2.5]], ['popcorn kernel', [0.2, 0.3]]];
  function foodProb() {
    var s = C.pick(SNACK), g = C.pick(s[1]), mw = C.pick([50, 75, 100, 100, 150, 200]), Tw = ri(18, 24), dT = Math.min(70 - Tw, Math.max(4, Math.round(g * ri(1500, 2600) / mw))), Tf = Tw + dT;
    var cw = CW(), u = U(), q = mw * cw * dT, Cal = hu() === 'cal' ? q / 1000 : q / 4184;
    var steps = [
      { type: 'num', label: 'Water ΔT:', q: 'How many degrees did the water warm up?', unit: '°C', ans: dT, hint: Tf + ' − ' + Tw + '.', why: Tf + ' − ' + Tw + ' = <b>' + dT + ' °C</b>' },
      { type: 'num', label: 'Heat gained:', q: 'Heat gained by the water: q = m × c × ΔT = ' + mw + ' × ' + cw + ' × ' + dT, unit: u, ans: q, tol: Math.max(1, q * 0.015), hint: 'Multiply all three.', fb: function (v) { return Math.abs(v - g * cw * dT) < 1 ? 'Use the mass of the WATER (' + mw + ' g), not the snack.' : ''; }, why: mw + ' × ' + cw + ' × ' + dT + ' = <b>' + sig(q) + ' ' + u + '</b>' },
      { type: 'num', label: 'Food Calories:', q: hu() === 'cal' ? 'A food Calorie (capital C) is 1000 calories. How many food Calories is ' + sig(q) + ' cal?' : 'A food Calorie (capital C) is 4184 J. How many food Calories is ' + sig(q) + ' J?', unit: 'Cal', ans: Cal, tol: Math.max(0.01, Cal * 0.02), hint: sig(q) + ' ÷ ' + (hu() === 'cal' ? '1000' : '4184') + '.', fb: function (v) { return Math.abs(v - q * 1000) < 1 ? 'Divide, do not multiply: a Calorie is bigger than a calorie.' : ''; }, why: sig(q) + ' ÷ ' + (hu() === 'cal' ? '1000' : '4184') + ' = <b>' + sig(Cal) + ' Calories</b>' },
      { type: 'choice', label: 'Why so low?', q: 'The package says this ' + s[0] + ' has MORE Calories than you measured. What is the best reason?', cols: 1,
        opts: C.opts('Some heat escaped into the air instead of going into the water', [{ h: 'The water made more heat', fb: 'The water only takes in heat. The snack is what gives it off.' }, { h: 'The thermometer was too hot', fb: 'Think about where the snack’s heat goes. Does all of it reach the can?' }]),
        hint: 'Does ALL of the flame’s heat go into the can? Look at the picture: the can is open to the air.', why: 'A lot of heat <b>escapes into the air</b>, so the water gets less than the snack gave off.' }];
    return {
      intro: '<p class="given-line">A <b>' + g + ' g ' + s[0] + '</b> is burned under a can holding <b>' + mw + ' g</b> of water. The water goes from <b>' + Tw + ' °C</b> to <b>' + Tf + ' °C</b>.</p>',
      steps: steps,
      done: '<div class="art center">' + foodPic(s[0], Tw, Tf) + '</div><div class="final">' + sig(q) + ' ' + u + ' = ' + sig(Cal) + ' food Calories</div><p class="labnote">The snack’s heat goes into the water. The water’s q = m × c × ΔT tells you how much energy was in the snack (at least the part that reached the can).</p>'
    };
  }

  /* ---------- big ideas ---------- */
  var IDEAS = [
    function (n) { return { type: 'choice', label: 'Loses heat:', q: 'Which one LOSES heat?', cols: 1, opts: C.opts('The hot ' + n, [{ h: 'The cool water', fb: 'The water warms up, so it GAINS heat.' }, { h: 'Both lose heat', fb: 'One loses heat and the other gains it.' }]), hint: 'The one that cools down is losing heat.', why: 'The <b>hot ' + n + '</b> cools down, so it loses heat.' }; },
    function (n) { return { type: 'choice', label: 'At the end:', q: 'When it stops changing, how do their temperatures compare?', cols: 1, opts: C.opts('They are the same temperature', [{ h: 'The ' + n + ' is still hotter', fb: 'Heat keeps flowing as long as one is hotter. It stops only when they match.' }, { h: 'The water ends up hotter than the ' + n, fb: 'Heat flows hot → cold until they MATCH. It never overshoots.' }]), hint: 'Heat flows until there is nothing hotter or colder.', why: 'They end at the <b>same temperature</b>.' }; },
    function (n) { return { type: 'choice', label: 'Heat lost vs gained:', q: 'Compare the heat the ' + n + ' loses with the heat the water gains.', cols: 1, opts: C.opts('They are equal', [{ h: 'The ' + n + ' loses more', fb: 'Energy is not lost or created. All of the ' + n + '’s heat goes into the water (in a good calorimeter).' }, { h: 'The water gains more', fb: 'The water cannot gain more heat than the ' + n + ' gave.' }]), hint: 'Heat lost = heat gained.', why: 'Heat lost = heat gained: <b>equal</b>.' }; },
    function (n) { return { type: 'choice', label: 'Bigger change:', q: 'Which one changes temperature by MORE degrees?', cols: 1, opts: C.opts('The ' + n + ': a small piece, with a much smaller specific heat than water’s', [{ h: 'The water: it has more heat', fb: 'Water has a BIG specific heat, so it changes temperature slowly.' }, { h: 'They change by the same number of degrees', fb: 'They gain and lose the same HEAT, but not the same number of degrees. A small specific heat means a big change.' }]), hint: 'Small specific heat = changes temperature easily. Water’s is very big.', why: 'The <b>' + n + '</b>: a small specific heat means a big temperature change.' }; },
    function (n) { return { type: 'choice', label: 'Foam cup and lid:', q: 'Why use a foam cup with a lid?', cols: 1, opts: C.opts('To keep heat from escaping to the air', [{ h: 'To make the water heat up faster', fb: 'The foam does not add heat. It keeps heat IN.' }, { h: 'Because metal cups are too expensive', fb: 'Think about where heat could go if the cup were open.' }]), hint: 'Foam is an insulator.', why: 'Foam and a lid are insulators: <b>heat stays in</b> the cup.' }; }];
  function ideaProb() {
    var x = C.pick(MET), n = x[0], Tm = C.pick([80, 90, 100]), Tw = ri(18, 24), Tf = Tw + ri(3, 9);
    var steps = C.shuffle(IDEAS.slice()).slice(0, 3).map(function (f) { return f(n); });
    return {
      intro: '<p class="given-line">A small, hot piece of <b>' + n + '</b> (' + Tm + ' °C) is dropped into cool water (' + Tw + ' °C) in a foam cup with a lid.</p>',
      steps: steps,
      done: '<div class="art center">' + cupPic(n, Tm, Tw, Tf) + '</div><div class="final">Heat lost = heat gained</div><p class="labnote">Heat flows from the hot ' + n + ' into the water until they are the same temperature. The ' + n + ' changes a lot of degrees; the water changes only a few.</p>'
    };
  }

  var MODE_KEY = 'aslcool-chem-calor', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  if (mode === 'food') mode = 'mix'; /* burning food was dropped 2026-12-10 (off-list); foodProb stays so saved missed questions still replay */
  var exN = 0, EX = [ideaProb, metalProb];
  function pick(m) { return m === 'metal' ? metalProb() : m === 'food' ? foodProb() : ideaProb(); }
  function chips(id, list, on) { return '<div class="chips" id="' + id + '">' + list.map(function (m) { return '<button class="chipbtn' + (m[0] === on ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>'; }
  C.ACT_CALOR = {
    id: 'calor', title: 'Calorimetry', icon: '☕', unit: [2],
    blurb: 'Heat lost by the hot thing = heat gained by the water. Find a mystery metal, and measure the energy in a snack.',
    top: chips('caMode', [['mix', 'Mixed'], ['idea', 'Big ideas'], ['metal', 'Hot metal in water']], mode) +
      '<div class="chips" id="caUnit" style="margin-top:6px"><span class="labnote" style="align-self:center;margin:0 4px 0 0">Heat units:</span>' + [['cal', 'Calories (our class)'], ['J', 'Joules']].map(function (m) { return '<button class="chipbtn' + (m[0] === hu() ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    makeMode: function (m) { var keep = mode; mode = m; try { return this.make(); } finally { mode = keep; } },
    make: function () { return pick(C.noteMode(mode === 'mix' ? C.pick(['idea', 'metal', 'metal']) : mode)); },
    mount: function (stage) {
      var b = stage.querySelector('#caMode'), uu = stage.querySelector('#caUnit');
      if (uu) uu.querySelectorAll('.chipbtn').forEach(function (x) { x.classList.toggle('on', x.dataset.v === hu()); x.onclick = function () { try { localStorage.setItem(UKEY, x.dataset.v); } catch (e) {} uu.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_CALOR.rerun(); }; });
      if (b) b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_CALOR.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: calorimetry</summary><ul>' +
      '<li><b>Heat lost by the hot thing = heat gained by the water.</b> Heat flows hot → cold until both are the same temperature.</li>' +
      '<li>Water: q = m × c × ΔT with c = 1.00 cal/g·°C (or 4.18 J/g·°C). Use the WATER’s mass and ΔT.</li>' +
      '<li>Then the metal: c = q ÷ (m × ΔT), using the METAL’s mass and ΔT. Match c to the table to name it.</li>' +
      '<li>A foam cup with a lid keeps heat in. Heat that escapes makes your answer too small.</li></ul></details>'
  };
  C._ca = { metalProb: metalProb, foodProb: foodProb, ideaProb: ideaProb };
})();

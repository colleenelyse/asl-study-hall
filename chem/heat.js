/* asl.cool/chem: Heat & Energy (Unit 7, with endothermic/exothermic). Read an energy diagram with numbers (ΔH, activation
   energy, what a catalyst changes), which way heat flows (hot → cold, system and surroundings), the heating curve of water,
   and q = m·c·ΔT. Our own problems only. */
(function () {
  'use strict';
  var C = window.Chem;
  function r1(v) { return Math.round(v * 10) / 10; }
  function sig(v) { var a = Math.abs(v); return a >= 100 ? String(Math.round(v)) : a >= 10 ? String(r1(v)) : String(Math.round(v * 100) / 100); }
  /* ---------- energy diagram with numbers ---------- */
  function ediag(R, T, P, o) {
    o = o || {};
    var mx = Math.ceil((T + 40) / 50) * 50, y = function (v) { return 160 - v / mx * 140; };
    var yR = y(R), yT = y(T), yP = y(P), s = '<svg viewBox="0 0 350 190" width="350" height="190" style="max-width:100%;height:auto" role="img" aria-label="energy diagram">' +
      '<line x1="40" y1="12" x2="40" y2="160" stroke="#a4aaca" stroke-width="2"/><line x1="40" y1="160" x2="290" y2="160" stroke="#a4aaca" stroke-width="2"/>' +
      '<text transform="translate(14 86) rotate(-90)" text-anchor="middle" font-size="11" fill="#a4aaca">Energy (kJ)</text>' +
      '<text x="165" y="178" text-anchor="middle" font-size="11" fill="#a4aaca">Reaction progress →</text>';
    for (var t = 0; t <= mx; t += 50) s += '<line x1="36" y1="' + y(t) + '" x2="40" y2="' + y(t) + '" stroke="#a4aaca"/><text x="33" y="' + (y(t) + 4) + '" text-anchor="end" font-size="9" fill="#a4aaca">' + t + '</text>';
    var dMain = 'M50 ' + yR + ' H100 C130 ' + yR + ' 130 ' + yT + ' 155 ' + yT + ' C180 ' + yT + ' 180 ' + yP + ' 210 ' + yP + ' H280', dCat = '';
    /* a ball rolls from the reactants, over the hill, down to the products (SMIL, so it needs no script) */
    function ball(d, col, begin) { return '<g transform="translate(0 -7)"><circle r="6" fill="' + col + '" stroke="#141833" stroke-width="1.5" opacity="0"><animateMotion dur="4.5s" begin="' + begin + '" repeatCount="indefinite" path="' + d + '"/><animate attributeName="opacity" values="0;1;1;1;0" keyTimes="0;.05;.5;.95;1" dur="4.5s" begin="' + begin + '" repeatCount="indefinite"/></circle></g>'; }
    if (o.cat) { var yC = y(Math.max(R, P) + (T - Math.max(R, P)) * 0.4); dCat = 'M50 ' + yR + ' H100 C130 ' + yR + ' 135 ' + yC + ' 155 ' + yC + ' C175 ' + yC + ' 180 ' + yP + ' 210 ' + yP + ' H280'; s += '<path d="M100 ' + yR + ' C130 ' + yR + ' 135 ' + yC + ' 155 ' + yC + ' C175 ' + yC + ' 180 ' + yP + ' 210 ' + yP + '" fill="none" stroke="#3ecf8e" stroke-width="3" stroke-dasharray="6 4"/>' +
      '<line x1="196" y1="16" x2="220" y2="16" stroke="#3ecf8e" stroke-width="3" stroke-dasharray="6 4"/><text x="224" y="20" font-size="10" fill="#3ecf8e">with a catalyst</text>'; }
    s += '<path d="' + dMain + '" fill="none" stroke="#f5c537" stroke-width="3"/>' + ball(dMain, '#ffffff', '0s') + (dCat ? ball(dCat, '#3ecf8e', '0s') : '') +
      '<text x="75" y="' + (yR - 6) + '" text-anchor="middle" font-size="10" fill="#eef0fa">reactants ' + R + '</text>' +
      '<text x="245" y="' + (yP - 6) + '" text-anchor="middle" font-size="10" fill="#eef0fa">products ' + P + '</text>' +
      '<text x="155" y="' + (yT - 6) + '" text-anchor="middle" font-size="10" fill="#eef0fa">top of the hill ' + T + '</text>';
    if (o.arrows) {
      s += '<defs><marker id="hArr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="context-stroke"/></marker></defs>' +
        '<line x1="100" y1="' + yR + '" x2="298" y2="' + yR + '" stroke="#a4aaca" stroke-dasharray="3 3"/>' +
        '<line x1="155" y1="' + (yR - 2) + '" x2="155" y2="' + (yT + 3) + '" stroke="#b18cff" stroke-width="2.5" marker-end="url(#hArr)"/><text x="151" y="' + ((yR + yT) / 2 + 4) + '" text-anchor="end" font-size="10" font-weight="700" fill="#b18cff" stroke="#141833" stroke-width="3" paint-order="stroke">Ea ' + (T - R) + '</text>' +
        '<line x1="294" y1="' + yR + '" x2="294" y2="' + yP + '" stroke="#38bdf8" stroke-width="2.5" marker-end="url(#hArr)"/><text x="299" y="' + ((yR + yP) / 2 + 4) + '" font-size="10" font-weight="700" fill="#38bdf8" stroke="#141833" stroke-width="3" paint-order="stroke">ΔH ' + (P > R ? '+' : '−') + Math.abs(P - R) + '</text>';
    }
    return s + '</svg>';
  }
  function diagProb() {
    var R, P, T; do { R = C.pick([50, 80, 100, 120, 150, 200, 60, 90]); P = R + C.pick([-70, -50, -40, -30, -60, 30, 40, 50, 70, 60]); T = Math.max(R, P) + C.pick([40, 50, 60, 80, 100]); } while (P < 10);
    var endo = P > R, dH = P - R, Ea = T - R, cat = Math.random() < 0.35;
    var steps = [
      { type: 'num', label: 'Size of ΔH:', q: 'ΔH = products − reactants. How many kJ apart are the reactants (' + R + ') and products (' + P + ')? (Just the size: no sign.)', unit: 'kJ', ans: Math.abs(dH),
        hint: 'Subtract the smaller from the bigger: ' + Math.max(R, P) + ' − ' + Math.min(R, P) + '.', fb: function (v) { return v === Ea ? 'That is the hill (activation energy). ΔH only compares the START and the END.' : ''; },
        why: P + ' − ' + R + ' = <b>' + (dH > 0 ? '+' : '−') + Math.abs(dH) + ' kJ</b>' },
      { type: 'choice', label: 'Sign:', q: 'The products are ' + (endo ? 'HIGHER' : 'LOWER') + ' than the reactants. So ΔH is…', cols: 1,
        opts: C.opts(endo ? 'Positive (+): endothermic, energy taken in' : 'Negative (−): exothermic, energy given off', [{ h: endo ? 'Negative (−): exothermic, energy given off' : 'Positive (+): endothermic, energy taken in', fb: 'Ending higher means energy was added (+). Ending lower means energy left (−).' }]),
        hint: 'Products <b>higher</b> → energy was taken in → ΔH + (endothermic). Products <b>lower</b> → energy given off → ΔH − (exothermic).',
        why: 'ΔH = <b>' + (endo ? '+' : '−') + Math.abs(dH) + ' kJ</b>: ' + (endo ? 'endothermic' : 'exothermic') + '.' },
      { type: 'num', label: 'Activation energy:', q: 'The <b>activation energy (Ea)</b> is the hill: from the reactants up to the top. How many kJ?', unit: 'kJ', ans: Ea,
        hint: 'Top of the hill − reactants: ' + T + ' − ' + R + '. Always start from the REACTANTS.', fb: function (v) { return v === T ? 'Start from the reactants, not from 0: subtract ' + R + '.' : v === T - P ? 'That is the hill measured from the products (the reverse reaction). Start from the reactants.' : ''; },
        why: T + ' − ' + R + ' = <b>' + Ea + ' kJ</b>' }];
    if (cat) steps.push({ type: 'choice', label: 'Catalyst:', q: 'The green dashed path has a <b>catalyst</b>. What did the catalyst change?', cols: 1,
      opts: C.opts('It lowered the hill (activation energy). ΔH stayed the same.', [
        { h: 'It changed ΔH. The hill stayed the same.', fb: 'Look at the start and end: the reactants and products did not move, so ΔH is the same.' },
        { h: 'It lowered the products, so more energy is given off.', fb: 'The products end in the same place on both paths.' },
        { h: 'It raised the hill, so the reaction is slower.', fb: 'The green hill is LOWER. A lower hill is easier, so the reaction is faster.' }]),
      hint: 'Compare the two paths: which part moved? The start and end stay put; only the hill changes. A lower hill = faster reaction.',
      why: 'A catalyst <b>lowers the activation energy</b> (faster reaction) and is not used up. ΔH does not change.' });
    return {
      intro: '<p class="given-line">Read the energy diagram.</p><div class="art center">' + ediag(R, T, P, { cat: cat }) + '</div>',
      steps: steps,
      done: '<div class="art center">' + ediag(R, T, P, { arrows: 1, cat: cat }) + '</div><div class="final">ΔH = ' + (endo ? '+' : '−') + Math.abs(dH) + ' kJ (' + (endo ? 'endothermic' : 'exothermic') + '), Ea = ' + Ea + ' kJ</div>' +
        '<p class="labnote">ΔH = end − start. Ea = top of the hill − start.</p>'
    };
  }
  /* ---------- heat flow: hot → cold, system and surroundings ---------- */
  var FLOW = [
    // [story, hot thing, cold thing, the system, system takes in heat?, why]
    ['You hold an ice cube in your hand and it melts.', 'your hand', 'the ice', 'the ice', true, 'Heat flows from your warm hand INTO the ice. The ice takes in heat to melt: endothermic. Your hand (the surroundings) feels cold.'],
    ['You wrap your hands around a mug of hot cocoa.', 'the cocoa', 'your hands', 'the cocoa', false, 'Heat flows from the hot cocoa OUT to your hands. The cocoa gives off heat: exothermic. Your hands feel warm.'],
    ['You squeeze an instant cold pack and it gets cold.', 'your skin', 'the chemicals in the pack', 'the chemicals in the pack', true, 'The reaction in the pack takes in heat from its surroundings (your skin), so it feels cold: endothermic.'],
    ['You shake a hand warmer and it gets hot.', 'the iron powder reacting', 'your hands', 'the iron powder reacting', false, 'The iron reacting with oxygen gives off heat to your hands: exothermic.'],
    ['A hot metal block is dropped into cool water.', 'the metal', 'the water', 'the metal', false, 'Heat flows from the hot metal OUT to the cool water. The metal gives off heat until they are the same temperature.'],
    ['Water vapor in the air condenses on a cold soda can.', 'the water vapor', 'the can', 'the water vapor', false, 'Condensing gives off heat (gas → liquid): exothermic. That heat goes into the cold can.'],
    ['Sweat evaporates from your skin and cools you off.', 'your skin', 'the sweat', 'the sweat', true, 'Evaporating takes in heat (liquid → gas). The sweat takes that heat from your skin, so you cool off: endothermic.'],
    ['A puddle freezes on a cold night.', 'the water', 'the cold air', 'the water', false, 'Freezing gives off heat (liquid → solid): exothermic. The water gives heat to the colder air.'],
    ['A campfire burns and warms the people around it.', 'the burning wood', 'the people', 'the burning wood', false, 'Burning (combustion) gives off heat and light: exothermic.'],
    ['A cold spoon is put into hot soup.', 'the soup', 'the spoon', 'the spoon', true, 'Heat flows from the hot soup INTO the cold spoon. The spoon takes in heat and warms up.']
  ];
  function blob(x, label, hot) {
    return '<rect x="' + x + '" y="20" width="110" height="64" rx="16" fill="' + (hot ? '#f59e0b' : '#38bdf8') + '" opacity=".25" stroke="' + (hot ? '#f59e0b' : '#38bdf8') + '" stroke-width="2"/>' +
      '<text x="' + (x + 55) + '" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#eef0fa">' + (hot ? 'warmer' : 'colder') + '</text>' +
      '<text x="' + (x + 55) + '" y="66" text-anchor="middle" font-size="10" fill="#eef0fa">' + label + '</text>';
  }
  /* little dots of heat travel from the warmer box to the colder one */
  function heatDots(hotL) {
    var a = hotL ? 70 : 230, b = hotL ? 230 : 70, o = '';
    for (var i = 0; i < 4; i++) o += '<circle r="4" cy="' + (36 + i * 10) + '" fill="#f5c537" opacity="0"><animate attributeName="cx" from="' + a + '" to="' + b + '" dur="1.8s" begin="' + (i * 0.45) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="1.8s" begin="' + (i * 0.45) + 's" repeatCount="indefinite"/></circle>';
    return o;
  }
  function flowPic(x, show) {
    var hotL = Math.random() < 0.5 || show === 'fixed', L = hotL ? x[1] : x[2], R = hotL ? x[2] : x[1];
    return '<svg viewBox="0 0 300 100" width="300" height="100" role="img" aria-label="heat flow picture">' + blob(10, L, hotL) + blob(180, R, !hotL) +
      (show ? heatDots(hotL) + '<defs><marker id="fArr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#f5c537"/></marker></defs><line x1="' + (hotL ? 124 : 176) + '" y1="52" x2="' + (hotL ? 174 : 126) + '" y2="52" stroke="#f5c537" stroke-width="4" marker-end="url(#fArr)"/><text x="150" y="40" text-anchor="middle" font-size="10" fill="#f5c537">heat</text>' : '<text x="150" y="56" text-anchor="middle" font-size="20" fill="#a4aaca">?</text>') + '</svg>';
  }
  function flowProb(x) {
    x = x || C.pick(FLOW);
    var takes = x[4];
    return {
      intro: '<p class="given-line">' + x[0] + '</p><div class="art center">' + flowPic(x, '') + '</div>',
      steps: [
        { type: 'choice', label: 'Heat flows:', q: 'Which way does the heat flow?', cols: 1,
          opts: C.opts('From ' + x[1] + ' to ' + x[2], [{ h: 'From ' + x[2] + ' to ' + x[1], fb: 'Heat always moves from the WARMER thing to the COLDER thing. Cold does not flow.' }, { h: 'No heat moves', fb: 'They are different temperatures, so heat moves until they match.' }]),
          hint: 'Heat always flows from <b>hot to cold</b>, never the other way. “Cold” is just less heat.', why: 'Heat flows from <b>' + x[1] + '</b> (warmer) to <b>' + x[2] + '</b> (colder).' },
        { type: 'choice', label: 'The system:', q: 'Look only at <b>' + x[3] + '</b> (the system). Does it take in heat or give off heat?', cols: 1,
          opts: C.opts(takes ? 'Takes in heat: endothermic' : 'Gives off heat: exothermic', [{ h: takes ? 'Gives off heat: exothermic' : 'Takes in heat: endothermic', fb: 'Follow the heat arrow: is it going INTO ' + x[3] + ' or coming OUT of it?' }]),
          hint: 'If the heat arrow points <b>into</b> the system, it is endothermic (endo = in). If the arrow points <b>out</b>, it is exothermic (exo = exit).', why: x[5] }],
      done: '<div class="art center">' + flowPic(x, 'fixed') + '</div><div class="final">' + (takes ? 'Endothermic' : 'Exothermic') + ' for ' + x[3] + '</div><p class="labnote">Heat flows hot → cold. Endo = heat goes in. Exo = heat exits.</p>'
    };
  }
  /* ---------- heating curve of water ---------- */
  var SEG = [
    { k: 'A', ph: 'Solid only (ice)', temp: true, en: 'Speeding up the particles: the ice gets warmer' },
    { k: 'B', ph: 'Solid and liquid (melting)', temp: false, en: 'Breaking the attractions between particles: the ice melts' },
    { k: 'C', ph: 'Liquid only (water)', temp: true, en: 'Speeding up the particles: the water gets warmer' },
    { k: 'D', ph: 'Liquid and gas (boiling)', temp: false, en: 'Breaking the attractions between particles: the water boils' },
    { k: 'E', ph: 'Gas only (steam)', temp: true, en: 'Speeding up the particles: the steam gets warmer' }];
  var PTS = [[40, 137], [80, 112], [130, 112], [165, 62], [245, 62], [285, 30]];
  function curve(hi) {
    var y = function (t) { return 112 - t * 0.5; };
    var s = '<svg viewBox="0 0 310 190" width="310" height="190" role="img" aria-label="heating curve of water">' +
      '<line x1="36" y1="10" x2="36" y2="160" stroke="#a4aaca" stroke-width="2"/><line x1="36" y1="160" x2="300" y2="160" stroke="#a4aaca" stroke-width="2"/>' +
      '<text transform="translate(12 86) rotate(-90)" text-anchor="middle" font-size="11" fill="#a4aaca">Temperature (°C)</text><text x="168" y="178" text-anchor="middle" font-size="11" fill="#a4aaca">Heat added →</text>';
    [-50, 0, 100].forEach(function (t) { s += '<line x1="36" y1="' + y(t) + '" x2="300" y2="' + y(t) + '" stroke="#4a5380" stroke-dasharray="2 4"/><text x="33" y="' + (y(t) + 4) + '" text-anchor="end" font-size="9" fill="#a4aaca">' + t + '</text>'; });
    for (var i = 0; i < 5; i++) {
      var a = PTS[i], b = PTS[i + 1], on = SEG[i].k === hi;
      s += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + (on ? '#f5c537' : '#8a94b8') + '" stroke-width="' + (on ? 5 : 3) + '" stroke-linecap="round"/>' +
        '<text x="' + ((a[0] + b[0]) / 2 - (a[1] === b[1] ? 0 : 8)) + '" y="' + ((a[1] + b[1]) / 2 - 8) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + (on ? '#f5c537' : '#eef0fa') + '">' + SEG[i].k + '</text>';
    }
    return s + '</svg>';
  }

  /* zoomed-in particles for each part of the heating curve (they move: see the animator in core.js).
     Solid vibrates in place; liquid slides around close together; gas flies fast; phase changes show both. */
  function zoom(k) {
    var W = 170, H = 130, h = '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151833" stroke="#5d6390" stroke-width="2.5"/>';
    function p(x, y, m, b, sp, amp) { return '<g class="wp" data-c="' + x + ',' + y + '" data-m="' + m + '"' + (b ? ' data-b="' + b + '"' : '') + ' data-sp="' + (sp || 15) + '" data-amp="' + (amp || 1.4) + '"><circle cx="' + x + '" cy="' + y + '" r="7" fill="#4ab0f5" stroke="#dff1ff" stroke-width="1"/></g>'; }
    var i, LIQ = '16,154,62,114', ALL = '14,156,14,116';
    if (k === 'A' || k === 'B') { var nC = k === 'A' ? 5 : 3; for (var rw = 0; rw < 3; rw++) for (i = 0; i < nC; i++) h += p(28 + i * 17, 78 + rw * 17, 'v', '', 0, k === 'A' ? 1.2 : 2.4); }
    if (k === 'B') for (i = 0; i < 7; i++) h += p(100 + (i % 4) * 15, 84 + Math.floor(i / 4) * 16, 'w', '84,154,66,114', 6);
    if (k === 'C' || k === 'D') for (i = 0; i < (k === 'C' ? 13 : 9); i++) h += p(24 + (i % 7) * 19, 82 + Math.floor(i / 7) * 18, 'w', LIQ, 7);
    if (k === 'D') for (i = 0; i < 4; i++) h += p(30 + i * 34, 30 + (i % 2) * 14, 'b', ALL, 210);
    if (k === 'E') for (i = 0; i < 9; i++) h += p(24 + (i % 5) * 28, 30 + Math.floor(i / 5) * 50, 'b', ALL, 230);
    var cap = { A: 'Solid: particles vibrate in place', B: 'Melting: some break free and slide', C: 'Liquid: particles slide past each other', D: 'Boiling: some escape and fly as gas', E: 'Gas: particles fly fast and far apart' }[k];
    return '<figure class="cylfig" style="margin:6px auto"><svg class="wander" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="particles in part ' + k + '">' + h + '</svg><figcaption style="max-width:190px">Zoomed in on part ' + k + ': ' + cap + '</figcaption></figure>';
  }
  function curveProb(seg) {
    var sg = seg || C.pick(SEG);
    var steps = [
      { type: 'choice', label: 'Phase:', q: 'What is in the container during part <b>' + sg.k + '</b>?', cols: 1,
        opts: C.opts(sg.ph, C.shuffle(SEG.filter(function (z) { return z !== sg; })).slice(0, 3).map(function (z) { return { h: z.ph, fb: 'That is part ' + z.k + '.' }; })),
        hint: 'Sloped parts = one phase warming up (solid, then liquid, then gas). Flat parts = a phase change: two phases at once. The flat part at 0 °C is melting; the flat part at 100 °C is boiling.',
        why: 'Part ' + sg.k + ': <b>' + sg.ph + '</b>' + '<div class="art center">' + zoom(sg.k) + '</div>' },
      { type: 'choice', label: 'Temperature:', q: 'During part <b>' + sg.k + '</b>, is the temperature changing?', cols: 1,
        opts: C.opts(sg.temp ? 'Yes: it goes up (the line slopes up)' : 'No: it stays the same (the line is flat)', [{ h: sg.temp ? 'No: it stays the same (the line is flat)' : 'Yes: it goes up (the line slopes up)', fb: 'Look at the line for part ' + sg.k + ': does it slope up or is it flat?' }]),
        hint: 'Up = hotter. A flat line means the temperature stays the same even though heat is still being added.', why: sg.temp ? 'The line slopes up: the temperature rises.' : 'The line is flat: the temperature stays the same during a phase change.' },
      { type: 'choice', label: 'The heat goes to:', q: 'Heat is being added the whole time. During part <b>' + sg.k + '</b>, what is that energy doing?', cols: 1,
        opts: C.opts(sg.en, [{ h: sg.temp ? 'Breaking the attractions between particles: changing phase' : 'Speeding up the particles: the temperature rises', fb: sg.temp ? 'The temperature is rising, so the particles are speeding up.' : 'The temperature is not rising, so the particles are not speeding up. The energy is pulling them apart.' }]),
        hint: 'Sloped = particles <b>speed up</b> (kinetic energy, temperature rises). Flat = particles <b>pull apart</b> (breaking attractions, phase change, temperature stays).', why: '<b>' + sg.en + '</b>.' }];
    return {
      intro: '<p class="given-line">Heat is added to ice at −50 °C until it is steam. Look at part <b>' + sg.k + '</b> of the heating curve.</p><div class="art center">' + curve(sg.k) + '</div>',
      steps: steps,
      done: '<div class="art center">' + zoom(sg.k) + '</div><div class="final">Part ' + sg.k + ': ' + sg.ph + '</div><p class="labnote">Sloped = warming one phase. Flat = changing phase (0 °C melting, 100 °C boiling).</p>'
    };
  }
  /* ---------- q = m·c·ΔT ---------- */
  /* [name, c in J/g·°C, c in cal/g·°C]. Calories first (this year's Chem Prep); joules is the other choice. */
  var SUBJ = [['water', 4.18, 1.00], ['aluminum', 0.897, 0.215], ['iron', 0.449, 0.108], ['copper', 0.385, 0.092], ['gold', 0.129, 0.031], ['glass', 0.84, 0.20], ['silver', 0.235, 0.056]];
  var UKEY = 'aslcool-chem-heatunit', hu = 'cal'; try { hu = localStorage.getItem(UKEY) || 'cal'; } catch (e) {}
  function subs() { return SUBJ.map(function (x) { return [x[0], hu === 'cal' ? x[2] : x[1]]; }); }
  function U() { return hu === 'cal' ? 'cal' : 'J'; }
  function therm(t1, t2) {
    var y = function (t) { return 110 - t * 0.9; }, s = '<svg viewBox="0 0 220 130" width="220" height="130" role="img" aria-label="temperature before and after">';
    [[t1, 30, 'start'], [t2, 130, 'end']].forEach(function (z) {
      var c = z[0] >= Math.max(t1, t2) ? '#f59e0b' : '#38bdf8';
      s += '<rect x="' + (z[1] + 20) + '' + '" y="12" width="14" height="100" rx="7" fill="#232a4d" stroke="#a4aaca"/><circle cx="' + (z[1] + 27) + '" cy="116" r="11" fill="' + c + '"/>' +
        '<rect x="' + (z[1] + 23) + '" y="' + y(z[0]) + '" width="8" height="' + (116 - y(z[0])) + '" fill="' + c + '"/>' +
        '<text x="' + (z[1] + 40) + '" y="' + (y(z[0]) + 4) + '" font-size="12" font-weight="700" fill="#eef0fa">' + z[0] + ' °C</text><text x="' + (z[1] + 27) + '" y="8" text-anchor="middle" font-size="10" fill="#a4aaca">' + z[2] + '</text>';
    });
    return s + '<text x="110" y="64" text-anchor="middle" font-size="18" fill="#a4aaca">→</text></svg>';
  }
  function qProb(want) {
    var sb = C.pick(subs()), c = sb[1], m = C.pick(sb[0] === 'water' ? [50, 100, 150, 200, 250, 75, 125] : [20, 25, 40, 50, 75, 100, 150]);
    var t1 = C.pick([20, 22, 25, 18, 30, 15]), dT = C.pick([10, 15, 20, 25, 30, 40, 50, 60]), heat = Math.random() < 0.7, t2 = heat ? t1 + dT : t1;
    if (!heat) { t1 = t1 + dT + C.pick([20, 30]); t2 = t1 - dT; }
    var q = m * c * dT; want = want || C.pick(['q', 'q', 'q', 'T', 'm']);
    var intro, steps = [];
    if (want === 'q') {
      intro = '<p class="given-line">A <b>' + m + ' g</b> piece of ' + sb[0] + ' (c = <b>' + c + ' ' + U() + '/g·°C</b>) goes from <b>' + t1 + ' °C</b> to <b>' + t2 + ' °C</b>. How much heat did it ' + (heat ? 'take in' : 'give off') + '?</p>';
      steps.push({ type: 'num', label: 'ΔT:', q: 'ΔT is the change in temperature. How many degrees did it ' + (heat ? 'warm up' : 'cool down') + '?', unit: '°C', ans: dT, hint: 'Bigger temperature − smaller temperature: ' + Math.max(t1, t2) + ' − ' + Math.min(t1, t2) + '.', fb: function (v) { return v === t2 || v === t1 ? 'ΔT is the CHANGE: subtract the two temperatures.' : ''; }, why: Math.max(t1, t2) + ' − ' + Math.min(t1, t2) + ' = <b>' + dT + ' °C</b>' });
      steps.push({ type: 'num', label: 'q:', q: 'q = m × c × ΔT = ' + m + ' × ' + c + ' × ' + dT, unit: U(), ans: q, tol: Math.max(1, q * 0.015), hint: 'Multiply all three: mass × specific heat × change in temperature.', fb: function (v) { return Math.abs(v - m * c * t2) < q * 0.02 ? 'Use ΔT (the change, ' + dT + '), not the final temperature.' : ''; }, why: m + ' × ' + c + ' × ' + dT + ' = <b>' + sig(q) + ' ' + U() + '</b>' });
    } else if (want === 'T') {
      intro = '<p class="given-line">A <b>' + m + ' g</b> piece of ' + sb[0] + ' (c = <b>' + c + ' ' + U() + '/g·°C</b>) ' + (heat ? 'takes in' : 'gives off') + ' <b>' + sig(q) + ' ' + U() + '</b> of heat. It started at <b>' + t1 + ' °C</b>. What is its final temperature?</p>';
      steps.push({ type: 'num', label: 'm × c:', q: 'First multiply m × c = ' + m + ' × ' + c, unit: U() + '/°C', ans: m * c, tol: Math.max(0.05, m * c * 0.01), hint: 'Multiply the mass by the specific heat.', why: '<b>' + sig(m * c) + '</b>' });
      steps.push({ type: 'num', label: 'ΔT:', q: 'ΔT = q ÷ (m × c) = ' + sig(q) + ' ÷ ' + sig(m * c), unit: '°C', ans: dT, tol: 0.3, hint: 'Undo the multiplying: divide the heat by m × c.', why: sig(q) + ' ÷ ' + sig(m * c) + ' = <b>' + dT + ' °C</b>' });
      steps.push({ type: 'num', label: 'Final temperature:', q: 'It ' + (heat ? 'took in heat, so it warmed UP' : 'gave off heat, so it cooled DOWN') + '. Final temperature = ' + t1 + (heat ? ' + ' : ' − ') + dT, unit: '°C', ans: t2, tol: 0.3, hint: heat ? 'Taking in heat makes it hotter: add ΔT.' : 'Giving off heat makes it colder: subtract ΔT.', fb: function (v) { return v === (heat ? t1 - dT : t1 + dT) ? (heat ? 'It took in heat, so it gets hotter: add.' : 'It gave off heat, so it gets colder: subtract.') : ''; }, why: '<b>' + t2 + ' °C</b>' });
    } else {
      intro = '<p class="given-line">A piece of ' + sb[0] + ' (c = <b>' + c + ' ' + U() + '/g·°C</b>) ' + (heat ? 'takes in' : 'gives off') + ' <b>' + sig(q) + ' ' + U() + '</b> and goes from <b>' + t1 + ' °C</b> to <b>' + t2 + ' °C</b>. What is its mass?</p>';
      steps.push({ type: 'num', label: 'ΔT:', q: 'How many degrees did the temperature change?', unit: '°C', ans: dT, hint: Math.max(t1, t2) + ' − ' + Math.min(t1, t2) + '.', why: '<b>' + dT + ' °C</b>' });
      steps.push({ type: 'num', label: 'c × ΔT:', q: 'Multiply c × ΔT = ' + c + ' × ' + dT, unit: U() + '/g', ans: c * dT, tol: Math.max(0.05, c * dT * 0.01), hint: 'Multiply the specific heat by the change in temperature.', why: '<b>' + sig(c * dT) + '</b>' });
      steps.push({ type: 'num', label: 'Mass:', q: 'm = q ÷ (c × ΔT) = ' + sig(q) + ' ÷ ' + sig(c * dT), unit: 'g', ans: m, tol: Math.max(0.5, m * 0.015), hint: 'Undo the multiplying: divide the heat by c × ΔT.', why: sig(q) + ' ÷ ' + sig(c * dT) + ' = <b>' + m + ' g</b>' });
    }
    return {
      intro: intro + '<div class="art center">' + therm(t1, t2) + '</div>' + '<p class="labnote center">q = m × c × ΔT  ·  q heat (' + U() + '), m mass (g), c specific heat (' + U() + '/g·°C), ΔT change in temperature (°C)</p>',
      steps: steps,
      done: '<div class="final">' + (want === 'q' ? 'q = ' + sig(q) + ' ' + U() + ' ' + (heat ? 'taken in' : 'given off') : want === 'T' ? 'Final temperature = ' + t2 + ' °C' : 'm = ' + m + ' g') + '</div>' +
        '<p class="labnote">Small c (like metals) heats up fast. Big c (like water, ' + (hu === 'cal' ? '1.00 cal' : '4.18 J') + '/g·°C) takes a lot of heat to warm up.</p>'
    };
  }
  /* same heat, different specific heat, acted out: the sun sends the same heat dots to both; the thermometers rise by
     ΔT = q ÷ (m·c), so the small-c one shoots up while the big-c one barely moves. Real ratios. */
  var SCOL = { water: '#38bdf8', aluminum: '#cbd5e1', iron: '#8a8079', copper: '#c87533', gold: '#eab308', glass: '#a5f3fc', silver: '#e5e7eb' };
  function racePic(a, b) {
    var W = 320, H = 240, D = 7, t0 = 0.6, t1 = 5.0, T0 = 20, lo = a[1] < b[1] ? a : b, q = 40 * lo[1];
    function k(t) { return (t / D).toFixed(3); }
    var h = '<circle cx="160" cy="30" r="17" fill="#facc15"/>';
    for (var r = 0; r < 8; r++) { var an = r * Math.PI / 4; h += '<line x1="' + (160 + Math.cos(an) * 21).toFixed(1) + '" y1="' + (30 + Math.sin(an) * 21).toFixed(1) + '" x2="' + (160 + Math.cos(an) * 28).toFixed(1) + '" y2="' + (30 + Math.sin(an) * 28).toFixed(1) + '" stroke="#facc15" stroke-width="2.5" stroke-linecap="round"/>'; }
    [a, b].forEach(function (s, i) {
      var bx = i ? 205 : 45, cx = bx + 35, dT = q / s[1], tE = T0 + dT, frac = Math.min(1, dT / 40), tx = bx + 84, ty0 = 186, ty1 = 96, hy = ty0 - (ty0 - ty1) * Math.min(1, dT / 40);
      h += '<rect x="' + bx + '" y="124" width="70" height="62" rx="6" fill="' + (SCOL[s[0]] || '#cbd5e1') + '" stroke="rgba(0,0,0,.4)"/>' +
        '<rect x="' + bx + '" y="124" width="70" height="62" rx="6" fill="#ef4444" opacity="0"><animate attributeName="opacity" values="0;0;' + (0.75 * frac).toFixed(2) + ';' + (0.75 * frac).toFixed(2) + ';0" keyTimes="0;' + k(t0) + ';' + k(t1) + ';' + k(D - 0.3) + ';1" dur="' + D + 's" repeatCount="indefinite"/></rect>' +
        '<text x="' + cx + '" y="204" text-anchor="middle" font-size="12.5" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + s[0] + '</text>' +
        '<text x="' + cx + '" y="219" text-anchor="middle" font-size="11" fill="#a4aaca" font-family="system-ui,sans-serif">c = ' + s[1] + '</text>';
      /* thermometer */
      h += '<rect x="' + (tx - 5) + '" y="' + (ty1 - 4) + '" width="10" height="' + (ty0 - ty1 + 8) + '" rx="5" fill="#1e2142" stroke="#a4aaca"/><circle cx="' + tx + '" cy="' + (ty0 + 6) + '" r="7.5" fill="#ef4444" stroke="#a4aaca"/>' +
        '<rect x="' + (tx - 2.5) + '" width="5" fill="#ef4444" y="' + (ty0 - 4) + '" height="10"><animate attributeName="y" values="' + [ty0 - 4, ty0 - 4, hy, hy, ty0 - 4].map(function (v) { return v.toFixed(1); }).join(';') + '" keyTimes="0;' + k(t0) + ';' + k(t1) + ';' + k(D - 0.3) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' +
        '<animate attributeName="height" values="' + [10, 10, ty0 - hy + 6, ty0 - hy + 6, 10].map(function (v) { return v.toFixed(1); }).join(';') + '" keyTimes="0;' + k(t0) + ';' + k(t1) + ';' + k(D - 0.3) + ';1" dur="' + D + 's" repeatCount="indefinite"/></rect>' +
        '<text x="' + (i ? tx - 10 : tx + 10) + '" y="' + (Math.min(ty0 - 6, hy) - 6).toFixed(1) + '" text-anchor="' + (i ? 'end' : 'start') + '" font-size="12" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif" opacity="0"><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;' + k(t1) + ';' + k(t1 + 0.2) + ';' + k(D - 0.3) + ';1" dur="' + D + 's" repeatCount="indefinite"/>+' + (dT >= 10 ? Math.round(dT) : dT.toFixed(1)) + ' °C</text>';
      /* the same heat dots to each */
      for (var d = 0; d < 6; d++) {
        var st = t0 + d * 0.7, sx = 160 + (i ? 14 : -14), ex = cx + (d % 3 - 1) * 14;
        h += '<circle r="4" fill="#fb923c" cx="' + sx + '" cy="44" opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;' + k(st) + ';' + k(st + 0.05) + ';' + k(st + 0.75) + ';' + k(st + 0.85) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' +
          '<animate attributeName="cx" values="' + sx + ';' + sx + ';' + ex + ';' + ex + '" keyTimes="0;' + k(st) + ';' + k(st + 0.8) + ';1" dur="' + D + 's" repeatCount="indefinite"/><animate attributeName="cy" values="44;44;128;128" keyTimes="0;' + k(st) + ';' + k(st + 0.8) + ';1" dur="' + D + 's" repeatCount="indefinite"/></circle>';
      }
    });
    h += '<text x="160" y="' + (H - 4) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif">Same heat in → the smaller c gets hotter</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Same heat into ' + a[0] + ' and ' + b[0] + '">' + h + '</svg></div>' +
      '<p class="labnote center">Both start at ' + T0 + ' °C with equal masses. Orange dots = heat.</p>';
  }
  /* which warms more with the same heat? */
  function cmpProb() {
    var two = C.shuffle(subs()).slice(0, 2), lo = two[0][1] < two[1][1] ? two[0] : two[1], hi = lo === two[0] ? two[1] : two[0];
    return {
      intro: '<p class="given-line">Equal masses of <b>' + two[0][0] + '</b> (c = ' + two[0][1] + ' ' + U() + '/g·°C) and <b>' + two[1][0] + '</b> (c = ' + two[1][1] + ' ' + U() + '/g·°C) sit in the same sun and take in the SAME amount of heat.</p>',
      steps: [{ type: 'choice', label: 'Warms more:', q: 'Which one gets <b>hotter</b>?', cols: 1,
        opts: C.opts('The ' + lo[0] + ': its specific heat is smaller', [{ h: 'The ' + hi[0] + ': its specific heat is bigger', fb: 'A big specific heat means it takes MORE heat to warm up each degree, so it warms less.' }, { h: 'They warm the same', fb: 'Different specific heats: the same heat changes their temperatures by different amounts.' }]),
        hint: 'Specific heat = how much heat it takes to warm 1 g by 1 °C. Smaller c → warms up with less heat → gets hotter.', why: 'The <b>' + lo[0] + '</b> has the smaller c, so the same heat raises its temperature more. (That’s why beach sand gets hot before the water does.)' + racePic(two[0], two[1]) }],
      done: '<div class="final">The ' + lo[0] + ' gets hotter</div>' + racePic(two[0], two[1])
    };
  }
  var MODE_KEY = 'aslcool-chem-heat', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return flowProb(FLOW[0]); }, function () { return diagProb(); }, function () { return curveProb(SEG[1]); }, function () { return qProb('q'); }];
  function pickMode(m) { return m === 'diag' ? diagProb() : m === 'flow' ? flowProb() : m === 'curve' ? curveProb() : m === 'q' ? (Math.random() < 0.2 ? cmpProb() : qProb()) : flowProb(); }
  C.ACT_HEAT = {
    id: 'heat', title: 'Heat & Energy', icon: '🌡️', unit: [2, 10],
    blurb: 'Read energy diagrams, follow heat from hot to cold, read the heating curve, and use q = m·c·ΔT.',
    top: '<div class="chips" id="htMode">' + [['mix', 'Mixed'], ['flow', 'Which way does heat flow?'], ['diag', 'Energy diagrams'], ['curve', 'Heating curve'], ['q', 'q = m·c·ΔT']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      '<div class="chips" id="htUnit" style="margin-top:6px"><span class="labnote" style="align-self:center;margin:0 4px 0 0">Heat units:</span>' + [['cal', 'Calories (our class)'], ['J', 'Joules']].map(function (m) { return '<button class="chipbtn' + (m[0] === hu ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    makeMode: function (m) { var keep = mode; mode = m; try { return this.make(); } finally { mode = keep; } },
    make: function () { return pickMode(C.noteMode(mode === 'mix' ? C.pick(['flow', 'diag', 'diag', 'curve', 'q', 'q']) : mode)); },
    mount: function (stage) {
      var uu = stage.querySelector('#htUnit');
      if (uu) uu.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { hu = x.dataset.v; try { localStorage.setItem(UKEY, hu); } catch (e) {} uu.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_HEAT.rerun(); }; });
      var b = stage.querySelector('#htMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_HEAT.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: heat and energy</summary><ul>' +
      '<li>Heat flows from <b>hot to cold</b>. Endo = heat goes <b>in</b> (feels cold). Exo = heat <b>exits</b> (feels warm).</li>' +
      '<li><b>ΔH</b> = products − reactants. + endothermic, − exothermic.</li>' +
      '<li><b>Activation energy (Ea)</b> = top of the hill − reactants. A <b>catalyst</b> lowers the hill; ΔH stays the same.</li>' +
      '<li>Heating curve: sloped = one phase warming up; flat = phase change (temperature stays the same).</li>' +
      '<li><b>q = m × c × ΔT</b>. Water’s c = 1.00 cal/g·°C (or 4.18 J/g·°C if you use joules). ΔT = the change, not the final temperature.</li></ul></details>'
  };
})();

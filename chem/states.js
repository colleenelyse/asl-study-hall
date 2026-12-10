/* asl.cool/chem: States of Matter & Energy (Chem Prep Unit 2.1). Our own problems only.
   Modes: Solid, liquid or gas? (incl. amorphous solids like glass), Kinetic & potential energy (with phase-change names,
   energy in or out), Evaporation vs boiling. Same particle drawings as the heating-curve zoom boxes (core.js "wander"):
   solids vibrate in place, liquids slide, gases fly. Energy in = red +, energy out = blue −. */
(function () {
  'use strict';
  var C = window.Chem;
  var TX = ' font-family="system-ui,sans-serif"';
  var RED = '#dc2626', BLUE = '#2563eb';
  function an(attr, vals, ts, D) {
    if (ts[0] !== 0) { ts = [0].concat(ts); vals = [vals[0]].concat(vals); }
    if (ts[ts.length - 1] !== D) { ts = ts.concat([D]); vals = vals.concat([vals[vals.length - 1]]); }
    return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + ts.map(function (t) { return (t / D).toFixed(4); }).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>';
  }
  function p(x, y, m, b, sp, amp) { return '<g class="wp" data-c="' + x.toFixed(1) + ',' + y.toFixed(1) + '" data-m="' + m + '"' + (b ? ' data-b="' + b + '"' : '') + ' data-sp="' + (sp || 15) + '" data-amp="' + (amp || 1.4) + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7" fill="#4ab0f5" stroke="#dff1ff" stroke-width="1"/></g>'; }
  /* a container of particles. kind: solid | amorph | liquid | gas; hot = faster */
  function pbox(kind, cap, hot) {
    var W = 150, H = 120, h = '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#151833" stroke="#5d6390" stroke-width="2.5"/>', i, r;
    if (kind === 'solid' || kind === 'amorph') {
      var seed = 7;
      function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 - 0.5; }
      for (r = 0; r < 3; r++) for (i = 0; i < 6; i++) {
        var x = 30 + i * 18, y = 98 - r * 17;
        if (kind === 'amorph') { x += rnd() * 9 + (r % 2) * 6; y += rnd() * 8; }
        h += p(x, y, 'v', '', 0, hot ? 2.6 : 1.2);
      }
    } else if (kind === 'liquid') {
      for (r = 0; r < 2; r++) for (i = 0; i < 8; i++) h += p(22 + i * 15 + r * 7, 96 - r * 16, 'w', '14,136,62,104', hot ? 16 : 8);
    } else {
      for (i = 0; i < 8; i++) h += p(24 + (i % 4) * 32, 26 + Math.floor(i / 4) * 52 + (i % 2) * 14, 'b', '14,136,14,106', hot ? 260 : 170);
    }
    return '<figure class="cylfig" style="margin:4px;min-width:0;flex:0 1 auto"><svg class="wander" viewBox="0 0 ' + W + ' ' + H + '" width="124" style="max-width:100%;height:auto" role="img" aria-label="' + cap + '">' + h + '</svg>' + (cap ? '<figcaption style="max-width:130px">' + cap + '</figcaption>' : '') + '</figure>';
  }
  function row(html, nw) { return '<div class="center" style="display:flex;flex-wrap:' + (nw ? 'nowrap' : 'wrap') + ';justify-content:center;align-items:center;gap:6px">' + html + '</div>'; }
  function arrow(inn) { return '<div style="text-align:center;font-weight:800;color:' + (inn ? RED : BLUE) + ';font-size:13px;line-height:1.2;max-width:62px">' + (inn ? '+ energy in' : '− energy out') + '<div style="font-size:26px">→</div></div>'; }

  /* ---------- solid, liquid or gas? ---------- */
  var ST = {
    solid: { nm: 'Solid', shape: 'Definite shape: it keeps its own shape', vol: 'Definite volume', move: 'They vibrate in place', comp: 'No: the particles are already touching', pull: 'Strongest: they hold the particles in place' },
    liquid: { nm: 'Liquid', shape: 'No definite shape: it takes the shape of the bottom of its container', vol: 'Definite volume', move: 'They slide past each other', comp: 'Barely: the particles are still close together', pull: 'Medium: strong enough to keep them close, not in place' },
    gas: { nm: 'Gas', shape: 'No definite shape: it spreads out to fill the whole container', vol: 'No definite volume: it fills any container', move: 'They fly fast in straight lines, far apart', comp: 'Yes: there is lots of empty space between particles', pull: 'Weakest: the particles barely hold on to each other' }
  };
  var PROPQ = [['shape', 'What about its shape?', 'Shape:'], ['vol', 'What about its volume?', 'Volume:'], ['move', 'How do the particles move?', 'Motion:'], ['comp', 'Can you squeeze (compress) it into a smaller space?', 'Squeeze it?'], ['pull', 'How strong are the attractions between the particles?', 'Attractions:']];
  var CAPS = { solid: 'Solid: particles vibrate in place', liquid: 'Liquid: particles slide past each other', gas: 'Gas: particles fly fast and far apart', amorph: 'Amorphous solid: stuck in place, no pattern' };
  function stateProb(k) {
    k = k || C.pick(['solid', 'liquid', 'gas', 'solid', 'liquid', 'gas', 'amorph']);
    if (k === 'amorph') {
      return {
        intro: '<p class="given-line">This is a zoomed-in look at a piece of window glass. What kind of matter is it?</p><div class="art center">' + pbox('amorph', '') + '</div>',
        steps: [
          { type: 'choice', label: 'It is:', q: 'The particles vibrate in place, but they are jumbled with no repeating pattern. What is it?', cols: 1,
            opts: C.opts('An amorphous solid', [{ h: 'A crystalline solid', fb: 'Crystalline solids have a neat, repeating pattern, like the rows in ice or salt.' }, { h: 'A liquid', fb: 'In a liquid the particles slide past each other. These stay in place.' }, { h: 'A gas', fb: 'Gas particles fly far apart. These are touching.' }]),
            hint: '<b>Amorphous</b> = “without shape”: a solid with no pattern. Glass, plastic, rubber and wax are amorphous.', why: 'An <b>amorphous solid</b>: held in place, but with no pattern.' },
          { type: 'choice', label: 'Heating it:', q: 'What happens when you heat glass?', cols: 1,
            opts: C.opts('It slowly softens over a range of temperatures', [{ h: 'It melts all at once at one exact temperature, like ice at 0 °C', fb: 'That is a crystalline solid. With no pattern, some attractions break before others, so glass softens bit by bit.' }, { h: 'It turns straight into a gas', fb: 'Glass gets soft and gooey first: that is how glassblowers shape it.' }]),
            hint: 'Think of a glassblower: the glass gets soft and stretchy, not runny all at once.', why: 'It <b>softens gradually</b>: no sharp melting point.' }],
        done: row(pbox('solid', 'Crystalline: a repeating pattern') + pbox('amorph', 'Amorphous: no pattern')) + '<div class="final">Glass is an amorphous solid</div><p class="labnote">Crystalline solids (ice, salt, metals) melt at one exact temperature. Amorphous solids (glass, plastic, wax) soften slowly.</p>'
      };
    }
    var S = ST[k], others = Object.keys(ST).filter(function (x) { return x !== k; }), qs = C.shuffle(PROPQ.slice()).slice(0, 2);
    var steps = [{ type: 'choice', label: 'State:', q: 'Which state of matter is this?', cols: 3,
      opts: C.opts(S.nm, others.map(function (o) { return { h: ST[o].nm, fb: { solid: 'Solid particles are packed in neat rows and only vibrate.', liquid: 'Liquid particles touch but slide around at the bottom.', gas: 'Gas particles are far apart and fly everywhere.' }[o] }; })),
      hint: 'Packed in rows and shaking = solid. Touching but sliding = liquid. Far apart and flying = gas.', why: '<b>' + S.nm + '</b>' }];
    qs.forEach(function (q) {
      steps.push({ type: 'choice', label: q[2], q: 'A ' + S.nm.toLowerCase() + '. ' + q[1], cols: 1,
        opts: C.opts(S[q[0]], others.filter(function (o) { return ST[o][q[0]] !== S[q[0]]; }).map(function (o) { return { h: ST[o][q[0]], fb: 'That describes a ' + ST[o].nm.toLowerCase() + '.' }; })),
        hint: 'Look at the particles: how close are they, and how do they move?', why: '<b>' + S[q[0]] + '</b>' });
    });
    return {
      intro: '<p class="given-line">Here is a zoomed-in look at a substance in a closed container.</p><div class="art center">' + pbox(k, '') + '</div>',
      steps: steps,
      done: row(pbox('solid', CAPS.solid) + pbox('liquid', CAPS.liquid) + pbox('gas', CAPS.gas)) + '<div class="final">' + S.nm + '</div><p class="labnote">Solid → liquid → gas: the particles move faster, spread farther apart, and the attractions get weaker.</p>'
    };
  }

  /* ---------- kinetic & potential energy ---------- */
  /* [what happens, from, to, KE change, PE change, energy in?, phase-change name or '', heating-curve part, cooling?] */
  var EN = [
    ['Ice at −20 °C warms up to −5 °C.', 'solid', 'solid', 'up', 'same', 1, '', 'A', 0],
    ['Ice melts at 0 °C.', 'solid', 'liquid', 'same', 'up', 1, 'Melting', 'B', 0],
    ['Water warms from 20 °C to 80 °C.', 'liquid', 'liquid', 'up', 'same', 1, '', 'C', 0],
    ['Water boils into steam at 100 °C.', 'liquid', 'gas', 'same', 'up', 1, 'Vaporization (boiling)', 'D', 0],
    ['Steam heats up from 100 °C to 130 °C.', 'gas', 'gas', 'up', 'same', 1, '', 'E', 0],
    ['Steam condenses into water at 100 °C.', 'gas', 'liquid', 'same', 'down', 0, 'Condensation', 'D', 1],
    ['Water freezes into ice at 0 °C.', 'liquid', 'solid', 'same', 'down', 0, 'Freezing', 'B', 1],
    ['Hot soup cools from 80 °C to 40 °C.', 'liquid', 'liquid', 'down', 'same', 0, '', 'C', 1],
    ['Steam cools from 130 °C to 105 °C.', 'gas', 'gas', 'down', 'same', 0, '', 'E', 1],
    ['Dry ice (solid CO₂) turns straight into a gas.', 'solid', 'gas', 'same', 'up', 1, 'Sublimation', '', 0],
    ['Frost forms on a cold window straight from water vapor in the air.', 'gas', 'solid', 'same', 'down', 0, 'Deposition', '', 1]];
  var NAMES = ['Melting', 'Freezing', 'Vaporization (boiling)', 'Condensation', 'Sublimation', 'Deposition'];
  var CH = { up: 'It goes up', down: 'It goes down', same: 'It stays the same' };
  /* small heating curve with the part highlighted and a dot moving along it */
  function miniCurve(part, cool) {
    var P = { A: [[30, 100], [60, 80]], B: [[60, 80], [100, 80]], C: [[100, 80], [130, 45]], D: [[130, 45], [185, 45]], E: [[185, 45], [210, 24]] }, h = '', D = 3.5;
    h += '<line x1="22" y1="10" x2="22" y2="112" stroke="#a4aaca"/><line x1="22" y1="112" x2="218" y2="112" stroke="#a4aaca"/>' +
      '<polyline points="30,100 60,80 100,80 130,45 185,45 210,24" fill="none" stroke="#5d6390" stroke-width="3"/>' +
      '<text x="18" y="83" text-anchor="end" font-size="9" fill="#a4aaca"' + TX + '>0</text><text x="18" y="48" text-anchor="end" font-size="9" fill="#a4aaca"' + TX + '>100</text>' +
      '<text x="120" y="124" text-anchor="middle" font-size="9.5" fill="#a4aaca"' + TX + '>' + (cool ? '← energy taken away' : 'energy added →') + '</text>';
    if (P[part]) {
      var a = P[part][cool ? 1 : 0], b = P[part][cool ? 0 : 1];
      h += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="#f5c537" stroke-width="5" stroke-linecap="round"/>' +
        '<circle r="6" fill="#fff" stroke="#141833" stroke-width="2" cx="' + a[0] + '" cy="' + a[1] + '">' + an('cx', [a[0], a[0], b[0], b[0]], [0, 0.4, 2.8, D], D) + an('cy', [a[1], a[1], b[1], b[1]], [0, 0.4, 2.8, D], D) + '</circle>' +
        '<text x="' + Math.max(62, Math.min(170, (a[0] + b[0]) / 2)) + '" y="' + (Math.min(a[1], b[1]) - 9) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#f5c537"' + TX + '>' + (a[1] === b[1] ? 'flat: PE changes' : 'sloped: KE changes') + '</text>';
    }
    return '<svg viewBox="0 0 226 130" width="280" style="max-width:100%;height:auto" role="img" aria-label="heating curve">' + h + '</svg>';
  }
  function energyProb() {
    var e = C.pick(EN), steps = [], keFb = 'Temperature measures the AVERAGE kinetic energy (how fast the particles move, on average). ', peFb = 'Potential energy is stored in the attractions. It changes only when the PHASE changes. ';
    steps.push({ type: 'choice', label: 'Kinetic energy:', q: 'What happens to the <b>kinetic energy</b> (how fast the particles move)?', cols: 3,
      opts: C.opts(CH[e[3]], Object.keys(CH).filter(function (x) { return x !== e[3]; }).map(function (x) { return { h: CH[x], fb: keFb + (e[3] === 'same' ? 'The temperature does not change here.' : 'Is the temperature going up or down?') }; })),
      hint: 'Temperature changing → kinetic energy changing. Temperature staying the same → kinetic energy stays the same.', why: 'Kinetic energy: <b>' + CH[e[3]].toLowerCase() + '</b>' + (e[3] === 'same' ? ' (the temperature stays the same).' : '.') });
    steps.push({ type: 'choice', label: 'Potential energy:', q: 'What happens to the <b>potential energy</b> (stored in the attractions between particles)?', cols: 3,
      opts: C.opts(CH[e[4]], Object.keys(CH).filter(function (x) { return x !== e[4]; }).map(function (x) { return { h: CH[x], fb: peFb + (e[4] === 'same' ? 'It stays the same phase here.' : 'Are the particles pulling apart (up) or coming together (down)?') }; })),
      hint: 'Phase changing → potential energy changing (up when particles pull apart, down when they come together). Same phase → it stays the same.', why: 'Potential energy: <b>' + CH[e[4]].toLowerCase() + '</b>' + (e[4] === 'same' ? ' (no phase change).' : '.') });
    if (e[6]) steps.push({ type: 'choice', label: 'Name:', q: e[1].charAt(0).toUpperCase() + e[1].slice(1) + ' → ' + e[2] + '. What is this phase change called?', cols: 2,
      opts: C.opts(e[6], C.shuffle(NAMES.filter(function (n) { return n !== e[6]; })).slice(0, 3).map(function (n) { return { h: n, fb: n + ' is ' + { Melting: 'solid → liquid', Freezing: 'liquid → solid', 'Vaporization (boiling)': 'liquid → gas', Condensation: 'gas → liquid', Sublimation: 'solid → gas', Deposition: 'gas → solid' }[n] + '.' }; })),
      hint: 'solid→liquid melting · liquid→solid freezing · liquid→gas vaporization · gas→liquid condensation · solid→gas sublimation · gas→solid deposition', why: '<b>' + e[6] + '</b>' });
    steps.push({ type: 'choice', label: 'Energy:', q: 'Is energy taken in or given off?', cols: 1,
      opts: C.opts(e[5] ? 'Taken in (endothermic)' : 'Given off (exothermic)', [{ h: e[5] ? 'Given off (exothermic)' : 'Taken in (endothermic)', fb: e[5] ? 'To speed particles up or pull them apart, you have to ADD energy.' : 'Slowing down or coming together RELEASES energy.' }]),
      hint: 'Warming, melting, boiling, sublimation: energy in. Cooling, freezing, condensing, deposition: energy out.', why: e[5] ? '<b>Taken in</b>: endothermic.' : '<b>Given off</b>: exothermic.' });
    var CAP2 = { solid: 'solid', liquid: 'liquid', gas: 'gas' };
    var hotA = e[3] === 'down', hotB = e[3] === 'up';
    return {
      intro: '<p class="given-line">' + e[0] + '</p>',
      steps: steps,
      done: (e[7] ? '<div class="art center">' + miniCurve(e[7], e[8]) + '</div>' : '') + row(pbox(e[1], 'Before: ' + CAP2[e[1]] + (e[3] !== 'same' ? (hotA ? ', faster' : ', slower') : '')) + arrow(e[5]) + pbox(e[2], 'After: ' + CAP2[e[2]] + (e[3] !== 'same' ? (hotB ? ', faster' : ', slower') : ''), hotB), 1) +
        '<div class="final">KE ' + { up: '↑', down: '↓', same: 'same' }[e[3]] + ' · PE ' + { up: '↑', down: '↓', same: 'same' }[e[4]] + (e[6] ? ' · ' + e[6] : '') + '</div><p class="labnote">Temperature changing = kinetic energy changing (sloped part). Phase changing = potential energy changing (flat part), and the temperature stays the same.</p>'
    };
  }

  /* ---------- evaporation vs boiling ---------- */
  var EV = [
    ['A puddle on the sidewalk dries up on a cool day.', 0, ''],
    ['A pot of water bubbles hard on the stove at 100 °C.', 1, ''],
    ['Sweat dries on your skin and you feel cooler.', 0, 'sweat'],
    ['Bubbles of water vapor form at the bottom of a kettle and rise to the top.', 1, ''],
    ['Wet clothes on a line dry out overnight.', 0, ''],
    ['High on a mountain, water bubbles at only about 90 °C.', 1, 'mountain'],
    ['A glass of water left on the table slowly goes down over a week.', 0, '']];
  function evapPic(boil) {
    var W = 200, H = 150, D = boil ? 6 : 4, h = '<rect x="10" y="10" width="180" height="130" rx="10" fill="#151833" stroke="#5d6390" stroke-width="2.5"/><line x1="12" y1="66" x2="188" y2="66" stroke="#7dd3fc" stroke-dasharray="3 3"/>', i, r;
    for (r = 0; r < 4; r++) for (i = 0; i < 9; i++) h += p(24 + i * 19 + (r % 2) * 8, 128 - r * 16, 'w', '18,182,74,132', 9);
    if (boil) {
      for (i = 0; i < 4; i++) {
        var bx = 40 + i * 40, b0 = i * 0.9;
        h += '<circle cx="' + bx + '" r="3" fill="none" stroke="#e0f2fe" stroke-width="2" cy="130" opacity="0">' + an('cy', [130, 130, 70, 70], [0, b0, b0 + 1.8, D], D) + an('r', [3, 3, 11, 11], [0, b0, b0 + 1.8, D], D) + an('opacity', [0, 0, 1, 1, 0, 0], [0, b0, b0 + 0.05, b0 + 1.75, b0 + 1.8, D], D) + '</circle>';
        h += '<circle cx="' + bx + '" r="5" fill="#4ab0f5" opacity="0" cy="66">' + an('cy', [66, 66, 18, 18], [0, b0 + 1.8, b0 + 2.6, D], D) + an('opacity', [0, 0, 1, 0, 0], [0, b0 + 1.8, b0 + 1.85, b0 + 2.6, D], D) + '</circle>';
      }
      h += '<text x="100" y="32" text-anchor="middle" font-size="11" font-weight="800" fill="#f5c537"' + TX + '>bubbles all through it</text>';
    } else {
      for (i = 0; i < 2; i++) {
        var ex = 60 + i * 80, e0 = 0.6 + i * 1.6;
        h += '<circle cx="' + ex + '" r="6" fill="#4ab0f5" stroke="#f5c537" stroke-width="2" opacity="0" cy="68">' + an('cy', [68, 68, 18, 18], [0, e0, e0 + 1.1, D], D) + an('opacity', [0, 0, 1, 1, 0, 0], [0, e0, e0 + 0.05, e0 + 0.9, e0 + 1.1, D], D) + '</circle>';
      }
      h += '<text x="100" y="32" text-anchor="middle" font-size="11" font-weight="800" fill="#f5c537"' + TX + '>fast ones escape the top</text>';
    }
    return '<figure class="cylfig" style="margin:4px"><svg class="wander" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + (boil ? 'boiling' : 'evaporation') + '">' + h + '</svg><figcaption>' + (boil ? 'Boiling' : 'Evaporation') + '</figcaption></figure>';
  }
  function evapProb() {
    var e = C.pick(EV), b = e[1] === 1, steps = [];
    steps.push({ type: 'choice', label: 'Which one:', q: 'Is this evaporation or boiling?', cols: 2, opts: C.opts(b ? 'Boiling' : 'Evaporation', [{ h: b ? 'Evaporation' : 'Boiling', fb: b ? 'Bubbles all through the liquid at its boiling point = boiling.' : 'No bubbles, and not at the boiling point: liquid slowly escapes from the top. That is evaporation.' }]),
      hint: 'Bubbles all through the liquid = boiling. Quietly drying up from the surface = evaporation.', why: '<b>' + (b ? 'Boiling' : 'Evaporation') + '</b>' });
    steps.push({ type: 'choice', label: 'Where:', q: 'Where in the liquid does ' + (b ? 'boiling' : 'evaporation') + ' happen?', cols: 1, opts: C.opts(b ? 'All through the liquid (bubbles form inside)' : 'Only at the surface (the top)', [{ h: b ? 'Only at the surface (the top)' : 'All through the liquid (bubbles form inside)', fb: b ? 'Boiling makes bubbles of gas INSIDE the liquid.' : 'Only particles at the top can escape when it evaporates. No bubbles.' }]),
      hint: 'Evaporation: surface only. Boiling: everywhere, with bubbles.', why: b ? '<b>All through the liquid.</b>' : '<b>Only at the surface.</b>' });
    if (e[2] === 'sweat') steps.push({ type: 'choice', label: 'Why cooler:', q: 'Why does evaporating sweat cool you down?', cols: 1, opts: C.opts('The fastest (hottest) particles escape, so the ones left behind are slower and cooler', [{ h: 'Sweat is cold water', fb: 'Sweat starts at body temperature. Think about WHICH particles leave.' }, { h: 'The slowest particles escape first', fb: 'Only the FASTEST particles have enough energy to break free.' }]),
      hint: 'Only particles with a lot of kinetic energy can break free from the surface.', why: 'The <b>fastest particles leave</b>, so the average kinetic energy (temperature) of what is left drops.' });
    else if (e[2] === 'mountain') steps.push({ type: 'choice', label: 'Why 90 °C:', q: 'Why does water boil below 100 °C on a mountain?', cols: 1, opts: C.opts('The air pressure is lower, so the water needs less energy to push out bubbles', [{ h: 'The water is colder up there', fb: 'It is still boiling. Think about the air pushing down on the water.' }, { h: 'There is less water', fb: 'The amount of water does not change its boiling point.' }]),
      hint: 'Water boils when its vapor can push back against the air pressing down on it.', why: '<b>Lower air pressure</b> = lower boiling point.' });
    else steps.push({ type: 'choice', label: 'Temperature:', q: 'At what temperature can ' + (b ? 'boiling' : 'evaporation') + ' happen?', cols: 1, opts: C.opts(b ? 'Only at the boiling point' : 'At any temperature, even below the boiling point', [{ h: b ? 'At any temperature, even below the boiling point' : 'Only at the boiling point', fb: b ? 'Bubbles of gas only form at the boiling point.' : 'Puddles dry up on cool days, far below 100 °C!' }]),
      hint: 'A puddle dries on a cold day. A pot only bubbles at the boiling point.', why: b ? '<b>Only at the boiling point.</b>' : '<b>Any temperature.</b>' });
    return {
      intro: '<p class="given-line">' + e[0] + '</p>',
      steps: steps,
      done: row(evapPic(0) + evapPic(1)) + '<div class="final">' + (b ? 'Boiling' : 'Evaporation') + '</div><p class="labnote">Both turn a liquid into a gas. Evaporation: only at the surface, any temperature. Boiling: bubbles all through the liquid, only at the boiling point.</p>'
    };
  }

  var MODE_KEY = 'aslcool-chem-states', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return stateProb('gas'); }, energyProb, evapProb];
  function pick(m) { return m === 'state' ? stateProb() : m === 'energy' ? energyProb() : evapProb(); }
  C.ACT_STATES = {
    id: 'states', title: 'States of Matter & Energy', icon: '🧊', unit: [2],
    blurb: 'Solids, liquids and gases up close, kinetic vs. potential energy, phase-change names, and evaporation vs. boiling.',
    top: '<div class="chips" id="smMode">' + [['mix', 'Mixed'], ['state', 'Solid, liquid or gas?'], ['energy', 'Kinetic & potential energy'], ['evap', 'Evaporation vs. boiling']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    makeMode: function (m) { var keep = mode; mode = m; try { return this.make(); } finally { mode = keep; } },
    make: function () { return pick(C.noteMode(mode === 'mix' ? C.pick(['state', 'energy', 'energy', 'evap']) : mode)); },
    mount: function (stage) {
      var b = stage.querySelector('#smMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_STATES.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: states of matter &amp; energy</summary><ul>' +
      '<li><b>Solid:</b> definite shape and volume; particles vibrate in place. <b>Liquid:</b> definite volume, takes the container’s shape; particles slide. <b>Gas:</b> fills the container; particles fly fast and far apart.</li>' +
      '<li><b>Amorphous solid</b> (glass, plastic, wax): no repeating pattern, softens slowly. <b>Crystalline</b> (ice, salt): a pattern, melts at one temperature.</li>' +
      '<li><b>Temperature</b> = the particles’ <b>average kinetic energy</b> (average speed). <b>Potential energy</b> = stored in attractions; changes only during a phase change (temperature stays the same).</li>' +
      '<li>Melting s→l · Freezing l→s · Vaporization l→g · Condensation g→l · Sublimation s→g · Deposition g→s. Melting, vaporization, sublimation take energy IN; the others give energy OFF.</li>' +
      '<li><b>Evaporation:</b> surface only, any temperature, cools what is left. <b>Boiling:</b> bubbles throughout, only at the boiling point (lower air pressure → lower boiling point).</li></ul></details>'
  };
  C._sm = { stateProb: stateProb, energyProb: energyProb, evapProb: evapProb };
})();

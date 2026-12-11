/* asl.cool/chem: Semester 1 Lab Review (2026-12-10, finals start 12/11). One real exam-style question from each of the
   14 Semester 1 hands-on labs (quick round: 7 of them). Each question has "🧪 Remember the lab" (the lab's everyday
   analogy, as a hint) and, after a miss, the explanation plus a link that opens that lab in a new tab. The end screen
   lists the labs to revisit. Heat questions follow the Calories / Joules setting (aslcool-chem-heatunit). */
(function () {
  'use strict';
  var C = window.Chem;
  function hu() { try { return localStorage.getItem('aslcool-chem-heatunit') || 'cal'; } catch (e) { return 'cal'; } }
  function r2(x) { return Math.round(x * 100) / 100; }
  function nf(x) { return String(r2(x)); }
  function opts(right, wrongs) { var seen = {}, out = [{ h: right, ok: true }]; seen[right] = 1; wrongs.forEach(function (w) { if (!seen[w]) { seen[w] = 1; out.push({ h: w, ok: false }); } }); return C.shuffle(out.slice(0, 4)); }
  var EL = function (s) { return C.ptBy[s]; };
  var NAME = function (s) { var e = EL(s); return e ? e.n.charAt(0).toUpperCase() + e.n.slice(1) : s; };
  var Q = {
    halllab: ['🏫', 'The Crowded Hallway', '🏫 Crowded Hallway: more students, faster students, or a narrower hallway means more bumps on the walls. Bumps = pressure.', function () {
      var s = C.pick([['A sealed can of air is heated.', 'up', 'The particles move faster, so they hit the walls harder and more often.'], ['More air is pumped into a tire. The size and temperature stay the same.', 'up', 'More particles in the same space means more hits on the walls.'],
        ['A sealed syringe is pulled out to twice its volume. The temperature stays the same.', 'down', 'The same particles spread out, so each part of the wall gets hit less often.'], ['A sealed bottle of air goes into the freezer.', 'down', 'Cold particles move slower, so they hit the walls less often and less hard.'],
        ['Some air is let out of a basketball. The size and temperature stay the same.', 'down', 'Fewer particles means fewer hits on the walls.']]);
      return { q: s[0] + ' What happens to the gas pressure?', o: opts(s[1] === 'up' ? '⬆️ It goes up' : '⬇️ It goes down', ['⬆️ It goes up', '⬇️ It goes down', '⏸️ It stays the same']), how: s[2] };
    }],
    gaslab: ['🎛️', 'Gas Lab: Try It Yourself', '🎛️ Gas Lab: squeeze the piston and the pressure goes up (inverse). Heat it and the volume goes up (direct). Always use kelvin: K = °C + 273.', function () {
      if (Math.random() < 0.5) {
        var b = C.pick([[100, 6.0, 2.0], [100, 3.0, 1.5], [200, 2.0, 4.0], [150, 4.0, 2.0], [120, 5.0, 2.5], [90, 2.0, 6.0]]), P2 = b[0] * b[1] / b[2];
        return { q: 'A gas is at ' + b[0] + ' kPa in a ' + b[1].toFixed(1) + ' L container. The volume changes to ' + b[2].toFixed(1) + ' L at the same temperature. What is the new pressure?', o: opts(nf(P2) + ' kPa', [nf(b[0] * b[2] / b[1]) + ' kPa', nf(b[0]) + ' kPa', nf(P2 * 2) + ' kPa']),
          how: 'Boyle’s law: P₁V₁ = P₂V₂. P₂ = ' + b[0] + ' × ' + b[1].toFixed(1) + ' ÷ ' + b[2].toFixed(1) + ' = <b>' + nf(P2) + ' kPa</b>. Smaller volume → higher pressure.' };
      }
      var c = C.pick([[3.0, 27, 327], [3.0, 27, 127], [2.0, 127, 327], [4.0, -73, 127], [6.0, 327, 27]]), K1 = c[1] + 273, K2 = c[2] + 273, V2 = c[0] * K2 / K1;
      return { q: 'A balloon holds ' + c[0].toFixed(1) + ' L of gas at ' + c[1] + ' °C. It’s moved to ' + c[2] + ' °C at the same pressure. What is the new volume?', o: opts(nf(V2) + ' L', [c[0] * c[2] / c[1] > 0 ? nf(c[0] * c[2] / c[1]) + ' L' : nf(V2 * 2) + ' L', nf(c[0] * K1 / K2) + ' L', nf(c[0]) + ' L']),
        how: 'Charles’s law with kelvin: ' + c[1] + ' °C = ' + K1 + ' K and ' + c[2] + ' °C = ' + K2 + ' K. V₂ = ' + c[0].toFixed(1) + ' × ' + K2 + ' ÷ ' + K1 + ' = <b>' + nf(V2) + ' L</b>.' };
    }],
    sinklab: ['🛟', 'Sink or Float', '🛟 Sink or Float: the water rises by the object’s volume. D = m ÷ V. More than 1.00 g/mL sinks in water; less floats.', function () {
      var dv = C.pick([5, 8, 10, 12, 20, 25]), D = C.pick([0.50, 0.80, 0.92, 1.20, 2.70, 7.90, 11.3]), m = Math.round(D * dv * 10) / 10, v1 = C.pick([20, 25, 30, 40, 50]), d = m / dv, s = d > 1 ? 'sinks' : 'floats', o = d > 1 ? 'floats' : 'sinks';
      return { q: 'An object has a mass of ' + m + ' g. Dropped into a graduated cylinder, the water rises from ' + v1 + ' mL to ' + (v1 + dv) + ' mL. What is its density, and does it sink or float in water?',
        o: opts(nf(d) + ' g/mL, ' + s, [nf(d) + ' g/mL, ' + o, nf(m / (v1 + dv)) + ' g/mL, ' + (m / (v1 + dv) > 1 ? 'sinks' : 'floats'), nf(dv / m) + ' g/mL, ' + (dv / m > 1 ? 'sinks' : 'floats')]),
        how: 'Volume = ' + (v1 + dv) + ' − ' + v1 + ' = ' + dv + ' mL. D = ' + m + ' ÷ ' + dv + ' = <b>' + nf(d) + ' g/mL</b>, which is ' + (d > 1 ? 'more' : 'less') + ' than water’s 1.00, so it <b>' + s + '</b>.' };
    }],
    heatlab: ['🔥', 'Heat It Yourself', '🔥 Heat It Yourself: on the heating curve, flat parts = changing state (the temperature stays put); sloped parts = warming up.', function () {
      var s = C.pick([
        ['On a heating curve, what happens to the temperature while ice is melting?', 'It stays the same', ['It rises steadily', 'It drops', 'It jumps to 100 °C'], 'During a phase change the energy goes into pulling particles apart (potential energy), so the temperature stays flat.'],
        ['For water, which flat part of the heating curve is longer?', 'Boiling (liquid → gas)', ['Melting (solid → liquid)', 'They’re the same length', 'Neither: there are no flat parts'], 'Boiling takes far more energy: the particles have to be pulled all the way apart into a gas.'],
        ['On a sloped part of the heating curve, what are the particles doing?', 'Moving faster (kinetic energy goes up)', ['Breaking apart into a new state', 'Slowing down', 'Staying exactly the same'], 'Sloped parts are where the temperature rises, and temperature measures the particles’ average kinetic energy (average speed).'],
        ['At sea level, the flat part where water boils is at what temperature?', '100 °C', ['0 °C', '50 °C', '212 °C'], 'Water melts at 0 °C and boils at 100 °C (212 °F, not °C).']]);
      return { q: s[0], o: opts(s[1], s[2]), how: s[3] };
    }],
    calorlab: ['🧫', 'Calorimeter Lab Bench', '🧫 Calorimeter: heat lost by the hot metal = heat gained by the water. q = m × c × ΔT.', function () {
      var cal = hu() === 'cal', c = cal ? 1.00 : 4.18, U = cal ? 'cal' : 'J', m = C.pick([50, 100, 150, 200, 250]), t1 = C.pick([20, 22, 25]), dT = C.pick([4, 5, 8, 10, 12]), q = m * c * dT;
      return { q: m + ' g of water in a foam cup warms from ' + t1 + ' °C to ' + (t1 + dT) + ' °C when a hot metal block is dropped in. How much heat did the water gain? (c of water = ' + c.toFixed(2) + ' ' + U + '/g·°C)',
        o: opts(nf(q) + ' ' + U, [nf(m * c * (t1 + dT)) + ' ' + U, nf(m * dT) === nf(q) ? nf(m * c * t1) + ' ' + U : nf(m * dT) + ' ' + U, nf(q / 2) + ' ' + U]),
        how: 'ΔT = ' + (t1 + dT) + ' − ' + t1 + ' = ' + dT + ' °C. q = ' + m + ' × ' + c.toFixed(2) + ' × ' + dT + ' = <b>' + nf(q) + ' ' + U + '</b>. The metal lost the same amount.' };
    }],
    bucketlab: ['🪣', 'Wide Bucket, Narrow Bucket', '🪣 Wide Bucket, Narrow Bucket: the same water rises higher in a narrow bucket. A low specific heat is a narrow bucket: the temperature shoots up.', function () {
      var cal = hu() === 'cal', M = [['water', 1.00, 4.18], ['sand', 0.20, 0.83], ['aluminum', 0.215, 0.897], ['iron', 0.108, 0.449], ['copper', 0.092, 0.385]], ab = C.shuffle(M).slice(0, 2), lo = ab[0][1] < ab[1][1] ? ab[0] : ab[1], U = cal ? 'cal' : 'J';
      var cs = function (x) { var v = cal ? x[1] : x[2], s = String(v); return (s.split('.')[1] || '').length < 2 ? v.toFixed(2) : s; }; var csu = function (x) { return cs(x) + ' ' + U + '/g·°C'; };
      return { q: '50 g of ' + ab[0][0] + ' (c = ' + csu(ab[0]) + ') and 50 g of ' + ab[1][0] + ' (c = ' + csu(ab[1]) + ') get the same amount of heat. Which one’s temperature goes up more?', o: opts('The ' + lo[0], ['The ' + (lo === ab[0] ? ab[1][0] : ab[0][0]), 'Both go up the same', 'Neither changes']),
        how: 'The <b>lower specific heat</b> (' + lo[0] + ') needs less heat per degree, so the same heat raises its temperature more. That’s why beach sand burns your feet while the ocean stays cool.' };
    }],
    calmlab: ['😌', 'Calm the Class', '😌 Calm the Class: protons are troublemakers, neutrons are calm buddies. Small classes need about 1 buddy per troublemaker; big classes need extra. Past 83 troublemakers, nothing can calm the class.', function () {
      var s = C.pick([['carbon-12', 6, 6, 0], ['carbon-14', 6, 8, 1], ['oxygen-16', 8, 8, 0], ['hydrogen-3', 1, 2, 1], ['uranium-238', 92, 146, 2], ['lead-206', 82, 124, 0], ['polonium-210', 84, 126, 2], ['nitrogen-14', 7, 7, 0], ['radium-226', 88, 138, 2]]);
      var A = ['Stable', 'Radioactive: too many neutrons for its size', 'Radioactive: too big (more than 83 protons)'];
      return { q: s[0].charAt(0).toUpperCase() + s[0].slice(1) + ' has ' + s[1] + ' protons and ' + s[2] + ' neutrons. Is it stable or radioactive?', o: opts(A[s[3]], A.filter(function (x, i) { return i !== s[3]; })),
        how: s[3] === 2 ? 'Every nucleus with more than 83 protons is radioactive, no matter how many neutrons it has.' : s[3] === 1 ? 'Small atoms are stable with about 1 neutron per proton. ' + s[2] + ' neutrons for ' + s[1] + ' proton' + (s[1] > 1 ? 's' : '') + ' is too many.' : s[1] < 21 ? 'Small atoms are stable with about 1 neutron per proton: ' + s[1] + ' and ' + s[2] + ' is right on the band.' : 'Big atoms need extra neutrons (about 1.5 per proton). ' + s[2] + ' neutrons for ' + s[1] + ' protons is on the band.' };
    }],
    halflab: ['🍬', 'Candy Half-Life Lab', '🍬 Candy Half-Life: each shake, about half the candies decay. Count the shakes: time ÷ half-life.', function () {
      var m = C.pick([80, 64, 96, 160, 200, 120]), hl = C.pick([[5, 'years'], [8, 'days'], [3, 'hours'], [10, 'minutes'], [2, 'days']]), n = C.pick([2, 3, 4]), left = m / Math.pow(2, n);
      return { q: 'A sample starts with ' + m + ' g of a radioactive isotope. Its half-life is ' + hl[0] + ' ' + hl[1] + '. How much is left after ' + (n * hl[0]) + ' ' + hl[1] + '?', o: opts(nf(left) + ' g', [nf(m / (2 * n)) + ' g', nf(m / Math.pow(2, n - 1)) + ' g', nf(m / Math.pow(2, n + 1)) + ' g']),
        how: (n * hl[0]) + ' ÷ ' + hl[0] + ' = ' + n + ' half-lives. Halve it ' + n + ' times: ' + m + Array.apply(null, Array(n)).map(function (x, i) { return ' → ' + nf(m / Math.pow(2, i + 1)); }).join('') + ' = <b>' + nf(left) + ' g</b>.' };
    }],
    chainlab: ['⛓️', 'Uranium Decay Chain', '⛓️ Uranium Decay Chain: alpha = lose 2 protons and 2 neutrons (mass − 4, atomic number − 2). Beta = a neutron turns into a proton (mass the same, atomic number + 1).', function () {
      var N = { 92: 'uranium', 90: 'thorium', 91: 'protactinium', 88: 'radium', 86: 'radon', 84: 'polonium', 82: 'lead', 83: 'bismuth', 81: 'thallium', 80: 'mercury', 89: 'actinium', 85: 'astatine', 87: 'francium' };
      var s = C.pick([[238, 92, 'a'], [234, 90, 'b'], [234, 91, 'b'], [234, 92, 'a'], [230, 90, 'a'], [226, 88, 'a'], [222, 86, 'a'], [218, 84, 'a'], [214, 82, 'b'], [214, 83, 'b'], [210, 84, 'a']]);
      var A = s[0], Z = s[1], al = s[2] === 'a', A2 = al ? A - 4 : A, Z2 = al ? Z - 2 : Z + 1, nm = function (a, z) { return (N[z] || '?') + '-' + a + ' (atomic number ' + z + ')'; };
      var w = [nm(A, Z + 1), nm(A - 4, Z - 2), nm(A - 2, Z - 2), nm(A, Z - 1)].filter(function (x) { return x !== nm(A2, Z2) && x.indexOf('?') < 0; });
      return { q: N[Z].charAt(0).toUpperCase() + N[Z].slice(1) + '-' + A + ' (atomic number ' + Z + ') gives off ' + (al ? 'an <b>alpha</b>' : 'a <b>beta</b>') + ' particle. What is left?', o: opts(nm(A2, Z2), w),
        how: (al ? 'Alpha: mass ' + A + ' − 4 = ' + A2 + ', atomic number ' + Z + ' − 2 = ' + Z2 : 'Beta: mass stays ' + A + ', atomic number ' + Z + ' + 1 = ' + Z2) + '. Atomic number ' + Z2 + ' is <b>' + N[Z2] + '</b>.' };
    }],
    gradelab: ['💯', 'Your Grade Average', '💯 Your Grade Average: tests count more than homework, so your grade leans toward your test score. Average atomic mass leans toward the most common isotope.', function () {
      var s = C.pick([['chlorine', 34.97, 75.78, 36.97], ['copper', 62.93, 69.15, 64.93], ['boron', 10.01, 19.9, 11.01], ['bromine', 78.92, 50.69, 80.92], ['gallium', 68.93, 60.11, 70.92], ['lithium', 6.02, 7.59, 7.02]]);
      var p2 = r2(100 - s[2]), avg = (s[1] * s[2] + s[3] * p2) / 100;
      return { q: s[0].charAt(0).toUpperCase() + s[0].slice(1) + ' has two isotopes: ' + s[1] + ' amu (' + s[2] + '%) and ' + s[3] + ' amu (' + p2 + '%). What is its average atomic mass?', o: opts(avg.toFixed(2) + ' amu', [((s[1] + s[3]) / 2).toFixed(2) + ' amu', ((s[1] * p2 + s[3] * s[2]) / 100).toFixed(2) + ' amu', (s[1] * s[2] / 100 + s[3]).toFixed(2) + ' amu']),
        how: '(' + s[1] + ' × ' + (s[2] / 100).toFixed(4).replace(/0+$/, '') + ') + (' + s[3] + ' × ' + (p2 / 100).toFixed(4).replace(/0+$/, '') + ') = <b>' + avg.toFixed(2) + ' amu</b>. It leans toward the more common isotope.' };
    }],
    garagelab: ['🅿️', 'Parking Garage', '🅿️ Parking Garage: fill the lowest level first: 2 spots on level 1, 8 on level 2, 8 on level 3, then level 4.', function () {
      var z = 3 + Math.floor(Math.random() * 18), e = C.PT[z - 1], L = [], left = z;
      [2, 8, 8, 2].forEach(function (cap) { if (left > 0) { L.push(Math.min(cap, left)); left -= Math.min(cap, left); } });
      var str = function (a) { return a.join(', '); }, w1 = z <= 8 ? [z] : [8, z - 8], w2 = [2, z - 2], w3 = L.slice().reverse();
      if (Math.random() < 0.5) return { q: NAME(e.s) + ' has ' + z + ' electrons. How many are on each level, from the inside out?', o: opts(str(L), [str(w1), str(w2), str(w3), str(L.length > 1 ? [L[0] + 1].concat(L.slice(1, -1), [L[L.length - 1] - 1]) : [z, 0])]),
        how: 'Fill from the inside: level 1 holds 2, level 2 holds 8, level 3 holds 8. ' + z + ' electrons → <b>' + str(L) + '</b>.' };
      var v = L[L.length - 1];
      return { q: NAME(e.s) + ' has ' + z + ' electrons. How many <b>valence electrons</b> (on the outer level) does it have?', o: opts(String(v), [String(z), String(8 - v || 1), String(L.length)]), how: 'Levels: ' + str(L) + '. The outer level has <b>' + v + '</b>.' };
    }],
    ionlab: ['🧲', 'Electron Lab', '🧲 Electron Lab: metals lose their few valence electrons (+ ion); nonmetals gain enough to reach 8 (− ion).', function () {
      var s = C.pick([['Na', 1], ['K', 1], ['Li', 1], ['Mg', 2], ['Ca', 2], ['Al', 3], ['N', -3], ['P', -3], ['O', -2], ['S', -2], ['F', -1], ['Cl', -1], ['Br', -1]]), ch = function (c) { return (Math.abs(c) > 1 ? Math.abs(c) : '') + (c > 0 ? '+' : '−'); };
      var all = [1, 2, 3, -1, -2, -3].filter(function (c) { return c !== s[1]; }), near = C.shuffle(all.filter(function (c) { return Math.abs(c) === Math.abs(s[1]) || Math.sign(c) === Math.sign(s[1]); }));
      return { q: 'What ion does <b>' + NAME(s[0]) + '</b> (' + s[0] + ') usually make?', o: opts(s[0] + '<sup>' + ch(s[1]) + '</sup>', near.slice(0, 3).map(function (c) { return s[0] + '<sup>' + ch(c) + '</sup>'; })),
        how: s[1] > 0 ? NAME(s[0]) + ' is a metal with ' + s[1] + ' valence electron' + (s[1] > 1 ? 's' : '') + '. It loses ' + (s[1] > 1 ? 'them' : 'it') + ': <b>' + s[0] + '<sup>' + ch(s[1]) + '</sup></b>.' : NAME(s[0]) + ' has ' + (8 + s[1]) + ' valence electrons. It gains ' + (-s[1]) + ' to reach 8: <b>' + s[0] + '<sup>' + ch(s[1]) + '</sup></b>.' };
    }],
    sweeplab: ['🌈', 'Trend Sweep', '🌈 Trend Sweep: across a row (left → right), atoms shrink and hold electrons tighter. Down a column, atoms grow and hold electrons looser.', function () {
      var rows = [['Li', 'Be', 'B', 'C', 'N', 'O', 'F'], ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl'], ['K', 'Ca', 'Ga', 'Ge', 'As', 'Se', 'Br']], a, b, same;
      if (Math.random() < 0.5) { var r = C.pick(rows), i = Math.floor(Math.random() * 7), j; do { j = Math.floor(Math.random() * 7); } while (j === i); a = r[Math.min(i, j)]; b = r[Math.max(i, j)]; same = 'row'; }
      else { var col = Math.floor(Math.random() * 7), x = C.shuffle([0, 1, 2]).slice(0, 2).sort(); a = rows[x[0]][col]; b = rows[x[1]][col]; same = 'col'; }
      /* a is left (row) or higher up (column) */
      var t = C.pick(['radius', 'en', 'ie']), big;
      /* pairs where real data break the textbook trend: never ask these */
      var BAD = { ie: ['BeB', 'NO', 'MgAl', 'PS', 'CaGa', 'AsSe', 'AlGa'], en: ['AlGa', 'SiGe'], radius: ['AlGa'] };
      if (BAD[t].indexOf(a + b) >= 0) return Q.sweeplab[3]();
      if (t === 'radius') big = same === 'row' ? a : b; else big = same === 'row' ? b : a;
      var lab = { radius: 'the larger atom', en: 'the higher electronegativity', ie: 'the higher ionization energy' }[t];
      return { q: 'Which has ' + lab + ': <b>' + NAME(a) + '</b> (' + a + ') or <b>' + NAME(b) + '</b> (' + b + ')?', o: opts(NAME(big) + ' (' + big + ')', [NAME(big === a ? b : a) + ' (' + (big === a ? b : a) + ')', 'They’re the same']),
        how: (same === 'row' ? a + ' and ' + b + ' are in the same row; ' + b + ' is farther right, with more protons pulling on the same levels.' : a + ' and ' + b + ' are in the same column; ' + b + ' is lower down, with more levels.') + ' So <b>' + big + '</b> has ' + lab + '.' };
    }],
    benchlab: ['🔦', 'Test Bench', '🔦 Test Bench: shiny + bends + bright bulb = metal. Dull + shatters + no light = nonmetal. Shiny but brittle + dim bulb = metalloid.', function () {
      var s = C.pick([['shiny, flattens when hit with a hammer, and lights the bulb brightly', 0], ['dull, shatters when hit, and does not light the bulb', 1], ['shiny, shatters when hit, and lights the bulb only dimly', 2], ['a yellow, crumbly solid that does not conduct electricity', 1], ['shiny, can be pulled into thin wires, and conducts heat and electricity well', 0], ['used in computer chips because it conducts electricity only a little (a semiconductor)', 2]]);
      var A = ['Metal', 'Nonmetal', 'Metalloid'];
      return { q: 'A mystery element is ' + s[0] + '. What is it?', o: opts(A[s[1]], A.filter(function (x, i) { return i !== s[1]; })), how: ['Shiny, malleable and a good conductor: a <b>metal</b> (left of the staircase).', 'Dull, brittle and not a conductor: a <b>nonmetal</b> (right of the staircase).', 'Some of each, and a semiconductor: a <b>metalloid</b> (along the staircase).'][s[1]] };
    }]
  };
  var ORDER = ['halllab', 'gaslab', 'sinklab', 'heatlab', 'calorlab', 'bucketlab', 'calmlab', 'halflab', 'chainlab', 'gradelab', 'garagelab', 'ionlab', 'sweeplab', 'benchlab'];
  /* Your Grade Average (average atomic mass) is Chem Accel only (2026-12-10): Prep students skip its question */
  function order() { return (C.track && C.track() === 'prep' ? ORDER.filter(function (x) { return x !== 'gradelab'; }) : ORDER).filter(function (x) { return C.actOpen(x); }); } /* 2026-12-11: labs in closed units are skipped */
  var CSS = '<style>.lr .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:12px;margin-top:10px;font-size:17px}.lr .choices{display:flex;flex-direction:column;gap:8px;margin-top:10px}.lr .choices .btn{text-align:left;justify-content:flex-start}' +
    '.lr .from{display:inline-block;background:#252a55;border-radius:999px;padding:3px 10px;font-size:13.5px;color:#cbd5e1;margin-bottom:6px}.lr .prog{font-size:14px;color:#a4aaca;margin:6px 0}.lr .sfb{margin-top:8px;font-size:15.5px}.lr .hintb{margin-top:8px;font-size:15px;background:#252a55;border-radius:8px;padding:8px}' +
    '.lr .bar{height:8px;background:#252a55;border-radius:4px;overflow:hidden}.lr .bar i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#f5c537)}.lr .pick{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}.lr .revisit a{display:block;margin-top:6px}' +
    '.lr .big{font-size:42px;font-weight:900;text-align:center;color:#f5c537}</style>';
  C.LAB_REVIEW1 = {
    id: 'labreview', title: 'Semester 1 Lab Review', icon: '🧪',
    blurb: 'One real final-exam question from each Semester 1 hands-on lab. Stuck? Tap 🧪 Remember the lab for the everyday version. Miss one? Open that lab and play it again.',
    page: function (stage) {
      var R = null;
      stage.innerHTML = CSS + '<div class="card lr"><div class="levelhead"><a class="back" href="#/">↩ All Units</a><h2>🧪 Semester 1 Lab Review</h2><span class="blurb">' + this.blurb + '</span></div><div id="lrB"></div></div>';
      var B = stage.querySelector('#lrB');
      function start() {
        if (!order().length) { B.innerHTML = '<div class="qbox">' + C.NONE_OPEN + '</div>'; return; }
        B.innerHTML = '<div class="qbox">Pick a round. Every question comes from one of your Semester 1 labs, from the Crowded Hallway to the Test Bench.<div class="pick"><button class="btn primary" data-n="7">⚡ Quick round (7 questions)</button><button class="btn" data-n="all">🏁 Full round (' + order().length + ' questions, one from every lab)</button></div></div>';
        B.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { var n = +b.dataset.n || 0, O = order(); R = { list: !n ? O.slice() : C.shuffle(O).slice(0, n), i: 0, right: 0, missed: [] }; if (n) R.list.sort(function (x, y) { return O.indexOf(x) - O.indexOf(y); }); ask(); }; });
      }
      function ask() {
        C.qMark(); var id = R.list[R.i], L = Q[id], it = L[3](), tried = false, qt = C.qGot(); /* qt: the written question picked (per-question switch, 2026-12-11) */
        B.innerHTML = '<div class="prog">Question ' + (R.i + 1) + ' of ' + R.list.length + ' · ' + R.right + ' right on the first try</div><div class="bar"><i style="width:' + (R.i / R.list.length * 100).toFixed(1) + '%"></i></div>' +
          '<div class="qbox"><span class="from">' + L[0] + ' From the lab: ' + L[1] + '</span><div>' + it.q + '</div>' + (qt ? C.qBtn(qt, 'Lab review: ' + L[1]) : '') + '<div class="choices">' + it.o.map(function (o, k) { return '<button class="btn" data-i="' + k + '">' + o.h + '</button>'; }).join('') + '</div>' +
          '<div class="actions"><button class="btn showhow" id="lrH">🧪 Remember the lab</button></div><div class="hintb" id="lrHb" hidden></div><div class="sfb" id="lrF"></div></div>';
        B.querySelector('#lrH').onclick = function () { var h = B.querySelector('#lrHb'); h.hidden = false; h.innerHTML = L[2]; };
        B.querySelectorAll('[data-i]').forEach(function (b) {
          b.onclick = function () {
            var F = B.querySelector('#lrF');
            if (it.o[+b.dataset.i].ok) {
              if (!tried) R.right++; else if (R.missed.indexOf(id) < 0) R.missed.push(id);
              B.querySelectorAll('[data-i]').forEach(function (x) { x.disabled = true; }); b.style.outline = '3px solid #22c55e';
              F.innerHTML = (tried ? '✅ Got it. ' : '✅ Right! ') + it.how + '<div class="actions"><button class="btn primary" id="lrN">' + (R.i + 1 < R.list.length ? 'Next question →' : 'See my results →') + '</button></div>';
              F.querySelector('#lrN').onclick = function () { R.i++; if (R.i < R.list.length) ask(); else end(); };
              if (R.i + 1 < R.list.length) F.querySelector('#lrN').focus();
            } else {
              tried = true; b.disabled = true; b.style.opacity = .45;
              F.innerHTML = '❌ Not quite. ' + it.how + ' <a href="#/' + id + '" target="_blank" rel="noopener">Open the ' + L[1] + ' lab ↗</a>';
            }
          };
        });
      }
      function end() {
        var n = R.list.length, pct = Math.round(R.right / n * 100); if (pct >= 80) C.confetti();
        var miss = R.missed.map(function (id) { return '<a class="btn" href="#/' + id + '" target="_blank" rel="noopener">' + Q[id][0] + ' ' + Q[id][1] + ' ↗</a>'; }).join('');
        B.innerHTML = '<div class="qbox"><div class="big">' + R.right + ' / ' + n + '</div><div style="text-align:center">right on the first try' + (pct >= 80 ? ' 🎉 Nice work!' : '') + '</div>' +
          (miss ? '<div style="margin-top:10px"><b>Labs to play again:</b> these are the ones you missed. Each opens in a new tab.</div><div class="revisit">' + miss + '</div>' : '<div style="margin-top:10px;text-align:center">No misses. You’re ready for the lab questions on the final!</div>') +
          '<div class="actions" style="justify-content:center"><button class="btn primary" id="lrA">Play another round</button><a class="btn" href="#/review">🎯 Semester 1 Final Review</a></div></div>';
        B.querySelector('#lrA').onclick = start;
      }
      start();
    }
  };
  C._lr = { Q: Q, ORDER: ORDER, order: order };
})();

/* asl.cool/chem: Physical or Chemical? (Chem Prep Unit 1: physical and chemical changes and properties).
   Three kinds of problems: an everyday change, a property, and a before/after particle drawing. */
(function () {
  'use strict';
  var C = window.Chem;
  /* [what happens, 'p' or 'c', clue key, why] */
  var CHANGES = [
    ['Ice melts into water', 'p', 'state', 'It is still H₂O. Only the state changed, from solid to liquid.'],
    ['Water boils into steam', 'p', 'state', 'Steam is still H₂O, just spread out as a gas.'],
    ['Sugar dissolves in tea', 'p', 'mix', 'The sugar is still sugar. If the water evaporated, you would get the sugar back.'],
    ['Paper is cut into pieces', 'p', 'shape', 'Every piece is still paper. Only the size and shape changed.'],
    ['A glass bottle shatters', 'p', 'shape', 'The pieces are still glass.'],
    ['Butter melts in a pan', 'p', 'state', 'Melted butter is still butter. It turns solid again in the fridge.'],
    ['Salt water evaporates and leaves salt behind', 'p', 'state', 'The water became a gas and the salt was left. Both are the same substances as before.'],
    ['An aluminum can is crushed', 'p', 'shape', 'It is still aluminum, just a different shape.'],
    ['Dry ice turns straight into a gas', 'p', 'state', 'Solid CO₂ becomes CO₂ gas (sublimation). Still CO₂.'],
    ['Water freezes into ice cubes', 'p', 'state', 'Ice is still H₂O.'],
    ['Dew forms on the grass in the morning', 'p', 'state', 'Water vapor in the air condenses into liquid water. Still H₂O.'],
    ['Sand and iron filings are stirred together', 'p', 'mix', 'You could pull the iron back out with a magnet. Nothing new was made.'],
    ['A rubber band is stretched', 'p', 'shape', 'It is still rubber and goes back to its shape.'],
    ['Wood burns in a campfire', 'c', 'light', 'Burning makes new substances: ash, smoke, carbon dioxide and water. You can’t turn ash back into wood.'],
    ['An iron nail rusts', 'c', 'color', 'Iron reacts with oxygen and water to make rust (iron oxide), a new substance.'],
    ['Baking soda and vinegar fizz', 'c', 'gas', 'The bubbles are carbon dioxide gas, a new substance made by the reaction.'],
    ['Bread is toasted', 'c', 'color', 'The sugars and starches break down into new brown substances (and a new smell).'],
    ['An egg is fried', 'c', 'color', 'The proteins change into new substances. You can’t un-fry an egg.'],
    ['Milk goes sour', 'c', 'smell', 'Bacteria change the sugar in milk into acid, a new substance. That’s the sour smell.'],
    ['Fireworks explode', 'c', 'light', 'The chemicals react and give off light, heat and gas.'],
    ['A copper statue slowly turns green', 'c', 'color', 'Copper reacts with the air to make a new green coating (patina).'],
    ['A cake bakes in the oven', 'c', 'gas', 'Baking powder makes CO₂ gas, and heat changes the batter into new substances.'],
    ['Two clear liquids are mixed and a cloudy solid appears', 'c', 'solid', 'A new solid (a precipitate) formed from two solutions.'],
    ['A cut apple turns brown', 'c', 'color', 'The apple reacts with oxygen in the air to make new brown substances.'],
    ['A glow stick is bent and lights up', 'c', 'light', 'Two chemicals inside mix and react, giving off light.'],
    ['Gasoline burns in a car engine', 'c', 'light', 'Gasoline reacts with oxygen to make carbon dioxide and water, giving off heat.'],
    ['A silver spoon tarnishes (turns dark)', 'c', 'color', 'Silver reacts with sulfur in the air to make silver sulfide, a new dark substance.'],
    ['An antacid tablet fizzes in water', 'c', 'gas', 'The tablet reacts with water and makes carbon dioxide gas.']
  ];
  var CLUE = { state: 'It changed state (solid, liquid, gas)', shape: 'It changed shape or size', mix: 'It was mixed or dissolved',
    gas: 'Gas bubbles were made', color: 'An unexpected color change', light: 'Light or heat was given off', solid: 'A solid formed from two liquids (precipitate)', smell: 'A new smell' };
  var PHYS_CLUES = ['state', 'shape', 'mix'], CHEM_CLUES = ['gas', 'color', 'light', 'solid', 'smell'];
  /* clues that are ALSO true for a change: never offer these as wrong answers */
  var ALSO = { 'Water boils into steam': ['gas'], 'Dry ice turns straight into a gas': ['gas'],
    'Wood burns in a campfire': ['shape', 'color', 'smell', 'gas', 'state'], 'Baking soda and vinegar fizz': ['mix'], 'Bread is toasted': ['smell'],
    'An egg is fried': ['smell', 'state', 'shape'], 'Milk goes sour': ['solid', 'state'], 'Fireworks explode': ['color', 'gas', 'smell', 'shape'],
    'A cake bakes in the oven': ['color', 'smell', 'shape', 'mix', 'state'], 'Two clear liquids are mixed and a cloudy solid appears': ['mix', 'color', 'state'],
    'A glow stick is bent and lights up': ['color', 'shape', 'mix'], 'Gasoline burns in a car engine': ['gas', 'state', 'smell'], 'An antacid tablet fizzes in water': ['mix', 'shape'] };
  /* [property, 'p' or 'c', why] */
  var PROPS = [
    ['Copper conducts electricity.', 'p', 'You can test it with a circuit and it is still copper.'],
    ['Gold is shiny.', 'p', 'You can see it just by looking.'],
    ['Iron is attracted to a magnet.', 'p', 'Testing with a magnet doesn’t change the iron.'],
    ['Water boils at 100 °C.', 'p', 'Boiling point is physical: steam is still water.'],
    ['Aluminum can be hammered into thin sheets.', 'p', 'Malleability is physical: hammered aluminum is still aluminum.'],
    ['Salt dissolves in water.', 'p', 'Solubility is physical: the salt is still there (taste it, or evaporate the water).'],
    ['Mercury is a liquid at room temperature.', 'p', 'State is physical.'],
    ['Diamond is very hard.', 'p', 'Hardness is physical: you test it by scratching.'],
    ['The density of lead is 11.3 g/cm³.', 'p', 'Density is mass ÷ volume. Measuring it doesn’t change the lead.'],
    ['Sulfur is yellow.', 'p', 'Color is physical: you just look.'],
    ['Copper can be pulled into thin wires.', 'p', 'Ductility is physical.'],
    ['Ice melts at 0 °C.', 'p', 'Melting point is physical.'],
    ['Wood is flammable.', 'c', 'Flammable means it CAN burn, which makes new substances.'],
    ['Iron rusts when it gets wet.', 'c', 'It describes how iron reacts to become something new (rust).'],
    ['Sodium reacts violently with water.', 'c', 'It describes a reaction that makes new substances.'],
    ['Gold does not react with air.', 'c', 'Reactivity (even NOT reacting) is a chemical property.'],
    ['Baking soda reacts with vinegar.', 'c', 'It describes a reaction.'],
    ['Hydrogen gas can explode.', 'c', 'Exploding is a reaction that makes water.'],
    ['Silver tarnishes in air.', 'c', 'Tarnishing is a reaction that makes a new substance.'],
    ['Magnesium burns with a bright white light.', 'c', 'Burning is a reaction.'],
    ['Helium does not react with anything.', 'c', 'How something reacts (or doesn’t) is a chemical property.'],
    ['Gasoline is flammable.', 'c', 'It can burn and become new substances.'],
    ['Zinc reacts with acid to make hydrogen gas.', 'c', 'It describes a reaction.']
  ];
  /* before / after particle pictures. phys: same molecules, new arrangement. chem: atoms regroup into new molecules */
  var PICS = [
    { k: 'p', t: 'Water freezes', before: [{ f: 'H2O', n: 9 }], after: [{ f: 'H2O', n: 9, grid: 3 }], why: 'The same H₂O molecules are there before and after. They just lined up into a solid.' },
    { k: 'p', t: 'Water boils', before: [{ f: 'H2O', n: 9, grid: 3 }], after: [{ f: 'H2O', n: 9 }], why: 'The same H₂O molecules, now spread apart as a gas.' },
    { k: 'p', t: 'Oxygen gas is cooled into a liquid', before: [{ f: 'O2', n: 8 }], after: [{ f: 'O2', n: 8, region: [0, 0.5, 1, 1] }], why: 'Still O₂ molecules, just closer together.' },
    { k: 'p', t: 'Two gases mix', before: [{ f: 'N2', n: 5, region: [0, 0, 0.42, 1] }, { f: 'O2', n: 5, region: [0.6, 0, 1, 1] }], after: [{ f: 'N2', n: 5 }, { f: 'O2', n: 5 }], why: 'The N₂ and O₂ molecules just spread out together. No new molecules.' },
    { k: 'c', t: 'Hydrogen burns', before: [{ f: 'H2', n: 4 }, { f: 'O2', n: 2 }], after: [{ f: 'H2O', n: 4 }], why: 'H₂ and O₂ molecules broke apart, and the atoms joined into new H₂O molecules.' },
    { k: 'c', t: 'Ammonia is made', before: [{ f: 'N2', n: 2 }, { f: 'H2', n: 6 }], after: [{ f: 'NH3', n: 4 }], why: 'N₂ and H₂ broke apart, and the atoms regrouped into NH₃, a new substance.' },
    { k: 'c', t: 'Methane burns', before: [{ f: 'CH4', n: 2 }, { f: 'O2', n: 4 }], after: [{ f: 'CO2', n: 2 }, { f: 'H2O', n: 4 }], why: 'CH₄ and O₂ became CO₂ and H₂O: new molecules.' },
    { k: 'c', t: 'Hydrogen and chlorine react', before: [{ f: 'H2', n: 3 }, { f: 'Cl2', n: 3 }], after: [{ f: 'HCl', n: 6 }], why: 'H₂ and Cl₂ regrouped into HCl molecules.' }
  ];
  var CHG = { p: 'Physical change', c: 'Chemical change' }, PRP = { p: 'Physical property', c: 'Chemical property' };
  /* an everyday change, acted out: the top shows its clue moving (melting and refreezing, pieces sliding apart and
     back, dissolving and coming back, or bubbles, a color change, a glow, a cloudy solid, a smell); the bottom shows the
     particles: in a physical change the same pairs just move, in a chemical change the atoms swap partners. 8 s loop. */
  function chgPic(k, clue) {
    var W = 320, H = 236, D = 8, h = '', cx = 160, phys = k === 'p';
    function kt(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function an(attr, vals, ts) { return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + ts.map(kt).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    function win(a1, b1) { return an('opacity', [0, 0, 1, 1, 0, 0], [0, a1, a1 + 0.2, b1 - 0.2, b1, D]); }
    var T = ' text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800"', beaker = '<path d="M118 34 V108 a6 6 0 0 0 6 6 H196 a6 6 0 0 0 6 -6 V34" fill="none" stroke="#cfd3ea" stroke-width="2.5"/>';
    var ts = [0, 0.4, 1.8, 2.6, 3.8, D];
    if (clue === 'state') {
      h += '<rect fill="#bfe3ff" stroke="#4ab0f5" stroke-width="2" rx="4" x="135" y="50" width="50" height="50">' + an('x', [135, 135, 115, 115, 135, 135], ts) + an('y', [50, 50, 90, 90, 50, 50], ts) + an('width', [50, 50, 90, 90, 50, 50], ts) + an('height', [50, 50, 10, 10, 50, 50], ts) + an('rx', [4, 4, 5, 5, 4, 4], ts) + '</rect>' +
        '<line x1="100" x2="220" y1="101" y2="101" stroke="#5d6390" stroke-width="2"/><text x="' + cx + '" y="24" font-size="11.5" fill="#a4aaca"' + T + '>solid → liquid → solid again</text>';
    } else if (clue === 'shape') {
      [[0, 0, -16, -12], [25, 0, 16, -14], [0, 25, -14, 14], [25, 25, 18, 12]].forEach(function (p) {
        h += '<rect x="' + (135 + p[0]) + '" y="' + (48 + p[1]) + '" width="25" height="25" fill="#e5e7eb" stroke="#14162b" stroke-width="1.5"><animateTransform attributeName="transform" type="translate" values="0 0;0 0;' + p[2] + ' ' + p[3] + ';' + p[2] + ' ' + p[3] + ';0 0;0 0" keyTimes="' + ts.map(kt).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/></rect>';
      });
      h += '<text x="' + cx + '" y="24" font-size="11.5" fill="#a4aaca"' + T + '>new shape, same stuff</text>';
    } else if (clue === 'mix') {
      h += beaker + '<rect x="120" y="58" width="80" height="54" fill="#4ab0f5" fill-opacity=".2"/>';
      for (var i = 0; i < 14; i++) { var hx, hy, gx = 140 + (i % 7) * 6, gy = 104 - Math.floor(i / 7) * 6, hx = Math.sin(i * 12.9898 + 3) * 43758.5453, hy = Math.sin(i * 78.233 + 1) * 43758.5453, sx = 126 + (hx - Math.floor(hx)) * 68, sy = 64 + (hy - Math.floor(hy)) * 42; h += '<circle r="2.6" fill="#f5c537" cx="' + gx + '" cy="' + gy + '">' + an('cx', [gx, gx, sx, sx, gx, gx], ts) + an('cy', [gy, gy, sy, sy, gy, gy], ts) + '</circle>'; }
      h += '<text x="' + cx + '" y="24" font-size="11.5" fill="#a4aaca"' + T + '>dissolves… and you can get it back</text>';
    } else if (clue === 'gas') {
      h += beaker + '<rect x="120" y="58" width="80" height="54" fill="#a3e635" fill-opacity=".18"/>';
      for (i = 0; i < 10; i++) { var bx = 128 + i * 7, b0 = 0.4 + i * 0.33; h += '<circle r="' + (2.5 + i % 3) + '" cx="' + bx + '" fill="none" stroke="#eef0fa" stroke-width="1.5" cy="108" opacity="0">' + an('cy', [108, 108, 58, 58], [0, b0, b0 + 1.4, D]) + an('opacity', [0, 0, 1, 0, 0], [0, b0, b0 + 0.1, b0 + 1.4, D]) + '</circle>'; }
      h += '<text x="' + cx + '" y="24" font-size="11.5" fill="#a4aaca"' + T + '>bubbles of a NEW gas</text>';
    } else if (clue === 'color') {
      h += '<rect x="130" y="46" width="60" height="56" rx="8" stroke="#14162b" stroke-width="2" fill="#cbd5e1">' + an('fill', ['#cbd5e1', '#cbd5e1', '#b45309', '#b45309'], [0, 0.4, 3.0, D]) + '</rect><text x="' + cx + '" y="24" font-size="11.5" fill="#a4aaca"' + T + '>an unexpected new color</text>';
    } else if (clue === 'light') {
      h += '<path d="M160 104 C138 96 142 70 152 58 C152 72 160 74 162 66 C168 80 182 90 160 104 Z" fill="#fb923c" stroke="#f5c537" stroke-width="2"><animateTransform attributeName="transform" type="scale" values="1 1;1 1.12;1 0.95;1 1.1;1 1" additive="sum" dur="0.6s" repeatCount="indefinite"/></path>';
      for (i = 0; i < 8; i++) { var a = i * Math.PI / 4, r0 = 34, r1 = 46; h += '<line x1="' + (cx + r0 * Math.cos(a)).toFixed(1) + '" y1="' + (80 + r0 * Math.sin(a)).toFixed(1) + '" x2="' + (cx + r1 * Math.cos(a)).toFixed(1) + '" y2="' + (80 + r1 * Math.sin(a)).toFixed(1) + '" stroke="#f5c537" stroke-width="2.5" stroke-linecap="round">' + an('opacity', [0.2, 1, 0.2], [0, 1, D]).replace('dur="' + D + 's"', 'dur="0.9s"').replace(/keyTimes="[^"]*"/, 'keyTimes="0;0.5;1"') + '</line>'; }
      h += '<text x="' + cx + '" y="24" font-size="11.5" fill="#a4aaca"' + T + '>light and heat given off</text>';
    } else if (clue === 'solid') {
      h += beaker + '<rect x="120" y="58" width="80" height="54" fill="#eef0fa" fill-opacity=".12"/>';
      for (i = 0; i < 16; i++) { var px = 126 + (i * 29 % 68), py0 = 64 + (i * 13 % 30), b1 = 0.6 + (i % 8) * 0.18; h += '<circle r="2.4" fill="#f8fafc" cx="' + px + '" cy="' + py0 + '" opacity="0">' + an('opacity', [0, 0, 1, 1], [0, b1, b1 + 0.3, D]) + an('cy', [py0, py0, py0, 108 - (i % 3) * 3, 108 - (i % 3) * 3], [0, b1, b1 + 0.4, b1 + 2.2, D]) + '</circle>'; }
      h += '<text x="' + cx + '" y="24" font-size="11.5" fill="#a4aaca"' + T + '>a cloudy solid forms</text>';
    } else {
      h += '<rect x="132" y="70" width="56" height="34" rx="6" fill="#f1f5f9" stroke="#14162b" stroke-width="2"/>';
      for (i = 0; i < 3; i++) { var sx0 = 146 + i * 14, s0 = 0.3 + i * 0.5; h += '<path d="M' + sx0 + ' 64 q-6 -8 0 -16 q6 -8 0 -16" fill="none" stroke="#a3e635" stroke-width="2.5" stroke-linecap="round" opacity="0">' + an('opacity', [0, 0, 1, 0, 0], [0, s0, s0 + 0.6, s0 + 1.8, D]) + '<animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -14;0 -14" keyTimes="' + [0, s0, s0 + 1.8, D].map(kt).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/></path>'; }
      h += '<text x="' + cx + '" y="24" font-size="11.5" fill="#a4aaca"' + T + '>a new smell</text>';
    }
    /* the particles: the same pairs move (physical), or the partners swap (chemical) */
    var y = 162, RA = '#f2668b', BL = '#4ab0f5', P = phys ? [[RA, 70, y, 214, y - 10], [BL, 84, y, 228, y - 10], [RA, 106, y, 236, y + 14], [BL, 120, y, 250, y + 14]]
      : [[RA, 70, y, 214, y - 10], [RA, 84, y, 214, y + 14], [BL, 106, y, 228, y - 10], [BL, 120, y, 228, y + 14]];
    h += '<text x="95" y="' + (y - 24) + '" font-size="11" fill="#a4aaca"' + T + '>before</text><text x="232" y="' + (y - 24) + '" font-size="11" fill="#a4aaca"' + T + '>after</text>' +
      '<path d="M146 ' + y + ' H186 M180 ' + (y - 5) + ' L187 ' + y + ' L180 ' + (y + 5) + '" fill="none" stroke="#a4aaca" stroke-width="2"/>';
    var mt = [0, 4.0, 5.2, D - 0.3, D];
    if (phys) {
      [[0, 1], [2, 3]].forEach(function (q) { var A = P[q[0]], B = P[q[1]]; h += '<line stroke="#eef0fa" stroke-width="3" x1="' + A[1] + '" y1="' + y + '" x2="' + B[1] + '" y2="' + y + '">' + an('x1', [A[1], A[1], A[3], A[3], A[1]], mt) + an('y1', [y, y, A[4], A[4], y], mt) + an('x2', [B[1], B[1], B[3], B[3], B[1]], mt) + an('y2', [y, y, B[4], B[4], y], mt) + '</line>'; });
    } else {
      h += '<g>' + an('opacity', [1, 1, 0, 0, 1], [0, 3.9, 4.1, D - 0.3, D]) + '<line x1="70" x2="84" y1="' + y + '" y2="' + y + '" stroke="#eef0fa" stroke-width="3"/><line x1="106" x2="120" y1="' + y + '" y2="' + y + '" stroke="#eef0fa" stroke-width="3"/></g>' +
        '<g opacity="0">' + win(5.2, D - 0.3) + '<line x1="214" y1="' + (y - 10) + '" x2="228" y2="' + (y - 10) + '" stroke="#eef0fa" stroke-width="3"/><line x1="214" y1="' + (y + 14) + '" x2="228" y2="' + (y + 14) + '" stroke="#eef0fa" stroke-width="3"/></g>';
    }
    P.forEach(function (p) { h += '<circle r="7" fill="' + p[0] + '" stroke="#14162b" stroke-width="1.5" cx="' + p[1] + '" cy="' + y + '">' + an('cx', [p[1], p[1], p[3], p[3], p[1]], mt) + an('cy', [y, y, p[4], p[4], y], mt) + '</circle>'; });
    var cap = phys ? 'Same particles, just moved: same substance' : 'Atoms swapped partners: a NEW substance';
    h += '<text x="' + cx + '" y="' + (H - 26) + '" font-size="12.5" fill="' + (phys ? '#3ecf8e' : '#f5c537') + '"' + T + ' opacity="0">' + win(5.3, D - 0.3) + cap + '</text>' +
      '<text x="' + cx + '" y="' + (H - 8) + '" font-size="13.5" fill="#eef0fa"' + T + ' opacity="0">' + win(5.6, D - 0.3) + (phys ? 'Physical change' : 'Chemical change') + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="' + (phys ? 'Physical' : 'Chemical') + ' change, acted out">' + h + '</svg></div>';
  }
  function changeProb(t) {
    var k = t[1], also = ALSO[t[0]] || [], ok = function (x) { return also.indexOf(x) < 0; };
    var clues = (k === 'p' ? PHYS_CLUES : CHEM_CLUES).filter(ok), other = (k === 'p' ? CHEM_CLUES : PHYS_CLUES).filter(ok);
    var wrongs = C.shuffle(other).slice(0, 2).map(function (x) { return { h: CLUE[x], fb: k === 'p' ? 'That would be a sign of a CHEMICAL change. Was anything new made here?' : 'That happens in physical changes. Look for a sign that something new was made.' }; })
      .concat(C.shuffle(clues.filter(function (x) { return x !== t[2]; })).slice(0, 1).map(function (x) { return { h: CLUE[x], fb: 'That’s the right kind of clue, but did it happen here?' }; }));
    return {
      intro: '<p class="given-line">What kind of change is this?</p><p class="big"><b>' + t[0] + '</b></p>',
      steps: [
        { type: 'choice', label: 'New substance?', q: 'After the change, is there a <b>new substance</b> with a different chemical makeup?', cols: 2,
          opts: C.opts(k === 'c' ? 'Yes, something new was made' : 'No, it is the same stuff', [{ h: k === 'c' ? 'No, it is the same stuff' : 'Yes, something new was made', fb: k === 'c' ? 'Could you get the original back easily? Is it still the same material?' : 'Is it still the same material, just in a different form?' }]),
          hint: 'Ask: is it still the same material? Melting, cutting and dissolving keep the same substance. Burning, rusting and cooking make new ones.', why: t[3] },
        { type: 'choice', label: 'Kind of change:', q: 'So is it a physical change or a chemical change?', cols: 2,
          opts: C.opts(CHG[k], [{ h: CHG[k === 'p' ? 'c' : 'p'], fb: 'Look at your answer above: was something new made?' }]),
          hint: 'New substance → chemical change. Same substance → physical change.', why: k === 'c' ? 'Something new was made → <b>chemical change</b>.' : 'Same substance → <b>physical change</b>.' },
        { type: 'choice', label: 'Clue:', q: 'Which clue tells you?', cols: 2, opts: C.opts(CLUE[t[2]], wrongs),
          hint: k === 'c' ? 'Signs of a chemical change: gas bubbles, a color change, light or heat, a solid forming from liquids, a new smell.' : 'Physical changes: change of state, shape or size, mixing or dissolving.',
          why: CLUE[t[2]] + '.' }
      ],
      done: '<div class="final">' + t[0] + ': ' + CHG[k] + '</div>' + chgPic(k, t[2])
    };
  }
  function propProb(t) {
    var k = t[1];
    return {
      intro: '<p class="given-line">Is this a physical or a chemical property?</p><p class="big"><b>' + t[0] + '</b></p>',
      steps: [
        { type: 'choice', label: 'Does it describe a reaction?', q: 'Does it describe how the substance <b>reacts</b> or <b>changes into something new</b> (or that it doesn’t)?', cols: 2,
          opts: C.opts(k === 'c' ? 'Yes, it is about reacting' : 'No, you can observe or measure it without changing it', [{ h: k === 'c' ? 'No, you can observe or measure it without changing it' : 'Yes, it is about reacting', fb: k === 'c' ? 'Words like burns, rusts, reacts, flammable and tarnishes are about reacting.' : 'Can you test this and still have the same substance afterward?' }]),
          hint: 'Physical properties: color, shine, hardness, density, melting and boiling point, conducts, magnetic, dissolves. Chemical properties: flammable, reacts with…, rusts, tarnishes, doesn’t react.', why: t[2] },
        { type: 'choice', label: 'Property:', q: 'So it is a…', cols: 2, opts: C.opts(PRP[k], [{ h: PRP[k === 'p' ? 'c' : 'p'], fb: 'Look at your answer above.' }]),
          hint: 'About reacting → chemical property. Observe or measure without changing it → physical property.', why: '<b>' + PRP[k] + '</b>.' }
      ],
      done: '<div class="final">' + PRP[k] + '</div>'
    };
  }
  /* the before picture TURNING INTO the after picture. Physical: whole molecules move and keep their shape.
     Chemical: the molecules break apart and the same atoms regroup into new molecules. 6 s loop. */
  function morph(p) {
    var W = 220, H = 150, D = 6, T = 'dur="' + D + 's" repeatCount="indefinite"', seed = 11;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    function offs(atoms) {
      var k = atoms.length, cnt = {}; atoms.forEach(function (e) { cnt[e] = (cnt[e] || 0) + 1; });
      if (k === 1) return [[atoms[0], 0, 0]];
      if (k === 2) return [[atoms[0], -8, 0], [atoms[1], 8, 0]];
      var mid = Object.keys(cnt).filter(function (e) { return e !== 'H'; }).sort(function (a, b) { return cnt[a] - cnt[b]; })[0] || atoms[0];
      var rest = atoms.slice(); rest.splice(rest.indexOf(mid), 1);
      return [[mid, 0, 0]].concat(rest.map(function (e, j) {
        var ang = mid === 'O' && rest.length === 2 ? (j ? 0.5 : -0.5) * 1.9 + Math.PI / 2 : Math.PI + j * Math.PI * 2 / rest.length;
        return [e, Math.cos(ang) * 15, Math.sin(ang) * 15];
      }));
    }
    function atomsOf(f) { var q = C.parseFormula(f), a = []; q.order.forEach(function (e) { for (var i = 0; i < q.atoms[e]; i++) a.push(e); }); return a; }
    function slots(g, n) {
      var out = [], i;
      if (g.grid) { var gc = g.grid, gr = Math.ceil(n / gc); for (i = 0; i < n; i++) out.push([W / 2 + (i % gc - (gc - 1) / 2) * 42, H - 26 - (gr - 1 - Math.floor(i / gc)) * 32]); return out; }
      var R = g.region || [0, 0, 1, 1], x0 = 22 + R[0] * (W - 44), x1 = 22 + R[2] * (W - 44), y0 = 34 + R[1] * (H - 52), y1 = 34 + R[3] * (H - 52);
      var cols = Math.max(1, Math.min(Math.floor((x1 - x0) / 34), Math.round(Math.sqrt(n * (x1 - x0) / Math.max(1, y1 - y0))))), rows = Math.ceil(n / cols);
      for (i = 0; i < n; i++) out.push([x0 + ((i % cols) + 0.5) * (x1 - x0) / cols + (rnd() - 0.5) * 6, y0 + (Math.floor(i / cols) + 0.5) * (y1 - y0) / rows + (rnd() - 0.5) * 6]);
      return out;
    }
    function layout(groups) {
      /* groups that share a space get their spots together, mixed, so they never land on top of each other */
      var mols = [], byKey = {};
      groups.forEach(function (g) { var key = g.grid ? 'grid' + g.grid : JSON.stringify(g.region || [0, 0, 1, 1]); (byKey[key] = byKey[key] || { g: g, list: [] }).list.push(g); });
      Object.keys(byKey).forEach(function (key) {
        var gs = byKey[key].list, n = gs.reduce(function (t, g) { return t + g.n; }, 0), sp = slots(byKey[key].g, n), order = [];
        gs.forEach(function (g) { for (var i = 0; i < g.n; i++) order.push(g); });
        if (!byKey[key].g.grid) for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
        order.forEach(function (g, i) { var o = offs(atomsOf(g.f)), s0 = sp[i]; mols.push({ f: g.f, x: s0[0], y: s0[1], atoms: o.map(function (q) { return { e: q[0], x: s0[0] + q[1], y: s0[1] + q[2] }; }) }); });
      });
      return mols;
    }
    var A = layout(p.before), B = layout(p.after), h = '';
    function ball(e) { var light = e === 'H' || e === 'Cl'; return '<circle r="' + (e === 'H' ? 6 : 8) + '" fill="' + C.col(e) + '" stroke="#0006"/>' + (e === 'H' ? '' : '<text y="3.5" text-anchor="middle" font-size="' + (e.length > 1 ? 7 : 9) + '" font-weight="800" fill="' + (light ? '#141833' : '#fff') + '">' + e + '</text>'); }
    function mv(a, b, mid) { var f = function (z) { return z[0].toFixed(1) + ' ' + z[1].toFixed(1); }; return '<animateTransform attributeName="transform" type="translate" values="' + f(a) + ';' + f(a) + (mid ? ';' + f(mid) : '') + ';' + f(b) + ';' + f(b) + '" keyTimes="0;.2' + (mid ? ';.38' : '') + ';.55;1" ' + T + '/>'; }
    if (p.k === 'p') {
      /* match molecules of the same formula, nearest-first by x */
      var used = {};
      A.forEach(function (m) {
        var best = -1, bd = 1e9; B.forEach(function (n, j) { if (used[j] || n.f !== m.f) return; var d = Math.abs(n.x - m.x) + Math.abs(n.y - m.y) * 0.5; if (d < bd) { bd = d; best = j; } });
        used[best] = 1; var n = B[best];
        h += '<g>' + m.atoms.map(function (t) { return '<g transform="translate(' + (t.x - m.x).toFixed(1) + ' ' + (t.y - m.y).toFixed(1) + ')">' + ball(t.e) + '</g>'; }).join('') + mv([m.x, m.y], [n.x, n.y]) + '</g>';
      });
    } else {
      var byE = function (L) { var o = {}; L.forEach(function (m) { m.atoms.forEach(function (t) { (o[t.e] = o[t.e] || []).push([t.x, t.y]); }); }); Object.keys(o).forEach(function (e) { o[e].sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); }); return o; };
      var a = byE(A), b = byE(B);
      Object.keys(a).forEach(function (e) { a[e].forEach(function (q, i) { var r = b[e][i], m = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2 + (i % 2 ? 9 : -9)]; h += '<g>' + ball(e) + mv(q, r, m) + '</g>'; }); });
    }
    var lab = '<text x="10" y="17" font-size="10" font-weight="800" fill="#a4aaca">before<animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;.2;.28;.97;1" ' + T + '/></text>' +
      '<text x="10" y="17" font-size="10" font-weight="800" fill="#3ecf8e" opacity="0">after: ' + (p.k === 'p' ? 'same molecules' : 'NEW molecules') + '<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.5;.56;.97;1" ' + T + '/></text>';
    return '<figure class="cylfig" style="margin:0"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%" role="img" aria-label="' + p.t + ', moving: ' + (p.k === 'p' ? 'the same molecules move' : 'the atoms regroup into new molecules') + '"><rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151833" stroke="#5d6390" stroke-width="2"/>' + h + lab + '</svg>' +
      '<figcaption style="max-width:230px">' + (p.k === 'p' ? 'Each molecule moves as one piece and keeps its shape: physical.' : 'The molecules come apart and the atoms join up differently: chemical.') + '</figcaption></figure>';
  }
  function picProb(p) {
    var art = '<div class="labrow"><div style="text-align:center"><b>Before</b><br>' + C.particleBox(p.before) + '</div><div style="font-size:34px;align-self:center">→</div><div style="text-align:center"><b>After</b><br>' + C.particleBox(p.after) + '</div></div>';
    var k = p.k;
    var count = function (gs) { var t = {}; gs.forEach(function (g) { var q = C.parseFormula(g.f); q.order.forEach(function (e) { t[e] = (t[e] || 0) + q.atoms[e] * g.n; }); }); return t; };
    var b = count(p.before), list = Object.keys(b).map(function (e) { return b[e] + ' ' + e; }).join(', ');
    return {
      intro: '<p class="given-line">' + p.t + '. Look at the particles before and after.</p><div class="art center">' + art + '</div>',
      steps: [
        { type: 'choice', label: 'Same molecules?', q: 'Are the <b>molecules after</b> the same kinds as the <b>molecules before</b>?', cols: 2,
          opts: C.opts(k === 'p' ? 'Yes, the same molecules, just moved' : 'No, there are new kinds of molecules', [{ h: k === 'p' ? 'No, there are new kinds of molecules' : 'Yes, the same molecules, just moved', fb: k === 'p' ? 'Compare one molecule before with one after. Same atoms stuck together the same way?' : 'Look at the colors stuck together. Are there combinations after that weren’t there before?' }]),
          hint: 'Compare whole molecules (the clusters). Moving apart or closer together = same molecules. Atoms regrouped into new clusters = new molecules.', why: p.why + '<div class="art center">' + morph(p) + '</div>' },
        { type: 'choice', label: 'Kind of change:', q: 'Physical or chemical change?', cols: 2, opts: C.opts(CHG[k], [{ h: CHG[k === 'p' ? 'c' : 'p'], fb: 'New molecules → chemical. Same molecules → physical.' }]),
          hint: 'New molecules → chemical change.', why: '<b>' + CHG[k] + '</b>.' },
        { type: 'choice', label: 'Atoms:', q: 'Count the atoms. Were any atoms created or destroyed?', cols: 1,
          opts: C.opts('No. The same atoms are there before and after', [{ h: 'Yes, some atoms disappeared', fb: 'Count each color before and after. Are the totals the same?' }, { h: 'Yes, new atoms appeared', fb: 'Count each color before and after.' }]),
          hint: 'Count each color of ball before, then after.', why: 'Before and after: ' + list + '. Atoms are never made or destroyed, only rearranged. That is the <b>law of conservation of mass</b>.' }
      ],
      done: '<div class="art center">' + morph(p) + '</div><div class="final">' + p.t + ': ' + CHG[k] + '</div>'
    };
  }
  var MODE_KEY = 'aslcool-chem-physchem', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return changeProb(CHANGES[14]); }, function () { return picProb(PICS[4]); }, function () { return propProb(PROPS[12]); }, function () { return changeProb(CHANGES[0]); }];
  C.ACT_PHYSCHEM = {
    id: 'physchem', title: 'Physical or Chemical?', icon: '🔥', unit: [5], blurb: 'Changes and properties: is something new made? Everyday examples and particle drawings.',
    top: '<div class="chips" id="pcMode">' + [['mix', 'Mixed'], ['chg', 'Changes'], ['prop', 'Properties'], ['pic', 'Particle drawings']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () {
      var m = mode === 'mix' ? C.pick(['chg', 'chg', 'prop', 'pic']) : mode;
      return C.tw(m === 'chg' ? changeProb(C.pick(CHANGES)) : m === 'prop' ? propProb(C.pick(PROPS)) : picProb(C.pick(PICS)), m);
    },
    mount: function (stage) {
      var b = stage.querySelector('#pcMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_PHYSCHEM.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: physical or chemical?</summary><ul>' +
      '<li><b>Physical change:</b> same substance, new look. Melting, freezing, boiling, condensing, cutting, crushing, bending, dissolving, mixing.</li>' +
      '<li><b>Chemical change:</b> a new substance is made. Signs: gas bubbles, unexpected color change, light or heat, a solid forming from two liquids (precipitate), a new smell.</li>' +
      '<li><b>Physical property:</b> you can observe or measure it without changing the substance: color, shine, hardness, density, melting and boiling point, conducts, magnetic, dissolves.</li>' +
      '<li><b>Chemical property:</b> how it reacts (or doesn’t): flammable, rusts, tarnishes, reacts with acid or water.</li>' +
      '<li>In a chemical change the atoms <b>rearrange</b>. None are made or destroyed (conservation of mass).</li></ul></details>'
  };
})();

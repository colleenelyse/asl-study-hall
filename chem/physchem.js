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
  function changeProb(t) {
    var k = t[1], clues = k === 'p' ? PHYS_CLUES : CHEM_CLUES, other = k === 'p' ? CHEM_CLUES : PHYS_CLUES;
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
      done: '<div class="final">' + t[0] + ': ' + CHG[k] + '</div>'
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
          hint: 'Compare whole molecules (the clusters). Moving apart or closer together = same molecules. Atoms regrouped into new clusters = new molecules.', why: p.why },
        { type: 'choice', label: 'Kind of change:', q: 'Physical or chemical change?', cols: 2, opts: C.opts(CHG[k], [{ h: CHG[k === 'p' ? 'c' : 'p'], fb: 'New molecules → chemical. Same molecules → physical.' }]),
          hint: 'New molecules → chemical change.', why: '<b>' + CHG[k] + '</b>.' },
        { type: 'choice', label: 'Atoms:', q: 'Count the atoms. Were any atoms created or destroyed?', cols: 1,
          opts: C.opts('No. The same atoms are there before and after', [{ h: 'Yes, some atoms disappeared', fb: 'Count each color before and after. Are the totals the same?' }, { h: 'Yes, new atoms appeared', fb: 'Count each color before and after.' }]),
          hint: 'Count each color of ball before, then after.', why: 'Before and after: ' + list + '. Atoms are never made or destroyed, only rearranged. That is the <b>law of conservation of mass</b>.' }
      ],
      done: '<div class="final">' + p.t + ': ' + CHG[k] + '</div>'
    };
  }
  var MODE_KEY = 'aslcool-chem-physchem', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return changeProb(CHANGES[14]); }, function () { return picProb(PICS[4]); }, function () { return propProb(PROPS[12]); }, function () { return changeProb(CHANGES[0]); }];
  C.ACT_PHYSCHEM = {
    id: 'physchem', title: 'Physical or Chemical?', icon: '🔥', unit: [1], blurb: 'Changes and properties: is something new made? Everyday examples and particle drawings.',
    top: '<div class="chips" id="pcMode">' + [['mix', 'Mixed'], ['chg', 'Changes'], ['prop', 'Properties'], ['pic', 'Particle drawings']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () {
      var m = mode === 'mix' ? C.pick(['chg', 'chg', 'prop', 'pic']) : mode;
      return m === 'chg' ? changeProb(C.pick(CHANGES)) : m === 'prop' ? propProb(C.pick(PROPS)) : picProb(C.pick(PICS));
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

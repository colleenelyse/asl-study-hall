/* asl.cool/chem: Intermolecular Forces (Chem Prep Unit 3.3). Name a molecule's strongest force between molecules
   (London dispersion, dipole-dipole, hydrogen bonding), then compare two substances: boiling point, evaporation,
   surface tension, vapor pressure. Boiling points are real values (°C, rounded). */
(function () {
  'use strict';
  var C = window.Chem;
  /* formula, name, polar molecule?, H bonded to N/O/F?, boiling point °C, note on shape */
  var M = {
    H2O: ['water', 1, 1, 100, 'bent, with 2 lone pairs on O'],
    NH3: ['ammonia', 1, 1, -33, 'a pyramid, with a lone pair on N'],
    HF: ['hydrogen fluoride', 1, 1, 20, 'one polar bond'],
    CH3OH: ['methanol', 1, 1, 65, 'has an O–H group'],
    H2S: ['hydrogen sulfide', 1, 0, -60, 'bent, like water'],
    HCl: ['hydrogen chloride', 1, 0, -85, 'one polar bond'],
    HBr: ['hydrogen bromide', 1, 0, -67, 'one polar bond'],
    CH2O: ['formaldehyde', 1, 0, -19, 'H atoms on C, polar C=O'],
    PH3: ['phosphine', 1, 0, -88, 'a pyramid, with a lone pair on P'],
    SO2: ['sulfur dioxide', 1, 0, -10, 'bent, with a lone pair on S'],
    CH3Cl: ['chloromethane', 1, 0, -24, 'different atoms around C'],
    CH4: ['methane', 0, 0, -162, 'tetrahedral, all H the same'],
    CO2: ['carbon dioxide', 0, 0, null, 'linear: the two polar C=O bonds cancel'],
    CCl4: ['carbon tetrachloride', 0, 0, 77, 'tetrahedral: four polar C–Cl bonds cancel'],
    F2: ['fluorine', 0, 0, -188, 'two of the same atom'],
    Cl2: ['chlorine', 0, 0, -34, 'two of the same atom'],
    Br2: ['bromine', 0, 0, 59, 'two of the same atom'],
    I2: ['iodine', 0, 0, 184, 'two of the same atom'],
    N2: ['nitrogen', 0, 0, -196, 'two of the same atom'],
    O2: ['oxygen', 0, 0, -183, 'two of the same atom'],
    C2H6: ['ethane', 0, 0, -89, 'only C and H'],
    C8H18: ['octane', 0, 0, 126, 'a long chain of only C and H']
  };
  var F = { ldf: 'London dispersion', dd: 'Dipole-dipole', hb: 'Hydrogen bonding' };
  var RANK = { ldf: 1, dd: 2, hb: 3 };
  function force(f) { var m = M[f]; return m[2] ? 'hb' : m[1] ? 'dd' : 'ldf'; }
  function sub(f) { return f.replace(/(\d+)/g, '<sub>$1</sub>'); }
  function lab(f) { return '<b>' + sub(f) + '</b> (' + M[f][0] + ')'; }
  function classSteps(f, short) {
    var m = M[f], k = force(f), pre = short ? sub(f) + ': ' : '';
    var polarWhy = m[1] ? sub(f) + ' is <b>polar</b>: ' + m[4] + '.' :
      (f === 'CO2' || f === 'CCl4' ? sub(f) + ' has polar bonds, but it is <b>nonpolar</b>: ' + m[4] + '.' : sub(f) + ' is <b>nonpolar</b>: ' + m[4] + '.');
    var steps = [];
    if (!short) {
      steps.push({ type: 'choice', label: 'Polar?', q: 'Is ' + lab(f) + ' a <b>polar</b> molecule?', cols: 2,
        opts: C.opts(m[1] ? 'Polar' : 'Nonpolar', [{ h: m[1] ? 'Nonpolar' : 'Polar', fb: m[1] ? 'Look for polar bonds that do NOT cancel: a lone pair on the central atom, or different atoms around it.' : (f === 'CO2' || f === 'CCl4' ? 'The bonds are polar, but the shape is symmetric, so they cancel out.' : 'Are there any polar bonds? Equal atoms, or only C and H, share evenly.') }]),
        hint: 'All bonds nonpolar → nonpolar molecule. Polar bonds + (different outside atoms OR a lone pair on the center) → polar. Otherwise the polar bonds cancel.',
        why: polarWhy });
      steps.push({ type: 'choice', label: 'H on N, O or F?', q: 'Does ' + sub(f) + ' have a hydrogen bonded <b>directly</b> to N, O or F?', cols: 2,
        opts: C.opts(m[2] ? 'Yes' : 'No', [{ h: m[2] ? 'No' : 'Yes', fb: m[2] ? 'Look again: find the H atoms. What are they attached to?' : (f === 'CH2O' ? 'There is an O, but the H atoms are attached to C, not to O.' : 'The H must be attached right to N, O or F. Having one of those letters somewhere is not enough.') }]),
        hint: 'Hydrogen bonding needs H attached right to N, O or F (“H-FON”).',
        why: m[2] ? 'Yes: the H is attached to ' + (f === 'NH3' ? 'N' : f === 'HF' ? 'F' : 'O') + '.' : (f === 'CH2O' ? 'No. The H atoms are on C, not O.' : 'No.') });
    }
    steps.push({ type: 'choice', label: pre + 'Strongest force:', q: 'What is the <b>strongest</b> force between ' + sub(f) + ' molecules?', cols: 3,
      opts: C.opts(F[k], ['ldf', 'dd', 'hb'].filter(function (x) { return x !== k; }).map(function (x) {
        return { h: F[x], fb: x === 'hb' ? 'Hydrogen bonding needs H attached right to N, O or F.' : x === 'dd' ? (k === 'hb' ? 'It is polar, but it can do something even stronger.' : 'Dipole-dipole needs a polar molecule.') : 'Every molecule has London dispersion, but is there something stronger here?' }; })),
      hint: 'H on N, O or F → hydrogen bonding. Otherwise polar → dipole-dipole. Otherwise (nonpolar) → London dispersion only.',
      why: k === 'hb' ? '<b>Hydrogen bonding</b> (it also has dipole-dipole and London dispersion, but hydrogen bonding is the strongest).' :
        k === 'dd' ? '<b>Dipole-dipole</b>: polar, but no H on N, O or F. (It also has London dispersion.)' : '<b>London dispersion</b> only: nonpolar molecules have nothing stronger.' });
    return steps;
  }
  function classProb(f) {
    f = f || C.pick(Object.keys(M));
    return { intro: '<p class="given-line">What forces hold ' + lab(f) + ' molecules to each other?</p>', steps: classSteps(f),
      done: '<div class="final">' + sub(f) + ': ' + F[force(f)] + '</div>' };
  }
  var PAIRS = [['H2O', 'H2S'], ['NH3', 'CH4'], ['HF', 'HCl'], ['HCl', 'F2'], ['CH2O', 'C2H6'], ['CH3OH', 'C2H6'], ['I2', 'F2'], ['Br2', 'Cl2'],
    ['C8H18', 'CH4'], ['H2O', 'CH4'], ['CH3Cl', 'C2H6'], ['NH3', 'PH3'], ['Cl2', 'N2'], ['SO2', 'O2'], ['CH3OH', 'CH2O']];
  var PROPS = [
    { q: 'has the <b>higher boiling point</b>', hiWins: true, why: 'Stronger forces hold the molecules together, so it takes more heat to pull them apart into a gas.' },
    { q: '<b>evaporates faster</b>', hiWins: false, why: 'Weaker forces let molecules escape into the air more easily, so it evaporates faster.' },
    { q: 'has the <b>higher surface tension</b>', hiWins: true, why: 'Stronger forces pull the surface molecules together more tightly, so the surface is “tougher.”' },
    { q: 'has the <b>higher vapor pressure</b>', hiWins: false, why: 'Weaker forces let more molecules escape into the gas above the liquid, so the vapor pressure is higher.' }
  ];
  function compareProb(pair, pi) {
    pair = (pair || C.pick(PAIRS)).slice(); if (!arguments.length && Math.random() < 0.5) pair.reverse();
    var p = PROPS[pi == null ? (M[pair[0]][3] == null || M[pair[1]][3] == null ? 1 + Math.floor(Math.random() * 3) : Math.floor(Math.random() * 4)) : pi];
    var a = pair[0], b = pair[1], ka = force(a), kb = force(b), same = ka === kb;
    var strong = M[a][3] > M[b][3] ? a : b, weak = strong === a ? b : a;    /* boiling points decide which forces are stronger */
    var ans = p.hiWins ? strong : weak, other = ans === a ? b : a;
    var steps = classSteps(a, true).concat(classSteps(b, true));
    steps.push({ type: 'choice', label: 'Stronger forces:', q: 'Which has the <b>stronger</b> forces between its molecules?', cols: 2,
      opts: C.opts(sub(strong), [{ h: sub(weak), fb: same ? 'Same kind of force. Which molecule is bigger, with more electrons?' : 'Hydrogen bonding > dipole-dipole > London dispersion.' }]),
      hint: same ? 'Both have ' + F[ka] + '. When the force is the same kind, the <b>bigger</b> molecule (more electrons) wins.' : 'Hydrogen bonding > dipole-dipole > London dispersion.',
      why: same ? 'Both have ' + F[ka] + ', but ' + sub(strong) + ' is bigger, with more electrons, so its London dispersion forces are stronger.' : sub(strong) + ' has ' + F[force(strong)].toLowerCase() + ', which is stronger than ' + F[force(weak)].toLowerCase() + '.' });
    steps.push({ type: 'choice', label: 'So…', q: 'Which one ' + p.q + '?', cols: 2,
      opts: C.opts(sub(ans), [{ h: sub(other), fb: p.hiWins ? 'Stronger forces mean MORE of this.' : 'Stronger forces hold molecules back, so this goes the OTHER way.' }]),
      hint: p.hiWins ? 'Stronger forces → more of this.' : 'Stronger forces → LESS of this (the molecules are held back).',
      why: p.why });
    var bp = function (f) { return M[f][3] == null ? 'turns to gas at −78 °C' : 'boils at ' + (M[f][3] < 0 ? '−' + (-M[f][3]) : M[f][3]) + ' °C'; };
    return {
      intro: '<p class="given-line">' + lab(a) + ' or ' + lab(b) + ': which one ' + p.q + '?</p>',
      steps: steps,
      done: '<div class="final">' + sub(ans) + ' ' + p.q.replace(/<\/?b>/g, '') + '.</div><p class="labnote">Real data: ' + sub(a) + ' ' + bp(a) + '; ' + sub(b) + ' ' + bp(b) + '.</p>'
    };
  }
  /* sanity: the forces must explain the boiling points */
  PAIRS = PAIRS.filter(function (p) { var a = p[0], b = p[1], d = RANK[force(a)] - RANK[force(b)]; return d === 0 || (d > 0) === (M[a][3] > M[b][3]); });
  /* ---------- Accel 3.4: properties of liquids (real everyday liquids, real data at 20 °C) ---------- */
  /* name, formula, force, how strong (rank), surface tension mN/m, viscosity mPa·s, vapor pressure kPa, boiling point °C, why */
  var LIQ = [
    ['hexane', 'C6H14', 'ldf', 1, 18.4, 0.31, 17.6, 69, 'only C and H: nonpolar, London dispersion only'],
    ['acetone (nail polish remover)', 'C3H6O', 'dd', 2, 23.7, 0.32, 24.6, 56, 'polar C=O, but no H on O: dipole-dipole'],
    ['ethanol', 'C2H5OH', 'hb', 3, 22.3, 1.20, 5.9, 78, 'one O–H group: hydrogen bonding'],
    ['rubbing alcohol (isopropanol)', 'C3H7OH', 'hb', 3.5, 23.0, 2.04, 4.4, 82, 'one O–H group, and bigger than ethanol'],
    ['water', 'H2O', 'hb', 4, 72.8, 1.00, 2.3, 100, 'two H on O: each molecule can make up to 4 hydrogen bonds'],
    ['glycerol', 'C3H8O3', 'hb', 5, 63.0, 1412, 0.0001, 290, 'THREE O–H groups: hydrogen bonds everywhere']
  ];
  var LPROP = [
    { k: 4, q: 'has the <b>higher surface tension</b>', hi: true, unit: 'mN/m', why: 'Stronger forces pull the surface molecules together tighter: a tougher “skin.”' },
    { k: 5, q: 'is <b>thicker</b> (pours more slowly: higher viscosity)', hi: true, unit: 'mPa·s', why: 'Stronger forces make the molecules cling as they slide past each other, so it flows slowly.' },
    { k: 6, q: 'has the <b>higher vapor pressure</b>', hi: false, unit: 'kPa', why: 'Weaker forces let more molecules escape into the gas above the liquid.' },
    { k: 6, q: '<b>evaporates faster</b>', hi: false, unit: 'kPa vapor pressure', why: 'Weaker forces let molecules break free into the air sooner.' },
    { k: 7, q: 'has the <b>higher boiling point</b>', hi: true, unit: '°C', why: 'Stronger forces take more heat to pull apart.' }
  ];
  var LPAIRS = [];
  LIQ.forEach(function (a, i) { LIQ.forEach(function (b, j) { if (j <= i) return; LPROP.forEach(function (p, pi) {
    var hiRank = a[3] > b[3] ? a : b, loRank = hiRank === a ? b : a, va = hiRank[p.k], vb = loRank[p.k];
    if (Math.max(va, vb) / Math.min(va, vb) < 1.1) return;                 /* too close to call */
    if ((va > vb) !== p.hi) return;                                        /* real data must follow the rule */
    LPAIRS.push([i, j, pi]);
  }); }); });

  /* the molecules in each liquid picture jiggle; weaker forces = they wander farther from each other, stronger = held
     close. The dashed pull lines stretch with them. */
  (function () {
    var reduce = false; try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    if (reduce || !window.requestAnimationFrame) return;
    function tick(now) {
      var t = now / 1000;
      document.querySelectorAll('svg.imfanim').forEach(function (svg) {
        if (!svg._m) {
          var k = +svg.getAttribute('data-k') || 3, ms = [];
          svg.querySelectorAll('circle[data-i]').forEach(function (c) { ms[+c.getAttribute('data-i')] = { c: c, x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), ph: Math.random() * 6.3, f: 1.6 + Math.random() * 1.2 }; });
          svg._m = { ms: ms, amp: Math.max(1.2, 8 - k * 1.3), ls: [].slice.call(svg.querySelectorAll('line[data-a]')) };
        }
        var M = svg._m;
        M.ms.forEach(function (m) { m.cx = m.x + Math.sin(t * m.f + m.ph) * M.amp; m.cy = m.y + Math.cos(t * m.f * 0.8 + m.ph * 1.3) * M.amp; m.c.setAttribute('cx', m.cx.toFixed(1)); m.c.setAttribute('cy', m.cy.toFixed(1)); });
        M.ls.forEach(function (l) { var a = M.ms[+l.getAttribute('data-a')], b = M.ms[+l.getAttribute('data-b')]; l.setAttribute('x1', a.cx.toFixed(1)); l.setAttribute('y1', a.cy.toFixed(1)); l.setAttribute('x2', b.cx.toFixed(1)); l.setAttribute('y2', b.cy.toFixed(1)); });
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();
  function liqPic(L) {
    var th = 0.8 + L[3] * 0.9, pts = [[30, 30], [62, 22], [94, 34], [22, 62], [56, 58], [90, 66], [40, 92], [76, 92]], h = '';
    pts.forEach(function (p, i) { pts.forEach(function (q, j) { if (j <= i) return; var d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < 42) h += '<line data-a="' + i + '" data-b="' + j + '" x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="#f5c537" stroke-width="' + th.toFixed(1) + '" stroke-dasharray="3 3" opacity=".85"/>'; }); });
    pts.forEach(function (p, i) { h += '<circle data-i="' + i + '" cx="' + p[0] + '" cy="' + p[1] + '" r="10" fill="#4ab0f5" fill-opacity=".8" stroke="rgba(0,0,0,.3)"/>'; });
    return '<svg class="imfanim" data-k="' + L[3] + '" viewBox="0 0 116 116" width="130" role="img" aria-label="molecules of ' + L[0] + ' attracting">' + h + '</svg>';
  }
  function liqProb(tr) {
    tr = tr || C.pick(LPAIRS); var a = LIQ[tr[0]], b = LIQ[tr[1]], p = LPROP[tr[2]];
    if (Math.random() < 0.5) { var t = a; a = b; b = t; }
    var strong = a[3] > b[3] ? a : b, weak = strong === a ? b : a, ans = p.hi ? strong : weak, other = ans === a ? b : a, same = a[2] === b[2];
    var nm = function (L) { return L[0].replace(/ \(.*\)/, ''); };
    var val = function (L) { return (L[p.k] < 0.01 ? 'almost 0' : L[p.k]) + ' ' + p.unit; };
    var steps = [
      { type: 'choice', label: 'Stronger forces:', q: 'Which liquid has the <b>stronger</b> forces between its molecules?', cols: 2,
        opts: C.opts(nm(strong), [{ h: nm(weak), fb: same ? 'Both have hydrogen bonding. Which one has more O–H groups (or is bigger)?' : 'Hydrogen bonding > dipole-dipole > London dispersion.' }]),
        hint: same ? 'Both have hydrogen bonding. More O–H groups → more hydrogen bonds. With the same number, the bigger molecule wins.' : 'Hydrogen bonding > dipole-dipole > London dispersion.',
        why: nm(strong) + ': ' + strong[8] + '. ' + nm(weak) + ': ' + weak[8] + '. → <b>' + nm(strong) + '</b>.' },
      { type: 'choice', label: 'So…', q: 'Which one ' + p.q + '?', cols: 2,
        opts: C.opts(nm(ans), [{ h: nm(other), fb: p.hi ? 'Stronger forces → MORE of this.' : 'Stronger forces hold the molecules back → LESS of this.' }]),
        hint: p.hi ? 'Stronger forces → more of this.' : 'Stronger forces → less of this (the molecules are held back).',
        why: p.why + ' Real data: ' + nm(a) + ' ' + val(a) + ', ' + nm(b) + ' ' + val(b) + '.' }
    ];
    return { intro: '<p class="given-line"><b>' + a[0] + '</b> or <b>' + b[0] + '</b>: which one ' + p.q + '?</p><div class="art center valrow"><figure>' + liqPic(a) + '<figcaption>' + nm(a) + ' (' + F[a[2]] + ')</figcaption></figure><figure>' + liqPic(b) + '<figcaption>' + nm(b) + ' (' + F[b[2]] + ')</figcaption></figure></div><p class="labnote">Dashed yellow lines = the pull between molecules. Thicker = stronger.</p>',
      steps: steps, done: '<div class="final">' + nm(ans) + ' ' + p.q.replace(/<\/?b>/g, '') + '.</div>' };
  }
  /* cohesion, adhesion, meniscus, capillary action, surface tension, ice */
  function tube(kind) {
    var water = kind !== 'hg', h = '<rect x="30" y="10" width="60" height="120" rx="6" fill="none" stroke="#c7cbe6" stroke-width="3"/>';
    var top = 60, path = water ? 'M33 ' + (top - 14) + ' Q60 ' + (top + 14) + ' 87 ' + (top - 14) + ' L87 127 L33 127 Z' : 'M33 ' + (top + 8) + ' Q60 ' + (top - 16) + ' 87 ' + (top + 8) + ' L87 127 L33 127 Z';
    h += '<path d="' + path + '" fill="' + (water ? '#4ab0f5' : '#c7cbe6') + '" fill-opacity="' + (water ? '.55' : '.85') + '"/>';
    if (kind === 'read') h += '<line x1="20" y1="' + (top) + '" x2="100" y2="' + (top) + '" stroke="#f5c537" stroke-width="2" stroke-dasharray="4 3"/><text x="104" y="' + (top + 4) + '" font-size="11" fill="#f5c537" font-family="system-ui,sans-serif">eye level</text>';
    return '<svg viewBox="0 0 160 140" width="160" role="img" aria-label="liquid in a tube">' + h + '</svg>';
  }
  var capN = 0;
  function cap() {
    var id = 'cap' + (++capN), go = 'dur="2.5s" begin="0s;' + id + '.click" fill="freeze"';
    return '<svg id="' + id + '" style="cursor:pointer" viewBox="0 0 200 140" width="200" role="img" aria-label="thin tubes in water: the thinnest tube has the highest water"><rect x="10" y="80" width="180" height="50" fill="#4ab0f5" fill-opacity=".45"/>' +
      [[50, 12, 8], [100, 8, 25], [150, 5, 52]].map(function (t) { return '<rect x="' + (t[0] - t[1]) + '" y="10" width="' + 2 * t[1] + '" height="115" fill="none" stroke="#c7cbe6" stroke-width="2"/><rect x="' + (t[0] - t[1] + 2) + '" y="' + (80 - t[2]) + '" width="' + (2 * t[1] - 4) + '" height="' + (t[2] + 45) + '" fill="#4ab0f5" fill-opacity=".7">' +
        '<animate attributeName="y" values="80;' + (80 - t[2]) + '" ' + go + '/><animate attributeName="height" values="45;' + (t[2] + 45) + '" ' + go + '/></rect>'; }).join('') + '</svg>';
  }
  function bead() {
    return '<svg viewBox="0 0 200 90" width="200" role="img" aria-label="water drops on wax paper"><rect x="5" y="62" width="190" height="14" rx="3" fill="#e6e8f5" fill-opacity=".7"/>' +
      '<ellipse cx="60" cy="50" rx="22" ry="13" fill="#4ab0f5" fill-opacity=".8"/><ellipse cx="130" cy="54" rx="15" ry="9" fill="#4ab0f5" fill-opacity=".8"/><ellipse cx="170" cy="56" rx="9" ry="6" fill="#4ab0f5" fill-opacity=".8"/></svg>';
  }
  var CONCEPTS = [
    { pic: function () { return tube('w'); }, q: 'Water in a glass tube curves <b>up</b> at the edges. Why?', a: 'Adhesion: water sticks to the glass more than to itself', w: ['Cohesion: water sticks to itself more than to the glass', 'Gravity pulls the middle down', 'Surface tension pushes the edges up'],
      hint: '<b>Cohesion</b> = a liquid sticking to itself. <b>Adhesion</b> = a liquid sticking to something else. Water climbing the glass is sticking to the glass.', why: 'Water hydrogen bonds to the glass (adhesion) and climbs it, so the surface curves up at the sides: a <b>concave meniscus</b>.' },
    { pic: function () { return tube('hg'); }, q: 'Mercury in a glass tube curves <b>down</b> at the edges (it bulges up in the middle). Why?', a: 'Cohesion: mercury sticks to itself more than to the glass', w: ['Adhesion: mercury sticks to the glass more than to itself', 'Mercury is lighter than water', 'Mercury has hydrogen bonds'],
      hint: 'Which is stronger here: sticking to itself (cohesion) or to the glass (adhesion)? It pulls AWAY from the glass.', why: 'Mercury atoms pull on each other much more than on glass (<b>cohesion</b>), so it pulls away from the walls: a <b>convex meniscus</b>.' },
    { pic: function () { return tube('read'); }, q: 'Where do you read the volume of water in a graduated cylinder?', a: 'At the bottom of the curve, at eye level', w: ['At the top edge where it touches the glass', 'Halfway between the top and bottom of the curve', 'From above, looking down'],
      hint: 'Water’s meniscus curves down in the middle. Get your eye level with it.', why: 'Read the <b>bottom of the meniscus</b> with your eye at the same level, so you don’t read it too high or low.' },
    { pic: cap, q: 'Water climbs up inside thin glass tubes, highest in the thinnest one. What is this called?', a: 'Capillary action', w: ['Surface tension', 'Evaporation', 'Viscosity'],
      hint: 'Adhesion pulls water up the walls, and cohesion drags the rest of the water along. Narrow tubes = more wall for the amount of water.', why: '<b>Capillary action</b>: adhesion to the walls pulls the water up, cohesion brings the rest along. It is how paper towels soak up spills and how plants pull water up.' },
    { pic: bead, q: 'Water forms round beads on wax paper. Why?', a: 'Cohesion: water sticks to itself more than to the nonpolar wax', w: ['Adhesion: water sticks to the wax', 'The wax repels gravity', 'Water has low surface tension'],
      hint: 'Wax is nonpolar. Can water hydrogen bond to it? If not, what does water stick to instead?', why: 'Water can’t hydrogen bond to nonpolar wax, so it pulls in on itself (<b>cohesion</b>) into the roundest shape it can.' },
    { pic: function () { return '<svg viewBox="0 0 200 90" width="200" role="img" aria-label="a paper clip resting on water"><rect x="5" y="40" width="190" height="45" fill="#4ab0f5" fill-opacity=".45"/><path d="M5 40 Q100 52 195 40" fill="none" stroke="#9fd6ff" stroke-width="2"/><rect x="65" y="38" width="70" height="10" rx="5" fill="none" stroke="#c7cbe6" stroke-width="3"/></svg>'; },
      q: 'A steel paper clip can rest on top of water without sinking. What holds it up?', a: 'Surface tension', w: ['Capillary action', 'Vapor pressure', 'The paper clip is less dense than water'],
      hint: 'Steel is denser than water, so something at the surface is holding it.', why: 'Hydrogen bonds pull the surface molecules tight into a “skin”: <b>surface tension</b>. The clip dents it but doesn’t break through.' },
    { pic: function () { return ''; }, q: 'Ice floats on liquid water. Why?', a: 'Hydrogen bonds lock ice into an open pattern, so ice is less dense', w: ['Ice has air bubbles in it', 'Ice molecules are lighter', 'Cold things always float'],
      hint: 'Floating means less dense. What do hydrogen bonds do when water freezes?', why: 'When water freezes, hydrogen bonds hold the molecules in an open, honeycomb pattern with more space than the liquid. Ice is <b>less dense</b>, so it floats. Most solids sink in their own liquid.' }
  ];
  function conceptProb(c) {
    c = c || C.pick(CONCEPTS); var pic = c.pic();
    return { intro: (pic ? '<div class="art center">' + pic + '</div>' : ''), steps: [{ type: 'choice', label: 'Answer:', q: c.q, cols: 1,
      opts: C.opts(c.a, c.w.map(function (w) { return { h: w, fb: c.hint }; })), hint: c.hint, why: c.why }], done: '<div class="final">' + c.a + '</div>' };
  }
  var MODE_KEY = 'aslcool-chem-imf', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return classProb('H2O'); }, function () { return classProb('CO2'); }, function () { return classProb('CH2O'); }, function () { return compareProb(['NH3', 'CH4'], 0); }, function () { return compareProb(['I2', 'F2'], 1); }];
  C.ACT_IMF = {
    id: 'imf', title: 'Intermolecular Forces', icon: '💧', unit: [3],
    accelMake: function () { return Math.random() < 0.6 ? liqProb() : conceptProb(); },
    blurb: 'Find the strongest force between molecules, then predict boiling point, evaporation and surface tension.',
    top: '<div class="chips" id="imMode">' + [['mix', 'Mixed'], ['class', 'Name the force'], ['compare', 'Compare two'], ['liq', '⚡ Liquids'], ['stick', '⚡ Cohesion & adhesion']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return mode === 'liq' ? liqProb() : mode === 'stick' ? conceptProb(CONCEPTS[exN++ % CONCEPTS.length]) : EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['class', 'compare']) : mode; return m === 'liq' ? liqProb() : m === 'stick' ? conceptProb() : m === 'compare' ? compareProb() : classProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#imMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_IMF.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: intermolecular forces</summary><ul>' +
      '<li>These are forces <b>between</b> molecules (not the bonds inside one).</li>' +
      '<li><b>London dispersion</b>: every molecule has it. It is the only one for nonpolar molecules. Bigger molecules (more electrons) have stronger dispersion.</li>' +
      '<li><b>Dipole-dipole</b>: polar molecules. The δ+ end of one attracts the δ− end of the next.</li>' +
      '<li><b>Hydrogen bonding</b>: the strongest. Only when H is attached right to <b>N, O or F</b>.</li>' +
      '<li>Strength: hydrogen bonding &gt; dipole-dipole &gt; London dispersion.</li>' +
      '<li><b>Stronger forces</b> → higher boiling point, higher surface tension, slower evaporation, lower vapor pressure.</li>' +
      '<li>⚡ <b>Viscosity</b> (thickness): stronger forces → pours more slowly. <b>Cohesion</b> = sticking to itself; <b>adhesion</b> = sticking to something else. Water’s meniscus curves up (adhesion to glass); read the bottom of it. <b>Capillary action</b>: adhesion pulls water up thin tubes.</li>' +
      '<li>A molecule can have polar bonds and still be nonpolar if they cancel (CO<sub>2</sub>, CCl<sub>4</sub>).</li></ul></details>'
  };
})();

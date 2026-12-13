/* asl.cool/chem: Matter Sorter (Chem Prep 1.1: classify matter as element, compound, homogeneous or heterogeneous mixture,
   including from atomic-level drawings). Particle boxes are drawn in code; the questions follow the classification flow chart. */
(function () {
  'use strict';
  var C = window.Chem;
  var SP = {
    He: { f: 'He', n: 'helium atoms', el: 1 }, Ne: { f: 'Ne', n: 'neon atoms', el: 1 }, Ar: { f: 'Ar', n: 'argon atoms', el: 1 },
    H2: { f: 'H2', n: 'hydrogen gas (H₂) molecules', el: 1, two: 1 }, O2: { f: 'O2', n: 'oxygen gas (O₂) molecules', el: 1, two: 1 },
    N2: { f: 'N2', n: 'nitrogen gas (N₂) molecules', el: 1, two: 1 }, Cl2: { f: 'Cl2', n: 'chlorine gas (Cl₂) molecules', el: 1, two: 1 },
    H2O: { f: 'H2O', n: 'water (H₂O) molecules' }, CO2: { f: 'CO2', n: 'carbon dioxide (CO₂) molecules' }, NH3: { f: 'NH3', n: 'ammonia (NH₃) molecules' },
    CH4: { f: 'CH4', n: 'methane (CH₄) molecules' }, HCl: { f: 'HCl', n: 'hydrogen chloride (HCl) molecules' }, CO: { f: 'CO', n: 'carbon monoxide (CO) molecules' }
  };
  var ELS = ['He', 'Ne', 'Ar', 'H2', 'O2', 'N2', 'Cl2'], CMP = ['H2O', 'CO2', 'NH3', 'CH4', 'HCl', 'CO'];
  var THINGS = [
    ['Gold ring (pure gold)', 'el', 'Gold is element Au: only gold atoms.'], ['Oxygen gas', 'el', 'Oxygen gas is O₂: two atoms stuck together, but both are oxygen.'],
    ['Aluminum foil', 'el', 'Aluminum foil is element Al: only aluminum atoms.'], ['Helium in a balloon', 'el', 'Helium is element He.'], ['Diamond', 'el', 'Diamond is pure carbon (C): one kind of atom.'],
    ['Copper wire', 'el', 'Copper is element Cu.'], ['Pure water', 'cmp', 'Water is H₂O: hydrogen and oxygen bonded together in a fixed ratio.'],
    ['Table salt', 'cmp', 'Salt is NaCl: sodium and chlorine bonded together.'], ['Sugar', 'cmp', 'Sugar is C₁₂H₂₂O₁₁: three elements bonded together.'],
    ['Carbon dioxide', 'cmp', 'CO₂: carbon and oxygen bonded together.'], ['Baking soda', 'cmp', 'Baking soda is NaHCO₃: one substance made of several elements.'],
    ['Rust', 'cmp', 'Rust is iron oxide (Fe₂O₃): iron and oxygen bonded together.'], ['Salt water', 'homo', 'The salt dissolves: every drop looks and tastes the same. That’s a solution.'],
    ['Air', 'homo', 'Air is mostly N₂ and O₂ gases, evenly mixed: you can’t see separate parts.'], ['Kool-Aid', 'homo', 'The powder dissolves evenly: every sip is the same. A solution.'],
    ['Brass (a metal alloy)', 'homo', 'Brass is copper and zinc melted together and mixed evenly: an alloy is a homogeneous mixture.'],
    ['Vinegar', 'homo', 'Vinegar is acetic acid dissolved evenly in water: a solution.'], ['Sweet tea', 'homo', 'The sugar and tea dissolve evenly: every sip is the same.'],
    ['Sand and water', 'hetero', 'You can see the sand settle out: the parts aren’t spread evenly.'], ['Trail mix', 'hetero', 'You can see and pick out the different pieces.'],
    ['Italian dressing', 'hetero', 'The oil and vinegar separate into layers.'], ['Granite', 'hetero', 'You can see different colored crystals in the rock.'],
    ['Chocolate chip cookie', 'hetero', 'You can see the chips: every bite is different.'], ['Sand, salt and iron filings', 'hetero', 'You can see the different pieces (and pull the iron out with a magnet).'],
    ['Cereal in milk', 'hetero', 'You can see the cereal pieces in the milk.'], ['Pizza', 'hetero', 'You can see the different toppings and parts.']
  ];
  var LBL = { el: 'Element', cmp: 'Compound', homo: 'Homogeneous mixture', hetero: 'Heterogeneous mixture' };

  /* a box of particles. groups = [{ sp, n, region: [x0, y0, x1, y1] as parts of the box }] */
  function box(groups) {
    var W = 260, H = 200, pad = 10, placed = [], out = [];
    groups.forEach(function (g) {
      var f = g.f || SP[g.sp].f, p = C.parseFormula(f), svg = C.molecule(p.atoms, p.order, { px: g.px || 36, label: f });
      var w = +(/width="(\d+)"/.exec(svg)[1]), h = +(/height="(\d+)"/.exec(svg)[1]), r = Math.max(w, h) / 2 + 2;
      var rg = g.region || [0, 0, 1, 1];
      /* moving: loose particles wander inside their own region; a grid (a solid) only vibrates in place */
      var bx = [pad + r + rg[0] * (W - 2 * pad - 2 * r), pad + r + rg[2] * (W - 2 * pad - 2 * r), pad + r + rg[1] * (H - 2 * pad - 2 * r), pad + r + rg[3] * (H - 2 * pad - 2 * r)].map(function (v) { return v.toFixed(1); }).join(',');
      var wrap = function (x, y, m) { return '<g class="wp" data-c="' + x.toFixed(1) + ',' + y.toFixed(1) + '" data-m="' + m + '" data-b="' + bx + '" data-sp="' + (g.sp === undefined && g.px && g.px < 20 ? 22 : 16) + '" data-amp="1.6">'; };
      for (var k = 0; k < g.n; k++) {
        if (g.grid) { var gc = g.grid, gx = (W - gc * (2 * r + 2)) / 2 + r + 1 + (k % gc) * (2 * r + 2), gy = (H - Math.ceil(g.n / gc) * (2 * r + 2)) / 2 + r + 1 + Math.floor(k / gc) * (2 * r + 2); placed.push({ x: gx, y: gy, r: r }); out.push(wrap(gx, gy, 'v') + svg.replace('<svg class="mol-svg"', '<svg x="' + (gx - w / 2).toFixed(1) + '" y="' + (gy - h / 2).toFixed(1) + '"') + '</g>'); continue; }
        for (var t = 0; t < 300; t++) {
          var x = pad + r + (rg[0] + Math.random() * (rg[2] - rg[0])) * (W - 2 * pad - 2 * r), y = pad + r + (rg[1] + Math.random() * (rg[3] - rg[1])) * (H - 2 * pad - 2 * r);
          if (placed.every(function (q) { return Math.hypot(q.x - x, q.y - y) > q.r + r; })) {
            placed.push({ x: x, y: y, r: r });
            out.push(wrap(x, y, 'w') + svg.replace('<svg class="mol-svg"', '<svg x="' + (x - w / 2).toFixed(1) + '" y="' + (y - h / 2).toFixed(1) + '"') + '</g>');
            break;
          }
        }
      }
    });
    return '<svg class="pbox wander" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="A box of particles">' +
      '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="14" fill="#151833" stroke="#5d6390" stroke-width="3"/>' + out.join('') + '</svg>';
  }
  C.particleBox = box;
  /* the sorting flow chart, acted out: everything starts dim; the path to the answer lights up one question at a time
     (Matter → pure or mixture → the answer) while the other branches stay dim. 7 s loop. */
  function treePic(kind) {
    var W = 320, H = 214, D = 7, h = '', pure = kind === 'el' || kind === 'cmp';
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function lit(t, dim) { return '<animate attributeName="opacity" values="' + dim + ';' + dim + ';1;1;' + dim + '" keyTimes="' + [0, t, t + 0.3, D - 0.3, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    var T = ' text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800"';
    var N = { m: [160, 24, 'Matter'], p: [82, 88, 'Pure substance'], x: [238, 88, 'Mixture'], el: [38, 160, 'Element'], cmp: [114, 160, 'Compound'], homo: [204, 160, 'Homo-', 'geneous'], hetero: [280, 160, 'Hetero-', 'geneous'] };
    var E = [['m', 'p', 'one kind of particle'], ['m', 'x', '2+ kinds of particles'], ['p', 'el', 'one kind', 'of atom'], ['p', 'cmp', '2+ kinds', 'bonded'], ['x', 'homo', 'spread', 'evenly'], ['x', 'hetero', 'clumps or', 'layers']];
    var mid = pure ? 'p' : 'x', path = { m: 0.3 }; path[mid] = 1.9; path[kind] = 3.5;
    E.forEach(function (e) {
      var a = N[e[0]], b = N[e[1]], on = path[e[0]] != null && path[e[1]] != null, t = on ? path[e[1]] - 0.6 : 0, y1 = a[1] + 13, y2 = b[1] - (b[3] ? 17 : 13), lx = (a[0] + b[0]) / 2, ly = (y1 + y2) / 2;
      var dx = b[0] > a[0] ? 1 : -1, lxx = lx + dx * 8, anc = dx > 0 ? 'start' : 'end';
      h += '<g opacity=".25">' + (on ? lit(t, 0.25) : '') + '<line x1="' + a[0] + '" y1="' + y1 + '" x2="' + b[0] + '" y2="' + y2 + '" stroke="' + (on ? '#f5c537' : '#a4aaca') + '" stroke-width="' + (on ? 3 : 2) + '"/>' +
        '<text x="' + lxx + '" y="' + (ly + (e[3] ? -2 : 3)) + '" font-size="9.5" fill="' + (on ? '#f5c537' : '#a4aaca') + '" text-anchor="' + anc + '" font-family="system-ui,sans-serif" font-weight="800">' + e[2] + (e[3] ? '<tspan x="' + lxx + '" dy="11">' + e[3] + '</tspan>' : '') + '</text></g>';
    });
    Object.keys(N).forEach(function (id) {
      var n = N[id], on = path[id] != null, end = id === kind, w = id === 'm' ? 66 : id === 'p' ? 104 : id === 'x' ? 70 : 68, hh = n[3] ? 32 : 24;
      h += '<g opacity="' + (on ? 0.25 : 0.25) + '">' + (on ? lit(path[id], 0.25) : '') +
        '<rect x="' + (n[0] - w / 2) + '" y="' + (n[1] - hh / 2) + '" width="' + w + '" height="' + hh + '" rx="8" fill="' + (end ? '#f5c537' : '#232747') + '" stroke="' + (on ? '#f5c537' : '#5d6390') + '" stroke-width="2"/>' +
        '<text x="' + n[0] + '" y="' + (n[1] + (n[3] ? -2 : 4)) + '" font-size="11" fill="' + (end ? '#14162b' : '#eef0fa') + '"' + T + '>' + n[2] + (n[3] ? '<tspan x="' + n[0] + '" dy="12">' + n[3] + '</tspan>' : '') + '</text></g>';
    });
    var why = { el: 'one kind of particle, made of one kind of atom', cmp: 'one kind of particle, with 2+ kinds of atoms bonded', homo: 'two kinds, mixed the same all through', hetero: 'two kinds, in separate clumps or layers' }[kind];
    h += '<text x="' + W / 2 + '" y="' + (H - 6) + '" font-size="12" fill="#eef0fa"' + T + ' opacity="0">' + lit(3.9, 0) + why + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="The matter flow chart, path to ' + kind + '">' + h + '</svg></div>';
  }
  function drawProb(kind) {
    var a, b, groups, desc;
    if (kind === 'el') { a = C.pick(ELS); groups = [{ sp: a, n: SP[a].two ? 8 : 10 }]; desc = 'Every particle is ' + SP[a].n.replace(/s$/, '').replace(/ molecule$/, ' molecule').replace(/ atoms$/, ' atom') ; }
    else if (kind === 'cmp') { a = C.pick(CMP); groups = [{ sp: a, n: 8 }]; }
    else {
      var pool = C.shuffle(ELS.concat(CMP)); a = pool[0]; b = pool[1];
      if (kind === 'homo') groups = [{ sp: a, n: 5 }, { sp: b, n: 5 }];
      else groups = Math.random() < 0.5 ? [{ sp: a, n: 6, region: [0, 0.55, 1, 1] }, { sp: b, n: 5, region: [0, 0, 1, 0.4] }] : [{ sp: a, n: 6, region: [0, 0, 0.42, 1] }, { sp: b, n: 5, region: [0.6, 0, 1, 1] }];
    }
    var pic = box(groups), pure = kind === 'el' || kind === 'cmp';
    var s1 = { type: 'choice', label: 'Same particles?', q: 'Look at the particles. Is <b>every particle the same</b>?', cols: 2,
      opts: C.opts(pure ? 'Yes: one kind of particle → pure substance' : 'No: more than one kind → mixture', [{ h: pure ? 'No: more than one kind → mixture' : 'Yes: one kind of particle → pure substance', fb: pure ? 'Look closely: do any particles look different from the others? Atoms inside one particle can differ; compare whole particles.' : 'Compare whole particles. Are there two different shapes or color patterns?' }]),
      hint: 'Compare whole particles (the clusters), not the atoms inside them. If every cluster is identical, it’s a pure substance.',
      why: pure ? 'Every particle is a ' + SP[a].n.replace(/molecules$/, 'molecule').replace(/atoms$/, 'atom') + ' → <b>pure substance</b>.' : 'There are two kinds: ' + SP[a].n + ' and ' + SP[b].n + ' → <b>mixture</b>.' };
    var s2 = pure ? { type: 'choice', label: 'Kinds of atoms:', q: 'Is each particle made of <b>one kind of atom</b> or <b>more than one kind</b>?', cols: 2,
      opts: C.opts(kind === 'el' ? 'One kind of atom → element' : 'More than one kind, bonded → compound', [{ h: kind === 'el' ? 'More than one kind, bonded → compound' : 'One kind of atom → element', fb: kind === 'el' ? 'Look at the colors inside one particle. Are they all the same color?' : 'Look inside one particle. Are there different colors (different elements)?' }]),
      hint: 'Look inside one particle. Same color balls = one element. Different colors = different elements bonded = compound.',
      why: kind === 'el' ? (SP[a].two ? 'Each particle has two atoms, but they are the <b>same</b> element. Still an <b>element</b>! (H₂, N₂, O₂, F₂, Cl₂, Br₂ and I₂ come in pairs.)' : 'Each particle is a single ' + SP[a].f + ' atom → <b>element</b>.') :
        'Each particle has ' + C.parseFormula(SP[a].f).order.join(' and ') + ' bonded together → <b>compound</b>.' }
      : { type: 'choice', label: 'Spread out how?', q: 'Are the two kinds <b>spread evenly</b>, or <b>separated</b> into clumps or layers?', cols: 2,
      opts: C.opts(kind === 'homo' ? 'Spread evenly → homogeneous mixture' : 'Separated → heterogeneous mixture', [{ h: kind === 'homo' ? 'Separated → heterogeneous mixture' : 'Spread evenly → homogeneous mixture', fb: kind === 'homo' ? 'Would every part of the box have the same mix?' : 'Look at where each kind is. Are they in different areas?' }]),
      hint: 'Homo = same: every part of the box has the same mix. Hetero = different: one kind is in one area, the other kind somewhere else.',
      why: kind === 'homo' ? 'Both kinds are mixed all through the box. Any part looks the same → <b>homogeneous mixture</b> (like salt water or air).' : 'Each kind stays in its own area, like layers or clumps → <b>heterogeneous mixture</b> (like sand in water).' };
    return { intro: '<p class="given-line">What kind of matter is in the box?</p><div class="art center">' + pic + '</div>', steps: [s1, s2], done: '<div class="final">' + LBL[kind] + '</div>' + treePic(kind) };
  }
  function wordProb(t) {
    var kind = t[1], pure = kind === 'el' || kind === 'cmp';
    var s1 = { type: 'choice', label: 'Pure or mixture?', q: 'Is <b>' + t[0].toLowerCase() + '</b> a pure substance or a mixture?', cols: 2,
      opts: C.opts(pure ? 'Pure substance' : 'Mixture', [{ h: pure ? 'Mixture' : 'Pure substance', fb: pure ? 'Is it just one substance, with one formula?' : 'Is more than one substance in it? Could you (in theory) separate them?' }]),
      hint: 'Pure substance = one kind of particle, with one formula (like Au or H₂O). Mixture = two or more substances together, not bonded.',
      why: pure ? 'It is one substance with one formula → <b>pure substance</b>.' : 'It is two or more substances together → <b>mixture</b>.' };
    var s2 = pure ? { type: 'choice', label: 'Element or compound?', q: 'Element or compound?', cols: 2, opts: C.opts(LBL[kind], [{ h: LBL[kind === 'el' ? 'cmp' : 'el'], fb: kind === 'el' ? 'Is there more than one element in it?' : 'Look at its formula. How many different elements?' }]),
      hint: 'Element = one kind of atom (on the periodic table). Compound = two or more elements bonded together.', why: t[2] + ' → <b>' + LBL[kind].toLowerCase() + '</b>.' }
      : { type: 'choice', label: 'Homo or hetero?', q: 'Homogeneous or heterogeneous?', cols: 2, opts: C.opts(LBL[kind], [{ h: LBL[kind === 'homo' ? 'hetero' : 'homo'], fb: kind === 'homo' ? 'Can you see separate parts? Is every sip or piece the same?' : 'Can you see different parts?' }]),
      hint: 'Homogeneous = looks the same all the way through (solutions, air, alloys). Heterogeneous = you can see different parts.', why: t[2] + ' → <b>' + LBL[kind].toLowerCase() + '</b>.' };
    return { intro: '<p class="given-line">Classify: <b class="big">' + t[0] + '</b></p>', steps: [s1, s2], done: '<div class="final">' + t[0] + ': ' + LBL[kind] + '</div>' + treePic(kind) };
  }
  var MODE_KEY = 'aslcool-chem-matter', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return drawProb('cmp'); }, function () { return drawProb('el'); }, function () { return drawProb('hetero'); }, function () { return wordProb(THINGS[12]); }];
  C.ACT_MATTER = {
    id: 'matter', title: 'Matter Sorter', icon: '🧊', unit: [5], blurb: 'Element, compound, homogeneous or heterogeneous mixture: from particle drawings and everyday things.',
    top: '<div class="chips" id="mtMode">' + [['mix', 'Mixed'], ['draw', 'Particle drawings'], ['word', 'Everyday things']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () {
      if (mode === 'word' || (mode === 'mix' && Math.random() < 0.4)) return C.tw(wordProb(C.pick(THINGS)), 'word');
      return C.tw(drawProb(C.pick(['el', 'el', 'cmp', 'cmp', 'homo', 'hetero'])), 'draw');
    },
    mount: function (stage) {
      var b = stage.querySelector('#mtMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_MATTER.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: the matter flow chart</summary><div class="flowchart">' +
      '<div class="fc-row"><span class="fc">Matter</span></div><div class="fc-row"><span class="fc">Pure substance<small>one kind of particle</small></span><span class="fc">Mixture<small>two or more kinds, not bonded</small></span></div>' +
      '<div class="fc-row"><span class="fc leaf">Element<small>one kind of atom</small></span><span class="fc leaf">Compound<small>2+ elements bonded</small></span><span class="fc leaf">Homogeneous<small>same all through</small></span><span class="fc leaf">Heterogeneous<small>see different parts</small></span></div></div></details>'
  };
})();

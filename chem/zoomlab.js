/* asl.cool/chem: Look Closer, a hands-on lab (Unit 5: element, compound, homogeneous or heterogeneous mixture).
   Drag the zoom slider: a magnifying lens grows over the sample until you see its particles. Then follow the flow chart:
   one kind of particle (pure substance) or more (mixture)? Pure: one kind of atom (element) or more (compound)?
   Mixture: looks the same everywhere (homogeneous) or you can see parts (heterogeneous)?
   Familiar first: bins of bricks drawn like the Same Models lab (single bricks, identical models, mixed bins).
   Then real everyday samples with atoms in model-kit colors. */
(function () {
  'use strict';
  var C = window.Chem;
  var SHAPE = {
    H2O: [['O', 0, 0], ['H', -12, 9], ['H', 12, 9]], O2: [['O', -9, 0], ['O', 9, 0]], N2: [['N', -9, 0], ['N', 9, 0]], CO2: [['O', -18, 0], ['C', 0, 0], ['O', 18, 0]],
    He: [['He', 0, 0]], Ar: [['Ar', 0, 0]], S: [['S', 0, 0]], Fe: [['Fe', 0, 0]], Na: [['Na', 0, 0]], Cl: [['Cl', 0, 0]], SiO2: [['Si', 0, 0], ['O', -14, 0], ['O', 14, 0]],
    RB: [['R', -9, 0], ['B', 9, 0]], R: [['R', 0, 0]], B: [['B', 0, 0]], RRB: [['R', -18, 0], ['R', 0, 0], ['B', 18, 0]]
  };
  var BCOL = { R: '#ef4444', B: '#3b82f6' };
  /* kind: el, cmp, homo, het. parts: [shape, count]; lay: gas (spread), solid (grid), liquid (loose), split (het: each part in its own area), ionic (Na/Cl grid) */
  var REAL = [
    { n: 'a pure (24-karat) gold ring', eye: 'gold', parts: [['Au', 20]], lay: 'solid', k: 'el' },
    { n: 'helium in a balloon', eye: 'balloon', parts: [['He', 12]], lay: 'gas', k: 'el' },
    { n: 'oxygen gas in a tank', eye: 'jar', parts: [['O2', 10]], lay: 'gas', k: 'el' },
    { n: 'pure water', eye: 'water', parts: [['H2O', 14]], lay: 'liquid', k: 'cmp' },
    { n: 'carbon dioxide gas', eye: 'jar', parts: [['CO2', 9]], lay: 'gas', k: 'cmp' },
    { n: 'table salt', eye: 'salt', parts: [['NaCl', 20]], lay: 'ionic', k: 'cmp' },
    { n: 'salt water', eye: 'water', parts: [['H2O', 12], ['Na', 3], ['Cl', 3]], lay: 'liquid', k: 'homo' },
    { n: 'air', eye: 'jar', parts: [['N2', 8], ['O2', 3], ['Ar', 1]], lay: 'gas', k: 'homo' },
    { n: 'sand in water', eye: 'sand', parts: [['H2O', 8], ['SiO2', 8]], lay: 'split', k: 'het' },
    { n: 'iron filings and sulfur powder', eye: 'fes', parts: [['Fe', 10], ['S', 10]], lay: 'split', k: 'het' }
  ];
  SHAPE.Au = [['Au', 0, 0]];
  var FAM = [
    { n: 'a bin of single red bricks', parts: [['R', 16]], lay: 'solid', k: 'el' },
    { n: 'a bin of red-and-blue models, all the same', parts: [['RB', 10]], lay: 'liquid', k: 'cmp' },
    { n: 'a bin of the same 3-brick model', parts: [['RRB', 8]], lay: 'liquid', k: 'cmp' },
    { n: 'a bin of red and blue bricks, shaken together', parts: [['R', 9], ['B', 9]], lay: 'liquid', k: 'homo' },
    { n: 'a bin of single red bricks and red-and-blue models, all stirred together', parts: [['R', 8], ['RB', 6]], lay: 'liquid', k: 'homo' },
    { n: 'a bin with a pile of red bricks on one side and blue ones on the other', parts: [['R', 9], ['B', 9]], lay: 'split', k: 'het' },
    { n: 'a bin with models in one corner and single bricks in another', parts: [['RB', 6], ['B', 8]], lay: 'split', k: 'het' }
  ];
  var NAME = { el: 'Element', cmp: 'Compound', homo: 'Homogeneous mixture', het: 'Heterogeneous mixture' };
  var FNAME = { el: 'One kind of single brick', cmp: 'One kind of model', homo: 'Mixed evenly', het: 'In separate clumps' };
  var mode = 'fam', P = null, streak = 0;
  function fam() { return mode === 'fam'; }
  var W = 340, H = 240;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function spots(n, box, gap) {
    var out = [], tries = 0;
    while (out.length < n && tries < 4000) { tries++; var x = rnd(box[0], box[2]), y = rnd(box[1], box[3]); if (out.every(function (p) { return Math.hypot(p[0] - x, p[1] - y) > gap; })) out.push([x, y]); }
    while (out.length < n) out.push([rnd(box[0], box[2]), rnd(box[1], box[3])]);
    return out;
  }
  function make() {
    var s = C.pick(fam() ? FAM : REAL), p = { s: s, k: s.k, miss: 0, z: 0, atoms: [], bonds: [] };
    var box = [40, 40, W - 40, H - 40], k = fam() ? 1.25 : 1;
    if (s.lay === 'ionic') {
      for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) p.atoms.push({ e: (r + c) % 2 ? 'Cl' : 'Na', x: 95 + c * 30, y: 75 + r * 30, r: (r + c) % 2 ? 13 : 9 });
      return p;
    }
    if (s.lay === 'solid') {
      for (var r2 = 0; r2 < 4; r2++) for (var c2 = 0; c2 < 6; c2++) p.atoms.push({ e: s.parts[0][0], x: 95 + c2 * 30 + (r2 % 2) * (fam() ? 0 : 15) - (fam() ? 0 : 7), y: 75 + r2 * 30, r: 13 });
      return p;
    }
    s.parts.forEach(function (pt, i) {
      var bx = s.lay === 'split' ? (i === 0 ? [40, 40, W / 2 - 20, H - 40] : [W / 2 + 20, 40, W - 40, H - 40]) : box;
      if (s.lay === 'split' && !fam() && s.eye === 'sand') bx = i === 0 ? [40, 40, W - 40, H / 2 - 10] : [40, H / 2 + 20, W - 40, H - 36];
      if (!fam() && /^(SiO2|Fe|S)$/.test(pt[0])) {      // solids: a packed block of atoms (a grain or a chip), not loose molecules
        var cols = 5, gx = 22, x0 = (bx[0] + bx[2]) / 2 - (cols - 1) * gx / 2, y0 = bx[3] - 22 - 3 * gx;
        for (var g = 0; g < 4 * cols; g++) { var e = pt[0] === 'SiO2' ? ((g % cols + Math.floor(g / cols)) % 2 ? 'O' : 'Si') : pt[0]; p.atoms.push({ e: e, x: x0 + (g % cols) * gx, y: y0 + Math.floor(g / cols) * gx, r: e === 'O' ? 9 : 10 }); }
        return;
      }
      var sp = spots(pt[1], bx, s.lay === 'gas' ? 46 : fam() ? 40 : 34);
      sp.forEach(function (q) {
        var a = fam() ? 0 : rnd(0, Math.PI * 2), first = -1;
        SHAPE[pt[0]].forEach(function (at, j) {
          var x = q[0] + k * (at[1] * Math.cos(a) - at[2] * Math.sin(a)), y = q[1] + k * (at[1] * Math.sin(a) + at[2] * Math.cos(a));
          var rr = fam() ? 9 : at[0] === 'H' ? 6 : 10;
          p.atoms.push({ e: at[0], x: x, y: y, r: rr });
          if (j === 0) first = p.atoms.length - 1; else p.bonds.push([first, p.atoms.length - 1]);
        });
      });
    });
    return p;
  }
  function color(e) { return fam() ? BCOL[e] : C.col(e); }
  function particles() {
    var h = '';
    P.bonds.forEach(function (b) { var a = P.atoms[b[0]], c = P.atoms[b[1]]; h += '<line x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + c.x.toFixed(1) + '" y2="' + c.y.toFixed(1) + '" stroke="#cbd5e1" stroke-width="' + (fam() ? 7 : 4) + '" stroke-linecap="round"/>'; });
    P.atoms.forEach(function (a) {
      var c = color(a.e);
      if (fam()) h += '<rect x="' + (a.x - 9) + '" y="' + (a.y - 9) + '" width="18" height="18" rx="2.5" fill="' + c + '" stroke="#0009"/><rect x="' + (a.x - 4.5) + '" y="' + (a.y - 12) + '" width="9" height="3.5" rx="1" fill="' + c + '" stroke="#0009"/>';
      else h += '<circle cx="' + a.x.toFixed(1) + '" cy="' + a.y.toFixed(1) + '" r="' + a.r + '" fill="' + c + '" stroke="#0008"/>' + (a.r >= 9 ? '<text x="' + a.x.toFixed(1) + '" y="' + (a.y + 3.5).toFixed(1) + '" text-anchor="middle" font-size="' + (a.e.length > 1 ? 8 : 9) + '" font-weight="800" fill="' + (/^(He|H|Ar|Ag|Na|S|Au)$/.test(a.e) ? '#111827' : '#fff') + '">' + a.e + (P.s.lay === 'ionic' || (P.s.n === 'salt water' && (a.e === 'Na' || a.e === 'Cl')) ? (a.e === 'Na' ? '⁺' : '⁻') : '') + '</text>' : '');
    });
    return h;
  }
  function eye() {
    var s = P.s, h = '';
    if (fam()) return '<rect x="70" y="60" width="200" height="140" rx="10" fill="#334155" stroke="#94a3b8" stroke-width="3"/><rect x="62" y="48" width="216" height="20" rx="6" fill="#475569"/><text x="170" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="#cbd5e1">🧱 a closed bin</text>';
    var e = s.eye;
    if (e === 'gold') return '<circle cx="170" cy="125" r="62" fill="none" stroke="#eab308" stroke-width="20"/><circle cx="170" cy="125" r="62" fill="none" stroke="#fde68a" stroke-width="4" opacity=".6"/>';
    if (e === 'balloon') return '<ellipse cx="170" cy="105" rx="58" ry="70" fill="#f472b6"/><path d="M170 175 q-8 20 6 40" stroke="#cbd5e1" fill="none" stroke-width="2"/>';
    if (e === 'salt') { for (var i = 0; i < 60; i++) h += '<rect x="' + rnd(90, 250).toFixed(0) + '" y="' + rnd(150, 200).toFixed(0) + '" width="6" height="6" fill="#f8fafc" transform="rotate(' + rnd(0, 40).toFixed(0) + ')" transform-origin="center"/>'; return '<ellipse cx="170" cy="200" rx="100" ry="14" fill="#e2e8f0"/>' + h; }
    var glass = '<path d="M95 40 L110 215 H230 L245 40" fill="none" stroke="#e2e8f0" stroke-width="3"/>';
    if (e === 'water') return '<path d="M100 80 L110 215 H230 L240 80 Z" fill="#3b82f655"/>' + glass;
    if (e === 'jar') return glass + '<text x="170" y="135" text-anchor="middle" font-size="13" fill="#94a3b8">(clear gas)</text>';
    if (e === 'sand') { for (var j = 0; j < 70; j++) h += '<circle cx="' + rnd(115, 225).toFixed(0) + '" cy="' + rnd(190, 212).toFixed(0) + '" r="3" fill="#d6b48a"/>'; return '<path d="M100 80 L110 215 H230 L240 80 Z" fill="#3b82f655"/>' + h + glass; }
    if (e === 'fes') { for (var k = 0; k < 120; k++) h += '<circle cx="' + rnd(80, 260).toFixed(0) + '" cy="' + rnd(150, 205).toFixed(0) + '" r="2.4" fill="' + (k % 2 ? '#facc15' : '#64748b') + '"/>'; return '<ellipse cx="170" cy="208" rx="105" ry="10" fill="#334155"/>' + h; }
    return '';
  }
  function scene() {
    var z = P.z, R = z ? 10 + z * 2.2 : 0, h = '';
    h += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>' + eye();
    h += '<clipPath id="zlLens"><circle cx="' + W / 2 + '" cy="' + H / 2 + '" r="' + R + '"/></clipPath>';
    h += '<g clip-path="url(#zlLens)"><rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#0f1330"/>' + particles() + '</g>';
    if (z > 0 && z < 100) h += '<circle cx="' + W / 2 + '" cy="' + H / 2 + '" r="' + R + '" fill="none" stroke="#e2e8f0" stroke-width="5"/><line x1="' + (W / 2 + R * 0.7) + '" y1="' + (H / 2 + R * 0.7) + '" x2="' + (W / 2 + R * 0.7 + 30) + '" y2="' + (H / 2 + R * 0.7 + 30) + '" stroke="#a16207" stroke-width="9" stroke-linecap="round"/>';
    h += '<text x="14" y="22" font-size="12" font-weight="800" fill="#cbd5e1">' + (z < 5 ? '👀 with your eyes' : z < 100 ? (fam() ? '🔍 opening it up…' : '🔍 zooming in…') : (fam() ? '📦 inside the bin' : '🔬 particle view')) + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="the sample" style="width:100%;max-width:460px;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  var CSS = '<style>.zl .fb{display:block}.zl .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.zl .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.zl .sfb{margin-top:6px;font-size:15px}' +
    '.zl .ctl{display:flex;gap:8px;align-items:center;justify-content:center;margin-top:6px}.zl .ctl input{width:100%;max-width:420px}' +
    '.zl table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.zl table.map td,.zl table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.zl table.map th{background:#252a55}</style>';
  C.LAB_ZOOM = {
    id: 'zoomlab', title: 'Look Closer', icon: '🔍', unit: [5], lab: true,
    blurb: 'Zoom in until you see the particles. One kind or more? One kind of atom or more? Same everywhere or in parts? Sort brick bins first, then real stuff: element, compound, or which kind of mixture.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card zl"><div class="levelhead"><a class="back" href="#/unit/5">↩ Return to Unit 5</a><h2>🔍 Look Closer</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="zlM"><button class="chipbtn" data-m="fam">🧱 Brick bins</button><button class="chipbtn" data-m="real">⚛️ Real stuff</button><span class="streak" id="zlS"></span></div><div id="zlB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: classifying matter</summary><ul><li><b>Pure substance</b>: only one kind of particle. <b>Element</b> if that particle has one kind of atom (He, O₂, Au). <b>Compound</b> if it has two or more kinds bonded together (H₂O, CO₂, NaCl).</li><li><b>Mixture</b>: two or more kinds of particles, not bonded to each other. <b>Homogeneous</b> = the same everywhere (salt water, air). <b>Heterogeneous</b> = you can see different parts (sand in water).</li><li>O₂ is still an <b>element</b>: two atoms, but the same kind.</li></ul></details>';
      var B = stage.querySelector('#zlB');
      stage.querySelectorAll('#zlM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function draw() { B.querySelector('#zlV').innerHTML = scene(); }
      function fresh() {
        stage.querySelectorAll('#zlM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#zlS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make();
        B.innerHTML = '<div class="qbox"><b>Step 1:</b> Here is <b>' + P.s.n + '</b>. Slide the zoom all the way to see its particles.</div><div id="zlV"></div><div class="ctl"><span>👀</span><input type="range" id="zlIn" min="0" max="100" value="0"><span>🔬</span></div><div id="zlQ"></div>';
        var In = B.querySelector('#zlIn');
        In.oninput = function () { P.z = +In.value; draw(); if (P.z >= 100 && !P.seen) { P.seen = true; setTimeout(q1, 300); } };
        draw();
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#zlQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) { Q.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); cb(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function pure() { return P.k === 'el' || P.k === 'cmp'; }
      function q1() {
        var word = fam() ? 'kinds of pieces (a single brick and a model count as different kinds)' : 'kinds of particles (a molecule counts as one particle; in a crystal like salt, the repeating pattern counts as one kind)';
        q('<b>Step 2:</b> How many different ' + word + ' do you see?', [{ h: 'Just one kind', ok: pure() }, { h: 'Two or more kinds', ok: !pure() }],
          pure() ? 'Every ' + (fam() ? 'piece' : 'particle') + ' is the same, so it’s a <b>pure substance</b>.' : 'There are different ' + (fam() ? 'pieces' : 'particles') + ' mixed in, not bonded to each other: a <b>mixture</b>.', q2);
      }
      function q2() {
        if (pure()) q('<b>Step 3:</b> Look at one ' + (fam() ? 'piece' : 'particle') + '. How many ' + (fam() ? 'brick colors' : 'kinds of atoms (colors)') + ' does it have?', [{ h: 'One kind', ok: P.k === 'el' }, { h: 'Two or more kinds', ok: P.k === 'cmp' }],
          P.k === 'el' ? 'Only one ' + (fam() ? 'color' : 'kind of atom') + (P.s.parts[0][0] === 'O2' ? ' (two O atoms, but both are O)' : '') + ': an <b>element</b>.' : 'Two or more ' + (fam() ? 'colors' : 'kinds of atoms') + ' bonded together: a <b>compound</b>.', q3);
        else { if (!fam()) { P.z = 0; B.querySelector('#zlIn').value = 0; draw(); } q('<b>Step 3:</b> ' + (fam() ? 'Look at the whole bin. If you took a scoop from anywhere, would every scoop look the same?' : 'Zoomed back out. With just your eyes, does it look the same everywhere?'), [{ h: 'Same everywhere', ok: P.k === 'homo' }, { h: 'I can see different parts', ok: P.k === 'het' }],
          P.k === 'homo' ? 'It’s evenly mixed, so every bit looks the same: <b>homogeneous</b>.' : 'The parts stay separate, so you can see them: <b>heterogeneous</b>.', q3); }
      }
      function q3() {
        q('<b>Step 4:</b> So ' + P.s.n + ' is…', C.shuffle(['el', 'cmp', 'homo', 'het'].map(function (k) { return { h: fam() ? FNAME[k] + ' (' + NAME[k].toLowerCase() + ')' : NAME[k], ok: k === P.k }; })),
          'Flow chart: one kind of particle → pure (one kind of atom = element, more = compound). Two or more kinds → mixture (same everywhere = homogeneous, parts = heterogeneous).', done);
      }
      function done() {
        var Q = B.querySelector('#zlQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#zlS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = '🎉 ' + P.s.n[0].toUpperCase() + P.s.n.slice(1) + ': <b>' + NAME[P.k].toLowerCase() + '</b>.' + (fam() ? '' :
          '<table class="map"><tr><th>🧱 Brick bin</th><th>⚛️ Matter</th></tr><tr><td>a brick color</td><td>a kind of atom</td></tr><tr><td>only single bricks of one color</td><td>element</td></tr><tr><td>only one kind of model</td><td>compound</td></tr><tr><td>loose pieces stirred evenly</td><td>homogeneous mixture</td></tr><tr><td>pieces in separate clumps</td><td>heterogeneous mixture</td></tr><tr><td colspan="2">⚠️ <b>Where the model breaks:</b> in a real homogeneous mixture the parts are mixed down to single particles, far too small to see. If you can see pieces (like trail mix), it is heterogeneous.</td></tr></table>');
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="zlN">Next →</button>' + (fam() ? '<button class="btn" id="zlR">⚛️ Try real stuff</button>' : '') + '</div></div>';
        Q.querySelector('#zlN').onclick = fresh;
        var r = Q.querySelector('#zlR'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
  C._zl = { make: function (m) { mode = m; return make(); }, REAL: REAL, FAM: FAM };
})();

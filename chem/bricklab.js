/* asl.cool/chem: Same Models or New Models?, a hands-on lab (Unit 5: physical vs. chemical changes).
   Bricks first: little models snapped together from colored bricks. Watch something happen to them: are the SAME models
   still there (just moved: physical), or were they unsnapped and rebuilt into NEW models (chemical)?
   Then the same picture is molecules: each brick color is an element (model-kit colors), each model is a molecule. */
(function () {
  'use strict';
  var C = window.Chem;
  /* molecule shapes: [element, dx, dy] */
  var SHAPE = {
    H2O: [['O', 0, 0], ['H', -13, 10], ['H', 13, 10]], H2: [['H', -7, 0], ['H', 7, 0]], O2: [['O', -10, 0], ['O', 10, 0]], N2: [['N', -10, 0], ['N', 10, 0]],
    CO2: [['O', -19, 0], ['C', 0, 0], ['O', 19, 0]], CH4: [['C', 0, 0], ['H', -14, -9], ['H', 14, -9], ['H', -14, 11], ['H', 14, 11]],
    NH3: [['N', 0, -3], ['H', -14, 9], ['H', 0, 15], ['H', 14, 9]], I2: [['I', -10, 0], ['I', 10, 0]]
  };
  /* scenes: kind p = physical, c = chemical; a/b = layout before/after: s solid, l liquid, g gas */
  var REAL = [
    { k: 'p', name: 'Ice melts', a: [['H2O', 9]], b: [['H2O', 9]], la: 's', lb: 'l', clue: 'It changed state (solid → liquid)' },
    { k: 'p', name: 'Water boils', a: [['H2O', 9]], b: [['H2O', 9]], la: 'l', lb: 'g', clue: 'It changed state (liquid → gas)' },
    { k: 'p', name: 'Iodine crystals turn to purple vapor', a: [['I2', 9]], b: [['I2', 9]], la: 's', lb: 'g', clue: 'It changed state (solid → gas)' },
    { k: 'p', name: 'Oxygen and nitrogen mix (that’s air)', a: [['O2', 4], ['N2', 5]], b: [['O2', 4], ['N2', 5]], la: 'split', lb: 'g', clue: 'Two things just mixed' },
    { k: 'c', name: 'Hydrogen burns: 2H₂ + O₂ → 2H₂O', a: [['H2', 6], ['O2', 3]], b: [['H2O', 6]], la: 'g', lb: 'g', clue: 'Heat and light (a flame)' },
    { k: 'c', name: 'A gas stove burns methane: CH₄ + 2O₂ → CO₂ + 2H₂O', a: [['CH4', 2], ['O2', 4]], b: [['CO2', 2], ['H2O', 4]], la: 'g', lb: 'g', clue: 'Heat and light (a flame)' },
    { k: 'c', name: 'Electricity splits water: 2H₂O → 2H₂ + O₂', a: [['H2O', 6]], b: [['H2', 6], ['O2', 3]], la: 'l', lb: 'g', clue: 'Bubbles of a new gas' },
    { k: 'c', name: 'Making ammonia: N₂ + 3H₂ → 2NH₃', a: [['N2', 2], ['H2', 6]], b: [['NH3', 4]], la: 'g', lb: 'g', clue: 'A new smell (ammonia)' }
  ];
  var BRICK_C = ['Unsnap every brick and build new models', 'Take the models apart and rebuild', 'Trade bricks and snap together something new'];
  var mode = 'brick', P = null, streak = 0, raf = 0;
  function brick() { return mode === 'brick'; }
  var W = 430, H = 240;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  /* centers for n molecules in a layout */
  function spots(n, lay) {
    var out = [], i, cols, gap, x0, y0;
    if (lay === 's') { cols = 3; gap = brick() ? 50 : 42; x0 = W / 2 - gap; y0 = H / 2 - gap * (Math.ceil(n / cols) - 1) / 2; for (i = 0; i < n; i++) out.push([x0 + (i % cols) * gap, y0 + Math.floor(i / cols) * gap]); return out; }
    if (lay === 'l') { cols = 3; gap = 68; x0 = W / 2 - gap; y0 = H - 40 - gap * (Math.ceil(n / cols) - 1); for (i = 0; i < n; i++) out.push([x0 + (i % cols) * gap + rnd(-10, 10), y0 + Math.floor(i / cols) * gap + rnd(-8, 8)]); return out; }
    if (lay === 'split') { for (i = 0; i < n; i++) out.push([i < 4 ? 60 + (i % 2) * 60 : W - 120 + (i % 2) * 60, 55 + Math.floor((i < 4 ? i : i - 4) / 2) * 55]); return out; }
    cols = 4; var rows = Math.ceil(n / cols), cw = (W - 60) / cols, rh = (H - 50) / Math.max(rows, 2);
    for (i = 0; i < n; i++) out.push([30 + cw * ((i % cols) + 0.5) + rnd(-cw * 0.25, cw * 0.25), 25 + rh * (Math.floor(i / cols) + 0.5) + rnd(-rh * 0.2, rh * 0.2)]);
    return C.shuffle(out);
  }
  /* list of atoms {e, x, y, m} for the molecules placed at spots; m = which molecule */
  function place(list, lay) {
    var mols = []; list.forEach(function (q) { for (var i = 0; i < q[1]; i++) mols.push(q[0]); });
    var sp = spots(mols.length, lay), atoms = [];
    var k = brick() ? 0.95 : 1.1;
    mols.forEach(function (f, m) { var a = brick() ? 0 : rnd(-0.4, 0.4); SHAPE[f].forEach(function (s, j) { atoms.push({ e: s[0], x: sp[m][0] + k * (s[1] * Math.cos(a) - s[2] * Math.sin(a)), y: sp[m][1] + k * (s[1] * Math.sin(a) + s[2] * Math.cos(a)), m: m, j: j, cx: sp[m][0], cy: sp[m][1] }); }); });
    return atoms;
  }
  function make() {
    var sc = C.pick(REAL), p = { sc: sc };
    p.A = place(sc.a, sc.la); p.B = place(sc.b, sc.lb);
    /* pair each starting atom with an ending atom of the same element; for a physical change, keep each molecule's atoms together */
    var used = {}, map = [];
    if (sc.k === 'p') { p.A.forEach(function (a, i) { map[i] = i; }); }
    else p.A.forEach(function (a, i) { for (var j = 0; j < p.B.length; j++) if (!used[j] && p.B[j].e === a.e) { used[j] = 1; map[i] = j; break; } });
    p.map = map;
    if (brick()) p.act = sc.k === 'c' ? C.pick(BRICK_C) : sc.la === 'split' ? 'Mix two kinds of models together' : sc.lb === 'l' ? 'Unpack the box and dump them in a bin' : 'Spread them all across the floor';
    return p;
  }
  function piece(e, x, y) {
    var c = C.col(e), r = e === 'H' ? 8 : 11;
    if (brick()) { var s = e === 'H' ? 15 : 20; return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"><rect x="' + (-s / 2) + '" y="' + (-s / 2) + '" width="' + s + '" height="' + s + '" rx="2.5" fill="' + c + '" stroke="#0009" stroke-width="1.2"/><rect x="' + (-s / 4) + '" y="' + (-s / 2 - 3) + '" width="' + s / 2 + '" height="3.5" rx="1" fill="' + c + '" stroke="#0009" stroke-width="1"/></g>'; }
    return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + c + '" stroke="#0008" stroke-width="1.2"/>' + (r > 7 ? '<text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="900" fill="' + (e === 'C' || e === 'I' ? '#fff' : '#111') + '">' + e + '</text>' : '');
  }
  function frame(f) {
    var h = '', A = P.A, B = P.B, chem = P.sc.k === 'c';
    var ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
    var pos = [];
    A.forEach(function (a, i) {
      var b = B[P.map[i]], x, y;
      if (!chem) { var t = ease(f); x = a.x + (b.x - a.x) * t; y = a.y + (b.y - a.y) * t; }
      else if (f < 0.4) { var u = ease(f / 0.4); x = a.x + (a.x - a.cx) * 1.4 * u; y = a.y + (a.y - a.cy) * 1.4 * u; }          // unsnap: pieces pull apart
      else { var v = ease((f - 0.4) / 0.6), sx = a.x + (a.x - a.cx) * 1.4, sy = a.y + (a.y - a.cy) * 1.4; x = sx + (b.x - sx) * v; y = sy + (b.y - sy) * v; }
      pos[i] = [x, y];
    });
    var bonds = '', bw = brick() ? 7 : 4, bc = brick() ? '#cbd5e1' : '#e5e7eb';
    function link(list, xy, op) { var first = {}; list.forEach(function (a, i) { if (a.j === 0) first[a.m] = i; }); list.forEach(function (a, i) { if (a.j > 0) { var c = xy(first[a.m]), d = xy(i); bonds += '<line x1="' + c[0].toFixed(1) + '" y1="' + c[1].toFixed(1) + '" x2="' + d[0].toFixed(1) + '" y2="' + d[1].toFixed(1) + '" stroke="' + bc + '" stroke-width="' + bw + '" stroke-linecap="round" opacity="' + op + '"/>'; } }); }
    if (!chem) link(A, function (i) { return pos[i]; }, 0.8);
    else if (f < 0.12) link(A, function (i) { return pos[i]; }, (0.8 * (1 - f / 0.12)).toFixed(2));
    else if (f > 0.88) { var inv = []; P.map.forEach(function (j, i) { inv[j] = i; }); link(B, function (j) { return pos[inv[j]]; }, (0.8 * (f - 0.88) / 0.12).toFixed(2)); }
    A.forEach(function (a, i) { h += piece(a.e, pos[i][0], pos[i][1]); });
    h = bonds + h;
    var shine = chem && f > 0.35 && f < 0.5 ? '<text x="' + W / 2 + '" y="30" text-anchor="middle" font-size="22">' + (brick() ? '🔧' : '💥') + '</text>' : '';
    var floor = (!brick() && (P.sc.la === 's' || P.sc.la === 'l' || P.sc.lb === 'l')) ? '<rect x="6" y="6" width="' + (W - 12) + '" height="' + (H - 12) + '" rx="14" fill="none" stroke="#3a3f6b" stroke-width="2"/>' : '<rect x="6" y="6" width="' + (W - 12) + '" height="' + (H - 12) + '" rx="14" fill="none" stroke="#3a3f6b" stroke-width="2" stroke-dasharray="6 6"/>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="the pieces">' + floor + h + shine + '</svg>';
  }
  var SQ = { H: '⬜', O: '🟥', C: '⬛', N: '🟦', I: '🟪' };
  function countTxt(list) { return list.map(function (q) { return q[1] + ' × ' + (brick() ? '<span style="letter-spacing:3px">' + SHAPE[q[0]].map(function (s) { return SQ[s[0]]; }).join('') + '</span>' : C.fmt(q[0])); }).join(' + '); }
  function cname(e) { return { H: 'white', O: 'red', C: 'black', N: 'blue', I: 'purple' }[e] || e; }
  var CSS = '<style>.bk svg{width:100%;height:auto;display:block;max-width:520px;margin:0 auto}.bk .fb{display:block}.bk .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.bk .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.bk .sfb{margin-top:6px;font-size:15px}' +
    '.bk .bar{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:14px;color:#a4aaca;margin-top:4px}.bk .scn{font-size:18px;font-weight:800;margin:6px 0 2px}' +
    '.bk table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.bk table.map td,.bk table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.bk table.map th{background:#252a55}</style>';
  C.LAB_BRICK = {
    id: 'bricklab', title: 'Same Models or New Models?', icon: '🧱', unit: [5], lab: true,
    blurb: 'Snap-together bricks: did the models just move around, or were they taken apart and rebuilt into new ones? Then the same picture with real molecules: physical or chemical change?',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card bk"><div class="levelhead"><a class="back" href="#/unit/5">↩ Return to Unit 5</a><h2>🧱 Same Models or New Models?</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="bkM"><button class="chipbtn" data-m="brick">🧱 Bricks</button><button class="chipbtn" data-m="real">⚗️ Real molecules</button><span class="streak" id="bkS"></span></div><div id="bkB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: physical vs. chemical</summary><ul><li><b>Physical change:</b> the same molecules, just moved: closer, farther, mixed or a new shape. Melting, boiling, freezing, dissolving, mixing, cutting.</li><li><b>Chemical change:</b> bonds break and atoms rebuild into <b>new molecules</b>, a new substance. Burning, rusting, cooking, rotting.</li><li>Clues of a chemical change: a new gas (bubbles), a color change, heat or light, a new solid (precipitate), a new smell.</li><li>The atoms are never lost or created: you can count the same bricks before and after.</li></ul></details>';
      var B = stage.querySelector('#bkB');
      stage.querySelectorAll('#bkM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function fresh() {
        cancelAnimationFrame(raf);
        stage.querySelectorAll('#bkM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#bkS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make(); P.miss = 0;
        B.innerHTML = '<div class="scn">' + (brick() ? '🧱 ' + P.act : '⚗️ ' + P.sc.name) + '</div><div class="bar"><span>Before: ' + countTxt(P.sc.a) + '</span></div><div id="bkV">' + frame(0) + '</div><div class="bar" id="bkAfter"></div>' +
          '<div class="actions"><button class="btn primary" id="bkGo">▶ Watch it happen</button></div><div id="bkQ"></div>';
        B.querySelector('#bkGo').onclick = function () { this.parentNode.style.display = 'none'; play(function () { B.querySelector('#bkAfter').innerHTML = '<span>After: ' + countTxt(P.sc.b) + '</span>'; q1(); }); };
      }
      function play(cb) {
        var V = B.querySelector('#bkV'), t0 = performance.now(), dur = P.sc.k === 'c' ? 3000 : 2200;
        cancelAnimationFrame(raf);
        (function st(t) { if (!V.isConnected) return; var f = Math.min(1, (t - t0) / dur); V.innerHTML = frame(f); if (f < 1) raf = requestAnimationFrame(st); else cb(); })(t0);
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#bkQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) cb(); else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function q1() {
        var chem = P.sc.k === 'c', w = brick() ? 'models' : 'molecules';
        q('<b>Step 1:</b> Look at the before and after. Are they the <b>same ' + w + '</b>, just moved? Or <b>new ' + w + '</b>?',
          C.shuffle([{ h: 'Same ' + w + ', just moved', ok: !chem }, { h: 'New ' + w + ' were built', ok: chem }]),
          chem ? 'Before: ' + countTxt(P.sc.a) + '. After: ' + countTxt(P.sc.b) + '. Those are different ' + w + ': the pieces came apart and snapped together a new way.' :
            'Before and after are both ' + countTxt(P.sc.a) + '. Every ' + (brick() ? 'model' : 'molecule') + ' stayed in one piece. They just ' + (P.sc.la === 'split' ? 'mixed' : 'moved ' + (P.sc.lb === 'g' ? 'far apart' : 'around')) + '.', q2);
      }
      function q2() {
        var chem = P.sc.k === 'c';
        q('<b>Step 2:</b> So what kind of change was it?', C.shuffle([{ h: '🔄 Physical change', ok: !chem }, { h: '⚗️ Chemical change', ok: chem }]),
          'New ' + (brick() ? 'models' : 'molecules (a new substance)') + ' = <b>chemical</b>. Same ones, just moved = <b>physical</b>.', q3);
      }
      function q3() {
        var chem = P.sc.k === 'c';
        if (brick()) {
          q('<b>Step 3:</b> Count the bricks of each color. After the change, are there more, fewer or the same?', C.shuffle([{ h: 'The same bricks', ok: true }, { h: 'More bricks', ok: false }, { h: 'Fewer bricks', ok: false }]),
            'Nothing was thrown out or bought. ' + bricks(P.sc.a) + ' before, ' + bricks(P.sc.b) + ' after. Atoms are the same: never lost or made, just rearranged.', done);
        } else {
          var all = ['It changed state (solid → liquid)', 'It changed state (liquid → gas)', 'It changed state (solid → gas)', 'Two things just mixed', 'Heat and light (a flame)', 'Bubbles of a new gas', 'A new smell (ammonia)'];
          var wrong = C.shuffle(all.filter(function (x) { return x !== P.sc.clue && (chem ? all.indexOf(x) < 4 : all.indexOf(x) >= 4); })).slice(0, 2);
          q('<b>Step 3:</b> In real life, what would you <b>see</b> that matches this?', C.opts(P.sc.clue, wrong),
            chem ? 'A chemical change gives clues like a flame, bubbles of a new gas, a color change or a new smell.' : 'A physical change looks like a change of state, shape or mixing, with no new substance.', done);
        }
      }
      function bricks(list) { var c = {}; list.forEach(function (q) { SHAPE[q[0]].forEach(function (s) { c[s[0]] = (c[s[0]] || 0) + q[1]; }); }); return Object.keys(c).map(function (e) { return c[e] + ' ' + cname(e); }).join(', '); }
      function done() {
        var Q = B.querySelector('#bkQ'), chem = P.sc.k === 'c'; if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#bkS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = brick() ? '🎉 ' + (chem ? '<b>New models</b> from the same bricks. In chemistry that’s a <b>chemical change</b>.' : '<b>Same models</b>, just moved. In chemistry that’s a <b>physical change</b>.') :
          '🎉 <b>' + (chem ? 'Chemical' : 'Physical') + ' change.</b> ' + (chem ? 'New molecules, same atoms.' : 'Same molecules, just moved.') +
          '<table class="map"><tr><th>🧱 Bricks</th><th>⚗️ Chemistry</th></tr><tr><td>one brick</td><td>one atom (same colors as model kits)</td></tr><tr><td>a snapped-together model</td><td>a molecule</td></tr><tr><td>same models, moved around</td><td>physical change</td></tr><tr><td>unsnapped and rebuilt</td><td>chemical change</td></tr><tr><td>same bricks before and after</td><td>atoms are never lost or made</td></tr><tr><td colspan="2">⚠️ <b>Where the model breaks:</b> real atoms are not bricks. When salt dissolves, it splits into Na⁺ and Cl⁻ ions, which can look like “unsnapping,” but no new substance is made: dissolving is still a physical change.</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn" id="bkW">↺ Watch again</button><button class="btn primary" id="bkN">Next →</button>' + (brick() ? '<button class="btn" id="bkR">⚗️ Try real molecules</button>' : '') + '</div></div>';
        Q.querySelector('#bkN').onclick = fresh;
        Q.querySelector('#bkW').onclick = function () { play(function () {}); };
        var r = Q.querySelector('#bkR'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
  C._bk = { make: function (m) { mode = m; return make(); }, SHAPE: SHAPE, REAL: REAL };
})();

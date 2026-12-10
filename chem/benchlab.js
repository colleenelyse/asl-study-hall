/* asl.cool/chem: Test Bench, a hands-on lab (Unit 4: metals, nonmetals and metalloids by their properties).
   Three tests on a mystery sample, run in any order: 🔦 shine a light (luster), 🔨 tap it with a hammer (malleable or
   brittle), 🔋 put it in a circuit with a bulb (conducts well, a little, or not at all). The results fill a table,
   then classify it. Familiar first: everyday things (foil, a penny, a paper clip, a piece of a solar cell, a plastic spoon,
   chalk, a crayon). Then real elements, plus where they sit on the periodic table (left, staircase, right). */
(function () {
  'use strict';
  var C = window.Chem;
  /* [name, color, shape, kind 0 metal / 1 nonmetal / 2 metalloid, note] */
  var FAM = [['aluminum foil', '#d1d5db', 'sheet', 0, 'It’s made of aluminum, a metal.'], ['a penny', '#c2703d', 'coin', 0, 'Pennies are coated with copper, a metal.'], ['a steel paper clip', '#9ca3af', 'clip', 0, 'Steel is mostly iron, a metal.'],
    ['a piece of a solar cell', '#334155', 'chunk', 2, 'Solar cells are made of silicon, a metalloid. It’s shiny, snaps, and conducts a little: in between.'],
    ['a plastic spoon', '#f8fafc', 'spoon', 1, 'Plastic is made of nonmetals (carbon and hydrogen).'], ['a piece of chalk', '#f1f5f9', 'stick', 1, 'Chalk (calcium carbonate) is an ionic compound, not a metal: it’s dull, crumbles, and doesn’t conduct.'], ['a crayon', '#2563eb', 'stick', 1, 'Wax is made of carbon and hydrogen, both nonmetals.']];
  var REAL = [['copper (Cu)', '#c2703d', 'chunk', 0], ['aluminum (Al)', '#d1d5db', 'chunk', 0], ['iron (Fe)', '#9ca3af', 'chunk', 0], ['magnesium (Mg)', '#e5e7eb', 'ribbon', 0], ['zinc (Zn)', '#cbd5e1', 'chunk', 0],
    ['sulfur (S)', '#facc15', 'pile', 1], ['red phosphorus (P)', '#b91c1c', 'pile', 1],
    ['silicon (Si)', '#6b7280', 'chunk', 2], ['boron (B)', '#3f3f46', 'chunk', 2], ['germanium (Ge)', '#a1a1aa', 'chunk', 2], ['antimony (Sb)', '#94a3b8', 'chunk', 2]];
  var KIND = ['metal', 'nonmetal', 'metalloid'];
  var RES = { shine: ['✨ shiny', '🌑 dull', '✨ shiny'], tap: ['🔨 flattens (bends)', '💥 shatters', '💥 shatters'], bulb: ['💡 bright', '⚫ stays off', '🔅 dim'] };
  var mode = 'fam', P = null, streak = 0;
  function fam() { return mode === 'fam'; }
  function make() { var it = C.pick(fam() ? FAM : REAL); return { n: it[0], col: it[1], sh: it[2], k: it[3], note: it[4] || '', done: {}, cur: null, t: 0, miss: 0 }; }
  function sample(p, x, y, broke, flat) {
    var c = p.col, h = '', sx = flat ? 1.35 : 1, sy = flat ? 0.55 : 1;
    if (broke) {
      [[-40, 10, 9, 10], [-22, 4, 13, -25], [-4, 11, 11, 40], [14, 3, 14, 10], [32, 10, 10, -35], [46, 6, 7, 60], [-54, 8, 6, 15]].forEach(function (f) {
        var fx = x + f[0], fy = y + f[1], s = f[2];
        h += '<path d="M' + (fx - s) + ' ' + (fy + s * 0.5) + ' L' + (fx - s * 0.4) + ' ' + (fy - s * 0.7) + ' L' + (fx + s * 0.8) + ' ' + (fy - s * 0.4) + ' L' + (fx + s) + ' ' + (fy + s * 0.6) + ' Z" fill="' + c + '" stroke="#0008" stroke-width="1.2" transform="rotate(' + f[3] + ' ' + fx + ' ' + fy + ')"/>';
      });
      return h;
    }
    h += '<g transform="translate(' + x + ' ' + y + ') scale(' + sx + ' ' + sy + ') translate(' + (-x) + ' ' + (-y) + ')">';
    if (p.sh === 'sheet') h += '<path d="M' + (x - 36) + ' ' + (y + 6) + ' L' + (x - 28) + ' ' + (y - 10) + ' L' + (x + 34) + ' ' + (y - 8) + ' L' + (x + 38) + ' ' + (y + 8) + ' Z" fill="' + c + '" stroke="#6b7280"/>';
    else if (p.sh === 'coin') h += '<ellipse cx="' + x + '" cy="' + y + '" rx="22" ry="10" fill="' + c + '" stroke="#7c2d12" stroke-width="2"/>';
    else if (p.sh === 'clip') h += '<path d="M' + (x - 30) + ' ' + y + ' h56 a6 6 0 0 0 0 -12 h-50 a5 5 0 0 0 0 9 h42" fill="none" stroke="' + c + '" stroke-width="3"/>';
    else if (p.sh === 'stick') h += '<rect x="' + (x - 34) + '" y="' + (y - 6) + '" width="68" height="12" rx="' + (p.n.indexOf('crayon') >= 0 ? 3 : 6) + '" fill="' + c + '" stroke="#0006"/>';
    else if (p.sh === 'spoon') h += '<ellipse cx="' + (x - 20) + '" cy="' + y + '" rx="16" ry="10" fill="' + c + '" stroke="#94a3b8"/><rect x="' + (x - 6) + '" y="' + (y - 3) + '" width="44" height="6" rx="3" fill="' + c + '" stroke="#94a3b8"/>';
    else if (p.sh === 'ribbon') h += '<path d="M' + (x - 38) + ' ' + y + ' q20 -10 38 0 t38 0" fill="none" stroke="' + c + '" stroke-width="6"/>';
    else if (p.sh === 'pile') h += '<path d="M' + (x - 32) + ' ' + (y + 8) + ' Q' + x + ' ' + (y - 22) + ' ' + (x + 32) + ' ' + (y + 8) + ' Z" fill="' + c + '" stroke="#0006"/>';
    else h += '<path d="M' + (x - 26) + ' ' + (y + 10) + ' L' + (x - 30) + ' ' + (y - 4) + ' L' + (x - 10) + ' ' + (y - 16) + ' L' + (x + 22) + ' ' + (y - 12) + ' L' + (x + 30) + ' ' + (y + 4) + ' L' + (x + 18) + ' ' + (y + 12) + ' Z" fill="' + c + '" stroke="#0007" stroke-width="1.5"/>';
    return h + '</g>';
  }
  function pic(p) {
    var W = 340, H = 220, t = p.t, cur = p.cur, h = '', cx = 170, cy = 150, shiny = p.k !== 1;
    h += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/><rect x="20" y="166" width="300" height="12" rx="3" fill="#78350f"/>';
    var broke = !!(p.done.tap || (cur === 'tap' && t > 0.5)) && p.k !== 0, flat = !!(p.done.tap || (cur === 'tap' && t > 0.5)) && p.k === 0;
    h += sample(p, cx, cy, broke, flat);
    if (cur === 'shine') {
      h += '<rect x="22" y="40" width="44" height="22" rx="5" fill="#334155" transform="rotate(25 44 51)"/><path d="M62 62 L' + (cx - 40) + ' ' + (cy - 14) + ' L' + (cx + 40) + ' ' + (cy - 10) + ' L70 48 Z" fill="#fef9c3" opacity="' + (0.35 * Math.min(1, t * 3)).toFixed(2) + '"/>';
      if (shiny && t > 0.3) for (var i = 0; i < 4; i++) { var gx = cx - 24 + i * 16, gy = cy - 10 - (i % 2) * 8, s = 4 + 3 * Math.abs(Math.sin(t * 9 + i)); h += '<path d="M' + gx + ' ' + (gy - s) + ' L' + (gx + 1.5) + ' ' + (gy - 1.5) + ' L' + (gx + s) + ' ' + gy + ' L' + (gx + 1.5) + ' ' + (gy + 1.5) + ' L' + gx + ' ' + (gy + s) + ' L' + (gx - 1.5) + ' ' + (gy + 1.5) + ' L' + (gx - s) + ' ' + gy + ' L' + (gx - 1.5) + ' ' + (gy - 1.5) + ' Z" fill="#fff"/>'; }
    }
    if (cur === 'tap') {
      var hy = t < 0.5 ? 40 + t * 2 * 80 : 120 - (t - 0.5) * 2 * 60;
      h += '<rect x="' + (cx - 4) + '" y="' + (hy - 50).toFixed(1) + '" width="8" height="50" fill="#a16207"/><rect x="' + (cx - 22) + '" y="' + (hy - 6).toFixed(1) + '" width="44" height="18" rx="3" fill="#64748b"/>';
      if (t > 0.48 && t < 0.62) h += '<text x="' + (cx + 34) + '" y="' + (cy - 26) + '" font-size="16" font-weight="900" fill="#fbbf24">' + (p.k === 0 ? 'clank' : 'crack!') + '</text>';
    }
    if (cur === 'bulb' || p.done.bulb) {
      var on = (cur !== 'bulb' || t > 0.35), glow = p.k === 0 ? 1 : p.k === 2 ? 0.35 : 0;
      h += '<rect x="22" y="70" width="34" height="56" rx="4" fill="#334155"/><text x="39" y="104" text-anchor="middle" font-size="12" fill="#fde68a">🔋</text>';
      h += '<path d="M56 90 H100 V40 H240 V40 M280 70 V' + (cy - 2) + ' H' + (cx + 36) + ' M56 110 H90 V' + (cy - 2) + ' H' + (cx - 36) + '" fill="none" stroke="#e2e8f0" stroke-width="2"/><path d="M240 40 H280 V60" fill="none" stroke="#e2e8f0" stroke-width="2"/>';
      if (on && glow) h += '<circle cx="280" cy="62" r="' + (14 + glow * 14) + '" fill="#fde047" opacity="' + (0.25 + glow * 0.35).toFixed(2) + '"/>';
      h += '<circle cx="280" cy="62" r="11" fill="' + (on && glow ? (glow === 1 ? '#fde047' : '#fef08a') : '#475569') + '" stroke="#e2e8f0" stroke-width="2"/><rect x="274" y="72" width="12" height="7" fill="#94a3b8"/>';
    }
    h += '<text x="' + cx + '" y="200" text-anchor="middle" font-size="14" fill="#cbd5e1">' + p.n + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="the test bench" style="width:100%;max-width:400px;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  var CSS = '<style>.tb .fb{display:block}.tb .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.tb .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.tb .sfb{margin-top:6px;font-size:15px}' +
    '.tb .grid2{display:grid;grid-template-columns:1.1fr 1fr;gap:10px;align-items:start}@media(max-width:620px){.tb .grid2{grid-template-columns:1fr}}.tb .tests{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px}' +
    '.tb table.res,.tb table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:15px}.tb table.res td,.tb table.res th,.tb table.map td,.tb table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.tb table.res th,.tb table.map th{background:#252a55}</style>';
  C.LAB_BENCH = {
    id: 'benchlab', title: 'Test Bench', icon: '🔦', unit: [4], lab: true,
    blurb: 'Shine a light on it, tap it with a hammer, and put it in a circuit. Shiny, bends and lights the bulb? Metal. Dull, shatters and no light? Nonmetal. Some of each? Metalloid.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card tb"><div class="levelhead"><a class="back" href="#/unit/4">↩ Return to Unit 4</a><h2>🔦 Test Bench</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="tbM"><button class="chipbtn" data-m="fam">📎 Everyday things</button><button class="chipbtn" data-m="real">⚗️ Real elements</button><span class="streak" id="tbS"></span></div><div id="tbB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: metal, nonmetal or metalloid</summary><table class="map"><tr><th></th><th>Shine (luster)</th><th>Hammer</th><th>Bulb</th><th>Periodic table</th></tr><tr><td><b>Metal</b></td><td>shiny</td><td>flattens (malleable)</td><td>bright (conducts)</td><td>left of the staircase</td></tr><tr><td><b>Metalloid</b></td><td>shiny</td><td>shatters (brittle)</td><td>dim (semiconductor)</td><td>along the staircase</td></tr><tr><td><b>Nonmetal</b></td><td>dull</td><td>shatters or crumbles</td><td>off</td><td>right of the staircase</td></tr></table></details>';
      var B = stage.querySelector('#tbB');
      stage.querySelectorAll('#tbM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function draw() { B.querySelector('#tbV').innerHTML = pic(P); }
      function table() {
        var row = function (k, lab) { return '<tr><td>' + lab + '</td><td>' + (P.done[k] ? '<b>' + RES[k][P.k] + '</b>' : '…') + '</td></tr>'; };
        return '<table class="res"><tr><th>Test</th><th>Result</th></tr>' + row('shine', '🔦 Shine a light') + row('tap', '🔨 Tap with a hammer') + row('bulb', '🔋 Circuit with a bulb') + '</table>';
      }
      function fresh() {
        stage.querySelectorAll('#tbM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#tbS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make();
        B.innerHTML = '<div class="qbox"><b>Step 1: Run all three tests</b> on <b>' + P.n + '</b>, in any order. <span style="font-size:13.5px;color:#fde68a">🥽 Goggles on for the hammer.</span></div>' +
          '<div class="grid2"><div><div id="tbV"></div><div class="tests"><button class="btn" data-t="shine">🔦 Shine a light</button><button class="btn" data-t="tap">🔨 Tap with a hammer</button><button class="btn" data-t="bulb">🔋 Circuit</button></div></div><div id="tbT">' + table() + '</div></div><div id="tbQ"></div>';
        B.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { if (P.cur) return; B.querySelectorAll('[data-t]').forEach(function (x) { x.disabled = true; }); test(b.dataset.t); }; });
        draw();
      }
      function test(k) {
        P.cur = k; var t0 = performance.now();
        (function st(t) {
          if (!B.isConnected) return; P.t = Math.min(1, (t - t0) / 1500); draw();
          if (P.t < 1) requestAnimationFrame(st);
          else { P.done[k] = 1; P.cur = null; P.t = 0; draw(); B.querySelectorAll('[data-t]').forEach(function (x) { x.disabled = !!P.done[x.dataset.t]; }); B.querySelector('#tbT').innerHTML = table(); if (P.done.shine && P.done.tap && P.done.bulb) classify(); }
        })(t0);
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#tbQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) { Q.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); cb(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
        Q.scrollIntoView({ block: 'nearest' });
      }
      function classify() {
        q('<b>Step 2:</b> ' + RES.shine[P.k].slice(2) + ', ' + RES.tap[P.k].slice(2) + ', bulb ' + RES.bulb[P.k].slice(2) + '. ' + (fam() ? 'Does it act like a metal, a nonmetal, or in between?' : 'Metal, nonmetal or metalloid?'),
          [0, 1, 2].map(function (i) { return { h: (fam() ? ['Acts like a metal', 'Acts like a nonmetal', 'In between (like a metalloid)'] : ['Metal', 'Nonmetal', 'Metalloid'])[i], ok: i === P.k }; }),
          'Metal: shiny + flattens + bright bulb. Nonmetal: dull + shatters + no light. Metalloid: shiny but shatters, and the bulb is dim (a little of each).', fam() ? done : where);
      }
      function where() {
        var spots = ['Left of the staircase (with most elements)', 'Right of the staircase (top right corner)', 'Right along the staircase line'];
        q('<b>Step 3:</b> Where is ' + P.n.replace(/ \(.*\)/, '') + ' on the periodic table?', spots.map(function (s, i) { return { h: s, ok: i === P.k }; }),
          'Metals are left of the zigzag staircase, nonmetals are to its right, and metalloids sit right on it (B, Si, Ge, As, Sb, Te).', done);
      }
      function done() {
        var Q = B.querySelector('#tbQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#tbS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = fam() ? '🎉 ' + P.note : '🎉 ' + P.n.charAt(0).toUpperCase() + P.n.slice(1) + ' is a <b>' + KIND[P.k] + '</b>.' +
          '<table class="map"><tr><th>📎 Everyday thing</th><th>⚗️ Acts like</th></tr><tr><td>foil, a penny, a paper clip</td><td>metals (Cu, Al, Fe)</td></tr><tr><td>a piece of a solar cell (silicon)</td><td>metalloids (Si, B, Ge): shiny, brittle, conduct a little</td></tr><tr><td>a plastic spoon, chalk, a crayon</td><td>nonmetals (S, P): dull, brittle, don’t conduct</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="tbN">Next →</button>' + (fam() ? '<button class="btn" id="tbR">⚗️ Try real elements</button>' : '') + '</div></div>';
        Q.querySelector('#tbN').onclick = fresh;
        var r = Q.querySelector('#tbR'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
  C._tb = { FAM: FAM, REAL: REAL, pic: function (m, it, st) { mode = m; var p = { n: it[0], col: it[1], sh: it[2], k: it[3], done: st.done || {}, cur: st.cur || null, t: st.t || 0 }; return pic(p); } };
})();

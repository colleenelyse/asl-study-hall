/* asl.cool/chem: Hammer Time, a hands-on lab (Unit 7: ionic vs. metallic properties: brittle vs. malleable, conductivity).
   Familiar first: a wall of fridge magnets (N red, S blue, alternating) vs. marbles in slime. Hit each with a hammer:
   the top rows slide over one spot. In the magnet wall, N now sits on N and S on S, so the rows push apart and it
   cracks. The marbles just slide along in the slime: it bends. Then real: an NaCl crystal (+ red, − blue, her colors)
   vs. copper (+ ions in a sea of electrons). Last: a battery test (solid salt, salt water, copper). */
(function () {
  'use strict';
  var C = window.Chem;
  var RED = '#dc2626', BLUE = '#2563eb';
  var mode = 'fam', P = null, streak = 0, raf = 0;
  function fam() { return mode === 'fam'; }
  var COLS = 5, ROWS = 4, CELL = 32, PW = 250, PH = 250;
  function make() { return { hit: [false, false], order: C.shuffle([0, 1]), miss: 0 }; }   // 0 = ionic / magnets, 1 = metal / slime
  /* f: 0 = before, 0..0.4 slide, 0.4..1 result (crack for ionic) */
  function panel(kind, f, ox, oy) {
    oy = oy || 0; return '<g transform="translate(0 ' + oy + ')">' + panel0(kind, f, ox) + '</g>';
  }
  function panel0(kind, f, ox) {
    var h = '', x0 = ox + 22, y0 = 62, slide = Math.min(1, f / 0.4) * CELL, after = Math.max(0, (f - 0.4) / 0.6);
    h += '<rect x="' + ox + '" y="4" width="' + PW + '" height="' + PH + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>';
    if (kind === 1) {      // the sea: slime or electrons, behind everything
      var bend = after * 10;
      h += '<path d="M' + (x0 - 8) + ' ' + (y0 - 8) + ' H' + (x0 + COLS * CELL + 8 + slide) + ' V' + (y0 + 2 * CELL) + ' L' + (x0 + COLS * CELL + 8) + ' ' + (y0 + 2 * CELL + 4) + ' V' + (y0 + ROWS * CELL + 8 + bend) + ' H' + (x0 - 8) + ' Z" fill="' + (fam() ? '#3b82f655' : '#2563eb33') + '" stroke="' + (fam() ? '#60a5fa' : '#3b82f6') + '" stroke-width="1.5"/>';
      if (!fam()) for (var e = 0; e < 40; e++) { var ex = x0 + ((e * 37) % (COLS * CELL)) + (e % 2 ? slide : 0) * ((e % 3) / 2), ey = y0 + ((e * 53) % (ROWS * CELL)); ex += Math.sin(Date.now() / 300 + e) * 4; h += '<circle cx="' + ex.toFixed(1) + '" cy="' + ey.toFixed(1) + '" r="2.6" fill="' + BLUE + '"/>'; }
    }
    var fly = kind === 0 ? after : 0;
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
      var top = r < 2, x = x0 + c * CELL + CELL / 2 + (top ? slide : 0), y = y0 + r * CELL + CELL / 2;
      if (top && fly) { x += fly * 8; y -= fly * 14; }
      if (kind === 1 && !top) y += after * 10 * (c / COLS);
      var plus = kind === 1 ? true : (r + c) % 2 === 0;
      h += piece(kind, plus, x, y);
    }
    if (kind === 0 && f > 0.35) {           // matching charges / poles now face each other: push marks
      for (c = 0; c < COLS - 1; c++) { var px = x0 + c * CELL + CELL / 2 + CELL; h += '<text x="' + px + '" y="' + (y0 + 2 * CELL + 5 - fly * 7) + '" text-anchor="middle" font-size="15" font-weight="900" fill="#f5c537" opacity="' + Math.min(1, (f - 0.35) * 5).toFixed(2) + '">⇅</text>'; }
      if (after > 0.3) h += '<path d="M' + (x0 - 6) + ' ' + (y0 + 2 * CELL + 2) + ' l20 -6 l16 8 l22 -7 l18 9 l24 -8 l22 7 l18 -6 l22 6" fill="none" stroke="#f87171" stroke-width="3"/>';
    }
    if (f >= 1) h += '<text x="' + (ox + PW / 2) + '" y="' + (PH - 8) + '" text-anchor="middle" font-size="15" font-weight="900" fill="' + (kind === 0 ? '#f87171' : '#22c55e') + '">' + (kind === 0 ? '💥 Cracked!' : '👍 It bent') + '</text>';
    h += '<text x="' + (ox + PW / 2) + '" y="28" text-anchor="middle" font-size="15" font-weight="800" fill="#eef0fa">' + label(kind) + '</text>';
    if (f > 0 && f < 0.45) h += '<text x="' + (ox + 6) + '" y="' + (y0 + 8) + '" font-size="24">🔨</text>';
    return h;
  }
  function label(kind) { return fam() ? (kind === 0 ? '🧲 Magnet wall' : '🫧 Marbles in slime') : (kind === 0 ? 'NaCl (ionic)' : 'Copper (metallic)'); }
  function piece(kind, plus, x, y) {
    var col = plus ? RED : BLUE, t = fam() ? (kind === 0 ? (plus ? 'N' : 'S') : '') : (kind === 0 ? (plus ? 'Na⁺' : 'Cl⁻') : 'Cu');
    if (fam() && kind === 0) return '<rect x="' + (x - 14) + '" y="' + (y - 14) + '" width="28" height="28" rx="5" fill="' + col + '" stroke="#0008"/><text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">' + t + '</text>';
    if (fam()) return '<circle cx="' + x + '" cy="' + y + '" r="13" fill="' + RED + '" stroke="#0008"/><circle cx="' + (x - 4) + '" cy="' + (y - 4) + '" r="3.5" fill="#fff" opacity=".55"/>';
    var r = kind === 0 && !plus ? 15 : 12;
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + col + '" stroke="#0008"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fff">' + t + '</text>';
  }
  function scene() {
    var nar = window.innerWidth < 560, h = '';
    for (var s = 0; s < 2; s++) { var k = P.order[s]; h += panel(k, P.hit[k] === true ? 1 : typeof P.hit[k] === 'number' ? P.hit[k] : 0, nar ? 5 : 5 + s * (PW + 14), nar ? s * (PH + 12) : 0); }
    return '<svg viewBox="0 0 ' + (nar ? PW + 10 : 2 * PW + 24) + ' ' + (nar ? 2 * PH + 20 : PH + 8) + '" role="img" aria-label="two solids"' + (nar ? ' style="max-width:360px;margin:0 auto"' : '') + '>' + h + '</svg>';
  }
  /* the battery test (real only): three samples, a bulb each */
  function battery(on) {
    var S = [['🧂 Solid salt', 'no'], ['💧 Salt water', 'yes'], ['🔌 Copper wire', 'yes']], h = '';
    var nar = window.innerWidth < 560;
    S.forEach(function (s, i) {
      var ox = nar ? 8 : 8 + i * 170, oy = nar ? i * 158 : 0, lit = on && s[1] === 'yes';
      h += '<g transform="translate(0 ' + oy + ')"><rect x="' + ox + '" y="6" width="160" height="150" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>' +
        '<text x="' + (ox + 80) + '" y="28" text-anchor="middle" font-size="14" font-weight="800" fill="#eef0fa">' + s[0] + '</text>' +
        '<circle cx="' + (ox + 80) + '" cy="66" r="20" fill="' + (lit ? '#fde047' : '#334155') + '" stroke="#94a3b8" stroke-width="2"' + (lit ? ' style="filter:drop-shadow(0 0 10px #fde047)"' : '') + '/>' +
        '<rect x="' + (ox + 72) + '" y="84" width="16" height="10" fill="#94a3b8"/><path d="M' + (ox + 30) + ' 130 H' + (ox + 130) + '" stroke="#94a3b8" stroke-width="3"/>' +
        (on ? '<text x="' + (ox + 80) + '" y="122" text-anchor="middle" font-size="12.5" fill="' + (lit ? '#22c55e' : '#f87171') + '" font-weight="800">' + (i === 0 ? 'ions locked in place' : i === 1 ? 'ions free to move' : 'electrons free to move') + '</text>' : '') +
        (on && lit ? '<circle r="3.5" fill="' + (i === 1 ? RED : BLUE) + '"><animateMotion dur="1.2s" repeatCount="indefinite" path="M' + (ox + 30) + ' 136 H' + (ox + 130) + '"/></circle>' + (i === 1 ? '<circle r="3.5" fill="' + BLUE + '"><animateMotion dur="1.2s" repeatCount="indefinite" path="M' + (ox + 130) + ' 142 H' + (ox + 30) + '"/></circle>' : '') : '') + '</g>';
    });
    return '<svg viewBox="0 0 ' + (nar ? 176 : 520) + ' ' + (nar ? 476 : 162) + '" role="img" aria-label="battery test" style="width:100%;height:auto;display:block;margin:8px auto 0;' + (nar ? 'max-width:260px' : '') + '">' + h + '</svg>';
  }
  var CSS = '<style>.hm svg{width:100%;height:auto;display:block}.hm .fb{display:block}.hm .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.hm .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.hm .sfb{margin-top:6px;font-size:15px}' +
    '.hm table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.hm table.map td,.hm table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.hm table.map th{background:#252a55}</style>';
  C.LAB_HAMMER = {
    id: 'hammerlab', title: 'Hammer Time', icon: '🔨', unit: [7], lab: true,
    blurb: 'Hit a wall of magnets and a pile of marbles in slime with a hammer: one cracks, one bends. Then do it to salt and copper, and test which ones carry electricity.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card hm"><div class="levelhead"><a class="back" href="#/unit/7">↩ Return to Unit 7</a><h2>🔨 Hammer Time</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="hmM"><button class="chipbtn" data-m="fam">🧲 Magnets & slime</button><button class="chipbtn" data-m="real">⚗️ Salt & copper</button><span class="streak" id="hmS"></span></div><div id="hmB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: ionic vs. metallic</summary><ul><li><b>Ionic</b> (like NaCl): + and − ions alternate in a crystal. Hit it and a layer slides one spot: now + sits on + and − on −, they push apart, and it <b>shatters (brittle)</b>.</li><li><b>Metallic</b> (like copper): + ions in a “sea” of electrons. Layers slide but the sea flows along, so it <b>bends (malleable)</b> and can be pulled into wire (ductile).</li><li><b>Conducting:</b> metals conduct as solids (electrons move). Ionic compounds conduct only when <b>melted or dissolved</b> (the ions can move). Solid salt does not.</li></ul></details>';
      var B = stage.querySelector('#hmB');
      stage.querySelectorAll('#hmM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function fresh() {
        cancelAnimationFrame(raf);
        stage.querySelectorAll('#hmM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#hmS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make();
        B.innerHTML = '<div id="hmV">' + scene() + '</div><div id="hmBat"></div><div id="hmQ"></div>';
        if (!fam()) (function loop() { if (!B.isConnected || mode !== 'real') return; if (!anim) B.querySelector('#hmV').innerHTML = scene(); raf = requestAnimationFrame(loop); })();   // electrons jiggle
        q1();
      }
      var anim = false;
      function hit(k, cb) {
        var t0 = performance.now(); anim = true;
        (function st(t) { if (!B.isConnected) return; var f = Math.max(0, Math.min(1, (t - t0) / 1800)); P.hit[k] = f >= 1 ? true : f; B.querySelector('#hmV').innerHTML = scene(); if (f < 1) requestAnimationFrame(st); else { anim = false; cb(); } })(t0);
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#hmQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) cb(); else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function q1() {
        q('<b>Step 1: Predict.</b> You hit both with a hammer. Which one <b>cracks</b>?', P.order.map(function (k) { return { h: label(k), ok: k === 0 }; }),
          fam() ? 'In the magnet wall, every N touches an S. If a row slides over one spot, N lands on N. What do matching poles do?' : 'In salt, every + touches a −. If a layer slides one spot, + lands on +. What do matching charges do?', q2);
      }
      function q2() {
        var Q = B.querySelector('#hmQ');
        Q.innerHTML = '<div class="qbox"><b>Step 2:</b> Hit each one. <div class="actions" style="margin-top:6px">' + P.order.map(function (k) { return '<button class="btn primary" data-h="' + k + '">🔨 Hit the ' + (fam() ? (k === 0 ? 'magnets' : 'marbles') : (k === 0 ? 'salt' : 'copper')) + '</button>'; }).join('') + '</div></div>';
        Q.querySelectorAll('[data-h]').forEach(function (b) { b.onclick = function () { b.disabled = true; var k = +b.dataset.h; hit(k, function () { if (P.hit[0] === true && P.hit[1] === true) setTimeout(q3, 600); }); }; });
      }
      function q3() {
        q('<b>Step 3:</b> Why did the ' + (fam() ? 'magnet wall' : 'salt') + ' crack?', C.opts(fam() ? 'The row slid over and N landed on N: they pushed apart' : 'The layer slid over and + landed on +: they pushed apart',
          [fam() ? 'Magnets are made of glass' : 'Salt is too light', fam() ? 'The slime was in the way' : 'Salt has a sea of electrons', 'The hammer was too heavy']),
          fam() ? 'Before: every N sat next to an S (they pull). After sliding one spot: N on N, S on S (they push). The two halves fly apart. The marbles have no poles, and the slime just flows along.' :
            'Before: every + sat next to a − (they pull). After sliding one spot: + on +, − on − (they push), so the crystal splits. In copper, the + ions sit in a sea of electrons that flows with them, so nothing pushes apart.', fam() ? done : q4);
      }
      function q4() {
        B.querySelector('#hmBat').innerHTML = battery(false);
        q('<b>Step 4:</b> Battery test. Which ones will light the bulb?', C.opts('Salt water and copper', ['Only copper', 'All three', 'Only solid salt']),
          'To carry electricity, something charged has to <b>move</b>. Copper: the electrons move. Salt water: dissolved Na⁺ and Cl⁻ ions move. Solid salt: the ions are locked in the crystal, so no.', function () { B.querySelectorAll('#hmQ button').forEach(function (b) { b.disabled = true; }); B.querySelector('#hmBat').innerHTML = battery(true); setTimeout(done, 1200); });
      }
      function done() {
        var Q = B.querySelector('#hmQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#hmS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = fam() ? '🎉 Matching poles push apart, so the magnet wall cracks. The slime flows along, so the marbles just bend.' :
          '🎉 Ionic: brittle, conducts only melted or dissolved. Metallic: bends, conducts as a solid.' +
          '<table class="map"><tr><th>🧲 Magnets & slime</th><th>⚗️ Salt & copper</th></tr><tr><td>N and S magnets, alternating</td><td>+ and − ions, alternating (ionic)</td></tr><tr><td>N lands on N → push apart → crack</td><td>+ lands on + → push apart → brittle</td></tr><tr><td>marbles</td><td>+ metal ions</td></tr><tr><td>the slime around them</td><td>the sea of electrons</td></tr><tr><td>slime flows along → it bends</td><td>electrons flow along → malleable</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="hmN">' + (fam() ? '⚗️ Now salt & copper' : 'Again ↺') + '</button></div></div>';
        Q.querySelector('#hmN').onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
})();

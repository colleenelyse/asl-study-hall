/* asl.cool/chem: Hold On!, a hands-on lab (Unit 6: intermolecular forces and boiling points).
   Friends first: three groups hold on to each other with a pinky (weak), holding hands (medium) or linked arms (strong).
   Turn up the crowd's energy: the weakest hold lets go first and they scatter. Then the same picture with molecules:
   London dispersion (weak), dipole-dipole (medium), hydrogen bonds (strong); turn up the temperature and each one
   boils at its real boiling point. Each "person" is one molecule; the holds are the attractions BETWEEN molecules. */
(function () {
  'use strict';
  var C = window.Chem;
  /* [formula, boiling point °C, shape atoms [el, dx, dy]] */
  var LON = [['CH4', -162, [['C', 0, 0], ['H', -9, -7], ['H', 9, -7], ['H', -9, 7], ['H', 9, 7]]], ['N2', -196, [['N', -6, 0], ['N', 6, 0]]], ['O2', -183, [['O', -6, 0], ['O', 6, 0]]], ['F2', -188, [['F', -6, 0], ['F', 6, 0]]]];
  var DIP = [['HCl', -85, [['Cl', 3, 0], ['H', -9, 0]]], ['H2S', -60, [['S', 0, -2], ['H', -9, 6], ['H', 9, 6]]], ['HBr', -67, [['Br', 3, 0], ['H', -9, 0]]]];
  var HB = [['H2O', 100, [['O', 0, -2], ['H', -9, 6], ['H', 9, 6]]], ['NH3', -33, [['N', 0, -2], ['H', -9, 6], ['H', 0, 10], ['H', 9, 6]]], ['HF', 20, [['F', 3, 0], ['H', -9, 0]]]];
  var HOLD = [{ n: 'pinky hold', e: '🤙', w: 1.5, d: '3 4', c: '#a4aaca', chem: 'London dispersion', short: 'London' }, { n: 'holding hands', e: '🤝', w: 3, d: '', c: '#f5c537', chem: 'dipole-dipole', short: 'dipole' }, { n: 'arms linked', e: '💪', w: 5.5, d: '', c: '#22c55e', chem: 'hydrogen bonds', short: 'H-bond' }];
  var SHIRT = ['#f472b6', '#60a5fa', '#fb923c'], NAMES = [['the Pinky Crew', 'pinky'], ['the Hand-Holders', 'hands'], ['the Arm-Linkers', 'arms']];
  var mode = 'crowd', P = null, streak = 0, raf = 0, N = 6, PW = 190, PH = 230;
  function crowd() { return mode === 'crowd'; }
  function make() {
    PW = window.innerWidth < 560 ? 140 : 190; var gap = PW < 190 ? 40 : 50;
    var p = { order: C.shuffle([0, 1, 2]) };        // which hold sits in which panel (left to right)
    if (crowd()) p.th = [15 + Math.floor(Math.random() * 11), 40 + Math.floor(Math.random() * 16), 70 + Math.floor(Math.random() * 16)];
    else { p.sub = [C.pick(LON), C.pick(DIP), C.pick(HB)]; p.th = p.sub.map(function (s) { return s[1]; }); }
    p.lo = crowd() ? 0 : -200; p.hi = crowd() ? 100 : 120;
    p.parts = [0, 1, 2].map(function (k) {
      return Array.apply(null, Array(N)).map(function (_, i) { return { hx: (PW - 2 * gap) / 2 + (i % 3) * gap, hy: PH - 40 - Math.floor(i / 3) * 42, x: 0, y: 0, vx: 0, vy: 0, gas: false, ph: Math.random() * 6 }; });
    });
    p.parts.forEach(function (ps) { ps.forEach(function (q) { q.x = q.hx; q.y = q.hy; }); });
    p.T = p.lo; p.broke = []; return p;
  }
  function person(x, y, col, k) {
    return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"><rect x="-9" y="-6" width="18" height="20" rx="7" fill="' + col + '" stroke="#0008"/><circle cy="-13" r="8" fill="#f5d0b5" stroke="#0006"/><circle cx="-3" cy="-14" r="1.4" fill="#1f2937"/><circle cx="3" cy="-14" r="1.4" fill="#1f2937"/></g>';
  }
  function mol(x, y, s) {
    return s[2].map(function (a) { var r = a[0] === 'H' ? 5 : 8; return '<circle cx="' + (x + a[1]).toFixed(1) + '" cy="' + (y + a[2]).toFixed(1) + '" r="' + r + '" fill="' + C.col(a[0]) + '" stroke="#0008"/>'; }).join('');
  }
  var PAIRS = [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]];
  function scene() {
    var h = '';
    for (var slot = 0; slot < 3; slot++) {
      var k = P.order[slot], ox = 5 + slot * (PW + 12), ps = P.parts[k], hd = HOLD[k], gas = ps[0].gas;
      h += '<rect x="' + ox + '" y="4" width="' + PW + '" height="' + PH + '" rx="12" fill="' + (gas ? '#1a1f45' : '#151935') + '" stroke="#3a3f6b" stroke-width="2"/>';
      if (!gas) PAIRS.forEach(function (pr) { var a = ps[pr[0]], b = ps[pr[1]]; h += '<line x1="' + (ox + a.x) + '" y1="' + (a.y + (crowd() ? 0 : 0)) + '" x2="' + (ox + b.x) + '" y2="' + b.y + '" stroke="' + hd.c + '" stroke-width="' + hd.w + '" stroke-dasharray="' + hd.d + '" stroke-linecap="round"/>'; });
      ps.forEach(function (q) { h += crowd() ? person(ox + q.x, q.y, SHIRT[k], k) : mol(ox + q.x, q.y, P.sub[k]); });
      var lab = crowd() ? hd.e + ' ' + hd.n : C.fmt(P.sub[k][0]);
      h += '<text x="' + (ox + PW / 2) + '" y="' + (PH + 26) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#eef0fa">' + lab.replace(/<sub>(\d+)<\/sub>/g, function (m, d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }) + '</text>';
      if (gas) h += '<text x="' + (ox + PW / 2) + '" y="24" text-anchor="middle" font-size="12.5" font-weight="800" fill="#f5c537">' + (crowd() ? 'let go at ' + P.th[k] : 'boiled at ' + String(P.th[k]).replace('-', '−') + ' °C') + '</text>';
    }
    return '<svg viewBox="0 0 ' + (3 * PW + 34) + ' ' + (PH + 36) + '" role="img" aria-label="three groups">' + h + '</svg>';
  }
  function tick(dt) {
    var T = P.T, span = P.hi - P.lo;
    P.parts.forEach(function (ps, k) {
      if (!ps[0].gas && T >= P.th[k]) { ps.forEach(function (q) { var a = Math.random() * 6.28, s = 60 + 140 * (T - P.lo) / span; q.vx = Math.cos(a) * s; q.vy = Math.sin(a) * s - 40; q.gas = true; }); if (P.broke.indexOf(k) < 0) P.broke.push(k); }
      if (ps[0].gas && T < P.th[k] - (crowd() ? 3 : 5)) ps.forEach(function (q) { q.gas = false; });
      ps.forEach(function (q) {
        if (q.gas) {
          var sp = Math.hypot(q.vx, q.vy) || 1, want = 60 + 140 * (T - P.lo) / span; q.vx *= want / sp; q.vy *= want / sp;
          q.x += q.vx * dt; q.y += q.vy * dt;
          if (q.x < 16) { q.x = 16; q.vx = Math.abs(q.vx); } if (q.x > PW - 16) { q.x = PW - 16; q.vx = -Math.abs(q.vx); }
          if (q.y < 52) { q.y = 52; q.vy = Math.abs(q.vy); } if (q.y > PH - 14) { q.y = PH - 14; q.vy = -Math.abs(q.vy); }
        } else {
          q.ph += dt * (4 + 10 * (T - P.lo) / span);
          var amp = 1 + 7 * Math.max(0, (T - P.lo) / Math.max(1, P.th[k] - P.lo));
          var tx = q.hx + Math.sin(q.ph) * amp, ty = q.hy + Math.cos(q.ph * 1.3) * amp * 0.6;
          q.x += (tx - q.x) * Math.min(1, dt * 6); q.y += (ty - q.y) * Math.min(1, dt * 6);
        }
      });
    });
  }
  var CSS = '<style>.ho svg{width:100%;height:auto;display:block}.ho .fb{display:block}.ho .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.ho .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.ho .sfb{margin-top:6px;font-size:15px}' +
    '@media(max-width:560px){.ho svg text{font-size:19px}}.ho .heat{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px;background:#161a3a;border-radius:10px;padding:10px}.ho .heat input{flex:1;min-width:180px;accent-color:#dc2626}.ho .heat b{font-size:20px;min-width:80px}' +
    '.ho table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.ho table.map td,.ho table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.ho table.map th{background:#252a55}</style>';
  C.LAB_HOLD = {
    id: 'holdlab', title: 'Hold On!', icon: '🤝', unit: [6], lab: true,
    blurb: 'Friends holding on with a pinky, hands or linked arms: crank up the energy and see who lets go first. Then molecules: turn up the heat and watch which one boils first, and why.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card ho"><div class="levelhead"><a class="back" href="#/unit/6">↩ Return to Unit 6</a><h2>🤝 Hold On!</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="hoM"><button class="chipbtn" data-m="crowd">🎉 Friends</button><button class="chipbtn" data-m="mol">⚗️ Real molecules</button><span class="streak" id="hoS"></span></div><div id="hoB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: intermolecular forces</summary><ul><li>Intermolecular forces are the pulls <b>between</b> molecules (not the bonds inside them).</li><li>Weakest to strongest: <b>London dispersion</b> (every molecule; nonpolar ones only have this) → <b>dipole-dipole</b> (polar molecules) → <b>hydrogen bonds</b> (H stuck to N, O or F).</li><li>Boiling = pulling the molecules apart into a gas. <b>Stronger forces → higher boiling point.</b></li><li>Big molecules have bigger London forces, so size matters too (that’s for later).</li></ul></details>';
      var B = stage.querySelector('#hoB');
      stage.querySelectorAll('#hoM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function fresh() {
        cancelAnimationFrame(raf);
        stage.querySelectorAll('#hoM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#hoS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make(); P.miss = 0;
        B.innerHTML = '<div id="hoV">' + scene() + '</div><div class="heat" id="hoH" style="display:none"><span>' + (crowd() ? '🔊 Crowd energy' : '🌡️ Temperature') + '</span><input type="range" id="hoIn" min="' + P.lo + '" max="' + P.hi + '" step="1" value="' + P.lo + '"><b id="hoT"></b></div><div id="hoQ"></div>';
        var last = performance.now();
        (function loop(t) { if (!B.isConnected) return; var dt = Math.min(0.05, (t - last) / 1000); last = t; tick(dt); B.querySelector('#hoV').innerHTML = scene(); if (P.step2 && P.broke.length === 3 && !P.q3) { P.q3 = 1; setTimeout(q3, 1200); } raf = requestAnimationFrame(loop); })(last);
        showT(); q1();
      }
      function showT() { B.querySelector('#hoT').textContent = crowd() ? P.T : String(P.T).replace('-', '−') + ' °C'; }
      function nm(k) { return crowd() ? NAMES[k][0] + ' (' + HOLD[k].e + ' ' + HOLD[k].n + ')' : C.fmt(P.sub[k][0]); }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#hoQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) cb(); else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function q1() {
        var how = crowd() ? 'A pinky hold is the weakest, so it’s the easiest to break. Holding hands is stronger, and linked arms are strongest.' :
          'Find each molecule’s strongest force. ' + C.fmt(P.sub[0][0]) + ' is nonpolar: only <b>London dispersion</b> (weakest). ' + C.fmt(P.sub[1][0]) + ' is polar: <b>dipole-dipole</b>. ' + C.fmt(P.sub[2][0]) + ' has H on ' + (P.sub[2][0] === 'HF' ? 'F' : P.sub[2][0] === 'NH3' ? 'N' : 'O') + ': <b>hydrogen bonds</b> (strongest). Weakest pull → boils first.';
        q('<b>Step 1: Predict.</b> ' + (crowd() ? 'As the crowd gets wilder, which group lets go <b>first</b>?' : 'As it heats up, which one <b>boils first</b> (pulls apart into a gas)?'),
          P.order.map(function (k) { return { h: nm(k), ok: k === 0 }; }), how, function () {
            B.querySelector('#hoQ').innerHTML = '<div class="qbox"><b>Step 2:</b> ' + (crowd() ? 'Slide the crowd energy up' : 'Slide the temperature up') + ' and watch. Keep going until all three ' + (crowd() ? 'let go' : 'boil') + '.</div>';
            B.querySelector('#hoH').style.display = '';
            var In = B.querySelector('#hoIn');
            P.step2 = true; In.oninput = function () { P.T = +In.value; showT(); };
          });
      }
      function q3() {
        var right = [0, 1, 2].map(nmShort).join(' → '), w = [[1, 0, 2], [2, 1, 0], [0, 2, 1]].map(function (o) { return o.map(nmShort).join(' → '); });
        q('<b>Step 3:</b> Put them in order, from <b>' + (crowd() ? 'first to let go' : 'lowest boiling point') + '</b> to <b>' + (crowd() ? 'last' : 'highest') + '</b>.', C.opts(right, w),
          (crowd() ? 'Weakest hold lets go first: pinky (' + P.th[0] + '), then hands (' + P.th[1] + '), then arms (' + P.th[2] + ').' : 'Boiling points: ' + [0, 1, 2].map(function (k) { return C.fmt(P.sub[k][0]) + ' ' + String(P.th[k]).replace('-', '−') + ' °C'; }).join(', ') + '. Weaker force → lower boiling point.'), crowd() ? done : q4);
      }
      function nmShort(k) { return crowd() ? HOLD[k].e + ' ' + HOLD[k].n : C.fmt(P.sub[k][0]); }
      function q4() {
        var s = C.fmt(P.sub[2][0]);
        q('<b>Step 4:</b> Why does ' + s + ' boil last?', C.opts('Hydrogen bonds: the strongest pull between molecules', ['It has the most atoms', 'Its bonds inside the molecule are the weakest', 'London dispersion: the strongest pull']),
          s + ' has H stuck to N, O or F, so its molecules grab each other with <b>hydrogen bonds</b>, the strongest intermolecular force. It takes the most heat to pull them apart.', done);
      }
      function done() {
        var Q = B.querySelector('#hoQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#hoS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = crowd() ? '🎉 The weaker the hold, the less energy it takes to pull them apart.' :
          '🎉 Weaker pulls between molecules → lower boiling point.' +
          '<table class="map"><tr><th>🎉 Friends</th><th>⚗️ Molecules</th></tr><tr><td>one person</td><td>one molecule</td></tr><tr><td>🤙 pinky hold</td><td>London dispersion (weakest)</td></tr><tr><td>🤝 holding hands</td><td>dipole-dipole</td></tr><tr><td>💪 arms linked</td><td>hydrogen bonds (strongest)</td></tr><tr><td>crowd energy</td><td>temperature</td></tr><tr><td>letting go and scattering</td><td>boiling into a gas</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="hoN">Next →</button>' + (crowd() ? '<button class="btn" id="hoR">⚗️ Try real molecules</button>' : '') + '</div></div>';
        Q.querySelector('#hoN').onclick = fresh;
        var r = Q.querySelector('#hoR'); if (r) r.onclick = function () { mode = 'mol'; fresh(); };
      }
      fresh();
    }
  };
  C._ho = { make: function (m) { mode = m; return make(); }, LON: LON, DIP: DIP, HB: HB };
})();

/* asl.cool/chem: Skate Park, a hands-on lab (Unit 10: energy diagrams, activation energy, ΔH, catalysts).
   Skate park first: the skater starts on a ledge and must get over a hump. Find the smallest push that makes it
   (activation energy); too small and she rolls back. Then: does she end lower (energy given off) or higher?
   A tunnel lowers the hump (catalyst): smaller push, same ending. Then the same track is a reaction energy diagram. */
(function () {
  'use strict';
  var C = window.Chem;
  var RX = [['H₂ + Cl₂', '2HCl', -1], ['CH₄ + 2O₂', 'CO₂ + 2H₂O', -1], ['2H₂ + O₂', '2H₂O', -1], ['N₂ + 3H₂', '2NH₃', -1],
    ['N₂ + O₂', '2NO', 1], ['2H₂O', '2H₂ + O₂', 1], ['CaCO₃', 'CaO + CO₂', 1], ['2HgO', '2Hg + O₂', 1]];
  var mode = 'skate', P = null, streak = 0, raf = 0;
  function skate() { return mode === 'skate'; }
  function r10(a, b) { return a + 10 * Math.floor(Math.random() * ((b - a) / 10 + 1)); }
  function make() {
    var p = {}, s, e, ea;
    if (!skate()) { var r = C.pick(RX); p.rx = r; }
    var sign = skate() ? (Math.random() < 0.6 ? -1 : 1) : p.rx[2];
    do { s = r10(20, 60); e = s + sign * r10(20, 40); ea = r10(30, 60); } while (e < 0 || e > 90 || s + ea > 120 || s + ea < Math.max(s, e) + 20);
    p.s = s; p.e = e; p.ea = ea; p.h = s + ea; p.dh = e - s;
    var cut = r10(10, 30); while (p.h - cut <= Math.max(s, e) + 5) cut -= 10;
    p.h2 = p.h - cut; p.ea2 = p.h2 - s;
    return p;
  }
  var W = 600, Hh = 290, NAR = false;
  function X(x) { return NAR ? Math.round(40 + (x - 40) * 0.62) : x; }
  function Y(v) { return 240 - v * 1.65; }
  function pathD(h) { var ys = Y(P.s), yh = Y(h), ye = Y(P.e); return 'M' + X(70) + ' ' + ys + ' H' + X(190) + ' C' + X(250) + ' ' + ys + ' ' + X(255) + ' ' + yh + ' ' + X(310) + ' ' + yh + ' C' + X(365) + ' ' + yh + ' ' + X(370) + ' ' + ye + ' ' + X(430) + ' ' + ye + ' H' + X(570); }
  function draw(o) {
    o = o || {}; NAR = window.innerWidth < 560;
    var h = '', i;
    for (i = 0; i <= 120; i += 20) h += '<line x1="' + X(60) + '" y1="' + Y(i) + '" x2="' + X(580) + '" y2="' + Y(i) + '" stroke="#2a2f5c" stroke-width="1"/><text x="' + X(52) + '" y="' + (Y(i) + 4) + '" text-anchor="end" font-size="11" class="sm" fill="#a4aaca">' + i + '</text>';
    h += '<text class="ax" x="' + X(16) + '" y="' + Y(60) + '" font-size="12" fill="#a4aaca" font-weight="800" transform="rotate(-90 16 ' + Y(60) + ')" text-anchor="middle">' + (skate() ? 'height (energy)' : 'energy (practice kJ)') + '</text>';
    if (skate()) h += '<path d="' + pathD(P.h) + ' V250 H' + X(70) + ' Z" fill="#3b2f5e" opacity=".55"/>';
    h += '<path id="skP" d="' + pathD(P.h) + '" fill="none" stroke="' + (skate() ? '#a685f2' : '#eef0fa') + '" stroke-width="' + (skate() ? 6 : 3.5) + '" stroke-linecap="round"/>';
    if (o.cat) h += '<path id="skP2" d="' + pathD(P.h2) + '" fill="none" stroke="#22c55e" stroke-width="' + (skate() ? 5 : 3) + '" stroke-dasharray="9 6"/><text x="' + X(310) + '" y="' + (Y(P.h) - 14) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#22c55e">' + (skate() ? '🚇 tunnel (green dashes)' : 'with a catalyst (green dashes)') + '</text>';
    if (!skate()) h += '<text x="' + X(130) + '" y="' + (Y(P.s) + 22) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#eef0fa">' + P.rx[0] + '</text><text x="' + X(130) + '" y="' + (Y(P.s) + 42) + '" text-anchor="middle" font-size="11" class="sm" fill="#a4aaca">reactants</text>' +
      '<text x="' + X(500) + '" y="' + (Y(P.e) + 22) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#eef0fa">' + P.rx[1] + '</text><text x="' + X(500) + '" y="' + (Y(P.e) + 42) + '" text-anchor="middle" font-size="11" class="sm" fill="#a4aaca">products</text>';
    else h += '<text x="' + X(130) + '" y="' + (Y(P.s) + 22) + '" text-anchor="middle" font-size="11.5" fill="#a4aaca">start</text><text x="' + X(500) + '" y="' + (Y(P.e) + 22) + '" text-anchor="middle" font-size="11.5" fill="#a4aaca">finish</text>';
    if (o.ea) {
      var top = o.cat ? P.h2 : P.h;
      h += '<line x1="' + X(200) + '" y1="' + Y(P.s) + '" x2="' + X(300) + '" y2="' + Y(P.s) + '" stroke="#f5c537" stroke-dasharray="4 4"/><line x1="' + X(290) + '" y1="' + (Y(P.s) - 2) + '" x2="' + X(290) + '" y2="' + (Y(top) + 6) + '" stroke="#f5c537" stroke-width="2.5" marker-end="url(#skA)"/>' +
        '<text x="' + X(284) + '" y="' + (Y((P.s + top) / 2) + 4) + '" text-anchor="end" font-size="12.5" font-weight="800" fill="#f5c537">' + (skate() ? 'push ' : 'Eₐ = ') + (top - P.s) + '</text>';
    }
    if (o.dh) {
      var col = P.dh < 0 ? '#2563eb' : '#dc2626';
      h += '<line x1="' + X(440) + '" y1="' + Y(P.s) + '" x2="' + X(575) + '" y2="' + Y(P.s) + '" stroke="' + col + '" stroke-dasharray="4 4"/><line x1="' + X(560) + '" y1="' + Y(P.s) + '" x2="' + X(560) + '" y2="' + (Y(P.e) + (P.dh < 0 ? -6 : 6)) + '" stroke="' + col + '" stroke-width="2.5" marker-end="url(#skB)"/>' +
        '<text x="' + X(554) + '" y="' + (Y((P.s + P.e) / 2) + 4) + '" text-anchor="end" font-size="12.5" font-weight="900" fill="' + col + '">' + (skate() ? (P.dh < 0 ? '↓ ' : '↑ ') + Math.abs(P.dh) : 'ΔH = ' + (P.dh > 0 ? '+' : '−') + Math.abs(P.dh)) + '</text>';
    }
    var defs = '<defs><marker id="skA" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#f5c537"/></marker><marker id="skB" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="' + (P.dh < 0 ? '#2563eb' : '#dc2626') + '"/></marker></defs>';
    return '<svg id="skSvg" viewBox="0 0 ' + X(W) + ' ' + Hh + '" role="img" aria-label="energy track">' + defs + h + '<g id="skR"></g></svg>';
  }
  function rider() {
    if (skate()) return '<rect x="-20" y="-11" width="40" height="5" rx="2.5" fill="#f5c537" stroke="#0008"/><circle cx="-12" cy="-4" r="3.5" fill="#eef0fa" stroke="#0008"/><circle cx="12" cy="-4" r="3.5" fill="#eef0fa" stroke="#0008"/>' +
      '<path d="M-6 -11 L-2 -24 M6 -11 L2 -24" stroke="#1e3a8a" stroke-width="5" stroke-linecap="round"/><rect x="-6" y="-40" width="12" height="18" rx="4" fill="#f472b6"/><path d="M-6 -36 L-16 -30 M6 -36 L16 -42" stroke="#f5d0b5" stroke-width="4" stroke-linecap="round"/><circle cy="-48" r="7.5" fill="#f5d0b5" stroke="#0006"/><path d="M-7 -51 Q0 -60 8 -50" fill="#7c3f1d"/>';
    return '<rect x="-40" y="-32" width="80" height="25" rx="12" fill="#a685f2"/><text class="keep" y="-14" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">' + P.rx[0] + '</text>';
  }
  var CSS = '<style>.sk svg{width:100%;height:auto;display:block}@media(max-width:560px){.sk svg text{font-size:17px}.sk svg text.ax{display:none}.sk svg text.sm{font-size:14px}.sk svg text.keep{font-size:13px}}.sk .fb{display:block}.sk .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.sk .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.sk .sfb{margin-top:6px;font-size:15px}' +
    '.sk .push{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}.sk .push input{flex:1;min-width:160px}.sk .push b{font-size:20px;min-width:44px}' +
    '.sk table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.sk table.map td,.sk table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.sk table.map th{background:#252a55}</style>';
  C.LAB_SKATE = {
    id: 'skatelab', title: 'Skate Park', icon: '🛹', unit: [10], lab: true,
    blurb: 'Every reaction needs a push to get over the hump, like a skater. Find the smallest push that works, see if she ends higher or lower, then dig a tunnel. Then read a real energy diagram the same way.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card sk"><div class="levelhead"><a class="back" href="#/unit/10">↩ Return to Unit 10</a><h2>🛹 Skate Park</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="skM"><button class="chipbtn" data-m="skate">🛹 Skate park</button><button class="chipbtn" data-m="rx">⚗️ Real reactions</button><span class="streak" id="skS"></span></div><div id="skB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: energy diagrams</summary><ul><li><b>Activation energy (Eₐ):</b> the push needed to get over the hump. Start level → top of the hump.</li><li><b>ΔH:</b> finish level − start level. <b>Negative</b> (ends lower): energy is given off, <b>exothermic</b>, feels hot. <b>Positive</b> (ends higher): energy is taken in, <b>endothermic</b>, feels cold.</li><li>A <b>catalyst</b> is a tunnel through the hump: a smaller Eₐ, so it goes faster. It does <b>not</b> change where you start or finish, so ΔH stays the same.</li></ul></details>';
      var B = stage.querySelector('#skB');
      stage.querySelectorAll('#skM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function fresh() {
        cancelAnimationFrame(raf);
        stage.querySelectorAll('#skM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#skS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make(); P.miss = 0; P.cat = false;
        B.innerHTML = '<div id="skV">' + draw() + '</div><div id="skQ"></div>';
        place(0);
        pushStep();
      }
      function track() { return B.querySelector(P.cat ? '#skP2' : '#skP'); }
      function place(len) {
        var p = track(), pt = p.getPointAtLength(len), p2 = p.getPointAtLength(Math.min(p.getTotalLength(), len + 2)), a = Math.atan2(p2.y - pt.y, p2.x - pt.x) * 180 / Math.PI;
        B.querySelector('#skR').innerHTML = '<g transform="translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + a.toFixed(1) + ')">' + rider() + '</g>';
      }
      /* roll: reaches the top if push ≥ hump − start, else rolls back from the height it reached */
      function roll(push, cb) {
        var p = track(), L = p.getTotalLength(), top = P.cat ? P.h2 : P.h, made = P.s + push >= top, reach = 0, peak = 0, k;
        for (k = 0; k <= L; k += 2) { if (p.getPointAtLength(k).y <= Y(top) + 0.5) { peak = k; break; } }
        if (made) reach = L - 70;
        else { for (k = 0; k <= peak; k += 1) { if (p.getPointAtLength(k).y <= Y(P.s + push)) break; } reach = k; }
        var t0 = performance.now(), dur = made ? 2600 : 1800;
        cancelAnimationFrame(raf);
        (function st(t) {
          if (!B.isConnected) return;
          var f = Math.min(1, (t - t0) / dur), len;
          if (made) len = f * (L - 70); else len = reach * Math.sin(f * Math.PI);
          place(len);
          if (f < 1) raf = requestAnimationFrame(st); else cb(made);
        })(t0);
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#skQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) cb(); else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function pushStep() {
        var Q = B.querySelector('#skQ'), top = P.cat ? P.h2 : P.h, need = top - P.s;
        var how = 'Read the graph: the ' + (skate() ? 'start ledge' : 'reactants') + ' sit at <b>' + P.s + '</b>, the top of the ' + (P.cat ? 'tunnel' : 'hump') + ' is at <b>' + top + '</b>. ' + top + ' − ' + P.s + ' = <b>' + need + '</b>.';
        Q.innerHTML = '<div class="qbox"><div><b>' + (P.cat ? 'Step 3' : 'Step 1') + ':</b> ' + (P.cat ? (skate() ? 'The crew dug a 🚇 tunnel through the hump. ' : 'Add a catalyst: a new path with a lower hump. ') : '') +
          (skate() ? 'Find the <b>smallest push</b> that gets her over' + (P.cat ? ' now' : ' the hump') + '. Set the push, then tap Go.' : 'How much energy must the ' + P.rx[0] + ' particles bring when they collide to react' + (P.cat ? ' now' : '') + '? Set it, then tap Go.') +
          '</div><div class="push"><input type="range" id="skIn" min="0" max="100" step="10" value="0"><b id="skVal">0</b><button class="btn primary" id="skGo">Go! ' + (skate() ? '🛹' : '💥') + '</button><button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        var In = Q.querySelector('#skIn'), go = Q.querySelector('#skGo');
        In.oninput = function () { Q.querySelector('#skVal').textContent = In.value; };
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        go.onclick = function () {
          var v = +In.value; go.disabled = true; In.disabled = true; place(0);
          roll(v, function (made) {
            go.disabled = false; In.disabled = false;
            var fb = Q.querySelector('.sfb');
            if (!made) { fb.innerHTML = '↩️ ' + (skate() ? 'Not enough! She rolled back down.' : 'Not enough energy: they bounced apart, no reaction.') + ' Try a bigger push.'; return; }
            if (v > need) { fb.innerHTML = '✅ Made it, with extra to spare. Can a <b>smaller</b> push still work?'; return; }
            fb.innerHTML = '🎯 Just enough!';
            if (!P.cat) setTimeout(function () { B.querySelector('#skV').innerHTML = draw({ ea: 1 }); place(track().getTotalLength() - 70); dhStep(); }, 700);
            else setTimeout(function () { B.querySelector('#skV').innerHTML = draw({ ea: 1, dh: 1, cat: 1 }); place(track().getTotalLength() - 70); catQ(); }, 700);
          });
        };
      }
      function dhStep() {
        var lower = P.dh < 0, n = Math.abs(P.dh), right, how;
        if (skate()) {
          right = (lower ? 'Lower, by ' : 'Higher, by ') + n;
          how = 'She started at ' + P.s + ' and finished at ' + P.e + '. ' + P.e + ' − ' + P.s + ' = ' + (P.dh > 0 ? '+' : '−') + n + '. ' + (lower ? 'She ends lower, so she rolls off <b>faster</b>: energy is given off.' : 'She ends higher: some of her push got stored up on the high ledge.');
          q('<b>Step 2:</b> Where does she finish compared with where she started?', C.opts(right, [(lower ? 'Higher, by ' : 'Lower, by ') + n, (lower ? 'Lower, by ' : 'Higher, by ') + P.ea, 'The same height']), how, function () { dhDone(); });
        } else {
          right = 'ΔH = ' + (P.dh > 0 ? '+' : '−') + n + ' kJ, ' + (lower ? 'exothermic' : 'endothermic');
          how = 'ΔH = products − reactants = ' + P.e + ' − ' + P.s + ' = <b>' + (P.dh > 0 ? '+' : '−') + n + '</b>. ' + (lower ? 'Products are lower: energy is <b>given off</b> (exothermic).' : 'Products are higher: energy is <b>taken in</b> (endothermic).');
          q('<b>Step 2:</b> Find ΔH. Is it exothermic or endothermic?', C.opts(right, ['ΔH = ' + (P.dh > 0 ? '−' : '+') + n + ' kJ, ' + (lower ? 'endothermic' : 'exothermic'), 'ΔH = ' + (P.dh > 0 ? '+' : '−') + n + ' kJ, ' + (lower ? 'endothermic' : 'exothermic'), 'ΔH = +' + P.ea + ' kJ, endothermic']), how, function () { dhDone(); });
        }
      }
      function dhDone() {
        B.querySelector('#skV').innerHTML = draw({ ea: 1, dh: 1 }); place(track().getTotalLength() - 70);
        setTimeout(function () { P.cat = true; B.querySelector('#skV').innerHTML = draw({ cat: 1, dh: 1 }); place(0); pushStep(); }, 900);
      }
      function catQ() {
        var n = Math.abs(P.dh);
        q('<b>Step 4:</b> With the ' + (skate() ? 'tunnel' : 'catalyst') + ', what happened to ' + (skate() ? 'where she finishes' : 'ΔH') + '?',
          C.opts('It stayed the same (' + (P.dh > 0 ? '+' : '−') + n + ')', ['It got smaller too', 'It got bigger', 'It went away']),
          (skate() ? 'The tunnel only changes the hump. She still starts at ' + P.s + ' and finishes at ' + P.e + '.' : 'A catalyst only lowers the hump (Eₐ). Reactants and products don’t move, so ΔH stays ' + (P.dh > 0 ? '+' : '−') + n + '.'), finish);
      }
      function finish() {
        var Q = B.querySelector('#skQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#skS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = skate() ? '🎉 Push needed: <b>' + P.ea + '</b>, then just <b>' + P.ea2 + '</b> with the tunnel. She finished ' + (P.dh < 0 ? 'lower' : 'higher') + ' by ' + Math.abs(P.dh) + ' either way.' :
          '🎉 Eₐ = <b>' + P.ea + ' kJ</b> → <b>' + P.ea2 + ' kJ</b> with a catalyst (faster). ΔH = <b>' + (P.dh > 0 ? '+' : '−') + Math.abs(P.dh) + ' kJ</b> either way: ' + (P.dh < 0 ? 'exothermic' : 'endothermic') + '.' + (skate() ? '' : ' <i>(These are practice numbers. The real reaction’s ΔH is a different size, but the sign is right.)</i>') +
          '<table class="map"><tr><th>🛹 Skate park</th><th>⚗️ Reaction</th></tr><tr><td>the push to get over the hump</td><td>activation energy (Eₐ)</td></tr><tr><td>finish lower: rolls off fast</td><td>ΔH negative: exothermic, gives off heat</td></tr><tr><td>finish higher</td><td>ΔH positive: endothermic, takes in heat</td></tr><tr><td>a tunnel through the hump</td><td>a catalyst: lower Eₐ, same ΔH</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="skN">Next →</button>' + (skate() ? '<button class="btn" id="skX">⚗️ Try real reactions</button>' : '') + '</div></div>';
        Q.querySelector('#skN').onclick = fresh;
        var x = Q.querySelector('#skX'); if (x) x.onclick = function () { mode = 'rx'; fresh(); };
      }
      fresh();
    }
  };
  C._sk = { make: function (m) { mode = m; return make(); } };
})();

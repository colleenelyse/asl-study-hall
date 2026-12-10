/* asl.cool/chem: Calorimeter Lab Bench, a hands-on lab (Unit 2.4). Four mystery blocks (A–D, all painted gray so the color
   gives nothing away) sit in boiling water at 100 °C. Students pick a block, set its mass and the water's mass,
   put the lid on or leave it off, then DRAG the block into the foam cup (or press Drop it in). Both thermometers and a
   live temperature-vs-time graph meet at the final temperature. Then the usual step-by-step engine (C.flow, with
   Show me how) walks them through ΔT, q of the water, ΔT of the metal, c, and naming the metal.
   No lid: 15% of the heat escapes, so the water ends cooler and their c comes out too small (a real lab error).
   Calories first, Joules optional (shared key aslcool-chem-heatunit). */
(function () {
  'use strict';
  var C = window.Chem;
  var MET = [['aluminum', 0.897, 0.215], ['iron', 0.449, 0.108], ['copper', 0.385, 0.092], ['silver', 0.235, 0.056], ['gold', 0.129, 0.031]];
  var UKEY = 'aslcool-chem-heatunit';
  function hu() { try { return localStorage.getItem(UKEY) || 'cal'; } catch (e) { return 'cal'; } }
  function U() { return hu() === 'cal' ? 'cal' : 'J'; }
  function CW() { return hu() === 'cal' ? 1.00 : 4.18; }
  function cOf(x) { return hu() === 'cal' ? x[2] : x[1]; }
  function r1(v) { return Math.round(v * 10) / 10; }
  function sig(v) { var a = Math.abs(v); return a >= 100 ? String(Math.round(v)) : a >= 10 ? String(r1(v)) : String(Math.round(v * 1000) / 1000); }
  var CSS = '<style>.cbench #cbSvg{max-width:640px;margin:0 auto}.cbench svg{width:100%;height:auto;display:block;touch-action:none}.cset{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:10px 0}.cset label{font-weight:700;display:flex;justify-content:space-between}.cset input[type=range]{width:100%;accent-color:#a685f2;height:28px}' +
    '.cblocks{display:flex;gap:6px;flex-wrap:wrap}.cread{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px;margin-top:8px}.cread div{background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:6px 8px;text-align:center}.cread b{display:block;font-size:19px}.cread small{color:#a4aaca}</style>';
  var blocks = [], pick = 0, mm = 100, mw = 100, lid = true, Tw0 = 22, phase = 'ready', T = { m: 100, w: 22 }, t0 = 0, Tf = 0, hist = [], raf = 0, bx = 0, by = 0, drag = false;
  var BATH = [70, 175], CUP = [290, 182];
  function newBlocks() { blocks = C.shuffle(MET.slice()).slice(0, 4); }
  function finalT() {
    var b = blocks[pick], k = mm * b[2] * (lid ? 1 : 0.85);
    return r1((k * 100 + mw * Tw0) / (k + mw));
  }
  function svg() {
    var h = '', i;
    /* boiling bath */
    h += '<path d="M20 120 L24 230 L120 230 L124 120 Z" fill="#334155" stroke="#94a3b8" stroke-width="3"/><rect x="24" y="140" width="96" height="88" fill="#3b82f6" opacity=".75"/>';
    for (i = 0; i < 5; i++) h += '<circle cx="' + (34 + i * 19) + '" cy="' + (200 - ((performance.now() / 12 + i * 37) % 60)).toFixed(1) + '" r="3" fill="none" stroke="#e0f2fe" stroke-width="1.5"/>';
    h += '<path d="M72 248 C62 238 64 232 72 228 C80 232 82 238 72 248Z" fill="#f97316"/><text x="72" y="112" text-anchor="middle" font-size="11" fill="#a4aaca">boiling water: 100 °C</text>';
    /* foam cup */
    h += '<path d="M240 118 L252 238 L328 238 L340 118 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/><path d="M246 ' + (140 + (200 - mw) / 10) + ' L254 232 L326 232 L334 ' + (140 + (200 - mw) / 10) + ' Z" fill="#3b82f6" opacity=".75"/>';
    if (lid) h += '<rect x="232" y="104" width="116" height="10" rx="4" fill="#cbd5e1" stroke="#94a3b8"/><text x="290" y="98" text-anchor="middle" font-size="10" fill="#a4aaca">lid on</text>';
    else { h += '<text x="290" y="100" text-anchor="middle" font-size="10" fill="#fca5a5">no lid: heat escapes ↑</text>'; if (phase === 'mix') for (i = 0; i < 3; i++) h += '<path d="M' + (268 + i * 22) + ' ' + (112 - ((performance.now() / 20 + i * 30) % 30)).toFixed(1) + ' q4 -6 0 -12" stroke="#fca5a5" stroke-width="2" fill="none" opacity=".7"/>'; }
    h += '<text x="290" y="254" text-anchor="middle" font-size="10" fill="#a4aaca">foam cup: ' + mw + ' g water</text>';
    /* the block */
    var sz = 18 + Math.sqrt(mm) * 1.6, col = phase === 'ready' || phase === 'drag' ? '#f97316' : 'rgb(' + Math.round(148 + (T.m - Tf) * 1.0) + ',' + Math.round(163 - (T.m - Tf) * 0.5) + ',' + Math.round(184 - (T.m - Tf) * 1.2) + ')';
    h += '<g class="cblk" style="cursor:' + (phase === 'ready' ? 'grab' : 'default') + '"><rect x="' + (bx - sz / 2).toFixed(1) + '" y="' + (by - sz / 2).toFixed(1) + '" width="' + sz.toFixed(1) + '" height="' + sz.toFixed(1) + '" rx="4" fill="' + col + '" stroke="#141833" stroke-width="2"/><text x="' + bx.toFixed(1) + '" y="' + (by + 5).toFixed(1) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#141833">' + 'ABCD'[pick] + '</text></g>';
    if (phase === 'ready') h += '<text x="185" y="60" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537">drag the block into the cup →</text>';
    /* graph */
    var gx = 375, gy = 30, gw = 160, gh = 190, ty = function (t) { return gy + gh - t / 100 * gh; }, tx = function (s) { return gx + Math.min(s, 6) / 6 * gw; };
    h += '<line x1="' + gx + '" y1="' + gy + '" x2="' + gx + '" y2="' + (gy + gh) + '" stroke="#a4aaca"/><line x1="' + gx + '" y1="' + (gy + gh) + '" x2="' + (gx + gw) + '" y2="' + (gy + gh) + '" stroke="#a4aaca"/>';
    [0, 50, 100].forEach(function (t) { h += '<text x="' + (gx - 4) + '" y="' + (ty(t) + 4) + '" text-anchor="end" font-size="9.5" fill="#a4aaca">' + t + '</text>'; });
    h += '<text x="' + (gx + gw / 2) + '" y="' + (gy + gh + 14) + '" text-anchor="middle" font-size="10" fill="#a4aaca">time →</text><text x="' + (gx + 4) + '" y="' + (gy - 8) + '" font-size="10" fill="#a4aaca">°C</text>';
    if (hist.length > 1) {
      h += '<polyline points="' + hist.map(function (p) { return tx(p[0]).toFixed(1) + ',' + ty(p[1]).toFixed(1); }).join(' ') + '" fill="none" stroke="#f97316" stroke-width="2.5"/>' +
        '<polyline points="' + hist.map(function (p) { return tx(p[0]).toFixed(1) + ',' + ty(p[2]).toFixed(1); }).join(' ') + '" fill="none" stroke="#38bdf8" stroke-width="2.5"/>';
    }
    h += '<text x="' + (gx + gw) + '" y="' + (gy + 12) + '" text-anchor="end" font-size="10.5" font-weight="800" fill="#f97316">metal</text><text x="' + (gx + gw) + '" y="' + (gy + gh - 6) + '" text-anchor="end" font-size="10.5" font-weight="800" fill="#38bdf8">water</text>';
    if (phase === 'done') h += '<line x1="' + gx + '" y1="' + ty(Tf) + '" x2="' + (gx + gw) + '" y2="' + ty(Tf) + '" stroke="#f5c537" stroke-dasharray="3 3"/><text x="' + (gx + gw / 2) + '" y="' + (ty(Tf) - 6) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#f5c537">they meet: ' + Tf + ' °C</text>';
    return '<svg viewBox="0 0 545 262" role="img" aria-label="calorimeter lab bench">' + h + '</svg>';
  }
  C.LAB_CALOR = {
    id: 'calorlab', title: 'Calorimeter Lab Bench', icon: '🧫', unit: [2], lab: true,
    blurb: 'Pick a mystery block, heat it in boiling water, drag it into the foam cup, and watch the temperatures meet. Then figure out which metal it is.',
    page: function (stage) {
      cancelAnimationFrame(raf); newBlocks(); pick = 0; phase = 'ready'; hist = []; bx = BATH[0]; by = BATH[1]; Tw0 = 18 + Math.floor(Math.random() * 7);
      stage.innerHTML = CSS + '<div class="card cbench"><div class="levelhead"><a class="back" href="#/unit/2">↩ Return to Unit 2</a><h2>🧫 Calorimeter Lab Bench</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="cset"><div><b>Mystery block</b><div class="cblocks chips" id="cbB">' + 'ABCD'.split('').map(function (l, i) { return '<button class="chipbtn' + (i === pick ? ' on' : '') + '" data-v="' + i + '">Block ' + l + '</button>'; }).join('') + '</div></div>' +
        '<div><label for="cbM">Block mass <span id="cbMl"></span></label><input type="range" id="cbM" min="50" max="250" step="10"></div>' +
        '<div><label for="cbW">Water in the cup <span id="cbWl"></span></label><input type="range" id="cbW" min="50" max="200" step="10"></div>' +
        '<div><b>Lid</b><div class="chips" id="cbL"><button class="chipbtn on" data-v="1">Lid on</button><button class="chipbtn" data-v="0">No lid</button></div></div></div>' +
        '<div id="cbSvg"></div><div class="actions left"><button class="btn primary" id="cbGo">⬇️ Drop it in</button><button class="btn small" id="cbAgain">↺ Reset the bench</button></div>' +
        '<div class="cread" id="cbR"></div><div id="cbWork" style="margin-top:12px"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: calorimetry lab</summary><ul><li>Heat lost by the metal = heat gained by the water.</li><li>Water: q = m × c × ΔT, c = ' + (U() === 'J' ? '4.18 J/g·°C' : '1.00 cal/g·°C') + '. Metal: c = q ÷ (m × ΔT).</li><li>The metal starts at 100 °C (boiling water). Both end at the same temperature.</li><li>No lid → some heat escapes → the water warms less → your c comes out too small.</li><li>Table: ' + (U() === 'J' ? 'aluminum 0.897 · iron 0.449 · copper 0.385 · silver 0.235 · gold 0.129 J/g·°C' : 'aluminum 0.215 · iron 0.108 · copper 0.092 · silver 0.056 · gold 0.031 cal/g·°C') + '</li></ul></details>';
      var box = stage.querySelector('#cbSvg'), sM = stage.querySelector('#cbM'), sW = stage.querySelector('#cbW'), rd = stage.querySelector('#cbR'), work = stage.querySelector('#cbWork'), goB = stage.querySelector('#cbGo');
      sM.value = mm; sW.value = mw;
      function lock(on) { [sM, sW].forEach(function (x) { x.disabled = on; }); stage.querySelectorAll('#cbB .chipbtn, #cbL .chipbtn').forEach(function (x) { x.disabled = on; }); goB.disabled = on; }
      function reads() {
        stage.querySelector('#cbMl').textContent = mm + ' g'; stage.querySelector('#cbWl').textContent = mw + ' g';
        rd.innerHTML = '<div><small>Block ' + 'ABCD'[pick] + '</small><b>' + mm + ' g</b></div><div><small>Metal temp</small><b style="color:#fdba74">' + r1(T.m) + ' °C</b></div><div><small>Water</small><b>' + mw + ' g</b></div><div><small>Water temp</small><b style="color:#7dd3fc">' + r1(T.w) + ' °C</b></div>';
      }
      function reset() { cancelAnimationFrame(raf); phase = 'ready'; hist = []; bx = BATH[0]; by = BATH[1]; T = { m: 100, w: Tw0 }; work.innerHTML = ''; lock(false); reads(); loop(); }
      sM.oninput = function () { mm = +sM.value; reads(); };
      sW.oninput = function () { mw = +sW.value; reads(); };
      stage.querySelectorAll('#cbB .chipbtn').forEach(function (b) { b.onclick = function () { pick = +b.dataset.v; stage.querySelectorAll('#cbB .chipbtn').forEach(function (y) { y.classList.toggle('on', y === b); }); reads(); }; });
      stage.querySelectorAll('#cbL .chipbtn').forEach(function (b) { b.onclick = function () { lid = b.dataset.v === '1'; stage.querySelectorAll('#cbL .chipbtn').forEach(function (y) { y.classList.toggle('on', y === b); }); }; });
      stage.querySelector('#cbAgain').onclick = function () { Tw0 = 18 + Math.floor(Math.random() * 7); reset(); };
      function pt(e) { var s = box.querySelector('svg').getBoundingClientRect(); return [(e.clientX - s.left) / s.width * 545, (e.clientY - s.top) / s.height * 262]; }
      box.addEventListener('pointerdown', function (e) { if (phase !== 'ready') return; var p = pt(e); if (Math.abs(p[0] - bx) < 30 && Math.abs(p[1] - by) < 30) { drag = true; phase = 'drag'; lock(true); try { box.setPointerCapture(e.pointerId); } catch (er) {} } });
      box.addEventListener('pointermove', function (e) { if (!drag) return; var p = pt(e); bx = Math.max(20, Math.min(350, p[0])); by = Math.max(20, Math.min(240, p[1])); });
      box.addEventListener('pointerup', function () { if (!drag) return; drag = false; if (bx > 235 && bx < 345 && by > 90) drop(); else { phase = 'ready'; bx = BATH[0]; by = BATH[1]; lock(false); } });
      goB.onclick = function () { if (phase === 'ready') { lock(true); phase = 'drag'; var sx0 = bx, sy0 = by, s0 = performance.now(); (function fly(t) { var f = Math.min(1, (t - s0) / 600); bx = sx0 + (CUP[0] - sx0) * f; by = sy0 + (CUP[1] - sy0) * f - Math.sin(f * Math.PI) * 60; if (f < 1) requestAnimationFrame(fly); else drop(); })(s0); } };
      function drop() { bx = CUP[0]; by = CUP[1]; Tf = finalT(); phase = 'mix'; t0 = performance.now(); hist = [[0, 100, Tw0]]; lock(true); }
      function worksheet() {
        var cw = CW(), u = U(), dTw = r1(Tf - Tw0), qw = mw * cw * dTw, dTm = r1(100 - Tf), cm = qw / (mm * dTm), b = blocks[pick];
        var tbl = MET.map(function (m) { return [m[0], cOf(m)]; }), best = tbl.slice().sort(function (a, z) { return Math.abs(a[1] - cm) - Math.abs(z[1] - cm); })[0][0];
        var prob = {
          intro: '<p class="given-line">Your data: block ' + 'ABCD'[pick] + ' = <b>' + mm + ' g</b> at <b>100 °C</b> · water = <b>' + mw + ' g</b> at <b>' + Tw0 + ' °C</b> · final = <b>' + Tf + ' °C</b>' + (lid ? '' : ' · <span style="color:#fca5a5">no lid</span>') + '</p>',
          steps: [
            { type: 'num', label: 'Water ΔT:', q: 'How many degrees did the water warm up?', unit: '°C', ans: dTw, tol: 0.05, hint: Tf + ' − ' + Tw0 + '.', why: Tf + ' − ' + Tw0 + ' = <b>' + dTw + ' °C</b>' },
            { type: 'num', label: 'Heat gained by water:', q: 'q = m × c × ΔT = ' + mw + ' × ' + cw + ' × ' + dTw, unit: u, ans: qw, tol: Math.max(1, qw * 0.015), hint: 'Multiply all three.', why: '<b>' + sig(qw) + ' ' + u + '</b>' },
            { type: 'num', label: 'Metal ΔT:', q: 'How many degrees did the metal cool down?', unit: '°C', ans: dTm, tol: 0.05, hint: '100 − ' + Tf + '.', why: '100 − ' + Tf + ' = <b>' + dTm + ' °C</b>' },
            { type: 'num', label: 'Specific heat:', q: 'Heat lost by the metal = ' + sig(qw) + ' ' + u + '. c = q ÷ (m × ΔT) = ' + sig(qw) + ' ÷ (' + mm + ' × ' + dTm + ')', unit: u + '/g·°C', ans: cm, tol: Math.max(0.002, cm * 0.04), hint: 'Multiply ' + mm + ' × ' + dTm + ' first, then divide.', why: '<b>' + sig(cm) + ' ' + u + '/g·°C</b>' },
            { type: 'choice', label: 'The metal is:', q: 'Which metal in the table is closest to ' + sig(cm) + '?', cols: 2, art: '<table class="dtab"><tr><th>Metal</th><th>c (' + u + '/g·°C)</th></tr>' + tbl.map(function (t) { return '<tr><td>' + t[0] + '</td><td>' + t[1] + '</td></tr>'; }).join('') + '</table>',
              opts: C.opts(best, tbl.filter(function (t) { return t[0] !== best; }).map(function (t) { return { h: t[0], fb: t[0] + ' is ' + t[1] + '. Which is closest to ' + sig(cm) + '?' }; })), hint: 'Closest number in the table.', why: '<b>' + best + '</b>' }],
          done: function () {
            var right = best === b[0];
            return '<div class="final">Block ' + 'ABCD'[pick] + ' really is ' + b[0] + ' (c = ' + cOf(b) + ')</div><p class="labnote">' + (right ? (lid ? 'Your answer matches! ' : 'You still got it, even without a lid. ') : 'Your c (' + sig(cm) + ') pointed to ' + best + '. ') +
              (lid ? 'With the lid on, almost no heat escaped.' : 'Without a lid, some heat escaped into the air, so the water warmed less and your c came out <b>too small</b> (' + sig(cm) + ' instead of ' + cOf(b) + '). That is why real labs use a lid!') + '</p>';
          }
        };
        C.flow(work, prob, { nextLabel: 'Try another block →', onNext: function () { Tw0 = 18 + Math.floor(Math.random() * 7); reset(); stage.scrollIntoView({ behavior: 'smooth' }); } });
      }
      function loop() {
        if (!box.isConnected) return;
        if (phase === 'mix') {
          var s = (performance.now() - t0) / 1000, f = Math.exp(-s / 0.9);
          T.m = Tf + (100 - Tf) * f; T.w = Tf + (Tw0 - Tf) * f;
          if (!hist.length || s - hist[hist.length - 1][0] > 0.08) hist.push([s, T.m, T.w]);
          if (s > 5) { T.m = Tf; T.w = Tf; hist.push([6, Tf, Tf]); phase = 'done'; reads(); box.innerHTML = svg(); worksheet(); }
        }
        if (phase !== 'done') { box.innerHTML = svg(); reads(); raf = requestAnimationFrame(loop); } else box.innerHTML = svg();
      }
      T = { m: 100, w: Tw0 }; reads(); loop();
    }
  };
  C._cb = { finalT: function () { return finalT(); }, set: function (o) { if (o.pick != null) pick = o.pick; if (o.mm) mm = o.mm; if (o.mw) mw = o.mw; if (o.lid != null) lid = o.lid; if (o.Tw0) Tw0 = o.Tw0; }, blocks: function () { return blocks; } };
})();

/* asl.cool/chem: Wide Bucket, Narrow Bucket, a hands-on lab (Unit 2: specific heat, q = m·c·ΔT).
   Buckets first: pour the same water into buckets of different widths; the narrow one rises highest.
   Level rise = cups ÷ (cups per inch). Then the real thing: the same heat into 10 g of water, sand and metals.
   Each bucket's width is m × c (heat per degree); the rise is ΔT = q ÷ (m × c). Water is the widest bucket, which is
   why the sand burns your feet and the ocean stays cool. Calories first, Joules as the option (same setting as Calorimetry). */
(function () {
  'use strict';
  var C = window.Chem;
  var UKEY = 'aslcool-chem-heatunit';
  function hu() { try { return localStorage.getItem(UKEY) || 'cal'; } catch (e) { return 'cal'; } }
  /* [name, emoji, cal/g·°C, J/g·°C] same numbers as Calorimetry */
  var MAT = [['water', '💧', 1.00, 4.18], ['sand', '🏖️', 0.20, 0.83], ['aluminum', '🥫', 0.215, 0.897], ['iron', '🍳', 0.108, 0.449], ['copper', '🪙', 0.092, 0.385]];
  var mode = 'bucket', P = null, streak = 0, raf = 0;
  function bk() { return mode === 'bucket'; }
  function cOf(m) { return hu() === 'cal' ? m[2] : m[3]; }
  function cs(c) { var s = String(c); return s.replace(/^\d+\.?/, '').length < 2 ? c.toFixed(2) : s; }
  function U() { return hu() === 'cal' ? 'cal' : 'J'; }
  function r1(v) { return Math.round(v * 10) / 10; }
  function make() {
    var p = {};
    if (bk()) { p.cups = C.pick([12, 24]); p.w = C.shuffle([1, 2, 3, 4, 6]).slice(0, 3); p.rise = p.w.map(function (w) { return p.cups / w; }); }
    else {
      p.mats = [MAT[0]].concat(C.shuffle(MAT.slice(1)).slice(0, 2)); p.mats = C.shuffle(p.mats); p.m = 10;
      p.q = hu() === 'cal' ? 50 : 209; p.w = p.mats.map(function (m) { return p.m * cOf(m); }); p.rise = p.w.map(function (w) { return p.q / w; });
    }
    p.top = p.rise.indexOf(Math.max.apply(null, p.rise)); p.f = 0; return p;
  }
  var W = 600, H = 300, BOT = 250;
  function draw(f) {
    var h = '', maxR = Math.max.apply(null, P.rise), sc = 170 / maxR, nar = window.innerWidth < 560, WW = nar ? 390 : W;
    for (var i = 0; i < 3; i++) {
      var cx = nar ? 65 + i * 130 : 100 + i * 200, bw = Math.min(nar ? 104 : 160, bk() ? 22 + P.w[i] * 22 : Math.max(22, P.m * P.mats[i][2] * 14)), lv = P.rise[i] * f * sc;
      var x0 = cx - bw / 2, col = bk() ? '#4ab0f5' : P.mats[i][0] === 'water' ? '#4ab0f5' : '#f59e0b';
      if (f > 0 && f < 1) h += '<rect x="' + (cx - 3) + '" y="20" width="6" height="' + (BOT - 20 - lv) + '" fill="' + (bk() ? '#4ab0f5' : '#dc2626') + '" opacity=".7"/>';
      if (!bk() && f > 0 && f < 1) h += '<text x="' + cx + '" y="18" text-anchor="middle" font-size="18">☀️</text>';
      h += '<rect x="' + x0 + '" y="' + (BOT - lv) + '" width="' + bw + '" height="' + lv + '" fill="' + col + '" opacity=".85"/>';
      h += '<path d="M' + (x0 - 3) + ' 50 V' + (BOT + 3) + ' H' + (x0 + bw + 3) + ' V50" fill="none" stroke="#cbd5e1" stroke-width="4" stroke-linejoin="round"/>';
      if (f >= 1) h += '<text x="' + cx + '" y="38" text-anchor="middle" font-size="15" font-weight="900" fill="#f5c537">' + (bk() ? '↑ ' + r1(P.rise[i]) + ' in' : '+' + r1(P.rise[i]) + ' °C') + '</text>';
      var l1 = bk() ? 'Bucket ' + 'ABC'[i] : P.mats[i][1] + ' ' + P.mats[i][0], l2 = bk() ? P.w[i] + ' cup' + (P.w[i] > 1 ? 's' : '') + ' per inch' : 'c = ' + cs(cOf(P.mats[i])) + ' ' + U() + '/g·°C';
      h += '<text x="' + cx + '" y="' + (BOT + 22) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#eef0fa">' + l1 + '</text><text x="' + cx + '" y="' + (BOT + 40) + '" text-anchor="middle" font-size="12.5" fill="#a4aaca">' + l2 + '</text>';
    }
    return '<svg viewBox="0 0 ' + WW + ' ' + H + '" role="img" aria-label="three buckets">' + h + '</svg>';
  }
  var CSS = '<style>.bu svg{width:100%;height:auto;display:block;max-width:640px;margin:0 auto}.bu .fb{display:block}.bu .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.bu .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.bu .sfb{margin-top:6px;font-size:15px}' +
    '.bu table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.bu table.map td,.bu table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.bu table.map th{background:#252a55}</style>';
  C.LAB_BUCKET = {
    id: 'bucketlab', title: 'Wide Bucket, Narrow Bucket', icon: '🪣', unit: [2], lab: true,
    blurb: 'Pour the same water into a narrow and a wide bucket: which rises higher? Then the same heat into water, sand and metal: why does the sand burn your feet while the ocean stays cool?',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card bu"><div class="levelhead"><a class="back" href="#/unit/2">↩ Return to Unit 2</a><h2>🪣 Wide Bucket, Narrow Bucket</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="buM"><button class="chipbtn" data-m="bucket">🪣 Buckets</button><button class="chipbtn" data-m="heat">☀️ Real heat</button><span class="streak" id="buS"></span></div>' +
        '<div class="chips" id="buU" style="margin-top:6px"><span class="labnote" style="align-self:center;margin:0 4px 0 0">Heat units:</span><button class="chipbtn" data-v="cal">Calories (our class)</button><button class="chipbtn" data-v="J">Joules</button></div><div id="buB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: specific heat</summary><ul><li><b>Specific heat (c)</b>: the heat it takes to warm 1 g by 1 °C. Water: 1.00 cal/g·°C (4.18 J/g·°C), very high.</li><li><b>q = m · c · ΔT</b>, so <b>ΔT = q ÷ (m · c)</b>.</li><li>High c = a wide bucket: the same heat makes only a small temperature rise. Low c (metals) = a narrow bucket: it heats up fast.</li><li>That’s why sand and metal get hot in the sun while water stays cool, and why water is used to cool engines.</li></ul></details>';
      var B = stage.querySelector('#buB'), UU = stage.querySelector('#buU');
      stage.querySelectorAll('#buM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      UU.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { try { localStorage.setItem(UKEY, b.dataset.v); } catch (e) {} fresh(); }; });
      function fresh() {
        cancelAnimationFrame(raf);
        stage.querySelectorAll('#buM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        UU.querySelectorAll('[data-v]').forEach(function (b) { b.classList.toggle('on', b.dataset.v === hu()); });
        UU.style.display = bk() ? 'none' : '';
        stage.querySelector('#buS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make(); P.miss = 0;
        B.innerHTML = '<div id="buV">' + draw(0) + '</div><div id="buQ"></div>';
        q1();
      }
      function nm(i) { return bk() ? 'Bucket ' + 'ABC'[i] : P.mats[i][1] + ' ' + P.mats[i][0]; }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#buQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) cb(); else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function q1() {
        var how = bk() ? 'The <b>narrowest</b> bucket (fewest cups per inch) fills up fastest: ' + nm(P.top) + '.' :
          'The same heat goes into each. The one with the <b>smallest specific heat</b> is the narrowest bucket, so it heats up most: ' + nm(P.top) + ' (c = ' + cs(cOf(P.mats[P.top])) + ').';
        q('<b>Step 1: Predict.</b> ' + (bk() ? 'We’ll pour <b>' + P.cups + ' cups</b> into each bucket. Which one’s water rises the <b>highest</b>?' : 'Each has <b>' + P.m + ' g</b>. The sun adds the same <b>' + P.q + ' ' + U() + '</b> to each. Which one gets the <b>hottest</b>?'),
          [0, 1, 2].map(function (i) { return { h: nm(i), ok: i === P.top }; }), how, function () {
            B.querySelector('#buQ').innerHTML = '<div class="qbox"><div class="actions" style="margin:0"><button class="btn primary" id="buGo">' + (bk() ? '🪣 Pour ' + P.cups + ' cups into each' : '☀️ Add ' + P.q + ' ' + U() + ' to each') + '</button></div></div>';
            B.querySelector('#buGo').onclick = function () { this.disabled = true; pour(q2); };
          });
      }
      function pour(cb) {
        var t0 = performance.now(), V = B.querySelector('#buV');
        (function st(t) { if (!V.isConnected) return; var f = Math.max(0, Math.min(1, (t - t0) / 2600)); V.innerHTML = draw(f); if (f < 1) raf = requestAnimationFrame(st); else cb(); })(t0);
      }
      function q2() {
        var i = bk() ? C.pick([0, 1, 2]) : C.pick([0, 1, 2].filter(function (k) { return P.mats[k][0] !== 'water'; }));
        var r = r1(P.rise[i]), wr = [r1(P.rise[i] * 2), r1(P.rise[i] / 2), r1(bk() ? P.cups * P.w[i] : P.q * P.w[i])].filter(function (x) { return x !== r; });
        if (bk()) q('<b>Step 2: Check it with math.</b> Bucket ' + 'ABC'[i] + ' takes <b>' + P.w[i] + '</b> cup' + (P.w[i] > 1 ? 's' : '') + ' per inch. ' + P.cups + ' cups → how many inches?', C.opts(r + ' in', wr.map(function (x) { return x + ' in'; })),
          'Divide: ' + P.cups + ' cups ÷ ' + P.w[i] + ' cups per inch = <b>' + r + ' inches</b>.', done);
        else {
          q('<b>Step 2: Check it with math.</b> ' + nm(i) + ': ΔT = q ÷ (m × c) = ' + P.q + ' ÷ (' + P.m + ' × ' + cs(cOf(P.mats[i])) + ') = ?', C.opts(r + ' °C', wr.map(function (x) { return x + ' °C'; })),
            'First the “bucket width”: ' + P.m + ' × ' + cOf(P.mats[i]) + ' = ' + Math.round(P.m * cOf(P.mats[i]) * 1000) / 1000 + ' ' + U() + ' per °C. Then ' + P.q + ' ÷ ' + Math.round(P.m * cOf(P.mats[i]) * 1000) / 1000 + ' = <b>' + r + ' °C</b>.', q3);
        }
      }
      function q3() {
        q('<b>Step 3:</b> At the beach, the sand burns your feet but the ocean feels cool, with the same sun on both. Why?', C.opts('Water has a much higher specific heat: a wide bucket', ['Water gets less sunlight', 'Sand has a higher specific heat', 'Water is heavier than sand']),
          'Water’s specific heat (' + cs(cOf(MAT[0])) + ') is about 5 times sand’s (' + cs(cOf(MAT[1])) + '). The same heat makes a big rise in sand and a small rise in water.', done);
      }
      function done() {
        var Q = B.querySelector('#buQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#buS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = bk() ? '🎉 Same water, different widths: the narrow bucket rises highest.' :
          '🎉 Same heat, different specific heats: the low-c things heat up most. Water barely moves.' +
          '<table class="map"><tr><th>🪣 Buckets</th><th>☀️ Heat</th></tr><tr><td>cups of water poured in</td><td>heat added (q)</td></tr><tr><td>how wide the bucket is</td><td>m × c (heat per degree)</td></tr><tr><td>how high the water rises</td><td>temperature change (ΔT)</td></tr><tr><td>rise = cups ÷ width</td><td>ΔT = q ÷ (m × c)</td></tr><tr><td>a wide bucket barely rises</td><td>water (high c) barely warms</td></tr><tr><td colspan="2">⚠️ <b>Where the model breaks:</b> heat is not a liquid you pour. It is energy moving from hot to cold. And while something melts or boils, its temperature stops rising, as if the bucket suddenly got very wide.</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="buN">Next →</button>' + (bk() ? '<button class="btn" id="buR">☀️ Try real heat</button>' : '') + '</div></div>';
        Q.querySelector('#buN').onclick = fresh;
        var r = Q.querySelector('#buR'); if (r) r.onclick = function () { mode = 'heat'; fresh(); };
      }
      fresh();
    }
  };
  C._bu = { make: function (m) { mode = m; return make(); } };
})();

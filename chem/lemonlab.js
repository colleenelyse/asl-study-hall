/* asl.cool/chem: Lemonade Stand, a hands-on lab (Unit 9: dilution, M1V1 = M2V2).
   Familiar first: lemonade syrup is strong (12 spoons of sugar per cup). Pour some syrup into the pitcher, fill it with
   water to the line, and taste-test with the strength meter (no tasting: the meter does it). The sugar dots never change
   when water goes in; they only spread out. Step 1: find the right amount of syrup by trying. Step 2: a new order, solved
   with S1 × V1 = S2 × V2. Step 3: how much water. Then real stock solutions: M1V1 = M2V2 in mL. */
(function () {
  'use strict';
  var C = window.Chem;
  var STOCK = [['HCl', 12], ['HCl', 6], ['H₂SO₄', 18], ['NaOH', 2], ['NaCl', 5], ['CuSO₄', 1], ['NaOH', 6], ['KNO₃', 3]];
  var mode = 'fam', P = null, streak = 0;
  function fam() { return mode === 'fam'; }
  function nf(x) { return String(+(+x).toFixed(3)); }
  function prob() {
    for (var t = 0; t < 500; t++) {
      if (fam()) {
        var s1 = C.pick([8, 10, 12, 16]), v2 = C.pick([4, 6, 8, 10, 12]), s2 = C.pick([1, 2, 3, 4]), v1 = s2 * v2 / s1;
        if (v1 * 2 === Math.round(v1 * 2) && v1 > 0 && v1 < v2) return { s1: s1, v2: v2, s2: s2, v1: v1, n: 'syrup' };
      } else {
        var st = C.pick(STOCK), V2 = C.pick([100, 250, 500, 1000]), M2 = C.pick([0.1, 0.2, 0.25, 0.5, 1, 1.5, 2, 3]), V1 = M2 * V2 / st[1];
        if (M2 < st[1] && Math.abs(V1 - Math.round(V1)) < 1e-9 && V1 >= 5 && V1 <= 250) return { s1: st[1], v2: V2, s2: M2, v1: Math.round(V1), n: st[0] };
      }
    }
    return fam() ? { s1: 12, v2: 8, s2: 3, v1: 2, n: 'syrup' } : { s1: 6, v2: 500, s2: 1, v1: 0, n: 'HCl' };
  }
  function unitV() { return fam() ? 'cups' : 'mL'; }
  function unitS(s) { return fam() ? (s === 1 ? 'spoon' : 'spoons') + ' per cup' : 'M'; }
  function sStr(s) { return fam() ? nf(s) + (s === 1 ? ' spoon' : ' spoons') + ' per cup' : nf(s) + ' M'; }
  function vStr(v) { return nf(v) + ' ' + (fam() ? (v === 1 ? 'cup' : 'cups') : 'mL'); }
  function make() { var a = prob(), b; do { b = prob(); } while (b.s1 === a.s1 && b.v2 === a.v2 && b.s2 === a.s2); return { a: a, b: b, x: 0, miss: 0 }; }
  /* picture: measuring cup of stock (V1) → pitcher/flask filled with water to V2 */
  function pic(p, x) {
    var W = 380, H = 230, h = '', strength = p.s1 * x / p.v2, col = fam() ? [250, 204, 21] : (p.n.indexOf('Cu') === 0 ? [37, 99, 235] : [56, 189, 248]);
    var a = Math.min(1, strength / p.s1 * 1.6), wc = [224, 242, 254], fill = 'rgb(' + wc.map(function (w, i) { return Math.round(w + (col[i] - w) * a); }).join(',') + ')';
    h += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>';
    /* stock cup */
    var ch = 90 * Math.min(1, x / p.v2 * 2.2);
    h += '<text x="70" y="26" text-anchor="middle" font-size="14" fill="#a4aaca">' + (fam() ? 'syrup' : 'stock ' + p.n) + '</text><text x="70" y="40" text-anchor="middle" font-size="14" fill="#a4aaca">' + sStr(p.s1) + '</text>';
    h += '<path d="M40 60 V160 H100 V60" fill="none" stroke="#e2e8f0" stroke-width="3"/><rect x="42" y="' + (158 - ch).toFixed(1) + '" width="56" height="' + ch.toFixed(1) + '" fill="rgba(' + col.join(',') + ',1)"/>';
    h += '<text x="70" y="182" text-anchor="middle" font-size="15" font-weight="900" fill="#f5c537">' + vStr(x) + '</text>';
    h += '<text x="150" y="105" text-anchor="middle" font-size="14" fill="#a4aaca">+ water</text><text x="150" y="125" text-anchor="middle" font-size="22" fill="#eef0fa">→</text>';
    /* pitcher: always filled to V2 */
    h += '<text x="270" y="26" text-anchor="middle" font-size="14" fill="#a4aaca">' + (fam() ? 'pitcher' : 'flask') + ', filled to ' + vStr(p.v2) + '</text>';
    h += '<rect x="212" y="52" width="116" height="138" rx="6" fill="' + fill + '"/><path d="M210 40 V190 H330 V40" fill="none" stroke="#e2e8f0" stroke-width="3"/><line x1="204" y1="52" x2="336" y2="52" stroke="#f5c537" stroke-width="2" stroke-dasharray="5 3"/>';
    var dots = Math.round(20 * (p.s1 * x) / (p.s2 * p.v2)), rnd = 7;
    function r() { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; }
    for (var i = 0; i < Math.min(dots, 60); i++) h += '<circle cx="' + (220 + r() * 100).toFixed(1) + '" cy="' + (60 + r() * 122).toFixed(1) + '" r="3.4" fill="' + (fam() ? '#fff' : '#dc2626') + '" stroke="' + (fam() ? '#78716c' : '#0005') + '" stroke-width="1.2"/>';
    h += '<text x="270" y="212" text-anchor="middle" font-size="14" fill="#cbd5e1">' + (fam() ? 'sugar' : p.n) + ' dots: ' + dots + ' (target 20)</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="syrup into pitcher" style="width:100%;max-width:460px;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  function meter(p, x) {
    var s = p.s1 * x / p.v2, max = p.s2 * 2.5, pct = Math.min(100, s / max * 100), tp = p.s2 / max * 100, ok = Math.abs(s - p.s2) < 1e-9;
    return '<div class="mt"><div class="mtb"><div class="mtf" style="width:' + pct.toFixed(1) + '%;background:' + (ok ? '#22c55e' : s > p.s2 ? '#f87171' : '#60a5fa') + '"></div><div class="mtt" style="left:' + tp.toFixed(1) + '%"></div></div><div class="mtl">' +
      (fam() ? 'strength meter' : 'concentration') + ': <b>' + nf(+s.toFixed(3)) + ' ' + unitS(+s.toFixed(3)) + '</b> · goal ' + sStr(p.s2) + (ok ? ' ✅' : s > p.s2 ? ' (too strong)' : ' (too weak)') + '</div></div>';
  }
  var CSS = '<style>.lm .fb{display:block}.lm .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.lm .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.lm .sfb{margin-top:6px;font-size:15px}' +
    '.lm .ctl{display:flex;gap:6px;align-items:center;justify-content:center;margin-top:6px;flex-wrap:wrap}.lm .mt{max-width:460px;margin:8px auto 0}.lm .mtb{position:relative;height:18px;background:#252a55;border-radius:8px;overflow:hidden}.lm .mtf{height:100%;transition:width .3s}' +
    '.lm .mtt{position:absolute;top:-2px;bottom:-2px;width:3px;background:#f5c537}.lm .mtl{text-align:center;font-size:14px;margin-top:4px}.lm .safe{font-size:13.5px;color:#fde68a}.lm .eqn{text-align:center;font-size:19px;font-weight:900;color:#f5c537;margin:6px 0}' +
    '.lm table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.lm table.map td,.lm table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.lm table.map th{background:#252a55}</style>';
  C.LAB_LEMON = {
    id: 'lemonlab', title: 'Lemonade Stand', icon: '🍋', unit: [9], lab: true,
    blurb: 'Lemonade syrup is way too strong. How much syrup goes in the pitcher before you fill it with water? Watch the sugar spread out, then dilute real stock solutions with M₁V₁ = M₂V₂.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card lm"><div class="levelhead"><a class="back" href="#/unit/9">↩ Return to Unit 9</a><h2>🍋 Lemonade Stand</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="lmM"><button class="chipbtn" data-m="fam">🍋 Lemonade</button><button class="chipbtn" data-m="real">🧪 Stock solutions</button><span class="streak" id="lmS"></span></div><div id="lmB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: dilution</summary><ul><li>Adding water does not change <b>how much</b> solute there is. It only spreads it out.</li><li>So (strength × volume) before = (strength × volume) after: <b>M₁V₁ = M₂V₂</b>.</li><li>To find how much stock: V₁ = M₂ × V₂ ÷ M₁.</li><li>Water to add = V₂ − V₁.</li><li>Lab safety: always add acid to water, never water to acid. Goggles on.</li></ul></details>';
      var B = stage.querySelector('#lmB');
      stage.querySelectorAll('#lmM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function fresh() {
        stage.querySelectorAll('#lmM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#lmS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make(); step1();
      }
      function step1() {
        var p = P.a, steps = fam() ? [-0.5, 0.5] : [-10, -1, 1, 10];
        B.innerHTML = '<div class="qbox"><b>Step 1: Try it.</b> ' + (fam() ? 'An order for <b>' + vStr(p.v2) + '</b> of lemonade at <b>' + sStr(p.s2) + '</b>. The syrup is ' + sStr(p.s1) + '. How much syrup goes in before you fill the pitcher with water?' :
          'Make <b>' + vStr(p.v2) + '</b> of <b>' + sStr(p.s2) + ' ' + p.n + '</b> from ' + sStr(p.s1) + ' stock. How much stock goes in the flask before you fill it with water? <span class="safe">🥽 Goggles on.' + (/^H/.test(p.n) ? ' Acid into water, never water into acid.' : '') + '</span>') + '</div>' +
          '<div id="lmV"></div><div id="lmMt"></div><div class="ctl">' + steps.map(function (d) { return '<button class="btn" data-d="' + d + '">' + (d > 0 ? '+' : '−') + (fam() ? '½ cup' : Math.abs(d) + ' mL') + '</button>'; }).join('') +
          '<button class="btn showhow" id="lmH"><span class="q">?</span> Show me how</button></div><div class="sfb" id="lmF"></div><div id="lmQ"></div>';
        function draw() { B.querySelector('#lmV').innerHTML = pic(p, P.x); B.querySelector('#lmMt').innerHTML = meter(p, P.x); }
        B.querySelectorAll('[data-d]').forEach(function (b) {
          b.onclick = function () {
            if (P.ok) return; P.x = Math.max(0, Math.min(p.v2, +(P.x + +b.dataset.d).toFixed(2))); draw();
            if (Math.abs(P.x - p.v1) < 1e-9) { P.ok = true; B.querySelectorAll('[data-d]').forEach(function (x) { x.disabled = true; }); B.querySelector('#lmF').innerHTML = '🎯 ' + vStr(p.v1) + ' of ' + (fam() ? 'syrup' : 'stock') + ' + water up to ' + vStr(p.v2) + ' = ' + sStr(p.s2) + '. The dots didn’t change when the water went in; they just spread out.'; setTimeout(step2, 1500); }
          };
        });
        B.querySelector('#lmH').onclick = function () { B.querySelector('#lmF').innerHTML = '💡 Watch the meter: too strong means less ' + (fam() ? 'syrup' : 'stock') + ', too weak means more. The exact amount: ' + sStr(p.s2) + ' × ' + vStr(p.v2) + ' ÷ ' + nf(p.s1) + ' = <b>' + vStr(p.v1) + '</b>.'; };
        draw();
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#lmQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) { Q.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); cb(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
        Q.scrollIntoView({ block: 'nearest' });
      }
      function choices(right, wrongs) { var seen = {}, out = [{ h: vStr(right), ok: true }]; seen[nf(right)] = 1; wrongs.forEach(function (w) { var s = nf(+w.toFixed(3)); if (w > 0 && !seen[s]) { seen[s] = 1; out.push({ h: vStr(+w.toFixed(3)), ok: false }); } }); return C.shuffle(out.slice(0, 4)); }
      function step2() {
        var p = P.b, S1 = fam() ? 'S₁' : 'M₁', S2 = fam() ? 'S₂' : 'M₂';
        B.innerHTML = '<div class="qbox"><b>Step 2: Use the shortcut.</b> New order: <b>' + vStr(p.v2) + '</b> at <b>' + sStr(p.s2) + '</b>' + (fam() ? '' : ' ' + p.n) + ', from ' + (fam() ? 'syrup' : 'stock') + ' that is <b>' + sStr(p.s1) + '</b>. No trying this time.</div>' +
          '<div class="eqn">' + S1 + ' × V₁ = ' + S2 + ' × V₂</div><div style="text-align:center;font-size:14px;color:#a4aaca">' + (fam() ? 'S = strength (spoons per cup), V = volume (cups)' : 'M = molarity (mol/L), V = volume (mL)') + '</div><div id="lmQ"></div>';
        q('How much ' + (fam() ? 'syrup' : 'stock') + ' (V₁)?', choices(p.v1, [p.s1 * p.v2 / p.s2, p.s1 * p.s2 / p.v2, p.v2 - p.v1, p.v1 * 2]),
          'V₁ = ' + S2 + ' × V₂ ÷ ' + S1 + ' = ' + nf(p.s2) + ' × ' + nf(p.v2) + ' ÷ ' + nf(p.s1) + ' = <b>' + vStr(p.v1) + '</b>.', step3);
      }
      function step3() {
        var p = P.b;
        q('<b>Step 3:</b> You put in ' + vStr(p.v1) + ' of ' + (fam() ? 'syrup' : 'stock') + '. How much <b>water</b> do you add to reach ' + vStr(p.v2) + '?', choices(p.v2 - p.v1, [p.v2, p.v1, p.v2 + p.v1]),
          'Fill up to the line: V₂ − V₁ = ' + nf(p.v2) + ' − ' + nf(p.v1) + ' = <b>' + vStr(p.v2 - p.v1) + '</b>.', done);
      }
      function done() {
        var Q = B.querySelector('#lmQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#lmS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = fam() ? '🎉 Same sugar, more water, weaker lemonade. Strength × volume stays the same.' :
          '🎉 That’s dilution: M₁V₁ = M₂V₂.<table class="map"><tr><th>🍋 Lemonade</th><th>🧪 Solution</th></tr><tr><td>syrup</td><td>stock solution</td></tr><tr><td>spoons of sugar per cup</td><td>molarity (moles per liter)</td></tr><tr><td>sugar dots stay the same</td><td>moles of solute stay the same</td></tr><tr><td>S₁V₁ = S₂V₂</td><td>M₁V₁ = M₂V₂</td></tr><tr><td>fill the pitcher to the line</td><td>fill the volumetric flask to the line</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="lmN">Next →</button>' + (fam() ? '<button class="btn" id="lmR">🧪 Try stock solutions</button>' : '') + '</div></div>';
        Q.querySelector('#lmN').onclick = fresh;
        var r = Q.querySelector('#lmR'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
  C._lm = { make: function (m) { mode = m; return make(); } };
})();

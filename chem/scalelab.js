/* asl.cool/chem: Sealed or Open?, a hands-on lab (Unit 5: conservation of mass, open vs closed systems).
   Each round puts something on a digital scale, sealed or open. Step 1: predict up, down or the same. Watch: gas
   bubbles escape out of an open top (down), oxygen from the air joins in (up), or nothing gets in or out (same).
   Step 2: how many grams left or joined? Step 3: was mass destroyed or created? (No: it went into or came from the air.)
   Familiar first (soda, popcorn, glow stick), then real lab reactions (baking soda + vinegar, steel wool, magnesium). */
(function () {
  'use strict';
  var C = window.Chem;
  /* [name, container, sealed, before g, change g, what moved, the story] */
  var FAM = [
    ['a shaken soda, cap screwed on', 'bottle', 1, 412.6, 0, '', 'The cap keeps the fizz (carbon dioxide gas) inside, so nothing leaves.'],
    ['a shaken soda, cap off', 'bottle', 0, 412.6, -1.8, 'carbon dioxide (the fizz)', 'The fizz is carbon dioxide gas. With the cap off, it bubbles out into the air.'],
    ['popcorn popped in a tightly sealed bag', 'bag', 1, 94.2, 0, '', 'The steam stays trapped in the sealed bag (that’s why it puffs up). A real microwave bag lets a little steam out, so it isn’t perfectly sealed.'],
    ['popcorn popped in an open bowl', 'bowl', 0, 94.2, -3.5, 'steam (water vapor)', 'Each kernel has a little water inside. It turns to steam and floats away.'],
    ['a glow stick, snapped', 'stick', 1, 21.4, 0, '', 'The chemicals react and glow, but the plastic tube is sealed. Nothing gets in or out.'],
    ['a candle, burning for an hour', 'candle', 0, 180.0, -6.2, 'carbon dioxide and water vapor', 'Burning wax turns into carbon dioxide and water vapor, which rise into the air.'],
    ['ice melting in a cup with a lid', 'cup', 1, 236.5, 0, '', 'Ice turning to water is a physical change, and the lid keeps everything in.'],
    ['a bowl of hot soup, uncovered', 'bowl', 0, 350.0, -4.4, 'steam (water vapor)', 'Water evaporates from hot soup and leaves as steam.']];
  var REAL = [
    ['baking soda + vinegar, open beaker', 'beaker', 0, 152.40, -2.20, 'carbon dioxide gas', 'NaHCO₃ + CH₃COOH → CO₂ + H₂O + NaCH₃COO. The CO₂ bubbles out of the open beaker.'],
    ['baking soda + vinegar, flask with a balloon on top', 'flask', 1, 168.75, 0, '', 'The same reaction, but the CO₂ is caught in the balloon. Every atom stays on the scale.'],
    ['steel wool, burned in air', 'dish', 0, 25.00, 2.70, 'oxygen from the air', '4 Fe + 3 O₂ → 2 Fe₂O₃. The iron grabs oxygen atoms from the air, so the iron oxide (rust) weighs more.'],
    ['magnesium ribbon, burned in a crucible', 'dish', 0, 31.20, 0.80, 'oxygen from the air', '2 Mg + O₂ → 2 MgO. The white powder includes oxygen atoms that came from the air.'],
    ['silver nitrate + salt water, open beaker', 'beaker', 0, 140.15, 0, '', 'AgNO₃ + NaCl → AgCl + NaNO₃. A solid (precipitate) forms, but no gas is made, so nothing leaves even with the top open.'],
    ['zinc + hydrochloric acid, open beaker', 'beaker', 0, 118.30, -0.10, 'hydrogen gas', 'Zn + 2 HCl → ZnCl₂ + H₂. Hydrogen is very light, but it still leaves the open beaker.'],
    ['copper wire, heated in air', 'dish', 0, 12.70, 0.40, 'oxygen from the air', '2 Cu + O₂ → 2 CuO. The black coating is copper joined with oxygen from the air.'],
    ['an Alka-Seltzer tablet in water, sealed bottle', 'bottle', 1, 205.30, 0, '', 'The fizz (CO₂) can’t get out of the sealed bottle, so the mass stays the same.']];
  var mode = 'fam', P = null, streak = 0;
  function fam() { return mode === 'fam'; }
  function fx(n) { return n.toFixed(fam() ? 1 : 2); }
  function make() { var it = C.pick(fam() ? FAM : REAL); return { n: it[0], box: it[1], sealed: !!it[2], m0: it[3], d: it[4], what: it[5], why: it[6], t: 0, miss: 0 }; }
  function dir(p) { return p.d > 0 ? 'up' : p.d < 0 ? 'down' : 'same'; }
  function pic(p) {
    var W = 320, H = 260, t = p.t, h = '', m = p.m0 + p.d * Math.min(1, Math.max(0, (t - 0.25) / 0.65));
    h += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>';
    /* scale */
    h += '<rect x="60" y="196" width="200" height="40" rx="8" fill="#475569"/><rect x="40" y="186" width="240" height="12" rx="4" fill="#94a3b8"/><rect x="112" y="204" width="96" height="26" rx="4" fill="#0b1020"/>';
    h += '<text x="160" y="223" text-anchor="middle" font-size="18" font-weight="900" font-family="monospace" fill="#4ade80">' + fx(m) + ' g</text>';
    var b = p.box, top = 70, inside = '#60a5fa66';
    if (b === 'bottle') h += '<path d="M135 184 V110 Q135 92 150 86 V' + (top - 4) + ' H170 V86 Q185 92 185 110 V184 Z" fill="#22c55e55" stroke="#e2e8f0" stroke-width="2.5"/>' + (p.sealed ? '<rect x="147" y="' + (top - 14) + '" width="26" height="12" rx="2" fill="#dc2626"/>' : '');
    else if (b === 'bag') h += '<path d="M110 184 Q104 ' + (120 - (p.sealed ? t * 14 : 0)).toFixed(0) + ' 118 96 H202 Q216 ' + (120 - (p.sealed ? t * 14 : 0)).toFixed(0) + ' 210 184 Z" fill="#fde68a" stroke="#a16207" stroke-width="2"/><text x="160" y="146" text-anchor="middle" font-size="22">🍿</text>';
    else if (b === 'bowl' ) h += '<path d="M100 150 Q160 220 220 150 Z" fill="#fbbf24" stroke="#e2e8f0" stroke-width="2.5"/>' + (p.n.indexOf('soup') >= 0 ? '' : '<text x="160" y="170" text-anchor="middle" font-size="20">🍿</text>');
    else if (b === 'stick') h += '<rect x="110" y="168" width="100" height="14" rx="7" fill="' + (t > 0.2 ? '#4ade80' : '#a7f3d0') + '" stroke="#e2e8f0" stroke-width="2"/>' + (t > 0.2 ? '<rect x="104" y="160" width="112" height="30" rx="14" fill="#4ade8033"/>' : '');
    else if (b === 'candle') h += '<rect x="140" y="' + (110 + t * 24).toFixed(0) + '" width="40" height="' + (74 - t * 24).toFixed(0) + '" fill="#f1f5f9" stroke="#cbd5e1"/><line x1="160" y1="' + (110 + t * 24).toFixed(0) + '" x2="160" y2="' + (102 + t * 24).toFixed(0) + '" stroke="#111" stroke-width="2"/><path d="M160 ' + (84 + t * 24).toFixed(0) + ' q8 12 0 18 q-8 -6 0 -18z" fill="#f59e0b"/>';
    else if (b === 'cup') h += '<path d="M128 100 L134 184 H186 L192 100 Z" fill="#bae6fd88" stroke="#e2e8f0" stroke-width="2.5"/><rect x="124" y="92" width="72" height="8" rx="3" fill="#dc2626"/>' + (t < 0.8 ? '<rect x="146" y="' + (150 - t * 20).toFixed(0) + '" width="' + (26 - t * 26).toFixed(0) + '" height="' + (22 - t * 22).toFixed(0) + '" fill="#e0f2fe" stroke="#fff"/>' : '');
    else if (b === 'beaker') h += '<path d="M120 90 V184 H200 V90" fill="none" stroke="#e2e8f0" stroke-width="2.5"/><rect x="122" y="130" width="76" height="52" fill="' + (p.n.indexOf('silver') >= 0 && t > 0.3 ? '#e2e8f0aa' : inside) + '"/>';
    else if (b === 'flask') h += '<path d="M150 70 V112 L118 184 H202 L170 112 V70" fill="none" stroke="#e2e8f0" stroke-width="2.5"/><path d="M124 172 L136 146 H184 L196 172 Z" fill="' + inside + '"/><ellipse cx="160" cy="' + (60 - t * 14).toFixed(0) + '" rx="' + (12 + t * 18).toFixed(0) + '" ry="' + (10 + t * 16).toFixed(0) + '" fill="#f472b6"/>';
    else if (b === 'dish') h += '<path d="M115 166 Q160 206 205 166 Z" fill="#94a3b8" stroke="#e2e8f0" stroke-width="2"/>' +
      (p.n.indexOf('steel') >= 0 ? '<ellipse cx="160" cy="162" rx="30" ry="12" fill="' + (t > 0.5 ? '#7c2d12' : '#cbd5e1') + '" stroke="#64748b" stroke-dasharray="2 2"/>' : p.n.indexOf('copper') >= 0 ? '<path d="M130 164 q15 -10 30 0 t30 0" stroke="' + (t > 0.5 ? '#1f2937' : '#d97706') + '" stroke-width="4" fill="none"/>' : '<rect x="132" y="158" width="56" height="6" fill="' + (t > 0.5 ? '#f8fafc' : '#9ca3af') + '"/>') +
      (t > 0.15 && t < 0.85 ? '<path d="M160 136 q10 -14 0 -26 q-10 12 0 26z" fill="#f59e0b" opacity=".9"/>' : '');
    /* particles: leaving (down) or joining (up) */
    if (t > 0.1 && t < 1) {
      var dn = p.d < 0, up = p.d > 0;
      for (var i = 0; i < 7; i++) {
        var ph = (t * 2.2 + i / 7) % 1, x = 140 + (i * 37) % 44;
        if (dn) h += '<circle cx="' + x + '" cy="' + ((b === 'candle' ? 80 : b === 'bowl' ? 130 : b === 'dish' ? 140 : 62) - ph * 56).toFixed(1) + '" r="5" fill="#cbd5e1" opacity="' + (1 - ph).toFixed(2) + '"/>';
        if (up) h += '<circle cx="' + (x + (1 - ph) * 40 - 20).toFixed(1) + '" cy="' + (40 + ph * 100).toFixed(1) + '" r="5" fill="#ef4444" opacity="' + (0.3 + ph * 0.7).toFixed(2) + '"/>';
        if (!dn && !up && p.sealed && b !== 'stick') h += '<circle cx="' + x + '" cy="' + (170 - ph * 50).toFixed(1) + '" r="3" fill="#cbd5e1" opacity=".7"/>';
      }
      if (up) h += '<text x="250" y="60" font-size="12" fill="#fca5a5">O₂ from</text><text x="250" y="74" font-size="12" fill="#fca5a5">the air</text>';
    }
    h += '<text x="160" y="26" text-anchor="middle" font-size="14" font-weight="800" fill="' + (p.sealed ? '#4ade80' : '#fbbf24') + '">' + (p.sealed ? '🔒 sealed' : '🔓 open to the air') + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="on the scale" style="width:100%;max-width:360px;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  var CSS = '<style>.sl .fb{display:block}.sl .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.sl .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.sl .sfb{margin-top:6px;font-size:15px}' +
    '.sl .grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}@media(max-width:620px){.sl .grid2{grid-template-columns:1fr}}.sl .rd{text-align:center;font-size:15px;margin-top:4px}' +
    '.sl table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.sl table.map td,.sl table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.sl table.map th{background:#252a55}</style>';
  C.LAB_SCALE = {
    id: 'scalelab', title: 'Sealed or Open?', icon: '⚖️', unit: [5], lab: true,
    blurb: 'Put it on the scale, let it react, and read the scale again. Up, down or the same? Matter is never destroyed or created, but gas can sneak in or out of an open container.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card sl"><div class="levelhead"><a class="back" href="#/unit/5">↩ Return to Unit 5</a><h2>⚖️ Sealed or Open?</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="slM"><button class="chipbtn" data-m="fam">🥤 Everyday things</button><button class="chipbtn" data-m="real">🧪 Lab reactions</button><span class="streak" id="slS"></span></div><div id="slB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: conservation of mass</summary><ul><li>Atoms are never destroyed or created in a chemical or physical change. Total mass stays the same.</li><li><b>Sealed</b> (closed system): nothing gets in or out, so the scale reading stays the same.</li><li><b>Open</b>: a gas made in the reaction can escape (the scale goes <b>down</b>), or a gas from the air (usually oxygen) can join in (the scale goes <b>up</b>).</li><li>The missing (or extra) mass = the gas that left (or joined): after − before.</li></ul></details>';
      var B = stage.querySelector('#slB');
      stage.querySelectorAll('#slM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function fresh() {
        stage.querySelectorAll('#slM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#slS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make();
        B.innerHTML = '<div class="qbox"><b>Step 1: Predict.</b> On the scale: <b>' + P.n + '</b>. After ' + (fam() ? 'it happens' : 'the reaction') + ', will the scale read…</div>' +
          '<div class="grid2"><div><div id="slV"></div><div class="rd" id="slR">Before: <b>' + fx(P.m0) + ' g</b></div></div><div id="slQ"></div></div>';
        B.querySelector('#slV').innerHTML = pic(P);
        predict();
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#slQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) { Q.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); cb(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function hint() { return P.sealed ? 'It’s sealed: nothing can get in or out.' : 'It’s open to the air. Does a gas get made and float away, does it grab a gas (oxygen) from the air, or neither?'; }
      function predict() {
        var Q = B.querySelector('#slQ');
        Q.innerHTML = '<div class="qbox"><div class="choices"><button class="btn" data-v="up">⬆️ Higher</button><button class="btn" data-v="down">⬇️ Lower</button><button class="btn" data-v="same">⏸️ The same</button><button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + hint(); };
        Q.querySelectorAll('[data-v]').forEach(function (b) {
          b.onclick = function () {
            if (b.dataset.v !== dir(P)) { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + hint(); return; }
            Q.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); Q.querySelector('.sfb').innerHTML = '✅ Watch the scale…'; run();
          };
        });
      }
      function run() {
        var t0 = performance.now();
        (function st(t) {
          if (!B.isConnected) return; P.t = Math.min(1, (t - t0) / 3200); B.querySelector('#slV').innerHTML = pic(P);
          if (P.t < 1) requestAnimationFrame(st);
          else { B.querySelector('#slR').innerHTML = 'Before: <b>' + fx(P.m0) + ' g</b> · After: <b>' + fx(P.m0 + P.d) + ' g</b>'; setTimeout(after, 300); }
        })(t0);
      }
      function after() {
        B.querySelector('#slQ').innerHTML = '';
        if (!P.d) { why(); return; }
        var g = Math.abs(P.d), seen = {}, opts = [];
        [[g, 1], [P.m0 + P.d, 0], [g * 2, 0], [g / 2, 0], [P.m0, 0]].forEach(function (o) { var s = fx(o[0]); if (!seen[s]) { seen[s] = 1; opts.push({ h: s + ' g', ok: !!o[1] }); } });
        q('<b>Step 2:</b> The scale went ' + (P.d < 0 ? 'down' : 'up') + '. How many grams of ' + P.what + ' ' + (P.d < 0 ? 'left' : 'joined in') + '?', C.shuffle(opts.slice(0, 4)),
          'After − before: ' + fx(P.m0 + P.d) + ' − ' + fx(P.m0) + ' = ' + (P.d > 0 ? '+' : '−') + fx(g) + ' g. That’s <b>' + fx(g) + ' g</b> of ' + P.what + '.', why);
      }
      function why() {
        var opts = P.d === 0 ? [{ h: 'Nothing got in or out, so the atoms are all still on the scale', ok: true }, { h: 'Nothing happened at all', ok: false }, { h: 'Mass was destroyed and created equally', ok: false }] :
          [{ h: P.d < 0 ? 'No: it left as a gas into the air' : 'No: it came in as a gas from the air', ok: true }, { h: P.d < 0 ? 'Yes: some mass was destroyed' : 'Yes: new mass was created', ok: false }, { h: 'Yes: scales can’t weigh chemicals', ok: false }];
        q('<b>Step ' + (P.d ? 3 : 2) + ':</b> ' + (P.d === 0 ? 'Why did the reading stay the same' + (fam() ? '' : ', even though a reaction happened') + '?' : 'Was mass ' + (P.d < 0 ? 'destroyed' : 'created') + '?'), C.shuffle(opts), P.why + ' Atoms are never destroyed or created.', done);
      }
      function done() {
        var Q = B.querySelector('#slQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#slS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = '🎉 ' + P.why + (fam() ? '' : '<table class="map"><tr><th>What happens</th><th>Scale</th><th>Why</th></tr><tr><td>🔒 sealed</td><td>same</td><td>nothing gets in or out</td></tr><tr><td>🔓 open, a gas is made</td><td>down</td><td>the gas escapes into the air</td></tr><tr><td>🔓 open, grabs oxygen</td><td>up</td><td>oxygen atoms from the air join in</td></tr><tr><td>🔓 open, no gas involved</td><td>same</td><td>nothing to escape</td></tr></table>');
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="slN">Next →</button>' + (fam() ? '<button class="btn" id="slX">🧪 Try lab reactions</button>' : '') + '</div></div>';
        Q.querySelector('#slN').onclick = fresh;
        var r = Q.querySelector('#slX'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
  C._sl = { FAM: FAM, REAL: REAL, pic: function (m, it, t) { mode = m; return pic({ n: it[0], box: it[1], sealed: !!it[2], m0: it[3], d: it[4], t: t }); } };
})();

/* asl.cool/chem: Separation Bench, a hands-on lab (Unit 5: separating mixtures). A mixture sits in a beaker; students use
   tools in any order (Magnet, Add water, Filter, Evaporate, Distill) and each one is animated. Every part they get out
   goes to a dish. Wrong order gets a reason, never a dead end: "The filter would catch the iron and the sand together."
   Evaporating when you wanted the water loses it into the air (start over). Same four techniques as separate.js. */
(function () {
  'use strict';
  var C = window.Chem;
  /* parts: iron | nails | sand | gravel | salt | sugar | water. sol = dissolves in water */
  var P = {
    iron: { n: 'iron filings', ic: '🧲', mag: true }, nails: { n: 'nails', ic: '📌', mag: true },
    sand: { n: 'sand', ic: '🏖️' }, gravel: { n: 'gravel', ic: '🪨' },
    salt: { n: 'salt', ic: '🧂', sol: true }, sugar: { n: 'sugar', ic: '🍬', sol: true }, water: { n: 'pure water', ic: '💧' }
  };
  var MIX = [
    { n: 'Sand, salt and iron filings', parts: ['iron', 'sand', 'salt'], water: false, want: ['iron', 'sand', 'salt'], best: 'Magnet → Add water → Filter → Evaporate' },
    { n: 'Iron filings, sand and sugar', parts: ['iron', 'sand', 'sugar'], water: false, want: ['iron', 'sand', 'sugar'], best: 'Magnet → Add water → Filter → Evaporate' },
    { n: 'Gravel in salt water (you want drinkable water)', parts: ['gravel', 'salt'], water: true, want: ['gravel', 'water'], best: 'Filter → Distill' },
    { n: 'Nails and sand in salt water', parts: ['nails', 'sand', 'salt'], water: true, want: ['nails', 'sand', 'salt'], best: 'Magnet → Filter → Evaporate' },
    { n: 'Ocean water (you want BOTH the salt and the water)', parts: ['salt'], water: true, want: ['salt', 'water'], best: 'Distill' }];
  var TOOLS = [['mag', '🧲', 'Magnet'], ['wat', '🚰', 'Add water'], ['fil', '🧻', 'Filter'], ['eva', '🔥', 'Evaporate'], ['dis', '⚗️', 'Distill']];
  var CSS = '<style>.slab svg{width:100%;height:auto;display:block}.slab .sbox{max-width:680px;margin:0 auto}.stools{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}.stools button{font-size:16px;font-weight:800;padding:10px 14px;border-radius:12px;border:2px solid var(--line);background:var(--card2);color:inherit;cursor:pointer}.stools button:hover:not(:disabled){border-color:#a685f2}.stools button:disabled{opacity:.5}' +
    '.sdish{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px}.sdish div{border:2px dashed var(--line);border-radius:12px;padding:6px 12px;min-width:110px;text-align:center}.sdish div.got{border:2px solid #22c55e;background:rgba(34,197,94,.12)}.sdish div.lost{border-color:#f87171;background:rgba(248,113,113,.1)}.sdish small{display:block;color:#a4aaca}' +
    '.smsg{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:8px 10px;font-size:15px;margin-top:8px;min-height:40px}.smsg.good{border-color:#22c55e}.smsg.warn{border-color:#f5c537}.slog{font-size:14px;color:#a4aaca;margin-top:6px}</style>';
  var mi = 0, st, steps, busy = false, raf = 0, dots;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  var BX = 150, BW = 130, BB = 212, BH = 130, BENCH = 252;   /* beaker: left x, width, bottom y, height */
  function reset() {
    var m = MIX[mi]; st = { has: {}, water: m.water, got: {}, lost: {}, done: false }; steps = [];
    m.parts.forEach(function (p) { st.has[p] = true; });
    dots = { iron: [], nails: [], sand: [], gravel: [], salt: [], sugar: [] };
    var i;
    for (i = 0; i < 46; i++) dots.sand.push([rnd(BX + 10, BX + BW - 10), rnd(BB - 26, BB - 6), rnd(2.2, 3.4)]);
    for (i = 0; i < 30; i++) dots.iron.push([rnd(BX + 12, BX + BW - 12), rnd(BB - 30, BB - 6), rnd(0, Math.PI)]);
    for (i = 0; i < 6; i++) dots.nails.push([rnd(BX + 20, BX + BW - 30), rnd(BB - 24, BB - 10), rnd(-0.5, 0.5)]);
    for (i = 0; i < 8; i++) dots.gravel.push([rnd(BX + 14, BX + BW - 14), rnd(BB - 16, BB - 9), rnd(6, 9)]);
    for (i = 0; i < 26; i++) { var p = [rnd(BX + 12, BX + BW - 12), rnd(BB - 30, BB - 8), rnd(BX + 8, BX + BW - 8), rnd(BB - 95, BB - 8)]; dots.salt.push(p); dots.sugar.push(p); }
  }
  function solids() { return ['iron', 'nails', 'sand', 'gravel'].filter(function (p) { return st.has[p]; }); }
  function solubles() { return ['salt', 'sugar'].filter(function (p) { return st.has[p]; }); }
  /* scene. a = { k: tool, f: 0..1 } while animating */
  function scene(a) {
    var h = '', f = a ? a.f : 0, k = a ? a.k : '', wl = st.water ? 100 : 0;
    if (k === 'wat') wl = 100 * Math.min(1, f * 1.3);
    if (k === 'eva' || k === 'dis') wl = 100 * (1 - Math.min(1, f * 1.15));
    if (k === 'fil') wl = 100 * (1 - Math.min(1, f * 1.6)) + (f > 0.75 ? 100 * (f - 0.75) / 0.25 : 0);
    /* stand, burner */
    h += '<rect x="40" y="' + BENCH + '" width="520" height="8" rx="3" fill="#3b4270"/><line x1="' + (BX + 8) + '" y1="' + (BB + 2) + '" x2="' + (BX - 4) + '" y2="' + BENCH + '" stroke="#64748b" stroke-width="3"/><line x1="' + (BX + BW - 8) + '" y1="' + (BB + 2) + '" x2="' + (BX + BW + 4) + '" y2="' + BENCH + '" stroke="#64748b" stroke-width="3"/><line x1="' + (BX - 2) + '" y1="' + (BB + 2) + '" x2="' + (BX + BW + 2) + '" y2="' + (BB + 2) + '" stroke="#64748b" stroke-width="3"/><rect x="' + (BX + BW / 2 - 8) + '" y="' + (BENCH - 14) + '" width="16" height="14" fill="#475569"/>';
    if (k === 'eva' || k === 'dis') { var fl = 0.8 + Math.sin(performance.now() / 70) * 0.2; h += '<path d="M' + (BX + BW / 2 - 12) + ' ' + (BENCH - 14) + ' q12 ' + (-44 * fl).toFixed(1) + ' 24 0Z" fill="#f97316"/><path d="M' + (BX + BW / 2 - 6) + ' ' + (BENCH - 14) + ' q6 ' + (-24 * fl).toFixed(1) + ' 12 0Z" fill="#fde047"/>'; }
    /* water */
    var wTop = BB - 4 - (BH - 24) * wl / 100;
    if (wl > 0) h += '<rect x="' + (BX + 3) + '" y="' + wTop.toFixed(1) + '" width="' + (BW - 6) + '" height="' + (BB - 4 - wTop).toFixed(1) + '" fill="#3b82f6" opacity=".55"/>';
    if (k === 'wat' && f < 0.8) h += '<path d="M' + (BX + BW - 20) + ' 60 q10 20 0 ' + (wTop - 60).toFixed(1) + '" stroke="#60a5fa" stroke-width="6" fill="none" opacity=".8"/><text x="' + (BX + BW - 10) + '" y="52" font-size="30">🚰</text>';
    /* solids */
    function moved(p, d) { /* where a particle is during an animation that removes it */
      if (k === 'mag' && P[p].mag) { var mx = BX + BW / 2, my = 70 + Math.min(1, f * 2) * 80 - Math.max(0, f - 0.6) * 220; var t = Math.min(1, Math.max(0, (f - 0.25) * 3)); return [d[0] + (mx - d[0]) * t, d[1] + (my + 20 - d[1]) * t]; }
      if (k === 'fil' && (p === 'sand' || p === 'gravel')) { var t2 = Math.min(1, f * 1.6); return [d[0] + (440 + (d[0] - BX - BW / 2) * 0.35 - d[0]) * t2, d[1] + (118 - (BB - d[1]) * 0.25 - d[1]) * t2]; }
      return d;
    }
    if (st.has.sand) dots.sand.forEach(function (d) { var q = moved('sand', d); h += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + d[2].toFixed(1) + '" fill="#d6a25c"/>'; });
    if (st.has.gravel) dots.gravel.forEach(function (d) { var q = moved('gravel', d); h += '<ellipse cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" rx="' + d[2].toFixed(1) + '" ry="' + (d[2] * 0.7).toFixed(1) + '" fill="#78716c" stroke="#a8a29e"/>'; });
    if (st.has.iron) dots.iron.forEach(function (d) { var q = moved('iron', d); h += '<line x1="' + (q[0] - Math.cos(d[2]) * 3.5).toFixed(1) + '" y1="' + (q[1] - Math.sin(d[2]) * 3.5).toFixed(1) + '" x2="' + (q[0] + Math.cos(d[2]) * 3.5).toFixed(1) + '" y2="' + (q[1] + Math.sin(d[2]) * 3.5).toFixed(1) + '" stroke="#52525b" stroke-width="2.4" stroke-linecap="round"/>'; });
    if (st.has.nails) dots.nails.forEach(function (d) { var q = moved('nails', d); h += '<g transform="translate(' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ') rotate(' + (d[2] * 57).toFixed(0) + ')"><rect x="-12" y="-1.5" width="24" height="3" fill="#a1a1aa"/><rect x="-14" y="-4" width="3" height="8" fill="#a1a1aa"/></g>'; });
    /* soluble solid: crystals when dry, specks when dissolved */
    solubles().forEach(function (p) {
      var dis = st.water, mix = 0;
      if (k === 'wat') mix = Math.min(1, Math.max(0, (f - 0.3) / 0.6));
      if ((k === 'eva' || k === 'dis') && dis) mix = 1 - Math.min(1, Math.max(0, (f - 0.6) / 0.35));
      else if (dis) mix = 1;
      dots[p].forEach(function (d) {
        var x = d[0] + (d[2] - d[0]) * mix, y = d[1] + (d[3] - d[1]) * mix;
        if (k === 'eva' || k === 'dis') { x = d[2] + (d[0] - d[2]) * (1 - mix); y = d[3] + (BB - 8 - d[3]) * (1 - mix); }
        var s = 4.2 - 3 * mix;
        h += p === 'salt' ? '<rect x="' + (x - s / 2).toFixed(1) + '" y="' + (y - s / 2).toFixed(1) + '" width="' + s.toFixed(1) + '" height="' + s.toFixed(1) + '" fill="#f8fafc" opacity="' + (1 - mix * 0.45).toFixed(2) + '"/>' : '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (s / 2 + 0.3).toFixed(1) + '" fill="#fef3c7" opacity="' + (1 - mix * 0.45).toFixed(2) + '"/>';
      });
    });
    /* beaker glass */
    h += '<path d="M' + BX + ' ' + (BB - BH) + ' v' + BH + ' h' + BW + ' v-' + BH + '" fill="none" stroke="#cbd5e1" stroke-width="3"/><text x="' + (BX + BW / 2) + '" y="' + (BENCH + 22) + '" text-anchor="middle" font-size="12" fill="#a4aaca">' + (st.water ? 'mixture + water' : 'dry mixture') + '</text>';
    /* magnet */
    if (k === 'mag') { var my2 = 70 + Math.min(1, f * 2) * 80 - Math.max(0, f - 0.6) * 220; h += '<g transform="translate(' + (BX + BW / 2) + ' ' + my2.toFixed(1) + ')"><path d="M-18 -40 v30 a18 18 0 0 0 36 0 v-30 h-11 v30 a7 7 0 0 1 -14 0 v-30z" fill="#dc2626" stroke="#fff" stroke-width="1.5"/><rect x="-18" y="-6" width="11" height="0" fill="#e5e7eb"/></g>'; }
    /* filter funnel + flask */
    if (k === 'fil') {
      var op = Math.min(1, f * 4);
      h += '<g opacity="' + op.toFixed(2) + '"><path d="M400 100 h80 l-32 46 v26 h-16 v-26z" fill="rgba(255,255,255,.06)" stroke="#cbd5e1" stroke-width="2"/><path d="M408 104 h64 l-32 38z" fill="#f5f5f4" opacity=".85"/><path d="M410 ' + BENCH + ' l14 -76 h32 l14 76z" fill="none" stroke="#cbd5e1" stroke-width="2.5"/>';
      if (f > 0.15) for (var j = 0; j < 3; j++) { var dy = ((performance.now() / 6 + j * 25) % 70); h += '<circle cx="440" cy="' + (176 + dy).toFixed(1) + '" r="2.5" fill="#60a5fa"/>'; }
      var fl2 = Math.min(1, Math.max(0, f - 0.15) / 0.6) * 30; h += '<rect x="' + (420 - fl2 * 0.2).toFixed(1) + '" y="' + (BENCH - fl2).toFixed(1) + '" width="' + (40 + fl2 * 0.4).toFixed(1) + '" height="' + fl2.toFixed(1) + '" fill="#3b82f6" opacity=".55"/>';
      h += '<path d="M' + (BX + BW - 6) + ' ' + (BB - BH + 4) + ' C 330 40, 380 70, 425 104" stroke="#60a5fa" stroke-width="' + (f < 0.65 ? 4 : 0) + '" fill="none" opacity=".7"/></g>';
    }
    /* steam */
    if ((k === 'eva' || k === 'dis') && f < 0.9) for (var s2 = 0; s2 < 4; s2++) { var ph = (performance.now() / 900 + s2 / 4) % 1; h += '<path d="M' + (BX + 25 + s2 * 26) + ' ' + (BB - BH - ph * 40).toFixed(1) + ' q6 -8 0 -16 q-6 -8 0 -16" stroke="#e2e8f0" stroke-width="2.5" fill="none" opacity="' + (k === 'dis' ? 0.25 : 0.7 * (1 - ph)).toFixed(2) + '"/>'; }
    if (k === 'dis') {
      h += '<path d="M' + (BX + BW / 2 - 14) + ' ' + (BB - BH) + ' v-14 h28 v14" fill="none" stroke="#cbd5e1" stroke-width="2"/><line x1="' + (BX + BW / 2 + 14) + '" y1="' + (BB - BH - 8) + '" x2="460" y2="200" stroke="#cbd5e1" stroke-width="10" stroke-linecap="round"/><line x1="' + (BX + BW / 2 + 14) + '" y1="' + (BB - BH - 8) + '" x2="460" y2="200" stroke="#7dd3fc" stroke-width="16" stroke-linecap="round" opacity=".25"/>' +
        '<text x="360" y="' + (BB - BH + 4) + '" font-size="11" fill="#7dd3fc">cold water cools the steam</text><path d="M430 ' + BENCH + ' l8 -46 h44 l8 46z" fill="none" stroke="#cbd5e1" stroke-width="2.5"/>';
      var cf = Math.min(1, Math.max(0, f - 0.2) / 0.7) * 34; h += '<rect x="' + (436 - cf * 0.1).toFixed(1) + '" y="' + (BENCH - cf).toFixed(1) + '" width="' + (48 + cf * 0.2).toFixed(1) + '" height="' + cf.toFixed(1) + '" fill="#60a5fa" opacity=".6"/>';
      if (f > 0.15 && f < 0.92) for (var j2 = 0; j2 < 2; j2++) { var dy2 = ((performance.now() / 5 + j2 * 20) % 40); h += '<circle cx="461" cy="' + (204 + dy2).toFixed(1) + '" r="2.5" fill="#93c5fd"/>'; }
    }
    return '<svg viewBox="30 20 560 270" role="img" aria-label="separation bench">' + h + '</svg>';
  }
  C.LAB_SEP = {
    id: 'seplab', title: 'Separation Bench', icon: '🧪', unit: [5], lab: true,
    blurb: 'Pick a mixture and pull it apart with a magnet, water, a filter, a flame or a still. Get every part into its own dish. The order matters!',
    page: function (stage) {
      cancelAnimationFrame(raf); busy = false; reset();
      stage.innerHTML = CSS + '<div class="card slab"><div class="levelhead"><a class="back" href="#/unit/5">↩ Return to Unit 5</a><h2>🧪 Separation Bench</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="sMix">' + MIX.map(function (m, i) { return '<button class="chipbtn" data-v="' + i + '">' + m.n + '</button>'; }).join('') + '</div>' +
        '<div class="sbox" id="sSvg" style="margin-top:8px"></div><div class="stools" id="sTools">' + TOOLS.map(function (t) { return '<button data-k="' + t[0] + '">' + t[1] + ' ' + t[2] + '</button>'; }).join('') + '<button data-k="rs" style="font-size:14px">↺ Start over</button></div>' +
        '<div class="sdish" id="sDish"></div><div class="smsg" id="sMsg" aria-live="polite"></div><div class="slog" id="sLog"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: separating mixtures</summary><ul><li>🧲 <b>Magnet</b>: pulls out iron and steel (nails). Do it first, before things get wet and mixed.</li><li>🚰 <b>Add water</b>: dissolves salt or sugar. Sand and gravel don’t dissolve.</li><li>🧻 <b>Filter</b>: catches solid pieces that did NOT dissolve. Dissolved salt goes right through.</li><li>🔥 <b>Evaporate</b>: boils the water away into the air; the dissolved solid is left as crystals. You lose the water!</li><li>⚗️ <b>Distill</b>: boils the water, then cools the steam back into pure water you can keep. The salt stays behind.</li></ul></details>';
      var box = stage.querySelector('#sSvg'), dish = stage.querySelector('#sDish'), msg = stage.querySelector('#sMsg'), log = stage.querySelector('#sLog');
      stage.querySelectorAll('#sMix .chipbtn').forEach(function (b) { b.onclick = function () { if (busy) return; mi = +b.dataset.v; reset(); paint('Here is the mixture. Which tool first?'); }; });
      stage.querySelectorAll('#sTools button').forEach(function (b) { b.onclick = function () { use(b.dataset.k); }; });
      function paint(text, cls) {
        stage.querySelectorAll('#sMix .chipbtn').forEach(function (b) { b.classList.toggle('on', +b.dataset.v === mi); });
        box.innerHTML = scene();
        var m = MIX[mi];
        dish.innerHTML = m.want.map(function (p) { var g = st.got[p], l = st.lost[p]; return '<div class="' + (g ? 'got' : l ? 'lost' : '') + '">' + P[p].ic + ' ' + P[p].n + '<small>' + (g ? '✓ in its dish' : l ? '✗ lost' : 'not out yet') + '</small></div>'; }).join('');
        if (text != null) { msg.innerHTML = text; msg.className = 'smsg' + (cls ? ' ' + cls : ''); }
        log.innerHTML = steps.length ? 'Your steps: ' + steps.join(' → ') : '';
        stage.querySelectorAll('#sTools button').forEach(function (b) { b.disabled = busy || (st.done && b.dataset.k !== 'rs'); });
      }
      function anim(k, done) {
        busy = true; paint(); var t0 = performance.now(), D = k === 'mag' ? 1600 : k === 'wat' ? 1500 : 2600;
        (function step(t) { if (!box.isConnected) { busy = false; return; } var f = Math.min(1, (t - t0) / D); box.innerHTML = scene({ k: k, f: f }); if (f < 1) raf = requestAnimationFrame(step); else { busy = false; done(); } })(t0);
      }
      function name(k) { return TOOLS.filter(function (t) { return t[0] === k; })[0][2]; }
      function use(k) {
        if (busy) return;
        if (k === 'rs') { reset(); paint('Starting over with a fresh mixture.'); return; }
        var sol = solids(), sb = solubles(), m = MIX[mi];
        if (k === 'mag') {
          var mags = sol.filter(function (p) { return P[p].mag; });
          if (!mags.length) return paint('🧲 Nothing here sticks to a magnet' + (steps.indexOf('Magnet') >= 0 ? ' anymore.' : ': sand, gravel, salt, sugar and water are not magnetic.'), 'warn');
          steps.push('Magnet'); anim('mag', function () { mags.forEach(function (p) { delete st.has[p]; st.got[p] = true; }); finish('🧲 The magnet pulled out the <b>' + mags.map(function (p) { return P[p].n; }).join(' and ') + '</b>. Iron is magnetic; nothing else here is.'); });
        } else if (k === 'wat') {
          if (st.water) return paint('🚰 It already has water in it.', 'warn');
          if (!sol.length && !sb.length) return paint('🚰 The beaker is empty.', 'warn');
          steps.push('Add water'); anim('wat', function () { st.water = true; finish('🚰 Water added and stirred. ' + (sb.length ? 'The <b>' + sb.map(function (p) { return P[p].n; }).join(' and ') + ' dissolved</b>: the pieces are now too small to see. ' : '') + (sol.filter(function (p) { return !P[p].mag; }).length ? 'The ' + sol.filter(function (p) { return !P[p].mag; }).map(function (p) { return P[p].n; }).join(' and ') + ' did NOT dissolve; it sits on the bottom.' : '')); });
        } else if (k === 'fil') {
          if (!st.water) return paint('🧻 There is no liquid to pour through the filter. A filter separates a solid from a <b>liquid</b>.' + (sb.length ? ' Hint: what could make the ' + P[sb[0]].n + ' go away from the sand?' : ''), 'warn');
          if (sol.some(function (p) { return P[p].mag; })) return paint('🧻 The filter would catch the iron <b>and</b> the ' + (sol.filter(function (p) { return !P[p].mag; })[0] ? P[sol.filter(function (p) { return !P[p].mag; })[0]].n : 'other solids') + ' together, and they would still be mixed! Get the magnetic part out first.', 'warn');
          if (!sol.length) return paint('🧻 Nothing for the filter to catch: ' + (sb.length ? 'the dissolved ' + P[sb[0]].n + ' is in pieces so tiny they go right through the filter paper.' : 'it is just water.'), 'warn');
          steps.push('Filter'); anim('fil', function () { sol.forEach(function (p) { delete st.has[p]; st.got[p] = true; }); finish('🧻 The filter paper caught the <b>' + sol.map(function (p) { return P[p].n; }).join(' and ') + '</b> (it never dissolved). ' + (sb.length ? 'The liquid that dripped through still has the dissolved ' + P[sb[0]].n + ' in it. It looks clear, but the ' + P[sb[0]].n + ' is still there.' : '')); });
        } else if (k === 'eva' || k === 'dis') {
          if (!st.water) return paint((k === 'eva' ? '🔥' : '⚗️') + ' There is no water to boil. This mixture is dry.', 'warn');
          var left = sol.filter(function (p) { return !P[p].mag; });
          if (sol.length) return paint((k === 'eva' ? '🔥' : '⚗️') + ' If you boil it now, the ' + (sb.length ? P[sb[0]].n : 'leftovers') + ' would end up stuck together with the ' + sol.map(function (p) { return P[p].n; }).join(' and ') + '. ' + (left.length < sol.length ? 'Take out the magnetic part first, then filter out the rest.' : 'Filter out the solid pieces first.'), 'warn');
          steps.push(name(k)); anim(k, function () {
            st.water = false; sb.forEach(function (p) { delete st.has[p]; st.got[p] = true; });
            var wantW = m.want.indexOf('water') >= 0;
            if (k === 'dis') { st.got.water = true; finish('⚗️ The water boiled into steam, the cold tube turned it back into <b>pure liquid water</b>, and it dripped into the flask. ' + (sb.length ? 'The <b>' + P[sb[0]].n + '</b> could not boil, so it stayed behind as crystals.' : '')); }
            else { if (wantW) st.lost.water = true; finish('🔥 The water boiled away into the air' + (sb.length ? ' and left the <b>' + P[sb[0]].n + ' crystals</b> behind' : '') + '. ' + (wantW ? '<b>But you wanted the water!</b> It is gone into the air now. Distilling would have caught it. Press Start over to try again.' : '')); }
          });
        }
      }
      function finish(text) {
        var m = MIX[mi], all = m.want.every(function (p) { return st.got[p]; }), lost = m.want.some(function (p) { return st.lost[p]; });
        if (all) {
          st.done = true; C.confetti();
          paint(text + '<br>🎉 <b>Every part is in its own dish!</b> You used ' + steps.length + ' step' + (steps.length > 1 ? 's' : '') + '. A good order: ' + m.best + '. Try another mixture above.', 'good');
        } else paint(text, lost ? 'warn' : '');
      }
      paint('Here is the mixture. Which tool first?');
    }
  };
  C._sl = { MIX: MIX };
})();

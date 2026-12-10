/* asl.cool/chem: Cabbage Juice Test, a hands-on lab (Unit 11: pH scale, acid / neutral / base, pOH).
   Kitchen liquids first: add red cabbage juice (a natural indicator), watch the color swirl in, tap the matching color on
   the pH chart, then say acid, neutral or base. Then real lab solutions (HCl and NaOH at different strengths, pure water):
   same test, plus pOH = 14 − pH. No tasting, ever: goggles on. Colors are the usual red cabbage chart, simplified. */
(function () {
  'use strict';
  var C = window.Chem;
  /* a color word for every swatch, so the match never depends on seeing color alone (2026-12-10) */
  var CN = [null, 'deep red', 'red', 'pink', 'pink-purple', 'purple', 'violet', 'blue-violet', 'blue', 'sky blue', 'teal', 'green', 'yellow-green', 'gold', 'yellow'];
  var COL = [null, '#e11d48', '#f43f5e', '#ec4899', '#d946ef', '#a855f7', '#8b5cf6', '#7c3aed', '#3b82f6', '#0ea5e9', '#14b8a6', '#22c55e', '#84cc16', '#eab308', '#facc15'];
  var FAM = [['lemon juice', 2, '#fef9c3'], ['vinegar', 3, '#f8fafc'], ['lemon-lime soda', 3, '#f0fdf4'], ['orange juice', 4, '#fdba74'], ['black coffee', 5, '#78350f'], ['milk', 6, '#f8fafc'],
    ['pure water', 7, '#e0f2fe'], ['baking soda in water', 8, '#f8fafc'], ['hand soap in water', 10, '#f1f5f9'], ['ammonia cleaner', 11, '#f8fafc'], ['bleach', 12, '#fefce8']];
  var REAL = [['0.1 M HCl', 1], ['0.01 M HCl', 2], ['0.001 M HCl', 3], ['0.00001 M HCl', 5], ['pure water', 7], ['0.0001 M NaOH', 10], ['0.001 M NaOH', 11], ['0.01 M NaOH', 12], ['0.1 M NaOH', 13]];
  var mode = 'fam', P = null, streak = 0;
  function fam() { return mode === 'fam'; }
  function make() {
    var s = C.pick(fam() ? FAM : REAL);
    return { n: s[0], pH: s[1], base: s[2] || '#f8fafc', t: 0, miss: 0 };
  }
  function mix(a, b, t) { var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = [16, 8, 0].map(function (s) { var x = (A >> s) & 255, y = (B >> s) & 255; return Math.round(x + (y - x) * t); }); return '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''); }
  function cup() {
    var W = 240, H = 250, h = '', t = P.t, col = mix(P.base, COL[P.pH], Math.min(1, t * 1.2));
    h += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>';
    h += '<path d="M62 70 L74 220 H166 L178 70 Z" fill="' + col + '" opacity=".92"/>';
    if (t > 0 && t < 1) for (var i = 0; i < 6; i++) { var a = t * 8 + i, x = 120 + Math.cos(a) * 30 * (1 - t), y = 100 + i * 18 + Math.sin(a) * 8; h += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (9 * (1 - t) + 3).toFixed(1) + '" fill="' + COL[P.pH] + '" opacity="' + (0.8 * (1 - t)).toFixed(2) + '"/>'; }
    h += '<path d="M56 50 L74 222 H166 L184 50" fill="none" stroke="#e2e8f0" stroke-width="3"/>';
    if (P.drip) { var dy = 20 + (P.drip % 1) * 50; h += '<rect x="108" y="6" width="24" height="16" rx="4" fill="#7c3aed"/><path d="M114 22 h12 l-3 10 h-6z" fill="#cbd5e1"/><ellipse cx="120" cy="' + (30 + dy).toFixed(1) + '" rx="4" ry="6" fill="#7c3aed"/>'; }
    h += '<text x="120" y="' + (H - 10) + '" text-anchor="middle" font-size="13" fill="#cbd5e1">' + P.n + '</text>';
    if (t >= 1) h += '<text x="120" y="42" text-anchor="middle" font-size="14" font-weight="800" fill="#eef0fa">Color: ' + CN[P.pH] + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="the cup' + (t >= 1 ? ', now ' + CN[P.pH] : '') + '" style="width:100%;max-width:260px;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  function chart(pick) {
    var h = '<div class="ph">';
    for (var p = 1; p <= 14; p++) h += '<button class="sw' + (pick === p ? ' on' : '') + '" data-p="' + p + '" style="background:' + COL[p] + '" aria-label="pH ' + p + ', ' + CN[p] + '">' + p + '<small>' + CN[p] + '</small></button>';
    return h + '</div><div class="phl"><span>1–6 acid</span><span>7 neutral</span><span>8–14 base</span></div>';
  }
  var CSS = '<style>.cb .fb{display:block}.cb .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.cb .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.cb .sfb{margin-top:6px;font-size:15px}' +
    '.cb .grid2{display:grid;grid-template-columns:1fr 1.3fr;gap:10px;align-items:center}@media(max-width:620px){.cb .grid2{grid-template-columns:1fr}}' +
    '.cb .ph{display:grid;grid-template-columns:repeat(14,1fr);gap:3px;margin-top:6px}.cb .sw small{display:block;font-size:9.5px;font-weight:700;line-height:1.05;margin-top:2px}.cb .sw{min-height:44px;border-radius:8px;border:2px solid #0006;color:#fff;font-weight:900;font-size:13px;cursor:pointer;text-shadow:0 1px 2px #000a;padding:0}.cb .sw.on{outline:3px solid #fff}.cb .sw:disabled{cursor:default}' +
    '.cb .phl{display:flex;justify-content:space-between;font-size:12px;color:#a4aaca;margin-top:3px}.cb .safe{font-size:13.5px;color:#fde68a}' +
    '@media(max-width:620px){.cb .ph{grid-template-columns:repeat(7,1fr)}.cb .sw{min-height:40px}}' +
    '.cb table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.cb table.map td,.cb table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.cb table.map th{background:#252a55}</style>';
  C.LAB_CABBAGE = {
    id: 'cabbagelab', title: 'Cabbage Juice Test', icon: '🥬', unit: [11], lab: true,
    blurb: 'Red cabbage juice changes color with pH. Drip it into kitchen liquids and match the color on the chart: acid, neutral or base? Then test real lab solutions and find the pOH.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card cb"><div class="levelhead"><a class="back" href="#/unit/11">↩ Return to Unit 11</a><h2>🥬 Cabbage Juice Test</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="cbM"><button class="chipbtn" data-m="fam">🍋 Kitchen liquids</button><button class="chipbtn" data-m="real">🧪 Lab solutions</button><span class="streak" id="cbS"></span></div><div id="cbB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: the pH scale</summary><ul><li>pH runs from 0 to 14. Below 7 = <b>acid</b>, 7 = <b>neutral</b>, above 7 = <b>base</b>.</li><li>An <b>indicator</b> changes color with pH. Red cabbage juice: red/pink in acid, purple near neutral, blue to green to yellow in bases.</li><li><b>pH + pOH = 14</b>, so pOH = 14 − pH.</li><li>Lab safety: goggles on, and never taste anything in a lab.</li></ul></details>';
      var B = stage.querySelector('#cbB');
      stage.querySelectorAll('#cbM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function draw() { B.querySelector('#cbV').innerHTML = cup(); }
      function fresh() {
        stage.querySelectorAll('#cbM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#cbS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make();
        B.innerHTML = '<div class="qbox"><b>Step 1:</b> Test the <b>' + P.n + '</b>. Add the cabbage juice. <span class="safe">🥽 Goggles on. Never taste anything in a lab.</span><div class="actions"><button class="btn primary" id="cbAdd">💧 Add cabbage juice</button></div></div>' +
          '<div class="grid2"><div id="cbV"></div><div id="cbC"></div></div><div id="cbQ"></div>';
        B.querySelector('#cbAdd').onclick = function () { this.disabled = true; pour(); };
        draw();
      }
      function pour() {
        var t0 = performance.now();
        (function st(t) {
          if (!B.isConnected) return; var f = (t - t0) / 1800;
          P.drip = f < 0.5 ? f * 6 : 0; P.t = Math.max(0, Math.min(1, (f - 0.3) / 0.7)); draw();
          if (f < 1) requestAnimationFrame(st); else { P.drip = 0; P.t = 1; draw(); step1(); }
        })(t0);
      }
      function step1() {
        var Cc = B.querySelector('#cbC');
        Cc.innerHTML = '<div class="qbox"><b>Match it:</b> tap the color on the chart that matches the cup.' + chart(0) + '<div class="sfb"></div></div>';
        Cc.querySelectorAll('.sw').forEach(function (b) {
          b.onclick = function () {
            var p = +b.dataset.p;
            if (p === P.pH) { Cc.querySelector('.qbox').innerHTML = '✅ pH ' + (fam() ? 'about ' : '') + '<b>' + P.pH + '</b>.' + chart(P.pH); Cc.querySelectorAll('.sw').forEach(function (x) { x.disabled = true; }); q2(); }
            else { P.miss++; b.disabled = true; b.style.opacity = .35; Cc.querySelector('.sfb').innerHTML = '❌ Not quite. ' + (p < P.pH ? 'The cup is more ' + (P.pH >= 8 ? 'blue-green' : 'purple') + ' than that. Try higher.' : 'The cup is more ' + (P.pH <= 6 ? 'pink-red' : 'purple-blue') + ' than that. Try lower.'); }
          };
        });
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#cbQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) { Q.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); cb(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function kind() { return P.pH < 7 ? 'acid' : P.pH === 7 ? 'neutral' : 'base'; }
      function q2() {
        q('<b>Step 2:</b> pH ' + P.pH + '. Is the ' + P.n + ' an acid, neutral, or a base?', [{ h: '🍋 Acid', ok: kind() === 'acid' }, { h: '💧 Neutral', ok: kind() === 'neutral' }, { h: '🧼 Base', ok: kind() === 'base' }],
          'Below 7 = acid, exactly 7 = neutral, above 7 = base. ' + P.pH + (P.pH < 7 ? ' < 7' : P.pH > 7 ? ' > 7' : ' = 7') + '.', fam() ? done : q3);
      }
      function q3() {
        var o = 14 - P.pH, seen = {}, opts = [];
        [o, P.pH, 14 + P.pH, Math.abs(7 - P.pH) || 1].forEach(function (v, i) { if (!seen[v]) { seen[v] = 1; opts.push({ h: String(v), ok: i === 0 }); } });
        q('<b>Step 3:</b> What is the <b>pOH</b>?', C.shuffle(opts), 'pH + pOH = 14, so pOH = 14 − ' + P.pH + ' = <b>' + o + '</b>.', done);
      }
      function done() {
        var Q = B.querySelector('#cbQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#cbS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = fam() ? '🎉 ' + P.n[0].toUpperCase() + P.n.slice(1) + ': pH about ' + P.pH + ', ' + (kind() === 'neutral' ? 'neutral' : 'a ' + kind()) + '.' :
          '🎉 ' + P.n + ': pH ' + P.pH + ', pOH ' + (14 - P.pH) + '. ' + (P.n.indexOf('HCl') >= 0 ? 'Each 10× more dilute HCl is 1 pH step closer to 7.' : P.n.indexOf('NaOH') >= 0 ? 'Each 10× more concentrated NaOH is 1 pH step higher.' : 'Pure water is neutral: pH 7, pOH 7.') +
          '<table class="map"><tr><th>Color with cabbage juice</th><th>pH</th><th>Kind</th></tr><tr><td>red / pink</td><td>1 to 4</td><td>acid</td></tr><tr><td>purple</td><td>about 5 to 7</td><td>slightly acidic to neutral</td></tr><tr><td>blue / teal</td><td>8 to 10</td><td>base</td></tr><tr><td>green / yellow</td><td>11 to 14</td><td>very basic</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="cbN">Next →</button>' + (fam() ? '<button class="btn" id="cbR">🧪 Try lab solutions</button>' : '') + '</div></div>';
        Q.querySelector('#cbN').onclick = fresh;
        var r = Q.querySelector('#cbR'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
})();

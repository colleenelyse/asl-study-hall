/* asl.cool/chem: Titration, a hands-on lab (Unit 11: neutralization). Part 1, "Pay it off": you owe money (the acid's
   H+), each payment is base (OH-), and every dollar paid cancels a dollar owed. Big payments first, small ones near the
   end, and the jar turns pink the moment you pay a little too much. Part 2 is the same screen as real chemistry: drip
   0.100 M NaOH from a burette into 25.0 mL of HCl with phenolphthalein, watch the H+ dots disappear, the pH curve draw,
   and the pink flash at each drop near the end. Stop at the faint pink, then find the acid's molarity (MaVa = MbVb).
   Strong acid + strong base, 1:1. */
(function () {
  'use strict';
  var C = window.Chem;
  var RED = '#dc2626', BLUE = '#2563eb', PINK = '#ec4899';
  var part = 1, raf = 0;
  /* ---- part 1 ---- */
  var owe0 = 0, paid = 0, hist = [];
  /* ---- part 2 ---- */
  var Va = 25.0, Mb = 0.100, Ma = 0, Vb = 0, flow = false, drops = [], curve = [], flash = 0, stopped = false;
  function pH(vb) {
    var na = Ma * Va, nb = Mb * vb, V = Va + vb, d = na - nb;
    if (Math.abs(d) < 1e-6) return 7;
    if (d > 0) return Math.max(0, -Math.log10(d / V));
    return Math.min(14, 14 + Math.log10(-d / V));
  }
  function Veq() { return Ma * Va / Mb; }
  function pinkOp(p) { return p < 8.2 ? 0 : Math.min(0.85, 0.12 + (p - 8.2) * 0.22); }
  function r2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  /* tokens in the jar / flask: red H+ left, blue OH- extra */
  function tokens(nRed, nBlue, x0, y0, w, h, sym) {
    var s = '', all = [], cols = 8, k = 0;
    for (var i = 0; i < nRed; i++) all.push(0); for (var j = 0; j < nBlue; j++) all.push(1);
    all.forEach(function (t, i) {
      var cx = x0 + 12 + (i % cols) * ((w - 24) / (cols - 1)), cy = y0 + h - 12 - Math.floor(i / cols) * 22;
      s += '<g><circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="9" fill="' + (t ? BLUE : RED) + '" stroke="#fff6"/><text x="' + cx.toFixed(1) + '" y="' + (cy + 3.5).toFixed(1) + '" text-anchor="middle" font-size="' + (sym ? 8 : 10) + '" font-weight="900" fill="#fff">' + (sym ? (t ? 'OH⁻' : 'H⁺') : '$') + '</text></g>';
    });
    return s;
  }
  function jarSvg(an) {
    var bal = owe0 - paid, op = bal > 0 ? 0 : bal === 0 ? 0.25 : Math.min(0.85, 0.35 + (-bal) * 0.06), h = '';
    h += '<rect x="60" y="60" width="200" height="200" rx="22" fill="' + PINK + '" opacity="' + op.toFixed(2) + '"/>';
    h += '<rect x="60" y="60" width="200" height="200" rx="22" fill="none" stroke="#cbd5e1" stroke-width="4"/><rect x="80" y="44" width="160" height="20" rx="6" fill="#475569"/>';
    if (an) {   /* a payment landing: blue coins drop onto the last red dollars, then both disappear */
      var before = owe0 - (paid - an.a), rb = Math.min(64, Math.max(0, before)), cancel = Math.min(an.a, rb), keep = rb - cancel;
      h += tokens(keep, 0, 66, 70, 188, 186, false);
      var fade = an.f < 0.6 ? 1 : Math.max(0, 1 - (an.f - 0.6) / 0.4), drop = Math.min(1, an.f / 0.6);
      for (var i = keep; i < rb; i++) {
        var cx = 78 + (i % 8) * (164 / 7), cy = 244 - Math.floor(i / 8) * 22;
        h += '<g opacity="' + fade.toFixed(2) + '"><circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="9" fill="' + RED + '" stroke="#fff6"/><text x="' + cx.toFixed(1) + '" y="' + (cy + 3.5).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">$</text>' +
          '<circle cx="' + cx.toFixed(1) + '" cy="' + (20 + (cy - 20) * drop).toFixed(1) + '" r="9" fill="' + BLUE + '" stroke="#fff6"/><text x="' + cx.toFixed(1) + '" y="' + (23.5 + (cy - 20) * drop).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">$</text>' +
          (an.f > 0.6 ? '<text x="' + cx.toFixed(1) + '" y="' + (cy - 12 - (an.f - 0.6) * 30).toFixed(1) + '" text-anchor="middle" font-size="12" fill="#86efac" opacity="' + fade.toFixed(2) + '">✓</text>' : '') + '</g>';
      }
      var extra = Math.max(0, an.a - cancel), nb0 = Math.max(0, -(before)), nb = Math.min(64, nb0 + extra);
      if (nb) h += tokens(0, Math.round(nb0 + extra * drop), 66, 70, 188, 186, false);
    } else h += tokens(Math.min(64, Math.max(0, bal)), Math.min(64, Math.max(0, -bal)), 66, 70, 188, 186, false);
    h += '<text x="160" y="290" text-anchor="middle" font-size="20" font-weight="900" fill="' + (bal > 0 ? '#f87171' : bal === 0 ? '#86efac' : PINK) + '">' + (bal > 0 ? 'You still owe $' + bal : bal === 0 ? 'Balance: $0 ✓' : 'Overpaid by $' + (-bal)) + '</text>';
    return '<svg viewBox="40 30 240 270" role="img" aria-label="money jar">' + h + '</svg>';
  }
  /* burette + flask */
  function rigSvg() {
    var p = pH(Vb), h = '', top = 30, bot = 230, lv = top + (Vb / 50) * (bot - top);
    h += '<rect x="196" y="10" width="8" height="390" fill="#334155"/><rect x="150" y="380" width="120" height="12" rx="4" fill="#334155"/>';
    h += '<rect x="141" y="' + top + '" width="18" height="' + (bot - top) + '" fill="#1e293b" stroke="#cbd5e1" stroke-width="2"/>';
    h += '<rect x="143" y="' + lv.toFixed(1) + '" width="14" height="' + (bot - lv).toFixed(1) + '" fill="' + BLUE + '" opacity=".55"/>';
    for (var m = 0; m <= 50; m += 5) { var y = top + m / 50 * (bot - top); h += '<line x1="141" y1="' + y + '" x2="' + (m % 10 ? 148 : 152) + '" y2="' + y + '" stroke="#e2e8f0"/>' + (m % 10 ? '' : '<text x="136" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="#a4aaca">' + m + '</text>'); }
    h += '<rect x="186" y="214" width="12" height="8" fill="#334155"/><line x1="160" y1="218" x2="186" y2="218" stroke="#334155" stroke-width="3"/>';
    h += '<path d="M141 230 L159 230 L153 246 L147 246Z" fill="#cbd5e1"/><rect x="' + (flow ? 140 : 144) + '" y="234" width="' + (flow ? 20 : 12) + '" height="6" rx="2" fill="' + (flow ? '#22c55e' : '#f59e0b') + '" transform="rotate(' + (flow ? 0 : 90) + ' 150 237)"/><line x1="150" y1="246" x2="150" y2="262" stroke="#cbd5e1" stroke-width="3"/>';
    drops.forEach(function (d) { h += '<ellipse cx="150" cy="' + d.y.toFixed(1) + '" rx="3" ry="4.5" fill="' + BLUE + '"/>'; });
    /* flask */
    var fl = 'M128 290 L128 316 L84 384 Q80 392 90 392 L210 392 Q220 392 216 384 L172 316 L172 290Z';
    h += '<clipPath id="tfc"><path d="' + fl + '"/></clipPath><g clip-path="url(#tfc)"><rect x="60" y="' + (350 - Vb * 0.35).toFixed(1) + '" width="180" height="60" fill="#93c5fd" opacity=".18"/><rect x="60" y="' + (350 - Vb * 0.35).toFixed(1) + '" width="180" height="60" fill="' + PINK + '" opacity="' + pinkOp(p).toFixed(2) + '"/>' +
      (flash > 0 ? '<circle cx="150" cy="' + (362 - Vb * 0.2).toFixed(1) + '" r="' + (6 + (1 - flash) * 26).toFixed(1) + '" fill="' + PINK + '" opacity="' + (flash * 0.8).toFixed(2) + '"/>' : '') + '</g>';
    h += '<path d="' + fl + '" fill="none" stroke="#cbd5e1" stroke-width="3" stroke-linejoin="round"/>';
    var na = Ma * Va, nb = Mb * Vb, sc = 16 / (Ma * Va), nR = Math.max(0, Math.round((na - nb) * sc)), nB = Math.max(0, Math.min(16, Math.round((nb - na) * sc)));
    var s = '', cnt = 0;
    for (var i = 0; i < nR + nB; i++) { var cx = 112 + (i % 6) * 14 + (Math.floor(i / 6) % 2) * 7, cy = 378 - Math.floor(i / 6) * 14; s += '<circle cx="' + cx + '" cy="' + cy + '" r="5.5" fill="' + (i < nR ? RED : BLUE) + '"/>'; cnt++; }
    h += s;
    return '<svg viewBox="70 0 230 400" role="img" aria-label="burette and flask">' + h + '</svg>';
  }
  function curveSvg() {
    var W = 300, H = 200, L = 30, B = 24, X = function (v) { return L + v / 50 * (W - L - 8); }, Y = function (p) { return 8 + (14 - p) / 14 * (H - B - 8); }, h = '';
    for (var p = 0; p <= 14; p += 2) h += '<line x1="' + L + '" y1="' + Y(p) + '" x2="' + (W - 8) + '" y2="' + Y(p) + '" stroke="' + (p === 7 ? '#4b5280' : '#262b52') + '"/><text x="' + (L - 4) + '" y="' + (Y(p) + 3) + '" text-anchor="end" font-size="9" fill="#a4aaca">' + p + '</text>';
    for (var v = 0; v <= 50; v += 10) h += '<text x="' + X(v) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="9" fill="#a4aaca">' + v + '</text>';
    h += '<rect x="' + L + '" y="' + Y(10) + '" width="' + (W - 8 - L) + '" height="' + (Y(8.2) - Y(10)) + '" fill="' + PINK + '" opacity=".12"/><text x="' + (W - 10) + '" y="' + (Y(10) - 3) + '" text-anchor="end" font-size="9" fill="#f9a8d4">pink zone</text>';
    if (curve.length > 1) h += '<polyline points="' + curve.map(function (c) { return X(c[0]).toFixed(1) + ',' + Y(c[1]).toFixed(1); }).join(' ') + '" fill="none" stroke="#c4b5fd" stroke-width="2.5"/>';
    if (curve.length) { var c = curve[curve.length - 1]; h += '<circle cx="' + X(c[0]).toFixed(1) + '" cy="' + Y(c[1]).toFixed(1) + '" r="4" fill="#fff"/>'; }
    h += '<text x="' + ((L + W) / 2) + '" y="' + (H) + '" text-anchor="middle" font-size="9" fill="#a4aaca">mL of base added</text><text transform="translate(9 ' + (H / 2 - 10) + ') rotate(-90)" text-anchor="middle" font-size="9" fill="#a4aaca">pH</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + (H + 4) + '" role="img" aria-label="pH curve">' + h + '</svg>';
  }
  var CSS = '<style>.tl svg{width:100%;height:auto;display:block}.tl .tgrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start}@media(max-width:680px){.tl .tgrid{grid-template-columns:1fr}}.tl .rig{max-width:230px;margin:0 auto;width:100%}' +
    '.tl .btns{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}.tl .read{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.tl .read div{background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:6px 10px;text-align:center}.tl .read span{display:block;font-size:11px;color:#a4aaca}.tl .read b{font-size:20px}' +
    '.tl .tmsg{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:8px 10px;font-size:15px;margin-top:8px;min-height:24px}.tl .tmsg.good{border-color:#22c55e}.tl .tmsg.warn{border-color:#f5c537}.tl table.map{border-collapse:collapse;margin:8px auto;font-size:14px}.tl table.map td{border:1px solid var(--line);padding:5px 9px}.tl table.map td:first-child{font-weight:800}' +
    '.tl .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.tl .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.tl .fb{display:block;padding:0}</style>';
  C.LAB_TIT = {
    id: 'titlab', title: 'Titration', icon: '💧', unit: [11], lab: true,
    blurb: 'First pay off a debt one payment at a time. Then do the real thing: drip base into acid until it just turns pink, and find out how strong the acid was.',
    page: function (stage) {
      cancelAnimationFrame(raf);
      stage.innerHTML = CSS + '<div class="card tl"><div class="levelhead"><a class="back" href="#/unit/11">↩ Return to Unit 11</a><h2>💧 Titration</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="tP"><button class="chipbtn" data-p="1">💵 Part 1: Pay it off</button><button class="chipbtn" data-p="2">🧪 Part 2: Real titration</button></div><div id="tB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: titration</summary><ul><li>A <b>titration</b> adds a base of known molarity to an acid (or the reverse) until it is just <b>neutralized</b>.</li><li>H⁺ + OH⁻ → H₂O. Every OH⁻ cancels one H⁺.</li><li>The <b>endpoint</b> is when the indicator changes color. Phenolphthalein is clear in acid and turns pink in base. Stop at the <b>first faint pink</b> that stays.</li><li>Go fast at first, then one drop at a time near the end.</li><li>Math (1:1 acid and base): moles of base = M<sub>b</sub> × V<sub>b</sub>. At the endpoint, moles of acid = moles of base. M<sub>a</sub> = moles ÷ V<sub>a</sub>. Shortcut: <b>M<sub>a</sub>V<sub>a</sub> = M<sub>b</sub>V<sub>b</sub></b>.</li></ul></details>';
      var B = stage.querySelector('#tB');
      stage.querySelectorAll('#tP [data-p]').forEach(function (b) { b.onclick = function () { part = +b.dataset.p; show(); }; });
      function tabs() { stage.querySelectorAll('#tP [data-p]').forEach(function (b) { b.classList.toggle('on', +b.dataset.p === part); }); }
      function show() { cancelAnimationFrame(raf); flow = false; tabs(); if (part === 1) p1(); else p2(); }
      /* ================= part 1 ================= */
      function p1() {
        owe0 = 30 + Math.floor(Math.random() * 30); paid = 0; hist = [];
        B.innerHTML = '<div class="tgrid"><div class="rig" id="tJ"></div><div><p style="margin:4px 0">You owe a friend <b style="color:#f87171">$' + owe0 + '</b>. Each red <b style="color:#f87171">$</b> is a dollar you owe. Pay it back until the balance is <b>exactly $0</b>.</p>' +
          '<div class="btns"><button class="btn" data-pay="10">💵 Pay $10</button><button class="btn" data-pay="5">💵 Pay $5</button><button class="btn" data-pay="1">🪙 Pay $1</button><button class="btn small" id="tU">↩ Undo</button></div>' +
          '<div class="read"><div><span>owed at the start</span><b>$' + owe0 + '</b></div><div><span>paid so far</span><b id="tPd">$0</b></div></div><div class="tmsg" id="tM">The jar turns <b style="color:#f472b6">pink</b> if you overpay. Try to stop at $0 exactly.</div></div></div><div id="tMap"></div>';
        var J = B.querySelector('#tJ'), M = B.querySelector('#tM');
        function paint() { J.innerHTML = jarSvg(); B.querySelector('#tPd').textContent = '$' + paid; }
        B.querySelectorAll('[data-pay]').forEach(function (b) {
          b.onclick = function () {
            if (paid > owe0) return;
            var a = +b.dataset.pay; paid += a; hist.push(a); B.querySelector('#tPd').textContent = '$' + paid;
            var t0 = performance.now(); cancelAnimationFrame(raf); (function st(tt) { if (!J.isConnected) return; var f = Math.min(1, (tt - t0) / 900); J.innerHTML = jarSvg({ a: a, f: f }); if (f < 1) raf = requestAnimationFrame(st); else paint(); })(t0);
            var bal = owe0 - paid;
            if (bal > 10) M.innerHTML = 'Every dollar you pay cancels a dollar you owe. $' + bal + ' to go. Big payments are fine while you owe a lot.';
            else if (bal > 0) { M.className = 'tmsg warn'; M.innerHTML = 'Only <b>$' + bal + '</b> left. <b>Slow down</b>: switch to small payments so you don’t overpay.'; }
            else if (bal === 0) { M.className = 'tmsg good'; M.innerHTML = '🎉 <b>Paid off exactly!</b> The jar turned faint pink: that’s the <b>endpoint</b>. You paid $' + paid + ', so you must have owed $' + paid + '.'; C.confetti(); mapTable(); }
            else { M.className = 'tmsg warn'; M.innerHTML = '😬 <b>Overpaid by $' + (-bal) + '.</b> Now there’s extra money in the jar, so it turned bright pink. Undo and use smaller payments near the end.'; }
          };
        });
        B.querySelector('#tU').onclick = function () { if (!hist.length) return; paid -= hist.pop(); M.className = 'tmsg'; M.innerHTML = 'Undone. Balance: $' + (owe0 - paid) + '.'; B.querySelector('#tMap').innerHTML = ''; paint(); };
        function mapTable() {
          B.querySelector('#tMap').innerHTML = '<h3 style="text-align:center;margin:12px 0 4px">That was a titration!</h3><table class="map"><tr><td>💵 money you owe</td><td>→</td><td><b style="color:#f87171">H⁺</b> from the acid</td></tr><tr><td>💵 each payment</td><td>→</td><td><b style="color:#60a5fa">OH⁻</b> from the base (drops from the burette)</td></tr><tr><td>a dollar paid cancels a dollar owed</td><td>→</td><td>H⁺ + OH⁻ → H₂O</td></tr><tr><td>big payments, then $1 at a time</td><td>→</td><td>pour fast, then one drop at a time</td></tr><tr><td>balance $0, jar faint pink</td><td>→</td><td><b>endpoint</b>: the first faint pink that stays. The acid is just used up (the <b>equivalence point</b>), and one extra drop of base makes it a little basic, about pH 8, where phenolphthalein turns pink</td></tr><tr><td>"I paid $' + paid + ', so I owed $' + paid + '"</td><td>→</td><td>moles of base added = moles of acid there</td></tr></table><div class="actions"><button class="btn primary" id="tGo">🧪 Now do it with real chemistry →</button></div>';
          B.querySelector('#tGo').onclick = function () { part = 2; show(); };
        }
        paint();
      }
      /* ================= part 2 ================= */
      function p2() {
        Ma = C.pick([0.080, 0.088, 0.096, 0.104, 0.112, 0.120, 0.128, 0.136, 0.144, 0.152]) + (Math.random() < 0.5 ? 0 : 0.004);
        Vb = 0; drops = []; curve = [[0, pH(0)]]; flash = 0; stopped = false; flow = false;
        B.innerHTML = '<p style="margin:4px 0;text-align:center">The flask has <b>25.0 mL of HCl</b> (strength unknown) and a few drops of phenolphthalein. The burette has <b>0.100 M NaOH</b>. Add base until the flask <b>just</b> turns pink.</p>' +
          '<div class="tgrid"><div class="rig" id="tR"></div><div><div class="btns"><button class="btn primary" id="tF">▶ Open the stopcock</button><button class="btn" id="tD">💧 One drop (0.05 mL)</button></div>' +
          '<div class="read"><div><span>base added</span><b id="tV">0.00 mL</b></div><div><span>pH</span><b id="tpH">' + pH(0).toFixed(2) + '</b></div><div><span>dots</span><b style="font-size:13px"><span style="color:#f87171">● H⁺</span> <span style="color:#60a5fa">● OH⁻</span></b></div></div>' +
          '<div id="tC" style="margin-top:8px"></div><div class="btns"><button class="btn good" id="tS">✋ It’s pink! Record my endpoint</button><button class="btn small" id="tN">↺ New flask</button></div><div class="tmsg" id="tM">Open the stopcock to pour fast. Close it when you see pink flashes, then go drop by drop.</div></div></div><div id="tQ"></div>';
        var R = B.querySelector('#tR'), M = B.querySelector('#tM'), F = B.querySelector('#tF');
        function paint() {
          R.innerHTML = rigSvg(); B.querySelector('#tC').innerHTML = curveSvg();
          B.querySelector('#tV').textContent = r2(Vb) + ' mL'; B.querySelector('#tpH').textContent = pH(Vb).toFixed(2);
          F.textContent = flow ? '⏸ Close the stopcock' : '▶ Open the stopcock';
        }
        function addV(dv) {
          if (stopped) return;
          var before = pH(Vb); Vb = Math.min(50, Vb + dv); curve.push([Vb, pH(Vb)]);
          if (Veq() - Vb < 3 && pH(Vb) < 8.2) flash = 1;           // a pink flash where the drop lands, which swirls away
          if (before < 8.2 && pH(Vb) >= 8.2) { M.className = 'tmsg good'; M.innerHTML = (flow ? '💗 It turned pink! <b>Close the stopcock!</b> Then press ✋ Record my endpoint.' : '💗 It stayed pink! Press <b>✋ Record my endpoint</b>.') + (pH(Vb) > 10.5 ? ' (Very bright pink: you went a bit past it.)' : ''); }
          if (Vb >= 50) { flow = false; M.innerHTML = 'The burette is empty! Try a new flask.'; }
        }
        function loop(t) {
          if (!R.isConnected) return;
          if (flow) { if (Math.random() < 0.6) drops.push({ y: 250 }); addV(0.06); }
          drops.forEach(function (d) { d.y += 6; }); drops = drops.filter(function (d) { return d.y < 340 - Vb * 0.35; });
          if (flash > 0) flash = Math.max(0, flash - 0.035);
          paint();
          if (flow || drops.length || flash > 0) raf = requestAnimationFrame(loop); else raf = 0;
        }
        function kick() { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
        F.onclick = function () { if (stopped) return; flow = !flow; if (flow) { M.className = 'tmsg'; M.innerHTML = 'Pouring… watch for pink flashes that swirl away. That means you are close!'; } kick(); };
        B.querySelector('#tD').onclick = function () { if (stopped) return; flow = false; drops.push({ y: 250 }); addV(0.05); kick(); };
        B.querySelector('#tN').onclick = function () { cancelAnimationFrame(raf); raf = 0; p2(); };
        B.querySelector('#tS').onclick = function () {
          if (stopped) return;
          var p = pH(Vb);
          if (p < 8.2) { M.className = 'tmsg warn'; M.innerHTML = 'It is not pink yet (pH ' + p.toFixed(2) + '). The pink has to <b>stay</b> after you swirl. Keep going, slowly.'; return; }
          flow = false; stopped = true;
          var off = Vb - Veq(), good = off <= 0.15;
          M.className = 'tmsg ' + (good ? 'good' : 'warn');
          M.innerHTML = good ? '🎯 Great endpoint: <b>' + r2(Vb) + ' mL</b>. Faint pink, right at the line.' : 'Recorded <b>' + r2(Vb) + ' mL</b>. You went <b>' + r2(off) + ' mL past</b> the endpoint (that’s why it is so pink), so your answer will come out a bit high. Next time, close the stopcock at the first flashes.';
          math();
        };
        function math() {
          var V = Vb, nb = Mb * V / 1000, ma = nb / (Va / 1000), Q = B.querySelector('#tQ');
          function f(x) { var s = x.toPrecision(3); return /e/.test(s) ? (+s).toString() : s; }
          var S = [
            { q: 'Step 1: moles of NaOH you added = M × L = 0.100 × ' + (V / 1000).toFixed(5).replace(/0+$/, '') + ' L = ?', a: nb, w: [Mb * V, nb * 10, nb / 10], how: 'Change mL to L: ' + r2(V) + ' ÷ 1000 = ' + (V / 1000).toFixed(5).replace(/0+$/, '') + ' L. Then 0.100 × that = <b>' + f(nb) + ' mol</b>. (Like adding up your payments.)' },
            { q: 'Step 2: HCl + NaOH react 1 to 1. How many moles of HCl were in the flask?', a: nb, w: [nb * 2, nb / 2, Mb], how: 'At the endpoint every H⁺ was cancelled by one OH⁻, so moles of acid = moles of base = <b>' + f(nb) + ' mol</b>. (Like the money: what you paid is what you owed.)' },
            { q: 'Step 3: molarity of the HCl = moles ÷ liters = ' + f(nb) + ' ÷ 0.0250 L = ?', a: ma, w: [nb * 25, ma * 10, ma / 10], how: f(nb) + ' ÷ 0.0250 = <b>' + f(ma) + ' M</b>. Check with the shortcut: M<sub>a</sub> × 25.0 = 0.100 × ' + r2(V) + ', so M<sub>a</sub> = ' + f(ma) + ' M.' }];
          var k = 0;
          (function ask() {
            if (k >= S.length) {
              var err = Math.abs(ma - Ma) / Ma * 100;
              Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">🎉 Your HCl is <b>' + f(ma) + ' M</b>. The real answer was <b>' + f(Ma) + ' M</b>' + (err < 1.5 ? ': right on! 🎯' : ' (' + err.toFixed(1) + '% off, from going past the endpoint).') + '<div class="actions"><button class="btn primary" id="tAg">🧪 New unknown acid →</button></div></div>';
              if (err < 1.5) C.confetti();
              Q.querySelector('#tAg').onclick = function () { p2(); };
              return;
            }
            var s = S[k], o = C.opts(f(s.a) + (k === 2 ? ' M' : ' mol'), s.w.map(function (x) { return f(x) + (k === 2 ? ' M' : ' mol'); }));
            Q.innerHTML = '<div class="qbox"><div>' + s.q + '</div><div class="choices">' + o.map(function (x, i) { return '<button class="btn" data-i="' + i + '">' + x.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="fb" style="margin-top:6px"></div></div>';
            Q.querySelector('.showhow').onclick = function () { Q.querySelector('.fb').innerHTML = '💡 ' + s.how; };
            Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (o[+b.dataset.i].ok) { k++; ask(); } else { b.disabled = true; b.style.opacity = .45; Q.querySelector('.fb').innerHTML = '❌ Not quite. ' + s.how; } }; });
          })();
          Q.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        paint();
      }
      show();
    }
  };
  C._tl = { pH: function (v) { return pH(v); }, set: function (m) { Ma = m; }, Veq: Veq };
})();

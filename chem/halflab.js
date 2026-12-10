/* asl.cool/chem: Candy Half-Life Lab, a hands-on version of the class M&M lab (Unit 3). Press Shake: the candies jiggle,
   land with real 50/50 chance, the blank-side-up ones (decayed) flip and slide off to the decayed pile, and the rest
   come back. Each shake = one half-life. A data table, a graph with the perfect-halves curve, up to 3 trials overlaid,
   and an optional "predict before you shake" box. Half-life can be shown as years or days for real isotopes. */
(function () {
  'use strict';
  var C = window.Chem;
  var MM = ['#ef4444', '#f59e0b', '#facc15', '#22c55e', '#3b82f6', '#a16207'];
  var TRC = ['#f5c537', '#f472b6', '#22d3ee'];
  var HL = [['shake', 1, 'shakes', ''], ['co', 5.3, 'years', 'cobalt-60'], ['i', 8, 'days', 'iodine-131'], ['c', 5730, 'years', 'carbon-14']];
  var CSS = '<style>.mlab svg{width:100%;height:auto;display:block}.mtop{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:10px 0}.mtop .btn.big{font-size:19px;padding:12px 22px}.mpred{display:flex;gap:6px;align-items:center;font-size:15px}.mpred input{width:80px;font-size:16px;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:var(--card2);color:inherit}' +
    '.mmsg{background:#1d2247;border-left:4px solid #f5c537;border-radius:8px;padding:8px 10px;font-size:15px;min-height:44px}.mgrid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:14px;align-items:start}@media (max-width:760px){.mgrid{grid-template-columns:1fr}}' +
    '.mtab{width:100%;border-collapse:collapse;font-size:14px}.mtab th,.mtab td{border-bottom:1px solid var(--line);padding:4px 6px;text-align:center}</style>';
  var N0 = 100, hl = HL[0], cand = [], trials = [], cur = null, busy = false, raf = 0;
  function slot(i) { return [16 + (i % 20) * 18.4, 16 + Math.floor(i / 20) * 18.4]; }
  function newTrial() {
    cand = []; for (var i = 0; i < N0; i++) { var s = slot(i); cand.push({ x: s[0], y: s[1], c: MM[i % MM.length], up: true, gone: false, a: 1, sx: 1 }); }
    cur = { pts: [N0] }; trials.push(cur); if (trials.length > 3) trials.shift();
  }
  function trayH() { return 16 + Math.ceil(N0 / 20) * 18.4 + 20; }
  function traySvg() {
    var H = trayH(), h = '<rect x="2" y="2" width="376" height="' + (H - 4) + '" rx="12" fill="#151833" stroke="#5d6390" stroke-width="2"/>';
    var gone = N0 - cand.filter(function (c) { return !c.gone; }).length;
    cand.forEach(function (c) {
      if (c.gone && c.a <= 0) return;
      h += '<g transform="translate(' + c.x.toFixed(1) + ' ' + c.y.toFixed(1) + ') scale(' + c.sx.toFixed(2) + ' 1)" opacity="' + c.a.toFixed(2) + '"><circle r="7.5" fill="' + (c.up ? c.c : '#475569') + '" stroke="#0b0e24" stroke-width="1"/>' + (c.up ? '<text y="3.4" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">m</text>' : '') + '</g>';
    });
    h += '<text x="372" y="' + (H - 7) + '" text-anchor="end" font-size="11" fill="#a4aaca">decayed pile: ' + gone + '</text>';
    return '<svg viewBox="0 0 380 ' + H + '" role="img" aria-label="candies on a tray">' + h + '</svg>';
  }
  function graphSvg() {
    var mx = 8; trials.forEach(function (t) { mx = Math.max(mx, t.pts.length - 1); });
    var x = function (k) { return 40 + k / mx * 260; }, y = function (n) { return 170 - n / N0 * 150; }, h = '', i;
    h += '<line x1="40" y1="15" x2="40" y2="170" stroke="#a4aaca"/><line x1="40" y1="170" x2="305" y2="170" stroke="#a4aaca"/>';
    for (i = 0; i <= mx; i++) h += '<text x="' + x(i) + '" y="184" text-anchor="middle" font-size="9.5" fill="#a4aaca">' + i + '</text>';
    [0, 0.25, 0.5, 0.75, 1].forEach(function (f) { h += '<text x="36" y="' + (y(f * N0) + 3) + '" text-anchor="end" font-size="9.5" fill="#a4aaca">' + Math.round(f * N0) + '</text><line x1="40" y1="' + y(f * N0) + '" x2="305" y2="' + y(f * N0) + '" stroke="#2a3060" stroke-dasharray="2 4"/>'; });
    var id = []; for (i = 0; i <= mx * 4; i++) { var k = i / 4; id.push(x(k).toFixed(1) + ',' + y(N0 / Math.pow(2, k)).toFixed(1)); }
    h += '<polyline points="' + id.join(' ') + '" fill="none" stroke="#e2e8f0" stroke-width="1.5" stroke-dasharray="5 4"/>';
    trials.forEach(function (t, j) {
      var col = TRC[j % TRC.length];
      h += '<polyline points="' + t.pts.map(function (n, k) { return x(k).toFixed(1) + ',' + y(n).toFixed(1); }).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="2.5"/>' + t.pts.map(function (n, k) { return '<circle cx="' + x(k).toFixed(1) + '" cy="' + y(n).toFixed(1) + '" r="3.5" fill="' + col + '"/>'; }).join('');
    });
    h += '<text x="172" y="200" text-anchor="middle" font-size="11" fill="#a4aaca">half-lives (shakes) →</text><text transform="translate(12 95) rotate(-90)" text-anchor="middle" font-size="11" fill="#a4aaca">candies left</text>' +
      '<g font-size="10.5"><line x1="200" y1="22" x2="222" y2="22" stroke="#e2e8f0" stroke-dasharray="5 4"/><text x="226" y="25" fill="#e2e8f0">perfect halves</text>' + trials.map(function (t, j) { return '<line x1="200" y1="' + (37 + j * 14) + '" x2="222" y2="' + (37 + j * 14) + '" stroke="' + TRC[j] + '" stroke-width="2.5"/><text x="226" y="' + (40 + j * 14) + '" fill="' + TRC[j] + '">trial ' + (j + 1) + '</text>'; }).join('') + '</g>';
    return '<svg viewBox="0 0 310 206" role="img" aria-label="graph of candies left after each shake">' + h + '</svg>';
  }
  function tval(k) { return hl[0] === 'shake' ? k : (Math.round(k * hl[1] * 10) / 10).toLocaleString() + ' ' + hl[2]; }
  C.LAB_HALF = {
    id: 'halflab', title: 'Candy Half-Life Lab', icon: '🍬', unit: [3], lab: true,
    blurb: 'Like the M&M lab: shake the cup, take out the candies that land blank side up (they “decayed”), and repeat. Each shake is one half-life.',
    page: function (stage) {
      cancelAnimationFrame(raf); trials = []; busy = false; newTrial();
      stage.innerHTML = CSS + '<div class="card mlab"><div class="levelhead"><a class="back" href="#/unit/3">↩ Return to Unit 3</a><h2>🍬 Candy Half-Life Lab</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="mN"><span class="labnote" style="align-self:center;margin:0 4px 0 0">Candies:</span>' + [50, 100, 200].map(function (n) { return '<button class="chipbtn' + (n === N0 ? ' on' : '') + '" data-v="' + n + '">' + n + '</button>'; }).join('') + '</div>' +
        '<div class="chips" id="mH" style="margin-top:6px"><span class="labnote" style="align-self:center;margin:0 4px 0 0">One shake =</span>' + HL.map(function (x) { return '<button class="chipbtn' + (x === hl ? ' on' : '') + '" data-v="' + x[0] + '">' + (x[0] === 'shake' ? '1 half-life' : x[1].toLocaleString() + ' ' + x[2] + ' (' + x[3] + ')') + '</button>'; }).join('') + '</div>' +
        '<div class="mtop"><button class="btn primary big" id="mGo">🫨 Shake!</button><label class="mpred">Predict how many will be left: <input id="mP" inputmode="numeric" autocomplete="off" aria-label="your prediction"></label><button class="btn small" id="mNew">New trial</button><button class="btn small" id="mClr">Start over</button></div>' +
        '<div class="mmsg" id="mMsg" aria-live="polite">You have <b>' + N0 + '</b> candies, all <b>m</b> side up (not decayed yet). Press <b>Shake!</b></div>' +
        '<div class="mgrid" style="margin-top:10px"><div id="mTray"></div><div><div id="mGraph"></div><div id="mTab"></div></div></div></div>' +
        '<details class="card help"><summary>Cheat sheet: half-life</summary><ul><li>Each half-life, about <b>half</b> of what is LEFT decays.</li><li>You can never tell <b>which</b> candy (atom) will decay next: it is random. But with lots of them, about half go every time.</li><li>Amount left = start ÷ 2 for each half-life: 100 → 50 → 25 → 12.5 …</li><li>Number of half-lives = time ÷ half-life.</li><li>More candies (atoms) = closer to perfect halves.</li></ul></details>';
      var tray = stage.querySelector('#mTray'), graph = stage.querySelector('#mGraph'), tab = stage.querySelector('#mTab'), msg = stage.querySelector('#mMsg'), go = stage.querySelector('#mGo'), pin = stage.querySelector('#mP');
      function table() {
        var t = cur; tab.innerHTML = '<table class="mtab"><tr><th>Shake</th><th>Time</th><th>Left</th><th>Perfect halves</th></tr>' + t.pts.map(function (n, k) { return '<tr><td>' + k + '</td><td>' + tval(k) + '</td><td><b>' + n + '</b></td><td>' + Math.round(N0 / Math.pow(2, k) * 100) / 100 + '</td></tr>'; }).join('') + '</table>';
      }
      function paint() { tray.innerHTML = traySvg(); }
      function all() { paint(); graph.innerHTML = graphSvg(); table(); }
      function left() { return cand.filter(function (c) { return !c.gone; }); }
      function shake() {
        if (busy) return; var live = left(); if (!live.length) return;
        busy = true; go.disabled = true;
        var pred = pin.value.trim() === '' ? null : parseFloat(pin.value);
        live.forEach(function (c) { c.ox = c.x; c.oy = c.y; c.up = true; c.dec = Math.random() < 0.5; });
        var t0 = performance.now();
        function frame(t) {
          if (!tray.isConnected) return;
          var s = (t - t0) / 1000;
          live.forEach(function (c) {
            if (s < 0.7) { c.x = c.ox + (Math.random() - 0.5) * 7; c.y = c.oy + (Math.random() - 0.5) * 7; }
            else if (s < 1.2) { c.x = c.ox; c.y = c.oy; if (c.dec) { var f = (s - 0.7) / 0.5; c.sx = Math.abs(Math.cos(f * Math.PI)); c.up = f < 0.5; } }
            else if (s < 2.0) { c.sx = 1; if (c.dec) { var g = (s - 1.2) / 0.8; c.x = c.ox + (372 - c.ox) * g; c.y = c.oy + (trayH() - 12 - c.oy) * g; c.a = 1 - g; } }
          });
          if (s >= 2.0 && s < 2.5) {
            var kept = live.filter(function (c) { return !c.dec; }), g2 = (s - 2.0) / 0.5;
            kept.forEach(function (c, i) { var sl = slot(i); c.x = c.ox + (sl[0] - c.ox) * g2; c.y = c.oy + (sl[1] - c.oy) * g2; });
          }
          paint();
          if (s < 2.5) { raf = requestAnimationFrame(frame); return; }
          live.forEach(function (c) { if (c.dec) { c.gone = true; c.a = 0; } });
          var kept2 = left(); kept2.forEach(function (c, i) { var sl = slot(i); c.x = sl[0]; c.y = sl[1]; c.up = true; c.sx = 1; c.a = 1; });
          var n = kept2.length, prev = cur.pts[cur.pts.length - 1], k = cur.pts.length, ideal = N0 / Math.pow(2, k);
          cur.pts.push(n);
          var m = '<b>' + (prev - n) + '</b> decayed (landed blank side up) and went to the pile. <b>' + n + '</b> left after ' + k + ' half-li' + (k === 1 ? 'fe' : 'ves') + (hl[0] === 'shake' ? '' : ' (' + tval(k) + ')') + '. Perfect halves would be ' + Math.round(ideal * 100) / 100 + '.';
          if (pred != null && !isNaN(pred)) m += '<br>You predicted <b>' + pred + '</b>: ' + (Math.abs(pred - n) <= Math.max(2, n * 0.15) ? 'very close! 🎯' : Math.abs(pred - prev / 2) <= 1 ? 'that is exactly half, a great prediction. Chance made it a little different.' : 'about half of ' + prev + ' would be ' + Math.round(prev / 2) + '.');
          if (!n) m += '<br>🎉 <b>All decayed after ' + k + ' shakes.</b> Try <b>New trial</b> and compare: chance makes every trial a little different.';
          msg.innerHTML = m; pin.value = ''; all(); busy = false; go.disabled = !n;
        }
        raf = requestAnimationFrame(frame);
      }
      go.onclick = shake;
      pin.onkeydown = function (e) { if (e.key === 'Enter') shake(); };
      stage.querySelector('#mNew').onclick = function () { if (busy) return; newTrial(); go.disabled = false; msg.innerHTML = 'Trial ' + trials.length + ': <b>' + N0 + '</b> fresh candies. Press <b>Shake!</b>'; all(); };
      stage.querySelector('#mClr').onclick = function () { if (busy) return; trials = []; newTrial(); go.disabled = false; msg.innerHTML = 'Started over with <b>' + N0 + '</b> candies.'; all(); };
      stage.querySelectorAll('#mN .chipbtn').forEach(function (b) { b.onclick = function () { if (busy) return; N0 = +b.dataset.v; stage.querySelectorAll('#mN .chipbtn').forEach(function (y) { y.classList.toggle('on', y === b); }); trials = []; newTrial(); go.disabled = false; msg.innerHTML = 'You have <b>' + N0 + '</b> candies. Press <b>Shake!</b>' + (N0 === 200 ? ' (More candies = closer to perfect halves.)' : ''); all(); }; });
      stage.querySelectorAll('#mH .chipbtn').forEach(function (b) { b.onclick = function () { hl = HL.filter(function (x) { return x[0] === b.dataset.v; })[0]; stage.querySelectorAll('#mH .chipbtn').forEach(function (y) { y.classList.toggle('on', y === b); }); table(); }; });
      all();
    }
  };
})();

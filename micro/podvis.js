/* asl.cool/micro: graphs that build while the Everyday Econ podcast plays (Colleen 2026-12-10: "show the graphs build
   as a result of the information they're describing ... a little more like a tutorial").
   A transcript line can carry  "vis": "scene:step"  (or "off" to clear the panel). Lines without one keep the last picture.
   A scene is a list of steps; showing step k draws steps 0..k, and the newest step animates in (lines draw, labels fade).
   Jumping into a scene from somewhere else builds all its steps one after another. Scenes are keyed by episode id. */
window.MI = window.MI || {};
(function () {
  var C = MI.C, FILL = MI.FILL;
  function ppc(p, sx, sy, col, lab, opt) { p.fn(function (x) { return x >= sx ? 0 : sy * Math.sqrt(1 - (x * x) / (sx * sx)); }, 0, sx, col, lab, opt || { labAt: 20, lx: 4, ly: -6 }); }
  var BAKE = [[0, 30], [1, 28], [2, 24], [3, 16], [4, 0]];
  function bakeCurve(p, lab) { p.path(BAKE, C.d, lab || 'PPC', { w: 3.2, labAt: 3, lx: 10, ly: 4 }); [1, 2, 3, 4].forEach(function (x) { p.text(x, -1.7, String(x), C.ax, 'middle', 11); }); [30, 24, 16].forEach(function (y) { p.text(-0.08, y - 0.4, String(y), C.ax, 'end', 11); }); }
  var BAKEAX = { xmax: 5, ymax: 34, y: 'Cookies (batches)', x: 'Cupcakes (batches)' };

  var S = {
    /* ---------- Episode 2: The Curve of Trade-Offs ---------- */
    '02-ppc': {
      study: { xmax: 4, ymax: 4, y: 'History (hours)', x: 'Chemistry (hours)', steps: [
        { cap: 'Three hours tonight. Chemistry along the bottom, history up the side.', draw: function (p) { p.text(3, -0.33, '3', C.txt); p.text(-0.12, 2.95, '3', C.txt, 'end'); } },
        { cap: 'The curve: every best way to split the 3 hours.', draw: function (p) { p.line(3, 0, 0, 3, C.d, '', { w: 3.2 }); p.text(2.15, 1.25, 'PPC', C.d, 'start', 13); p.dot(3, 0, 'All chemistry', '#3ecf8e', -40, -12); p.dot(0, 3, 'All history', '#3ecf8e', 10, 14); p.dot(1.5, 1.5, 'Half and half', '#fff'); } }
      ] },
      bakery: { xmax: 5, ymax: 34, y: BAKEAX.y, x: BAKEAX.x, steps: [
        { cap: 'On the curve: every oven and baker is busy. Efficient.', draw: function (p) { bakeCurve(p); p.dot(2, 24, 'On the curve: efficient', '#3ecf8e'); } },
        { cap: 'Inside = idle or wasted resources. Outside = not possible with what they have now.', draw: function (p) { p.dot(1.2, 12, 'Inside: bakers on phones', '#f5c537'); p.dot(3.5, 27, 'Outside: not possible now', '#f2668b', -150, -10); } }
      ] },
      trade: { xmax: 5, ymax: 34, y: BAKEAX.y, x: BAKEAX.x, steps: [
        { cap: 'Moving along the curve: more cupcakes means fewer cookies. That’s opportunity cost.', draw: function (p) { bakeCurve(p); p.dot(1, 28, '', '#fff'); p.arrow(1.1, 27.6, 1.9, 24.5, '#3ecf8e'); p.text(2.15, 29.5, 'More cupcakes → fewer cookies', '#3ecf8e', 'start', 12); } },
        { cap: 'Each cupcake batch costs more cookies: 2, then 4, then 8, then 16.', draw: function (p) { BAKE.forEach(function (q) { p.dot(q[0], q[1], '', '#fff'); }); [['−2', 0.5, 29], ['−4', 1.5, 26], ['−8', 2.5, 20], ['−16', 3.5, 8]].forEach(function (t) { p.text(t[1] + 0.25, t[2] + 1.6, t[0], '#ff9f43', 'start', 14); }); } },
        { cap: 'Bowed out (concave) = increasing opportunity cost.', draw: function (p) { p.text(0.3, 6, 'Bowed out (concave):', '#f5c537', 'start', 12.5); p.text(0.3, 3.6, 'each batch costs MORE', '#f5c537', 'start', 12.5); } },
        { cap: 'The slope (ignoring the minus sign) is the opportunity cost: the 3rd batch costs 8 cookie batches.', draw: function (p) { p.path([[2, 24], [3, 24], [3, 16]], '#ff9f43', '', { w: 2.4 }); p.text(3.12, 20, 'give up 8', '#ff9f43', 'start', 12); p.text(2.5, 25.2, '+1 batch', '#ff9f43', 'middle', 12); } }
      ] },
      constant: { y: 'Cookies', x: 'Cupcakes', steps: [
        { cap: 'Resources equally good at both: same cost every time, so the PPC is a straight line.', draw: function (p) { p.line(0, 8, 8, 0, C.d, 'PPC', { w: 3.2, lx: 6, ly: -4 }); p.path([[0, 8], [2, 8], [2, 6], [4, 6], [4, 4], [6, 4], [6, 2], [8, 2], [8, 0]], '#ff9f43', '', { w: 1.6, dash: true }); [1, 3, 5, 7].forEach(function (x) { p.text(x + 1.15, 8.6 - x, '−2', '#ff9f43', 'start', 12); }); } }
      ] },
      growth: { y: 'Cookies', x: 'Cupcakes', steps: [
        { cap: 'The bakery’s curve today.', draw: function (p) { ppc(p, 6.5, 6.5, C.d, 'PPC₁', { labAt: 30, lx: -44, ly: -6 }); } },
        { cap: 'New oven: more resources or better technology shift the WHOLE curve out. Economic growth.', draw: function (p) { ppc(p, 9, 9, '#3ecf8e', 'PPC₂'); p.arrow(4.7, 4.7, 6.2, 6.2, '#3ecf8e'); p.text(4.5, 1.2, 'Losing resources shifts it in.', C.txt, 'start', 11); } }
      ] },
      pivot: { y: 'Cookies', x: 'Cupcakes', steps: [
        { cap: 'What if the new oven only makes cupcakes better?', draw: function (p) { ppc(p, 6, 7.5, C.d, 'PPC₁', { labAt: 40, lx: -46, ly: 0 }); } },
        { cap: 'Only the cupcake end moves out. The most cookies they can make stays the same.', draw: function (p) { ppc(p, 9.3, 7.5, '#3ecf8e', 'PPC₂', { labAt: 46, lx: 6, ly: -4 }); p.arrow(6.2, 0.6, 8.9, 0.6, '#3ecf8e'); p.text(0.3, 8.3, 'Cookie end stays put', C.txt, 'start', 11.5); } }
      ] },
      idle: { y: 'Cookies', x: 'Cupcakes', steps: [
        { cap: 'All the bakers working: a point on the curve.', draw: function (p) { ppc(p, 8.5, 8.5, C.d, 'PPC'); p.dot(6, 6, 'Everyone working', '#3ecf8e'); } },
        { cap: 'Send bakers home: the bakery moves INSIDE the curve. The curve does not shift.', draw: function (p) { p.arrow(5.7, 5.7, 3.6, 3.6, '#f5c537'); p.dot(3.3, 3.3, 'Half sent home', '#f5c537', 8, 16); p.text(0.4, 1, 'The curve does NOT move', '#ff6b6b', 'start', 13); } }
      ] },
      capital: { y: 'Capital goods (ovens)', x: 'Consumer goods (treats)', steps: [
        { cap: 'This year: build a second oven instead of selling as many treats.', draw: function (p) { ppc(p, 6.5, 6.5, C.d, 'This year', { labAt: 50, lx: 8, ly: 0 }); p.dot(2.5, 6, 'More ovens now', '#f5c537'); } },
        { cap: 'Fewer treats now, more growth later: next year’s curve is farther out.', draw: function (p) { ppc(p, 9, 9, '#3ecf8e', 'Next year', { labAt: 20, lx: 4, ly: -6, dash: true }); p.arrow(4.8, 4.8, 6.3, 6.3, '#3ecf8e'); } }
      ] },
      eff: { y: 'Cookies', x: 'Cupcakes', steps: [
        { cap: 'Productive efficiency: ANY point on the curve. Allocative efficiency: the one mix people want most.', draw: function (p) { ppc(p, 8.5, 8.5, C.d, 'PPC'); [[2.5, 8.12], [5.5, 6.48], [7.8, 3.38]].forEach(function (q) { p.dot(q[0], q[1], '', '#3ecf8e'); }); p.text(0.4, 1.6, 'Green dots: productively efficient', '#3ecf8e', 'start', 11.5); p.dot(4.4, 7.27, '★ What people want most', '#f5c537', 8, -10); } },
        { cap: 'All cookies is on the curve (productive), but not what people want (not allocative).', draw: function (p) { p.dot(0, 8.5, 'All cookies', '#ff9f43', 8, -8); } }
      ] },
      quiz: { noAxes: true, steps: [
        { cap: 'Answer out loud before Max does.', draw: function (p) { p.text(5, 6, '🧠 Quiz time', '#f5c537', 'middle', 30); p.text(5, 4.3, 'Answer out loud!', C.txt, 'middle', 16); } }
      ] },
      tshirt: { y: 'Posters', x: 'T-shirts', steps: [
        { cap: 'A new machine helps make T-shirts, not posters. What happens?', draw: function (p) { ppc(p, 6, 7.5, C.d, 'PPC₁', { labAt: 40, lx: -46, ly: 0 }); } },
        { cap: 'It pivots: only the T-shirt end moves out.', draw: function (p) { ppc(p, 9.3, 7.5, '#3ecf8e', 'PPC₂', { labAt: 46, lx: 6, ly: -4 }); p.arrow(6.2, 0.6, 8.9, 0.6, '#3ecf8e'); } }
      ] }
    }
  };

  // which picture a line shows: its own vis, or the last one before it
  function visAt(lines, i) { for (var k = i; k >= 0; k--) { if (lines[k] && lines[k].vis) return lines[k].vis === 'off' ? null : lines[k].vis; } return null; }
  function render(epId, vis, prev) {
    var sc = vis.split(':'), d = S[epId] && S[epId][sc[0]]; if (!d) return null;
    var k = Math.min(+sc[1] || 0, d.steps.length - 1), ps = prev ? prev.split(':') : [];
    var onlyNew = ps[0] === sc[0] && +ps[1] === k - 1, same = prev === sc[0] + ':' + k;
    var p = MI.Plot({ w: 460, h: 340, xmax: d.xmax, ymax: d.ymax });
    if (!d.noAxes) p.axes(d.y, d.x);
    for (var j = 0; j <= k; j++) {
      var anim = !same && (j === k || !onlyNew), delay = onlyNew ? 0 : j * 0.7;
      p.raw('<g' + (anim ? ' class="pvn" style="--d:' + delay + 's"' : '') + '>');
      d.steps[j].draw(p);
      p.raw('</g>');
    }
    var html = p.html().replace(/<g class="pvn"([^>]*)>([\s\S]*?)<\/g>/g, function (m, a, inner) { return '<g class="pvn"' + a + '>' + inner.replace(/<path /g, '<path pathLength="1" ') + '</g>'; });
    return { svg: MI.svg(html, p.W, p.H, d.steps[k].cap), cap: d.steps[k].cap, key: sc[0] + ':' + k };
  }
  var CSS = '.pvwrap{background:#0f1126;border-radius:12px;padding:6px 6px 10px}.pvwrap .gwrap{margin:0 auto;max-width:520px}' +
    '.pvcap{text-align:center;font-weight:700;color:#d6d9f2;margin:6px 10px 0;min-height:1.4em}.pvhint{color:#a4aaca;text-align:center;padding:26px 12px;font-size:15px}' +
    '.pvn path[fill="none"]:not([stroke-dasharray]),.pvn path:not([fill]):not([stroke-dasharray]){stroke-dasharray:1;stroke-dashoffset:1;animation:pvdraw 1.1s ease-out forwards;animation-delay:var(--d,0s)}' +
    '.pvn path[stroke-dasharray],.pvn path[fill]:not([fill="none"]),.pvn circle,.pvn text{opacity:0;animation:pvfade .6s ease-out forwards;animation-delay:calc(var(--d,0s) + .45s)}' +
    '@keyframes pvdraw{to{stroke-dashoffset:0}}@keyframes pvfade{to{opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.pvn *{animation:none!important;stroke-dashoffset:0!important;opacity:1!important}}';
  function mountStage(epId, lines) {
    if (!document.getElementById('pvcss')) { var st = document.createElement('style'); st.id = 'pvcss'; st.textContent = CSS; document.head.appendChild(st); }
    var last = null;
    return function (i, el) {
      if (!el) return;
      var v = i >= 0 ? visAt(lines, i) : null;
      if (!v) { last = null; el.innerHTML = '<div class="pvwrap"><div class="pvhint">📊 ' + (i < 0 ? 'Press play (or tap a line): the graphs build here as they talk.' : 'The next graph shows up here.') + '</div></div>'; return; }
      var r = render(epId, v, last); if (!r) return;
      if (r.key === last && el.querySelector('.pvwrap svg')) return;
      last = r.key;
      el.innerHTML = '<div class="pvwrap"><div class="gwrap">' + r.svg + '</div><div class="pvcap">' + r.cap.replace(/</g, '&lt;') + '</div></div>';
    };
  }
  MI.podvis = { has: function (ep) { return !!S[ep]; }, stage: mountStage, scenes: S, visAt: visAt };
})();

/* asl.cool/carcare: Pack your emergency kit (2026-12-09).
   Part 1: drag the 12 kit items from the class notes (Roadside Safety > Emergency kit) off the shelf into a 12-space trunk.
   Distractors (bowling ball, pool float, extra shoes, open gas can, lawn chair) bounce back with a short why.
   Part 2: five roadside problems (the night flat tire always, plus four random). Drag the right item from the packed kit onto
   the problem. Night flat: hazards, flashlight, then three reflective triangles placed BEHIND the car and spread out.
   Every wrong item: what happens, why, and the right item. All art is drawn here in SVG. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'kit', unit: 'road', icon: '🧰', title: 'Pack your emergency kit', sub: 'Pack the trunk, then use the right thing when trouble hits.' });

  var CSS = '.kit-grab{cursor:grab}.sim.dragging .kit-grab{cursor:grabbing}.kit-tap{cursor:pointer}' +
    '.kit-lbl{font:800 24px system-ui,sans-serif;fill:#1d2033;pointer-events:none}' +
    '.kit-cap{font:800 30px system-ui,sans-serif;fill:#fff;pointer-events:none}' +
    '.kit-big{font:900 34px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:7px;paint-order:stroke;pointer-events:none}' +
    '.kit-word{font:900 72px system-ui,sans-serif;fill:#ffe14d;stroke:#3a1400;stroke-width:9px;paint-order:stroke;pointer-events:none;transform-box:fill-box;transform-origin:center}' +
    '.kit-blink{animation:kitblink 1s steps(1) infinite}@keyframes kitblink{50%{opacity:.1}}' +
    '.kit-spin{transform-box:fill-box;transform-origin:center;animation:kitspin .35s linear infinite}@keyframes kitspin{to{transform:rotate(360deg)}}' +
    '.kit-fall{animation:kitfall 6s linear infinite}@keyframes kitfall{from{transform:translateY(-60px)}to{transform:translateY(60px)}}' +
    '.kit-picked>rect{stroke:#ffe14d;stroke-width:9}.kit-picked{filter:drop-shadow(0 12px 10px rgba(0,0,0,.5))}' +
    '@media (prefers-reduced-motion:reduce){.kit-blink,.kit-spin,.kit-fall{animation:none}}';
  function addCss() { if (document.getElementById('kit-style')) return; var s = document.createElement('style'); s.id = 'kit-style'; s.textContent = CSS; document.head.appendChild(s); }
  function strip(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/✗|✓|💥|🎉/g, '').replace(/\s+/g, ' ').trim(); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* the 12 kit items from the class notes, then the distractors */
  var ITEMS = {
    cables: { name: 'jumper cables or jump box', lines: ['Jumper cables', '(or jump box)'], kit: true },
    flashlight: { name: 'flashlight', lines: ['Flashlight'], kit: true },
    triangles: { name: 'reflective triangles', lines: ['Reflective', 'triangles'], kit: true },
    firstaid: { name: 'first-aid kit', lines: ['First-aid kit'], kit: true },
    gloves: { name: 'gloves', lines: ['Gloves'], kit: true },
    gauge: { name: 'tire gauge', lines: ['Tire gauge'], kit: true },
    water: { name: 'water', lines: ['Water'], kit: true },
    blanket: { name: 'blanket', lines: ['Blanket'], kit: true },
    charger: { name: 'phone charger', lines: ['Phone', 'charger'], kit: true },
    scraper: { name: 'ice scraper', lines: ['Ice scraper'], kit: true },
    litter: { name: 'kitty litter or sand', lines: ['Kitty litter', '(or sand)'], kit: true },
    tools: { name: 'basic tools', lines: ['Basic tools'], kit: true },
    bowling: { name: 'bowling ball', lines: ['Bowling ball'], why: '<b>✗ The bowling ball doesn’t belong.</b> It’s heavy, it takes up space you need for real emergency gear, and a loose heavy ball slams around the trunk when you brake. It won’t help you in any roadside emergency. <div class="rightans">Leave it out. Pack only kit items.</div>' },
    float: { name: 'pool float', lines: ['Pool float'], why: '<b>✗ The pool float doesn’t belong.</b> It’s fun at the pool, but it does nothing on the side of the road and wastes trunk space. <div class="rightans">Leave it out. Pack only kit items.</div>' },
    shoes: { name: 'extra shoes', lines: ['Extra shoes'], why: '<b>✗ Extra shoes aren’t on the kit list.</b> They take space you need for emergency gear. <div class="rightans">To stay warm while you wait for help, pack the blanket instead.</div>' },
    gas: { name: 'open gas can', lines: ['Open gas can'], why: '<b>✗ Never carry loose gas in the trunk!</b> Fumes leak out of an open can. They can catch fire from one spark, and they’re bad to breathe. <div class="rightans">Leave the gas can out of the car. If you run out of gas, call for help.</div>' },
    chair: { name: 'lawn chair', lines: ['Lawn chair'], why: '<b>✗ The lawn chair doesn’t belong.</b> It takes up a lot of trunk space and does nothing in a breakdown. You should never sit next to the road near traffic anyway. <div class="rightans">Leave it out. Pack only kit items.</div>' }
  };
  var KIT = ['cables', 'flashlight', 'triangles', 'firstaid', 'gloves', 'gauge', 'water', 'blanket', 'charger', 'scraper', 'litter', 'tools'];
  var JUNK = ['bowling', 'float', 'shoes', 'gas', 'chair'];
  var RECAP = 'Jumper cables or a jump box for a dead battery. A flashlight to see at night. Reflective triangles behind the car to warn traffic. A first-aid kit for cuts. Gloves to protect your hands. A tire gauge to check air pressure. Water and a blanket for a long wait. A phone charger to call for help. An ice scraper for frost. Kitty litter or sand for traction on ice or snow. Basic tools for small fixes.';

  CC.sims.kit = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addCss();
    var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var st, svg, topL, fxL;

    box.innerHTML = '<div class="simbar"><div class="simstep" id="kitstep"></div><div class="simstats" id="kitstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="kitsvg" viewBox="0 0 1600 1000" aria-label="An open car trunk and a shelf of things to pack, then roadside problems to fix with the kit"></svg></div>' +
      '<div id="kitfb" class="simfb"></div><div class="actions" id="kitact"></div>';
    svg = box.querySelector('#kitsvg');
    svg.style.touchAction = 'none';
    var stepEl = box.querySelector('#kitstep'), fb = box.querySelector('#kitfb'), act = box.querySelector('#kitact'), stats = box.querySelector('#kitstats');

    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function say(html, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(strip(html), 'Read'); }
    function showStats() {
      var s = '<span>Mistakes: ' + st.mistakes + '</span>';
      if (st.part === 1) s = '<span>🧰 Packed: ' + st.packed + ' / ' + KIT.length + '</span>' + s;
      else s = '<span>🚨 Problem ' + Math.min(st.ev + 1, st.events.length) + ' of ' + st.events.length + '</span>' + s;
      stats.innerHTML = s;
    }
    function setStep(text) { if (stepEl.getAttribute('data-m') !== text) { stepEl.setAttribute('data-m', text); stepEl.innerHTML = '<b>' + ui.esc(text) + '</b> ' + ui.sayBtn(text); } showStats(); }
    function nextOn(els) {
      els = els.filter(function (e) { return !!e; });
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { if (els.indexOf(e) < 0) e.classList.remove('cc-next'); });
      els.forEach(function (e) { if (!e.classList.contains('cc-next')) e.classList.add('cc-next'); });
    }
    function turn(text, els) { setStep(text); nextOn(els || []); }
    function word(x, y, w) {
      var t = mk('text', { x: Math.max(260, Math.min(1340, x)), y: y, 'text-anchor': 'middle', class: 'kit-word' }, fxL); t.textContent = w;
      t.animate([{ transform: 'scale(.2) rotate(-10deg)', opacity: 0 }, { transform: 'scale(1.12) rotate(-5deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(1) rotate(-5deg)', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' });
      setTimeout(function () { if (t.parentNode) t.remove(); }, 1800);
    }
    function tween(ms, ease, fn, done) {
      var t0 = performance.now();
      (function step(now) { var k = Math.min(1, (now - t0) / ms); fn(ease(k)); if (k < 1) requestAnimationFrame(step); else if (done) done(); })(t0);
    }
    function easeOut(k) { return 1 - Math.pow(1 - k, 3); }
    function bounce(k) { var n = 7.5625, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) { k -= 1.5 / d; return n * k * k + 0.75; } if (k < 2.5 / d) { k -= 2.25 / d; return n * k * k + 0.9375; } k -= 2.625 / d; return n * k * k + 0.984375; }
    function place(g, x, y, s) { g.setAttribute('transform', 'translate(' + x + ',' + y + ') scale(' + s + ')'); g._x = x; g._y = y; g._s = s; }
    function moveTo(g, x, y, s, ms, ease, done) {
      var x0 = g._x, y0 = g._y, s0 = g._s;
      if (RM) { place(g, x, y, s); if (done) done(); return; }
      tween(ms, ease, function (k) { place(g, x0 + (x - x0) * k, y0 + (y - y0) * k, s0 + (s - s0) * k); }, done);
    }
    /* drag with pointer capture; bring to front, then capture again (Chrome drops capture on DOM moves) */
    function draggable(el, h) {
      var on = false, start = null, moved = false;
      el.addEventListener('pointerdown', function (ev) {
        if (st.busy) return;
        var p = toSvg(ev); if (h.down(p) === false) return;
        ev.preventDefault(); ev.stopPropagation(); F.audio(); on = true; moved = false; start = p;
        topL.appendChild(el);
        try { el.setPointerCapture(ev.pointerId); } catch (e) {}
        svg.classList.add('dragging');
        if (h.lift) h.lift();
      });
      el.addEventListener('pointermove', function (ev) {
        if (!on) return; var p = toSvg(ev);
        if (!moved && Math.hypot(p.x - start.x, p.y - start.y) > 10) moved = true;
        if (moved) h.move(p);
      });
      function up(ev) { if (!on) return; on = false; svg.classList.remove('dragging'); h.up(toSvg(ev), !moved); }
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    }

    /* ================= item pictures (drawn around 0,0, about 100 wide) ================= */
    function icon(g, id) {
      var s = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      function a(o) { var r = {}, k; for (k in s) r[k] = s[k]; for (k in o) r[k] = o[k]; return r; }
      switch (id) {
        case 'cables':
          mk('circle', a({ cx: -14, cy: 4, r: 30, stroke: '#d62828', 'stroke-width': 9 }), g);
          mk('circle', a({ cx: 14, cy: 8, r: 30, stroke: '#222', 'stroke-width': 9 }), g);
          mk('path', { d: 'M -62,-40 L -36,-30 L -40,-20 L -66,-28 Z M -64,-26 L -40,-14', fill: '#d62828', stroke: '#7a1212', 'stroke-width': 3 }, g);
          mk('path', { d: 'M 64,-40 L 38,-30 L 42,-20 L 68,-28 Z', fill: '#333', stroke: '#000', 'stroke-width': 3 }, g);
          mk('path', a({ d: 'M -38,-26 Q -30,-14 -30,-6 M 40,-26 Q 36,-12 36,0', stroke: '#555', 'stroke-width': 5 }), g);
          break;
        case 'flashlight':
          var fg = mk('g', { transform: 'translate(-14,6) rotate(-25)' }, g);
          mk('polygon', { points: '46,-22 92,-46 92,46 46,22', fill: '#fff3a0', opacity: 0.7 }, fg);
          mk('rect', { x: -46, y: -13, width: 66, height: 26, rx: 7, fill: '#3d4350' }, fg);
          mk('polygon', { points: '18,-13 40,-24 40,24 18,13', fill: '#5d6472' }, fg);
          mk('rect', { x: 40, y: -24, width: 7, height: 48, fill: '#ffe680', stroke: '#b89a2a', 'stroke-width': 2 }, fg);
          mk('rect', { x: -10, y: -17, width: 12, height: 6, rx: 2, fill: '#f5c537' }, fg);
          break;
        case 'triangles':
          mk('path', { d: 'M 0,-46 L 48,36 L -48,36 Z', fill: '#ffd7c2', stroke: '#e8321e', 'stroke-width': 11, 'stroke-linejoin': 'round' }, g);
          mk('path', a({ d: 'M 0,-22 L 26,22 L -26,22 Z', stroke: '#ff9a1f', 'stroke-width': 5 }), g);
          mk('path', a({ d: 'M -40,44 L 40,44', stroke: '#444', 'stroke-width': 6 }), g);
          break;
        case 'firstaid':
          mk('rect', { x: -14, y: -44, width: 28, height: 14, rx: 4, fill: 'none', stroke: '#a11', 'stroke-width': 5 }, g);
          mk('rect', { x: -46, y: -32, width: 92, height: 70, rx: 10, fill: '#fff', stroke: '#c22', 'stroke-width': 5 }, g);
          mk('rect', { x: -9, y: -21, width: 18, height: 48, fill: '#d62828' }, g);
          mk('rect', { x: -24, y: -6, width: 48, height: 18, fill: '#d62828' }, g);
          break;
        case 'gloves':
          var gg = mk('g', {}, g);
          [[-28, -42], [-14, -50], [0, -50], [14, -44]].forEach(function (f) { mk('rect', { x: f[0], y: f[1], width: 13, height: 46, rx: 6.5, fill: '#f2c230', stroke: '#9a7a12', 'stroke-width': 3 }, gg); });
          mk('ellipse', { cx: -38, cy: 4, rx: 9, ry: 22, transform: 'rotate(-35 -38 4)', fill: '#f2c230', stroke: '#9a7a12', 'stroke-width': 3 }, gg);
          mk('rect', { x: -32, y: -12, width: 62, height: 44, rx: 14, fill: '#f2c230', stroke: '#9a7a12', 'stroke-width': 3 }, gg);
          mk('rect', { x: -32, y: 26, width: 62, height: 18, rx: 4, fill: '#3b6fb6', stroke: '#1d3e70', 'stroke-width': 3 }, gg);
          mk('path', a({ d: 'M 40,-30 Q 60,-10 52,30', stroke: '#c9a024', 'stroke-width': 10 }), g);
          break;
        case 'gauge':
          mk('path', a({ d: 'M 0,34 Q 0,52 30,50 Q 54,48 56,24', stroke: '#222', 'stroke-width': 7 }), g);
          mk('rect', { x: 48, y: 4, width: 16, height: 22, rx: 4, fill: '#888', stroke: '#444', 'stroke-width': 3 }, g);
          mk('circle', { cx: -6, cy: -6, r: 40, fill: '#fff', stroke: '#2b2f3a', 'stroke-width': 8 }, g);
          for (var t = 0; t < 9; t++) { var an = (-210 + t * 30) * Math.PI / 180; mk('line', { x1: -6 + Math.cos(an) * 26, y1: -6 + Math.sin(an) * 26, x2: -6 + Math.cos(an) * 33, y2: -6 + Math.sin(an) * 33, stroke: '#333', 'stroke-width': 3 }, g); }
          mk('line', { x1: -6, y1: -6, x2: 14, y2: -24, stroke: '#d62828', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
          mk('circle', { cx: -6, cy: -6, r: 5, fill: '#333' }, g);
          break;
        case 'water':
          [-22, 22].forEach(function (x) {
            mk('rect', { x: x - 9, y: -48, width: 18, height: 12, rx: 3, fill: '#2f7fb8' }, g);
            mk('path', { d: 'M ' + (x - 10) + ',-36 L ' + (x + 10) + ',-36 L ' + (x + 18) + ',-22 L ' + (x + 18) + ',40 Q ' + (x + 18) + ',46 ' + (x + 12) + ',46 L ' + (x - 12) + ',46 Q ' + (x - 18) + ',46 ' + (x - 18) + ',40 L ' + (x - 18) + ',-22 Z', fill: '#a9daf7', stroke: '#2f7fb8', 'stroke-width': 4 }, g);
            mk('rect', { x: x - 18, y: -2, width: 36, height: 16, fill: '#fff', stroke: '#2f7fb8', 'stroke-width': 2 }, g);
          });
          break;
        case 'blanket':
          mk('rect', { x: -50, y: -30, width: 100, height: 66, rx: 10, fill: '#b23a48', stroke: '#6e1b26', 'stroke-width': 4 }, g);
          [-28, 0, 28].forEach(function (x) { mk('line', { x1: x, y1: -30, x2: x, y2: 36, stroke: '#e9c46a', 'stroke-width': 5 }, g); });
          [-10, 14].forEach(function (y) { mk('line', { x1: -50, y1: y, x2: 50, y2: y, stroke: '#6e1b26', 'stroke-width': 5 }, g); });
          mk('path', a({ d: 'M -50,-14 Q -64,4 -50,22', stroke: '#6e1b26', 'stroke-width': 5 }), g);
          break;
        case 'charger':
          mk('path', a({ d: 'M -30,18 Q -30,48 0,44 Q 22,40 22,24', stroke: '#eee', 'stroke-width': 6 }), g);
          mk('path', a({ d: 'M -30,18 Q -30,48 0,44 Q 22,40 22,24', stroke: '#555', 'stroke-width': 2 }), g);
          mk('rect', { x: -52, y: -24, width: 44, height: 40, rx: 8, fill: '#fff', stroke: '#555', 'stroke-width': 4 }, g);
          mk('rect', { x: -44, y: -38, width: 7, height: 15, fill: '#999' }, g); mk('rect', { x: -24, y: -38, width: 7, height: 15, fill: '#999' }, g);
          mk('rect', { x: 6, y: -48, width: 42, height: 74, rx: 8, fill: '#1c1d24', stroke: '#555', 'stroke-width': 3 }, g);
          mk('rect', { x: 11, y: -40, width: 32, height: 56, rx: 3, fill: '#6ccff6' }, g);
          break;
        case 'scraper':
          mk('path', { d: 'M -50,-40 L 8,-40 L 14,-8 L -56,-8 Z', fill: '#3a9ad9', stroke: '#1f5f8e', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
          mk('rect', { x: -14, y: -10, width: 18, height: 60, rx: 8, fill: '#222', transform: 'rotate(-28 -5 -8)' }, g);
          [[30, -30], [44, -14], [36, 2]].forEach(function (p) { mk('path', a({ d: 'M ' + (p[0] - 6) + ',' + p[1] + ' L ' + (p[0] + 6) + ',' + p[1] + ' M ' + p[0] + ',' + (p[1] - 6) + ' L ' + p[0] + ',' + (p[1] + 6), stroke: '#7cc7f0', 'stroke-width': 3 }), g); });
          break;
        case 'litter':
          mk('path', { d: 'M -34,-36 L 34,-36 L 40,42 Q 40,48 34,48 L -34,48 Q -40,48 -40,42 Z', fill: '#e0b25a', stroke: '#8a6420', 'stroke-width': 4 }, g);
          mk('rect', { x: -34, y: -46, width: 68, height: 12, rx: 4, fill: '#8a6420' }, g);
          mk('circle', { cx: 0, cy: 14, r: 11, fill: '#8a6420' }, g);
          [[-14, -4], [-4, -10], [8, -10], [17, -3]].forEach(function (p) { mk('circle', { cx: p[0], cy: p[1], r: 5, fill: '#8a6420' }, g); });
          break;
        case 'tools':
          mk('path', a({ d: 'M -18,-18 L -18,-30 L 18,-30 L 18,-18', stroke: '#7a1212', 'stroke-width': 7 }), g);
          mk('path', a({ d: 'M 26,-16 L 44,-46', stroke: '#9aa3ad', 'stroke-width': 8 }), g);
          mk('circle', { cx: 46, cy: -48, r: 9, fill: 'none', stroke: '#9aa3ad', 'stroke-width': 6 }, g);
          mk('rect', { x: -48, y: -18, width: 96, height: 58, rx: 7, fill: '#d32f2f', stroke: '#7a1212', 'stroke-width': 4 }, g);
          mk('line', { x1: -48, y1: 2, x2: 48, y2: 2, stroke: '#7a1212', 'stroke-width': 4 }, g);
          mk('rect', { x: -9, y: -4, width: 18, height: 12, rx: 2, fill: '#ccc', stroke: '#555', 'stroke-width': 2 }, g);
          break;
        case 'bowling':
          mk('circle', { cx: 0, cy: 0, r: 44, fill: '#2c2a4a', stroke: '#14122a', 'stroke-width': 4 }, g);
          mk('path', a({ d: 'M -26,-22 Q -14,-34 2,-34', stroke: '#6b68a8', 'stroke-width': 6 }), g);
          [[8, -14], [22, -6], [10, 6]].forEach(function (p) { mk('circle', { cx: p[0], cy: p[1], r: 6, fill: '#0b0a18' }, g); });
          break;
        case 'float':
          mk('circle', { cx: 0, cy: 2, r: 34, fill: 'none', stroke: '#ff6fb0', 'stroke-width': 26 }, g);
          mk('circle', { cx: 0, cy: 2, r: 34, fill: 'none', stroke: '#fff', 'stroke-width': 26, 'stroke-dasharray': '18 35.4' }, g);
          mk('circle', { cx: 0, cy: 2, r: 47, fill: 'none', stroke: '#b23a78', 'stroke-width': 2 }, g);
          mk('circle', { cx: 0, cy: 2, r: 21, fill: 'none', stroke: '#b23a78', 'stroke-width': 2 }, g);
          break;
        case 'shoes':
          [[-8, -6], [8, 14]].forEach(function (o) {
            var sg = mk('g', { transform: 'translate(' + o[0] + ',' + o[1] + ')' }, g);
            mk('path', { d: 'M -46,10 L -44,-20 Q -30,-26 -18,-18 Q 0,-4 30,0 Q 48,4 48,16 L 48,22 L -46,22 Z', fill: '#4a7bd0', stroke: '#1d3e70', 'stroke-width': 3, 'stroke-linejoin': 'round' }, sg);
            mk('rect', { x: -47, y: 18, width: 96, height: 9, rx: 4, fill: '#f4f4f4', stroke: '#888', 'stroke-width': 2 }, sg);
            mk('path', a({ d: 'M -22,-12 L -14,-4 M -12,-8 L -6,0', stroke: '#fff', 'stroke-width': 3 }), sg);
          });
          break;
        case 'gas':
          mk('path', a({ d: 'M 14,-44 Q 6,-50 14,-56 Q 22,-62 14,-68 M 32,-40 Q 24,-46 32,-52 Q 40,-58 32,-64', stroke: '#7da36b', 'stroke-width': 5, opacity: 0.85 }), g);
          mk('rect', { x: -40, y: -26, width: 70, height: 72, rx: 8, fill: '#d62828', stroke: '#7a1212', 'stroke-width': 4 }, g);
          mk('path', { d: 'M 12,-26 L 22,-40 L 36,-36 L 30,-22 Z', fill: '#b71c1c', stroke: '#7a1212', 'stroke-width': 3 }, g);
          mk('ellipse', { cx: 29, cy: -38, rx: 8, ry: 4, fill: '#111' }, g);
          mk('path', a({ d: 'M -30,-26 L -30,-40 L -4,-40 L -4,-26', stroke: '#7a1212', 'stroke-width': 6 }), g);
          mk('path', a({ d: 'M -28,-8 L 18,34 M 18,-8 L -28,34', stroke: '#a11', 'stroke-width': 4 }), g);
          break;
        case 'chair':
          mk('path', a({ d: 'M -34,46 L 22,-20 M 34,46 L -22,-20 M -40,-44 L -30,6 L 36,6', stroke: '#9aa3ad', 'stroke-width': 6 }), g);
          [-34, -22, -10].forEach(function (y, i) { mk('rect', { x: -40 + i * 2, y: y, width: 8, height: 10, fill: 'none' }, g); });
          [0, 1, 2, 3].forEach(function (i) { mk('rect', { x: -38 + i * 2, y: -44 + i * 12, width: 12, height: 11, fill: i % 2 ? '#fff' : '#2e9e5b' }, g); });
          [0, 1, 2, 3, 4].forEach(function (i) { mk('rect', { x: -26 + i * 12, y: -6, width: 12, height: 12, fill: i % 2 ? '#fff' : '#2e9e5b' }, g); });
          break;
      }
    }
    /* an item card: 204 x 164, centered on 0,0 */
    function itemCard(parent, id) {
      var g = mk('g', { class: 'kit-grab', 'data-id': id }, parent);
      mk('rect', { x: -102, y: -82, width: 204, height: 164, rx: 16, fill: '#f7f2e6', stroke: '#b9ad92', 'stroke-width': 3 }, g);
      icon(mk('g', { transform: 'translate(0,-24) scale(1.05)', 'pointer-events': 'none' }, g), id);
      var L = ITEMS[id].lines;
      L.forEach(function (ln, i) { var t = mk('text', { x: 0, y: (L.length === 1 ? 62 : 46 + i * 27), 'text-anchor': 'middle', class: 'kit-lbl' }, g); t.textContent = ln; });
      return g;
    }

    /* ================= part 1: pack the trunk ================= */
    /* trunk: 3 columns x 4 rows of 206 x 170 spaces; shelf: 4 columns x 5 rows of 212 x 168 */
    var TX = 50, TY = 196, SW = 206, SH = 170, TW = SW * 3, TH = SH * 4;
    function slotXY(i) { return { x: TX + (i % 3) * SW + SW / 2, y: TY + Math.floor(i / 3) * SH + SH / 2 }; }
    function shelfXY(i) { return { x: 742 + (i % 4) * 212 + 106, y: 142 + Math.floor(i / 4) * 168 + 84 }; }

    function reset() {
      ui.stopTalk();
      st = { part: 1, mistakes: 0, packed: 0, slots: [], cards: {}, home: {}, busy: false, ev: 0, events: [] };
      for (var i = 0; i < 12; i++) st.slots.push(null);
      fb.innerHTML = ''; act.innerHTML = '';
      buildPack();
      say('Your car needs an emergency kit. Pack the trunk with the things you’ll need when trouble hits, and leave out what doesn’t belong. There’s room for exactly 12 things.', '');
      packTurn();
    }
    function buildPack() {
      svg.innerHTML = '';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#3a4152' }, svg);
      for (var b = 0; b < 12; b++) mk('line', { x1: 0, y1: 40 + b * 80, x2: 720, y2: 40 + b * 80, stroke: '#424a5d', 'stroke-width': 3 }, svg);
      /* the car's back end with the lid up */
      mk('path', { d: 'M 110,30 L 620,30 Q 650,30 660,60 L 690,150 L 20,150 L 70,60 Q 80,30 110,30 Z', fill: '#1a64ad', stroke: '#0e3a66', 'stroke-width': 5 }, svg);
      mk('path', { d: 'M 140,52 L 590,52 L 620,132 L 100,132 Z', fill: '#bfe3f7', stroke: '#0e3a66', 'stroke-width': 4 }, svg);
      st.countTxt = mk('text', { x: 360, y: 108, 'text-anchor': 'middle', class: 'kit-big' }, svg);
      mk('rect', { x: 20, y: 150, width: 690, height: 800, rx: 26, fill: '#1a64ad', stroke: '#0e3a66', 'stroke-width': 5 }, svg);
      mk('rect', { x: 26, y: 186, width: 22, height: 150, rx: 6, fill: '#d62828' }, svg);
      mk('rect', { x: 682, y: 186, width: 22, height: 150, rx: 6, fill: '#d62828' }, svg);
      st.trunkEl = mk('rect', { x: TX - 6, y: TY - 6, width: TW + 12, height: TH + 12, rx: 14, fill: '#2b2e36', stroke: '#141519', 'stroke-width': 6 }, svg);
      for (var s = 0; s < 12; s++) { var c = slotXY(s); mk('rect', { x: c.x - SW / 2 + 6, y: c.y - SH / 2 + 6, width: SW - 12, height: SH - 12, rx: 12, fill: '#33363f', stroke: '#585d6b', 'stroke-width': 3, 'stroke-dasharray': '12 9' }, svg); }
      mk('rect', { x: 6, y: 884, width: 718, height: 52, rx: 14, fill: '#26282e' }, svg);
      [80, 520].forEach(function (x) { mk('rect', { x: x, y: 936, width: 130, height: 60, rx: 12, fill: '#16171b' }, svg); });
      var tl = mk('text', { x: 365, y: 922, 'text-anchor': 'middle', class: 'kit-big' }, svg); tl.textContent = 'TRUNK: room for 12';
      /* shelf */
      mk('rect', { x: 732, y: 20, width: 862, height: 975, rx: 18, fill: '#d8c39a', stroke: '#8a6a3a', 'stroke-width': 5 }, svg);
      var sl = mk('text', { x: 1163, y: 100, 'text-anchor': 'middle', class: 'plbl' }, svg); sl.textContent = 'GARAGE SHELF';
      for (var r = 0; r < 5; r++) mk('rect', { x: 736, y: 142 + r * 168 + 158, width: 854, height: 12, fill: '#8a6a3a' }, svg);
      fxL = mk('g', {}, svg);
      topL = mk('g', {}, svg);
      var all = shuffle(KIT.concat(JUNK));
      all.forEach(function (id, i) {
        var g = itemCard(topL, id), h = shelfXY(i);
        st.cards[id] = g; st.home[id] = h; place(g, h.x, h.y, 1);
        var g0 = null;
        draggable(g, {
          down: function (p) { if (st.part !== 1 || g._packed) return false; g0 = [p.x - g._x, p.y - g._y]; },
          lift: function () { st.trunkEl.classList.add('cc-next'); },
          move: function (p) { place(g, p.x - g0[0], p.y - g0[1], 1.06); },
          up: function (p, tapped) { st.trunkEl.classList.remove('cc-next'); dropPack(id, g, p, tapped); }
        });
      });
      updateCount();
    }
    function updateCount() { st.countTxt.textContent = 'Packed ' + st.packed + ' of ' + KIT.length; showStats(); }
    function inTrunk(p) { return p.x > TX - 30 && p.x < TX + TW + 30 && p.y > TY - 30 && p.y < TY + TH + 30; }
    function dropPack(id, g, p, tapped) {
      var h = st.home[id];
      if (!tapped && !inTrunk(p)) { moveTo(g, h.x, h.y, 1, 300, easeOut); packTurn(); return; }
      if (!ITEMS[id].kit) {
        st.mistakes++; showStats(); st.busy = true;
        F.tone(220, 0.12, 0.15, 'square'); setTimeout(function () { F.tone(520, 0.2, 0.12, 'sine'); }, 120);
        var c = tapped ? slotXY(4) : p;
        place(g, c.x, c.y, 1.06);
        word(c.x, c.y - 70, id === 'gas' ? 'NO WAY!' : 'BOING!');
        if (id === 'gas' && !RM) { F.sparks && F.sparks(fxL, c.x + 20, c.y - 50, 10); }
        moveTo(g, h.x, h.y, 1, 900, bounce, function () { st.busy = false; packTurn(); });
        say(ITEMS[id].why, 'bad');
        return;
      }
      var best = -1, bd = 1e9;
      st.slots.forEach(function (v, i) { if (v) return; var c = slotXY(i), d = Math.hypot(c.x - p.x, c.y - p.y); if (tapped) d = i; if (d < bd) { bd = d; best = i; } });
      var c2 = slotXY(best);
      st.slots[best] = id; g._packed = true; g.classList.remove('kit-grab'); st.packed++;
      sfx.click && sfx.click();
      moveTo(g, c2.x, c2.y, 0.98, 220, easeOut);
      updateCount();
      say('<b>✓ ' + cap(ITEMS[id].name) + ' packed.</b> ' + PACKWHY[id], 'good');
      packTurn();
    }
    var PACKWHY = {
      cables: 'They start a car with a dead battery.', flashlight: 'You need light to see and work at night.',
      triangles: 'They go behind the car to warn traffic.', firstaid: 'For cuts and small injuries.',
      gloves: 'They protect your hands when you work on the car.', gauge: 'It measures tire pressure.',
      water: 'Something to drink if you’re stuck waiting.', blanket: 'It keeps you warm if you’re stuck in the cold.',
      charger: 'A dead phone can’t call for help.', scraper: 'It clears ice and frost off the glass.',
      litter: 'It gives the tires traction if you’re stuck on ice or snow.', tools: 'For small fixes on the roadside.'
    };
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function shelfLeft() { var out = []; Object.keys(st.cards).forEach(function (id) { if (!st.cards[id]._packed) out.push(st.cards[id]); }); return out; }
    function packTurn() {
      if (st.part !== 1) return;
      if (st.packed < KIT.length) { turn('Drag (or tap) a kit item from the shelf into the trunk.', shelfLeft()); return; }
      act.innerHTML = '<button class="btn primary" id="kitgo">Close the trunk and drive</button>';
      var btn = box.querySelector('#kitgo');
      btn.onclick = function () { ui.stopTalk(); startRoad(); };
      say('<b>✓ Trunk packed!</b> All 12 kit items are in, and the junk stayed on the shelf. Now let’s see if you know what each one is for.', 'good');
      turn('Tap Close the trunk and drive.', [btn]);
    }

    /* ================= part 2: roadside problems ================= */
    /* scene 1600 x 700 on top; the packed kit in a tray below (2 rows of 6) */
    function trayXY(i) { return { x: 133.3 + (i % 6) * 266.7, y: 776 + Math.floor(i / 6) * 150 }; }
    var EV = {
      nightflat: {
        cap: 'Night. Your tire just went flat.', mode: 'night', nope: 'TOO DARK',
        intro: 'It’s dark, and your rear tire just went flat. You pulled far off the road onto the shoulder. Make yourself safe before you do anything else.',
        draw: function (L, T) {
          var c = carSide(L, 1040, 682, { flatRear: true, night: true, k: 1.2 });
          T.tire = { x: c.rx, y: c.wy - 10, r: 115 }; T.car = c;
          var arr = mk('text', { x: 520, y: 500, 'text-anchor': 'middle', class: 'kit-big', opacity: 0.9 }, L); arr.textContent = 'TRAFFIC  ➜';
          var d = mk('g', { class: 'kit-tap' }, L);
          mk('rect', { x: 30, y: 96, width: 270, height: 200, rx: 18, fill: '#20242e', stroke: '#596087', 'stroke-width': 4 }, d);
          var dl = mk('text', { x: 165, y: 132, 'text-anchor': 'middle', class: 'kit-cap' }, d); dl.textContent = 'DASH';
          mk('rect', { x: 95, y: 150, width: 140, height: 110, rx: 18, fill: '#5a1418', stroke: '#2a0a0c', 'stroke-width': 5 }, d);
          T.hazTri = mk('path', { d: 'M 165,172 L 205,240 L 125,240 Z', fill: 'none', stroke: '#ff6b6b', 'stroke-width': 9, 'stroke-linejoin': 'round' }, d);
          T.haz = d;
          d.addEventListener('pointerdown', function (ev) { ev.preventDefault(); if (st.busy) return; F.audio(); hazardTap(); });
        },
        steps: [
          { type: 'hazard' },
          { want: ['flashlight'], tgt: 'tire', bar: 'See the flat in the dark: drag (or tap) the right item onto the tire.',
            what: 'It’s still pitch dark. You can’t see the tire, the lug nuts, or your tools.', why: 'You need light to work safely at night.',
            right: 'Use the <b>flashlight</b>.', soft: { triangles: 'Triangles come next. First you need light, so you can see where you’re walking and what you’re doing.' },
            ok: '<b>✓ Flashlight.</b> Now you can see the flat tire. Next, warn the drivers coming up behind you.', fx: function (L, T) {
              var b = mk('g', {}, L); b.style.mixBlendMode = 'screen';
              mk('polygon', { points: (T.tire.x - 330) + ',' + (T.tire.y - 150) + ' ' + (T.tire.x - 310) + ',' + (T.tire.y - 135) + ' ' + (T.tire.x + 90) + ',' + (T.tire.y + 70) + ' ' + (T.tire.x - 80) + ',' + (T.tire.y - 60), fill: '#fff3a0', opacity: 0.35 }, b);
              mk('circle', { cx: T.tire.x, cy: T.tire.y + 6, r: 92, fill: '#fff3a0', opacity: 0.35 }, b);
              if (!RM) b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
            } },
          { type: 'tri' }
        ]
      },
      battery: {
        cap: 'Your car won’t start. It just clicks.', mode: 'day', nope: 'click… click',
        intro: 'You turn the key: click, click, and nothing. The dash lights are dim. The battery is dead.',
        draw: function (L, T) {
          var c = carSide(L, 480, 682, { hood: true, k: 1.35 });
          T.batt = { x: c.bx, y: c.by, r: 120 }; T.car = c;
        },
        steps: [{ want: ['cables'], tgt: 'batt', bar: 'Fix the dead battery: drag (or tap) the right item onto it.',
          what: 'You turn the key again: click, click. Still dead.', why: 'A dead battery needs power from another battery to crank the engine.',
          right: 'Use the <b>jumper cables or a jump box</b>.', sp: { charger: 'Your phone would charge, but the car battery stays dead.', tools: 'You poke around with a wrench. The battery is still dead: click, click.' },
          ok: '<b>✓ Jumper cables or jump box.</b> Power from another battery cranks the engine, and it starts! Remember the order from the notes: red on the + posts first, and the last black clamp goes on bare metal, away from the battery.',
          fx: function (L, T) { sfx.vroom && sfx.vroom(); F.sparks && F.sparks(L, T.batt.x, T.batt.y, 8); T.car.lightsOn(); word(T.batt.x, T.batt.y - 140, 'VROOM!'); } }]
      },
      ice: {
        cap: 'You’re stuck on ice. The wheels just spin.', mode: 'snow', nope: 'WHRRR…',
        intro: 'You try to pull away, but your drive wheel spins on the slick ice and the car won’t move.',
        draw: function (L, T) {
          mk('ellipse', { cx: 760, cy: 682, rx: 440, ry: 22, fill: '#cdeefc', stroke: '#8fd0ee', 'stroke-width': 4 }, L);
          var c = carSide(L, 480, 682, { spinFront: true, k: 1.35 });
          T.wheel = { x: c.fx, y: c.wy, r: 120 }; T.car = c;
          var l = mk('text', { x: c.fx + 140, y: c.wy + 12, 'text-anchor': 'start', class: 'kit-big' }, L); l.textContent = '◀ DRIVE WHEEL';
        },
        steps: [{ want: ['litter'], tgt: 'wheel', bar: 'Get unstuck: drag (or tap) the right item onto the drive wheel.',
          what: 'The wheel keeps spinning on the slick ice. The car doesn’t move.', why: 'On ice, the tire has nothing to grip.',
          right: 'Pour <b>kitty litter or sand</b> under the drive wheels for traction.',
          sp: { water: 'The water freezes and makes the ice even slicker!', scraper: 'You chip at the ice a little, but the wheel still spins.' },
          ok: '<b>✓ Kitty litter (or sand).</b> The grit gives the tire traction, and the car rolls off the ice. Go slowly.',
          fx: function (L, T) {
            for (var i = 0; i < 40; i++) mk('circle', { cx: T.wheel.x + rnd(-80, 80), cy: 682 + rnd(-8, 14), r: rnd(3, 6), fill: i % 2 ? '#8a6420' : '#c9a35a' }, L);
            T.car.stopSpin();
            if (!RM) T.car.g.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(220px)' }], { duration: 1600, easing: 'ease-in-out', fill: 'forwards' });
            word(T.wheel.x, 380, 'GRIP!');
          } }]
      },
      cut: {
        cap: 'Ouch! You cut your hand.', mode: 'day', nope: 'OUCH',
        intro: 'While you worked on the car, you got a small cut on your hand. It’s bleeding a little.',
        draw: function (L, T) {
          carSide(L, 1150, 682, {});
          var sh = { fill: '#e2ad84' }, ol = { fill: '#8a5a36' };
          [[ol, 12], [sh, 0]].forEach(function (pair) {
            var o = pair[1], g = mk('g', {}, L), f = pair[0].fill;
            mk('rect', { x: 730 - o, y: 540 - o, width: 170 + 2 * o, height: 200, rx: 20, fill: f }, g);
            mk('ellipse', { cx: 668, cy: 450, rx: 34 + o, ry: 86 + o, transform: 'rotate(-38 668 450)', fill: f }, g);
            [700, 752, 804, 856].forEach(function (x, i) { mk('rect', { x: x - o, y: 210 + (i === 0 || i === 3 ? 30 : 0) - o, width: 48 + 2 * o, height: 200 + 2 * o, rx: 24 + o, fill: f }, g); });
            mk('rect', { x: 696 - o, y: 340 - o, width: 212 + 2 * o, height: 240 + 2 * o, rx: 70 + o, fill: f }, g);
          });
          mk('path', { d: 'M 760,450 Q 800,436 842,446', fill: 'none', stroke: '#b3121f', 'stroke-width': 9, 'stroke-linecap': 'round' }, L);
          [[790, 468], [818, 474]].forEach(function (p) { mk('circle', { cx: p[0], cy: p[1], r: 6, fill: '#c41a28' }, L); });
          T.cut = { x: 800, y: 450, r: 150 };
        },
        steps: [{ want: ['firstaid'], tgt: 'cut', bar: 'Take care of the cut: drag (or tap) the right item onto it.',
          what: 'The cut stays open and dirty.', why: 'A cut needs to be cleaned and covered so it doesn’t get infected.',
          right: 'Use the <b>first-aid kit</b>: clean the cut and put a bandage on it.',
          sp: { gloves: 'Gloves protect your hands BEFORE you get hurt. Now the cut needs care first.' },
          soft: { water: 'Rinsing it is a good start, but the cut still needs to be covered.' },
          ok: '<b>✓ First-aid kit.</b> Cleaned and covered with a bandage. Wear gloves next time you work on the car.',
          fx: function (L, T) {
            var b = mk('g', { transform: 'rotate(-6 800 448)' }, L);
            mk('rect', { x: 730, y: 422, width: 140, height: 52, rx: 24, fill: '#e9c39b', stroke: '#b58a5e', 'stroke-width': 3 }, b);
            mk('rect', { x: 776, y: 426, width: 48, height: 44, rx: 6, fill: '#f6e3cc' }, b);
            if (!RM) b.animate([{ opacity: 0, transform: 'rotate(-6deg) translateY(-30px)' }, { opacity: 1 }], { duration: 350 });
            word(800, 300, 'COVERED!');
          } }]
      },
      winter: {
        cap: 'Snowstorm. You’re stuck, waiting for a tow.', mode: 'storm', nope: 'BRRR',
        intro: 'Your car is stuck in deep snow. Help is on the way, but it could take hours, and it’s getting very cold. You need two things from your kit.',
        draw: function (L, T) {
          var c = carSide(L, 480, 682, { driver: true, k: 1.35 });
          mk('path', { d: 'M 370,700 Q 440,556 600,584 Q 760,552 900,586 Q 1070,540 1200,700 Z', fill: '#f4f8fb', stroke: '#cfdbe5', 'stroke-width': 4 }, L);
          T.driver = { x: c.dx, y: c.dy, r: 125 }; T.car = c;
        },
        steps: [{ wantAll: ['blanket', 'water'], tgt: 'driver', bar: 'Get ready for a long, cold wait: drag (or tap) what you need onto the driver.',
          bar2: 'One more thing for the long wait: drag (or tap) it onto the driver.',
          what: 'It doesn’t help you get through a long, cold wait.', why: 'When you’re stuck in winter, you need to stay warm and have something to drink while you wait.',
          right: 'Use the <b>blanket</b> (to stay warm) and the <b>water</b> (to drink).',
          soft: { charger: 'Smart: a charged phone lets you call for help. But you also need to stay warm and have something to drink.', gloves: 'Gloves keep your hands warm, but you need more than that for a long wait.' },
          okEach: { blanket: '<b>✓ Blanket.</b> It keeps you warm while you wait.', water: '<b>✓ Water.</b> You’ll have something to drink on a long wait.' },
          ok: '<b>✓ Blanket and water.</b> You stay warm and have something to drink until help arrives.',
          fxEach: function (L, T, id) {
            if (id === 'blanket') mk('path', { d: 'M ' + (T.driver.x - 40) + ',' + (T.driver.y + 22) + ' Q ' + T.driver.x + ',' + (T.driver.y + 4) + ' ' + (T.driver.x + 40) + ',' + (T.driver.y + 22) + ' L ' + (T.driver.x + 44) + ',' + (T.driver.y + 44) + ' L ' + (T.driver.x - 44) + ',' + (T.driver.y + 44) + ' Z', fill: '#b23a48', stroke: '#6e1b26', 'stroke-width': 3 }, L);
            else { var w = mk('g', { transform: 'translate(' + (T.driver.x + 50) + ',' + (T.driver.y + 12) + ') scale(.45)' }, L); icon(w, 'water'); }
            word(T.driver.x, T.driver.y - 120, id === 'blanket' ? 'WARM' : 'SIP');
          } }]
      },
      lowtire: {
        cap: 'One tire looks low.', mode: 'day', nope: '???',
        intro: 'Your front tire looks a little flat. You need to know how much air is really in it.',
        draw: function (L, T) {
          var c = carSide(L, 480, 682, { lowFront: true, k: 1.35 });
          T.tire = { x: c.fx, y: c.wy, r: 120 }; T.car = c;
          var s = mk('g', {}, L);
          mk('rect', { x: 1180, y: 96, width: 380, height: 170, rx: 16, fill: '#fff', stroke: '#2b2f3a', 'stroke-width': 4 }, s);
          var t1 = mk('text', { x: 1370, y: 140, 'text-anchor': 'middle', class: 'kit-lbl' }, s); t1.textContent = 'DOOR STICKER';
          var t2 = mk('text', { x: 1370, y: 190, 'text-anchor': 'middle', class: 'kit-lbl' }, s); t2.textContent = 'Front and rear tires:';
          var t3 = mk('text', { x: 1370, y: 236, 'text-anchor': 'middle', class: 'kit-lbl', style: 'font-size:34px' }, s); t3.textContent = '35 PSI cold';
        },
        steps: [{ want: ['gauge'], tgt: 'tire', bar: 'Find out how much air is in it: drag (or tap) the right item onto the tire.',
          what: 'You still don’t know how much air is in the tire.', why: 'You can’t tell tire pressure just by looking. You have to measure it.',
          right: 'Use the <b>tire gauge</b> on the valve stem. Then fill to the number on the door sticker.',
          ok: '<b>✓ Tire gauge.</b> It reads 24 PSI, but the door sticker says 35 PSI. Add air up to the door-sticker number (not the max on the sidewall). Check it when the tires are cold.',
          fx: function (L, T) {
            var g = mk('g', { transform: 'translate(' + (T.tire.x + 30) + ',' + (T.tire.y - 10) + ') scale(.7)' }, L); icon(g, 'gauge');
            mk('rect', { x: T.tire.x - 110, y: 300, width: 220, height: 70, rx: 16, fill: '#14182a', stroke: '#f5c537', 'stroke-width': 4 }, L);
            var r = mk('text', { x: T.tire.x, y: 348, 'text-anchor': 'middle', class: 'kit-big' }, L); r.textContent = '24 PSI';
          } }]
      },
      frost: {
        cap: 'Your windshield is covered in frost.', mode: 'snow', nope: 'CAN’T SEE',
        intro: 'It’s a freezing morning. Frost covers the windshield, and you can’t see out.',
        draw: function (L, T) {
          var c = carSide(L, 260, 690, { k: 1.6, frost: true });
          T.glass = { x: c.gx, y: c.gy, r: 150 }; T.car = c;
        },
        steps: [{ want: ['scraper'], tgt: 'glass', bar: 'Clear the windshield: drag (or tap) the right item onto it.',
          what: 'The frost stays put, and you still can’t see out.', why: 'You need clear glass to drive safely.',
          right: 'Use the <b>ice scraper</b>. Scrape the windshield clear before you drive.',
          sp: { water: 'The water freezes on the cold glass and makes even more ice.' },
          ok: '<b>✓ Ice scraper.</b> The windshield is clear. Scrape all the windows before you drive.',
          fx: function (L, T) {
            var f = T.car.frostEl; if (!f) return;
            if (RM) f.setAttribute('opacity', 0); else tween(900, easeOut, function (k) { f.setAttribute('opacity', 1 - k); });
            word(T.glass.x, T.glass.y - 150, 'CLEAR!');
          } }]
      },
      phone: {
        cap: 'You broke down, and your phone is dead.', mode: 'day', nope: '0%',
        intro: 'Your car broke down, and you need to call for help. But your phone battery is at zero.',
        draw: function (L, T) {
          carSide(L, 1080, 682, { hood: true });
          var p = mk('g', {}, L);
          mk('rect', { x: 600, y: 170, width: 210, height: 400, rx: 32, fill: '#15161c', stroke: '#5a5f6e', 'stroke-width': 6 }, p);
          T.screen = mk('rect', { x: 616, y: 210, width: 178, height: 320, rx: 8, fill: '#07070a' }, p);
          mk('rect', { x: 655, y: 320, width: 90, height: 46, rx: 6, fill: 'none', stroke: '#888', 'stroke-width': 5 }, p);
          mk('rect', { x: 745, y: 334, width: 8, height: 18, fill: '#888' }, p);
          T.battFill = mk('rect', { x: 661, y: 326, width: 8, height: 34, fill: '#d62828' }, p);
          T.ptxt = mk('text', { x: 705, y: 420, 'text-anchor': 'middle', class: 'kit-big' }, p); T.ptxt.textContent = '0%';
          T.phone = { x: 705, y: 370, r: 160 };
        },
        steps: [{ want: ['charger'], tgt: 'phone', bar: 'Get your phone working: drag (or tap) the right item onto it.',
          what: 'The phone stays dead. You can’t call for help.', why: 'The phone needs power before it can make a call.',
          right: 'Use the <b>phone charger</b>.', sp: { cables: 'Jumper cables are for car batteries, not phones!' },
          ok: '<b>✓ Phone charger.</b> The phone powers up, and you call for help.',
          fx: function (L, T) {
            T.screen.setAttribute('fill', '#1e3a5f');
            if (RM) T.battFill.setAttribute('width', 78); else tween(900, easeOut, function (k) { T.battFill.setAttribute('width', 8 + 70 * k); T.battFill.setAttribute('fill', k > 0.4 ? '#2fbf71' : '#f5c537'); });
            T.battFill.setAttribute('fill', '#2fbf71');
            T.ptxt.textContent = 'Calling…';
            word(705, 150, 'RING!');
          } }]
      }
    };

    /* side view of a car facing RIGHT. x = rear bumper, gy = ground. o: k (scale), night, hood, flatRear, lowFront, spinFront, driver, frost */
    function carSide(L, x, gy, o) {
      var k = o.k || 1, outer = mk('g', {}, L), g = mk('g', { transform: 'translate(' + x + ',' + gy + ') scale(' + k + ')' }, outer);
      var body = o.night ? '#28507e' : '#1a64ad', glass = o.night ? '#33476a' : '#bfe3f7';
      function P(lx, ly) { return { x: x + lx * k, y: gy + ly * k }; }
      mk('ellipse', { cx: 210, cy: 2, rx: 220, ry: 10, fill: 'rgba(0,0,0,.25)' }, g);
      if (o.hood) {
        mk('path', { d: 'M 318,-136 L 452,-262 L 462,-250 L 332,-128 Z', fill: body, stroke: '#0e3a66', 'stroke-width': 4 }, g);
      }
      mk('path', { d: 'M 0,-40 L 0,-118 Q 0,-128 12,-130 L 80,-136 L 140,-196 L 270,-196 L 330,-136 ' + (o.hood ? 'L 330,-120 L 420,-120' : 'L 405,-128 Q 420,-124 420,-110') + ' L 420,-40 Q 420,-26 406,-26 L 14,-26 Q 0,-26 0,-40 Z', fill: body, stroke: '#0e3a66', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
      mk('path', { d: 'M 92,-138 L 146,-188 L 262,-188 L 318,-138 Z', fill: glass, stroke: '#0e3a66', 'stroke-width': 3 }, g);
      mk('rect', { x: 196, y: -190, width: 10, height: 54, fill: body }, g);
      mk('line', { x1: 206, y1: -134, x2: 206, y2: -34, stroke: '#0e3a66', 'stroke-width': 3 }, g);
      mk('rect', { x: 222, y: -116, width: 26, height: 7, rx: 3, fill: '#0e3a66' }, g);
      mk('rect', { x: -3, y: -116, width: 14, height: 30, rx: 3, fill: '#d62828' }, g);
      var head = mk('rect', { x: 408, y: -112, width: 14, height: 22, rx: 3, fill: '#ffe9a0' }, g);
      var out = { g: outer, rx: P(95, 0).x, fx: P(325, 0).x, wy: P(0, -48).y };
      if (o.hood) {
        mk('rect', { x: 336, y: -124, width: 80, height: 8, fill: '#2b2e36' }, g);
        mk('rect', { x: 346, y: -160, width: 56, height: 38, rx: 4, fill: '#2b2e36', stroke: '#111', 'stroke-width': 3 }, g);
        mk('rect', { x: 352, y: -170, width: 12, height: 10, fill: '#d62828' }, g); mk('rect', { x: 384, y: -170, width: 12, height: 10, fill: '#222' }, g);
        var bp = P(374, -150); out.bx = bp.x; out.by = bp.y;
      }
      if (o.driver) {
        mk('circle', { cx: 240, cy: -158, r: 20, fill: '#e2ad84' }, g);
        mk('path', { d: 'M 218,-164 Q 240,-196 262,-164 Z', fill: '#2e9e5b' }, g);
        mk('path', { d: 'M 216,-138 Q 240,-152 264,-138 Z', fill: '#556' }, g);
        var dp = P(240, -158); out.dx = dp.x; out.dy = dp.y;
      }
      if (o.frost) {
        var fr = mk('g', {}, g);
        mk('path', { d: 'M 210,-188 L 262,-188 L 318,-138 L 210,-138 Z', fill: '#f2f8fc', stroke: '#cfe3ee', 'stroke-width': 2 }, fr);
        [[236, -170], [270, -158], [250, -150], [292, -148], [226, -150]].forEach(function (q) { mk('path', { d: 'M ' + (q[0] - 7) + ',' + q[1] + ' L ' + (q[0] + 7) + ',' + q[1] + ' M ' + q[0] + ',' + (q[1] - 7) + ' L ' + q[0] + ',' + (q[1] + 7), stroke: '#9fcde6', 'stroke-width': 2 }, fr); });
        out.frostEl = fr; var gp = P(258, -162); out.gx = gp.x; out.gy = gp.y;
      }
      var hz = mk('g', { style: 'display:none' }, g);
      mk('circle', { cx: 6, cy: -80, r: 11, fill: '#ffb21c', stroke: '#fff1a8', 'stroke-width': 3 }, hz);
      mk('circle', { cx: 414, cy: -80, r: 11, fill: '#ffb21c', stroke: '#fff1a8', 'stroke-width': 3 }, hz);
      out.hazOn = function () { hz.style.display = ''; hz.setAttribute('class', 'kit-blink'); };
      out.lightsOn = function () { head.setAttribute('fill', '#fff7c0'); mk('polygon', { points: '422,-110 560,-140 560,-50 422,-92', fill: '#fff3a0', opacity: 0.45 }, g); };
      [[95, o.flatRear ? 'flat' : ''], [325, o.lowFront ? 'low' : (o.spinFront ? 'spin' : '')]].forEach(function (w) {
        var cx = w[0], cy = -48;
        mk('path', { d: 'M ' + (cx - 58) + ',-26 A 58,58 0 0 1 ' + (cx + 58) + ',-26 Z', fill: '#15171c' }, g);
        if (w[1] === 'flat' || w[1] === 'low') {
          var ry = w[1] === 'flat' ? 32 : 40;
          mk('ellipse', { cx: cx, cy: -ry, rx: w[1] === 'flat' ? 62 : 56, ry: ry, fill: '#1d1d20' }, g);
          mk('circle', { cx: cx, cy: -46 + (48 - ry) * 0.4, r: 25, fill: '#aab2bc', stroke: '#6e7782', 'stroke-width': 3 }, g);
          mk('line', { x1: cx + 20, y1: -26, x2: cx + 26, y2: -14, stroke: '#555', 'stroke-width': 5 }, g);
        } else {
          mk('circle', { cx: cx, cy: cy, r: 48, fill: '#1d1d20' }, g);
          mk('circle', { cx: cx, cy: cy, r: 26, fill: '#aab2bc', stroke: '#6e7782', 'stroke-width': 3 }, g);
          var sp = mk('g', w[1] === 'spin' ? { class: 'kit-spin' } : {}, g);
          for (var i = 0; i < 5; i++) { var an = i * 72 * Math.PI / 180; mk('line', { x1: cx + Math.cos(an) * 8, y1: cy + Math.sin(an) * 8, x2: cx + Math.cos(an) * 24, y2: cy + Math.sin(an) * 24, stroke: '#6e7782', 'stroke-width': 5 }, sp); }
          mk('circle', { cx: cx, cy: cy, r: 7, fill: '#6e7782' }, g);
          if (w[1] === 'spin') { out.spinG = sp; [[-70, -10], [-86, -26], [-62, -34]].forEach(function (q) { mk('line', { x1: cx + q[0], y1: q[1], x2: cx + q[0] - 26, y2: q[1] - 8, stroke: '#cfe8f5', 'stroke-width': 4, 'stroke-linecap': 'round', class: 'kit-blink' }, g); }); }
        }
      });
      out.stopSpin = function () { if (out.spinG) out.spinG.removeAttribute('class'); [].forEach.call(g.querySelectorAll('line.kit-blink'), function (e) { e.remove(); }); };
      return out;
    }

    function bg(L, mode) {
      var night = mode === 'night', snow = mode === 'snow' || mode === 'storm';
      var sky = night ? ['#070c22', '#1b2850'] : (mode === 'storm' ? ['#6f7d8c', '#b7c2cc'] : (snow ? ['#a9c4da', '#e4eef5'] : ['#9fd3f5', '#e6f4fb']));
      var id = 'kitSky' + mode;
      var d = mk('defs', {}, L); d.innerHTML = '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 700, fill: 'url(#' + id + ')' }, L);
      if (night) for (var s = 0; s < 40; s++) mk('circle', { cx: rnd(0, 1600), cy: rnd(90, 380), r: rnd(1, 2.6), fill: '#fff', opacity: rnd(0.4, 0.9) }, L);
      mk('path', { d: 'M 0,410 C 260,360 520,400 800,372 C 1080,346 1300,396 1600,370 L 1600,420 L 0,420 Z', fill: night ? '#18233a' : (snow ? '#eef3f7' : '#a9cf8c') }, L);
      mk('rect', { x: 0, y: 420, width: 1600, height: 140, fill: night ? '#24272e' : (snow ? '#c9d0d8' : '#4b4f57') }, L);
      for (var i = 0; i < 9; i++) mk('rect', { x: 30 + i * 190, y: 484, width: 100, height: 8, fill: night ? '#c9c9c9' : '#f1f1f1' }, L);
      mk('rect', { x: 0, y: 554, width: 1600, height: 7, fill: '#f1f1f1' }, L);
      mk('rect', { x: 0, y: 561, width: 1600, height: 139, fill: night ? '#34332f' : (snow ? '#e8edf2' : '#a39a88') }, L);
      if (snow) { var sn = mk('g', { class: 'kit-fall' }, L); for (var f = 0; f < (mode === 'storm' ? 120 : 40); f++) mk('circle', { cx: rnd(0, 1600), cy: rnd(60, 690), r: rnd(2, 5), fill: '#fff', opacity: 0.85 }, sn); }
    }

    function startRoad() {
      st.part = 2; st.ev = 0; act.innerHTML = '';
      var others = shuffle(['battery', 'ice', 'cut', 'winter', 'lowtire', 'frost', 'phone']).slice(0, 4);
      st.events = shuffle(others.concat(['nightflat']));
      st.log = [{ cap: 'Packing the trunk', miss: st.mistakes }];
      showEvent();
    }
    function showEvent() {
      var key = st.events[st.ev], E = EV[key];
      st.E = E; st.key = key; st.si = 0; st.T = {}; st.got = {}; st.tri = []; st.evMiss = 0; st.busy = false;
      svg.innerHTML = '';
      st.sceneL = mk('g', {}, svg);
      bg(st.sceneL, E.mode);
      E.draw(st.sceneL, st.T);
      st.triL = mk('g', {}, svg);
      /* tap-a-spot layer for placing triangles without dragging (shown only while the triangles are picked up) */
      st.triPick = false;
      st.spotHit = mk('rect', { x: 0, y: 0, width: 1600, height: 700, fill: 'transparent', class: 'kit-tap', style: 'display:none' }, svg);
      st.spotHit.addEventListener('click', function (ev) {
        var s = curStep();
        if (!st.triPick || st.busy || st.evDone || !s || s.type !== 'tri') return;
        F.audio(); placeTri(toSvg(ev));
        s = curStep(); if (!s || s.type !== 'tri') setTriPick(false);
      });
      st.tgtRing = mk('circle', { r: 10, fill: 'rgba(255,225,77,.12)', stroke: '#ffcf33', 'stroke-width': 6, 'stroke-dasharray': '16 12', opacity: 0, 'pointer-events': 'none' }, svg);
      var cb = mk('g', {}, svg);
      mk('rect', { x: 330, y: 14, width: 940, height: 58, rx: 14, fill: 'rgba(11,12,28,.82)' }, cb);
      var ct = mk('text', { x: 800, y: 54, 'text-anchor': 'middle', class: 'kit-cap' }, cb); ct.textContent = E.cap;
      /* tray */
      mk('rect', { x: 0, y: 700, width: 1600, height: 300, fill: '#262b3b' }, svg);
      mk('rect', { x: 0, y: 700, width: 1600, height: 6, fill: '#f5c537' }, svg);
      fxL = mk('g', {}, svg);
      topL = mk('g', {}, svg);
      st.tray = {};
      st.slots.forEach(function (id, i) {
        var g = itemCard(topL, id), h = trayXY(i); place(g, h.x, h.y, 0.92); st.tray[id] = { g: g, h: h };
        var g0 = null;
        draggable(g, {
          down: function (p) { if (st.part !== 2 || st.evDone) return false; g0 = [p.x - g._x, p.y - g._y]; },
          lift: function () { showRing(true); },
          move: function (p) { place(g, p.x - g0[0], p.y - g0[1], 0.8); },
          up: function (p, tapped) { showRing(false); useItem(id, g, p, tapped); }
        });
      });
      st.evDone = false;
      say('<b>Problem ' + (st.ev + 1) + ' of ' + st.events.length + ': ' + E.cap + '</b> ' + E.intro, '');
      roadTurn();
    }
    function curStep() { return st.E.steps[st.si]; }
    function showRing(on) {
      var s = curStep(); if (!s || !s.tgt) { st.tgtRing.setAttribute('opacity', 0); return; }
      var T = st.T[s.tgt];
      st.tgtRing.setAttribute('cx', T.x); st.tgtRing.setAttribute('cy', T.y); st.tgtRing.setAttribute('r', T.r * 0.8);
      st.tgtRing.setAttribute('opacity', on ? 0.9 : 0);
    }
    function trayCards() { return st.slots.map(function (id) { return st.tray[id].g; }); }
    function roadTurn() {
      if (st.evDone) return;
      var s = curStep();
      if (s.type === 'hazard') { turn('Tap the HAZARD button on the dash to turn on your flashers.', [st.T.haz]); return; }
      if (s.type === 'tri') {
        var left = 3 - st.tri.length;
        if (st.triPick) turn('Now tap a spot on the shoulder, behind the car (' + left + ' to go, spread out).', [st.tray.triangles.g]);
        else if (!st.tri.length) turn('Warn the drivers behind you: drag (or tap) the right item, then the shoulder behind the car.', trayCards());
        else turn('Drag (or tap) ' + left + ' more triangle' + (left > 1 ? 's' : '') + ' onto the shoulder, behind the car, spread out.', [st.tray.triangles.g]);
        return;
      }
      if (s.wantAll && Object.keys(st.got).length) { turn(s.bar2, trayCards()); return; }
      turn(s.bar, trayCards());
    }
    function hazardTap() {
      var s = curStep();
      if (!s || s.type !== 'hazard') { say('Your flashers are already on. Follow the step at the top.', ''); return; }
      st.T.hazTri.setAttribute('stroke', '#fff'); st.T.hazTri.setAttribute('fill', '#ff3b3b');
      st.T.car.hazOn(); F.tone(880, 0.06, 0.08, 'square'); setTimeout(function () { F.tone(660, 0.06, 0.08, 'square'); }, 500);
      say('<b>✓ Hazards on.</b> The flashers tell other drivers you’re stopped, so they slow down and move over. Now you need some light.', 'good');
      st.si++; roadTurn();
    }
    /* tap the triangles, then tap a spot (for students who can't drag) */
    function setTriPick(on) {
      st.triPick = !!on;
      if (st.spotHit) st.spotHit.style.display = on ? '' : 'none';
      var t = st.tray && st.tray.triangles; if (!t) return;
      t.g.classList.toggle('kit-picked', !!on);
      if (on) moveTo(t.g, t.h.x, t.h.y - 16, 1, 160, easeOut); else goHome('triangles', 160);
    }
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st && st.triPick && svg.isConnected) { setTriPick(false); roadTurn(); } });
    function goHome(id, ms) { var t = st.tray[id]; moveTo(t.g, t.h.x, t.h.y, 0.92, ms || 300, easeOut); }
    function inScene(p) { return p.y < 700 && p.y > 0 && p.x > 0 && p.x < 1600; }
    function useItem(id, g, p, tapped) {
      var s = curStep();
      if (!s) { goHome(id); return; }
      if (s.type === 'hazard') {
        goHome(id);
        if (tapped || inScene(p)) say('First things first: turn on your hazard flashers. Tap the red triangle button on the dash.', '');
        return;
      }
      if (s.type === 'tri') {
        if (tapped && id === 'triangles') {
          if (st.triPick) { setTriPick(false); roadTurn(); return; }
          setTriPick(true); say('Triangles picked up. Now tap a spot on the shoulder, behind the car.', ''); roadTurn(); return;
        }
        if (tapped) { goHome(id); wrong(id, s, st.T.tire); return; }
        if (!inScene(p)) { goHome(id); return; }
        if (id !== 'triangles') { goHome(id); wrong(id, s, p); return; }
        placeTri(p); if (st.triPick) moveTo(g, st.tray[id].h.x, st.tray[id].h.y - 16, 1, 1, easeOut); else goHome(id, 1);
        s = curStep(); if (!s || s.type !== 'tri') setTriPick(false);
        return;
      }
      var T = st.T[s.tgt];
      if (!tapped && !inScene(p)) { goHome(id); return; }
      if (!tapped && Math.hypot(p.x - T.x, p.y - T.y) > T.r) { goHome(id); say('Drop it right on the problem: the glowing circle shows where while you drag.', ''); return; }
      var want = s.wantAll || s.want;
      if (want.indexOf(id) >= 0 && !st.got[id]) {
        goHome(id);
        sfx.click && sfx.click();
        if (s.wantAll) {
          st.got[id] = true; s.fxEach(st.sceneL, st.T, id);
          if (Object.keys(st.got).length < s.wantAll.length) { say(s.okEach[id], 'good'); roadTurn(); return; }
          say(s.ok, 'good');
        } else { s.fx(st.sceneL, st.T); say(s.ok, 'good'); }
        st.si++;
        if (st.si >= st.E.steps.length) finishEvent(); else roadTurn();
        return;
      }
      goHome(id);
      if (st.got[id]) { say('You already used the ' + ITEMS[id].name + '. ' + s.bar2.replace(/:.*/, '.'), ''); return; }
      if (s.soft && s.soft[id]) { say(s.soft[id] + ' <div class="rightans">' + s.right + '</div>', ''); return; }
      wrong(id, s, T);
    }
    function wrong(id, s, T) {
      st.mistakes++; st.evMiss++; showStats();
      if (s.type === 'tri') s = TRI;
      var gh = mk('g', { transform: 'translate(' + T.x + ',' + T.y + ') scale(.8)', opacity: 0.9 }, fxL); icon(gh, id);
      if (!RM) gh.animate([{ transform: 'translate(' + T.x + 'px,' + T.y + 'px) scale(.8) rotate(0deg)' }, { transform: 'translate(' + T.x + 'px,' + T.y + 'px) scale(.8) rotate(-14deg)', offset: 0.25 }, { transform: 'translate(' + T.x + 'px,' + T.y + 'px) scale(.8) rotate(14deg)', offset: 0.5 }, { transform: 'translate(' + T.x + 'px,' + T.y + 'px) scale(.8) rotate(0deg)', opacity: 0 }], { duration: 1300, fill: 'forwards' });
      setTimeout(function () { if (gh.parentNode) gh.remove(); }, 1350);
      F.tone(180, 0.25, 0.14, 'sawtooth');
      word(T.x, Math.max(130, T.y - 110), st.E.nope);
      var what = (s.sp && s.sp[id]) || s.what;
      say('<b>✗ The ' + ITEMS[id].name + ' won’t fix this.</b> <b>What happens:</b> ' + what + ' <b>Why:</b> ' + s.why + ' <div class="rightans">' + s.right + '</div>', 'bad');
      roadTurn();
    }
    var TRI = { what: 'Drivers coming up behind you still can’t tell you’re stopped until they’re right on top of you.', why: 'Traffic needs an early warning, far behind your car.',
      right: 'Use the <b>reflective triangles</b>: set them on the shoulder behind the car, spread out.', sp: { flashlight: 'You can’t leave the flashlight on the road, and you need it to see.' } };

    /* triangles: car rear bumper at x 1040 (the car faces right; traffic comes from the left) */
    function placeTri(p) {
      var REAR = 1040, SHOULDER = 561, x = p.x, y = Math.max(440, Math.min(690, p.y));
      var mark = triShape(x, y);
      function nope(html, kind) {
        st.mistakes++; st.evMiss++; showStats(); st.busy = true;
        honk(kind);
        say(html, 'bad');
        setTimeout(function () { mark.remove(); st.busy = false; roadTurn(); }, 1500);
      }
      if (y < SHOULDER) {
        return nope('<b>✗ Not in the traffic lane!</b> <b>What happens:</b> you would have to walk out into moving traffic to put it there, and a car could hit you. <b>Why:</b> the lane is for moving cars. <div class="rightans">Set the triangles on the <b>shoulder</b> behind the car, spread out. Walk along the shoulder, never into the lane. If it isn’t safe, stay in the car and call for help.</div>', 'close');
      }
      if (x > REAR - 20) {
        return nope('<b>✗ Not in front of or beside the car.</b> <b>What happens:</b> a driver coming up from behind sees nothing until they’re right next to you, then swerves. <b>Why:</b> traffic comes from BEHIND you, so that’s where the warning goes. <div class="rightans">Set the triangles on the shoulder behind the car (to the left here), spread out.</div>', 'close');
      }
      if (x > REAR - 170) {
        return nope('<b>✗ Too close to the car.</b> <b>What happens:</b> drivers see the triangle at the same moment they see your car, with no time to slow down. <b>Why:</b> the warning has to come well before your car. <div class="rightans">Move it farther back, behind the car, and spread the triangles out.</div>', 'close');
      }
      for (var i = 0; i < st.tri.length; i++) {
        if (Math.abs(st.tri[i].x - x) < 150) {
          return nope('<b>✗ Too close to your other triangle.</b> <b>What happens:</b> two triangles in one spot only warn drivers at one spot. <b>Why:</b> spread out, they warn drivers earlier and more than once. <div class="rightans">Spread the triangles out along the shoulder behind the car.</div>', 'far');
        }
      }
      st.tri.push({ x: x, y: y });
      sfx.click && sfx.click();
      if (st.tri.length < 3) { say('<b>✓ Good spot.</b> Behind the car, where drivers coming up will see it first. ' + (3 - st.tri.length) + ' to go: spread them out.', 'good'); roadTurn(); return; }
      say('<b>✓ All three triangles are out.</b> They’re on the shoulder behind the car and spread out, so drivers coming up see them early, slow down, and move over. In real life, walk along the shoulder, never into the lane. If it isn’t safe, stay in the car and call for help. Now you can change the tire.', 'good');
      st.si++; finishEvent();
    }
    function triShape(x, y) {
      var g = mk('g', { transform: 'translate(' + x + ',' + y + ')' }, st.triL);
      mk('path', { d: 'M 0,-58 L 36,0 L -36,0 Z', fill: 'rgba(255,90,40,.25)', stroke: '#ff3b1f', 'stroke-width': 9, 'stroke-linejoin': 'round' }, g);
      mk('path', { d: 'M 0,-36 L 20,-8 L -20,-8 Z', fill: 'none', stroke: '#ffb02e', 'stroke-width': 4 }, g);
      mk('line', { x1: -30, y1: 2, x2: 30, y2: 2, stroke: '#888', 'stroke-width': 5 }, g);
      if (!RM) g.animate([{ transform: 'translate(' + x + 'px,' + (y - 40) + 'px)', opacity: 0 }, { transform: 'translate(' + x + 'px,' + y + 'px)', opacity: 1 }], { duration: 250, easing: 'ease-out' });
      return g;
    }
    function honk() {
      var tr = mk('g', {}, fxL);
      mk('rect', { x: 0, y: 440, width: 300, height: 90, rx: 22, fill: '#e3e6ea', stroke: '#1b1f2a', 'stroke-width': 5 }, tr);
      mk('rect', { x: 170, y: 396, width: 110, height: 60, rx: 14, fill: '#e3e6ea', stroke: '#1b1f2a', 'stroke-width': 5 }, tr);
      [60, 240].forEach(function (x) { mk('circle', { cx: x, cy: 532, r: 30, fill: '#1d1d20' }, tr); });
      mk('polygon', { points: '300,470 460,440 460,520', fill: '#fff3a0', opacity: 0.5 }, tr);
      F.tone(330, 0.5, 0.18, 'square'); F.tone(415, 0.5, 0.14, 'square');
      if (RM) { setTimeout(function () { tr.remove(); }, 900); }
      else { tr.animate([{ transform: 'translate(-400px,0)' }, { transform: 'translate(700px,0)', offset: 0.55 }, { transform: 'translate(1000px,-60px) rotate(-4deg)', offset: 0.75 }, { transform: 'translate(1800px,-40px)' }], { duration: 1100, easing: 'linear', fill: 'forwards' }); setTimeout(function () { tr.remove(); }, 1150); }
      word(800, 300, 'HONK!');
    }
    function finishEvent() {
      st.evDone = true;
      st.log.push({ cap: st.E.cap, miss: st.evMiss });
      var last = st.ev + 1 >= st.events.length;
      act.innerHTML = '<button class="btn primary" id="kitnext">' + (last ? 'See my results' : 'Next problem') + '</button>';
      var btn = box.querySelector('#kitnext');
      btn.onclick = function () { ui.stopTalk(); if (last) done(); else { st.ev++; act.innerHTML = ''; showEvent(); } };
      turn(last ? 'Tap See my results.' : 'Tap Next problem.', [btn]);
    }

    /* ---------- end ---------- */
    function done() {
      st.part = 3; act.innerHTML = '';
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:kit', pct); if (!st.mistakes) ui.confetti();
      svg.innerHTML = '';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#262b3b' }, svg);
      var h = mk('text', { x: 800, y: 110, 'text-anchor': 'middle', class: 'plbl' }, svg); h.textContent = st.mistakes ? 'Kit packed and used!' : 'Perfect run!';
      st.log.forEach(function (e, i) {
        var y = 190 + i * 104;
        mk('rect', { x: 200, y: y - 50, width: 1200, height: 90, rx: 16, fill: '#f7f2e6' }, svg);
        var t = mk('text', { x: 230, y: y + 8, class: 'kit-lbl', style: 'font-size:30px' }, svg); t.textContent = e.cap;
        var m = mk('text', { x: 1370, y: y + 8, 'text-anchor': 'end', class: 'kit-lbl', style: 'font-size:30px;fill:' + (e.miss ? '#b3121f' : '#1c7a46') }, svg); m.textContent = e.miss ? e.miss + ' mistake' + (e.miss > 1 ? 's' : '') : 'no mistakes';
      });
      var s = mk('text', { x: 800, y: 900, 'text-anchor': 'middle', class: 'kit-big', style: 'font-size:44px' }, svg); s.textContent = 'Total mistakes: ' + st.mistakes + '\u00a0\u00a0·\u00a0\u00a0Score: ' + pct + '%';
      say('<b>🎉 You packed the kit and handled ' + st.events.length + ' roadside problems!</b> Mistakes: ' + st.mistakes + '. Score: ' + pct + '%.' +
        '<div class="rightans"><b>What each kit item is for:</b> ' + RECAP + ' And on the roadside: hazard flashers on, and reflective triangles go on the shoulder behind the car, spread out. Walk along the shoulder, never into the lane. If it isn’t safe, stay in the car and call for help.</div>', 'good');
      act.innerHTML = '<button class="btn primary" id="kitagain">Do it again</button>';
      var b = box.querySelector('#kitagain'); b.onclick = reset;
      turn('Read your results, or tap Do it again.', [b]);
      stats.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span>';
    }

    reset();
  };
})();

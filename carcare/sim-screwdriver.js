/* asl.cool/carcare: Screwdriver match (2026-12-09).
   Three panels (door panel, taillight, engine cover) with screws: slotted, Phillips #1-#3, Torx T15-T30 and one
   Allen (hex) screw. A rack of drivers (her photos: img/tools/tool-flat.png, tool-phillips.png, tool-torx.png,
   tool-prybar.png; the Allen key is drawn). Drag a driver onto a screw: the wrong type or a too-small size cams out
   (the tip slips, sparks, and scratches the head); too big won't go in. The right one seats; then twist it by
   dragging in a circle: counter-clockwise to loosen, clockwise to tighten (righty tighty, lefty loosey).
   The last panel has a rusted bracket: a screwdriver used as a pry bar snaps. Course: flat = slotted, Phillips = cross,
   Torx = six-point star (Allen/hex is a plain hexagon, not a star); never use a screwdriver as a pry bar. */
(function () {
  window.CC = window.CC || {};
  CC.sims = CC.sims || {};
  CC.simList = CC.simList || [];
  CC.simList.push({ id: 'screwdriver', unit: 'tools', icon: '🪛', title: 'Screwdriver match', sub: 'Match the driver to the screw, then twist: righty tighty, lefty loosey.' });

  function css() {
    if (document.getElementById('screwdriver-css')) return;
    var s = document.createElement('style'); s.id = 'screwdriver-css';
    s.textContent =
      '.screwdriver-row{cursor:grab}.screwdriver-row:hover .screwdriver-rowbg{fill:#3a4156}' +
      '.screwdriver-rowbg{fill:#2f3548;transition:fill .15s}' +
      '.screwdriver-lbl{font:800 30px system-ui,sans-serif;fill:#fff}' +
      '.screwdriver-tag{font:800 26px system-ui,sans-serif;fill:#fff;stroke:#1c2030;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
      '.screwdriver-title{font:800 34px system-ui,sans-serif;fill:#1c2030}' +
      '.screwdriver-ghost{pointer-events:none;filter:drop-shadow(8px 16px 8px rgba(0,0,0,.4))}' +
      '.screwdriver-ring{fill:rgba(255,225,77,.12);stroke:#ffcf33;stroke-width:6;stroke-dasharray:16 12;opacity:0;transition:opacity .2s}' +
      '.screwdriver-row.sel .screwdriver-rowbg{fill:#5a4a10;stroke:#ffcf33;stroke-width:6}.screwdriver-row.sel image,.screwdriver-row.sel > g{transform:translateY(-6px)}' +
      '.screwdriver-pad{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px}.screwdriver-pad:empty{display:none}' +
      '.screwdriver-pad button{min-width:64px;min-height:52px;font:800 20px system-ui,sans-serif;padding:10px 18px;border-radius:12px;border:3px solid var(--line);background:var(--card2);color:var(--ink);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}' +
      '.sim.dragging .screwdriver-ring,.sim.picking .screwdriver-ring{opacity:.7}.screwdriver-ring.near{opacity:1!important;fill:rgba(255,225,77,.3)}' +
      '.screwdriver-twist{fill:none;stroke:#ffcf33;stroke-width:8;stroke-dasharray:18 14;animation:screwdriverdash 1s linear infinite}@keyframes screwdriverdash{to{stroke-dashoffset:-64}}' +
      '.screwdriver-pop{font:900 58px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:8px;paint-order:stroke;pointer-events:none}' +
      '.screwdriver-pop.good{fill:#7dffa8;stroke:#0d4a22}' +
      '@media (prefers-reduced-motion:reduce){.screwdriver-twist{animation:none}}';
    document.head.appendChild(s);
  }

  var DRV = [
    { id: 'fS', type: 'slot', size: 1, label: 'Flat S', img: 'flat', name: 'small flat screwdriver' },
    { id: 'fL', type: 'slot', size: 2, label: 'Flat L', img: 'flat', name: 'large flat screwdriver' },
    { id: 'p1', type: 'ph', size: 1, label: '#1', img: 'phillips', name: '#1 Phillips' },
    { id: 'p2', type: 'ph', size: 2, label: '#2', img: 'phillips', name: '#2 Phillips' },
    { id: 'p3', type: 'ph', size: 3, label: '#3', img: 'phillips', name: '#3 Phillips' },
    { id: 't15', type: 'torx', size: 15, label: 'T15', img: 'torx', name: 'T15 Torx' },
    { id: 't20', type: 'torx', size: 20, label: 'T20', img: 'torx', name: 'T20 Torx' },
    { id: 't25', type: 'torx', size: 25, label: 'T25', img: 'torx', name: 'T25 Torx' },
    { id: 't30', type: 'torx', size: 30, label: 'T30', img: 'torx', name: 'T30 Torx' },
    { id: 'hex', type: 'hex', size: 5, label: '5 mm', img: '', name: '5 mm Allen (hex) key' },
    { id: 'pry', type: 'pry', size: 0, label: 'Pry bar', img: 'prybar', name: 'pry bar' }
  ];
  var IMGH = { flat: 128, phillips: 144, torx: 155, prybar: 95 };
  var TYPE = { slot: 'slotted (flat)', ph: 'Phillips (cross)', torx: 'Torx (star)', hex: 'Allen (hex)' };
  var POS = [[270, 330], [720, 330], [270, 740], [720, 740]];

  CC.sims.screwdriver = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var st = null;

    box.innerHTML = '<div class="simbar"><div class="simstep screwdriver-step"></div><div class="simstats screwdriver-stats"></div></div>' +
      '<div class="simwrap"><svg class="sim screwdriver-svg" viewBox="0 0 1600 1000" aria-label="A panel with screws and a rack of screwdrivers"></svg></div>' +
      '<div class="screwdriver-pad" role="group" aria-label="Turn buttons"></div><div class="simfb screwdriver-fb"></div><div class="actions screwdriver-act"></div>';
    var padEl = box.querySelector('.screwdriver-pad');
    var svg = box.querySelector('.screwdriver-svg'), stepEl = box.querySelector('.screwdriver-step'), fb = box.querySelector('.screwdriver-fb'), act = box.querySelector('.screwdriver-act'), stats = box.querySelector('.screwdriver-stats');

    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read'); }
    function setStep(msg) { stepEl.innerHTML = '<b>' + ui.esc(msg) + '</b> ' + ui.sayBtn(msg); }
    /* glow only what to touch now */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    function pickStep() {
      var left = st.panels[st.p].screws.filter(function (x) { return !x.done; });
      var onlyPry = left.length && left.every(function (x) { return x.type === 'pry'; });
      setStep(onlyPry ? 'Separate the rusted bracket: drag (or tap) the right tool, then the bracket.' : 'Drag (or tap) the driver that fits, then a screw.');
      nextOn([].slice.call(st.rack.querySelectorAll('.screwdriver-row')));
    }
    function showStats() { stats.innerHTML = '<span>Panel ' + Math.min(st.p + 1, 3) + ' of 3</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function pop(x, y, txt, good) {
      var t = mk('text', { x: x, y: y, 'text-anchor': 'middle', class: 'screwdriver-pop' + (good ? ' good' : '') }, st.fx); t.textContent = txt;
      if (!RM) t.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'translateY(0)', offset: 0.25 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' });
      setTimeout(function () { t.remove(); }, 1500);
    }
    function sname(s) { return s.type === 'slot' ? (s.size === 1 ? 'small slotted' : 'large slotted') : s.type === 'ph' ? '#' + s.size + ' Phillips' : s.type === 'torx' ? 'T' + s.size + ' Torx' : '5 mm Allen (hex)'; }
    function rightDrv(s) { return DRV.filter(function (d) { return d.type === s.type && d.size === s.size; })[0]; }

    /* ---------- recess shapes (screw heads and driver tips) ---------- */
    function star(cx, cy, R) {
      var p = []; for (var i = 0; i < 12; i++) { var a = -Math.PI / 2 + i * Math.PI / 6, r = i % 2 ? R * 0.7 : R; p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } return p.join(' ');
    }
    function hexP(cx, cy, R) { var p = []; for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; p.push((cx + R * Math.cos(a)).toFixed(1) + ',' + (cy + R * Math.sin(a)).toFixed(1)); } return p.join(' '); }
    function cross(cx, cy, L, w) { return 'M' + (cx - L) + ',' + (cy - w) + ' h' + (L - w) + ' v' + (w - L) + ' h' + (2 * w) + ' v' + (L - w) + ' h' + (L - w) + ' v' + (2 * w) + ' h' + (w - L) + ' v' + (L - w) + ' h' + (-2 * w) + ' v' + (w - L) + ' h' + (w - L) + ' z'; }
    function headR(s) { return s.type === 'slot' ? (s.size === 1 ? 56 : 72) : s.type === 'ph' ? [0, 48, 62, 78][s.size] : s.type === 'torx' ? s.size * 2.4 + 18 : 60; }
    function recess(g, s, cx, cy, fill) {
      if (s.type === 'slot') { var w = s.size === 1 ? 9 : 15, L = headR(s) * 0.86; return mk('rect', { x: cx - L, y: cy - w / 2, width: 2 * L, height: w, rx: 2, fill: fill }, g); }
      if (s.type === 'ph') { var Lp = [0, 21, 30, 40][s.size]; return mk('path', { d: cross(cx, cy, Lp, Lp * 0.2), fill: fill }, g); }
      if (s.type === 'torx') { return mk('polygon', { points: star(cx, cy, s.size * 0.9 + 6), fill: fill }, g); }
      return mk('polygon', { points: hexP(cx, cy, 22), fill: fill }, g);
    }

    /* ---------- panels ---------- */
    function rPh() { return { type: 'ph', size: pick([1, 2, 3]) }; }
    function rTx(not) { return { type: 'torx', size: pick([15, 20, 25, 30].filter(function (x) { return x !== not; })) }; }
    function rSl() { return { type: 'slot', size: pick([1, 2]) }; }
    function makePanels() {
      var t1 = rTx(), t2 = rTx(t1.size);
      var p1 = shuffle([rPh(), rSl(), rTx(), { type: 'ph', size: 2 }]);
      var p2 = shuffle([t1, t2, rPh(), { type: 'hex', size: 5 }]);
      var p3 = shuffle([rSl(), rTx(), { type: 'ph', size: 3 }]).concat([{ type: 'pry' }]);
      p1[Math.floor(Math.random() * 4)].dir = 'in';
      [p1, p2, p3].forEach(function (p) { p.forEach(function (s) { if (!s.dir) s.dir = 'out'; }); });
      return [
        { name: 'Door panel', color: '#cdbb9e', edge: '#8a7556', screws: p1 },
        { name: 'Taillight', color: '#8e1418', edge: '#4a0a0c', screws: p2 },
        { name: 'Engine cover', color: '#5a6170', edge: '#30343e', screws: p3 }
      ];
    }
    function reset() { ui.stopTalk(); st = { p: 0, mistakes: 0, panels: makePanels(), log: [] }; startPanel(); }
    function startPanel() {
      var P = st.panels[st.p];
      st.phase = 'pick'; st.busy = false; st.active = null; st.sel = null; padEl.innerHTML = ''; svg.classList.remove('picking');
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="screwdriverhead" cx=".4" cy=".35"><stop offset="0" stop-color="#f3f5f8"/><stop offset=".6" stop-color="#c3c8d1"/><stop offset="1" stop-color="#868c98"/></radialGradient>' +
        '<radialGradient id="screwdriverhole"><stop offset=".6" stop-color="#15171c"/><stop offset="1" stop-color="#3a3f4b"/></radialGradient>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#d9d4cc' }, svg);
      mk('rect', { x: 30, y: 30, width: 950, height: 940, rx: 46, fill: P.color, stroke: P.edge, 'stroke-width': 10 }, svg);
      if (st.p === 1) mk('rect', { x: 80, y: 80, width: 850, height: 840, rx: 36, fill: '#b3191f', opacity: 0.5 }, svg);
      mk('text', { x: 505, y: 100, 'text-anchor': 'middle', class: 'screwdriver-title', style: st.p ? 'fill:#fff' : '' }, svg).textContent = P.name.toUpperCase();
      st.panelG = mk('g', {}, svg);
      mk('rect', { x: 1010, y: 30, width: 570, height: 940, rx: 24, fill: '#232838' }, svg);
      mk('text', { x: 1295, y: 72, 'text-anchor': 'middle', class: 'screwdriver-tag' }, svg).textContent = 'DRIVER RACK';
      st.rack = mk('g', {}, svg); st.fx = mk('g', {}, svg);
      P.screws.forEach(function (s, i) { s.x = POS[i][0]; s.y = POS[i][1]; s.done = false; s.strip = 0; drawScrew(s); });
      drawRack();
      fb.innerHTML = ''; act.innerHTML = ''; showStats();
      pickStep();
    }
    function drawScrew(s) {
      if (s.g) s.g.remove();
      var g = s.g = mk('g', {}, st.panelG);
      if (s.type === 'pry') {
        s.pg = mk('g', {}, g);
        mk('rect', { x: s.x - 150, y: s.y - 30, width: 300, height: 150, rx: 12, fill: '#6d7482', stroke: '#30343e', 'stroke-width': 5 }, s.pg);
        s.top = mk('g', {}, g);
        mk('rect', { x: s.x - 130, y: s.y - 120, width: 260, height: 96, rx: 10, fill: '#8a5a34', stroke: '#3d2a18', 'stroke-width': 5 }, s.top);
        for (var i = 0; i < 9; i++) mk('circle', { cx: s.x - 110 + i * 27, cy: s.y - 28 + (i % 2) * 6, r: 6, fill: '#a0522d', opacity: 0.8 }, s.top);
        mk('line', { x1: s.x - 130, y1: s.y - 26, x2: s.x + 130, y2: s.y - 26, stroke: '#1c1c1c', 'stroke-width': 4 }, g);
        mk('text', { x: s.x, y: s.y + 160, 'text-anchor': 'middle', class: 'screwdriver-tag' }, g).textContent = 'Rusted bracket: separate it';
        s.ring = mk('rect', { x: s.x - 170, y: s.y - 140, width: 340, height: 280, rx: 24, class: 'screwdriver-ring' }, g);
        return;
      }
      var R = headR(s);
      s.ring = mk('circle', { cx: s.x, cy: s.y, r: R + 40, class: 'screwdriver-ring' }, g);
      mk('circle', { cx: s.x, cy: s.y, r: R + 6, fill: 'url(#screwdriverhole)' }, g);
      s.head = mk('g', {}, g);
      s.shadow = mk('circle', { cx: s.x + 6, cy: s.y + 10, r: R, fill: '#000', opacity: s.dir === 'in' ? 0.35 : 0.15 }, s.head);
      s.cap = mk('g', {}, s.head);
      mk('circle', { cx: s.x, cy: s.y, r: R, fill: 'url(#screwdriverhead)', stroke: '#5c6270', 'stroke-width': 4 }, s.cap);
      s.rec = mk('g', {}, s.cap); recess(s.rec, s, s.x, s.y, '#23262e');
      s.scr = mk('g', {}, s.cap);
      if (s.dir === 'in') s.cap.setAttribute('transform', 'translate(-6,-10) scale(1)');
      mk('text', { x: s.x, y: s.y + R + 74, 'text-anchor': 'middle', class: 'screwdriver-tag' }, g).textContent = s.dir === 'in' ? 'TIGHTEN (it’s loose)' : 'REMOVE';
    }
    function drawRack() {
      var g = st.rack; g.innerHTML = '';
      DRV.forEach(function (d, i) {
        var y = 96 + i * 79, row = mk('g', { class: 'screwdriver-row', tabindex: 0, role: 'button', 'aria-label': d.name }, g);
        mk('rect', { x: 1026, y: y, width: 538, height: 72, rx: 12, class: 'screwdriver-rowbg' }, row);
        mk('circle', { cx: 1066, cy: y + 36, r: 29, fill: '#e3e7ee', stroke: '#868c98', 'stroke-width': 3 }, row);
        tipIcon(row, d, 1066, y + 36);
        drawDriver(row, d, 1108, y + 36, 330);
        mk('text', { x: 1552, y: y + 47, 'text-anchor': 'end', class: 'screwdriver-lbl', style: d.id === 'pry' ? 'font-size:24px' : '' }, row).textContent = d.id === 'pry' ? 'Pry bar' : d.label;
        dragDriver(row, d);
        row.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault();
          if (st.phase !== 'pick' || st.busy) return;
          var next = st.panels[st.p].screws.filter(function (s) { return !s.done; })[0]; if (next) judge(d, next);
        });
      });
    }
    function tipIcon(g, d, cx, cy) {
      if (d.type === 'slot') mk('rect', { x: cx - 18, y: cy - (d.size === 1 ? 3 : 5), width: 36, height: d.size === 1 ? 6 : 10, fill: '#23262e' }, g);
      else if (d.type === 'ph') { var L = [0, 9, 13, 18][d.size]; mk('path', { d: cross(cx, cy, L, L * 0.22), fill: '#23262e' }, g); }
      else if (d.type === 'torx') mk('polygon', { points: star(cx, cy, d.size * 0.42 + 6), fill: '#23262e' }, g);
      else if (d.type === 'hex') mk('polygon', { points: hexP(cx, cy, 12), fill: '#23262e' }, g);
      else mk('path', { d: 'M' + (cx - 18) + ',' + (cy + 10) + ' L' + (cx + 18) + ',' + (cy - 2) + ' L' + (cx + 18) + ',' + (cy + 10) + ' z', fill: '#23262e' }, g);
    }
    function drawDriver(g, d, x, cy, w) { /* tip at (x, cy), handle to the right */
      if (d.img) {
        var h = w * IMGH[d.img] / 640;
        return mk('image', { href: 'img/tools/tool-' + d.img + '.png', x: x, y: cy - h / 2, width: w, height: h }, g);
      }
      var k = mk('g', {}, g); /* Allen key: an L of hex bar */
      mk('path', { d: 'M' + x + ',' + cy + ' H' + (x + w * 0.78) + ' q24,0 24,-24 V' + (cy - 46), stroke: '#2b2f38', 'stroke-width': 16, fill: 'none', 'stroke-linecap': 'square' }, k);
      mk('path', { d: 'M' + x + ',' + (cy - 3) + ' H' + (x + w * 0.78) + ' q20,0 20,-20 V' + (cy - 46), stroke: '#6a707c', 'stroke-width': 4, fill: 'none' }, k);
      return k;
    }

    /* ---------- dragging a driver ---------- */
    function nearScrew(x, y) {
      var best = null, bd = 150;
      st.panels[st.p].screws.forEach(function (s) { if (s.done) return; var dd = Math.hypot(s.x - x, s.y - y); if (dd < bd) { bd = dd; best = s; } });
      return best;
    }
    /* tap a driver to pick it up, then tap a screw (same as dragging it there) */
    function unsel() { if (st && st.sel) { st.sel.row.classList.remove('sel'); st.sel = null; } svg.classList.remove('picking'); }
    function selDriver(row, d) {
      if (st.sel && st.sel.d === d) { unsel(); return pickStep(); }
      unsel(); st.sel = { row: row, d: d }; row.classList.add('sel'); svg.classList.add('picking');
      setStep('Now tap the screw for the ' + d.name + '. (Tap it again to put it back.)');
      nextOn([row].concat(st.panels[st.p].screws.filter(function (s) { return !s.done && s.ring; }).map(function (s) { return s.ring; })));
    }
    svg.addEventListener('click', function (ev) {
      if (!st || !st.sel || st.phase !== 'pick' || st.busy || st.rack.contains(ev.target)) return;
      var p = toSvg(ev), n = nearScrew(p.x, p.y); if (!n) return;
      var d = st.sel.d; unsel(); pickStep(); judge(d, n);
    });
    document.addEventListener('keydown', function escSel(e) {
      if (!document.body.contains(svg)) return document.removeEventListener('keydown', escSel);
      if (e.key === 'Escape' && st && st.sel) { unsel(); pickStep(); }
    });
    function dragDriver(row, d) {
      var ghost = null, pos = null, p0 = null, moved = 0;
      row.addEventListener('pointerdown', function (ev) {
        if (!st || st.phase !== 'pick' || st.busy) return;
        ev.preventDefault(); F.audio();
        pos = toSvg(ev); p0 = pos; moved = 0; ghost = mk('g', { class: 'screwdriver-ghost' }, st.fx);
        drawDriver(ghost, d, 0, 0, 400); move();
        row.setPointerCapture(ev.pointerId); svg.classList.add('dragging');
      });
      function move() { ghost.setAttribute('transform', 'translate(' + pos.x + ',' + pos.y + ') rotate(-28)'); var n = nearScrew(pos.x, pos.y); st.panels[st.p].screws.forEach(function (s) { if (s.ring) s.ring.classList.toggle('near', s === n); }); }
      row.addEventListener('pointermove', function (ev) { if (!ghost) return; pos = toSvg(ev); moved = Math.max(moved, Math.hypot(pos.x - p0.x, pos.y - p0.y)); move(); });
      function up(ev) {
        if (!ghost) return; svg.classList.remove('dragging');
        st.panels[st.p].screws.forEach(function (s) { if (s.ring) s.ring.classList.remove('near'); });
        var n = nearScrew(pos.x, pos.y), g = ghost; ghost = null;
        if (moved < 12) { g.remove(); if (ev.type === 'pointerup') selDriver(row, d); return; }
        unsel();
        if (!n) return g.remove();
        g.remove(); judge(d, n);
      }
      row.addEventListener('pointerup', up); row.addEventListener('pointercancel', up);
    }

    /* ---------- judging ---------- */
    function mistake(t) { st.mistakes++; st.log.push(t); showStats(); }
    function tool(d, s, rot) { var g = mk('g', { class: 'screwdriver-ghost' }, st.fx); drawDriver(g, d, 0, 0, 400); g.setAttribute('transform', 'translate(' + s.x + ',' + s.y + ') rotate(' + (rot || -28) + ')'); return g; }
    function scratch(s) {
      var R = headR(s);
      for (var i = 0; i < 5; i++) {
        var a = rnd(0, Math.PI * 2), r1 = rnd(6, R * 0.5);
        mk('line', { x1: s.x + Math.cos(a) * r1, y1: s.y + Math.sin(a) * r1, x2: s.x + Math.cos(a + rnd(-0.4, 0.4)) * R * 0.9, y2: s.y + Math.sin(a + rnd(-0.4, 0.4)) * R * 0.9, stroke: '#f6f8fb', 'stroke-width': rnd(2, 4), opacity: 0.85, 'stroke-linecap': 'round' }, s.scr);
      }
      s.strip++;
      if (s.strip >= 1) { var ch = mk('g', { opacity: 0.9 }, s.scr); recess(ch, s, s.x, s.y, 'none').setAttribute('stroke', '#9aa0ad'); ch.lastChild && ch.lastChild.setAttribute('stroke-width', 6 + s.strip * 3); }
    }
    function camOut(d, s, done) {
      var g = tool(d, s, -28);
      var w = 0, iv = setInterval(function () {
        w++; g.setAttribute('transform', 'translate(' + (s.x + (w % 2 ? 6 : -6)) + ',' + (s.y + (w % 2 ? -4 : 4)) + ') rotate(' + (-28 + (w % 2 ? 5 : -5)) + ')');
        if (w % 2) F.noise(0.04, 0.25, 6000);
        if (w > 6) {
          clearInterval(iv); F.sparks(st.fx, s.x, s.y, 12); scratch(s); pop(s.x, s.y - headR(s) - 40, 'CAM-OUT!');
          if (!RM) g.animate([{ transform: 'translate(' + s.x + 'px,' + s.y + 'px) rotate(-28deg)' }, { transform: 'translate(' + (s.x + 140) + 'px,' + (s.y - 90) + 'px) rotate(-60deg)', opacity: 0 }], { duration: 500, easing: 'ease-out', fill: 'forwards' });
          setTimeout(function () { g.remove(); done(); }, RM ? 300 : 900);
        }
      }, RM ? 10 : 100);
    }
    function bounce(d, s, done) {
      var g = tool(d, s, -28); F.tone(300, 0.08, 0.2, 'square');
      if (!RM) g.animate([{ transform: 'translate(' + s.x + 'px,' + (s.y - 30) + 'px) rotate(-28deg)' }, { transform: 'translate(' + s.x + 'px,' + s.y + 'px) rotate(-28deg)', offset: 0.3 }, { transform: 'translate(' + (s.x + 20) + 'px,' + (s.y - 110) + 'px) rotate(-36deg)', opacity: 0 }], { duration: 800, fill: 'forwards' });
      pop(s.x, s.y - headR(s) - 40, 'WON’T GO IN');
      setTimeout(function () { g.remove(); done(); }, 850);
    }
    function snap(d, s, done) {
      var g = tool(d, s, -28);
      var tip = mk('rect', { x: s.x - 6, y: s.y - 30, width: 46, height: 10, fill: '#c5cad3', stroke: '#565c68', 'stroke-width': 2 }, st.fx);
      if (!RM) g.animate([{ transform: 'translate(' + s.x + 'px,' + (s.y - 26) + 'px) rotate(-28deg)' }, { transform: 'translate(' + s.x + 'px,' + (s.y - 26) + 'px) rotate(-12deg)', offset: 0.6 }, { transform: 'translate(' + (s.x + 30) + 'px,' + (s.y - 60) + 'px) rotate(-50deg)' }], { duration: 900, fill: 'forwards' });
      setTimeout(function () {
        F.tone(1400, 0.08, 0.2, 'square'); F.noise(0.15, 0.45, 7000); F.sparks(st.fx, s.x, s.y - 26, 10); pop(s.x, s.y - 170, 'SNAP!');
        if (!RM) tip.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(-300px,-260px) rotate(-900deg)', opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
        var wrap = svg.closest('.simwrap'); if (wrap && !RM) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
      }, 520);
      setTimeout(function () { g.remove(); tip.remove(); done(); }, 1700);
    }
    function why(d, s) {
      if (d.type === 'slot' && s.type === 'ph') return 'A flat blade only touches two arms of the cross. It slips out and strips the screw.';
      if (d.type === 'slot' && s.type === 'torx') return 'A flat blade only touches two points of the star. It slips out and strips the screw.';
      if (d.type === 'slot' && s.type === 'hex') return 'A flat blade spins in a hex hole and chews up its edges.';
      if (d.type === 'ph' && s.type === 'torx') return 'A Phillips tip only touches the star in a few spots. It cams out (slips up and out) and strips the head.';
      if (d.type === 'torx' && s.type === 'ph') return 'A star tip doesn’t match a cross. It slips and strips the screw.';
      if (s.type === 'slot') return 'A ' + (d.type === 'ph' ? 'cross' : d.type === 'torx' ? 'star' : 'hex') + ' tip wobbles in a straight slot and slips out.';
      if (d.type === 'torx' && s.type === 'hex') return 'Torx is a six-point STAR. Allen (hex) is a plain six-sided hexagon. They look close, but a star tip only touches the hex at its points and strips it.';
      if (d.type === 'hex' && s.type === 'torx') return 'Allen (hex) is a plain hexagon. Torx is a six-point star. The hex key spins in the star and strips it.';
      if (d.type === 'hex') return 'An Allen key only fits a hex hole.';
      if (d.type === 'ph' && s.type === 'hex') return 'A cross tip doesn’t fit a hex hole. It spins and chews the edges.';
      return 'The tip has to match the shape of the screw.';
    }
    function judge(d, s) {
      st.busy = true;
      function free() { st.busy = false; }
      if (s.type === 'pry') {
        if (d.type === 'pry') return pryOpen(d, s);
        mistake('Used a ' + d.name + ' as a pry bar');
        if (d.type === 'hex') { bounce(d, s, free); return say('<b>✗ An Allen key can’t pry.</b> It’s too short and bends. <div class="rightans">Use the <b>pry bar</b>: it’s made for leverage.</div>', 'An Allen key can’t pry. Use the pry bar: it’s made for leverage.', 'bad'); }
        snap(d, s, free);
        return say('<b>✗ SNAP! Never use a screwdriver as a pry bar.</b> Screwdriver tips are hard and brittle. Pry hard and the tip snaps off and can fly into your face or eyes. A bent screwdriver won’t fit screws anymore, either. (A flat screwdriver can <i>gently</i> pop a small plastic clip, but that’s it.) <div class="rightans">Use the <b>pry bar</b> at the bottom of the rack. It’s made for leverage.</div>',
          'Snap! Never use a screwdriver as a pry bar. The tip can snap off and fly into your face or eyes. A flat screwdriver can gently pop a small plastic clip, but that’s it. Use the pry bar.', 'bad');
      }
      if (d.type === 'pry') {
        mistake('Tried a pry bar on a screw'); bounce(d, s, free);
        return say('<b>✗ A pry bar isn’t for screws.</b> It’s for leverage, to move or separate parts. <div class="rightans">This is a ' + sname(s) + ' screw. Use the ' + rightDrv(s).name + '.</div>', 'A pry bar isn’t for screws. This is a ' + sname(s) + ' screw. Use the ' + rightDrv(s).name + '.', 'bad');
      }
      var R = rightDrv(s);
      if (d.type !== s.type) {
        mistake(d.name + ' on a ' + sname(s) + ' screw'); camOut(d, s, free);
        var w = why(d, s);
        return say('<b>✗ Wrong tip: that’s a ' + TYPE[s.type] + ' screw.</b> ' + ui.esc(w) + ' <div class="rightans">Use the <b>' + R.name + '</b>. Match the tip shape: flat = slot, Phillips = cross, Torx = star, Allen = hex.</div>',
          'Wrong tip. That’s a ' + TYPE[s.type] + ' screw. ' + w + ' Use the ' + R.name + '.', 'bad');
      }
      if (d.size > s.size) {
        mistake(d.name + ' on a ' + sname(s) + ' screw (too big)'); bounce(d, s, free);
        return say('<b>✗ Right shape, too big.</b> The ' + d.name + ' tip won’t fit down into the ' + sname(s) + ' screw. <div class="rightans">Try a smaller one. The right size: the ' + R.name + '.</div>',
          'Right shape, too big. The tip won’t fit into the screw. Try a smaller one: the ' + R.name + '.', 'bad');
      }
      if (d.size < s.size) {
        mistake(d.name + ' on a ' + sname(s) + ' screw (too small)'); camOut(d, s, free);
        return say('<b>✗ Right shape, too small.</b> The ' + d.name + ' tip wobbles in the ' + sname(s) + ' screw. When you turn, it cams out (slips up and out) and strips the head. <div class="rightans">The tip should fill the screw snugly. Use the <b>' + R.name + '</b>.</div>',
          'Right shape, too small. The tip wobbles, cams out and strips the head. Use the ' + R.name + '.', 'bad');
      }
      seat(d, s);
    }
    function pryOpen(d, s) {
      var g = tool(d, s, -16); sfx.click();
      setTimeout(function () {
        F.noise(0.3, 0.35, 1500);
        if (!RM) s.top.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(40px,-130px) rotate(-12deg)' }], { duration: 600, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'forwards' });
        else s.top.setAttribute('transform', 'translate(40,-130) rotate(-12)');
        pop(s.x, s.y - 200, 'POP!', true);
      }, 400);
      setTimeout(function () { g.remove(); s.done = true; st.busy = false; s.ring.remove(); after('<b>✓ The pry bar popped it apart.</b> A pry bar is made for leverage, so nothing snaps.', 'The pry bar popped it apart. A pry bar is made for leverage, so nothing snaps.'); }, 1300);
    }
    function seat(d, s) {
      sfx.clip(); st.busy = false; st.active = s; st.drv = d; st.angle = 0; st.back = 0; st.wrongDir = false; st.phase = 'twist';
      var R = headR(s);
      st.twistG = mk('g', {}, st.fx);
      mk('circle', { cx: s.x, cy: s.y, r: R + 70, class: 'screwdriver-twist' }, st.twistG);
      var ccw = s.dir === 'out';
      var ax = s.x + (ccw ? 1 : -1) * (R + 70) * Math.cos(-Math.PI / 4), ay = s.y + (R + 70) * Math.sin(-Math.PI / 4);
      mk('path', { d: ccw ? 'M' + (ax - 26) + ',' + (ay - 26) + ' l 34,-6 l -10,34 z' : 'M' + (ax + 26) + ',' + (ay - 26) + ' l -34,-6 l 10,34 z', fill: '#ffcf33' }, st.twistG);
      /* the handle, seen from the end */
      st.handle = mk('g', { class: 'screwdriver-ghost' }, st.twistG);
      var col = d.img === 'phillips' ? '#c8262d' : d.img === 'torx' || d.img === 'flat' ? '#f2c230' : '#2b2f38';
      mk('circle', { cx: s.x, cy: s.y, r: R * 0.95, fill: '#1c1d22', opacity: 0.92 }, st.handle);
      mk('circle', { cx: s.x, cy: s.y, r: R * 0.78, fill: col, opacity: 0.95 }, st.handle);
      for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; mk('line', { x1: s.x + Math.cos(a) * R * 0.4, y1: s.y + Math.sin(a) * R * 0.4, x2: s.x + Math.cos(a) * R * 0.9, y2: s.y + Math.sin(a) * R * 0.9, stroke: '#1c1d22', 'stroke-width': 7 }, st.handle); }
      mk('circle', { cx: s.x + R * 0.55, cy: s.y, r: 10, fill: '#fff' }, st.handle);
      pop(s.x, s.y - R - 50, 'FITS!', true);
      var push = d.type === 'ph' ? ' Push in while you turn so it doesn’t slip out.' : '';
      var dirTxt = ccw ? 'counter-clockwise (lefty loosey) to take it out' : 'clockwise (righty tighty) to tighten it';
      setStep(ccw ? 'Drag in a circle around the screw COUNTER-CLOCKWISE (or hold ↺).' : 'Drag in a circle around the screw CLOCKWISE (or hold ↻).'); nextOn([st.handle]);
      twistPad();
      say('<b>✓ The ' + d.name + ' fits snugly.</b>' + ui.esc(push) + ' <div class="rightans">Now drag in a circle around the screw, ' + dirTxt + '.</div>', 'The ' + d.name + ' fits snugly.' + push + ' Now drag in a circle around the screw, ' + dirTxt + '.', 'good');
    }
    /* ↺ / ↻ buttons: tap for a short turn, hold to keep turning */
    function twistPad() {
      padEl.innerHTML = '';
      [['↺ Counter-clockwise', 'Turn counter-clockwise', -30], ['↻ Clockwise', 'Turn clockwise', 30]].forEach(function (b) {
        var e = document.createElement('button'); e.type = 'button'; e.textContent = b[0]; e.setAttribute('aria-label', b[1]); padEl.appendChild(e);
        var t = null;
        function go() { if (st && st.phase === 'twist') twist(b[2]); }
        function stop() { clearTimeout(t); clearInterval(t); t = null; }
        e.addEventListener('pointerdown', function (ev) { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) {} F.audio(); stop(); go(); t = setTimeout(function () { t = setInterval(go, 110); }, 350); });
        e.addEventListener('pointerup', stop); e.addEventListener('pointercancel', stop); e.addEventListener('lostpointercapture', stop);
        e.addEventListener('contextmenu', function (x) { x.preventDefault(); });
        e.addEventListener('click', function (ev) { if (ev.detail === 0) { F.audio(); go(); } });
      });
    }
    var last = null;
    svg.addEventListener('pointerdown', function (ev) {
      if (!st || st.phase !== 'twist') return;
      ev.preventDefault(); F.audio(); svg.setPointerCapture(ev.pointerId);
      var p = toSvg(ev), s = st.active; last = Math.atan2(p.y - s.y, p.x - s.x);
    });
    svg.addEventListener('pointermove', function (ev) {
      if (last === null || !st || st.phase !== 'twist') return;
      var p = toSvg(ev), s = st.active, a = Math.atan2(p.y - s.y, p.x - s.x), d = a - last;
      if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
      last = a; twist(d * 180 / Math.PI);
    });
    function upTwist() { last = null; }
    svg.addEventListener('pointerup', upTwist); svg.addEventListener('pointercancel', upTwist);

    function twist(deg) {
      var s = st.active, want = s.dir === 'out' ? -1 : 1;
      if (deg * want < 0) { /* wrong way */
        st.back = (st.back || 0) + Math.abs(deg);
        if (st.back > 40 && !st.wrongDir) {
          st.wrongDir = true; mistake('Turned a screw the wrong way');
          F.tone(220, 0.12, 0.2, 'square');
          say(want < 0 ? '<b>✗ That way tightens it.</b> Clockwise = tighter, and this screw is coming OUT. <div class="rightans">Righty tighty, lefty loosey: turn it <b>counter-clockwise</b>.</div>' : '<b>✗ That way loosens it.</b> Counter-clockwise = looser, and this screw is going IN. <div class="rightans">Righty tighty, lefty loosey: turn it <b>clockwise</b>.</div>',
            want < 0 ? 'That way tightens it. Righty tighty, lefty loosey: turn it counter-clockwise.' : 'That way loosens it. Righty tighty, lefty loosey: turn it clockwise.', 'bad');
        }
        return;
      }
      st.angle += Math.abs(deg);
      var k = Math.min(1, st.angle / 540);
      var rot = want * st.angle;
      st.handle.setAttribute('transform', 'rotate(' + rot.toFixed(1) + ' ' + s.x + ' ' + s.y + ')');
      s.rec.setAttribute('transform', 'rotate(' + rot.toFixed(1) + ' ' + s.x + ' ' + s.y + ')');
      var lift = s.dir === 'out' ? k : 1 - k, sc = 1 + 0.12 * lift;
      s.cap.setAttribute('transform', 'translate(' + (-6 * lift) + ',' + (-10 * lift) + ') translate(' + s.x + ',' + s.y + ') scale(' + sc + ') translate(' + (-s.x) + ',' + (-s.y) + ')');
      s.shadow.setAttribute('opacity', 0.15 + 0.25 * lift);
      if (Math.floor(st.angle / 90) > Math.floor((st.angle - Math.abs(deg)) / 90)) F.noise(0.03, 0.15, 3000);
      if (st.angle >= 540) finishScrew();
    }
    function finishScrew() {
      var s = st.active, d = st.drv;
      st.phase = 'pick'; st.active = null; st.back = 0; s.done = true; padEl.innerHTML = '';
      st.twistG.remove(); s.ring.remove();
      if (s.dir === 'out') {
        sfx.clip();
        if (!RM) s.head.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(30px,-140px)', opacity: 0 }], { duration: 600, easing: 'ease-in', fill: 'forwards' });
        else s.head.setAttribute('opacity', 0);
        pop(s.x, s.y - headR(s) - 40, 'OUT!', true);
        after('<b>✓ Screw out.</b> Counter-clockwise loosens: lefty loosey. Put screws in a tray so you don’t lose them.', 'Screw out. Counter-clockwise loosens: lefty loosey.');
      } else {
        F.tone(500, 0.1, 0.15, 'square'); pop(s.x, s.y - headR(s) - 40, 'SNUG!', true);
        after('<b>✓ Snug.</b> Clockwise tightens: righty tighty. Stop when it’s snug. Cranking harder strips the screw or cracks the plastic.', 'Snug. Clockwise tightens: righty tighty. Stop when it’s snug, or you can strip it or crack the plastic.');
      }
    }
    function after(html, text) {
      var P = st.panels[st.p], left = P.screws.filter(function (s) { return !s.done; }).length;
      say(html + (left ? ' <div class="rightans">' + left + ' to go on this panel.</div>' : ''), text + (left ? ' ' + left + ' to go.' : ''), 'good');
      if (left) { pickStep(); return; }
      var last = st.p === 2;
      act.innerHTML = '<button class="btn primary screwdriver-next" type="button">' + (last ? 'See my results' : 'Next panel →') + '</button>';
      setStep(last ? 'Tap See my results, below the picture.' : 'Tap Next panel, below the picture.'); nextOn([act.querySelector('.screwdriver-next')]);
      act.querySelector('.screwdriver-next').onclick = function () { ui.stopTalk(); st.p++; if (st.p > 2) done(); else startPanel(); };
    }
    function done() {
      st.phase = 'done'; setStep('Read your results, or tap Do it again.');
      var pct = Math.max(0, 100 - st.mistakes * 8); ui.setBest('sim:screwdriver', pct); if (!st.mistakes) ui.confetti();
      var recap = 'Match the tip shape: flat for slotted, Phillips for a cross, Torx for a six-point star, Allen for a hex. Match the size so the tip fills the screw. Push in while you turn. Righty tighty, lefty loosey. Never pry with a screwdriver: use a pry bar.';
      say('<b>🪛 All three panels done!</b> Mistakes: ' + st.mistakes + '.' + (st.log.length ? '<ul style="margin:6px 0 0 18px;padding:0">' + st.log.map(function (l) { return '<li>' + ui.esc(l) + '</li>'; }).join('') + '</ul>' : '') + '<div class="rightans"><b>Remember:</b> ' + ui.esc(recap) + '</div>',
        'All three panels done! Mistakes: ' + st.mistakes + '. Remember: ' + recap, 'good');
      act.innerHTML = '<button class="btn primary screwdriver-again" type="button">Do it again</button>';
      nextOn([act.querySelector('.screwdriver-again')]);
      act.querySelector('.screwdriver-again').onclick = reset;
      showStats();
    }
    reset();
  };
})();

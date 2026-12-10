/* asl.cool/carcare: Tread depth simulator (2026-12-09).
   A car's 4 tires, each with a random tread depth (good, borderline, bald) and sometimes an uneven wear pattern.
   For each tire: drag the tread gauge into the grooves (outer, center, inner) and push it in, try the penny test,
   then decide KEEP / REPLACE SOON / REPLACE NOW and name the wear cause. Keeping a bald tire = hydroplaning skid.
   Class rule: replace at 2/32"; penny test = all of Lincoln's head shows means replace. */
(function () {
  window.CC = window.CC || {};
  CC.sims = CC.sims || {};
  CC.simList = CC.simList || [];
  CC.simList.push({ id: 'tread', unit: 'tires', icon: '📏', title: 'Tread depth check', sub: 'Measure 4 tires with a tread gauge and a penny. Keep them or replace them?' });

  function css() {
    if (document.getElementById('tread-css')) return;
    var s = document.createElement('style'); s.id = 'tread-css';
    s.textContent =
      '.tread-tire{cursor:pointer}.tread-tire .tr{transition:stroke .2s}.tread-tire.cur .tr{stroke:#ffcf33;stroke-width:8}' +
      '.tread-tool{cursor:grab}.tread-tool.drag{cursor:grabbing;filter:drop-shadow(8px 16px 8px rgba(0,0,0,.4))}' +
      '.tread-tool.sel{filter:drop-shadow(0 0 10px #ffe14d) drop-shadow(0 0 4px #ffe14d) drop-shadow(8px 16px 8px rgba(0,0,0,.4))}.tread-svg.tread-picking{cursor:pointer}' +
      '.tread-tbtn{cursor:pointer}.tread-tbtn rect{fill:#fff;stroke:#5a6070;stroke-width:2}.tread-tbtn.on rect{fill:#ffe14d;stroke:#7a5a00}.tread-tbtn text{font:800 19px system-ui,sans-serif;fill:#1c2030;pointer-events:none}' +
      '.tread-lbl{font:700 24px system-ui,sans-serif;fill:#1c2030}.tread-sm{font:600 21px system-ui,sans-serif;fill:#4a5068}' +
      '.tread-big{font:800 32px system-ui,sans-serif;fill:#1c2030}.tread-val{font:800 26px system-ui,sans-serif}' +
      '.tread-wht{font:700 21px system-ui,sans-serif;fill:#e8e8ee}.tread-tag{font:800 22px system-ui,sans-serif;fill:#fff}' +
      '.tread-choices{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
      '.tread-tbl{width:100%;border-collapse:collapse;margin-top:8px;font-size:15px}.tread-tbl td,.tread-tbl th{border:1px solid var(--line);padding:5px 8px;text-align:left}' +
      '.tread-pulse{animation:treadpulse 1.2s ease-in-out infinite}@keyframes treadpulse{50%{opacity:.35}}' +
      '.tread-rain{animation:treadrain .45s linear infinite}@keyframes treadrain{to{transform:translate(-40px,130px)}}' +
      '@media (prefers-reduced-motion:reduce){.tread-pulse,.tread-rain{animation:none}}';
    document.head.appendChild(s);
  }

  CC.sims.tread = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var NAMES = ['Left front', 'Right front', 'Left rear', 'Right rear'], SHORT = ['LF', 'RF', 'LR', 'RR'];
    var TPOS = [[92, 170], [284, 170], [92, 420], [284, 420]]; /* tire rects 46 x 96 on the car picture */
    var TX0 = 560, TX1 = 1570, TY0 = 96, TY1 = 524; /* tread close-up */
    var GROOVES = [[176, 212], [292, 328], [408, 444]], RIBS = [[96, 176], [212, 292], [328, 408], [444, 524]];
    var GNAME = ['outer', 'center', 'inner'];
    var CUPS = [690, 960, 1230, 1500], WBARS = [760, 1110, 1460];
    var PXG = 16, PXP = 14; /* zoom pixels per 1/32 inch: gauge view, penny view */
    var GW = 84, GH = 84 * 640 / 287, GTIP = [0.483, 0.985];
    var HOME_G = [120, 955], HOME_P = [330, 840];
    var CAUSE = {
      even: 'Even wear: nothing wrong', center: 'Too much air (over-inflated)', edges: 'Too little air (under-inflated)',
      one: 'Bad wheel alignment', cup: 'Worn shocks or suspension'
    };
    var st;

    box.innerHTML = '<div class="simbar"><div class="simstep tread-step"></div><div class="simstats tread-stats"></div></div>' +
      '<div class="simwrap"><svg class="sim tread-svg" viewBox="0 0 1600 1000" aria-label="A car with four tires, a close-up of one tire’s tread, a tread depth gauge and a penny"></svg></div>' +
      '<div class="simfb tread-fb"></div><div class="actions tread-act"></div>';
    var svg = box.querySelector('.tread-svg'), stepEl = box.querySelector('.tread-step'), fb = box.querySelector('.tread-fb'), act = box.querySelector('.tread-act'), stats = box.querySelector('.tread-stats');

    /* ---------- helpers ---------- */
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function mix(a, b, k) {
      var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), o = '#';
      [16, 8, 0].forEach(function (s) { var va = (pa >> s) & 255, vb = (pb >> s) & 255, v = Math.round(va + (vb - va) * k); o += (v < 16 ? '0' : '') + v.toString(16); });
      return o;
    }
    function wornK(d) { return Math.max(0, Math.min(1, (10 - d) / 9)); }
    function zoneColor(v) { return v <= 2 ? '#c0263c' : v <= 4 ? '#b07800' : '#1d8a4f'; }
    function frac(v) { return v + '/32″'; }
    function plain(s) { return s.replace(/<[^>]+>/g, '').replace(/✓|✗|💸|💦|🎉/g, '').replace(/(\d+)\/32″/g, '$1 thirty-seconds of an inch').replace(/(\d+)\/32/g, '$1 thirty-seconds').replace(/″/g, ' inch').trim(); }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    function cur() { return st.tires[st.cur]; }
    /* glow the thing(s) to touch now; clears every other glow in this sim */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      [].forEach.call(els || [], function (e) { if (e) e.classList.add('cc-next'); });
    }

    function makeTires() {
      var kinds = shuffle(['good', 'soon', 'bald', ['good', 'soon', 'good'][ri(0, 2)]]);
      var un = shuffle(['center', 'edges', 'one', 'cup']);
      var wears = shuffle([un[0], un[1], 'even', Math.random() < 0.4 ? un[2] : 'even']);
      return kinds.map(function (k, i) {
        var m = k === 'good' ? ri(6, 10) : k === 'soon' ? ri(3, 4) : ri(1, 2), w = wears[i], d;
        if (w === 'even') d = [m, m, m];
        else if (w === 'center') d = [m + 3, m, m + 3];
        else if (w === 'edges') d = [m, m + 3, m];
        else if (w === 'one') d = Math.random() < 0.5 ? [m, m + 2, m + 4] : [m + 4, m + 2, m];
        else d = [m + 2, m + 2, m + 2];
        d = d.map(function (v) { return Math.min(11, v); });
        return { name: NAMES[i], kind: k, min: m, wear: w, d: d, side: w === 'one' ? (d[0] < d[2] ? 'outer' : 'inner') : '', read: [[], [], []], marks: [], penny: null, done: false, stage: 'measure', choice: null };
      });
    }
    function answer(t) { return t.min <= 2 ? 'now' : t.min <= 4 ? 'soon' : 'keep'; }
    function depthAt(t, g, x) {
      var d = t.d[g];
      if (t.wear === 'cup') { var f = 0; CUPS.forEach(function (c) { f = Math.max(f, 1 - Math.abs(x - c) / 85); }); d -= 2 * f; }
      return d;
    }
    function ribDepth(t, r, x) { return r === 0 ? depthAt(t, 0, x) : r === 3 ? depthAt(t, 2, x) : (depthAt(t, r - 1, x) + depthAt(t, r, x)) / 2; }
    function lowest(t) { var lo = 99; t.read.forEach(function (a) { a.forEach(function (v) { lo = Math.min(lo, v); }); }); return lo; }
    function bandAt(x, y) {
      if (x < TX0 || x > TX1 || y < TY0 - 12 || y > TY1 + 12) return null;
      for (var i = 0; i < 3; i++) if (y >= GROOVES[i][0] - 9 && y <= GROOVES[i][1] + 9) return { g: i };
      for (var r = 0; r < 4; r++) if (y < RIBS[r][1] || r === 3) return { rib: r };
      return null;
    }

    /* ---------- scene ---------- */
    function reset() {
      ui.stopTalk();
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="tread-chrome" x1="0" x2="1"><stop offset="0" stop-color="#7d838c"/><stop offset=".3" stop-color="#f4f6f8"/><stop offset=".55" stop-color="#b9bec6"/><stop offset="1" stop-color="#5d626a"/></linearGradient>' +
        '<clipPath id="tread-zclip"><rect x="470" y="570" width="540" height="420" rx="16"/></clipPath>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#dfe3e9' }, svg);
      svg.classList.remove('tread-picking');
      st = { sel: null, tires: makeTires(), cur: 0, mistakes: 0, skids: 0, busy: false, quizDone: false, quiz: null, gauge: null, gp: HOME_G.slice(), pp: HOME_P.slice(), pennyDown: false };
      st.carG = mk('g', {}, svg);
      /* tool tray */
      mk('rect', { x: 20, y: 640, width: 420, height: 345, rx: 18, fill: '#c3c9d3' }, svg);
      mk('text', { x: 40, y: 676, class: 'tread-lbl' }, svg).textContent = 'Tools';
      mk('text', { x: 120, y: 714, 'text-anchor': 'middle', class: 'tread-sm' }, svg).textContent = 'Tread gauge';
      mk('text', { x: 330, y: 714, 'text-anchor': 'middle', class: 'tread-sm' }, svg).textContent = 'Penny';
      st.pennyLbl = mk('text', { x: 330, y: 930, 'text-anchor': 'middle', class: 'tread-sm' }, svg);
      /* buttons for students who can't drag: flip the penny, or pick it up and tap a groove */
      st.flipBtn = toolBtn(232, '↻ Flip', function () { if (!st.busy && !st.quiz && !cur().done) flipPenny(); });
      st.pickBtn = toolBtn(334, '✋ Pick up', function () { pickTool('p'); });
      /* panels */
      st.title = mk('text', { x: 470, y: 46, class: 'tread-big' }, svg);
      st.treadG = mk('g', {}, svg);
      st.hl = mk('rect', { x: TX0, y: 0, width: TX1 - TX0, height: 0, rx: 6, opacity: 0, 'pointer-events': 'none' }, svg);
      mk('rect', { x: 470, y: 570, width: 540, height: 420, rx: 16, fill: '#f4f2ef', stroke: '#b9bec8', 'stroke-width': 2 }, svg);
      st.zoomG = mk('g', { 'clip-path': 'url(#tread-zclip)' }, svg);
      mk('text', { x: 490, y: 602, class: 'tread-sm' }, svg).textContent = 'ZOOM: side view';
      mk('rect', { x: 1030, y: 570, width: 550, height: 420, rx: 16, fill: '#fff', stroke: '#b9bec8', 'stroke-width': 2 }, svg);
      st.panelG = mk('g', {}, svg);
      /* tools */
      st.gaugeG = mk('g', { class: 'tread-tool', role: 'button', 'aria-label': 'Tread depth gauge' }, svg);
      st.gaugeImg = mk('image', { href: 'img/tools/tool-treadgauge.png', width: GW, height: GH }, st.gaugeG);
      setGauge(HOME_G[0], HOME_G[1]);
      st.pennyG = mk('g', { class: 'tread-tool', role: 'button', 'aria-label': 'Penny' }, svg);
      svg.appendChild(st.flipBtn); svg.appendChild(st.pickBtn);
      mk('circle', { cx: 0, cy: 0, r: 70, fill: 'transparent' }, st.pennyG);
      st.pennyRot = mk('g', {}, st.pennyG);
      coin(st.pennyRot, 46);
      setPenny(HOME_P[0], HOME_P[1]); showPenny();
      st.fx = mk('g', {}, svg);
      draggable(st.gaugeG, function () { return st.gp; }, setGauge, dropGauge, tapGauge);
      draggable(st.pennyG, function () { return st.pp; }, setPenny, dropPenny, flipPenny);
      fb.innerHTML = ''; act.innerHTML = '';
      selectTire(0, true);
      say('<b>Check all four tires.</b> Tap a tire on the car to pick it. Measure the tread in the grooves with the gauge, try the penny test, then decide: keep it or replace it.', '');
    }

    /* a plain coin with a head silhouette (not real coin art). r = radius; drawn face up, crown at the top */
    function coin(parent, r) {
      var k = r / 168, g = mk('g', { transform: 'scale(' + k + ')' }, parent);
      mk('circle', { cx: 0, cy: 0, r: 168, fill: '#c56d37', stroke: '#8a4a22', 'stroke-width': 10 }, g);
      mk('circle', { cx: 0, cy: 0, r: 150, fill: 'none', stroke: '#a75b2d', 'stroke-width': 4 }, g);
      mk('path', { d: 'M-52,40 C-78,-10 -82,-92 -36,-128 C-2,-148 48,-136 62,-96 C68,-80 66,-70 70,-58 L84,-40 L70,-34 C74,-24 70,-14 62,-10 C64,0 58,10 46,12 C40,20 36,30 34,40 L60,70 C40,96 -60,100 -86,74 Z', fill: '#8f4c25' }, g);
      return g;
    }

    function drawCar() {
      var g = st.carG; g.innerHTML = '';
      mk('text', { x: 211, y: 100, 'text-anchor': 'middle', class: 'tread-lbl' }, g).textContent = 'FRONT ▲';
      mk('rect', { x: 126, y: 116, width: 170, height: 428, rx: 62, fill: '#3d6fb6', stroke: '#1f3c66', 'stroke-width': 5 }, g);
      mk('rect', { x: 146, y: 214, width: 130, height: 70, rx: 16, fill: '#a8cbec' }, g);
      mk('rect', { x: 150, y: 290, width: 122, height: 140, rx: 14, fill: '#34619f' }, g);
      mk('rect', { x: 152, y: 438, width: 118, height: 50, rx: 14, fill: '#a8cbec' }, g);
      st.tires.forEach(function (t, i) {
        var p = TPOS[i], tg = mk('g', { class: 'tread-tire' + (i === st.cur ? ' cur' : ''), role: 'button', 'aria-label': t.name + ' tire' }, g);
        mk('rect', { x: p[0] - 30, y: p[1] - 20, width: 106, height: 136, fill: 'transparent' }, tg);
        mk('rect', { class: 'tr', x: p[0], y: p[1], width: 46, height: 96, rx: 10, fill: '#1b1b1f', stroke: '#5a5e66', 'stroke-width': 3 }, tg);
        for (var k = 0; k < 6; k++) mk('line', { x1: p[0] + 6, y1: p[1] + 12 + k * 14, x2: p[0] + 40, y2: p[1] + 18 + k * 14, stroke: '#34343a', 'stroke-width': 4 }, tg);
        var lx = i % 2 ? p[0] + 66 : p[0] - 20;
        mk('text', { x: lx, y: p[1] + 56, 'text-anchor': 'middle', class: 'tread-lbl' }, tg).textContent = SHORT[i];
        if (t.done) {
          mk('circle', { cx: p[0] + 23, cy: p[1] + 48, r: 22, fill: '#1d8a4f', stroke: '#fff', 'stroke-width': 3 }, tg);
          mk('text', { x: p[0] + 23, y: p[1] + 57, 'text-anchor': 'middle', class: 'tread-tag' }, tg).textContent = '✓';
        }
        tg.addEventListener('click', function () { selectTire(i); });
      });
      mk('text', { x: 211, y: 600, 'text-anchor': 'middle', class: 'tread-sm' }, g).textContent = 'Tap a tire to check it';
    }

    function drawTread() {
      var t = cur(), g = st.treadG; g.innerHTML = '';
      st.title.textContent = t.name.toUpperCase() + ' TIRE: the tread, seen from above';
      mk('rect', { x: TX0 - 8, y: TY0 - 8, width: TX1 - TX0 + 16, height: TY1 - TY0 + 16, rx: 22, fill: '#141417' }, g);
      var SL = 20, x, xm, w;
      for (x = TX0; x < TX1; x += SL) {
        w = Math.min(SL, TX1 - x) + 0.7; xm = x + SL / 2;
        for (var r = 0; r < 4; r++) mk('rect', { x: x, y: RIBS[r][0], width: w, height: RIBS[r][1] - RIBS[r][0], fill: mix('#2a2a30', '#6c6c74', wornK(ribDepth(t, r, xm))) }, g);
        for (var q = 0; q < 3; q++) mk('rect', { x: x, y: GROOVES[q][0], width: w, height: GROOVES[q][1] - GROOVES[q][0], fill: mix('#050507', '#3b3b41', wornK(depthAt(t, q, xm))) }, g);
      }
      /* sipes on the ribs and slots on the shoulders fade as the tread wears */
      for (var r2 = 0; r2 < 4; r2++) {
        for (x = TX0 + 30; x < TX1 - 20; x += 56) {
          var dd = ribDepth(t, r2, x), op = Math.max(0, Math.min(0.9, (dd - 3) / 5));
          if (op <= 0) continue;
          if (r2 === 0 || r2 === 3) {
            var y0 = r2 === 0 ? TY0 : RIBS[3][1] - 46;
            if ((x - TX0) % 112 < 56) mk('rect', { x: x - 7, y: y0, width: 14, height: 46, fill: '#0b0b0d', opacity: op }, g);
            else mk('line', { x1: x, y1: RIBS[r2][0] + 14, x2: x + 14, y2: RIBS[r2][1] - 14, stroke: '#0b0b0d', 'stroke-width': 4, opacity: op }, g);
          } else mk('line', { x1: x, y1: RIBS[r2][0] + 12, x2: x + 18, y2: RIBS[r2][1] - 12, stroke: '#0b0b0d', 'stroke-width': 4, opacity: op }, g);
        }
      }
      /* wear bars: raised bars across the grooves at 2/32 */
      WBARS.forEach(function (bx) {
        for (var q2 = 0; q2 < 3; q2++) {
          var d2 = depthAt(t, q2, bx), rc = mix('#2a2a30', '#6c6c74', wornK(d2)), gc = mix('#050507', '#3b3b41', wornK(d2));
          mk('rect', { x: bx - 11, y: GROOVES[q2][0], width: 22, height: GROOVES[q2][1] - GROOVES[q2][0], fill: d2 <= 2.4 ? rc : mix(gc, rc, 0.35) }, g);
        }
      });
      [[124, 'OUTER', 'edge'], [476, 'INNER', 'edge']].forEach(function (l) {
        mk('text', { x: 548, y: l[0], 'text-anchor': 'end', class: 'tread-sm', style: 'font-weight:800' }, g).textContent = l[1];
        mk('text', { x: 548, y: l[0] + 21, 'text-anchor': 'end', class: 'tread-sm' }, g).textContent = l[2];
      });
      mk('text', { x: TX1, y: 556, 'text-anchor': 'end', class: 'tread-sm' }, g).textContent = 'Outer edge faces away from the car; inner edge faces under it.';
      for (var q3 = 0; q3 < 3; q3++) {
        var gy = (GROOVES[q3][0] + GROOVES[q3][1]) / 2;
        mk('text', { x: 548, y: gy - 3, 'text-anchor': 'end', class: 'tread-sm' }, g).textContent = ['Outer', 'Center', 'Inner'][q3];
        mk('text', { x: 548, y: gy + 18, 'text-anchor': 'end', class: 'tread-sm' }, g).textContent = 'groove';
      }
      t.marks.forEach(function (m) {
        if (m.penny) { mk('rect', { x: m.x - 30, y: m.y - 4, width: 60, height: 8, rx: 3, fill: '#c56d37', stroke: '#8a4a22', 'stroke-width': 2 }, g); return; }
        mk('circle', { cx: m.x, cy: m.y, r: 8, fill: '#ffcf33', stroke: '#5a4300', 'stroke-width': 2 }, g);
        var tx = mk('text', { x: m.x + 12, y: m.y - 8, class: 'tread-tag', style: 'font-size:18px;paint-order:stroke;stroke:#000;stroke-width:4px' }, g); tx.textContent = frac(m.v);
      });
    }

    function drawPanel() {
      var t = cur(), g = st.panelG; g.innerHTML = '';
      mk('text', { x: 1052, y: 608, class: 'tread-lbl' }, g).textContent = t.name + ' tire: lowest readings';
      for (var i = 0; i < 3; i++) {
        var y = 652 + i * 42, a = t.read[i];
        mk('text', { x: 1052, y: y, class: 'tread-sm', style: 'fill:#1c2030' }, g).textContent = ['Outer', 'Center', 'Inner'][i] + ' groove';
        var v = a.length ? Math.min.apply(null, a) : null;
        var tv = mk('text', { x: 1300, y: y, class: 'tread-val', fill: v === null ? '#8a90a6' : zoneColor(v) }, g);
        tv.textContent = v === null ? '—' : frac(v);
        if (a.length > 1) mk('text', { x: 1400, y: y, class: 'tread-sm' }, g).textContent = '(' + a.length + ' spots)';
      }
      mk('text', { x: 1052, y: 778, class: 'tread-sm', style: 'fill:#1c2030' }, g).textContent = 'Penny test';
      var pt = mk('text', { x: 1300, y: 778, class: 'tread-sm', style: 'font-weight:800;fill:' + (t.penny === null ? '#8a90a6' : t.penny ? '#c0263c' : '#1d8a4f') }, g);
      pt.textContent = t.penny === null ? '—' : t.penny ? 'All of the head shows' : 'Head partly covered';
      mk('text', { x: 1052, y: 822, class: 'tread-sm' }, g).textContent = 'Tread profile (deeper = taller)';
      for (var j = 0; j < 3; j++) {
        var b = t.read[j], vv = b.length ? Math.min.apply(null, b) : 0, bx = 1080 + j * 160;
        mk('rect', { x: bx, y: 958 - 11 * 11, width: 120, height: 11 * 11, fill: '#eef0f4' }, g);
        if (b.length) mk('rect', { x: bx, y: 958 - vv * 11, width: 120, height: vv * 11, fill: zoneColor(vv), opacity: 0.85 }, g);
        mk('line', { x1: bx, y1: 958 - 2 * 11, x2: bx + 120, y2: 958 - 2 * 11, stroke: '#c0263c', 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g);
        mk('text', { x: bx + 60, y: 982, 'text-anchor': 'middle', class: 'tread-sm' }, g).textContent = GNAME[j];
      }
    }

    function zoomHint(a, b) {
      var z = st.zoomG; z.innerHTML = '';
      mk('text', { x: 740, y: 770, 'text-anchor': 'middle', class: 'tread-sm' }, z).textContent = a || 'Drop the gauge or the penny';
      mk('text', { x: 740, y: 798, 'text-anchor': 'middle', class: 'tread-sm' }, z).textContent = b || 'into a groove to see it up close.';
    }

    /* side view of the gauge in the groove (or on a rib): the teacher's gauge body + slider art
       (shared 140 x 260 box; base contact y 172, slider probe tip y 231 on x 70). The number comes from our depth ruler. */
    function zoomGauge(gd, onRib, reading, pushed, hideVal) {
      var z = st.zoomG; z.innerHTML = '';
      var yB = 965, yS = yB - gd * PXG, px = onRib ? 590 : 740, K = 1;
      mk('rect', { x: 470, y: yS, width: 540, height: 990 - yS, fill: '#2b2b31' }, z);
      mk('rect', { x: 705, y: yS, width: 70, height: yB - yS, fill: '#f4f2ef' }, z);
      [[590, 'rib'], [740, 'groove'], [970, 'rib']].forEach(function (l) { mk('text', { x: l[0], y: 985, 'text-anchor': 'middle', class: 'tread-wht' }, z).textContent = l[1]; });
      var pinPx = onRib ? 0 : (pushed ? yB - yS : 59), dy = pinPx / K - 59; /* slider offset in art units */
      var gg = mk('g', {}, z), bx = px - 70 * K, by = yS - 172 * K;
      var sg = mk('g', {}, gg);
      mk('image', { href: 'img/sim/tread-gauge-slider.png', x: bx, y: by + dy * K, width: 140 * K, height: 260 * K }, sg);
      mk('image', { href: 'img/sim/tread-gauge-body.png', x: bx, y: by, width: 140 * K, height: 260 * K }, gg);
      if (pushed) {
        /* depth ruler beside the groove: 0 at the tread surface, 1/32 per line */
        var rx = 800, tipY = yS + pinPx, n = Math.min(11, Math.floor((986 - yS) / PXG));
        mk('rect', { x: rx, y: yS, width: 52, height: n * PXG + 2, fill: '#fafafa', stroke: '#888', 'stroke-width': 1.5 }, z);
        for (var v = 0; v <= n; v++) {
          var ty = yS + v * PXG;
          mk('line', { x1: rx, y1: ty, x2: rx + (v % 2 ? 8 : 15), y2: ty, stroke: '#111', 'stroke-width': 2 }, z);
          if (v % 2 === 0 && v > 0) mk('text', { x: rx + 49, y: ty + 7, 'text-anchor': 'end', style: 'font:800 20px system-ui,sans-serif;fill:#1c2030' }, z).textContent = v;
        }
        mk('line', { x1: px + 6, y1: tipY, x2: rx + 52, y2: tipY, stroke: '#ffcf33', 'stroke-width': 3, 'stroke-dasharray': '6 4' }, z);
        mk('polygon', { points: (rx + 56) + ',' + tipY + ' ' + (rx + 78) + ',' + (tipY - 11) + ' ' + (rx + 78) + ',' + (tipY + 11), fill: '#ffcf33', stroke: '#7a5a00', 'stroke-width': 2 }, z);
        mk('text', { x: rx + 84, y: Math.min(tipY + 6, 975), class: 'tread-sm', style: 'fill:#fff;font-weight:800;paint-order:stroke;stroke:#2b2b31;stroke-width:4px' }, z).textContent = 'pin tip';
        if (!hideVal) {
          var big = mk('text', { x: 992, y: 650, 'text-anchor': 'end', class: 'tread-big', style: 'font-size:44px;fill:' + zoneColor(reading) }, z); big.textContent = frac(reading);
          mk('text', { x: 992, y: 676, 'text-anchor': 'end', class: 'tread-sm' }, z).textContent = 'of an inch';
        }
        if (!RM) {
          gg.animate([{ transform: 'translate(0px,-50px)' }, { transform: 'translate(0px,0px)' }], { duration: 300, easing: 'ease-in' });
          if (pinPx) sg.animate([{ transform: 'translate(0px,' + (-pinPx) + 'px)' }, { transform: 'translate(0px,' + (-pinPx) + 'px)', offset: 0.4 }, { transform: 'translate(0px,0px)' }], { duration: 750, easing: 'ease-out' });
        }
      } else gg.setAttribute('transform', 'translate(0,-50)');
    }

    /* side view of the penny in the groove, head down; the rib in front hides the lower part */
    function zoomPenny(gd) {
      var z = st.zoomG; z.innerHTML = '';
      var yB = 965, yS = yB - gd * PXP, cy = yB - 168;
      var pg = mk('g', {}, z), inner = mk('g', { transform: 'translate(740,' + cy + ') rotate(180)' }, pg);
      coin(inner, 168);
      mk('rect', { x: 470, y: yS, width: 540, height: 990 - yS, fill: '#2b2b31' }, z);
      mk('line', { x1: 470, y1: yS, x2: 1010, y2: yS, stroke: '#55555d', 'stroke-width': 4 }, z);
      mk('text', { x: 480, y: yS - 10, class: 'tread-sm', style: 'font-size:20px' }, z).textContent = 'top of tread';
      var shows = gd <= 2;
      var lab = mk('text', { x: 740, y: 984, 'text-anchor': 'middle', class: 'tread-lbl', style: 'fill:' + (shows ? '#ff8a9a' : '#7fe0a8') }, z);
      lab.textContent = shows ? 'All of the head shows!' : 'Head partly covered';
      if (!RM) pg.animate([{ transform: 'translate(0px,-260px)' }, { transform: 'translate(0px,0px)' }], { duration: 600, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    }

    /* ---------- dragging ---------- */
    function setGauge(x, y) { /* smaller over the tread so it doesn't cover the title */
      st.gp = [x, y];
      var k = x >= TX0 - 20 && y <= TY1 + 30 ? 0.6 : 1;
      st.gaugeG.setAttribute('transform', 'translate(' + (x - GTIP[0] * GW * k) + ',' + (y - GTIP[1] * GH * k) + ') scale(' + k + ')');
    }
    function setPenny(x, y) { st.pp = [x, y]; st.pennyG.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
    function showPenny() {
      st.pennyRot.setAttribute('transform', 'rotate(' + (st.pennyDown ? 180 : 0) + ')');
      st.pennyLbl.textContent = 'Head: ' + (st.pennyDown ? 'DOWN ⬇' : 'UP ⬆');
    }
    function glide(get, set, to) {
      var from = get().slice(), t0 = performance.now();
      (function step(now) { var k = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - k, 3); set(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e); if (k < 1) requestAnimationFrame(step); })(t0);
    }
    function hover(p) {
      var b = bandAt(p[0], p[1]);
      if (!b) { st.hl.setAttribute('opacity', 0); return; }
      var y0 = b.g !== undefined ? GROOVES[b.g][0] - 6 : RIBS[b.rib][0], y1 = b.g !== undefined ? GROOVES[b.g][1] + 6 : RIBS[b.rib][1];
      st.hl.setAttribute('y', y0); st.hl.setAttribute('height', y1 - y0);
      st.hl.setAttribute('fill', b.g !== undefined ? 'rgba(255,207,51,.38)' : 'rgba(242,102,139,.28)');
      st.hl.setAttribute('opacity', 1);
    }
    function toolBtn(x, label, fn) {
      var g = mk('g', { class: 'tread-tbtn tread-ui', role: 'button', tabindex: 0, 'aria-label': label.replace(/^\S+ /, '') }, svg);
      mk('rect', { x: x, y: 942, width: 96, height: 46, rx: 12 }, g);
      mk('text', { x: x + 48, y: 972, 'text-anchor': 'middle' }, g).textContent = label;
      g.addEventListener('click', fn);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
      return g;
    }
    /* tap a tool, then tap a groove (for students who can't drag) */
    function selEl() { return st.sel === 'g' ? st.gaugeG : st.sel === 'p' ? st.pennyG : null; }
    function unsel() { var e = selEl(); if (e) e.classList.remove('sel'); st.sel = null; svg.classList.remove('tread-picking'); if (st.pickBtn) st.pickBtn.classList.remove('on'); }
    function pickTool(w) {
      if (st.busy || st.quiz || cur().done) return;
      if (st.sel === w) { unsel(); fb.innerHTML = ''; return showStep(); }
      unsel(); st.sel = w; selEl().classList.add('sel'); svg.classList.add('tread-picking'); svg.insertBefore(selEl(), st.fx);
      if (w === 'p') st.pickBtn.classList.add('on');
      say((w === 'g' ? 'Gauge' : 'Penny') + ' picked up. Now tap a groove in the tread picture.', '');
      showStep();
    }
    svg.addEventListener('click', function (ev) {
      if (!st.sel || st.busy || st.quiz) return;
      for (var el = ev.target; el && el !== svg; el = el.parentNode) if (el.classList && (el.classList.contains('tread-tool') || el.classList.contains('tread-ui') || el.classList.contains('tread-tire'))) return;
      var p = toSvg(ev), w = st.sel;
      if (!bandAt(p.x, p.y)) return;
      unsel();
      if (w === 'g') dropGauge([p.x, p.y]); else dropPenny([p.x, p.y]);
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.sel) { unsel(); fb.innerHTML = ''; showStep(); } });
    function draggable(el, get, set, onDrop, onTap) {
      var grab = null, moved = 0, start;
      el.addEventListener('pointerdown', function (ev) {
        if (st.busy || st.quiz || cur().done) return;
        ev.preventDefault(); F.audio();
        var p = toSvg(ev), q = get(); grab = [p.x - q[0], p.y - q[1]]; start = [p.x, p.y]; moved = 0;
        svg.insertBefore(el, st.fx); el.setPointerCapture(ev.pointerId); el.classList.add('drag'); svg.classList.add('dragging');
      });
      el.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev);
        moved = Math.max(moved, Math.hypot(p.x - start[0], p.y - start[1]));
        if (moved >= 8 && st.sel) unsel();
        set(p.x - grab[0], p.y - grab[1]); hover(get());
      });
      function up() {
        if (!grab) return; grab = null; el.classList.remove('drag'); svg.classList.remove('dragging'); st.hl.setAttribute('opacity', 0);
        if (moved < 8) return onTap();
        onDrop(get());
      }
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    }

    /* ---------- gauge ---------- */
    function dropGauge(p) {
      var b = bandAt(p[0], p[1]);
      if (!b) { st.gauge = null; glide(function () { return st.gp; }, setGauge, HOME_G); act.innerHTML = ''; checkReady(); return; }
      var x = Math.max(TX0 + 30, Math.min(TX1 - 30, p[0])), y = b.g !== undefined ? (GROOVES[b.g][0] + GROOVES[b.g][1]) / 2 : p[1];
      setGauge(x, y); st.gauge = { b: b, x: x };
      var gd = depthAt(cur(), b.g !== undefined ? b.g : Math.min(2, b.rib), x);
      zoomGauge(gd, b.rib !== undefined, 0, false);
      say('Now <b>push the gauge in</b>: tap the gauge (or the button) so its flat base sits on the tread.', '', 'Now push the gauge in. Tap the gauge so its flat base sits on the tread.');
      act.innerHTML = '<button class="btn primary tread-push">⬇ Push it in</button>';
      act.querySelector('.tread-push').onclick = push;
      showStep();
    }
    function tapGauge() {
      if (st.gauge) return push();
      pickTool('g');
    }
    function push() {
      var g = st.gauge; if (!g || st.busy) return;
      var t = cur(); sfx.click(); act.innerHTML = '';
      if (g.b.rib !== undefined) {
        st.mistakes++; showStats();
        zoomGauge(depthAt(t, Math.min(2, g.b.rib), g.x), true, 0, true);
        st.gauge = null;
        checkReady();
        say('<b>✗ It reads 0/32″.</b> The pin landed on a <b>rib</b> (a raised tread block), so it could not go down. A reading of 0 is wrong: it measures nothing. <div class="rightans">Put the pin <b>in a groove</b> (the dark channel between ribs), with the flat base resting on the ribs on both sides.</div>', 'bad');
        return;
      }
      var r = Math.round(depthAt(t, g.b.g, g.x));
      st.gauge = null;
      if (!st.quizDone) {
        zoomGauge(depthAt(t, g.b.g, g.x), false, r, true, true);
        st.quiz = { g: g.b.g, x: g.x, v: r };
        var opts = shuffle([r, r + 2, r - 2 >= 1 ? r - 2 : r + 3]);
        act.innerHTML = '<div class="tread-choices"><b>What does it read?</b> ' + opts.map(function (o) { return '<button class="btn" data-v="' + o + '">' + o + '/32″</button>'; }).join('') + '</div>';
        say('<b>Read the gauge.</b> Look at the zoom: follow the yellow line from the pin tip to the depth ruler. Each small line is 1/32″.', '', 'Read the gauge. Follow the yellow line from the pin tip to the depth ruler. Each small line is one thirty-second of an inch.');
        Array.prototype.forEach.call(act.querySelectorAll('[data-v]'), function (b) { b.onclick = function () { quizAns(+b.getAttribute('data-v')); }; });
        showStep(); return;
      }
      zoomGauge(depthAt(t, g.b.g, g.x), false, r, true);
      record(g.b.g, g.x, r);
    }
    function quizAns(v) {
      var q = st.quiz;
      if (v !== q.v) {
        st.mistakes++; showStats();
        say('<b>✗ Not quite.</b> Follow the yellow line from the pin tip to the ruler. The top of the ruler (the tread surface) is 0. Count the small lines down: each one is 1/32″, and the numbers count by 2.', 'bad');
        return;
      }
      st.quiz = null; st.quizDone = true; act.innerHTML = '';
      zoomGauge(depthAt(cur(), q.g, q.x), false, q.v, true);
      record(q.g, q.x, q.v, true);
    }
    function record(g, x, v, quiz) {
      var t = cur();
      t.read[g].push(v); t.marks.push({ x: x, y: (GROOVES[g][0] + GROOVES[g][1]) / 2, v: v });
      setGauge(x, (GROOVES[g][0] + GROOVES[g][1]) / 2);
      drawTread(); drawPanel();
      var left = [0, 1, 2].filter(function (i) { return !t.read[i].length; }).map(function (i) { return GNAME[i]; });
      var html = '<b>✓ ' + (quiz ? 'Right: ' : '') + 'The ' + GNAME[g] + ' groove reads ' + frac(v) + ' here.</b> ' +
        (left.length ? 'Now measure the ' + left.join(' and ') + ' groove' + (left.length > 1 ? 's' : '') + '.' : 'All three grooves measured. You can measure more spots if the tread looks uneven.');
      say(html, 'good');
      checkReady();
    }

    /* ---------- penny ---------- */
    function flipPenny() { st.pennyDown = !st.pennyDown; sfx.click(); showPenny(); showStep(); if (!RM) st.pennyRot.animate([{ transform: 'rotate(' + (st.pennyDown ? 0 : 180) + 'deg) scale(1)' }, { transform: 'rotate(' + (st.pennyDown ? 90 : 90) + 'deg) scale(1.2)' }, { transform: 'rotate(' + (st.pennyDown ? 180 : 0) + 'deg) scale(1)' }], { duration: 320 }); }
    function dropPenny(p) {
      var b = bandAt(p[0], p[1]), home = function () { glide(function () { return st.pp; }, setPenny, HOME_P); };
      if (!b) return home();
      if (!st.pennyDown) {
        st.mistakes++; showStats(); home();
        return say('<b>✗ Lincoln’s head is pointing UP.</b> For the penny test, the top of Lincoln’s head goes <b>down into the groove</b>. That way the tread hides part of the head if there is enough tread. <div class="rightans">Tap the penny to flip it so the head points down, then drag (or tap) it into a groove.</div>', 'bad');
      }
      if (b.rib !== undefined) { home(); return say('<b>Not on a rib.</b> The penny goes <b>into a groove</b> (the dark channel), so you can see how deep the groove is.', 'bad'); }
      var t = cur(), x = Math.max(TX0 + 40, Math.min(TX1 - 40, p[0])), gd = Math.round(depthAt(t, b.g, x)), shows = gd <= 2;
      t.penny = !!(t.penny || shows);
      t.marks.push({ x: x, y: (GROOVES[b.g][0] + GROOVES[b.g][1]) / 2, penny: true });
      drawTread(); drawPanel(); zoomPenny(gd); home(); sfx.clip();
      say(shows ? '<b>All of Lincoln’s head shows.</b> That means the tread is <b>2/32″ or less</b> in that groove. This tire needs to be replaced <b>now</b>.'
        : '<b>Part of Lincoln’s head is covered</b> by the tread, so this groove has more than 2/32″. The penny only tells you “bald or not.” The gauge gives you the exact number.', shows ? 'bad' : 'good');
      checkReady();
    }

    /* ---------- deciding ---------- */
    function pennyNeeded() { return st.tires.filter(function (x) { return x.done; }).length === 0; }
    function ready(t) { return t.read.every(function (a) { return a.length; }) && (!pennyNeeded() || t.penny !== null); }
    function checkReady() {
      var t = cur();
      if (t.done) return;
      if (ready(t) && t.stage === 'measure') { t.stage = 'decide'; }
      if (t.stage === 'decide') showDecide(); else if (t.stage === 'cause') showCause();
      showStep();
    }
    function showDecide() {
      act.innerHTML = '<div class="tread-choices"><b>Your call:</b> <button class="btn" data-c="keep">✅ Keep it</button><button class="btn" data-c="soon">⚠️ Replace soon</button><button class="btn" data-c="now">⛔ Replace now</button></div>';
      Array.prototype.forEach.call(act.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { decide(b.getAttribute('data-c')); }; });
    }
    function missedDip(t) { return t.wear === 'cup' && lowest(t) > t.min ? ' <i>This tire is <b>cupped</b>: the scooped-out dips read only ' + frac(t.min) + ', lower than the spots you measured. Always go by the lowest spot.</i>' : ''; }
    function decide(c) {
      var t = cur(), ans = answer(t), m = t.min;
      act.innerHTML = '';
      if (c === ans) {
        t.choice = c; t.stage = 'cause';
        var good = {
          keep: '<b>✓ Keep it.</b> The lowest spot is ' + frac(m) + ', well above the 2/32″ limit. Plenty of tread left.',
          soon: '<b>✓ Replace soon.</b> ' + frac(m) + ' is still legal, but at 4/32″ or less the grooves can’t clear water well, and wet-road stopping gets longer. Start shopping for tires.',
          now: '<b>✓ Replace now.</b> ' + frac(m) + (m < 2 ? ' is below' : ' is right at') + ' the 2/32″ limit (the legal limit and our class rule). A bald tire can’t push water out of the way.'
        }[c];
        say(good + missedDip(t), 'good');
        showCause(); showStep(); return;
      }
      st.mistakes++; showStats();
      var again = function (html) {
        say(html + missedDip(t), 'bad');
        act.innerHTML = '<button class="btn primary tread-again">Try again</button>';
        act.querySelector('.tread-again').onclick = function () { fb.innerHTML = ''; showDecide(); showStep(); };
        showStep();
      };
      if (ans === 'now' && c === 'keep') { nextOn([]); stepEl.innerHTML = '<b>Watch what happens on a wet road.</b> ' + ui.sayBtn('Watch what happens on a wet road.'); return hydroplane(t); }
      if (ans === 'now') return again('<b>✗ Too late for “soon.”</b> ' + frac(m) + (m < 2 ? ' is below' : ' is right at') + ' the 2/32″ limit (the legal limit and our class rule). That tire is bald <b>today</b>. <div class="rightans">2/32″ or less (or all of Lincoln’s head shows) = replace it NOW.</div>');
      if (ans === 'soon' && c === 'keep') return again('<b>✗ Risky.</b> The lowest spot is only ' + frac(m) + '. Shallow grooves can’t move water out from under the tire, so wet-road braking takes much longer, and it will hit 2/32″ soon. <div class="rightans">3/32″ to 4/32″ = replace SOON. Start shopping now.</div>');
      if (ans === 'soon' && c === 'now') return again('<b>✗ Not yet.</b> ' + frac(m) + ' is still above the 2/32″ limit, so the tire is legal and OK for now. <div class="rightans">3/32″ to 4/32″ = replace SOON (plan and budget for it). Replace NOW only at 2/32″ or less.</div>');
      return money(t, c);
    }
    function showCause() {
      var keys = ['even', 'center', 'edges', 'one', 'cup'];
      act.innerHTML = '<div class="tread-choices"><b>What caused this wear?</b> ' + keys.map(function (k) { return '<button class="btn" data-w="' + k + '">' + CAUSE[k] + '</button>'; }).join('') + '</div>';
      Array.prototype.forEach.call(act.querySelectorAll('[data-w]'), function (b) { b.onclick = function () { cause(b.getAttribute('data-w')); }; });
    }
    /* the teacher's schematic tread pictures (illustrations of wear, not measurements) */
    var ART = { even: ['normal', 'Even wear'], center: ['center-worn', 'Center worn'], edges: ['edge-worn', 'Both edges worn'] };
    function art(w, width) { var a = ART[w]; return a ? '<figure style="display:inline-block;margin:6px 10px 0 0;text-align:center;font-size:13px"><img src="img/sim/tread-' + a[0] + '.png" alt="' + a[1] + ' tread" style="width:' + (width || 150) + 'px;border-radius:8px;display:block">' + a[1] + '</figure>' : ''; }
    function readList(t) { return 'outer ' + frac(Math.min.apply(null, t.read[0])) + ', center ' + frac(Math.min.apply(null, t.read[1])) + ', inner ' + frac(Math.min.apply(null, t.read[2])); }
    function cause(w) {
      var t = cur();
      var right = {
        even: 'The grooves read about the same all the way across. Even wear: the tire was just used up. Nothing to fix.',
        center: 'The <b>center</b> is worn more than the edges. Too much air makes the middle of the tread bulge out and carry the load. <b>Fix:</b> fill to the pressure on the door sticker, not the sidewall max.',
        edges: '<b>Both edges</b> are worn more than the center. Too little air lets the tire sag, so the edges carry the load (and it builds heat). <b>Fix:</b> fill to the door sticker pressure.',
        one: 'The <b>' + t.side + ' edge</b> is worn more than the other edge. The wheel is tilted or pointed a little wrong. <b>Fix:</b> get a wheel alignment, or the new tire will wear the same way.',
        cup: 'The tread has <b>scooped-out dips</b> (cupping or scalloping). The tire is bouncing as it rolls. <b>Fix:</b> replace the worn shocks, struts or suspension parts.'
      }[t.wear];
      if (w !== t.wear) {
        st.mistakes++; showStats();
        say('<b>✗ Not that one.</b> Look at the readings: ' + readList(t) + (t.wear === 'cup' ? ', with dark scooped-out spots around the tire' : '') + '. <div class="rightans">Center worn = too much air. Both edges worn = too little air. One edge worn = alignment. Scalloped dips = suspension. Same all the way across = even wear.<br>' + art('even', 120) + art('center', 120) + art('edges', 120) + '</div>', 'bad');
        return;
      }
      t.done = true; t.stage = 'done'; act.innerHTML = '';
      say('<b>✓ Right.</b> ' + right + (ART[t.wear] ? '<br>' + art(t.wear, 170) : ''), 'good');
      drawCar();
      var left = st.tires.filter(function (x) { return !x.done; });
      if (!left.length) { showStep(); return setTimeout(finish, 900); }
      act.innerHTML = '<button class="btn primary tread-next">Next tire →</button>';
      act.querySelector('.tread-next').onclick = function () { selectTire(st.tires.indexOf(left[0])); };
      showStep();
    }

    /* ---------- consequences ---------- */
    function hydroplane(t) {
      st.busy = true; st.skids++; showStats();
      var o = mk('g', {}, st.fx);
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#30353d' }, o);
      mk('rect', { x: 0, y: 0, width: 300, height: 1000, fill: '#3f5c37' }, o);
      mk('rect', { x: 1300, y: 0, width: 300, height: 1000, fill: '#3f5c37' }, o);
      mk('line', { x1: 320, y1: 0, x2: 320, y2: 1000, stroke: '#eee', 'stroke-width': 8 }, o);
      mk('line', { x1: 1280, y1: 0, x2: 1280, y2: 1000, stroke: '#eee', 'stroke-width': 8 }, o);
      mk('line', { x1: 800, y1: 0, x2: 800, y2: 1000, stroke: '#f2c230', 'stroke-width': 8, 'stroke-dasharray': '60 50' }, o);
      mk('ellipse', { cx: 820, cy: 430, rx: 330, ry: 130, fill: '#7fa3c8', opacity: 0.45 }, o);
      mk('ellipse', { cx: 980, cy: 260, rx: 240, ry: 80, fill: '#7fa3c8', opacity: 0.4 }, o);
      var rain = mk('g', { class: 'tread-rain' }, o);
      for (var i = 0; i < 90; i++) { var rx = rnd(-100, 1700), ry = rnd(-150, 1000); mk('line', { x1: rx, y1: ry, x2: rx - 10, y2: ry + 32, stroke: '#d7e8ff', 'stroke-width': 3, opacity: 0.55 }, rain); }
      var car = mk('g', {}, o);
      mk('rect', { x: -82, y: -112, width: 22, height: 54, rx: 6, fill: '#111' }, car); mk('rect', { x: 60, y: -112, width: 22, height: 54, rx: 6, fill: '#111' }, car);
      mk('rect', { x: -82, y: 58, width: 22, height: 54, rx: 6, fill: '#111' }, car); mk('rect', { x: 60, y: 58, width: 22, height: 54, rx: 6, fill: '#111' }, car);
      mk('rect', { x: -70, y: -140, width: 140, height: 280, rx: 46, fill: '#3d6fb6', stroke: '#1f3c66', 'stroke-width': 5 }, car);
      mk('rect', { x: -54, y: -78, width: 108, height: 50, rx: 12, fill: '#a8cbec' }, car);
      mk('rect', { x: -50, y: 60, width: 100, height: 38, rx: 12, fill: '#a8cbec' }, car);
      var txt = mk('text', { x: 800, y: 170, 'text-anchor': 'middle', class: 'boomtxt', style: 'font-size:96px;transform-box:fill-box;transform-origin:center' }, o); txt.textContent = 'HYDROPLANING!';
      var dur = RM ? 10 : 2800;
      car.animate([
        { transform: 'translate(800px,1180px) rotate(0deg)' },
        { transform: 'translate(810px,540px) rotate(0deg)', offset: 0.42 },
        { transform: 'translate(900px,410px) rotate(35deg)', offset: 0.6 },
        { transform: 'translate(1150px,300px) rotate(150deg)', offset: 0.85 },
        { transform: 'translate(1330px,250px) rotate(205deg)' }
      ], { duration: dur, easing: 'ease-in-out', fill: 'forwards' });
      txt.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(.2)', opacity: 0, offset: 0.45 }, { transform: 'scale(1.1)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 1 }], { duration: dur, fill: 'forwards' });
      setTimeout(function () {
        F.noise(1.6, 0.35, 2500);
        for (var j = 0; j < 36; j++) {
          var a = rnd(Math.PI * 0.6, Math.PI * 2.4), d = rnd(80, 260), s = mk('circle', { cx: 0, cy: 0, r: rnd(5, 12), fill: '#e8f3ff', opacity: 0.9 }, o);
          s.animate([{ transform: 'translate(830px,520px)', opacity: 0.9 }, { transform: 'translate(' + (830 + Math.cos(a) * d) + 'px,' + (520 + Math.sin(a) * d) + 'px)', opacity: 0 }], { duration: rnd(600, 1100), easing: 'ease-out', fill: 'forwards' });
        }
      }, RM ? 0 : 1150);
      setTimeout(function () { F.tone(320, 0.9, 0.12, 'sawtooth'); }, RM ? 0 : 1500);
      setTimeout(function () {
        fb.innerHTML = '<div class="msg bad boommsg"><b>💦 Hydroplaning!</b> You kept a bald tire (' + frac(t.min) + '). On a wet road, the grooves push water out from under the tire. With no grooves left, the tire rides up on a layer of water like a water ski. You can’t steer or brake, and the car slides. <div class="rightans">2/32″ or less, or all of Lincoln’s head showing = replace the tire NOW.</div></div>' +
          ui.sayBtn('Hydroplaning! You kept a bald tire. On a wet road the grooves push water out from under the tire. With no grooves, the tire rides on a layer of water. You can’t steer or brake. At 2 thirty-seconds of an inch or less, or when all of Lincoln’s head shows, replace the tire now.', 'Read why');
        act.innerHTML = '<button class="btn primary tread-again">Try again</button>';
        act.querySelector('.tread-again').onclick = function () { o.remove(); st.busy = false; fb.innerHTML = ''; showDecide(); showStep(); };
        showStep();
      }, RM ? 50 : 2900);
    }
    function money(t, c) {
      var p = TPOS[st.cur], x = p[0] + 23, y = p[1] + 40;
      for (var i = 0; i < 14; i++) {
        var s = mk('text', { x: 0, y: 0, 'text-anchor': 'middle', style: 'font:900 44px system-ui,sans-serif;fill:#1d8a4f;stroke:#fff;stroke-width:4px;paint-order:stroke' }, st.fx); s.textContent = '$';
        s.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(.5)', opacity: 1 }, { transform: 'translate(' + (x + rnd(-160, 220)) + 'px,' + (y - rnd(160, 380)) + 'px) scale(1.2)', opacity: 0 }], { duration: rnd(900, 1500), delay: i * 50, easing: 'ease-out', fill: 'forwards' });
      }
      F.tone(1320, 0.12, 0.15, 'triangle'); setTimeout(function () { F.tone(1760, 0.3, 0.15, 'triangle'); }, 110);
      setTimeout(function () { st.fx.innerHTML = ''; }, 1700);
      say('<b>💸 Wasted money.</b> This tire still has ' + frac(t.min) + ' of tread at its lowest spot. That’s plenty. New tires cost about $100 to $250 each, plus mounting and balancing. ' + (c === 'now' ? 'Replacing a good tire throws that money away.' : 'It doesn’t need replacing any time soon.') + ' <div class="rightans">More than 4/32″ = keep it. 3/32″ to 4/32″ = replace soon. 2/32″ or less = replace now.</div>', 'bad');
      act.innerHTML = '<button class="btn primary tread-again">Try again</button>';
      act.querySelector('.tread-again').onclick = function () { fb.innerHTML = ''; showDecide(); showStep(); };
      showStep();
    }

    /* ---------- flow ---------- */
    function selectTire(i, first) {
      if (st.busy || st.quiz) return;
      var t = st.tires[i];
      if (t.done && !first) return say('<b>' + t.name + ' is done.</b> Pick a tire without a ✓.', '');
      unsel(); st.cur = i; st.gauge = null;
      setGauge(HOME_G[0], HOME_G[1]); setPenny(HOME_P[0], HOME_P[1]);
      drawCar(); drawTread(); drawPanel(); zoomHint();
      act.innerHTML = ''; if (!first) fb.innerHTML = '';
      checkReady(); showStep();
    }
    function stepText() {
      if (st.phase === 'done') return 'Read your results, or tap Do it again.';
      var t = cur(), miss = [0, 1, 2].filter(function (i) { return !t.read[i].length; }).map(function (i) { return GNAME[i]; });
      if (act.querySelector('.tread-again')) return 'Read why, then tap Try again below the picture.';
      if (t.done) return act.querySelector('.tread-next') ? 'Tap Next tire below the picture.' : 'All four tires done! Here come your results…';
      if (st.quiz) return 'What does the gauge read? Pick an answer below the picture.';
      if (st.gauge) return 'Tap the gauge to push it in.';
      if (st.sel) return 'Now tap a groove in the tread picture.';
      if (t.stage === 'cause') return 'What caused this wear? Pick an answer below the picture.';
      if (t.stage === 'decide') return 'Go by the LOWEST reading. Keep, replace soon, or replace now? Pick below.';
      if (miss.length) return t.name + ': drag (or tap) the gauge, then the ' + miss.join(', ') + ' groove' + (miss.length > 1 ? 's' : '') + '.';
      return st.pennyDown ? 'Penny test: drag the penny into a groove (or tap Pick up, then a groove).' : 'Penny test: tap the penny (or Flip) so Lincoln’s head points DOWN.';
    }
    function stepGlow() {
      if (st.phase === 'done') return nextOn([act.querySelector('.tread-again')]);
      var t = cur(), again = act.querySelector('.tread-again');
      if (again) return nextOn([again]);
      if (t.done) return nextOn([act.querySelector('.tread-next')]);
      if (st.quiz) return nextOn(act.querySelectorAll('[data-v]'));
      if (st.gauge) return nextOn([st.gaugeG, act.querySelector('.tread-push')]);
      if (st.sel) return nextOn([selEl()]);
      if (t.stage === 'cause') return nextOn(act.querySelectorAll('[data-w]'));
      if (t.stage === 'decide') return nextOn(act.querySelectorAll('[data-c]'));
      if (t.read.some(function (a) { return !a.length; })) return nextOn([st.gaugeG]);
      nextOn(st.pennyDown ? [st.pennyG, st.pickBtn] : [st.pennyG, st.flipBtn]);
    }
    function showStep() { var m = stepText(); stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); showStats(); stepGlow(); }
    function showStats() { stats.innerHTML = '<span>Tires done: ' + st.tires.filter(function (x) { return x.done; }).length + '/4</span><span>Mistakes: ' + st.mistakes + '</span><span>💦 Skids: ' + st.skids + '</span>'; }
    function finish() {
      st.phase = 'done'; showStep();
      var pct = Math.max(0, 100 - st.mistakes * 8);
      ui.setBest('sim:tread', pct); if (!st.mistakes) ui.confetti();
      var lab = { keep: 'Keep', soon: 'Replace soon', now: 'Replace now' };
      var rows = st.tires.map(function (t) { return '<tr><td>' + t.name + '</td><td>' + frac(t.min) + '</td><td>' + lab[answer(t)] + '</td><td>' + CAUSE[t.wear] + (ART[t.wear] ? '<br>' + art(t.wear, 90) : '') + '</td></tr>'; }).join('');
      fb.innerHTML = '<div class="msg good"><b>🎉 All four tires checked!</b> Mistakes: ' + st.mistakes + '.' +
        '<table class="tread-tbl"><tr><th>Tire</th><th>Lowest</th><th>Call</th><th>Wear cause</th></tr>' + rows + '</table>' +
        '<div class="rightans"><b>How to check tread:</b> put the gauge pin in a groove (not on a rib), push it in, and read where the scale meets the barrel. Measure the outer, center and inner grooves and go by the lowest reading. 2/32″ or less (all of Lincoln’s head shows) = replace now. 3/32″ to 4/32″ = replace soon. More than that = keep. Uneven wear tells you why: center = too much air, both edges = too little air, one edge = alignment, scalloped dips = suspension.</div></div>' +
        ui.sayBtn('All four tires checked! Mistakes: ' + st.mistakes + '. How to check tread: put the gauge pin in a groove, not on a rib, push it in, and read where the scale meets the barrel. Measure the outer, center and inner grooves and go by the lowest reading. 2 thirty-seconds or less, or all of Lincoln’s head showing, means replace now. 3 to 4 thirty-seconds means replace soon. More than that, keep it. Center wear means too much air. Both edges means too little air. One edge means alignment. Scalloped dips mean suspension.', 'Read');
      act.innerHTML = '<button class="btn primary tread-again">Do it again</button>';
      act.querySelector('.tread-again').onclick = reset;
      showStep();
    }
    reset();
  };
})();

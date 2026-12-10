/* asl.cool/carcare: Fire extinguisher PASS (2026-12-09).
   Six rounds: a trash can (A), a gasoline spill (B), a sparking power strip (C), magnesium shavings (D), a grease pan (K),
   and one fire that is too big to fight. Each round: where to stand, which extinguisher to grab (water, ABC, CO2, D, K),
   then Pull the pin, Aim at the base, Squeeze (press and hold), Sweep (slide side to side). Wrong extinguishers flare,
   explode or zap, with a short why. Flames, spray and smoke are drawn in SVG. Uses CC.simFx from sims.js. */
(function () {
  window.CC = window.CC || {};
  CC.sims = CC.sims || {};
  CC.simList = CC.simList || [];
  CC.simList.push({ id: 'fire', unit: 'safety', icon: '🧯', title: 'Fire extinguisher: PASS', sub: 'Pick the right one, then Pull, Aim, Squeeze, Sweep. Water on grease? 🔥' });

  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function addCss() {
    if (document.getElementById('fe-css')) return;
    var s = document.createElement('style'); s.id = 'fe-css';
    s.textContent =
      '.sim .fe-lbl{font:800 30px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:7px;paint-order:stroke;pointer-events:none}' +
      '.sim .fe-small{font:800 22px system-ui,sans-serif;fill:#fff;pointer-events:none}' +
      '.sim .fe-sub{font:600 22px system-ui,sans-serif;fill:#cfd3e0;pointer-events:none}' +
      '.sim .fe-ext{cursor:pointer}.sim .fe-ext:hover .fe-hl{opacity:1}.sim .fe-hl{opacity:0;transition:opacity .15s}' +
      '.sim .fe-grab{cursor:grab}.sim .fe-reticle{cursor:crosshair}' +
      '.sim .fe-pulse{animation:fepulse 1.2s ease-in-out infinite}@keyframes fepulse{50%{opacity:.4}}' +
      '.fe-recap{margin:6px 0 0 20px;padding:0}.fe-recap li{margin:2px 0}' +
      '@media (prefers-reduced-motion:reduce){.sim .fe-pulse{animation:none}}';
    document.head.appendChild(s);
  }
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/CO₂/g, 'C O 2').replace(/[☀-➿]|[\uD83C-\uDBFF][\uDC00-\uDFFF]|️/g, '').replace(/\s+/g, ' ').trim(); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var FIRES = {
    A: { cls: 'A', name: 'Trash can fire', what: 'A metal trash can full of paper is burning in a classroom.', x: 1000, y: 600, hw: 85, h: 240, n: 6 },
    B: { cls: 'B', name: 'Gasoline spill fire', what: 'Gasoline spilled on the garage floor and caught fire.', x: 1000, y: 806, hw: 220, h: 210, n: 9 },
    C: { cls: 'C', name: 'Electrical fire', what: 'A power strip with a battery charger plugged in is sparking and burning on the workbench.', x: 990, y: 590, hw: 95, h: 175, n: 6 },
    D: { cls: 'D', name: 'Burning metal', what: 'A pile of magnesium shavings in the metal shop caught fire. It burns blinding white.', x: 1000, y: 596, hw: 85, h: 160, n: 6 },
    K: { cls: 'K', name: 'Kitchen grease fire', what: 'A pan of cooking oil on the stove burst into flames.', x: 1000, y: 588, hw: 120, h: 230, n: 7 }
  };
  var AG = {
    water: { name: 'WATER', say: 'Water', l1: 'Class A only', l2: '(paper, wood)', body: '#c9ccd2', spray: '#86ccff', label: 'WATER' },
    abc: { name: 'ABC', say: 'A B C dry chemical', l1: 'Dry chemical', l2: 'Classes A, B, C', body: '#c8241b', spray: '#f3efe0', label: 'ABC' },
    co2: { name: 'CO₂', say: 'C O 2', l1: 'Carbon dioxide', l2: 'Classes B, C', body: '#c8241b', spray: '#ffffff', label: 'CO₂', horn: true },
    d: { name: 'CLASS D', say: 'Class D', l1: 'Dry powder', l2: 'burning metals', body: '#e2b400', spray: '#cfc8b8', label: 'D' },
    k: { name: 'CLASS K', say: 'Class K', l1: 'Wet chemical', l2: 'kitchen grease', body: '#c9ccd2', spray: '#e8f4ff', label: 'K' }
  };
  var CORRECT = { A: ['water', 'abc'], B: ['abc', 'co2'], C: ['abc', 'co2'], D: ['d'], K: ['k'] };
  var RIGHT = {
    A: 'For paper, wood, cloth, and trash (Class A), use <b>water</b> or <b>ABC</b>.',
    B: 'For gasoline, oil, and other flammable liquids (Class B), use <b>ABC</b> or <b>CO₂</b>.',
    C: 'For electrical fires (Class C), use <b>ABC</b> or <b>CO₂</b>. If you can do it safely, cut the power first.',
    D: 'For burning metals (Class D), use the <b>Class D</b> dry powder extinguisher.',
    K: 'For kitchen grease and cooking oil (Class K), use the <b>Class K</b> extinguisher.'
  };
  var TIP = {
    A: 'Paper and trash can smolder under the surface. Keep watching it for a few minutes.',
    B: 'Never use water on gasoline: it floats on water and spreads.',
    C: 'Next, unplug it or shut off the breaker so it can’t start again.',
    D: 'Metal fires burn super hot. Only Class D powder smothers them.',
    K: 'At home: turn off the burner, and for a small pan fire you can slide a metal lid over it. Never carry a burning pan.'
  };
  var FLAME = 'M 0,-1 C 0.15,-0.7 0.75,-0.45 0.75,-0.18 C 0.75,0.02 0.4,0.08 0,0.08 C -0.4,0.08 -0.75,0.02 -0.75,-0.18 C -0.75,-0.45 -0.15,-0.7 0,-1 Z';
  var EXT_AT = { x: 250, y: 545 }, NZ = { x: 600, y: 820 };

  CC.sims.fire = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addCss();
    box.innerHTML = '<div class="simbar"><div class="simstep" id="fe-step"></div><div class="simstats" id="fe-stats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="fe-svg" viewBox="0 0 1600 1000" aria-label="A small fire and a fire extinguisher"></svg></div>' +
      '<div id="fe-fb" class="simfb"></div><div class="actions" id="fe-act"></div>';
    var svg = document.getElementById('fe-svg'), stepEl = document.getElementById('fe-step'), fb = document.getElementById('fe-fb'), act = document.getElementById('fe-act'), statsEl = document.getElementById('fe-stats');
    var wrap = svg.closest('.simwrap');
    var st, r, L = {}, tok = 0, timers = [];

    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function lbl(parent, x, y, text, cls, anchor) { var t = mk('text', { x: x, y: y, 'text-anchor': anchor || 'middle', class: cls || 'fe-lbl' }, parent); t.textContent = text; return t; }
    function later(fn, ms) { var k = tok; var id = setTimeout(function () { if (k === tok && svg.isConnected) fn(); }, ms); timers.push(id); }
    function showStats() { statsEl.innerHTML = '<span>Round ' + Math.min(st.i + 1, st.rounds.length) + ' of ' + st.rounds.length + '</span><span>Mistakes: ' + st.mistakes + '</span><span>🔥 Flare-ups: ' + st.flares + '</span>'; }
    function setStep(text) { stepEl.innerHTML = '<b>' + ui.esc(text) + '</b> ' + ui.sayBtn(plain(text)); }
    function say(kind, title, body, right) {
      var mark = kind === 'bad' ? '✗ ' : kind === 'good' ? '✓ ' : '';
      fb.innerHTML = '<div class="msg ' + kind + '"><b>' + mark + title + '</b> ' + (body || '') + (right ? '<div class="rightans">' + right + '</div>' : '') + '</div>' +
        ui.sayBtn(plain(title + ' ' + (body || '') + ' ' + (right || '')), kind === 'bad' ? 'Read why' : 'Read');
    }
    /* glow the thing(s) to touch now; clears every other glow in this sim */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      [].forEach.call(els || [], function (e) { if (e) e.classList.add('cc-next'); });
    }
    function oops(title, body, right) { st.mistakes++; showStats(); F.tone(160, 0.18, 0.18, 'square'); say('bad', title, body, right); }
    function buttons(list) {
      act.innerHTML = list.map(function (b, i) { return '<button class="btn' + (b[2] ? ' primary' : '') + '" id="fe-b' + i + '">' + b[0] + '</button>'; }).join('');
      list.forEach(function (b, i) { document.getElementById('fe-b' + i).onclick = function () { if (r && r.busy) return; F.audio(); b[1](); }; });
      nextOn(act.querySelectorAll('button'));
    }
    function bigFail(title, body, right, retry) {
      r.busy = true; st.mistakes++; st.flares++; showStats();
      setStep('Watch what happens.'); nextOn([]);
      later(function () {
        fb.innerHTML = '<div class="msg bad boommsg"><b>' + title + '</b> ' + body + '<div class="rightans">' + right + '</div></div>' + ui.sayBtn(plain(title + ' ' + body + ' ' + right), 'Read why');
        act.innerHTML = '<button class="btn primary" id="fe-again">Try again</button>';
        document.getElementById('fe-again').onclick = function () { r.busy = false; retry(); };
        setStep('Read why, then tap Try again below the picture.'); nextOn([document.getElementById('fe-again')]);
      }, 1300);
    }

    /* ---------------- drawing ---------------- */
    function defs() {
      var d = mk('defs', {}, svg);
      d.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="feGlow"><stop offset="0" stop-color="#ffb347" stop-opacity=".75"/><stop offset=".6" stop-color="#ff7a1a" stop-opacity=".25"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="feGlowD"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".5" stop-color="#dfe8ff" stop-opacity=".35"/><stop offset="1" stop-color="#dfe8ff" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="feWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e0d3"/><stop offset="1" stop-color="#c9c1b0"/></linearGradient>' +
        '<linearGradient id="feSmoke" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2b30" stop-opacity=".95"/><stop offset="1" stop-color="#2b2b30" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="feCan" x1="0" x2="1"><stop offset="0" stop-color="#5b6068"/><stop offset=".45" stop-color="#b9bec5"/><stop offset="1" stop-color="#4c5158"/></linearGradient>';
    }
    function room(type) {
      var g = L.room, wallC = { A: '#ddd6c6', B: '#b9b3a6', C: '#c9cdd2', D: '#bfc4ca', K: '#ece6da' }[type];
      mk('rect', { width: 1600, height: 780, fill: wallC }, g);
      mk('rect', { width: 1600, height: 780, fill: 'url(#feWall)', opacity: 0.35 }, g);
      mk('rect', { y: 780, width: 1600, height: 220, fill: type === 'B' || type === 'D' ? '#8d8a84' : type === 'K' ? '#a8927a' : '#9c8f7e' }, g);
      mk('rect', { y: 772, width: 1600, height: 12, fill: '#6e665a' }, g);
      for (var i = 1; i < 8; i++) mk('line', { x1: 800 + (i - 4) * 120, y1: 784, x2: 800 + (i - 4) * 330, y2: 1000, stroke: '#00000018', 'stroke-width': 3 }, g);
      if (type === 'A') {
        mk('rect', { x: 120, y: 120, width: 560, height: 300, rx: 8, fill: '#f8f9fb', stroke: '#8a9099', 'stroke-width': 10 }, g);
        var t = lbl(g, 400, 260, 'Quiz Friday!', 'fe-lbl'); t.setAttribute('style', 'fill:#2457c5;stroke:none;font-size:44px');
        mk('rect', { x: 1250, y: 140, width: 260, height: 330, fill: '#7a5a3a', stroke: '#4a3520', 'stroke-width': 8 }, g);
        mk('path', { d: 'M 918,600 L 940,780 L 1060,780 L 1082,600 Z', fill: 'url(#feCan)', stroke: '#33373c', 'stroke-width': 4 }, L.back);
        for (var j = 0; j < 5; j++) mk('line', { x1: 940 + j * 30, y1: 612, x2: 952 + j * 24, y2: 770, stroke: '#3c4148', 'stroke-width': 3 }, L.front);
        mk('path', { d: 'M 918,600 L 940,780 L 1060,780 L 1082,600 Z', fill: 'url(#feCan)', stroke: '#33373c', 'stroke-width': 4, opacity: 0.92 }, L.front);
        mk('ellipse', { cx: 1000, cy: 600, rx: 84, ry: 14, fill: 'none', stroke: '#33373c', 'stroke-width': 6 }, L.front);
        [[880, 770, 20], [1120, 775, -30], [1150, 760, 50]].forEach(function (p) { mk('rect', { x: p[0], y: p[1], width: 34, height: 24, fill: '#fff', stroke: '#bbb', transform: 'rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')' }, g); });
      } else if (type === 'B') {
        mk('rect', { x: 1130, y: 130, width: 400, height: 330, fill: '#b08a5a', stroke: '#6b5436', 'stroke-width': 6 }, g);
        for (var a = 0; a < 12; a++) for (var b = 0; b < 9; b++) mk('circle', { cx: 1150 + a * 33, cy: 150 + b * 35, r: 4, fill: '#5a4426' }, g);
        mk('ellipse', { cx: 1000, cy: 812, rx: 250, ry: 38, fill: '#6f6a3a', opacity: 0.75 }, L.back);
        var can = mk('g', { transform: 'translate(1300,760) rotate(-78)' }, L.front);
        mk('rect', { x: -60, y: -40, width: 120, height: 110, rx: 12, fill: '#c62a1d', stroke: '#6e130c', 'stroke-width': 4 }, can);
        mk('rect', { x: 20, y: -62, width: 22, height: 26, fill: '#e0c020', stroke: '#6e130c', 'stroke-width': 3 }, can);
        var gt = mk('text', { x: 0, y: 25, 'text-anchor': 'middle', style: 'font:900 22px system-ui;fill:#fff' }, can); gt.textContent = 'GAS';
      } else if (type === 'C' || type === 'D') {
        mk('rect', { x: 640, y: 600, width: 720, height: 26, fill: type === 'C' ? '#8b5a2b' : '#6f7378', stroke: '#3a2a16', 'stroke-width': 4 }, L.back);
        mk('rect', { x: 670, y: 626, width: 26, height: 156, fill: '#4a4f55' }, L.back); mk('rect', { x: 1304, y: 626, width: 26, height: 156, fill: '#4a4f55' }, L.back);
        if (type === 'C') {
          mk('rect', { x: 965, y: 420, width: 70, height: 110, rx: 8, fill: '#f3f3f0', stroke: '#9a9a96', 'stroke-width': 4 }, g);
          mk('rect', { x: 985, y: 445, width: 8, height: 18, fill: '#333' }, g); mk('rect', { x: 1007, y: 445, width: 8, height: 18, fill: '#333' }, g);
          mk('rect', { x: 980, y: 478, width: 40, height: 34, rx: 6, fill: '#222' }, g);
          mk('path', { d: 'M 1000,512 C 1000,560 960,560 940,588', stroke: '#1d1d1d', 'stroke-width': 9, fill: 'none' }, L.back);
          mk('rect', { x: 880, y: 578, width: 220, height: 24, rx: 6, fill: '#e9e9e4', stroke: '#888', 'stroke-width': 3 }, L.front);
          for (var o = 0; o < 4; o++) mk('rect', { x: 902 + o * 48, y: 584, width: 20, height: 12, rx: 3, fill: '#555' }, L.front);
          mk('rect', { x: 1120, y: 540, width: 110, height: 60, rx: 8, fill: '#1e1f22', stroke: '#000', 'stroke-width': 3 }, L.back);
          mk('rect', { x: 1135, y: 520, width: 80, height: 30, rx: 5, fill: '#e4a11b' }, L.back);
          mk('path', { d: 'M 1120,575 C 1080,575 1090,590 1060,590', stroke: '#1d1d1d', 'stroke-width': 7, fill: 'none' }, L.back);
        } else {
          for (var m = 0; m < 40; m++) { var mx = 1000 + rnd(-90, 90), my = 598 - rnd(0, 26) * (1 - Math.abs(mx - 1000) / 100); mk('path', { d: 'M ' + mx + ',' + my + ' q 8,-10 16,0 q -6,6 -16,0', stroke: '#d6dade', 'stroke-width': 3, fill: 'none' }, L.front); }
          mk('rect', { x: 1180, y: 520, width: 120, height: 80, rx: 8, fill: '#3d5f86', stroke: '#1b2c40', 'stroke-width': 4 }, L.back);
          mk('circle', { cx: 1240, cy: 520, r: 46, fill: '#9aa0a8', stroke: '#444', 'stroke-width': 4 }, L.back);
          mk('rect', { x: 120, y: 140, width: 380, height: 110, rx: 8, fill: '#f4d03f', stroke: '#222', 'stroke-width': 6 }, g);
          var wt = lbl(g, 310, 210, 'MAGNESIUM AREA', 'fe-lbl'); wt.setAttribute('style', 'fill:#222;stroke:none;font-size:34px');
        }
      } else if (type === 'K') {
        for (var tx = 0; tx < 1600; tx += 80) mk('line', { x1: tx, y1: 300, x2: tx, y2: 600, stroke: '#00000012', 'stroke-width': 3 }, g);
        for (var ty = 300; ty < 600; ty += 60) mk('line', { x1: 0, y1: ty, x2: 1600, y2: ty, stroke: '#00000012', 'stroke-width': 3 }, g);
        mk('rect', { x: 0, y: 40, width: 1600, height: 230, fill: '#7a8f9e', stroke: '#4c5c68', 'stroke-width': 6 }, g);
        for (var c = 0; c < 6; c++) mk('rect', { x: 30 + c * 265, y: 60, width: 240, height: 190, rx: 6, fill: '#8ea3b2', stroke: '#4c5c68', 'stroke-width': 4 }, g);
        mk('rect', { x: 560, y: 610, width: 880, height: 170, fill: '#e9e6df', stroke: '#9a958a', 'stroke-width': 4 }, L.back);
        mk('rect', { x: 780, y: 600, width: 440, height: 180, fill: '#2a2b2f', stroke: '#111', 'stroke-width': 4 }, L.back);
        mk('rect', { x: 770, y: 598, width: 460, height: 16, rx: 4, fill: '#16171a' }, L.back);
        mk('ellipse', { cx: 1000, cy: 604, rx: 110, ry: 10, fill: '#ff5a1a', opacity: 0.6 }, L.back);
        mk('ellipse', { cx: 1000, cy: 590, rx: 140, ry: 26, fill: '#3a3a3e', stroke: '#111', 'stroke-width': 5 }, L.back);
        mk('ellipse', { cx: 1000, cy: 588, rx: 124, ry: 18, fill: '#b8860b' }, L.back);
        mk('path', { d: 'M 1000,590 m -140,0 a 140,26 0 0 0 280,0 l -10,22 a 130,22 0 0 1 -260,0 Z', fill: '#2c2c30', stroke: '#111', 'stroke-width': 4 }, L.front);
        mk('rect', { x: 1136, y: 582, width: 190, height: 18, rx: 9, fill: '#1c1c1f', transform: 'rotate(-6 1136 590)' }, L.front);
      }
    }
    function makeFire(f, big) {
      var g = L.fire, isD = f.cls === 'D';
      r.glow = mk('ellipse', { cx: f.x, cy: f.y - f.h * 0.35, rx: f.hw * 2.4 + 120, ry: f.h * 1.0, fill: isD ? 'url(#feGlowD)' : 'url(#feGlow)' }, g);
      r.tongues = [];
      for (var i = 0; i < f.n; i++) {
        var xi = f.x - f.hw + 2 * f.hw * (i + 0.5) / f.n, ctr = 1 - 0.35 * Math.abs(i - (f.n - 1) / 2) / ((f.n - 1) / 2 || 1);
        var tg = mk('g', {}, g);
        mk('path', { d: FLAME, fill: isD ? '#e6ecff' : '#ff4d12', opacity: 0.92 }, tg);
        mk('path', { d: FLAME, fill: isD ? '#ffffff' : '#ff9d1c', transform: 'scale(.72,.78)' }, tg);
        mk('path', { d: FLAME, fill: isD ? '#ffffff' : '#ffe680', transform: 'scale(.42,.5)' }, tg);
        r.tongues.push({ g: tg, x: xi, hp: 1, w: (2 * f.hw / f.n) * 0.9 + 22, hm: rnd(0.8, 1.1) * ctr, ph: rnd(0, 6.3), sp: rnd(7, 11), relight: 0 });
      }
    }
    function drawExt(parent, ag, mini) {
      var a = AG[ag], g = mk('g', {}, parent), parts = {};
      if (!mini) mk('ellipse', { cx: 0, cy: 520, rx: 150, ry: 30, fill: 'rgba(0,0,0,.25)' }, g);
      mk('path', { d: 'M -110,70 Q -110,0 -40,-6 L 40,-6 Q 110,0 110,70 L 110,520 L -110,520 Z', fill: a.body, stroke: '#00000066', 'stroke-width': 5 }, g);
      mk('rect', { x: -84, y: 40, width: 22, height: 440, rx: 11, fill: '#ffffff', opacity: 0.25 }, g);
      if (ag === 'k') mk('rect', { x: -110, y: 330, width: 220, height: 34, fill: '#1c1c1f' }, g);
      mk('rect', { x: -82, y: 110, width: 164, height: 190, rx: 10, fill: '#fbfbf7', stroke: '#333', 'stroke-width': 3 }, g);
      var tl = mk('text', { x: 0, y: a.label.length > 3 ? 222 : 236, 'text-anchor': 'middle', style: 'font:900 ' + (a.label.length > 3 ? 44 : 78) + 'px system-ui,sans-serif;fill:' + (ag === 'd' ? '#8a6d00' : ag === 'water' ? '#1f5fbf' : '#b01d14') + ';pointer-events:none' }, g); tl.textContent = a.label;
      mk('rect', { x: -26, y: -40, width: 52, height: 36, fill: '#2b2b2e' }, g);
      mk('rect', { x: -60, y: -82, width: 120, height: 48, rx: 10, fill: '#3a3b3f', stroke: '#111', 'stroke-width': 3 }, g);
      /* carry handle (fixed) and squeeze lever (moves) */
      mk('path', { d: 'M -40,-56 L -185,-36', stroke: '#1d1d20', 'stroke-width': 22, 'stroke-linecap': 'round' }, g);
      parts.lever = mk('g', {}, g);
      mk('path', { d: 'M 46,-92 L -190,-112', stroke: '#2a2a2e', 'stroke-width': 20, 'stroke-linecap': 'round' }, parts.lever);
      if (ag !== 'co2') { mk('circle', { cx: 0, cy: -46, r: 0, fill: 'none' }, g); var gg = mk('g', { transform: 'translate(-8,-58)' }, g); mk('circle', { r: 17, fill: '#fff', stroke: '#111', 'stroke-width': 3 }, gg); mk('path', { d: 'M -12,-4 A 13,13 0 0 1 12,-4', stroke: '#2fa86a', 'stroke-width': 5, fill: 'none' }, gg); mk('line', { x1: 0, y1: 2, x2: 6, y2: -10, stroke: '#c00', 'stroke-width': 3 }, gg); }
      /* pin + ring */
      parts.pin = mk('g', {}, g);
      mk('line', { x1: -50, y1: -72, x2: 78, y2: -72, stroke: '#c8ccd2', 'stroke-width': 7 }, parts.pin);
      mk('circle', { cx: 100, cy: -72, r: 22, fill: 'none', stroke: '#d7dbe0', 'stroke-width': 8 }, parts.pin);
      mk('path', { d: 'M 76,-80 L 84,-60', stroke: '#2fbf57', 'stroke-width': 5 }, parts.pin);
      if (mini) {
        if (a.horn) mk('path', { d: 'M 60,-40 C 150,-20 150,140 130,240 L 110,330 L 160,330 Z', fill: '#1d1d20', stroke: '#111', 'stroke-width': 4 }, g);
        else mk('path', { d: 'M 60,-40 C 160,-10 150,160 130,320', stroke: '#1d1d20', 'stroke-width': 16, fill: 'none', 'stroke-linecap': 'round' }, g);
      }
      parts.g = g;
      return parts;
    }
    function drawNozzle(parent, ag) {
      var g = mk('g', {}, parent);
      if (AG[ag].horn) {
        mk('rect', { x: -40, y: -14, width: 50, height: 28, rx: 6, fill: '#1d1d20' }, g);
        mk('path', { d: 'M 10,-12 L 160,-40 L 160,40 L 10,12 Z', fill: '#202024', stroke: '#000', 'stroke-width': 4 }, g);
        mk('rect', { x: -40, y: -14, width: 40, height: 28, rx: 6, fill: '#e2b400', opacity: 0.0 }, g);
        r.tipLen = 160;
      } else {
        mk('rect', { x: -40, y: -16, width: 120, height: 32, rx: 10, fill: '#1d1d20' }, g);
        mk('rect', { x: 76, y: -11, width: 26, height: 22, rx: 5, fill: '#3a3b3f' }, g);
        r.tipLen = 100;
      }
      /* gloved hand holding it */
      mk('path', { d: 'M -30,10 C -40,60 -10,90 30,80 L 50,20 Z', fill: '#e1793a', stroke: '#7a3a14', 'stroke-width': 4 }, g);
      return g;
    }
    function passBadge(stepIx) {
      L.badge.innerHTML = '';
      var W = [['P', 'Pull'], ['A', 'Aim'], ['S', 'Squeeze'], ['S', 'Sweep']];
      W.forEach(function (w, i) {
        var x = 24 + i * 150, on = i === stepIx, done = i < stepIx;
        mk('rect', { x: x, y: 22, width: 138, height: 70, rx: 12, fill: done ? '#1f7a4a' : on ? '#ffcf33' : 'rgba(16,18,28,.75)', stroke: '#ffffff55', 'stroke-width': 3 }, L.badge);
        var t = mk('text', { x: x + 28, y: 72, 'text-anchor': 'middle', style: 'font:900 42px system-ui,sans-serif;fill:' + (on ? '#1d1d24' : '#fff') + ';pointer-events:none' }, L.badge); t.textContent = w[0];
        var t2 = mk('text', { x: x + 92, y: 66, 'text-anchor': 'middle', style: 'font:800 21px system-ui,sans-serif;fill:' + (on ? '#1d1d24' : '#fff') + ';pointer-events:none' }, L.badge); t2.textContent = w[1];
      });
    }

    /* ---------------- particles + main loop ---------------- */
    function spawnSpray(ag, from, to) {
      var c = mk('circle', { cx: 0, cy: 0, r: ag === 'co2' ? rnd(10, 22) : ag === 'water' ? rnd(4, 8) : rnd(7, 14), fill: AG[ag].spray, opacity: ag === 'co2' ? 0.55 : 0.85 }, L.spray);
      var dx = to.x - from.x, dy = to.y - from.y, len = Math.hypot(dx, dy) || 1, sp = (ag === 'co2' || ag === 'k') ? 0.12 : 0.07;
      var ang = Math.atan2(dy, dx) + rnd(-sp, sp), v = len / rnd(0.32, 0.42);
      r.parts.push({ el: c, x: from.x, y: from.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, life: 0, max: len / v, kind: 's', ag: ag });
    }
    function spawnPuff(x, y, color, op, big) {
      var c = mk('circle', { cx: 0, cy: 0, r: big ? rnd(24, 46) : rnd(14, 28), fill: color, opacity: op }, L.smoke);
      r.parts.push({ el: c, x: x, y: y, vx: rnd(-30, 30), vy: rnd(-150, -80), life: 0, max: rnd(1.8, 3), kind: 'p', op: op, grow: rnd(0.6, 1.2) });
    }
    function tick(now, dt) {
      var f = r.f, t = now / 1000, total = 0, alive = 0;
      r.flare += ((r.flareTo || 1) - r.flare) * Math.min(1, dt * 2.5);
      /* spraying */
      if (r.spraying) {
        var dx = r.aim.x - NZ.x, dy = r.aim.y - NZ.y, an = Math.atan2(dy, dx), tip = { x: NZ.x + Math.cos(an) * r.tipLen, y: NZ.y + Math.sin(an) * r.tipLen };
        r.emit += dt * (r.ag === 'water' ? 150 : 110);
        while (r.emit > 1) { r.emit--; if (r.parts.length < 220) spawnSpray(r.ag, tip, r.aim); }
        if (Math.random() < dt * 6) { var u = AG[r.ag].spray; spawnPuff(r.aim.x + rnd(-20, 20), r.aim.y - 10, u, 0.35, false); }
        if (!r.demo && r.phase === 'pass') {
          r.charge -= dt;
          var vx = Math.abs(r.aim.x - r.lastAx) / Math.max(dt, 0.001); r.lastAx = r.aim.x; r.speed = r.speed * 0.85 + vx * 0.15;
          var atBase = Math.abs(r.aim.y - f.y) <= 70 && Math.abs(r.aim.x - f.x) <= f.hw + 55;
          var high = !atBase && r.aim.y < f.y - 70 && Math.abs(r.aim.x - f.x) <= f.hw + 90;
          var sweeping = r.speed > 130, reach = Math.max(70, f.hw * 0.6);
          if (high) { r.highT += dt; if (r.highT > 1.1 && !r.highWarn) { r.highWarn = true; oops('The spray is going right through the flames.', 'Flames are burning gas. Spraying them does almost nothing, and the fire keeps burning. The fuel is at the bottom.', 'Aim at the <b>base</b> of the fire, where the flames start.'); } }
          if (atBase && !sweeping) { r.stillT += dt; if (r.stillT > 2 && !r.stillHint) { r.stillHint = true; say('', 'Sweep!', 'Holding still only puts out one spot, and the rest of the fire spreads back. Slide side to side across the whole base.'); } } else r.stillT = 0;
          r.tongues.forEach(function (tg) { tg.hit = atBase && tg.hp > 0 && Math.abs(tg.x - r.aim.x) < reach; if (tg.hit) { tg.hp -= dt * (sweeping ? 1.15 : 0.2); tg.relight = 0; } });
          var pct = Math.max(0, r.charge / r.chargeMax);
          if (r.chargeBar) r.chargeBar.setAttribute('width', 300 * pct);
          if (r.phaseStep === 2 && (sweeping || r.stillT > 0.6)) { r.phaseStep = 3; passBadge(3); setStep('S = SWEEP: keep holding and slide side to side across the base (or hold Squeeze and sweep).'); }
          if (r.charge <= 0) { r.spraying = false; outOfSpray(); }
        }
      } else r.tongues.forEach(function (tg) { tg.hit = false; });
      /* flames */
      r.tongues.forEach(function (tg, i) {
        if (r.phase === 'pass' && !tg.hit) {
          if (tg.hp > 0) tg.hp = Math.min(1, tg.hp + dt * 0.12);
          else {
            var nb = (r.tongues[i - 1] && r.tongues[i - 1].hp > 0.35) || (r.tongues[i + 1] && r.tongues[i + 1].hp > 0.35);
            if (nb) { tg.relight += dt; if (tg.relight > 1.6) { tg.hp = 0.3; tg.relight = 0; } }
          }
        }
        if (tg.hp < 0) tg.hp = 0;
        total += tg.hp; if (tg.hp > 0) alive++;
        var fl = RM ? 1 : 1 + 0.13 * Math.sin(t * tg.sp + tg.ph) + 0.07 * Math.sin(t * tg.sp * 2.3 + tg.ph * 2);
        var H = f.h * tg.hm * Math.pow(tg.hp, 0.7) * fl * r.flare, W = tg.w * (0.55 + 0.45 * tg.hp) * (0.8 + 0.2 * r.flare);
        var sk = RM ? 0 : Math.sin(t * 2.1 + tg.ph) * 7;
        if (H < 3) tg.g.setAttribute('display', 'none');
        else { tg.g.removeAttribute('display'); tg.g.setAttribute('transform', 'translate(' + tg.x + ',' + f.y + ') skewX(' + sk + ') scale(' + W + ',' + H + ')'); }
      });
      r.glow.setAttribute('opacity', Math.min(1, (total / r.tongues.length) * (0.8 + (RM ? 0 : 0.12 * Math.sin(t * 9))) * r.flare));
      /* smoke */
      if (!RM && Math.random() < dt * (2 + 7 * total / r.tongues.length) * (r.big ? 3 : 1)) {
        var tt = r.tongues[Math.floor(Math.random() * r.tongues.length)];
        if (tt.hp > 0) spawnPuff(tt.x + rnd(-20, 20), f.y - f.h * tt.hm * tt.hp * r.flare * 0.9, f.cls === 'D' ? '#e8e8ee' : '#3d3d44', f.cls === 'D' ? 0.35 : 0.5, r.big);
      }
      /* sparks for electrical */
      if (f.cls === 'C' && alive && Math.random() < dt * 0.6) F.sparks(L.fx, f.x + rnd(-80, 80), f.y - 6, 6);
      /* particles */
      for (var k = r.parts.length - 1; k >= 0; k--) {
        var p = r.parts[k]; p.life += dt;
        if (p.life >= p.max) { p.el.remove(); r.parts.splice(k, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        var q = p.life / p.max;
        if (p.kind === 's') { p.el.setAttribute('cx', p.x); p.el.setAttribute('cy', p.y); p.el.setAttribute('opacity', (p.ag === 'co2' ? 0.55 : 0.85) * (1 - q * 0.6)); }
        else { p.vx *= 0.99; p.el.setAttribute('cx', p.x); p.el.setAttribute('cy', p.y); p.el.setAttribute('transform', ''); p.el.setAttribute('r', (p.el.r0 || (p.el.r0 = +p.el.getAttribute('r'))) * (1 + q * 2 * p.grow)); p.el.setAttribute('opacity', p.op * (1 - q)); }
      }
      /* nozzle + hose */
      if (r.noz) {
        var a2 = Math.atan2(r.aim.y - NZ.y, r.aim.x - NZ.x) * 180 / Math.PI;
        r.noz.setAttribute('transform', 'translate(' + NZ.x + ',' + NZ.y + ') rotate(' + a2 + ')');
        var ox = EXT_AT.x + 60, oy = EXT_AT.y - 40, ca = Math.cos(a2 * Math.PI / 180), sa = Math.sin(a2 * Math.PI / 180);
        r.hose.setAttribute('d', 'M ' + ox + ',' + oy + ' C ' + (ox + 90) + ',' + (oy + 10) + ' ' + (NZ.x - 40 * ca - 120) + ',' + (NZ.y - 40 * sa + 60) + ' ' + (NZ.x - 38 * ca) + ',' + (NZ.y - 38 * sa));
      }
      if (r.phase === 'pass' && !r.demo && alive === 0 && !r.outDone) { r.outDone = true; fireOut(); }
    }
    function loop() {
      var k = tok, last = null;
      requestAnimationFrame(function f(now) {
        if (k !== tok || !svg.isConnected) { if (!svg.isConnected) hissOff(); return; }
        var dt = last === null ? 0 : Math.min(0.05, (now - last) / 1000); last = now;
        tick(now, dt);
        requestAnimationFrame(f);
      });
    }

    /* ---------------- rounds ---------------- */
    function buildScene() {
      tok++; timers.forEach(clearTimeout); timers = [];
      svg.innerHTML = ''; defs();
      L = {};
      L.room = mk('g', {}, svg); L.back = mk('g', {}, svg); L.fire = mk('g', {}, svg); L.front = mk('g', {}, svg);
      L.smoke = mk('g', {}, svg); L.spray = mk('g', {}, svg); L.ext = mk('g', {}, svg); L.fx = mk('g', {}, svg); L.ui = mk('g', {}, svg); L.badge = mk('g', {}, svg);
      var f = r.f;
      room(f.cls);
      if (r.big) { f = r.f = { cls: f.cls, name: f.name, what: f.what, x: f.x, y: f.y, hw: f.hw * 2.4 + 60, h: 680, n: f.n + 4 }; }
      makeFire(f);
      if (r.big) { var sm = mk('rect', { width: 1600, height: 380, fill: 'url(#feSmoke)' }, L.smoke); if (!RM) sm.animate([{ opacity: 0.75 }, { opacity: 1 }], { duration: 1800, direction: 'alternate', iterations: Infinity }); }
      r.parts = []; r.flare = 1; r.flareTo = 1; r.noz = null; r.spraying = false; r.emit = 0;
      loop();
    }
    function startRound() {
      var spec = st.rounds[st.i];
      r = { type: spec.type, big: spec.big, f: FIRES[spec.type], phase: 'stance', busy: false };
      showStats(); act.innerHTML = '';
      buildScene();
      var head = 'Round ' + (st.i + 1) + ' of ' + st.rounds.length + ': ';
      if (r.big) {
        setStep(head + 'This fire reaches the ceiling. What do you do? Pick below the picture.');
        say('', '🔥 ' + r.f.name + ', but BIG.', r.f.what + ' It has spread fast and the room is filling with smoke.');
        buttons(shuffle([
          ['🚪 Get out, close the door, pull the fire alarm, call 911', function () {
            sfx.click(); st.cleanRounds++;
            say('good', 'Right: get out.', 'A fire this big is not one to fight. A small extinguisher sprays for only about 10 seconds. Closing the door slows the fire and smoke. Pull the alarm on your way out and call 911 from outside.');
            buttons([[st.i + 1 < st.rounds.length ? 'Next fire ➜' : 'See my results', nextRound, true]]);
            setStep(st.i + 1 < st.rounds.length ? 'Tap Next fire below the picture.' : 'Tap See my results below the picture.');
          }, false],
          ['🧯 Fight it from 6 to 8 feet back', function () { oops('Too big to fight.', 'This fire is taller than you and spreading. A small extinguisher only lasts about 10 seconds. Only fight a small fire (about trash-can size), with a clear exit behind you.', 'Get out, close the door, pull the alarm, and call 911.'); }],
          ['🏃 Run closer and spray the whole extinguisher at it', function () { oops('That’s how people get trapped.', 'Smoke and heat can knock you out in a minute or two. Getting closer to a big fire puts the fire between you and safety.', 'Get out, close the door, pull the alarm, and call 911.'); }]
        ]));
        return;
      }
      setStep(head + r.f.name + '. Where do you stand? Pick below the picture.');
      say('', '🔥 ' + r.f.name + '.', r.f.what + ' It’s small, and you’ve been trained. Where do you stand?');
      buttons(shuffle([
        ['📏 About 6 to 8 feet back, with an exit behind me', function () { sfx.click(); say('good', 'Good spot.', 'Six to 8 feet away keeps you out of the heat, and the exit behind you means you can back out if it grows.'); pickPhase(); }],
        ['🤏 Right up close, about 2 feet away, so I can’t miss', function () { oops('Too close.', 'The heat can burn you, and the blast from the extinguisher can scatter burning stuff toward you.', 'Start about <b>6 to 8 feet</b> back. Move in as the fire shrinks.'); }],
        ['🚪 On the far side, so the fire is between me and the door', function () { oops('You’d be trapped.', 'If the fire grows, it blocks your only way out.', 'Always keep an <b>exit behind you</b>, about 6 to 8 feet from the fire.'); }]
      ]));
    }
    function nextRound() { st.i++; if (st.i >= st.rounds.length) return finish(); startRound(); }

    function pickPhase() {
      r.phase = 'pick'; act.innerHTML = '';
      setStep('Which extinguisher fits this ' + r.f.name.toLowerCase() + '? Tap one.');
      L.ui.innerHTML = '';
      var p = mk('g', {}, L.ui);
      mk('rect', { x: 0, y: 826, width: 1600, height: 174, fill: 'rgba(12,14,24,.88)' }, p);
      ['water', 'abc', 'co2', 'd', 'k'].forEach(function (ag, i) {
        var x = 10 + i * 318, g = mk('g', { class: 'fe-ext', role: 'button', tabindex: 0, 'aria-label': AG[ag].say + ' extinguisher' }, p);
        mk('rect', { x: x, y: 834, width: 306, height: 158, rx: 14, fill: '#ffffff', opacity: 0.06 }, g);
        mk('rect', { x: x, y: 834, width: 306, height: 158, rx: 14, fill: 'none', stroke: '#ffcf33', 'stroke-width': 4, class: 'fe-hl' }, g);
        var e = drawExt(g, ag, true); e.g.setAttribute('transform', 'translate(' + (x + 70) + ',875) scale(.21)');
        lbl(g, x + 128, 885, AG[ag].name, 'fe-small', 'start').setAttribute('style', 'font-size:26px');
        lbl(g, x + 128, 925, AG[ag].l1, 'fe-sub', 'start');
        lbl(g, x + 128, 955, AG[ag].l2, 'fe-sub', 'start');
        function go() { if (r.busy || r.phase !== 'pick') return; F.audio(); choose(ag); }
        g.addEventListener('click', go);
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
      });
      nextOn(L.ui.querySelectorAll('.fe-ext'));
    }
    function choose(ag) {
      var c = r.f.cls, ok = CORRECT[c].indexOf(ag) >= 0;
      if (ok) {
        sfx.clip();
        var extra = ag === 'co2' ? ' Hold the hose, not the plastic horn: CO₂ comes out freezing cold.' : ag === 'water' ? ' Water cools and soaks paper, wood, and trash.' : ag === 'abc' ? ' ABC dry chemical works on A, B, and C fires.' : ag === 'd' ? ' Class D powder smothers burning metal.' : ' Class K wet chemical cools the grease and seals the top.';
        say('good', AG[ag].name + ' is right for a Class ' + c + ' fire.', extra);
        return passPhase(ag);
      }
      var bad = {
        'water-B': ['flare', '💥 The fire spread!', 'Gasoline floats on water. The water splashed the burning gas and spread it across the floor. Water is only for Class A fires (paper, wood, trash).'],
        'water-K': ['boom', '💥 Grease fireball!', 'Water sinks under hot grease and instantly boils into steam. The steam blasts the burning grease up and out in a fireball. Never put water on a grease fire.'],
        'water-C': ['zap', '⚡ ZAP!', 'Water conducts electricity. The current can travel back up the water stream and shock you. Never use water on an electrical fire.'],
        'water-D': ['boom', '💥 Explosion!', 'Burning magnesium reacts with water and makes hydrogen gas, which explodes. Water makes a metal fire much worse.'],
        'co2-D': ['flare', '🔥 It flared up!', 'Burning magnesium is so hot it can even burn in CO₂. The CO₂ didn’t put it out.'],
        'abc-D': ['flare', '🔥 It kept burning!', 'Burning metal is far hotter than normal fires. ABC powder can’t smother it.'],
        'co2-K': ['flare', '🔥 It flared up!', 'The blast of CO₂ can push burning grease out of the pan and spread the fire. The grease stays hot enough to light again.']
      }[ag + '-' + c];
      if (bad) return wrongDemo(ag, bad);
      var mild = {
        'co2-A': ['Not the best pick.', 'CO₂ is rated for B and C fires. It blows away and doesn’t soak paper or wood, so buried embers can light back up.'],
        'abc-K': ['Not the right one.', 'ABC powder can knock down a grease fire, but the grease is so hot it can light again. Class K cools the grease and seals the top.'],
        'k-A': ['Wrong extinguisher.', 'Class K is made for kitchen grease and cooking oil fires. Save it for the kitchen.'],
        'k-B': ['Wrong extinguisher.', 'Class K is made for kitchen grease and cooking oil, not a gasoline spill.'],
        'k-C': ['Wrong extinguisher.', 'Class K is a wet chemical. Liquid on a live electrical fire can shock you.'],
        'd-A': ['Wrong extinguisher.', 'Class D is only for burning metals like magnesium.'],
        'd-B': ['Wrong extinguisher.', 'Class D is only for burning metals like magnesium.'],
        'd-C': ['Wrong extinguisher.', 'Class D is only for burning metals like magnesium.'],
        'd-K': ['Wrong extinguisher.', 'Class D is only for burning metals like magnesium.']
      }[ag + '-' + c] || ['Wrong extinguisher.', 'That one isn’t rated for a Class ' + c + ' fire.'];
      oops(mild[0], mild[1], RIGHT[c]);
    }
    function mountExt(ag) {
      L.ui.innerHTML = ''; L.ext.innerHTML = '';
      r.ag = ag;
      r.hose = mk('path', { d: '', stroke: '#1d1d20', 'stroke-width': 18, fill: 'none', 'stroke-linecap': 'round' }, L.ext);
      r.ext = drawExt(L.ext, ag, false); r.ext.g.setAttribute('transform', 'translate(' + EXT_AT.x + ',' + EXT_AT.y + ')');
      r.noz = drawNozzle(L.ext, ag);
      r.aim = { x: r.f.x, y: r.f.y - r.f.h * 0.75 }; r.lastAx = r.aim.x;
    }
    function wrongDemo(ag, bad) {
      r.busy = true; mountExt(ag);
      r.ext.pin.setAttribute('display', 'none'); r.ext.lever.setAttribute('transform', 'rotate(8 46 -92)');
      r.aim = { x: r.f.x, y: r.f.y - 20 }; r.demo = true; r.spraying = true;
      later(function () {
        r.spraying = false; r.ext.lever.setAttribute('transform', '');
        var f = r.f;
        if (bad[0] === 'zap') {
          var pts = [], x = f.x, y = f.y - 20, n = 9;
          for (var i = 0; i <= n; i++) pts.push((x + (NZ.x + 80 - x) * i / n + (i && i < n ? rnd(-30, 30) : 0)) + ',' + (y + (NZ.y - 20 - y) * i / n + (i && i < n ? rnd(-30, 30) : 0)));
          var bolt = mk('polyline', { points: pts.join(' '), fill: 'none', stroke: '#fffbe0', 'stroke-width': 10, 'stroke-linejoin': 'round' }, L.fx);
          var bolt2 = mk('polyline', { points: pts.join(' '), fill: 'none', stroke: '#7fd3ff', 'stroke-width': 22, opacity: 0.5, 'stroke-linejoin': 'round' }, L.fx);
          [bolt, bolt2].forEach(function (b) { b.animate([{ opacity: 1 }, { opacity: 0.1 }, { opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }, { opacity: 0 }], { duration: 1100, fill: 'forwards' }); });
          var flash = document.createElement('div'); flash.className = 'simflash'; (wrap || document.body).appendChild(flash); setTimeout(function () { flash.remove(); }, 700);
          if (wrap) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
          F.sparks(L.fx, f.x, f.y - 10, 22); F.sparks(L.fx, NZ.x + 60, NZ.y - 10, 14);
          F.noise(0.5, 0.5, 6000); F.tone(60, 0.6, 0.3, 'sawtooth');
          var t = mk('text', { x: 800, y: 330, 'text-anchor': 'middle', class: 'boomtxt' }, L.fx); t.textContent = 'ZAP!';
          t.animate([{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(-6deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' });
        } else if (bad[0] === 'boom') {
          r.flareTo = 2.6; F.explode(svg, L.fx, f.x, f.y - 80, true);
          later(function () { r.flareTo = 1.6; }, 900);
        } else {
          r.flareTo = 2.2; F.noise(1.4, 0.5, 700);
          if (wrap) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
          if (f.cls === 'B') { r.tongues.forEach(function (tg) { tg.x = f.x + (tg.x - f.x) * 1.5; }); }
          var tw = mk('text', { x: f.x, y: 260, 'text-anchor': 'middle', class: 'boomtxt' }, L.fx); tw.textContent = 'WHOOSH!';
          tw.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.4 }, { transform: 'scale(1)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' });
          later(function () { r.flareTo = 1.5; }, 1100);
        }
      }, 800);
      r.busy = false;
      bigFail(bad[1], bad[2], RIGHT[r.f.cls], function () { r.demo = false; buildScene(); pickPhase(); });
    }

    /* ---------------- PASS ---------------- */
    function passPhase(ag) {
      r.phase = 'pass'; r.demo = false; r.pinOut = false; r.aimed = false; r.phaseStep = 0; r.outDone = false;
      r.chargeMax = 12; r.charge = 12; r.highT = 0; r.stillT = 0; r.speed = 0; r.highWarn = false; r.stillHint = false;
      act.innerHTML = '';
      r.tongues.forEach(function (tg) { tg.hp = 1; tg.relight = 0; });
      mountExt(ag);
      passBadge(0);
      /* charge bar */
      var cb = mk('g', { transform: 'translate(1240,22)' }, L.ui);
      mk('rect', { width: 340, height: 70, rx: 12, fill: 'rgba(16,18,28,.8)', stroke: '#ffffff44', 'stroke-width': 3 }, cb);
      lbl(cb, 20, 32, 'SPRAY LEFT', 'fe-small', 'start').setAttribute('style', 'font-size:22px');
      mk('rect', { x: 20, y: 40, width: 300, height: 18, rx: 6, fill: '#2a2d38' }, cb);
      r.chargeBar = mk('rect', { x: 20, y: 40, width: 300, height: 18, rx: 6, fill: '#3ecf8e' }, cb);
      /* reticle */
      var ret = mk('g', { class: 'fe-reticle' }, L.ui);
      mk('circle', { r: 70, fill: 'rgba(0,0,0,0)' }, ret);
      mk('circle', { r: 34, fill: 'none', stroke: '#111', 'stroke-width': 10, opacity: 0.4 }, ret);
      mk('circle', { r: 34, fill: 'none', stroke: '#ffe14d', 'stroke-width': 6 }, ret);
      mk('line', { x1: -50, y1: 0, x2: 50, y2: 0, stroke: '#ffe14d', 'stroke-width': 4 }, ret);
      mk('line', { x1: 0, y1: -50, x2: 0, y2: 50, stroke: '#ffe14d', 'stroke-width': 4 }, ret);
      mk('circle', { r: 5, fill: '#ffe14d' }, ret);
      function placeRet() { ret.setAttribute('transform', 'translate(' + r.aim.x + ',' + r.aim.y + ')'); }
      placeRet();
      setStep('P = PULL the pin: drag the metal ring out of the handle, or tap it.'); nextOn([r.ext.pin]);
      /* pin */
      var pinG = r.ext.pin, ringHit = mk('circle', { cx: 100, cy: -72, r: 40, fill: 'rgba(0,0,0,0)', class: 'fe-grab' }, pinG), pd = null, hint = mk('circle', { cx: 100, cy: -72, r: 40, fill: 'none', stroke: '#ffe14d', 'stroke-width': 5, 'stroke-dasharray': '10 8', 'pointer-events': 'none', class: RM ? '' : 'fe-pulse' }, pinG);
      ringHit.addEventListener('pointerdown', function (ev) { if (r.pinOut || r.busy) return; ev.preventDefault(); ev.stopPropagation(); F.audio(); pd = toSvg(ev); try { ringHit.setPointerCapture(ev.pointerId); } catch (e) {} });
      ringHit.addEventListener('pointermove', function (ev) {
        if (!pd || r.pinOut) return; var p = toSvg(ev), dx = Math.max(0, p.x - pd.x); var dy = (p.y - pd.y) * 0.3;
        pinG.setAttribute('transform', 'translate(' + dx + ',' + dy + ')');
        pd.moved = Math.max(pd.moved || 0, Math.hypot(p.x - pd.x, p.y - pd.y));
        if (Math.hypot(p.x - pd.x, p.y - pd.y) > 90) pullPin(dx, dy);
      });
      function pullPin(dx, dy) {
          r.pinOut = true; pd = null; hint.remove(); sfx.clip(); F.tone(1800, 0.04, 0.08, 'square');
          pinG.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: 1 }, { transform: 'translate(' + (dx + 160) + 'px,' + (dy + 420) + 'px) rotate(200deg)', opacity: 0 }], { duration: 800, easing: 'ease-in', fill: 'forwards' });
          say('good', 'Pin pulled.', 'The plastic tamper seal snapped. Now the handle can squeeze.');
          r.phaseStep = 1; passBadge(1);
          setStep('A = AIM: drag the yellow target to the base of the flames, or tap there.'); nextOn([ret]);
      }
      function pinUp() {
        if (pd && !r.pinOut && (pd.moved || 0) < 12) { if (RM) return pullPin(0, 0); pinG.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(60px,8px)' }], { duration: 220, fill: 'forwards' }); return pullPin(60, 8); }   /* a tap pulls the pin too */
        if (pd && !r.pinOut) pinG.setAttribute('transform', ''); pd = null;
      }
      ringHit.addEventListener('pointerup', pinUp); ringHit.addEventListener('pointercancel', pinUp);
      /* lever */
      var lv = r.ext.lever; lv.style.cursor = 'pointer';
      function squeezeEarly() {
        if (r.squeezeWarned) return say('bad', 'Still locked.', 'The pin is in.', 'Pull the pin first.');
        r.squeezeWarned = true;
        oops('Nothing happens.', 'The pin locks the handle so the extinguisher can’t go off by accident. You can squeeze as hard as you want: nothing comes out.', '<b>P</b> is for <b>Pull</b>: pull the pin first.');
      }
      lv.addEventListener('pointerdown', function (ev) {
        if (r.busy) return; ev.preventDefault(); F.audio();
        if (!r.pinOut) { lv.setAttribute('transform', 'rotate(4 46 -92)'); setTimeout(function () { lv.setAttribute('transform', ''); }, 200); return squeezeEarly(); }
        if (!r.aimed) return say('', 'Aim first.', 'Drag the yellow target to the base of the fire (or tap there), then press and hold on it.');
        startSpray(ev, lv);
      });
      /* reticle: drag to aim; after aiming, press and hold = squeeze, move = sweep */
      var rd = null;
      ret.addEventListener('pointerdown', function (ev) {
        if (r.busy || r.outDone) return; ev.preventDefault(); ev.stopPropagation(); F.audio();
        if (!r.pinOut) return say('', 'Pull the pin first.', 'P comes first: drag the metal ring out of the handle. Then aim.');
        var p = toSvg(ev); rd = [p.x - r.aim.x, p.y - r.aim.y];
        try { ret.setPointerCapture(ev.pointerId); } catch (e) {}
        if (r.aimed) startSpray(ev, null);
      });
      ret.addEventListener('pointermove', function (ev) {
        if (!rd) return; var p = toSvg(ev);
        r.aim.x = Math.max(40, Math.min(1560, p.x - rd[0])); r.aim.y = Math.max(40, Math.min(960, p.y - rd[1])); placeRet();
      });
      function retUp() {
        if (!rd) return; rd = null;
        if (r.spraying) stopSpray();
        if (r.pinOut && !r.aimed) aimSet();
      }
      function aimSet() {
        r.aimed = true; r.phaseStep = 2; passBadge(2);
        setStep('S = SQUEEZE: press and HOLD on the yellow target, or hold a Squeeze button below.'); holdBtns(); nextOn([ret].concat([].slice.call(act.querySelectorAll('button'))));
      }
      /* no dragging needed: tap anywhere on the scene to aim there (the flames too: that is still a mistake once you spray) */
      r.tapAim = function (ev) {
        if (r.busy || r.outDone || r.spraying || r.phase !== 'pass') return;
        if (!r.pinOut) return say('', 'Pull the pin first.', 'P comes first: drag the metal ring out of the handle, or tap it. Then aim.');
        var p = toSvg(ev); F.audio();
        r.aim.x = Math.max(40, Math.min(1560, p.x)); r.aim.y = Math.max(40, Math.min(960, p.y)); placeRet();
        if (!r.aimed) aimSet();
      };
      /* Squeeze buttons: hold to spray in place, or hold to spray and sweep side to side by itself */
      var sweepT = 0;
      function holdBtns() {
        act.innerHTML = '<button class="btn primary fe-hold" type="button" data-sw="0">✋ Hold to squeeze</button><button class="btn primary fe-hold" type="button" data-sw="1">↔ Hold to squeeze and sweep</button>';
        [].forEach.call(act.querySelectorAll('.fe-hold'), function (b) {
          var on = false, sw = b.getAttribute('data-sw') === '1';
          function down(ev) {
            if (on || r.busy || r.outDone || r.spraying) return; if (ev) ev.preventDefault(); F.audio();
            if (!r.pinOut) return squeezeEarly();
            on = true; if (ev && ev.pointerId != null) { try { b.setPointerCapture(ev.pointerId); } catch (e) {} }
            startSpray(null, null);
            if (sw) {
              var cx = r.aim.x, A = Math.max(90, r.f.hw + 30), t0 = performance.now();
              clearInterval(sweepT);
              sweepT = setInterval(function () {
                if (!on || !r.spraying || !svg.isConnected) { clearInterval(sweepT); return; }
                r.aim.x = Math.max(40, Math.min(1560, cx + A * Math.sin((performance.now() - t0) / 1000 * 3))); placeRet();
              }, 30);
            }
          }
          function up() { if (!on) return; on = false; clearInterval(sweepT); if (r.spraying) stopSpray(); }
          b.addEventListener('pointerdown', down);
          b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
          b.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); });
          b.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') up(); });
        });
      }
      ret.addEventListener('pointerup', retUp); ret.addEventListener('pointercancel', retUp);
      function startSpray(ev, el) {
        if (r.outDone || r.charge <= 0) return;
        r.spraying = true; r.lastAx = r.aim.x; r.ext.lever.setAttribute('transform', 'rotate(9 46 -92)');
        r.hiss = r.hiss || 0; hissOn();
        if (el) { try { el.setPointerCapture(ev.pointerId); } catch (e) {} var up = function () { stopSpray(); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); }
      }
      function stopSpray() { r.spraying = false; r.ext.lever.setAttribute('transform', ''); hissOff(); }
      r.stopSpray = stopSpray;
    }
    var hissNode = null;
    function hissOn() {
      var a = F.audio(); if (!a || hissNode) return;
      try {
        var n = Math.floor(a.sampleRate * 1), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        var src = a.createBufferSource(); src.buffer = buf; src.loop = true;
        var f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = r.ag === 'water' ? 900 : 2500;
        var g = a.createGain(); g.gain.value = 0.08;
        src.connect(f); f.connect(g); g.connect(a.destination); src.start(); hissNode = src;
      } catch (e) { hissNode = null; }
    }
    function hissOff() { if (hissNode) { try { hissNode.stop(); } catch (e) {} hissNode = null; } }
    function outOfSpray() {
      hissOff(); r.ext.lever.setAttribute('transform', '');
      st.mistakes++; showStats(); r.busy = true;
      fb.innerHTML = '<div class="msg bad boommsg"><b>✗ Out of spray!</b> A small extinguisher sprays for only about 10 seconds, and the fire is still burning.<div class="rightans">Aim at the <b>base</b> and <b>sweep</b> side to side right away. In real life, if it runs out: back away, get out, and call 911.</div></div>' +
        ui.sayBtn('Out of spray! A small extinguisher sprays for only about 10 seconds, and the fire is still burning. Aim at the base and sweep side to side right away. In real life, if it runs out: back away, get out, and call 911.', 'Read why');
      act.innerHTML = '<button class="btn primary" id="fe-again">Try again with a new extinguisher</button>';
      document.getElementById('fe-again').onclick = function () { r.busy = false; passPhase(r.ag); };
      setStep('Read why, then tap Try again below the picture.'); nextOn([document.getElementById('fe-again')]);
    }
    function fireOut() {
      if (r.stopSpray) r.stopSpray(); hissOff();
      r.phase = 'out'; passBadge(4);
      for (var i = 0; i < 10; i++) spawnPuff(r.f.x + rnd(-r.f.hw, r.f.hw), r.f.y - rnd(0, 40), '#c9c9cf', 0.5, false);
      sfx.clip(); F.tone(660, 0.15, 0.12, 'sine'); setTimeout(function () { F.tone(880, 0.2, 0.12, 'sine'); }, 150);
      if (!r.squeezeWarned && !r.highWarn) st.cleanRounds++;
      var t = mk('text', { x: r.f.x, y: 330, 'text-anchor': 'middle', class: 'boomtxt' }, L.fx); t.textContent = 'OUT!'; t.setAttribute('style', 'fill:#7ee2a8;stroke:#0b3d22');
      t.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.4 }, { transform: 'scale(1)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' });
      say('good', 'The fire is out!', 'Back away, but don’t turn your back on it: fires can flare up again. Tell an adult and call the fire department even when it’s out. ' + TIP[r.f.cls]);
      buttons([[st.i + 1 < st.rounds.length ? 'Next fire ➜' : 'See my results', nextRound, true]]);
      setStep(st.i + 1 < st.rounds.length ? 'It’s out! Back away. Tap Next fire below the picture.' : 'It’s out! Back away. Tap See my results below.');
    }

    function finish() {
      tok++; hissOff(); act.innerHTML = '';
      svg.innerHTML = ''; defs(); L = {}; L.room = mk('g', {}, svg); L.back = mk('g', {}, svg); L.front = mk('g', {}, svg);
      mk('rect', { width: 1600, height: 1000, fill: '#141827' }, svg);
      lbl(svg, 800, 90, 'P · A · S · S');
      [['P', 'PULL the pin'], ['A', 'AIM at the base'], ['S', 'SQUEEZE the handle'], ['S', 'SWEEP side to side']].forEach(function (w, i) {
        var x = 120 + i * 350; mk('rect', { x: x, y: 130, width: 320, height: 120, rx: 16, fill: '#1f7a4a' }, svg);
        var t = mk('text', { x: x + 50, y: 215, 'text-anchor': 'middle', style: 'font:900 70px system-ui,sans-serif;fill:#fff' }, svg); t.textContent = w[0];
        lbl(svg, x + 200, 200, w[1], 'fe-small').setAttribute('style', 'font-size:24px');
      });
      var rows = [['A', 'Ordinary: paper, wood, trash', 'water or ABC'], ['B', 'Flammable liquids: gas, oil', 'ABC or CO₂'], ['C', 'Electrical', 'ABC or CO₂'], ['D', 'Burning metals', 'Class D'], ['K', 'Kitchen grease, cooking oil', 'Class K']];
      rows.forEach(function (rw, i) {
        var y = 320 + i * 110;
        mk('rect', { x: 120, y: y, width: 1360, height: 92, rx: 14, fill: 'rgba(255,255,255,.06)' }, svg);
        mk('circle', { cx: 180, cy: y + 46, r: 36, fill: '#ffcf33' }, svg);
        var t = mk('text', { x: 180, y: y + 62, 'text-anchor': 'middle', style: 'font:900 44px system-ui,sans-serif;fill:#1d1d24' }, svg); t.textContent = rw[0];
        lbl(svg, 250, y + 56, rw[1], 'fe-small', 'start').setAttribute('style', 'font-size:28px');
        lbl(svg, 1450, y + 56, '🧯 ' + rw[2], 'fe-small', 'end').setAttribute('style', 'font-size:28px;fill:#7ee2a8');
      });
      lbl(svg, 800, 900, 'Never water on grease, gasoline, or electrical fires.', 'fe-lbl');
      lbl(svg, 800, 950, 'Stand 6 to 8 feet back with an exit behind you. Too big? Get out and call 911.', 'fe-small').setAttribute('style', 'font-size:24px');
      setStep('Read your results, or tap Do it again.');
      var pct = Math.max(0, 100 - st.mistakes * 8);
      ui.setBest('sim:fire', pct); if (!st.mistakes) ui.confetti();
      var recap = '<ol class="fe-recap"><li><b>Pull</b> the pin.</li><li><b>Aim</b> at the base of the fire.</li><li><b>Squeeze</b> the handle.</li><li><b>Sweep</b> side to side.</li></ol>' +
        'Class A ordinary (water or ABC), B flammable liquids (ABC or CO₂), C electrical (ABC or CO₂), D metals (Class D), K kitchen grease (Class K). Never water on grease, gasoline, or electrical fires. Stand 6 to 8 feet back with an exit behind you. Too big? Get out and call 911.';
      fb.innerHTML = '<div class="msg good"><b>🎉 You made it through all ' + st.rounds.length + ' fires!</b> Mistakes: ' + st.mistakes + '. Flare-ups: ' + st.flares + '.' + (st.mistakes ? '' : ' A clean run!') + '<div class="rightans">' + recap + '</div></div>' +
        ui.sayBtn(plain('You made it through all ' + st.rounds.length + ' fires! Mistakes: ' + st.mistakes + '. PASS: Pull the pin. Aim at the base of the fire. Squeeze the handle. Sweep side to side. ' + recap.replace(/<[^>]+>/g, ' ')), 'Read');
      buttons([['Do it again', start, true]]);
      statsEl.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span><span>🔥 Flare-ups: ' + st.flares + '</span>';
    }

    svg.addEventListener('pointerdown', function (ev) {   /* tap to aim (pass phase only); the pin, target and handle have their own handlers */
      if (!r || !r.tapAim || r.phase !== 'pass' || (r.ext && r.ext.g.contains(ev.target))) return;
      ev.preventDefault(); r.tapAim(ev);
    });
    function start() {
      ui.stopTalk(); hissOff(); fb.innerHTML = '';
      var types = shuffle(['A', 'B', 'C', 'D', 'K']), rounds = types.map(function (t) { return { type: t, big: false }; });
      rounds.splice(1 + Math.floor(Math.random() * 4), 0, { type: pick(['A', 'B', 'K']), big: true });
      st = { rounds: rounds, i: 0, mistakes: 0, flares: 0, cleanRounds: 0 };
      startRound();
    }
    start();
  };
})();

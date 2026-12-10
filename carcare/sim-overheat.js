/* asl.cool/carcare: Overheating on the road simulator (2026-12-09).
   Driving view with a live dashboard: the temp needle climbs and steam comes from under the hood.
   The student works the controls (A/C off, heat full hot, fan high), pulls over, hazards on, engine off, waits
   (never opens a hot radiator cap, never pours cold water on the engine), then opens the hood (her photo hood.jpg),
   checks the overflow tank, finds the random cause (split hose, broken belt, dead fan), pours 50/50 coolant to MAX,
   and decides: drive to a shop or tow. Wrong moves: steam geyser, cracked engine, seized engine. */
(function () {
  window.CC = window.CC || {};
  CC.sims = CC.sims || {};
  CC.simList = CC.simList || [];
  CC.simList.push({ id: 'overheat', unit: 'road', icon: '🌡️', title: 'Overheating on the road', sub: 'The temp gauge is heading for H. Make the right calls, step by step.' });

  function css() {
    if (document.getElementById('overheat-css')) return;
    var s = document.createElement('style'); s.id = 'overheat-css';
    s.textContent =
      '.sim .overheat-jug.sel{filter:drop-shadow(0 0 10px #ffe14d) drop-shadow(0 0 4px #ffe14d)}' +
      '.overheat-btn{cursor:pointer}.overheat-btn:hover .ob{stroke:#ffcf33}' +
      '.overheat-knob{cursor:grab}.overheat-off{opacity:.35}' +
      '.overheat-lbl{font:800 22px system-ui,sans-serif;fill:#d9dce6;letter-spacing:1px}.overheat-sm{font:700 22px system-ui,sans-serif;fill:#b9bfd0}' +
      '.overheat-dial{font:800 26px system-ui,sans-serif;fill:#e9ecf4}.overheat-tag{font:800 30px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:7px;paint-order:stroke}' +
      '.overheat-blink{animation:ohblink .8s steps(1) infinite}@keyframes ohblink{50%{opacity:.15}}' +
      '.overheat-ring{fill:rgba(255,225,77,.12);stroke:#ffcf33;stroke-width:5;stroke-dasharray:14 10;animation:ohpulse 1.4s ease-in-out infinite}@keyframes ohpulse{50%{opacity:.4}}' +
      '.overheat-drip{animation:ohdrip 1.1s ease-in infinite}@keyframes ohdrip{from{transform:translate(0,0);opacity:1}to{transform:translate(0,150px);opacity:0}}' +
      '.overheat-flow{stroke-dasharray:16 12;animation:ohflow .4s linear infinite}@keyframes ohflow{to{stroke-dashoffset:-28}}' +
      '.overheat-choices{display:flex;flex-direction:column;gap:8px;align-items:flex-start}.overheat-choices .btn{text-align:left}' +
      '@media (prefers-reduced-motion:reduce){.overheat-blink,.overheat-ring,.overheat-drip,.overheat-flow{animation:none}}';
    document.head.appendChild(s);
  }

  CC.sims.overheat = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var GC = [800, 790], GR = 150;          /* temp gauge */
    var SC = [430, 800];                     /* speedometer */
    var KEY = [165, 830], HAZ = [1120, 655], AC = [1120, 800], TK = [1310, 800], FK = [1490, 800];
    var SPOT = { /* hood.jpg, 1600 x 1000 */
      tank: [460, 252, 100], cap: [808, 128, 55], washer: [1372, 255, 95], brake: [292, 655, 70], steer: [300, 480, 70],
      oil: [975, 400, 55], battery: [240, 290, 95], hose: [1065, 235, 70], belt: [495, 700, 75], fan: [690, 215, 80]
    };
    var MIN = 35, MAX = 70, TANK_IN = [445, 190];
    var st, looping = false;

    box.innerHTML = '<div class="simbar"><div class="simstep oh-step"></div><div class="simstats oh-stats"></div></div>' +
      '<div class="simwrap"><svg class="sim oh-svg" viewBox="0 0 1600 1000" aria-label="Driving a car whose engine is overheating, then the engine under the hood"></svg></div>' +
      '<div class="simfb oh-fb"></div><div class="actions oh-act"></div>';
    var svg = box.querySelector('.oh-svg'), stepEl = box.querySelector('.oh-step'), fb = box.querySelector('.oh-fb'), act = box.querySelector('.oh-act'), stats = box.querySelector('.oh-stats');
    var wrap = svg.closest('.simwrap');

    /* ---------- helpers ---------- */
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function plain(s) { return s.replace(/<[^>]+>/g, '').replace(/✓|✗|♨️|💥|🔧|🎉/g, '').replace(/°F/g, ' degrees').replace(/\s+/g, ' ').trim(); }
    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    function sayBig(html, text) { fb.innerHTML = '<div class="msg bad boommsg">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read why'); }
    function setStep(m, hot) { st.stepMsg = m; stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); showStats(); nextOn(hot || []); }
    /* glow only what the student should touch now */
    function nextOn(els) { [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); }); els.forEach(function (e) { if (e) e.classList.add('cc-next'); }); }
    function actBtns() { return [].slice.call(act.querySelectorAll('button:not([disabled])')); }
    var PULLQ = 'The needle is near H and steam is coming out. Pick what to do below the picture.';
    var WAITQ = 'Engine off, but steam is still coming out. Pick what to do below the picture.';
    function controlsStep() {
      var c = st.ctl, left = [];
      if (st.ac) left.push(c.ac); if (st.temp !== 4) left.push(c.temp); if (st.fan !== 4) left.push(c.fan);
      setStep('Set the climate controls on the right to pull heat from the engine. ' + left.length + ' left.', left);
    }
    function parkStep() {
      var c = st.ctl;
      if (!st.haz && st.keyOn) setStep('Tap HAZARDS. Then tap the key to turn the engine off.', [c.haz]);
      else if (!st.haz) setStep('Tap HAZARDS to turn on your hazard lights.', [c.haz]);
      else setStep('Tap the key to turn the engine off.', [c.key]);
    }
    function showStats() { stats.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span><span>♨️ Ouch: ' + st.ouch + '</span>'; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function pol(c, r, deg) { var a = deg * Math.PI / 180; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; }
    function arc(c, r, a0, a1) { var p0 = pol(c, r, a0), p1 = pol(c, r, a1); return 'M' + p0[0] + ',' + p0[1] + ' A' + r + ',' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + p1[0] + ',' + p1[1]; }
    function shake() { if (!wrap) return; wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
    function flash() { var f = document.createElement('div'); f.className = 'simflash'; (wrap || document.body).appendChild(f); setTimeout(function () { f.remove(); }, 700); }
    function bigText(x, y, words, size) {
      var t = mk('text', { x: x, y: y, 'text-anchor': 'middle', class: 'boomtxt', style: 'font-size:' + (size || 110) + 'px' }, st.fx); t.textContent = words;
      t.animate([{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(-6deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' });
      return t;
    }
    function choices(list, fn) {
      act.innerHTML = '<div class="overheat-choices">' + shuffle(list.slice()).map(function (c) { return '<button class="btn" data-k="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
      Array.prototype.forEach.call(act.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { if (!st.busy) fn(b.getAttribute('data-k')); }; });
    }
    function tryAgain(fn) {
      act.innerHTML = '<button class="btn primary oh-again">Try again</button>';
      act.querySelector('.oh-again').onclick = function () { st.busy = false; st.fx.innerHTML = ''; fb.innerHTML = ''; fn(); };
      setStep('Read why, then tap Try again (below the picture).', actBtns());
    }
    function puff(x, y, dark, big) {
      var c = mk('circle', { cx: 0, cy: 0, r: rnd(14, 24) * (big || 1), fill: dark ? '#4a4a52' : '#ffffff', opacity: 0 }, st.steamG);
      var dx = rnd(-70, 70), dy = rnd(180, 320);
      var an = c.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(1)', opacity: dark ? 0.85 : 0.7 }, { transform: 'translate(' + (x + dx) + 'px,' + (y - dy) + 'px) scale(3.2)', opacity: 0 }], { duration: rnd(1800, 2600), easing: 'ease-out', fill: 'forwards' });
      an.onfinish = function () { c.remove(); };
    }

    /* ---------- reset ---------- */
    function reset() {
      ui.stopTalk();
      st = {
        cause: ['hose', 'belt', 'fan'][Math.floor(Math.random() * 3)], mistakes: 0, ouch: 0, phase: 'controls', busy: false,
        heat: 0.68, speed: 1, dash: 0, shift: 0, ac: true, temp: 1, fan: 2, haz: false, keyOn: true, acc: 0,
        seize: false, relapse: false, pulling: 0, checked: {}, level: 0, holding: false, pourReady: false, tankShown: false, last: 0
      };
      st.level = st.cause === 'hose' ? 8 : 22;
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="oh-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb2f2"/><stop offset="1" stop-color="#e4f2ff"/></linearGradient>' +
        '<radialGradient id="oh-knob" cx=".4" cy=".35"><stop offset="0" stop-color="#6b707c"/><stop offset="1" stop-color="#2c2f36"/></radialGradient>' +
        '<clipPath id="oh-tankclip"><rect x="1290" y="470" width="190" height="400" rx="30"/></clipPath>';
      st.scene = mk('g', {}, svg);
      st.fx = mk('g', {}, svg);
      fb.innerHTML = ''; act.innerHTML = '';
      drawDrive();
      controlsStep();
      say('You’re driving on a hot afternoon. Watch the <b>temperature gauge</b> in the middle of the dashboard. Hint: there are three controls on the right that can help.', '');
      if (!looping) { looping = true; requestAnimationFrame(loop); }
    }

    /* ---------- driving scene ---------- */
    function drawDrive() {
      st.view = 'drive';
      var s = st.scene; s.innerHTML = ''; st.ctl = {};
      mk('rect', { x: 0, y: 0, width: 1600, height: 620, fill: 'url(#oh-sky)' }, s);
      mk('circle', { cx: 1330, cy: 120, r: 58, fill: '#ffe680' }, s);
      mk('path', { d: 'M0,335 Q220,285 450,322 T900,312 T1600,322 L1600,620 L0,620 Z', fill: '#93c06c' }, s);
      st.roadG = mk('g', {}, s);
      mk('polygon', { points: '780,330 820,330 1760,620 -160,620', fill: '#8d8478' }, st.roadG);
      mk('polygon', { points: '784,330 816,330 1560,620 40,620', fill: '#4b5058' }, st.roadG);
      mk('line', { x1: 786, y1: 330, x2: 64, y2: 620, stroke: '#f2f2f2', 'stroke-width': 7 }, st.roadG);
      mk('line', { x1: 814, y1: 330, x2: 1536, y2: 620, stroke: '#f2f2f2', 'stroke-width': 7 }, st.roadG);
      st.dashes = [];
      for (var i = 0; i < 12; i++) st.dashes.push(mk('polygon', { points: '0,0', fill: '#f5d04a' }, st.roadG));
      setRoad();
      mk('path', { d: 'M-40,640 Q800,470 1640,640 Z', fill: '#2b4c80' }, s);
      mk('path', { d: 'M300,600 Q800,500 1300,600', fill: 'none', stroke: '#4d74b0', 'stroke-width': 6, opacity: 0.7 }, s);
      st.steamG = mk('g', {}, s);
      st.steamStatic = mk('g', { opacity: 0 }, s);
      [[720, 470, 70], [820, 440, 90], [900, 480, 60], [780, 400, 60]].forEach(function (p) { mk('ellipse', { cx: p[0], cy: p[1], rx: p[2] * 1.4, ry: p[2], fill: '#fff', opacity: 0.6 }, st.steamStatic); });
      mk('polygon', { points: '0,0 150,0 40,620 0,620', fill: '#15171c' }, s);
      mk('polygon', { points: '1600,0 1450,0 1560,620 1600,620', fill: '#15171c' }, s);
      mk('rect', { x: 0, y: 0, width: 1600, height: 34, fill: '#15171c' }, s);
      mk('rect', { x: 720, y: 30, width: 160, height: 58, rx: 14, fill: '#22252c' }, s);
      st.mirror = mk('rect', { x: 732, y: 38, width: 136, height: 42, rx: 10, fill: '#87a4bf' }, s);
      /* dashboard */
      mk('path', { d: 'M0,610 Q800,560 1600,610 L1600,1000 L0,1000 Z', fill: '#23262d' }, s);
      mk('path', { d: 'M250,1000 L250,700 Q250,640 330,640 L1000,640 Q1000,640 1000,700 L1000,1000 Z', fill: '#1a1c21' }, s);
      /* speedometer */
      mk('circle', { cx: SC[0], cy: SC[1], r: 125, fill: '#0d0e12', stroke: '#3a3e48', 'stroke-width': 5 }, s);
      mk('path', { d: arc(SC, 105, 150, 390), fill: 'none', stroke: '#cfd3da', 'stroke-width': 5 }, s);
      [[0, 150], [30, 210], [60, 270], [90, 330], [120, 390]].forEach(function (m) { var p = pol(SC, 78, m[1]); mk('text', { x: p[0], y: p[1] + 8, 'text-anchor': 'middle', class: 'overheat-sm', style: 'font-size:20px;fill:#cfd3da' }, s).textContent = m[0]; });
      mk('text', { x: SC[0], y: SC[1] + 62, 'text-anchor': 'middle', class: 'overheat-sm' }, s).textContent = 'MPH';
      st.speedNeedle = mk('line', { x1: SC[0], y1: SC[1], x2: SC[0] + 95, y2: SC[1], stroke: '#ff7a2a', 'stroke-width': 7, 'stroke-linecap': 'round' }, s);
      mk('circle', { cx: SC[0], cy: SC[1], r: 12, fill: '#555' }, s);
      /* temp gauge */
      mk('circle', { cx: GC[0], cy: GC[1], r: GR + 10, fill: '#0d0e12', stroke: '#3a3e48', 'stroke-width': 6 }, s);
      mk('path', { d: arc(GC, 128, 200, 340), fill: 'none', stroke: '#cfd3da', 'stroke-width': 6 }, s);
      mk('path', { d: arc(GC, 128, 200, 216), fill: 'none', stroke: '#4ab0f5', 'stroke-width': 16 }, s);
      mk('path', { d: arc(GC, 128, 314, 340), fill: 'none', stroke: '#e0323c', 'stroke-width': 16 }, s);
      [200, 235, 270, 305, 340].forEach(function (a) { var p0 = pol(GC, 112, a), p1 = pol(GC, 140, a); mk('line', { x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1], stroke: '#cfd3da', 'stroke-width': 4 }, s); });
      var pc = pol(GC, 92, 205), ph = pol(GC, 92, 335);
      mk('text', { x: pc[0], y: pc[1] + 10, 'text-anchor': 'middle', class: 'overheat-dial', style: 'fill:#4ab0f5' }, s).textContent = 'C';
      mk('text', { x: ph[0], y: ph[1] + 10, 'text-anchor': 'middle', class: 'overheat-dial', style: 'fill:#ff5a5a' }, s).textContent = 'H';
      mk('text', { x: GC[0], y: GC[1] + 84, 'text-anchor': 'middle', class: 'overheat-sm' }, s).textContent = 'ENGINE TEMP';
      st.warn = mk('g', { opacity: 0.18 }, s);
      mk('rect', { x: GC[0] - 7, y: GC[1] - 92, width: 14, height: 40, rx: 7, fill: '#ff3b30' }, st.warn);
      mk('circle', { cx: GC[0], cy: GC[1] - 48, r: 13, fill: '#ff3b30' }, st.warn);
      mk('path', { d: 'M' + (GC[0] - 34) + ',' + (GC[1] - 34) + ' q8,-8 16,0 t16,0 t16,0 t16,0', fill: 'none', stroke: '#ff3b30', 'stroke-width': 5 }, st.warn);
      st.tempNeedle = mk('line', { x1: GC[0], y1: GC[1], x2: GC[0] + 120, y2: GC[1], stroke: '#ff7a2a', 'stroke-width': 8, 'stroke-linecap': 'round' }, s);
      mk('circle', { cx: GC[0], cy: GC[1], r: 14, fill: '#555' }, s);
      st.check = mk('text', { x: 625, y: 975, 'text-anchor': 'middle', class: 'overheat-sm', style: 'fill:#ffb21c;font-size:20px', opacity: 0 }, s); st.check.textContent = '⚠ CHECK ENGINE   🛢 OIL';
      /* key */
      var kg = mk('g', { class: 'overheat-btn', role: 'button', 'aria-label': 'Ignition key' }, s);
      mk('circle', { cx: KEY[0], cy: KEY[1], r: 62, fill: '#2e323b', stroke: '#555b66', 'stroke-width': 4, class: 'ob' }, kg);
      st.keyG = mk('g', { transform: 'translate(' + KEY[0] + ',' + KEY[1] + ') rotate(' + (st.keyOn ? 0 : -70) + ')' }, kg);
      mk('rect', { x: -34, y: -24, width: 68, height: 48, rx: 18, fill: '#c9ccd2', stroke: '#777', 'stroke-width': 3 }, st.keyG);
      mk('circle', { cx: -16, cy: 0, r: 8, fill: '#2e323b' }, st.keyG);
      mk('text', { x: KEY[0], y: KEY[1] + 100, 'text-anchor': 'middle', class: 'overheat-sm' }, s).textContent = st.keyOn ? 'ENGINE ON' : 'ENGINE OFF';
      kg.addEventListener('click', tapKey); st.ctl.key = kg;
      /* hazard */
      var hg = mk('g', { class: 'overheat-btn', role: 'button', 'aria-label': 'Hazard lights' }, s);
      mk('rect', { x: HAZ[0] - 62, y: HAZ[1] - 40, width: 124, height: 80, rx: 16, fill: '#3a3d46', stroke: '#1a1c21', 'stroke-width': 4, class: 'ob' }, hg);
      st.hazTri = mk('polygon', { points: HAZ[0] + ',' + (HAZ[1] - 26) + ' ' + (HAZ[0] + 30) + ',' + (HAZ[1] + 24) + ' ' + (HAZ[0] - 30) + ',' + (HAZ[1] + 24), fill: st.haz ? '#ff4d4d' : 'none', stroke: '#ff4d4d', 'stroke-width': 8, 'stroke-linejoin': 'round', class: st.haz ? 'overheat-blink' : '' }, hg);
      mk('text', { x: HAZ[0], y: HAZ[1] + 66, 'text-anchor': 'middle', class: 'overheat-sm' }, s).textContent = 'HAZARDS';
      hg.addEventListener('click', tapHaz); st.ctl.haz = hg;
      st.arrows = mk('g', { class: 'overheat-blink', opacity: st.haz ? 1 : 0 }, s);
      mk('polygon', { points: '560,672 600,648 600,696', fill: '#3ecf8e' }, st.arrows);
      mk('polygon', { points: '1040,672 1000,648 1000,696', fill: '#3ecf8e' }, st.arrows);
      /* A/C */
      var ag = mk('g', { class: 'overheat-btn', role: 'button', 'aria-label': 'A/C button' }, s);
      mk('rect', { x: AC[0] - 70, y: AC[1] - 40, width: 140, height: 80, rx: 16, fill: '#3a3d46', stroke: '#1a1c21', 'stroke-width': 4, class: 'ob' }, ag);
      mk('text', { x: AC[0], y: AC[1] + 16, 'text-anchor': 'middle', class: 'overheat-dial', style: 'font-size:32px' }, ag).textContent = 'A/C ❄';
      st.acLed = mk('rect', { x: AC[0] - 22, y: AC[1] - 32, width: 44, height: 7, rx: 3, fill: st.ac ? '#3ecf8e' : '#1a1c21' }, ag);
      mk('text', { x: AC[0], y: AC[1] + 66, 'text-anchor': 'middle', class: 'overheat-sm' }, s).textContent = st.ac ? 'A/C ON' : 'A/C OFF';
      st.acTxt = s.lastChild;
      ag.addEventListener('click', tapAC); st.ctl.ac = ag;
      /* knobs */
      st.knobs = {};
      knob('temp', TK, 'TEMP', ['#2f7de1', '#79a9e6', '#cfcfcf', '#f08a5d', '#e0323c'], null);
      knob('fan', FK, 'FAN', null, ['0', '1', '2', '3', 'MAX']);
      mk('text', { x: 1395, y: 650, 'text-anchor': 'middle', class: 'overheat-lbl' }, s).textContent = 'CLIMATE';
      setNeedles();
    }
    function knob(id, c, label, dots, nums) {
      var s = st.scene;
      for (var i = 0; i < 5; i++) {
        var p = pol(c, 80, -225 + i * 67.5);
        if (dots) mk('circle', { cx: p[0], cy: p[1], r: 9, fill: dots[i] }, s);
        else mk('text', { x: p[0], y: p[1] + 7, 'text-anchor': 'middle', class: 'overheat-sm', style: 'font-size:' + (i === 4 ? 15 : 19) + 'px;fill:#cfd3da' }, s).textContent = nums[i];
      }
      mk('text', { x: c[0], y: c[1] + 118, 'text-anchor': 'middle', class: 'overheat-lbl' }, s).textContent = label;
      var g = mk('g', { class: 'overheat-knob', role: 'slider', 'aria-label': label + ' knob' }, s); st.ctl[id] = g;
      mk('circle', { cx: c[0], cy: c[1], r: 66, fill: 'transparent' }, g);
      var rot = mk('g', {}, g);
      mk('circle', { cx: 0, cy: 0, r: 54, fill: 'url(#oh-knob)', stroke: '#111', 'stroke-width': 4 }, rot);
      mk('rect', { x: -6, y: -50, width: 12, height: 36, rx: 5, fill: '#f2f2f2' }, rot);
      st.knobs[id] = rot;
      rot.setAttribute('transform', 'translate(' + c[0] + ',' + c[1] + ') rotate(' + (-135 + 67.5 * st[id]) + ')');
      var down = null, moved = false;
      g.addEventListener('pointerdown', function (ev) { if (st.busy) return; ev.preventDefault(); F.audio(); down = toSvg(ev); moved = false; g.setPointerCapture(ev.pointerId); });
      g.addEventListener('pointermove', function (ev) {
        if (!down) return; var p = toSvg(ev);
        if (Math.hypot(p.x - down.x, p.y - down.y) < 10 && !moved) return;
        moved = true;
        var a = Math.atan2(p.x - c[0], -(p.y - c[1])) * 180 / Math.PI, pos = Math.max(0, Math.min(4, Math.round((a + 135) / 67.5)));
        if (pos !== st[id]) setKnob(id, pos);
      });
      function up() { if (!down) return; down = null; if (!moved && st[id] < 4) setKnob(id, st[id] + 1); }
      g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    }
    function setRoad() {
      for (var i = 0; i < st.dashes.length; i++) {
        var z0 = ((i * 3 + st.dash) % 36 + 36) % 36 + 1, z1 = z0 + 1.4;
        var y0 = 330 + 290 / z0, y1 = 330 + 290 / z1, w0 = 1 + 11 * (y0 - 330) / 290, w1 = 1 + 11 * (y1 - 330) / 290;
        st.dashes[i].setAttribute('points', (800 - w0) + ',' + y0 + ' ' + (800 + w0) + ',' + y0 + ' ' + (800 + w1) + ',' + y1 + ' ' + (800 - w1) + ',' + y1);
      }
      st.roadG.setAttribute('transform', 'translate(' + (-st.shift) + ',0)');
    }
    function setNeedles() {
      if (st.view !== 'drive') return;
      st.tempNeedle.setAttribute('transform', 'rotate(' + (200 + 140 * st.heat) + ' ' + GC[0] + ' ' + GC[1] + ')');
      st.speedNeedle.setAttribute('transform', 'rotate(' + (150 + 240 * (st.speed * 55 / 120)) + ' ' + SC[0] + ' ' + SC[1] + ')');
      var hot = st.heat > 0.84;
      st.warn.setAttribute('opacity', hot ? 1 : 0.18);
      if (hot && !RM) st.warn.classList.add('overheat-blink'); else st.warn.classList.remove('overheat-blink');
      st.steamStatic.setAttribute('opacity', RM && st.heat > 0.8 ? 1 : 0);
    }

    /* ---------- main loop ---------- */
    function loop(now) {
      if (!svg.isConnected) { looping = false; return; }
      var dt = Math.min(0.05, ((now - (st.last || now)) / 1000)); st.last = now;
      tick(dt);
      requestAnimationFrame(loop);
    }
    function fixes() { return (st.ac ? 0 : 1) + (st.temp === 4 ? 1 : 0) + (st.fan === 4 ? 1 : 0); }
    function tick(dt) {
      if (st.view === 'drive') {
        if (st.seize) st.heat = Math.min(1, st.heat + 0.22 * dt);
        else if (st.relapse) st.heat = Math.min(0.97, st.heat + 0.2 * dt);
        else if (st.phase === 'controls') st.heat = Math.min(0.9, st.heat + dt * 0.022 * (1 - 0.3 * fixes()));
        if (st.pulling) {
          st.pulling = Math.min(1, st.pulling + dt / 2.4);
          var e = 1 - Math.pow(1 - st.pulling, 2);
          st.shift = 470 * e; st.speed = 1 - e;
          if (st.pulling >= 1) { st.pulling = 0; st.speed = 0; parked(); }
        }
        if (!RM) st.dash = (st.dash - st.speed * dt * 10 + 3600) % 36;
        setRoad(); setNeedles();
        if (!RM && st.heat > 0.8 && !st.cool) {
          st.acc += dt * (st.seize ? 2.2 : 1);
          while (st.acc > 0.1) { st.acc -= 0.1; puff(rnd(640, 960), rnd(520, 560), st.seize && st.heat > 0.93, st.seize ? 1.4 : 1); }
        }
      } else if (st.view === 'hood' && st.holding) {
        st.level = Math.min(100, st.level + 15 * dt);
        drawLevel();
        if (st.level >= 100) stopPour(true);
      }
    }

    /* ---------- step 1: controls ---------- */
    function controlsDone() {
      if (st.phase === 'controls' && fixes() < 3) return controlsStep();
      if (fixes() < 3 || st.phase !== 'controls') return;
      st.phase = 'wait1'; setStep('Watch the temperature gauge.');
      setTimeout(function () {
        st.phase = 'pull'; st.heat = Math.max(st.heat, 0.87);
        say('<b>✓ All three set.</b> That helps, but the needle is still near <b>H</b> and steam is coming from under the hood. The engine has a real problem.', 'good');
        pullChoices();
      }, 1300);
    }
    function tapAC() {
      if (st.phase !== 'controls' || st.busy) { if (st.phase !== 'controls') say('The A/C should stay <b>off</b> while the engine is overheating.', ''); return; }
      sfx.click(); st.ac = !st.ac;
      st.acLed.setAttribute('fill', st.ac ? '#3ecf8e' : '#1a1c21'); st.acTxt.textContent = st.ac ? 'A/C ON' : 'A/C OFF';
      if (!st.ac) { st.heat = Math.max(0.6, st.heat - 0.025); say('<b>✓ A/C off.</b> The engine runs the A/C compressor, so the A/C adds work and heat. Its condenser also sits right in front of the radiator and heats the air going into it.', 'good'); controlsDone(); }
      else { st.mistakes++; showStats(); controlsStep(); say('<b>✗ Leave the A/C OFF.</b> It feels like “cooling,” but the A/C cools the cabin, not the engine. It makes the engine work harder and puts more heat in front of the radiator. <div class="rightans">Turn the A/C off.</div>', 'bad'); }
    }
    function setKnob(id, pos) {
      if (st.phase !== 'controls') { return say('Leave the heat on full hot and the fan on high for now.', ''); }
      var old = st[id]; st[id] = pos; sfx.click();
      var c = id === 'temp' ? TK : FK;
      st.knobs[id].setAttribute('transform', 'translate(' + c[0] + ',' + c[1] + ') rotate(' + (-135 + 67.5 * pos) + ')');
      if (id === 'temp') {
        if (pos < old) { st.mistakes++; showStats(); controlsStep(); return say('<b>✗ Wrong way.</b> Cold air won’t help the engine. <div class="rightans">Turn the heat to full <b>HOT</b>. The heater core is a little radiator inside the dashboard: hot air blowing into the car is heat pulled out of the engine. (Roll the windows down if it gets too hot.)</div>', 'bad'); }
        if (pos === 4) { st.heat = Math.max(0.6, st.heat - 0.025); say('<b>✓ Heat on full HOT.</b> Hot coolant flows through the heater core, a little radiator behind the dashboard. Blasting the heat moves engine heat into the car. Roll the windows down if you need to.', 'good'); return controlsDone(); }
        return say('Warmer… keep turning it all the way to <b>HOT</b>.', '');
      }
      if (pos < old) { st.mistakes++; showStats(); controlsStep(); return say('<b>✗ Wrong way.</b> A slower fan pulls less heat out of the heater core. <div class="rightans">Turn the fan up to <b>MAX</b>.</div>', 'bad'); }
      if (pos === 4) { st.heat = Math.max(0.6, st.heat - 0.025); say('<b>✓ Fan on MAX.</b> More air through the heater core pulls more heat out of the coolant.', 'good'); return controlsDone(); }
      say('Faster… turn the fan all the way to <b>MAX</b>.', '');
    }

    /* ---------- step 2: pull over ---------- */
    function pullChoices() {
      choices([['safe', '🛣️ Signal, pull all the way off the road somewhere safe, and stop'], ['home', '🏠 Keep driving. Home is only 10 minutes away.'], ['lane', '🛑 Stop right here, in your lane']], function (k) {
        if (k === 'safe') {
          act.innerHTML = ''; st.phase = 'pulling'; st.pulling = 0.001;
          say('<b>✓ Good.</b> Signal, check your mirrors, and pull <b>all the way</b> off the road: a wide shoulder, a parking lot, or the next exit.', 'good');
          setStep('Pulling over. Wait for the car to stop.');
          if (RM) { st.pulling = 0; st.shift = 470; st.speed = 0; setRoad(); setNeedles(); parked(); }
          return;
        }
        st.mistakes++; showStats();
        if (k === 'home') return seize();
        honk();
      });
      setStep(PULLQ, actBtns());
    }
    function honk() {
      st.busy = true; st.speed = 0; setStep('Watch what happens.');
      var hl = [mk('circle', { cx: 780, cy: 59, r: 4, fill: '#fffbe0' }, st.fx), mk('circle', { cx: 820, cy: 59, r: 4, fill: '#fffbe0' }, st.fx)];
      hl.forEach(function (c) { c.animate([{ r: 4 }, { r: 16 }], { duration: 900, fill: 'forwards' }); });
      F.tone(392, 0.7, 0.18, 'square'); F.tone(494, 0.7, 0.14, 'square');
      setTimeout(function () { bigText(800, 260, 'HONK!', 120); F.tone(392, 0.9, 0.2, 'square'); F.tone(494, 0.9, 0.16, 'square'); shake(); }, 700);
      setTimeout(function () {
        sayBig('<b>✗ Never stop in a traffic lane.</b> Cars behind you are moving fast and may not stop in time. You could be rear-ended. <div class="rightans">Signal and pull <b>all the way off the road</b>: the shoulder, a parking lot, or the next exit. Then turn on your hazards.</div>');
        tryAgain(function () { st.speed = 1; pullChoices(); });
      }, 1600);
    }
    function seize() {
      st.busy = true; st.seize = true; st.ouch++; showStats();
      if (wrap) wrap.classList.add('rumble');
      setStep('Driving on. Watch what happens.');
      setTimeout(function () {
        if (wrap) wrap.classList.remove('rumble');
        shake(); flash(); bigText(800, 300, 'CLUNK!', 130);
        F.tone(62, 0.6, 0.6, 'square'); F.noise(0.5, 0.8, 1200); setTimeout(function () { F.noise(0.25, 0.6, 600); }, 260);
        st.check.setAttribute('opacity', 1);
        var t0 = performance.now(), s0 = st.speed;
        (function slow(now) { var k = Math.min(1, (now - t0) / 1500); st.speed = s0 * (1 - k); if (k < 1 && st.seize) requestAnimationFrame(slow); })(t0);
      }, RM ? 100 : 2200);
      setTimeout(function () {
        sayBig('<b>💥 The engine seized!</b> Driving an overheated engine makes the metal parts swell. The head gasket can blow, the cylinder head can warp, and the pistons can weld themselves to the cylinders. That’s a repair bill in the thousands, or a whole new engine. <div class="rightans">Turn on the heat, then pull over somewhere safe as soon as you can and shut the engine off.</div>');
        tryAgain(function () {
          st.seize = false; st.heat = 0.87; st.speed = 1; st.check.setAttribute('opacity', 0); st.steamG.innerHTML = '';
          pullChoices();
        });
      }, RM ? 400 : 3500);
    }

    /* ---------- step 3: hazards + engine off ---------- */
    function parked() {
      st.phase = 'park';
      parkStep();
      say('<b>✓ You’re off the road.</b> Now let other drivers know you’re stopped, and shut the engine off.', 'good');
    }
    function tapHaz() {
      if (st.busy) return;
      if (st.phase === 'controls' || st.phase === 'pull' || st.phase === 'wait1' || st.phase === 'pulling') return say('Hazards are for when you’re stopped or barely moving. First, deal with the gauge and get off the road.', '');
      if (st.haz) return;
      st.haz = true; sfx.click(); st.hazTri.setAttribute('fill', '#ff4d4d'); if (!RM) st.hazTri.classList.add('overheat-blink'); st.arrows.setAttribute('opacity', 1);
      say('<b>✓ Hazards on.</b> The flashing lights warn other drivers that you’re stopped.', 'good');
      parkStep(); parkDone();
    }
    function tapKey() {
      if (st.busy) return;
      if (st.phase !== 'park') {
        if (st.phase === 'controls' || st.phase === 'pull' || st.phase === 'wait1') { st.mistakes++; showStats(); return say('<b>✗ Not while you’re driving!</b> Turning the engine off on the road kills your power steering and power brakes. <div class="rightans">Pull off the road first, then turn the engine off.</div>', 'bad'); }
        return;
      }
      if (!st.keyOn) return;
      st.keyOn = false; sfx.click(); F.noise(0.3, 0.2, 400);
      if (!RM) st.keyG.animate([{ transform: 'translate(' + KEY[0] + 'px,' + KEY[1] + 'px) rotate(0deg)' }, { transform: 'translate(' + KEY[0] + 'px,' + KEY[1] + 'px) rotate(-70deg)' }], { duration: 300, fill: 'forwards' });
      st.keyG.setAttribute('transform', 'translate(' + KEY[0] + ',' + KEY[1] + ') rotate(-70)');
      say(st.haz ? '<b>✓ Engine off.</b> A stopped engine makes no more heat.' : '<b>✓ Engine off.</b> A stopped engine makes no more heat. Don’t forget your hazard lights!', 'good');
      parkStep(); parkDone();
    }
    function parkDone() {
      if (!st.haz || st.keyOn) return;
      st.phase = 'waitq'; setStep('Wait a moment.');
      setTimeout(function () {
        say('<b>✓ Hazards on, engine off.</b> The engine is still very hot, and the coolant inside is under pressure.', 'good');
        waitChoices();
      }, 900);
    }

    /* ---------- step 4: don't touch it yet ---------- */
    function waitChoices() {
      choices([
        ['cap', '♨️ Open the hood and take off the radiator cap to let the steam out'],
        ['water', '💧 Pour your cold water bottle over the hot engine to cool it fast'],
        ['peek', '🔍 Pop the hood and lean in right away to look'],
        ['wait', '⏳ Stand somewhere safe, away from traffic, and wait about 30 minutes for it to cool']
      ], function (k) {
        if (k === 'wait') return coolDown();
        st.mistakes++; st.ouch++; showStats(); st.busy = true; act.innerHTML = '';
        setStep('Watch what happens.');
        var back = function () { drawDrive(); waitChoices(); };
        if (k === 'cap') return geyser(back);
        if (k === 'water') return crack(back);
        return steamFace(back);
      });
      setStep(WAITQ, actBtns());
    }
    function hoodScene() {
      st.view = 'hood'; var s = st.scene; s.innerHTML = '';
      mk('image', { href: 'img/diagrams/hood.jpg', width: 1600, height: 1000 }, s);
      st.steamG = mk('g', {}, s);
      st.marks = mk('g', {}, s);
    }
    function geyser(back) {
      hoodScene(); shake(); flash();
      var x = SPOT.cap[0], y = SPOT.cap[1], fx = st.fx;
      var cap = mk('circle', { cx: 0, cy: 0, r: 36, fill: '#cfd2d6', stroke: '#666', 'stroke-width': 5 }, fx);
      cap.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) rotate(0deg)' }, { transform: 'translate(' + (x - 380) + 'px,' + (y - 200) + 'px) rotate(720deg)', offset: 0.5 }, { transform: 'translate(' + (x - 560) + 'px,' + (y + 700) + 'px) rotate(1080deg)' }], { duration: 1600, easing: 'ease-in', fill: 'forwards' });
      for (var i = 0; i < 70; i++) {
        var a = rnd(-Math.PI * 0.95, -Math.PI * 0.05), d = rnd(150, 700), c = mk('circle', { cx: 0, cy: 0, r: rnd(20, 50), fill: '#fff', opacity: 0.9 }, fx);
        c.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(.4)', opacity: 0.95 }, { transform: 'translate(' + (x + Math.cos(a) * d) + 'px,' + (y + Math.sin(a) * d * 0.4 + 120) + 'px) scale(2.8)', opacity: 0 }], { duration: rnd(900, 2200), delay: rnd(0, 500), easing: 'ease-out', fill: 'forwards' });
      }
      for (var j = 0; j < 46; j++) {
        var b = rnd(-Math.PI * 0.9, -Math.PI * 0.1), e = rnd(120, 520), dr = mk('circle', { cx: 0, cy: 0, r: rnd(5, 11), fill: '#e64d93' }, fx);
        dr.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)', opacity: 1 }, { transform: 'translate(' + (x + Math.cos(b) * e) + 'px,' + (y + Math.sin(b) * e) + 'px)', opacity: 1, offset: 0.45 }, { transform: 'translate(' + (x + Math.cos(b) * e * 1.5) + 'px,' + (y + 650) + 'px)', opacity: 0.2 }], { duration: rnd(1200, 1900), easing: 'ease-in', fill: 'forwards' });
      }
      bigText(800, 520, 'PSSSHHH!', 120);
      F.noise(2.4, 0.7, 7000); F.noise(1, 0.6, 1200);
      setTimeout(function () {
        sayBig('<b>♨️ Steam geyser!</b> The cooling system is under pressure (about 15 psi), and the coolant is hotter than boiling: 230°F or more. The pressure is what keeps it from boiling. Open the cap and the pressure drops all at once. The coolant boils instantly and blasts out as steam and scalding liquid. That causes serious burns to your face, arms and hands. <div class="rightans">Never open a hot radiator cap. Wait until the engine is cool, then check and add coolant at the overflow tank.</div>');
        tryAgain(back);
      }, 1700);
    }
    function crack(back) {
      hoodScene();
      var fx = st.fx;
      for (var i = 0; i < 40; i++) {
        var x = rnd(560, 1000), dr = mk('circle', { cx: 0, cy: 0, r: rnd(5, 10), fill: '#79c1ff', opacity: 0.9 }, fx);
        dr.animate([{ transform: 'translate(' + (x + rnd(-40, 40)) + 'px,-40px)' }, { transform: 'translate(' + x + 'px,' + rnd(380, 520) + 'px)' }], { duration: rnd(500, 800), delay: rnd(0, 500), easing: 'ease-in', fill: 'forwards' });
      }
      F.noise(1.4, 0.35, 9000);
      setTimeout(function () {
        for (var k = 0; k < 24; k++) puff(rnd(580, 1000), rnd(400, 520), false, 1.3);
        F.noise(1.2, 0.3, 8000);
      }, 650);
      setTimeout(function () {
        var p = mk('path', { d: 'M600,420 L660,452 L640,480 L720,500 L760,470 L830,515 L860,488 L940,530 L1000,512', fill: 'none', stroke: '#0b0b0d', 'stroke-width': 7, 'stroke-linejoin': 'round' }, fx);
        mk('path', { d: 'M760,470 L770,430 L805,410', fill: 'none', stroke: '#0b0b0d', 'stroke-width': 5 }, fx);
        var len = 520; p.setAttribute('stroke-dasharray', len); p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 300, fill: 'forwards' });
        shake(); bigText(800, 300, 'CRACK!', 130); F.tone(90, 0.3, 0.6, 'square'); F.noise(0.25, 0.8, 3000);
      }, 1100);
      setTimeout(function () {
        sayBig('<b>💥 Cracked!</b> The engine block and cylinder head are hot metal. Cold water makes the outside shrink faster than the inside (this is called thermal shock), so the metal can crack or warp. A cracked block or head can mean a new engine. <div class="rightans">Never pour cold water on a hot engine. Let it cool down on its own, about 30 minutes.</div>');
        tryAgain(back);
      }, 2300);
    }
    function steamFace(back) {
      hoodScene(); shake();
      for (var i = 0; i < 30; i++) {
        var c = mk('circle', { cx: 0, cy: 0, r: 30, fill: '#fff', opacity: 0 }, st.fx), x = rnd(500, 1100), y = rnd(250, 550);
        c.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(.5)', opacity: 0.95 }, { transform: 'translate(' + (800 + (x - 800) * 1.8) + 'px,' + (500 + (y - 500) * 1.8) + 'px) scale(9)', opacity: 0.9, offset: 0.6 }, { transform: 'translate(' + (800 + (x - 800) * 2.2) + 'px,' + (500 + (y - 500) * 2.2) + 'px) scale(11)', opacity: 0 }], { duration: 2000, delay: i * 25, easing: 'ease-out', fill: 'forwards' });
      }
      bigText(800, 520, 'HOT STEAM!', 110); F.noise(1.8, 0.55, 5000);
      setTimeout(function () {
        sayBig('<b>♨️ Steam in your face.</b> On an overheated engine, steam and hot coolant spray can be trapped under the hood. When you lift it, the steam rushes straight at your face and hands. <div class="rightans">Wait until the steam stops and the engine cools (about 30 minutes) before you open the hood. Wait somewhere safe, away from traffic.</div>');
        tryAgain(back);
      }, 1800);
    }

    /* ---------- step 5: fast-forward ---------- */
    function coolDown() {
      act.innerHTML = ''; st.busy = true; st.phase = 'cooling';
      say('<b>✓ Smart.</b> Waiting lets the coolant cool and the pressure drop. Stay away from traffic. On a busy highway, it’s often safest to wait in the car with your seat belt on, or behind a guardrail, and call for help if you need it.', 'good');
      setStep('Wait: the engine is cooling down.');
      var o = mk('g', {}, st.fx);
      mk('rect', { x: 0, y: 0, width: 1600, height: 620, fill: '#0b0c1c', opacity: 0.55 }, o);
      mk('circle', { cx: 800, cy: 290, r: 150, fill: '#fff', stroke: '#2b2f3a', 'stroke-width': 10 }, o);
      for (var i = 0; i < 12; i++) { var p0 = pol([800, 290], 122, i * 30), p1 = pol([800, 290], 140, i * 30); mk('line', { x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1], stroke: '#2b2f3a', 'stroke-width': i % 3 ? 4 : 8 }, o); }
      var hr = mk('line', { x1: 800, y1: 290, x2: 800, y2: 210, stroke: '#2b2f3a', 'stroke-width': 12, 'stroke-linecap': 'round' }, o);
      var mn = mk('line', { x1: 800, y1: 290, x2: 800, y2: 170, stroke: '#e0323c', 'stroke-width': 8, 'stroke-linecap': 'round' }, o);
      mk('circle', { cx: 800, cy: 290, r: 12, fill: '#2b2f3a' }, o);
      var label = mk('text', { x: 800, y: 500, 'text-anchor': 'middle', class: 'overheat-tag', style: 'font-size:48px' }, o); label.textContent = '⏩ 0 minutes';
      var h0 = st.heat, t0 = performance.now(), D = RM ? 10 : 3200;
      (function step(now) {
        var k = Math.min(1, (now - t0) / D);
        mn.setAttribute('transform', 'rotate(' + (180 * k) + ' 800 290)'); hr.setAttribute('transform', 'rotate(' + (15 * k) + ' 800 290)');
        label.textContent = '⏩ ' + Math.round(30 * k) + ' minutes';
        st.heat = h0 + (0.5 - h0) * k; if (st.heat < 0.78) st.cool = true;
        setNeedles();
        if (k < 1) return requestAnimationFrame(step);
        label.textContent = '30 minutes later…';
        st.busy = false;
        say('<b>30 minutes later:</b> the steam has stopped and the needle is back down. The engine is cool enough to look under the hood. Keep your hands away from the radiator cap. Before you open any cap, touch the overflow tank: it must be cool. On many cars it is under pressure too.', 'good');
        act.innerHTML = '<button class="btn primary oh-hood">🔓 Pull the hood release and open the hood</button>';
        act.querySelector('.oh-hood').onclick = function () { st.fx.innerHTML = ''; openHood(); };
        setStep('The engine has cooled. Tap Open the hood below the picture.', actBtns());
      })(t0);
    }

    /* ---------- step 6-7: under the hood ---------- */
    function openHood() {
      hoodScene(); st.phase = 'inspect'; act.innerHTML = '';
      F.noise(0.25, 0.3, 900);
      setStep('Tap the coolant overflow tank in the photo.');
      say('<b>The hood is open.</b> Find the <b>coolant overflow tank</b>: a see-through plastic tank with colored coolant and MIN / MAX lines. Tap it.', '');
      drawMarks();
    }
    var LABEL = {
      cap: 'radiator cap', washer: 'washer fluid', brake: 'brake fluid', steer: 'power steering fluid', oil: 'engine oil cap', battery: 'battery',
      hose: 'radiator hose', belt: 'belt', fan: 'radiator and fan', tank: 'coolant tank'
    };
    function spotAt(x, y, keys) {
      var best = null, bd = 1e9;
      keys.forEach(function (k) { var s = SPOT[k], d = Math.hypot(s[0] - x, s[1] - y); if (d < s[2] && d < bd) { bd = d; best = k; } });
      return best;
    }
    svg.addEventListener('pointerdown', function (ev) {
      if (!st || st.view !== 'hood' || st.busy || (st.phase !== 'inspect' && st.phase !== 'cause')) return;
      if (ev.target.closest && ev.target.closest('.overheat-jug')) return;
      var p = toSvg(ev);
      var k = spotAt(p.x, p.y, Object.keys(SPOT));
      if (st.phase === 'inspect') return inspectTap(k);
      causeTap(k);
    });
    function inspectTap(k) {
      if (k === 'tank') {
        st.tankShown = true; st.phase = 'cause'; drawTank(); sfx.click();
        var low = st.cause === 'hose' ? 'almost empty' : 'below MIN';
        say('<b>✓ That’s the coolant overflow tank.</b> The coolant is <b>' + low + '</b>. ' + (st.cause === 'hose' ? 'The engine lost a lot of coolant somewhere.' : 'Some boiled away as steam when the engine overheated.') + ' Now find out <b>why</b> it overheated.', 'good');
        setStep('Find the problem: tap the hose, the belt, or the fan.');
        drawMarks(); return;
      }
      if (k === 'cap') { st.mistakes++; showStats(); return say('<b>✗ Leave the radiator cap on.</b> Even after 30 minutes the system can still be hot and under pressure. <div class="rightans">Check the level at the <b>coolant overflow tank</b> (the see-through tank with MIN and MAX lines).</div>', 'bad'); }
      if (k === 'washer' || k === 'brake' || k === 'steer' || k === 'oil') {
        st.mistakes++; showStats();
        var why = { washer: 'That’s the <b>windshield washer fluid</b> tank (blue fluid, cap with a windshield symbol).', brake: 'That’s the <b>brake fluid</b> reservoir.', steer: 'That’s the <b>power steering fluid</b> reservoir.', oil: 'That’s the <b>engine oil</b> fill cap.' }[k];
        return say('<b>✗ Not that one.</b> ' + why + ' <div class="rightans">The coolant overflow tank is see-through plastic with pink or green coolant and MIN / MAX lines, near the radiator.</div>', 'bad');
      }
      say(k === 'battery' ? 'That’s the battery. Look for a see-through tank with colored coolant in it.' : 'Look for a see-through plastic tank with colored coolant and MIN / MAX lines.', '');
    }
    var CHECK = {
      hose: { ok: 'The radiator hoses are firm and dry, with no cracks or drips.', bad: '<b>Found it!</b> The upper radiator hose is <b>split</b>, and coolant is dripping out. With the coolant leaking away, there wasn’t enough left to carry heat out of the engine. (You might also see a sweet-smelling, colored puddle under the car.)' },
      belt: { ok: 'The serpentine belt is on its pulleys and tight, with no cracks.', bad: '<b>Found it!</b> The <b>serpentine belt snapped</b>. On this car the belt spins the water pump, so the coolant stopped moving. It also spins the alternator, so the battery isn’t charging either.' },
      fan: { ok: 'The cooling fan behind the radiator spins freely, and its plug is connected.', bad: '<b>Found it!</b> The electric <b>cooling fan never turned on</b> (a bad fan motor or a blown fuse). At highway speed, moving air cools the radiator. In slow traffic, the fan has to pull the air through, and it didn’t.' }
    };
    function causeTap(k) {
      if (k !== 'hose' && k !== 'belt' && k !== 'fan') {
        if (k === 'cap') { st.mistakes++; showStats(); return say('<b>✗ Leave the radiator cap on.</b> It can still be under pressure. You’ll add coolant at the overflow tank.', 'bad'); }
        return say('Check the three yellow circles: the radiator hose, the belt, and the radiator fan.', '');
      }
      if (st.checked[k]) return;
      st.checked[k] = true; sfx.click(); drawMarks();
      if (k === st.cause) {
        st.found = true;
        say(CHECK[k].bad, 'good');
        act.innerHTML = '<button class="btn primary oh-fill">Next: add coolant →</button>';
        act.querySelector('.oh-fill').onclick = startFill;
        setStep('You found the problem. Tap Next: add coolant (below the picture).', actBtns());
      } else say('<b>✓ Checked.</b> ' + CHECK[k].ok + (st.found ? '' : ' Keep looking.'), 'good');
    }
    function drawMarks() {
      var g = st.marks; if (!g) return; g.innerHTML = '';
      if (st.phase === 'inspect') { /* the choices glow together: every part you could tap */
        ['tank', 'cap', 'washer', 'brake', 'steer', 'oil', 'battery'].forEach(function (k) { var s = SPOT[k]; mk('circle', { cx: s[0], cy: s[1], r: s[2], class: 'overheat-ring cc-next', style: 'fill:none' }, g); });
        return;
      }
      if (st.phase === 'cause' || st.phase === 'fill' || st.phase === 'decide') {
        ['hose', 'belt', 'fan'].forEach(function (k) {
          var s = SPOT[k];
          if (!st.checked[k]) {
            if (st.phase !== 'cause') return;
            mk('circle', { cx: s[0], cy: s[1], r: s[2], class: 'overheat-ring' + (st.found ? '' : ' cc-next') }, g);
            mk('text', { x: s[0], y: s[1] + s[2] + 34, 'text-anchor': 'middle', class: 'overheat-tag' }, g).textContent = LABEL[k];
            return;
          }
          if (k !== st.cause) {
            mk('circle', { cx: s[0], cy: s[1], r: 30, fill: '#1d8a4f', stroke: '#fff', 'stroke-width': 4 }, g);
            mk('text', { x: s[0], y: s[1] + 11, 'text-anchor': 'middle', class: 'overheat-tag', style: 'stroke-width:0' }, g).textContent = '✓';
            return;
          }
          if (k === 'hose') {
            mk('path', { d: 'M1030,232 L1046,246 L1040,256 L1060,262 L1054,272 L1074,280', fill: 'none', stroke: '#e64d93', 'stroke-width': 7, 'stroke-linejoin': 'round' }, g);
            for (var i = 0; i < 4; i++) mk('ellipse', { cx: 1052 + i * 7, cy: 282, rx: 6, ry: 9, fill: '#e64d93', class: 'overheat-drip', style: 'animation-delay:' + (i * 0.27) + 's' }, g);
            mk('text', { x: 1150, y: 340, 'text-anchor': 'middle', class: 'overheat-tag' }, g).textContent = 'split hose';
          } else if (k === 'belt') {
            mk('circle', { cx: 495, cy: 700, r: 44, fill: 'none', stroke: '#e0323c', 'stroke-width': 6 }, g);
            mk('path', { d: 'M468,662 C428,690 452,730 418,748 C398,758 378,742 384,722', fill: 'none', stroke: '#111', 'stroke-width': 16, 'stroke-linecap': 'round' }, g);
            mk('path', { d: 'M384,722 l-12,-8 M384,722 l-2,-14 M384,722 l10,-10', fill: 'none', stroke: '#111', 'stroke-width': 4 }, g);
            mk('text', { x: 600, y: 790, 'text-anchor': 'start', class: 'overheat-tag' }, g).textContent = 'broken belt';
          } else {
            mk('circle', { cx: 690, cy: 215, r: 62, fill: 'rgba(15,16,22,.85)', stroke: '#e0323c', 'stroke-width': 5 }, g);
            for (var b = 0; b < 5; b++) mk('ellipse', { cx: 690, cy: 185, rx: 13, ry: 30, fill: '#8a8f99', transform: 'rotate(' + (b * 72) + ' 690 215)' }, g);
            mk('circle', { cx: 690, cy: 215, r: 10, fill: '#ccc' }, g);
            mk('path', { d: 'M650,175 L730,255 M730,175 L650,255', stroke: '#e0323c', 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
            mk('text', { x: 690, y: 320, 'text-anchor': 'middle', class: 'overheat-tag' }, g).textContent = 'fan didn’t turn on';
          }
        });
      }
      if (st.tankShown) drawTank();
    }
    function drawTank() {
      var g = st.tankG; if (g && g.parentNode) g.remove();
      g = st.tankG = mk('g', {}, st.scene);
      mk('rect', { x: 1200, y: 380, width: 380, height: 590, rx: 20, fill: 'rgba(12,13,31,.88)' }, g);
      mk('text', { x: 1390, y: 425, 'text-anchor': 'middle', class: 'overheat-lbl' }, g).textContent = 'OVERFLOW TANK';
      mk('text', { x: 1390, y: 452, 'text-anchor': 'middle', class: 'overheat-sm' }, g).textContent = '(close-up)';
      mk('rect', { x: 1345, y: 452, width: 80, height: 30, rx: 6, fill: '#222' }, g);
      mk('rect', { x: 1290, y: 470, width: 190, height: 400, rx: 30, fill: '#efe7e1', opacity: 0.95 }, g);
      st.liq = mk('rect', { x: 1290, y: 870, width: 190, height: 0, fill: '#e64d93', opacity: 0.88, 'clip-path': 'url(#oh-tankclip)' }, g);
      mk('rect', { x: 1290, y: 470, width: 190, height: 400, rx: 30, fill: 'none', stroke: '#b9ada5', 'stroke-width': 5 }, g);
      [[MAX, 'MAX'], [MIN, 'MIN']].forEach(function (l) {
        var y = 870 - l[0] * 4;
        mk('line', { x1: 1290, y1: y, x2: 1400, y2: y, stroke: '#1c2030', 'stroke-width': 5 }, g);
        mk('text', { x: 1490, y: y + 9, class: 'overheat-lbl', style: 'font-size:24px;fill:#fff' }, g).textContent = l[1];
      });
      st.lvlTxt = mk('text', { x: 1390, y: 945, 'text-anchor': 'middle', class: 'overheat-lbl' }, g);
      drawLevel();
    }
    function drawLevel() {
      if (!st.liq) return;
      var h = st.level * 4;
      st.liq.setAttribute('y', 870 - h); st.liq.setAttribute('height', h);
      st.lvlTxt.textContent = st.level < MIN ? 'LOW' : st.level < MAX - 5 ? 'between MIN and MAX' : st.level <= MAX + 5 ? 'at MAX ✓' : 'TOO FULL';
      st.lvlTxt.style.fill = st.level < MIN || st.level > MAX + 5 ? '#ff8a9a' : st.level <= MAX + 5 && st.level >= MAX - 5 ? '#7fe0a8' : '#ffe14d';
    }

    /* ---------- step 8: add coolant ---------- */
    var JUG = { coolant: { home: [180, 890], body: '#f7f5f0', label: '#e64d93', cap: '#e64d93', t1: '50/50', t2: 'COOLANT' }, washer: { home: [440, 890], body: '#d6ecff', label: '#2a74c9', cap: '#2a74c9', t1: 'WASHER', t2: 'FLUID' } };
    var JTARGET = { tank: [460, 252, 140], cap: [808, 128, 90], washer: [1372, 255, 130] };
    function startFill() {
      st.phase = 'fill'; act.innerHTML = ''; drawMarks();
      var tray = mk('g', {}, null); st.scene.insertBefore(tray, st.marks);
      mk('rect', { x: 20, y: 760, width: 560, height: 225, rx: 18, fill: 'rgba(12,13,31,.85)' }, tray);
      mk('text', { x: 40, y: 792, class: 'overheat-sm', style: 'fill:#d9dce6' }, tray).textContent = 'Drag (or tap) a jug';
      st.rings = {};
      Object.keys(JTARGET).forEach(function (k) {
        var t = JTARGET[k], r = st.rings[k] = mk('circle', { cx: t[0], cy: t[1], r: t[2] * 0.75, class: 'tring', role: 'button', 'aria-label': { tank: 'Coolant overflow tank', cap: 'Radiator cap', washer: 'Washer fluid tank' }[k] }, st.scene);
        r.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && st.selJug) { e.preventDefault(); tapDrop(k); } });
      });
      st.jugs = {};
      ['coolant', 'washer'].forEach(function (k) { st.jugs[k] = makeJug(k); });
      setStep('Drag (or tap) the 50/50 COOLANT jug, then the overflow tank.', [st.jugs.coolant.g]);
      say('The overflow tank is cool to the touch now, so its cap is safe to open. (On many cars it is under pressure too, so never open it hot.) Coolant goes in the <b>overflow tank</b>, not the radiator cap. Use <b>50/50 coolant</b>: half antifreeze, half water, the type your owner’s manual lists.', '');
    }
    function makeJug(k) {
      var J = JUG[k], j = { k: k, x: J.home[0], y: J.home[1], rot: 0 };
      j.g = mk('g', { class: 'overheat-jug', role: 'button', tabindex: 0, 'aria-label': J.t1 + ' ' + J.t2 + ' jug', style: 'cursor:grab' }, st.scene);
      j.flow = mk('path', { d: 'M0,0', fill: 'none', stroke: '#e64d93', 'stroke-width': 11, 'stroke-linecap': 'round', class: 'overheat-flow', opacity: 0 }, st.scene);
      var b = mk('g', {}, j.g);
      mk('rect', { x: -80, y: -140, width: 170, height: 260, fill: 'transparent' }, b);
      mk('path', { d: 'M28,-88 C80,-90 84,-30 56,-22', fill: 'none', stroke: J.body, 'stroke-width': 16 }, b);
      mk('path', { d: 'M-55,-70 Q-55,-95 -30,-95 L-22,-95 L-22,-114 L12,-114 L12,-95 L30,-95 Q55,-95 55,-70 L55,86 Q55,100 40,100 L-40,100 Q-55,100 -55,86 Z', fill: J.body, stroke: '#8a8f99', 'stroke-width': 3 }, b);
      mk('rect', { x: -24, y: -132, width: 38, height: 22, rx: 5, fill: J.cap }, b);
      mk('rect', { x: -48, y: -36, width: 96, height: 92, rx: 8, fill: J.label }, b);
      mk('text', { x: 0, y: -2, 'text-anchor': 'middle', style: 'font:900 ' + (J.t1.length > 5 ? 19 : 24) + 'px system-ui,sans-serif;fill:#fff' }, b).textContent = J.t1;
      mk('text', { x: 0, y: 30, 'text-anchor': 'middle', style: 'font:800 ' + (J.t2.length > 6 ? 16 : 18) + 'px system-ui,sans-serif;fill:#fff' }, b).textContent = J.t2;
      placeJug(j);
      var grab = null, p0 = null, moved = 0;
      j.g.addEventListener('pointerdown', function (ev) {
        if (st.busy || st.phase !== 'fill') return;
        ev.preventDefault(); F.audio(); j.g.setPointerCapture(ev.pointerId);
        if (st.pourReady && k === 'coolant') { st.holding = true; j.flow.setAttribute('opacity', 1); F.noise(0.4, 0.12, 900); return; }
        var p = toSvg(ev); grab = [p.x - j.x, p.y - j.y]; p0 = [j.x, j.y]; moved = 0; j.rot = 0; placeJug(j);
        st.scene.appendChild(j.g); try { j.g.setPointerCapture(ev.pointerId); } catch (e) {} svg.classList.add('dragging');
      });
      j.g.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev); j.x = p.x - grab[0]; j.y = p.y - grab[1]; placeJug(j); moved = Math.max(moved, Math.hypot(j.x - p0[0], j.y - p0[1]));
        var n = target(j); Object.keys(st.rings).forEach(function (r) { st.rings[r].classList.toggle('near', r === n); });
      });
      function up(ev) {
        if (st.holding && k === 'coolant') return stopPour(false);
        if (!grab) return; grab = null; svg.classList.remove('dragging');
        Object.keys(st.rings).forEach(function (r) { st.rings[r].classList.remove('near'); });
        if (moved < 10) { j.x = p0[0]; j.y = p0[1]; placeJug(j); if (ev.type === 'pointerup') selJug(j); return; }
        unselJug();
        dropJug(j, target(j));
      }
      j.g.addEventListener('pointerup', up); j.g.addEventListener('pointercancel', up);
      j.g.addEventListener('keydown', function (e) {
        if (st.busy || st.phase !== 'fill') return;
        if (e.key === 'Escape' && st.selJug) { e.preventDefault(); return unselJug(true); }
        if ((e.key === 'Enter' || e.key === ' ') && !st.pourReady) { e.preventDefault(); F.audio(); selJug(j); }
      });
      return j;
    }
    /* tap a jug to pick it up, then tap where it goes (same as dragging it there) */
    function selJug(j) {
      if (st.selJug === j) return unselJug(true);
      unselJug(); st.selJug = j; j.g.classList.add('sel'); svg.classList.add('picking');
      Object.keys(st.rings).forEach(function (r) { st.rings[r].setAttribute('tabindex', 0); });
      setStep('Now tap where the jug goes. (Tap the jug again to put it back.)', [j.g].concat(Object.keys(st.rings).map(function (r) { return st.rings[r]; })));
    }
    function unselJug(restep) {
      if (st.selJug) st.selJug.g.classList.remove('sel'); st.selJug = null; svg.classList.remove('picking');
      if (st.rings) Object.keys(st.rings).forEach(function (r) { st.rings[r].removeAttribute('tabindex'); });
      if (restep) setStep('Drag (or tap) the 50/50 COOLANT jug, then the overflow tank.', [st.jugs.coolant.g]);
    }
    function tapDrop(k) {
      var j = st.selJug; if (!j || st.busy || st.phase !== 'fill') return;
      unselJug(true); var t = JTARGET[k]; j.x = t[0]; j.y = t[1]; placeJug(j); dropJug(j, k);
    }
    svg.addEventListener('click', function (ev) {
      if (!st || !st.selJug || st.phase !== 'fill' || st.busy) return;
      if (ev.target.closest && ev.target.closest('.overheat-jug')) return;
      var p = toSvg(ev), best = null, bd = 1e9;
      Object.keys(JTARGET).forEach(function (k) { var t = JTARGET[k], d = Math.hypot(t[0] - p.x, t[1] - p.y); if (d < t[2] && d < bd) { bd = d; best = k; } });
      if (best) tapDrop(best);
    });
    function placeJug(j) { j.g.setAttribute('transform', 'translate(' + j.x + ',' + j.y + ') rotate(' + j.rot + ')'); }
    function target(j) { var best = null; Object.keys(JTARGET).forEach(function (k) { var t = JTARGET[k]; if (Math.hypot(t[0] - j.x, t[1] - j.y) < t[2]) best = k; }); return best; }
    function jugHome(j) {
      var from = [j.x, j.y], to = JUG[j.k].home, t0 = performance.now(); j.rot = 0;
      (function step(now) { var q = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - q, 3); j.x = from[0] + (to[0] - from[0]) * e; j.y = from[1] + (to[1] - from[1]) * e; placeJug(j); if (q < 1) requestAnimationFrame(step); })(t0);
    }
    function dropJug(j, t) {
      if (!t) return jugHome(j);
      if (j.k === 'washer') {
        jugHome(j);
        if (t === 'washer') return say('That’s the right tank for washer fluid, but the engine needs <b>coolant</b> right now.', '');
        st.mistakes++; showStats();
        return say('<b>✗ That’s windshield washer fluid, not coolant.</b> It can’t carry heat the way coolant does, it doesn’t protect the engine from rust or freezing, and it can damage the cooling system. <div class="rightans">Use the <b>50/50 coolant</b> jug.</div>', 'bad');
      }
      if (t === 'cap') { jugHome(j); st.mistakes++; showStats(); return say('<b>✗ Not the radiator cap.</b> Opening the radiator cap is risky unless the engine is completely cold. Never open it when it’s hot. <div class="rightans">Add coolant at the <b>overflow tank</b> (the see-through tank with MIN and MAX lines).</div>', 'bad'); }
      if (t === 'washer') { jugHome(j); st.mistakes++; showStats(); return say('<b>✗ Wrong tank.</b> That’s the windshield washer tank (blue cap with a windshield symbol). Coolant there won’t reach the engine, and it ruins your washer fluid. <div class="rightans">Pour coolant into the <b>coolant overflow tank</b>.</div>', 'bad'); }
      /* snap into the pour pose above the tank */
      var th = -105 * Math.PI / 180, sx = -5, sy = -125;
      j.rot = -105; j.x = TANK_IN[0] - (sx * Math.cos(th) - sy * Math.sin(th)); j.y = TANK_IN[1] - (sx * Math.sin(th) + sy * Math.cos(th)); placeJug(j);
      j.flow.setAttribute('d', 'M' + TANK_IN[0] + ',' + TANK_IN[1] + ' L' + TANK_IN[0] + ',' + (TANK_IN[1] + 45));
      st.scene.appendChild(j.flow);
      st.pourReady = true; sfx.clip();
      Object.keys(st.rings).forEach(function (r) { st.rings[r].classList.add('used'); });
      setStep('Press and HOLD the jug to pour. Let go at the MAX line.', [j.g]);
      say('<b>✓ Jug in place on the overflow tank.</b> Press and hold the jug to pour. Watch the close-up on the right and let go at <b>MAX</b>.', 'good');
    }
    function stopPour(spilled) {
      var j = st.jugs.coolant;
      st.holding = false; j.flow.setAttribute('opacity', 0);
      if (spilled) {
        for (var i = 0; i < 16; i++) { var d = mk('circle', { cx: 0, cy: 0, r: rnd(5, 10), fill: '#e64d93' }, st.fx); d.animate([{ transform: 'translate(' + (TANK_IN[0] + rnd(-60, 60)) + 'px,' + (TANK_IN[1] + 40) + 'px)', opacity: 1 }, { transform: 'translate(' + (TANK_IN[0] + rnd(-140, 140)) + 'px,' + (TANK_IN[1] + rnd(300, 600)) + 'px)', opacity: 0 }], { duration: rnd(700, 1200), easing: 'ease-in', fill: 'forwards' }); }
      }
      if (st.level < MAX - 5) return say(st.level < MIN ? 'Still <b>below MIN</b>. Keep pouring: press and hold the jug.' : 'Getting there. It’s above MIN but not up to <b>MAX</b> yet. Press and hold to pour a little more.', '');
      st.pourReady = false; st.phase = 'decide'; setStep('Read the message.');
      jugHome(j);
      var msg;
      if (st.level > MAX + 5) {
        st.mistakes++; showStats();
        msg = '<b>✗ Too full.</b> Coolant expands as it heats up. If the tank is filled past MAX, the extra gets pushed out and drips on the ground. Coolant is poisonous, and its sweet taste attracts pets and kids. <div class="rightans">Fill only to the MAX (cold full) line. We drained the extra back out to MAX.</div>';
        st.level = MAX; drawLevel();
        say(msg, 'bad');
      } else say('<b>✓ Filled to MAX.</b> Right where it should be. A little room is left because coolant expands when it gets hot.', 'good');
      setTimeout(decideStep, 300);
    }

    /* ---------- step 9: drive or tow ---------- */
    function decideStep() {
      choices([['drive', '🚗 Drive gently to a nearby repair shop, watching the temp gauge'], ['tow', '🚛 Call a tow truck']], function (k) {
        var c = st.cause;
        if (c === 'fan') {
          act.innerHTML = '';
          say(k === 'drive'
            ? '<b>✓ OK, carefully.</b> With only a dead fan, moving air still cools the radiator at a steady speed. Go straight to a nearby shop, keep the heat on, avoid stop-and-go traffic, watch the gauge, and pull over if it climbs. A tow is also a fine, safe choice.'
            : '<b>✓ Safe choice.</b> A tow is never wrong when you’re not sure. (With only a dead fan, a short, steady drive to a nearby shop while watching the gauge is usually OK too.)', 'good');
          return setTimeout(done, 400);
        }
        if (k === 'tow') {
          act.innerHTML = '';
          say(c === 'hose'
            ? '<b>✓ Tow it.</b> With a split hose, the new coolant would leak right back out, and the engine would overheat again within minutes. The shop will replace the hose.'
            : '<b>✓ Tow it.</b> Without the belt, the water pump doesn’t spin, so the engine would overheat again within minutes. The battery isn’t charging either. The shop will put on a new belt.', 'good');
          return setTimeout(done, 400);
        }
        st.mistakes++; showStats(); relapse();
      });
      setStep('Tank full. Drive to a shop, or call a tow? Pick below the picture.', actBtns());
    }
    function relapse() {
      st.busy = true; act.innerHTML = '';
      var saveKey = st.keyOn, saveHaz = st.haz, saveShift = st.shift;
      st.keyOn = true; st.haz = false; st.shift = 0; st.speed = 0.75; st.heat = 0.55; st.cool = false; st.relapse = true;
      drawDrive(); setStep('Driving to the shop. Watch the gauge.');
      setTimeout(function () {
        sayBig(st.cause === 'hose'
          ? '<b>♨️ Overheating again!</b> The coolant you just added poured right out of the split hose. Within minutes the engine is hot again, and this time it could warp the head or blow the head gasket. <div class="rightans">A leaking or burst hose = call a tow.</div>'
          : '<b>♨️ Overheating again!</b> With the belt broken, the water pump isn’t turning, so the coolant just sits there and boils. The battery light is on too, because the alternator isn’t charging. <div class="rightans">A broken belt = call a tow.</div>');
        tryAgain(function () {
          st.relapse = false; st.keyOn = saveKey; st.haz = saveHaz; st.shift = saveShift; st.speed = 0; st.heat = 0.5; st.cool = true;
          hoodScene(); drawMarks(); decideStep();
        });
      }, RM ? 300 : 2600);
    }

    function done() {
      st.phase = 'done';
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:overheat', pct); if (!st.mistakes) ui.confetti();
      var cause = { hose: 'a split radiator hose (tow it)', belt: 'a broken serpentine belt (tow it)', fan: 'a cooling fan that never turned on' }[st.cause];

      fb.innerHTML += '<div class="msg good"><b>🎉 You got the car to safety!</b> Mistakes: ' + st.mistakes + '. Today’s problem: ' + cause + '.' +
        '<div class="rightans"><b>If your engine overheats:</b><br>1. Turn the A/C <b>off</b>, the heat on full <b>hot</b>, and the fan on <b>high</b>.<br>2. Signal and pull <b>all the way off the road</b>. Hazards on. Engine off.<br>3. <b>Never</b> open a hot radiator cap, and never pour cold water on a hot engine. Wait at least 30 minutes, until the engine and the overflow tank are cool to the touch (many overflow tanks are under pressure too).<br>4. Open the hood. Check the coolant overflow tank. Look for leaks, a burst hose, a broken belt, or a fan that won’t run.<br>5. Add 50/50 coolant to the overflow tank, up to the MAX line, not over.<br>6. Leak or broken belt: call a tow. Not sure? Call a tow.</div></div>' +
        ui.sayBtn('You got the car to safety! Mistakes: ' + st.mistakes + '. If your engine overheats: 1. Turn the A C off, the heat on full hot, and the fan on high. 2. Signal and pull all the way off the road. Hazards on. Engine off. 3. Never open a hot radiator cap, and never pour cold water on a hot engine. Wait at least 30 minutes, until the engine and the overflow tank are cool to the touch. Many overflow tanks are under pressure too. 4. Open the hood. Check the coolant overflow tank. Look for leaks, a burst hose, a broken belt, or a fan that won’t run. 5. Add 50 50 coolant to the overflow tank, up to the MAX line, not over. 6. Leak or broken belt: call a tow. Not sure? Call a tow.', 'Read the recap');
      act.innerHTML = '<button class="btn primary oh-again">Do it again</button>';
      act.querySelector('.oh-again').onclick = reset;
      setStep('Read the recap, or tap Do it again.', actBtns());
    }

    reset();
  };
})();

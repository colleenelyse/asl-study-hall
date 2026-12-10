/* asl.cool/carcare: Brake types lab (2026-12-09). Everything is drawn in code.
   Part 1, Caliper lab (cutaway seen from above): a FIXED caliper (bolted solid, a piston on each side) and a FLOATING / sliding
     caliper (one piston on the car side; the body slides on two pins and its fingers pull the outer pad in). Hold the pedal:
     fluid pushes the piston(s); let go: the square-cut seal (O-ring) springs back and pulls the piston back a hair.
     Tap-the-part questions, then a seized slide pin job: the body can't slide, so only the inner pad squeezes and wears out fast.
   Part 2, Rotor bench: solid, vented, slotted, drilled. "Hard stop" heats them; each gets rid of heat and gas its own way
     (drilled cracks after abuse). Drag each use card onto the right rotor.
   Part 3, System map (car seen from above): tap the master cylinder (on the firewall), then drag a rigid steel LINE or a
     flexible rubber HOSE onto each run. Steel at a wheel snaps when the wheel steers or bounces. Hold the pedal: the
     proportioning valve sends less pressure to the rear (front discs ~80%, rear drums ~20%).
   Class facts: carcare-materials/NOTES.md U6 and data2.js unit 'brakes'. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'braketypes', unit: 'brakes', icon: '🔬', title: 'Brake types lab', sub: 'Fixed vs floating calipers, four kinds of rotors, and hoses vs lines.' });

  function css() {
    if (document.getElementById('braketypes-css')) return;
    var s = document.createElement('style'); s.id = 'braketypes-css';
    s.textContent =
      '.sim .btl-dk{font:800 26px system-ui,sans-serif;fill:#1d2230;pointer-events:none}.sim .btl-sm{font:700 22px system-ui,sans-serif;fill:#3a4152;pointer-events:none}' +
      '.sim .btl-lt{font:800 26px system-ui,sans-serif;fill:#eef0fa;pointer-events:none}.sim .btl-lts{font:700 22px system-ui,sans-serif;fill:#c9d0e6;pointer-events:none}' +
      '.sim .btl-num{font:800 44px ui-monospace,Menlo,monospace;fill:#e8f6ff;pointer-events:none}.sim .btl-red{font:900 28px system-ui,sans-serif;fill:#d0201a;pointer-events:none}' +
      '.sim .btl-big{font:900 72px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:9px;paint-order:stroke;pointer-events:none}' +
      '.sim .btl-tap{cursor:pointer}.sim .btl-tap:focus{outline:none}.sim .btl-tap:focus-visible{filter:drop-shadow(0 0 6px #4ab0f5) drop-shadow(0 0 3px #4ab0f5)}' +
      '.sim .btl-hl{filter:drop-shadow(0 0 8px #ffcf33) drop-shadow(0 0 3px #ffcf33)}' +
      '.sim .btl-card{cursor:grab}.sim .btl-card.drag{cursor:grabbing;filter:drop-shadow(6px 12px 8px rgba(0,0,0,.35))}.sim .btl-card.btl-sel rect{stroke:#ffcf33;stroke-width:6}' +
      '.sim .btl-zone{fill:rgba(166,133,242,.12);stroke:#8a6fe0;stroke-width:3;stroke-dasharray:10 8}.sim .btl-zone.near{fill:rgba(255,207,51,.35);stroke:#e0a800;stroke-width:5}' +
      '.sim .btl-slot{fill:none;stroke:#8a93a6;stroke-width:7;stroke-dasharray:12 10}.sim .btl-slot.near{stroke:#e0a800;stroke-width:11}' +
      '.sim .btl-slothit{fill:none;stroke:rgba(0,0,0,0);stroke-width:46;cursor:pointer;pointer-events:stroke}' +
      '.sim .btl-tile{cursor:grab}.sim .btl-tile.btl-sel>rect{stroke:#ffcf33;stroke-width:7}' +
      '.sim .btl-flow{fill:none;stroke:#f5b02a;stroke-dasharray:18 16;stroke-linecap:round;pointer-events:none}' +
      '.btl-ctl{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin:10px 0}' +
      '.btl-seg{display:inline-flex;border:2px solid var(--line);border-radius:10px;overflow:hidden}.btl-seg button{border:0;background:var(--card2);color:var(--ink);padding:10px 14px;font-weight:800;font-size:16px}' +
      '.btl-seg button.on{background:var(--yellow);color:#14102b}' +
      '.btl-pedal{font:800 20px system-ui,sans-serif;padding:16px 26px;border-radius:14px;border:3px solid #b8322a;background:#3a1414;color:#ffd6d0;touch-action:none;user-select:none;-webkit-user-select:none}' +
      '.btl-pedal.on{background:#b8322a;color:#fff;transform:translateY(3px)}.btl-pedal:disabled{opacity:.45}' +
      '.btl-qcard{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-top:10px}' +
      '.btl-ch{display:flex;flex-direction:column;gap:8px;margin-top:8px}.btl-ch button{padding:11px 14px;border-radius:10px;border:2px solid var(--line);background:var(--card);color:var(--ink);font-weight:700;font-size:16px;text-align:left}' +
      '.btl-ch button:hover:not(:disabled){border-color:var(--purple)}.btl-ch button.right{border-color:var(--good);background:var(--goodbg)}.btl-ch button.wrong{border-color:var(--bad);background:var(--badbg)}' +
      '@media (prefers-reduced-motion:reduce){.btl-pedal.on{transform:none}}';
    document.head.appendChild(s);
  }

  CC.sims.braketypes = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var G = 14; /* pad clearance in the drawing (exaggerated: really a hair) */
    var FLUID = '#d99a2b';

    box.innerHTML = '<div class="simbar"><div class="simstep" id="btlstep"></div><div class="simstats" id="btlstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="btlsvg" viewBox="0 0 1600 1000" role="group" aria-label="Brake types lab"></svg></div>' +
      '<div class="btl-ctl" id="btlctl"></div><div id="btlcard"></div><div id="btlfb" class="simfb"></div><div class="actions" id="btlact"></div>';
    var svg = document.getElementById('btlsvg'), stepEl = document.getElementById('btlstep'), stats = document.getElementById('btlstats');
    var ctl = document.getElementById('btlctl'), card = document.getElementById('btlcard'), fb = document.getElementById('btlfb'), act = document.getElementById('btlact');
    var st = {}, gen = 0;

    function alive() { return document.body.contains(svg); }
    function later(fn, ms) { var my = gen; setTimeout(function () { if (alive() && my === gen) fn(); }, ms); }
    function txt(h) {
      var d = document.createElement('div'); d.innerHTML = String(h).replace(/<div/g, ' <div').replace(/<br>/g, '. ');
      return (d.textContent || '').replace(/1\/8"/g, 'one eighth inch').replace(/3\/8"/g, 'three eighths inch').replace(/1\/16"/g, 'one sixteenth inch')
        .replace(/~/g, 'about ').replace(/°F/g, ' degrees').replace(/[✓✗→▶◀]|🔥|🦶|🎉/g, '').replace(/\s+/g, ' ').trim();
    }
    function say(html, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(txt(html), 'Read'); }
    function good(html) { say('<b>✓</b> ' + html, 'good'); }
    function bad(head, why, right) {
      st.mistakes++; showStats();
      say('<b>✗ ' + head + '</b> ' + why + (right ? '<div class="rightans">' + right + '</div>' : ''), 'bad');
    }
    function step(m) { if (stepEl.getAttribute('data-m') !== m) { stepEl.setAttribute('data-m', m); stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(txt(m)); } showStats(); nextOn(glowFor()); }
    /* the glow on what to touch now (teacher rule: always obvious; when it is a choice, every choice glows) */
    function nextOn(els) {
      els = (els || []).filter(function (e) { return !!e; });
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { if (els.indexOf(e) < 0) e.classList.remove('cc-next'); });
      els.forEach(function (e) { e.classList.add('cc-next'); });
    }
    function all(sel, root) { return [].slice.call((root || box).querySelectorAll(sel)); }
    function glowFor() {
      var ab = act.querySelector('.btn.primary'), ped = document.getElementById('btlped'), s = st.s;
      if (ab) return [ab];
      if (/Hold$/.test(s) || s === 'pedal') return [ped];
      if (s === 'fixTap' || s === 'floTap' || s === 'sealTap') return [st.rotG, st.back, st.padL, st.cal, st.zPist, st.zSeal];
      if (s === 'toFloat') return all('#btlseg button[data-m="float"]', ctl);
      if (s === 'seizeType') return all('#btlseg button', ctl);
      if (s === 'seizeQ') return all('.btl-ch button:not(:disabled)', card);
      if (s === 'heat') return st.busy ? [] : [document.getElementById('btlstop')];
      if (s === 'match') return st.sel ? st.R2.map(function (o) { return o.g; }) : st.cards.filter(function (c) { return !c.done; }).map(function (c) { return c.g; });
      if (s === 'findMC' || s === 'findValve') return all('[data-part]:not(.btl-slothit)', svg);
      if (s === 'lines') return st.sel ? SL.filter(function (q) { return !q.filled; }).map(function (q) { return q.el; }) : [st.tiles.line, st.tiles.hose];
      return [];
    }
    var MATCHBAR = 'Drag each card onto the rotor it describes.', LINESBAR = 'Drag a steel LINE or rubber HOSE onto each dashed run. Does that spot move?';
    function showStats() { stats.innerHTML = '<span>Part ' + st.part + ' of 3</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function toSvg(ev) { var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); }
    function tagPart(el, name, label) {
      el.setAttribute('data-part', name); el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); el.setAttribute('aria-label', label);
      el.classList.add('btl-tap'); return el;
    }
    function T(x, y, s, cls, parent, anchor) { var t = mk('text', { x: x, y: y, class: cls, 'text-anchor': anchor || 'middle' }, parent || svg); t.textContent = s; return t; }
    function defs() {
      var d = mk('defs', {}, svg);
      d.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="btlmetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d7dbe2"/><stop offset=".5" stop-color="#a9b0bb"/><stop offset="1" stop-color="#c8cdd5"/></linearGradient>' +
        '<linearGradient id="btlrotor" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e96a3"/><stop offset=".5" stop-color="#c9ced6"/><stop offset="1" stop-color="#8e96a3"/></linearGradient>' +
        '<linearGradient id="btlcast" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d7f99"/><stop offset="1" stop-color="#4f5f78"/></linearGradient>' +
        '<radialGradient id="btlface"><stop offset="0" stop-color="#c3c8d0"/><stop offset=".55" stop-color="#b3b9c3"/><stop offset=".56" stop-color="#cfd3da"/><stop offset="1" stop-color="#9aa1ac"/></radialGradient>' +
        '<clipPath id="btlzc"><circle cx="1300" cy="650" r="158"/></clipPath>';
    }

    /* key handling for tappable svg parts (Enter / Space) */
    svg.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-part]');
      if (t && st.onPart && !st.busy) st.onPart(t.getAttribute('data-part'));
    });
    svg.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var t = e.target.closest && e.target.closest('[data-part],[data-key]');
      if (!t) return; e.preventDefault();
      if (t.getAttribute('data-key') && st.onKey) return st.onKey(t.getAttribute('data-key'));
      if (st.onPart && !st.busy) st.onPart(t.getAttribute('data-part'));
    });

    /* one animation loop for the whole lab */
    function loop() {
      var my = gen, last = 0;
      function f(ts) {
        if (!alive() || my !== gen) return;
        var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016; last = ts;
        if (st.frame) st.frame(dt);
        requestAnimationFrame(f);
      }
      requestAnimationFrame(f);
    }

    /* the pedal button: hold with mouse, finger, Space or Enter */
    function pedal(label) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btl-pedal'; b.id = 'btlped';
      b.innerHTML = '🦶 ' + (label || 'Hold the brake pedal'); b.setAttribute('aria-label', 'Brake pedal: hold Space or Enter to press, let go to release');
      function down(e) { if (e) e.preventDefault(); if (st.busy || b.disabled) return; st.press = true; b.classList.add('on'); }
      function up() { if (!st.press) return; st.press = false; b.classList.remove('on'); }
      b.addEventListener('pointerdown', function (e) { try { b.setPointerCapture(e.pointerId); } catch (x) {} down(e); });
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
      b.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) down(); } });
      b.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); up(); } });
      b.addEventListener('blur', up);
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      return b;
    }
    function ramp(dt) {
      var target = st.press ? 1 : 0, rate = RM ? 60 : (st.press ? 2.2 : 3.2), d = target - st.p;
      st.p += Math.max(-rate * dt, Math.min(rate * dt, d));
      if (st.p < 0.0005) st.p = 0; if (st.p > 0.9995) st.p = 1;
    }
    function hold(dt, onFull, onCycle) {
      ramp(dt);
      if (st.press && st.p >= 1 && !st.reached) { st.reached = true; if (onFull) onFull(); }
      if (!st.press && st.p <= 0 && st.reached) { st.reached = false; if (onCycle) onCycle(); }
    }

    /* ======================= PART 1: CALIPER LAB ======================= */
    var NAME1 = {
      rotor: 'the rotor (the disc that spins with the wheel)', padIn: 'the inner brake pad (car side)', padOut: 'the outer brake pad (wheel side)',
      pistonIn: 'the piston on the car side', pistonOut: 'the piston on the wheel side', body: 'the caliper body', pins: 'the slide pins',
      bracket: 'the caliper bracket (bolted to the steering knuckle)', mount: 'the steering knuckle the caliper is bolted to', hose: 'the brake hose (brings brake fluid in)', seal: 'the square-cut seal (O-ring)'
    };
    function part1() {
      st.part = 1; st.mode = 'fixed'; st.p = 0; st.press = false; st.reached = false; st.padIn = 36; st.wearTo = 36; st.seized = false; st.stops = 0;
      svg.innerHTML = ''; defs(); card.innerHTML = ''; act.innerHTML = ''; fb.innerHTML = '';
      svg.setAttribute('aria-label', 'Cutaway of a disc brake seen from above: rotor in the middle, pads on both sides, caliper around them. Pressure gauge and a zoom on the piston seal on the right.');
      mk('rect', { x: 0, y: 0, width: 1010, height: 1000, fill: '#e8ebf0' }, svg);
      T(330, 52, '◀ CAR SIDE (inboard)', 'btl-dk'); T(830, 52, 'WHEEL SIDE ▶', 'btl-dk');
      T(505, 985, 'Cutaway, seen from above. Gaps are drawn bigger than real.', 'btl-sm');
      st.back = mk('g', {}, svg);
      var rot = tagPart(mk('g', {}, svg), 'rotor', 'Rotor'); st.rotG = rot;
      mk('rect', { x: 640, y: 110, width: 60, height: 800, rx: 6, fill: 'url(#btlrotor)', stroke: '#5c6470', 'stroke-width': 3 }, rot);
      for (var i = 0; i < 9; i++) mk('line', { x1: 646, y1: 150 + i * 85, x2: 694, y2: 150 + i * 85, stroke: '#7d8591', 'stroke-width': 2, opacity: 0.6 }, rot);
      T(670, 100, 'Rotor', 'btl-dk');
      st.padL = mk('g', {}, svg); st.cal = mk('g', {}, svg); st.fx = mk('g', {}, svg);
      /* right panel: gauge + seal zoom */
      mk('rect', { x: 1010, y: 0, width: 590, height: 1000, fill: '#1d2238' }, svg);
      st.typeLbl = T(1300, 58, '', 'btl-lt');
      var gx = 1300, gy = 260, gr = 120;
      mk('circle', { cx: gx, cy: gy, r: gr + 14, fill: '#2a2f4a', stroke: '#596087', 'stroke-width': 4 }, svg);
      for (var k = 0; k <= 9; k++) {
        var a = (-120 + k * 240 / 9) * Math.PI / 180, r1 = k % 3 ? gr - 12 : gr - 24;
        mk('line', { x1: gx + Math.sin(a) * r1, y1: gy - Math.cos(a) * r1, x2: gx + Math.sin(a) * gr, y2: gy - Math.cos(a) * gr, stroke: '#c9d0e6', 'stroke-width': k % 3 ? 3 : 5 }, svg);
        if (k % 3 === 0) T(gx + Math.sin(a) * (gr - 50), gy - Math.cos(a) * (gr - 50) + 8, String(k * 100), 'btl-lts');
      }
      st.needle = mk('line', { x1: gx, y1: gy, x2: gx, y2: gy - gr + 20, stroke: '#ff5a3c', 'stroke-width': 7, 'stroke-linecap': 'round' }, svg);
      mk('circle', { cx: gx, cy: gy, r: 12, fill: '#ff5a3c' }, svg);
      st.psi = T(gx, gy + 80, '0 psi', 'btl-lts');
      T(gx, gy + 150, 'Brake fluid pressure', 'btl-lts');
      /* zoom on the seal */
      var z = mk('g', { 'clip-path': 'url(#btlzc)' }, svg);
      mk('rect', { x: 1130, y: 480, width: 340, height: 340, fill: '#12152a' }, z);
      st.zFluid = mk('rect', { x: 1130, y: 604, width: 30, height: 200, fill: FLUID, opacity: 0.8 }, z);
      st.zPist = mk('g', {}, z);
      mk('rect', { x: 1160, y: 604, width: 420, height: 200, fill: '#dfe3e9' }, st.zPist);
      for (var m = 0; m < 5; m++) mk('line', { x1: 1200 + m * 70, y1: 610, x2: 1200 + m * 70, y2: 640, stroke: '#7d8591', 'stroke-width': 4 }, st.zPist);
      T(1340, 730, 'Piston', 'btl-dk', st.zPist);
      tagPart(st.zPist, 'pistonIn', 'Zoom: the piston');
      mk('path', { d: 'M1130 480 H1470 V600 H1338 V538 H1262 V600 H1130 Z', fill: 'url(#btlcast)' }, z);
      st.zSeal = tagPart(mk('polygon', { points: '', fill: '#1b1b1f', stroke: '#000', 'stroke-width': 2 }, z), 'seal', 'Zoom: the square-cut seal');
      st.zArrow = T(1300, 860, '', 'btl-lt');
      mk('circle', { cx: 1300, cy: 650, r: 158, fill: 'none', stroke: '#596087', 'stroke-width': 6 }, svg);
      T(1300, 470, 'Zoom: piston + seal', 'btl-lts');
      T(1300, 900, 'Square-cut seal (O-ring)', 'btl-lt');
      drawCal();
      st.onPart = tap1; st.frame = frame1;
      ctl.innerHTML = '<span class="btl-seg" id="btlseg" role="group" aria-label="Caliper type"><button type="button" data-m="fixed">Fixed caliper</button><button type="button" data-m="float">Floating caliper</button></span>';
      ctl.appendChild(pedal());
      [].forEach.call(ctl.querySelectorAll('#btlseg button'), function (b) { b.onclick = function () { chooseMode(b.getAttribute('data-m')); }; });
      segOn();
      go1('fixHold');
    }
    function segOn() { [].forEach.call(ctl.querySelectorAll('#btlseg button'), function (b) { b.classList.toggle('on', b.getAttribute('data-m') === st.mode && st.s !== 'seizeType'); b.setAttribute('aria-pressed', b.classList.contains('on') ? 'true' : 'false'); }); }

    function drawCal() {
      st.back.innerHTML = ''; st.cal.innerHTML = ''; st.padL.innerHTML = ''; st.fx.innerHTML = '';
      var R = st.R = {}, fixed = st.mode === 'fixed';
      st.typeLbl.textContent = fixed ? 'FIXED caliper' : (st.seized ? 'FLOATING caliper: pins SEIZED' : 'FLOATING (sliding) caliper');
      /* what the caliper is attached to (does not move) */
      if (fixed) {
        var kn = tagPart(mk('g', {}, st.back), 'mount', 'Steering knuckle');
        mk('rect', { x: 250, y: 380, width: 150, height: 240, rx: 10, fill: '#5a6170' }, kn);
        [430, 570].forEach(function (y) { mk('rect', { x: 230, y: y - 16, width: 30, height: 32, rx: 4, fill: '#2b2f38' }, kn); mk('rect', { x: 260, y: y - 7, width: 190, height: 14, fill: '#3b414c' }, kn); });
        T(300, 330, 'Bolted solid:', 'btl-sm', st.back); T(300, 356, 'never moves', 'btl-sm', st.back);
      } else {
        var br = tagPart(mk('g', {}, st.back), 'bracket', 'Caliper bracket');
        mk('rect', { x: 250, y: 200, width: 70, height: 600, rx: 10, fill: '#5a6170' }, br);
        T(220, 520, 'Bracket', 'btl-sm', br, 'end');
      }
      /* pads */
      R.padInG = tagPart(mk('g', {}, st.padL), 'padIn', 'Inner brake pad');
      R.padInBack = mk('rect', { x: 0, y: 360, width: 12, height: 280, fill: '#3b414c' }, R.padInG);
      R.padInLin = mk('rect', { x: 0, y: 372, width: 36, height: 256, rx: 3, fill: '#6b5a4a' }, R.padInG);
      R.padInHot = mk('rect', { x: 0, y: 372, width: 8, height: 256, fill: '#ff6a1c', opacity: 0 }, R.padInG);
      R.padOutG = tagPart(mk('g', {}, st.padL), 'padOut', 'Outer brake pad');
      R.padOutLin = mk('rect', { x: 714, y: 372, width: 36, height: 256, rx: 3, fill: '#6b5a4a' }, R.padOutG);
      mk('rect', { x: 750, y: 360, width: 12, height: 280, fill: '#3b414c' }, R.padOutG);
      R.inLbl = T(630, 948, '', 'btl-sm', st.fx, 'end');
      R.outLbl = T(710, 948, '', 'btl-sm', st.fx, 'start');
      /* hose (flexes when the body slides) */
      R.hose = tagPart(mk('path', { d: '', fill: 'none', stroke: '#1b1b1f', 'stroke-width': 22, 'stroke-linecap': 'round' }, st.cal), 'hose', 'Brake hose');
      R.hoseCore = mk('path', { d: '', fill: 'none', stroke: FLUID, 'stroke-width': 7, 'stroke-linecap': 'round', 'pointer-events': 'none' }, st.cal);
      T(150, 885, 'Brake hose', 'btl-sm', st.cal);
      /* body (moves only on a floating caliper) */
      R.body = mk('g', {}, st.cal);
      var bodyT = tagPart(mk('g', {}, R.body), 'body', 'Caliper body');
      mk('rect', { x: 400, y: 290, width: fixed ? 540 : 470, height: 62, rx: 10, fill: 'url(#btlcast)' }, bodyT); /* bridge over the rotor */
      mk('path', { d: 'M400 350 H578 V400 H440 V600 H578 V650 H400 Z', fill: 'url(#btlcast)' }, bodyT); /* inner housing around the bore */
      if (fixed) {
        mk('path', { d: 'M940 350 H762 V400 H900 V600 H762 V650 H940 Z', fill: 'url(#btlcast)' }, bodyT);
        mk('path', { d: 'M470 400 V330 H870 V400', fill: 'none', stroke: FLUID, 'stroke-width': 8, opacity: 0.85 }, bodyT); /* crossover passage */
        T(670, 330, 'fluid passes to both sides', 'btl-sm', bodyT).setAttribute('style', 'fill:#e9edf5');
      } else {
        mk('path', { d: 'M762 350 H870 V650 H762 V570 H800 V430 H762 Z', fill: 'url(#btlcast)' }, bodyT); /* fingers */
        T(816, 690, 'Fingers', 'btl-sm', bodyT);
        mk('rect', { x: 470, y: 200, width: 60, height: 100, fill: 'url(#btlcast)' }, bodyT); /* ears for the pins */
        mk('rect', { x: 470, y: 650, width: 60, height: 150, fill: 'url(#btlcast)' }, bodyT);
        R.pins = tagPart(mk('g', {}, R.body), 'pins', 'Slide pins');
        [245, 755].forEach(function (y) { mk('rect', { x: 268, y: y - 11, width: 210, height: 22, rx: 8, fill: st.seized ? '#8a4b22' : '#d3d7de', stroke: '#4a505c', 'stroke-width': 2 }, R.pins); });
        if (st.seized) [[300, 240], [340, 252], [380, 238], [320, 760], [360, 748], [400, 762]].forEach(function (q) { mk('circle', { cx: q[0], cy: q[1], r: 5, fill: '#5a2c10' }, R.pins); });
      }
      /* bores: fluid, piston, seal */
      R.fluidIn = mk('rect', { x: 440, y: 400, width: 60, height: 200, fill: FLUID }, R.body);
      R.pistonIn = tagPart(mk('g', {}, R.body), 'pistonIn', 'Piston on the car side');
      mk('rect', { x: 500, y: 405, width: 78, height: 190, rx: 8, fill: '#e3e6eb', stroke: '#7d8591', 'stroke-width': 3 }, R.pistonIn);
      R.sealIn = [mk('polygon', { points: '', fill: '#1b1b1f' }, R.body), mk('polygon', { points: '', fill: '#1b1b1f' }, R.body)];
      R.sealIn.forEach(function (s) { tagPart(s, 'seal', 'Piston seal'); });
      if (fixed) {
        R.fluidOut = mk('rect', { x: 840, y: 400, width: 60, height: 200, fill: FLUID }, R.body);
        R.pistonOut = tagPart(mk('g', {}, R.body), 'pistonOut', 'Piston on the wheel side');
        mk('rect', { x: 762, y: 405, width: 78, height: 190, rx: 8, fill: '#e3e6eb', stroke: '#7d8591', 'stroke-width': 3 }, R.pistonOut);
        R.sealOut = [mk('polygon', { points: '', fill: '#1b1b1f' }, R.body), mk('polygon', { points: '', fill: '#1b1b1f' }, R.body)];
        R.sealOut.forEach(function (s) { tagPart(s, 'seal', 'Piston seal'); });
      }
      if (!fixed) {
        /* pin bosses on the bracket (drawn over the pins, see-through) */
        R.boss = mk('g', { 'pointer-events': 'none' }, st.cal);
        [245, 755].forEach(function (y) { mk('rect', { x: 250, y: y - 26, width: 120, height: 52, rx: 8, fill: '#5a6170', opacity: 0.55, stroke: '#3b414c', 'stroke-width': 3 }, R.boss); });
        T(310, 185, 'Slide pins', 'btl-sm', R.boss);
        if (st.seized) T(310, 148, 'RUSTED STUCK', 'btl-red', R.boss);
      }
      render1();
    }
    function sealPts(x1, x2, yOut, yIn, s) { return x1 + ',' + yOut + ' ' + x2 + ',' + yOut + ' ' + (x2 + s) + ',' + yIn + ' ' + (x1 + s) + ',' + yIn; }
    function render1() {
      var R = st.R, p = st.p, fixed = st.mode === 'fixed', L = st.padIn;
      var inAbs, outAbs, body = 0;
      if (fixed) { inAbs = G * p; outAbs = -G * p; }
      else { var a = Math.min(1, 2 * p), b = Math.max(0, 2 * p - 1); inAbs = G * a; body = st.seized ? 0 : -G * b; outAbs = body; }
      R.padInLin.setAttribute('x', 626 - L + inAbs); R.padInLin.setAttribute('width', L);
      R.padInHot.setAttribute('x', 626 - 8 + inAbs);
      R.padInBack.setAttribute('x', 626 - L - 12 + inAbs);
      R.padOutG.setAttribute('transform', 'translate(' + outAbs + ',0)');
      R.body.setAttribute('transform', 'translate(' + body + ',0)');
      var rel = inAbs + (36 - L) - body;
      R.pistonIn.setAttribute('transform', 'translate(' + rel + ',0)');
      R.fluidIn.setAttribute('width', 60 + rel); R.fluidIn.setAttribute('opacity', 0.55 + 0.45 * p);
      var s = 7 * Math.min(1, 2 * p);
      R.sealIn[0].setAttribute('points', sealPts(540, 556, 386, 400, s)); R.sealIn[1].setAttribute('points', sealPts(540, 556, 614, 600, s));
      if (fixed) {
        R.pistonOut.setAttribute('transform', 'translate(' + outAbs + ',0)');
        R.fluidOut.setAttribute('x', 840 + outAbs); R.fluidOut.setAttribute('width', 60 - outAbs); R.fluidOut.setAttribute('opacity', 0.55 + 0.45 * p);
        R.sealOut[0].setAttribute('points', sealPts(784, 800, 386, 400, -7 * p)); R.sealOut[1].setAttribute('points', sealPts(784, 800, 614, 600, -7 * p));
      }
      var hx = 420 + body, hd = 'M' + hx + ' 650 L' + hx + ' 820 Q' + (hx - 10) + ' 900 ' + (340 + body * 0.4) + ' 900 L40 900';
      R.hose.setAttribute('d', hd); R.hoseCore.setAttribute('d', hd); R.hoseCore.setAttribute('opacity', 0.45 + 0.55 * p);
      st.needle.setAttribute('transform', 'rotate(' + (-120 + 240 * p * (st.seized ? 0.95 : 0.9)) + ' 1300 260)');
      st.psi.textContent = Math.round(p * 900 / 10) * 10 + ' psi';
      /* zoom (magnified piston travel and seal twist) */
      var zx = Math.min(1, 2 * p) * 50;
      st.zPist.setAttribute('transform', 'translate(' + zx + ',0)'); st.zFluid.setAttribute('width', 30 + zx);
      st.zSeal.setAttribute('points', sealPts(1262, 1338, 538, 604, Math.min(1, 2 * p) * 34));
      /* labels */
      R.inLbl.textContent = st.mode === 'float' && st.seized ? 'Inner pad: ' + thick(L) : ''; R.inLbl.setAttribute('class', L <= 14 ? 'btl-red' : 'btl-sm');
      R.outLbl.textContent = st.mode === 'float' && st.seized ? 'Outer pad: 3/8" (gap!)' : '';
      R.padInHot.setAttribute('opacity', st.hot || 0);
    }
    function thick(L) { return L > 30 ? '3/8"' : L > 22 ? 'about 1/4"' : L > 14 ? 'about 3/16"' : L > 12 ? '1/8" (the minimum)' : 'under 1/8": replace!'; }
    function frame1(dt) {
      hold(dt, full1, cycle1);
      if (st.padIn > st.wearTo) st.padIn = Math.max(st.wearTo, st.padIn - (RM ? 100 : 18) * dt);
      if (st.hot) st.hot = Math.max(0, st.hot - dt * 0.5);
      render1();
      st.zArrow.textContent = (!st.press && st.p > 0 && st.p < 1) ? '◀ seal pulls it back a hair' : (st.p >= 1 ? 'seal twists ▶' : '');
    }
    function full1() {
      if (st.s === 'seizeHold') {
        st.wearTo = Math.max(12, st.wearTo - 8); st.hot = 0.9;
        F.sparks(st.fx, 642, 420 + rnd(0, 160), 10); F.noise(0.5, 0.25, 2500);
      } else F.noise(0.15, 0.12, 600);
    }
    function cycle1() {
      var s = st.s;
      if (s === 'fixHold') { good('Fluid pushed <b>both pistons</b>: one on the car side, one on the wheel side. They squeezed the pads from both sides. The caliper body <b>did not move</b>: a fixed caliper is bolted solid.'); go1('fixTap'); }
      else if (s === 'floHold') { good('Watch it again if you like. The <b>one piston</b> pushed the inner pad. Then the whole body <b>slid on its pins</b> toward the car, and its fingers pulled the outer pad in.'); go1('floTap'); }
      else if (s === 'sealHold') { good('See the zoom? The seal twisted as the piston moved out. When you let go, it untwisted and <b>pulled the piston back a hair</b>, so the pads don’t drag on the rotor.'); go1('sealTap'); }
      else if (s === 'seizeHold') {
        st.stops++;
        if (st.stops >= 3) { say('Stop 3 of 3 done. Compare the inner pad and the outer pad.', ''); go1('seizeQ'); }
        else { good('Stop ' + st.stops + ' of 3. Look at the two pads.'); step('Make 3 hard stops: hold the pedal below, then let go. (' + st.stops + ' of 3)'); }
      }
    }
    var STEP1 = {
      fixHold: 'FIXED caliper: hold the brake pedal below the picture, then let go.',
      fixTap: 'Tap the part that pushed the OUTER pad (wheel side) against the rotor.',
      toFloat: 'Tap Floating caliper below the picture.',
      floHold: 'Hold the pedal below. Watch the piston AND the caliper body. Let go.',
      floTap: 'Tap the part that pulled the OUTER pad against the rotor.',
      sealHold: 'Watch the zoom on the right. Hold the pedal below, then let go.',
      sealTap: 'No spring in a caliper! Tap the part that pulled the piston back.',
      seizeType: 'The slide pins are seized. Which caliper has slide pins? Pick below.',
      seizeHold: 'Make 3 hard stops: hold the pedal below, then let go. (0 of 3)',
      seizeQ: 'What did the seized pins do? Pick an answer below.'
    };
    function go1(s) {
      st.s = s; st.wrongN = 0; step(STEP1[s]); segOn();
      [].forEach.call(svg.querySelectorAll('.btl-hl'), function (e) { e.classList.remove('btl-hl'); });
      if (s === 'seizeType') { st.mode = 'fixed'; st.seized = false; drawCal(); segOn(); }
      if (s === 'seizeQ') seizeQuestion();
      nextOn(glowFor());
    }
    function chooseMode(m) {
      if (st.press || st.p > 0) return;
      if (st.s === 'toFloat') {
        if (m === 'fixed') return say('You are looking at the fixed caliper now. Press <b>Floating caliper</b>.', '');
        st.mode = 'float'; drawCal(); segOn();
        good('This is a <b>floating</b> (sliding) caliper, the kind on most everyday cars. It has <b>one piston, on the car side only</b>. The body rides on two <b>slide pins</b>.');
        return go1('floHold');
      }
      if (st.s === 'seizeType') {
        if (m === 'fixed') return bad('Fixed calipers have no slide pins.', 'A fixed caliper is bolted solid and never moves. It has pistons on both sides instead.', 'Slide pins are on a <b>floating (sliding)</b> caliper: the body slides on them.');
        st.mode = 'float'; st.seized = true; drawCal(); st.s = 'seizeHold'; segOn();
        good('Right: <b>floating</b> calipers slide on pins. These pins are rusted stuck, so the body <b>can’t slide</b>. Let’s see what that does.');
        return step(STEP1.seizeHold);
      }
      if (m !== st.mode) say('Finish this step first. You can switch when the lab asks.', '');
    }
    var WRONG1 = {
      fixTap: {
        pistonIn: ['That piston is on the car side.', 'It pushes the INNER pad.', 'A fixed caliper has its own <b>piston on the wheel side</b> too. That one pushes the outer pad.'],
        body: ['The body of a fixed caliper never moves.', 'It is bolted solid, so it can’t pull anything.', 'The <b>piston on the wheel side</b> pushed the outer pad.'],
        padOut: ['That IS the outer pad.', 'Something pushed it into the rotor. What?', 'Tap the <b>piston on the wheel side</b>, right behind that pad.'],
        _: ['Not that part.', 'It doesn’t push the outer pad.', 'On a fixed caliper, the <b>piston on the wheel side</b> pushes the outer pad.']
      },
      floTap: {
        pistonIn: ['That piston pushes the INNER pad.', 'A floating caliper has only one piston, on the car side.', 'The <b>caliper body</b> slides toward the car, and its fingers pull the outer pad in. Tap the body.'],
        pins: ['The slide pins only guide the slide.', 'They let the body move, but they don’t touch the pad.', 'The <b>caliper body</b> (its fingers) pulls the outer pad in. Tap the body.'],
        padOut: ['That IS the outer pad.', 'Something pulled it into the rotor. What?', 'The <b>caliper body</b> slid toward the car, and its fingers pulled the pad. Tap the body.'],
        bracket: ['The bracket doesn’t move.', 'It holds the slide pins.', 'The <b>caliper body</b> slides on the pins and pulls the outer pad in. Tap the body.'],
        _: ['Not that part.', 'It doesn’t pull the outer pad in.', 'The <b>caliper body</b> slides on its pins, and its fingers pull the outer pad in.']
      },
      sealTap: {
        pistonIn: ['The piston can’t pull itself back.', 'Something grips it and pulls it back a hair.', 'The <b>square-cut seal (O-ring)</b> twists as the piston moves out, then springs back and pulls it in.'],
        hose: ['The hose only carries fluid.', 'When you let go, the pressure drops, but nothing in the fluid pulls the piston.', 'The <b>square-cut seal (O-ring)</b> pulls the piston back.'],
        _: ['Not that part.', 'There are no return springs in a caliper.', 'The <b>square-cut seal (O-ring)</b> twists, then springs back and pulls the piston back a hair.']
      }
    };
    var HINT1 = {
      fixTap: 'Look at the wheel side of the rotor. Hold the pedal again: what moved to push that pad?',
      floTap: 'Hold the pedal again and watch the wheel side: what slid toward the car and brought the outer pad with it?',
      sealTap: 'Look at the zoom on the right. Hold and let go: what twists, then springs back?'
    };
    var WANT1 = { fixTap: 'pistonOut', floTap: 'body', sealTap: 'seal' };
    function tap1(name) {
      var s = st.s, want = WANT1[s];
      if (!want) return say('That’s ' + NAME1[name] + '.', '');
      if (name === want) {
        if (s === 'fixTap') { good('The <b>piston on the wheel side</b> pushed the outer pad. Fixed caliper = <b>pistons on both sides</b>, the body never moves. Stronger and more even, so they show up on performance cars.'); go1('toFloat'); }
        else if (s === 'floTap') { good('The <b>caliper body</b>. The piston pushes the inner pad; the push shoves the body the other way, it <b>slides on the pins</b>, and its fingers pull the outer pad in. Cheaper and common on everyday cars.'); go1('sealHold'); }
        else { good('The <b>square-cut seal (O-ring)</b>. It seals in the fluid, and it is also the “spring” that pulls the piston back a hair. As pads wear, the piston just slides a bit farther through the seal.'); go1('seizeType'); }
        return;
      }
      var w = WRONG1[s][name] || WRONG1[s]._;
      st.wrongN = (st.wrongN || 0) + 1;
      bad(w[0], (WRONG1[s][name] ? '' : 'That’s ' + NAME1[name] + '. ') + w[1], st.wrongN < 2 ? '<b>Hint:</b> ' + HINT1[s] : '<b>The answer:</b> ' + w[2]);
    }
    function seizeQuestion() {
      var ch = [
        ['Only the inner pad squeezed, so it wore out fast. The outer pad barely touched. The brake is weaker, and the car can pull to one side.', 1, ''],
        ['Both pads wore the same.', 0, 'The body couldn’t slide, so the fingers never pulled the outer pad in. Look at the outer pad: still thick, with a gap.'],
        ['Only the outer pad wore out.', 0, 'The piston is on the car side. It still pushed the INNER pad, so that is the one that wore out.'],
        ['Nothing changed. Slide pins don’t matter.', 0, 'The pins are what let the body slide. Stuck pins = the outer pad never gets pulled in.']
      ];
      var order = [0, 1, 2, 3].sort(function () { return Math.random() - 0.5; });
      card.innerHTML = '<div class="btl-qcard"><b>Look at the two pads.</b> What did the seized pins do? ' +
        ui.sayBtn('What did the seized pins do? ' + order.map(function (i, n) { return 'Choice ' + (n + 1) + ': ' + ch[i][0]; }).join(' '), 'Read') +
        '<div class="btl-ch">' + order.map(function (i) { return '<button type="button" data-i="' + i + '">' + ui.esc(ch[i][0]) + '</button>'; }).join('') + '</div></div>';
      [].forEach.call(card.querySelectorAll('.btl-ch button'), function (b) {
        b.onclick = function () {
          var c = ch[+b.getAttribute('data-i')];
          if (!c[1]) { b.classList.add('wrong'); b.disabled = true; b.classList.remove('cc-next'); return bad('Not quite.', c[2], 'Seized pins: only the <b>inner pad</b> squeezes and wears out fast; the outer pad stays thick.'); }
          b.classList.add('right'); [].forEach.call(card.querySelectorAll('.btl-ch button'), function (x) { x.disabled = true; });
          good('Seized slide pins = <b>uneven pad wear</b>: the inner pad wears out fast and the outer pad stays thick. Braking is weaker and the car can pull. <div class="rightans"><b>The fix:</b> clean and grease the slide pins (or replace them) and put on new pads. Pads must be at least <b>1/8"</b> thick.</div>');
          act.innerHTML = '<button class="btn primary" id="btlnext">Next: Rotor bench →</button>';
          document.getElementById('btlnext').onclick = part2;
          step('Tap “Next: Rotor bench” below.');
        };
      });
      step(STEP1.seizeQ);
    }

    /* ======================= PART 2: ROTOR BENCH ======================= */
    var RX = [205, 600, 995, 1390], RCY = 270, RR = 135;
    var ROT = [
      { id: 'solid', name: 'Solid', k: 0.07, cap: 'No fins: heat stays in',
        desc: 'A solid rotor is one plain plate with no cooling fins inside.' },
      { id: 'vented', name: 'Vented', k: 0.2, cap: 'Fins pump air through',
        desc: 'A vented rotor has two plates with cooling fins between them. Air pumps through the middle.' },
      { id: 'slotted', name: 'Slotted', k: 0.2, cap: 'Slots wipe gas + dust out',
        desc: 'A slotted rotor has grooves cut in its face that sweep gas and dust out from under the pads.' },
      { id: 'drilled', name: 'Drilled', k: 0.3, cap: 'Holes vent heat + gas',
        desc: 'A drilled (cross-drilled) rotor has holes through it to let heat and gas out.' }
    ];
    var CARDS = [
      { id: 'vented', lines: ['Most FRONT rotors', 'on everyday cars'], why: 'The fronts do about 80% of the stopping and make the most heat, so most front rotors are <b>vented</b> (cooling fins inside).' },
      { id: 'solid', lines: ['Light cars and', 'many REAR brakes'], why: 'The rear does only about 20% of the stopping, so a cheaper, thinner <b>solid</b> rotor is enough there.' },
      { id: 'slotted', lines: ['Wipes gas and dust', 'out from under the pads'], why: 'Slots act like a squeegee: they sweep gas and dust out from under the pads, which fights fade. That’s the <b>slotted</b> rotor.' },
      { id: 'drilled', lines: ['Extra cooling, but can', 'CRACK if abused'], why: 'Holes let heat and gas out, but they also weaken the metal. Under hard abuse (racing, heavy towing) cracks start at the holes. That’s the <b>drilled</b> rotor.' }
    ];
    function part2() {
      st.part = 2; st.press = false; st.p = 0; st.temps = [100, 100, 100, 100]; st.hard = 0; st.placed = 0; st.sel = null; st.s = 'heat'; st.busy = false;
      svg.innerHTML = ''; defs(); card.innerHTML = ''; act.innerHTML = ''; fb.innerHTML = '';
      svg.setAttribute('aria-label', 'Four brake rotors on a bench: solid, vented, slotted and drilled, each with an edge view and a thermometer reading. Use cards to drag onto them.');
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#e8ebf0' }, svg);
      mk('rect', { x: 0, y: 735, width: 1600, height: 265, fill: '#d5dae2' }, svg);
      st.R2 = [];
      ROT.forEach(function (r, i) {
        var cx = RX[i], g = tagPart(mk('g', {}, svg), 'rot' + i, r.name + ' rotor'), o = { g: g };
        T(cx, 112, r.name, 'btl-dk', g);
        mk('circle', { cx: cx, cy: RCY, r: RR, fill: 'url(#btlface)', stroke: '#5c6470', 'stroke-width': 4 }, g);
        mk('circle', { cx: cx, cy: RCY, r: 62, fill: '#8e96a3', stroke: '#5c6470', 'stroke-width': 3 }, g);
        mk('circle', { cx: cx, cy: RCY, r: 22, fill: '#e8ebf0', stroke: '#5c6470', 'stroke-width': 3 }, g);
        for (var b = 0; b < 5; b++) { var a = b * 72 * Math.PI / 180; mk('circle', { cx: cx + Math.cos(a) * 42, cy: RCY + Math.sin(a) * 42, r: 7, fill: '#e8ebf0' }, g); }
        if (r.id === 'slotted') for (var sl = 0; sl < 6; sl++) {
          var a0 = sl * 60 * Math.PI / 180, a1 = a0 + 0.45;
          mk('path', { d: 'M' + (cx + Math.cos(a0) * 78) + ' ' + (RCY + Math.sin(a0) * 78) + ' Q' + (cx + Math.cos(a0 + 0.3) * 105) + ' ' + (RCY + Math.sin(a0 + 0.3) * 105) + ' ' + (cx + Math.cos(a1) * 126) + ' ' + (RCY + Math.sin(a1) * 126), fill: 'none', stroke: '#4a505c', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
        }
        o.holes = [];
        if (r.id === 'drilled') for (var h = 0; h < 15; h++) {
          var ah = h * 24 * Math.PI / 180, rh = h % 2 ? 112 : 88;
          o.holes.push([cx + Math.cos(ah) * rh, RCY + Math.sin(ah) * rh]);
          mk('circle', { cx: cx + Math.cos(ah) * rh, cy: RCY + Math.sin(ah) * rh, r: 7, fill: '#3b414c' }, g);
        }
        o.glow = mk('circle', { cx: cx, cy: RCY, r: RR - 2, fill: '#ff3b1a', opacity: 0, 'pointer-events': 'none' }, g);
        o.cracks = mk('g', {}, g);
        /* edge view */
        if (r.id === 'solid') mk('rect', { x: cx - RR, y: 448, width: RR * 2, height: 26, rx: 4, fill: '#a9b0bb', stroke: '#5c6470', 'stroke-width': 3 }, g);
        else {
          mk('rect', { x: cx - RR, y: 436, width: RR * 2, height: 50, rx: 4, fill: '#2b2f38' }, g);
          mk('rect', { x: cx - RR, y: 436, width: RR * 2, height: 14, rx: 3, fill: '#a9b0bb' }, g);
          mk('rect', { x: cx - RR, y: 472, width: RR * 2, height: 14, rx: 3, fill: '#a9b0bb' }, g);
          for (var f = 0; f < 12; f++) mk('rect', { x: cx - RR + 8 + f * 23, y: 450, width: 8, height: 22, fill: '#8e96a3' }, g);
        }
        T(cx, 515, 'edge view', 'btl-sm', g);
        o.temp = T(cx, 560, '100 °F', 'btl-dk', g);
        o.cap = T(cx, 595, '', 'btl-sm', g);
        o.fx = mk('g', { 'pointer-events': 'none' }, svg);
        o.zone = mk('rect', { x: cx - 185, y: 612, width: 370, height: 112, rx: 14, class: 'btl-zone', 'pointer-events': 'none', opacity: 0 }, svg);
        st.R2.push(o);
      });
      st.cardL = mk('g', {}, svg);
      st.onPart = tap2; st.onKey = null;
      st.frame = frame2;
      ctl.innerHTML = '<button class="btn primary" id="btlstop" type="button">🔥 Hard stop</button><span id="btlstopn" class="btl-lts"></span>';
      document.getElementById('btlstop').onclick = hardStop;
      say('<b>Rotor bench:</b> press 🔥 Hard stop 3 times, like hard stops from highway speed. Watch how each rotor gets rid of heat and gas.', '');
      step('Press Hard stop below the picture, 3 times. Watch the heat.');
      showStats();
    }
    function frame2(dt) {
      st.R2.forEach(function (o, i) {
        st.temps[i] = 100 + (st.temps[i] - 100) * Math.exp(-ROT[i].k * dt);
        var t = st.temps[i];
        o.temp.textContent = Math.round(t / 5) * 5 + ' °F';
        o.glow.setAttribute('opacity', Math.max(0, Math.min(0.75, (t - 900) / 400))); /* real rotors glow dull red from about 900°F, bright red about 1,200°F */
        o.glow.setAttribute('fill', t > 1200 ? '#ff3b1a' : '#7a1205');
      });
    }
    function anim(el, frames, opt) { if (RM) { var lastF = frames[frames.length - 1]; if (lastF.opacity !== undefined) el.setAttribute('opacity', lastF.opacity); return; } el.animate(frames, opt); }
    function hardStop() {
      if (st.busy) return;
      st.hard++; st.temps = st.temps.map(function (t) { return t + 330; });
      F.noise(0.9, 0.18, 1400); F.tone(1900, 0.5, 0.03, 'sawtooth');
      document.getElementById('btlstopn').textContent = 'Hard stops: ' + st.hard;
      st.R2.forEach(function (o, i) {
        o.cap.textContent = ROT[i].cap;
        o.fx.innerHTML = '';
        var cx = RX[i], id = ROT[i].id, n, a, el;
        if (RM) return;
        if (id === 'solid') {
          for (n = 0; n < 4; n++) { el = mk('path', { d: 'M' + (cx - 60 + n * 40) + ' 140 q 12 -20 0 -40 q -12 -20 0 -40', fill: 'none', stroke: '#ff6a1c', 'stroke-width': 4, opacity: 0 }, o.fx); el.animate([{ opacity: 0 }, { opacity: 0.7, offset: 0.3 }, { opacity: 0 }], { duration: 2600, delay: n * 150 }); }
        } else {
          /* air through the fins (edge view) */
          for (n = 0; n < 8; n++) {
            el = mk('circle', { cx: cx, cy: 461, r: 4, fill: '#4ab0f5', opacity: 0 }, o.fx);
            el.animate([{ transform: 'translate(0,0)', opacity: 0.9 }, { transform: 'translate(' + (n % 2 ? 1 : -1) * 130 + 'px,0)', opacity: 0 }], { duration: 900, delay: n * 160, iterations: 2 });
          }
        }
        if (id === 'vented') for (n = 0; n < 10; n++) {
          a = n * 36 * Math.PI / 180; el = mk('line', { x1: cx + Math.cos(a) * 70, y1: RCY + Math.sin(a) * 70, x2: cx + Math.cos(a) * 92, y2: RCY + Math.sin(a) * 92, stroke: '#4ab0f5', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0 }, o.fx);
          el.animate([{ transform: 'translate(0,0)', opacity: 0.9 }, { transform: 'translate(' + Math.cos(a) * 90 + 'px,' + Math.sin(a) * 90 + 'px)', opacity: 0 }], { duration: 1000, delay: n * 60, iterations: 2 });
        }
        if (id === 'slotted') for (n = 0; n < 6; n++) {
          a = (n * 60 + 26) * Math.PI / 180; el = mk('circle', { cx: cx + Math.cos(a) * 128, cy: RCY + Math.sin(a) * 128, r: 12, fill: '#6b6f7a', opacity: 0 }, o.fx);
          el.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 0.85 }, { transform: 'translate(' + Math.cos(a) * 70 + 'px,' + Math.sin(a) * 70 + 'px) scale(2)', opacity: 0 }], { duration: 1300, delay: n * 90, iterations: 2 });
        }
        if (id === 'drilled') st.R2[i].holes.forEach(function (h, k) {
          var w = mk('circle', { cx: h[0], cy: h[1], r: 6, fill: '#ff8a1c', opacity: 0 }, o.fx);
          w.animate([{ transform: 'translate(0,0)', opacity: 0.9 }, { transform: 'translate(0,-50px) scale(1.8)', opacity: 0 }], { duration: 1100, delay: k * 40, iterations: 2 });
        });
      });
      if (st.hard === 3) crack();
      if (st.s === 'heat') {
        if (st.hard < 3) step('Press Hard stop below the picture again (' + st.hard + ' of 3 done).');
        if (st.hard < 3) good('Hard stop ' + st.hard + ' of 3. The brakes turned the car’s motion into <b>heat</b>. Look at the thermometers: which rotor stays hot the longest?');
        else { st.busy = true; step('Watch the rotors cool down…'); later(function () { st.busy = false; matchStep(); }, RM ? 300 : 1800); }
      }
    }
    function crack() {
      var o = st.R2[3], hs = o.holes, cx = RX[3];
      [[0, 1], [5, 6], [10, 11]].forEach(function (pr) {
        var a = hs[pr[0]], b = hs[pr[1]], mx = (a[0] + b[0]) / 2 + rnd(-8, 8), my = (a[1] + b[1]) / 2 + rnd(-8, 8);
        var c = mk('path', { d: 'M' + a[0] + ' ' + a[1] + ' L' + mx + ' ' + my + ' L' + b[0] + ' ' + b[1], fill: 'none', stroke: '#111', 'stroke-width': 3, opacity: 0 }, o.cracks);
        anim(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 500, fill: 'forwards' });
        if (RM) c.setAttribute('opacity', 1);
      });
      var t = T(cx, RCY + 10, 'CRACK!', 'btl-big', o.fx); t.setAttribute('style', 'font-size:52px');
      anim(t, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2200, delay: 400, fill: 'forwards' });
      later(function () { F.noise(0.08, 0.4, 7000); F.tone(2600, 0.08, 0.06, 'square'); }, 500);
    }
    function matchStep() {
      st.s = 'match';
      good('Look what happened. The <b>solid</b> rotor stays hot the longest: it has no fins. <b>Vented</b> rotors pump air between their plates. <b>Slots</b> wipe out gas and dust. <b>Drilled</b> holes let heat out fastest, but after all that abuse, cracks started at the holes.');
      var homes = [0, 1, 2, 3].sort(function () { return Math.random() - 0.5; });
      st.cards = CARDS.map(function (c, i) {
        var o = { c: c, x: RX[homes[i]] - 180, y: 790, hx: RX[homes[i]] - 180, hy: 790 };
        o.g = mk('g', { class: 'btl-card', tabindex: '0', role: 'button', 'data-key': 'card' + i, 'aria-label': 'Use card: ' + c.lines.join(' ') }, st.cardL);
        mk('rect', { x: 0, y: 0, width: 360, height: 112, rx: 14, fill: '#fffdf4', stroke: '#8a6fe0', 'stroke-width': 4 }, o.g);
        T(180, 48, c.lines[0], 'btl-dk', o.g); T(180, 84, c.lines[1], 'btl-dk', o.g);
        place2(o, o.x, o.y); drag2(o); return o;
      });
      st.R2.forEach(function (o) { o.zone.setAttribute('opacity', 1); });
      st.onKey = function (k) { if (k.indexOf('card') === 0) selCard(st.cards[+k.slice(4)]); };
      T(800, 770, 'Use cards', 'btl-sm');
      step(MATCHBAR);
    }
    function place2(o, x, y) { o.x = x; o.y = y; o.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
    function selCard(o) {
      if (o.done || st.busy) return;
      st.cards.forEach(function (c) { c.g.classList.remove('btl-sel'); });
      st.sel = o; o.g.classList.add('btl-sel');
      say('Card picked: “' + o.c.lines.join(' ') + '”. Now tap (or press Enter on) the rotor it describes.', '');
      step('Now tap the rotor that card describes.');
    }
    function nearRot(px, py) {
      var best = -1, bd = 1e9;
      RX.forEach(function (x, i) { var d = Math.min(Math.hypot(px - x, py - RCY), Math.hypot(px - x, py - 668)); if (d < bd) { bd = d; best = i; } });
      return bd < 240 ? best : -1;
    }
    function drag2(o) {
      o.g.addEventListener('pointerdown', function (ev) {
        if (o.done || st.busy) return; ev.preventDefault();
        st.cardL.appendChild(o.g);
        try { o.g.setPointerCapture(ev.pointerId); } catch (e) {}
        var p = toSvg(ev); o.grab = [p.x - o.x, p.y - o.y, o.x, o.y]; o.moved = false; o.g.classList.add('drag');
      });
      o.g.addEventListener('pointermove', function (ev) {
        if (!o.grab) return; var p = toSvg(ev); place2(o, p.x - o.grab[0], p.y - o.grab[1]);
        if (Math.hypot(o.x - o.grab[2], o.y - o.grab[3]) > 10) o.moved = true;
        var n = nearRot(o.x + 180, o.y + 56); st.R2.forEach(function (r, i) { r.zone.classList.toggle('near', i === n); });
      });
      function up() {
        if (!o.grab) return; var g = o.grab; o.grab = null; o.g.classList.remove('drag');
        st.R2.forEach(function (r) { r.zone.classList.remove('near'); });
        if (!o.moved) { place2(o, g[2], g[3]); return selCard(o); }
        var n = nearRot(o.x + 180, o.y + 56);
        if (n < 0) return place2(o, o.hx, o.hy);
        dropCard(o, n);
      }
      o.g.addEventListener('pointerup', up); o.g.addEventListener('pointercancel', up);
    }
    function tap2(name) {
      if (name.indexOf('rot') !== 0) return;
      var i = +name.slice(3);
      if (st.s !== 'match') return say(ROT[i].desc, '');
      if (!st.sel) return say(ROT[i].desc + ' First pick a use card (drag it, or tap it).', '');
      dropCard(st.sel, i);
    }
    function dropCard(o, i) {
      st.sel = null; o.g.classList.remove('btl-sel'); step(MATCHBAR);
      if (o.c.id === ROT[i].id) {
        o.done = true; place2(o, RX[i] - 180, 612); o.g.removeAttribute('tabindex'); o.g.style.cursor = 'default';
        st.R2[i].zone.setAttribute('opacity', 0); st.placed++;
        F.sfx.clip();
        good(o.c.why);
        if (st.placed === 4) {
          st.s = 'done2';
          act.innerHTML = '<button class="btn primary" id="btlnext">Next: Brake lines map →</button>';
          document.getElementById('btlnext').onclick = part3;
          step('All four matched! Tap “Next: Brake lines map” below.');
        }
        return;
      }
      place2(o, o.hx, o.hy);
      bad('Not that rotor.', ROT[i].desc, '“' + o.c.lines.join(' ') + '” → ' + o.c.why);
    }

    /* ======================= PART 3: SYSTEM MAP ======================= */
    var SL = [
      { pts: [[640, 315], [760, 315]], hose: 0, where: 'from the master cylinder to the proportioning valve' },
      { pts: [[780, 290], [780, 230], [600, 230]], hose: 0, where: 'along the body to the front left corner' },
      { pts: [[820, 290], [820, 230], [1000, 230]], hose: 0, where: 'along the body to the front right corner' },
      { pts: [[780, 345], [780, 700], [600, 700]], hose: 0, where: 'along the body to the rear left corner' },
      { pts: [[820, 345], [820, 700], [1000, 700]], hose: 0, where: 'along the body to the rear right corner' },
      { pts: [[600, 230], [500, 230]], hose: 1, front: 1, w: 0, where: 'from the body to the front left caliper' },
      { pts: [[1000, 230], [1100, 230]], hose: 1, front: 1, w: 1, where: 'from the body to the front right caliper' },
      { pts: [[600, 700], [500, 700]], hose: 1, front: 0, w: 2, where: 'from the body to the rear left wheel' },
      { pts: [[1000, 700], [1100, 700]], hose: 1, front: 0, w: 3, where: 'from the body to the rear right wheel' }
    ];
    var WH = [[435, 230], [1165, 230], [435, 700], [1165, 700]];
    function polyD(pts) { return 'M' + pts.map(function (q) { return q[0] + ' ' + q[1]; }).join(' L'); }
    function hoseD(pts) { var a = pts[0], b = pts[1], mx = (a[0] + b[0]) / 2; return 'M' + a[0] + ' ' + a[1] + ' C' + mx + ' ' + (a[1] - 40) + ' ' + mx + ' ' + (a[1] + 40) + ' ' + b[0] + ' ' + b[1]; }
    function segDist(px, py, a, b) {
      var dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / l)) : 0;
      return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
    }
    function nearSlot(px, py) {
      var best = -1, bd = 1e9;
      SL.forEach(function (s, i) { if (s.filled) return; for (var k = 0; k < s.pts.length - 1; k++) { var d = segDist(px, py, s.pts[k], s.pts[k + 1]); if (d < bd) { bd = d; best = i; } } });
      return bd < 55 ? best : -1;
    }
    var NAME3 = {
      booster: ['That’s the brake booster.', 'On most gas cars it uses engine vacuum to make the pedal easier to push. (Some diesels, hybrids, and electric cars use a pump or an electric booster instead.) The master cylinder is bolted to the front of it.'],
      valve: ['That’s the proportioning valve.', 'It sends less pressure to the rear brakes. The master cylinder comes before it.'],
      engine: ['That’s the engine.', ''], battery: ['That’s the battery.', ''], radiator: ['That’s the radiator.', ''],
      cal: ['That’s a brake at a wheel.', 'Front = disc brake with a caliper. Rear = drum brake with a wheel cylinder.'],
      wheel: ['That’s a wheel.', ''], mc: ['That’s the master cylinder.', '']
    };
    function part3() {
      st.part = 3; st.s = 'findMC'; st.p = 0; st.press = false; st.reached = false; st.filled = 0; st.sel = null; st.busy = false;
      SL.forEach(function (s) { s.filled = false; });
      svg.innerHTML = ''; defs(); card.innerHTML = ''; act.innerHTML = ''; fb.innerHTML = '';
      svg.setAttribute('aria-label', 'A car seen from above, front at the top, with the brake parts: master cylinder, valve, and a brake at each wheel. Dashed paths show where brake lines and hoses go.');
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#e8ebf0' }, svg);
      mk('rect', { x: 0, y: 0, width: 390, height: 1000, fill: '#d5dae2' }, svg);
      T(195, 60, 'Parts', 'btl-dk');
      T(800, 40, '▲ FRONT', 'btl-dk');
      /* the car */
      mk('rect', { x: 450, y: 60, width: 700, height: 880, rx: 120, fill: '#f6f8fb', stroke: '#5c6b80', 'stroke-width': 6 }, svg);
      tagPart(mk('rect', { x: 640, y: 66, width: 320, height: 18, rx: 6, fill: '#9aa6b8' }, svg), 'radiator', 'Radiator');
      var eng = tagPart(mk('g', {}, svg), 'engine', 'Engine');
      mk('rect', { x: 660, y: 95, width: 280, height: 105, rx: 12, fill: '#9097a3' }, eng); T(800, 158, 'Engine', 'btl-sm', eng);
      var bat = tagPart(mk('g', {}, svg), 'battery', 'Battery');
      mk('rect', { x: 965, y: 105, width: 110, height: 80, rx: 8, fill: '#3b414c' }, bat); T(1020, 152, '+ −', 'btl-lts', bat);
      mk('rect', { x: 470, y: 372, width: 660, height: 14, fill: '#5c6b80' }, svg); T(1120, 408, 'Firewall', 'btl-sm', null, 'end');
      mk('path', { d: 'M500 420 Q800 380 1100 420 L1100 450 Q800 410 500 450 Z', fill: '#bfe0f5', opacity: 0.7 }, svg);
      T(800, 560, 'Inside the car', 'btl-sm');
      [[530, 480], [960, 480]].forEach(function (q) { mk('rect', { x: q[0] - 60 + 50, y: q[1], width: 120, height: 130, rx: 20, fill: '#dde3ec' }, svg); });
      var boo = tagPart(mk('g', {}, svg), 'booster', 'Brake booster');
      mk('rect', { x: 545, y: 330, width: 110, height: 42, rx: 16, fill: '#3b414c' }, boo);
      st.mc = tagPart(mk('g', {}, svg), 'mc', 'Master cylinder');
      mk('rect', { x: 560, y: 290, width: 80, height: 42, rx: 6, fill: '#7d8591' }, st.mc);
      mk('rect', { x: 570, y: 268, width: 60, height: 26, rx: 5, fill: '#f3e6b8', stroke: '#9a8a52', 'stroke-width': 2 }, st.mc);
      st.mcLbl = T(600, 262, '', 'btl-sm');
      st.valve = tagPart(mk('g', {}, svg), 'valve', 'Valve');
      mk('rect', { x: 760, y: 290, width: 80, height: 55, rx: 8, fill: '#c0883a', stroke: '#6a4a18', 'stroke-width': 3 }, st.valve);
      st.valveLbl = T(860, 330, '?', 'btl-dk', null, 'start');
      st.wheels = WH.map(function (w, i) {
        var g = tagPart(mk('g', {}, svg), 'wheel', 'Wheel');
        mk('rect', { x: w[0] - 30, y: w[1] - 75, width: 60, height: 150, rx: 14, fill: '#1c1c20' }, g);
        for (var t = 0; t < 6; t++) mk('line', { x1: w[0] - 30, y1: w[1] - 60 + t * 24, x2: w[0] + 30, y2: w[1] - 60 + t * 24, stroke: '#3a3a40', 'stroke-width': 4 }, g);
        g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
        var c = tagPart(mk('g', {}, svg), 'cal', i < 2 ? 'Disc brake caliper' : 'Drum brake');
        var cx = i % 2 ? w[0] - 65 : w[0] + 32;
        if (i < 2) mk('rect', { x: cx, y: w[1] - 28, width: 33, height: 56, rx: 6, fill: '#c8322a' }, c);
        else mk('rect', { x: cx, y: w[1] - 40, width: 33, height: 80, rx: 14, fill: '#6d7f99' }, c);
        T(w[0], w[1] + 105, i < 2 ? 'Disc' : 'Drum', 'btl-sm');
        return g;
      });
      [[600, 230], [1000, 230], [600, 700], [1000, 700]].forEach(function (q) { mk('circle', { cx: q[0], cy: q[1], r: 9, fill: '#5c6b80' }, svg); });
      /* slots */
      st.lineL = mk('g', {}, svg);
      SL.forEach(function (s, i) {
        var d = s.hose ? hoseD(s.pts) : polyD(s.pts);
        s.el = mk('path', { d: d, class: 'btl-slot' }, svg);
        s.hit = tagPart(mk('path', { d: d, class: 'btl-slothit' }, svg), 'slot' + i, 'Empty brake run ' + s.where);
        s.hit.classList.remove('btl-tap'); s.hit.classList.add('btl-slothit');
      });
      st.flowL = mk('g', {}, svg);
      st.fx = mk('g', {}, svg);
      /* parts tiles */
      st.tiles = {};
      [['line', 300, 'Steel brake LINE', '(rigid)'], ['hose', 560, 'Rubber brake HOSE', '(flexible)']].forEach(function (t) {
        var g = mk('g', { class: 'btl-tile', tabindex: '0', role: 'button', 'data-key': 'tile' + t[0], 'aria-label': t[2] + ' ' + t[3] }, svg);
        mk('rect', { x: 30, y: t[1], width: 330, height: 200, rx: 16, fill: '#fffdf4', stroke: '#8a6fe0', 'stroke-width': 4 }, g);
        if (t[0] === 'line') { mk('path', { d: 'M80 ' + (t[1] + 70) + ' H200 Q230 ' + (t[1] + 70) + ' 230 ' + (t[1] + 100) + ' V' + (t[1] + 110) + ' H310', fill: 'none', stroke: '#5c6470', 'stroke-width': 12, 'stroke-linecap': 'round' }, g); mk('path', { d: 'M80 ' + (t[1] + 70) + ' H200 Q230 ' + (t[1] + 70) + ' 230 ' + (t[1] + 100) + ' V' + (t[1] + 110) + ' H310', fill: 'none', stroke: '#c7ccd4', 'stroke-width': 6, 'stroke-linecap': 'round' }, g); }
        else mk('path', { d: 'M80 ' + (t[1] + 90) + ' C140 ' + (t[1] + 30) + ' 200 ' + (t[1] + 150) + ' 310 ' + (t[1] + 80), fill: 'none', stroke: '#1b1b1f', 'stroke-width': 18, 'stroke-linecap': 'round' }, g);
        T(195, t[1] + 155, t[2], 'btl-dk', g); T(195, t[1] + 185, t[3], 'btl-sm', g);
        st.tiles[t[0]] = g; drag3(g, t[0]);
      });
      st.prog = T(195, 860, '', 'btl-dk');
      st.onPart = tap3; st.frame = frame3;
      st.onKey = function (k) { if (k.indexOf('tile') === 0) selTile(k.slice(4)); };
      ctl.innerHTML = ''; ctl.appendChild(pedal()); document.getElementById('btlped').disabled = true;
      say('<b>System map:</b> the front of the car is at the top. Hint: the master cylinder sits on the firewall, in front of the driver.', '');
      step('Tap the MASTER CYLINDER. Hint: on the firewall, in front of the driver.');
    }
    function progress() { st.prog.textContent = 'Runs done: ' + st.filled + ' / ' + SL.length; }
    function selTile(type) {
      if (st.s !== 'lines' || st.busy) return say(st.s === 'findMC' ? 'First tap the master cylinder.' : 'All the lines are in.', '');
      st.sel = type; st.tiles.line.classList.toggle('btl-sel', type === 'line'); st.tiles.hose.classList.toggle('btl-sel', type === 'hose');
      say('Picked: ' + (type === 'line' ? 'a rigid steel brake line' : 'a flexible rubber brake hose') + '. Now tap (or press Enter on) a dashed run on the car.', '');
      step('Now tap a dashed run on the car.');
    }
    function drag3(g, type) {
      var gh = null, moved = false, start = null;
      g.addEventListener('pointerdown', function (ev) {
        if (st.busy || st.s !== 'lines') return; ev.preventDefault();
        try { g.setPointerCapture(ev.pointerId); } catch (e) {}
        start = toSvg(ev); moved = false;
      });
      g.addEventListener('pointermove', function (ev) {
        if (!start) return; var p = toSvg(ev);
        if (!moved && Math.hypot(p.x - start.x, p.y - start.y) > 10) {
          moved = true; gh = mk('g', { 'pointer-events': 'none', opacity: 0.85 }, svg);
          if (type === 'line') mk('line', { x1: -50, y1: 0, x2: 50, y2: 0, stroke: '#c7ccd4', 'stroke-width': 10, 'stroke-linecap': 'round' }, gh);
          else mk('path', { d: 'M-50 0 C-15 -30 15 30 50 0', fill: 'none', stroke: '#1b1b1f', 'stroke-width': 16, 'stroke-linecap': 'round' }, gh);
        }
        if (gh) { gh.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ')'); var n = nearSlot(p.x, p.y); SL.forEach(function (s, i) { s.el.classList.toggle('near', i === n); }); }
      });
      function up(ev) {
        if (!start) return; start = null;
        SL.forEach(function (s) { s.el.classList.remove('near'); });
        if (!moved) return selTile(type);
        var p = toSvg(ev); if (gh) { gh.remove(); gh = null; }
        var n = nearSlot(p.x, p.y); if (n >= 0) placeLine(type, n);
      }
      g.addEventListener('pointerup', up); g.addEventListener('pointercancel', function () { start = null; if (gh) { gh.remove(); gh = null; } });
    }
    function tap3(name) {
      if (st.s === 'findMC') {
        if (name === 'mc') {
          st.mcLbl.textContent = 'Master cylinder'; st.mc.classList.add('btl-hl');
          good('The <b>master cylinder</b> sits on the <b>firewall</b> in front of the driver, bolted to the brake booster. It <b>stores</b> the brake fluid (in the see-through reservoir) and turns your push on the pedal into <b>hydraulic pressure</b>.');
          st.s = 'lines'; progress();
          return step(LINESBAR);
        }
        var w = NAME3[name] || ['Not that.', ''];
        return bad(w[0], w[1], 'The <b>master cylinder</b> is on the <b>firewall</b> (the wall between the engine and the driver), on the driver’s side, with a fluid reservoir on top.');
      }
      if (st.s === 'lines') {
        if (name.indexOf('slot') === 0) {
          if (!st.sel) return say('First pick a part on the left: a steel line or a rubber hose (drag it, or tap it).', '');
          return placeLine(st.sel, +name.slice(4));
        }
        return;
      }
      if (st.s === 'findValve') {
        if (name === 'valve') {
          st.valveLbl.textContent = 'Proportioning valve'; st.valve.classList.add('btl-hl');
          return done3();
        }
        if (name === 'mc') return bad('The master cylinder makes the pressure.', 'It pushes the same pressure into both circuits.', 'The <b>proportioning valve</b> (right after it) cuts the pressure to the rear, so the back wheels don’t lock up first.');
        var w2 = NAME3[name] || ['Not that.', ''];
        return bad(w2[0], w2[1], 'The <b>proportioning valve</b> sits between the master cylinder and the lines. It sends less pressure to the rear so the back wheels don’t lock first.');
      }
    }
    function lineArt(s, type, parent) {
      var d = s.hose ? hoseD(s.pts) : polyD(s.pts), g = mk('g', {}, parent);
      if (type === 'hose') {
        mk('path', { d: d, fill: 'none', stroke: '#1b1b1f', 'stroke-width': 16, 'stroke-linecap': 'round' }, g);
        [s.pts[0], s.pts[s.pts.length - 1]].forEach(function (q) { mk('circle', { cx: q[0], cy: q[1], r: 10, fill: '#a9b0bb', stroke: '#4a505c', 'stroke-width': 2 }, g); });
      } else {
        mk('path', { d: d, fill: 'none', stroke: '#4a505c', 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        mk('path', { d: d, fill: 'none', stroke: '#d3d7de', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      }
      return g;
    }
    function placeLine(type, i) {
      var s = SL[i]; if (!s || s.filled || st.busy) return;
      st.sel = null; st.tiles.line.classList.remove('btl-sel'); st.tiles.hose.classList.remove('btl-sel');
      if (st.s === 'lines') step(LINESBAR);
      var want = s.hose ? 'hose' : 'line';
      if (type === want) {
        s.filled = true; s.art = lineArt(s, type, st.lineL); s.el.setAttribute('opacity', 0); s.hit.removeAttribute('tabindex'); s.hit.setAttribute('aria-label', 'Done: ' + s.where);
        st.filled++; progress(); F.sfx.clip();
        good(type === 'line' ? 'Steel <b>line</b> ' + s.where + '. The body doesn’t move here, so a <b>rigid steel line</b> is right: strong and it doesn’t swell.' : 'Rubber <b>hose</b> ' + s.where + '. The wheel ' + (s.front ? 'steers and bounces' : 'bounces on the suspension') + ', so this spot needs a <b>flexible hose</b>.');
        if (st.filled === SL.length) pedalStep();
        return;
      }
      if (type === 'line') return snap(s);
      /* hose on a body run: it swells and rubs */
      var g = lineArt(s, 'hose', st.fx), paths = g.querySelectorAll('path');
      st.busy = true;
      if (!RM) paths[0].animate([{ strokeWidth: '16px' }, { strokeWidth: '30px', offset: 0.3 }, { strokeWidth: '16px', offset: 0.5 }, { strokeWidth: '30px', offset: 0.8 }, { strokeWidth: '16px' }], { duration: 1400 });
      later(function () { g.remove(); st.busy = false; }, RM ? 400 : 1500);
      bad('A hose doesn’t belong there.', 'This run is ' + s.where + '. The body doesn’t move there. A long rubber hose would swell under pressure (soft pedal) and rub and wear through.',
        'Use a <b>rigid steel brake line</b> along the body. Hoses go only where the <b>wheel moves</b>.');
    }
    function snap(s) {
      st.busy = true; st.mistakes++; showStats();
      var g = lineArt(s, 'line', st.fx), w = st.wheels[s.w], a = s.pts[0], b = s.pts[1], mx = (a[0] + b[0]) / 2, my = a[1];
      step(s.front ? 'Steering…' : 'Hitting a bump…');
      if (!RM) w.animate(s.front ? [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-25deg)' }, { transform: 'rotate(25deg)' }, { transform: 'rotate(0deg)' }] : [{ transform: 'translateY(0)' }, { transform: 'translateY(-30px)' }, { transform: 'translateY(25px)' }, { transform: 'translateY(0)' }], { duration: 1100, easing: 'ease-in-out' });
      later(function () {
        g.remove();
        var bent = mk('g', {}, st.fx);
        mk('path', { d: 'M' + a[0] + ' ' + a[1] + ' L' + (mx + 6) + ' ' + (my - 6), fill: 'none', stroke: '#d3d7de', 'stroke-width': 7, 'stroke-linecap': 'round' }, bent);
        mk('path', { d: 'M' + (mx - 6) + ' ' + (my + 14) + ' L' + b[0] + ' ' + (b[1] + 18), fill: 'none', stroke: '#d3d7de', 'stroke-width': 7, 'stroke-linecap': 'round' }, bent);
        for (var k = 0; k < 22; k++) {
          var ang = rnd(-Math.PI, Math.PI), dd = rnd(40, 160), dr = mk('circle', { cx: mx, cy: my, r: rnd(4, 9), fill: FLUID }, st.fx);
          if (RM) { dr.setAttribute('cx', mx + Math.cos(ang) * dd * 0.5); dr.setAttribute('cy', my + Math.sin(ang) * dd * 0.5); }
          else dr.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(ang) * dd + 'px,' + (Math.sin(ang) * dd + 60) + 'px)', opacity: 0.2 }], { duration: rnd(600, 1100), fill: 'forwards' });
        }
        mk('ellipse', { cx: mx, cy: my + 70, rx: 70, ry: 22, fill: FLUID, opacity: 0.6 }, st.fx);
        var t = T(mx, my - 40, 'SNAP!', 'btl-big', st.fx);
        anim(t, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 400, fill: 'forwards' });
        var wrap = svg.closest('.simwrap'); if (wrap && !RM) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
        F.noise(0.12, 0.5, 6000); F.noise(0.8, 0.2, 900);
        fb.innerHTML = '<div class="msg bad boommsg"><b>✗ Snap! The steel line cracked.</b> The wheel ' + (s.front ? 'turns when you steer and bounces' : 'bounces up and down on the suspension') + '. A rigid steel line can’t bend over and over, so it cracked and the brake fluid sprayed out. That brake circuit loses its pressure: <b>about half your brakes are gone</b>.' +
          '<div class="rightans">Between the body and the wheel, use a <b>flexible rubber brake hose</b>.</div></div>' +
          ui.sayBtn('Snap! The steel line cracked. The wheel moves, and a rigid steel line can’t bend over and over, so it cracked and the brake fluid sprayed out. That brake circuit loses its pressure, so about half your brakes are gone. Between the body and the wheel, use a flexible rubber brake hose.', 'Read why');
        act.innerHTML = '<button class="btn primary" id="btlagain">Try again</button>';
        document.getElementById('btlagain').onclick = function () { st.fx.innerHTML = ''; act.innerHTML = ''; fb.innerHTML = ''; st.busy = false; step(LINESBAR); };
        step('Read what happened, then tap Try again.');
      }, RM ? 100 : 1100);
    }
    function pedalStep() {
      st.s = 'pedal';
      later(function () {
        st.flows = SL.map(function (s) {
          var d = s.hose ? hoseD(s.pts) : polyD(s.pts), rear = s.pts[s.pts.length - 1][1] > 500;
          return { el: mk('path', { d: d, class: 'btl-flow', 'stroke-width': rear ? 4 : 8, opacity: 0 }, st.flowL), rear: rear };
        });
        st.fLbl = [T(1340, 150, 'FRONT: discs', 'btl-dk'), T(1340, 185, 'about 80% of', 'btl-sm'), T(1340, 212, 'the stopping', 'btl-sm'),
          T(1340, 620, 'REAR: drums', 'btl-dk'), T(1340, 655, 'about 20%', 'btl-sm')];
        st.fLbl.forEach(function (t) { t.setAttribute('opacity', 0); });
        document.getElementById('btlped').disabled = false;
        step('All connected! Hold the brake pedal below the picture, then let go.');
      }, 900);
    }
    function frame3(dt) {
      if (st.s !== 'pedal' && st.s !== 'findValve' && st.s !== 'end') return;
      hold(dt, null, function () {
        if (st.s !== 'pedal') return;
        st.s = 'findValve';
        good('Brake fluid pressure went from the master cylinder through the lines and hoses to all 4 wheels. The front got <b>more</b> pressure than the rear. The fronts do about <b>80%</b> of the stopping because the car’s weight shifts forward.');
        step('Tap the part that sends LESS pressure to the rear brakes.');
      });
      st.flowOff = (st.flowOff || 0) - (RM ? 0 : dt * 140 * st.p);
      (st.flows || []).forEach(function (f) { f.el.setAttribute('opacity', st.p * (f.rear ? 0.75 : 1)); f.el.setAttribute('stroke-dashoffset', st.flowOff * (f.rear ? 0.5 : 1)); });
      (st.fLbl || []).forEach(function (t) { t.setAttribute('opacity', Math.max(+t.getAttribute('opacity'), st.p > 0.5 ? 1 : 0)); });
    }
    function done3() {
      st.s = 'end'; st.onPart = null;
      var ped = document.getElementById('btlped'); if (ped) ped.disabled = true;
      var pct = Math.max(0, 100 - st.mistakes * 6);
      ui.setBest('sim:braketypes', pct); if (!st.mistakes) ui.confetti();

      var html = '<b>🎉 Brake types lab done!</b> You worked a fixed and a floating caliper, a seized slide pin job, four rotors, and the whole brake line map. Mistakes: ' + st.mistakes + '. Score: ' + pct + '%.' +
        '<div class="rightans"><b>Remember:</b> <b>Fixed</b> caliper: pistons on both sides, the body never moves. <b>Floating</b> caliper: one piston on the car side; the body slides on pins and pulls the outer pad in. ' +
        'Seized pins = the inner pad wears out fast. The <b>square-cut seal</b> pulls the piston back a hair. ' +
        'Rotors: <b>vented</b> for most fronts, <b>solid</b> for light cars and many rears, <b>slotted</b> wipes out gas and dust, <b>drilled</b> cools but can crack. ' +
        'The <b>master cylinder</b> is on the firewall. Steel <b>lines</b> along the body, rubber <b>hoses</b> where the wheel moves. The <b>proportioning valve</b> sends less pressure to the rear. Fronts (disc) do about 80% of the stopping, rears (drum) about 20%. ' +
        'Pads: <b>1/8"</b> is the minimum; replace them when they are thinner. Shoes: <b>1/16"</b>.</div>';
      say(html, 'good');
      act.innerHTML = '<button class="btn primary" id="btlagain">Do it again</button>';
      document.getElementById('btlagain').onclick = start;
      step('Read your results, or tap Do it again.');
    }

    function start() {
      gen++; st = { mistakes: 0, part: 1 };
      loop(); part1();
    }
    start();
  };
})();

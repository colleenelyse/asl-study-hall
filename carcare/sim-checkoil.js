/* asl.cool/carcare: Check the oil simulator (2026-12-09, reworked the same day after the teacher tried it).
   Scene: the hood photo (img/diagrams/hood.jpg). The engine oil dipstick is redrawn over the photo's yellow one so it can slide in its tube.
   Order: set up (engine off, level ground, wait a few minutes), pull the dipstick, wipe it with the rag, push it all the way in,
   pull it again, read the level and the oil's look. If low: TAP the oil fill cap to open it, DRAG the motor oil bottle from the shelf
   to the open filler, hold to pour (watch the gauge), TAP the cap to screw it back on, then the dipstick back in.
   Every step: a short instruction in the YOUR TURN bar, the target glows (class cc-next from index.html), small targets get an arrow label.
   Mistakes: wrong setup (rumble / tilt / heat), the red transmission dipstick, reading or re-inserting without wiping,
   wrong level or condition answers, opening the wrong cap (radiator = steam burst), the wrong bottle in the oil filler,
   overfilling (foam and smoke), dipstick back in with the oil cap still off. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'checkoil', unit: 'oil', icon: '🛢️', title: 'Check the oil', sub: 'Pull, wipe and read the dipstick. Add oil the right way.' });

  var CSS = '.co-tlbl{font:800 22px system-ui,sans-serif;fill:#aeb4d6;letter-spacing:2px}' +
    '.co-hint{font:600 30px system-ui,sans-serif;fill:#cfd3ea}' +
    '.co-mk{font:800 26px system-ui,sans-serif;fill:#fff}' +
    '.co-mk2{font:800 22px system-ui,sans-serif;fill:#d7dbf0;letter-spacing:1px}' +
    '.co-oilline{font:900 26px system-ui,sans-serif;fill:#ffd27a}' +
    '.co-gl{font:800 18px system-ui,sans-serif;fill:#cfd3ea}' +
    '.co-cap{font:800 25px system-ui,sans-serif;fill:#f1f3ff}' +
    '.co-ptr{font:900 32px system-ui,sans-serif;fill:#ffe14d;stroke:#111;stroke-width:7px;paint-order:stroke;pointer-events:none}' +
    '.co-grab{cursor:grab}.sim.dragging .co-grab{cursor:grabbing}' +
    '.co-tap{cursor:pointer}.co-grab.sel{filter:drop-shadow(0 0 10px #ffe14d) drop-shadow(0 0 4px #ffe14d) drop-shadow(0 10px 8px rgba(0,0,0,.45))}.sim.co-picking{cursor:pointer}' +
    '.co-sbtn{cursor:pointer}.co-sbtn rect{fill:#ffcf33;stroke:#7a5a00;stroke-width:4}.co-sbtn text{font:900 30px system-ui,sans-serif;fill:#1b1203;pointer-events:none}' +
    '.co-stream{stroke-dasharray:14 8;animation:costream .35s linear infinite}@keyframes costream{to{stroke-dashoffset:-22}}' +
    '.co-pour{touch-action:none;user-select:none;-webkit-user-select:none}.co-pour.on{background:#d29a2a;border-color:#d29a2a;color:#1b1203}' +
    '.co-qbtns{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}.co-q{font-weight:800;margin:6px 0 2px;font-size:18px}' +
    '@media (prefers-reduced-motion:reduce){.co-stream{animation:none}}';
  function addCss() { if (document.getElementById('checkoil-style2')) return; var s = document.createElement('style'); s.id = 'checkoil-style2'; s.textContent = CSS; document.head.appendChild(s); }
  function strip(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/✗|✓|💥|🎉/g, '').replace(/\s+/g, ' ').trim(); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ellP(cx, cy, rx, ry) { return 'M ' + (cx - rx) + ',' + cy + ' a ' + rx + ',' + ry + ' 0 1,0 ' + (2 * rx) + ',0 a ' + rx + ',' + ry + ' 0 1,0 ' + (-2 * rx) + ',0 Z'; }

  CC.sims.checkoil = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addCss();
    var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* dipstick tube in the photo's 1600 x 1000 space */
    var M = { x: 1046, y: 318 }, DIR = { x: 0.15, y: -0.9887 }, T_IN = 30, T_OUT = 300, TILT = 8.6;
    /* close-up dipstick in the tray */
    var TY = 880, BLADE0 = 248, TIPX = 1250, FULLX = 1020, ADDX = 1180, QPX = 160;
    var BLADE_D = 'M ' + BLADE0 + ',' + (TY - 6) + ' L 930,' + (TY - 6) + ' L 950,' + (TY - 11) + ' L 1232,' + (TY - 11) + ' Q 1252,' + (TY - 11) + ' 1252,' + TY +
      ' Q 1252,' + (TY + 11) + ' 1232,' + (TY + 11) + ' L 950,' + (TY + 11) + ' L 930,' + (TY + 6) + ' L ' + BLADE0 + ',' + (TY + 6) + ' Z';
    function lx(L) { return Math.max(BLADE0 + 10, ADDX - QPX * L); }
    var CAPS = {
      oil: { x: 975, y: 400 }, coolant: { x: 445, y: 222 }, radiator: { x: 808, y: 128 },
      brake: { x: 290, y: 655 }, steer: { x: 300, y: 455 }, washer: { x: 1392, y: 218 }
    };
    var CAP_LOOK = { coolant: ['#1d1d1f', 36], radiator: ['#c9ccd2', 40], brake: ['#f2c418', 36], steer: ['#151515', 38], washer: ['#2f7fe0', 42] };
    var CAP_REST = { x: 1090, y: 478 };
    var RIGHT_CAP = '<div class="rightans">Oil goes in the <b>oil fill cap</b> on top of the engine. Look for the oil-can symbol.</div>';
    var WRONG_OPEN = {
      coolant: '<b>✗ That’s the coolant reservoir.</b> It holds coolant (antifreeze), the pink or green liquid that keeps the engine from overheating. Oil never goes here: oil in the cooling system turns into sludge and clogs the radiator.' + RIGHT_CAP,
      radiator: '<b>✗ That’s the radiator cap!</b> Never open a radiator cap on a warm engine: the coolant inside is under pressure and can spray out and burn you. The radiator holds coolant, not oil.' + RIGHT_CAP,
      brake: '<b>✗ That’s the brake fluid reservoir.</b> Brake fluid makes the brakes work when you push the pedal. Oil never goes here: it makes the rubber brake seals swell and fail, and the brakes could stop working.' + RIGHT_CAP,
      steer: '<b>✗ That’s the power steering fluid reservoir.</b> This fluid makes the steering wheel easy to turn. Oil doesn’t go here: the wrong fluid can wreck the steering pump.' + RIGHT_CAP,
      washer: '<b>✗ That’s the windshield washer fluid tank</b> (the blue cap with the windshield symbol). It holds the spray that cleans your windshield. Oil would smear the glass and clog the nozzles.' + RIGHT_CAP
    };
    var RIGHT_BOTTLE = '<div class="rightans">Use the <b>motor oil</b> bottle (the type in the owner’s manual, like 5W-30). Drag (or tap) it, then the open oil filler.</div>';
    var FLUIDS = {
      oil: { name: 'Motor oil', color: '#c98a1c', neck: 126, nx: 0 },
      coolant: { name: 'Coolant', color: '#3fc46a', neck: 128, nx: 0, word: 'SLUDGE!',
        html: '<b>✗ That’s coolant (antifreeze), not motor oil.</b> Coolant mixed with oil makes a milky sludge that can’t protect the engine. Now the oil has to be drained and changed.' + RIGHT_BOTTLE },
      brake: { name: 'Brake fluid', color: '#e6d48a', neck: 104, nx: 0, word: 'OOPS!',
        html: '<b>✗ That’s brake fluid.</b> It only goes in the brake fluid reservoir. In the engine it thins the oil and attacks the seals. Now the oil has to be drained and changed.' + RIGHT_BOTTLE },
      washer: { name: 'Washer fluid', color: '#3a8ee8', neck: 128, nx: -22, word: 'SPLASH!',
        html: '<b>✗ That’s windshield washer fluid</b>, mostly water and alcohol. Water in the oil makes milky sludge and rust inside the engine. Now the oil has to be drained and changed.' + RIGHT_BOTTLE }
    };
    var COND = {
      clean: { fill: '#d6a032', op: 0.62, btn: 'Clean: amber (honey colored) and see-through',
        ok: '<b>✓ Clean oil.</b> Fresh oil is amber, like honey, and you can see the metal through it. Nothing to fix: just keep the level between ADD and FULL.',
        no: 'Clean oil is amber and see-through, like honey. Look again: can you see the metal through this oil?' },
      dark: { fill: '#1d140c', op: 0.96, btn: 'Dark brown or black: used oil',
        ok: '<b>✓ Dark, used oil.</b> Oil turns dark as it cleans the engine, sometimes only a few hundred miles after a change. So dark color alone doesn’t mean it’s due. Check the oil change sticker or the oil-life monitor for the date or mileage.',
        no: 'Dark brown or black oil is used oil. Look again at the color.' },
      milky: { fill: '#cdb48c', op: 0.97, btn: 'Milky or foamy (like a milkshake): coolant in the oil',
        ok: '<b>✓ Milky oil: this is serious.</b> Light brown, foamy oil, like a chocolate milkshake, means coolant is leaking into the oil, often from a bad head gasket. Don’t drive it. Get it to a mechanic.',
        no: 'Milky oil looks light tan and foamy, like a chocolate milkshake. Look again at the color and the bubbles.' },
      gritty: { fill: '#6b4a22', op: 0.9, btn: 'Gritty: dirt or metal bits in it',
        ok: '<b>✓ Gritty oil.</b> Specks of dirt or metal grind away at the engine like sandpaper. Change the oil and filter soon, and have a mechanic find out why (a bad air filter is a common cause).',
        no: 'Gritty oil has specks of dirt or metal in it. Look again: do you see specks?' }
    };
    var SETUP = [
      { q: 'Is the engine running or off?', good: 'Engine OFF', bad: 'Leave it running', fx: 'run',
        why: '<b>✗ Turn the engine off.</b> With the engine running, oil is pumped all through the engine, so the dipstick reads low. And the fan and belts spin right next to your hands.',
        right: 'Turn the engine off, take the key out, and set the parking brake.', okmsg: '<b>✓ Engine off.</b> Safe hands, and the oil can drain down into the oil pan where the dipstick reads it.' },
      { q: 'Where is the car parked?', good: 'Level, flat ground', bad: 'On a hill or slope', fx: 'hill',
        why: '<b>✗ Park on level ground.</b> On a slope, the oil in the pan tips to one end, so the dipstick reads too high or too low.',
        right: 'Park on flat, level ground, then check.', okmsg: '<b>✓ Level ground.</b> The oil sits flat in the pan, so the reading is true.' },
      { q: 'When do you check it?', good: 'After it sits a few minutes (cold is best)', bad: 'Right after driving, while it’s hot', fx: 'hot',
        why: '<b>✗ Wait a few minutes first.</b> Right after driving, a lot of oil is still up in the engine, so it reads low. And everything under the hood is hot enough to burn you.',
        right: 'Your class rule: check it cold, or at least wait a few minutes after the engine has run.', okmsg: '<b>✓ Waited.</b> The oil has drained back down to the pan.' }
    ];
    var STEP = {
      setup: 'Tap the right answer below the picture.',
      pull1: 'Drag the yellow dipstick up and out of its tube (or tap Pull out).',
      wipe: 'Drag the rag along the dipstick to wipe it clean (or tap Wipe).',
      insert1: 'Drag (or tap) the dipstick, then its tube.',
      push1: 'Push the dipstick all the way down.',
      pull2: 'Pull the dipstick out again.',
      readLevel: 'Read the oil line. Tap your answer below.',
      readCond: 'Look at the oil’s color. Tap your answer below.',
      open: 'Tap the oil fill cap to open it.',
      add: 'Drag (or tap) the right bottle, then the open oil filler.',
      pour: 'Press and hold HOLD TO POUR (or hold the bottle). Stop between ADD and FULL.',
      cap: 'Tap the oil cap to screw it back on.',
      insert2: 'Drag (or tap) the dipstick, then its tube.',
      push2: 'Push the dipstick all the way down.',
      done: 'Done! Read your results below.'
    };

    var svgPour, svgDone, inset, st, svg, scene, fxL, ptrL, tray, trayLbl, stickG, trayStick, trayHint, rag, shelf, gauge, capOpen, capDisc, mouthRing, capHits = {}, bottles = [], carry = null;

    box.innerHTML = '<div class="simbar"><div class="simstep" id="costep"></div><div class="simstats" id="costats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="cosvg" viewBox="0 0 1600 1000" aria-label="An engine under the hood, with the oil dipstick, caps, and a close-up tray"></svg></div>' +
      '<div id="cofb" class="simfb"></div><div class="actions" id="coact"></div>';
    svg = box.querySelector('#cosvg');
    var stepEl = box.querySelector('#costep'), fb = box.querySelector('#cofb'), act = box.querySelector('#coact'), stats = box.querySelector('#costats');

    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    /* h.tap(p): a press that didn't move (for students who can't drag); return false to run h.up instead */
    function draggable(el, h) {
      var on = false, p0 = null, moved = false;
      el.addEventListener('pointerdown', function (ev) {
        if (st.busy) return;
        var p = toSvg(ev); if (h.down(p) === false) return;
        ev.preventDefault(); F.audio(); on = true; p0 = p; moved = false;
        try { el.setPointerCapture(ev.pointerId); } catch (e) {}
      });
      el.addEventListener('pointermove', function (ev) {
        if (!on) return; var p = toSvg(ev);
        if (!moved) { if (Math.hypot(p.x - p0.x, p.y - p0.y) < 8) return; moved = true; svg.classList.add('dragging'); if (st.sel) unsel(); }
        if (h.move) h.move(p);
      });
      function up(ev) {
        if (!on) return; on = false; svg.classList.remove('dragging');
        var p = toSvg(ev);
        if (!moved && h.tap && h.tap(p) !== false) return;
        if (h.up) h.up(p);
      }
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    }
    /* tap a thing, then tap where it goes. drop(p) returns true when p is a place it can go. */
    function unsel() { if (st.sel) st.sel.el.classList.remove('sel'); st.sel = null; svg.classList.remove('co-picking'); }
    function pick(el, msg, drop, back) {
      if (st.sel && st.sel.el === el) { unsel(); fb.innerHTML = ''; if (back) back(); return; }
      unsel(); st.sel = { el: el, drop: drop, back: back }; el.classList.add('sel'); svg.classList.add('co-picking');
      say(msg, ''); setStep(msg);
    }
    svg.addEventListener('click', function (ev) {
      if (!st.sel) return;
      if (st.busy) return unsel();
      for (var e = ev.target; e && e !== svg; e = e.parentNode) if (e === st.sel.el) return;
      if (st.sel.drop(toSvg(ev))) ev.stopPropagation();
    }, true);
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.sel) { var k = st.sel; unsel(); fb.innerHTML = ''; if (k.back) k.back(); } });
    /* a big button drawn in the picture */
    function sBtn(parent, x, y, w, h, label, fn) {
      var g = mk('g', { class: 'co-sbtn', role: 'button', tabindex: 0, 'aria-label': label.replace(/^\S+ /, ''), style: 'display:none' }, parent);
      mk('rect', { x: x, y: y, width: w, height: h, rx: 18 }, g);
      g.lbl = mk('text', { x: x + w / 2, y: y + h / 2 + 11, 'text-anchor': 'middle' }, g); g.lbl.textContent = label;
      g.addEventListener('click', function (ev) { ev.stopPropagation(); if (!st.busy) { F.audio(); fn(); } });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); if (!st.busy) fn(); } });
      return g;
    }
    /* the dipstick moves a step at a time with the button (or a tap on the dipstick) */
    function stickStep() {
      if (st.busy) return;
      var ph = st.phase;
      if (ph === 'pull1' || ph === 'pull2') {
        st.t = Math.min(T_OUT, st.t + 90); drawTubeStick(); F.noise(0.06, 0.06, 1500);
        if (st.t >= T_OUT - 2) pulledOut();
      } else if (ph === 'push1' || ph === 'push2') {
        st.t = Math.max(T_IN, st.t - 90); drawTubeStick(); F.noise(0.06, 0.06, 1500);
        if (st.t <= T_IN + 4) { st.t = T_IN; drawTubeStick(); seated(); }
      }
    }
    /* wipe the whole stick in one go: the rag slides along it (same wipe as dragging the rag) */
    function autoWipe() {
      if (st.phase !== 'wipe' || st.busy) return;
      st.busy = true; var x = 200;
      (function step() {
        if (st.phase !== 'wipe') { st.busy = false; return; }
        placeRag(x, TY); wipeAt(x, TY); x += 45;
        if (x <= 1290) return setTimeout(step, RM ? 5 : 35);
        st.busy = false;
        if (st.smears.every(function (s) { return s.gone; })) wiped(); else homeRag();
      })();
    }
    function say(html, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(strip(html), 'Read'); }
    function bad(html) { st.mistakes++; showStats(); say(html, 'bad'); }
    function showStats() { stats.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span><span>💥 Disasters: ' + st.disasters + '</span>'; }
    function setStep(text) { stepEl.innerHTML = '<b>' + ui.esc(text) + '</b> ' + ui.sayBtn(text); showStats(); }

    /* the one thing to touch glows (or the set of choices) */
    function refreshGlow() {
      [].slice.call(box.querySelectorAll('.cc-next')).forEach(function (e) { e.classList.remove('cc-next'); });
      var again = box.querySelector('#coagain'), p = st.phase, t = [];
      if (again) t = [again];
      else if (p === 'setup' || p === 'readLevel' || p === 'readCond') t = [].slice.call(act.querySelectorAll('.co-qbtns button'));
      else if (p === 'pull1' || p === 'pull2' || p === 'push1' || p === 'push2') t = [stickG, st.stickBtn];
      else if (p === 'wipe') t = [rag, st.wipeBtn];
      else if (p === 'insert1' || p === 'insert2') t = [trayStick];
      else if (p === 'open') t = Object.keys(capHits).map(function (k) { return capHits[k]; });
      else if (p === 'add') t = bottles.map(function (b) { return b.g; });
      else if (p === 'pour') { t = [svgPour]; var pb = box.querySelector('#copour'); if (pb) t.push(pb); }
      else if (p === 'cap') t = [capDisc];
      t.forEach(function (e) { e.classList.add('cc-next'); });
    }
    /* arrow + label in the picture next to a small target */
    function ptr(label, tx, ty, anchor, x1, y1, x2, y2) {
      var g = mk('g', {}, ptrL);
      if (x1 != null) {
        var a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a);
        var head = 'M ' + x2 + ',' + y2 + ' L ' + (x2 - 22 * c + 11 * s) + ',' + (y2 - 22 * s - 11 * c) + ' L ' + (x2 - 22 * c - 11 * s) + ',' + (y2 - 22 * s + 11 * c) + ' Z';
        mk('line', { x1: x1, y1: y1, x2: x2 - 14 * c, y2: y2 - 14 * s, stroke: '#111', 'stroke-width': 11, 'stroke-linecap': 'round' }, g);
        mk('path', { d: head, fill: '#111', stroke: '#111', 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
        mk('line', { x1: x1, y1: y1, x2: x2 - 14 * c, y2: y2 - 14 * s, stroke: '#ffe14d', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
        mk('path', { d: head, fill: '#ffe14d' }, g);
      }
      var w = label.length * 19 + 26, bx = anchor === 'middle' ? tx - w / 2 : tx - 13;
      mk('rect', { x: bx, y: ty - 34, width: w, height: 46, rx: 12, fill: 'rgba(10,12,24,.88)', stroke: '#ffe14d', 'stroke-width': 2 }, g);
      var t = mk('text', { x: tx, y: ty, 'text-anchor': anchor || 'start', class: 'co-ptr' }, g); t.textContent = label;
    }
    function drawPointers(p) {
      ptrL.innerHTML = '';
      if (p === 'pull1' || p === 'pull2') ptr('Dipstick', 1215, 210, 'start', 1210, 205, 1082, 252);
      else if (p === 'push1' || p === 'push2') ptr('Push down', 1215, 115, 'start', 1210, 105, 1098, 70);
      else if (p === 'insert1' || p === 'insert2') ptr('Tube', 1190, 372, 'start', 1185, 360, 1066, 322);
      else if (p === 'wipe') ptr('Rag', 1450, 832, 'middle');
      else if (p === 'add') ptr('Open oil filler', 975, 528, 'middle', 975, 492, 975, 444);
      else if (p === 'cap') ptr('Oil cap', 1255, 452, 'start', 1250, 462, 1142, 476);
    }
    function go(phase) {
      st.phase = phase;
      if (STEP[phase]) setStep(STEP[phase]);
      mouthRing.style.display = (phase === 'insert1' || phase === 'insert2') ? '' : 'none';
      Object.keys(capHits).forEach(function (k) { capHits[k].ring.style.display = phase === 'open' ? '' : 'none'; });
      drawPointers(phase);
      svgPour.style.display = svgDone.style.display = phase === 'pour' ? '' : 'none';
      inset.style.display = (phase === 'readLevel' || phase === 'readCond') ? '' : 'none';
      if (st.sel) unsel();
      var pulling = phase === 'pull1' || phase === 'pull2', pushing = phase === 'push1' || phase === 'push2';
      st.stickBtn.style.display = pulling || pushing ? '' : 'none';
      st.stickBtn.lbl.textContent = pushing ? '▼ Push in' : '▲ Pull out';
      st.stickBtn.setAttribute('aria-label', pushing ? 'Push the dipstick in' : 'Pull the dipstick out');
      st.wipeBtn.style.display = phase === 'wipe' ? '' : 'none';
      refreshGlow();
    }

    /* ---------- build the scene ---------- */
    function reset() {
      ui.stopTalk();
      var keep = st ? st.disasters : 0;
      svg.innerHTML = ''; svg.classList.remove('co-picking'); capHits = {}; bottles = [];
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="coMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".35" stop-color="#d3d7dd"/><stop offset=".7" stop-color="#a7adb6"/><stop offset="1" stop-color="#80868f"/></linearGradient>' +
        '<linearGradient id="coMetalV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a9099"/><stop offset=".35" stop-color="#eef1f4"/><stop offset=".6" stop-color="#c3c8cf"/><stop offset="1" stop-color="#7d838d"/></linearGradient>' +
        '<linearGradient id="coLoop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd23a"/><stop offset=".6" stop-color="#f6a80c"/><stop offset="1" stop-color="#c97f00"/></linearGradient>';
      var lev = Math.random(), cr = Math.random();
      var cond = cr < 0.3 ? 'clean' : cr < 0.6 ? 'dark' : cr < 0.8 ? 'milky' : 'gritty';
      var kind = lev < 0.45 ? 'low' : lev < 0.8 ? 'ok' : 'over';
      if (cond === 'milky' && kind === 'low') kind = Math.random() < 0.5 ? 'ok' : 'over'; /* coolant in the oil makes the level go UP, not down */
      var L = kind === 'low' ? rnd(-0.4, -0.12) : kind === 'ok' ? rnd(0.3, 0.9) : rnd(1.35, 1.6);
      st = { phase: 'setup', setup: 0, mistakes: 0, disasters: keep, t: T_IN, kind: kind, cond: cond, L: L, L0: L, poured: 0, busy: false, capOff: false, smears: [], specks: [] };
      for (var i = 0; i < 26; i++) st.specks.push([rnd(0, 1), rnd(-8, 8), rnd(1.4, 3.2)]);

      scene = mk('g', {}, svg);
      scene.style.transformOrigin = '800px 600px';
      mk('image', { href: 'img/diagrams/hood.jpg', width: 1600, height: 1000 }, scene);
      /* cover the photo's own dipstick so ours can move */
      mk('rect', { x: 1018, y: 262, width: 66, height: 106, rx: 20, fill: '#1e1e21' }, scene);
      mk('line', { x1: 1040, y1: 378, x2: M.x, y2: M.y, stroke: '#2a2a2e', 'stroke-width': 20, 'stroke-linecap': 'round' }, scene);
      mk('line', { x1: 1036, y1: 376, x2: M.x - 4, y2: M.y + 2, stroke: '#5b5d64', 'stroke-width': 4, 'stroke-linecap': 'round' }, scene);
      mk('ellipse', { cx: M.x, cy: M.y, rx: 13, ry: 6, fill: '#0b0b0c', stroke: '#8a8c93', 'stroke-width': 3 }, scene);
      /* the open oil filler (shown once the cap is off) */
      capOpen = mk('g', { style: 'display:none' }, scene);
      mk('circle', { cx: CAPS.oil.x, cy: CAPS.oil.y, r: 44, fill: '#2c2c30' }, capOpen);
      mk('circle', { cx: CAPS.oil.x, cy: CAPS.oil.y, r: 30, fill: '#9a9da3' }, capOpen);
      mk('circle', { cx: CAPS.oil.x, cy: CAPS.oil.y, r: 26, fill: '#060606', stroke: '#555', 'stroke-width': 2 }, capOpen);
      for (var th = 0; th < 3; th++) mk('path', { d: 'M ' + (CAPS.oil.x - 28) + ',' + (CAPS.oil.y - 4 + th * 4) + ' A 28,28 0 0,1 ' + (CAPS.oil.x + 28) + ',' + (CAPS.oil.y - 8 + th * 4), fill: 'none', stroke: '#c3c6cc', 'stroke-width': 1.5, opacity: 0.6 }, capOpen);

      /* tap targets on every cap */
      Object.keys(CAPS).forEach(function (k) {
        var c = CAPS[k], g = mk('g', { class: 'co-tap' }, scene);
        mk('circle', { cx: c.x, cy: c.y, r: 58, fill: '#fff', 'fill-opacity': 0 }, g);
        g.ring = mk('circle', { cx: c.x, cy: c.y, r: 52, fill: 'none', stroke: '#ffe14d', 'stroke-width': 4, 'stroke-dasharray': '10 7', style: 'display:none' }, g);
        g.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); tapCap(k); });
        capHits[k] = g;
      });

      /* the red transmission dipstick in the photo (a trap) */
      var trans = mk('circle', { cx: 1110, cy: 588, r: 46, fill: '#fff', 'fill-opacity': 0, class: 'co-tap' }, scene);
      trans.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
        if (st.busy || (st.phase !== 'pull1' && st.phase !== 'pull2')) return;
        bad('<b>✗ That’s the transmission dipstick</b> (on many cars it has a red handle), not the engine oil. <div class="rightans">The engine oil dipstick usually has a bright yellow or orange loop handle, near the oil fill cap with the oil-can symbol.</div>');
      });

      /* the oil cap itself once it is off (tap to put it back) */
      capDisc = mk('g', { class: 'co-tap', style: 'display:none' }, scene);
      drawOilCap(capDisc);
      capDisc.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); tapCap('oil'); });

      /* our engine oil dipstick */
      stickG = mk('g', { class: 'co-grab' }, scene);
      drawTubeStick();
      draggable(stickG, {
        down: function (p) {
          if (st.phase === 'setup') { say('Finish the safety setup first (the buttons below the picture).', 'bad'); return false; }
          if (['pull1', 'push1', 'pull2', 'push2'].indexOf(st.phase) < 0) return false;
          st.drag0 = { t: st.t, proj: (p.x - M.x) * DIR.x + (p.y - M.y) * DIR.y };
        },
        move: function (p) {
          if (['pull1', 'push1', 'pull2', 'push2'].indexOf(st.phase) < 0) return;
          var proj = (p.x - M.x) * DIR.x + (p.y - M.y) * DIR.y;
          st.t = Math.max(T_IN, Math.min(T_OUT, st.drag0.t + proj - st.drag0.proj)); drawTubeStick();
          if ((st.phase === 'pull1' || st.phase === 'pull2') && st.t >= T_OUT - 2) pulledOut();
        },
        tap: function () { stickStep(); },
        up: function () {
          if (st.phase === 'push1' || st.phase === 'push2') {
            if (st.t <= T_IN + 4) { st.t = T_IN; drawTubeStick(); seated(); }
            else say('Keep pushing: <b>all</b> the way in, until the handle sits on the tube. If it isn’t all the way in, the stick reads too low.', '');
          }
        }
      });
      mouthRing = mk('circle', { cx: M.x, cy: M.y + 10, r: 70, class: 'tring', style: 'display:none' }, scene);
      fxL = mk('g', {}, scene);

      /* tray (close-up) */
      tray = mk('g', {}, svg);
      mk('rect', { x: 16, y: 788, width: 1568, height: 200, rx: 22, fill: 'rgba(14,16,28,.92)', stroke: '#3a3f5c', 'stroke-width': 3 }, tray);
      trayLbl = mk('text', { x: 40, y: 820, class: 'co-tlbl' }, tray); trayLbl.textContent = 'CLOSE-UP';
      trayHint = mk('text', { x: 800, y: 895, 'text-anchor': 'middle', class: 'co-hint' }, tray); trayHint.textContent = 'The dipstick shows up here when you pull it out.';
      trayStick = mk('g', { id: 'coTS', class: 'co-grab', style: 'display:none' }, tray);
      draggable(trayStick, {
        down: function (p) {
          if (st.phase === 'cap') {
            bad('<b>✗ The oil cap is still off!</b> With the cap off, the engine throws oil out of the open hole all over the hot engine (a fire risk), and dirt can fall straight into the oil. <div class="rightans">Tap the oil cap to screw it back on first. Then put the dipstick back.</div>');
            return false;
          }
          if (['wipe', 'insert1', 'insert2', 'readLevel', 'readCond'].indexOf(st.phase) < 0) return false;
          if (st.phase !== 'wipe' && st.phase !== 'insert1' && st.phase !== 'insert2') { say('Answer the question below first. Then the dipstick goes back in.', ''); return false; }
          trayStick.style.opacity = 0.25; carry = mk('g', { style: 'pointer-events:none' }, svg); stickShape(carry, 250, st.phase === 'wipe' ? 120 : 0, true); moveCarry(p); mouthRing.style.display = '';
        },
        move: function (p) { moveCarry(p); mouthRing.classList.toggle('near', nearMouth(p)); },
        tap: function () {
          carry.remove(); carry = null; trayStick.style.opacity = 1; mouthRing.classList.remove('near');
          if (st.phase === 'wipe') mouthRing.style.display = 'none';
          pick(trayStick, 'Dipstick picked up. Now tap its tube in the engine.', function (p) {
            if (Math.hypot(p.x - M.x, p.y - M.y) >= 120) return false;
            unsel(); trayIn(); return true;
          }, function () { go(st.phase); });
          refreshGlow(); trayStick.classList.add('cc-next'); mouthRing.style.display = '';
        },
        up: function (p) {
          var ok = nearMouth(p); carry.remove(); carry = null; trayStick.style.opacity = 1; mouthRing.classList.remove('near');
          if (st.phase === 'wipe') mouthRing.style.display = 'none';
          if (!ok) return;
          trayIn();
        }
      });
      function trayIn() {
          if (st.phase === 'wipe') { mouthRing.style.display = 'none'; return bad('<b>✗ Wipe it first.</b> The stick is still smeared with oil from pulling it out. Old smears would mix with the new reading. <div class="rightans">Drag the rag along the whole stick (or tap Wipe), then put it back in.</div>'); }
          trayStick.style.display = 'none'; trayHint.style.display = ''; st.t = T_OUT; stickG.style.display = ''; drawTubeStick(); F.tone(300, 0.08, 0.15, 'triangle');
          go(st.phase === 'insert1' ? 'push1' : 'push2');
          say('<b>✓ It’s in the tube.</b> Now push it down all the way.', 'good');
      }
      rag = mk('g', { class: 'co-grab', style: 'display:none' }, tray);
      var rb = mk('g', {}, rag);
      mk('path', { d: 'M -58,-34 C -30,-48 20,-44 56,-36 C 64,-8 60,18 54,38 C 20,46 -24,44 -56,36 C -64,10 -62,-12 -58,-34 Z', fill: '#e9edf3', stroke: '#b9c2cf', 'stroke-width': 3 }, rb);
      mk('path', { d: 'M -40,-20 C -10,-8 10,-26 40,-14 M -44,8 C -14,20 16,2 44,14 M -30,30 C -6,22 20,34 38,28', fill: 'none', stroke: '#c6cedb', 'stroke-width': 3 }, rb);
      st.ragDirt = mk('g', {}, rag);
      st.ragPos = { x: 1450, y: 880 }; placeRag(st.ragPos.x, st.ragPos.y);
      draggable(rag, {
        down: function (p) { if (st.phase !== 'wipe') return false; st.rg = [p.x - st.ragPos.x, p.y - st.ragPos.y]; },
        move: function (p) { placeRag(p.x - st.rg[0], p.y - st.rg[1]); wipeAt(st.ragPos.x, st.ragPos.y); },
        up: function () { if (st.phase === 'wipe') { if (st.smears.every(function (s) { return s.gone; })) wiped(); else homeRag(); } },
        tap: function () { autoWipe(); }
      });
      st.wipeBtn = sBtn(tray, 1330, 928, 240, 54, '🧽 Wipe', autoWipe);
      st.wipeBtn.querySelector('text').setAttribute('y', 966);
      st.stickBtn = sBtn(scene, 1240, 290, 250, 80, '▲ Pull out', stickStep);
      gauge = mk('g', { style: 'display:none' }, tray);
      drawGauge();
      buildShelf();
      buildPourBtns();

      buildInset();
      ptrL = mk('g', { style: 'pointer-events:none' }, svg);

      fb.innerHTML = ''; act.innerHTML = '';
      setupQ();
    }

    /* ---------- dipstick drawing ---------- */
    /* stick in the photo: local y runs down the stick, 0 = where the seal sits on the tube */
    function stickShape(g, len, oily, loose) {
      var full = loose || len >= T_OUT - 2;
      mk('rect', { x: -3.5, y: 0, width: 7, height: len, fill: 'url(#coMetalV)' }, g);
      mk('line', { x1: -1, y1: 4, x2: -1, y2: len - 4, stroke: '#fff', 'stroke-width': 1.2, opacity: 0.7 }, g);
      if (full) {
        var p0 = len - 50;
        mk('path', { d: 'M -3.5,' + (p0 - 6) + ' L -6,' + p0 + ' L -6,' + (len - 6) + ' Q -6,' + len + ' 0,' + (len + 2) + ' Q 6,' + len + ' 6,' + (len - 6) + ' L 6,' + p0 + ' L 3.5,' + (p0 - 6) + ' Z', fill: 'url(#coMetalV)' }, g);
        for (var y = p0 + 10; y < len - 12; y += 5) mk('line', { x1: -5, y1: y, x2: 5, y2: y + 5, stroke: '#6d727b', 'stroke-width': 1 }, g);
      }
      if (oily > 0) {
        var y0 = Math.max(0, len - oily);
        mk('rect', { x: full ? -6.5 : -4.5, y: y0, width: full ? 13 : 9, height: len - y0 + (full ? 2 : 0), rx: 3, fill: COND[st.cond].fill, opacity: Math.min(0.95, COND[st.cond].op + 0.1) }, g);
        mk('line', { x1: -1.5, y1: y0 + 3, x2: -1.5, y2: len - 3, stroke: '#fff', 'stroke-width': 1.2, opacity: 0.35 }, g);
      }
      if (full) [len - 40, len - 12].forEach(function (hy) { mk('circle', { cx: 0, cy: hy, r: 2, fill: '#15161a' }, g); });
      /* rubber seal, neck, and the bright loop handle */
      mk('rect', { x: -8, y: -9, width: 16, height: 11, rx: 3, fill: '#1b1b1e', stroke: '#3c3c42', 'stroke-width': 1 }, g);
      mk('path', { d: 'M -5,-9 L -7,-20 L 7,-20 L 5,-9 Z', fill: 'url(#coLoop)', stroke: '#9c6b00', 'stroke-width': 1.5 }, g);
      mk('path', { d: ellP(0, -38, 22, 20) + ' ' + ellP(0, -40, 12, 11), 'fill-rule': 'evenodd', fill: 'url(#coLoop)', stroke: '#9c6b00', 'stroke-width': 2 }, g);
      mk('path', { d: 'M -16,-46 Q -8,-58 8,-56', fill: 'none', stroke: '#fff6c8', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.7 }, g);
      if (!loose) mk('circle', { cx: 0, cy: -24, r: 52, fill: '#fff', 'fill-opacity': 0 }, g);
    }
    function drawTubeStick() {
      stickG.innerHTML = '';
      var hx = M.x + DIR.x * st.t, hy = M.y + DIR.y * st.t;
      var g = mk('g', { transform: 'translate(' + hx + ',' + hy + ') rotate(' + TILT + ')' }, stickG);
      var pulling = st.phase === 'pull1' || st.phase === 'pull2' || st.phase === 'setup';
      stickShape(g, st.t, pulling ? Math.max(0, st.t - (T_OUT - 80)) : 0);
    }
    function moveCarry(p) { carry.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ') rotate(' + TILT + ')'); }
    function nearMouth(p) { var tx = p.x - 0.15 * 250, ty = p.y + 0.9887 * 250; return Math.hypot(tx - M.x, ty - M.y) < 120 || Math.hypot(p.x - M.x, p.y - M.y) < 90; }

    /* close-up stick in the tray: handle on the left, tip with the marks on the right */
    function drawTrayStick(mode) {
      trayStick.innerHTML = ''; st.smears = []; trayStick.style.display = ''; trayHint.style.display = 'none';
      mk('rect', { x: 80, y: 815, width: 1190, height: 130, fill: '#fff', 'fill-opacity': 0 }, trayStick);
      /* loop handle, neck, rubber seal */
      mk('path', { d: ellP(148, TY, 62, 42) + ' ' + ellP(144, TY, 38, 22), 'fill-rule': 'evenodd', fill: 'url(#coLoop)', stroke: '#9c6b00', 'stroke-width': 3 }, trayStick);
      mk('path', { d: 'M 98,' + (TY - 26) + ' Q 140,' + (TY - 50) + ' 192,' + (TY - 28), fill: 'none', stroke: '#fff6c8', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.65 }, trayStick);
      mk('path', { d: 'M 204,' + (TY - 16) + ' L 230,' + (TY - 10) + ' L 230,' + (TY + 10) + ' L 204,' + (TY + 16) + ' Z', fill: 'url(#coLoop)', stroke: '#9c6b00', 'stroke-width': 2 }, trayStick);
      mk('rect', { x: 228, y: TY - 15, width: 22, height: 30, rx: 5, fill: '#1c1c1f', stroke: '#3d3d44', 'stroke-width': 2 }, trayStick);
      [234, 240, 246].forEach(function (x) { mk('line', { x1: x, y1: TY - 13, x2: x, y2: TY + 13, stroke: '#333338', 'stroke-width': 2 }, trayStick); });
      /* steel blade (clipped group) */
      var clip = mk('clipPath', { id: 'coBlade' }, trayStick); mk('path', { d: BLADE_D }, clip);
      mk('path', { d: BLADE_D, fill: 'url(#coMetal)', stroke: '#6f757e', 'stroke-width': 1.5 }, trayStick);
      var bl = mk('g', { 'clip-path': 'url(#coBlade)' }, trayStick);
      mk('line', { x1: BLADE0 + 6, y1: TY - 3, x2: 1240, y2: TY - 3, stroke: '#fff', 'stroke-width': 2, opacity: 0.6 }, bl);
      for (var x = FULLX - 4; x < ADDX + 4; x += 10) {
        mk('line', { x1: x, y1: TY - 12, x2: x + 14, y2: TY + 12, stroke: '#6d727b', 'stroke-width': 1.6 }, bl);
        mk('line', { x1: x + 14, y1: TY - 12, x2: x, y2: TY + 12, stroke: '#6d727b', 'stroke-width': 1.6 }, bl);
      }
      var c = COND[st.cond];
      if (mode === 'smeared') {
        for (var i = 0; i < 16; i++) {
          var sx = 280 + i * 61 + rnd(-14, 14);
          var e = mk('ellipse', { cx: sx, cy: TY + rnd(-3, 3), rx: rnd(16, 42), ry: rnd(8, 14), fill: c.fill, opacity: Math.max(0.55, c.op - 0.1) }, bl);
          st.smears.push({ x: sx, el: e, gone: false });
        }
      } else if (mode === 'reading') {
        var x0 = lx(st.L);
        var path = 'M ' + x0 + ',' + (TY - 14) + ' C ' + (x0 - 10) + ',' + (TY - 5) + ' ' + (x0 + 8) + ',' + (TY + 4) + ' ' + (x0 - 4) + ',' + (TY + 14) + ' L ' + (TIPX + 6) + ',' + (TY + 14) + ' L ' + (TIPX + 6) + ',' + (TY - 14) + ' Z';
        mk('path', { d: path, fill: c.fill, opacity: c.op }, bl);
        /* the oil line: a darker wet edge */
        mk('path', { d: 'M ' + x0 + ',' + (TY - 14) + ' C ' + (x0 - 10) + ',' + (TY - 5) + ' ' + (x0 + 8) + ',' + (TY + 4) + ' ' + (x0 - 4) + ',' + (TY + 14), fill: 'none', stroke: st.cond === 'dark' ? '#000' : '#4a2e08', 'stroke-width': 3, opacity: 0.75 }, bl);
        /* wet shine */
        mk('line', { x1: x0 + 8, y1: TY - 4, x2: TIPX - 10, y2: TY - 4, stroke: '#fff', 'stroke-width': st.cond === 'clean' ? 3 : 2, opacity: st.cond === 'clean' ? 0.55 : 0.3 }, bl);
        if (st.cond === 'milky') for (var b = 0; b < 22; b++) mk('circle', { cx: rnd(x0 + 6, TIPX), cy: TY + rnd(-8, 8), r: rnd(2, 5), fill: '#fff8ea', stroke: '#b59a70', 'stroke-width': 1, opacity: 0.9 }, bl);
        if (st.cond === 'gritty') st.specks.forEach(function (s) { mk('circle', { cx: x0 + 4 + s[0] * (TIPX - x0 - 4), cy: TY + s[1], r: s[2], fill: s[2] > 2.4 ? '#c9c9c9' : '#0c0a08' }, bl); });
        /* a drop hanging at the tip */
        mk('path', { d: 'M 1246,' + (TY + 6) + ' Q 1258,' + (TY + 10) + ' 1254,' + (TY + 20) + ' Q 1248,' + (TY + 26) + ' 1244,' + (TY + 18) + ' Q 1242,' + (TY + 10) + ' 1246,' + (TY + 6) + ' Z', fill: c.fill, opacity: c.op }, trayStick);
        var nearTip = x0 > TIPX - 130; var ol = mk('text', { x: nearTip ? x0 + 14 : x0, y: TY + 44, 'text-anchor': nearTip ? 'end' : 'middle', class: 'co-oilline' }, trayStick); ol.textContent = nearTip ? 'oil line ▲' : '▲ oil line';
      }
      /* the two holes (marks) and their labels, drawn on top so they stay readable */
      [[FULLX, 'FULL', 'MAX'], [ADDX, 'ADD', 'MIN']].forEach(function (m) {
        mk('circle', { cx: m[0], cy: TY, r: 5, fill: '#0e1018', stroke: '#e9ecf2', 'stroke-width': 1.5 }, trayStick);
        mk('line', { x1: m[0], y1: TY - 26, x2: m[0], y2: TY - 13, stroke: '#fff', 'stroke-width': 3 }, trayStick);
        var t1 = mk('text', { x: m[0], y: TY - 32, 'text-anchor': 'middle', class: 'co-mk' }, trayStick); t1.textContent = m[1];
        var t2 = mk('text', { x: m[0], y: TY - 62, 'text-anchor': 'middle', class: 'co-mk2' }, trayStick); t2.textContent = '(' + m[2] + ')';
      });
    }

    /* ---------- setup ---------- */
    function setupQ() {
      var s = SETUP[st.setup];
      go('setup'); setStep(s.q + ' Tap an answer below the picture.');
      var opts = shuffle([[s.good, 1], [s.bad, 0]]);
      act.innerHTML = '<div class="co-q">' + ui.esc(s.q) + ' ' + ui.sayBtn(s.q) + '</div><div class="co-qbtns">' + opts.map(function (o, i) { return '<button class="btn" id="cos' + i + '">' + ui.esc(o[0]) + '</button>'; }).join('') + '</div>';
      opts.forEach(function (o, i) {
        box.querySelector('#cos' + i).onclick = function () {
          if (st.busy) return;
          if (o[1]) {
            F.tone(880, 0.12, 0.12); say(s.okmsg, 'good'); st.setup++;
            if (st.setup >= SETUP.length) { act.innerHTML = ''; go('pull1'); say(s.okmsg + ' Now open the hood and find the engine oil dipstick (the yellow loop handle).', 'good'); }
            else setupQ();
          } else { setupFx(s.fx); bad(s.why + ' <div class="rightans">' + s.right + '</div>'); }
        };
      });
      refreshGlow();
    }
    function setupFx(k) {
      var wrap = svg.closest('.simwrap');
      if (k === 'run') { wrap.classList.add('rumble'); F.noise(1.2, 0.25, 300); setTimeout(function () { wrap.classList.remove('rumble'); }, 1300); return; }
      if (k === 'hill') { if (!RM) scene.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-6deg)', offset: 0.3 }, { transform: 'rotate(-6deg)', offset: 0.7 }, { transform: 'rotate(0deg)' }], { duration: 1600, easing: 'ease-in-out' }); return; }
      if (k === 'hot') {
        F.noise(0.8, 0.15, 2500);
        for (var i = 0; i < 9; i++) {
          var x = 560 + i * 60, w = mk('path', { d: 'M ' + x + ',620 c 18,-30 -18,-60 0,-90 c 18,-30 -18,-60 0,-90', fill: 'none', stroke: '#ffb070', 'stroke-width': 6, opacity: 0 }, fxL);
          w.animate([{ opacity: 0, transform: 'translateY(0)' }, { opacity: 0.7, offset: 0.3 }, { opacity: 0, transform: 'translateY(-120px)' }], { duration: 1500, delay: i * 70, fill: 'forwards' });
        }
        word(800, 380, 'HOT!');
      }
    }
    function word(x, y, w) {
      var t = mk('text', { x: x, y: y, 'text-anchor': 'middle', class: 'boomtxt' }, fxL); t.textContent = w;
      t.animate([{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(-6deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' });
      setTimeout(function () { t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }); }, 1800);
    }

    /* ---------- pull, wipe, push ---------- */
    function pulledOut() {
      var first = st.phase === 'pull1';
      st.t = T_IN; stickG.style.display = 'none'; F.tone(520, 0.08, 0.12, 'triangle');
      drawTrayStick(first ? 'smeared' : 'reading');
      if (first) {
        rag.style.display = '';
        act.innerHTML = '<button class="btn" id="coread">📏 Read it now</button>';
        go('wipe');
        say('<b>✓ Out!</b> See how oil is smeared all over the stick? Oil splashes up the tube while the engine runs, so this first look isn’t a true reading.', 'good');
        box.querySelector('#coread').onclick = function () {
          if (st.busy || st.phase !== 'wipe') return;
          bad('<b>✗ Not yet: that’s a false reading.</b> Oil splashes up the tube and smears the stick, so the oil line can look higher (or lower) than it really is. <div class="rightans">Wipe it clean, push it all the way back in, pull it out again, and then read it.</div>');
        };
      } else {
        say('<b>✓ Now this is a true reading.</b> Look where the oil stops on the stick (the oil line), and look at the oil itself.', 'good');
        go('readLevel'); askLevel();
      }
    }
    function placeRag(x, y) { st.ragPos = { x: x, y: y }; rag.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
    function homeRag() { placeRag(1450, 880); }
    function wipeAt(x, y) {
      if (Math.abs(y - TY) > 60) return;
      st.smears.forEach(function (s) {
        if (!s.gone && Math.abs(s.x - x) < 64) {
          s.gone = true; s.el.animate([{ opacity: s.el.getAttribute('opacity') }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
          mk('ellipse', { cx: rnd(-40, 40), cy: rnd(-26, 26), rx: rnd(6, 14), ry: rnd(4, 8), fill: COND[st.cond].fill, opacity: 0.7 }, st.ragDirt);
          F.noise(0.08, 0.08, 1800);
        }
      });
    }
    function wiped() {
      homeRag(); rag.style.display = 'none'; act.innerHTML = '';
      drawTrayStick('clean'); go('insert1');
      say('<b>✓ Clean!</b> Now the stick has no oil on it, so the next pull will show only the real level.', 'good');
    }
    function seated() {
      sfx.click();
      if (st.phase === 'push1') { go('pull2'); say('<b>✓ All the way in.</b> Now pull it out again.', 'good'); }
      else done();
    }

    /* ---------- reading ---------- */
    function askLevel() {
      var opts = shuffle([['low', 'Low: below ADD. Add oil.'], ['ok', 'OK: between ADD and FULL'], ['over', 'Overfilled: above FULL']]);
      act.innerHTML = '<div class="co-q">Where is the oil line?</div><div class="co-qbtns">' + opts.map(function (o) { return '<button class="btn" data-k="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
      act.querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (!st.busy) pickLevel(b.getAttribute('data-k')); }; });
      refreshGlow();
    }
    function pickLevel(k) {
      var where = st.kind === 'low' ? 'The oil stops <b>below the ADD mark</b>.' : st.kind === 'ok' ? 'The oil stops <b>between ADD and FULL</b> (in the crosshatch).' : 'The oil goes <b>above the FULL mark</b>.';
      if (k !== st.kind) {
        var tip = { low: 'Low means the oil line is below ADD.', ok: 'OK means the oil line is between ADD and FULL.', over: 'Overfilled means the oil line is above FULL.' }[k];
        return bad('<b>✗ Look again.</b> ' + tip + ' Find where the oil stops on the stick (the oil line), then compare it to the ADD and FULL marks.');
      }
      var msg = {
        low: '<b>✓ Low.</b> ' + where + ' The space from ADD to FULL is about 1 quart, so this needs about ' + qts(1 - st.L) + '. Add a little at a time.',
        ok: '<b>✓ OK.</b> ' + where + ' Anywhere in that range is fine. Don’t add any: more could overfill it.',
        over: '<b>✓ Overfilled.</b> ' + where + ' Too much oil gets whipped into foam by the spinning crankshaft, and the extra pressure can push out seals. Don’t add any. Have the extra drained.'
      }[k];
      say(msg, 'good'); go('readCond'); askCond();
    }
    function qts(q) { q = Math.round(q * 4) / 4; return q <= 0.25 ? 'a quarter quart' : q === 0.5 ? 'half a quart' : q === 0.75 ? 'three quarters of a quart' : q === 1 ? '1 quart' : q + ' quarts'; }
    function askCond() {
      var keys = shuffle(Object.keys(COND));
      act.innerHTML = '<div class="co-q">What does the oil look like?</div><div class="co-qbtns">' + keys.map(function (k) { return '<button class="btn" data-k="' + k + '">' + COND[k].btn + '</button>'; }).join('') + '</div>';
      act.querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (!st.busy) pickCond(b.getAttribute('data-k')); }; });
      refreshGlow();
    }
    function pickCond(k) {
      if (k !== st.cond) return bad('<b>✗ Not quite.</b> ' + COND[k].no);
      act.innerHTML = '';
      if (st.kind === 'low') {
        /* the stick waits off to the side while we add oil; the shelf of bottles takes the tray */
        trayStick.style.display = 'none'; trayHint.style.display = 'none';
        shelf.style.display = ''; trayLbl.textContent = 'SHELF'; gauge.style.display = ''; drawGauge();
        act.innerHTML = '<span class="small">Tip: the ADD to FULL space on the dipstick is about 1 quart.</span>';
        go('open');
        say(COND[k].ok + (k !== 'clean' && k !== 'dark' ? ' For today, top it off so the engine is safe to drive to the shop.' : '') + ' Now add oil. First open the right cap on the engine.', 'good');
      } else {
        go('insert2');
        say(COND[k].ok + ' Now put the dipstick back.', 'good');
      }
    }

    /* ---------- caps ---------- */
    function drawOilCap(g) {
      mk('circle', { cx: 0, cy: 0, r: 46, fill: '#151517', stroke: '#3a3a3f', 'stroke-width': 5 }, g);
      for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8; mk('line', { x1: 40 * Math.cos(a), y1: 40 * Math.sin(a), x2: 46 * Math.cos(a), y2: 46 * Math.sin(a), stroke: '#2f2f35', 'stroke-width': 3 }, g); }
      mk('circle', { cx: 0, cy: 0, r: 32, fill: 'none', stroke: '#2b2b30', 'stroke-width': 3 }, g);
      /* oil-can symbol */
      mk('path', { d: 'M -20,4 L -6,4 L -2,-4 L 12,-4 L 22,-10 L 22,-6 L 12,4 L 12,10 L -20,10 Z', fill: '#f2c418' }, g);
      mk('circle', { cx: 24, cy: 2, r: 2.5, fill: '#f2c418' }, g);
      var ct = mk('text', { x: 0, y: 30, 'text-anchor': 'middle', style: 'font:900 13px system-ui,sans-serif;fill:#f2c418' }, g); ct.textContent = 'OIL';
    }
    function tapCap(k) {
      if (st.busy) return;
      if (st.phase === 'open') { if (k === 'oil') openCap(); else wrongOpen(k); return; }
      if (st.phase === 'cap' && k === 'oil') return closeCap();
      if (k === 'oil' && (st.phase === 'add' || st.phase === 'pour')) say('Leave the cap off for now. Add the oil first, then put the cap back on.', '');
    }
    function capAnim(el, frames, dur, then) {
      if (RM) { then(); return; }
      var a = el.animate(frames, { duration: dur, easing: 'ease-in-out', fill: 'forwards' });
      a.onfinish = function () { then(); a.cancel(); };
    }
    function openCap() {
      st.busy = true; F.tone(240, 0.1, 0.15, 'square');
      var o = CAPS.oil;
      capDisc.style.display = ''; capDisc.setAttribute('transform', 'translate(' + o.x + ',' + o.y + ')');
      capOpen.style.display = '';
      capAnim(capDisc, [
        { transform: 'translate(' + o.x + 'px,' + o.y + 'px) rotate(0deg) scale(1)' },
        { transform: 'translate(' + o.x + 'px,' + o.y + 'px) rotate(-270deg) scale(1.04)', offset: 0.45 },
        { transform: 'translate(' + (o.x + 30) + 'px,' + (o.y - 60) + 'px) rotate(-330deg) scale(1.18)', offset: 0.7 },
        { transform: 'translate(' + CAP_REST.x + 'px,' + CAP_REST.y + 'px) rotate(-360deg) scale(1)' }
      ], 1000, function () {
        capDisc.setAttribute('transform', 'translate(' + CAP_REST.x + ',' + CAP_REST.y + ')');
        sfx.click(); st.busy = false; st.capOff = true;
        go('add');
        say('<b>✓ Oil cap off.</b> That’s the oil fill cap: it has the oil-can symbol. Now pick the right bottle from the shelf.', 'good');
      });
    }
    function wrongOpen(k) {
      var c = CAPS[k], look = CAP_LOOK[k];
      st.busy = true; F.tone(240, 0.1, 0.15, 'square');
      var hole = mk('circle', { cx: c.x, cy: c.y, r: look[1] - 10, fill: '#070707' }, fxL);
      var cp = mk('g', { transform: 'translate(' + c.x + ',' + c.y + ')' }, fxL);
      mk('circle', { cx: 0, cy: 0, r: look[1], fill: look[0], stroke: '#222', 'stroke-width': 4 }, cp);
      mk('circle', { cx: 0, cy: 0, r: look[1] - 12, fill: 'none', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 3 }, cp);
      if (k === 'radiator') {
        st.disasters++; st.mistakes++; showStats();
        var wrap = svg.closest('.simwrap'); wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake');
        if (!RM) cp.animate([{ transform: 'translate(' + c.x + 'px,' + c.y + 'px) rotate(0deg)' }, { transform: 'translate(' + (c.x + 160) + 'px,' + (c.y - 30) + 'px) rotate(260deg)', offset: 0.4 }, { transform: 'translate(' + (c.x + 230) + 'px,' + (c.y + 120) + 'px) rotate(420deg)' }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
        else cp.setAttribute('transform', 'translate(' + (c.x + 230) + ',' + (c.y + 120) + ')');
        puff(c.x, c.y, '#f4f6f8', 22, 180, 340, 36); setTimeout(function () { puff(c.x, c.y, '#e6eaef', 14, 220, 260, 30); }, 500);
        F.noise(1.8, 0.4, 3500); word(c.x, c.y + 150, 'HISS!');
        setTimeout(function () {
          fb.innerHTML = '<div class="msg bad boommsg">' + WRONG_OPEN[k] + '</div>' + ui.sayBtn(strip(WRONG_OPEN[k]), 'Read why');
          act.innerHTML = '<button class="btn primary" id="coagain">Try again</button>'; setStep('Tap Try again.');
          box.querySelector('#coagain').onclick = function () { fxL.innerHTML = ''; st.busy = false; act.innerHTML = '<span class="small">Tip: the ADD to FULL space on the dipstick is about 1 quart.</span>'; fb.innerHTML = ''; go('open'); };
          refreshGlow();
        }, 1700);
        return;
      }
      var up = 'translate(' + c.x + 'px,' + (c.y - 55) + 'px) rotate(-25deg)', at = 'translate(' + c.x + 'px,' + c.y + 'px) rotate(0deg)';
      if (!RM) cp.animate([{ transform: at }, { transform: up, offset: 0.3 }, { transform: up, offset: 0.7 }, { transform: at }], { duration: 1300, easing: 'ease-in-out', fill: 'forwards' });
      setTimeout(function () { sfx.click(); hole.remove(); cp.remove(); st.busy = false; bad(WRONG_OPEN[k]); }, 1300);
    }
    function closeCap() {
      st.busy = true;
      var o = CAPS.oil;
      capAnim(capDisc, [
        { transform: 'translate(' + CAP_REST.x + 'px,' + CAP_REST.y + 'px) rotate(0deg) scale(1)' },
        { transform: 'translate(' + (o.x + 30) + 'px,' + (o.y - 60) + 'px) rotate(20deg) scale(1.18)', offset: 0.3 },
        { transform: 'translate(' + o.x + 'px,' + o.y + 'px) rotate(60deg) scale(1.04)', offset: 0.5 },
        { transform: 'translate(' + o.x + 'px,' + o.y + 'px) rotate(360deg) scale(1)' }
      ], 1000, function () {
        capDisc.setAttribute('transform', 'translate(' + o.x + ',' + o.y + ')');
        capDisc.style.display = 'none'; capOpen.style.display = 'none';
        sfx.click(); st.busy = false; st.capOff = false;
        drawTrayStick('reading'); trayLbl.textContent = 'CLOSE-UP';
        go('insert2');
        say('<b>✓ Cap on, snug.</b> Now put the dipstick back in.', 'good');
      });
    }

    /* ---------- bottles on the shelf ---------- */
    function txt(g, x, y, s, style) { var t = mk('text', { x: x, y: y, 'text-anchor': 'middle', style: style }, g); t.textContent = s; }
    function drawBottle(g, k) {
      if (k === 'oil') {
        mk('rect', { x: -44, y: -134, width: 88, height: 140, fill: '#fff', 'fill-opacity': 0 }, g);
        mk('path', { d: 'M -30,0 L -30,-80 C -30,-94 -20,-98 -10,-102 L -10,-112 L 10,-112 L 10,-102 C 20,-98 30,-94 30,-80 L 30,0 Z', fill: '#1f3a5a', stroke: '#0f1d2c', 'stroke-width': 3 }, g);
        mk('rect', { x: -12, y: -126, width: 24, height: 16, rx: 4, fill: '#e8b80f' }, g);
        mk('rect', { x: -24, y: -74, width: 48, height: 56, rx: 5, fill: '#f2f2f2' }, g);
        txt(g, 0, -56, 'MOTOR', 'font:900 13px system-ui,sans-serif;fill:#1f3a5a');
        txt(g, 0, -42, 'OIL', 'font:900 14px system-ui,sans-serif;fill:#1f3a5a');
        txt(g, 0, -27, '5W-30', 'font:800 11px system-ui,sans-serif;fill:#c0392b');
        mk('line', { x1: -22, y1: -90, x2: -22, y2: -8, stroke: '#fff', 'stroke-width': 3, opacity: 0.25 }, g);
      } else if (k === 'coolant') {
        mk('rect', { x: -44, y: -134, width: 88, height: 140, fill: '#fff', 'fill-opacity': 0 }, g);
        mk('rect', { x: -38, y: -102, width: 76, height: 102, rx: 10, fill: '#2fa957', stroke: '#16602f', 'stroke-width': 3 }, g);
        mk('rect', { x: -9, y: -116, width: 18, height: 16, fill: '#2fa957', stroke: '#16602f', 'stroke-width': 2 }, g);
        mk('rect', { x: -12, y: -128, width: 24, height: 14, rx: 3, fill: '#f07f1a' }, g);
        mk('rect', { x: -30, y: -78, width: 60, height: 50, rx: 5, fill: '#f4f4f4' }, g);
        txt(g, 0, -58, 'COOLANT', 'font:900 11px system-ui,sans-serif;fill:#16602f');
        txt(g, 0, -40, 'ANTIFREEZE', 'font:800 8.5px system-ui,sans-serif;fill:#16602f');
      } else if (k === 'brake') {
        mk('rect', { x: -34, y: -110, width: 68, height: 116, fill: '#fff', 'fill-opacity': 0 }, g);
        mk('rect', { x: -24, y: -82, width: 48, height: 82, rx: 8, fill: '#efece2', stroke: '#9b978a', 'stroke-width': 3 }, g);
        mk('rect', { x: -8, y: -92, width: 16, height: 12, fill: '#efece2', stroke: '#9b978a', 'stroke-width': 2 }, g);
        mk('rect', { x: -12, y: -104, width: 24, height: 14, rx: 3, fill: '#f5c518' }, g);
        mk('rect', { x: -24, y: -64, width: 48, height: 40, fill: '#f5c518' }, g);
        txt(g, 0, -48, 'BRAKE', 'font:900 11px system-ui,sans-serif;fill:#222');
        txt(g, 0, -34, 'FLUID', 'font:900 11px system-ui,sans-serif;fill:#222');
      } else {
        mk('rect', { x: -48, y: -134, width: 96, height: 140, fill: '#fff', 'fill-opacity': 0 }, g);
        mk('path', { d: 'M -42,0 L -42,-96 Q -42,-108 -30,-110 L -14,-110 L 42,-110 L 42,0 Z M 2,-104 L 34,-104 L 34,-84 L 2,-84 Z', 'fill-rule': 'evenodd', fill: '#2f86de', stroke: '#164f8c', 'stroke-width': 3, opacity: 0.92 }, g);
        mk('rect', { x: -30, y: -122, width: 16, height: 14, fill: '#2f86de', stroke: '#164f8c', 'stroke-width': 2 }, g);
        mk('rect', { x: -33, y: -132, width: 22, height: 12, rx: 3, fill: '#164f8c' }, g);
        mk('rect', { x: -34, y: -72, width: 68, height: 46, rx: 5, fill: '#f4f4f4' }, g);
        txt(g, 0, -54, 'WASHER', 'font:900 12px system-ui,sans-serif;fill:#164f8c');
        txt(g, 0, -38, 'FLUID', 'font:900 12px system-ui,sans-serif;fill:#164f8c');
      }
    }
    function buildShelf() {
      shelf = mk('g', { style: 'display:none' }, tray);
      mk('rect', { x: 150, y: 952, width: 1060, height: 10, rx: 3, fill: '#6a5a46' }, shelf);
      var keys = shuffle(['oil', 'coolant', 'brake', 'washer']), xs = [300, 560, 820, 1080];
      keys.forEach(function (k, i) {
        var f = FLUIDS[k], b = { k: k, f: f, home: { x: xs[i], y: 950 } };
        txt(shelf, xs[i], 983, f.name, 'font:800 25px system-ui,sans-serif;fill:#f1f3ff');
        b.g = mk('g', { class: 'co-grab' }, shelf);
        drawBottle(b.g, k); placeBottle(b, b.home.x, b.home.y);
        if (k === 'oil') st.oilB = b;
        draggable(b.g, {
          down: function (p) {
            if (st.phase === 'open') { say('Open the oil fill cap first: tap it on the engine. Then pour.', ''); return false; }
            if (st.phase === 'pour') { if (k !== 'oil') return false; startPour(); st.holdBottle = true; return; }
            if (st.phase !== 'add') return false;
            b.off = [p.x - b.pos.x, p.y - b.pos.y];
          },
          move: function (p) { if (st.phase === 'add') placeBottle(b, p.x - b.off[0], p.y - b.off[1]); },
          tap: function () {
            if (st.holdBottle || st.phase !== 'add') return false;
            pick(b.g, 'Bottle picked up. Now tap the open oil filler.', function (p) {
              var o = CAPS.oil;
              if (Math.hypot(p.x - o.x, p.y - o.y) < 120) { unsel(); if (k === 'oil') startPourPhase(); else wrongFluid(b); return true; }
              if (Object.keys(CAPS).some(function (c) { return c !== 'oil' && Math.hypot(p.x - CAPS[c].x, p.y - CAPS[c].y) < 90; })) { say('That cap is closed. Bring the bottle to the <b>open oil filler</b> (the hole where you took the cap off).', ''); return true; }
              return false;
            }, function () { go('add'); });
            refreshGlow(); b.g.classList.add('cc-next');
          },
          up: function (p) {
            if (st.holdBottle) { st.holdBottle = false; stopPour(); return; }
            if (st.phase !== 'add') return;
            var o = CAPS.oil;
            if (Math.hypot(p.x - o.x, p.y - o.y) < 120) { if (k === 'oil') return startPourPhase(); return wrongFluid(b); }
            var near = Object.keys(CAPS).some(function (c) { return c !== 'oil' && Math.hypot(p.x - CAPS[c].x, p.y - CAPS[c].y) < 90; });
            homeBottle(b);
            if (near) say('That cap is closed. Bring the bottle to the <b>open oil filler</b> (the hole where you took the cap off).', '');
          }
        });
        bottles.push(b);
      });
    }
    function placeBottle(b, x, y) { b.pos = { x: x, y: y }; b.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
    function homeBottle(b) { placeBottle(b, b.home.x, b.home.y); }
    function pourPose(b, x, y) { b.g.setAttribute('transform', 'translate(' + x + ',' + (y - 34) + ') rotate(135) translate(' + (-b.f.nx) + ',' + b.f.neck + ')'); }
    function gy(L) { return 970 - (L + 0.5) * 78.57; }
    function drawGauge() {
      gauge.innerHTML = '';
      mk('rect', { x: 1288, y: 800, width: 40, height: 174, rx: 8, fill: '#0b0c16', stroke: '#596087', 'stroke-width': 3 }, gauge);
      mk('rect', { x: 1291, y: 803, width: 34, height: gy(1.15) - 803, fill: 'rgba(242,102,139,.35)' }, gauge);
      st.gfill = mk('rect', { x: 1291, y: gy(st.L), width: 34, height: 970 - gy(st.L), fill: COND[st.cond].fill, opacity: Math.max(0.75, COND[st.cond].op) }, gauge);
      [[1, 'FULL'], [0, 'ADD']].forEach(function (m) {
        mk('line', { x1: 1284, y1: gy(m[0]), x2: 1332, y2: gy(m[0]), stroke: '#fff', 'stroke-width': 3 }, gauge);
        var t = mk('text', { x: 1338, y: gy(m[0]) + 6, class: 'co-gl' }, gauge); t.textContent = m[1];
      });
      var t2 = mk('text', { x: 1308, y: 795, 'text-anchor': 'middle', class: 'co-gl' }, gauge); t2.textContent = 'LEVEL';
    }
    function updateGauge() { st.gfill.setAttribute('y', gy(Math.min(1.6, st.L))); st.gfill.setAttribute('height', 970 - gy(Math.min(1.6, st.L))); }

    /* big buttons drawn in the picture, next to the LEVEL gauge (the HTML ones can be below the screen) */
    function buildPourBtns() {
      svgPour = mk('g', { class: 'co-tap', style: 'display:none;touch-action:none' }, tray);
      st.pourRect = mk('rect', { x: 1400, y: 798, width: 172, height: 96, rx: 16, fill: '#d29a2a', stroke: '#fff3c4', 'stroke-width': 3 }, svgPour);
      txt(svgPour, 1486, 838, 'HOLD TO', 'font:900 28px system-ui,sans-serif;fill:#1b1203');
      txt(svgPour, 1486, 874, 'POUR', 'font:900 32px system-ui,sans-serif;fill:#1b1203');
      svgPour.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); try { svgPour.setPointerCapture(ev.pointerId); } catch (e) {} startPour(); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (e) { svgPour.addEventListener(e, stopPour); });
      svgDone = mk('g', { class: 'co-tap', style: 'display:none' }, tray);
      mk('rect', { x: 1400, y: 904, width: 172, height: 74, rx: 14, fill: '#2b2f4a', stroke: '#aeb4d6', 'stroke-width': 3 }, svgDone);
      txt(svgDone, 1486, 935, 'I’m done:', 'font:800 22px system-ui,sans-serif;fill:#f1f3ff');
      txt(svgDone, 1486, 963, 'check level', 'font:800 22px system-ui,sans-serif;fill:#f1f3ff');
      svgDone.addEventListener('pointerdown', function (ev) { ev.preventDefault(); if (!st.busy && !st.pouring && st.phase === 'pour') checkPour(); });
    }
    /* magnified view of the marking end of the close-up stick, shown while reading */
    function buildInset() {
      var X0 = 880, Y0 = TY - 88, W = 382, H = 140, S = 1.9, IX = 850, IY = 500;
      inset = mk('g', { style: 'display:none;pointer-events:none' }, svg);
      mk('rect', { x: X0, y: Y0, width: W, height: H, rx: 8, fill: 'none', stroke: '#ffe14d', 'stroke-width': 3, 'stroke-dasharray': '10 7' }, inset);
      mk('line', { x1: X0, y1: Y0, x2: IX, y2: IY + H * S, stroke: '#ffe14d', 'stroke-width': 2, opacity: 0.7 }, inset);
      mk('line', { x1: X0 + W, y1: Y0, x2: IX + W * S, y2: IY + H * S, stroke: '#ffe14d', 'stroke-width': 2, opacity: 0.7 }, inset);
      var cp = mk('clipPath', { id: 'coInsetClip' }, inset); mk('rect', { x: IX, y: IY, width: W * S, height: H * S, rx: 18 }, cp);
      mk('rect', { x: IX, y: IY, width: W * S, height: H * S, rx: 18, fill: '#0e1018' }, inset);
      var g = mk('g', { 'clip-path': 'url(#coInsetClip)' }, inset);
      mk('use', { href: '#coTS', transform: 'translate(' + (IX - X0 * S) + ',' + (IY - Y0 * S) + ') scale(' + S + ')' }, g);
      mk('rect', { x: IX, y: IY, width: W * S, height: H * S, rx: 18, fill: 'none', stroke: '#ffe14d', 'stroke-width': 5 }, inset);
      mk('rect', { x: IX + 12, y: IY + 10, width: 118, height: 36, rx: 10, fill: '#ffe14d' }, inset);
      txt(inset, IX + 71, IY + 37, '🔍 ZOOM', 'font:900 22px system-ui,sans-serif;fill:#1b1a08');
    }

    /* ---------- pouring ---------- */
    function startPourPhase() {
      F.tone(300, 0.1, 0.12, 'triangle');
      pourPose(st.oilB, CAPS.oil.x, CAPS.oil.y);
      pourButtons();
      go('pour');
      say('<b>✓ Motor oil, in the oil filler.</b> Hold the Pour button (or hold the bottle) and watch the LEVEL gauge. In real life you add about half a quart, wait a minute, and check the dipstick again.', 'good');
    }
    function pourButtons() {
      act.innerHTML = '<button class="btn primary co-pour" id="copour">🫗 Hold to pour</button><button class="btn" id="costop">📏 I’m done: check the level</button>';
      var pb = box.querySelector('#copour');
      pb.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); startPour(); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (e) { pb.addEventListener(e, stopPour); });
      pb.addEventListener('keydown', function (ev) { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); startPour(); } });
      pb.addEventListener('keyup', stopPour);
      box.querySelector('#costop').onclick = function () { if (!st.busy && !st.pouring) checkPour(); };
      refreshGlow();
    }
    function startPour() {
      if (st.phase !== 'pour' || st.busy || st.pouring) return;
      st.pouring = true;
      var pb = box.querySelector('#copour'); if (pb) pb.classList.add('on'); st.pourRect.setAttribute('fill', '#ffc44d');
      st.stream = mk('line', { x1: CAPS.oil.x, y1: CAPS.oil.y - 34, x2: CAPS.oil.x, y2: CAPS.oil.y, stroke: '#c98a1c', 'stroke-width': 9, 'stroke-linecap': 'round', class: 'co-stream' }, fxL);
      var last = performance.now();
      (function tick(now) {
        if (!st.pouring) return;
        var dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
        st.L += 0.26 * dt; st.poured += 0.26 * dt; updateGauge();
        if (Math.random() < dt * 5) F.tone(rnd(90, 150), 0.09, 0.1, 'sine');
        if (st.L > 1.15) { stopPour(); return overfill(); }
        requestAnimationFrame(tick);
      })(last);
    }
    function stopPour() {
      if (!st.pouring) return;
      st.pouring = false; if (st.stream) { st.stream.remove(); st.stream = null; }
      var pb = box.querySelector('#copour'); if (pb) pb.classList.remove('on'); st.pourRect.setAttribute('fill', '#d29a2a');
    }
    function checkPour() {
      if (st.L < 0) return say('Still below ADD. Keep going, a little at a time.', '');
      if (st.L < 0.5) return say('It’s above ADD now, but still on the low side. Add a little more, close to FULL.', '');
      act.innerHTML = ''; homeBottle(st.oilB); shelf.style.display = 'none'; gauge.style.display = 'none';
      drawTrayStick('reading'); trayLbl.textContent = 'CLOSE-UP';
      go('cap');
      say('<b>✓ Good level.</b> You added about ' + qts(st.poured) + '. ' + (st.L > 1 ? 'Right at FULL: stop there.' : 'It’s between ADD and FULL.') + ' Now put the oil cap back on so oil can’t splash out and dirt can’t get in.', 'good');
    }

    /* ---------- disasters ---------- */
    function puff(x, y, color, n, spread, rise, size) {
      for (var i = 0; i < n; i++) {
        var c = mk('circle', { cx: x + rnd(-spread, spread) * 0.3, cy: y, r: rnd(size * 0.5, size), fill: color, opacity: 0 }, fxL);
        c.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { opacity: 0.85, offset: 0.2 }, { transform: 'translate(' + rnd(-spread, spread) + 'px,' + (-rnd(rise * 0.5, rise)) + 'px) scale(2.2)', opacity: 0 }], { duration: rnd(1200, 2200), delay: i * 60, easing: 'ease-out', fill: 'forwards' });
      }
    }
    function bubbles(x, y, color, n) {
      for (var i = 0; i < n; i++) {
        var c = mk('circle', { cx: x + rnd(-30, 30), cy: y + rnd(-10, 10), r: rnd(5, 14), fill: color, stroke: '#fff', 'stroke-width': 2, opacity: 0 }, fxL);
        c.animate([{ transform: 'translate(0,0)', opacity: 0 }, { opacity: 0.95, offset: 0.15 }, { transform: 'translate(' + rnd(-80, 80) + 'px,' + rnd(-160, -60) + 'px)', opacity: 0 }], { duration: rnd(700, 1400), delay: i * 45, fill: 'forwards' });
      }
    }
    function wrongFluid(b) {
      var o = CAPS.oil;
      st.busy = true; st.disasters++; st.mistakes++; showStats();
      pourPose(b, o.x, o.y);
      var s = mk('line', { x1: o.x, y1: o.y - 34, x2: o.x, y2: o.y, stroke: b.f.color, 'stroke-width': 9, 'stroke-linecap': 'round', class: 'co-stream' }, fxL);
      F.noise(0.6, 0.15, 900);
      setTimeout(function () {
        s.remove();
        var wrap = svg.closest('.simwrap'); wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake');
        bubbles(o.x, o.y, b.f.color, 26); setTimeout(function () { bubbles(o.x, o.y, '#e9d6a8', 18); }, 400);
        F.noise(1, 0.25, 4000); word(o.x, 300, b.f.word);
      }, 700);
      setTimeout(function () {
        fb.innerHTML = '<div class="msg bad boommsg">' + b.f.html + '</div>' + ui.sayBtn(strip(b.f.html), 'Read why');
        act.innerHTML = '<button class="btn primary" id="coagain">Try again</button>'; setStep('Tap Try again.');
        box.querySelector('#coagain').onclick = function () { fxL.innerHTML = ''; st.busy = false; homeBottle(b); act.innerHTML = ''; fb.innerHTML = ''; go('add'); };
        refreshGlow();
      }, 1800);
    }
    function overfill() {
      st.busy = true; st.disasters++; st.mistakes++; showStats();
      var wrap = svg.closest('.simwrap'); wrap.classList.add('rumble');
      bubbles(CAPS.oil.x, CAPS.oil.y, '#e9d6a8', 40);
      setTimeout(function () { bubbles(CAPS.oil.x, CAPS.oil.y, '#f3e6c6', 30); }, 600);
      puff(800, 700, '#7f8ea8', 16, 200, 380, 40);
      F.noise(2, 0.3, 1200); word(CAPS.oil.x, 300, 'FOAM!');
      var html = '<b>💥 Overfilled!</b> You poured past FULL. Too much oil gets whipped into foam by the spinning crankshaft. Foamy oil doesn’t protect the engine, and the extra pressure can push oil past seals and gaskets: leaks and blue smoke. <div class="rightans">Add a little at a time (about half a quart), wait a minute, and check again. Stop between ADD and FULL. If it’s overfilled, have the extra drained.</div>';
      setTimeout(function () {
        wrap.classList.remove('rumble');
        fb.innerHTML = '<div class="msg bad boommsg">' + html + '</div>' + ui.sayBtn(strip(html), 'Read why');
        act.innerHTML = '<button class="btn primary" id="coagain">Try again</button>'; setStep('Tap Try again.');
        box.querySelector('#coagain').onclick = function () { fxL.innerHTML = ''; st.busy = false; st.L = st.L0; st.poured = 0; updateGauge(); fb.innerHTML = ''; pourPose(st.oilB, CAPS.oil.x, CAPS.oil.y); pourButtons(); go('pour'); };
        refreshGlow();
      }, 1800);
    }

    /* ---------- end ---------- */
    function done() {
      stickG.style.display = '';
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:checkoil', pct); if (!st.mistakes) ui.confetti();
      var lvl = st.kind === 'low' ? 'It was low. You added about ' + qts(st.poured) + '.' : st.kind === 'ok' ? 'The level was OK.' : 'It was overfilled: the extra needs to be drained.';
      var next = { clean: 'The oil looked clean.', dark: 'The oil was dark (used oil). Check the sticker or the oil-life monitor to see when the next change is due.', milky: 'The oil was milky: coolant in the oil. Don’t drive it; see a mechanic.', gritty: 'The oil was gritty: change the oil and filter soon.' }[st.cond];
      var html = '<b>🎉 You checked the oil!</b> ' + lvl + ' ' + next + ' Mistakes: ' + st.mistakes + '.' +
        '<div class="rightans"><b>The order:</b> engine off, level ground, wait a few minutes (cold is best). Pull the dipstick, wipe it, push it all the way in, pull it again and read it. Between ADD and FULL is good; ADD to FULL is about 1 quart. To add oil: open the oil fill cap (oil-can symbol), pour motor oil a little at a time, screw the cap back on, then put the dipstick back in.</div>';
      say(html, 'good');
      act.innerHTML = '<button class="btn primary" id="coagain">Do it again</button>';
      box.querySelector('#coagain').onclick = reset;
      go('done');
    }

    reset();
  };
})();

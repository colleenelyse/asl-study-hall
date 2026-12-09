/* asl.cool/carcare: Check the oil simulator (2026-12-09).
   Scene: the hood photo (img/diagrams/hood.jpg). The engine oil dipstick is redrawn over the photo's yellow one so it can slide in its tube.
   Order: set up (engine off, level ground, wait a few minutes), pull the dipstick, wipe it with the rag, push it all the way in,
   pull it again, read the level and the oil's look, add oil at the oil fill cap if low (hold to pour, watch the gauge), cap on, dipstick in.
   Mistakes: wrong setup (rumble / tilt / heat), the red transmission dipstick, reading or re-inserting without wiping,
   wrong level or condition answers, oil in the wrong cap (steam, fizz, splat), overfilling (foam and smoke). */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'checkoil', unit: 'oil', icon: '🛢️', title: 'Check the oil', sub: 'Pull, wipe and read the dipstick. Add oil the right way.' });

  var CSS = '.co-tlbl{font:800 22px system-ui,sans-serif;fill:#aeb4d6;letter-spacing:2px}' +
    '.co-hint{font:600 30px system-ui,sans-serif;fill:#cfd3ea}' +
    '.co-mk{font:800 26px system-ui,sans-serif;fill:#fff}' +
    '.co-gl{font:800 18px system-ui,sans-serif;fill:#cfd3ea}' +
    '.co-grab{cursor:grab}.sim.dragging .co-grab{cursor:grabbing}' +
    '.co-tap{cursor:pointer}' +
    '.co-stream{stroke-dasharray:14 8;animation:costream .35s linear infinite}@keyframes costream{to{stroke-dashoffset:-22}}' +
    '.co-pour{touch-action:none;user-select:none;-webkit-user-select:none}.co-pour.on{background:#d29a2a;border-color:#d29a2a;color:#1b1203}' +
    '.co-qbtns{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}.co-q{font-weight:800;margin:6px 0 2px}' +
    '@media (prefers-reduced-motion:reduce){.co-stream{animation:none}}';
  function addCss() { if (document.getElementById('checkoil-style')) return; var s = document.createElement('style'); s.id = 'checkoil-style'; s.textContent = CSS; document.head.appendChild(s); }
  function strip(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/✗|✓|💥|🎉/g, '').replace(/\s+/g, ' ').trim(); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  CC.sims.checkoil = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addCss();
    var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* dipstick tube in the photo's 1600 x 1000 space */
    var M = { x: 1046, y: 318 }, DIR = { x: 0.15, y: -0.9887 }, T_IN = 30, T_OUT = 300, TILT = 8.6;
    /* close-up dipstick in the tray */
    var TY = 880, BLADE0 = 232, TIPX = 1250, FULLX = 1020, ADDX = 1180, QPX = 160;
    function lx(L) { return Math.max(BLADE0, ADDX - QPX * L); }
    var CAPS = {
      oil: { x: 975, y: 400 }, coolant: { x: 445, y: 222 }, radiator: { x: 808, y: 128 },
      brake: { x: 290, y: 655 }, steer: { x: 300, y: 455 }, washer: { x: 1392, y: 218 }
    };
    var RIGHT_CAP = '<div class="rightans">Oil goes in the <b>oil fill cap</b> on top of the engine. Look for the oil-can symbol.</div>';
    var WRONG_CAP = {
      coolant: { fx: 'steam', word: 'HISS!', html: '<b>✗ That’s the coolant reservoir.</b> Oil in the cooling system turns the coolant into sludge and clogs the radiator, so the engine overheats. The whole system would need a flush.' + RIGHT_CAP },
      radiator: { fx: 'steam', word: 'HISS!', html: '<b>✗ That’s the radiator cap.</b> Never open a radiator cap on a warm engine: hot coolant can spray out and burn you. And oil in the radiator clogs it, so the engine overheats.' + RIGHT_CAP },
      brake: { fx: 'brake', word: 'NO BRAKES!', html: '<b>✗ That’s the brake fluid.</b> Motor oil makes the rubber seals in the brakes swell and fail. The brakes could stop working. The whole brake system would need to be flushed and repaired.' + RIGHT_CAP },
      steer: { fx: 'fizz', word: 'GLUG!', html: '<b>✗ That’s the power steering fluid.</b> The wrong fluid can wreck the steering pump and its seals, and the steering gets hard to turn.' + RIGHT_CAP },
      washer: { fx: 'splat', word: 'SPLAT!', html: '<b>✗ That’s the windshield washer fluid.</b> Oil would smear across the windshield and clog the spray nozzles, so you can’t see out.' + RIGHT_CAP }
    };
    var COND = {
      clean: { fill: '#d6a032', op: 0.62, btn: 'Clean: amber (honey colored) and see-through',
        ok: '<b>✓ Clean oil.</b> Fresh oil is amber, like honey, and you can see the metal through it. Nothing to fix: just keep the level between ADD and FULL.',
        no: 'Clean oil is amber and see-through, like honey. Look again: can you see the metal through this oil?' },
      dark: { fill: '#1d140c', op: 0.96, btn: 'Dark brown or black: due for an oil change',
        ok: '<b>✓ Dark, old oil.</b> Oil gets dark as it picks up dirt and wears out. It’s time for an oil change. Check the oil change sticker on the windshield for the date or mileage.',
        no: 'Dark brown or black oil is old oil. Look again at the color.' },
      milky: { fill: '#cdb48c', op: 0.97, btn: 'Milky or foamy (like a milkshake): coolant in the oil',
        ok: '<b>✓ Milky oil: this is serious.</b> Light brown, foamy oil, like a chocolate milkshake, means coolant is leaking into the oil, often from a bad head gasket. Don’t drive it. Get it to a mechanic.',
        no: 'Milky oil looks light tan and foamy, like a chocolate milkshake. Look again at the color and the bubbles.' },
      gritty: { fill: '#6b4a22', op: 0.9, btn: 'Gritty: dirt or metal bits in it',
        ok: '<b>✓ Gritty oil.</b> Specks of dirt or metal grind away at the engine like sandpaper. Change the oil and filter soon, and have a mechanic find out why (a bad air filter is a common cause).',
        no: 'Gritty oil has specks of dirt or metal in it. Look again: do you see specks?' }
    };
    var SETUP = [
      { q: 'First: is the engine running or off?', good: 'Engine OFF', bad: 'Leave it running', fx: 'run',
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
      pull1: 'Find the engine oil dipstick and drag it up and out of its tube.',
      wipe: 'Wipe the dipstick clean. Drag the rag along the whole stick.',
      insert1: 'Put the dipstick back. Drag it to its tube.',
      push1: 'Push the dipstick ALL the way back in.',
      pull2: 'Now pull it out again. This time you get a true reading.',
      readLevel: 'Read the dipstick. Where is the oil line?',
      readCond: 'Now look at the oil itself. What does it look like?',
      add: 'Add oil. Drag the quart bottle to the right cap.',
      pour: 'Hold to pour, a little at a time. Stop between ADD and FULL, close to FULL.',
      cap: 'Put the oil cap back on. Tap the cap.',
      insert2: 'Put the dipstick back. Drag it to its tube.',
      push2: 'Push it all the way in.',
      done: 'Done!'
    };

    var st, svg, scene, fxL, tray, stickG, trayStick, trayHint, rag, bottle, gauge, capOpen, capDisc, mouthRing, capRings = {}, carry = null;

    box.innerHTML = '<div class="simbar"><div class="simstep" id="costep"></div><div class="simstats" id="costats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="cosvg" viewBox="0 0 1600 1000" aria-label="An engine under the hood, with the oil dipstick, caps, and a close-up tray"></svg></div>' +
      '<div id="cofb" class="simfb"></div><div class="actions" id="coact"></div>';
    svg = box.querySelector('#cosvg');
    var stepEl = box.querySelector('#costep'), fb = box.querySelector('#cofb'), act = box.querySelector('#coact'), stats = box.querySelector('#costats');

    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function draggable(el, h) {
      var on = false;
      el.addEventListener('pointerdown', function (ev) {
        if (st.busy) return;
        var p = toSvg(ev); if (h.down(p) === false) return;
        ev.preventDefault(); F.audio(); on = true;
        try { el.setPointerCapture(ev.pointerId); } catch (e) {}
        svg.classList.add('dragging');
      });
      el.addEventListener('pointermove', function (ev) { if (on && h.move) h.move(toSvg(ev)); });
      function up(ev) { if (!on) return; on = false; svg.classList.remove('dragging'); if (h.up) h.up(toSvg(ev)); }
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    }
    function say(html, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(strip(html), 'Read'); }
    function bad(html) { st.mistakes++; showStats(); say(html, 'bad'); }
    function showStats() { stats.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span><span>💥 Disasters: ' + st.disasters + '</span>'; }
    function setStep(text) { stepEl.innerHTML = '<b>' + ui.esc(text) + '</b> ' + ui.sayBtn(text); showStats(); }
    function go(phase) {
      st.phase = phase;
      if (STEP[phase]) setStep(STEP[phase]);
      mouthRing.style.display = (phase === 'insert1' || phase === 'insert2' || phase === 'wipe') ? '' : 'none';
    }

    /* ---------- build the scene ---------- */
    function reset() {
      ui.stopTalk();
      var keep = st ? st.disasters : 0;
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="coMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".45" stop-color="#b9bec6"/><stop offset="1" stop-color="#7d838d"/></linearGradient>';
      var lev = Math.random(), cr = Math.random();
      var cond = cr < 0.3 ? 'clean' : cr < 0.6 ? 'dark' : cr < 0.8 ? 'milky' : 'gritty';
      var kind = lev < 0.45 ? 'low' : lev < 0.8 ? 'ok' : 'over';
      if (cond === 'milky' && kind === 'low') kind = Math.random() < 0.5 ? 'ok' : 'over'; /* coolant in the oil makes the level go UP, not down */
      var L = kind === 'low' ? rnd(-0.4, -0.12) : kind === 'ok' ? rnd(0.3, 0.9) : rnd(1.35, 1.6);
      st = { phase: 'setup', setup: 0, mistakes: 0, disasters: keep, t: T_IN, kind: kind, cond: cond, L: L, L0: L, poured: 0, busy: false, opened: false, smears: [], specks: [] };
      for (var i = 0; i < 26; i++) st.specks.push([rnd(0, 1), rnd(-8, 8), rnd(1.4, 3.2)]);

      scene = mk('g', {}, svg);
      scene.style.transformOrigin = '800px 600px';
      mk('image', { href: 'img/diagrams/hood.jpg', width: 1600, height: 1000 }, scene);
      /* cover the photo's own dipstick so ours can move */
      mk('rect', { x: 1018, y: 262, width: 66, height: 106, rx: 20, fill: '#1e1e21' }, scene);
      mk('line', { x1: 1040, y1: 378, x2: M.x, y2: M.y, stroke: '#2a2a2e', 'stroke-width': 20, 'stroke-linecap': 'round' }, scene);
      mk('line', { x1: 1036, y1: 376, x2: M.x - 4, y2: M.y + 2, stroke: '#5b5d64', 'stroke-width': 4, 'stroke-linecap': 'round' }, scene);
      mk('ellipse', { cx: M.x, cy: M.y, rx: 13, ry: 6, fill: '#0b0b0c', stroke: '#8a8c93', 'stroke-width': 3 }, scene);
      /* oil cap: drawn copy that comes off */
      capOpen = mk('g', { style: 'display:none' }, scene);
      mk('circle', { cx: CAPS.oil.x, cy: CAPS.oil.y, r: 44, fill: '#2c2c30' }, capOpen);
      mk('circle', { cx: CAPS.oil.x, cy: CAPS.oil.y, r: 27, fill: '#060606', stroke: '#777', 'stroke-width': 4 }, capOpen);
      capDisc = mk('g', { class: 'co-tap', style: 'display:none' }, scene);
      mk('circle', { cx: 0, cy: 0, r: 46, fill: '#151517', stroke: '#3a3a3f', 'stroke-width': 5 }, capDisc);
      mk('circle', { cx: 0, cy: 0, r: 32, fill: 'none', stroke: '#2b2b30', 'stroke-width': 3 }, capDisc);
      var ct = mk('text', { x: 0, y: 9, 'text-anchor': 'middle', style: 'font:900 24px system-ui,sans-serif;fill:#f2c418' }, capDisc); ct.textContent = 'OIL';
      capDisc.addEventListener('pointerdown', function (ev) { ev.preventDefault(); if (!st.busy && st.phase === 'cap') closeCap(); });

      /* the red transmission dipstick in the photo (a trap) */
      var trans = mk('circle', { cx: 1110, cy: 588, r: 46, fill: '#fff', 'fill-opacity': 0, class: 'co-tap' }, scene);
      trans.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
        if (st.busy || (st.phase !== 'pull1' && st.phase !== 'pull2')) return;
        bad('<b>✗ That’s the transmission dipstick</b> (on many cars it has a red handle), not the engine oil. <div class="rightans">The engine oil dipstick usually has a bright yellow or orange loop handle, near the oil fill cap with the oil-can symbol.</div>');
      });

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
        up: function () {
          if (st.phase === 'push1' || st.phase === 'push2') {
            if (st.t <= T_IN + 4) { st.t = T_IN; drawTubeStick(); seated(); }
            else say('Keep pushing: <b>all</b> the way in, until the handle sits on the tube. If it isn’t all the way in, the stick reads too low.', '');
          }
        }
      });
      mouthRing = mk('circle', { cx: M.x, cy: M.y + 10, r: 70, class: 'tring', style: 'display:none' }, scene);
      Object.keys(CAPS).forEach(function (k) { capRings[k] = mk('circle', { cx: CAPS[k].x, cy: CAPS[k].y, r: 58, class: 'tring', style: 'display:none' }, scene); });
      fxL = mk('g', {}, scene);

      /* tray (close-up) */
      tray = mk('g', {}, svg);
      mk('rect', { x: 16, y: 788, width: 1568, height: 200, rx: 22, fill: 'rgba(14,16,28,.92)', stroke: '#3a3f5c', 'stroke-width': 3 }, tray);
      var tl = mk('text', { x: 40, y: 820, class: 'co-tlbl' }, tray); tl.textContent = 'CLOSE-UP';
      trayHint = mk('text', { x: 800, y: 895, 'text-anchor': 'middle', class: 'co-hint' }, tray); trayHint.textContent = 'The dipstick shows up here when you pull it out.';
      trayStick = mk('g', { class: 'co-grab', style: 'display:none' }, tray);
      draggable(trayStick, {
        down: function (p) {
          if (['wipe', 'insert1', 'insert2', 'readLevel', 'readCond', 'add'].indexOf(st.phase) < 0) return false;
          if (st.phase !== 'wipe' && st.phase !== 'insert1' && st.phase !== 'insert2') { say('Finish this step first. Then the dipstick goes back in.', ''); return false; }
          trayStick.style.opacity = 0.25; carry = mk('g', { style: 'pointer-events:none' }, svg); stickShape(carry, 250, st.phase === 'wipe' ? 120 : 0, true); moveCarry(p); mouthRing.style.display = '';
        },
        move: function (p) { moveCarry(p); mouthRing.classList.toggle('near', nearMouth(p)); },
        up: function (p) {
          var ok = nearMouth(p); carry.remove(); carry = null; trayStick.style.opacity = 1; mouthRing.classList.remove('near');
          if (!ok) return;
          if (st.phase === 'wipe') return bad('<b>✗ Wipe it first.</b> The stick is still smeared with oil from pulling it out. Old smears would mix with the new reading. <div class="rightans">Drag the rag along the whole stick, then put it back in.</div>');
          trayStick.style.display = 'none'; trayHint.style.display = ''; st.t = T_OUT; stickG.style.display = ''; drawTubeStick(); F.tone(300, 0.08, 0.15, 'triangle');
          go(st.phase === 'insert1' ? 'push1' : 'push2');
          say('<b>✓ It’s in the tube.</b> Now push it down all the way.', 'good');
        }
      });
      rag = mk('g', { class: 'co-grab', style: 'display:none' }, tray);
      var rb = mk('g', {}, rag);
      mk('path', { d: 'M -58,-34 C -30,-48 20,-44 56,-36 C 64,-8 60,18 54,38 C 20,46 -24,44 -56,36 C -64,10 -62,-12 -58,-34 Z', fill: '#e9edf3', stroke: '#b9c2cf', 'stroke-width': 3 }, rb);
      mk('path', { d: 'M -40,-20 C -10,-8 10,-26 40,-14 M -44,8 C -14,20 16,2 44,14 M -30,30 C -6,22 20,34 38,28', fill: 'none', stroke: '#c6cedb', 'stroke-width': 3 }, rb);
      st.ragDirt = mk('g', {}, rag);
      st.ragPos = { x: 1450, y: 880 }; placeRag(st.ragPos.x, st.ragPos.y);
      draggable(rag, {
        down: function (p) { if (st.phase !== 'wipe') return false; st.rg = [p.x - st.ragPos.x, p.y - st.ragPos.y]; },
        move: function (p) { placeRag(p.x - st.rg[0], p.y - st.rg[1]); wipeAt(st.ragPos.x, st.ragPos.y); },
        up: function () { if (st.phase === 'wipe') { if (st.smears.every(function (s) { return s.gone; })) wiped(); else homeRag(); } }
      });
      gauge = mk('g', { style: 'display:none' }, tray);
      bottle = mk('g', { class: 'co-grab', style: 'display:none' }, tray);
      drawBottle(); drawGauge();
      draggable(bottle, {
        down: function (p) {
          if (st.phase === 'pour') { startPour(); st.holdBottle = true; return; }
          if (st.phase !== 'add') return false;
          st.bg = [p.x - st.bpos.x, p.y - st.bpos.y]; svg.appendChild(bottle); Object.keys(capRings).forEach(function (k) { capRings[k].style.display = ''; });
        },
        move: function (p) {
          if (st.phase !== 'add') return;
          placeBottle(p.x - st.bg[0], p.y - st.bg[1]);
          var n = nearCap(p); Object.keys(capRings).forEach(function (k) { capRings[k].classList.toggle('near', k === n); });
        },
        up: function (p) {
          if (st.holdBottle) { st.holdBottle = false; stopPour(); return; }
          if (st.phase !== 'add') return;
          Object.keys(capRings).forEach(function (k) { capRings[k].style.display = 'none'; capRings[k].classList.remove('near'); });
          var n = nearCap(p);
          if (!n) return homeBottle();
          if (n === 'oil') return openAndPour();
          wrongCap(n);
        }
      });

      fb.innerHTML = ''; act.innerHTML = '';
      setupQ();
    }

    /* ---------- dipstick drawing ---------- */
    function stickShape(g, len, oily, loose) {
      mk('line', { x1: 0, y1: 0, x2: 0, y2: len, stroke: '#c5c9cf', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
      if (oily > 0) mk('line', { x1: 0, y1: Math.max(0, len - oily), x2: 0, y2: len, stroke: COND[st.cond].fill, 'stroke-width': 10, 'stroke-linecap': 'round', opacity: 0.9 }, g);
      mk('rect', { x: -6, y: -10, width: 12, height: 14, rx: 3, fill: '#e8b80f' }, g);
      mk('ellipse', { cx: 0, cy: -30, rx: 23, ry: 18, fill: 'none', stroke: '#f5c518', 'stroke-width': 10 }, g);
      mk('ellipse', { cx: 0, cy: -30, rx: 23, ry: 18, fill: 'none', stroke: '#fff3a8', 'stroke-width': 2, opacity: 0.6 }, g);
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

    function drawTrayStick(mode) {
      trayStick.innerHTML = ''; st.smears = []; trayStick.style.display = ''; trayHint.style.display = 'none';
      mk('rect', { x: 90, y: 815, width: 1180, height: 130, fill: '#fff', 'fill-opacity': 0 }, trayStick);
      mk('ellipse', { cx: 160, cy: TY, rx: 54, ry: 36, fill: 'none', stroke: '#f5c518', 'stroke-width': 16 }, trayStick);
      mk('rect', { x: 206, y: TY - 12, width: 34, height: 24, rx: 6, fill: '#e8b80f' }, trayStick);
      mk('rect', { x: BLADE0, y: TY - 9, width: TIPX - BLADE0, height: 18, rx: 9, fill: 'url(#coMetal)' }, trayStick);
      for (var x = FULLX; x < ADDX; x += 16) {
        mk('line', { x1: x, y1: TY - 9, x2: x + 16, y2: TY + 9, stroke: '#7b808a', 'stroke-width': 2 }, trayStick);
        mk('line', { x1: x + 16, y1: TY - 9, x2: x, y2: TY + 9, stroke: '#7b808a', 'stroke-width': 2 }, trayStick);
      }
      [FULLX, ADDX].forEach(function (mx) { mk('circle', { cx: mx, cy: TY, r: 5, fill: '#2b2d33' }, trayStick); mk('line', { x1: mx, y1: TY - 22, x2: mx, y2: TY - 10, stroke: '#fff', 'stroke-width': 3 }, trayStick); });
      var f = mk('text', { x: FULLX, y: TY - 30, 'text-anchor': 'middle', class: 'co-mk' }, trayStick); f.textContent = 'FULL';
      var a = mk('text', { x: ADDX, y: TY - 30, 'text-anchor': 'middle', class: 'co-mk' }, trayStick); a.textContent = 'ADD';
      var c = COND[st.cond];
      if (mode === 'smeared') {
        for (var i = 0; i < 16; i++) {
          var sx = 270 + i * 62 + rnd(-14, 14);
          var e = mk('ellipse', { cx: sx, cy: TY + rnd(-4, 4), rx: rnd(16, 42), ry: rnd(7, 12), fill: c.fill, opacity: Math.max(0.55, c.op - 0.1) }, trayStick);
          st.smears.push({ x: sx, el: e, gone: false });
        }
      } else if (mode === 'reading') {
        var x0 = lx(st.L);
        var path = 'M ' + x0 + ',' + (TY - 12) + ' C ' + (x0 - 10) + ',' + (TY - 4) + ' ' + (x0 + 8) + ',' + (TY + 4) + ' ' + (x0 - 4) + ',' + (TY + 12) + ' L ' + (TIPX + 4) + ',' + (TY + 12) + ' L ' + (TIPX + 4) + ',' + (TY - 12) + ' Z';
        mk('path', { d: path, fill: c.fill, opacity: c.op }, trayStick);
        if (st.cond === 'clean') mk('line', { x1: x0 + 6, y1: TY - 6, x2: TIPX - 6, y2: TY - 6, stroke: '#fff2c4', 'stroke-width': 3, opacity: 0.5 }, trayStick);
        if (st.cond === 'milky') for (var b = 0; b < 22; b++) mk('circle', { cx: rnd(x0 + 6, TIPX), cy: TY + rnd(-8, 8), r: rnd(2, 5), fill: '#fff8ea', stroke: '#b59a70', 'stroke-width': 1, opacity: 0.9 }, trayStick);
        if (st.cond === 'gritty') st.specks.forEach(function (s) { mk('circle', { cx: x0 + 4 + s[0] * (TIPX - x0 - 4), cy: TY + s[1], r: s[2], fill: s[2] > 2.4 ? '#c9c9c9' : '#0c0a08' }, trayStick); });
      }
    }

    /* ---------- setup ---------- */
    function setupQ() {
      var s = SETUP[st.setup];
      setStep(s.q);
      var opts = shuffle([[s.good, 1], [s.bad, 0]]);
      act.innerHTML = opts.map(function (o, i) { return '<button class="btn" data-ok="' + o[1] + '" id="cos' + i + '">' + ui.esc(o[0]) + '</button>'; }).join('');
      opts.forEach(function (o, i) {
        box.querySelector('#cos' + i).onclick = function () {
          if (st.busy) return;
          if (o[1]) {
            F.tone(880, 0.12, 0.12); say(s.okmsg, 'good'); st.setup++;
            if (st.setup >= SETUP.length) { act.innerHTML = ''; go('pull1'); say(s.okmsg + ' Now open the hood and find the engine oil dipstick.', 'good'); }
            else setupQ();
          } else { setupFx(s.fx); bad(s.why + ' <div class="rightans">' + s.right + '</div>'); }
        };
      });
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
        go('wipe'); mouthRing.style.display = 'none';
        rag.style.display = '';
        say('<b>✓ Out!</b> See how oil is smeared all over the stick? Oil splashes up the tube while the engine runs, so this first look isn’t a true reading.', 'good');
        act.innerHTML = '<button class="btn" id="coread">📏 Read it now</button>';
        box.querySelector('#coread').onclick = function () {
          if (st.busy || st.phase !== 'wipe') return;
          bad('<b>✗ Not yet: that’s a false reading.</b> Oil splashes up the tube and smears the stick, so the oil line can look higher (or lower) than it really is. <div class="rightans">Wipe it clean, push it all the way back in, pull it out again, and then read it.</div>');
        };
      } else {
        go('readLevel'); askLevel();
        say('<b>✓ Now this is a true reading.</b> Look where the oil stops on the stick, and look at the oil itself.', 'good');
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
    }
    function pickLevel(k) {
      var where = st.kind === 'low' ? 'The oil stops <b>below the ADD mark</b>.' : st.kind === 'ok' ? 'The oil stops <b>between ADD and FULL</b> (in the crosshatch).' : 'The oil goes <b>above the FULL mark</b>.';
      if (k !== st.kind) {
        var tip = { low: 'Low means the oil line is below ADD.', ok: 'OK means the oil line is between ADD and FULL.', over: 'Overfilled means the oil line is above FULL.' }[k];
        return bad('<b>✗ Look again.</b> ' + tip + ' Find where the oil stops on the stick, then compare it to the ADD and FULL marks.');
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
    }
    function pickCond(k) {
      if (k !== st.cond) return bad('<b>✗ Not quite.</b> ' + COND[k].no);
      st.condOk = true;
      act.innerHTML = '';
      if (st.kind === 'low') {
        say(COND[k].ok + (k !== 'clean' ? ' For today, top it off so the engine is safe to drive to the shop.' : '') + ' Now add oil.', 'good');
        go('add'); bottle.style.display = ''; homeBottle(); gauge.style.display = ''; drawGauge();
        act.innerHTML = '<span class="small">Tip: the ADD to FULL space on the dipstick is about 1 quart.</span>';
      } else {
        say(COND[k].ok + ' Now put the dipstick back.', 'good');
        go('insert2');
      }
    }

    /* ---------- adding oil ---------- */
    function drawBottle() {
      bottle.innerHTML = '';
      mk('rect', { x: -60, y: -170, width: 120, height: 180, fill: '#fff', 'fill-opacity': 0 }, bottle);
      mk('path', { d: 'M -34,0 L -34,-92 C -34,-108 -22,-112 -12,-116 L -12,-130 L 12,-130 L 12,-116 C 22,-112 34,-108 34,-92 L 34,0 Z', fill: '#24415f', stroke: '#0f1d2c', 'stroke-width': 3 }, bottle);
      mk('rect', { x: -14, y: -146, width: 28, height: 18, rx: 4, fill: '#e8b80f' }, bottle);
      mk('rect', { x: -28, y: -78, width: 56, height: 58, rx: 6, fill: '#f2f2f2' }, bottle);
      var t1 = mk('text', { x: 0, y: -56, 'text-anchor': 'middle', style: 'font:900 14px system-ui,sans-serif;fill:#24415f' }, bottle); t1.textContent = 'MOTOR';
      var t2 = mk('text', { x: 0, y: -40, 'text-anchor': 'middle', style: 'font:900 14px system-ui,sans-serif;fill:#24415f' }, bottle); t2.textContent = 'OIL';
      var t3 = mk('text', { x: 0, y: -25, 'text-anchor': 'middle', style: 'font:800 12px system-ui,sans-serif;fill:#c0392b' }, bottle); t3.textContent = '1 QT';
    }
    function placeBottle(x, y) { st.bpos = { x: x, y: y }; bottle.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
    function homeBottle() { tray.appendChild(bottle); placeBottle(1500, 965); }
    function nearCap(p) { var best = null, bd = 100; Object.keys(CAPS).forEach(function (k) { var d = Math.hypot(CAPS[k].x - p.x, CAPS[k].y - p.y); if (d < bd) { bd = d; best = k; } }); return best; }
    function pourPose(x, y) { svg.appendChild(bottle); bottle.setAttribute('transform', 'translate(' + x + ',' + (y - 34) + ') rotate(135) translate(0,146)'); }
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
    function openAndPour() {
      F.tone(240, 0.1, 0.15, 'square');
      if (!st.opened) {
        st.opened = true; capOpen.style.display = ''; capDisc.style.display = '';
        capDisc.setAttribute('transform', 'translate(' + CAPS.oil.x + ',' + CAPS.oil.y + ')');
        capDisc.animate([{ transform: 'translate(' + CAPS.oil.x + 'px,' + CAPS.oil.y + 'px)' }, { transform: 'translate(1080px,470px)' }], { duration: 400, fill: 'forwards' });
        setTimeout(function () { capDisc.getAnimations().forEach(function (a) { a.cancel(); }); capDisc.setAttribute('transform', 'translate(1080,470)'); }, 420);
      }
      pourPose(CAPS.oil.x, CAPS.oil.y);
      st.phase = 'pour'; setStep(STEP.pour);
      say('<b>✓ Right cap: the oil fill cap</b> (oil-can symbol). Hold to pour. In real life you add about half a quart, wait a minute, and check the dipstick again.', 'good');
      pourButtons();
    }
    function pourButtons() {
      act.innerHTML = '<button class="btn primary co-pour" id="copour">Hold to pour</button><button class="btn" id="costop">✓ I’m done: check the level</button>';
      var pb = box.querySelector('#copour');
      pb.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); startPour(); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (e) { pb.addEventListener(e, stopPour); });
      pb.addEventListener('keydown', function (ev) { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); startPour(); } });
      pb.addEventListener('keyup', stopPour);
      box.querySelector('#costop').onclick = function () { if (!st.busy && !st.pouring) checkPour(); };
    }
    function startPour() {
      if (st.phase !== 'pour' || st.busy || st.pouring) return;
      st.pouring = true;
      var pb = box.querySelector('#copour'); if (pb) pb.classList.add('on');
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
      var pb = box.querySelector('#copour'); if (pb) pb.classList.remove('on');
    }
    function checkPour() {
      if (st.L < 0) return say('Still below ADD. Keep going, a little at a time.', '');
      if (st.L < 0.5) return say('It’s above ADD now, but still on the low side. Add a little more, close to FULL.', '');
      act.innerHTML = ''; homeBottle(); bottle.style.display = 'none'; gauge.style.display = 'none';
      drawTrayStick('reading');
      go('cap');
      say('<b>✓ Good level.</b> You added about ' + qts(st.poured) + '. ' + (st.L > 1 ? 'Right at FULL: stop there.' : 'It’s between ADD and FULL.') + ' Now put the cap back on so dirt can’t get in.', 'good');
    }
    function closeCap() {
      sfx.click();
      capDisc.setAttribute('transform', 'translate(' + CAPS.oil.x + ',' + CAPS.oil.y + ')');
      setTimeout(function () { capDisc.style.display = 'none'; capOpen.style.display = 'none'; }, 250);
      st.opened = false; go('insert2');
      say('<b>✓ Cap on, snug.</b> Now put the dipstick back in.', 'good');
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
    function wrongCap(k) {
      var w = WRONG_CAP[k], c = CAPS[k];
      st.busy = true; st.disasters++; st.mistakes++; showStats();
      pourPose(c.x, c.y);
      var s = mk('line', { x1: c.x, y1: c.y - 34, x2: c.x, y2: c.y, stroke: '#c98a1c', 'stroke-width': 9, 'stroke-linecap': 'round', class: 'co-stream' }, fxL);
      setTimeout(function () {
        s.remove();
        var wrap = svg.closest('.simwrap'); wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake');
        if (w.fx === 'steam') { puff(c.x, c.y, '#f4f6f8', 18, 160, 320, 34); F.noise(1.6, 0.35, 3500); }
        if (w.fx === 'brake') {
          bubbles(c.x, c.y, '#c98a1c', 24);
          var r = mk('circle', { cx: c.x, cy: c.y, r: 70, fill: 'none', stroke: '#ff3b3b', 'stroke-width': 10 }, fxL);
          r.animate([{ opacity: 1, r: 60 }, { opacity: 0.2, r: 110 }], { duration: 500, iterations: RM ? 1 : 4, direction: 'alternate' });
          F.tone(520, 0.3, 0.2, 'square'); setTimeout(function () { F.tone(520, 0.3, 0.2, 'square'); }, 450);
        }
        if (w.fx === 'fizz') { bubbles(c.x, c.y, '#c98a1c', 26); F.noise(1, 0.25, 5000); }
        if (w.fx === 'splat') { for (var i = 0; i < 9; i++) mk('ellipse', { cx: c.x + rnd(-90, 90), cy: c.y + rnd(-60, 60), rx: rnd(14, 40), ry: rnd(8, 22), fill: '#5a3a12', opacity: 0.85 }, fxL); F.noise(0.4, 0.4, 900); }
        word(c.x < 300 ? 330 : c.x > 1300 ? 1270 : c.x, Math.max(150, c.y - 60), w.word);
      }, 650);
      setTimeout(function () {
        fb.innerHTML = '<div class="msg bad boommsg">' + w.html + '</div>' + ui.sayBtn(strip(w.html), 'Read why');
        act.innerHTML = '<button class="btn primary" id="coagain">Try again</button>';
        box.querySelector('#coagain').onclick = function () { fxL.innerHTML = ''; st.busy = false; homeBottle(); act.innerHTML = ''; setStep(STEP.add); fb.innerHTML = ''; };
      }, 1700);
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
        act.innerHTML = '<button class="btn primary" id="coagain">Try again</button>';
        box.querySelector('#coagain').onclick = function () { fxL.innerHTML = ''; st.busy = false; st.L = st.L0; st.poured = 0; updateGauge(); fb.innerHTML = ''; setStep(STEP.pour); pourButtons(); pourPose(CAPS.oil.x, CAPS.oil.y); };
      }, 1800);
    }

    /* ---------- end ---------- */
    function done() {
      st.phase = 'done'; setStep('Done!'); stickG.style.display = '';
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:checkoil', pct); if (!st.mistakes) ui.confetti();
      var lvl = st.kind === 'low' ? 'It was low. You added about ' + qts(st.poured) + '.' : st.kind === 'ok' ? 'The level was OK.' : 'It was overfilled: the extra needs to be drained.';
      var next = { clean: 'The oil looked clean.', dark: 'The oil was dark: time for an oil change.', milky: 'The oil was milky: coolant in the oil. Don’t drive it; see a mechanic.', gritty: 'The oil was gritty: change the oil and filter soon.' }[st.cond];
      var html = '<b>🎉 You checked the oil!</b> ' + lvl + ' ' + next + ' Mistakes: ' + st.mistakes + '.' +
        '<div class="rightans"><b>The order:</b> engine off, level ground, wait a few minutes (cold is best). Pull the dipstick, wipe it, push it all the way in, pull it again and read it. Between ADD and FULL is good; ADD to FULL is about 1 quart. Add oil at the oil fill cap, a little at a time. Cap on, dipstick in.</div>';
      say(html, 'good');
      act.innerHTML = '<button class="btn primary" id="coagain">Do it again</button>';
      box.querySelector('#coagain').onclick = reset;
    }

    reset();
  };
})();

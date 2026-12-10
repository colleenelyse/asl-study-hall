/* asl.cool/carcare: portable jump starter (jump pack) simulator, 2026-12-09.
   Her batch 13 pack picture (img/sim/jump-pack.png) sits where the good battery was in the jumper-cable photo.
   Teaches: pack OFF while clamping, red on +, black on the engine ground, THEN pack on, wait for READY, start the car,
   pack OFF, black off first, then red. Backwards clamps show the pack's ERROR light (reverse-polarity protection), not a blast. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'jumppack', unit: 'road', icon: '🔌', title: 'Jump pack (portable starter)', sub: 'Use a portable jump starter. Watch its lights.' });

(function () {
  CC.sims.jumppack = function (box, ui) {
    var F = CC.simFx, mk = F.mk, sfx = F.sfx;
    var T = {
      deadpos: { x: 120, y: 172 }, deadneg: { x: 470, y: 192 }, ground: { x: 1325, y: 316 }
    };
    var NAME = { deadpos: 'the battery’s + post', deadneg: 'the battery’s − post', ground: 'bare metal on the engine' };
    var HOME = { red: [520, 860], black: [1030, 860] };
    var JAW = { red: [0.14, 0.93], black: [0.86, 0.93] }, CW = 150;
    var CABLE_IN = { red: [0.62, 0.02], black: [0.38, 0.02] };
    var OUT = { red: [760, 506], black: [880, 506] };
    var PACK = { x: 580, y: 180, w: 500 }; PACK.h = PACK.w * 390 / 640;
    var s2 = PACK.w / 1280;
    var SCR = { x: PACK.x + 325 * s2, y: PACK.y + 200 * s2, w: 545 * s2, h: 245 * s2 };
    var PWR = { x: PACK.x + 960 * s2, y: PACK.y + 328 * s2, r: 72 * s2 };
    var LED = { red: [PACK.x + 718 * s2, PACK.y + 580 * s2], green: [PACK.x + 815 * s2, PACK.y + 580 * s2] };
    var st;

    box.innerHTML = '<div class="simbar"><div class="simstep" id="pstep"></div><div class="simstats" id="pstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="psvg" viewBox="0 0 1600 1000" aria-label="A dead car battery, a portable jump starter and the engine"></svg></div>' +
      '<div id="pfb" class="simfb"></div><div class="actions" id="pact"></div><div id="pcab"></div>';
    var svg = document.getElementById('psvg'), stepEl = document.getElementById('pstep'), fb = document.getElementById('pfb'), act = document.getElementById('pact'), stats = document.getElementById('pstats');

    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read'); }
    function showStats() { stats.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span>'; }
    var STEPS = {
      prep: 'Get ready: tap the three safe things to do first.',
      red: 'Pack is OFF. Drag the RED clamp to the battery’s + (positive) post.',
      black: 'Drag the BLACK clamp to bare metal on the engine (the ground point).',
      power: 'Both clamps are on. Press the pack’s power button.',
      start: 'The pack says READY. Get in the car and press START.',
      off: 'The car is running. Turn the pack OFF before you touch the clamps.',
      remove: 'Take the clamps off: tap the clamp that comes off first.',
      done: 'Done!'
    };
    /* the yellow bar: one short thing to do now, and glow what to touch */
    var BAR = {
      prep: 'Tap the 3 SAFE things to do, below the picture.',
      red: 'Drag the RED clamp to the battery’s + post.',
      black: 'Drag the BLACK clamp to bare metal on the engine.',
      power: 'Tap the jump pack’s power button.',
      start: 'Tap Get in the car, below the picture.',
      off: 'Tap the pack’s power button to turn it OFF.',
      remove: 'Tap the clamp that comes off first.',
      done: 'Read your results, or tap Do it again.'
    };
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    function setBar(m) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); }
    function step(k) { st.phase = k; refresh(); showStats(); }
    function refresh() {
      var k = st.phase, m = BAR[k], g = [], $ = function (id) { return document.getElementById(id); };
      if (k === 'prep') g = [].slice.call(act.querySelectorAll('.jprepbtn:not([disabled])'));
      else if (st.sel) { m = 'Now tap the spot where that clamp goes.'; g = Object.keys(T).filter(function (t) { return !taken(t); }).map(function (t) { return T[t].ring; }); }
      else if (k === 'red' || k === 'black') g = [st.clamps[k].g];
      else if (k === 'power' || k === 'off') g = [st.pwr];
      else if (k === 'start') g = [$('pin')];
      else if (k === 'remove') { if (st.removed) m = 'Tap the clamp that comes off next.'; g = ['red', 'black'].filter(function (c) { return st.clamps[c].at; }).map(function (c) { return st.clamps[c].g; }); }
      else if (k === 'done') g = [$('pagain')];
      if ($('pfix')) { m = 'Tap “Turn the pack off and fix the clamps” below.'; g = [$('pfix')]; }
      if ($('pign')) { m = 'Press the START button in the car.'; g = [$('pign')]; }
      setBar(m); nextOn(g);
    }

    function screen(text, color) {
      st.scrText.textContent = text; st.scrText.setAttribute('fill', color || '#7dffa8');
      st.scrBg.setAttribute('fill', text ? '#0d2a1c' : '#111d22');
      if (color === '#ff5a5a') st.scrBg.setAttribute('fill', '#3a0e10');
    }
    function leds(r, g) { st.ledR.setAttribute('opacity', r ? 1 : 0); st.ledG.setAttribute('opacity', g ? 1 : 0); }

    function reset() {
      ui.stopTalk(); svg.innerHTML = ''; fb.innerHTML = ''; act.innerHTML = ''; document.getElementById('pcab').innerHTML = '';
      st = { phase: 'prep', mistakes: 0, on: false, at: {}, clamps: {}, started: false, removed: 0 };
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<filter id="pglow"><feGaussianBlur stdDeviation="6"/></filter>';
      mk('image', { href: 'img/diagrams/jumper-cables.jpg', width: 1600, height: 1000 }, svg);
      mk('rect', { x: 548, y: 0, width: 548, height: 545, fill: '#e9e5e4' }, svg);
      mk('rect', { x: 0, y: 545, width: 1600, height: 455, fill: '#e9e5e4' }, svg);
      mk('rect', { x: 0, y: 545, width: 1600, height: 6, fill: '#d6d1cf' }, svg);
      mk('ellipse', { cx: PACK.x + PACK.w / 2, cy: PACK.y + PACK.h - 8, rx: PACK.w * 0.46, ry: 18, fill: '#000', opacity: 0.18 }, svg);
      mk('image', { href: 'img/sim/jump-pack.png', x: PACK.x, y: PACK.y, width: PACK.w, height: PACK.h }, svg);
      st.scrBg = mk('rect', { x: SCR.x + 6, y: SCR.y + 6, width: SCR.w - 12, height: SCR.h - 12, rx: 8, fill: '#111d22' }, svg);
      st.scrText = mk('text', { x: SCR.x + SCR.w / 2, y: SCR.y + SCR.h / 2 + 14, 'text-anchor': 'middle', class: 'jpscr' }, svg);
      st.ledR = mk('circle', { cx: LED.red[0], cy: LED.red[1], r: 11, fill: '#ff3030', filter: 'url(#pglow)', opacity: 0 }, svg);
      st.ledG = mk('circle', { cx: LED.green[0], cy: LED.green[1], r: 11, fill: '#3dff7a', filter: 'url(#pglow)', opacity: 0 }, svg);
      var pwr = st.pwr = mk('circle', { cx: PWR.x, cy: PWR.y, r: PWR.r + 6, class: 'jppwr', tabindex: 0, role: 'button', 'aria-label': 'Jump pack power button' }, svg);
      pwr.addEventListener('click', power);
      pwr.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); power(); } });
      [[290, 50, 'DEAD CAR’S BATTERY'], [PACK.x + PACK.w / 2, 140, 'JUMP PACK'], [1360, 572, 'DEAD CAR’S ENGINE']].forEach(function (l) { var t = mk('text', { x: l[0], y: l[1], 'text-anchor': 'middle', class: 'plbl' }, svg); t.textContent = l[2]; });
      st.targets = mk('g', {}, svg);
      Object.keys(T).forEach(function (k) { T[k].ring = mk('circle', { cx: T[k].x, cy: T[k].y, r: 64, class: 'tring', tabindex: 0, role: 'button', 'aria-label': NAME[k] }, st.targets); var hit = function () { if (!st.sel) return; var c = st.sel; unsel(); drop(c, k); refresh(); }; T[k].ring.addEventListener('click', hit); T[k].ring.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } }); });
      st.cables = mk('g', {}, svg); st.fx = mk('g', {}, svg);
      ['red', 'black'].forEach(function (color) {
        var c = { color: color, at: null, h: CW };
        c.path = mk('path', { fill: 'none', stroke: color === 'red' ? '#b80f18' : '#151515', 'stroke-width': 13, 'stroke-linecap': 'round' }, st.cables);
        c.g = mk('g', { class: 'clamp', tabindex: 0, role: 'button', 'aria-label': (color === 'red' ? 'Red' : 'Black') + ' clamp' }, svg);
        mk('image', { href: 'img/sim/clamp-' + color + '.png', width: CW, height: CW }, c.g);
        st.clamps[color] = c; place(c, HOME[color][0], HOME[color][1]); drag(c);
      });
      screen(''); leds(false, false);
      st.phase = 'prep'; prepPanel(); step('prep');
    }
    function place(c, x, y) {
      c.x = x; c.y = y;
      var ox = x - JAW[c.color][0] * CW, oy = y - JAW[c.color][1] * c.h;
      c.g.setAttribute('transform', 'translate(' + ox + ',' + oy + ')');
      var cx = ox + CABLE_IN[c.color][0] * CW, cy = oy + CABLE_IN[c.color][1] * c.h, o = OUT[c.color];
      c.path.setAttribute('d', 'M ' + o[0] + ',' + o[1] + ' C ' + o[0] + ',' + (o[1] + 240) + ' ' + cx + ',' + (cy - 200) + ' ' + cx + ',' + cy);
    }
    function home(c, anim) {
      var from = [c.x, c.y], to = HOME[c.color], t0 = performance.now();
      if (!anim) return place(c, to[0], to[1]);
      (function f(now) { var k = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - k, 3); place(c, from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e); if (k < 1) requestAnimationFrame(f); })(t0);
    }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function nearest(x, y) { var best = null, bd = 95; Object.keys(T).forEach(function (k) { var d = Math.hypot(T[k].x - x, T[k].y - y); if (d < bd) { bd = d; best = k; } }); return best; }
    function taken(k) { return Object.keys(st.at).filter(function (c) { return st.at[c] === k; })[0]; }

    /* tap a clamp, then tap where it goes (for students who can't drag) */
    function unsel() { if (st.sel) st.sel.g.classList.remove('sel'); st.sel = null; svg.classList.remove('picking'); }
    function pick(c) {
      if (st.sel === c) { unsel(); return refresh(); }
      unsel(); st.sel = c; c.g.classList.add('sel'); svg.classList.add('picking');
      fb.innerHTML = '<div class="msg">Clamp picked up. Now tap where it goes.</div>';
      refresh();
    }
    function drag(c) {
      c.g.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !c.at) { e.preventDefault(); pick(c); } });
      var grab = null;
      c.g.addEventListener('pointerdown', function (ev) {
        if (st.phase === 'prep') return say('Finish getting ready first: tap the three safe things above.', 'Finish getting ready first.', 'bad');
        if (st.on && c.at) {
          st.mistakes++; showStats(); F.sparks(st.fx, c.x, c.y, 10);
          return say('<b>✗ Pack is still ON.</b> A live clamp can spark when it comes off, or touch metal and short. <div class="rightans">Press the power button to turn the pack OFF first.</div>', 'The pack is still on. A live clamp can spark. Turn the pack off first.', 'bad');
        }
        if (st.phase === 'remove') return removeClamp(c);
        if (st.phase !== 'red' && st.phase !== 'black' && st.phase !== 'power') return;
        ev.preventDefault(); F.audio();
        if (c.at) { delete st.at[c.color]; T[c.at].ring.classList.remove('used'); c.at = null; step(st.at.red ? 'black' : 'red'); }
        var p = toSvg(ev); grab = [p.x - c.x, p.y - c.y]; grab.start = [c.x, c.y];
        svg.appendChild(c.g); c.g.setPointerCapture(ev.pointerId); c.g.classList.add('drag'); svg.classList.add('dragging');
      });
      c.g.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev); place(c, p.x - grab[0], p.y - grab[1]);
        var n = nearest(c.x, c.y); Object.keys(T).forEach(function (k) { T[k].ring.classList.toggle('near', k === n); });
      });
      function up() {
        if (!grab) return; var g0 = grab.start; grab = null; c.g.classList.remove('drag'); svg.classList.remove('dragging');
        if (Math.hypot(c.x - g0[0], c.y - g0[1]) < 12) { place(c, g0[0], g0[1]); return pick(c); }
        Object.keys(T).forEach(function (k) { T[k].ring.classList.remove('near'); });
        var n = nearest(c.x, c.y); if (!n) { home(c, true); return refresh(); }
        drop(c, n); refresh();
      }
      c.g.addEventListener('pointerup', up); c.g.addEventListener('pointercancel', up);
    }
    function attach(c, k) { st.at[c.color] = k; c.at = k; place(c, T[k].x, T[k].y); T[k].ring.classList.add('used'); sfx.clip(); }
    function drop(c, k) {
      if (taken(k)) { home(c, true); return say('That spot already has a clamp on it.', 'That spot already has a clamp on it.', 'bad'); }
      if (c.color === 'black' && !st.at.red) {
        home(c, true); st.mistakes++; showStats();
        return say('<b>✗ Red goes on first.</b> Hook up the + side first, then the ground. <div class="rightans">Drag the RED clamp to the battery’s + post.</div>', 'Red goes on first. Drag the red clamp to the battery’s positive post.', 'bad');
      }
      attach(c, k);
      if (c.color === 'red') {
        if (k === 'deadpos') say('<b>✓ Red is on +.</b>', 'Red is on positive.', 'good');
        else say('Red clamp is on ' + NAME[k] + '.', 'Red clamp is on ' + NAME[k] + '.', '');
        step(st.at.black ? 'power' : 'black');
      } else {
        if (k === 'ground') say('<b>✓ Black is on the engine ground.</b> That’s the safest spot: away from the battery’s gas.', 'Black is on the engine ground. That is the safest spot.', 'good');
        else if (k === 'deadneg' && st.at.red === 'deadpos') say('<b>OK.</b> Some pack manuals allow the − post. Bare metal on the engine (the ground point) is still the safest spot, away from battery gas.', 'OK. Some manuals allow the negative post, but bare metal on the engine is the safest spot.', '');
        else say('Black clamp is on ' + NAME[k] + '.', 'Black clamp is on ' + NAME[k] + '.', '');
        step('power');
      }
    }
    function power() {
      if (st.phase === 'prep') return say('Finish getting ready first.', 'Finish getting ready first.', 'bad');
      F.audio();
      if (st.on) {
        st.on = false; screen(''); leds(false, false); sfx.click();
        if (st.phase === 'off') { say('<b>✓ Pack is OFF.</b> Now the clamps are safe to take off.', 'Pack is off. Now the clamps are safe to take off.', 'good'); return step('remove'); }
        if (st.phase === 'start') { step('power'); return say('Pack is off. Turn it back on to start the car.', 'Pack is off. Turn it back on to start the car.', ''); }
        return;
      }
      if (st.phase === 'remove' || st.phase === 'done') return;
      if (!st.at.red || !st.at.black) {
        st.mistakes++; showStats(); sfx.click();
        return say('<b>✗ Clamps first.</b> Hook up both clamps while the pack is OFF, then turn it on. That way the clamps never spark while you’re placing them. <div class="rightans">' + STEPS[st.at.red ? 'black' : 'red'] + '</div>', 'Clamps first. Hook up both clamps while the pack is off, then turn it on.', 'bad');
      }
      st.on = true; F.tone(880, 0.12, 0.12, 'square');
      var r = st.at.red, b = st.at.black;
      if ((r === 'deadneg' || r === 'ground') && b === 'deadpos') {
        screen('ERROR  ⇄', '#ff5a5a'); leds(true, false); errBuzz(); st.mistakes++; showStats();
        return fixIt('<b>✗ The pack’s ERROR light is on: the clamps are backwards.</b> Red is on −/ground and black is on +. A jump pack has <b>reverse-polarity protection</b>, so it refuses to send power. (With jumper cables and a real battery, backwards can make the battery burst.) <div class="rightans">Turn the pack off. Red goes on +, black goes on bare metal on the engine.</div>',
          'Error light: the clamps are backwards. A jump pack has reverse polarity protection, so it refuses to send power. With jumper cables, backwards can make the battery burst. Red goes on positive, black on bare metal on the engine.');
      }
      if (r !== 'deadpos') {
        screen('ERROR', '#ff5a5a'); leds(true, false); errBuzz(); st.mistakes++; showStats();
        return fixIt('<b>✗ ERROR: no good connection.</b> Both clamps are on the negative side (− post and engine metal are connected to each other), so there is no circuit. <div class="rightans">The red clamp has to be on the battery’s <b>+</b> post.</div>',
          'Error: no good connection. Both clamps are on the negative side. The red clamp has to be on the positive post.');
      }
      if (b === 'deadpos') return;
      screen('READY 12.6V'); leds(false, true);
      step('start');
      say('<b>✓ Green light: READY.</b> The pack checked the clamps and is ready to boost.', 'Green light: ready. The pack checked the clamps and is ready to boost.', 'good');
      act.innerHTML = '<button class="btn primary" id="pin">🚗 Get in the car</button>';
      refresh();
      document.getElementById('pin').onclick = cabin;
    }
    function errBuzz() { F.tone(220, 0.18, 0.18, 'square'); setTimeout(function () { F.tone(220, 0.18, 0.18, 'square'); }, 260); }
    function fixIt(html, text) {
      say(html, text, 'bad');
      act.innerHTML = '<button class="btn primary" id="pfix">Turn the pack off and fix the clamps</button>';
      refresh();
      document.getElementById('pfix').onclick = function () {
        st.on = false; screen(''); leds(false, false); act.innerHTML = '';
        ['red', 'black'].forEach(function (k) { var c = st.clamps[k]; if (c.at) T[c.at].ring.classList.remove('used'); c.at = null; home(c, true); });
        st.at = {}; act.innerHTML = ''; step('red'); fb.innerHTML = '';
      };
    }
    function cabin() {
      var b2 = document.getElementById('pcab');
      b2.innerHTML = '<div class="jcab"><div class="jcabin"><img src="img/sim/jump-cabin-red.png" alt="Inside the car: steering wheel and dashboard"><button class="jign" id="pign" aria-label="Press the START button"><img src="img/sim/jump-ignition.png" alt=""></button></div>' +
        '<div><b>You’re in the car.</b><br>Foot on the brake, then press START.<br><button class="btn" id="pout">Get out</button></div></div>';
      b2.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      refresh();
      document.getElementById('pout').onclick = function () { b2.innerHTML = ''; refresh(); };
      document.getElementById('pign').onclick = function () {
        this.classList.add('on');
        setTimeout(function () {
          b2.innerHTML = ''; refresh();
          if (!st.on || st.phase !== 'start') {
            sfx.click(); st.mistakes++; showStats();
            return say('<b>Click… click.</b> Nothing. The pack isn’t on. <div class="rightans">Press the pack’s power button and wait for the green READY light.</div>', 'Click, click. Nothing. Turn the pack on and wait for the green ready light.', 'bad');
          }
          sfx.crank(); setTimeout(sfx.vroom, 900); screen('BOOST'); setBar('Watch the car start.'); nextOn([]);
          setTimeout(function () {
            screen('READY 12.6V'); svg.closest('.simwrap').classList.add('rumble'); setTimeout(function () { svg.closest('.simwrap').classList.remove('rumble'); }, 1600);
            act.innerHTML = ''; step('off');
            var sw = svg.closest('.simwrap'); sw.style.scrollMarginTop = '78px'; sw.scrollIntoView({ block: 'start', behavior: 'smooth' });
            say('<b>✓ Vroom! The car started.</b> Leave it running so the alternator can charge the battery. Now turn the pack OFF.', 'Vroom! The car started. Leave it running. Now turn the pack off.', 'good');
          }, 1100);
        }, 400);
      };
    }
    function removeClamp(c) {
      if (!c.at) return;
      if (c.color === 'red' && st.at.black) {
        st.mistakes++; showStats(); F.sparks(st.fx, c.x, c.y, 8);
        return say('<b>✗ Black comes off first.</b> Reverse order: the last clamp on is the first clamp off. If the red clamp swings into metal while black is still connected, it sparks. <div class="rightans">Tap the BLACK clamp on the engine first.</div>', 'Black comes off first. Reverse order: the last clamp on is the first one off.', 'bad');
      }
      T[c.at].ring.classList.remove('used'); delete st.at[c.color]; c.at = null; home(c, true); sfx.clip(); st.removed++;
      if (st.at.red) { refresh(); return say('<b>✓ Black is off.</b> Now the red one.', 'Black is off. Now the red one.', 'good'); }
      done();
    }
    function done() {
      step('done');
      var pct = Math.max(0, 100 - st.mistakes * 10); ui.setBest('sim:jumppack', pct); if (!st.mistakes) ui.confetti();
      say('<b>🎉 You jump-started the car with a jump pack!</b> Mistakes: ' + st.mistakes + '. <div class="rightans"><b>The order:</b> car off, glasses on, pack OFF. Red on +, black on bare engine metal. Pack ON and wait for READY. Start the car. Pack OFF. Black off, then red. Recharge the pack at home.<br>Every pack is a little different: some turn on by themselves, some have a BOOST button, and the lights vary. Follow your pack’s manual, and check the car’s owner’s manual for where to clamp.</div>',
        'You jump-started the car with a jump pack! The order: car off, glasses on, pack off. Red on positive, black on bare engine metal. Pack on, wait for ready. Start the car. Pack off. Black off, then red. Recharge the pack. Every pack is a little different: some turn on by themselves, some have a boost button, and the lights vary. Follow your pack’s manual, and check the car’s owner’s manual for where to clamp.', 'good');
      act.innerHTML = '<button class="btn primary" id="pagain">Do it again</button>'; refresh();
      document.getElementById('pagain').onclick = reset;
    }
    var PREP = [
      ['off', true, 'Car in Park, key off, lights and radio off', 'Everything off means the pack’s power goes to starting the engine.'],
      ['glasses', true, 'Put on safety glasses', 'Batteries hold acid and can spark. Glasses protect your eyes.'],
      ['packoff', true, 'Check that the pack is OFF and charged', 'Clamps go on while the pack is off, so nothing sparks while you place them.'],
      ['usb', false, 'Grab a phone power bank instead, it’s the same thing', 'A phone power bank can’t start a car. A jump pack is a special 12-volt starter with big clamps.'],
      ['cracked', false, 'Jump the battery even if its case is cracked', 'A cracked or leaking battery can burst. Don’t jump it. Call for help.']
    ];
    function prepPanel() {
      var got = {}, order = PREP.slice().sort(function () { return Math.random() - 0.5; });
      act.innerHTML = '<div class="jprepgrid" style="width:100%">' + order.map(function (p) { return '<button class="jprepbtn" data-k="' + p[0] + '">' + ui.esc(p[2]) + '</button>'; }).join('') + '</div>';
      [].forEach.call(act.querySelectorAll('.jprepbtn'), function (b) {
        b.onclick = function () {
          var p = PREP.filter(function (x) { return x[0] === b.dataset.k; })[0]; b.disabled = true;
          if (!p[1]) { st.mistakes++; showStats(); b.classList.add('no'); refresh(); return say('<b>✗ No.</b> ' + ui.esc(p[3]), 'No. ' + p[3], 'bad'); }
          got[p[0]] = 1; b.classList.add('ok'); sfx.clip();
          if (Object.keys(got).length === 3) { act.innerHTML = ''; step('red'); return say('<b>✓ Ready.</b> ' + ui.esc(p[3]) + ' Now the clamps.', 'Ready. ' + p[3] + ' Now the clamps.', 'good'); }
          refresh(); say('<b>✓ Yes.</b> ' + ui.esc(p[3]), 'Yes. ' + p[3], 'good');
        };
      });
    }
    reset();
  };
})();

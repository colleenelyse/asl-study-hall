/* asl.cool/carcare: hands-on simulators (2026-12-09).
   Colleen: "students have to walk through the process ... by dragging ... if they explode the car, animate that too!"
   Each sim is CC.sims[id](box, ui). ui = page helpers from app.js (sayBtn, esc, setBest, confetti, stopTalk).
   Jump-start: drag the 4 clamps (her photo, cut out into img/sim/clamp-*.png) onto the batteries in order; wrong moves explode or spark,
   always with a short why. Then start the good car, start the dead car, and take the cables off in reverse order. */
window.CC = window.CC || {};
CC.sims = CC.sims || {};
/* Drag fix (2026-12-09): most sims grab a piece (setPointerCapture) and then move it to the front with appendChild.
   Moving an element drops its pointer capture, so the piece stopped following the mouse. Re-capture right after the
   grab handler finishes (a microtask), once the element is back in the page. */
(function () {
  var E = window.Element && Element.prototype, orig = E && E.setPointerCapture;
  if (!orig || orig.__ccFix) return;
  var fixed = function (id) {
    var el = this; try { orig.call(el, id); } catch (e) {}
    Promise.resolve().then(function () { try { if (el.isConnected && !el.hasPointerCapture(id)) orig.call(el, id); } catch (e) {} });
  };
  fixed.__ccFix = true; E.setPointerCapture = fixed;
})();
CC.simList = [
  { id: 'jump', unit: 'road', icon: '🔋', title: 'Jump-start simulator', sub: 'Drag the clamps onto the batteries. Wrong move? 💥' }
];

(function () {
  var NS = 'http:' + '/' + '/www.w3.org/2000/svg';
  function mk(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---- tiny sound effects made in the browser (no files) ---- */
  var actx = null;
  function audio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); return actx; } catch (e) { return null; } }
  function noise(dur, vol, lp) {
    var a = audio(); if (!a) return;
    var n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2);
    var src = a.createBufferSource(); src.buffer = buf;
    var f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp;
    var g = a.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(a.destination); src.start();
  }
  function tone(freq, dur, vol, type) {
    var a = audio(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
    o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  }
  var sfx = {
    boom: function () { noise(1.6, 0.9, 900); noise(0.5, 0.5, 4000); tone(55, 1.2, 0.5, 'sine'); },
    spark: function () { for (var i = 0; i < 5; i++) setTimeout(function () { noise(0.06, 0.35, 6000); }, i * 55); },
    clip: function () { tone(1400, 0.05, 0.15, 'square'); setTimeout(function () { tone(900, 0.05, 0.12, 'square'); }, 40); },
    click: function () { tone(180, 0.06, 0.25, 'square'); },
    crank: function () { for (var i = 0; i < 8; i++) setTimeout(function () { noise(0.12, 0.25, 500); }, i * 140); },
    vroom: function () { var a = audio(); if (!a) return; var o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(60, a.currentTime); o.frequency.exponentialRampToValueAtTime(140, a.currentTime + 0.6); o.frequency.exponentialRampToValueAtTime(75, a.currentTime + 1.6); g.gain.setValueAtTime(0.12, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 1.8); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 1.8); }
  };

  /* ---- shared effects on an SVG scene ---- */
  function explode(svg, layer, x, y, big) {
    var wrap = svg.closest('.simwrap');
    if (wrap) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
    var flash = document.createElement('div'); flash.className = 'simflash'; (wrap || document.body).appendChild(flash);
    setTimeout(function () { flash.remove(); }, 700);
    var fire = mk('circle', { cx: x, cy: y, r: 20, fill: 'url(#simfire)' }, layer);
    fire.animate([{ r: 20, opacity: 1 }, { r: big ? 360 : 200, opacity: 0.95, offset: 0.35 }, { r: big ? 420 : 240, opacity: 0 }], { duration: 1100, easing: 'ease-out', fill: 'forwards' });
    for (var i = 0; i < (big ? 46 : 26); i++) {
      var a = rnd(0, Math.PI * 2), dist = rnd(140, big ? 620 : 380), s = mk('circle', { cx: x, cy: y, r: rnd(4, 11), fill: ['#fff6a8', '#ffd23c', '#ff8a1c', '#ff4b12'][i % 4] }, layer);
      s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * dist + 'px,' + (Math.sin(a) * dist + 120) + 'px)', opacity: 0 }], { duration: rnd(700, 1300), easing: 'cubic-bezier(.15,.8,.3,1)', fill: 'forwards' });
    }
    for (var j = 0; j < 9; j++) {
      var p = mk('circle', { cx: x + rnd(-60, 60), cy: y + rnd(-30, 30), r: rnd(30, 60), fill: j % 2 ? '#3b3b44' : '#5a5a63', opacity: 0 }, layer);
      p.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { opacity: 0.85, offset: 0.25 }, { transform: 'translate(' + rnd(-120, 120) + 'px,' + rnd(-380, -220) + 'px) scale(2.6)', opacity: 0 }], { duration: rnd(2200, 3400), delay: 250 + j * 90, easing: 'ease-out', fill: 'forwards' });
    }
    var scorch = mk('ellipse', { cx: x, cy: y + 60, rx: big ? 230 : 150, ry: big ? 150 : 100, fill: '#16120f', opacity: 0 }, layer);
    scorch.animate([{ opacity: 0 }, { opacity: 0.7 }], { duration: 400, delay: 200, fill: 'forwards' });
    var t = mk('text', { x: x, y: y - 40, 'text-anchor': 'middle', class: 'boomtxt' }, layer); t.textContent = big ? 'BOOM!' : 'ZAP!';
    t.animate([{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(-6deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' });
    (big ? sfx.boom : sfx.spark)();
  }
  function sparks(layer, x, y, n) {
    for (var i = 0; i < (n || 14); i++) {
      var a = rnd(-Math.PI, 0), d = rnd(40, 140), s = mk('line', { x1: x, y1: y, x2: x + Math.cos(a) * 14, y2: y + Math.sin(a) * 14, stroke: i % 2 ? '#fff6a8' : '#ffb21c', 'stroke-width': 4, 'stroke-linecap': 'round' }, layer);
      s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 60) + 'px)', opacity: 0 }], { duration: rnd(300, 650), easing: 'ease-out', fill: 'forwards' });
    }
    sfx.spark();
  }

  /* Shared with the other simulator files (sim-*.js). */
  CC.simFx = { mk: mk, rnd: rnd, explode: explode, sparks: sparks, sfx: sfx, audio: audio, noise: noise, tone: tone };

  /* ================= Jump-start ================= */
  CC.sims.jump = function (box, ui) {
    var T = { /* drop targets in the photo's 1600 x 1000 space */
      deadpos: { x: 120, y: 172, name: 'the dead battery’s + post' }, deadneg: { x: 470, y: 192, name: 'the dead battery’s − post' },
      goodpos: { x: 655, y: 172, name: 'the good battery’s + post' }, goodneg: { x: 1010, y: 192, name: 'the good battery’s − post' },
      ground: { x: 1325, y: 316, name: 'bare metal on the dead car’s engine' }
    };
    var PLAN = [['red', 'deadpos'], ['red', 'goodpos'], ['black', 'goodneg'], ['black', 'ground']];
    var STEP_SAY = [
      'Step 1: Put a RED clamp on the DEAD battery’s + (positive) post.',
      'Step 2: Put the other RED clamp on the GOOD battery’s + post.',
      'Step 3: Put a BLACK clamp on the GOOD battery’s − (negative) post.',
      'Step 4: Put the last BLACK clamp on bare metal on the DEAD car’s engine, away from the battery.'
    ];
    var REMOVE = ['ground', 'goodneg', 'goodpos', 'deadpos'];
    var HOME = { r1: [330, 840], r2: [600, 870], b1: [1000, 870], b2: [1270, 840] };
    var JAW = { red: [0.14, 0.93], black: [0.86, 0.93] }, CW = 150; /* jaw tip as a share of the clamp picture; drawn width */
    var CABLE_IN = { red: [0.62, 0.02], black: [0.38, 0.02] };
    var COIL = { red: [770, 690], black: [830, 700] };
    var st, explosions = 0;
    var BAR = [
      'Drag a RED clamp to the DEAD battery’s + post.',
      'Drag the other RED clamp to the GOOD battery’s + post.',
      'Drag a BLACK clamp to the GOOD battery’s − post.',
      'Drag the last BLACK clamp to bare metal on the DEAD engine.'
    ];
    /* glow only what the student should touch now */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    function setBar(msg) { stepEl.innerHTML = '<b>' + ui.esc(msg) + '</b> ' + ui.sayBtn(msg); }

    box.innerHTML = '<div class="simbar"><div class="simstep" id="sstep"></div><div class="simstats" id="sstats"></div></div>' +
      '<div class="simwrap jcarswrap" id="scarsw"><svg class="sim jcars" id="scars" viewBox="0 0 1419 286" aria-label="A red car with a dead battery and a blue car with a good battery, hoods up"></svg></div>' +
      '<div id="sprep" class="jprep"></div>' +
      '<div class="simwrap" id="sbench"><svg class="sim" id="ssvg" viewBox="0 0 1600 1000" aria-label="Two batteries, an engine, and jumper cables"></svg></div>' +
      '<div id="sfb" class="simfb"></div><div class="actions" id="sact"></div>';
    var cars = document.getElementById('scars'), prep = document.getElementById('sprep'), bench = document.getElementById('sbench'), prepped = false, running = {};
    bench.style.scrollMarginTop = '78px'; /* keep the posts below the sticky YOUR TURN bar */
    var svg = document.getElementById('ssvg'), stepEl = document.getElementById('sstep'), fb = document.getElementById('sfb'), act = document.getElementById('sact'), stats = document.getElementById('sstats');

    /* ---- the two cars (her picture: red = dead, left; blue = good, right) ---- */
    var HL = { red: [652, 148], blue: [770, 148] };
    function drawCars() {
      cars.innerHTML = '';
      var defs = mk('defs', {}, cars);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="jcl"><rect x="0" y="0" width="713" height="286"/></clipPath><clipPath id="jcr"><rect x="711" y="0" width="708" height="286"/></clipPath>';
      ['red', 'blue'].forEach(function (c) {
        var g = mk('g', { class: 'jcar jcar-' + c, 'clip-path': 'url(#' + (c === 'red' ? 'jcl' : 'jcr') + ')' }, cars);
        mk('image', { href: 'img/sim/jump-two-cars.jpg', width: 1419, height: 286 }, g);
        var hl = mk('image', { href: 'img/sim/jump-headlight-glow.png', width: 200, height: 100, x: HL[c][0] - 100, y: HL[c][1] - 50, class: 'jglow' }, g);
        if (c === 'blue') hl.setAttribute('transform', 'translate(' + (2 * HL[c][0]) + ',0) scale(-1,1)');
      });
      [[300, 30, 'DEAD CAR'], [1120, 30, 'GOOD CAR']].forEach(function (l) { var t = mk('text', { x: l[0], y: l[1], 'text-anchor': 'middle', class: 'plbl' }, cars); t.textContent = l[2]; });
      cars.fx = mk('g', {}, cars);
    }
    function carRun(c) { running[c] = true; var g = cars.querySelector('.jcar-' + c); if (g) g.classList.add('run'); }
    function cabin(c, go) {
      var box2 = document.getElementById('scab');
      box2.innerHTML = '<div class="jcab"><div class="jcabin"><img src="img/sim/jump-cabin-' + c + '.png" alt="Inside the ' + c + ' car: steering wheel and dashboard"><button class="jign" id="sign" aria-label="Press the START button"><img src="img/sim/jump-ignition.png" alt=""></button></div>' +
        '<div><b>You’re in the ' + (c === 'red' ? 'RED car (dead battery)' : 'BLUE car (good battery)') + '.</b><br>Foot on the brake, then press START.<br><button class="btn" id="sout">Get out</button></div></div>';
      box2.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      setBar('Press the START button in the car.'); nextOn([document.getElementById('sign')]);
      document.getElementById('sout').onclick = function () { box2.innerHTML = ''; showStep(); };
      document.getElementById('sign').onclick = function () { this.classList.add('on'); var b = this; setTimeout(function () { box2.innerHTML = ''; go(); }, 450); };
    }
    var PREP = [
      ['park', true, 'Put both cars in Park and set the parking brakes', 'Park and parking brakes keep the cars from rolling while your hands are under the hoods.'],
      ['off', true, 'Turn both cars OFF, plus lights, radio and A/C', 'Everything off means no sudden power surge when the cables go on.'],
      ['glasses', true, 'Put on safety glasses', 'Batteries hold acid and can spark. Glasses protect your eyes.'],
      ['check', true, 'Look at the dead battery: no cracks, leaks or ice', 'Never jump a cracked, leaking or frozen battery. It can burst. Call for help instead.'],
      ['apart', true, 'Make sure the two cars are NOT touching', 'Close enough for the cables, but not touching, so power only flows through the cables.'],
      ['bumper', false, 'Push the cars bumper to bumper so the cables reach for sure', 'If the cars touch, electricity can flow through the car bodies and spark. Park close, but never touching.'],
      ['match', false, 'Light a match so you can see the battery better', 'BOOM'],
      ['frozen', false, 'Jump the battery even though it is leaking', 'A leaking battery can burst and spray acid when you jump it. Don’t jump it. Call for help.']
    ];
    function prepPanel() {
      var done = {}, order = PREP.slice().sort(function () { return Math.random() - 0.5; });
      prep.innerHTML = '<div class="jprepgrid">' + order.map(function (p) { return '<button class="jprepbtn" data-k="' + p[0] + '">' + ui.esc(p[2]) + '</button>'; }).join('') + '</div>' +
        '<div class="actions"><button class="btn primary" id="shoods">🔌 Ready: get the jumper cables</button></div>';
      [].forEach.call(prep.querySelectorAll('.jprepbtn'), function (b) {
        b.onclick = function () {
          var p = PREP.filter(function (x) { return x[0] === b.dataset.k; })[0];
          if (p[1]) { done[p[0]] = 1; b.classList.add('ok'); b.disabled = true; sfx.clip(); showStep(); return say('<b>✓ Yes.</b> ' + ui.esc(p[3]), 'Yes. ' + p[3], 'good'); }
          st.mistakes++; explosions += p[0] === 'match' ? 1 : 0; showStats(); b.classList.add('no'); b.disabled = true; showStep();
          if (p[0] === 'match') {
            explode(cars, cars.fx, 560, 140, true);
            return setTimeout(function () { say('<b>💥 BOOM!</b> Batteries give off hydrogen gas, and it catches fire easily. Never bring a flame or a cigarette near a battery. <div class="rightans">Use a flashlight or your phone light.</div>', 'Boom! Batteries give off hydrogen gas, which catches fire easily. Never bring a flame near a battery. Use a flashlight.', 'bad'); drawCars(); }, 1600);
          }
          say('<b>✗ No.</b> ' + ui.esc(p[3]), 'No. ' + p[3], 'bad');
        };
      });
      document.getElementById('shoods').onclick = function () {
        var miss = PREP.filter(function (p) { return p[1] && !done[p[0]]; });
        if (miss.length) { st.mistakes++; showStats(); return say('<b>✗ Not ready yet.</b> You still need to: <ul>' + miss.map(function (p) { return '<li>' + ui.esc(p[2]) + '</li>'; }).join('') + '</ul>', 'Not ready yet. You still need to: ' + miss.map(function (p) { return p[2]; }).join('. ') + '.', 'bad'); }
        prepped = true; var m = st.mistakes; reset(); st.mistakes = m; showStats();
        say('<b>✓ Safe and ready.</b> Hoods up. Now hook up the cables.', 'Safe and ready. Hoods up. Now hook up the cables.', 'good');
        bench.scrollIntoView({ block: 'start', behavior: 'smooth' });
      };
    }
    function reset() {
      ui.stopTalk();
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>';
      mk('image', { href: 'img/diagrams/jumper-cables.jpg', width: 1600, height: 1000 }, svg);
      mk('rect', { x: 0, y: 545, width: 1600, height: 455, fill: '#e9e5e4' }, svg);
      mk('rect', { x: 0, y: 545, width: 1600, height: 6, fill: '#d6d1cf' }, svg);
      [[290, 50, 'DEAD CAR’S BATTERY'], [835, 50, 'GOOD CAR’S BATTERY'], [1360, 572, 'DEAD CAR’S ENGINE']].forEach(function (l) { var t = mk('text', { x: l[0], y: l[1], 'text-anchor': 'middle', class: 'plbl' }, svg); t.textContent = l[2]; });
      st = { phase: 'connect', step: 0, on: {}, clamps: {}, mistakes: 0, started: false, removeStep: 0, glowLayer: null };
      st.targets = mk('g', {}, svg);
      Object.keys(T).forEach(function (k) { T[k].ring = mk('circle', { cx: T[k].x, cy: T[k].y, r: 64, class: 'tring', tabindex: 0, role: 'button', 'aria-label': T[k].name }, st.targets); var hit = function () { if (!st.sel) return; var c = st.sel; unsel(); dropOn(c, k); if (!st.busy) showStep(); }; T[k].ring.addEventListener('click', hit); T[k].ring.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } }); });
      /* coil */
      var coil = mk('g', {}, svg);
      mk('ellipse', { cx: 800, cy: 690, rx: 190, ry: 46, fill: 'none', stroke: '#141414', 'stroke-width': 18 }, coil);
      mk('ellipse', { cx: 800, cy: 676, rx: 196, ry: 46, fill: 'none', stroke: '#c8121b', 'stroke-width': 18 }, coil);
      st.cables = mk('g', {}, svg);
      st.glowLayer = mk('g', {}, svg);
      st.fx = mk('g', {}, svg);
      ['r1', 'r2', 'b1', 'b2'].forEach(function (id) {
        var color = id[0] === 'r' ? 'red' : 'black';
        var c = { id: id, color: color, x: HOME[id][0], y: HOME[id][1], at: null };
        var h = CW * (color === 'red' ? 276 / 276 : 278 / 279);
        c.h = h;
        c.path = mk('path', { fill: 'none', stroke: color === 'red' ? '#b80f18' : '#151515', 'stroke-width': 16, 'stroke-linecap': 'round' }, st.cables);
        c.flow = mk('path', { fill: 'none', class: 'cflow', 'stroke-width': 6 }, st.glowLayer);
        c.g = mk('g', { class: 'clamp', tabindex: 0, role: 'button', 'aria-label': (color === 'red' ? 'Red' : 'Black') + ' clamp' }, svg);
        mk('image', { href: 'img/sim/clamp-' + color + '.png', width: CW, height: h }, c.g);
        st.clamps[id] = c;
        place(c, c.x, c.y);
        drag(c);
      });
      explosions = explosions || 0;
      drawCars(); running = {}; box.insertBefore(document.getElementById('scarsw'), prep);
      if (!prepped) { st.phase = 'prep'; bench.style.display = 'none'; act.innerHTML = ''; fb.innerHTML = ''; prepPanel(); return showStep(); }
      prep.innerHTML = ''; bench.style.display = '';
      showStep();
      fb.innerHTML = '';
      act.innerHTML = '';
    }
    function jawPt(c, x, y) { return [x + JAW[c.color][0] * CW, y + JAW[c.color][1] * c.h]; }
    function place(c, x, y) {
      c.x = x; c.y = y;
      c.g.setAttribute('transform', 'translate(' + (x - JAW[c.color][0] * CW) + ',' + (y - JAW[c.color][1] * c.h) + ')');
      var cx = x - JAW[c.color][0] * CW + CABLE_IN[c.color][0] * CW, cy = y - JAW[c.color][1] * c.h + CABLE_IN[c.color][1] * c.h;
      var o = COIL[c.color], d = 'M ' + o[0] + ',' + o[1] + ' C ' + o[0] + ',' + (o[1] + 160) + ' ' + cx + ',' + (cy - 220) + ' ' + cx + ',' + cy;
      c.path.setAttribute('d', d); c.flow.setAttribute('d', d);
    }
    function home(c, anim) {
      var from = [c.x, c.y], to = HOME[c.id], t0 = performance.now();
      if (!anim) return place(c, to[0], to[1]);
      (function step(now) { var k = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - k, 3); place(c, from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e); if (k < 1) requestAnimationFrame(step); })(t0);
    }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function nearest(x, y) { var best = null, bd = 95; Object.keys(T).forEach(function (k) { var d = Math.hypot(T[k].x - x, T[k].y - y); if (d < bd) { bd = d; best = k; } }); return best; }
    /* tap a clamp, then tap where it goes (for students who can't drag) */
    function unsel() { if (st.sel) st.sel.g.classList.remove('sel'); st.sel = null; svg.classList.remove('picking'); }
    function pick(c) {
      if (st.sel === c) { unsel(); return showStep(); }
      unsel(); st.sel = c; c.g.classList.add('sel'); svg.classList.add('picking');
      fb.innerHTML = '<div class="msg">Clamp picked up. Now tap where it goes.</div>';
      showStep();
    }
    function drag(c) {
      c.g.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !c.at) { e.preventDefault(); pick(c); } });
      var grab = null;
      c.g.addEventListener('pointerdown', function (ev) {
        if (st.busy) return;
        if (st.phase === 'remove') { if (c.at) tryRemove(c); return; }
        if (st.phase !== 'connect' || c.at) return;
        ev.preventDefault(); audio();
        var p = toSvg(ev); grab = [p.x - c.x, p.y - c.y]; grab.start = [c.x, c.y];
        svg.appendChild(c.g); c.g.setPointerCapture(ev.pointerId); c.g.classList.add('drag');
        svg.classList.add('dragging');
      });
      c.g.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev); place(c, p.x - grab[0], p.y - grab[1]);
        var n = nearest(c.x, c.y); Object.keys(T).forEach(function (k) { T[k].ring.classList.toggle('near', k === n); });
      });
      function up() {
        if (!grab) return; var g0 = grab.start; grab = null; c.g.classList.remove('drag'); svg.classList.remove('dragging');
        if (Math.hypot(c.x - g0[0], c.y - g0[1]) < 12) { place(c, g0[0], g0[1]); return pick(c); }
        Object.keys(T).forEach(function (k) { T[k].ring.classList.remove('near'); });
        var n = nearest(c.x, c.y);
        if (!n) { home(c, true); return; }
        dropOn(c, n); if (!st.busy) showStep();
      }
      c.g.addEventListener('pointerup', up); c.g.addEventListener('pointercancel', up);
    }
    function countOn() { return Object.keys(st.on).length; }
    function otherEnd(c) { return st.clamps[c.color === 'red' ? (c.id === 'r1' ? 'r2' : 'r1') : (c.id === 'b1' ? 'b2' : 'b1')]; }
    function say(html, text, kind) {
      fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read');
    }
    function attach(c, k) {
      st.on[k] = c; c.at = k; place(c, T[k].x, T[k].y); sfx.clip(); T[k].ring.classList.add('used');
    }
    function dropOn(c, k) {
      var plan = PLAN[st.step];
      if (st.on[k]) { home(c, true); say('That spot already has a clamp on it.', 'That spot already has a clamp on it.', 'bad'); return; }
      /* dangerous moves first */
      var wrongPolarity = (c.color === 'red' && (k === 'deadneg' || k === 'goodneg')) || (c.color === 'black' && (k === 'deadpos' || k === 'goodpos'));
      if (wrongPolarity) {
        var o = otherEnd(c);
        if (o.at) { /* completes a backwards circuit */
          return boom(c, k, true, '<b>💥 Backwards!</b> ' + (c.color === 'red' ? 'Red' : 'Black') + ' went on a ' + (c.color === 'red' ? '− (negative)' : '+ (positive)') + ' post. Hooking batteries up backwards makes a huge current: the battery can burst and spray acid, and the car’s computer and fuses can fry. <div class="rightans"><b>Remember:</b> red on + (positive), black on − (negative). The + post is usually bigger and has a red cover.</div>',
            'Backwards! Hooking batteries up backwards can make the battery burst and fry the car’s electronics. Remember: red on positive, black on negative.');
        }
        home(c, true); st.mistakes++; showStats();
        return say('<b>✗ Wrong post.</b> ' + (c.color === 'red' ? 'Red clamps only go on <b>+</b> (positive) posts.' : 'Black clamps never go on a <b>+</b> post.') + ' Look for the + sign: it’s usually the bigger post with the red cover.',
          (c.color === 'red' ? 'Red clamps only go on positive posts.' : 'Black clamps never go on a positive post.') + ' Look for the plus sign.', 'bad');
      }
      if (c.color === 'red' && k === 'ground') {
        var o2 = otherEnd(c);
        if (o2.at) return boom(c, k, true, '<b>💥 Short circuit!</b> The red cable is hooked to a + post, and you touched its other end to bare metal. That’s a dead short: giant sparks, melted clamps, and a battery that can explode. <div class="rightans">Red only goes on <b>+</b> posts. Only the <b>last black</b> clamp goes on bare metal.</div>',
          'Short circuit! Red on a positive post and the other red end on metal makes giant sparks and can explode the battery. Red only goes on positive posts.');
        home(c, true); st.mistakes++; showStats();
        return say('<b>✗ Not there.</b> Red never goes on bare metal. Red only goes on <b>+</b> posts.', 'Red never goes on bare metal. Red only goes on positive posts.', 'bad');
      }
      if (c.color === 'black' && k === 'deadneg') {
        if (countOn() === 3) return boom(c, k, true, '<b>💥 It blew up!</b> The last clamp always makes a little spark. A battery gives off hydrogen gas, and you made that spark right on top of the dead battery. <div class="rightans">The last black clamp goes on <b>bare metal on the dead car’s engine</b>, away from the battery, so the spark happens far from the gas.</div>',
          'It blew up! The last clamp always sparks, and batteries give off hydrogen gas. Put the last black clamp on bare metal on the dead car’s engine, away from the battery.');
        home(c, true); st.mistakes++; showStats();
        return say('<b>✗ Skip that post.</b> The dead battery’s − post doesn’t get a clamp at all. The last black clamp goes on bare metal on the dead car’s engine, away from the battery.', 'Skip the dead battery’s negative post. The last black clamp goes on bare metal on the dead car’s engine.', 'bad');
      }
      /* safe spot: is it the right order? */
      if (plan[0] === c.color && plan[1] === k) {
        attach(c, k); st.step++;
        if (st.step === 4) { sparks(st.fx, T.ground.x, T.ground.y, 10); say('<b>✓ All four clamps are on.</b> See that little spark? The last clamp always sparks, which is why it goes on the engine, far from the battery.', 'All four clamps are on. The last clamp always sparks, which is why it goes on the engine, far from the battery.', 'good'); startPhase(); }
        else say('<b>✓ Good.</b> ' + STEP_SAY[st.step - 1].replace(/^Step \d: /, ''), 'Good. ' + STEP_SAY[st.step - 1].replace(/^Step \d: /, ''), 'good');
        showStep(); return;
      }
      home(c, true); st.mistakes++; showStats();
      var why = {
        deadpos: 'The dead battery’s + post is first, but this isn’t the clamp’s turn.',
        goodpos: st.step < 1 ? 'Start at the <b>dead</b> battery’s + post first, so the clamp you’re holding isn’t live yet.' : 'Not yet.',
        goodneg: st.step < 2 ? 'Both reds go on first. Hooking up a black clamp early makes a live loop sooner, and a loose clamp could spark.' : 'Not yet.',
        ground: st.step < 3 ? 'Bare metal on the engine is the <b>last</b> connection, because the last clamp sparks.' : 'Not yet.'
      }[k] || 'Not yet.';
      say('<b>✗ Wrong order.</b> ' + why + ' <div class="rightans">' + STEP_SAY[st.step] + '</div>', 'Wrong order. ' + why.replace(/<[^>]+>/g, '') + ' ' + STEP_SAY[st.step], 'bad');
    }
    function boom(c, k, big, html, text) {
      st.busy = true; explosions++; st.mistakes++;
      place(c, T[k].x, T[k].y);
      var bx = k === 'ground' ? 1325 : (k === 'goodpos' || k === 'goodneg' ? 835 : 290), by = k === 'ground' ? 330 : 300;
      explode(svg, st.fx, bx, by, big);
      showStats();
      setTimeout(function () {
        fb.innerHTML = '<div class="msg bad boommsg">' + html + '</div>' + ui.sayBtn(text, 'Read why');
        act.innerHTML = '<button class="btn primary" id="sagain">Try again</button>';
        setBar('Read why, then tap Try again.'); nextOn([document.getElementById('sagain')]);
        document.getElementById('sagain').onclick = function () { st.busy = false; reset(); };
      }, 900);
    }
    function showStep() {
      var msg = 'Read your results, or tap Do it again.', glow = [], cl = function () { return Object.keys(st.clamps).map(function (id) { return st.clamps[id]; }); };
      if (st.phase === 'prep') {
        msg = 'Tap each SAFE thing to do, then tap Ready.';
        glow = [].slice.call(prep.querySelectorAll('.jprepbtn:not([disabled])')).concat([document.getElementById('shoods')]);
      } else if (st.phase === 'connect' && st.sel) {
        msg = 'Now tap the spot where that clamp goes.';
        glow = Object.keys(T).filter(function (k) { return !st.on[k]; }).map(function (k) { return T[k].ring; });
      } else if (st.phase === 'connect') {
        msg = BAR[st.step];
        glow = cl().filter(function (c) { return !c.at && c.color === PLAN[st.step][0]; }).map(function (c) { return c.g; });
      } else if (st.phase === 'start') {
        if (!st.started) { msg = 'Which car starts first? Tap a Get in button below.'; glow = [document.getElementById('sdeadin'), document.getElementById('sgoodin')]; }
        else { msg = 'Tap Get in the RED car, below the cars.'; glow = [document.getElementById('sdeadin')]; }
      } else if (st.phase === 'starting') {
        msg = 'Watch the dead car start.';
      } else if (st.phase === 'remove') {
        msg = st.removeStep ? 'Tap the clamp that comes off NEXT.' : 'Tap the clamp that comes off FIRST.';
        glow = cl().filter(function (c) { return c.at; }).map(function (c) { return c.g; });
      } else if (st.phase === 'done') {
        glow = [document.getElementById('sagain')];
      }
      setBar(msg); nextOn(glow);
      showStats();
    }
    function showStats() { stats.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span><span>💥 Exploded: ' + explosions + '</span>'; }
    function startPhase() {
      st.phase = 'start'; showStep();
      act.parentNode.insertBefore(document.getElementById('scarsw'), act);
      act.innerHTML = '<button class="btn" id="sdeadin">🚗 Get in the RED car (dead)</button><button class="btn primary" id="sgoodin">🚙 Get in the BLUE car (good)</button><div id="scab"></div>' +
        '<button id="sdead" hidden></button><button id="sgood" hidden></button>';
      showStep(); document.getElementById('scarsw').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      document.getElementById('sdeadin').onclick = function () { cabin('red', function () { document.getElementById('sdead').onclick(); }); };
      document.getElementById('sgoodin').onclick = function () { cabin('blue', function () { document.getElementById('sgood').onclick(); }); };
      document.getElementById('sdead').onclick = function () {
        if (!st.started) { sfx.click(); st.mistakes++; showStep(); return say('<b>Click… click.</b> Nothing happens. The dead battery has no power yet. <div class="rightans">Start the <b>good</b> car first and let it run a few minutes to charge the dead battery.</div>', 'Click, click. Nothing happens. Start the good car first and let it run a few minutes.', 'bad'); }
        st.phase = 'starting'; showStep(); sfx.crank(); setTimeout(sfx.vroom, 900); setTimeout(function () { carRun('red'); }, 900);
        var eng = svg.querySelector('image'); svg.closest('.simwrap').classList.add('rumble');
        say('<b>✓ Vroom! The dead car started.</b> Leave it running. Now take the cables off.', 'Vroom! The dead car started. Leave it running. Now take the cables off.', 'good');
        setTimeout(function () { svg.closest('.simwrap').classList.remove('rumble'); removePhase(); }, 1800);
      };
      document.getElementById('sgood').onclick = function () {
        if (st.started) { showStep(); return say('The blue car is already running.', 'The blue car is already running.', 'good'); }
        st.started = true; sfx.vroom(); carRun('blue');
        svg.classList.add('live');
        var b = document.getElementById('sgoodin'); b.disabled = true; b.textContent = '⏳ Blue car running… charging'; showStep();
        say('<b>✓ The good car is running.</b> Power flows through the cables into the dead battery. In real life, wait 2 to 3 minutes. (We sped it up.)', 'The good car is running. Power flows into the dead battery. In real life, wait 2 to 3 minutes.', 'good');
        setTimeout(function () { b.textContent = '✓ Blue car ran for 3 minutes'; }, 2200);
      };
    }
    function removePhase() {
      st.phase = 'remove'; st.removeStep = 0; act.innerHTML = ''; showStep();
      svg.classList.add('removing');
      bench.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    function tryRemove(c) {
      var want = REMOVE[st.removeStep];
      if (c.at !== want) {
        st.mistakes++; showStats(); sparks(st.fx, T[c.at].x, T[c.at].y, 8);
        var w = { ground: 'the black clamp on the dead car’s engine', goodneg: 'the black clamp on the good battery', goodpos: 'the red clamp on the good battery', deadpos: 'the red clamp on the dead battery' }[want];
        return say('<b>✗ Not that one yet.</b> Take them off in the <b>reverse</b> order you put them on, so the last one on (the engine clamp) comes off first. A loose clamp that’s still live can touch metal and spark. <div class="rightans">Next: ' + w + '.</div>', 'Not that one yet. Take them off in reverse order. Next: ' + w + '.', 'bad');
      }
      sfx.clip(); T[c.at].ring.classList.remove('used'); delete st.on[c.at]; c.at = null; home(c, true); st.removeStep++;
      if (st.removeStep === 4) return done();
      showStep();
      say('<b>✓ Off.</b> Keep the clamps from touching each other or any metal.', 'Off. Keep the clamps from touching each other or any metal.', 'good');
    }
    function done() {
      st.phase = 'done'; svg.classList.remove('live', 'removing'); showStep();
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:jump', pct); if (!st.mistakes) ui.confetti();
      say('<b>🎉 You jump-started the car!</b> Mistakes: ' + st.mistakes + '. <div class="rightans"><b>The order:</b> park, brakes, everything off, glasses, check the battery. Then red on dead +, red on good +, black on good −, black on bare metal of the dead engine. Start the good car, wait, start the dead car. Take them off in reverse.</div>',
        'You jump-started the car! The order: park, brakes, everything off, glasses, check the battery. Then red on dead positive, red on good positive, black on good negative, black on bare metal of the dead engine. Start the good car, wait, start the dead car. Take them off in reverse.', 'good');
      act.innerHTML = '<button class="btn primary" id="sagain">Do it again</button>';
      showStep();
      document.getElementById('sagain').onclick = reset;
    }
    reset();
  };
})();

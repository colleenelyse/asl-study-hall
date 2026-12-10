/* asl.cool/carcare: Brake doctor (symptoms + ABS), 2026-12-09. Everything is drawn in code; sounds are made in the browser.
   Part 1, Customer cars (5 of 6, random): read the work order, take the car for a test drive (seen from above, with a speedometer,
     steering wheel and brake pedal on the right), HOLD the brake and notice the symptom: squeal (sound), grinding (sound + sparks),
     pulsing pedal (pedal shakes, thumps), pulls to one side (the car drifts), soft pedal (pedal sinks to the floor, weak stop),
     uneven pad wear (squeal + the tech shows one thin pad). Pick the cause (wrong = why + the right cause), then fix it in the shop:
     drag parts or tools from the shelf onto the brake or the fluid reservoir. Soft pedal must go hose -> fluid -> bleed.
     Brake fluid dropped on the brake = splash, contaminated pads.
   Part 2, ABS on a wet road (slowed down): a stalled car in your lane. Run 1 without ABS: holding the brake locks all four wheels,
     skid marks, steering does nothing, crunch. Run 2 with ABS: the brakes pulse, the wheels keep turning, steer around it.
     Two questions: what to do when the pedal pulses (press hard + steer, don't pump), and what the ABS light means.
   Part 3, Parking brake: going down a hill, a brake line bursts; the pedal goes to the floor. Drag the parking brake lever up:
     the cable squeezes the rear brakes without any fluid. One question.
   Class facts: data2.js unit 'brakes' (Symptoms, Types of brake systems, Brake fluid, How thin is too thin). */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'brakedoc', unit: 'brakes', icon: '🩺', title: 'Brake doctor (symptoms + ABS)', sub: 'Test-drive customer cars, find the brake problem and fix it. Then try ABS on a wet road.' });

  function css() {
    if (document.getElementById('brakedoc-css')) return;
    var s = document.createElement('style'); s.id = 'brakedoc-css';
    s.textContent =
      '.sim .bd-lbl{font:800 22px system-ui,sans-serif;fill:#1d2230;pointer-events:none}' +
      '.sim .bd-w{font:800 26px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
      '.sim .bd-pl{font:800 22px system-ui,sans-serif;fill:#c9d0e6;pointer-events:none}' +
      '.sim .bd-num{font:800 34px ui-monospace,Menlo,monospace;fill:#e8f6ff;pointer-events:none}' +
      '.sim .bd-big{font:900 72px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:9px;paint-order:stroke;pointer-events:none}' +
      '.sim .bd-item{cursor:grab}.sim .bd-item.drag{cursor:grabbing;filter:drop-shadow(8px 14px 8px rgba(0,0,0,.4))}' +
      '.sim .bd-item.sel .bd-cell{stroke:#ffcf33;stroke-width:7}.sim .bd-item.used{opacity:.35;cursor:default}' +
      '.sim .bd-ring{fill:rgba(255,225,77,.12);stroke:#ffcf33;stroke-width:5;stroke-dasharray:14 10;opacity:0;transition:opacity .2s}' +
      '.sim.dragging .bd-ring,.sim.picking .bd-ring{opacity:.8}.sim .bd-ring.near{opacity:1;fill:rgba(255,225,77,.35);stroke-width:8}' +
      '.sim .bd-hit{fill:rgba(0,0,0,0);cursor:pointer}.sim .bd-grab{cursor:grab}' +
      '.bd-order{background:#fff8e1;color:#2a2210;border-radius:12px;padding:12px 16px;border-left:8px solid #f5c537;font-size:18px;margin:0 0 10px;line-height:1.45}' +
      '.bd-order .say{margin-left:6px}' +
      '.bd-ctl{display:flex;gap:10px;justify-content:center;margin-top:10px;flex-wrap:wrap}' +
      '.bd-ctl button{font:800 20px system-ui,sans-serif;padding:16px 22px;border-radius:14px;border:3px solid var(--line);background:var(--card2);color:var(--ink);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}' +
      '.bd-ctl button.on{background:#b8322a;border-color:#b8322a;color:#fff}' +
      '.bd-q{font-size:18px;margin:10px 0 0}.bd-recap li{margin:4px 0}' +
      '.sim .bd-rain{animation:bdrain .45s linear infinite}@keyframes bdrain{from{transform:translate(0,-110px)}to{transform:translate(-32px,0)}}' +
      '.sim .bd-haz{animation:bdhaz 1s steps(2,start) infinite}@keyframes bdhaz{50%{opacity:.15}}' +
      '@media (prefers-reduced-motion:reduce){.sim .bd-rain,.sim .bd-haz{animation:none}}';
    document.head.appendChild(s);
  }

  /* ---- the six customer problems (data2.js, brakes > Symptoms) ---- */
  var CAUSES = {
    squeal: { short: 'Squeal', label: 'Pads worn down to the wear indicator (squealer tab)', feel: 'a high squeal when you brake',
      complaint: 'There’s a high squeal every time I brake.', excl: ['uneven'],
      why: 'The squealer tab is a small metal tab on the pad. When the pad gets thin, the tab scrapes the rotor and squeals to warn you.',
      notes: ['Pads: worn thin, evenly on both pads.', 'The metal squealer tab is scraping the rotor.'],
      fix: ['pads'], fixText: 'new brake pads', fixed: 'New pads are in. The squealer tab is off the rotor, so the squeal is gone.', pads: [6, 6] },
    grind: { short: 'Grinding', label: 'Pads worn all the way down to the metal', feel: 'a loud metal-on-metal grinding',
      complaint: 'It squealed for a while. Now there’s a loud grinding noise when I stop.', excl: [],
      why: 'The lining is gone, so the metal backing plate grinds on the rotor. Damage is happening: the rotor is getting cut up.',
      notes: ['Pads: no lining left. Bare metal.', 'Rotor: deep grooves cut into it.'],
      fix: ['pads', 'rotor'], fixText: 'new pads, plus a new (or resurfaced) rotor', fixed: 'New pads and a smooth rotor. Fix grinding fast: the longer you wait, the more damage.', pads: [0, 0] },
    pulse: { short: 'Pulsing pedal', label: 'Warped (uneven) rotors', feel: 'a brake pedal that pulses or shakes',
      complaint: 'The brake pedal shakes under my foot every time I stop.', excl: [],
      why: 'A warped rotor is thicker in some spots. The pads grab and let go as it spins, so the pedal pulses.',
      notes: ['Rotor: uneven thickness (warped).', 'Pads: still thick.'],
      fix: ['rotor'], fixText: 'a new (or resurfaced) rotor', fixed: 'The rotor is smooth and even again, so the pedal stays steady.', pads: [30, 30] },
    pull: { short: 'Pulls to one side', label: 'A stuck caliper, or a leaking/contaminated brake on one side', feel: 'the car pulling to one side when you brake',
      complaint: '', excl: ['uneven'],
      why: 'The brakes on one side are not working the same as the other side, so one side grabs harder and the car pulls.',
      notes: ['Caliper on one side: piston stuck.', 'The brakes on the other side work fine.'],
      fix: ['caliper'], fixText: 'a new caliper on the stuck side', fixed: 'Both sides grab the same again, so the car stops straight.', pads: [30, 30] },
    soft: { short: 'Soft, sinking pedal', label: 'Air in the lines, low fluid, or a leak', feel: 'a soft, spongy pedal that sinks',
      complaint: 'The brake pedal feels soft and mushy, and it sinks toward the floor.', excl: [],
      why: 'Fluid can’t be squeezed, but air can. With air in the lines or not enough fluid, your push squeezes bubbles instead of the brakes. (A failing master cylinder can do this too.)',
      notes: ['Brake hose: cracked and leaking.', 'Reservoir: below MIN. Air got into the lines.'],
      fix: ['hose', 'fluid', 'bleed'], order: true, fixText: 'fix the leak (new hose), fill the fluid, then bleed out the air',
      fixed: 'No leak, full fluid, no air. The pedal is firm and high again.', pads: [30, 30] },
    uneven: { short: 'One pad worn thin', label: 'A sticking caliper or seized slide pins', feel: 'one pad worn much thinner than the other',
      complaint: 'I got new pads last spring, and they already squeal again.', excl: ['squeal', 'pull'],
      why: 'A floating caliper has to slide on its pins. When the pins seize, the caliper can’t slide, so only the inner pad squeezes, and it wears out fast.',
      notes: ['Inner pad: almost gone. Outer pad: still thick.', 'Slide pins: rusty and stuck.'],
      fix: ['grease', 'pads'], fixText: 'clean and grease the slide pins, then new pads', fixed: 'The caliper slides freely again, so both pads will wear evenly.', pads: [3, 30] },
    abs: { label: 'The ABS is working', feel: 'a buzzing, pulsing pedal only in a hard stop, when a wheel starts to lock (like on a slippery road)' }
  };
  var ITEMS = {
    pads: { label: 'New pads', target: 'brake', does: 'New pads replace pads that are worn thin.' },
    rotor: { label: 'New rotor', target: 'brake', does: 'A new rotor replaces one that is warped or cut up.' },
    caliper: { label: 'New caliper', target: 'brake', does: 'A new caliper replaces one that is stuck or leaking.' },
    hose: { label: 'New brake hose', target: 'brake', does: 'A new hose replaces one that is cracked or leaking.' },
    fluid: { label: 'Brake fluid', target: 'res', does: 'Brake fluid fills a low reservoir.' },
    bleed: { label: 'Bleed kit', target: 'brake', does: 'Bleeding the brakes pushes air out of the lines.' },
    grease: { label: 'Slide-pin grease', target: 'brake', does: 'Cleaning and greasing the slide pins lets a stuck floating caliper slide again.' }
  };
  var SHELF = ['pads', 'rotor', 'caliper', 'hose', 'fluid', 'bleed', 'grease'];
  var COLORS = ['#c0392b', '#2f6fd6', '#e0a800', '#2e9e6a', '#7c4dcc', '#e06b1f', '#d8dde6'];

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/[“”]/g, '').replace(/\s+/g, ' ').trim(); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  CC.sims.brakedoc = function (box, ui) {
    css();
    var FX = CC.simFx, mk = FX.mk, rnd = FX.rnd;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    box.innerHTML = '<div class="simbar"><div class="simstep" id="bdstep"></div><div class="simstats" id="bdstats"></div></div>' +
      '<div id="bdorder"></div>' +
      '<div class="simwrap" id="bdwrap"><svg class="sim" id="bdsvg" viewBox="0 0 1600 900" aria-label="Brake doctor: test drives, the repair shop, and an emergency stop"></svg></div>' +
      '<div class="bd-ctl" id="bdctl"></div><div class="simfb" id="bdfb"></div><div class="actions" id="bdact"></div>';
    var svg = document.getElementById('bdsvg'), wrap = document.getElementById('bdwrap'), stepEl = document.getElementById('bdstep'),
      stats = document.getElementById('bdstats'), fb = document.getElementById('bdfb'), act = document.getElementById('bdact'),
      ctl = document.getElementById('bdctl'), orderEl = document.getElementById('bdorder');
    var st, S = null, D = null, P = null, gen = 0, snd = {};
    var IN = { brake: false, btn: 0, key: 0, drag: null };
    var CY = 700, FIRE = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>';
    function alive() { return svg.isConnected; }

    /* ---------- sound loops (Web Audio) ---------- */
    function noiseLoop(type, freq, q) {
      var a = FX.audio(); if (!a) return null;
      var n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      var src = a.createBufferSource(); src.buffer = buf; src.loop = true;
      var f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (q) f.Q.value = q;
      var g = a.createGain(); g.gain.value = 0;
      src.connect(f); f.connect(g); g.connect(a.destination); src.start();
      return { set: function (v) { g.gain.setTargetAtTime(v, a.currentTime, 0.04); }, stop: function () { try { src.stop(); } catch (e) {} } };
    }
    function oscLoop(type, freq, vib, vibHz) {
      var a = FX.audio(); if (!a) return null;
      var o = a.createOscillator(); o.type = type; o.frequency.value = freq;
      var g = a.createGain(), l = null; g.gain.value = 0;
      if (vib) { l = a.createOscillator(); l.frequency.value = vibHz; var lg = a.createGain(); lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(); }
      o.connect(g); g.connect(a.destination); o.start();
      return { set: function (v) { g.gain.setTargetAtTime(v, a.currentTime, 0.04); }, stop: function () { try { o.stop(); if (l) l.stop(); } catch (e) {} } };
    }
    function sndSet(k, v) { if (snd[k]) snd[k].set(v); }
    function killSounds() { for (var k in snd) if (snd[k]) snd[k].stop(); snd = {}; }
    function crunchSound() { FX.noise(0.8, 0.9, 1600); FX.tone(70, 0.6, 0.5, 'sine'); }

    /* ---------- animation loop ---------- */
    function run(tick) {
      var my = ++gen, last = performance.now();
      requestAnimationFrame(function f(t) {
        if (my !== gen) return;
        if (!alive()) { killSounds(); return; }
        var dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t;
        tick(dt, t);
        if (my === gen) requestAnimationFrame(f);
      });
    }
    function halt() { gen++; killSounds(); }

    /* ---------- page helpers ---------- */
    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    /* the YOUR TURN bar + the glow on what to touch now (teacher rule: always obvious; every choice glows together) */
    function step(msg, els) { if (stepEl.getAttribute('data-m') !== msg) { stepEl.setAttribute('data-m', msg); stepEl.innerHTML = '<b>' + ui.esc(msg) + '</b> ' + ui.sayBtn(msg); } if (els !== undefined) nextOn(els); }
    function nextOn(els) {
      els = (els || []).filter(function (e) { return !!e; });
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { if (els.indexOf(e) < 0) e.classList.remove('cc-next'); });
      els.forEach(function (e) { e.classList.add('cc-next'); });
    }
    function byId(id) { return document.getElementById(id); }
    function choiceBtns() { return [].slice.call(act.querySelectorAll('.choice:not(:disabled)')); }
    function showStats() { stats.innerHTML = '<span>' + ui.esc(st.where) + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function miss() { st.mistakes++; showStats(); }
    function button(html, cls, fn) { act.innerHTML = '<button class="btn ' + (cls || '') + '" id="bdnext">' + html + '</button>'; document.getElementById('bdnext').onclick = fn; nextOn([byId('bdnext')]); }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function txt(parent, x, y, s, cls, anchor) { var t = mk('text', { x: x, y: y, class: cls, 'text-anchor': anchor || 'middle' }, parent); t.textContent = s; return t; }
    function shake() { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
    function tween(ms, fn) { var t0 = performance.now(); (function f(now) { var k = Math.min(1, (now - t0) / ms); fn(1 - Math.pow(1 - k, 3)); if (k < 1 && alive()) requestAnimationFrame(f); })(t0); }
    function anim(el, frames, opt) { if (el.animate) return el.animate(frames, opt); return null; }
    function popText(parent, x, y, s) {
      var t = txt(parent, x, y, s, 'bd-big'); t.style.transformBox = 'fill-box'; t.style.transformOrigin = 'center';
      anim(t, [{ transform: 'scale(.2) rotate(-10deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(-5deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(1) rotate(-5deg)', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' });
      return t;
    }
    function spark(layer, x, y, dirDown) {
      for (var i = 0; i < 5; i++) {
        var a = dirDown ? rnd(0.4, 2.7) : rnd(-Math.PI, 0), d = rnd(30, 90);
        var s = mk('line', { x1: x, y1: y, x2: x + Math.cos(a) * 10, y2: y + Math.sin(a) * 10, stroke: i % 2 ? '#fff6a8' : '#ffb21c', 'stroke-width': 4, 'stroke-linecap': 'round' }, layer);
        var an = anim(s, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px)', opacity: 0 }], { duration: rnd(220, 420), easing: 'ease-out', fill: 'forwards' });
        (function (s) { if (an) an.onfinish = function () { s.remove(); }; else setTimeout(function () { s.remove(); }, 400); })(s);
      }
    }

    /* ---------- controls: brake pedal, steering ---------- */
    function brakeDown(ev) {
      if (!(D && D.live) && !(P && P.live)) return;
      FX.audio();
      if (D && D.mode === 'abs' && ev && ev.pointerType === 'mouse') IN.brake = !IN.brake; else IN.brake = true;
      syncBrakeBtn();
    }
    function brakeUp(ev) {
      if (D && D.mode === 'abs' && ev && ev.pointerType === 'mouse') return;
      IN.brake = false; syncBrakeBtn();
    }
    function syncBrakeBtn() {
      var b = document.getElementById('bdb'); if (!b) return;
      b.classList.toggle('on', IN.brake);
      b.textContent = IN.brake ? '🦶 Braking…' : '🦶 Brake (hold)';
    }
    function setCtl(kind) {
      IN.brake = false; IN.btn = 0; IN.key = 0; IN.drag = null;
      if (!kind) { ctl.innerHTML = ''; return; }
      ctl.innerHTML = (kind === 'abs' ? '<button type="button" id="bdl">◀ Steer left</button>' : '') +
        '<button type="button" id="bdb">🦶 Brake (hold)</button>' + (kind === 'abs' ? '<button type="button" id="bdr">Steer right ▶</button>' : '');
      var b = document.getElementById('bdb');
      b.addEventListener('pointerdown', function (ev) { ev.preventDefault(); try { b.setPointerCapture(ev.pointerId); } catch (e) {} brakeDown(ev); });
      b.addEventListener('pointerup', brakeUp); b.addEventListener('pointercancel', brakeUp);
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      if (kind === 'abs') [['bdl', -1], ['bdr', 1]].forEach(function (p) {
        var e = document.getElementById(p[0]);
        e.addEventListener('pointerdown', function (ev) { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) {} IN.btn = p[1]; e.classList.add('on'); });
        var up = function () { if (IN.btn === p[1]) IN.btn = 0; e.classList.remove('on'); };
        e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
        e.addEventListener('contextmenu', function (x) { x.preventDefault(); });
      });
    }
    function onKey(ev) {
      if (!alive()) { document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKey); return; }
      if (!(D && D.live) && !(P && P.live)) return;
      var down = ev.type === 'keydown', k = ev.key;
      if (k === ' ' || k === 'ArrowDown') { ev.preventDefault(); if (ev.repeat) return; if (down) brakeDown(null); else brakeUp(null); }
      else if ((k === 'ArrowLeft' || k === 'ArrowRight') && D && D.mode === 'abs') { ev.preventDefault(); IN.key = down ? (k === 'ArrowLeft' ? -1 : 1) : 0; }
    }
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKey);

    /* ---------- drawing: car seen from above ---------- */
    function drawCar(parent, color) {
      var g = mk('g', {}, parent), c = { g: g, wheels: [], lights: [] };
      mk('rect', { x: -62, y: -108, width: 132, height: 226, rx: 34, fill: 'rgba(0,0,0,.28)' }, g);
      [[-60, -66], [60, -66], [-60, 66], [60, 66]].forEach(function (p, i) {
        var o = mk('g', { transform: 'translate(' + p[0] + ',' + p[1] + ')' }, g), w = mk('g', {}, o);
        var r = mk('rect', { x: -12, y: -24, width: 24, height: 48, rx: 6, fill: '#141519', stroke: '#141519', 'stroke-width': 4 }, w);
        var ls = [0, 1, 2].map(function () { return mk('line', { x1: -8, x2: 8, y1: 0, y2: 0, stroke: '#62656f', 'stroke-width': 4 }, w); });
        c.wheels.push({ g: w, rect: r, lines: ls, front: i < 2, ph: 0 });
      });
      mk('rect', { x: -56, y: -105, width: 112, height: 210, rx: 28, fill: color, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 3 }, g);
      mk('path', { d: 'M -44 -52 Q 0 -66 44 -52 L 38 -18 Q 0 -26 -38 -18 Z', fill: '#1d2a3f' }, g);
      mk('rect', { x: -40, y: -14, width: 80, height: 64, rx: 10, fill: 'rgba(255,255,255,.18)' }, g);
      mk('path', { d: 'M -38 56 Q 0 62 38 56 L 42 80 Q 0 88 -42 80 Z', fill: '#1d2a3f' }, g);
      [-34, 34].forEach(function (x) {
        mk('rect', { x: x - 12, y: -104, width: 24, height: 8, rx: 3, fill: '#fff4b8' }, g);
        c.lights.push(mk('rect', { x: x - 13, y: 97, width: 26, height: 8, rx: 3, fill: '#6b1010' }, g));
      });
      return c;
    }
    function wheels(c, phase, lockedAll, steerDeg) {
      c.wheels.forEach(function (w) {
        if (!lockedAll) w.ph = phase;
        w.lines.forEach(function (l, k) { var y = ((k * 16 + w.ph) % 48 + 48) % 48 - 24; l.setAttribute('y1', y); l.setAttribute('y2', y); l.setAttribute('opacity', Math.abs(y) > 20 ? 0 : 1); });
        w.rect.setAttribute('stroke', lockedAll ? '#ff3b30' : '#141519');
        w.g.setAttribute('transform', w.front ? 'rotate(' + steerDeg.toFixed(1) + ')' : '');
      });
    }
    function brakeLights(c, on) { c.lights.forEach(function (l) { l.setAttribute('fill', on ? '#ff2a2a' : '#6b1010'); }); }

    /* ---------- the test-drive scene: road on the left, the driver's controls on the right ---------- */
    function drawDrive(o) {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = FIRE + '<clipPath id="bdclip"><rect x="0" y="0" width="1100" height="900"/></clipPath>';
      var R = mk('g', { 'clip-path': 'url(#bdclip)' }, svg), y, i;
      mk('rect', { x: 0, y: 0, width: 1100, height: 900, fill: o.wet ? '#2c5229' : '#3f7a37' }, R);
      mk('rect', { x: 250, y: 0, width: 600, height: 900, fill: o.wet ? '#2a2d34' : '#4a4d55' }, R);
      mk('rect', { x: 262, y: 0, width: 8, height: 900, fill: '#e9e9e9' }, R);
      mk('rect', { x: 830, y: 0, width: 8, height: 900, fill: '#e9e9e9' }, R);
      var Pg = mk('g', {}, R);
      for (y = -240; y <= 1140; y += 240) {
        [212, 876].forEach(function (x) { mk('rect', { x: x, y: y, width: 12, height: 24, fill: '#f2f2f2' }, Pg); mk('rect', { x: x, y: y, width: 12, height: 8, fill: '#ff8a1c' }, Pg); });
        if (o.wet) { mk('ellipse', { cx: 400, cy: y + 60, rx: 80, ry: 22, fill: 'rgba(170,200,235,.12)' }, Pg); mk('ellipse', { cx: 690, cy: y + 180, rx: 95, ry: 26, fill: 'rgba(170,200,235,.12)' }, Pg); }
      }
      var Dg = mk('g', {}, R);
      for (y = -120; y <= 1020; y += 120) mk('rect', { x: 546, y: y, width: 8, height: 60, fill: '#f2f2f2' }, Dg);
      var W = mk('g', {}, R), skid = mk('g', {}, W), obs = null;
      if (o.obstacle) {
        obs = mk('g', { transform: 'translate(700,' + (CY - o.obstacle) + ')' }, W);
        wheels(drawCar(obs, '#8b909a'), 0, false, 0);
        [[-46, -100], [46, -100], [-46, 100], [46, 100]].forEach(function (p) { mk('circle', { cx: p[0], cy: p[1], r: 10, fill: '#ffa31a', class: 'bd-haz' }, obs); });
        mk('path', { d: 'M 0 150 L 30 200 L -30 200 Z', fill: 'none', stroke: '#ff3b30', 'stroke-width': 7, 'stroke-linejoin': 'round' }, obs);
      }
      var carG = mk('g', { transform: 'translate(700,' + CY + ')' }, R), car = drawCar(carG, o.color); wheels(car, 0, false, 0);
      var fx = mk('g', {}, R);
      if (o.wet) {
        var rain = mk('g', { class: 'bd-rain' }, R);
        for (i = 0; i < 80; i++) { var rx = rnd(0, 1160), ry = rnd(-120, 900); mk('line', { x1: rx, y1: ry, x2: rx - 10, y2: ry + 34, stroke: 'rgba(205,225,255,.38)', 'stroke-width': 2 }, rain); }
      }
      if (o.badge) txt(R, 24, 52, o.badge, 'bd-w', 'start');
      var symT = txt(fx, 700, CY - 150, '', 'bd-w'); symT.setAttribute('opacity', 0);
      var big = txt(fx, 550, 380, '', 'bd-big');
      return { R: R, Pg: Pg, Dg: Dg, W: W, skid: skid, obs: obs, carG: carG, car: car, fx: fx, symT: symT, big: big, pn: drawPanel(!!o.steer) };
    }
    function drawPanel(steerOn) {
      var p = {}, m;
      mk('rect', { x: 1100, y: 0, width: 500, height: 900, fill: '#171a2b' }, svg);
      mk('circle', { cx: 1350, cy: 160, r: 125, fill: '#0d0f1e', stroke: '#3a4060', 'stroke-width': 6 }, svg);
      for (m = 0; m <= 60; m += 10) {
        var a = (-120 + m * 4) * Math.PI / 180, sx = Math.sin(a), cy = -Math.cos(a);
        mk('line', { x1: 1350 + sx * 100, y1: 160 + cy * 100, x2: 1350 + sx * 117, y2: 160 + cy * 117, stroke: '#c9d0e6', 'stroke-width': 4 }, svg);
        if (m % 20 === 0) txt(svg, 1350 + sx * 78, 168 + cy * 78, String(m), 'bd-pl');
      }
      p.needle = mk('line', { x1: 1350, y1: 160, x2: 1350, y2: 62, stroke: '#ff5a3c', 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
      mk('circle', { cx: 1350, cy: 160, r: 12, fill: '#ff5a3c' }, svg);
      p.mph = txt(svg, 1350, 252, '0 mph', 'bd-num');
      function light(x, label, color) {
        var r = mk('rect', { x: x, y: 300, width: 120, height: 42, rx: 10, fill: '#24283a', stroke: '#3a4060', 'stroke-width': 3 }, svg);
        var t = txt(svg, x + 60, 330, label, 'bd-pl');
        return { on: function (v) { r.setAttribute('fill', v ? color : '#24283a'); t.style.fill = v ? '#1a1200' : ''; } };
      }
      p.abs = light(1130, 'ABS', '#ffb21c'); p.brk = light(1450, 'BRAKE', '#ff4b3a');
      p.wheelG = mk('g', { transform: 'translate(1350,462)', opacity: steerOn ? 1 : 0.55 }, svg);
      p.wheel = mk('g', {}, p.wheelG);
      mk('circle', { r: 100, fill: 'none', stroke: '#30354a', 'stroke-width': 22 }, p.wheel);
      [[-92, 14], [92, 14], [0, 94]].forEach(function (q) { mk('line', { x1: 0, y1: 0, x2: q[0], y2: q[1], stroke: '#30354a', 'stroke-width': 18 }, p.wheel); });
      mk('circle', { r: 30, fill: '#262a3a', stroke: '#454b63', 'stroke-width': 4 }, p.wheel);
      mk('rect', { x: -7, y: -113, width: 14, height: 26, rx: 4, fill: '#ffcf33' }, p.wheel);
      p.wheelHit = mk('circle', { r: 128, class: steerOn ? 'bd-hit bd-grab' : 'bd-hit' }, p.wheelG);
      txt(svg, 1350, 604, steerOn ? 'Steering wheel (drag)' : 'Steering wheel', 'bd-pl');
      mk('rect', { x: 1150, y: 880, width: 400, height: 12, fill: '#3a3f55' }, svg);
      p.arm = mk('line', { x1: 1350, y1: 632, x2: 1350, y2: 740, stroke: '#565c73', 'stroke-width': 14, 'stroke-linecap': 'round' }, svg);
      p.pad = mk('g', {}, svg);
      mk('rect', { x: 1285, y: 735, width: 130, height: 56, rx: 12, fill: '#41475e', stroke: '#8b93ad', 'stroke-width': 4 }, p.pad);
      txt(p.pad, 1350, 772, 'HOLD', 'bd-pl');
      txt(svg, 1210, 700, 'Brake pedal', 'bd-pl');
      p.pedalHit = mk('rect', { x: 1140, y: 625, width: 420, height: 275, class: 'bd-hit' }, svg);
      p.pedalHit.addEventListener('pointerdown', function (ev) { ev.preventDefault(); try { p.pedalHit.setPointerCapture(ev.pointerId); } catch (e) {} brakeDown(ev); });
      p.pedalHit.addEventListener('pointerup', brakeUp); p.pedalHit.addEventListener('pointercancel', brakeUp);
      if (steerOn) {
        var x0 = null;
        p.wheelHit.addEventListener('pointerdown', function (ev) { if (!(D && D.live)) return; ev.preventDefault(); try { p.wheelHit.setPointerCapture(ev.pointerId); } catch (e) {} x0 = toSvg(ev).x; IN.drag = 0; });
        p.wheelHit.addEventListener('pointermove', function (ev) { if (x0 === null) return; IN.drag = clamp((toSvg(ev).x - x0) / 140, -1, 1); });
        var up = function () { x0 = null; IN.drag = null; };
        p.wheelHit.addEventListener('pointerup', up); p.wheelHit.addEventListener('pointercancel', up);
      }
      return p;
    }
    function setSpeed(v) {
      var mph = v * 35 / 480, a = (-120 + Math.min(60, mph) * 4) * Math.PI / 180;
      S.pn.needle.setAttribute('x2', (1350 + Math.sin(a) * 98).toFixed(1)); S.pn.needle.setAttribute('y2', (160 - Math.cos(a) * 98).toFixed(1));
      S.pn.mph.textContent = Math.round(mph) + ' mph';
    }
    function setPedal(travel, sx, sy) {
      S.pn.pad.setAttribute('transform', 'translate(' + (sx || 0).toFixed(1) + ',' + (travel * 85 + (sy || 0)).toFixed(1) + ')');
      S.pn.arm.setAttribute('y2', (740 + travel * 85 + (sy || 0)).toFixed(1)); S.pn.arm.setAttribute('x2', (1350 + (sx || 0)).toFixed(1));
    }
    function scroll(s) {
      S.Dg.setAttribute('transform', 'translate(0,' + (s % 120).toFixed(1) + ')');
      S.Pg.setAttribute('transform', 'translate(0,' + (s % 240).toFixed(1) + ')');
      S.W.setAttribute('transform', 'translate(0,' + s.toFixed(1) + ')');
    }
    function padPair(parent, x, baseY, hIn, hOut, labels) {
      [[x, hIn, 'Inner pad'], [x + 250, hOut, 'Outer pad']].forEach(function (p) {
        mk('rect', { x: p[0], y: baseY - 16, width: 180, height: 16, rx: 3, fill: '#9aa0aa', stroke: '#5f646e', 'stroke-width': 2 }, parent);
        if (p[1] > 0) mk('rect', { x: p[0] + 6, y: baseY - 16 - p[1], width: 168, height: p[1], rx: 3, fill: '#8a5a3c' }, parent);
        else for (var i = 0; i < 6; i++) mk('line', { x1: p[0] + 14 + i * 27, y1: baseY - 14, x2: p[0] + 30 + i * 27, y2: baseY - 4, stroke: '#ff9a3c', 'stroke-width': 3 }, parent);
        if (labels) txt(parent, p[0] + 90, baseY + 28, p[2], 'bd-lbl');
      });
    }

    /* ================= Part 1: customer cars ================= */
    function makeCase(id) {
      var c = {}, k; for (k in CAUSES[id]) c[k] = CAUSES[id][k];
      c.id = id; c.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      if (id === 'pull') { c.dir = Math.random() < 0.5 ? -1 : 1; c.complaint = 'When I brake, the car pulls to the ' + (c.dir < 0 ? 'left' : 'right') + '.'; }
      return c;
    }
    function start() {
      halt(); D = null; P = null;
      st = { mistakes: 0, ci: 0, cases: shuffle(['squeal', 'grind', 'pulse', 'pull', 'soft', 'uneven']).slice(0, 5).map(makeCase), log: [], where: '', abs: '', park: '' };
      startCase();
    }
    function startCase() {
      halt(); D = null; setCtl(null);
      var c = st.cases[st.ci];
      st.cur = { c: c, first: null, fixMiss: 0 };
      st.where = 'Car ' + (st.ci + 1) + ' of ' + st.cases.length; showStats();
      orderEl.innerHTML = '<div class="bd-order">📋 <b>Work order, car ' + (st.ci + 1) + '.</b> The customer says: “' + ui.esc(c.complaint) + '”' + ui.sayBtn('Work order. The customer says: ' + c.complaint, 'Read') + '</div>';
      S = drawDrive({ color: c.color }); setSpeed(0); setPedal(0);
      fb.innerHTML = '';
      step('Read the work order. Then tap Start the test drive below.');
      button('🚗 Start the test drive', 'primary', function () { testDrive(c); });
    }
    function testDrive(c) {
      halt(); act.innerHTML = ''; fb.innerHTML = '';
      S = drawDrive({ color: c.color }); setSpeed(0); setPedal(0);
      setCtl('test');
      D = { mode: 'test', live: true, c: c, v: 0, s: 0, x: 700, yaw: 0, pedal: 0, phase: 'cruise', braked: false, pph: 0, sp: 0 };
      step('Driving at 35 mph… get ready to brake.', []);
      snd.road = noiseLoop('lowpass', 380);
      if (c.id === 'squeal' || c.id === 'uneven') snd.sq = oscLoop('sine', 3300, 90, 7);
      if (c.id === 'grind') { snd.gr = noiseLoop('bandpass', 190, 0.9); snd.gr2 = oscLoop('sawtooth', 52); }
      run(tickTest);
    }
    function tickTest(dt) {
      var c = D.c, braking = false, decel = 0, sx = 0, sym = '';
      if (D.phase === 'cruise') {
        D.v = Math.min(480, D.v + 520 * dt);
        if (D.v >= 480) { D.phase = 'ready'; step('Press and HOLD the brake pedal until the car stops.', [S.pn.pad, byId('bdb')]); }
      } else {
        braking = IN.brake && D.v > 0;
        if (braking) { D.braked = true; decel = c.id === 'soft' ? 115 : 290; } else decel = 30;
        D.v = Math.max(0, D.v - decel * dt);
      }
      D.s += D.v * dt;
      if (IN.brake && D.phase === 'ready') {
        if (c.id === 'soft') D.pedal = Math.min(0.97, D.pedal + (D.pedal < 0.5 ? 3 : 0.3) * dt);
        else D.pedal += (0.4 - D.pedal) * Math.min(1, dt * 14);
      } else D.pedal += (0 - D.pedal) * Math.min(1, dt * 10);
      var lvl = braking ? Math.min(1, D.v / 160 + 0.25) : 0;
      sndSet('road', 0.05 * D.v / 480 + 0.004);
      sndSet('sq', (c.id === 'uneven' ? 0.02 : 0.03) * lvl);
      sndSet('gr', 0.7 * lvl); sndSet('gr2', 0.05 * lvl);
      if (braking) {
        if (c.id === 'squeal' || c.id === 'uneven') sym = 'SQUEEEEE!';
        if (c.id === 'grind') { sym = 'GRRRRRR!'; D.sp += dt; if (D.sp > 0.06) { D.sp = 0; spark(S.fx, D.x + (Math.random() < 0.5 ? -62 : 62), CY - 50, true); } }
        if (c.id === 'pulse') {
          var before = Math.sin(D.pph); D.pph += dt * (2 + 7 * D.v / 480) * Math.PI * 2;
          if (before < 0 && Math.sin(D.pph) >= 0) { FX.tone(70, 0.09, 0.3, 'sine'); FX.noise(0.05, 0.12, 300); }
          sx = Math.sin(D.pph) * 9; sym = 'Thump, thump, thump…';
        }
        if (c.id === 'pull') { D.x += c.dir * 75 * dt * Math.min(1, D.v / 200 + 0.3); D.yaw += (c.dir * 8 - D.yaw) * Math.min(1, dt * 4); sym = c.dir < 0 ? '← Pulling LEFT' : 'Pulling RIGHT →'; }
        if (c.id === 'soft') sym = D.pedal > 0.8 ? 'Pedal almost on the floor!' : 'Pedal sinking…';
      } else D.yaw += (0 - D.yaw) * Math.min(1, dt * 3);
      S.carG.setAttribute('transform', 'translate(' + (D.x + sx * 0.35).toFixed(1) + ',' + CY + ') rotate(' + D.yaw.toFixed(2) + ')');
      wheels(S.car, D.s * 0.5, false, 0); brakeLights(S.car, IN.brake);
      scroll(D.s); setSpeed(D.v); setPedal(D.pedal, sx, c.id === 'pulse' && braking ? Math.abs(sx) * 0.4 : 0);
      S.pn.wheel.setAttribute('transform', 'rotate(' + (sx * 0.5).toFixed(1) + ')');
      S.symT.textContent = sym; S.symT.setAttribute('opacity', sym ? 1 : 0); S.symT.setAttribute('x', D.x);
      if (D.phase === 'ready' && D.v === 0) stopTest();
    }
    function stopTest() {
      var c = D.c; D.live = false; halt(); setCtl(null); setPedal(0); brakeLights(S.car, false);
      S.symT.setAttribute('opacity', 0);
      if (!D.braked) {
        step('You never braked. Tap Drive it again below.');
        say('<b>The car rolled to a stop by itself.</b> To find a brake problem, you have to brake. Drive it again and HOLD the brake pedal.', null, 'bad');
        return button('🔁 Drive it again', 'primary', function () { testDrive(c); });
      }
      if (c.id === 'uneven') {
        var g = mk('g', {}, S.fx);
        mk('rect', { x: 270, y: 80, width: 560, height: 330, rx: 18, fill: '#fbfaf6', stroke: '#333', 'stroke-width': 3 }, g);
        txt(g, 550, 128, 'The tech pulled the wheel and found:', 'bd-lbl');
        padPair(g, 330, 330, 4, 32, true);
      }
      diagnose(c);
    }
    function diagnose(c) {

      var pool = ['squeal', 'grind', 'pulse', 'pull', 'soft', 'uneven'].filter(function (k) { return k !== c.id && c.excl.indexOf(k) < 0; });
      var opts = shuffle(pool).slice(0, 3); if (c.id === 'pulse') opts[2] = 'abs';
      opts.push(c.id); opts = shuffle(opts);
      act.innerHTML = '<p class="bd-q"><b>What is causing ' + ui.esc(c.feel) + '?</b></p><div class="choices">' + opts.map(function (k) { return '<button class="choice" data-k="' + k + '">🔎 ' + ui.esc(CAUSES[k].label) + '</button>'; }).join('') + '</div>' +
        '<div class="actions"><button class="btn" id="bdagain">🔁 Drive it again</button></div>';
      document.getElementById('bdagain').onclick = function () { testDrive(c); };
      step('What is causing ' + c.feel + '? Pick below the picture.', choiceBtns());
      [].forEach.call(act.querySelectorAll('.choice'), function (b) {
        b.onclick = function () {
          var k = b.dataset.k;
          [].forEach.call(act.querySelectorAll('.choice'), function (x) { x.disabled = true; if (x.dataset.k === c.id) x.classList.add('right'); });
          if (k === c.id) { if (st.cur.first === null) st.cur.first = true; say('<b>✓ Right: ' + ui.esc(c.label) + '.</b> ' + ui.esc(c.why), null, 'good'); }
          else {
            st.cur.first = false; miss(); b.classList.add('wrong');
            say('<b>✗ Not that one.</b> “' + ui.esc(CAUSES[k].label) + '” shows up as ' + ui.esc(CAUSES[k].feel) + '. This car had ' + ui.esc(c.feel) + '.' +
              '<div class="rightans">The cause: <b>' + ui.esc(c.label) + '</b>. ' + ui.esc(c.why) + '</div>', null, 'bad');
          }
          var a = document.getElementById('bdagain'); if (a && a.parentNode) a.parentNode.remove();
          var d = document.createElement('div'); d.className = 'actions'; d.innerHTML = '<button class="btn primary">🔧 Take it into the shop and fix it</button>';
          act.appendChild(d); d.firstChild.onclick = function () { shop(c); };
          step('Tap Take it into the shop below.', [d.firstChild]);
        };
      });
    }

    /* ---- the repair shop ---- */
    function drawIcon(k, g) {
      if (k === 'pads') [0, 1].forEach(function (i) { var bx = 30 + i * 92; mk('rect', { x: bx, y: 104, width: 80, height: 14, rx: 3, fill: '#9aa0aa', stroke: '#5f646e', 'stroke-width': 2 }, g); mk('rect', { x: bx + 4, y: 64, width: 72, height: 40, rx: 4, fill: '#8a5a3c' }, g); });
      if (k === 'rotor') { mk('circle', { cx: 116, cy: 84, r: 60, fill: '#b3b7bf', stroke: '#6f747d', 'stroke-width': 4 }, g); mk('circle', { cx: 116, cy: 84, r: 26, fill: '#7e838c' }, g); for (var i = 0; i < 5; i++) { var a = i * 1.2566; mk('circle', { cx: 116 + Math.cos(a) * 14, cy: 84 + Math.sin(a) * 14, r: 4, fill: '#33363c' }, g); } }
      if (k === 'caliper') { mk('rect', { x: 70, y: 28, width: 92, height: 112, rx: 24, fill: '#c8372d', stroke: '#7a1d17', 'stroke-width': 4 }, g); mk('circle', { cx: 116, cy: 58, r: 9, fill: '#d9dce1' }, g); mk('circle', { cx: 116, cy: 112, r: 9, fill: '#d9dce1' }, g); }
      if (k === 'hose') { mk('path', { d: 'M 34 118 C 74 18, 150 150, 198 46', fill: 'none', stroke: '#1b1b1b', 'stroke-width': 15, 'stroke-linecap': 'round' }, g); mk('rect', { x: 22, y: 110, width: 26, height: 22, rx: 4, fill: '#c9ccd2' }, g); mk('rect', { x: 186, y: 32, width: 26, height: 22, rx: 4, fill: '#c9ccd2' }, g); }
      if (k === 'fluid') { mk('rect', { x: 98, y: 20, width: 36, height: 22, rx: 4, fill: '#2c2c2c' }, g); mk('rect', { x: 80, y: 40, width: 72, height: 104, rx: 14, fill: '#f3e6b0', stroke: '#8d7b3c', 'stroke-width': 4 }, g); mk('rect', { x: 88, y: 76, width: 56, height: 32, rx: 4, fill: '#fff' }, g); txt(g, 116, 99, 'DOT', 'bd-lbl'); }
      if (k === 'bleed') { mk('path', { d: 'M 30 120 L 110 40', stroke: '#8f949d', 'stroke-width': 16, 'stroke-linecap': 'round' }, g); mk('circle', { cx: 112, cy: 38, r: 18, fill: 'none', stroke: '#8f949d', 'stroke-width': 10 }, g); mk('path', { d: 'M 118 44 C 170 40, 150 110, 178 110', fill: 'none', stroke: 'rgba(120,180,230,.9)', 'stroke-width': 7 }, g); mk('rect', { x: 160, y: 100, width: 46, height: 48, rx: 6, fill: 'rgba(200,230,255,.6)', stroke: '#6a8fb0', 'stroke-width': 3 }, g); }
      if (k === 'grease') { mk('rect', { x: 40, y: 64, width: 120, height: 40, rx: 10, fill: '#2f6fd6', stroke: '#1b4a99', 'stroke-width': 3 }, g); mk('path', { d: 'M 160 72 L 196 80 L 196 88 L 160 96 Z', fill: '#d9dce1' }, g); mk('rect', { x: 26, y: 60, width: 18, height: 48, rx: 4, fill: '#1b4a99' }, g); }
    }
    function shop(c) {
      halt(); D = null; setCtl(null); fb.innerHTML = ''; act.innerHTML = '';
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg); defs.innerHTML = FIRE + '<radialGradient id="bdrot"><stop offset=".3" stop-color="#c4c8cf"/><stop offset="1" stop-color="#9599a2"/></radialGradient>';
      var F = { c: c, done: {}, sel: null, items: {} }, i; st.F = F;
      mk('rect', { x: 0, y: 0, width: 1100, height: 900, fill: '#d3d8e1' }, svg);
      mk('rect', { x: 0, y: 770, width: 1100, height: 130, fill: '#a9afba' }, svg);
      /* tech notes */
      mk('rect', { x: 24, y: 20, width: 640, height: 118, rx: 12, fill: '#fffdf4', stroke: '#c8b98a', 'stroke-width': 3 }, svg);
      txt(svg, 44, 54, '📋 Tech notes', 'bd-lbl', 'start');
      c.notes.forEach(function (n, j) { txt(svg, 44, 88 + j * 32, n, 'bd-lbl', 'start'); });
      /* rotor */
      F.rotor = mk('circle', { cx: 420, cy: 480, r: 220, fill: 'url(#bdrot)', stroke: '#6f747d', 'stroke-width': 6 }, svg);
      F.marks = mk('g', {}, svg);
      if (c.id === 'grind') for (i = 0; i < 7; i++) mk('circle', { cx: 420, cy: 480, r: 125 + i * 13, fill: 'none', stroke: i % 2 ? '#5c6068' : '#7a6a5c', 'stroke-width': i % 3 ? 3 : 6 }, F.marks);
      if (c.id === 'pulse') [[0.6, 1], [2.4, 0.8], [4.3, 1.1]].forEach(function (p) { mk('ellipse', { cx: 420 + Math.cos(p[0]) * 170, cy: 480 + Math.sin(p[0]) * 170, rx: 48 * p[1], ry: 30 * p[1], fill: 'rgba(70,90,170,.33)', transform: 'rotate(' + (p[0] * 57.3 + 90) + ' ' + (420 + Math.cos(p[0]) * 170) + ' ' + (480 + Math.sin(p[0]) * 170) + ')' }, F.marks); });
      mk('circle', { cx: 420, cy: 480, r: 92, fill: '#80858e', stroke: '#5f646e', 'stroke-width': 4 }, svg);
      for (i = 0; i < 5; i++) { var a = i * 1.2566 - 1.57; mk('circle', { cx: 420 + Math.cos(a) * 52, cy: 480 + Math.sin(a) * 52, r: 11, fill: '#d9dce1', stroke: '#5f646e', 'stroke-width': 2 }, svg); }
      txt(svg, 420, 238, 'Rotor', 'bd-w');
      /* hose + steel line + master cylinder + reservoir */
      mk('path', { d: 'M 910 360 L 910 420 L 860 420', fill: 'none', stroke: '#9ba1ab', 'stroke-width': 8 }, svg);
      F.hose = mk('path', { d: 'M 655 352 C 690 280, 800 300, 860 420', fill: 'none', stroke: '#1b1b1b', 'stroke-width': 16, 'stroke-linecap': 'round' }, svg);
      F.crack = mk('g', {}, svg);
      if (c.id === 'soft') mk('path', { d: 'M 738 304 L 748 316 L 740 322 L 752 332', fill: 'none', stroke: '#e8b13a', 'stroke-width': 4 }, F.crack);
      txt(svg, 735, 268, 'Brake hose', 'bd-w');
      mk('rect', { x: 820, y: 320, width: 180, height: 42, rx: 8, fill: '#6e737c', stroke: '#4b4f57', 'stroke-width': 3 }, svg);
      mk('rect', { x: 840, y: 170, width: 140, height: 152, rx: 12, fill: 'rgba(245,245,240,.75)', stroke: '#777', 'stroke-width': 4 }, svg);
      var low = c.id === 'soft';
      F.lvl = mk('rect', { x: 846, y: low ? 284 : 202, width: 128, height: low ? 34 : 116, fill: '#e8c766', opacity: 0.85 }, svg);
      mk('line', { x1: 840, y1: 214, x2: 980, y2: 214, stroke: '#333', 'stroke-width': 3 }, svg); txt(svg, 990, 222, 'MAX', 'bd-lbl', 'start');
      mk('line', { x1: 840, y1: 270, x2: 980, y2: 270, stroke: '#333', 'stroke-width': 3 }, svg); txt(svg, 990, 278, 'MIN', 'bd-lbl', 'start');
      mk('rect', { x: 880, y: 152, width: 60, height: 20, rx: 4, fill: '#2c2c2c' }, svg);
      txt(svg, 910, 140, 'Fluid reservoir', 'bd-w');
      /* caliper */
      F.cal = mk('rect', { x: 588, y: 350, width: 112, height: 240, rx: 26, fill: c.id === 'pull' ? '#8b4a2b' : '#c8372d', stroke: '#6d1c16', 'stroke-width': 5 }, svg);
      mk('rect', { x: 600, y: 336, width: 22, height: 20, rx: 4, fill: '#c9ccd2', stroke: '#666', 'stroke-width': 2 }, svg);
      F.pins = [380, 560].map(function (y) { return mk('circle', { cx: 688, cy: y, r: 13, fill: c.id === 'uneven' ? '#7a4a22' : '#d9dce1', stroke: '#444', 'stroke-width': 3 }, svg); });
      F.tag = mk('g', {}, svg);
      if (c.id === 'pull') { mk('rect', { x: 600, y: 452, width: 88, height: 36, rx: 6, fill: '#fff3b0', stroke: '#7a5a00', 'stroke-width': 2 }, F.tag); txt(F.tag, 644, 478, 'STUCK', 'bd-lbl'); }
      txt(svg, 646, 628, 'Caliper', 'bd-w');
      /* old pads on the bench */
      mk('rect', { x: 20, y: 760, width: 600, height: 128, rx: 10, fill: '#8a6a4a', stroke: '#5a4430', 'stroke-width': 3 }, svg);
      txt(svg, 40, 792, 'Pads from this car', 'bd-w', 'start');
      F.padG = mk('g', {}, svg); padPair(F.padG, 60, 856, c.pads[0], c.pads[1], false);
      F.fx = mk('g', {}, svg);
      /* drips from a cracked hose */
      if (c.id === 'soft') F.drip = setInterval(function () {
        if (!alive() || F.done.hose) { clearInterval(F.drip); return; }
        var d = mk('circle', { cx: 746, cy: 330, r: 7, fill: '#e8c766' }, F.fx);
        var an = anim(d, [{ transform: 'translate(0,0)' }, { transform: 'translate(0,500px)' }], { duration: 900, easing: 'ease-in', fill: 'forwards' });
        if (an) an.onfinish = function () { d.remove(); }; else setTimeout(function () { d.remove(); }, 900);
      }, 450);
      /* drop targets */
      F.rings = {
        brake: mk('circle', { cx: 600, cy: 470, r: 150, class: 'bd-ring' }, svg),
        res: mk('circle', { cx: 910, cy: 245, r: 100, class: 'bd-ring' }, svg)
      };
      Object.keys(F.rings).forEach(function (k) { F.rings[k].addEventListener('click', function () { if (F.sel) { var it = F.sel; unpick(F); dropItem(F, it, k); } }); });
      /* shelf */
      mk('rect', { x: 1100, y: 0, width: 500, height: 900, fill: '#2a2f45' }, svg);
      txt(svg, 1350, 40, 'Parts shelf', 'bd-pl');
      SHELF.forEach(function (k, idx) { F.items[k] = makeItem(F, k, idx); });
      st.where = 'Car ' + (st.ci + 1) + ': repair'; showStats();
      shopBar(F);
      say('<b>Repair:</b> ' + ui.esc(c.notes.join(' ')) + (c.fix.length > 1 ? ' This one needs ' + c.fix.length + ' things.' : ''), null, '');
    }
    function shopBar(F) {
      if (F.sel) return step('Now tap where it goes: the brake or the fluid reservoir.', [F.rings.brake, F.rings.res]);
      step(F.c.order ? 'Drag the right parts, in order, onto the brake or reservoir.' : 'Drag the right part from the shelf onto the brake.',
        Object.keys(F.items).filter(function (k) { return !F.items[k].used; }).map(function (k) { return F.items[k].g; }));
    }
    function makeItem(F, k, idx) {
      var col = idx % 2, row = Math.floor(idx / 2), it = { k: k, hx: 1112 + col * 244, hy: 58 + row * 208 };
      it.g = mk('g', { class: 'bd-item', tabindex: 0, role: 'button', 'aria-label': ITEMS[k].label }, svg);
      mk('rect', { x: 0, y: 0, width: 232, height: 196, rx: 16, fill: '#f4f1ea', stroke: '#8d8a83', 'stroke-width': 3, class: 'bd-cell' }, it.g);
      drawIcon(k, it.g);
      txt(it.g, 116, 180, ITEMS[k].label, 'bd-lbl');
      pos(it, it.hx, it.hy);
      var grab = null;
      it.g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(F, it); } });
      it.g.addEventListener('pointerdown', function (ev) {
        if (it.used || F.busy) return;
        ev.preventDefault(); FX.audio();
        var p = toSvg(ev); grab = { dx: p.x - it.x, dy: p.y - it.y, sx: it.x, sy: it.y };
        svg.appendChild(it.g); it.g.setPointerCapture(ev.pointerId);
        it.g.classList.add('drag'); svg.classList.add('dragging');
      });
      it.g.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev); pos(it, p.x - grab.dx, p.y - grab.dy);
        var n = nearT(F, it); Object.keys(F.rings).forEach(function (r) { F.rings[r].classList.toggle('near', r === n); });
      });
      function up() {
        if (!grab) return; var g0 = grab; grab = null; it.g.classList.remove('drag'); svg.classList.remove('dragging');
        Object.keys(F.rings).forEach(function (r) { F.rings[r].classList.remove('near'); });
        if (Math.hypot(it.x - g0.sx, it.y - g0.sy) < 12) { pos(it, g0.sx, g0.sy); return pick(F, it); }
        var n = nearT(F, it); if (!n) return home(it);
        dropItem(F, it, n);
      }
      it.g.addEventListener('pointerup', up); it.g.addEventListener('pointercancel', up);
      return it;
    }
    function pos(it, x, y) { it.x = x; it.y = y; it.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')'); }
    function home(it) {
      var from = [it.x, it.y], t0 = performance.now();
      (function f(now) { var k = Math.min(1, (now - t0) / 320), e = 1 - Math.pow(1 - k, 3); pos(it, from[0] + (it.hx - from[0]) * e, from[1] + (it.hy - from[1]) * e); if (k < 1) requestAnimationFrame(f); })(t0);
    }
    function nearT(F, it) {
      var cx = it.x + 116, cy = it.y + 98, best = null, bd = 230;
      [['brake', 600, 470], ['res', 910, 245]].forEach(function (t) { var d = Math.hypot(t[1] - cx, t[2] - cy); if (d < bd) { bd = d; best = t[0]; } });
      return best;
    }
    function unpick(F) { if (F.sel) F.sel.g.classList.remove('sel'); F.sel = null; svg.classList.remove('picking'); shopBar(F); }
    function pick(F, it) {
      if (it.used) return;
      if (F.sel === it) return unpick(F);
      unpick(F); F.sel = it; it.g.classList.add('sel'); svg.classList.add('picking');
      fb.innerHTML = '<div class="msg">' + ui.esc(ITEMS[it.k].label) + ' picked up. Now tap where it goes: the brake or the fluid reservoir.</div>';
      shopBar(F);
    }
    function dropItem(F, it, tk) {
      var c = F.c, k = it.k, need = c.fix.indexOf(k) >= 0;
      if (k === 'fluid' && tk === 'brake') {
        home(it); miss(); st.cur.fixMiss++; splash(F);
        return say('<b>💦 Splash!</b> You poured brake fluid onto the pads and rotor. Fluid-soaked pads are <b>contaminated</b>: they don’t grip, and the car pulls to one side. They have to be replaced.' +
          '<div class="rightans">Brake fluid goes only in the <b>reservoir</b> on the master cylinder. Wipe any spill right away (it eats paint, too).</div>', null, 'bad');
      }
      if (tk === 'res' && k !== 'fluid') {
        home(it); miss(); st.cur.fixMiss++;
        return say('<b>✗ Not in there.</b> Only brake fluid goes in the reservoir. ' + ui.esc(ITEMS[k].label) + ' goes on the brake at the wheel.' +
          '<div class="rightans">This car needs: ' + ui.esc(c.fixText) + '.</div>', null, 'bad');
      }
      if (!need) {
        home(it); miss(); st.cur.fixMiss++;
        var why = k === 'fluid' ? 'The fluid is already between MIN and MAX, so adding more won’t fix ' + c.feel + '.' : ITEMS[k].does + ' That isn’t this car’s problem.';
        return say('<b>✗ Not this one.</b> ' + ui.esc(why) + '<div class="rightans">This car needs: ' + ui.esc(c.fixText) + '.</div>', null, 'bad');
      }
      if (F.done[k]) { home(it); return say('That part of the job is already done.', null, ''); }
      if (c.order) {
        var next = c.fix.filter(function (x) { return !F.done[x]; })[0];
        if (k !== next) {
          home(it); miss(); st.cur.fixMiss++;
          var hint = next === 'hose' ? 'Fix the leak first. New fluid would just leak out, and air would get back in.' : 'Fill the reservoir first. Bleeding with low fluid pulls even more air into the lines.';
          return say('<b>✗ Wrong order.</b> ' + hint + '<div class="rightans">The order: new hose, then fill the fluid, then bleed out the air.</div>', null, 'bad');
        }
      }
      F.done[k] = 1; it.used = true; it.g.classList.add('used'); home(it); FX.sfx.clip(); shopBar(F);
      applyFix(F, k);
      var left = c.fix.filter(function (x) { return !F.done[x]; });
      if (!left.length) { F.busy = true; step('Fixed it! Watch…', []); return setTimeout(function () { if (alive()) caseDone(F); }, 900); }
      var nice = { pads: 'New pads in.', rotor: 'New rotor on: smooth and even.', caliper: 'New caliper on.', hose: 'Leak fixed: new hose on.', fluid: 'Fluid filled to MAX.', bleed: 'Air bled out.', grease: 'Slide pins cleaned and greased: the caliper slides again.' }[k];
      say('<b>✓ ' + ui.esc(nice) + '</b> Keep going: ' + left.length + ' more.', null, 'good');
    }
    function splash(F) {
      for (var i = 0; i < 22; i++) {
        var a = rnd(0, Math.PI * 2), d = rnd(40, 170), dot = mk('circle', { cx: 560, cy: 470, r: rnd(5, 12), fill: '#e8c766' }, F.fx);
        anim(dot, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 60) + 'px)', opacity: 0.2 }], { duration: rnd(500, 900), easing: 'ease-out', fill: 'forwards' });
      }
      var stain = mk('ellipse', { cx: 540, cy: 480, rx: 110, ry: 70, fill: 'rgba(200,160,60,.45)' }, F.fx);
      FX.noise(0.4, 0.4, 900); shake();
      var t = popText(F.fx, 560, 400, 'SPLASH!');
      setTimeout(function () { stain.remove(); t.remove(); }, 2600);
    }
    function applyFix(F, k) {
      var c = F.c, i;
      if (k === 'pads') { F.padG.innerHTML = ''; padPair(F.padG, 60, 856, 34, 34, false); anim(F.padG, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 }); }
      if (k === 'rotor') { anim(F.marks, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }); anim(F.rotor, [{ filter: 'brightness(1.5)' }, { filter: 'brightness(1)' }], { duration: 800 }); }
      if (k === 'caliper') { F.cal.setAttribute('fill', '#d8402f'); F.tag.innerHTML = ''; anim(F.cal, [{ filter: 'brightness(1.6)' }, { filter: 'brightness(1)' }], { duration: 800 }); }
      if (k === 'hose') { F.crack.innerHTML = ''; anim(F.hose, [{ stroke: '#4a4a4a' }, { stroke: '#1b1b1b' }], { duration: 800 }); }
      if (k === 'fluid') tween(1100, function (e) { F.lvl.setAttribute('y', (284 - 82 * e).toFixed(1)); F.lvl.setAttribute('height', (34 + 82 * e).toFixed(1)); });
      if (k === 'bleed') {
        mk('path', { d: 'M 611 338 C 590 250, 700 230, 740 250', fill: 'none', stroke: 'rgba(120,180,230,.9)', 'stroke-width': 7 }, F.fx);
        mk('rect', { x: 720, y: 236, width: 56, height: 70, rx: 8, fill: 'rgba(220,240,255,.7)', stroke: '#6a8fb0', 'stroke-width': 3 }, F.fx);
        for (i = 0; i < 12; i++) {
          var b = mk('circle', { cx: 735 + (i % 4) * 9, cy: 296, r: rnd(3, 6), fill: 'none', stroke: '#fff', 'stroke-width': 2 }, F.fx);
          anim(b, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(0,-48px)', opacity: 0 }], { duration: 700, delay: i * 110, fill: 'both' });
        }
        txt(F.fx, 748, 336, 'air out', 'bd-lbl');
      }
      if (k === 'grease') { F.pins.forEach(function (p) { p.setAttribute('fill', '#e9ecef'); }); tween(600, function (e) { F.pins.forEach(function (p) { p.setAttribute('r', (20 - 7 * e).toFixed(1)); }); }); }
    }
    function caseDone(F) {
      var c = F.c;
      st.log.push({ c: c, first: st.cur.first, fixMiss: st.cur.fixMiss });
      if (F.drip) clearInterval(F.drip);
      step('Fixed! ' + (st.ci + 1 < st.cases.length ? 'Tap Next customer below.' : 'Tap Next: ABS on a wet road below.'));
      say('<b>✓ Fixed!</b> ' + ui.esc(c.fixed) + '<div class="rightans"><b>' + ui.esc(c.short) + '</b> = ' + ui.esc(c.label) + '. Fix: ' + ui.esc(c.fixText) + '.</div>', null, 'good');
      st.ci++;
      if (st.ci < st.cases.length) button('🚗 Next customer', 'primary', startCase);
      else button('🌧️ Next: ABS on a wet road', 'primary', absIntro);
    }

    /* ================= Part 2: ABS on a wet road ================= */
    var OBS = 700, TS = 0.6; /* stalled car this far ahead; slow motion */
    function absIntro() {
      halt(); D = null; setCtl(null); orderEl.innerHTML = '';
      st.where = 'ABS on a wet road'; showStats();
      S = drawDrive({ color: '#2f6fd6', wet: true, obstacle: OBS, badge: 'Run 1: NO ABS', steer: true }); setSpeed(480); setPedal(0);
      step('Read the plan below the picture. Then tap Run 1.');
      say('<b>Rain, 35 mph, and a car is stalled in your lane.</b> Your job: press the brake HARD, hold it, and steer LEFT around the stalled car. (It runs in slow motion so you can see what happens.)' +
        '<div class="rightans"><b>Controls:</b> hold the brake pedal (with a mouse, click it once to hold it down and again to let go). Drag the steering wheel or use the ◀ ▶ buttons. Keyboard: ↓ or Space = brake, ← → = steer.</div>', null, '');
      button('▶ Run 1: car WITHOUT ABS', 'primary', function () { absRun(false); });
    }
    function absRun(withAbs) {
      halt(); fb.innerHTML = ''; act.innerHTML = '';
      S = drawDrive({ color: '#2f6fd6', wet: true, obstacle: OBS, badge: withAbs ? 'Run 2: WITH ABS' : 'Run 1: NO ABS', steer: true });
      setSpeed(480); setPedal(0);
      setCtl('abs');
      D = { mode: 'abs', abs: withAbs, live: true, v: 480, s: 0, x: 700, yaw: 0, steer: 0, phase: 'count', cnt: 2.4, pressed: false, released: false, steered: false, ab: 0, pon: false, side: false };
      step((withAbs ? 'Run 2, WITH ABS' : 'Run 1, NO ABS') + ': at GO, hold the brake and steer left.', [S.pn.pad, S.pn.wheelG, byId('bdb'), byId('bdl'), byId('bdr')]);
      snd.road = noiseLoop('lowpass', 420);
      if (!withAbs) snd.skid = noiseLoop('bandpass', 1500, 2.5);
      S.pn.abs.on(withAbs); S.pn.brk.on(true);
      run(tickAbs);
    }
    function tickAbs(dt0) {
      var dt = dt0 * TS;
      if (D.phase === 'count') {
        D.cnt -= dt0;
        S.big.textContent = D.cnt > 1.6 ? '3' : D.cnt > 0.8 ? '2' : D.cnt > 0 ? '1' : '';
        if (D.cnt < 1.6) { S.pn.abs.on(false); S.pn.brk.on(false); }
        if (D.cnt <= 0) { D.phase = 'go'; FX.tone(880, 0.15, 0.2, 'square'); }
        drawAbs(false, false, 0); return;
      }
      var braking = IN.brake && D.v > 0;
      if (braking) D.pressed = true; else if (D.pressed && D.v > 0) D.released = true;
      var tgt = IN.drag !== null ? IN.drag : (IN.btn || IN.key || 0);
      D.steer += (tgt - D.steer) * Math.min(1, dt0 * 9);
      if (Math.abs(D.steer) > 0.25) D.steered = true;
      var locked = braking && !D.abs, pulsing = braking && D.abs, decel;
      if (pulsing) {
        D.ab += dt0; var pon = Math.floor(D.ab / 0.07) % 2 === 0;
        if (pon !== D.pon) { D.pon = pon; FX.tone(95, 0.035, 0.12, 'square'); }
        decel = 225;
      } else decel = locked ? 190 : 30;
      D.v = Math.max(0, D.v - decel * dt);
      if (!locked && D.v > 0) { D.x += D.steer * Math.min(D.v, 420) * dt; D.yaw += (D.steer * 14 * Math.min(1, D.v / 150) - D.yaw) * Math.min(1, dt0 * 6); }
      else D.yaw += (0 - D.yaw) * Math.min(1, dt0 * 3);
      D.x = clamp(D.x, 330, 770);
      var ds = D.v * dt; D.s += ds;
      if (locked && ds > 0) [[-60, -66], [60, -66], [-60, 66], [60, 66]].forEach(function (w) { mk('rect', { x: D.x + w[0] - 10, y: CY + w[1] - D.s, width: 20, height: ds + 1.5, fill: 'rgba(8,8,10,.55)' }, S.skid); });
      sndSet('road', 0.05 * D.v / 480 + 0.004); sndSet('skid', locked ? 0.22 : 0);
      var gap = OBS - D.s - 210;
      if (gap <= 0 && gap > -420 && Math.abs(D.x - 700) < 112) return absCrash();
      if (gap <= -420) D.side = true;
      S.big.textContent = !D.pressed ? 'BRAKE!' : (!D.steered && gap > 0 ? 'STEER LEFT!' : '');
      var sym = locked ? 'Wheels LOCKED: steering does nothing!' : pulsing ? 'ABS pulsing: wheels keep turning' : '';
      S.symT.textContent = sym; S.symT.setAttribute('opacity', sym ? 1 : 0); S.symT.setAttribute('x', clamp(D.x, 480, 720));
      drawAbs(locked || (pulsing && D.pon), pulsing, ds);
      if (D.v === 0) { D.live = false; halt(); setTimeout(function () { if (alive()) absEnd(false); }, 500); }
    }
    function drawAbs(lockLook, pulsing, ds) {
      S.carG.setAttribute('transform', 'translate(' + D.x.toFixed(1) + ',' + CY + ') rotate(' + D.yaw.toFixed(2) + ')');
      wheels(S.car, D.s * 0.5, lockLook, D.steer * 28); brakeLights(S.car, IN.brake && D.phase !== 'count');
      scroll(D.s); setSpeed(D.v);
      var j = pulsing ? (D.pon ? 4 : -4) : 0;
      setPedal(IN.brake && D.phase !== 'count' ? 0.45 : 0, j, Math.abs(j) * 0.6);
      S.pn.wheel.setAttribute('transform', 'rotate(' + (D.steer * 100).toFixed(1) + ')');
    }
    function absCrash() {
      D.live = false; D.crashed = true; halt(); setCtl(null);
      crunchSound(); shake(); FX.sparks(S.fx, D.x, CY - 108, 16);
      S.big.textContent = ''; S.symT.setAttribute('opacity', 0);
      popText(S.fx, 550, 400, 'CRUNCH!');
      S.carG.setAttribute('transform', 'translate(' + D.x.toFixed(1) + ',' + (CY + 14) + ') rotate(' + (D.x < 700 ? -9 : 9) + ')');
      setTimeout(function () { if (alive()) absEnd(true); }, 1300);
    }
    function absEnd(crashed) {
      setCtl(null);
      if (!D.abs) {
        if (!D.pressed) { miss(); step('Try again: tap Run 1 again below.'); say('<b>✗ You never pressed the brake.</b> In an emergency, brake hard right away AND steer.' + (crashed ? '' : ' (Steering alone got you around this time, but you were still going 35 mph.)') + '<div class="rightans">Hold the brake pedal as soon as it says GO, then steer left.</div>', null, 'bad'); return button('🔁 Run 1 again', 'primary', function () { absRun(false); }); }
        if (crashed && !D.released) {
          st.abs1 = 'locked';
          say('<b>💥 That’s what happens without ABS.</b> You pressed hard, and all four wheels <b>locked</b> and slid on the wet road (see the skid marks). A sliding tire can’t steer: you turned the wheel, but the car went straight.' +
            '<div class="rightans">Now try the very same stop in a car WITH ABS. Do the same thing: brake hard, hold it, and steer left.</div>', null, 'bad');
        } else if (!crashed && D.released) {
          say('<b>You got around it, because you let off the brake.</b> Rolling tires can steer again. Before ABS, drivers had to pump the brakes like that. ABS does it for you, many times a second, while you keep pressing hard.' +
            '<div class="rightans">Now try the same stop WITH ABS: brake hard, HOLD it, and steer left.</div>', null, 'good');
        } else if (crashed) {
          say('<b>💥 Crunch.</b> Every time you held the brake, the wheels locked and the car slid straight, no matter how you steered. Letting off and pressing again (pumping) wasn’t fast enough.' +
            '<div class="rightans">Now try the same stop WITH ABS: brake hard, HOLD it, and steer left.</div>', null, 'bad');
        } else {
          say('<b>You stopped in time, barely.</b> Look at the skid marks: the wheels locked, and the car slid straight the whole way.' +
            '<div class="rightans">Now try the same stop WITH ABS: brake hard, hold it, and steer left.</div>', null, 'good');
        }
        step('Run 1 done. Tap Run 2: car WITH ABS below.');
        return button('▶ Run 2: car WITH ABS', 'primary', function () { absRun(true); });
      }
      if (crashed || !D.pressed) {
        miss();
        var why = !D.pressed ? 'You never pressed the brake. ABS only helps while you are braking hard.' :
          !D.steered ? 'ABS kept the wheels turning so you COULD steer, but you didn’t steer. ABS doesn’t steer for you, and it doesn’t always stop you shorter.' :
          D.released ? 'You let off the brake. With ABS, keep pressing hard the whole time and steer.' :
          'You steered too late or too little. Steer left early, while you keep holding the brake.';
        step('Try again: tap Run 2 again below.');
        say('<b>✗ ' + (crashed ? 'Crunch!' : 'Not quite.') + '</b> ' + ui.esc(why) + '<div class="rightans">Brake hard, hold it, and steer left around the stalled car.</div>', null, 'bad');
        return button('🔁 Run 2 again', 'primary', function () { absRun(true); });
      }
      if (D.released) {
        miss();
        say('<b>You made it, but you let go of the brake (pumping).</b> With ABS, don’t pump: the ABS is already pumping for you, much faster. Pumping turns its help off and makes the stop longer.' +
          '<div class="rightans">In an ABS stop: press hard, hold it, and steer.</div>', null, 'bad');
      } else {
        say('<b>✓ You steered around it!</b> Sensors at each wheel saw the wheels start to lock, so the ABS pulsed the brake pressure off and on many times a second. The wheels kept turning, so the front tires could still steer. That buzzing, pulsing pedal is <b>normal</b> in an ABS stop.' +
          '<div class="rightans">In an ABS stop: press hard, hold it, and steer. Don’t pump the brakes.</div>', null, 'good');
      }
      st.abs = D.released ? 'pumped' : 'clean';
      step('ABS stop done! Tap Next below.');
      button('Next: two quick questions ▶', 'primary', function () {
        quiz('In a hard stop, your brake pedal suddenly buzzes and pulses under your foot. What should you do?', [
          ['Keep pressing hard and steer where you want to go', true, 'That is the ABS working. Press hard, hold it, and steer.'],
          ['Pump the brakes', false, 'Pumping is for cars without ABS. With ABS, pumping turns its help off and the stop takes longer.'],
          ['Let off the brake, because something is broken', false, 'The pulsing is the ABS doing its job. It is normal in a hard stop.'],
          ['Pull the parking brake', false, 'The parking brake is for parking, or for when the regular brakes fail. Your regular brakes are working fine.']
        ], function () {
          quiz('The amber ABS light on the dash stays on while you drive. What does it mean?', [
            ['The ABS has a problem. Normal brakes still work, but without anti-lock. Get it checked soon.', true, 'The ABS light comes on for a moment when you start the car (a bulb check) and then goes out. If it stays on, the anti-lock part is off.'],
            ['The ABS is working right now', false, 'When ABS works, you feel the pedal pulse in a hard stop. A light that stays on means a problem.'],
            ['The brake pads need changing', false, 'Thin pads squeal (the wear indicator), and some cars have their own pad sensor light. The ABS light is about the anti-lock system.'],
            ['Nothing. It is always on.', false, 'It should come on only for a moment when you start the car. If it stays on, something is wrong.']
          ], parkIntro);
        });
      });
    }
    function quiz(q, opts, next) {
      halt(); setCtl(null); fb.innerHTML = '';
      var order = shuffle(opts), right = opts[0];
      act.innerHTML = '<p class="bd-q"><b>' + ui.esc(q) + '</b> ' + ui.sayBtn(q) + '</p><div class="choices">' + order.map(function (o, i) { return '<button class="choice" data-i="' + i + '">💬 ' + ui.esc(o[0]) + '</button>'; }).join('') + '</div>';
      step(q + ' Pick below the picture.', choiceBtns());
      [].forEach.call(act.querySelectorAll('.choice'), function (b) {
        b.onclick = function () {
          var o = order[+b.dataset.i];
          [].forEach.call(act.querySelectorAll('.choice'), function (x) { x.disabled = true; if (order[+x.dataset.i][1]) x.classList.add('right'); });
          if (o[1]) say('<b>✓ Yes.</b> ' + ui.esc(o[2]), null, 'good');
          else { miss(); b.classList.add('wrong'); say('<b>✗ Not quite.</b> ' + ui.esc(o[2]) + '<div class="rightans">The answer: <b>' + ui.esc(right[0]) + '</b>. ' + ui.esc(right[2]) + '</div>', null, 'bad'); }
          var d = document.createElement('div'); d.className = 'actions'; d.innerHTML = '<button class="btn primary">Next ▶</button>';
          act.appendChild(d); d.firstChild.onclick = next;
          step('Tap Next below.', [d.firstChild]);
        };
      });
    }

    /* ================= Part 3: the parking brake ================= */
    var SL = 7, TSL = Math.tan(SL * Math.PI / 180), CS = Math.cos(SL * Math.PI / 180), SN = Math.sin(SL * Math.PI / 180);
    function gy(x) { return 470 + x * TSL; }
    function drawPark() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = FIRE + '<linearGradient id="bdsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0f5"/><stop offset="1" stop-color="#e3f2fb"/></linearGradient>';
      var Q = {};
      mk('rect', { x: 0, y: 0, width: 1100, height: 900, fill: 'url(#bdsky)' }, svg);
      mk('ellipse', { cx: 250, cy: 470, rx: 420, ry: 140, fill: '#9cc78a' }, svg);
      mk('polygon', { points: '0,' + gy(0) + ' 1100,' + gy(1100) + ' 1100,900 0,900', fill: '#5d9a49' }, svg);
      mk('polygon', { points: '0,' + gy(0) + ' 1100,' + gy(1100) + ' 1100,' + (gy(1100) + 46) + ' 0,' + (gy(0) + 46), fill: '#4a4d55' }, svg);
      [990, 1050].forEach(function (x) { var b = gy(x); mk('rect', { x: x - 24, y: b - 84, width: 48, height: 84, rx: 6, fill: '#6b7280', stroke: '#3f444d', 'stroke-width': 3 }, svg); mk('rect', { x: x - 28, y: b - 92, width: 56, height: 12, rx: 4, fill: '#4b5059' }, svg); });
      mk('rect', { x: 20, y: 20, width: 560, height: 104, rx: 12, fill: 'rgba(255,255,255,.85)', stroke: '#8aa', 'stroke-width': 2 }, svg);
      mk('line', { x1: 40, y1: 54, x2: 100, y2: 54, stroke: '#e8b13a', 'stroke-width': 6 }, svg); txt(svg, 114, 62, 'Brake fluid line (hydraulic)', 'bd-lbl', 'start');
      mk('line', { x1: 40, y1: 96, x2: 100, y2: 96, stroke: '#8a8f99', 'stroke-width': 5, 'stroke-dasharray': '8 6' }, svg); txt(svg, 114, 104, 'Parking brake cable (mechanical)', 'bd-lbl', 'start');
      Q.puddles = mk('g', {}, svg);
      Q.car = mk('g', {}, svg);
      var b = mk('g', {}, Q.car);
      mk('path', { d: 'M -150 -40 L -150 -86 Q -142 -100 -112 -103 L -72 -106 L -44 -150 Q -34 -160 -12 -160 L 56 -160 Q 78 -160 92 -146 L 122 -106 L 150 -98 Q 162 -94 162 -80 L 162 -40 Z', fill: '#2e9e6a', stroke: '#1d6847', 'stroke-width': 4 }, b);
      mk('path', { d: 'M -36 -146 L -8 -146 L -8 -108 L -64 -108 Z', fill: '#cfe6f5' }, b);
      mk('path', { d: 'M 2 -146 L 52 -146 Q 66 -146 76 -134 L 96 -108 L 2 -108 Z', fill: '#cfe6f5' }, b);
      mk('rect', { x: 150, y: -92, width: 12, height: 14, rx: 3, fill: '#fff4b8' }, b);
      mk('path', { d: 'M 70 -70 L 95 -46 M 70 -70 L -95 -60 L -95 -44', fill: 'none', stroke: '#e8b13a', 'stroke-width': 6, 'stroke-linejoin': 'round' }, b);
      Q.cable = mk('path', { d: 'M -5 -100 L -12 -62 L -95 -50', fill: 'none', stroke: '#8a8f99', 'stroke-width': 5, 'stroke-dasharray': '8 6' }, b);
      mk('rect', { x: -14, y: -112, width: 18, height: 16, rx: 3, fill: '#3b4054' }, b);
      Q.glow = mk('circle', { cx: -95, cy: -36, r: 44, fill: 'none', stroke: '#ff8a1c', 'stroke-width': 8, opacity: 0 }, Q.car);
      Q.spokes = [-95, 95].map(function (x) {
        mk('circle', { cx: x, cy: -36, r: 36, fill: '#16171b' }, Q.car);
        mk('circle', { cx: x, cy: -36, r: 19, fill: '#b9bec7' }, Q.car);
        var sg = mk('g', {}, Q.car);
        for (var i = 0; i < 5; i++) { var a = i * 1.2566; mk('line', { x1: 0, y1: 0, x2: Math.cos(a) * 17, y2: Math.sin(a) * 17, stroke: '#6f747d', 'stroke-width': 4 }, sg); }
        return { g: sg, x: x };
      });
      Q.burst = mk('g', {}, Q.car);
      Q.fx = mk('g', {}, svg);
      Q.big = txt(svg, 550, 300, '', 'bd-big');
      /* panel: brake pedal + parking brake lever */
      mk('rect', { x: 1100, y: 0, width: 500, height: 900, fill: '#171a2b' }, svg);
      txt(svg, 1350, 50, 'Brake pedal (hold)', 'bd-pl');
      mk('rect', { x: 1150, y: 370, width: 400, height: 10, fill: '#3a3f55' }, svg);
      Q.arm = mk('line', { x1: 1350, y1: 90, x2: 1350, y2: 205, stroke: '#565c73', 'stroke-width': 14, 'stroke-linecap': 'round' }, svg);
      Q.pad = mk('g', {}, svg);
      mk('rect', { x: 1285, y: 200, width: 130, height: 56, rx: 12, fill: '#41475e', stroke: '#8b93ad', 'stroke-width': 4 }, Q.pad);
      txt(Q.pad, 1350, 237, 'HOLD', 'bd-pl');
      var ph = mk('rect', { x: 1140, y: 70, width: 420, height: 320, class: 'bd-hit' }, svg);
      ph.addEventListener('pointerdown', function (ev) { ev.preventDefault(); try { ph.setPointerCapture(ev.pointerId); } catch (e) {} brakeDown(ev); });
      ph.addEventListener('pointerup', brakeUp); ph.addEventListener('pointercancel', brakeUp);
      txt(svg, 1350, 470, 'Parking brake lever (drag up)', 'bd-pl');
      for (var a = 8; a <= 48; a += 5) { var r = a * Math.PI / 180; mk('line', { x1: 1200 + Math.cos(r) * 300, y1: 790 - Math.sin(r) * 300, x2: 1200 + Math.cos(r) * 318, y2: 790 - Math.sin(r) * 318, stroke: '#565c73', 'stroke-width': 4 }, svg); }
      mk('rect', { x: 1160, y: 770, width: 90, height: 60, rx: 10, fill: '#2a2e40' }, svg);
      Q.lever = mk('g', { class: 'bd-grab' }, svg);
      mk('line', { x1: 0, y1: 0, x2: 270, y2: 0, stroke: '#3b4054', 'stroke-width': 26, 'stroke-linecap': 'round' }, Q.lever);
      mk('rect', { x: 170, y: -20, width: 112, height: 40, rx: 18, fill: '#1f2230', stroke: '#8b93ad', 'stroke-width': 3 }, Q.lever);
      mk('circle', { cx: 290, cy: 0, r: 12, fill: '#8b93ad' }, Q.lever);
      mk('circle', { cx: 0, cy: 0, r: 16, fill: '#8b93ad' }, Q.lever);
      Q.leverHit = mk('circle', { cx: 0, cy: 0, r: 80, class: 'bd-hit bd-grab' }, svg);
      return Q;
    }
    function parkIntro() {
      halt(); D = null; P = null; setCtl(null); fb.innerHTML = '';
      st.where = 'Parking brake'; showStats();
      S = drawPark(); placeLever(0); placeCar(140, 0);
      step('Read the message below. Then tap Drive down the hill.');
      say('<b>You are driving slowly down a hill.</b> Watch the yellow brake fluid line under the car. When something goes wrong, use what you know about the two kinds of brakes.', null, '');
      button('▶ Drive down the hill', 'primary', parkRun);
    }
    function placeCar(x, rot) {
      S.car.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + gy(x).toFixed(1) + ') rotate(' + SL + ')');
      S.spokes.forEach(function (s) { s.g.setAttribute('transform', 'translate(' + s.x + ',-36) rotate(' + (rot * 57.3).toFixed(1) + ')'); });
    }
    function placeLever(a) {
      var deg = 8 + a * 40, r = deg * Math.PI / 180;
      S.lever.setAttribute('transform', 'translate(1200,790) rotate(' + (-deg).toFixed(1) + ')');
      S.leverHit.setAttribute('cx', (1200 + Math.cos(r) * 230).toFixed(1)); S.leverHit.setAttribute('cy', (790 - Math.sin(r) * 230).toFixed(1));
    }
    function parkRun() {
      halt(); act.innerHTML = ''; fb.innerHTML = '';
      S = drawPark(); setCtl(null);
      P = { live: true, x: 140, v: 50, t: 0, lever: 0, burst: false, pedalTried: false, still: 0, dripT: 0, pudT: 0, pedal: 0, notch: 0, said: false };
      placeLever(0); placeCar(P.x, 0);
      step('Driving slowly down the hill…', []);
      var dragging = false;
      S.leverHit.addEventListener('pointerdown', function (ev) { if (!P || !P.live) return; ev.preventDefault(); FX.audio(); dragging = true; try { S.leverHit.setPointerCapture(ev.pointerId); } catch (e) {} });
      S.leverHit.addEventListener('pointermove', function (ev) {
        if (!dragging || !P || !P.live) return;
        var p = toSvg(ev), deg = Math.atan2(790 - p.y, p.x - 1200) * 180 / Math.PI, a = clamp((deg - 8) / 40, 0, 1);
        if (a > P.lever) { P.lever = a; var n = Math.floor(a * 8); if (n > P.notch) { P.notch = n; FX.sfx.click(); } placeLever(a); }
      });
      var up = function () { dragging = false; };
      S.leverHit.addEventListener('pointerup', up); S.leverHit.addEventListener('pointercancel', up);
      /* a hold button that pulls the lever up, notch by notch (for anyone who can't drag it) */
      ctl.innerHTML = '<button type="button" id="bdlv">✋ Pull the lever up (hold)</button>';
      var lb = document.getElementById('bdlv');
      lb.addEventListener('pointerdown', function (ev) { if (!P || !P.live) return; ev.preventDefault(); try { lb.setPointerCapture(ev.pointerId); } catch (e) {} FX.audio(); P.leverHold = true; lb.classList.add('on'); });
      var lup = function () { if (P) P.leverHold = false; lb.classList.remove('on'); };
      lb.addEventListener('pointerup', lup); lb.addEventListener('pointercancel', lup); lb.addEventListener('lostpointercapture', lup);
      lb.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      lb.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (P && P.live) { FX.audio(); P.leverHold = true; lb.classList.add('on'); } } });
      lb.addEventListener('keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); lup(); } });
      run(tickPark);
    }
    function tickPark(dt) {
      P.t += dt;
      if (P.leverHold && P.lever < 1) { P.lever = Math.min(1, P.lever + dt * 0.9); var ln = Math.floor(P.lever * 8); if (ln > P.notch) { P.notch = ln; FX.sfx.click(); } placeLever(P.lever); }
      if (!P.burst && P.t > 1.0) {
        P.burst = true; FX.noise(0.18, 0.6, 3000); shake();
        mk('path', { d: 'M -30 -66 L -24 -58 L -32 -54 L -22 -48', fill: 'none', stroke: '#ff3b30', 'stroke-width': 4 }, S.burst);
        popText(S.fx, 550, 300, 'POP!');
        setTimeout(function () { if (S && S.fx) [].forEach.call(S.fx.querySelectorAll('.bd-big'), function (t) { t.remove(); }); }, 1200);
        step('A brake line burst! Quick: press and hold the brake pedal.', [S.pad]);
        say('<b>Pop! A brake line just burst.</b> Brake fluid is pouring out. The car is rolling faster down the hill.', null, 'bad');
      }
      var acc = 9 - P.lever * 80;
      if (IN.brake && !P.burst) acc -= 120;
      if (IN.brake && P.burst) acc -= 8; /* the other circuit still helps a little: not enough on this hill */
      P.v = clamp(P.v + acc * dt, 0, 120);
      P.x += P.v * dt;
      if (IN.brake && P.burst && !P.pedalTried) {
        P.pedalTried = true;
        step('The pedal sinks low and barely helps! Drag the parking brake lever UP (or hold Pull the lever up).', [S.lever, byId('bdlv')]);
        say('<b>The pedal sank almost to the floor.</b> Cars split the brakes into two separate circuits, so one burst line usually leaves about half your brakes. The pedal goes low and stops take much longer. On this steep hill, half isn’t enough.' +
          '<div class="rightans">The parking brake doesn’t use fluid. Drag the lever up (or hold Pull the lever up) to help stop the car.</div>', null, 'bad');
      }
      if (P.lever > 0.05 && !P.said) { P.said = true; step('Keep pulling the lever up until the car stops.', [S.lever, byId('bdlv')]); }
      var ptarget = IN.brake ? (P.burst ? 0.85 : 0.4) : 0;
      P.pedal += (ptarget - P.pedal) * Math.min(1, dt * (P.burst ? 6 : 12));
      S.pad.setAttribute('transform', 'translate(0,' + (P.pedal * 105).toFixed(1) + ')'); S.arm.setAttribute('y2', (205 + P.pedal * 105).toFixed(1));
      S.cable.setAttribute('stroke', P.lever > 0.05 ? '#ffd23c' : '#8a8f99'); S.cable.setAttribute('stroke-width', P.lever > 0.05 ? 7 : 5);
      S.cable.setAttribute('stroke-dasharray', P.lever > 0.05 ? 'none' : '8 6');
      S.glow.setAttribute('opacity', Math.min(1, P.lever * 1.5).toFixed(2));
      placeCar(P.x, P.x / 36);
      if (P.burst && P.v > 0) {
        P.dripT += dt; P.pudT += dt;
        var bx = P.x + (-27) * CS - (-60) * SN, by = gy(P.x) + (-27) * SN + (-60) * CS;
        if (P.dripT > (IN.brake ? 0.04 : 0.09)) {
          P.dripT = 0;
          var d = mk('circle', { cx: bx, cy: by, r: 6, fill: '#e8b13a' }, S.fx), fall = gy(bx) + 20 - by;
          var an = anim(d, [{ transform: 'translate(0,0)' }, { transform: 'translate(' + rnd(-20, 0) + 'px,' + fall + 'px)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' });
          if (an) an.onfinish = function () { d.remove(); }; else setTimeout(function () { d.remove(); }, 400);
        }
        if (P.pudT > 0.3) { P.pudT = 0; mk('ellipse', { cx: bx, cy: gy(bx) + 22, rx: rnd(14, 26), ry: 5, fill: 'rgba(232,177,58,.7)' }, S.puddles); }
      }
      if (P.x + 162 >= 962) return parkCrash();
      if (P.v === 0 && P.lever > 0.05) { P.still += dt; if (P.still > 0.4) return parkDone(); } else P.still = 0;
    }
    function parkCrash() {
      P.live = false; halt(); miss(); setCtl(null);
      crunchSound(); shake(); FX.sparks(S.fx, P.x + 162, gy(P.x + 162) - 60, 14);
      popText(S.fx, 760, 360, 'CRUNCH!');
      setTimeout(function () {
        if (!alive()) return;
        step('Read what happened, then tap Try again.');
        say('<b>💥 Crunch!</b> The car rolled into the trash cans. With one brake line burst, only half the brakes still work, and that wasn’t enough to stop the car on this hill.' +
          '<div class="rightans">Pull the parking brake: drag the lever (or hold Pull the lever up) all the way up. It uses a cable, not fluid.</div>', null, 'bad');
        button('🔁 Try again', 'primary', parkRun);
      }, 1100);
    }
    function parkDone() {
      P.live = false; halt(); setCtl(null);
      st.park = 'done';
      step('Stopped! Tap Next below.');
      say('<b>✓ Stopped!</b> The parking brake is <b>mechanical</b>: the lever pulls a steel cable (yellow now) that squeezes the rear brakes. It needs no brake fluid, so it still works when the hydraulics fail.' +
        '<div class="rightans">After a brake line bursts, don’t drive the car. Get it towed and fixed.</div>', null, 'good');
      button('Next: one quick question ▶', 'primary', function () {
        quiz('Why did the parking brake still work after the brake line burst?', [
          ['It uses a cable (mechanical), not brake fluid', true, 'The parking brake is mechanical, so it works even if the hydraulic system fails.'],
          ['It has its own brake fluid tank', false, 'It isn’t hydraulic at all. It uses a cable.'],
          ['The ABS took over', false, 'ABS is part of the hydraulic system. It can’t add pressure to a leaking circuit.'],
          ['The brake booster pushed harder', false, 'The booster only helps your foot push the master cylinder. With a burst line, the leaking circuit still makes no pressure.']
        ], done);
      });
    }

    /* ================= End screen ================= */
    function done() {
      halt(); D = null; P = null; setCtl(null); orderEl.innerHTML = '';
      st.where = 'Done'; showStats();
      var pct = Math.max(0, 100 - st.mistakes * 8);
      ui.setBest('sim:brakedoc', pct); if (!st.mistakes) ui.confetti();
      svg.innerHTML = '';
      mk('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#1b1e3a' }, svg);
      mk('rect', { x: 400, y: 120, width: 800, height: 660, rx: 30, fill: '#fffdf4', stroke: '#c8b98a', 'stroke-width': 6 }, svg);
      txt(svg, 800, 220, '🩺 Brake doctor report', 'bd-lbl').style.font = '900 52px system-ui,sans-serif';
      var sc = txt(svg, 800, 430, pct + '%', 'bd-lbl'); sc.style.font = '900 170px system-ui,sans-serif'; sc.style.fill = pct >= 80 ? '#1f8a5a' : pct >= 60 ? '#b07a00' : '#b8322a';
      txt(svg, 800, 540, st.cases.length + ' cars diagnosed and fixed', 'bd-lbl').style.font = '800 36px system-ui,sans-serif';
      txt(svg, 800, 600, 'Mistakes: ' + st.mistakes, 'bd-lbl').style.font = '800 36px system-ui,sans-serif';
      txt(svg, 800, 680, st.mistakes ? 'Do it again for a clean run!' : 'A clean run. Nice work!', 'bd-lbl').style.font = '800 30px system-ui,sans-serif';
      step('Read your results, or tap Do it again.');
      var rows = st.log.map(function (l) {
        return '<li><b>' + ui.esc(l.c.short) + '</b> → ' + ui.esc(l.c.label) + '. Fix: ' + ui.esc(l.c.fixText) + '.' + (l.first ? '' : ' <i>(missed the cause)</i>') + (l.fixMiss ? ' <i>(' + l.fixMiss + ' repair mistake' + (l.fixMiss > 1 ? 's' : '') + ')</i>' : '') + '</li>';
      }).join('');
      var html = '<b>' + (st.mistakes ? 'Done!' : '🎉 Perfect!') + '</b> Score: ' + pct + '%. Mistakes: ' + st.mistakes + '.' +
        '<div class="rightans"><b>Your customers:</b><ul class="bd-recap">' + rows + '</ul>' +
        '<b>Other symptoms to know:</b> squeals can also come from glazed pads or missing hardware; a soft pedal can also be a failing master cylinder.<br>' +
        '<b>ABS:</b> sensors watch each wheel; if one starts to lock, ABS pulses the pressure so you can still steer. The pedal buzzes or pulses: keep pressing hard and steer. Don’t pump. An ABS light that stays on = get it checked.<br>' +
        '<b>Parking brake:</b> For your class: your teacher says it is mechanical, uses a cable, and works even if the hydraulics fail. On a real car: many newer cars have an electronic parking brake (a button), where a small motor at each rear brake does the job. It still doesn’t use brake fluid. Your owner’s manual tells you which kind you have.<br>' +
        '<b>Two circuits:</b> cars split the brakes into two circuits, so one burst line usually leaves about half your brakes: a low pedal and much longer stops.</div>';
      say(html, null, 'good');
      button('🔁 Do it again', 'primary', start);
    }

    start();
  };
})();

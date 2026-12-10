/* asl.cool/carcare: "Behind the wheel" cockpit simulator (2026-12-09).
   Her batch 19 interior art (img/sim/wheel-*.png): dashboard, cluster + needles, wheel, key / START button, hazards,
   hood release, shifters, parking brake, pedals, stalks, wipers. ONE shared vehicle state (V) drives every picture.
   Missions in random order: start the car (plus a weak-battery morning and an out-of-gas day), pop the hood
   (inside lever, outside safety latch, prop rod), weather and lights, roadside stop. Bonus: stick shift.
   Gauges (her rule): the needle sprite points right at 0 deg; rotate it 135 + 270 * value/max about its pivot
   (tach max 8 = 8,000 RPM, speedometer max 140 mph). Gear, odometer and warnings are drawn as text/SVG on top.
   Pedals: tap = foot stays on (tap again to lift), press and hold = on while held. Keyboard: B, G, C, H, S. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'cockpit', unit: 'road', icon: '🚗', title: 'Behind the wheel', sub: 'Start the car, pop the hood, set lights and wipers, pull over safely.' });

(function () {
  var IMG = 'img/sim/wheel-';
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var CLS = 325 / 652, CLX = 90, CLY = 255; /* cluster sprite placed in the dashboard's cluster slot */
  function cpt(lx, ly) { return [CLX + lx * CLS, CLY + ly * CLS]; }
  var RPMP = cpt(143, 128), SPDP = cpt(507, 128);
  var VPX = 380, HZ = 140; /* road vanishing point + horizon behind the windshield */
  var IGN = [468, 425];
  var GEARS = ['P', 'R', 'N', 'D', 'L'];
  var GEAR_NAME = { P: 'Park', R: 'Reverse', N: 'Neutral', D: 'Drive', L: 'Low', '1': '1st gear', '2': '2nd gear', '3': '3rd gear', '4': '4th gear', '5': '5th gear' };
  var AUTO_SLOT = { P: 47, R: 96, N: 145, D: 194, L: 243 };
  var MAN_SLOT = { '1': [46, 44], '2': [46, 137], '3': [96, 44], '4': [96, 137], '5': [146, 44], R: [146, 137], N: [96, 90] };
  var RATIO = { '1': 0.2, '2': 0.12, '3': 0.085, '4': 0.065, '5': 0.05, R: 0.2 }; /* thousand RPM per mph */
  var PED = { brake: { w: 120, h: 180, px: 60, py: 12, pad: [5, 81, 110, 92], file: 'pedal-brake' }, gas: { w: 72, h: 200, px: 36, py: 12, pad: [5, 90, 62, 102], file: 'pedal-accelerator' }, clutch: { w: 112, h: 180, px: 56, py: 12, pad: [5, 81, 102, 92], file: 'pedal-clutch' } };
  var MISSIONS = [
    { id: 'start', icon: '🔑', title: 'Start the car', intro: 'Get in and start the car. You’ll also find out what to do when it won’t start.' },
    { id: 'hood', icon: '🔧', title: 'Pop the hood', intro: 'Open the hood to check the oil: the lever inside first, then the safety latch outside.' },
    { id: 'lights', icon: '🌧️', title: 'Weather and lights', intro: 'Pick the right lights and wipers for the weather.' },
    { id: 'stop', icon: '🚨', title: 'Roadside stop', intro: 'You get a flat tire on the highway. Pull over and park safely.' }
  ];
  var BONUS = { id: 'manual', icon: '🕹️', title: 'Stick shift (bonus)', intro: 'Bonus: drive a car with a stick shift and a clutch.', bonus: true };
  var RECAP = {
    start: 'Start: shifter in P, foot on the brake, key to ON (every warning light comes on for a moment: the bulb check), then START. Let go as soon as it runs. Clicking with no crank = weak battery: jump it. Cranks but won’t start = usually no fuel or no spark. Crank no more than about 10 seconds at a time.',
    hood: 'Hood: engine off, parking brake on, pull the release lever inside (the picture of a car with its hood up), slide the safety latch under the front edge, lift, and put the prop rod in its hole.',
    lights: 'Lights: headlights from sunset to sunrise and in rain or fog (wipers on = lights on). Low beams in fog and rain. High beams only on dark, empty roads; dim them within 500 feet of an oncoming car.',
    stop: 'Roadside: right signal, brake to a stop on the shoulder, hazards on, Park, parking brake on, engine off.',
    manual: 'Stick shift: clutch in to start and to shift. Let the clutch out slowly with a little gas. Too fast = stall.'
  };
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function needleAngle(v, max) { return 135 + 270 * clamp(v / max, 0, 1); }

  function css() {
    if (document.getElementById('cockpit-css')) return;
    var s = document.createElement('style'); s.id = 'cockpit-css';
    s.textContent = [
      '.cockpit-grid{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(0,1fr);gap:10px;align-items:start}',
      '@media (max-width:760px){.cockpit-grid{grid-template-columns:1fr}}',
      '.cockpit-main{background:#0b0f16}.cockpit-close{background:#121722}',
      '.cockpit-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}',
      '.cockpit-tab{flex:1 1 40%;min-height:44px;border:2px solid #3a3f6b;background:transparent;color:inherit;border-radius:10px;padding:6px 8px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}',
      '.cockpit-tab.on{background:#2b2f63;border-color:var(--purple)}.cockpit-tab:disabled{opacity:.45;cursor:default}',
      '.cockpit-lamps{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;font-size:13px;font-weight:700;align-items:center}',
      '.cockpit-lamp{border-radius:999px;padding:3px 9px;border:1px solid #444b66;background:#1a1d33}',
      '.cockpit-lamp.r{border-color:#e0525a;color:#ff9a9f}.cockpit-lamp.y{border-color:#e0b252;color:#ffd27a}.cockpit-lamp.g{border-color:#3fbf6a;color:#8be3a5}.cockpit-lamp.b{border-color:#4a8cff;color:#9cc0ff}.cockpit-lamp.dim{opacity:.5}',
      '.cockpit-status{color:var(--mute)}',
      '.cockpit-mis{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}',
      '.cockpit-chip{border-radius:999px;padding:4px 10px;font-size:13px;font-weight:700;border:1px solid #3a3f6b;color:var(--mute)}',
      '.cockpit-chip.on{border-color:var(--purple);color:inherit;background:#2b2f63}.cockpit-chip.done{border-color:#3fbf6a;color:#8be3a5}',
      '.cockpit-keys{font-size:12px;color:var(--mute);margin-top:4px}',
      '.cockpit-ask{width:100%}.cockpit-ask p{margin:4px 0 6px;font-weight:700}',
      '.sim .cockpit-hit{fill:rgba(255,225,77,0);cursor:pointer;outline:none}',
      '.sim .cockpit-hit:hover,.sim .cockpit-hit:focus-visible{fill:rgba(255,225,77,.16);stroke:#ffcf33;stroke-width:3}',
      '.sim .cockpit-hit.cc-next{fill:rgba(255,225,77,.16);stroke:#ffcf33;stroke-width:3;stroke-dasharray:8 6}',
      '.sim .cockpit-pill{cursor:pointer;outline:none}.sim .cockpit-pill rect{fill:#222838;stroke:#56607a;stroke-width:2}',
      '.sim .cockpit-pill text{font:800 14px system-ui,sans-serif;fill:#e8ecf5;pointer-events:none}',
      '.sim .cockpit-pill.on rect{fill:#3a3070;stroke:#ffcf33;stroke-width:3}.sim .cockpit-pill:focus-visible rect{stroke:#fff;stroke-width:3}',
      '.sim .cockpit-lbl{font:800 16px system-ui,sans-serif;fill:#e8ecf5;pointer-events:none}',
      '.sim .cockpit-sm{font:700 12px system-ui,sans-serif;fill:#aab3c5;pointer-events:none}',
      '.sim .cockpit-big{font:900 44px system-ui,sans-serif;fill:#ffe14d;stroke:#3a1d00;stroke-width:7px;paint-order:stroke;pointer-events:none}',
      '.sim .cockpit-info{font:800 22px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:6px;paint-order:stroke;pointer-events:none}',
      '.sim .cockpit-disp{font:800 20px ui-monospace,Menlo,monospace;fill:#7dffa8;pointer-events:none}',
      '.sim .cockpit-disps{font:700 7px ui-monospace,Menlo,monospace;fill:#9fd8ff;pointer-events:none}',
      '.sim .cockpit-target{fill:rgba(255,225,77,.15);stroke:#ffcf33;stroke-width:4;stroke-dasharray:10 8;pointer-events:none}',
      '.sim .cockpit-grab{cursor:grab}'
    ].join('');
    document.head.appendChild(s);
  }

  CC.sims.cockpit = function (box, ui) {
    var F = CC.simFx, mk = F.mk, sfx = F.sfx;
    css();
    var V = null, G = {}, S = { cfg: {} }, P = { hold: {}, latch: {}, skip: {}, t: {} }, R = null, M = null, tab = 'pedals', lastT = 0, hum = null;
    box.innerHTML = '<div class="simbar"><div class="simstep" id="kpstep"></div><div class="simstats" id="kpstats"></div></div>' +
      '<div class="cockpit-mis" id="kpmis"></div>' +
      '<div class="cockpit-grid"><div><div class="simwrap cockpit-main"><svg class="sim" id="kpsvg" viewBox="0 60 760 540" aria-label="The driver’s seat: dashboard, gauges, steering wheel and the view through the windshield"></svg></div><div class="cockpit-lamps" id="kplamps"></div></div>' +
      '<div><div class="cockpit-tabs" id="kptabs"></div><div class="simwrap cockpit-close"><svg class="sim" id="kpclose" viewBox="0 0 400 480" aria-label="Close-up of the controls"></svg></div>' +
      '<div class="cockpit-keys">Keyboard: hold B = brake, G = gas, C = clutch, H = hazards, hold S = key / START.</div></div></div>' +
      '<div id="kpfb" class="simfb"></div><div class="actions" id="kpact"></div><div class="actions" id="kpctl"></div>';
    function $(id) { return box.querySelector('#' + id); }
    var svg = $('kpsvg'), csv = $('kpclose'), stepEl = $('kpstep'), stats = $('kpstats'), fb = $('kpfb'), act = $('kpact'), ctl = $('kpctl'), lampsEl = $('kplamps'), misEl = $('kpmis'), tabsEl = $('kptabs');

    /* ---------- small helpers ---------- */
    function later(fn, ms) { return setTimeout(function () { if (svg.isConnected) fn(); }, ms); }
    function anim(ms, fn, done) { var t0 = performance.now(); (function f(now) { if (!svg.isConnected) return; var k = Math.min(1, (now - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(t0); }
    function toPt(el, ev) { var p = el.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(el.getScreenCTM().inverse()); }
    function onTap(el, fn) {
      el.addEventListener('click', function (e) { e.preventDefault(); F.audio(); fn(e); });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } });
    }
    function hitEl(parent, tag, attrs, label) { attrs['class'] = 'cockpit-hit'; attrs.tabindex = 0; attrs.role = 'button'; attrs['aria-label'] = label; return mk(tag, attrs, parent); }
    function txt(parent, x, y, s, cls, anchor) { var t = mk('text', { x: x, y: y, 'class': cls || 'cockpit-lbl', 'text-anchor': anchor || 'start' }, parent); t.textContent = s; return t; }
    function shake() { var w = svg.closest('.simwrap'); if (!w) return; w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); }
    function bigText(s, x, y, size) {
      var e = mk('text', { x: x, y: y, 'text-anchor': 'middle', 'class': 'cockpit-big' }, G.fx); if (size) e.style.fontSize = size + 'px'; e.textContent = s;
      if (e.animate) e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2200, fill: 'forwards' });
      later(function () { e.remove(); }, 2300);
    }
    function horn() { F.tone(392, 0.55, 0.12, 'square'); F.tone(494, 0.55, 0.1, 'square'); }

    /* ---------- feedback ---------- */
    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read'); }
    function oops(title, why, fix) {
      if (M) { if (M.cur && M.cur.bonus) M.bm++; else M.mistakes++; if (M.cur) M.per[M.cur.id] = (M.per[M.cur.id] || 0) + 1; }
      showStats();
      say('<b>✗ ' + ui.esc(title) + '</b> ' + ui.esc(why) + (fix ? '<div class="rightans">' + ui.esc(fix) + '</div>' : ''), title + ' ' + why + (fix ? ' ' + fix : ''), 'bad');
    }
    function good(title, why) { say('<b>✓ ' + ui.esc(title) + '</b> ' + ui.esc(why || ''), title + ' ' + (why || ''), 'good'); }
    function note(title, why) { say('<b>' + ui.esc(title) + '</b> ' + ui.esc(why || ''), title + ' ' + (why || ''), ''); }
    function showStats() { stats.innerHTML = M ? '<span>Mistakes: ' + (M.cur && M.cur.bonus ? M.bm : M.mistakes) + '</span>' : ''; }
    function stepNow() {
      if (!R) return;
      var t = R.done ? ['Tap ' + (P.nextLabel || 'Next') + ' below the picture.', ['next']] : typeof R.step === 'function' ? R.step() : R.step;
      var g = null; if (t && typeof t === 'object') { g = t[1] || []; t = t[0]; }
      if (t && t !== P.lastStep) { P.lastStep = t; stepEl.innerHTML = '<b>' + ui.esc(t) + '</b> ' + ui.sayBtn(t); }
      var gk = (g || []).join(',') + '|' + tab + '|' + (P.outside ? 1 : 0);
      if (gk !== P.glowKey || P.gdirty) { P.glowKey = gk; P.gdirty = false; nextOn(glowEls(g || [])); }
    }
    function setStep(t, els) { P.lastStep = t; stepEl.innerHTML = '<b>' + ui.esc(t) + '</b> ' + ui.sayBtn(t); P.glowKey = 'end'; nextOn(els || []); }
    /* the yellow glow (cc-next) on what to touch now */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e && e.classList) e.classList.add('cc-next'); });
    }
    var TABFOR = { brake: 'pedals', gas: 'pedals', clutch: 'pedals', shift: 'console', pb: 'console', stalks: 'stalks', lever: 'hood' };
    function glowEls(toks) {
      var out = [], cc = P.cc || {}, o = P.out || {};
      function add(x) { if (x && x.length !== undefined && !x.classList) { [].forEach.call(x, add); return; } if (x) out.push(x); }
      toks.forEach(function (tk) {
        var b = tk.split(':')[0], arg = tk.split(':')[1], need = TABFOR[b];
        if (need && !P.outside) {
          if (tab !== need) { add(tabsEl.querySelector('.cockpit-tab[data-t="' + need + '"]')); add(G.hit && G.hit[need]); return; }
          if (b === 'brake' || b === 'gas' || b === 'clutch') add(cc.pedHit && cc.pedHit[b]);
          else if (b === 'shift') add(cc.shiftHit && (arg ? cc.shiftHit[arg] : Object.keys(cc.shiftHit).map(function (k) { return cc.shiftHit[k]; })));
          else if (b === 'pb') add(cc.pbHit);
          else if (b === 'stalks') add((cc.pills || []).map(function (p) { return p.g; }));
          else if (b === 'lever') add(cc.levHit);
          return;
        }
        if (b === 'ign') add(G.ignHit);
        else if (b === 'haz') add(G.hazHit);
        else if (b === 'tabs') add(tabsEl.querySelectorAll('.cockpit-tab'));
        else if (b === 'ask') add(act.querySelectorAll('.jprepbtn:not([disabled])'));
        else if (b === 'gap') add(o.gap);
        else if (b === 'latch') add(o.latch);
        else if (b === 'hood') add(o.hood);
        else if (b === 'prop') { add(o.rod); add(o.stick); add($('kpfriend')); add($('kpletgo')); }
        else if (b === 'hole') add(o.hole);
        else add($({ next: 'kpnext', out: 'kpout', 'in': 'kpin', ease: 'kpease', drive: 'kpdrive', hint: 'kphint' }[b] || 'none'));
      });
      return out;
    }
    function ask(prompt, list, onRight) {
      var order = shuffle(list);
      act.innerHTML = '<div class="cockpit-ask"><p>' + ui.esc(prompt) + ' ' + ui.sayBtn(prompt + ' ' + order.map(function (c) { return c[0]; }).join('. '), 'Read choices') + '</p><div class="jprepgrid">' +
        order.map(function (c, i) { return '<button class="jprepbtn" data-i="' + i + '">' + ui.esc(c[0]) + '</button>'; }).join('') + '</div></div>';
      P.gdirty = true;
      [].forEach.call(act.querySelectorAll('.jprepbtn'), function (b) {
        b.onclick = function () {
          var c = order[+b.dataset.i]; b.disabled = true; P.gdirty = true;
          if (!c[1]) { b.classList.add('no'); return oops('Not that.', c[2]); }
          b.classList.add('ok'); onRight(c);
        };
      });
    }

    /* ---------- the shared vehicle state ---------- */
    function newV(o) {
      V = { ign: 'off', gear: 'P', pbrake: true, brake: 0, gas: 0, clutch: 0, lights: 'off', high: false, hazards: false, signal: 0, wipers: 'off',
        hoodReleased: false, hoodOpen: false, rpm: 0, rpmShown: 0, speed: 0, spdShown: 0, battery: 'ok', fuel: 0.7, manual: false, push: false,
        crankT: 0, runT: 9, keyHeld: false, started: false, tpms: false, off: 0, offT: 0, travel: 0, cruise: 0, steer: 0, odo: 48213 + Math.floor(Math.random() * 900) };
      for (var k in o) V[k] = o[k];
      if (V.ign === 'run') V.rpm = V.rpmShown = 0.75 + (V.speed ? V.speed / 55 * 1.3 : 0);
      V.spdShown = V.speed;
      P.hold = {}; P.latch = {}; P.skip = {}; P.t = {}; P.stopped = V.speed < 0.05; P.water = 0; P.wipA = 0; P.wipT = 0; P.easing = false; P.flash = 0; P.dimT = 0;
    }
    function autoOn() { return S.cfg.kind === 'garage' || S.cfg.time === 'dusk' || S.cfg.time === 'night'; }
    function beamsOn() { return V.lights === 'low' || (V.lights === 'auto' && V.ign === 'run' && autoOn()); }
    function headOn() { return V.lights === 'park' || beamsOn(); }
    function highOn() { return V.high && beamsOn(); }
    function effGas() { return Math.max(V.gas * 0.6, P.easing ? 0.35 : 0); }

    /* ---------- events: the current round reacts first, then the default explanations ---------- */
    function emit(ev, d) { if (R && !R.done && R.on && R.on(ev, d)) return; if (DEF[ev]) DEF[ev](d); }
    var DEF = {
      'nocrank-gear': function () { oops('Nothing happens.', 'The shifter is in ' + GEAR_NAME[V.gear] + '. A safety switch only lets the engine crank in Park (or Neutral), so the car can’t lunge when it starts.', 'Keep your foot on the brake, move the shifter to P, then start it.'); },
      'nocrank-clutch': function () { oops('Nothing happens.', 'Most stick-shift cars won’t crank unless the clutch pedal is pushed all the way in. If it could start in gear without the clutch, the car would lurch forward.', 'Push the clutch all the way down, then turn the key to START.'); },
      'nocrank-brake': function () {
        if (V.push) oops('It only turned on the radio and lights.', 'Without your foot on the brake, the START button just switches between accessory mode, ON and off. That rule keeps the car from starting by accident.', 'Press and hold the brake pedal (or tap it so your foot stays on), then press START.');
        else oops('Nothing happens.', 'This car, like most newer cars, won’t crank unless your foot is on the brake. That way it can’t jump forward if it’s in gear.', 'Press the brake pedal, then turn the key to START.');
      },
      crankstop: function (t) { if (!V.started && V.fuel > 0.01 && t < 0.8) note('Hold it a little longer.', 'Keep holding the key in START until the engine runs, then let go.'); },
      grind: function () { oops('Let go of the key!', 'The engine was already running, but you kept holding the key in START. That grinds the starter gear against the spinning engine and wears it out.', 'Let go of the key as soon as the engine starts.'); },
      overcrank: function () { overcrankFx(); oops('Too long! The starter is overheating.', 'You cranked for more than 10 seconds. The starter motor is made for short bursts. Long cranking overheats it (it can burn out) and drains the battery.', 'Crank no more than about 10 seconds, then wait a minute or two before you try again.'); },
      creep: function () { creepFx(); },
      parkmoving: function () { oops('Not while the car is moving!', 'Shifting into Park or Reverse while rolling can break parts in the transmission (most cars block it).', 'Brake to a complete stop first, then shift.'); },
      offnotpark: function () { oops('Shift to Park first.', 'Turning the engine off in ' + GEAR_NAME[V.gear] + ' leaves the car free to roll, and most cars won’t let you take the key out.', 'Keep your foot on the brake, move the shifter to P, then turn the engine off.'); },
      weak: function () { note('Click… click.', 'The dash lights went dim. The engine didn’t turn at all.'); },
      grindgear: function () { oops('Grrrind!', 'You moved the stick without pushing the clutch in. The gears grind against each other and wear out.', 'Push the clutch all the way in, then move the stick.'); },
      lever: function (k) { note('That opens the ' + (k === 'fuel' ? 'fuel door' : k) + '.', 'You don’t need it right now.'); },
      stall: function (why) { stallMsg(why); }
    };
    function stallMsg(why) {
      if (why === 'pbrake') oops('It strained and stalled.', 'The parking brake was still on. The engine fought against it and died.', 'Release the parking brake before you let the clutch out.');
      else if (why === 'fast') oops('Stalled!', 'You let the clutch out too fast. The engine was suddenly hooked to the wheels without enough power, so it died and the car lurched.', 'Clutch in and restart. Then let the clutch out slowly, adding a little gas as it starts to grab.');
      else oops('Stalled!', 'The engine slowed down too much and died. When you stop (or go very slowly) in gear, the clutch has to be in.', 'Push the clutch in before you stop. Clutch in, then restart.');
    }

    /* ---------- pedals ---------- */
    function setPedal(w, val) { if (w === 'clutch') return setClutch(val); var was = V[w]; V[w] = val; if (was !== val) emit(w, val); }
    function pedalDown(w) {
      if (P.busy || P.outside) return; F.audio();
      if (w === 'clutch') { if (V.manual) setClutch(V.clutch > 0.5 ? 0 : 1); return; }
      if (P.hold[w]) return;
      if (V[w] && P.latch[w]) { P.latch[w] = false; P.skip[w] = true; setPedal(w, 0); return; }
      P.hold[w] = true; P.t[w] = performance.now(); setPedal(w, 1);
    }
    function pedalUp(w) {
      if (w === 'clutch') return;
      if (P.skip[w]) { P.skip[w] = false; return; }
      if (!P.hold[w]) return;
      P.hold[w] = false;
      if (performance.now() - P.t[w] < 350) P.latch[w] = true; else setPedal(w, 0);
    }
    function latchOn(w) { P.latch[w] = true; P.hold[w] = false; V[w] = 1; }
    function setClutch(c) {
      c = clamp(c, 0, 1); var old = V.clutch, now = performance.now(); V.clutch = c;
      if (old >= 0.6 && c < 0.6) P.c06 = now;
      if (old > 0.3 && c <= 0.3) clutchOut(old >= 0.6 ? 0 : (now - (P.c06 || 0)) / 1000);
    }
    function clutchOut(d) {
      if (!V.manual || V.ign !== 'run' || !RATIO[V.gear] || V.speed > 3) return;
      if (V.pbrake) return stall('pbrake');
      if (d < (effGas() > 0.1 ? 0.25 : 0.45)) stall('fast');
    }
    function stall(why) {
      if (V.ign !== 'run') return;
      V.ign = 'on'; V.started = false; V.speed = Math.max(0, V.speed - 3);
      shake(); F.tone(70, 0.35, 0.3, 'sine'); F.noise(0.25, 0.3, 300); bigText('STALLED', 380, 150);
      emit('stall', why);
    }
    function easeClutch() {
      if (!V.manual) return;
      if (V.clutch < 0.5) return note('The clutch is already out.', 'Push it in first (tap the clutch pedal).');
      P.easing = true; var c0 = V.clutch;
      anim(1700, function (k) { setClutch(c0 * (1 - k)); }, function () { P.easing = false; });
    }

    /* ---------- ignition ---------- */
    function ignDown() {
      if (P.busy || P.outside) return; F.audio(); P.ignHeld = true;
      if (V.push) return pushStart();
      if (V.ign === 'off') { V.ign = 'acc'; sfx.click(); return; }
      if (V.ign === 'acc') { V.ign = 'on'; sfx.click(); return; }
      if (V.ign === 'run') return engineOff();
      if (V.ign === 'on') tryCrank();
    }
    function ignUp() {
      if (!P.ignHeld) return; P.ignHeld = false;
      if (V.push) return;
      if (V.ign === 'crank') { V.ign = 'on'; V.keyHeld = false; emit('crankstop', V.crankT); }
      V.keyHeld = false;
    }
    function tryCrank() {
      if (R && !R.done && R.guard && R.guard('crank') === false) return;
      if (V.manual) { if (V.clutch < 0.8) { sfx.click(); return emit('nocrank-clutch'); } }
      else {
        if (V.gear !== 'P' && V.gear !== 'N') { sfx.click(); return emit('nocrank-gear'); }
        if (!V.brake) { sfx.click(); return emit('nocrank-brake'); }
      }
      if (V.battery === 'weak') { weakClick(); return emit('weak'); }
      V.ign = 'crank'; V.crankT = 0; V.keyHeld = !V.push; V.startAfter = 0.8 + Math.random() * 0.5; P.over = false; P.ground = false; P.grindT = 0;
    }
    function pushStart() {
      if (V.ign === 'crank') return;
      if (V.ign === 'run') return engineOff();
      var foot = V.manual ? V.clutch >= 0.8 : !!V.brake;
      if (!foot) { V.ign = { off: 'acc', acc: 'on', on: 'off' }[V.ign] || 'off'; sfx.click(); return emit(V.manual ? 'nocrank-clutch' : 'nocrank-brake'); }
      tryCrank();
    }
    function engineOff() {
      if (R && !R.done && R.guard && R.guard('off') === false) return;
      if (!V.manual && V.gear !== 'P') { sfx.click(); return emit('offnotpark'); }
      V.ign = 'off'; V.started = false; V.keyHeld = false; sfx.click(); emit('engineoff');
    }
    function weakClick() { sfx.click(); later(sfx.click, 170); later(sfx.click, 340); P.dimT = 1.3; }

    /* ---------- other controls ---------- */
    function shift(g) {
      if (P.busy) return;
      if (V.manual) return manualShift(g);
      if (g === V.gear) return;
      if (V.speed > 1.5 && (g === 'P' || g === 'R' || V.gear === 'R')) return emit('parkmoving');
      if (V.gear === 'P') {
        if (V.ign === 'off' || V.ign === 'acc') return note('The shifter is locked.', 'Turn the ignition to ON (or start the engine) first. Then press the brake to shift out of Park.');
        if (!V.brake) return note('The shifter won’t move.', 'Shift lock: you have to press the brake pedal to shift out of Park. It keeps the car from moving by accident.');
      }
      if (R && !R.done && R.guard && R.guard('shift', g) === false) return;
      V.gear = g; sfx.click(); emit('gear', g);
    }
    function manualShift(g) {
      if (g === V.gear) return;
      if (V.ign === 'run' && V.clutch < 0.8) { F.noise(0.45, 0.35, 5000); shake(); return emit('grindgear'); }
      if (g === 'R' && V.speed > 2) return oops('Not while moving forward!', 'Reverse only goes in when the car is stopped. Forcing it grinds the gears.', 'Stop first, then shift to R.');
      V.gear = g; sfx.click(); emit('gear', g);
    }
    function setPB(on) {
      if (P.busy || on === V.pbrake) return; V.pbrake = on;
      if (on) { for (var i = 0; i < 4; i++) later(function () { F.tone(2200, 0.02, 0.08, 'square'); }, i * 70); } else sfx.click();
      emit('pbrake', on);
    }
    function toggleHaz() { if (P.outside) return; F.audio(); V.hazards = !V.hazards; sfx.click(); emit('hazards', V.hazards); }
    function setSignal(s) { if (s === V.signal) return; V.signal = s; sfx.click(); emit('signal', s); }
    function setLights(m) { V.lights = m; sfx.click(); emit('lights', m); }
    function setHigh(b) {
      V.high = b; sfx.click();
      if (b && !beamsOn()) note('High beams only work with the headlights on.', 'Turn the lights to LOW first.');
      emit('high', b);
    }
    function setWipers(m) { V.wipers = m; sfx.click(); emit('wipers', m); }

    /* ---------- physics: engine, speed, blinkers, wipers ---------- */
    function physics(dt) {
      if (V.ign === 'crank') {
        V.crankT += dt; P.crankSnd = (P.crankSnd || 0) - dt;
        if (P.crankSnd <= 0) { P.crankSnd = 0.14; F.noise(0.12, 0.22, 500); }
        V.rpm = 0.2 + Math.random() * 0.08;
        if (V.fuel > 0.01 && V.crankT > V.startAfter) { V.ign = 'run'; V.runT = 0; V.started = true; sfx.vroom(); emit('started'); }
        else if (V.push && V.crankT > 4) { V.ign = 'on'; emit('crankstop', V.crankT); }
        else if (!V.push && V.crankT > 10 && !P.over) { P.over = true; V.ign = 'on'; V.keyHeld = false; P.ignHeld = false; emit('overcrank'); }
      } else if (V.ign === 'run') {
        V.runT += dt;
        if (V.keyHeld) { P.grindT = (P.grindT || 0) + dt; if (P.grindT > 1.1 && !P.ground) { P.ground = true; F.noise(0.6, 0.3, 3000); emit('grind'); } }
        var flare = V.runT < 1.4 ? (1 - V.runT / 1.4) : 0, tgt;
        if (!V.manual) { var ig = V.gear === 'D' || V.gear === 'L' || V.gear === 'R'; tgt = 0.75 + flare + (ig ? V.speed / 55 * 1.3 : 0) + V.gas * (ig ? 1.2 : 2.5); }
        else tgt = manualRpm(flare);
        V.rpm += (tgt - V.rpm) * Math.min(1, dt * 5);
      } else V.rpm += (0 - V.rpm) * Math.min(1, dt * 6);

      if (!V.manual) {
        var drive = V.ign === 'run' && (V.gear === 'D' || V.gear === 'L' || V.gear === 'R');
        if (V.gear === 'P') V.speed = Math.max(0, V.speed - 30 * dt);
        else if (V.brake) V.speed = Math.max(0, V.speed - 13 * dt);
        else if (drive && V.gas) V.speed = Math.min(V.cruise || 45, V.speed + 6 * dt);
        else if (drive && V.cruise) V.speed += (V.cruise - V.speed) * Math.min(1, dt * 1.5);
        else if (drive && !V.pbrake) V.speed = V.speed > 4 ? V.speed - 1.5 * dt : Math.min(4, V.speed + 2.5 * dt);
        else V.speed = Math.max(0, V.speed - 3 * dt);
        if (V.speed < 0.05) P.stopped = true;
        if (P.stopped && drive && !V.brake && !V.cruise && !V.gas && V.speed > 0.6 && !P.busy) { P.stopped = false; emit('creep'); }
      } else manualPhysics(dt);
      if (!P.rolling) V.travel += (V.gear === 'R' ? -1 : 1) * V.speed * dt * 0.25;
      V.off += (V.offT - V.off) * Math.min(1, dt * 1.2);

      var blink = V.hazards || (V.signal && (V.ign === 'on' || V.ign === 'run'));
      if (blink) { P.blinkT = (P.blinkT || 0) + dt; var ph = (P.blinkT % 0.8) < 0.4; if (ph !== P.blinkOn) { P.blinkOn = ph; F.tone(ph ? 1300 : 900, 0.025, 0.07, 'square'); } }
      else { P.blinkOn = false; P.blinkT = 0; }

      var wpow = V.ign === 'acc' || V.ign === 'on' || V.ign === 'run', per = { off: 0, int: 3.4, low: 1.3, high: 0.75 }[V.wipers], a = 0;
      if (wpow && per) {
        if (RM) { a = 0.5; P.water = Math.max(0, P.water - dt * 3); }
        else { P.wipT += dt; var cyc = V.wipers === 'int' ? 1.2 : per, tt = P.wipT % per; a = tt < cyc ? Math.sin(Math.PI * tt / cyc) : 0; if (a > 0.75) P.water = Math.max(0, P.water - dt * 7); }
      }
      P.wipA = a;
      if (S.cfg.wx === 'rain') P.water = Math.min(1, P.water + dt * 0.2); else if (S.cfg.wx === 'fog') P.water = Math.min(0.35, P.water + dt * 0.02); else P.water = Math.max(0, P.water - dt * 0.05);
      if (P.flash > 0) P.flash -= dt;
      if (P.dimT > 0) P.dimT -= dt;
    }
    function manualRpm(flare) { var r = RATIO[V.gear], e = r ? clamp((0.65 - V.clutch) / 0.35, 0, 1) : 0, free = 0.8 + flare + effGas() * 3.2; return clamp(free * (1 - e) + V.speed * (r || 0) * e, 0, 6.8); }
    function manualPhysics(dt) {
      var r = RATIO[V.gear], run = V.ign === 'run', e = r ? clamp((0.65 - V.clutch) / 0.35, 0, 1) : 0;
      if (V.brake) V.speed = Math.max(0, V.speed - 13 * dt);
      if (run && e > 0) { var tgt = V.pbrake ? 0 : (0.8 + effGas() * 3.4) / r; V.speed = Math.max(0, V.speed + (tgt - V.speed) * Math.min(1, dt * (e >= 1 ? 1.2 : 2.2 * e))); }
      else V.speed = Math.max(0, V.speed - dt);
      if (run && e >= 1 && V.speed * r < 0.35 && V.runT > 0.3) stall(V.pbrake ? 'pbrake' : 'lug');
      if (V.speed > 4) V.offT = 0;
    }

    /* ---------- dramatic effects ---------- */
    function creepFx() {
      P.busy = true; var rev = V.gear === 'R';
      if (S.cfg.kind === 'garage') {
        anim(900, function (k) { G.sceneWrap.setAttribute('transform', 'translate(380,190) scale(' + (1 + (rev ? -0.25 : 0.35) * k) + ') translate(-380,-190)'); }, function () {
          shake(); F.noise(0.35, 0.55, 700); bigText(rev ? 'CRUNCH!' : 'BUMP!', 380, 160);
          latchOn('brake'); V.speed = 0; P.stopped = true;
          oops(rev ? 'The car backed into the wall!' : 'The car crept forward into the shelf!', 'The car was in ' + GEAR_NAME[V.gear] + ' with the engine running. An automatic creeps forward (or back, in Reverse) as soon as you lift your foot off the brake, even with no gas.', 'Keep your foot on the brake until the shifter is in P (Park).');
          later(function () { anim(600, function (k) { G.sceneWrap.setAttribute('transform', 'translate(380,190) scale(' + (1 + (rev ? -0.25 : 0.35) * (1 - k)) + ') translate(-380,-190)'); }, function () { G.sceneWrap.removeAttribute('transform'); P.busy = false; }); }, 1200);
        });
      } else {
        bigText('CREEPING!', 380, 150);
        later(function () {
          latchOn('brake'); V.speed = 0; P.stopped = true; P.busy = false; F.noise(0.2, 0.3, 600);
          oops('The car is creeping forward!', 'You lifted your foot off the brake while the car was still in ' + GEAR_NAME[V.gear] + '. An automatic in gear creeps forward even with no gas, toward the sign post.', 'Keep your foot on the brake, then shift to P (Park).');
        }, 1300);
      }
    }
    function rollFx(done) {
      P.busy = true; P.rolling = true; var t0 = V.travel; shake(); F.noise(1.4, 0.25, 400); bigText('ROLLING BACK!', 380, 150);
      anim(1700, function (k) { V.travel = t0 - 9 * k * k; G.sceneWrap.setAttribute('transform', 'rotate(' + (Math.sin(k * 22) * 0.7) + ' 380 200)'); }, function () {
        G.sceneWrap.removeAttribute('transform'); F.tone(80, 0.3, 0.4, 'square'); shake(); P.rolling = false; P.busy = false; if (done) done();
      });
    }
    function overcrankFx() {
      shake(); F.noise(0.8, 0.25, 900); bigText('STARTER OVERHEATING', 380, 150, 30);
      for (var i = 0; i < 12; i++) {
        var c = mk('circle', { cx: 380 + F.rnd(-170, 170), cy: 235, r: F.rnd(14, 26), fill: i % 2 ? '#5b5f68' : '#7d828c', opacity: 0 }, G.fx);
        if (c.animate) c.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 0 }, { opacity: 0.85, offset: 0.25 }, { transform: 'translate(' + F.rnd(-60, 60) + 'px,' + F.rnd(-170, -110) + 'px) scale(2.2)', opacity: 0 }], { duration: F.rnd(1800, 2600), delay: i * 120, fill: 'forwards' });
        (function (el) { later(function () { el.remove(); }, 4500); })(c);
      }
    }

    /* ================= the main view (viewBox 0 60 760 540) ================= */
    function buildMain() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="cockpit-sky-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb4f2"/><stop offset="1" stop-color="#d4ecff"/></linearGradient>' +
        '<linearGradient id="cockpit-sky-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262457"/><stop offset=".7" stop-color="#b65a6a"/><stop offset="1" stop-color="#f39a55"/></linearGradient>' +
        '<linearGradient id="cockpit-sky-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02040a"/><stop offset="1" stop-color="#141c33"/></linearGradient>' +
        '<linearGradient id="cockpit-sky-gray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6672"/><stop offset="1" stop-color="#a5aeb9"/></linearGradient>' +
        '<linearGradient id="cockpit-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff3b8" stop-opacity=".6"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></linearGradient>' +
        '<radialGradient id="cockpit-glow"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff8d0" stop-opacity=".85"/><stop offset="1" stop-color="#fff8d0" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="cockpit-keyclip"><rect x="0" y="0" width="112" height="110"/></clipPath>' +
        '<clipPath id="cockpit-lens"><circle cx="0" cy="0" r="82"/></clipPath>';
      G.cabin = mk('g', {}, svg);
      G.sceneWrap = mk('g', {}, G.cabin);
      G.scene = mk('g', {}, G.sceneWrap);
      G.beams = mk('g', {}, G.sceneWrap);
      G.cars = mk('g', {}, G.sceneWrap);
      G.weather = mk('g', {}, G.cabin);
      G.hoodG = mk('g', {}, G.cabin);
      G.hoodGap = mk('polygon', { fill: '#05070a' }, G.hoodG);
      G.hood = mk('polygon', { fill: '#2f5f9a', stroke: '#244a78', 'stroke-width': 2 }, G.hoodG);
      G.hoodShine = mk('polyline', { fill: 'none', stroke: '#6f9fd6', 'stroke-width': 3, opacity: 0.7 }, G.hoodG);
      G.water = mk('g', { 'pointer-events': 'none' }, G.cabin);
      G.waterRect = mk('rect', { x: 0, y: 60, width: 1000, height: 280, fill: '#9fb7cf', opacity: 0 }, G.water);
      G.drops = mk('g', { opacity: 0 }, G.water);
      for (var i = 0; i < 34; i++) mk('ellipse', { cx: F.rnd(10, 750), cy: F.rnd(70, 240), rx: F.rnd(2, 6), ry: F.rnd(3, 8), fill: '#eef5ff', opacity: F.rnd(0.4, 0.9) }, G.drops);
      G.glare = mk('rect', { x: 0, y: 60, width: 1000, height: 280, fill: '#f4f7ff', opacity: 0, 'pointer-events': 'none' }, G.cabin);
      G.wipL = mk('g', {}, G.cabin); mk('image', { href: IMG + 'wiper-blade.png', width: 420, height: 80 }, G.wipL);
      G.wipR = mk('g', {}, G.cabin); mk('image', { href: IMG + 'wiper-blade.png', width: 420, height: 80 }, G.wipR);
      G.crankTxt = mk('text', { x: 380, y: 100, 'text-anchor': 'middle', 'class': 'cockpit-info' }, G.cabin);
      G.distTxt = mk('text', { x: 380, y: 100, 'text-anchor': 'middle', 'class': 'cockpit-info' }, G.cabin);
      mk('image', { href: IMG + 'dashboard-base.png', x: 0, y: 0, width: 1000, height: 600 }, G.cabin);
      mk('image', { href: IMG + 'instrument-cluster.png', x: CLX, y: CLY, width: 652 * CLS, height: 256 * CLS }, G.cabin);
      /* warning lights (her sprites + a few drawn ones) */
      G.ind = {};
      G.ind.battery = mk('image', { href: IMG + 'indicator-battery.png', x: 133, y: 346, width: 20, height: 13 }, G.cabin);
      G.ind.oil = mk('image', { href: IMG + 'indicator-oil.png', x: 157, y: 346, width: 22, height: 14 }, G.cabin);
      G.ind.brake = mk('image', { href: IMG + 'indicator-parking.png', x: 320, y: 342, width: 18, height: 18 }, G.cabin);
      G.ind.engine = mk('path', { d: 'M345 349h5v-3h9v3h3l3 3h3v7h-3l-3 3h-12l-3-3h-2z', fill: 'none', stroke: '#ffb21c', 'stroke-width': 2, 'stroke-linejoin': 'round' }, G.cabin);
      G.ind.turnL = mk('image', { href: IMG + 'indicator-turn.png', x: 226, y: 263, width: 22, height: 13 }, G.cabin);
      var tr = mk('g', { transform: 'translate(282,263) scale(-1,1)' }, G.cabin); G.ind.turnR = mk('image', { href: IMG + 'indicator-turn.png', x: 0, y: 0, width: 22, height: 13 }, tr);
      G.ind.head = mk('path', { d: 'M238 288q-6 0-6 5t6 5zM240 289h6M240 293h6M240 297h6', fill: 'none', stroke: '#3ee682', 'stroke-width': 1.6 }, G.cabin);
      G.ind.high = mk('path', { d: 'M260 288q-6 0-6 5t6 5zM262 288h7M262 291h7M262 294h7M262 297h7', fill: 'none', stroke: '#4a9dff', 'stroke-width': 1.6 }, G.cabin);
      G.ind.fuel = mk('path', { d: 'M233 333h6v10h-6zM234 335h4v3h-4zM239 336l3 2v4', fill: 'none', stroke: '#ffb21c', 'stroke-width': 1.4 }, G.cabin);
      G.ind.tpms = mk('path', { d: 'M262 333q-3 5 0 10h9q3-5 0-10M266.5 335v4M266.5 341v.5', fill: 'none', stroke: '#ffb21c', 'stroke-width': 1.5 }, G.cabin);
      G.disp = mk('g', {}, G.cabin);
      G.dGear = mk('text', { x: 252, y: 318, 'text-anchor': 'middle', 'class': 'cockpit-disp' }, G.disp);
      G.dLine = mk('text', { x: 252, y: 328, 'text-anchor': 'middle', 'class': 'cockpit-disps' }, G.disp);
      var nw = 210 * CLS;
      G.ndlR = mk('image', { href: IMG + 'gauge-needle.png', x: RPMP[0] - nw / 2, y: RPMP[1] - nw / 2, width: nw, height: nw }, G.cabin);
      G.ndlS = mk('image', { href: IMG + 'gauge-needle.png', x: SPDP[0] - nw / 2, y: SPDP[1] - nw / 2, width: nw, height: nw }, G.cabin);
      /* little pedals in the footwell (mirror the close-up) */
      G.mp = {};
      [['clutch', 268, 548, 0.36], ['brake', 326, 545, 0.4], ['gas', 386, 540, 0.4]].forEach(function (p) { var g = mk('g', {}, G.cabin); mk('image', { href: IMG + PED[p[0]].file + '.png', width: PED[p[0]].w, height: PED[p[0]].h }, g); G.mp[p[0]] = { g: g, x: p[1], y: p[2], s: p[3] }; });
      /* stalks behind the wheel: lights + turn signal on the left, wipers on the right */
      G.stalkL = mk('image', { href: IMG + 'stalk-lights.png', width: 260, height: 100 }, G.cabin);
      G.stalkR = mk('image', { href: IMG + 'stalk-wipers.png', width: 260, height: 100 }, G.cabin);
      G.wheel = mk('image', { href: IMG + 'steering-wheel.png', x: 84, y: 216, width: 340, height: 340 }, G.cabin);
      G.ignWrap = mk('g', {}, G.cabin);
      /* hazard button */
      var hz = mk('g', {}, G.cabin);
      mk('image', { href: IMG + 'hazard-button.png', x: 546, y: 391, width: 82.5, height: 67.5 }, hz);
      G.hazGlow = mk('rect', { x: 549, y: 394, width: 76.5, height: 61.5, rx: 11, fill: '#ff3b30', opacity: 0, 'pointer-events': 'none' }, hz);
      var hzh = hitEl(hz, 'rect', { x: 536, y: 384, width: 102, height: 82, rx: 12 }, 'Hazard lights button (red triangle)'); G.hazHit = hzh; G.hit = {};
      onTap(hzh, toggleHaz);
      /* console readout */
      G.conAuto = mk('g', {}, G.cabin); G.conTxt = {};
      GEARS.forEach(function (g, i) { G.conTxt[g] = txt(G.conAuto, 521 + i * 33, 505, g, 'cockpit-lbl', 'middle'); G.conTxt[g].style.fontSize = '24px'; });
      G.conMan = txt(G.cabin, 587, 505, '', 'cockpit-lbl', 'middle'); G.conMan.style.fontSize = '20px';
      G.conPB = txt(G.cabin, 585, 576, '', 'cockpit-sm', 'middle');
      onTap(G.hit.console = hitEl(G.cabin, 'rect', { x: 498, y: 462, width: 179, height: 136, rx: 10 }, 'Shifter and parking brake: open the close-up'), function () { setTab('console'); });
      /* hood release, low on the left */
      mk('image', { href: IMG + 'hood-release.png', x: 16, y: 472, width: 56, height: 40 }, G.cabin);
      onTap(G.hit.hood = hitEl(G.cabin, 'rect', { x: 2, y: 452, width: 92, height: 80, rx: 10 }, 'Under the dash by your left knee: open the close-up'), function () { setTab('hood'); });
      G.hit.stalks = [];
      onTap(G.hit.stalks[0] = hitEl(G.cabin, 'rect', { x: 92, y: 424, width: 120, height: 34, rx: 10 }, 'Left stalk: lights and turn signal. Open the close-up'), function () { setTab('stalks'); });
      onTap(G.hit.stalks[1] = hitEl(G.cabin, 'rect', { x: 296, y: 424, width: 120, height: 34, rx: 10 }, 'Right stalk: wipers. Open the close-up'), function () { setTab('stalks'); });
      onTap(G.hit.pedals = hitEl(G.cabin, 'rect', { x: 236, y: 540, width: 200, height: 60, rx: 10 }, 'Pedals: open the close-up'), function () { setTab('pedals'); });
      G.out = mk('g', { style: 'display:none' }, svg);
      G.fx = mk('g', {}, svg);
    }
    function buildIgnition() {
      var w = G.ignWrap; w.innerHTML = ''; G.key = G.glow = null;
      if (V.push) {
        mk('image', { href: IMG + 'start-button.png', x: IGN[0] - 40, y: IGN[1] - 40, width: 80, height: 80 }, w);
        G.glow = mk('image', { href: IMG + 'start-glow.png', x: IGN[0] - 40, y: IGN[1] - 40, width: 80, height: 80, opacity: 0 }, w);
      } else {
        mk('image', { href: IMG + 'key-cylinder.png', x: IGN[0] - 40, y: IGN[1] - 40, width: 80, height: 80 }, w);
        txt(w, IGN[0] + 26, IGN[1] - 25, 'ACC', 'cockpit-sm', 'middle').style.fontSize = '7px';
        G.key = mk('g', {}, w);
        mk('image', { href: IMG + 'ignition-key.png', width: 190, height: 110, 'clip-path': 'url(#cockpit-keyclip)' }, G.key);
      }
      G.ignLbl = txt(w, IGN[0], IGN[1] + 54, '', 'cockpit-sm', 'middle'); G.ignLbl.style.fill = '#e8ecf5';
      var h = hitEl(w, 'circle', { cx: IGN[0], cy: IGN[1], r: 48 }, V.push ? 'ENGINE START STOP button' : 'Ignition key: tap to turn it, press and hold for START'); G.ignHit = h; P.gdirty = true;
      h.addEventListener('pointerdown', function (ev) { ev.preventDefault(); try { h.setPointerCapture(ev.pointerId); } catch (e) {} ignDown(); });
      h.addEventListener('pointerup', ignUp); h.addEventListener('pointercancel', ignUp);
      h.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); ignDown(); } else if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); });
      h.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); ignUp(); } });
    }

    /* ---------- scenes behind the windshield ---------- */
    function xb(bx, y) { return VPX + (bx + V.off - VPX) * (y - HZ) / 120; }
    function zY(z) { return HZ + 360 / z; }
    function carShape(front) {
      var g = mk('g', {}, G.cars);
      mk('rect', { x: -50, y: -40, width: 100, height: 40, rx: 9, fill: '#2b2f38' }, g);
      mk('rect', { x: -36, y: -62, width: 72, height: 24, rx: 7, fill: front ? '#20262f' : '#3a404b' }, g);
      var glow = [], lc = front ? '#ffffff' : '#ff3b30';
      [-34, 34].forEach(function (x) { glow.push(mk('circle', { cx: x, cy: -16, r: 0, fill: front ? 'url(#cockpit-glow)' : '#ff3b30', opacity: front ? 1 : 0.35 }, g)); mk('circle', { cx: x, cy: -16, r: 7, fill: lc }, g); });
      return { g: g, glow: glow };
    }
    function scene(cfg) {
      S = { cfg: cfg }; G.scene.innerHTML = ''; G.cars.innerHTML = ''; G.weather.innerHTML = ''; G.beams.innerHTML = ''; G.sceneWrap.removeAttribute('transform');
      var g = G.scene, i;
      if (cfg.kind === 'garage') {
        mk('rect', { x: -10, y: 0, width: 1020, height: 340, fill: cfg.cold ? '#6b7584' : '#7b828d' }, g);
        mk('rect', { x: -10, y: 214, width: 1020, height: 130, fill: '#4a4f57' }, g);
        mk('rect', { x: 300, y: 62, width: 160, height: 9, rx: 3, fill: '#fffbe0' }, g);
        mk('rect', { x: 110, y: 120, width: 250, height: 8, fill: '#3b3f46' }, g); mk('rect', { x: 110, y: 172, width: 250, height: 8, fill: '#3b3f46' }, g);
        ['#c8121b', '#2f6fb0', '#f2c230', '#3fa34d', '#c8121b', '#888'].forEach(function (c, j) { mk('rect', { x: 122 + j * 38, y: 92, width: 22, height: 28, rx: 3, fill: c }, g); mk('rect', { x: 128 + j * 38, y: 146, width: 24, height: 26, rx: 3, fill: j % 2 ? '#d7d7d7' : '#555' }, g); });
        mk('rect', { x: 440, y: 86, width: 250, height: 112, rx: 4, fill: '#b08d5e' }, g);
        for (i = 0; i < 5; i++) mk('rect', { x: 462 + i * 46, y: 104 + (i % 2) * 18, width: 8, height: 56, rx: 3, fill: '#5a6270' }, g);
        if (cfg.cold) { txt(g, 520, 80, '5°F', 'cockpit-info', 'middle'); for (i = 0; i < 26; i++) mk('circle', { cx: F.rnd(0, 760), cy: F.rnd(62, 230), r: F.rnd(1, 2.5), fill: '#fff', opacity: 0.8 }, G.weather); }
        return;
      }
      var sky = cfg.wx === 'fog' || cfg.wx === 'rain' ? 'gray' : cfg.time;
      mk('rect', { x: -10, y: 0, width: 1020, height: HZ + 1, fill: 'url(#cockpit-sky-' + sky + ')' }, g);
      if (cfg.time === 'day' && cfg.wx === 'clear') mk('circle', { cx: 640, cy: 88, r: 18, fill: '#fff7c2' }, g);
      if (cfg.time === 'night') for (i = 0; i < 30; i++) mk('circle', { cx: F.rnd(0, 760), cy: F.rnd(62, 135), r: F.rnd(0.6, 1.6), fill: '#fff', opacity: F.rnd(0.4, 0.9) }, g);
      var hill = { day: '#3f7a3a', dusk: '#2b3d33', night: '#070b0a' }[cfg.time], grass = { day: '#5c9e4a', dusk: '#3b5638', night: '#0a100c' }[cfg.time];
      if (cfg.wx !== 'clear') { hill = '#6d7a72'; grass = '#6f8a69'; }
      mk('path', { d: 'M-10 140 Q120 116 240 134 T480 128 T760 133 T1010 126 V141 H-10Z', fill: hill }, g);
      mk('rect', { x: -10, y: HZ, width: 1020, height: 200, fill: grass }, g);
      var asph = cfg.time === 'night' ? '#111317' : cfg.wx === 'rain' ? '#3d4148' : '#555a62';
      S.road = mk('polygon', { fill: asph }, g);
      S.shoulder = mk('polygon', { fill: cfg.time === 'night' ? '#16181c' : '#7a7f86' }, g);
      S.edge = mk('polygon', { fill: '#f2f2f2', opacity: cfg.time === 'night' ? 0.45 : 1 }, g);
      S.edgeL = mk('polygon', { fill: '#f2f2f2', opacity: cfg.time === 'night' ? 0.45 : 1 }, g);
      S.dashes = []; for (i = 0; i < 10; i++) S.dashes.push(mk('polygon', { fill: '#f5c542', opacity: cfg.time === 'night' ? 0.5 : 1 }, g));
      if (cfg.sign) {
        S.sign = mk('g', { style: 'display:none' }, g); S.signZ = 1e9;
        mk('rect', { x: -4, y: -80, width: 8, height: 80, fill: '#8a9099' }, S.sign);
        mk('polygon', { points: '0,-150 46,-104 0,-58 -46,-104', fill: '#f5c542', stroke: '#222', 'stroke-width': 4 }, S.sign);
        mk('path', { d: 'M-26 -92 L26 -112 M-18 -102 h16 v-8 h-16z', stroke: '#222', 'stroke-width': 4, fill: '#222' }, S.sign);
        txt(S.sign, 0, -74, '8%', 'cockpit-lbl', 'middle').style.fill = '#222';
      }
      S.low = mk('polygon', { points: '160,340 600,340 470,176 290,176', fill: 'url(#cockpit-beam)', opacity: 0 }, G.beams);
      S.high = mk('polygon', { points: '100,340 660,340 540,146 220,146', fill: 'url(#cockpit-beam)', opacity: 0 }, G.beams);
      if (cfg.ahead) S.ahead = carShape(false);
      if (cfg.wx === 'rain') { S.rain = []; for (i = 0; i < 60; i++) S.rain.push({ x: F.rnd(-40, 800), y: F.rnd(60, 330), el: mk('line', { stroke: '#d8e8ff', 'stroke-width': 2, opacity: 0.55 }, G.weather) }); }
      if (cfg.wx === 'fog') S.fog = mk('rect', { x: -10, y: 60, width: 1020, height: 280, fill: '#dfe4ea', opacity: 0.8 }, G.weather);
    }
    function updateRoad(dt) {
      if (!S.road) return;
      var yb = 340, vp = VPX + ',' + HZ;
      S.road.setAttribute('points', vp + ' ' + xb(-520, yb) + ',' + yb + ' ' + xb(680, yb) + ',' + yb);
      S.shoulder.setAttribute('points', vp + ' ' + xb(680, yb) + ',' + yb + ' ' + xb(1000, yb) + ',' + yb);
      S.edge.setAttribute('points', vp + ' ' + (xb(680, yb) - 8) + ',' + yb + ' ' + (xb(680, yb) + 8) + ',' + yb);
      S.edgeL.setAttribute('points', vp + ' ' + (xb(-520, yb) - 8) + ',' + yb + ' ' + (xb(-520, yb) + 8) + ',' + yb);
      S.dashes.forEach(function (d, i) {
        var z1 = 2.2 + ((((i * 6 - V.travel) % 60) + 60) % 60), z2 = z1 + 2.5, y1 = zY(z1), y2 = zY(z2), w1 = 7 * (y1 - HZ) / 120, w2 = 7 * (y2 - HZ) / 120;
        d.setAttribute('points', (xb(80, y1) - w1) + ',' + y1 + ' ' + (xb(80, y1) + w1) + ',' + y1 + ' ' + (xb(80, y2) + w2) + ',' + y2 + ' ' + (xb(80, y2) - w2) + ',' + y2);
      });
      if (S.sign) { var zs = S.signZ - V.travel; if (zs > 1.4 && zs < 200) { var ys = zY(zs); S.sign.style.display = ''; S.sign.setAttribute('transform', 'translate(' + xb(960, ys) + ',' + ys + ') scale(' + (3 / zs) + ')'); } else S.sign.style.display = 'none'; }
      if (S.ahead) { var ya = zY(16); S.ahead.g.setAttribute('transform', 'translate(' + xb(380, ya) + ',' + ya + ') scale(' + (9.9 / 16) + ')'); S.ahead.glow.forEach(function (c) { c.setAttribute('r', S.cfg.time === 'day' && S.cfg.wx === 'clear' ? 0 : 22); }); }
      if (S.onc) {
        var z = S.onc.z;
        if (z < 2.3) S.onc.c.g.style.display = 'none';
        else {
          var yo = zY(z), sw = S.onc.swerve ? Math.sin(performance.now() / 120) * 60 : 0, fl = P.flash > 0 ? (Math.floor(P.flash * 6) % 2 ? 3 : 1.2) : 1;
          S.onc.c.g.setAttribute('transform', 'translate(' + xb(-220 + sw, yo) + ',' + yo + ') scale(' + (9.9 / z) + ')');
          S.onc.c.glow.forEach(function (c) { c.setAttribute('r', 40 * fl); });
        }
      }
      var bo = S.cfg.time === 'night' ? 1 : S.cfg.time === 'dusk' ? 0.5 : S.cfg.wx === 'fog' ? 0.35 : S.cfg.wx === 'rain' ? 0.25 : 0;
      S.low.setAttribute('opacity', beamsOn() ? bo : 0); S.high.setAttribute('opacity', highOn() ? bo : 0);
      if (S.rain) S.rain.forEach(function (r) {
        if (!RM) { r.y += 700 * dt; r.x -= 90 * dt; if (r.y > 340) { r.y = 60 + F.rnd(0, 30); r.x = F.rnd(-40, 800); } }
        r.el.setAttribute('x1', r.x); r.el.setAttribute('y1', r.y); r.el.setAttribute('x2', r.x - 4); r.el.setAttribute('y2', r.y + 18);
      });
    }

    /* ---------- render every frame ---------- */
    function lampList() {
      var on = V.ign === 'on' || V.ign === 'crank', run = V.ign === 'run', bulb = on || (run && V.runT < 1.6), L = [];
      if (bulb) { L.push(['r', 'battery', 'Battery']); L.push(['r', 'oil', 'Oil pressure']); L.push(['y', 'engine', 'Check engine']); }
      if ((on || run) && (bulb || V.pbrake)) L.push(['r', 'brake', !bulb ? 'Brake (parking brake is on)' : 'Brake']);
      if ((on || run) && (bulb || V.fuel < 0.06)) L.push(['y', 'fuel', 'Low fuel']);
      if ((on || run) && (bulb || V.tpms)) L.push(['y', 'tpms', 'Tire pressure']);
      if (headOn()) L.push(['g', 'head', V.lights === 'park' ? 'Parking lights' : 'Headlights']);
      if (highOn()) L.push(['b', 'high', 'High beams']);
      if (V.hazards) L.push(['g', 'turn', 'Hazards flashing']);
      else if (V.signal && (on || run)) L.push(['g', 'turn', V.signal > 0 ? 'Right signal flashing' : 'Left signal flashing']);
      return L;
    }
    function render(dt) {
      V.rpmShown += (V.rpm - V.rpmShown) * Math.min(1, dt * 8);
      V.spdShown += (V.speed - V.spdShown) * Math.min(1, dt * 6);
      G.ndlR.setAttribute('transform', 'rotate(' + needleAngle(V.rpmShown, 8) + ' ' + RPMP[0] + ' ' + RPMP[1] + ')');
      G.ndlS.setAttribute('transform', 'rotate(' + needleAngle(V.spdShown, 140) + ' ' + SPDP[0] + ' ' + SPDP[1] + ')');
      var L = lampList(), lit = {}, weak = V.battery === 'weak' && V.ign !== 'off', dim = weak ? (P.dimT > 0 ? (Math.random() < 0.5 ? 0.12 : 0.35) : 0.4) : 1;
      L.forEach(function (l) { lit[l[1]] = 1; });
      ['battery', 'oil', 'brake', 'engine', 'fuel', 'tpms', 'head', 'high'].forEach(function (k) { G.ind[k].setAttribute('opacity', lit[k] ? dim : 0.07); });
      G.ind.turnL.setAttribute('opacity', P.blinkOn && (V.hazards || V.signal < 0) ? 1 : 0.07);
      G.ind.turnR.setAttribute('opacity', P.blinkOn && (V.hazards || V.signal > 0) ? 1 : 0.07);
      var pw = V.ign !== 'off';
      G.disp.setAttribute('opacity', pw ? dim : 0);
      G.dGear.textContent = V.manual ? (V.gear === 'N' ? 'N' : V.gear) : V.gear;
      G.dLine.textContent = V.fuel < 0.06 ? 'FUEL  E' : V.tpms ? 'LOW TIRE' : 'ODO ' + V.odo;
      G.dLine.style.fill = V.fuel < 0.06 || V.tpms ? '#ffb21c' : '#9fd8ff';
      /* ignition */
      if (G.key) G.key.setAttribute('transform', 'translate(' + IGN[0] + ',' + IGN[1] + ') rotate(' + (V.keyHeld || V.ign === 'crank' ? 252 : { off: 90, acc: 135, on: 180, run: 180 }[V.ign]) + ') scale(.42) translate(-110,-53)');
      if (G.glow) G.glow.setAttribute('opacity', V.ign === 'run' ? 0.55 : ((V.manual ? V.clutch > 0.8 : V.brake) ? 1 : 0));
      G.ignLbl.textContent = V.ign === 'crank' ? 'START (cranking)' : V.ign === 'run' ? (V.keyHeld ? 'START' : 'RUNNING') : V.push ? { off: 'OFF', acc: 'ACC', on: 'ON' }[V.ign] : { off: 'KEY: OFF', acc: 'KEY: ACC', on: 'KEY: ON' }[V.ign];
      G.hazGlow.setAttribute('opacity', V.hazards && P.blinkOn ? 0.5 : 0);
      /* stalks, wheel, pedals */
      G.stalkL.setAttribute('transform', 'translate(222,440) rotate(' + (V.signal * 8) + ') scale(.5) translate(-245,-51)');
      G.stalkR.setAttribute('transform', 'translate(286,440) rotate(' + (-{ off: 0, int: 5, low: 10, high: 15 }[V.wipers]) + ') scale(-.5,.5) translate(-245,-51)');
      var st = clamp(-(V.offT - V.off) * 0.09, -40, 40); V.steer += (st - V.steer) * Math.min(1, dt * 4);
      G.wheel.setAttribute('transform', 'rotate(' + V.steer + ' 254 386)');
      ['clutch', 'brake', 'gas'].forEach(function (w) {
        var m = G.mp[w], p = PED[w], amt = V[w] || 0;
        m.g.style.display = w === 'clutch' && !V.manual ? 'none' : '';
        m.g.setAttribute('transform', 'translate(' + m.x + ',' + m.y + ') scale(' + m.s + ',' + (m.s * (1 - 0.25 * amt)) + ') translate(' + (-p.px) + ',' + (-p.py) + ')');
      });
      /* wipers + water + glare */
      var wa = -92 * P.wipA;
      G.wipL.setAttribute('transform', 'translate(215,252) rotate(' + wa + ') scale(.75) translate(-20,-65)');
      G.wipR.setAttribute('transform', 'translate(485,240) rotate(' + wa + ') scale(.75) translate(-20,-65)');
      G.waterRect.setAttribute('opacity', P.water * 0.55); G.drops.setAttribute('opacity', Math.min(1, P.water * 1.4));
      var gl = S.cfg.wx === 'fog' && highOn() ? 0.82 : S.cfg.wx === 'rain' && highOn() ? 0.3 : 0;
      P.glare = (P.glare || 0) + (gl - (P.glare || 0)) * Math.min(1, dt * 5); G.glare.setAttribute('opacity', P.glare);
      /* hood edge */
      var r = V.hoodReleased ? 9 : 0;
      G.hood.setAttribute('points', '-20,340 -20,' + (232 - r) + ' 200,' + (206 - r) + ' 560,' + (200 - r) + ' 780,' + (226 - r) + ' 780,340');
      G.hoodGap.setAttribute('points', '-20,232 200,206 560,200 780,226 780,' + (226 - r) + ' 560,' + (200 - r) + ' 200,' + (206 - r) + ' -20,' + (232 - r));
      G.hoodShine.setAttribute('points', '40,' + (232 - r) + ' 200,' + (212 - r) + ' 560,' + (206 - r) + ' 720,' + (228 - r));
      /* console readout */
      G.conAuto.style.display = V.manual ? 'none' : ''; G.conMan.textContent = V.manual ? 'GEAR ' + (V.gear === 'N' ? 'N' : V.gear) : '';
      GEARS.forEach(function (g) { G.conTxt[g].style.fill = g === V.gear ? '#ffe14d' : '#59627a'; });
      G.conPB.textContent = 'PARKING BRAKE: ' + (V.pbrake ? 'ON' : 'OFF'); G.conPB.style.fill = V.pbrake ? '#ff8f8f' : '#aab3c5';
      G.crankTxt.textContent = V.ign === 'crank' && !V.push ? 'Cranking… ' + Math.floor(V.crankT) + ' s' : '';
      G.distTxt.textContent = S.onc && S.onc.z > 2.3 ? 'Oncoming car: ' + (Math.round(S.onc.z * 20 / 50) * 50) + ' ft' : '';
      updateRoad(dt);
      /* lamp strip under the picture (words, not just colors) */
      var stat = 'Engine: ' + { off: 'off', acc: 'ACC (accessory)', on: 'ON, not running', crank: 'cranking', run: 'running' }[V.ign] + ' · Gear: ' + V.gear + ' · ' + Math.round(V.speed) + ' mph · ' + Math.round(V.rpm * 1000 / 50) * 50 + ' RPM';
      var h = L.map(function (l) { return '<span class="cockpit-lamp ' + l[0] + (weak && l[1] !== 'head' && l[1] !== 'turn' ? ' dim' : '') + '">' + ui.esc(l[2]) + '</span>'; }).join('') + '<span class="cockpit-status">' + ui.esc(stat) + '</span>';
      if (h !== P.lampHtml) { P.lampHtml = h; lampsEl.innerHTML = h; }
      updateClose();
      stepNow();
    }

    /* ================= close-up panel (viewBox 0 0 400 480) ================= */
    var TABS = [['pedals', '🦶 Pedals'], ['console', '🕹️ Shifter + parking brake'], ['stalks', '💡 Lights, signals, wipers'], ['hood', '🔧 Under the dash']];
    function setTab(t) { tab = t; buildTabs(); buildClose(); }
    function buildTabs() {
      P.gdirty = true;
      tabsEl.innerHTML = TABS.map(function (t) { return '<button class="cockpit-tab' + (t[0] === tab ? ' on' : '') + '" data-t="' + t[0] + '"' + (P.outside ? ' disabled' : '') + '>' + t[1] + '</button>'; }).join('');
      [].forEach.call(tabsEl.querySelectorAll('.cockpit-tab'), function (b) { b.onclick = function () { setTab(b.dataset.t); }; });
    }
    function panelBg(title) {
      csv.innerHTML = ''; P.cc = { pills: [], pedHit: {}, shiftHit: {}, levHit: [] }; P.gdirty = true;
      mk('rect', { x: 0, y: 0, width: 400, height: 480, fill: '#121722' }, csv);
      if (title) txt(csv, 14, 26, title, 'cockpit-lbl');
    }
    function buildClose() {
      if (P.outside) { panelBg(''); txt(csv, 200, 200, 'You’re outside the car,', 'cockpit-lbl', 'middle'); txt(csv, 200, 226, 'at the front.', 'cockpit-lbl', 'middle'); txt(csv, 200, 262, 'Use the big picture.', 'cockpit-sm', 'middle'); return; }
      if (tab === 'pedals') closePedals(); else if (tab === 'console') closeConsole(); else if (tab === 'stalks') closeStalks(); else closeHood();
    }
    function pill(x, y, w, h, label, isOn, fn, aria) {
      var g = mk('g', { 'class': 'cockpit-pill', tabindex: 0, role: 'button', 'aria-label': aria || label }, csv);
      mk('rect', { x: x, y: y, width: w, height: h, rx: 9 }, g); txt(g, x + w / 2, y + h / 2 + 5, label, '', 'middle');
      onTap(g, fn); P.cc.pills.push({ g: g, on: isOn }); return g;
    }
    function closePedals() {
      panelBg('Pedals');
      mk('rect', { x: 0, y: 36, width: 400, height: 8, fill: '#0b0e14' }, csv);
      mk('polygon', { points: '0,300 400,300 400,480 0,480', fill: '#1a1f29' }, csv);
      var list = V.manual ? [['clutch', 78, 1.0], ['brake', 205, 1.0], ['gas', 330, 1.05]] : [['brake', 140, 1.3], ['gas', 292, 1.25]];
      P.cc.ped = {};
      list.forEach(function (p) {
        var w = p[0], sp = PED[w], x = p[1], s = p[2], g = mk('g', {}, csv);
        mk('image', { href: IMG + sp.file + '.png', width: sp.w, height: sp.h }, g);
        txt(csv, x, 330, { brake: 'BRAKE', gas: 'GAS', clutch: 'CLUTCH' }[w], 'cockpit-lbl', 'middle');
        var stt = txt(csv, x, 350, '', 'cockpit-sm', 'middle');
        var hit = hitEl(csv, 'rect', { x: x + (sp.pad[0] - sp.px) * s - 14, y: 44 + (sp.pad[1] - sp.py) * s - 14, width: sp.pad[2] * s + 28, height: sp.pad[3] * s + 28, rx: 12 },
          w === 'clutch' ? 'Clutch pedal: tap to push it in or let it out, or drag it' : (w === 'brake' ? 'Brake pedal' : 'Gas pedal') + ': tap so your foot stays on, or press and hold');
        if (w === 'clutch') bindClutch(hit); else bindPedal(hit, w); P.cc.pedHit[w] = hit;
        P.cc.ped[w] = { g: g, st: stt, x: x, s: s, sp: sp };
      });
      txt(csv, 200, 392, 'Tap = foot stays on. Tap again = foot off.', 'cockpit-sm', 'middle');
      txt(csv, 200, 410, 'Press and hold = on only while you hold.', 'cockpit-sm', 'middle');
      if (V.manual) txt(csv, 200, 428, 'Clutch: drag it up slowly to let it out.', 'cockpit-sm', 'middle');
    }
    function bindPedal(el, w) {
      el.addEventListener('pointerdown', function (ev) { ev.preventDefault(); try { el.setPointerCapture(ev.pointerId); } catch (e) {} pedalDown(w); });
      el.addEventListener('pointerup', function () { pedalUp(w); }); el.addEventListener('pointercancel', function () { pedalUp(w); });
      el.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) pedalDown(w); } });
      el.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pedalUp(w); } });
    }
    function bindClutch(el) {
      var d = null;
      el.addEventListener('pointerdown', function (ev) { if (P.busy) return; ev.preventDefault(); F.audio(); try { el.setPointerCapture(ev.pointerId); } catch (e) {} d = { y: toPt(csv, ev).y, c: V.clutch, moved: false }; });
      el.addEventListener('pointermove', function (ev) { if (!d) return; var dy = toPt(csv, ev).y - d.y; if (Math.abs(dy) > 6) d.moved = true; if (d.moved) setClutch(d.c + dy / 110); });
      function up() { if (!d) return; var was = d; d = null; if (!was.moved) setClutch(was.c > 0.5 ? 0 : 1); }
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      el.addEventListener('keydown', function (e) {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) setClutch(V.clutch > 0.5 ? 0 : 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setClutch(V.clutch - 0.1); } else if (e.key === 'ArrowDown') { e.preventDefault(); setClutch(V.clutch + 0.1); }
      });
    }
    function closeConsole() {
      panelBg('');
      if (!V.manual) {
        txt(csv, 14, 22, 'Shifter: tap a letter or drag the handle', 'cockpit-sm');
        mk('image', { href: IMG + 'automatic-shift-base.png', x: 20, y: 30, width: 180, height: 300 }, csv);
        P.cc.gt = {};
        GEARS.forEach(function (g) {
          var y = 30 + AUTO_SLOT[g];
          P.cc.gt[g] = txt(csv, 212, y + 6, g + ' = ' + GEAR_NAME[g], 'cockpit-lbl');
          onTap(P.cc.shiftHit[g] = hitEl(csv, 'rect', { x: 20, y: y - 24, width: 370, height: 48, rx: 10 }, 'Shift to ' + g + ', ' + GEAR_NAME[g]), function () { shift(g); });
        });
        P.cc.handle = mk('g', { 'class': 'cockpit-grab' }, csv); mk('image', { href: IMG + 'shift-handle.png', width: 100, height: 125 }, P.cc.handle);
        var hd = null;
        P.cc.handle.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); try { P.cc.handle.setPointerCapture(ev.pointerId); } catch (e) {} hd = { y0: toPt(csv, ev).y, base: 30 + AUTO_SLOT[V.gear] }; P.hDrag = hd.base; });
        P.cc.handle.addEventListener('pointermove', function (ev) { if (!hd) return; P.hDrag = clamp(hd.base + toPt(csv, ev).y - hd.y0, 30 + AUTO_SLOT.P, 30 + AUTO_SLOT.L); });
        var hup = function () { if (!hd) return; var y = P.hDrag; hd = null; P.hDrag = null; var best = 'P', bd = 1e9; GEARS.forEach(function (g) { var d = Math.abs(30 + AUTO_SLOT[g] - y); if (d < bd) { bd = d; best = g; } }); shift(best); };
        P.cc.handle.addEventListener('pointerup', hup); P.cc.handle.addEventListener('pointercancel', hup);
      } else {
        txt(csv, 14, 22, 'Stick shift: tap a gear or drag the knob', 'cockpit-sm');
        var bx = 60, by = 30, s = 1.25;
        mk('image', { href: IMG + 'manual-shift-base.png', x: bx, y: by, width: 198 * s, height: 184 * s }, csv);
        txt(csv, bx + 96 * s + 16, by + 90 * s + 18, 'N', 'cockpit-lbl', 'middle');
        Object.keys(MAN_SLOT).forEach(function (g) { var p = MAN_SLOT[g]; onTap(P.cc.shiftHit[g] = hitEl(csv, 'circle', { cx: bx + p[0] * s, cy: by + p[1] * s, r: 27 }, 'Shift to ' + (GEAR_NAME[g] || g)), function () { shift(g); }); });
        P.cc.knob = mk('g', { 'class': 'cockpit-grab' }, csv); mk('image', { href: IMG + 'manual-knob.png', x: -31, y: -31, width: 62, height: 62 }, P.cc.knob);
        P.cc.mbx = [bx, by, s];
        var kd = null;
        P.cc.knob.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); try { P.cc.knob.setPointerCapture(ev.pointerId); } catch (e) {} kd = true; var p = toPt(csv, ev); P.kDrag = [p.x, p.y]; });
        P.cc.knob.addEventListener('pointermove', function (ev) { if (!kd) return; var p = toPt(csv, ev); P.kDrag = [p.x, p.y]; });
        var kup = function () { if (!kd) return; kd = null; var q = P.kDrag, best = null, bd = 60; P.kDrag = null; Object.keys(MAN_SLOT).forEach(function (g) { var p = MAN_SLOT[g], d = Math.hypot(bx + p[0] * s - q[0], by + p[1] * s - q[1]); if (d < bd) { bd = d; best = g; } }); if (best) shift(best); };
        P.cc.knob.addEventListener('pointerup', kup); P.cc.knob.addEventListener('pointercancel', kup);
        P.cc.mtxt = txt(csv, 200, 300, '', 'cockpit-lbl', 'middle');
      }
      mk('image', { href: IMG + 'parking-brake-base.png', x: 60, y: 372, width: 220, height: 90 }, csv);
      P.cc.lever = mk('image', { href: IMG + 'parking-brake-lever.png', width: 240, height: 70 }, csv);
      P.cc.pbt = txt(csv, 14, 352, '', 'cockpit-lbl');
      var pb = hitEl(csv, 'rect', { x: 50, y: 330, width: 340, height: 145, rx: 12 }, 'Parking brake lever: tap to pull it up or release it'), pd = null; P.cc.pbHit = pb;
      pb.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); try { pb.setPointerCapture(ev.pointerId); } catch (e) {} pd = toPt(csv, ev).y; });
      var pup = function (ev) { if (pd === null) return; var dy = toPt(csv, ev).y - pd; pd = null; if (dy < -15) setPB(true); else if (dy > 15) setPB(false); else setPB(!V.pbrake); };
      pb.addEventListener('pointerup', pup); pb.addEventListener('pointercancel', function () { pd = null; });
      pb.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); F.audio(); setPB(!V.pbrake); } });
    }
    function closeStalks() {
      panelBg('');
      txt(csv, 14, 22, 'Turn signal (left stalk)', 'cockpit-lbl');
      P.cc.sTurn = mk('image', { href: IMG + 'stalk-turn-signal.png', width: 260, height: 100 }, csv);
      var sh = hitEl(csv, 'rect', { x: 10, y: 34, width: 262, height: 96, rx: 12 }, 'Turn signal stalk: drag up for right, down for left'), sd = null;
      sh.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); try { sh.setPointerCapture(ev.pointerId); } catch (e) {} sd = toPt(csv, ev).y; });
      sh.addEventListener('pointerup', function (ev) { if (sd === null) return; var dy = toPt(csv, ev).y - sd; sd = null; if (dy < -12) setSignal(V.signal < 0 ? 0 : 1); else if (dy > 12) setSignal(V.signal > 0 ? 0 : -1); });
      sh.addEventListener('pointercancel', function () { sd = null; });
      pill(286, 34, 104, 30, '▲ Right', function () { return V.signal > 0; }, function () { setSignal(1); }, 'Push the stalk up: right turn signal');
      pill(286, 68, 104, 30, 'Off', function () { return V.signal === 0; }, function () { setSignal(0); }, 'Turn signal off');
      pill(286, 102, 104, 30, '▼ Left', function () { return V.signal < 0; }, function () { setSignal(-1); }, 'Pull the stalk down: left turn signal');
      txt(csv, 14, 160, 'Headlights (twist the end of the left stalk)', 'cockpit-sm');
      mk('image', { href: IMG + 'stalk-lights.png', x: 10, y: 168, width: 260, height: 100 }, csv);
      mk('rect', { x: 15, y: 190, width: 120, height: 58, rx: 20, fill: '#262d37', stroke: '#78838e', 'stroke-width': 2 }, csv);
      P.cc.lt = txt(csv, 75, 226, '', 'cockpit-lbl', 'middle');
      onTap(hitEl(csv, 'rect', { x: 10, y: 186, width: 130, height: 66, rx: 20 }, 'Twist the light switch to the next setting'), function () { var o = ['off', 'auto', 'park', 'low']; setLights(o[(o.indexOf(V.lights) + 1) % 4]); });
      [['off', 'OFF'], ['auto', 'AUTO'], ['park', 'PARK'], ['low', 'LOW']].forEach(function (m, i) {
        pill(10 + i * 68, 272, 62, 30, m[1], function () { return V.lights === m[0]; }, function () { setLights(m[0]); }, m[0] === 'park' ? 'Parking lights' : m[0] === 'low' ? 'Headlights, low beams' : 'Lights ' + m[1]);
      });
      pill(286, 190, 104, 60, '', function () { return V.high; }, function () { setHigh(!V.high); }, 'High beams: push the stalk forward to turn on, pull back to turn off');
      P.cc.hb = txt(csv, 338, 216, '', 'cockpit-lbl', 'middle'); P.cc.hb2 = txt(csv, 338, 238, '', 'cockpit-sm', 'middle'); P.cc.hb2.style.fill = '#e8ecf5';
      txt(csv, 14, 330, 'Wipers (right stalk)', 'cockpit-lbl');
      P.cc.sWip = mk('image', { href: IMG + 'stalk-wipers.png', width: 260, height: 100 }, csv);
      var wh = hitEl(csv, 'rect', { x: 10, y: 340, width: 262, height: 92, rx: 12 }, 'Wiper stalk: drag up for faster, down for slower'), wd = null;
      wh.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); try { wh.setPointerCapture(ev.pointerId); } catch (e) {} wd = toPt(csv, ev).y; });
      wh.addEventListener('pointerup', function (ev) { if (wd === null) return; var dy = toPt(csv, ev).y - wd, o = ['off', 'int', 'low', 'high'], i = o.indexOf(V.wipers); wd = null; if (dy < -12 && i < 3) setWipers(o[i + 1]); else if (dy > 12 && i > 0) setWipers(o[i - 1]); });
      wh.addEventListener('pointercancel', function () { wd = null; });
      [['off', 'OFF'], ['int', 'INT'], ['low', 'LO'], ['high', 'HI']].forEach(function (m, i) {
        pill(10 + i * 68, 438, 62, 32, m[1], function () { return V.wipers === m[0]; }, function () { setWipers(m[0]); }, m[0] === 'int' ? 'Wipers intermittent (every few seconds)' : 'Wipers ' + m[1]);
      });
      txt(csv, 338, 380, 'INT = every', 'cockpit-sm', 'middle'); txt(csv, 338, 396, 'few seconds', 'cockpit-sm', 'middle');
    }
    var LEVER = { hood: 'a car with its hood (front) open', fuel: 'a gas pump', trunk: 'a car with its trunk (back) open' };
    function closeHood() {
      panelBg('Under the dash, by your left knee');
      mk('rect', { x: 10, y: 44, width: 380, height: 170, rx: 16, fill: '#1b212b', stroke: '#2c3440' }, csv);
      P.cc.lev = {};
      (P.levers || ['hood', 'fuel', 'trunk']).forEach(function (k, i) {
        var x = [72, 200, 328][i], g = mk('g', {}, csv), y = 80;
        if (k === 'hood') mk('image', { href: IMG + 'hood-release.png', x: x - 56, y: y, width: 112, height: 80 }, g);
        else {
          mk('rect', { x: x - 53, y: y + 3, width: 106, height: 74, rx: 12, fill: '#2a313b', stroke: '#77818d', 'stroke-width': 2 }, g);
          if (k === 'fuel') mk('path', { d: 'M' + (x - 16) + ' ' + (y + 60) + 'v-38h20v38zM' + (x - 12) + ' ' + (y + 28) + 'h12v10h-12zM' + (x + 4) + ' ' + (y + 30) + 'l10 6v18q0 6 -5 4', fill: 'none', stroke: '#ecf1f6', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g);
          else { mk('path', { d: 'M' + (x - 40) + ' ' + (y + 48) + 'h18l12 -11h30l13 13v10h-73zM' + (x - 22) + ' ' + (y + 48) + 'l-16 -26', fill: 'none', stroke: '#ecf1f6', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g); mk('circle', { cx: x - 26, cy: y + 59, r: 6, fill: '#dbe4ed' }, g); mk('circle', { cx: x + 18, cy: y + 59, r: 6, fill: '#dbe4ed' }, g); }
        }
        mk('rect', { x: x - 26, y: y + 84, width: 52, height: 14, rx: 7, fill: '#59616e' }, g);
        var h = hitEl(csv, 'rect', { x: x - 60, y: y - 8, width: 120, height: 120, rx: 12 }, 'Pull the lever with a picture of ' + LEVER[k]);
        onTap(h, function () { pullLever(k, g); }); P.cc.levHit.push(h);
        P.cc.lev[k] = g;
      });
      txt(csv, 200, 236, 'Tap a lever to pull it.', 'cockpit-sm', 'middle');
      P.cc.res = mk('g', {}, csv);
      drawResult(P.lastLever);
    }
    function drawResult(k) {
      var g = P.cc.res; if (!g) return; g.innerHTML = '';
      mk('rect', { x: 10, y: 250, width: 380, height: 220, rx: 16, fill: '#0e131b', stroke: '#2c3440' }, g);
      mk('path', { d: 'M60 410 L82 372 L140 366 L176 334 L256 334 L296 366 L346 374 L352 410 Z', fill: '#2f5f9a', stroke: '#1c3a60', 'stroke-width': 3 }, g);
      mk('path', { d: 'M186 342 L250 342 L276 366 L162 366 Z', fill: '#1b2a3a' }, g);
      mk('circle', { cx: 110, cy: 412, r: 20, fill: '#111' }, g); mk('circle', { cx: 300, cy: 412, r: 20, fill: '#111' }, g);
      txt(g, 82, 300, 'BACK', 'cockpit-sm', 'middle'); txt(g, 330, 300, 'FRONT', 'cockpit-sm', 'middle');
      if (k === 'hood') mk('path', { d: 'M296 366 L352 350', stroke: '#ffe14d', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      if (k === 'trunk') mk('path', { d: 'M140 366 L96 326', stroke: '#ffe14d', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      if (k === 'fuel') { mk('rect', { x: 84, y: 378, width: 16, height: 14, fill: '#0b0d10' }, g); mk('rect', { x: 70, y: 376, width: 14, height: 16, fill: '#ffe14d', transform: 'skewY(-10)' }, g); }
      txt(g, 200, 455, k ? (k === 'hood' ? 'The hood popped up a little.' : k === 'fuel' ? 'The fuel door opened.' : 'The trunk popped open.') : 'What did the lever open?', 'cockpit-lbl', 'middle');
    }
    function pullLever(k, g) {
      F.noise(0.15, 0.45, 300); P.lastLever = k;
      anim(380, function (t) { g.setAttribute('transform', 'translate(0,' + (Math.sin(t * Math.PI) * 22) + ')'); });
      drawResult(k);
      emit('lever', k);
    }
    function updateClose() {
      if (!P.cc || P.outside) return;
      P.cc.pills.forEach(function (p) { p.g.classList.toggle('on', !!p.on()); });
      if (tab === 'pedals' && P.cc.ped) Object.keys(P.cc.ped).forEach(function (w) {
        var c = P.cc.ped[w], amt = V[w] || 0;
        c.g.setAttribute('transform', 'translate(' + c.x + ',44) scale(' + c.s + ',' + (c.s * (1 - 0.22 * amt)) + ') translate(' + (-c.sp.px) + ',' + (-c.sp.py) + ')');
        c.st.textContent = w === 'clutch' ? (amt >= 0.8 ? 'IN (pushed down)' : amt <= 0.3 ? 'OUT (up)' : 'halfway: grabbing') : amt ? (P.latch[w] ? 'PRESSED (foot stays on)' : 'PRESSED') : 'up';
        c.st.style.fill = amt ? '#ffe14d' : '#aab3c5';
      });
      if (tab === 'console') {
        if (P.cc.handle) { var hy = P.hDrag != null ? P.hDrag : 30 + AUTO_SLOT[V.gear] || 77; P.cc.handle.setAttribute('transform', 'translate(' + (120 - 45) + ',' + (hy - 97) + ') scale(.9)'); GEARS.forEach(function (g) { P.cc.gt[g].style.fill = g === V.gear ? '#ffe14d' : '#e8ecf5'; }); }
        if (P.cc.knob) { var m = P.cc.mbx, sp = MAN_SLOT[V.gear] || MAN_SLOT.N, kp = P.kDrag || [m[0] + sp[0] * m[2], m[1] + sp[1] * m[2]]; P.cc.knob.setAttribute('transform', 'translate(' + kp[0] + ',' + kp[1] + ')'); P.cc.mtxt.textContent = 'Gear: ' + (V.gear === 'N' ? 'Neutral' : GEAR_NAME[V.gear]) + ' · Clutch: ' + (V.clutch >= 0.8 ? 'IN' : V.clutch <= 0.3 ? 'OUT' : 'halfway'); }
        if (P.cc.lever) { P.cc.lever.setAttribute('transform', 'translate(105,427) rotate(' + (V.pbrake ? -24 : 0) + ') translate(-24,-35)'); P.cc.pbt.textContent = 'Parking brake: ' + (V.pbrake ? 'ON (lever up)' : 'OFF (lever down)'); P.cc.pbt.style.fill = V.pbrake ? '#ff9a9f' : '#e8ecf5'; }
      }
      if (tab === 'stalks' && P.cc.sTurn) {
        P.cc.sTurn.setAttribute('transform', 'translate(265,85) rotate(' + (V.signal * 9) + ') translate(-245,-51)');
        P.cc.sWip.setAttribute('transform', 'translate(265,386) rotate(' + ({ off: 0, int: 4, low: 8, high: 12 }[V.wipers]) + ') translate(-245,-51)');
        P.cc.lt.textContent = { off: 'OFF', auto: 'AUTO', park: 'PARK', low: 'LOW' }[V.lights];
        P.cc.hb.textContent = 'HIGH BEAMS'; P.cc.hb2.textContent = V.high ? 'ON (pushed)' : 'off (pulled back)';
        P.cc.hb.style.fill = V.high ? '#9cc0ff' : '#e8ecf5';
      }
    }

    /* ================= outside view: front of the car (hood mission) ================= */
    function showOutside(on) { P.outside = on; G.cabin.style.display = on ? 'none' : ''; G.out.style.display = on ? '' : 'none'; if (on) drawOutside(); buildTabs(); buildClose(); ctlButtons(); }
    function drawOutside() {
      var g = G.out, H = P.hood, body = '#2f5f9a', up = H.stage === 'up' || H.stage === 'propped'; g.innerHTML = ''; P.out = { gap: [] }; P.gdirty = true;
      mk('rect', { x: 0, y: 60, width: 760, height: 420, fill: '#6a717c' }, g);
      mk('rect', { x: 40, y: 80, width: 200, height: 90, rx: 4, fill: '#b08d5e' }, g);
      mk('rect', { x: 0, y: 470, width: 760, height: 130, fill: '#3d424a' }, g);
      mk('ellipse', { cx: 380, cy: 528, rx: 330, ry: 22, fill: '#000', opacity: 0.3 }, g);
      mk('rect', { x: 118, y: 458, width: 92, height: 66, rx: 12, fill: '#121418' }, g); mk('rect', { x: 550, y: 458, width: 92, height: 66, rx: 12, fill: '#121418' }, g);
      mk('rect', { x: 100, y: 330, width: 560, height: 128, rx: 22, fill: body }, g);
      var gr = mk('rect', { x: 255, y: 348, width: 250, height: 72, rx: 12, fill: '#15181d' }, g);
      for (var i = 0; i < 4; i++) mk('rect', { x: 265, y: 358 + i * 15, width: 230, height: 5, rx: 2, fill: '#2b3038' }, g);
      mk('circle', { cx: 380, cy: 384, r: 13, fill: '#c9d1da' }, g);
      mk('rect', { x: 118, y: 342, width: 118, height: 44, rx: 14, fill: '#dfe6ee' }, g); mk('rect', { x: 524, y: 342, width: 118, height: 44, rx: 14, fill: '#dfe6ee' }, g);
      mk('rect', { x: 90, y: 428, width: 580, height: 46, rx: 16, fill: '#1d232b' }, g);
      mk('rect', { x: 330, y: 438, width: 100, height: 28, rx: 4, fill: '#f4f4f4' }, g); txt(g, 380, 458, 'CAR CARE', 'cockpit-sm', 'middle').style.fill = '#223';
      [[255, 348, 250, 72, 'That’s the grille. Air flows through it to the radiator.'], [118, 342, 118, 44, 'That’s a headlight.'], [524, 342, 118, 44, 'That’s a headlight.'], [90, 428, 580, 46, 'That’s the bumper.']].forEach(function (b) {
        onTap(hitEl(g, 'rect', { x: b[0], y: b[1], width: b[2], height: b[3], rx: 10 }, b[4]), function () { note(b[4], 'The safety latch is under the front edge of the hood, in the gap.'); });
      });
      if (!up) {
        mk('polygon', { points: '240,122 520,122 555,170 205,170', fill: body }, g);
        mk('polygon', { points: '205,170 555,170 605,252 155,252', fill: '#1b2a3a' }, g);
        var e = H.stage === 'free' ? 304 : (H.stage === 'popped' || H.stage === 'found') ? 318 : 330;
        if (e < 330) mk('rect', { x: 108, y: e, width: 544, height: 332 - e, fill: '#05070a' }, g);
        var pts = '155,252 605,252 655,' + e + ' 105,' + e;
        G.hoodOut = mk('polygon', { points: pts, fill: body, stroke: '#244a78', 'stroke-width': 3 }, g);
        mk('polyline', { points: '190,262 570,262', stroke: '#6f9fd6', 'stroke-width': 3, opacity: 0.6 }, g);
        var hh = hitEl(g, 'polygon', { points: '155,252 605,252 655,' + (e - 4) + ' 105,' + (e - 4) }, 'The hood: tap or drag up to lift it'), hy = null; P.out.hood = hh;
        hh.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); try { hh.setPointerCapture(ev.pointerId); } catch (x) {} hy = toPt(svg, ev).y; });
        hh.addEventListener('pointerup', function () { if (hy === null) return; hy = null; liftHood(); });
        hh.addEventListener('pointercancel', function () { hy = null; });
        hh.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); liftHood(); } });
        if (H.stage === 'popped' || H.stage === 'found') {
          for (var z = 0; z < 5; z++) (function (z) {
            onTap(P.out.gap[z] = hitEl(g, 'rect', { x: 132 + z * 99, y: e - 10, width: 97, height: 330 - e + 22, rx: 6 }, 'Feel along the gap under the hood, spot ' + (z + 1) + ' of 5'), function () { feelGap(z); });
          })(z);
        }
        if (H.stage === 'found') drawLatch(g, 132 + H.zone * 99 + 48);
      } else {
        mk('rect', { x: 105, y: 252, width: 550, height: 80, fill: '#20252c' }, g);
        mk('rect', { x: 140, y: 262, width: 70, height: 46, rx: 6, fill: '#e9eef2', opacity: 0.85 }, g); mk('rect', { x: 140, y: 284, width: 70, height: 3, fill: '#d64a4a' }, g);
        mk('rect', { x: 255, y: 262, width: 210, height: 58, rx: 8, fill: '#59616e' }, g); mk('rect', { x: 270, y: 255, width: 180, height: 14, rx: 6, fill: '#7b8594' }, g);
        mk('circle', { cx: 320, cy: 262, r: 9, fill: '#f2c230' }, g); mk('circle', { cx: 444, cy: 298, r: 7, fill: 'none', stroke: '#f2c230', 'stroke-width': 4 }, g);
        mk('rect', { x: 520, y: 262, width: 90, height: 52, rx: 5, fill: '#1c1c1c' }, g); mk('circle', { cx: 536, cy: 262, r: 6, fill: '#c8121b' }, g); mk('circle', { cx: 594, cy: 262, r: 6, fill: '#444' }, g);
        mk('rect', { x: 105, y: 316, width: 550, height: 14, fill: '#2a2f36' }, g);
        mk('polygon', { points: '150,252 610,252 640,86 120,86', fill: '#56606e', stroke: '#2f3640', 'stroke-width': 3 }, g);
        mk('rect', { x: 205, y: 108, width: 350, height: 110, rx: 12, fill: '#3f4753' }, g);
        mk('circle', { cx: 470, cy: 120, r: 6, fill: '#0b0d10' }, g);
        txt(g, 380, 80, 'Hood up', 'cockpit-info', 'middle');
        var propped = H.stage === 'propped';
        mk('rect', { x: 418, y: 316, width: 14, height: 12, fill: '#999' }, g);
        G.rod = mk('line', { x1: 200, y1: 322, x2: propped ? 470 : 430, y2: propped ? 120 : 322, stroke: P.rodSel ? '#ffe14d' : '#d6dbe2', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
        mk('circle', { cx: 200, cy: 322, r: 7, fill: '#8a9099' }, g);
        if (!propped) {
          mk('circle', { cx: 470, cy: 120, r: 26, 'class': 'cockpit-target' }, g);
          mk('line', { x1: 560, y1: 560, x2: 720, y2: 544, stroke: '#8a5a2b', 'stroke-width': 11, 'stroke-linecap': 'round' }, g);
          txt(g, 640, 590, 'a stick', 'cockpit-sm', 'middle').style.fill = '#e8ecf5';
          txt(g, 315, 346, 'prop rod (in its clip)', 'cockpit-sm', 'middle').style.fill = '#e8ecf5';
          onTap(P.out.stick = hitEl(g, 'rect', { x: 548, y: 520, width: 190, height: 60, rx: 10 }, 'Prop the hood with a stick'), function () { oops('Not a stick.', 'A stick can slip, snap or roll and drop the heavy hood on your head or hands.', 'Use the car’s own prop rod (or the hood struts, if the car has them).'); });
          var tg = hitEl(g, 'circle', { cx: 470, cy: 120, r: 40 }, 'The hole for the prop rod'); P.out.hole = tg;
          onTap(tg, function () { if (P.rodSel) placeRod(); else note('That’s the hole for the prop rod.', 'Tap the rod first, then tap here. Or drag the rod up here.'); });
          var rh = hitEl(g, 'rect', { x: 186, y: 302, width: 256, height: 40, rx: 10 }, 'The prop rod: tap it, then tap the hole, or drag its end to the hole'), rd = null; P.out.rod = rh;
          rh.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); try { rh.setPointerCapture(ev.pointerId); } catch (x) {} rd = { moved: false }; });
          rh.addEventListener('pointermove', function (ev) { if (!rd) return; var p = toPt(svg, ev); if (Math.hypot(p.x - 430, p.y - 322) > 15) rd.moved = true; if (rd.moved) { G.rod.setAttribute('x2', p.x); G.rod.setAttribute('y2', p.y); rd.p = p; } });
          var rup = function () { if (!rd) return; var r = rd; rd = null; if (!r.moved) { P.rodSel = !P.rodSel; G.rod.setAttribute('stroke', P.rodSel ? '#ffe14d' : '#d6dbe2'); if (P.rodSel) note('Rod picked up.', 'Now tap the hole in the hood.'); return; } if (r.p && Math.hypot(r.p.x - 470, r.p.y - 120) < 55) placeRod(); else { G.rod.setAttribute('x2', 430); G.rod.setAttribute('y2', 322); } };
          rh.addEventListener('pointerup', rup); rh.addEventListener('pointercancel', rup);
        }
      }
    }
    function drawLatch(g, zx) {
      var H = P.hood, lens = mk('g', { transform: 'translate(' + zx + ',212)' }, g);
      mk('line', { x1: 0, y1: 82, x2: 0, y2: 100, stroke: '#ffe14d', 'stroke-width': 3 }, lens);
      mk('circle', { cx: 0, cy: 0, r: 84, fill: '#0b0d10', stroke: '#ffe14d', 'stroke-width': 4 }, lens);
      var inner = mk('g', { 'clip-path': 'url(#cockpit-lens)' }, lens);
      mk('rect', { x: -90, y: -90, width: 180, height: 50, fill: '#2f5f9a' }, inner);
      mk('rect', { x: -90, y: -42, width: 180, height: 10, fill: '#1c2430' }, inner);
      mk('rect', { x: -14, y: -34, width: 28, height: 24, fill: '#555c66' }, inner);
      H.lever = mk('g', {}, inner);
      mk('rect', { x: -38, y: -8, width: 76, height: 16, rx: 6, fill: '#c9ced6' }, H.lever);
      mk('rect', { x: H.dir > 0 ? 34 : -46, y: -13, width: 12, height: 26, rx: 4, fill: '#f2c230' }, H.lever);
      txt(lens, 0, -52, 'Safety latch', 'cockpit-lbl', 'middle');
      txt(lens, 0, 48, H.dir > 0 ? 'slide →' : '← slide', 'cockpit-lbl', 'middle').style.fill = '#ffe14d';
      var lh = hitEl(lens, 'rect', { x: -70, y: -34, width: 140, height: 64, rx: 12 }, 'Safety latch lever: slide it ' + (H.dir > 0 ? 'right' : 'left') + ', or tap it'), ld = null; P.out.latch = lh;
      lh.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); try { lh.setPointerCapture(ev.pointerId); } catch (x) {} ld = { x: toPt(svg, ev).x, dx: 0, raw: 0 }; });
      lh.addEventListener('pointermove', function (ev) { if (!ld) return; ld.raw = toPt(svg, ev).x - ld.x; ld.dx = clamp(ld.raw * H.dir, 0, 45); H.lever.setAttribute('transform', 'translate(' + (ld.dx * H.dir) + ',0)'); });
      var lup = function () { if (!ld) return; var d = ld; ld = null; if (d.dx >= 28 || Math.abs(d.raw) < 6) return freeLatch(); H.lever.removeAttribute('transform'); if (d.raw * H.dir < -10) note('It slides the other way.', 'Follow the arrow.'); };
      lh.addEventListener('pointerup', lup); lh.addEventListener('pointercancel', function () { ld = null; H.lever.removeAttribute('transform'); });
    }
    function feelGap(z) {
      var H = P.hood; if (H.stage !== 'popped') return;
      if (z !== H.zone) return note('Just the edge of the hood here.', 'Keep feeling along the gap. The safety latch is usually near the middle.');
      H.stage = 'found'; F.tone(900, 0.06, 0.08, 'triangle'); drawOutside();
      good('Found it!', 'A small lever hides in the gap under the hood’s front edge. Slide it the way the arrow points.');
    }
    function freeLatch() { var H = P.hood; H.stage = 'free'; sfx.clip(); F.noise(0.12, 0.4, 600); drawOutside(); good('Click! The safety latch let go.', 'The hood is free. Now lift it up.'); }
    function liftHood() {
      var H = P.hood;
      if (H.stage === 'popped' || H.stage === 'found') {
        F.noise(0.15, 0.45, 400); var e0 = 318; anim(350, function (k) { var e = e0 - Math.sin(k * Math.PI) * 10; G.hoodOut.setAttribute('points', '155,252 605,252 655,' + e + ' 105,' + e); });
        return oops('It’s still caught.', 'The hood comes up about an inch and stops. A safety latch holds it, so the hood can’t fly up while you drive if the main latch ever lets go.', 'Find the safety latch in the gap under the front edge of the hood, and slide it.');
      }
      if (H.stage === 'slammed' || H.stage === 'in') return note('The hood is latched shut.', 'Pull the hood release lever inside the car first.');
      if (H.stage !== 'free') return;
      F.noise(0.3, 0.2, 800);
      anim(450, function (k) { var e = 304 - k * 220; G.hoodOut.setAttribute('points', '155,252 605,252 ' + (655 - k * 15) + ',' + e + ' ' + (105 + k * 15) + ',' + e); }, function () {
        H.stage = 'up'; P.rodSel = false; drawOutside(); ctlButtons();
        note('You’re holding the hood up.', 'Prop it open so it can’t fall. Pick the right thing to hold it.');
      });
    }
    function placeRod() {
      var H = P.hood; H.stage = 'propped'; P.rodSel = false; sfx.clip(); drawOutside(); ctlButtons(); V.hoodOpen = true;
      R.done = true;
      good('The hood is open and propped.', 'Engine off, parking brake on, the release lever inside (the picture of a car with its hood up), the safety latch outside, then the prop rod into its marked hole. Now you can check the oil and fluids.');
      nextBtn();
    }
    function slam() {
      var H = P.hood; H.stage = 'slammed'; V.hoodReleased = false; V.hoodOpen = false; P.lastLever = null;
      drawOutside(); shake(); F.noise(0.45, 0.7, 500); F.tone(60, 0.4, 0.4, 'sine'); bigText('SLAM!', 380, 220);
      ctlButtons();
      oops('Slam!', 'You let go before the hood was propped. It slammed shut. That can crush fingers, and now the hood is latched again.', 'Get back in and pull the release again. Next time, hold the hood until the prop rod is in its hole.');
    }
    function getOut() {
      if (V.ign === 'run' || V.ign === 'crank') return oops('Turn the engine off first.', 'A running engine has a spinning fan and belts that can grab hands, hair and clothes, and hot parts that burn. You also check the oil with the engine off.', V.push ? 'Press ENGINE START/STOP to turn it off.' : 'Tap the key to turn the engine off.');
      if (!V.pbrake) return oops('Set the parking brake.', 'You’ll be standing right in front of the car. The parking brake keeps it from rolling, even if it gets bumped out of Park.', 'Open the 🕹️ Shifter close-up and pull the parking brake lever up.');
      if (!V.hoodReleased) return oops('Pull the hood release first.', 'The hood is locked from inside the car, so you can’t open it from the front yet.', 'Open the 🔧 Under the dash close-up and pull the hood lever.');
      if (P.hood.stage === 'in' || P.hood.stage === 'slammed') P.hood.stage = 'popped';
      ui.stopTalk(); fb.innerHTML = '';
      showOutside(true);
    }

    /* ================= rounds ================= */
    /* the next thing to do to start an automatic car (key or button), for the bar */
    function startStep() {
      if (V.ign === 'run') return V.keyHeld ? ['Let go of the key now!', ['ign']] : ['The engine is running. Watch the gauges.', []];
      if (V.ign === 'crank') return [V.push ? 'Wait for the engine to start.' : 'Keep holding START until it runs (10 seconds at most).', V.push ? [] : ['ign']];
      if (V.gear !== 'P') return ['Shift to P (Park).', ['shift:P']];
      if (!V.brake) return ['Press the brake pedal (tap it so your foot stays on).', ['brake']];
      if (V.push) return ['Keep your foot on the brake. Press ENGINE START.', ['ign']];
      if (V.ign === 'off') return ['Tap the key to turn it to ACC.', ['ign']];
      if (V.ign === 'acc') return ['Tap the key to ON. Watch the dash lights.', ['ign']];
      return ['Press and HOLD the key in START.', ['ign']];
    }
    function rStart() {
      var r = {
        setup: function () { newV({ push: Math.random() < 0.5 }); scene({ kind: 'garage' }); tab = 'pedals'; },
        step: startStep,
        guard: function (a) {
          if (a === 'crank' && V.gear === 'N') { oops('Use Park.', 'Many cars will start in Neutral, but in Neutral the car can roll. Park locks the transmission so the car stays put.', 'With your foot on the brake, move the shifter to P, then start the car.'); return false; }
        },
        tick: function () {
          if (V.ign === 'run' && !V.keyHeld && V.runT > 1.9) {
            r.done = true;
            good('The engine is running.', 'The tach jumped up, then settled to idle, about 750 RPM. Every warning light came on when the key went to ON (the bulb check, so you know the bulbs work) and went out once the engine started. The red brake light stays on because the parking brake is set. Release it before you drive.');
            nextBtn();
          }
        }
      };
      return r;
    }
    function rWeak() {
      var r = {
        setup: function () { newV({ push: Math.random() < 0.5, battery: 'weak' }); scene({ kind: 'garage', cold: true }); r.tries = 0; note('The next morning.', 'It’s 5°F outside. Start the car again' + (V.push ? ' (START button).' : ' (key).')); },
        step: function () { return r.asked ? ['Something is wrong. What is it? Pick an answer below.', ['ask']] : startStep(); },
        on: function (ev) {
          if (ev !== 'weak') return false;
          r.tries++;
          if (r.tries >= 3) oops('Stop and think.', 'Trying again and again drains a weak battery even more and heats up the starter.', 'Pick what’s wrong below.');
          else note('Click… click… The dash lights went dim.', 'The engine didn’t turn over at all.');
          if (!r.asked) {
            r.asked = true;
            ask('Clicks, dim dash lights, and the engine doesn’t turn. What’s most likely wrong?', [
              ['A weak or dead battery (or loose, corroded battery cables)', true, 'Clicking with no crank means not enough power is getting to the starter. Cold weather makes a weak battery even weaker. Check that the battery cables are tight and clean, then jump-start the car with jumper cables or a jump pack.'],
              ['Out of gas', false, 'Out of gas, the engine still cranks (it turns over: rrr-rrr-rrr). It just won’t start. Clicking with no crank points to the battery, its cables or the starter.'],
              ['Low oil', false, 'Low oil doesn’t stop the engine from cranking. Clicking with no crank points to the battery, its cables or the starter.'],
              ['Nothing. Keep trying until it starts', false, 'Something is wrong. Trying over and over drains a weak battery even more and can overheat the starter.']
            ], function (c) { r.done = true; good('Right: a weak battery.', c[2] + ' (Practice it in the Jump-start simulators.)'); nextBtn(); });
          }
          return true;
        }
      };
      return r;
    }
    function rNoFuel() {
      var r = {
        setup: function () { newV({ push: false, fuel: 0 }); scene({ kind: 'garage' }); note('Another day.', 'Start the car. This one has a key.'); },
        step: function () { return r.asked ? ['It cranks but won’t start. Look at the dash. What’s wrong? Pick below.', ['ask']] : startStep(); },
        on: function (ev) {
          if (ev === 'crankstop') { if (!r.asked) note('It cranks, but it won’t start.', 'Good: you let go. Never crank for more than about 10 seconds at a time.'); doAsk(); return true; }
          if (ev === 'overcrank') { DEF.overcrank(); doAsk(); return true; }
          return false;
        }
      };
      function doAsk() {
        if (r.asked) return; r.asked = true;
        ask('The engine cranks normally but won’t start. What’s most likely wrong?', [
          ['Out of gas (no fuel)', true, 'It cranks normally, so the battery and starter work. Cranks but won’t start = usually no fuel or no spark. The gauge says E and the low fuel light is on: it’s out of gas.'],
          ['A dead battery', false, 'A dead battery wouldn’t crank well, or would only click. This one cranks normally.'],
          ['A bad starter', false, 'The starter is working: it’s the part that makes the engine crank.'],
          ['A bad alternator', false, 'The alternator charges the battery while the engine runs. This engine cranks fine, so power isn’t the problem.']
        ], function (c) { r.done = true; good('Right: out of gas.', c[2]); nextBtn(); });
      }
      return r;
    }
    function rHood() {
      var r = {
        setup: function () {
          newV({ ign: 'run', runT: 9, gear: 'P', pbrake: false, push: Math.random() < 0.5 });
          P.hood = { stage: 'in', zone: 1 + Math.floor(Math.random() * 3), dir: Math.random() < 0.5 ? -1 : 1 };
          P.levers = shuffle(['hood', 'fuel', 'trunk']); P.lastLever = null; P.rodSel = false;
          scene({ kind: 'garage' }); tab = 'console';
        },
        step: function () {
          var s = P.hood.stage;
          if (!P.outside) {
            if (s === 'slammed' && !V.hoodReleased) return ['Pull the hood release lever again (🔧 Under the dash).', ['lever']];
            if (!V.hoodReleased) return ['Make the car safe to work on. Then pull the hood release.', ['tabs', 'ign', 'brake', 'shift', 'pb', 'lever']];
            return ['Is the car safe? Then tap Get out below the picture.', ['out']];
          }
          if (s === 'popped') return ['Find the safety latch: tap along the dark gap under the hood.', ['gap']];
          if (s === 'found') return ['Slide the safety latch the way the arrow points.', ['latch']];
          if (s === 'free') return ['Lift the hood: tap it or drag it up.', ['hood']];
          if (s === 'up') return P.rodSel ? ['Tap the hole in the hood for the rod.', ['hole']] : ['Prop the hood open: pick what holds it up.', ['prop']];
          if (s === 'slammed') return ['Tap Get back in the car below the picture.', ['in']];
          return ['The hood is open and propped.', []];
        },
        on: function (ev, k) {
          if (ev !== 'lever') return false;
          if (k === 'hood') { if (V.hoodReleased) note('Already popped.', 'The hood is already released. Now get out.'); else { V.hoodReleased = true; good('Pop!', 'The hood popped up a little. That lever has a picture of a car with its hood (the front) open.'); } }
          else if (k === 'fuel') oops('That’s the fuel door release.', 'The gas pump picture means the fuel door, the little door over the gas cap.', 'Look for the lever with a car with its HOOD (the front) open.');
          else oops('That’s the trunk release.', 'The picture shows a car with its trunk (the back) open.', 'The hood release shows the FRONT of the car opening.');
          return true;
        }
      };
      return r;
    }
    var LIGHT_TXT = {
      day: 'A bright, sunny day on a dry road.', dusk: 'The sun just went down. It’s getting dark (dusk), and there are other cars around.',
      rain: 'It’s raining steadily in the daytime.', fog: 'Thick fog on the road in the daytime.', night: 'Night on a dark country road. Nobody is ahead of you or coming toward you.'
    };
    var LIGHT_OK = {
      day: ['Good for a sunny day.', 'Dry road, so the wipers are off. Headlights are up to you in daylight (many cars have daytime running lights), and turning them on helps others see you.'],
      dusk: ['Good: headlights at dusk.', 'Headlights from sunset to sunrise. Low beams when other cars are around.'],
      rain: ['Good: wipers and headlights.', 'Steady rain: wipers on LO (HI if it pours) and headlights on LOW. Wipers on = lights on.'],
      fog: ['Good: low beams in fog.', 'Fog: LOW beams, slow down and leave extra space. Never high beams in fog.']
    };
    function rLights(k) {
      var CFG = { day: { kind: 'road', time: 'day', wx: 'clear', ahead: true }, dusk: { kind: 'road', time: 'dusk', wx: 'clear', ahead: true }, rain: { kind: 'road', time: 'day', wx: 'rain', ahead: true }, fog: { kind: 'road', time: 'day', wx: 'fog' }, night: { kind: 'road', time: 'night', wx: 'clear' } };
      var DRY = ['The windshield is dry.', 'Wipers on dry glass squeak, smear and wear out the blades, and can scratch the glass.', 'Set the wipers to OFF.'];
      function check() {
        var L = V.lights, beams = beamsOn(), hi = highOn(), w = V.wipers;
        if (L === 'park') return ['Parking lights aren’t for driving.', 'They’re small and dim. They don’t light up the road, and other drivers may think you’re parked.', 'Turn the lights to LOW (headlights).'];
        if (k === 'day') { if (w !== 'off') return DRY; if (hi) return ['High beams aren’t for daytime.', 'They don’t help you see in daylight, and they dazzle other drivers.', 'Pull the stalk back to turn the high beams off.']; return null; }
        if (k === 'dusk') {
          if (!beams) return ['Headlights on!', 'From sunset to sunrise you need your headlights. At dusk other drivers can’t see you well, and you can’t see the road well.', 'Turn the lights to LOW (or AUTO).'];
          if (hi) return ['Not with other cars around.', 'High beams would dazzle (blind) the drivers ahead of you and coming toward you.', 'Use LOW beams. High beams are only for dark roads with nobody near.'];
          if (w !== 'off') return DRY; return null;
        }
        if (k === 'rain') {
          if (w === 'off') return ['Turn on the wipers!', 'Rain is covering the windshield. You can’t see the road.', 'Set the wipers to LO for steady rain (HI if it pours).'];
          if (w === 'int') return ['Intermittent is for a light drizzle.', 'In steady rain the glass fills up with water between wipes.', 'Use LO (or HI if it pours).'];
          if (L === 'off') return ['Wipers on = headlights on.', 'In rain, other drivers have a hard time seeing you. In Illinois and many other states it’s the law: if your wipers are on because of rain or snow, your headlights must be on too.', 'Turn the lights to LOW.'];
          if (L === 'auto') return ['AUTO may leave your headlights off.', 'Auto lights use a light sensor. On a bright, rainy day it may keep only the daytime running lights on, so your taillights stay dark.', 'Turn the headlights to LOW yourself.'];
          if (hi) return ['No high beams in rain.', 'The bright light bounces off the raindrops back into your eyes.', 'Use LOW beams.'];
          return null;
        }
        if (k === 'fog') {
          if (L === 'off' || L === 'auto') return ['Turn on your low beams.', 'In fog, other drivers can’t see you until they’re close. Your headlights and taillights help them see you sooner. (AUTO may not turn them on in daytime fog.)', 'Turn the lights to LOW.'];
          if (hi) return ['High beams in fog = a white wall.', 'High beams shine up into the fog and bounce straight back at you, so you see LESS.', 'Use LOW beams in fog (and fog lights, if the car has them), and slow down.'];
          return null;
        }
        if (L === 'off') return ['Headlights on!', 'You can barely see the road, and nobody can see you.', 'Turn the lights to LOW, then add high beams.'];
        if (w !== 'off') return DRY;
        if (!hi) return ['You could see much farther.', 'On a dark road with nobody ahead of you or coming toward you, high beams light the road much farther ahead, so you spot deer, people and curves sooner.', 'Push the left stalk forward (HIGH BEAMS) to turn them on.'];
        return null;
      }
      var r = {
        setup: function () {
          scene(CFG[k]); tab = 'stalks'; P.water = k === 'rain' ? 0.5 : 0; r.phase = 1;
          if (M.ri > 0) note(LIGHT_TXT[k], k === 'night' ? 'Set your lights so you can see as far as possible, then tap Drive on (below the picture).' : 'Set the lights and wipers for this, then tap Drive on (below the picture).');
          act.innerHTML = '<button class="btn primary" id="kpdrive">▶ Drive on</button>';
          $('kpdrive').onclick = function () {
            ui.stopTalk(); var p = check();
            if (p) { if (k === 'fog' && highOn()) { shake(); bigText('CAN’T SEE!', 380, 150); } return oops(p[0], p[1], p[2]); }
            if (k === 'night') { act.innerHTML = ''; r.phase = 2; S.onc = { z: 70, c: carShape(true) }; good('Good: high beams on a dark, empty road.', 'Keep driving…'); return; }
            r.done = true; good(LIGHT_OK[k][0], LIGHT_OK[k][1]); nextBtn();
          };
        },
        step: function () {
          if (r.phase === 2) return ['A car is coming! Fix your lights before it gets close.', ['stalks']];
          return [{ day: 'Sunny day.', dusk: 'Dusk, other cars around.', rain: 'Steady rain.', fog: 'Thick fog.', night: 'Dark, empty road.' }[k] + (k === 'night' ? ' Set lights to see far. Tap Drive on.' : ' Set lights and wipers. Tap Drive on.'), ['stalks', 'drive']];
        },
        tick: function (dt) {
          if (r.phase !== 2 || !S.onc) return;
          var o = S.onc; o.z -= dt * 8;
          if (!r.checked && o.z * 20 <= 500) {
            r.checked = true;
            if (highOn()) {
              r.blinded = true; P.flash = 1.6; o.swerve = true; F.tone(330, 0.5, 0.12, 'square'); bigText('😵 BLINDED!', 380, 120, 34);
              oops('You blinded the other driver!', 'Your high beams shine right into the oncoming driver’s eyes, so they can’t see the road. They flashed their lights at you and swerved.', 'Pull the stalk back to switch to low beams when a car coming toward you is within 500 feet (and within 300 feet of a car you’re following).');
            }
          }
          if (o.z < 2.3 && !r.done) {
            o.c.g.remove(); S.onc = null; r.done = true;
            if (r.blinded) good('The car went by.', 'Next time, dim to low beams as soon as you see headlights coming, and always within 500 feet.');
            else good('Nice dimming!', 'You switched to low beams before the car got within 500 feet. Once it passes, you can turn the high beams back on. (When you follow a car, dim within 300 feet.)');
            nextBtn();
          }
        }
      };
      return r;
    }
    function rStop() {
      var r = {
        setup: function () { scene({ kind: 'road', time: 'day', wx: 'clear', sign: true }); tab = 'stalks'; r.sig = false; r.stopped = false; note('Your tire pressure light came on.', 'The car pulls to one side: probably a flat tire. Pull over onto the right shoulder and park the car safely. The shoulder here is on a hill. Stuck? Tap Hint below the picture.'); },
        step: function () {
          if (!r.stopped && V.cruise) return ['Flat tire! Pull over onto the right shoulder safely.', ['stalks', 'brake', 'gas']];
          if (!r.stopped) return ['Slow down and stop on the shoulder.', ['brake', 'gas']];
          return ['Park the car safely on this hill. Stuck? Tap Hint below.', ['tabs', 'haz', 'ign', 'brake', 'shift', 'pb']];
        },
        hint: function () {
          if (!r.sig && V.cruise) return 'Push the left stalk UP for the RIGHT turn signal (💡 close-up).';
          if (V.speed > 0.1) return 'Press the brake pedal (🦶 close-up). Tap it so your foot stays on, or hold it, until the car stops.';
          if (!V.hazards) return 'Press the red triangle button: the hazard lights.';
          if (V.gear !== 'P') return 'Keep your foot on the brake and shift to P (🕹️ close-up).';
          if (!V.pbrake) return 'Set the parking brake (🕹️ close-up): pull the lever up.';
          if (V.ign !== 'off') return 'Turn the engine off: tap the key, or press ENGINE START/STOP.';
          return 'You’re almost done.';
        },
        on: function (ev, d) {
          if (ev === 'signal') {
            if (d === -1) oops('Wrong way!', 'The shoulder is on the right. A left signal tells drivers you’re moving left, into traffic.', 'Push the stalk UP for a right signal.');
            else if (d === 1 && V.cruise) { r.sig = true; good('Right signal on.', 'Now drivers behind you know you’re moving to the right. Next, slow down.'); }
            return true;
          }
          if (ev === 'brake' && d && V.cruise) {
            V.cruise = 0; V.offT = -450;
            if (!r.sig) { horn(); r.sig = 'late'; oops('Signal first!', 'You slowed down and moved over without signaling. The driver behind you had to slam on the brakes and honk.', 'Turn on your right turn signal (stalk UP) before you slow down and pull over.'); }
            return true;
          }
          if (ev === 'gas' && d) { oops('That’s the gas pedal.', 'The gas pedal speeds you up. To slow down and stop, use the brake: the wider pedal on the left.', 'Press the brake pedal.'); return true; }
          if (ev === 'engineoff') {
            if (!V.pbrake) { rollFx(); oops('The car rolled back down the hill!', 'In Park, only a small metal pin in the transmission (the parking pawl) holds the car. On a hill it can slip or break. The parking brake holds the wheels themselves.', 'Always set the parking brake when you park, especially on a hill. Set it now.'); return true; }
            if (!V.hazards) oops('Hazards on!', 'Your car is stopped right next to traffic. Flashing hazard lights warn other drivers to slow down and move over.', 'Press the red triangle hazard button. (Hazards work with the engine off.)');
            return true;
          }
          return false;
        },
        tick: function () {
          if (!V.cruise && V.speed < 0.05 && !r.stopped) { r.stopped = true; S.signZ = V.travel + 9; if (!fb.querySelector('.bad')) note('Stopped on the shoulder.', 'Keep your foot on the brake. Now finish parking the car safely.'); }
          if (r.stopped && !P.busy && V.speed < 0.05 && V.gear === 'P' && V.pbrake && V.hazards && V.ign === 'off') {
            r.done = true;
            good('You pulled over safely.', 'Signal right, slow down onto the shoulder, stop, hazards on, Park, parking brake on, engine off. Next in real life: get out on the side away from traffic, put out reflective triangles, and block a wheel before you change the tire.');
            nextBtn();
          }
        }
      };
      return r;
    }
    function rManual() {
      var r = {
        setup: function () { scene({ kind: 'road', time: 'day', wx: 'clear' }); V.off = V.offT = -450; tab = 'pedals'; },
        step: function () {
          if (V.gear !== r.gPrev) { r.fresh = r.gPrev !== undefined; r.gPrev = V.gear; }
          if (V.clutch <= 0.3) r.fresh = false;
          if (V.ign !== 'run') {
            if (V.ign === 'crank') return ['Keep holding START until it runs (10 seconds at most).', ['ign']];
            if (V.clutch < 0.8) return ['Push the clutch all the way IN (the left pedal).', ['clutch']];
            if (V.ign === 'off') return ['Keep the clutch in. Tap the key to ACC.', ['ign']];
            if (V.ign === 'acc') return ['Keep the clutch in. Tap the key to ON.', ['ign']];
            return ['Keep the clutch in. Press and HOLD the key in START.', ['ign']];
          }
          if (V.keyHeld) return ['Let go of the key now!', ['ign']];
          if (V.speed < 1) {
            if (V.clutch < 0.8 && !P.easing) return ['Push the clutch all the way IN.', ['clutch']];
            if (V.gear !== '1') return ['Move the stick to 1st.', ['shift:1']];
            if (V.pbrake) return ['Release the parking brake.', ['pb']];
            return ['Tap Ease the clutch out slowly (below the picture).', ['ease', 'clutch']];
          }
          if (r.fresh && V.clutch > 0.3) return ['Let the clutch out: tap Ease the clutch out below.', ['ease', 'clutch']];
          if (V.gear === '1' || V.gear === '2') {
            var nx = V.gear === '1' ? '2' : '3';
            if (V.clutch >= 0.8) return ['Move the stick to ' + nx + (nx === '2' ? 'nd.' : 'rd.'), ['shift:' + nx]];
            if (V.rpm < 2.5) return ['Hold the GAS pedal to speed up.', ['gas']];
            return ['Shift to ' + (nx === '2' ? '2nd' : '3rd') + ': push the clutch IN.', ['clutch']];
          }
          if (V.clutch > 0.3) return ['Let the clutch out: tap Ease the clutch out below.', ['ease', 'clutch']];
          return ['Hold the GAS pedal and cruise in 3rd.', ['gas']];
        },
        tick: function () {
          if (V.gear === '3' && V.ign === 'run' && V.clutch < 0.3 && V.speed > 16) {
            r.done = true; good('You drove a stick shift!', 'Clutch in to start. Ease the clutch out with a little gas. Clutch in for every shift. Let it out smoothly.'); nextBtn();
          }
        }
      };
      return r;
    }
    var MIS = {
      start: { init: function () {}, rounds: function () { return [rStart()].concat(shuffle([rWeak(), rNoFuel()])); } },
      hood: { init: function () {}, rounds: function () { return [rHood()]; } },
      lights: { init: function () { newV({ ign: 'run', runT: 9, gear: 'D', pbrake: false, speed: 35, cruise: 35, push: true }); }, rounds: function () { return shuffle(['day', 'dusk', 'rain', 'fog', 'night']).map(rLights); } },
      stop: { init: function () { newV({ ign: 'run', runT: 9, gear: 'D', pbrake: false, speed: 55, cruise: 55, push: Math.random() < 0.5, tpms: true }); }, rounds: function () { return [rStop()]; } },
      manual: { init: function () { newV({ manual: true, gear: '1', pbrake: true, push: false }); }, rounds: function () { return [rManual()]; } }
    };

    /* ================= flow ================= */
    function showMis() {
      if (!M) return;
      var list = M.order.slice(); if (M.cur && M.cur.bonus) list.push(BONUS);
      misEl.innerHTML = list.map(function (m) { return '<span class="cockpit-chip' + (M.doneIds[m.id] ? ' done' : m === M.cur ? ' on' : '') + '">' + (M.doneIds[m.id] ? '✓ ' : '') + m.icon + ' ' + ui.esc(m.title) + '</span>'; }).join('');
    }
    function ctlButtons() {
      ctl.innerHTML = ''; if (!R || !M) return;
      var h = '';
      if (R.hint && !R.done) h += '<button class="btn" id="kphint">💡 Hint</button>';
      if (M.cur.id === 'hood' && !R.done) {
        if (!P.outside) h += '<button class="btn primary" id="kpout">🚪 Get out and go to the front of the car</button>';
        else {
          if (P.hood.stage === 'up') h += '<button class="btn" id="kpfriend">🙋 Ask a friend to hold the hood</button><button class="btn" id="kpletgo">✋ Let go of the hood</button>';
          if (P.hood.stage !== 'up') h += '<button class="btn" id="kpin">🚗 Get back in the car</button>';
        }
      }
      if (V.manual && !R.done) h += '<button class="btn primary" id="kpease">🦶 Ease the clutch out slowly</button>';
      ctl.innerHTML = h; P.gdirty = true;
      var b;
      if ((b = $('kphint'))) b.onclick = function () { var t = R.hint(); note('Hint:', t); };
      if ((b = $('kpout'))) b.onclick = getOut;
      if ((b = $('kpin'))) b.onclick = function () { ui.stopTalk(); fb.innerHTML = ''; showOutside(false); };
      if ((b = $('kpfriend'))) b.onclick = function () { oops('Don’t ask a friend to hold it.', 'People get tired or look away, and the hood comes down on you.', 'Use the car’s own prop rod (or its hood struts).'); };
      if ((b = $('kpletgo'))) b.onclick = slam;
      if ((b = $('kpease'))) b.onclick = easeClutch;
    }
    function nextBtn() {
      if (R) R.done = true;
      var last = M.ri + 1 >= M.rounds.length, label = !last ? 'Next ▶' : M.cur.bonus ? 'Finish ▶' : M.idx + 1 < M.order.length ? 'Next mission ▶' : 'See my results ▶';
      act.innerHTML = '<button class="btn primary" id="kpnext">' + label + '</button>'; P.nextLabel = label.replace(' ▶', ''); P.gdirty = true;
      $('kpnext').onclick = function () { ui.stopTalk(); M.ri++; if (M.ri < M.rounds.length) startRound(); else missionDone(); };
      ctlButtons();
    }
    function startRound() {
      R = M.rounds[M.ri]; R.done = false; fb.innerHTML = ''; act.innerHTML = ''; P.lastStep = null; P.busy = false; P.rolling = false; P.gdirty = true;
      if (P.outside) { P.outside = false; G.cabin.style.display = ''; G.out.style.display = 'none'; }
      R.setup(); buildIgnition(); buildTabs(); buildClose(); ctlButtons(); showStats();
    }
    function startMission(i) {
      M.idx = i; M.cur = M.order[i]; MIS[M.cur.id].init(); M.rounds = MIS[M.cur.id].rounds(); M.ri = 0;
      startRound(); showMis();
      note('Mission ' + (i + 1) + ' of ' + M.order.length + ': ' + M.cur.title + '.', M.cur.intro);
    }
    function startBonus() {
      M.cur = BONUS; M.bm = 0; M.per.manual = 0; MIS.manual.init(); M.rounds = MIS.manual.rounds(); M.ri = 0;
      startRound(); showMis(); note('Bonus: stick shift.', BONUS.intro + ' A stick-shift car has a third pedal: the clutch, on the left.');
    }
    function missionDone() {
      M.doneIds[M.cur.id] = 1; showMis();
      if (M.cur.bonus) return bonusEnd();
      if (M.idx + 1 < M.order.length) startMission(M.idx + 1); else endScreen();
    }
    function endScreen() {
      R = null; ctl.innerHTML = '';
      var pct = Math.max(0, 100 - M.mistakes * 5); ui.setBest('sim:cockpit', pct); if (!M.mistakes) ui.confetti();

      var rows = M.order.map(function (m) { var n = M.per[m.id] || 0; return '<li>' + m.icon + ' <b>' + ui.esc(m.title) + '</b>: ' + n + ' mistake' + (n === 1 ? '' : 's') + '</li>'; }).join('');
      var rec = M.order.map(function (m) { return RECAP[m.id]; });
      fb.innerHTML = '<div class="msg good"><b>🎉 You finished all four missions!</b> Mistakes: ' + M.mistakes + ' (score ' + pct + '%).<ul>' + rows + '</ul><div class="rightans"><b>Remember:</b><ul>' + rec.map(function (t) { return '<li>' + ui.esc(t) + '</li>'; }).join('') + '</ul></div></div>' +
        ui.sayBtn('You finished all four missions! Mistakes: ' + M.mistakes + '. Remember: ' + rec.join(' '), 'Read');
      act.innerHTML = '<button class="btn primary" id="kpagain">Do it again</button>' + (M.doneIds.manual ? '' : '<button class="btn" id="kpbonus">🕹️ Bonus: drive a stick shift</button>') + '<a class="btn" href="#sim/jump">🔋 Jump-start simulator</a><a class="btn" href="#sim/jumppack">🔌 Jump pack</a>';
      $('kpagain').onclick = function () { ui.stopTalk(); newRun(); };
      if ($('kpbonus')) $('kpbonus').onclick = function () { ui.stopTalk(); startBonus(); };
      setStep('Read your results, or tap Do it again.', [$('kpagain')]);
    }
    function bonusEnd() {
      R = null; ctl.innerHTML = ''; if (!M.bm) ui.confetti();

      say('<b>🎉 Stick shift: done!</b> Mistakes in the bonus: ' + M.bm + '. <div class="rightans">' + ui.esc(RECAP.manual) + '</div>', 'Stick shift done! Mistakes in the bonus: ' + M.bm + '. ' + RECAP.manual, 'good');
      act.innerHTML = '<button class="btn primary" id="kpagain">Do it again</button>';
      $('kpagain').onclick = function () { ui.stopTalk(); newRun(); };
      setStep('Read your results, or tap Do it again.', [$('kpagain')]);
    }
    function newRun() {
      ui.stopTalk();
      M = { order: shuffle(MISSIONS), idx: 0, mistakes: 0, bm: 0, per: {}, doneIds: {} };
      startMission(0);
    }

    /* ---------- engine hum + main loop + keyboard ---------- */
    function humSet() {
      var on = V && V.ign === 'run' && svg.isConnected, a = on ? F.audio() : null;
      if (!on || !a) { if (hum) { try { hum.g.gain.setTargetAtTime(0, hum.a.currentTime, 0.05); hum.o.stop(hum.a.currentTime + 0.3); } catch (e) {} hum = null; } return; }
      if (!hum) { var o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(a.destination); o.start(); g.gain.setTargetAtTime(0.03, a.currentTime, 0.15); hum = { o: o, g: g, a: a }; }
      hum.o.frequency.setTargetAtTime(26 + V.rpm * 14, a.currentTime, 0.08);
    }
    function onKey(e) {
      if (!svg.isConnected) return cleanup();
      if (e.ctrlKey || e.metaKey || e.altKey || !V) return;
      var tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
      var k = (e.key || '').toLowerCase();
      if ('bgchs'.indexOf(k) < 0 || !k) return;
      e.preventDefault(); if (e.repeat) return;
      if (k === 'b') pedalDown('brake'); else if (k === 'g') pedalDown('gas'); else if (k === 'c') pedalDown('clutch'); else if (k === 'h') toggleHaz(); else if (k === 's') ignDown();
    }
    function onKeyUp(e) {
      if (!svg.isConnected) return cleanup();
      if (!V) return; var k = (e.key || '').toLowerCase();
      if (k === 'b') pedalUp('brake'); else if (k === 'g') pedalUp('gas'); else if (k === 's') ignUp();
    }
    function cleanup() { document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKeyUp); humSet(); }
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKeyUp);
    function loop(t) {
      if (!svg.isConnected) { V = null; cleanup(); return; }
      var dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0.016; lastT = t;
      if (V) { physics(dt); if (R && !R.done && R.tick) R.tick(dt); render(dt); humSet(); }
      requestAnimationFrame(loop);
    }

    buildMain();
    newRun();
    requestAnimationFrame(loop);
  };
})();

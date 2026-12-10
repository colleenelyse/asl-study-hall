/* asl.cool/carcare: Shop safety inspector (2026-12-09).
   A drawn auto shop with 8 hazards picked at random from a pool of 12. Tap to inspect (a magnifier follows the mouse).
   Finding one: highlight, name, why, the fix (with a small "fix it" animation) and the shop rule it breaks.
   Tapping a safe thing = a light hint. Hints after a while. Timer shown, not graded.
   "I'm done" with hazards left plays the consequence for up to 3 of the worst, then the full list.
   LATER, HER PHOTO: set PHOTO below to a picture path (1800 x 900) and fix the [x, y, w, h] boxes in HOT / SAFE.
   In photo mode every hazard in HOT is in the picture (no random pick) and found ones get a green check instead of an animation. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'hazards', unit: 'safety', icon: '🦺', title: 'Shop safety inspector', sub: 'Find the hidden hazards in the shop before someone gets hurt.' });

(function () {
  /* ======== DATA: where things are (1800 x 900 scene) ======== */
  var PHOTO = null; /* e.g. 'img/sim/hazards-shop.jpg' */
  var PER_ROUND = 8;
  var CORD = 'M 561,426 C 560,600 330,690 440,770 S 780,850 864,606'; /* the extension cord across the walkway */
  var CORD_OK = 'M 561,426 C 560,520 600,600 700,616 S 820,624 864,606'; /* the same cord kept out of the walkway */
  var HOT = { /* each hazard: one or more [x, y, w, h] tap boxes */
    oil: [[895, 645, 200, 90]],
    cord: [[395, 690, 210, 130], [560, 780, 260, 80], [790, 640, 110, 110]],
    extinguisher: [[200, 190, 140, 285]],
    rags: [[345, 445, 210, 140]],
    jack: [[560, 360, 460, 270]],
    grinder: [[1190, 330, 170, 280]],
    tools: [[1130, 755, 220, 95]],
    gascan: [[995, 420, 190, 200]],
    hair: [[1362, 380, 190, 285]],
    creeper: [[95, 675, 230, 100]],
    charger: [[1495, 675, 300, 200]],
    exit: [[20, 110, 180, 365]]
  };
  var SAFE = [ /* safe things: a light hint, never a big penalty */
    { box: [1040, 160, 100, 160], name: 'Eye wash station', msg: 'That’s the eye wash station. It’s supposed to be there: if a chemical splashes in your eyes, flush them here and keep flushing.' },
    { box: [362, 240, 90, 110], name: 'SDS binder', msg: 'That’s the SDS (MSDS) binder: the safety sheets for every chemical. It belongs right where everyone can find it.' },
    { box: [462, 244, 86, 76], name: 'First-aid kit', msg: 'A first-aid kit on the wall is a good thing. Nothing wrong there.' },
    { box: [1745, 40, 55, 580], name: 'Exhaust hose', msg: 'That’s the exhaust hose on the running car. It carries carbon monoxide outside. That’s the RIGHT way to run a car indoors.' },
    { box: [760, 60, 80, 80], name: 'Clock', msg: 'Just the clock. Look for things that could hurt someone.' },
    { box: [362, 70, 186, 160], name: 'Window', msg: 'Just a window. Look at the floor, the walls and what people are doing.' },
    { box: [1150, 250, 180, 170], name: 'Pegboard', msg: 'Tools hung on the pegboard are put away. That’s good.' }
  ];
  var HAZ = [
    { id: 'oil', sev: 6, name: 'Oil spill on the floor', why: 'Someone can slip and fall, maybe into a car or a tool.', fix: 'Cover it with absorbent (oil-dry), sweep it up, and throw it away the right way.', rule: 'Clean up spills right away.', clue: 'Look down at the floor in the walkway, near the middle of the shop.', ok: 'The floor here is clean and dry.' },
    { id: 'cord', sev: 5, name: 'Extension cord across the walkway', why: 'People trip on it, and carts and creepers roll over it and cut it.', fix: 'Run it out of the walkway. If it has to cross, tape it down or use a cord cover.', rule: 'Tape down cords in walkways.', clue: 'Follow the wire from the outlet on the wall.', ok: 'That cord stays out of the walkway. Good.' },
    { id: 'extinguisher', sev: 5, name: 'Fire extinguisher blocked by boxes', why: 'In a fire you need it in seconds. Nobody can grab it behind a pile of boxes.', fix: 'Move the boxes. Keep the space in front of extinguishers clear.', rule: 'Keep fire extinguishers easy to reach.', clue: 'Look along the left wall for something red.', ok: 'The fire extinguisher is easy to reach. Good.' },
    { id: 'rags', sev: 8, name: 'Oily rags in an open bin by a heater', why: 'Piled-up oily rags can catch fire by themselves (spontaneous combustion). A heater right next to them makes it worse.', fix: 'Put oily rags in a closed metal can, away from heat.', rule: 'Oily rags go in a closed metal can.', clue: 'Something warm is sitting next to something that can burn.', ok: 'The oily rags are in a closed metal can. That’s the rule.' },
    { id: 'jack', sev: 10, name: 'Car held up only by a floor jack, with someone under it', why: 'A jack only lifts. It can slip or leak down and drop the car on the person.', fix: 'Put jack stands under the lift points before anyone goes under.', rule: 'Never get under a car held up only by a jack.', clue: 'Look under the car in the middle of the shop.', ok: 'This car is on jack stands. That’s the safe way to work under it.' },
    { id: 'grinder', sev: 6, name: 'No safety glasses at the grinder', why: 'A grinder throws hot metal bits very fast. Eye injuries happen in a split second and can’t be undone.', fix: 'Safety glasses (marked Z87) the whole time in the shop, plus a face shield over them when you grind.', rule: 'Safety glasses are the most important PPE.', clue: 'Check what each person is wearing on their face.', ok: 'Glasses and a face shield at the grinder. Exactly right.' },
    { id: 'tools', sev: 3, name: 'Tools left on the floor', why: 'Someone can trip on them or roll a creeper over them, and tools get lost or broken.', fix: 'Put tools back in the toolbox when you finish.', rule: 'Keep the floor clear.', clue: 'Scan the front of the floor, near the workbench.', ok: 'The floor here is clear.' },
    { id: 'gascan', sev: 9, name: 'Open gas can next to the welder', why: 'Gas fumes catch fire from one spark, and welding makes lots of sparks.', fix: 'Cap it and store it in the flammables cabinet, far from sparks and flames.', rule: 'Keep flammable liquids away from sparks and heat.', clue: 'Find where sparks happen. What is sitting next to it?', ok: 'Nothing flammable by the welder. Good.' },
    { id: 'hair', sev: 8, name: 'Long hair and hoodie strings near a running engine', why: 'A spinning belt or fan grabs hair, strings and loose clothes in an instant and pulls you in.', fix: 'Tie long hair back. No loose clothes, strings or jewelry near moving parts.', rule: 'Tie back long hair. No loose clothing near moving parts.', clue: 'Someone is leaning over a running engine. What could get caught?', ok: 'Hair tied back, no loose clothes near the engine. Good.' },
    { id: 'creeper', sev: 4, name: 'Creeper left in the aisle', why: 'Step on it and it rolls right out from under you.', fix: 'Stand it up against the wall or slide it under a bench.', rule: 'Keep walkways clear.', clue: 'Look at the floor on the left side of the walkway.', ok: 'The walkway is clear here.' },
    { id: 'charger', sev: 7, name: 'Battery charger cables in a puddle of water', why: 'Water and electricity can shock you or short out. A spark near a battery can also light its hydrogen gas.', fix: 'Unplug it, dry the floor, and keep cords and chargers out of water.', rule: 'Keep electrical cords dry and in good shape.', clue: 'Look for water on the floor on the right side.', ok: 'The charger is dry and the cables are neat. Good.' },
    { id: 'exit', sev: 4, name: 'Exit door blocked', why: 'In a fire everyone has to get out fast. A blocked exit traps people.', fix: 'Move the tires. Never stack anything in front of an exit.', rule: 'Keep exits clear.', clue: 'How would you get out of here in a fire?', ok: 'The exit is clear.' }
  ];

  var NS = 'http:' + '/' + '/www.w3.org/2000/svg';
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function shade(hex, f) { var n = parseInt(hex.slice(1), 16); return 'rgb(' + [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.round(v * f); }).join(',') + ')'; }
  function gpt(p, lx, ly) { var q = p.pos; return [q.x + q.f * q.s * lx, q.y + q.s * ly]; }
  function css() {
    if (document.getElementById('hazards-css')) return;
    var s = document.createElement('style'); s.id = 'hazards-css';
    s.textContent =
      '@media (hover:hover){.hz-svg{cursor:none}}' +
      '.hz-tag{font:800 24px system-ui,sans-serif;fill:#fff;stroke:#0b3b22;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
      '.hz-sm{font:800 20px system-ui,sans-serif;pointer-events:none}' +
      '.hz-found{fill:rgba(62,207,142,.18);stroke:#3ecf8e;stroke-width:6}' +
      '.hz-hint{fill:rgba(255,225,77,.16);stroke:#ffcf33;stroke-width:6;stroke-dasharray:16 12;animation:hzpulse 1.1s ease-in-out infinite}@keyframes hzpulse{50%{opacity:.35}}' +
      '.hz-flame{transform-box:fill-box;transform-origin:50% 100%;animation:hzflick .18s ease-in-out infinite alternate}@keyframes hzflick{to{transform:scale(1.08,.9)}}' +
      '.hz-vib{animation:hzvib .09s linear infinite}@keyframes hzvib{50%{transform:translate(1px,-1px)}}' +
      '.hz-list{margin:8px 0 0;padding:0;list-style:none}.hz-list li{padding:7px 0;border-top:1px solid var(--line)}.hz-list .r{color:var(--mute);font-size:14px}' +
      '.hz-cap{font:900 64px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:8px;paint-order:stroke;pointer-events:none}' +
      '@media (prefers-reduced-motion:reduce){.hz-hint,.hz-flame,.hz-vib{animation:none}}';
    document.head.appendChild(s);
  }

  CC.sims.hazards = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, sfx = F.sfx, rnd = F.rnd;
    var st, timer = null;

    box.innerHTML = '<div class="simbar"><div class="simstep" id="hzstep"></div><div class="simstats" id="hzstats"></div></div>' +
      '<div class="simwrap"><svg class="sim hz-svg" id="hzsvg" viewBox="0 0 1800 900" aria-label="An auto shop. Tap anything that looks unsafe."></svg></div>' +
      '<div id="hzfb" class="simfb"></div><div class="actions" id="hzact"></div>';
    var svg = document.getElementById('hzsvg'), stepEl = document.getElementById('hzstep'), fb = document.getElementById('hzfb'), act = document.getElementById('hzact'), stats = document.getElementById('hzstats');

    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read'); }
    function stepMsg(m) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); }
    /* glow only what the student should touch now */
    function nextOn(els) { [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); }); (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); }); }
    function hunt() {
      if (!st || st.done) return;
      var left = nActive() - nFound(), hb = document.getElementById('hzhint'), hintOn = hb && !hb.hidden;
      if (hb) hb.style.display = hintOn ? '' : 'none';
      if (st.hintL && st.hintL.firstChild) { stepMsg('Tap the hazard inside the yellow circle.'); nextOn([]); return; }
      stepMsg('Tap a hazard in the picture. ' + left + ' left to find.' + (hintOn ? ' Stuck? Tap Hint below.' : ''));
      nextOn(hintOn ? [hb] : []);
    }
    function haz(id) { return HAZ.filter(function (h) { return h.id === id; })[0]; }
    function tween(ms, fn, done) {
      if (RM) ms = Math.min(ms, 1);
      var t0 = performance.now();
      (function f(now) { var k = Math.min(1, (now - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(t0);
    }
    function ease(k) { return 1 - Math.pow(1 - k, 3); }
    function txt(parent, x, y, s, cls, attrs) { var a = { x: x, y: y, class: cls || 'hz-sm' }; for (var k in attrs || {}) a[k] = attrs[k]; var t = mk('text', a, parent); t.textContent = s; return t; }
    function caption(x, y, s, ms) {
      var t = txt(st.fx, x, y, s, 'hz-cap', { 'text-anchor': 'middle' });
      t.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'translateY(0)', offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: ms || 1800, fill: 'forwards' });
    }
    function flash(color) {
      var wrap = svg.closest('.simwrap'); if (!wrap) return;
      var d = document.createElement('div'); d.className = 'simflash'; if (color) d.style.background = color; wrap.appendChild(d); setTimeout(function () { d.remove(); }, 700);
    }
    function shake() { var w = svg.closest('.simwrap'); if (!w || RM) return; w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); }

    /* ======== drawing helpers ======== */
    /* A person, drawn with feet at (x, y). o: { s scale, face 1 right / -1 left, shirt, pants, skin, hair, hairStyle 'short'|'long'|'bun', glasses, shield, arms 'down'|'reach', hood } */
    function person(parent, x, y, o) {
      var s = o.s || 1, f = o.face || 1, g = mk('g', { transform: 'translate(' + x + ',' + y + ') scale(' + (s * f) + ',' + s + ')' }, parent);
      var skin = o.skin || '#c98d63', shirt = o.shirt || '#4a6fa5', pants = o.pants || '#2f3b52', hair = o.hair || '#3a2618';
      mk('ellipse', { cx: 0, cy: 0, rx: 46, ry: 8, fill: '#000', opacity: 0.18 }, g);
      mk('rect', { x: -27, y: -132, width: 24, height: 126, rx: 10, fill: pants }, g);
      mk('rect', { x: 3, y: -132, width: 24, height: 126, rx: 10, fill: pants }, g);
      mk('path', { d: 'M -30,-10 q -2,-12 12,-12 h 12 v 16 h -24 z M 4,-22 h 14 q 18,0 20,12 v 6 h -34 z', fill: '#2b2b2f' }, g);
      var arm = o.arms === 'reach' ? 'M 18,-218 C 50,-205 70,-190 96,-186' : 'M 22,-218 C 34,-190 34,-165 32,-140';
      var arm2 = o.arms === 'reach' ? 'M -14,-218 C 20,-196 48,-182 80,-176' : 'M -22,-218 C -34,-190 -34,-165 -32,-140';
      mk('path', { d: arm2, fill: 'none', stroke: shade(shirt, 0.82), 'stroke-width': 19, 'stroke-linecap': 'round' }, g);
      mk('rect', { x: -36, y: -236, width: 72, height: 114, rx: 24, fill: shirt }, g);
      if (o.hood) {
        mk('path', { d: 'M -30,-238 q 30,22 60,0 q -8,20 -30,22 q -22,-2 -30,-22 z', fill: shade(shirt, 0.78) }, g);
        mk('rect', { x: -26, y: -176, width: 52, height: 30, rx: 8, fill: shade(shirt, 0.85) }, g);
        st.hoodStrings = mk('g', {}, g);
        mk('path', { d: 'M -8,-226 q 4,40 -6,78 M 10,-226 q 6,40 16,80', fill: 'none', stroke: '#f2f2f2', 'stroke-width': 6, 'stroke-linecap': 'round' }, st.hoodStrings);
        mk('circle', { cx: -14, cy: -146, r: 5, fill: '#f2f2f2' }, st.hoodStrings); mk('circle', { cx: 26, cy: -144, r: 5, fill: '#f2f2f2' }, st.hoodStrings);
      }
      mk('path', { d: arm, fill: 'none', stroke: shirt, 'stroke-width': 19, 'stroke-linecap': 'round' }, g);
      var hand = o.arms === 'reach' ? [98, -186] : [32, -136];
      mk('circle', { cx: hand[0], cy: hand[1], r: 11, fill: skin }, g);
      mk('rect', { x: -9, y: -252, width: 18, height: 20, fill: skin }, g);
      var hg = mk('g', {}, g);
      if (o.hairStyle === 'long') mk('path', { d: 'M -30,-282 q -6,40 -2,70 q 10,8 22,4 l -2,-60 z', fill: hair }, hg);
      mk('circle', { cx: 0, cy: -276, r: 30, fill: skin }, hg);
      mk('path', { d: 'M -31,-276 q 0,-34 32,-34 q 30,0 30,26 q -16,-12 -34,-8 q -12,2 -18,16 z', fill: hair }, hg);
      if (o.hairStyle === 'bun') mk('circle', { cx: -30, cy: -294, r: 13, fill: hair }, hg);
      mk('circle', { cx: 16, cy: -278, r: 3.6, fill: '#1c1c22' }, hg);
      mk('path', { d: 'M 29,-272 q 5,4 1,8', fill: 'none', stroke: '#9b6446', 'stroke-width': 3 }, hg);
      if (o.glasses) mk('rect', { x: 6, y: -286, width: 27, height: 14, rx: 5, fill: 'rgba(190,230,255,.5)', stroke: '#222', 'stroke-width': 3 }, hg);
      if (o.shield) { mk('path', { d: 'M 2,-312 h 32 q 8,0 8,10 v 52 q 0,8 -8,8 h -22', fill: 'rgba(200,235,255,.45)', stroke: '#5a6b7a', 'stroke-width': 3 }, hg); mk('rect', { x: -30, y: -316, width: 66, height: 9, rx: 4, fill: '#2d3640' }, hg); }
      g.head = hg; g.pos = { x: x, y: y, s: s, f: f };
      return g;
    }
    function wheel(parent, cx, cy, r) {
      mk('circle', { cx: cx, cy: cy, r: r, fill: '#1d1e23' }, parent);
      mk('circle', { cx: cx, cy: cy, r: r * 0.56, fill: '#a9b0ba' }, parent);
      mk('circle', { cx: cx, cy: cy, r: r * 0.2, fill: '#6c737d' }, parent);
    }
    /* Side view car, front to the right, length 440 at s=1, bottom of tires at (x, y). */
    function carSide(parent, x, y, s, color, flip) {
      var g = mk('g', { transform: 'translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')' + (flip ? ' translate(-440,0)' : '') }, parent);
      var body = mk('g', {}, g);
      mk('path', { d: 'M 10,-42 L 10,-95 Q 12,-112 40,-115 L 125,-120 L 172,-168 Q 182,-178 202,-178 L 296,-178 Q 314,-178 326,-164 L 368,-124 L 420,-116 Q 438,-111 438,-92 L 438,-48 Q 438,-34 424,-34 L 22,-34 Q 10,-34 10,-42 Z', fill: color }, body);
      mk('path', { d: 'M 334,-127 L 300,-166 L 258,-166 L 258,-127 Z M 246,-127 L 246,-166 L 204,-166 Q 192,-166 184,-158 L 150,-127 Z', fill: '#bcd6e8', stroke: '#2a2f3a', 'stroke-width': 3 }, body);
      mk('path', { d: 'M 150,-124 L 150,-46 M 252,-124 L 252,-46 M 340,-122 L 346,-48', stroke: 'rgba(0,0,0,.3)', 'stroke-width': 3, fill: 'none' }, body);
      mk('rect', { x: 418, y: -104, width: 18, height: 13, rx: 4, fill: '#fff2bf' }, body);
      mk('rect', { x: 10, y: -104, width: 10, height: 16, rx: 3, fill: '#c62828' }, body);
      mk('rect', { x: 10, y: -60, width: 428, height: 10, fill: 'rgba(0,0,0,.18)' }, body);
      mk('circle', { cx: 95, cy: -40, r: 47, fill: '#202127' }, body); mk('circle', { cx: 352, cy: -40, r: 47, fill: '#202127' }, body);
      g.body = body;
      g.wheels = mk('g', {}, g); wheel(g.wheels, 95, -40, 40); wheel(g.wheels, 352, -40, 40);
      return g;
    }
    function jackStand(parent, x, y, h) {
      var g = mk('g', {}, parent);
      mk('path', { d: 'M ' + (x - 34) + ',' + y + ' L ' + (x - 10) + ',' + (y - h + 20) + ' L ' + (x + 10) + ',' + (y - h + 20) + ' L ' + (x + 34) + ',' + y + ' Z', fill: '#e8742a', stroke: '#8a3d10', 'stroke-width': 3 }, g);
      mk('rect', { x: x - 6, y: y - h, width: 12, height: 26, fill: '#8f99a5' }, g);
      mk('path', { d: 'M ' + (x - 16) + ',' + (y - h) + ' h 32', stroke: '#5c6570', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      return g;
    }
    function floorJack(parent, x, y) {
      var g = mk('g', {}, parent);
      mk('rect', { x: x - 120, y: y - 30, width: 150, height: 28, rx: 8, fill: '#c62828' }, g);
      mk('circle', { cx: x - 104, cy: y - 4, r: 9, fill: '#222' }, g); mk('circle', { cx: x + 16, cy: y - 4, r: 9, fill: '#222' }, g);
      g.arm = mk('path', { d: 'M ' + (x - 20) + ',' + (y - 26) + ' L ' + x + ',' + (y - 72), stroke: '#9b1c1c', 'stroke-width': 16, 'stroke-linecap': 'round' }, g);
      mk('rect', { x: x - 16, y: y - 84, width: 32, height: 10, rx: 3, fill: '#555' }, g);
      g.handle = mk('path', { d: 'M ' + (x - 118) + ',' + (y - 22) + ' L ' + (x - 230) + ',' + (y - 110), stroke: '#333', 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
      return g;
    }
    function tire(parent, cx, cy, rx) {
      mk('ellipse', { cx: cx, cy: cy, rx: rx, ry: rx * 0.34, fill: '#1f2024', stroke: '#3b3c42', 'stroke-width': 4 }, parent);
      mk('ellipse', { cx: cx, cy: cy - 4, rx: rx * 0.5, ry: rx * 0.15, fill: '#0e0e11' }, parent);
    }
    function box3(parent, x, y, w, h, c) {
      mk('rect', { x: x, y: y, width: w, height: h, fill: c || '#c99a5b', stroke: '#8a6434', 'stroke-width': 3 }, parent);
      mk('rect', { x: x + w * 0.42, y: y, width: w * 0.16, height: h, fill: 'rgba(255,255,255,.25)' }, parent);
    }
    function flame(parent, x, y, s) {
      var g = mk('g', { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }, parent);
      mk('path', { class: 'hz-flame', d: 'M 0,0 C -40,0 -46,-40 -22,-70 C -18,-50 -6,-48 -4,-58 C -8,-86 8,-110 20,-120 C 18,-90 46,-70 42,-34 C 40,-10 22,0 0,0 Z', fill: '#ff6a00' }, g);
      mk('path', { class: 'hz-flame', d: 'M 0,0 C -20,0 -24,-22 -10,-40 C -6,-30 2,-30 4,-40 C 14,-30 24,-18 20,-8 C 16,0 8,0 0,0 Z', fill: '#ffd23c' }, g);
      return g;
    }

    /* ======== each hazard: draw(g, bad), fix(g, done), crash(g, done) ======== */
    var D = {};
    D.exit = {
      draw: function (g, bad) { if (!bad) return; [[115, 462, 70], [115, 432, 70], [115, 402, 70], [115, 372, 70]].forEach(function (t) { tire(g, t[0], t[1], t[2]); }); box3(g, 30, 400, 60, 66, '#b78a4f'); },
      fix: function (g, done) { tween(900, function (k) { g.setAttribute('transform', 'translate(' + (ease(k) * 260) + ',0)'); g.setAttribute('opacity', 1 - k); }, done); }
    };
    D.extinguisher = {
      draw: function (g, bad) { if (!bad) return; box3(g, 205, 360, 70, 100); box3(g, 268, 380, 64, 80, '#b9884c'); box3(g, 224, 300, 80, 62, '#d2a768'); },
      fix: function (g, done) { tween(900, function (k) { g.setAttribute('transform', 'translate(' + (ease(k) * 170) + ',' + (ease(k) * 80) + ')'); g.setAttribute('opacity', 1 - k); }, done); },
      crash: function (g, done) {
        var fl = flame(st.fx, 470, 470, 0.7); flash('#ff7a00'); sfx.spark();
        caption(300, 180, 'FIRE! Can’t reach it!', 2200);
        setTimeout(function () { fl.remove(); done(); }, 2300);
      }
    };
    D.rags = {
      draw: function (g, bad) {
        /* space heater */
        mk('rect', { x: 358, y: 470, width: 72, height: 92, rx: 10, fill: '#d8d9dc', stroke: '#7c7f86', 'stroke-width': 3 }, g);
        for (var i = 0; i < 4; i++) mk('rect', { x: 368, y: 482 + i * 16, width: 52, height: 8, rx: 3, fill: '#ff6a2a' }, g);
        mk('rect', { x: 352, y: 558, width: 84, height: 8, rx: 3, fill: '#7c7f86' }, g);
        if (bad) {
          mk('path', { d: 'M 455,470 L 545,470 L 538,575 L 462,575 Z', fill: '#6b7a5a', stroke: '#3d4733', 'stroke-width': 3 }, g);
          mk('path', { d: 'M 458,474 q 10,-24 26,-6 q 10,-26 24,-4 q 16,-22 32,2 q -6,-6 -2,6 z', fill: '#7a5a3a' }, g);
          mk('path', { d: 'M 470,470 q 14,-34 34,-12 q 10,-14 24,-2', fill: 'none', stroke: '#3b2a1a', 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
          mk('path', { d: 'M 452,470 q 30,-22 60,-6 q 20,10 40,-6', fill: 'none', stroke: '#8e6b44', 'stroke-width': 12, 'stroke-linecap': 'round' }, g);
        } else {
          mk('rect', { x: 456, y: 478, width: 86, height: 98, rx: 6, fill: '#c62828', stroke: '#7a1414', 'stroke-width': 3 }, g);
          mk('rect', { x: 450, y: 466, width: 98, height: 16, rx: 5, fill: '#a11f1f' }, g);
          txt(g, 499, 534, 'OILY', 'hz-sm', { 'text-anchor': 'middle', fill: '#fff', style: 'font-size:17px' });
          txt(g, 499, 554, 'RAGS', 'hz-sm', { 'text-anchor': 'middle', fill: '#fff', style: 'font-size:17px' });
        }
      },
      fix: function (g, done) {
        var can = mk('g', { opacity: 0 }, g);
        mk('rect', { x: 456, y: 478, width: 86, height: 98, rx: 6, fill: '#c62828' }, can);
        var lid = mk('rect', { x: 450, y: 466, width: 98, height: 16, rx: 5, fill: '#a11f1f' }, can);
        tween(900, function (k) { can.setAttribute('opacity', Math.min(1, k * 2)); lid.setAttribute('transform', 'translate(0,' + (-80 * (1 - ease(k))) + ')'); }, done);
      },
      crash: function (g, done) {
        var fl = mk('g', {}, st.fx); flame(fl, 500, 470, 0.4);
        tween(1600, function (k) { fl.setAttribute('transform', 'translate(500,470) scale(' + (1 + k * 1.8) + ') translate(-500,-470)'); });
        sfx.spark(); setTimeout(function () { F.noise(1.2, 0.4, 1200); }, 300);
        caption(500, 250, 'The rags caught fire!', 2400);
        setTimeout(function () { fl.remove(); done(); }, 2600);
      }
    };
    D.jack = {
      draw: function (g, bad) {
        var lift = 46;
        st.carA = carSide(g, 570, 610 - lift, 1, '#3d6fb6');
        /* tires hang a little when the car is up */
        if (bad) { st.jackA = floorJack(g, 830, 612); }
        else { jackStand(g, 680, 612, lift + 34); jackStand(g, 930, 612, lift + 34); }
        /* legs sticking out from under the car, on a creeper */
        var lg = mk('g', {}, g); st.legs = lg;
        mk('rect', { x: 690, y: 598, width: 170, height: 12, rx: 5, fill: '#2b62a8' }, lg);
        mk('circle', { cx: 704, cy: 614, r: 6, fill: '#222' }, lg); mk('circle', { cx: 846, cy: 614, r: 6, fill: '#222' }, lg);
        mk('path', { d: 'M 740,592 L 724,622 L 730,640 M 790,592 L 806,622 L 800,640', fill: 'none', stroke: '#2f4d7a', 'stroke-width': 24, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, lg);
        mk('ellipse', { cx: 728, cy: 650, rx: 15, ry: 19, fill: '#2b2b2f' }, lg); mk('ellipse', { cx: 802, cy: 650, rx: 15, ry: 19, fill: '#2b2b2f' }, lg);
        mk('ellipse', { cx: 728, cy: 647, rx: 9, ry: 12, fill: '#e9e9ee' }, lg); mk('ellipse', { cx: 802, cy: 647, rx: 9, ry: 12, fill: '#e9e9ee' }, lg);
      },
      fix: function (g, done) {
        var a = jackStand(g, 680, 612, 80), b = jackStand(g, 930, 612, 80);
        tween(1000, function (k) { var e = ease(k); a.setAttribute('transform', 'translate(' + (-140 * (1 - e)) + ',0)'); b.setAttribute('transform', 'translate(' + (160 * (1 - e)) + ',0)'); }, function () { sfx.clip(); done(); });
      },
      crash: function (g, done) {
        sfx.click();
        if (st.jackA) st.jackA.handle.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-10deg)' }], { duration: 300, fill: 'forwards' });
        var car = st.carA;
        tween(380, function (k) { var e = k * k; car.setAttribute('transform', 'translate(570,' + (564 + 42 * e) + ') scale(1,1)'); if (st.jackA) st.jackA.setAttribute('transform', 'translate(0,' + (e * 8) + ')'); }, function () {
          F.noise(0.7, 0.8, 300); F.tone(50, 0.6, 0.5, 'sine'); shake(); flash('#ff3030');
          for (var i = 0; i < 9; i++) { var p = mk('circle', { cx: 600 + i * 48, cy: 612, r: rnd(16, 30), fill: '#b8b2a6', opacity: 0.8 }, st.fx); p.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 0.8 }, { transform: 'translate(' + rnd(-40, 40) + 'px,' + rnd(-80, -40) + 'px) scale(1.8)', opacity: 0 }], { duration: 1400, fill: 'forwards' }); }
          caption(790, 330, 'THE JACK SLIPPED!', 2200);
          setTimeout(done, 2300);
        });
      }
    };
    D.gascan = {
      draw: function (g, bad) {
        /* welder on a cart */
        mk('rect', { x: 1020, y: 470, width: 90, height: 100, rx: 8, fill: '#2f5fa8', stroke: '#1d3c6c', 'stroke-width': 3 }, g);
        mk('rect', { x: 1030, y: 482, width: 44, height: 26, rx: 4, fill: '#111d22' }, g);
        txt(g, 1052, 500, 'WELD', 'hz-sm', { 'text-anchor': 'middle', fill: '#7dffa8', style: 'font-size:13px' });
        mk('circle', { cx: 1092, cy: 494, r: 9, fill: '#ddd' }, g);
        mk('rect', { x: 1014, y: 570, width: 102, height: 12, fill: '#444' }, g);
        mk('circle', { cx: 1030, cy: 592, r: 11, fill: '#222' }, g); mk('circle', { cx: 1100, cy: 592, r: 11, fill: '#222' }, g);
        /* a metal part on top, being welded: sparks */
        mk('rect', { x: 1040, y: 456, width: 50, height: 14, fill: '#777' }, g);
        mk('path', { d: 'M 1100,480 C 1120,420 1090,410 1072,446', fill: 'none', stroke: '#222', 'stroke-width': 7 }, g);
        mk('rect', { x: 1062, y: 438, width: 12, height: 22, rx: 3, fill: '#333', transform: 'rotate(30 1068 449)' }, g);
        var sp = mk('g', { class: 'hz-vib' }, g);
        for (var i = 0; i < 7; i++) { var a = -Math.PI * (0.05 + i * 0.15); mk('line', { x1: 1060, y1: 456, x2: 1060 + Math.cos(a) * 30, y2: 456 + Math.sin(a) * 30, stroke: i % 2 ? '#fff6a8' : '#ffb21c', 'stroke-width': 4, 'stroke-linecap': 'round' }, sp); }
        mk('circle', { cx: 1060, cy: 456, r: 9, fill: '#fffbe0' }, g);
        if (bad) {
          var c = mk('g', {}, g); st.gasCan = c;
          mk('path', { d: 'M 1124,540 L 1124,604 Q 1124,612 1132,612 L 1172,612 Q 1180,612 1180,604 L 1180,552 L 1166,536 L 1132,536 Q 1124,536 1124,540 Z', fill: '#d32f2f', stroke: '#7a1414', 'stroke-width': 3 }, c);
          mk('path', { d: 'M 1166,536 L 1182,512', stroke: '#e0b400', 'stroke-width': 8, 'stroke-linecap': 'round' }, c);
          txt(c, 1150, 584, 'GAS', 'hz-sm', { 'text-anchor': 'middle', fill: '#fff', style: 'font-size:15px' });
          /* fumes */
          mk('path', { d: 'M 1184,506 q 10,-16 0,-30 q -10,-14 2,-30', fill: 'none', stroke: 'rgba(160,190,120,.7)', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '6 8' }, c);
        }
      },
      fix: function (g, done) { var c = st.gasCan; if (!c) return done(); mk('rect', { x: 1174, y: 506, width: 16, height: 12, rx: 3, fill: '#333' }, c); tween(1000, function (k) { c.setAttribute('transform', 'translate(' + (ease(k) * 120) + ',0)'); c.setAttribute('opacity', 1 - k); }, done); },
      crash: function (g, done) { F.explode(svg, st.fx, 1150, 560, true); caption(1150, 300, 'The fumes exploded!', 2400); setTimeout(done, 2600); }
    };
    D.grinder = {
      draw: function (g, bad) {
        /* bench grinder on the workbench */
        mk('rect', { x: 1180, y: 462, width: 92, height: 20, rx: 6, fill: '#3b5b3b' }, g);
        mk('circle', { cx: 1196, cy: 450, r: 26, fill: '#8a8f96', stroke: '#4d5258', 'stroke-width': 4 }, g);
        mk('circle', { cx: 1256, cy: 450, r: 26, fill: '#8a8f96', stroke: '#4d5258', 'stroke-width': 4 }, g);
        mk('rect', { x: 1210, y: 432, width: 32, height: 34, rx: 6, fill: '#4c6e4c' }, g);
        var sp = mk('g', { class: 'hz-vib' }, g);
        for (var i = 0; i < 7; i++) { var a = Math.PI * (0.05 + i * 0.07); mk('line', { x1: 1270, y1: 462, x2: 1270 + Math.cos(a) * 36, y2: 462 + Math.sin(a) * 36, stroke: i % 2 ? '#fff6a8' : '#ffb21c', 'stroke-width': 4, 'stroke-linecap': 'round' }, sp); }
        st.grinderP = person(g, 1318, 600, { s: 0.7, face: -1, shirt: '#7a4fa0', pants: '#2c3446', skin: '#8d5a3b', hair: '#1c1410', hairStyle: 'short', glasses: !bad, shield: !bad, arms: 'reach' });
      },
      fix: function (g, done) {
        var gl = mk('g', {}, st.grinderP.head);
        mk('rect', { x: 6, y: -286, width: 27, height: 14, rx: 5, fill: 'rgba(190,230,255,.6)', stroke: '#222', 'stroke-width': 3 }, gl);
        mk('path', { d: 'M 2,-312 h 32 q 8,0 8,10 v 52 q 0,8 -8,8 h -22', fill: 'rgba(200,235,255,.45)', stroke: '#5a6b7a', 'stroke-width': 3 }, gl);
        tween(800, function (k) { gl.setAttribute('transform', 'translate(0,' + (-160 * (1 - ease(k))) + ')'); }, function () { sfx.clip(); done(); });
      },
      crash: function (g, done) {
        var eye = gpt(st.grinderP, 16, -278), s0 = [1270, 462];
        var s = mk('circle', { cx: s0[0], cy: s0[1], r: 6, fill: '#ffe14d' }, st.fx);
        tween(300, function (k) { s.setAttribute('cx', s0[0] + (eye[0] - s0[0]) * k); s.setAttribute('cy', s0[1] + (eye[1] - s0[1]) * k); }, function () {
          s.remove(); flash('#ff2020'); F.tone(900, 0.3, 0.2, 'square');
          var hit = mk('circle', { cx: eye[0], cy: eye[1], r: 10, fill: 'none', stroke: '#ff2020', 'stroke-width': 6 }, st.fx);
          hit.animate([{ r: 8, opacity: 1 }, { r: 40, opacity: 0 }], { duration: 900, iterations: 2 });
          caption(1270, 300, 'OUCH! Metal in the eye!', 2200); setTimeout(function () { hit.remove(); done(); }, 2300);
        });
      }
    };
    D.hair = {
      draw: function (g, bad) {
        carSide(g, 1445, 640, 0.8, '#8a2c2c', true);
        /* hood up, engine and belt */
        mk('path', { d: 'M 1531,547 L 1476,446 L 1462,452 L 1517,551 Z', fill: '#6e2222' }, g);
        mk('rect', { x: 1452, y: 526, width: 72, height: 24, rx: 6, fill: '#4b4f57' }, g);
        var belt = mk('g', { class: 'hz-vib' }, g);
        mk('circle', { cx: 1460, cy: 532, r: 12, fill: '#9aa1aa', stroke: '#222', 'stroke-width': 5 }, belt);
        mk('circle', { cx: 1484, cy: 518, r: 9, fill: '#9aa1aa', stroke: '#222', 'stroke-width': 5 }, belt);
        mk('path', { d: 'M 1450,530 L 1478,512 M 1470,542 L 1492,524', stroke: '#222', 'stroke-width': 4 }, belt);
        txt(g, 1540, 470, 'ENGINE RUNNING', 'hz-sm', { 'text-anchor': 'middle', fill: '#fff', style: 'font-size:22px;paint-order:stroke;stroke:#000;stroke-width:4px' });
        /* exhaust hose from the tailpipe up to the ceiling (a safe thing) */
        mk('path', { d: 'M 1786,622 C 1800,600 1768,570 1772,520 L 1776,30', fill: 'none', stroke: '#3a3a40', 'stroke-width': 20 }, g);
        mk('path', { d: 'M 1786,622 C 1800,600 1768,570 1772,520 L 1776,30', fill: 'none', stroke: '#5a5a62', 'stroke-width': 20, 'stroke-dasharray': '3 9' }, g);
        st.hoodStrings = null;
        st.hairP = person(g, 1400, 650, { s: 0.7, face: 1, shirt: bad ? '#3d8a5c' : '#5f6b7a', pants: '#3b3b48', skin: '#e2b48c', hair: '#6b3d1c', hairStyle: bad ? 'long' : 'bun', hood: bad, arms: 'reach' });
      },
      fix: function (g, done) {
        var bun = mk('circle', { cx: -30, cy: -294, r: 13, fill: '#6b3d1c', opacity: 0 }, st.hairP.head);
        tween(900, function (k) { bun.setAttribute('opacity', k); if (st.hoodStrings) st.hoodStrings.setAttribute('opacity', 1 - k); }, done);
      },
      crash: function (g, done) {
        var p = st.hairP; flash('#ff2020'); F.noise(0.4, 0.4, 2000);
        tween(500, function (k) { p.setAttribute('transform', 'translate(' + (1400 + 22 * k) + ',650) rotate(' + (12 * k) + ') scale(0.7,0.7)'); }, function () {
          caption(1440, 330, 'YANK! Caught in the belt!', 2200); setTimeout(done, 2300);
        });
      }
    };
    D.oil = {
      draw: function (g, bad) {
        if (!bad) return;
        mk('path', { d: 'M 900,690 C 900,660 960,650 1010,658 C 1060,648 1090,672 1080,694 C 1070,720 1000,716 960,722 C 920,726 900,712 900,690 Z', fill: '#1b1610', opacity: 0.88 }, g);
        mk('ellipse', { cx: 980, cy: 676, rx: 40, ry: 7, fill: '#fff', opacity: 0.18 }, g);
        mk('path', { d: 'M 1020,690 q 30,-6 44,2', stroke: '#6b5cff', 'stroke-width': 3, fill: 'none', opacity: 0.4 }, g);
      },
      fix: function (g, done) {
        var gr = mk('g', {}, g);
        for (var i = 0; i < 36; i++) { var c = mk('circle', { cx: rnd(910, 1070), cy: rnd(662, 716), r: rnd(3, 6), fill: '#d8c79a' }, gr); c.animate([{ transform: 'translateY(-90px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: RM ? 1 : rnd(300, 700), delay: RM ? 0 : rnd(0, 400), fill: 'forwards' }); }
        setTimeout(function () { tween(700, function (k) { g.setAttribute('opacity', 1 - k); }, function () { g.setAttribute('opacity', 1); done(); }); }, RM ? 10 : 1200);
      },
      crash: function (g, done) { walkFall(960, 690, 'WHOA! Slipped on the oil!', done, -1); }
    };
    D.cord = {
      draw: function (g, bad) {
        mk('rect', { x: 550, y: 396, width: 22, height: 30, rx: 4, fill: '#f2f2f2', stroke: '#999', 'stroke-width': 2 }, g);
        mk('path', { d: bad ? CORD : CORD_OK, fill: 'none', stroke: '#f08a00', 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
        /* drop light by the person under the car */
        mk('rect', { x: 862, y: 592, width: 56, height: 26, rx: 12, fill: '#ffe58a', stroke: '#444', 'stroke-width': 4 }, g);
        mk('path', { d: 'M 874,592 v 26 M 888,592 v 26 M 902,592 v 26', stroke: '#444', 'stroke-width': 3 }, g);
      },
      fix: function (g, done) {
        var old = g.querySelector('path');
        var cv = mk('path', { d: CORD_OK, fill: 'none', stroke: '#f08a00', 'stroke-width': 9, 'stroke-linecap': 'round' }, g), len = cv.getTotalLength();
        cv.setAttribute('stroke-dasharray', len);
        tween(1000, function (k) { cv.setAttribute('stroke-dashoffset', len * (1 - k)); if (old) old.setAttribute('opacity', 1 - k); }, done);
      },
      crash: function (g, done) { walkFall(560, 800, 'TRIP! Down on the cord!', done, 1); }
    };
    D.creeper = {
      draw: function (g, bad) {
        if (!bad) return;
        mk('rect', { x: 110, y: 700, width: 200, height: 34, rx: 12, fill: '#2a62a8', stroke: '#173b66', 'stroke-width': 3 }, g);
        mk('rect', { x: 124, y: 704, width: 60, height: 22, rx: 8, fill: '#1c3f6b' }, g);
        [134, 210, 286].forEach(function (x) { mk('circle', { cx: x, cy: 744, r: 11, fill: '#222' }, g); });
      },
      fix: function (g, done) { tween(900, function (k) { g.setAttribute('transform', 'translate(' + (-260 * ease(k)) + ',0)'); }, done); },
      crash: function (g, done) { walkFall(210, 730, 'ROLL! Slipped on the creeper!', done, -1); }
    };
    D.tools = {
      draw: function (g, bad) {
        if (!bad) return;
        mk('path', { d: 'M 1150,800 L 1250,776', stroke: '#9aa3ad', 'stroke-width': 12, 'stroke-linecap': 'round' }, g);
        mk('circle', { cx: 1256, cy: 774, r: 15, fill: 'none', stroke: '#9aa3ad', 'stroke-width': 9 }, g);
        mk('path', { d: 'M 1210,828 L 1290,818', stroke: '#c9ced4', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
        mk('rect', { x: 1280, y: 806, width: 54, height: 22, rx: 8, fill: '#e2b100', transform: 'rotate(-7 1307 817)' }, g);
        mk('rect', { x: 1162, y: 818, width: 30, height: 16, rx: 4, fill: '#5c6670' }, g);
      },
      fix: function (g, done) { tween(900, function (k) { g.setAttribute('transform', 'translate(0,' + (-200 * ease(k)) + ')'); g.setAttribute('opacity', 1 - k); }, done); },
      crash: function (g, done) { walkFall(1200, 812, 'TRIP! Tools on the floor!', done, 1); }
    };
    D.charger = {
      draw: function (g, bad) {
        mk('rect', { x: 1520, y: 690, width: 92, height: 70, rx: 8, fill: '#e1a91c', stroke: '#8a6510', 'stroke-width': 3 }, g);
        mk('rect', { x: 1534, y: 700, width: 44, height: 24, rx: 3, fill: '#222' }, g);
        txt(g, 1556, 718, '12V', 'hz-sm', { 'text-anchor': 'middle', fill: '#7dffa8', style: 'font-size:14px' });
        mk('rect', { x: 1660, y: 740, width: 90, height: 62, rx: 6, fill: '#2b2d33' }, g);
        mk('rect', { x: 1672, y: 730, width: 14, height: 12, fill: '#c62828' }, g); mk('rect', { x: 1724, y: 730, width: 14, height: 12, fill: '#222' }, g);
        if (bad) {
          mk('path', { d: 'M 1500,820 C 1520,780 1610,770 1680,790 C 1760,770 1795,820 1770,850 C 1720,880 1560,870 1510,850 C 1490,842 1492,830 1500,820 Z', fill: '#7fb4d8', opacity: 0.6 }, g);
          mk('ellipse', { cx: 1600, cy: 812, rx: 50, ry: 6, fill: '#fff', opacity: 0.35 }, g);
          mk('path', { d: 'M 1590,760 C 1600,860 1520,820 1600,840 C 1690,860 1640,760 1679,736', fill: 'none', stroke: '#c62828', 'stroke-width': 6 }, g);
          mk('path', { d: 'M 1576,760 C 1560,850 1700,880 1700,810 C 1700,770 1740,780 1731,736', fill: 'none', stroke: '#1a1a1a', 'stroke-width': 6 }, g);
        } else {
          mk('path', { d: 'M 1590,690 C 1600,640 1680,660 1679,730', fill: 'none', stroke: '#c62828', 'stroke-width': 6 }, g);
          mk('path', { d: 'M 1576,690 C 1600,620 1730,650 1731,730', fill: 'none', stroke: '#1a1a1a', 'stroke-width': 6 }, g);
        }
      },
      fix: function (g, done) { tween(900, function (k) { [].forEach.call(g.querySelectorAll('path'), function (p, i) { if (i < 2) p.setAttribute('opacity', 1 - k); }); }, done); },
      crash: function (g, done) { F.sparks(st.fx, 1650, 830, 20); F.sparks(st.fx, 1600, 840, 14); flash(); caption(1600, 620, 'ZAP! Shock and sparks!', 2200); setTimeout(done, 2300); }
    };

    /* someone walks in and trips/slips at (x, y) */
    function walkFall(x, y, cap, done, dir) {
      var wg = mk('g', {}, st.fx), p = person(wg, 0, 0, { s: 0.7, face: 1, shirt: '#c0583a', pants: '#2c3446', skin: '#d9a37a', hair: '#2b1d12', glasses: true });
      var x0 = x - 260;
      tween(1100, function (k) { wg.setAttribute('transform', 'translate(' + (x0 + 260 * k) + ',' + (y + Math.abs(Math.sin(k * 12)) * -6) + ')'); }, function () {
        F.noise(0.3, 0.4, 900);
        tween(450, function (k) { wg.setAttribute('transform', 'translate(' + (x + 60 * k) + ',' + y + ') rotate(' + (dir * 80 * ease(k)) + ')'); }, function () {
          F.noise(0.5, 0.6, 400); shake(); caption(Math.min(1500, Math.max(300, x + 40)), y - 250, cap, 2000); setTimeout(function () { wg.remove(); done(); }, 2100);
        });
      });
    }

    /* ======== scene ======== */
    function background(g) {
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<pattern id="hzblock" width="80" height="40" patternUnits="userSpaceOnUse"><rect width="80" height="40" fill="#c9ccd3"/><path d="M0 39.5H80M40 0V20M0 20H80M0 20V40" stroke="#b5b9c1" stroke-width="2" fill="none"/></pattern>' +
        '<linearGradient id="hzfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a9ca1"/><stop offset="1" stop-color="#b9bbbf"/></linearGradient>' +
        '<clipPath id="hzlens"><circle id="hzlensc" cx="-500" cy="-500" r="105"/></clipPath>';
      if (PHOTO) { mk('image', { href: PHOTO, width: 1800, height: 900 }, g); return; }
      mk('rect', { width: 1800, height: 440, fill: 'url(#hzblock)' }, g);
      mk('rect', { width: 1800, height: 30, fill: '#8d939c' }, g);
      [300, 900, 1500].forEach(function (x) { mk('rect', { x: x - 90, y: 30, width: 180, height: 12, rx: 4, fill: '#fffbe6' }, g); });
      mk('rect', { y: 440, width: 1800, height: 460, fill: 'url(#hzfloor)' }, g);
      mk('rect', { y: 430, width: 1800, height: 12, fill: '#6f747d' }, g);
      for (var i = 0; i < 8; i++) mk('path', { d: 'M ' + (i * 260 - 60) + ',442 L ' + (i * 300 - 200) + ',900', stroke: 'rgba(0,0,0,.06)', 'stroke-width': 3 }, g);
      mk('rect', { y: 626, width: 1800, height: 10, fill: '#f2c230' }, g); mk('rect', { y: 884, width: 1800, height: 10, fill: '#f2c230' }, g);
      txt(g, 900, 872, 'WALKWAY · KEEP CLEAR', 'hz-sm', { 'text-anchor': 'middle', fill: 'rgba(0,0,0,.18)', style: 'font-size:26px;letter-spacing:6px' });
      /* exit door */
      mk('rect', { x: 40, y: 170, width: 150, height: 262, fill: '#5b6b7d', stroke: '#3b4654', 'stroke-width': 5 }, g);
      mk('rect', { x: 70, y: 196, width: 50, height: 70, fill: '#a8c4d8', stroke: '#3b4654', 'stroke-width': 3 }, g);
      mk('rect', { x: 52, y: 300, width: 126, height: 14, rx: 6, fill: '#c7ccd3' }, g);
      mk('rect', { x: 60, y: 120, width: 110, height: 40, rx: 5, fill: '#1f8f4a' }, g);
      txt(g, 115, 150, 'EXIT', 'hz-sm', { 'text-anchor': 'middle', fill: '#fff', style: 'font-size:28px' });
      /* fire extinguisher */
      mk('rect', { x: 222, y: 196, width: 100, height: 34, rx: 4, fill: '#d22' }, g);
      txt(g, 272, 219, 'FIRE', 'hz-sm', { 'text-anchor': 'middle', fill: '#fff', style: 'font-size:20px' });
      mk('rect', { x: 252, y: 260, width: 40, height: 104, rx: 14, fill: '#d0241b', stroke: '#7a1010', 'stroke-width': 3 }, g);
      mk('rect', { x: 262, y: 244, width: 20, height: 18, fill: '#333' }, g);
      mk('path', { d: 'M 282,250 q 26,0 22,40', fill: 'none', stroke: '#222', 'stroke-width': 6 }, g);
      /* window, SDS, first aid */
      mk('rect', { x: 362, y: 76, width: 186, height: 150, fill: '#a8cde6', stroke: '#6b7480', 'stroke-width': 8 }, g);
      mk('path', { d: 'M 455,76 V 226 M 362,151 H 548', stroke: '#6b7480', 'stroke-width': 6 }, g);
      mk('rect', { x: 370, y: 250, width: 72, height: 92, rx: 4, fill: '#f2c230', stroke: '#8a6d10', 'stroke-width': 3 }, g);
      txt(g, 406, 302, 'SDS', 'hz-sm', { 'text-anchor': 'middle', fill: '#222', style: 'font-size:24px' });
      mk('rect', { x: 470, y: 250, width: 72, height: 64, rx: 6, fill: '#fff', stroke: '#999', 'stroke-width': 3 }, g);
      mk('path', { d: 'M 506,262 v 40 M 486,282 h 40', stroke: '#d22', 'stroke-width': 12 }, g);
      /* clock */
      mk('circle', { cx: 800, cy: 100, r: 34, fill: '#fff', stroke: '#333', 'stroke-width': 5 }, g);
      mk('path', { d: 'M 800,100 V 78 M 800,100 L 816,108', stroke: '#333', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
      /* eye wash */
      mk('rect', { x: 1046, y: 168, width: 88, height: 36, rx: 4, fill: '#1f8f4a' }, g);
      txt(g, 1090, 192, 'EYE WASH', 'hz-sm', { 'text-anchor': 'middle', fill: '#fff', style: 'font-size:15px' });
      mk('path', { d: 'M 1056,250 h 68 q 0,40 -34,40 q -34,0 -34,-40 z', fill: '#e8e8e8', stroke: '#7a7a7a', 'stroke-width': 3 }, g);
      mk('rect', { x: 1084, y: 290, width: 12, height: 28, fill: '#7a7a7a' }, g);
      /* pegboard + bench */
      mk('rect', { x: 1150, y: 250, width: 180, height: 170, fill: '#b98d5a', stroke: '#8a6434', 'stroke-width': 4 }, g);
      for (var r = 0; r < 7; r++) for (var c = 0; c < 8; c++) mk('circle', { cx: 1164 + c * 22, cy: 264 + r * 22, r: 2.4, fill: '#7a5a30' }, g);
      mk('path', { d: 'M 1180,276 l 0,70 M 1214,280 l 0,60 M 1248,276 l 6,80 M 1286,280 l 0,56 M 1312,280 l -4,70', stroke: '#596470', 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
      mk('rect', { x: 1140, y: 480, width: 196, height: 18, fill: '#6b4a2b' }, g);
      mk('rect', { x: 1148, y: 498, width: 14, height: 94, fill: '#4e3620' }, g); mk('rect', { x: 1314, y: 498, width: 14, height: 94, fill: '#4e3620' }, g);
    }

    var ORDER = ['exit', 'extinguisher', 'rags', 'jack', 'gascan', 'grinder', 'hair', 'oil', 'cord', 'creeper', 'tools', 'charger'];
    function reset() {
      ui.stopTalk(); if (timer) clearInterval(timer);
      svg.innerHTML = ''; fb.innerHTML = ''; act.innerHTML = '';
      var pool = ORDER.slice().sort(function () { return Math.random() - 0.5; });
      var active = PHOTO ? Object.keys(HOT) : pool.slice(0, PER_ROUND);
      st = { active: {}, found: {}, safeTaps: 0, blankTaps: 0, hints: 0, t0: Date.now(), done: false, busy: false, layers: {}, marks: null };
      active.forEach(function (id) { st.active[id] = true; });
      st.scene = mk('g', { id: 'hzscene' }, svg);
      background(st.scene);
      if (!PHOTO) ORDER.forEach(function (id) { st.layers[id] = mk('g', {}, st.scene); D[id].draw(st.layers[id], !!st.active[id]); });
      st.marks = mk('g', {}, st.scene); st.hintL = mk('g', {}, st.scene); st.fx = mk('g', {}, st.scene);
      /* magnifier */
      st.lens = mk('g', { 'pointer-events': 'none', opacity: 0 }, svg);
      var inner = mk('g', { 'clip-path': 'url(#hzlens)' }, st.lens);
      mk('rect', { width: 1800, height: 900, fill: '#ddd' }, inner);
      st.lensUse = mk('use', { href: '#hzscene' }, inner);
      st.lensRing = mk('circle', { r: 105, fill: 'none', stroke: '#1c2030', 'stroke-width': 10 }, st.lens);
      st.lensHandle = mk('path', { d: '', stroke: '#1c2030', 'stroke-width': 22, 'stroke-linecap': 'round' }, st.lens);
      st.lensC = svg.querySelector('#hzlensc');
      showStats();
      act.innerHTML = '<button class="btn" id="hzhint" hidden style="display:none">💡 Hint</button><button class="btn" id="hzdone">I’m done</button>';
      document.getElementById('hzhint').onclick = hint;
      document.getElementById('hzdone').onclick = finish;
      hunt();
      timer = setInterval(function () {
        if (!document.body.contains(svg)) { clearInterval(timer); return; }
        showStats();
        if ((Date.now() - st.t0) > 40000) { var h = document.getElementById('hzhint'); if (h && h.hidden) { h.hidden = false; if (!st.busy) hunt(); } }
      }, 1000);
    }
    function nFound() { return Object.keys(st.found).length; }
    function nActive() { return Object.keys(st.active).length; }
    function clock() { var s = Math.floor(((st.end || Date.now()) - st.t0) / 1000); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
    function showStats() { stats.innerHTML = '<span>Found: ' + nFound() + ' / ' + nActive() + '</span><span>⏱ ' + clock() + '</span>' + (st.hints ? '<span>Hints: ' + st.hints + '</span>' : ''); }

    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function inBox(b, p, pad) { pad = pad || 0; return p.x >= b[0] - pad && p.x <= b[0] + b[2] + pad && p.y >= b[1] - pad && p.y <= b[1] + b[3] + pad; }
    function hitHaz(p) {
      var best = null, area = 1e12;
      Object.keys(HOT).forEach(function (id) {
        HOT[id].forEach(function (b) { if (inBox(b, p, 10) && b[2] * b[3] < area) { area = b[2] * b[3]; best = id; } });
      });
      return best;
    }
    function lensAt(p, show) {
      if (!show) { st.lens.setAttribute('opacity', 0); return; }
      var z = 1.7;
      st.lens.setAttribute('opacity', 1);
      st.lensC.setAttribute('cx', p.x); st.lensC.setAttribute('cy', p.y);
      st.lensUse.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ') scale(' + z + ') translate(' + (-p.x) + ',' + (-p.y) + ')');
      st.lensRing.setAttribute('cx', p.x); st.lensRing.setAttribute('cy', p.y);
      st.lensHandle.setAttribute('d', 'M ' + (p.x + 78) + ',' + (p.y + 78) + ' L ' + (p.x + 150) + ',' + (p.y + 150));
    }
    svg.addEventListener('pointermove', function (ev) { if (ev.pointerType === 'mouse' && st && !st.done) lensAt(toSvg(ev), true); });
    svg.addEventListener('pointerleave', function () { if (st) lensAt(null, false); });
    svg.addEventListener('pointerdown', function (ev) {
      if (!st || st.done) return;
      F.audio(); var p = toSvg(ev);
      if (ev.pointerType !== 'mouse') { lensAt(p, true); clearTimeout(st.lensT); st.lensT = setTimeout(function () { lensAt(null, false); }, 650); }
      if (st.busy) return;
      inspect(p);
    });

    function inspect(p) {
      var id = hitHaz(p);
      if (id && st.active[id] && !st.found[id]) return found(id);
      if (id && st.found[id]) { var h0 = haz(id); return say('<b>Already fixed:</b> ' + ui.esc(h0.name) + '.', 'Already fixed: ' + h0.name + '.', ''); }
      var safe = SAFE.filter(function (s) { return inBox(s.box, p); })[0];
      if (safe) { st.safeTaps++; showStats(); sfx.click(); return say('<b>✓ That’s safe.</b> ' + ui.esc(safe.msg), 'That is safe. ' + safe.msg, ''); }
      if (id && !st.active[id]) { st.safeTaps++; var h1 = haz(id); sfx.click(); return say('<b>✓ That’s safe.</b> ' + ui.esc(h1.ok) + ' Keep looking.', 'That is safe. ' + h1.ok + ' Keep looking.', ''); }
      st.blankTaps++;
      if (st.blankTaps >= 4) { var hb = document.getElementById('hzhint'); if (hb && hb.hidden) { hb.hidden = false; hunt(); } }
      say('Nothing wrong there. Look at the <b>floor</b>, the <b>walls</b>, and what each <b>person</b> is doing or wearing.', 'Nothing wrong there. Look at the floor, the walls, and what each person is doing or wearing.', '');
    }
    function found(id) {
      var h = haz(id); st.found[id] = true; st.busy = true; showStats(); sfx.clip();
      st.hintL.innerHTML = '';
      stepMsg('Read why it is a hazard. Watch the fix.'); nextOn([]);
      var b = HOT[id][0];
      HOT[id].forEach(function (bb) { mk('rect', { x: bb[0], y: bb[1], width: bb[2], height: bb[3], rx: 18, fill: 'rgba(62,207,142,.18)', stroke: '#3ecf8e', 'stroke-width': 6 }, st.marks); });
      txt(st.marks, b[0] + 10, Math.max(28, b[1] - 10), '✓ ' + shortName(id), 'hz-tag');
      say('<b>✓ Found: ' + ui.esc(h.name) + '.</b> ' + ui.esc(h.why) + ' <div class="rightans"><b>Fix:</b> ' + ui.esc(h.fix) + '<br><b>Rule:</b> ' + ui.esc(h.rule) + '</div>',
        'Found: ' + h.name + '. ' + h.why + ' Fix: ' + h.fix + ' Rule: ' + h.rule, 'good');
      function after() {
        if (!PHOTO) { st.layers[id].innerHTML = ''; st.layers[id].removeAttribute('transform'); st.layers[id].setAttribute('opacity', 1); D[id].draw(st.layers[id], false); }
        st.busy = false;
        if (nFound() === nActive()) setTimeout(finish, 900); else hunt();
      }
      if (PHOTO) return after();
      D[id].fix(st.layers[id], after);
    }
    function shortName(id) { return { oil: 'Oil spill', cord: 'Cord in walkway', extinguisher: 'Blocked extinguisher', rags: 'Oily rags + heater', jack: 'No jack stands', grinder: 'No eye protection', tools: 'Tools on floor', gascan: 'Gas by the welder', hair: 'Hair + strings', creeper: 'Creeper in aisle', charger: 'Charger in water', exit: 'Blocked exit' }[id]; }
    function hint() {
      var left = Object.keys(st.active).filter(function (id) { return !st.found[id]; });
      if (!left.length || st.done) return;
      var id = left[Math.floor(Math.random() * left.length)], h = haz(id), b = HOT[id][0];
      st.hints++; showStats(); st.hintL.innerHTML = '';
      mk('circle', { cx: b[0] + b[2] / 2 + rnd(-40, 40), cy: b[1] + b[3] / 2 + rnd(-30, 30), r: Math.max(b[2], b[3]) * 0.75 + 40, class: 'hz-hint' }, st.hintL);
      say('<b>💡 Hint:</b> ' + ui.esc(h.clue) + ' (Look in the yellow circle.)', 'Hint: ' + h.clue + ' Look in the yellow circle.', '');
      if (!st.busy) hunt();
    }

    function finish() {
      if (st.done) return;
      var left = Object.keys(st.active).filter(function (id) { return !st.found[id]; });
      st.done = true; st.end = Date.now(); clearInterval(timer); showStats(); lensAt(null, false); st.hintL.innerHTML = ''; act.innerHTML = '';
      if (!left.length || PHOTO) return endScreen(left);
      stepMsg('You missed ' + left.length + '. Watch what could happen.'); nextOn([]);
      var worst = left.filter(function (id) { return D[id].crash; }).sort(function (a, b) { return haz(b).sev - haz(a).sev; }).slice(0, 3);
      var i = 0;
      (function next() {
        if (i >= worst.length) return endScreen(left);
        var id = worst[i++], h = haz(id), b = HOT[id][0];
        mk('rect', { x: b[0], y: b[1], width: b[2], height: b[3], rx: 18, fill: 'none', stroke: '#f2668b', 'stroke-width': 6 }, st.marks);
        say('<b>✗ Missed: ' + ui.esc(h.name) + '.</b> ' + ui.esc(h.why), 'Missed: ' + h.name + '. ' + h.why, 'bad');
        D[id].crash(st.layers[id], function () { setTimeout(next, 300); });
      })();
    }
    function endScreen(left) {
      var total = nActive(), got = nFound();
      var pct = Math.max(0, Math.round(got / total * 100) - Math.min(10, st.safeTaps * 2));
      ui.setBest('sim:hazards', pct);
      if (!left.length && !st.hints) ui.confetti();
      stepMsg((left.length ? 'Inspection over. ' : 'You found every hazard! ') + 'Read your results, or tap Do it again.');
      left.forEach(function (id) { var b = HOT[id][0]; mk('rect', { x: b[0], y: b[1], width: b[2], height: b[3], rx: 18, fill: 'rgba(242,102,139,.15)', stroke: '#f2668b', 'stroke-width': 6 }, st.marks); txt(st.marks, b[0] + 10, Math.max(28, b[1] - 10), '✗ ' + shortName(id), 'hz-tag', { stroke: '#5a0f22' }); });
      var ids = Object.keys(st.active).sort(function (a, b) { return haz(b).sev - haz(a).sev; });
      var list = '<ul class="hz-list">' + ids.map(function (id) { var h = haz(id); return '<li>' + (st.found[id] ? '✅' : '❌') + ' <b>' + ui.esc(h.name) + '</b><br><span class="r">Rule: ' + ui.esc(h.rule) + ' Fix: ' + ui.esc(h.fix) + '</span></li>'; }).join('') + '</ul>';
      var head = (left.length ? '<b>Inspection done.</b> ' : '<b>🎉 Perfect inspection!</b> ') + 'You found ' + got + ' of ' + total + ' hazards in ' + clock() + '. Missed: ' + left.length + '. Taps on safe things: ' + st.safeTaps + '. Hints: ' + st.hints + '.';
      var speech = (left.length ? 'Inspection done. ' : 'Perfect inspection! ') + 'You found ' + got + ' of ' + total + ' hazards. ' + ids.map(function (id) { var h = haz(id); return (st.found[id] ? 'Found: ' : 'Missed: ') + h.name + '. Rule: ' + h.rule; }).join(' ');
      fb.innerHTML = '<div class="msg ' + (left.length ? 'bad' : 'good') + '">' + head + list + '</div>' + ui.sayBtn(speech, 'Read');
      act.innerHTML = '<button class="btn primary" id="hzagain">Do it again (new hazards)</button>';
      document.getElementById('hzagain').onclick = reset;
      nextOn([document.getElementById('hzagain')]);
    }
    reset();
  };
})();

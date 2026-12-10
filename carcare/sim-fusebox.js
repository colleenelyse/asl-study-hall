/* asl.cool/carcare: Fuse box detective (2026-12-10).
   4 problems per run. Each one: a random accessory stops working (radio, power outlet, brake lights, horn, wipers).
   1. Pick the right fuse box (inside under the dash, or under the hood). The owner's manual says which.
   2. Lift the lid, read the fuse diagram inside it, and tap the matching fuse in the box.
   3. Test-light problems: test the fuse in place with the key ON (light on one side only = blown).
   4. Key OFF, then pull the fuse with the fuse puller (pliers = mistake; key ON = sparks).
   5. Look in the window (one problem hides a hairline crack), and on meter problems confirm OL on continuity.
   6. Drag a new fuse from a mixed tray into the slot, key ON to test.
      Bigger fuse: the wire overheats, smokes, and catches fire. Smaller fuse: it pops right away.
   7. One problem per run has a short: the RIGHT fuse blows again, so stop and have the wiring checked.
   Fuse colors match sim-meter.js: 5 A tan, 10 A red, 15 A blue, 20 A yellow, plus 30 A green.
   Class note (glossary): a fuse burns out to protect wires when too much electricity flows. All art drawn here. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'fusebox', unit: 'tools', icon: '⚡', title: 'Fuse box detective', sub: 'Something stopped working. Find its fuse, test it, and replace it the safe way.' });

  function css() {
    if (document.getElementById('fusebox-css')) return;
    var s = document.createElement('style'); s.id = 'fusebox-css';
    s.textContent =
      '.sim .fusebox-lbl{font:800 24px system-ui,sans-serif;fill:#e6ebf2;pointer-events:none}' +
      '.sim .fusebox-dk{font:800 24px system-ui,sans-serif;fill:#1d2333;pointer-events:none}' +
      '.sim .fusebox-chip{font:900 28px system-ui,sans-serif;fill:#ffe14d;pointer-events:none}' +
      '.sim .fusebox-amp{font:900 44px system-ui,sans-serif;pointer-events:none}' +
      '.sim .fusebox-say{font:900 56px system-ui,sans-serif;fill:#ffe14d;stroke:#14161f;stroke-width:8px;paint-order:stroke;pointer-events:none}' +
      '.sim .fusebox-tool{cursor:grab}.sim .fusebox-tool.drag{cursor:grabbing;filter:drop-shadow(6px 14px 6px rgba(0,0,0,.45))}' +
      '.sim .fusebox-sel{filter:drop-shadow(0 0 8px #ffcf33) drop-shadow(0 0 3px #ffcf33)}' +
      '.sim .fusebox-hot{cursor:pointer}.sim .fusebox-hot:hover .fusebox-edge,.sim .fusebox-hot:focus .fusebox-edge{stroke:#ffcf33}' +
      '.sim .fusebox-ring{pointer-events:none}.sim.picking .fusebox-ring{pointer-events:auto;cursor:pointer}' +
      '.sim .fusebox-wipe{transform-box:view-box;transform-origin:1415px 372px;animation:fbwipe 1.1s ease-in-out infinite alternate}@keyframes fbwipe{from{transform:rotate(-62deg)}to{transform:rotate(62deg)}}' +
      '.sim .fusebox-note{transform-box:fill-box;animation:fbnote 1.6s ease-out infinite}@keyframes fbnote{from{transform:translateY(0);opacity:1}to{transform:translateY(-46px);opacity:0}}' +
      '.sim .fusebox-flame{transform-box:fill-box;transform-origin:50% 100%;animation:fbflame .35s ease-in-out infinite alternate}@keyframes fbflame{from{transform:scale(1,1)}to{transform:scale(.85,1.2)}}' +
      '@media (prefers-reduced-motion:reduce){.sim .fusebox-wipe,.sim .fusebox-note,.sim .fusebox-flame{animation:none}}';
    document.head.appendChild(s);
  }

  CC.sims.fusebox = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var NB = ' ';
    var ROUNDS = 4;
    /* blade fuse colors: same as sim-meter.js (5, 10, 15, 20), plus 30 A green */
    var COL = {
      5: { c: '#d9b26f', ink: '#2b3142', name: 'tan' },
      10: { c: '#d6343c', ink: '#ffffff', name: 'red' },
      15: { c: '#2f6fd0', ink: '#ffffff', name: 'blue' },
      20: { c: '#f2cf2e', ink: '#2b3142', name: 'yellow' },
      30: { c: '#2e9e4f', ink: '#ffffff', name: 'green' }
    };
    var TRAY = [5, 10, 15, 20, 30];
    var ACC = [
      { id: 'radio', name: 'radio', title: 'Radio', amp: 10, box: 'dash', icon: '📻', lbl: 'RADIO', fail: 'You turn on the radio. Nothing happens: no sound, and the screen stays dark.', works: 'The radio plays!' },
      { id: 'outlet', name: 'power outlet', title: 'Power outlet', amp: 20, box: 'dash', icon: '🔌', lbl: 'OUTLET', fail: 'You plug your phone into the power outlet. It does not charge.', works: 'The phone is charging!' },
      { id: 'brake', name: 'brake lights', title: 'Brake lights', amp: 15, box: 'dash', icon: '🛑', lbl: 'BRAKE LT', fail: 'Your friend says NONE of the brake lights come on when you press the brake.', works: 'The brake lights come on!', extra: 'Tip: if only ONE brake light is out, it is usually that bulb. When they ALL go out together, check the fuse.' },
      { id: 'horn', name: 'horn', title: 'Horn', amp: 15, box: 'hood', icon: '📯', lbl: 'HORN', fail: 'You press the horn. Silence.', works: 'BEEP! The horn works!' },
      { id: 'wipers', name: 'wipers', title: 'Wipers', amp: 30, box: 'hood', icon: '🌧️', lbl: 'WIPER', fail: 'It starts to rain. You turn on the wipers, and they don’t move.', works: 'The wipers sweep the rain away!' }
    ];
    var BOX = {
      dash: { name: 'the fuse panel under the dash', short: 'Fuse panel under the dash', where: 'It is inside the car, down by the driver’s knees, behind a small cover.' },
      hood: { name: 'the fuse box under the hood', short: 'Fuse box under the hood', where: 'Open the hood. It is the black box near the battery.' }
    };
    var FILL = {
      dash: [['DOME', 10, '💡'], ['CLOCK', 5, '🕒'], ['A/C', 10, '❄️'], ['WINDOWS', 30, '🪟'], ['LOCKS', 20, '🔒'], ['HAZARD', 15, '⚠️'], ['TURN SIG', 10, '↔️'], ['GAUGES', 5, '⏲️'], ['MIRRORS', 5, '🪞']],
      hood: [['HEAD L', 15, '🔦'], ['HEAD R', 15, '🔦'], ['FUEL PUMP', 15, '⛽'], ['FAN', 30, '🌀'], ['ABS', 30, '🛞'], ['ENGINE', 10, '💻'], ['FOG', 15, '🌫️'], ['A/C', 10, '❄️'], ['STARTER', 30, '🔑'], ['WASHER', 15, '💧']]
    };
    var WIRE = 'M 590,152 L 590,122 Q 590,98 614,98 L 1391,98 Q 1415,98 1415,122 L 1415,152', WIRECOL = '#2f6db5';
    var DX = 590; /* the lid sits to the right of the box, same layout */

    function amps(a) { return a + NB + 'A'; }
    function fuseName(a) { return a + NB + 'A ' + COL[a].name; }
    function SLOT(i) { return { x: 145 + (i % 4) * 130, y: 245 + Math.floor(i / 4) * 150 }; }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function plain(h) { return h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
    function speak(h) {
      return plain(h).replace(/[\uD83C-\uD83E][\uDC00-\uDFFF]/g, '').replace(/[←-⇿⌀-➿]/g, '').replace(/️/g, '')
        .replace(/Ω/g, ' ohms').replace(/\bOL\b/g, 'O L').replace(/•\)\)\)/g, 'continuity').replace(/·/g, ',')
        .replace(/(\d+)[\s ]?A\b/g, '$1 amp').replace(/\bA\/C\b/g, 'A C').replace(/\s+([.,:;!?])/g, '$1').replace(/\s+/g, ' ').trim();
    }

    var st = {}, L = {}, T = {};
    box.innerHTML = '<div class="simbar"><div class="simstep" id="fbstep"></div><div class="simstats" id="fbstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="fbsvg" viewBox="0 0 1600 1000" aria-label="A car with a fuse box, a fuse diagram, an ignition key, and tools"></svg></div>' +
      '<div id="fbfb" class="simfb"></div><div class="actions" id="fbact"></div>';
    var svg = document.getElementById('fbsvg'), stepEl = document.getElementById('fbstep'), statsEl = document.getElementById('fbstats');
    var fb = document.getElementById('fbfb'), act = document.getElementById('fbact');
    var wrap = svg.parentNode;
    function byId(id) { return document.getElementById(id); }
    function R() { return st.rounds[st.ri]; }

    /* ================= messages ================= */
    function say(html, kind, label) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(speak(html), label || 'Read'); }
    function miss() { st.mistakes++; R().miss++; showStats(); }
    /* count: true = always a mistake; a string = a mistake only the first time in this problem; falsy = not counted */
    function bad(title, why, right, count) {
      if (count === true) miss();
      else if (count) { var r = R(); if (!r.once[count]) { r.once[count] = 1; miss(); } }
      say('<b>✗ ' + title + '</b> ' + why + (right ? '<div class="rightans">' + right + '</div>' : ''), 'bad', 'Read why');
    }
    function good(title, more) { say('<b>✓ ' + title + '</b> ' + (more || ''), 'good'); }
    function info(title, more) { say('<b>' + title + '</b> ' + (more || ''), ''); }
    function showStats() {
      if (!st.rounds) return;
      statsEl.innerHTML = '<span>Problem ' + Math.min(st.ri + 1, ROUNDS) + ' of ' + ROUNDS + '</span><span>Mistakes: ' + st.mistakes + '</span><span>🔥 Fires: ' + st.fires + '</span>';
    }
    function setStep(msg) { stepEl.innerHTML = '<b>' + ui.esc(msg) + '</b> ' + ui.sayBtn(speak(msg)); }
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    function btns() { return [].slice.call(act.querySelectorAll('button')); }
    function update() { var n = nextUp(); setStep(n[0]); nextOn(n[1]); showStats(); }
    function nextUp() {
      if (st.end) return ['Read your results, or tap Do it again.', [byId('fbagain')]];
      if (st.busy) return ['Watch what happens.', []];
      var r = R(), n = r.acc.name, ph = st.ph;
      if (st.sel) return ['Now tap the spot where it goes.', st.targets.map(function (t) { return t.ring; })];
      if (ph === 'where') return ['Which fuse box has the ' + n + ' fuse? Tap it, or check the owner’s manual.', [L.hotDash, L.hotHood, byId('fbman')]];
      if (ph === 'lid') return ['Take the lid off the fuse box.', [L.lidG]];
      if (ph === 'find') return ['Which fuse is ' + r.acc.lbl + '? Find it on the lid, then tap that fuse in the box.', L.fz.map(function (f) { return f.g; })];
      if (ph === 'tl') return st.key !== 'on' ? ['Turn the key ON for the test light.', [L.keyG]] : ['Touch the test light to both test spots on top of the ' + r.acc.lbl + ' fuse.', [T.probe && T.probe.g]];
      if (ph === 'tlq') return ['The light came on at one spot only. Is the fuse good or blown?', btns()];
      if (ph === 'pull') return st.key === 'on' ? ['Turn the key OFF before you pull the fuse.', [L.keyG]] : ['Drag the fuse puller onto the ' + r.acc.lbl + ' fuse.', [T.puller.g]];
      if (ph === 'look') return ['Look in the window. Is the metal strip broken?', btns()];
      if (ph === 'meter') return ['Touch the red lead to the fuse’s other blade.', [T.red && T.red.g]];
      if (ph === 'toReplace') return ['Tap Get a new fuse.', btns()];
      if (ph === 'replace') return st.key === 'on' ? ['Turn the key OFF before you put in a new fuse.', [L.keyG]] : ['Drag the right new fuse into the empty slot.', T.tray.map(function (o) { return o.g; })];
      if (ph === 'test') return ['Turn the key ON to test the ' + n + '.', [L.keyG]];
      if (ph === 'oops') return ['Read why, then tap Try again.', btns()];
      if (ph === 'shortq') return ['The new fuse blew right away. What should you do?', btns()];
      if (ph === 'next') return ['Tap ' + (st.ri < ROUNDS - 1 ? 'Next problem.' : 'See my results.'), btns()];
      return ['', []];
    }
    function choices(list, fn) {
      act.innerHTML = list.map(function (c, i) { return '<button class="btn" type="button" id="fbc' + i + '">' + c[1] + ' ' + ui.esc(c[2]) + '</button>'; }).join('');
      list.forEach(function (c, i) { byId('fbc' + i).onclick = function () { if (st.busy) return; F.audio(); act.innerHTML = ''; fn(c[0]); }; });
    }
    function oneBtn(label, fn) {
      act.innerHTML = '<button class="btn primary" type="button" id="fbone">' + label + '</button>';
      byId('fbone').onclick = function () { if (st.busy) return; F.audio(); act.innerHTML = ''; fn(); };
    }

    /* ================= svg helpers ================= */
    function txt(x, y, s, cls, parent, extra) {
      var a = { x: x, y: y, 'text-anchor': 'middle', class: cls }; for (var k in (extra || {})) a[k] = extra[k];
      var t = mk('text', a, parent || svg); t.textContent = s; return t;
    }
    function defs() {
      var d = mk('defs', {}, svg);
      d.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>';
    }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function hot(parent, label, fn) {
      var g = mk('g', { class: 'fusebox-hot', role: 'button', tabindex: 0, 'aria-label': label }, parent);
      var go = function () { if (st.busy || st.end) return; F.audio(); fn(); };
      g.addEventListener('click', go);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      return g;
    }
    function boomText(x, y, s, size) {
      var t = txt(x, y, s, 'boomtxt', L.fx); t.style.fontSize = (size || 90) + 'px';
      if (!RM) t.animate([{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(-6deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' });
      else t.setAttribute('transform', 'rotate(-6 ' + x + ' ' + y + ')');
      return t;
    }
    function shake() { if (RM) return; wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }

    /* ---- fuses ---- */
    /* top view, as you see it in the box: colored body, two metal test spots, the amp number */
    function drawFuseTop(parent, cx, cy, amp, o) {
      o = o || {};
      var C = COL[amp], g = mk('g', { transform: 'translate(' + cx + ',' + cy + ')' + (o.s ? ' scale(' + o.s + ')' : '') }, parent);
      mk('rect', { x: -42, y: -52, width: 84, height: 108, rx: 10, fill: C.c, stroke: 'rgba(0,0,0,.55)', 'stroke-width': 3 }, g);
      mk('rect', { x: -36, y: -46, width: 72, height: 26, rx: 6, fill: 'rgba(255,255,255,.35)' }, g);
      mk('rect', { x: -31, y: -41, width: 14, height: 14, rx: 2, fill: '#dfe2e8', stroke: '#6b707a', 'stroke-width': 2 }, g);
      mk('rect', { x: 17, y: -41, width: 14, height: 14, rx: 2, fill: '#dfe2e8', stroke: '#6b707a', 'stroke-width': 2 }, g);
      var t = txt(0, 38, String(amp), 'fusebox-amp', g); t.setAttribute('fill', C.ink);
      if (o.scorch) { mk('ellipse', { cx: 0, cy: -6, rx: 26, ry: 14, fill: '#1a1a1a', opacity: 0.6 }, g); mk('ellipse', { cx: 4, cy: -8, rx: 12, ry: 6, fill: '#000', opacity: 0.6 }, g); }
      return g;
    }
    /* the metal strip inside the window: 'ok', 'blown' (a clear gap), or 'hair' (a tiny crack) */
    function strip(g, x, y, state, s) {
      s = s || 1;
      var sw = 6 * s, col = '#8a8f99';
      if (state !== 'blown') {
        mk('path', { d: 'M ' + (x - 40 * s) + ',' + y + ' L ' + (x - 14 * s) + ',' + y + ' Q ' + x + ',' + (y - 14 * s) + ' ' + (x + 14 * s) + ',' + y + ' L ' + (x + 40 * s) + ',' + y, fill: 'none', stroke: col, 'stroke-width': sw, 'stroke-linecap': 'round' }, g);
        if (state === 'hair') mk('line', { x1: x + 3 * s, y1: y - 12 * s, x2: x + 4.5 * s, y2: y - 4 * s, stroke: '#3a3d44', 'stroke-width': 0.9 * s }, g);
        return;
      }
      mk('path', { d: 'M ' + (x - 40 * s) + ',' + y + ' L ' + (x - 14 * s) + ',' + y + ' Q ' + (x - 8 * s) + ',' + (y - 8 * s) + ' ' + (x - 5 * s) + ',' + (y - 8 * s), fill: 'none', stroke: col, 'stroke-width': sw, 'stroke-linecap': 'round' }, g);
      mk('path', { d: 'M ' + (x + 6 * s) + ',' + (y - 8 * s) + ' Q ' + (x + 9 * s) + ',' + (y - 7 * s) + ' ' + (x + 14 * s) + ',' + y + ' L ' + (x + 40 * s) + ',' + y, fill: 'none', stroke: col, 'stroke-width': sw, 'stroke-linecap': 'round' }, g);
      mk('ellipse', { cx: x, cy: y - 6 * s, rx: 9 * s, ry: 6 * s, fill: '#222', opacity: 0.45 }, g);
    }
    /* side view, out of the car: blades up, body with its window */
    function drawFuseSide(parent, cx, ty, s, amp, state) {
      var C = COL[amp], g = mk('g', { transform: 'translate(' + cx + ',' + ty + ') scale(' + s + ')' }, parent);
      [-40, 40].forEach(function (x) { mk('rect', { x: x - 12, y: 0, width: 24, height: 104, rx: 4, fill: '#d4d7de', stroke: '#6b707a', 'stroke-width': 3 }, g); });
      mk('rect', { x: -70, y: 90, width: 140, height: 116, rx: 14, fill: C.c, stroke: 'rgba(0,0,0,.45)', 'stroke-width': 3 }, g);
      mk('rect', { x: -56, y: 98, width: 112, height: 42, rx: 7, fill: 'rgba(255,255,255,.55)' }, g);
      strip(g, 0, 124, state);
      var t = txt(0, 188, amps(amp), 'fusebox-dk', g); t.style.fontSize = '34px'; t.style.fill = C.ink;
      return g;
    }

    /* ================= drag: tools and new fuses ================= */
    function setRings(list) {
      st.targets = list; L.rings.innerHTML = '';
      list.forEach(function (t) {
        t.ring = mk('circle', { cx: t.x, cy: t.y, r: t.r || 60, class: 'tring fusebox-ring', role: 'button', tabindex: -1, 'aria-label': t.name }, L.rings);
        var hit = function () { if (!st.sel || st.busy) return; var o = st.sel; unsel(); o.place(t.x, t.y); o.drop(t); update(); };
        t.ring.addEventListener('click', hit);
        t.ring.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
      });
    }
    function nearT(o) {
      var best = null, bd = 999;
      (st.targets || []).forEach(function (t) { var d = Math.hypot(t.x - o.x, t.y - o.y); if (d < (t.r || 60) + 30 && d < bd) { bd = d; best = t; } });
      return best;
    }
    function pick(o) {
      if (st.sel === o) { unsel(); return update(); }
      unsel(); st.sel = o; o.g.classList.add('fusebox-sel'); svg.classList.add('picking');
      (st.targets || []).forEach(function (t) { t.ring.setAttribute('tabindex', 0); });
      info('Picked up.', 'Now tap the spot where it goes.');
      update();
    }
    function unsel() {
      if (st.sel) st.sel.g.classList.remove('fusebox-sel'); st.sel = null; svg.classList.remove('picking');
      (st.targets || []).forEach(function (t) { if (t.ring) t.ring.setAttribute('tabindex', -1); });
    }
    function makeTool(o) {
      o.g.setAttribute('class', 'fusebox-tool'); o.g.setAttribute('role', 'button'); o.g.setAttribute('tabindex', 0); o.g.setAttribute('aria-label', o.name);
      o.place = function (x, y) { o.x = x; o.y = y; o.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); if (o.moved) o.moved(); };
      o.tween = function (x, y, ms, cb) {
        var fx = o.x, fy = o.y, t0 = performance.now();
        if (RM) { o.place(x, y); if (cb) cb(); return; }
        (function step(now) { var k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); o.place(fx + (x - fx) * e, fy + (y - fy) * e); if (k < 1) requestAnimationFrame(step); else if (cb) cb(); })(t0);
      };
      o.goHome = function (anim) { if (anim) o.tween(o.home[0], o.home[1], 350); else o.place(o.home[0], o.home[1]); };
      var grab = null;
      o.g.addEventListener('pointerdown', function (ev) {
        if (st.busy || st.end) return;
        if (!o.can()) { if (o.no) o.no(); return; }
        ev.preventDefault(); F.audio();
        if (st.sel && st.sel !== o) unsel();
        L.tools.appendChild(o.g); o.g.setPointerCapture(ev.pointerId);
        var p = toSvg(ev); grab = { dx: p.x - o.x, dy: p.y - o.y, sx: o.x, sy: o.y };
        o.g.classList.add('drag'); svg.classList.add('dragging');
      });
      o.g.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev); o.place(p.x - grab.dx, p.y - grab.dy);
        var n = nearT(o); (st.targets || []).forEach(function (t) { t.ring.classList.toggle('near', t === n); });
      });
      function up() {
        if (!grab) return; var g = grab; grab = null; o.g.classList.remove('drag'); svg.classList.remove('dragging');
        (st.targets || []).forEach(function (t) { t.ring.classList.remove('near'); });
        if (Math.hypot(o.x - g.sx, o.y - g.sy) < 10) { o.place(g.sx, g.sy); return pick(o); }
        unsel();
        var t = nearT(o);
        if (!t) { o.goHome(true); return update(); }
        o.place(t.x, t.y); o.drop(t); update();
      }
      o.g.addEventListener('pointerup', up); o.g.addEventListener('pointercancel', up);
      o.g.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !st.busy && !st.end) { e.preventDefault(); if (o.can()) pick(o); else if (o.no) o.no(); } });
      o.place(o.home[0], o.home[1]);
      return o;
    }
    function notYet() {
      var ph = st.ph;
      if (ph === 'lid' || ph === 'find') info('Not yet.', 'First find the right fuse: read the diagram inside the lid.');
      else if (ph === 'tl' || ph === 'tlq') info('Not yet.', 'Test the fuse with the test light first, while it is still in the box.');
      else info('Not now.', 'Follow the Your turn bar at the top.');
      update();
    }

    /* ================= scene 1: which fuse box? ================= */
    function drawCar() {
      svg.innerHTML = ''; L = {}; T = {}; st.targets = []; st.sel = null;
      defs();
      var g = mk('g', {}, svg);
      /* inside the car */
      mk('rect', { x: 0, y: 0, width: 800, height: 1000, fill: '#23262e' }, g);
      mk('rect', { x: 0, y: 0, width: 800, height: 150, fill: '#6f93b5' }, g);
      mk('path', { d: 'M 0,140 L 800,140 L 800,470 Q 400,530 0,470 Z', fill: '#1a1d24', stroke: '#0e1014', 'stroke-width': 4 }, g);
      [[160, 250], [300, 250]].forEach(function (p) {
        mk('circle', { cx: p[0], cy: p[1], r: 48, fill: '#0f1115', stroke: '#596179', 'stroke-width': 4 }, g);
        mk('line', { x1: p[0], y1: p[1], x2: p[0] + 28, y2: p[1] - 22, stroke: '#ff5a4a', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      });
      mk('circle', { cx: 230, cy: 340, r: 150, fill: 'none', stroke: '#0d0f13', 'stroke-width': 32 }, g);
      [[90, 370], [370, 370], [230, 490]].forEach(function (p) { mk('line', { x1: 230, y1: 340, x2: p[0], y2: p[1], stroke: '#0d0f13', 'stroke-width': 26 }, g); });
      mk('circle', { cx: 230, cy: 340, r: 54, fill: '#15171c' }, g);
      mk('rect', { x: 470, y: 230, width: 260, height: 120, rx: 14, fill: '#0f1115', stroke: '#3c4250', 'stroke-width': 4 }, g);
      mk('rect', { x: 492, y: 248, width: 216, height: 50, rx: 8, fill: '#1a2230' }, g);
      mk('circle', { cx: 510, cy: 326, r: 12, fill: '#3b3f4a' }, g); mk('circle', { cx: 690, cy: 326, r: 12, fill: '#3b3f4a' }, g);
      mk('rect', { x: 470, y: 800, width: 60, height: 130, rx: 10, fill: '#111' }, g);
      mk('rect', { x: 580, y: 820, width: 110, height: 100, rx: 10, fill: '#111' }, g);
      txt(400, 80, 'INSIDE THE CAR', 'plbl', g);
      L.hotDash = hot(svg, 'Fuse panel under the dash', function () { chooseBox('dash'); });
      mk('rect', { x: 40, y: 560, width: 320, height: 290, fill: 'rgba(0,0,0,0)' }, L.hotDash);
      mk('rect', { x: 60, y: 580, width: 280, height: 190, rx: 18, fill: '#4a4f5c', stroke: '#7a8194', 'stroke-width': 5, class: 'fusebox-edge' }, L.hotDash);
      mk('rect', { x: 160, y: 735, width: 80, height: 16, rx: 8, fill: '#2f333d' }, L.hotDash);
      txt(200, 690, '⚡', 'fusebox-lbl', L.hotDash).style.fontSize = '54px';
      txt(200, 820, 'Fuse panel (under the dash)', 'fusebox-lbl', L.hotDash);
      /* under the hood */
      mk('rect', { x: 800, y: 0, width: 800, height: 1000, fill: '#3a3f48' }, svg);
      mk('rect', { x: 800, y: 0, width: 800, height: 130, fill: '#7d1f26' }, svg);
      mk('rect', { x: 840, y: 20, width: 720, height: 90, rx: 20, fill: '#5e171d' }, svg);
      mk('line', { x1: 800, y1: 0, x2: 800, y2: 1000, stroke: '#0e1014', 'stroke-width': 8 }, svg);
      mk('rect', { x: 860, y: 360, width: 370, height: 300, rx: 24, fill: '#5b616c', stroke: '#2a2d35', 'stroke-width': 4 }, svg);
      mk('rect', { x: 885, y: 320, width: 320, height: 90, rx: 18, fill: '#8a919c', stroke: '#2a2d35', 'stroke-width': 4 }, svg);
      mk('circle', { cx: 1000, cy: 365, r: 22, fill: '#f2cf2e', stroke: '#7a5a10', 'stroke-width': 3 }, svg);
      txt(1045, 540, 'ENGINE', 'fusebox-lbl', svg).style.fill = '#c9ccd3';
      mk('rect', { x: 1350, y: 190, width: 200, height: 150, rx: 12, fill: '#2a2c33', stroke: '#111', 'stroke-width': 4 }, svg);
      mk('rect', { x: 1385, y: 170, width: 40, height: 24, rx: 4, fill: '#c9a64a' }, svg);
      mk('rect', { x: 1475, y: 170, width: 40, height: 24, rx: 4, fill: '#a8acb4' }, svg);
      txt(1405, 270, '+', 'fusebox-lbl', svg).style.fontSize = '40px'; txt(1495, 270, '−', 'fusebox-lbl', svg).style.fontSize = '40px';
      txt(1450, 320, 'Battery', 'fusebox-lbl', svg).style.fontSize = '20px';
      txt(1200, 80, 'UNDER THE HOOD', 'plbl', svg);
      L.hotHood = hot(svg, 'Fuse box under the hood', function () { chooseBox('hood'); });
      mk('rect', { x: 1230, y: 540, width: 300, height: 300, fill: 'rgba(0,0,0,0)' }, L.hotHood);
      mk('rect', { x: 1270, y: 610, width: 16, height: 60, rx: 4, fill: '#2a2d35' }, L.hotHood);
      mk('rect', { x: 1494, y: 610, width: 16, height: 60, rx: 4, fill: '#2a2d35' }, L.hotHood);
      mk('rect', { x: 1280, y: 560, width: 220, height: 170, rx: 18, fill: '#15171c', stroke: '#596179', 'stroke-width': 5, class: 'fusebox-edge' }, L.hotHood);
      txt(1390, 665, '⚡', 'fusebox-lbl', L.hotHood).style.fontSize = '54px';
      txt(1390, 780, 'Fuse box (under the hood)', 'fusebox-lbl', L.hotHood);
      L.over = mk('g', {}, svg);
      L.fx = mk('g', {}, svg);
    }
    function showManual() {
      st.manual = true;
      L.over.innerHTML = '';
      var g = hot(L.over, 'Owner’s manual page. Tap to close.', function () { L.over.innerHTML = ''; update(); });
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'rgba(10,12,18,.55)' }, g);
      mk('rect', { x: 230, y: 140, width: 1140, height: 720, rx: 26, fill: '#fbf7ec', stroke: '#8a7a50', 'stroke-width': 6 }, g);
      mk('rect', { x: 230, y: 140, width: 1140, height: 90, rx: 26, fill: '#e9dfc3' }, g);
      txt(800, 200, '📖 Owner’s manual: Fuses', 'fusebox-dk', g).style.fontSize = '40px';
      var lines = [
        ['b', 'Inside the car: fuse panel under the dash (driver’s side)'],
        ['', 'Radio · Power outlet · Brake lights · Dome light · Power windows'],
        ['', 'Door locks · Hazard lights · Gauges · Mirrors'],
        ['b', 'Under the hood: fuse box near the battery'],
        ['', 'Horn · Wipers · Headlights · Fuel pump · Cooling fan · ABS'],
        ['b', 'The fuse diagram is printed inside each lid.']
      ];
      lines.forEach(function (l, i) {
        var t = txt(290, 300 + i * 82 + (i > 2 ? 20 : 0) + (i > 4 ? 20 : 0), l[1], 'fusebox-dk', g, { 'text-anchor': 'start' });
        t.style.fontSize = l[0] ? '32px' : '29px'; t.style.fontWeight = l[0] ? '900' : '600';
        if (!l[0]) t.setAttribute('x', 330);
      });
      txt(800, 835, 'Tap anywhere to close', 'fusebox-dk', g).style.fill = '#7a6a40';
      info('Owner’s manual: fuses.', 'Inside the car: the fuse panel is under the dash, on the driver’s side. It has the radio, power outlet, brake lights, dome light, power windows, and more. Under the hood: the fuse box is near the battery. It has the horn, wipers, headlights, fuel pump, cooling fan, and more. The fuse diagram is printed inside each lid.');
      update();
    }
    function chooseBox(kind) {
      if (st.ph !== 'where') return;
      L.over.innerHTML = '';
      var r = R(), right = BOX[r.acc.box];
      if (kind !== r.acc.box) {
        bad('Not that box.', 'Many cars have two fuse boxes: one inside under the dash, and one under the hood. Each box holds different fuses.', 'The owner’s manual says the ' + r.acc.name + ' fuse is in ' + right.name + '. Tap that one.', 'where');
        return update();
      }
      st.ph = 'lid'; act.innerHTML = '';
      drawBox();
      good('Right box: ' + right.short.toLowerCase() + '.', right.where + ' The key is still ON from when you tried the ' + r.acc.name + '.');
      update();
    }

    /* ================= scene 2: the fuse box ================= */
    function drawBox() {
      var r = R(), hood = r.acc.box === 'hood';
      svg.innerHTML = ''; L = { fz: [] }; T = { tray: [] }; st.targets = []; st.sel = null;
      defs();
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: hood ? '#353a43' : '#2b2f38' }, svg);
      txt(24, 46, 'Problem ' + (st.ri + 1) + ' of ' + ROUNDS + ' · ' + r.acc.title + ' · ' + BOX[r.acc.box].short, 'fusebox-chip', svg, { 'text-anchor': 'start' });
      /* the wire from the fuse to the accessory */
      L.wireShadow = mk('path', { d: WIRE, fill: 'none', stroke: '#14161c', 'stroke-width': 28, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      L.wire = mk('path', { d: WIRE, fill: 'none', stroke: WIRECOL, 'stroke-width': 20, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      L.sheen = mk('path', { d: WIRE, fill: 'none', stroke: 'rgba(255,255,255,.3)', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'translate(-3,-4)' }, svg);
      [[574, 136], [1399, 136]].forEach(function (q) { mk('rect', { x: q[0], y: q[1], width: 32, height: 18, rx: 4, fill: '#111317', stroke: '#596179', 'stroke-width': 2 }, svg); });
      txt(1000, 78, 'Wire to the ' + r.acc.name, 'fusebox-lbl', svg).style.fontSize = '22px';
      /* accessory panel */
      mk('rect', { x: 1250, y: 150, width: 330, height: 270, rx: 18, fill: '#1c1e24', stroke: '#596179', 'stroke-width': 4 }, svg);
      L.acc = mk('g', {}, svg); drawAcc('dead');
      drawKey();
      /* tools panel */
      mk('rect', { x: 1250, y: 680, width: 330, height: 310, rx: 18, fill: '#262a33', stroke: '#596179', 'stroke-width': 4 }, svg);
      txt(1415, 716, 'Tools', 'fusebox-lbl', svg);
      txt(1335, 976, 'Fuse puller', 'fusebox-lbl', svg).style.fontSize = '21px';
      txt(1495, 976, 'Pliers', 'fusebox-lbl', svg).style.fontSize = '21px';
      /* the box */
      if (hood) { mk('rect', { x: 46, y: 300, width: 18, height: 90, rx: 5, fill: '#111' }, svg); mk('rect', { x: 616, y: 300, width: 18, height: 90, rx: 5, fill: '#111' }, svg); }
      mk('rect', { x: 60, y: 150, width: 560, height: 490, rx: 22, fill: hood ? '#15171c' : '#1c1e24', stroke: '#596179', 'stroke-width': 4 }, svg);
      L.slots = mk('g', {}, svg);
      r.slots.forEach(function (S, i) {
        var p = SLOT(i), g = hot(L.slots, 'Fuse ' + (i + 1), function () { tapFuse(i); });
        mk('rect', { x: p.x - 58, y: p.y - 70, width: 116, height: 138, rx: 10, fill: '#0b0c10' }, g);
        var n = txt(p.x - 52, p.y - 54, String(i + 1), 'fusebox-lbl', g, { 'text-anchor': 'start' }); n.style.fontSize = '15px'; n.style.fill = '#8a91a3';
        var fl = mk('g', {}, g);
        L.fz.push({ g: g, fl: fl, x: p.x, y: p.y });
        setSlot(i, S.amp);
      });
      L.mark = mk('g', {}, svg);
      drawDiag();
      drawLid(hood);
      L.bench = mk('g', {}, svg);
      L.rings = mk('g', {}, svg);
      L.wires = mk('g', {}, svg);
      L.tools = mk('g', {}, svg);
      L.fx = mk('g', {}, svg);
      makePuller(); makePliers();
    }
    function setSlot(i, amp, o) {
      var z = L.fz[i]; z.fl.innerHTML = '';
      if (amp == null) {
        mk('rect', { x: z.x - 30, y: z.y - 24, width: 10, height: 44, rx: 3, fill: '#4a4f5c' }, z.fl);
        mk('rect', { x: z.x + 20, y: z.y - 24, width: 10, height: 44, rx: 3, fill: '#4a4f5c' }, z.fl);
        return;
      }
      drawFuseTop(z.fl, z.x, z.y, amp, o);
    }
    function drawLid(hood) {
      L.lidG = hot(svg, 'Fuse box lid: tap to lift it off', liftLid);
      mk('rect', { x: 52, y: 142, width: 576, height: 506, rx: 26, fill: hood ? '#2a2d35' : '#8d939e', stroke: hood ? '#596179' : '#4a4f5c', 'stroke-width': 5, class: 'fusebox-edge' }, L.lidG);
      mk('rect', { x: 92, y: 182, width: 496, height: 426, rx: 18, fill: 'none', stroke: 'rgba(255,255,255,.16)', 'stroke-width': 4 }, L.lidG);
      var t = txt(340, 400, '⚡ FUSES', 'fusebox-lbl', L.lidG); t.style.fontSize = '72px'; t.style.fill = 'rgba(255,255,255,.35)';
      mk('rect', { x: 290, y: 600, width: 100, height: 34, rx: 10, fill: hood ? '#15171c' : '#5d636e' }, L.lidG);
      txt(340, 480, 'Tap to lift the lid', 'fusebox-lbl', L.lidG);
    }
    function drawDiag() {
      var r = R();
      L.diag = mk('g', { opacity: 0 }, svg);
      txt(934, 134, 'Inside of the lid: the fuse diagram', 'fusebox-lbl', L.diag).style.fontSize = '22px';
      mk('rect', { x: 650, y: 146, width: 568, height: 498, rx: 26, fill: '#eef0f4', stroke: '#8d939e', 'stroke-width': 4 }, L.diag);
      r.slots.forEach(function (S, i) {
        var p = SLOT(i), x = p.x + DX, y = p.y, C = COL[S.amp];
        mk('rect', { x: x - 58, y: y - 70, width: 116, height: 138, rx: 10, fill: '#fff', stroke: '#c3c8d2', 'stroke-width': 2 }, L.diag);
        var n = txt(x - 52, y - 54, String(i + 1), 'fusebox-dk', L.diag, { 'text-anchor': 'start' }); n.style.fontSize = '15px'; n.style.fill = '#6b7280';
        txt(x, y - 8, S.icon, 'fusebox-dk', L.diag).style.fontSize = '34px';
        txt(x, y + 22, S.lbl, 'fusebox-dk', L.diag).style.fontSize = S.lbl.length > 7 ? '15px' : '18px';
        mk('rect', { x: x - 30, y: y + 32, width: 60, height: 28, rx: 6, fill: C.c, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 2 }, L.diag);
        var a = txt(x, y + 53, amps(S.amp), 'fusebox-dk', L.diag); a.style.fontSize = '20px'; a.style.fill = C.ink;
      });
    }
    function liftLid() {
      if (st.ph !== 'lid') return;
      st.busy = true; update(); sfx.click();
      var done = function () {
        L.lidG.remove(); L.diag.setAttribute('opacity', 1);
        if (!RM) L.diag.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350 });
        st.busy = false; st.ph = 'find';
        info('The lid is off.', 'The fuse diagram is printed inside the lid. It is laid out just like the fuses in the box. Find ' + R().acc.lbl + ' on the diagram.');
        update();
      };
      if (RM) return done();
      L.lidG.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(0,-70px)', opacity: 0 }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
      setTimeout(done, 430);
    }
    function markSlot(i) {
      var p = SLOT(i);
      L.mark.innerHTML = '';
      mk('rect', { x: p.x - 62, y: p.y - 74, width: 124, height: 146, rx: 12, fill: 'none', stroke: '#ffcf33', 'stroke-width': 6 }, L.mark);
      mk('rect', { x: p.x + DX - 62, y: p.y - 74, width: 124, height: 146, rx: 12, fill: 'none', stroke: '#ffcf33', 'stroke-width': 6 }, L.mark);
    }
    function tapFuse(i) {
      var r = R(), S = r.slots[i];
      if (st.ph === 'lid') return info('The lid is still on.', 'Tap the lid to lift it off first.');
      if (st.ph === 'pull' && i === r.slot) { info('Use the fuse puller.', 'Fuses sit tight, and they are tiny. Fingers slip, and a fuse can be hot. Drag the fuse puller onto it.'); return update(); }
      if (st.ph !== 'find') return;
      if (i !== r.slot) {
        bad('That is fuse ' + (i + 1) + ': ' + S.lbl + '.', 'Match the name on the lid to the same spot in the box. The lid and the box are laid out the same way.', 'Find ' + r.acc.lbl + ' on the lid. It is fuse ' + (r.slot + 1) + '.', 'find');
        return update();
      }
      markSlot(i); sfx.clip();
      good('Found it: fuse ' + (i + 1) + ', ' + r.acc.lbl + ', ' + amps(r.acc.amp) + '.', 'The lid says the ' + r.acc.name + ' fuse is a ' + fuseName(r.acc.amp) + ' fuse. Remember that number: the new fuse must match it.' + (r.tool === 'light' ? ' Now test it with a test light, right in the box.' : ''));
      if (r.tool === 'light') setupTestLight(); else { st.ph = 'pull'; pullRings(); }
      update();
    }

    /* ---- the key ---- */
    function drawKey() {
      L.keyG = hot(svg, 'Ignition key: tap to turn it', toggleKey);
      mk('rect', { x: 1250, y: 440, width: 330, height: 222, rx: 18, fill: '#1c1e24', stroke: '#596179', 'stroke-width': 4, class: 'fusebox-edge' }, L.keyG);
      txt(1415, 474, 'Ignition key', 'fusebox-lbl', L.keyG);
      mk('circle', { cx: 1415, cy: 558, r: 60, fill: '#3b3f4a', stroke: '#11131a', 'stroke-width': 5 }, L.keyG);
      mk('circle', { cx: 1415, cy: 558, r: 44, fill: '#2a2d35' }, L.keyG);
      L.offT = txt(1318, 530, 'OFF', 'fusebox-lbl', L.keyG); L.offT.style.fontSize = '22px';
      L.onT = txt(1514, 530, 'ON', 'fusebox-lbl', L.keyG); L.onT.style.fontSize = '22px';
      L.keyRot = mk('g', {}, L.keyG);
      mk('rect', { x: 1404, y: 504, width: 22, height: 108, rx: 10, fill: '#c9ccd3', stroke: '#6b707a', 'stroke-width': 3 }, L.keyRot);
      mk('circle', { cx: 1415, cy: 596, r: 6, fill: '#2a2d35' }, L.keyRot);
      L.keyTxt = txt(1415, 648, '', 'fusebox-lbl', L.keyG);
      setKeyArt();
    }
    function setKeyArt() {
      if (!L.keyRot) return;
      var on = st.key === 'on';
      L.keyRot.setAttribute('transform', 'rotate(' + (on ? 50 : -50) + ' 1415 558)');
      L.keyTxt.textContent = on ? 'KEY ON: power' : 'KEY OFF: no power';
      L.keyTxt.style.fill = on ? '#3ecf8e' : '#9aa3b5';
      L.onT.style.fill = on ? '#3ecf8e' : '#6b7280'; L.offT.style.fill = on ? '#6b7280' : '#e6ebf2';
    }
    function toggleKey() {
      if (st.busy || st.end) return;
      st.key = st.key === 'on' ? 'off' : 'on'; sfx.click(); setKeyArt();
      var ph = st.ph;
      if (ph === 'test' && st.key === 'on') return runTest();
      if (ph === 'tl') {
        if (st.key === 'on') info('Key ON.', 'Now there is power for the test light.');
        else info('Key OFF.', 'A test light needs power to work. For this test, the key stays ON.');
      } else if (st.key === 'off') good('Key OFF.', 'No power in the circuit now. That makes it safe to pull or put in a fuse.');
      else info('Key ON.', 'There is power in the circuits now. Turn it back OFF before you pull or put in a fuse.');
      update();
    }

    /* ---- puller and pliers ---- */
    function pullRings() { var p = SLOT(R().slot); setRings([{ x: p.x, y: p.y, r: 64, name: R().acc.lbl + ' fuse' }]); }
    function makePuller() {
      var g = mk('g', {}, L.tools);
      mk('rect', { x: -46, y: -192, width: 92, height: 204, fill: 'rgba(0,0,0,0)' }, g);
      mk('path', { d: 'M -32,-14 L -24,-166 Q 0,-186 24,-166 L 32,-14 L 18,-14 L 11,-142 L -11,-142 L -18,-14 Z', fill: '#f4f1e8', stroke: '#8a8577', 'stroke-width': 3 }, g);
      mk('rect', { x: -38, y: -16, width: 22, height: 26, rx: 4, fill: '#e8e3d6', stroke: '#8a8577', 'stroke-width': 3 }, g);
      mk('rect', { x: 16, y: -16, width: 22, height: 26, rx: 4, fill: '#e8e3d6', stroke: '#8a8577', 'stroke-width': 3 }, g);
      for (var i = 0; i < 4; i++) mk('line', { x1: -18, y1: -120 + i * 16, x2: 18, y2: -120 + i * 16, stroke: '#cfc8b6', 'stroke-width': 3 }, g);
      T.puller = makeTool({ g: g, name: 'Fuse puller', home: [1335, 940], can: function () { return st.ph === 'pull'; }, no: notYet, drop: dropPuller });
    }
    function makePliers() {
      var g = mk('g', {}, L.tools);
      mk('rect', { x: -44, y: -206, width: 88, height: 214, fill: 'rgba(0,0,0,0)' }, g);
      mk('path', { d: 'M -14,-186 L -12,-96', stroke: '#c0392b', 'stroke-width': 18, 'stroke-linecap': 'round' }, g);
      mk('path', { d: 'M 14,-186 L 12,-96', stroke: '#c0392b', 'stroke-width': 18, 'stroke-linecap': 'round' }, g);
      mk('path', { d: 'M -5,0 L -15,-86 L 15,-86 L 5,0 Z', fill: '#a4a9b3', stroke: '#555a63', 'stroke-width': 3 }, g);
      mk('circle', { cx: 0, cy: -92, r: 11, fill: '#8a8f99', stroke: '#555a63', 'stroke-width': 3 }, g);
      T.pliers = makeTool({ g: g, name: 'Needle-nose pliers', home: [1495, 940], can: function () { return st.ph === 'pull'; }, no: notYet, drop: dropPliers });
    }
    function dropPuller(t) {
      if (st.key === 'on') {
        F.sparks(L.fx, t.x, t.y - 30, 12); T.puller.goHome(true);
        return bad('The key is still ON.', 'Pulling a fuse with the power on can make a spark, and the circuit is live while you work.', 'Turn the key OFF first. Then pull the fuse with the fuse puller.', 'keyon');
      }
      pullFuse();
    }
    function dropPliers(t) {
      T.pliers.goHome(true);
      if (st.key === 'on') {
        F.sparks(L.fx, t.x - 20, t.y - 30, 22); F.sparks(L.fx, t.x + 60, t.y - 20, 12); shake(); boomText(t.x + 40, t.y - 90, 'ZAP!', 80);
        setTimeout(function () { if (L.fx) L.fx.innerHTML = ''; }, 1400);
        return bad('Zap! Metal pliers on a live circuit.', 'Pliers are metal. They touched the fuse and the metal next to it and made a short circuit: sparks, a burned hand, and maybe more blown fuses.', 'Turn the key OFF, and use the plastic fuse puller.', true);
      }
      bad('Use the fuse puller, not pliers.', 'Pliers can crack the fuse, bend its blades, or slip onto the fuse next to it. They are metal, so on a live circuit they can cause a short.', 'Use the plastic fuse puller. Many cars keep one clipped inside the fuse box.', true);
    }
    function pullFuse() {
      var r = R(), p = SLOT(r.slot);
      st.busy = true; unsel(); update(); setRings([]);
      T.puller.tween(p.x, p.y, 160, function () {
        sfx.clip();
        setSlot(r.slot, null);
        var fly = mk('g', {}, L.fx); drawFuseTop(fly, p.x, p.y, r.acc.amp);
        var done = function () {
          fly.remove(); T.puller.goHome(true);
          st.busy = false; st.ph = 'look';
          drawBenchLook();
          info('The fuse is out.', 'Now check it. Look through the clear window on the side of the fuse at the metal strip inside.');
          choices([['broken', '🔍', 'The strip is broken: blown'], ['ok', '🔍', 'The strip looks OK']], answerLook);
          update();
        };
        if (RM) return done();
        var t0 = performance.now();
        (function step(now) {
          var k = Math.min(1, (now - t0) / 520), e = k * k * (3 - 2 * k);
          T.puller.place(p.x, p.y - 150 * e); fly.setAttribute('transform', 'translate(0,' + (-150 * e) + ')'); fly.setAttribute('opacity', 1 - e * 0.85);
          if (k < 1) requestAnimationFrame(step); else done();
        })(t0);
      });
    }

    /* ---- test light, in place, key ON ---- */
    function setupTestLight() {
      var r = R(), p = SLOT(r.slot);
      st.ph = 'tl'; r.tlOn = {};
      L.bench.innerHTML = '';
      mk('circle', { cx: 100, cy: 712, r: 18, fill: '#9aa0aa', stroke: '#444', 'stroke-width': 3 }, L.bench);
      mk('path', { d: 'M 82,700 L 126,690 L 130,706 L 86,720 Z', fill: '#1a1a1a' }, L.bench);
      var gl = txt(150, 722, 'Clip on ground (bare metal)', 'fusebox-lbl', L.bench, { 'text-anchor': 'start' }); gl.style.fontSize = '22px';
      txt(780, 860, 'Test light', 'fusebox-lbl', L.bench, { 'text-anchor': 'start' });
      var tw = txt(780, 892, 'The bulb lights when power reaches the tip.', 'fusebox-lbl', L.bench, { 'text-anchor': 'start' }); tw.style.fontSize = '19px'; tw.style.fill = '#b9c2d3';
      L.tlWire = mk('path', { fill: 'none', stroke: '#111', 'stroke-width': 7, 'stroke-linecap': 'round' }, L.wires);
      var g = mk('g', {}, L.tools);
      mk('rect', { x: -38, y: -182, width: 76, height: 192, fill: 'rgba(0,0,0,0)' }, g);
      mk('line', { x1: 0, y1: 0, x2: 0, y2: -48, stroke: '#c8ccd4', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      mk('rect', { x: -18, y: -172, width: 36, height: 126, rx: 15, fill: 'rgba(220,235,255,.35)', stroke: '#9fb3c8', 'stroke-width': 3 }, g);
      L.bulb = mk('circle', { cx: 0, cy: -118, r: 14, fill: '#5d616b' }, g);
      T.probe = makeTool({ g: g, name: 'Test light', home: [700, 960], can: function () { return st.ph === 'tl'; }, no: notYet, drop: dropProbe,
        moved: function () { var o = T.probe; if (!o) return; L.tlWire.setAttribute('d', 'M 104,706 C 240,990 ' + o.x + ',' + (o.y + 40) + ' ' + o.x + ',' + (o.y - 172)); } });
      T.probe.moved();
      setRings([{ x: p.x - 24, y: p.y - 34, r: 26, key: 'a', name: 'Left test spot' }, { x: p.x + 24, y: p.y - 34, r: 26, key: 'b', name: 'Right test spot' }]);
    }
    function setBulb(on) { L.bulb.setAttribute('fill', on ? '#fff36b' : '#5d616b'); L.bulb.style.filter = on ? 'drop-shadow(0 0 12px #fff36b) drop-shadow(0 0 4px #ffd23c)' : ''; }
    function dropProbe(t) {
      var r = R(); sfx.clip();
      if (st.key !== 'on') { setBulb(false); return info('No light at all.', 'The key is OFF, so there is no power to test. A test light needs power: turn the key ON for this test. You will turn it OFF again before you pull the fuse.'); }
      var lit = t.key === r.hot; setBulb(lit); r.tlOn[t.key] = lit ? 'lit' : 'dark';
      if (lit) { F.tone(1200, 0.12, 0.08, 'sine'); }
      var both = r.tlOn.a && r.tlOn.b;
      if (!both) {
        if (lit) good('It lights!', 'Power is reaching this side of the fuse. Now touch the other test spot.');
        else info('No light on this side.', 'Now touch the other test spot.');
        return;
      }
      st.ph = 'tlq';
      info('One side lit. One side stayed dark.', 'Power comes into the fuse, but it does not come out the other side.');
      choices([['good', '💡', 'Good'], ['blown', '💡', 'Blown']], answerTL);
    }
    function answerTL(k) {
      if (k === 'blown') good('Blown.', 'Power reaches one side but not the other, so the strip inside is broken. A good fuse lights the test light on BOTH sides.');
      else bad('Not quite.', 'A good fuse lets power through, so the light comes on at BOTH test spots. Light on one side only means power comes in but can’t get through.', 'This fuse is blown.', 'tl');
      T.probe.g.remove(); T.probe = null; L.bench.innerHTML = ''; L.wires.innerHTML = '';
      st.ph = 'pull'; pullRings(); update();
    }

    /* ---- bench: look, then the meter ---- */
    function drawBenchLook() {
      var r = R(), state = r.hair ? 'hair' : 'blown';
      L.bench.innerHTML = '';
      mk('rect', { x: 40, y: 676, width: 1190, height: 314, rx: 20, fill: '#22252d', stroke: '#3c4250', 'stroke-width': 3 }, L.bench);
      drawFuseSide(L.bench, 260, 712, 1.15, r.acc.amp, state);
      txt(260, 978, 'The fuse you pulled', 'fusebox-lbl', L.bench).style.fontSize = '22px';
      mk('line', { x1: 290, y1: 855, x2: 410, y2: 830, stroke: '#ffcf33', 'stroke-width': 5, 'stroke-dasharray': '10 8' }, L.bench);
      L.mag = mk('g', {}, L.bench);
      mk('circle', { cx: 520, cy: 830, r: 118, fill: '#f6f7fa', stroke: '#ffcf33', 'stroke-width': 8 }, L.mag);
      var z = mk('g', { transform: 'translate(520,830) scale(2.7)' }, L.mag);
      mk('rect', { x: -36, y: -18, width: 72, height: 34, rx: 5, fill: COL[r.acc.amp].c, opacity: 0.35 }, z);
      strip(z, 0, 4, state);
      txt(520, 978, 'The window, up close', 'fusebox-lbl', L.bench).style.fontSize = '22px';
    }
    function answerLook(k) {
      var r = R();
      if (r.hair) {
        if (k === 'broken') info('Good eye.', 'That crack is tiny. When you are not sure, test it with a meter.');
        else info('It looks OK…', 'But a crack can be too tiny to see. Test it with the meter to be sure.');
      } else if (k === 'broken') good('Yes: the strip is broken.', 'The metal strip melted apart in the middle. That is a blown fuse.' + (r.tool === 'light' ? ' That matches the test light.' : ' Now make sure with the meter.'));
      else bad('Look again.', 'See the gap in the middle of the metal strip? It melted apart. That is a blown fuse.', 'A broken strip means the fuse is blown.' + (r.tool === 'meter' ? ' Now make sure with the meter.' : ''), 'look');
      if (r.tool === 'meter') { st.ph = 'meter'; drawMeterBench(); }
      else toReplace();
      update();
    }
    function drawMeterBench() {
      var g = L.bench;
      mk('rect', { x: 700, y: 688, width: 240, height: 296, rx: 32, fill: '#f0b429', stroke: '#7a5a10', 'stroke-width': 4 }, g);
      mk('rect', { x: 714, y: 700, width: 212, height: 272, rx: 22, fill: '#2a2d35' }, g);
      mk('rect', { x: 726, y: 712, width: 188, height: 96, rx: 10, fill: '#b9c9a8', stroke: '#11141a', 'stroke-width': 4 }, g);
      var m = txt(736, 738, '•))) CONTINUITY', 'fusebox-dk', g, { 'text-anchor': 'start' }); m.style.fontSize = '16px'; m.style.fill = '#14281a';
      L.mNum = txt(870, 794, '', 'fusebox-dk', g, { 'text-anchor': 'end' }); L.mNum.style.fontSize = '50px'; L.mNum.style.fill = '#14281a';
      L.mU = txt(906, 794, '', 'fusebox-dk', g, { 'text-anchor': 'end' }); L.mU.style.fontSize = '30px'; L.mU.style.fill = '#14281a';
      mk('circle', { cx: 820, cy: 868, r: 44, fill: '#1c1e24', stroke: '#4a4f5c', 'stroke-width': 4 }, g);
      mk('line', { x1: 820, y1: 868, x2: 856, y2: 850, stroke: '#ffffff', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
      var d = txt(884, 842, '•)))', 'fusebox-lbl', g); d.style.fontSize = '20px';
      mk('circle', { cx: 780, cy: 948, r: 14, fill: '#111', stroke: '#c9d3e0', 'stroke-width': 3 }, g);
      mk('circle', { cx: 860, cy: 948, r: 14, fill: '#c0141d', stroke: '#c9d3e0', 'stroke-width': 3 }, g);
      /* black lead already clipped to the left blade */
      mk('path', { d: 'M 780,948 C 700,1060 170,640 214,700', fill: 'none', stroke: '#111', 'stroke-width': 8, 'stroke-linecap': 'round' }, L.wires);
      mk('path', { d: 'M 200,690 L 228,690 L 232,728 L 196,728 Z', fill: '#1a1a1a', stroke: '#555', 'stroke-width': 2 }, L.wires);
      L.redWire = mk('path', { fill: 'none', stroke: '#c0141d', 'stroke-width': 8, 'stroke-linecap': 'round' }, L.wires);
      var p = mk('g', {}, L.tools);
      mk('rect', { x: -34, y: -152, width: 68, height: 176, fill: 'rgba(0,0,0,0)' }, p);
      mk('line', { x1: 0, y1: 0, x2: 0, y2: -28, stroke: '#c8ccd4', 'stroke-width': 5, 'stroke-linecap': 'round' }, p);
      mk('path', { d: 'M -9,-28 L 9,-28 L 12,-60 L 7,-70 L 10,-130 L -10,-130 L -7,-70 L -12,-60 Z', fill: '#d0242c', stroke: '#5a0a0e', 'stroke-width': 2 }, p);
      T.red = makeTool({ g: p, name: 'Red meter lead', home: [1080, 960], can: function () { return st.ph === 'meter'; }, no: notYet, drop: dropRed,
        moved: function () { var o = T.red; if (!o) return; L.redWire.setAttribute('d', 'M 860,948 C 860,1080 ' + o.x + ',' + (o.y + 120) + ' ' + o.x + ',' + (o.y - 130)); } });
      T.red.moved();
      svg.insertBefore(L.mag, L.tools);
      setRings([{ x: 306, y: 722, r: 40, name: 'Right blade of the fuse' }]);
      info('Now test it with the meter.', 'The dial is already on •))) continuity, and the black lead is clipped to one blade. (You learned the dial in the Multimeter lab.) A good fuse beeps and reads near 0 Ω. A blown fuse reads OL.');
    }
    function dropRed() {
      var r = R(); sfx.clip();
      L.mNum.textContent = 'OL'; L.mU.textContent = 'Ω';
      setRings([]);
      if (r.hair) good('OL: open. It IS blown.', 'OL means over limit: no path for electricity. The crack was too tiny to see, but the meter does not guess. No beep means no continuity.');
      else good('OL: open.', 'The meter reads OL (over limit) and does not beep. There is no path for electricity, so the fuse is blown. A good fuse would beep and read near 0 Ω.');
      toReplace();
    }
    function toReplace() { st.ph = 'toReplace'; oneBtn('🧰 Get a new fuse', goReplace); }

    /* ================= replace ================= */
    function goReplace() {
      var r = R(), p = SLOT(r.slot);
      st.ph = 'replace';
      if (T.red) { T.red.g.remove(); T.red = null; }
      L.wires.innerHTML = '';
      if (L.mag) { L.mag.remove(); L.mag = null; }
      T.tray.forEach(function (o) { o.g.remove(); }); T.tray = [];
      L.bench.innerHTML = '';
      mk('rect', { x: 40, y: 676, width: 1190, height: 314, rx: 20, fill: '#22252d', stroke: '#3c4250', 'stroke-width': 3 }, L.bench);
      mk('rect', { x: 66, y: 740, width: 980, height: 230, rx: 18, fill: '#15171c', stroke: '#596179', 'stroke-width': 3 }, L.bench);
      txt(80, 722, 'New fuses: drag the right one into the empty slot', 'fusebox-lbl', L.bench, { 'text-anchor': 'start' });
      mk('line', { x1: 1080, y1: 700, x2: 1080, y2: 970, stroke: '#3c4250', 'stroke-width': 3 }, L.bench);
      txt(1155, 760, 'Old fuse', 'fusebox-lbl', L.bench).style.fontSize = '21px';
      drawFuseTop(L.bench, 1155, 850, r.acc.amp, { s: 0.9, scorch: true });
      txt(1155, 950, '(blown)', 'fusebox-lbl', L.bench).style.fontSize = '21px';
      shuffle(TRAY).forEach(function (a, i) {
        var g = mk('g', {}, L.tools);
        mk('rect', { x: -56, y: -68, width: 112, height: 140, fill: 'rgba(0,0,0,0)' }, g);
        drawFuseTop(g, 0, 0, a, { s: 1.15 });
        T.tray.push(makeTool({ g: g, amp: a, name: fuseName(a) + ' fuse', home: [170 + i * 195, 856], can: function () { return st.ph === 'replace'; }, no: notYet, drop: function () { install(this.amp, this); } }));
      });
      setRings([{ x: p.x, y: p.y, r: 66, name: 'Empty fuse slot' }]);
      info('Pick the new fuse.', 'The new fuse must match the old one: the same amp number, and the same color. The old one was a ' + fuseName(r.acc.amp) + ' fuse. The lid says so too.');
      update();
    }
    function install(amp, o) {
      var r = R(), p = SLOT(r.slot);
      if (st.key === 'on') {
        F.sparks(L.fx, p.x, p.y - 30, 12); o.goHome(true);
        return bad('The key is ON.', 'Put a fuse in only with the key OFF. Pushing a fuse into a live slot can spark.', 'Turn the key OFF, then put the new fuse in.', 'keyin');
      }
      sfx.clip();
      o.g.remove(); T.tray = T.tray.filter(function (x) { return x !== o; });
      setSlot(r.slot, amp); r.inst = amp; r.tries.push(amp);
      setRings([]);
      st.ph = 'test';
      info('The ' + fuseName(amp) + ' fuse is in.', 'Push it all the way down so it sits flat. Now turn the key ON and test the ' + r.acc.name + '.');
      update();
    }
    function runTest() {
      var r = R(), need = r.acc.amp, a = r.inst;
      st.busy = true; update();
      if (a > need) return fire();
      if (a < need) return pop(false);
      if (r.short) return pop(true);
      works();
    }
    function works() {
      var r = R();
      drawAcc('on'); accSound();
      r.result = 'fixed';
      good(r.acc.works, 'A ' + fuseName(r.acc.amp) + ' fuse: the same as the old one and the lid. ' + (r.acc.extra || ''));
      endRound();
    }
    function pop(isShort) {
      var r = R(), p = SLOT(r.slot), need = r.acc.amp, a = r.inst;
      drawAcc('on');
      var go = function () {
        F.sparks(L.fx, p.x, p.y - 30, 18); F.noise(0.3, 0.5, 3500);
        boomText(p.x, p.y - 90, 'POP!', 90); shake();
        setSlot(r.slot, a, { scorch: true }); drawAcc('dead');
        setTimeout(function () {
          st.busy = false;
          if (!isShort) {
            st.pops++; miss();
            say('<b>💥 Pop! Too small: ' + amps(a) + ' in a ' + amps(need) + ' slot.</b> The ' + r.acc.name + ' circuit is built for a ' + amps(need) + ' fuse. A ' + amps(a) + ' fuse can’t carry the normal current, so it blew the moment the ' + r.acc.name + ' turned on. <div class="rightans">Match the old fuse: ' + fuseName(need) + '. Same number, same color.</div>', 'bad boommsg', 'Read why');
            st.ph = 'oops'; oneBtn('Try again', retry);
          } else {
            st.ph = 'shortq';
            info('Pop! The new fuse blew right away.', 'You used the right fuse: ' + fuseName(need) + '. So why did it blow?');
            var list = shuffle([['stop', '🛠️', 'Stop. Have the wiring checked'], ['again', '🔁', 'Put in another ' + amps(need) + ' fuse'], ['bigger', '⬆️', 'Put in a bigger fuse']]);
            choices(list, answerShort);
          }
          update();
        }, RM ? 300 : 1100);
      };
      setTimeout(go, RM ? 0 : 350);
    }
    function fire() {
      var r = R(), need = r.acc.amp, a = r.inst;
      st.fires++; showStats();
      drawAcc('on'); accSound();
      var cap = mk('g', {}, L.fx);
      mk('rect', { x: 670, y: 330, width: 530, height: 120, rx: 18, fill: 'rgba(20,22,30,.9)', stroke: '#ffcf33', 'stroke-width': 3 }, cap);
      txt(935, 380, 'It works… for now.', 'fusebox-lbl', cap).style.fontSize = '28px';
      var c2 = txt(935, 422, 'Later, a problem makes the wire pull too much current.', 'fusebox-lbl', cap); c2.style.fontSize = '20px';
      var flames = function () {
        [[760, 108], [1060, 108], [1415, 132]].forEach(function (q, i) {
          var fg = mk('g', { transform: 'translate(' + q[0] + ',' + q[1] + ')' }, L.fx), inner = mk('g', { class: 'fusebox-flame' }, fg);
          inner.style.animationDelay = (i * 0.12) + 's';
          mk('path', { d: 'M 0,0 C -36,-18 -26,-70 0,-104 C 26,-70 36,-18 0,0 Z', fill: '#ff6a1c', opacity: 0.95 }, inner);
          mk('path', { d: 'M 0,0 C -18,-12 -12,-44 0,-64 C 12,-44 18,-12 0,0 Z', fill: '#ffd23c' }, inner);
        });
        L.wire.setAttribute('stroke-dasharray', '26 10');
      };
      var finish2 = function () {
        st.busy = false; miss();
        drawAcc('dead');
        say('<b>🔥 Too big: ' + amps(a) + ' in a ' + amps(need) + ' slot.</b> It worked at first. But this wire is made for ' + amps(need) + '. When a problem made it pull too much current, the ' + amps(a) + ' fuse did NOT blow, so the wire got red hot, melted, smoked, and caught fire. A fuse is supposed to blow BEFORE the wire overheats. A bigger fuse can start a fire. (In real life, that burned wire would need to be repaired.) <div class="rightans">Never go bigger. Match the old fuse: ' + fuseName(need) + '. Same number, same color.</div>', 'bad boommsg', 'Read why');
        st.ph = 'oops'; oneBtn('Try again', retry);
        update();
      };
      if (RM) {
        cap.remove(); L.sheen.setAttribute('opacity', 0); L.wire.setAttribute('stroke', '#ff3a1a'); flames(); boomText(935, 300, 'FIRE!', 100);
        return finish2();
      }
      setTimeout(function () {
        cap.remove();
        L.sheen.setAttribute('opacity', 0);
        L.wire.animate([{ stroke: WIRECOL }, { stroke: '#d07a3a', offset: 0.4 }, { stroke: '#ff3a1a' }], { duration: 1700, fill: 'forwards' });
        L.wire.style.filter = 'drop-shadow(0 0 10px #ff5a1a)';
        F.noise(1.8, 0.12, 900);
        var n = 0, iv = setInterval(function () {
          if (!document.body.contains(svg) || n > 22) { clearInterval(iv); return; }
          n++;
          var x = 600 + Math.random() * 815, pf = mk('circle', { cx: x, cy: 98, r: 14 + Math.random() * 8, fill: n % 2 ? '#6b6f78' : '#8a8f99', opacity: 0.75 }, L.fx);
          pf.animate([{ transform: 'translate(0,0) scale(.6)', opacity: 0.8 }, { transform: 'translate(' + (Math.random() * 60 - 30) + 'px,-110px) scale(2.8)', opacity: 0 }], { duration: 1600, easing: 'ease-out', fill: 'forwards' });
        }, 110);
      }, 1500);
      setTimeout(function () { drawAcc('dead'); }, 3000);
      setTimeout(function () {
        flames(); shake(); boomText(935, 300, 'FIRE!', 100);
        F.noise(1.6, 0.45, 1200); F.noise(0.4, 0.3, 4000);
      }, 3200);
      setTimeout(finish2, 4400);
    }
    function retry() {
      var r = R();
      L.fx.innerHTML = '';
      L.wire.getAnimations().forEach(function (an) { an.cancel(); });
      L.wire.setAttribute('stroke', WIRECOL); L.wire.removeAttribute('stroke-dasharray'); L.wire.style.filter = ''; L.sheen.setAttribute('opacity', 1);
      setSlot(r.slot, null); drawAcc('dead');
      goReplace();
      info('Bad fuse out.', 'Try again. Match the old fuse: the same amp number and the same color. ' + (st.key === 'on' ? 'The key is still ON, so turn it OFF first.' : ''));
      update();
    }
    function answerShort(k) {
      var r = R(), need = r.acc.amp;
      if (k === 'stop') good('Right: stop, and have the wiring checked.', 'A new fuse that blows right away means a short circuit: a damaged wire is touching metal, so way too much current flows. The fuse did its job. Don’t keep replacing it. Have the wiring checked and the short fixed first.');
      else if (k === 'again') bad('It will just blow again.', 'You already used the right fuse, and it blew right away. That means there is a short circuit: a damaged wire is touching metal. Another ' + amps(need) + ' fuse will pop too.', 'Stop. Don’t keep replacing it. Have the wiring checked and the short fixed.', true);
      else bad('Never use a bigger fuse.', 'A bigger fuse would not blow, so the shorted wire would get red hot. That can start a fire. The fuse is warning you that something is wrong.', 'Stop. Have the wiring checked and the short fixed.', true);
      r.result = 'short';
      endRound();
    }
    function endRound() {
      st.busy = false; st.ph = 'next';
      oneBtn(st.ri < ROUNDS - 1 ? 'Next problem' : 'See my results', function () { st.ri++; if (st.ri < ROUNDS) startRound(); else finish(); });
      update();
    }

    /* ================= the accessory ================= */
    function drawAcc(state) {
      var g = L.acc, a = R().acc, on = state === 'on', cx = 1415;
      g.innerHTML = '';
      txt(cx, 188, a.icon + ' ' + a.title, 'fusebox-lbl', g);
      if (a.id === 'radio') {
        mk('rect', { x: 1290, y: 212, width: 250, height: 136, rx: 14, fill: '#0f1115', stroke: '#3c4250', 'stroke-width': 4 }, g);
        mk('rect', { x: 1306, y: 228, width: 218, height: 58, rx: 8, fill: on ? '#58d0ff' : '#1a2230' }, g);
        if (on) txt(cx, 268, 'FM 101.5', 'fusebox-dk', g);
        mk('circle', { cx: 1322, cy: 318, r: 15, fill: '#3b3f4a' }, g); mk('circle', { cx: 1508, cy: 318, r: 15, fill: '#3b3f4a' }, g);
        for (var i = 0; i < 4; i++) mk('rect', { x: 1356 + i * 30, y: 308, width: 22, height: 18, rx: 4, fill: '#2a2d35' }, g);
        if (on) { var n1 = txt(1290, 236, '♪', 'fusebox-lbl fusebox-note', g); n1.style.fontSize = '40px'; n1.style.fill = '#ffe14d'; var n2 = txt(1545, 236, '♫', 'fusebox-lbl fusebox-note', g); n2.style.fontSize = '40px'; n2.style.fill = '#ffe14d'; n2.style.animationDelay = '.5s'; }
      } else if (a.id === 'horn') {
        mk('circle', { cx: cx, cy: 290, r: 78, fill: 'none', stroke: '#0d0f13', 'stroke-width': 20 }, g);
        mk('circle', { cx: cx, cy: 290, r: 40, fill: '#2a2d35', stroke: '#0d0f13', 'stroke-width': 4 }, g);
        txt(cx, 302, '📯', 'fusebox-lbl', g).style.fontSize = '32px';
        if (on) {
          ['M 1312,252 Q 1296,290 1312,328', 'M 1290,240 Q 1268,290 1290,340', 'M 1518,252 Q 1534,290 1518,328', 'M 1540,240 Q 1562,290 1540,340'].forEach(function (d) { mk('path', { d: d, fill: 'none', stroke: '#ffe14d', 'stroke-width': 6, 'stroke-linecap': 'round' }, g); });
        }
      } else if (a.id === 'wipers') {
        mk('path', { d: 'M 1290,372 L 1540,372 L 1505,214 L 1325,214 Z', fill: '#9cc3e6', stroke: '#3c4250', 'stroke-width': 4 }, g);
        if (!on) [[1350, 240], [1400, 280], [1470, 250], [1500, 320], [1360, 330], [1440, 340], [1420, 230]].forEach(function (d) { mk('line', { x1: d[0], y1: d[1], x2: d[0] - 5, y2: d[1] + 16, stroke: '#3a6fa0', 'stroke-width': 3, 'stroke-linecap': 'round' }, g); });
        var arm = mk('g', { class: on ? 'fusebox-wipe' : '' }, g);
        if (!on) arm.setAttribute('transform', 'rotate(-62 1415 372)');
        mk('line', { x1: cx, y1: 372, x2: cx, y2: 232, stroke: '#111', 'stroke-width': 8, 'stroke-linecap': 'round' }, arm);
        mk('rect', { x: cx - 5, y: 222, width: 10, height: 110, rx: 4, fill: '#222', transform: 'translate(8,0)' }, arm);
      } else if (a.id === 'brake') {
        mk('rect', { x: 1325, y: 204, width: 180, height: 40, rx: 12, fill: '#2a2d35' }, g);
        mk('rect', { x: 1385, y: 208, width: 60, height: 10, rx: 4, fill: on ? '#ff2a2a' : '#5a1a1e' }, g);
        mk('rect', { x: 1285, y: 236, width: 260, height: 112, rx: 22, fill: '#6b7280', stroke: '#3c4250', 'stroke-width': 4 }, g);
        [1295, 1475].forEach(function (x) { var l = mk('rect', { x: x, y: 254, width: 60, height: 38, rx: 8, fill: on ? '#ff2a2a' : '#5a1a1e', stroke: '#2a0a0c', 'stroke-width': 3 }, g); if (on) l.style.filter = 'drop-shadow(0 0 12px #ff2a2a)'; });
        mk('rect', { x: 1385, y: 288, width: 60, height: 30, rx: 4, fill: '#e8e8e8' }, g);
        mk('rect', { x: 1280, y: 340, width: 270, height: 24, rx: 8, fill: '#2a2d35' }, g);
      } else {
        mk('circle', { cx: 1335, cy: 290, r: 50, fill: '#1a1c22', stroke: '#596179', 'stroke-width': 6 }, g);
        mk('circle', { cx: 1335, cy: 290, r: 24, fill: '#0b0c10' }, g);
        mk('rect', { x: 1322, y: 276, width: 26, height: 28, rx: 4, fill: '#3b3f4a' }, g);
        mk('path', { d: 'M 1348,290 C 1390,290 1380,350 1440,350', fill: 'none', stroke: '#e6ebf2', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
        mk('rect', { x: 1420, y: 212, width: 96, height: 150, rx: 14, fill: '#111', stroke: '#596179', 'stroke-width': 4 }, g);
        mk('rect', { x: 1428, y: 224, width: 80, height: 126, rx: 8, fill: on ? '#1f6f4a' : '#0b0c10' }, g);
        var b = txt(1468, 300, on ? '⚡' : '🪫', 'fusebox-lbl', g); b.style.fontSize = '40px'; if (!on) b.style.opacity = '.6';
      }
      var s = txt(cx, 408, on ? 'Working!' : 'Not working', 'fusebox-lbl', g);
      s.style.fill = on ? '#3ecf8e' : '#ff8a8a'; s.style.fontSize = '22px';
    }
    function accSound() {
      var id = R().acc.id;
      if (id === 'radio') [523, 659, 784, 659].forEach(function (f, i) { setTimeout(function () { F.tone(f, 0.25, 0.1, 'triangle'); }, i * 220); });
      else if (id === 'horn') { F.tone(392, 0.7, 0.12, 'square'); F.tone(494, 0.7, 0.1, 'square'); }
      else if (id === 'wipers') { F.noise(0.45, 0.12, 1400); setTimeout(function () { F.noise(0.45, 0.12, 1400); }, 600); }
      else if (id === 'brake') sfx.click();
      else { F.tone(880, 0.15, 0.1, 'sine'); setTimeout(function () { F.tone(1320, 0.25, 0.1, 'sine'); }, 150); }
    }

    /* ================= flow ================= */
    function makeRounds() {
      var accs = shuffle(ACC).slice(0, ROUNDS), tools = shuffle(['meter', 'meter', 'light', 'light']);
      var shortAt = 1 + Math.floor(Math.random() * (ROUNDS - 1));
      var meters = []; tools.forEach(function (t, i) { if (t === 'meter') meters.push(i); });
      var hairAt = meters[Math.floor(Math.random() * meters.length)];
      return accs.map(function (a, i) {
        var mine = ACC.filter(function (x) { return x.box === a.box; }).map(function (x) { return { lbl: x.lbl, amp: x.amp, icon: x.icon }; });
        var slots = shuffle(mine.concat(FILL[a.box].map(function (f) { return { lbl: f[0], amp: f[1], icon: f[2] }; })));
        var slot = 0; slots.forEach(function (s, k) { if (s.lbl === a.lbl) slot = k; });
        return { acc: a, tool: tools[i], short: i === shortAt, hair: i === hairAt, slots: slots, slot: slot, hot: Math.random() < 0.5 ? 'a' : 'b', miss: 0, once: {}, tries: [], result: '' };
      });
    }
    function startRound() {
      ui.stopTalk();
      var r = R();
      st.key = 'on'; st.ph = 'where'; st.busy = false; st.sel = null;
      drawCar();
      act.innerHTML = '<button class="btn" type="button" id="fbman">📖 Owner’s manual</button>';
      byId('fbman').onclick = function () { if (st.busy || st.ph !== 'where') return; F.audio(); showManual(); };
      info('Problem ' + (st.ri + 1) + ' of ' + ROUNDS + ': the ' + r.acc.name + '.', r.acc.fail + (st.ri === 0 ? ' Every fuse protects one circuit. When a fuse blows, the things on that circuit stop working. Be the detective: find that fuse.' : ''));
      update();
    }
    function start() {
      st = { mistakes: 0, fires: 0, pops: 0, ri: 0, key: 'on', rounds: makeRounds(), end: false, busy: false };
      startRound();
    }
    function finish() {
      st.end = true; st.ph = 'end';
      var pct = Math.max(0, 100 - st.mistakes * 8);
      ui.setBest('sim:fusebox', pct); if (!st.mistakes) ui.confetti();
      svg.innerHTML = ''; L = {}; T = {}; st.targets = [];
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#1b1d26' }, svg);
      txt(800, 120, st.mistakes ? '⚡ Case closed: 4 problems solved' : '🎉 Perfect! Case closed, no mistakes', 'fusebox-say', svg);
      st.rounds.forEach(function (r, i) {
        var y = 250 + i * 135, C = COL[r.acc.amp];
        mk('rect', { x: 160, y: y - 58, width: 1280, height: 106, rx: 18, fill: r.miss ? '#3a2b33' : '#21392c', stroke: r.miss ? '#ff8a8a' : '#22c55e', 'stroke-width': 4 }, svg);
        txt(200, y + 10, r.acc.icon + ' ' + r.acc.title, 'fusebox-lbl', svg, { 'text-anchor': 'start' }).style.fontSize = '32px';
        mk('rect', { x: 560, y: y - 30, width: 46, height: 56, rx: 8, fill: C.c, stroke: 'rgba(0,0,0,.4)', 'stroke-width': 3 }, svg);
        txt(624, y + 10, fuseName(r.acc.amp) + (r.tool === 'light' ? ' · test light' : ' · meter'), 'fusebox-lbl', svg, { 'text-anchor': 'start' }).style.fontSize = '28px';
        txt(1400, y + 10, (r.result === 'short' ? 'Short: wiring check' : 'Fixed') + (r.miss ? ' (' + r.miss + ' mistake' + (r.miss > 1 ? 's' : '') + ')' : ''), 'fusebox-lbl', svg, { 'text-anchor': 'end' }).style.fontSize = '28px';
      });
      txt(800, 860, 'Mistakes: ' + st.mistakes + '   ·   🔥 Fires: ' + st.fires + '   ·   💥 Pops: ' + st.pops, 'fusebox-lbl', svg).style.fontSize = '32px';
      var rec = '<b>Remember:</b> The owner’s manual says where the fuse boxes are (often under the dash and under the hood). The diagram inside the lid shows which fuse. ' +
        'Turn the key OFF, then pull the fuse with the plastic fuse puller, never pliers. ' +
        'Check it: a broken strip in the window, OL on the meter (a good fuse beeps and reads near 0 Ω), or a test light (key ON) that lights on one side only. ' +
        'Replace it with the SAME amp rating and color: 10 A red, 15 A blue, 20 A yellow, 30 A green. ' +
        'A bigger fuse lets the wire overheat and can start a fire. A smaller fuse blows right away. ' +
        'If the right new fuse blows right away, there is a short: stop, and have the wiring checked.';
      say('<b>' + (st.mistakes ? '⚡ All 4 problems done.' : '🎉 Perfect! No mistakes.') + '</b> Mistakes: ' + st.mistakes + '. <div class="rightans">' + rec + '</div>', 'good');
      act.innerHTML = '<button class="btn primary" type="button" id="fbagain">Do it again</button>';
      byId('fbagain').onclick = function () { ui.stopTalk(); start(); };
      update();
    }
    start();
  };
})();

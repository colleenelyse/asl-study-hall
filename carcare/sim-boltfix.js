/* asl.cool/carcare: Stuck bolt rescue (2026-12-09).
   Six random shop jobs (from a pool of seven) where a fastener is stuck, tight, rounded or hard to reach.
   The student drags a tool off the pegboard onto the job, then USES it: drags the handle in an arc to loosen,
   slides a hand out along a breaker bar (push needed shrinks as the handle gets longer), squeezes locking pliers
   shut, holds an impact gun trigger, holds a torque wrench to the click, or pulls a dead-blow hammer back and lets go.
   Wrong tools fail for real: corners grind round (sparks), wrenches slip (knuckle bust), ratchets strain, a chrome
   socket shatters, a steel hammer bounces. Each failure = why + the right tool. All tools are drawn in SVG. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'boltfix', unit: 'tools', icon: '🪛', title: 'Stuck bolt rescue', sub: 'Pick the right tool for a stuck bolt, then use it.' });

(function () {
  function css() {
    if (document.getElementById('boltfix-css')) return;
    var s = document.createElement('style'); s.id = 'boltfix-css';
    s.textContent =
      '.sim .boltfix-tile{cursor:grab}.sim .boltfix-tile:hover .boltfix-card{fill:#fffdf6}.sim .boltfix-tile:focus{outline:none}.sim .boltfix-tile:focus .boltfix-card{stroke:#2f6fd6;stroke-width:6}' +
      '.sim .boltfix-tile.off{opacity:.55;cursor:default}' +
      '.sim .boltfix-grab{cursor:grab}.sim .boltfix-hold{cursor:pointer}' +
      '.sim .boltfix-lbl{font:800 26px system-ui,sans-serif;fill:#1f2630;pointer-events:none}' +
      '.sim .boltfix-tag{font:800 26px system-ui,sans-serif;fill:#fff;stroke:#1c2030;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
      '.sim .boltfix-pt{font:700 25px system-ui,sans-serif;fill:#e8ecf2;pointer-events:none}' +
      '.sim .boltfix-ph{font:900 30px system-ui,sans-serif;fill:#ffe14d;pointer-events:none}' +
      '.sim .boltfix-st{font:800 20px system-ui,sans-serif;fill:#1c2030;pointer-events:none}' +
      '.sim .boltfix-pop{font:900 64px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:9px;paint-order:stroke;pointer-events:none}' +
      '.sim .boltfix-pop.good{fill:#7dffa8;stroke:#0d4a22}' +
      '.sim .boltfix-arrow{fill:none;stroke:#ffcf33;stroke-width:8;stroke-dasharray:16 12;animation:boltfixdash 1s linear infinite;pointer-events:none}@keyframes boltfixdash{to{stroke-dashoffset:-56}}' +
      '.boltfix-pad{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px}.boltfix-pad:empty{display:none}.boltfix-pad button{min-width:64px;min-height:52px;font:800 20px system-ui,sans-serif;padding:10px 18px;border-radius:12px;border:3px solid var(--line);background:var(--card2);color:var(--ink);touch-action:manipulation;user-select:none;-webkit-user-select:none}' +
      '@media (prefers-reduced-motion:reduce){.sim .boltfix-arrow{animation:none}}';
    document.head.appendChild(s);
  }

  var F = { x: 480, y: 330 };   /* the fastener in the scene */
  var SCL = 2.2;                /* tool units -> scene pixels (tool drawings use a nut 40 across the flats) */
  var HR = 23.1 * SCL;          /* hex radius in the scene */
  var NB = ' ';
  var M = 'url(#bfm)', DK = '#23272f', ST = '#4b515d';

  CC.sims.boltfix = function (box, ui) {
    css();
    var FX = CC.simFx, mk = FX.mk, rnd = FX.rnd, sfx = FX.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var st = null, JOBS_PER_RUN = 6;

    box.innerHTML = '<div class="simbar"><div class="simstep boltfix-step"></div><div class="simstats boltfix-stats"></div></div>' +
      '<div class="simwrap"><svg class="sim boltfix-svg" viewBox="0 0 1600 1000" style="touch-action:none" aria-label="A stuck bolt in the shop and a pegboard of tools"></svg></div>' +
      '<div class="boltfix-pad" role="group" aria-label="Tool buttons"></div><div class="simfb boltfix-fb"></div><div class="actions boltfix-act"></div>';
    var padEl = box.querySelector('.boltfix-pad');
    var svg = box.querySelector('.boltfix-svg'), stepEl = box.querySelector('.boltfix-step'), fb = box.querySelector('.boltfix-fb'), act = box.querySelector('.boltfix-act'), stats = box.querySelector('.boltfix-stats');

    /* ---------- small helpers ---------- */
    /* on-screen buttons for every drag (tap or click instead of dragging): list of [label, aria label, fn] */
    function pad(list) {
      padEl.innerHTML = '';
      (list || []).forEach(function (b) {
        var e = document.createElement('button'); e.type = 'button'; e.textContent = b[0]; e.setAttribute('aria-label', b[1]);
        e.addEventListener('click', function () { FX.audio(); b[2](); }); padEl.appendChild(e);
      });
    }
    function plain(h) { return h.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); }
    function say(html, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(plain(html), 'Read'); }
    function hi(list) { [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); }); (list || []).forEach(function (e) { if (e) e.classList.add('cc-next'); }); }
    function setStep(msg) { stepEl.innerHTML = '<b>' + ui.esc(msg) + '</b> ' + ui.sayBtn(msg); }
    function showStats() { stats.innerHTML = '<span>Job ' + Math.min(st.j + 1, st.jobs.length) + ' of ' + st.jobs.length + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function later(fn, ms) { var id = setTimeout(fn, ms); st.timers.push(id); return id; }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function txt(g, x, y, s, cls, anchor) { var t = mk('text', { x: x, y: y, class: cls || 'boltfix-lbl', 'text-anchor': anchor || 'start' }, g); t.textContent = s; return t; }
    function wrap(s, n) { var out = [], line = ''; s.split(' ').forEach(function (w) { if ((line + ' ' + w).trim().length > n) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); }); if (line) out.push(line); return out; }
    function pop(x, y, word, good) {
      var t = mk('text', { x: x, y: y, 'text-anchor': 'middle', class: 'boltfix-pop' + (good ? ' good' : '') }, st.fx); t.textContent = word;
      if (!RM) t.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'translateY(0)', offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' });
      later(function () { t.remove(); }, 1700);
    }
    function shake(el, n) { if (!RM && el) el.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-7px,2px)' }, { transform: 'translate(7px,-2px)' }, { transform: 'translate(0,0)' }], { duration: 180, iterations: n || 2 }); }
    function cornerPath(cx, cy, r, k) {
      var c = [], i, d = '';
      for (i = 0; i < 6; i++) { var a = i * Math.PI / 3; c.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
      function lerp(p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }
      function f(p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }
      if (k <= 0.001) return 'M' + c.map(f).join(' L') + ' Z';
      for (i = 0; i < 6; i++) { var cur = lerp(c[i], [cx, cy], k * 0.12), pin = lerp(c[i], c[(i + 5) % 6], k), pout = lerp(c[i], c[(i + 1) % 6], k); d += (i ? ' L ' : 'M ') + f(pin) + ' Q ' + f(cur) + ' ' + f(pout); }
      return d + ' Z';
    }
    function polyStar(cx, cy, r, n) { var p = []; for (var i = 0; i < n; i++) { var a = i * Math.PI * 2 / n, rr = (n === 12 && i % 2) ? r * 0.86 : r; p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1)); } return p.join(' '); }

    /* ---------- tool drawings (tool units: the head sits at 0,0 and the handle runs toward +x) ---------- */
    function dWrench(g, type, L) {
      mk('rect', { x: 30, y: -12, width: L - 30, height: 24, rx: 12, fill: M, stroke: ST, 'stroke-width': 2 }, g);
      if (type === 'open' || type === 'adj') {
        var w = type === 'adj' ? 52 : 46;
        mk('path', { d: 'M ' + (w + 4) + ',-20 C 40,-' + w + ' 10,-' + (w + 2) + ' -12,-' + w + ' L -40,-36 L -48,-22 L -20,-20 L 26,-20 L 26,20 L -20,20 L -48,22 L -40,36 L -12,' + w + ' C 10,' + (w + 2) + ' 40,' + w + ' ' + (w + 4) + ',20 Z', fill: M, stroke: ST, 'stroke-width': 2 }, g);
        if (type === 'adj') { mk('circle', { cx: 34, cy: 30, r: 11, fill: '#9aa0ad', stroke: ST, 'stroke-width': 2 }, g); for (var i = -8; i <= 8; i += 4) mk('line', { x1: 34 + i, y1: 20, x2: 34 + i, y2: 40, stroke: ST, 'stroke-width': 1.5 }, g); mk('line', { x1: -20, y1: 20, x2: 26, y2: 20, stroke: '#666c78', 'stroke-width': 3 }, g); }
      } else {
        mk('rect', { x: 18, y: -16, width: 30, height: 32, fill: M, stroke: ST, 'stroke-width': 2 }, g);
        mk('circle', { cx: 0, cy: 0, r: 36, fill: M, stroke: ST, 'stroke-width': 2 }, g);
        mk('polygon', { points: polyStar(0, 0, 25, 12), fill: DK }, g);
        if (type === 'line') mk('rect', { x: -40, y: -8, width: 26, height: 16, fill: DK }, g);
      }
    }
    function dRatchet(g, L) {
      mk('rect', { x: 20, y: -10, width: L - 20, height: 20, rx: 9, fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('rect', { x: L - 75, y: -13, width: 75, height: 26, rx: 12, fill: '#b3262c' }, g);
      mk('circle', { cx: 0, cy: 0, r: 26, fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('circle', { cx: 0, cy: 0, r: 11, fill: '#8f96a3', stroke: ST, 'stroke-width': 2 }, g);
      mk('rect', { x: 12, y: -4, width: 16, height: 8, rx: 3, fill: '#6b717d' }, g);
    }
    function dBreaker(g, L) {
      mk('rect', { x: 8, y: -7, width: L - 8, height: 14, rx: 7, fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('rect', { x: L - 60, y: -11, width: 60, height: 22, rx: 10, fill: '#2d3038' }, g);
      mk('circle', { cx: 0, cy: 0, r: 17, fill: M, stroke: ST, 'stroke-width': 2 }, g);
    }
    function dTorqueW(g, L) {
      mk('rect', { x: 18, y: -9, width: L - 18, height: 18, rx: 8, fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('rect', { x: L * 0.5, y: -6, width: 40, height: 12, fill: '#fff', stroke: ST, 'stroke-width': 1.5 }, g);
      for (var i = 0; i < 5; i++) mk('line', { x1: L * 0.5 + 6 + i * 7, y1: -6, x2: L * 0.5 + 6 + i * 7, y2: 0, stroke: '#333', 'stroke-width': 1 }, g);
      mk('rect', { x: L - 80, y: -13, width: 80, height: 26, rx: 8, fill: '#3a3f4b' }, g);
      for (var j = 0; j < 9; j++) mk('line', { x1: L - 76 + j * 9, y1: -12, x2: L - 70 + j * 9, y2: 12, stroke: '#5c6270', 'stroke-width': 2 }, g);
      mk('circle', { cx: 0, cy: 0, r: 22, fill: M, stroke: ST, 'stroke-width': 2 }, g);
    }
    function dSockSide(g, x, dark, label) {
      mk('rect', { x: x - 32, y: -46, width: 64, height: 92, rx: 8, fill: dark ? '#2b2e35' : 'url(#bfs)', stroke: ST, 'stroke-width': 2 }, g);
      mk('line', { x1: x - 32, y1: 24, x2: x + 32, y2: 24, stroke: dark ? '#4a4e58' : '#7d8390', 'stroke-width': 3 }, g);
      if (label) { var t = mk('text', { x: x, y: 2, 'text-anchor': 'middle', class: 'boltfix-st', style: 'font-size:' + (label.length > 4 ? 17 : 20) + 'px;fill:' + (dark ? '#e8ecf2' : '#1c2030') }, g); t.textContent = label; }
    }
    function dSockTop(g, x, y, r, pts, dark) {
      mk('circle', { cx: x, cy: y, r: r, fill: dark ? '#2b2e35' : 'url(#bfring)', stroke: ST, 'stroke-width': 2 }, g);
      mk('polygon', { points: polyStar(x, y, r * 0.62, pts), fill: DK }, g);
    }
    function dSocketTile(pts, label, dark) { return function (g) { dSockSide(g, -60, dark, label); dSockTop(g, 50, 0, 40, pts, dark); }; }
    function dExt(g) { mk('rect', { x: -110, y: -8, width: 220, height: 16, rx: 4, fill: M, stroke: ST, 'stroke-width': 2 }, g); mk('rect', { x: -120, y: -12, width: 22, height: 24, rx: 3, fill: '#8f96a3', stroke: ST }, g); mk('rect', { x: 98, y: -7, width: 18, height: 14, fill: '#6b717d' }, g); }
    function dUJ(g) {
      mk('rect', { x: -70, y: -14, width: 60, height: 28, rx: 6, fill: M, stroke: ST, 'stroke-width': 2 }, g);
      var r = mk('g', { transform: 'rotate(-35)' }, g);
      mk('rect', { x: 10, y: -14, width: 60, height: 28, rx: 6, fill: M, stroke: ST, 'stroke-width': 2 }, r);
      mk('circle', { cx: 0, cy: 0, r: 15, fill: '#8f96a3', stroke: ST, 'stroke-width': 2 }, g);
      mk('line', { x1: -12, y1: 0, x2: 12, y2: 0, stroke: ST, 'stroke-width': 4 }, g); mk('line', { x1: 0, y1: -12, x2: 0, y2: 12, stroke: ST, 'stroke-width': 4 }, g);
    }
    function dPliers(g, t) {
      var oy = 16 * (1 - t), ey = 30 + 70 * (1 - t);
      mk('path', { d: 'M 36,-22 L 230,-44 Q 244,-34 230,-24 L 42,-6 Z', fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('circle', { cx: 246, cy: -34, r: 11, fill: '#8f96a3', stroke: ST, 'stroke-width': 2 }, g);
      mk('path', { d: 'M 42,8 L 220,' + (ey - 9) + ' Q 232,' + ey + ' 220,' + (ey + 9) + ' L 36,22 Z', fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('path', { d: 'M -32,-2 Q -34,-38 0,-40 L 44,-24 L 44,-8 L 22,-8 Q 0,-26 -24,-2 Z', fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('path', { d: 'M -32,2 Q -34,38 0,40 L 44,24 L 44,8 L 22,8 Q 0,26 -24,2 Z', fill: M, stroke: ST, 'stroke-width': 2, transform: 'translate(0,' + oy + ')' }, g);
      mk('circle', { cx: 44, cy: 0, r: 7, fill: '#6b717d' }, g);
      return { ex: 226, ey: ey };
    }
    function dHammer(g, type, L) { /* handle runs up (-y) from 0,0; head centered at 0,-L, face on the left */
      var dead = type === 'db';
      mk('rect', { x: -10, y: -L, width: 20, height: L, rx: 8, fill: dead ? '#e8941a' : '#c79a5d', stroke: '#5a4020', 'stroke-width': 2 }, g);
      if (dead) mk('rect', { x: -12, y: -90, width: 24, height: 90, rx: 9, fill: '#2d3038' }, g);
      if (dead) { mk('rect', { x: -50, y: -L - 30, width: 100, height: 60, rx: 26, fill: '#e8941a', stroke: '#8a5208', 'stroke-width': 3 }, g); mk('rect', { x: -50, y: -L - 30, width: 18, height: 60, rx: 8, fill: '#3a3f4b' }, g); mk('rect', { x: 32, y: -L - 30, width: 18, height: 60, rx: 8, fill: '#3a3f4b' }, g); }
      else { mk('rect', { x: -48, y: -L - 22, width: 70, height: 44, rx: 6, fill: M, stroke: ST, 'stroke-width': 2 }, g); mk('circle', { cx: 34, cy: -L, r: 22, fill: M, stroke: ST, 'stroke-width': 2 }, g); }
    }
    function dScrewdriver(g) { mk('rect', { x: -130, y: -18, width: 100, height: 36, rx: 14, fill: '#d64545', stroke: '#7a1c1c', 'stroke-width': 2 }, g); mk('rect', { x: -30, y: -5, width: 140, height: 10, fill: M, stroke: ST }, g); mk('path', { d: 'M 110,-5 L 128,-3 L 128,3 L 110,5 Z', fill: '#8f96a3' }, g); }
    function dGun(g) { /* side view, nose (anvil) at 0,0 facing left */
      mk('rect', { x: 0, y: -8, width: 22, height: 16, fill: '#6b717d' }, g);
      mk('path', { d: 'M 20,-36 L 200,-44 Q 236,-42 236,-6 L 236,10 Q 236,34 200,34 L 20,30 Z', fill: '#2f3440', stroke: '#14171c', 'stroke-width': 2 }, g);
      mk('path', { d: 'M 150,30 L 196,30 L 214,160 Q 214,176 196,176 L 168,176 Q 152,176 152,160 Z', fill: '#2f3440', stroke: '#14171c', 'stroke-width': 2 }, g);
      mk('rect', { x: 128, y: 34, width: 16, height: 34, rx: 6, fill: '#e2a21b' }, g);
      mk('rect', { x: 40, y: -30, width: 90, height: 12, rx: 5, fill: '#e2a21b' }, g);
    }
    function dStick(g, w) { mk('rect', { x: 0, y: -9, width: w, height: 18, rx: 4, fill: '#3a3f4b', stroke: '#14171c', 'stroke-width': 2 }, g); mk('rect', { x: w * 0.55, y: -12, width: 34, height: 24, rx: 4, fill: '#2f8f4e' }, g); }

    var TOOLS = {
      open: ['Open-end wrench', function (g) { dWrench(g, 'open', 230); }, -50, 230],
      box: ['Box-end wrench', function (g) { dWrench(g, 'box', 230); }, -40, 230],
      line: ['Line (flare-nut) wrench', function (g) { dWrench(g, 'line', 230); }, -40, 230],
      adj: ['Adjustable wrench', function (g) { dWrench(g, 'adj', 230); }, -50, 230],
      s6: ['6-point socket, 18 mm', dSocketTile(6, '18', false), -92, 90],
      s12: ['12-point socket, 18 mm', dSocketTile(12, '18', false), -92, 90],
      r6: ['Socket, right size', dSocketTile(6, '15', false), -92, 90],
      m12: ['12 mm socket', dSocketTile(6, '12mm', false), -92, 90],
      m13: ['13 mm socket', dSocketTile(6, '13mm', false), -92, 90],
      i12: ['1/2 inch socket', dSocketTile(6, '1/2', false), -92, 90],
      i916: ['9/16 inch socket', dSocketTile(6, '9/16', false), -92, 90],
      isock: ['Impact socket by itself', dSocketTile(6, '21mm', true), -92, 90],
      csock: ['Chrome socket', dSocketTile(6, '21mm', false), -92, 90],
      tstick: ['Torque stick', function (g) { dStick(g, 240); mk('text', { x: 150, y: 7, 'text-anchor': 'middle', class: 'boltfix-st', style: 'fill:#fff;font-size:17px' }, g).textContent = '65'; }, 0, 240],
      ratchet: ['Ratchet', function (g) { dRatchet(g, 240); }, -30, 240],
      breaker: ['Breaker bar', function (g) { dBreaker(g, 300); }, -20, 300],
      tw: ['Torque wrench', function (g) { dTorqueW(g, 290); }, -25, 290],
      ext: ['Extension', dExt, -125, 120],
      uj: ['Universal joint', dUJ, -75, 75],
      lock: ['Locking pliers', function (g) { dPliers(g, 1); }, -40, 255],
      bp: ['Ball-peen hammer', function (g) { var h = mk('g', { transform: 'rotate(90)' }, g); dHammer(h, 'bp', 200); }, 0, 260],
      db: ['Dead-blow hammer', function (g) { var h = mk('g', { transform: 'rotate(90)' }, g); dHammer(h, 'db', 200); }, 0, 260],
      sd: ['Flat screwdriver', dScrewdriver, -130, 130],
      gun: ['Impact gun, no stick', function (g) { var h = mk('g', { transform: 'translate(0,-66)' }, g); dGun(h); }, 0, 236, 0.75]
    };

    /* ---------- the jobs ---------- */
    var LOCK_FIX = 'Clamp on with <b>locking pliers</b> (Vise-Grips). They bite down and stay locked.';
    var TW_NO = { kind: 'no', pop: 'NO!', t: 'Never loosen with a torque wrench.', why: 'A torque wrench is a measuring tool. Using it as a big lever throws off its accuracy.', fix: 'A torque wrench is only for tightening to a spec at the end.' };
    var JOBS = {
      flare: {
        name: 'Brake line nut', card: 'A brake line screws into this bracket with a soft flare nut. Loosen the nut.',
        lesson: 'Brake line nut: a line (flare-nut) wrench. It slides over the line and grips almost all six sides.',
        scene: function (g) {
          mk('rect', { x: F.x - 230, y: F.y - 140, width: 460, height: 330, rx: 22, fill: '#6d7482', stroke: '#3d434f', 'stroke-width': 5 }, g);
          headG(g, '#c99a4a');
          mk('path', { d: 'M ' + F.x + ',' + F.y + ' C ' + F.x + ',' + (F.y - 160) + ' ' + (F.x - 120) + ',' + (F.y - 220) + ' ' + (F.x - 470) + ',' + (F.y - 250), fill: 'none', stroke: '#8f96a3', 'stroke-width': 30, 'stroke-linecap': 'round' }, g);
          mk('path', { d: 'M ' + (F.x - 6) + ',' + F.y + ' C ' + (F.x - 6) + ',' + (F.y - 160) + ' ' + (F.x - 126) + ',' + (F.y - 226) + ' ' + (F.x - 470) + ',' + (F.y - 258), fill: 'none', stroke: '#dfe3ea', 'stroke-width': 7 }, g);
          txt(g, 50, 150, 'brake line', 'boltfix-tag'); txt(g, F.x - 60, 590, 'flare nut', 'boltfix-tag');
        },
        stages: [{ ask: 'Drag (or tap) a wrench from the pegboard onto the flare nut.', wall: ['box', 'open', 'adj', 'line'], right: 'line', use: turnUse('line'), wrong: {
          box: { kind: 'no', pop: 'BLOCKED', t: 'The box-end wrench can’t get on.', why: 'A box-end wrench is a closed ring. The brake line runs right out of the nut, so the ring can’t get around it.', fix: 'Use a <b>line (flare-nut) wrench</b>: a box wrench with a slot, so it slides over the line.' },
          open: { kind: 'round', t: 'The open-end wrench rounded the nut.', why: 'Flare nuts are soft. An open-end wrench grips only two flats, so it spreads and chews the corners off.', fix: 'Use a <b>line (flare-nut) wrench</b>. It slides over the line and grips almost all the way around.' },
          adj: { kind: 'slip', t: 'The adjustable wrench slipped.', why: 'Its jaws have a little play. On a soft brake fitting they spread, slip, and round the nut, and your knuckles hit metal.', fix: 'Use a <b>line (flare-nut) wrench</b> that fits exactly. And pull a wrench toward you; don’t push it.' } } }]
      },
      rusty: {
        name: 'Rusty suspension bolt', card: 'Ten winters of road salt. This bolt takes about 150 ft-lb to break loose.',
        lesson: 'Rusty, tight bolt: a 6-point socket and a breaker bar. A longer handle means you push less.',
        scene: function (g) {
          mk('rect', { x: F.x - 300, y: F.y - 200, width: 600, height: 400, rx: 26, fill: '#6f675e', stroke: '#3d3832', 'stroke-width': 6 }, g);
          mk('rect', { x: F.x - 300, y: F.y - 200, width: 600, height: 400, rx: 26, fill: 'url(#bfrust)' }, g);
          mk('circle', { cx: F.x, cy: F.y, r: HR * 1.4, fill: '#8a7f73', stroke: '#4b443c', 'stroke-width': 4 }, g);
          headG(g, '#a3a9b4', true);
          txt(g, F.x - 70, 590, 'rusty bolt', 'boltfix-tag');
          if (st.si > 0) dSockTop(g, F.x, F.y, 70, 6, false);
        },
        stages: [
          { ask: 'Drag (or tap) a socket or wrench from the pegboard onto the bolt.', wall: ['s12', 's6', 'adj'], right: 's6', use: function (next) { sfx.clip(); say('<b>Good: 6-point socket on.</b> Its six flat sides push on the bolt’s flats, not the corners.', 'good'); next(); }, wrong: {
            s12: { kind: 'round', t: 'The 12-point socket slipped and rounded the bolt.', why: 'A 12-point socket grips near the corners. On a rusty, tight bolt the corners give way.', fix: 'Use the <b>6-point</b> socket. It grips the flat sides and rounds off fewer bolts.' },
            adj: { kind: 'slip', t: 'The adjustable wrench slipped.', why: 'An adjustable wrench has play in its jaws. On a very tight bolt it slips, rounds the head, and your knuckles hit metal.', fix: 'Use a <b>6-point socket</b> that fits exactly.' } } },
          { ask: 'Drag (or tap) a handle from the pegboard onto the socket.', wall: ['ratchet', 'tw', 'breaker'], right: 'breaker', use: leverUse, wrong: {
            ratchet: { kind: 'strain', t: 'The ratchet won’t budge it.', why: 'A ratchet handle is short (about 10 inches), so you would have to push about 180 pounds. Forcing a ratchet can also break its clicking gears.', fix: 'Use a <b>breaker bar</b>: a long handle with no ratchet, made for breaking tight bolts loose.' },
            tw: TW_NO } }]
      },
      angle: {
        name: 'Bolt behind the exhaust', card: 'This bracket bolt points down at an angle, and the exhaust pipe is in the way. The socket is already on.',
        lesson: 'Bolt at an angle: socket, then a universal joint, then an extension, then the ratchet.',
        scene: function (g) { drawAngle(g); },
        stages: [
          { ask: 'Drag (or tap) the next piece from the pegboard onto the socket.', wall: ['ratchet', 'ext', 'uj'], right: 'uj', use: function (next) { sfx.clip(); say('<b>Good: universal joint on.</b> It swivels, so the next piece can point down past the pipe.', 'good'); next(); }, wrong: {
            ratchet: { kind: 'no', pop: 'CLUNK', show: function (g) { angleRatchet(g, AS, 30, '#d33'); }, t: 'No room to swing.', why: 'Right on the socket, the ratchet points into the exhaust pipe. The handle can’t swing.', fix: 'Add a <b>universal joint</b> first. It swivels, so you can turn the bolt from an angle.' },
            ext: { kind: 'no', pop: 'CLUNK', show: function (g) { var e = axisPt(320); mk('line', { x1: AS.x, y1: AS.y, x2: e.x, y2: e.y, stroke: '#d33', 'stroke-width': 18, 'stroke-linecap': 'round', opacity: 0.85 }, g); }, t: 'The extension runs into the pipe.', why: 'An extension only reaches farther in a straight line, and that straight line hits the exhaust pipe.', fix: 'Put a <b>universal joint</b> (swivel) on first. Then an extension can point down past the pipe.' } } },
          { ask: 'Drag (or tap) the next piece onto the universal joint.', wall: ['ratchet', 'uj', 'ext'], right: 'ext', use: function (next) { sfx.clip(); say('<b>Good: extension on.</b> Now the tool comes out below the pipe, where there is room.', 'good'); next(); }, wrong: {
            ratchet: { kind: 'no', pop: 'CLUNK', show: function (g) { angleRatchet(g, AU, 30, '#d33'); }, t: 'Still no room.', why: 'The ratchet would sit right against the pipe, with no room to swing the handle.', fix: 'Add an <b>extension</b> so the ratchet sits down below the pipe, in open space.' },
            uj: { kind: 'no', pop: 'FLOP', t: 'One swivel is enough.', why: 'Two universal joints flop around and are hard to control.', fix: 'Add an <b>extension</b> to reach down past the pipe.' } } },
          { ask: 'Drag (or tap) a handle from the pegboard onto the extension.', wall: ['breaker', 'tw', 'ratchet'], right: 'ratchet', use: turnUse('ratchetE'), wrong: {
            breaker: { kind: 'no', pop: 'SNAP?', t: 'Too much force for a universal joint.', why: 'A breaker bar puts huge force through the swivel and can snap it. This bolt isn’t rusted tight.', fix: 'Use the <b>ratchet</b>.' },
            tw: TW_NO } }]
      },
      rounded: {
        name: 'Rounded-off bolt', card: 'Someone used the wrong tool on this heat shield bolt. Its corners are worn round.',
        lesson: 'Rounded bolt head: clamp locking pliers on tight, then turn.',
        scene: function (g) {
          mk('rect', { x: F.x - 300, y: F.y - 190, width: 600, height: 380, rx: 30, fill: '#b9bec7', stroke: '#6b717d', 'stroke-width': 5 }, g);
          for (var i = 0; i < 7; i++) mk('line', { x1: F.x - 280, y1: F.y - 160 + i * 52, x2: F.x + 280, y2: F.y - 160 + i * 52, stroke: '#a3a9b4', 'stroke-width': 10 }, g);
          headG(g, '#c5cad3'); st.head.setAttribute('d', cornerPath(F.x, F.y, HR, 0.45)); st.k = 0.45;
          txt(g, F.x - 80, 590, 'rounded bolt', 'boltfix-tag');
        },
        stages: [{ ask: 'Drag (or tap) a tool from the pegboard onto the rounded bolt.', wall: ['r6', 'open', 'lock', 'bp'], right: 'lock', use: squeezeUse, wrong: {
          r6: { kind: 'spin', t: 'The socket just spins.', why: 'A socket needs corners to push on, and these corners are gone.', fix: LOCK_FIX },
          open: { kind: 'slip', t: 'The wrench slipped off.', why: 'An open-end wrench needs two flat sides. A rounded head has none, so it slides off and your knuckles hit metal.', fix: LOCK_FIX },
          bp: { kind: 'no', pop: 'BONK', t: 'A hammer won’t turn a bolt.', why: 'Hitting the head only flattens it more, and the bolt still won’t turn.', fix: LOCK_FIX } } }]
      },
      sae: {
        name: 'Old truck bolt', card: 'The shop manual for this older truck says this bolt is 1/2 inch (SAE).',
        lesson: 'SAE (inches) goes with SAE, metric (mm) with metric. A “close” socket rounds bolts off.',
        scene: function (g) {
          mk('rect', { x: F.x - 300, y: F.y - 190, width: 600, height: 380, rx: 20, fill: '#3f6e8c', stroke: '#24445a', 'stroke-width': 6 }, g);
          mk('circle', { cx: F.x, cy: F.y, r: HR * 1.35, fill: '#8f96a3', stroke: '#454b57', 'stroke-width': 4 }, g);
          headG(g, '#c5cad3'); txt(g, F.x - 60, 590, '1/2" bolt', 'boltfix-tag');
        },
        stages: [{ ask: 'Drag (or tap) the socket that fits onto the 1/2 inch bolt.', wall: ['m12', 'm13', 'i12', 'i916'], right: 'i12', use: turnUse('i12'), wrong: {
          m12: { kind: 'no', pop: 'TOO SMALL', t: 'The 12 mm socket won’t go on.', why: '12 mm is a bit smaller than 1/2 inch, so it can’t fit over the bolt head.', fix: 'The bolt is SAE, so use the SAE size: <b>1/2 inch</b>.' },
          m13: { kind: 'round', wob: true, t: 'Close isn’t good enough.', why: '13 mm is a hair bigger than 1/2 inch. The socket wobbles, grips only the corners, and rounds them off.', fix: 'Match the system: an SAE bolt needs an SAE socket. Use <b>1/2 inch</b>.' },
          i916: { kind: 'round', wob: true, t: 'The 9/16 socket is too big.', why: '9/16 inch is bigger than 1/2 inch (1/2 = 8/16). The loose socket spins on the corners and rounds them off.', fix: 'Use <b>1/2 inch</b>, the exact size.' } } }]
      },
      lug: {
        name: 'Lug nuts with an impact gun', card: 'The wheel is back on and the tire is on the ground. Spec: 80 ft-lb.',
        lesson: 'Impact gun: a torque stick so it can’t over-tighten, then finish with a torque wrench set to spec (star pattern).',
        scene: function (g) { drawLug(g); },
        stages: [
          { ask: 'Drag (or tap) the piece for the impact gun onto the lug nut.', wall: ['isock', 'csock', 'tstick'], right: 'tstick', use: gunUse, wrong: {
            isock: { kind: 'custom', run: function (w, done) { overTight(true, done); }, t: 'Way too tight!', why: 'With no torque stick, an impact gun can slam a lug nut past 200 ft-lb. That stretches the stud and can warp the brake rotor.', fix: 'Put a <b>torque stick</b> on the gun. It flexes and stops the gun just under the spec.' },
            csock: { kind: 'custom', run: shatter, t: 'The chrome socket cracked apart!', why: 'Chrome sockets are hard and brittle. The hammering of an impact gun can crack them and send pieces flying.', fix: 'Only use <b>impact</b>-rated tools on an impact gun (black, thicker walls, and marked “impact”). Here: a <b>torque stick</b>.' } } },
          { ask: 'Drag (or tap) a tool onto the lug nut to finish it at 80 ft-lb.', wall: ['gun', 'breaker', 'tw'], right: 'tw', use: twUse, wrong: {
            gun: { kind: 'custom', run: function (w, done) { overTight(false, done); }, t: 'Way too tight!', why: 'Without the torque stick the gun hammers the nut far past 80 ft-lb.', fix: 'Finish with a <b>torque wrench</b> set to 80 ft-lb.' },
            breaker: { kind: 'no', pop: 'NO GAUGE', t: 'A breaker bar can’t measure.', why: 'It has no scale, so you can’t tell when you reach exactly 80 ft-lb.', fix: 'Finish with a <b>torque wrench</b> set to 80 ft-lb.' } } }]
      },
      hammer: {
        name: 'Rotor rusted to the hub', card: 'The brake rotor is rusted onto the hub. A few good hits will break the rust loose.',
        lesson: 'Stuck part: a dead-blow hammer hits hard without bouncing or denting.',
        scene: function (g) { drawRotor(g); },
        stages: [{ ask: 'Drag (or tap) a tool from the pegboard onto the rotor.', wall: ['bp', 'sd', 'db'], right: 'db', use: swingUse, wrong: {
          bp: { kind: 'custom', run: bounce, t: 'The steel hammer bounced and dented the rotor.', why: 'A ball-peen hammer is solid steel. It bounces back at you, chips metal, and dents parts.', fix: 'Use a <b>dead-blow hammer</b>. It is filled with shot, so it doesn’t bounce or dent.' },
          sd: { kind: 'no', pop: 'SNAP', t: 'A screwdriver is not a pry bar.', why: 'Prying or hammering on a screwdriver can snap the tip and send it flying.', fix: 'Use a <b>dead-blow hammer</b> to shake the rust loose.' } } }]
      }
    };

    /* ---------- scene pieces ---------- */
    function headG(g, color, rust) {
      st.headG = mk('g', {}, g); st.k = 0;
      st.head = mk('path', { d: cornerPath(F.x, F.y, HR, 0), fill: color, stroke: '#4b515d', 'stroke-width': 5 }, st.headG);
      st.rust = rust ? mk('path', { d: cornerPath(F.x, F.y, HR, 0), fill: 'url(#bfrust)' }, st.headG) : null;
      mk('circle', { cx: F.x, cy: F.y, r: HR * 0.5, fill: 'none', stroke: 'rgba(0,0,0,.18)', 'stroke-width': 3 }, st.headG);
    }
    var AH = { x: 330, y: 190 }, AU_ = [Math.cos(35 * Math.PI / 180), Math.sin(35 * Math.PI / 180)];
    function axisPt(d) { return { x: AH.x + AU_[0] * d, y: AH.y + AU_[1] * d }; }
    var AS = axisPt(80), AU = axisPt(104), AE = { x: AU.x, y: 520 }, PIPE = axisPt(260);
    function drawAngle(g) {
      mk('rect', { x: 20, y: 40, width: 1040, height: 70, fill: '#3a3f4b' }, g); txt(g, 700, 90, 'frame rail', 'boltfix-tag');
      var v = [-AU_[1], AU_[0]], b = function (s, d) { return (AH.x + v[0] * s - AU_[0] * d).toFixed(0) + ',' + (AH.y + v[1] * s - AU_[1] * d).toFixed(0); };
      mk('polygon', { points: [b(-150, 0), b(150, 0), b(150, 70), b(-150, 70)].join(' '), fill: '#7a8190', stroke: '#454b57', 'stroke-width': 4 }, g);
      var sock = function (d0, d1, w, fill) { var p = [axisPt(d0), axisPt(d1)]; mk('line', { x1: p[0].x, y1: p[0].y, x2: p[1].x, y2: p[1].y, stroke: fill, 'stroke-width': w }, g); };
      sock(0, 22, 52, '#c5cad3'); sock(22, 80, 62, '#b8bec8');
      if (st.si >= 1) { mk('circle', { cx: AU.x, cy: AU.y, r: 18, fill: '#8f96a3', stroke: ST, 'stroke-width': 3 }, g); }
      if (st.si >= 2) mk('line', { x1: AU.x, y1: AU.y + 10, x2: AE.x, y2: AE.y, stroke: '#b8bec8', 'stroke-width': 18 }, g);
      mk('circle', { cx: PIPE.x, cy: PIPE.y, r: 80, fill: '#6a5a4c', stroke: '#3b3029', 'stroke-width': 6 }, g);
      mk('circle', { cx: PIPE.x, cy: PIPE.y, r: 60, fill: '#2a2420' }, g);
      txt(g, PIPE.x + 95, PIPE.y + 10, 'exhaust pipe', 'boltfix-tag'); txt(g, 110, 360, 'bracket', 'boltfix-tag');
    }
    function angleRatchet(g, at, ang, tint) {
      var r = mk('g', { transform: 'translate(' + at.x + ',' + at.y + ') rotate(' + ang + ') scale(1.2)', opacity: 0.9 }, g); dRatchet(r, 220);
      if (tint) mk('rect', { x: -30, y: -30, width: 250, height: 60, rx: 20, fill: tint, opacity: 0.35 }, r);
    }
    var LUG = { x: 360, y: 330 };
    function drawLug(g) {
      mk('rect', { x: 60, y: 60, width: 170, height: 560, rx: 40, fill: '#25272c' }, g);
      for (var i = 0; i < 9; i++) mk('rect', { x: 70, y: 80 + i * 60, width: 150, height: 22, rx: 6, fill: '#33363d' }, g);
      mk('rect', { x: 228, y: 110, width: 60, height: 460, rx: 10, fill: '#a9afba', stroke: '#5c6270', 'stroke-width': 4 }, g);
      st.stud = mk('rect', { x: 288, y: LUG.y - 13, width: 100, height: 26, fill: '#c9a95a', stroke: '#7d6630', 'stroke-width': 2 }, g);
      mk('rect', { x: 288, y: 150, width: 70, height: 22, fill: '#c9a95a', opacity: 0.8 }, g); mk('rect', { x: 288, y: 490, width: 70, height: 22, fill: '#c9a95a', opacity: 0.8 }, g);
      st.nut = mk('rect', { x: 318, y: LUG.y - 34, width: 50, height: 68, rx: 6, fill: '#c5cad3', stroke: ST, 'stroke-width': 3 }, g);
      txt(g, 110, 52, 'tire', 'boltfix-tag'); txt(g, 300, 120, 'lug nut + stud', 'boltfix-tag');
    }
    var PV = { x: 456, y: 610 }, HL = 430;
    function drawRotor(g) {
      mk('rect', { x: 120, y: 230, width: 150, height: 200, rx: 12, fill: '#5d6472' }, g);
      mk('rect', { x: 270, y: 170, width: 32, height: 320, fill: '#7a8190' }, g);
      st.rotor = mk('g', {}, g);
      mk('rect', { x: 302, y: 200, width: 70, height: 260, fill: '#9aa0ad', stroke: '#5c6270', 'stroke-width': 3 }, st.rotor);
      mk('rect', { x: 372, y: 70, width: 34, height: 520, rx: 4, fill: '#a9afba', stroke: '#5c6270', 'stroke-width': 3 }, st.rotor);
      mk('rect', { x: 372, y: 70, width: 34, height: 520, rx: 4, fill: 'url(#bfrust)', opacity: 0.6 }, st.rotor);
      [250, 410].forEach(function (y) { mk('rect', { x: 290, y: y - 10, width: 120, height: 20, fill: '#c9a95a' }, g); });
      st.rustRing = mk('rect', { x: 296, y: 190, width: 14, height: 280, fill: '#a0522d' }, g);
      txt(g, 130, 140, 'hub', 'boltfix-tag'); txt(g, 420, 56, 'brake rotor', 'boltfix-tag'); txt(g, 120, 530, 'rust holds it here', 'boltfix-tag');
    }

    /* ---------- panel (job card + meter) ---------- */
    function panel() {
      var g = st.pan; g.innerHTML = ''; var J = st.job;
      mk('rect', { x: 1080, y: 20, width: 500, height: 620, rx: 18, fill: '#2b3040' }, g);
      txt(g, 1110, 70, 'JOB ' + (st.j + 1) + ' OF ' + st.jobs.length, 'boltfix-ph');
      wrap(J.name, 24).forEach(function (l, i) { txt(g, 1110, 116 + i * 36, l, 'boltfix-tag'); });
      wrap(J.card, 32).forEach(function (l, i) { txt(g, 1110, 200 + i * 34, l, 'boltfix-pt'); });
      st.met = mk('g', {}, g);
    }
    function meter(title, val, max, mark, markLbl, unit, okBelow) {
      var g = st.met; g.innerHTML = ''; var x = 1110, w = 440, y = 470;
      txt(g, x, y - 40, title, 'boltfix-pt');
      mk('rect', { x: x, y: y, width: w, height: 40, rx: 10, fill: '#11151d', stroke: '#5c6270', 'stroke-width': 2 }, g);
      var bad = okBelow ? val > mark : val > mark * 1.12;
      mk('rect', { x: x + 3, y: y + 3, width: Math.max(0, Math.min(1, val / max)) * (w - 6), height: 34, rx: 8, fill: bad ? '#e0453a' : '#3fbf6a' }, g);
      var mx = x + mark / max * w; mk('line', { x1: mx, y1: y - 8, x2: mx, y2: y + 48, stroke: '#ffe14d', 'stroke-width': 5 }, g);
      txt(g, Math.min(mx, x + w - 10), y + 78, markLbl, 'boltfix-pt', mx > x + w - 120 ? 'end' : 'middle').style.fill = '#ffe14d';
      txt(g, x, y + 130, Math.round(val) + NB + unit, 'boltfix-ph').style.fill = bad ? '#ff8a80' : '#9cf5b8';
    }

    /* ---------- the pegboard ---------- */
    function drawWall() {
      var g = st.wall; g.innerHTML = '';
      mk('rect', { x: 20, y: 655, width: 1560, height: 335, rx: 18, fill: '#c8a875' }, g);
      for (var yy = 675; yy < 985; yy += 34) for (var xx = 40; xx < 1570; xx += 34) mk('circle', { cx: xx, cy: yy, r: 4, fill: '#9c7f52' }, g);
      var keys = st.wallKeys, n = keys.length, gap = 22, tw = Math.min(360, (1520 - (n - 1) * gap) / n), x0 = 800 - (n * tw + (n - 1) * gap) / 2;
      keys.forEach(function (k, i) {
        var T = TOOLS[k], cx = x0 + i * (tw + gap) + tw / 2;
        var t = mk('g', { class: 'boltfix-tile', tabindex: 0, role: 'button', 'aria-label': T[0] }, g);
        mk('rect', { class: 'boltfix-card', x: cx - tw / 2, y: 672, width: tw, height: 300, rx: 16, fill: '#f6f1e6', stroke: '#8a6d40', 'stroke-width': 3 }, t);
        var s = Math.min(T[4] || 1.15, (tw - 50) / (T[3] - T[2]));
        T[1](mk('g', { transform: 'translate(' + (cx - (T[2] + T[3]) / 2 * s) + ',800) scale(' + s.toFixed(3) + ')' }, t));
        wrap(T[0], tw > 300 ? 24 : 18).forEach(function (l, j, a) { txt(t, cx, 930 + j * 30 - (a.length - 1) * 15, l, 'boltfix-lbl', 'middle'); });
        dragTile(t, k);
      });
      if (!st.busy) hi([].slice.call(g.querySelectorAll('.boltfix-tile')));
    }
    function dragTile(t, k) {
      var ghost = null, start = null, moved = 0;
      t.addEventListener('pointerdown', function (ev) {
        if (st.busy) return; ev.preventDefault(); FX.audio(); t.setPointerCapture(ev.pointerId);
        start = toSvg(ev); moved = 0;
        ghost = mk('g', { style: 'pointer-events:none;filter:drop-shadow(8px 14px 8px rgba(0,0,0,.4))' }, st.fx);
        var T = TOOLS[k]; T[1](mk('g', { transform: 'translate(' + (-(T[2] + T[3]) / 2) + ',0)' }, ghost));
        ghost.setAttribute('transform', 'translate(' + start.x + ',' + start.y + ')');
      });
      t.addEventListener('pointermove', function (ev) { if (!ghost) return; var p = toSvg(ev); moved = Math.max(moved, Math.hypot(p.x - start.x, p.y - start.y)); ghost.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ')'); });
      function up(ev) {
        if (!ghost) return; var p = toSvg(ev); ghost.remove(); ghost = null;
        if (ev.type === 'pointerup' && (moved < 12 || (p.y < 645 && p.x < 1065))) pick(k);
      }
      t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
      t.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !st.busy) { e.preventDefault(); FX.audio(); pick(k); } });
    }

    /* ---------- placing a tool on the fastener (for turning) ---------- */
    function place(k) {
      var rot = mk('g', {}, st.toolL), inner, c = F, start = 25;
      if (k === 'ratchetE') { c = AE; start = 75; inner = mk('g', { transform: 'translate(' + c.x + ',' + c.y + ') scale(1.2)' }, rot); dRatchet(inner, 220); }
      else {
        if (/^[smi]\d|^r6/.test(k)) dSockTop(rot, F.x, F.y, 70, k === 's12' ? 12 : 6, false);
        inner = mk('g', { transform: 'translate(' + F.x + ',' + F.y + ') scale(' + SCL + ')' }, rot);
        if (k === 'open' || k === 'box' || k === 'line' || k === 'adj') dWrench(inner, k, 200);
        else if (k === 'lock') { dPliers(inner, 1); start = 0; }
        else dRatchet(inner, 200);
      }
      mk('rect', { x: -60, y: -50, width: 300, height: 100, fill: 'transparent', class: 'boltfix-grab' }, inner);
      return { rot: rot, c: c, start: start };
    }
    function arrow(c, r) {
      var g = mk('g', {}, st.toolL);
      mk('path', { d: 'M ' + (c.x + r * 0.94) + ',' + (c.y - r * 0.34) + ' A ' + r + ' ' + r + ' 0 0 0 ' + (c.x + r * 0.34) + ',' + (c.y - r * 0.94), class: 'boltfix-arrow' }, g);
      mk('path', { d: 'M ' + (c.x + r * 0.34) + ',' + (c.y - r * 0.94) + ' l 36,-20 l -8,44 z', fill: '#ffcf33' }, g);
      return g;
    }
    /* drag a placed tool around its center. o: { P (from place), need (deg, negative = loosen), failAt, onFail, stall(), onStall, onRadial(dist), onDone } */
    function turnable(o) {
      var P = o.P, ang = 0, last = null, live = true, strainT = 0;
      function setR(a) { P.rot.setAttribute('transform', 'rotate(' + (P.start + a).toFixed(1) + ' ' + P.c.x + ' ' + P.c.y + ')'); }
      function turn(d, dist) {
        if (!live) return;
        if (o.onRadial && dist) o.onRadial(dist);
        if (d > 0) {
          ang = Math.min(30, ang + d); setR(ang);
          if (ang > 22 && !st.wrongWay) { st.wrongWay = true; mistake('Turned the wrong way (tightened)'); FX.tone(220, 0.12, 0.2, 'square'); say('<b>✗ That way tightens it.</b> Clockwise makes it tighter. <div class="rightans">Righty tighty, lefty loosey: turn it <b>counter-clockwise</b> to loosen.</div>', 'bad'); }
          return;
        }
        if (o.stall && o.stall()) {
          strainT += -d; setR(ang + Math.sin(strainT) * 2);
          if (strainT > 14) { strainT = 0; FX.noise(0.18, 0.22, 600); if (o.onStall) o.onStall(); }
          return;
        }
        var before = ang; ang += d; setR(ang);
        if (Math.floor(-ang / 12) > Math.floor(-before / 12)) sfx.click();
        if (o.failAt && ang < o.failAt) { live = false; pad(); o.onFail(); return; }
        if (ang < o.need) { live = false; pad(); o.onDone(); }
      }
      P.rot.addEventListener('pointerdown', function (ev) { if (!live) return; ev.preventDefault(); FX.audio(); P.rot.setPointerCapture(ev.pointerId); var p = toSvg(ev); last = Math.atan2(p.y - P.c.y, p.x - P.c.x); });
      P.rot.addEventListener('pointermove', function (ev) {
        if (last === null || !live) return; var p = toSvg(ev), a = Math.atan2(p.y - P.c.y, p.x - P.c.x), d = a - last;
        if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; last = a; turn(d * 180 / Math.PI, Math.hypot(p.x - P.c.x, p.y - P.c.y));
      });
      function up() { last = null; }
      P.rot.addEventListener('pointerup', up); P.rot.addEventListener('pointercancel', up);
      P.rot.setAttribute('tabindex', 0); P.rot.setAttribute('role', 'slider'); P.rot.setAttribute('aria-label', 'Tool handle. Left arrow turns counter-clockwise, right arrow clockwise.');
      P.rot.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-12); } else if (e.key === 'ArrowRight') { e.preventDefault(); turn(12); } else if (e.key === 'ArrowUp' && o.onRadial) { e.preventDefault(); o.onRadial(null, 2); } });
      pad([['↺', 'Turn counter-clockwise', function () { turn(-12); }], ['↻', 'Turn clockwise', function () { turn(12); }]]
        .concat(o.onRadial ? [['Slide hand out ▶', 'Slide your hand out along the bar', function () { if (live) o.onRadial(null, 2); }]] : []));
      setR(0);
      return { kill: function () { live = false; } };
    }

    /* ---------- right-tool interactions ---------- */
    function turnUse(k) {
      return function (next) {
        var P = place(k), arr = arrow(P.c, 230);
        if (k !== 'ratchetE') P.rot.insertBefore(st.headG, P.rot.firstChild);
        setStep('Drag the handle UP, along the arrow (counterclockwise), or tap ↺, to loosen it.'); hi([P.rot]);
        turnable({ P: P, need: -60, onDone: function () { arr.remove(); loose(P.c); next(); } });
      };
    }
    function loose(c) { sfx.clip(); FX.tone(660, 0.12, 0.12, 'sine'); pop(c.x, c.y - 200, 'LOOSE!', true); }
    function leverUse(next) {
      var PXI = 20, d = 8, P = { rot: mk('g', {}, st.toolL), c: F, start: 20 };
      dSockTop(P.rot, F.x, F.y, 70, 6, false);
      mk('rect', { x: F.x, y: F.y - 9, width: 24 * PXI + 20, height: 18, rx: 8, fill: M, stroke: ST, 'stroke-width': 2 }, P.rot);
      mk('circle', { cx: F.x, cy: F.y, r: 40, fill: M, stroke: ST, 'stroke-width': 3 }, P.rot);
      for (var i = 6; i <= 24; i += 6) { mk('line', { x1: F.x + i * PXI, y1: F.y - 14, x2: F.x + i * PXI, y2: F.y + 14, stroke: '#1c2030', 'stroke-width': 3 }, P.rot); txt(P.rot, F.x + i * PXI, F.y + 44, i + '"', 'boltfix-tag', 'middle'); }
      mk('rect', { x: F.x - 50, y: F.y - 50, width: 24 * PXI + 90, height: 100, fill: 'transparent', class: 'boltfix-grab' }, P.rot);
      var hand = mk('circle', { cx: F.x + d * PXI, cy: F.y, r: 26, fill: '#ffcf33', stroke: '#7a5200', 'stroke-width': 4, style: 'pointer-events:none' }, P.rot);
      var arr = arrow(F, 300), hinted = false;
      function push() { return 150 * 12 / d; }
      var ok = null;
      function upd() { var o = push() <= 100; if (o !== ok) { ok = o; if (o) { setStep('Drag the bar UP, along the arrow (counterclockwise), or tap ↺, to break the bolt loose.'); hi([P.rot]); } else { setStep('Slide the yellow hand dot out along the bar (or tap Slide hand out).'); hi([hand]); } } hand.setAttribute('cx', F.x + d * PXI); meter('Push needed (your strength: 100 lb)', push(), 320, 100, 'you', 'lb', true); }
      upd();
      say('The bolt needs <b>150 ft-lb</b> to break loose. Push needed = 150 ÷ (handle length in feet). <div class="rightans">The farther out you hold the bar, the less you have to push. Pull it toward you if you can.</div>', '');
      turnable({ P: P, need: -45,
        onRadial: function (dist, add) { d = Math.max(6, Math.min(24, add ? d + add : dist / PXI)); upd(); },
        stall: function () { return push() > 100; },
        onStall: function () { shake(hand, 1); if (!hinted) { hinted = true; say('<b>It won’t budge: you would need to push ' + Math.round(push()) + ' pounds.</b> <div class="rightans">Slide your hand out toward the end of the bar. More length = more leverage = less push.</div>', ''); } },
        onDone: function () { arr.remove(); FX.noise(0.3, 0.5, 2500); pop(F.x, F.y - 200, 'CRACK! LOOSE', true); say('<b>Broke it loose!</b> At ' + Math.round(d) + ' inches you only had to push about ' + Math.round(push()) + ' pounds. Twice the handle length = half the push.', 'good'); next(); } });
      P.rot.insertBefore(st.headG, P.rot.firstChild);
    }
    function squeezeUse(next) {
      var t = 0, holder = mk('g', {}, st.toolL), inner = mk('g', { transform: 'translate(' + F.x + ',' + F.y + ') scale(' + SCL + ')' }, holder);
      var drag = false;
      function draw() { inner.innerHTML = ''; var e = dPliers(inner, t); mk('circle', { cx: e.ex, cy: e.ey, r: 42, fill: 'transparent', class: 'boltfix-grab' }, inner); }
      draw(); setStep('Drag the bottom pliers handle UP until it locks (or tap Squeeze).'); hi([holder]);
      pad([['Squeeze ▲', 'Squeeze the pliers handle up', function () { if (t < 1) { t = Math.min(1, t + 0.25); draw(); if (t >= 1) lockDone(); } }]]);
      holder.addEventListener('pointerdown', function (ev) { ev.preventDefault(); FX.audio(); holder.setPointerCapture(ev.pointerId); drag = true; });
      holder.addEventListener('pointermove', function (ev) {
        if (!drag) return; var p = toSvg(ev), ly = (p.y - F.y) / SCL; t = Math.max(t, Math.min(1, 1 - (ly - 30) / 70)); draw();
        if (t > 0.95) { drag = false; t = 1; draw(); lockDone(); }
      });
      holder.addEventListener('pointerup', function () { drag = false; }); holder.addEventListener('pointercancel', function () { drag = false; });
      holder.setAttribute('tabindex', 0); holder.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp' && t < 1) { e.preventDefault(); t = Math.min(1, t + 0.25); draw(); if (t >= 1) lockDone(); } });
      function lockDone() {
        pad(); sfx.clip(); FX.tone(300, 0.08, 0.3, 'square'); pop(F.x, F.y - 200, 'LOCKED', true); holder.remove();
        say('<b>Locked on.</b> The jaws bite into the round head and stay clamped.', 'good');
        turnUse('lock')(next);
      }
    }
    function gunRig(what) {
      var g = mk('g', {}, st.toolL), x = 318;
      mk('rect', { x: x - 6, y: LUG.y - 44, width: 80, height: 88, rx: 8, fill: what === 'csock' ? 'url(#bfs)' : '#2b2e35', stroke: ST, 'stroke-width': 2 }, g);
      x += 74;
      if (what === 'tstick') { st.stick = mk('g', { transform: 'translate(' + x + ',' + LUG.y + ')' }, g); dStick(st.stick, 220); x += 220; }
      var gun = mk('g', { transform: 'translate(' + x + ',' + LUG.y + ') scale(1.3)' }, g); dGun(gun);
      mk('rect', { x: 0, y: -50, width: 240, height: 230, fill: 'transparent', class: 'boltfix-hold' }, gun);
      return g;
    }
    function hold(el, step, onTick) {
      var iv = null;
      function go(ev) { if (ev) { ev.preventDefault(); el.setPointerCapture(ev.pointerId); } FX.audio(); if (!iv) iv = setInterval(function () { if (onTick() === false) stop(); }, step); st.timers.push(iv); }
      function stop() { clearInterval(iv); iv = null; }
      el.addEventListener('pointerdown', go); el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop);
      el.setAttribute('tabindex', 0); el.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (onTick() === false) stop(); } });
    }
    function gunUse(next) {
      var g = gunRig('tstick'), v = 0, n = 0; meter('Lug nut tightness', 0, 240, 80, 'spec 80', 'ft-lb');
      setStep('Press and hold the impact gun.'); hi([g]);
      hold(g, 50, function () {
        if (v >= 65) return false;
        v = Math.min(65, v + 2.2); n++; if (n % 3 === 0) FX.noise(0.09, 0.25, 1400); meter('Lug nut tightness', v, 240, 80, 'spec 80', 'ft-lb');
        if (!RM) st.stick.setAttribute('transform', 'translate(' + (318 + 74) + ',' + (LUG.y + (n % 2 ? 2 : -2)) + ')');
        if (v >= 65) { FX.tone(140, 0.2, 0.2, 'sawtooth'); pop(560, 200, 'STICK FLEXES', true); say('<b>The torque stick flexed and stopped the gun at 65 ft-lb,</b> just under the spec. No stretched studs.', 'good'); later(function () { g.remove(); next(); }, 1200); return false; }
      });
    }
    function twUse(next) {
      var g = mk('g', {}, st.toolL), v = 65, r = mk('g', { transform: 'translate(' + LUG.x + ',' + LUG.y + ') rotate(62) scale(1.3)' }, g); dTorqueW(r, 260);
      mk('rect', { x: -30, y: -40, width: 300, height: 80, fill: 'transparent', class: 'boltfix-hold' }, r);
      meter('Lug nut tightness', v, 240, 80, 'spec 80', 'ft-lb');
      setStep('Press and hold the torque wrench handle until it clicks.'); hi([g]);
      hold(g, 50, function () {
        if (v >= 80) return false; v = Math.min(80, v + 0.6); meter('Lug nut tightness', v, 240, 80, 'spec 80', 'ft-lb');
        if (v >= 80) { sfx.click(); later(sfx.click, 90); pop(LUG.x + 120, 200, 'CLICK!', true); say('<b>Click: 80 ft-lb, right on spec.</b> On a real car, do every nut this way in a star pattern.', 'good'); later(function () { next(); }, 900); return false; }
      });
    }
    function hammerRig(type) {
      var g = mk('g', {}, st.toolL), h = mk('g', { transform: 'translate(' + PV.x + ',' + PV.y + ')' }, g); dHammer(h, type, HL);
      return { g: g, set: function (a) { g.setAttribute('transform', 'rotate(' + a.toFixed(1) + ' ' + PV.x + ' ' + PV.y + ')'); } };
    }
    function animA(R, from, to, ms, cb) { if (RM) { R.set(to); return cb(); } var t0 = performance.now(); (function f(now) { var k = Math.min(1, (now - t0) / ms); R.set(from + (to - from) * k); if (k < 1) requestAnimationFrame(f); else cb(); })(t0); }
    function swingUse(next) {
      var R = hammerRig('db'), a = 15, hits = 0, drag = false; R.set(a);
      mk('rect', { x: -70, y: -HL - 50, width: 140, height: HL + 60, fill: 'transparent', class: 'boltfix-grab' }, R.g.firstChild);
      setStep('Drag the hammer back to the RIGHT, then let go (or use the buttons).'); hi([R.g]);
      pad([['Pull back ▶', 'Pull the hammer back to the right', function () { if (st.busy2) return; a = Math.min(75, a + 15); R.set(a); }],
        ['Let go ✋', 'Let go of the hammer', function () { if (st.busy2) return; drag = true; release(); }]]);
      R.g.addEventListener('pointerdown', function (ev) { if (st.busy2) return; ev.preventDefault(); FX.audio(); R.g.setPointerCapture(ev.pointerId); drag = true; });
      R.g.addEventListener('pointermove', function (ev) { if (!drag) return; var p = toSvg(ev); a = Math.max(0, Math.min(75, Math.atan2(p.x - PV.x, PV.y - p.y) * 180 / Math.PI)); R.set(a); });
      function release() {
        if (!drag) return; drag = false;
        if (a < 30) { say('Pull it back farther for a good hit.', ''); return; }
        st.busy2 = true;
        animA(R, a, 0, 160, function () {
          hits++; FX.noise(0.25, 0.6, 400); FX.tone(70, 0.25, 0.5, 'sine'); shake(st.rotor, 1);
          for (var i = 0; i < 8; i++) { var f = mk('circle', { cx: 303, cy: rnd(200, 460), r: rnd(3, 7), fill: '#a0522d' }, st.fx); if (!RM) f.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + rnd(-40, 40) + 'px,' + rnd(120, 260) + 'px)', opacity: 0 }], { duration: 900, fill: 'forwards' }); }
          pop(560, 150, 'THUD', true);
          if (hits < 3) { a = 15; later(function () { animA(R, 0, 15, 200, function () { st.busy2 = false; }); }, 250); return say('<b>Thud.</b> No bounce: the shot inside soaks it up. Hit ' + hits + ' of 3.', 'good'); }
          st.rustRing.remove(); R.g.remove(); pad();
          if (!RM) st.rotor.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(160px,0)' }], { duration: 700, fill: 'forwards' });
          pop(560, 150, 'LOOSE!', true); st.busy2 = false; next();
        });
      }
      R.g.addEventListener('pointerup', release); R.g.addEventListener('pointercancel', release);
      R.g.setAttribute('tabindex', 0); R.g.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); a = Math.min(75, a + 15); R.set(a); } else if (e.key === 'ArrowLeft' || e.key === ' ') { e.preventDefault(); drag = true; release(); } });
    }

    /* ---------- wrong-tool animations ---------- */
    function grind(c, reshape, cb) {
      FX.noise(0.9, 0.35, 5000);
      for (var i = 0; i < 5; i++) later(function () { FX.sparks(st.fx, c.x + rnd(-HR, HR), c.y + rnd(-HR, HR), 8); }, i * 160);
      var k0 = st.k, t0 = performance.now();
      if (reshape) (function f(now) { var k = Math.min(1, (now - t0) / 900), kk = k0 + (0.45 - k0) * k; st.head.setAttribute('d', cornerPath(F.x, F.y, HR, kk)); if (st.rust) st.rust.setAttribute('d', cornerPath(F.x, F.y, HR, kk)); if (k < 1 && st.head.isConnected) requestAnimationFrame(f); })(t0);
      later(cb, 1000);
    }
    function knuckle(x, y) {
      var r = mk('rect', { x: 20, y: 20, width: 1040, height: 620, rx: 18, fill: '#e0261b', opacity: 0 }, st.fx);
      r.animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.15 }, { opacity: 0 }], { duration: 650, fill: 'forwards' }); later(function () { r.remove(); }, 700);
      FX.tone(90, 0.3, 0.4, 'square'); FX.noise(0.15, 0.5, 2000); pop(x, y, 'KNUCKLE BUST!');
      shake(svg.closest('.simwrap'), 2);
    }
    function overTight(fromStick, done) {
      var g = gunRig('isock'), v = 0, n = 0;
      (function tick() {
        v += 9; n++; if (n % 2) FX.noise(0.08, 0.3, 1400); meter('Lug nut tightness', Math.min(v, 220), 240, 80, 'spec 80', 'ft-lb');
        if (v < 220) return later(tick, 40);
        st.stud.setAttribute('fill', '#e0453a'); st.stud.style.transformOrigin = '288px ' + LUG.y + 'px'; if (!RM) st.stud.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(1.06)' }], { duration: 400, fill: 'forwards' });
        pop(560, 200, 'TOO TIGHT!'); FX.tone(110, 0.4, 0.3, 'sawtooth'); later(function () { g.remove(); done(); }, 600);
      })();
    }
    function shatter(w, done) {
      var g = gunRig('csock'), n = 0;
      (function tick() {
        n++; FX.noise(0.08, 0.3, 1400); if (n < 8) return later(tick, 60);
        g.firstChild.remove(); FX.explode(svg, st.fx, LUG.x + 30, LUG.y, false);
        for (var i = 0; i < 7; i++) { var s = mk('polygon', { points: '0,0 18,4 8,20', fill: '#dfe3ea', transform: 'translate(' + (LUG.x + 30) + ',' + LUG.y + ')' }, st.fx); if (!RM) s.animate([{ transform: 'translate(' + (LUG.x + 30) + 'px,' + LUG.y + 'px)' }, { transform: 'translate(' + (LUG.x + 30 + rnd(-300, 300)) + 'px,' + (LUG.y + rnd(-260, 260)) + 'px) rotate(' + rnd(-400, 400) + 'deg)', opacity: 0 }], { duration: 900, fill: 'forwards' }); }
        later(function () { g.remove(); done(); }, 2400);
      })();
    }
    function bounce(w, done) {
      var R = hammerRig('bp'); R.set(55);
      animA(R, 55, 0, 170, function () {
        FX.tone(1800, 0.25, 0.2, 'triangle'); FX.tone(2400, 0.2, 0.15, 'triangle'); FX.sparks(st.fx, 410, 160, 12);
        mk('ellipse', { cx: 408, cy: 160, rx: 6, ry: 18, fill: '#4b515d' }, st.scene); pop(600, 150, 'BOING!');
        animA(R, 0, 50, 260, function () { later(function () { R.g.remove(); done(); }, 500); });
      });
    }

    /* ---------- flow ---------- */
    function mistake(what) { st.mistakes++; st.log.push(st.job.name + ': ' + what); showStats(); }
    function bad(w) { say('<b>✗ ' + w.t + '</b> ' + w.why + ' <div class="rightans">' + w.fix + '</div>', 'bad'); }
    function pick(k) {
      if (st.busy) return; var S = st.job.stages[st.si];
      if (k === S.right) { st.busy = true; drawWallOff(); hi([]); fb.innerHTML = ''; return S.use(nextStage); }
      var w = S.wrong[k]; if (!w) return;
      if (w.kind === 'no') {
        mistake(TOOLS[k][0]); FX.tone(160, 0.2, 0.25, 'square'); pop(F.x, 120, w.pop || 'NOPE'); shake(st.scene, 2);
        if (w.show) { var tmp = mk('g', {}, st.toolL); w.show(tmp); later(function () { tmp.remove(); }, 1600); }
        setStep('Try a different tool: tap or drag it from the pegboard.');
        return bad(w);
      }
      st.busy = true; drawWallOff(); hi([]); fb.innerHTML = '';
      function after() { bad(w); later(function () { st.met.innerHTML = ''; }, 2500); later(function () { redraw(); st.busy = false; drawWall(); setStep('Try a different tool: tap or drag it from the pegboard.'); }, 400); }
      if (w.kind === 'custom') { mistake(TOOLS[k][0]); setStep('Watch what happens.'); return w.run(w, after); }
      var P = place(k), arr = arrow(P.c, 230);
      if (w.wob && !RM) P.rot.firstChild.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(6px,-4px)' }, { transform: 'translate(-6px,4px)' }, { transform: 'translate(0,0)' }], { duration: 260, iterations: 3 });
      setStep('Drag the handle UP, along the arrow (counterclockwise), or tap ↺, to loosen it.'); hi([P.rot]);
      if (w.kind === 'strain') {
        meter('Push needed (your strength: 100 lb)', 180, 320, 100, 'you', 'lb', true);
        var tries = 0;
        return turnable({ P: P, need: -999, stall: function () { return true; }, onStall: function () { if (++tries === 3) { hi([]); setStep('Watch what happens.'); arr.remove(); FX.tone(95, 0.4, 0.4, 'sawtooth'); pop(F.x, 120, 'CREAK!'); mistake(TOOLS[k][0]); P.rot.remove(); after(); } } });
      }
      turnable({ P: P, need: -999, failAt: w.kind === 'spin' ? -45 : -22, onFail: function () {
        hi([]); setStep('Watch what happens.'); arr.remove(); mistake(TOOLS[k][0]);
        shake(st.scene, 2);
        pop(F.x, 120, w.kind === 'spin' ? 'SPINS!' : w.kind === 'slip' ? 'SLIPPED!' : 'ROUNDED!');
        if (w.kind === 'slip') later(function () { knuckle(F.x + 300, F.y + 220); }, 250);
        grind(F, w.kind !== 'spin' && st.k < 0.4, function () { P.rot.remove(); after(); });
      } });
    }
    function drawWallOff() { [].forEach.call(st.wall.querySelectorAll('.boltfix-tile'), function (t) { t.classList.add('off'); }); }
    function redraw() { pad(); st.scene.innerHTML = ''; st.toolL.innerHTML = ''; st.fx.innerHTML = ''; st.job.scene(st.scene); }
    function nextStage() {
      st.si++; hi([]); pad(); setStep('Watch: the job is moving on.');
      if (st.si < st.job.stages.length) { later(function () { redraw(); startStage(); }, 900); return; }
      later(function () {
        var last = st.j === st.jobs.length - 1;
        setStep(last ? 'Tap See my results.' : 'Tap Next job.');
        say('<b>Job done!</b> ' + st.job.lesson, 'good');
        act.innerHTML = '<button class="btn primary boltfix-next" type="button">' + (last ? 'See my results' : 'Next job →') + '</button>';
        hi([act.querySelector('.boltfix-next')]); act.querySelector('.boltfix-next').onclick = function () { ui.stopTalk(); act.innerHTML = ''; st.j++; if (st.j >= st.jobs.length) done(); else startJob(); };
      }, 900);
    }
    function startStage() {
      var S = st.job.stages[st.si]; st.busy = false; st.wallKeys = shuffle(S.wall); drawWall();
      st.met.innerHTML = ''; setStep(S.ask);
    }
    function startJob() {
      st.timers.forEach(clearTimeout); st.timers = [];
      st.job = JOBS[st.jobs[st.j]]; st.si = 0; st.wrongWay = false; st.busy2 = false; pad();
      svg.innerHTML = '';
      mk('defs', {}, svg).innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="bfm" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8c929e"/><stop offset=".4" stop-color="#eef1f5"/><stop offset=".65" stop-color="#c3c8d1"/><stop offset="1" stop-color="#7d8390"/></linearGradient>' +
        '<linearGradient id="bfs" x1="0" x2="1"><stop offset="0" stop-color="#8c929e"/><stop offset=".35" stop-color="#eef1f5"/><stop offset=".6" stop-color="#c3c8d1"/><stop offset="1" stop-color="#7d8390"/></linearGradient>' +
        '<radialGradient id="bfring"><stop offset=".55" stop-color="#7d8390"/><stop offset=".8" stop-color="#e3e7ee"/><stop offset="1" stop-color="#9aa0ad"/></radialGradient>' +
        '<pattern id="bfrust" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="7" cy="9" r="6" fill="#a0522d" opacity=".65"/><circle cx="22" cy="21" r="5" fill="#8b3a1a" opacity=".55"/><circle cx="24" cy="5" r="3" fill="#b8642e" opacity=".6"/></pattern>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#d9d4cc' }, svg);
      mk('rect', { x: 20, y: 20, width: 1040, height: 620, rx: 18, fill: '#4a5160' }, svg);
      st.scene = mk('g', {}, svg); st.toolL = mk('g', {}, svg); st.pan = mk('g', {}, svg); st.wall = mk('g', {}, svg); st.fx = mk('g', {}, svg);
      st.job.scene(st.scene); panel(); fb.innerHTML = ''; act.innerHTML = ''; showStats(); startStage();
    }
    function done() {
      setStep('Tap Do it again to play again.');
      var pct = Math.max(0, 100 - st.mistakes * 10); ui.setBest('sim:boltfix', pct); if (!st.mistakes) ui.confetti();
      var lessons = st.jobs.map(function (k) { return '<li>' + ui.esc(JOBS[k].lesson) + '</li>'; }).join('');
      say('<b>🧰 All ' + st.jobs.length + ' jobs done!</b> Mistakes: ' + st.mistakes + '.' +
        (st.log.length ? '<ul style="margin:6px 0 0 18px;padding:0">' + st.log.map(function (l) { return '<li>' + ui.esc(l) + '</li>'; }).join('') + '</ul>' : ' A clean run!') +
        '<div class="rightans"><b>Remember:</b><ul style="margin:4px 0 0 18px;padding:0">' + lessons + '<li>Righty tighty, lefty loosey. Pull a wrench toward you; don’t push it.</li></ul></div>', 'good');
      act.innerHTML = '<button class="btn primary boltfix-again" type="button">Do it again</button>';
      hi([act.querySelector('.boltfix-again')]); act.querySelector('.boltfix-again').onclick = reset;
      stats.innerHTML = '<span>Jobs: ' + st.jobs.length + '</span><span>Mistakes: ' + st.mistakes + '</span>';
    }
    function reset() {
      ui.stopTalk(); if (st) st.timers.forEach(clearTimeout);
      st = { j: 0, mistakes: 0, log: [], timers: [], jobs: shuffle(Object.keys(JOBS)).slice(0, JOBS_PER_RUN) };
      startJob();
    }
    reset();
  };
})();

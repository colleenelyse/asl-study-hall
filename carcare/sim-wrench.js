/* asl.cool/carcare: Wrench workshop (2026-12-09).
   Six short shop jobs. The student drags a wrench or pliers off the pegboard onto the job, then USES it:
   slides an open-end wrench on from the side (under a pipe), picks the right end of a combination wrench,
   pulls a box-end wrench toward them (pushing = slip + knuckle BONK), rolls an adjustable wrench's thumb wheel
   until the jaw is snug, moves a slip-joint pivot to the wide jaw size, snips a zip tie with dikes, and fishes
   a dropped nut out of a gap with needle-nose pliers. Wrong tools fail on screen (slip, spin, blocked, won't fit,
   just pinches) and then say why + the right tool. Facts only from the Tools unit notes (data1.js).
   Not repeated here (already in sim-boltfix.js): line wrench, locking pliers on a rounded bolt, 6 vs 12 point,
   SAE vs metric sockets. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'wrench', unit: 'tools', icon: '🔧', title: 'Wrench workshop', sub: 'Pick the wrench or pliers that fit the job, set it snug, and pull, don’t push.' });

(function () {
  function css() {
    if (document.getElementById('wrench-css')) return;
    var s = document.createElement('style'); s.id = 'wrench-css';
    s.textContent =
      '.sim .wrench-tile{cursor:grab}.sim .wrench-tile:hover .wrench-card{fill:#fffdf6}.sim .wrench-tile:focus{outline:none}.sim .wrench-tile:focus .wrench-card{stroke:#2f6fd6;stroke-width:6}' +
      '.sim .wrench-tile.off{opacity:.55;cursor:default}' +
      '.sim .wrench-grab{cursor:grab}.sim .wrench-end{cursor:pointer}' +
      '.sim .wrench-lbl{font:800 26px system-ui,sans-serif;fill:#1f2630;pointer-events:none}' +
      '.sim .wrench-tag{font:800 26px system-ui,sans-serif;fill:#fff;stroke:#1c2030;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
      '.sim .wrench-pt{font:700 25px system-ui,sans-serif;fill:#e8ecf2;pointer-events:none}' +
      '.sim .wrench-ph{font:900 30px system-ui,sans-serif;fill:#ffe14d;pointer-events:none}' +
      '.sim .wrench-pop{font:900 64px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:9px;paint-order:stroke;pointer-events:none}' +
      '.sim .wrench-pop.good{fill:#7dffa8;stroke:#0d4a22}' +
      '.sim .wrench-arrow{fill:none;stroke:#ffcf33;stroke-width:8;stroke-dasharray:16 12;animation:wrenchdash 1s linear infinite;pointer-events:none}@keyframes wrenchdash{to{stroke-dashoffset:-56}}' +
      '.wrench-pad{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px}.wrench-pad:empty{display:none}.wrench-pad button{min-width:64px;min-height:52px;font:800 20px system-ui,sans-serif;padding:10px 18px;border-radius:12px;border:3px solid var(--line);background:var(--card2);color:var(--ink);touch-action:manipulation;user-select:none;-webkit-user-select:none}' +
      '@media (prefers-reduced-motion:reduce){.sim .wrench-arrow{animation:none}}';
    document.head.appendChild(s);
  }

  var F = { x: 560, y: 320 };   /* the fastener in the scene */
  var SCL = 2;                  /* tool units -> scene pixels (tool drawings use a nut 40 across the flats) */
  var HR = 23.1 * SCL;          /* hex radius in the scene */
  var NB = ' ';
  var M = 'url(#wrm)', DK = '#23272f', ST = '#4b515d';
  var GEN = 0;

  CC.sims.wrench = function (box, ui) {
    css();
    var FX = CC.simFx, mk = FX.mk, rnd = FX.rnd, sfx = FX.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var st = null;

    box.innerHTML = '<div class="simbar"><div class="simstep wrench-step"></div><div class="simstats wrench-stats"></div></div>' +
      '<div class="simwrap"><svg class="sim wrench-svg" viewBox="0 0 1600 1000" style="touch-action:none" aria-label="A shop job and a pegboard of wrenches and pliers"></svg></div>' +
      '<div class="wrench-pad" role="group" aria-label="Tool buttons"></div><div class="simfb wrench-fb"></div><div class="actions wrench-act"></div>';
    var padEl = box.querySelector('.wrench-pad');
    var svg = box.querySelector('.wrench-svg'), stepEl = box.querySelector('.wrench-step'), fb = box.querySelector('.wrench-fb'), act = box.querySelector('.wrench-act'), stats = box.querySelector('.wrench-stats');

    /* ---------- small helpers ---------- */
    /* on-screen buttons for every drag (tap or click instead of dragging): list of [label, aria label, fn] */
    function pad(list) {
      padEl.innerHTML = '';
      (list || []).forEach(function (b) {
        var e = document.createElement('button'); e.type = 'button'; e.textContent = b[0]; e.setAttribute('aria-label', b[1]);
        e.addEventListener('click', function () { FX.audio(); b[2](); }); padEl.appendChild(e);
      });
    }
    function speak(s) { return s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/ /g, ' ').replace(/(\d)"/g, '$1 inch').replace(/(\d) ?mm\b/g, '$1 millimeter').replace(/[▼]/g, '').replace(/\s+/g, ' ').trim(); }
    function say(html, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(speak(html), 'Read'); }
    function hi(list) { [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); }); (list || []).forEach(function (e) { if (e) e.classList.add('cc-next'); }); }
    function setStep(msg) { stepEl.innerHTML = '<b>' + ui.esc(msg) + '</b> ' + ui.sayBtn(speak(msg)); }
    function showStats() { stats.innerHTML = '<span>Job ' + Math.min(st.j + 1, st.jobs.length) + ' of ' + st.jobs.length + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function later(fn, ms) { var id = setTimeout(fn, ms); st.timers.push(id); return id; }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function txt(g, x, y, s, cls, anchor) { var t = mk('text', { x: x, y: y, class: cls || 'wrench-lbl', 'text-anchor': anchor || 'start' }, g); t.textContent = s; return t; }
    function wrap(s, n) { var out = [], line = ''; s.split(' ').forEach(function (w) { if ((line + ' ' + w).trim().length > n) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); }); if (line) out.push(line); return out; }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function pop(x, y, word, good) {
      var t = mk('text', { x: x, y: y, 'text-anchor': 'middle', class: 'wrench-pop' + (good ? ' good' : '') }, st.fx); t.textContent = word;
      if (!RM) t.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'translateY(0)', offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' });
      later(function () { t.remove(); }, 1700);
    }
    function shake(el, n) { if (!RM && el) el.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-7px,2px)' }, { transform: 'translate(7px,-2px)' }, { transform: 'translate(0,0)' }], { duration: 180, iterations: n || 2 }); }
    function tween(ms, fn, done) {
      var gen = st.gen;
      if (RM) { fn(1); if (done) done(); return; }
      var t0 = performance.now();
      (function f(now) { if (gen !== st.gen) return; var q = Math.min(1, Math.max(0, (now - t0) / ms)); fn(q); if (q < 1) requestAnimationFrame(f); else if (done) done(); })(t0);
    }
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

    /* ---------- tool drawings (tool units: the working end sits at 0,0 and the handle runs toward +x) ---------- */
    function openHead(g) { mk('path', { d: 'M 50,-20 C 40,-46 10,-48 -12,-46 L -40,-36 L -48,-22 L -20,-20 L 26,-20 L 26,20 L -20,20 L -48,22 L -40,36 L -12,46 C 10,48 40,46 50,20 Z', fill: M, stroke: ST, 'stroke-width': 2 }, g); }
    function boxHead(g) {
      mk('rect', { x: 18, y: -16, width: 30, height: 32, fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('circle', { cx: 0, cy: 0, r: 36, fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('polygon', { points: polyStar(0, 0, 25, 12), fill: DK }, g);
    }
    function dWrench(g, type, L) {
      mk('rect', { x: 30, y: -12, width: L - 30, height: 24, rx: 12, fill: M, stroke: ST, 'stroke-width': 2 }, g);
      if (type === 'open') openHead(g);
      else if (type === 'box') boxHead(g);
      else { /* adjustable (pegboard look) */
        mk('path', { d: 'M 56,-20 C 40,-52 10,-54 -12,-52 L -40,-36 L -48,-22 L -20,-20 L 26,-20 L 26,20 L -20,20 L -48,22 L -40,36 L -12,52 C 10,54 40,52 56,20 Z', fill: M, stroke: ST, 'stroke-width': 2 }, g);
        mk('circle', { cx: 34, cy: 30, r: 11, fill: '#9aa0ad', stroke: ST, 'stroke-width': 2 }, g);
        for (var i = -8; i <= 8; i += 4) mk('line', { x1: 34 + i, y1: 20, x2: 34 + i, y2: 40, stroke: ST, 'stroke-width': 1.5 }, g);
        mk('line', { x1: -20, y1: 20, x2: 26, y2: 20, stroke: '#666c78', 'stroke-width': 3 }, g);
      }
    }
    function dCombo(g, L) {
      mk('rect', { x: 30, y: -12, width: L - 60, height: 24, rx: 12, fill: M, stroke: ST, 'stroke-width': 2 }, g);
      boxHead(g);
      openHead(mk('g', { transform: 'translate(' + L + ',0) scale(-1,1)' }, g));
    }
    /* adjustable with a moving jaw: gap = extra opening in tool units (0 = snug on a 40-across nut) */
    function dAdj(g, gap, L) {
      mk('rect', { x: 50, y: -12, width: L - 50, height: 24, rx: 12, fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('path', { d: 'M 24,-24 L 64,-24 L 64,62 Q 44,72 24,62 Z', fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('path', { d: 'M 60,-20 C 50,-54 12,-58 -12,-54 L -40,-38 L -48,-24 L -20,-20 L 24,-20 Z', fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('path', { d: 'M 24,' + (20 + gap) + ' L -20,' + (20 + gap) + ' L -48,' + (24 + gap) + ' L -40,' + (36 + gap) + ' L -12,' + (44 + gap) + ' L 24,' + (44 + gap) + ' Z', fill: '#b8bec8', stroke: ST, 'stroke-width': 2 }, g);
    }
    function dRatchet(g, L) {
      mk('rect', { x: 20, y: -10, width: L - 20, height: 20, rx: 9, fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('rect', { x: L - 75, y: -13, width: 75, height: 26, rx: 12, fill: '#b3262c' }, g);
      mk('circle', { cx: 0, cy: 0, r: 26, fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('circle', { cx: 0, cy: 0, r: 11, fill: '#8f96a3', stroke: ST, 'stroke-width': 2 }, g);
      mk('rect', { x: 12, y: -4, width: 16, height: 8, rx: 3, fill: '#6b717d' }, g);
    }
    function dLock(g, t) { /* locking pliers, t = 1 closed */
      var oy = 16 * (1 - t), ey = 30 + 70 * (1 - t);
      mk('path', { d: 'M 36,-22 L 230,-44 Q 244,-34 230,-24 L 42,-6 Z', fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('circle', { cx: 246, cy: -34, r: 11, fill: '#8f96a3', stroke: ST, 'stroke-width': 2 }, g);
      mk('path', { d: 'M 42,8 L 220,' + (ey - 9) + ' Q 232,' + ey + ' 220,' + (ey + 9) + ' L 36,22 Z', fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('path', { d: 'M -32,-2 Q -34,-38 0,-40 L 44,-24 L 44,-8 L 22,-8 Q 0,-26 -24,-2 Z', fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('path', { d: 'M -32,2 Q -34,38 0,40 L 44,24 L 44,8 L 22,8 Q 0,26 -24,2 Z', fill: M, stroke: ST, 'stroke-width': 2, transform: 'translate(0,' + oy + ')' }, g);
      mk('circle', { cx: 44, cy: 0, r: 7, fill: '#6b717d' }, g);
    }
    var PL = {
      needle: { jaw: 'M 4,-11 L -40,-8 L -114,-3 Q -121,-1 -118,0 L 4,0 Z', grip: '#d64545', hl: 170 },
      slip: { jaw: 'M 4,-20 Q -18,-32 -46,-24 L -58,-6 Q -61,0 -56,0 L 4,0 Z', grip: '#2f6fd6', hl: 200, notch: true },
      dikes: { jaw: 'M 4,-17 L -28,-15 L -46,-3 L -49,0 L 4,0 Z', grip: '#e2a21b', hl: 180, blade: true }
    };
    function dHalf(g, P) {
      var hl = P.hl;
      mk('path', { d: 'M 2,4 L ' + hl + ',20 Q ' + (hl + 10) + ',28 ' + hl + ',36 L 0,16 Z', fill: M, stroke: ST, 'stroke-width': 2 }, g);
      mk('path', { d: 'M 70,' + (4 + 16 * 68 / (hl - 2)).toFixed(1) + ' L ' + hl + ',20 Q ' + (hl + 10) + ',28 ' + hl + ',36 L 70,' + (16 + 20 * 70 / hl).toFixed(1) + ' Z', fill: P.grip, stroke: '#3a2020', 'stroke-width': 1.5 }, g);
      mk('path', { d: P.jaw, fill: M, stroke: ST, 'stroke-width': 2 }, g);
      if (P.notch) mk('path', { d: 'M -34,0 Q -22,-13 -10,0 Z', fill: DK }, g);
      if (P.blade) mk('line', { x1: -46, y1: -1, x2: -6, y2: -1, stroke: '#fff', 'stroke-width': 2 }, g);
    }
    /* pliers: s = jaw spread in degrees; off = slip-joint pivot drop (0 = small jaw, 26 = wide jaw) */
    function dPl(g, k, s, off) {
      var P = PL[k]; off = off || 0;
      var b = mk('g', { transform: 'translate(0,' + off + ') rotate(' + (-s) + ')' }, g); dHalf(mk('g', { transform: 'scale(1,-1)' }, b), P);
      var a = mk('g', { transform: 'rotate(' + s + ')' }, g); dHalf(a, P);
      if (k === 'slip') mk('rect', { x: -8, y: -6, width: 16, height: 38, rx: 8, fill: '#3a3f4b' }, g);
      mk('circle', { cx: 0, cy: off, r: 8, fill: '#8f96a3', stroke: ST, 'stroke-width': 2 }, g);
    }

    /* [label, min x, max x] in tool units */
    var TOOLS = {
      open: ['Open-end wrench', -50, 210],
      box: ['Box-end wrench', -40, 210],
      combo: ['Combination wrench', -40, 300],
      adj: ['Adjustable wrench', -50, 210],
      ratchet: ['Socket + ratchet', -30, 230],
      slip: ['Slip-joint pliers', -62, 212],
      needle: ['Needle-nose pliers', -122, 182],
      dikes: ['Diagonal cutters (dikes)', -50, 192],
      lock: ['Locking pliers (Vise-Grips)', -34, 258]
    };
    var JC = { needle: 62, slip: 30, dikes: 26 };      /* jaw center, so the jaws land on the target */
    var TIP = { needle: 118, slip: 58, dikes: 48, lock: 34 };
    function drawTool(g, k, open) {
      if (k === 'open' || k === 'box' || k === 'adj') dWrench(g, k, 210);
      else if (k === 'combo') dCombo(g, 250);
      else if (k === 'ratchet') dRatchet(g, 230);
      else if (k === 'lock') dLock(g, 1 - open);
      else dPl(g, k, 14 * open);
    }

    /* ---------- the jobs ---------- */
    var BOX_FIX = 'Use a <b>box-end wrench</b> (or the box end of a <b>combination wrench</b>). Its closed ring grips all the way around, so it is less likely to slip.';
    var SIDE_FIX = 'Use an <b>open-end wrench</b> (or the open end of a <b>combination wrench</b>). Its U-shaped opening slides on from the side.';
    var DIKES_FIX = 'Use <b>diagonal cutters (dikes)</b>. They cut wire and zip ties.';
    var NEEDLE_FIX = 'Use <b>needle-nose pliers</b>. Their long, thin jaws reach small parts in tight spots.';
    var SLIP_FIX = 'Use <b>slip-joint pliers</b>. Their pivot has two spots, so the jaws have two sizes, and the wide size fits a thick, round part.';
    var JOBS = {
      side: {
        name: 'Nut under a pipe', card: 'A pipe runs right over the top of this nut. You can only reach it from the side.',
        lesson: 'Something over the top: an open-end wrench (or the open end of a combination wrench) slides on from the side.',
        scene: drawSide,
        stages: [{ ask: 'Drag (or tap) a wrench that can reach this nut.', again: 'Drag (or tap) a different tool onto the nut.', wall: ['box', 'ratchet', 'open', 'combo'], right: ['open', 'combo'],
          use: function (k, next) { if (k === 'combo') comboPick(next); else slideUse('open', next); }, wrong: {
            box: { kind: 'no', pop: 'BLOCKED', show: sideBlocked, t: 'The box-end wrench can’t get on.', why: 'A box-end wrench is a closed ring. It has to drop down over the top of the nut, and the pipe is in the way.', fix: SIDE_FIX },
            ratchet: { kind: 'no', pop: 'BLOCKED', show: sideBlocked, t: 'The socket can’t get on.', why: 'A socket has to go down over the top of the nut too, and the pipe is in the way.', fix: SIDE_FIX } } }]
      },
      tight: {
        name: 'Tight engine mount bolt', card: 'This engine mount bolt is really tight, but there is plenty of room all around it.',
        lesson: 'Tight bolt with room around it: a box-end wrench (or the box end of a combination wrench). Then pull it toward you.',
        scene: drawTight,
        stages: [{ ask: 'Drag (or tap) a wrench onto the tight bolt.', again: 'Drag (or tap) a different wrench onto the bolt.', wall: ['open', 'adj', 'box', 'combo'], right: ['box', 'combo'],
          use: function (k, next) {
            if (k === 'combo') say('<b>Good: the box end of the combination wrench.</b> A combination wrench has an open end and a box end, the same size.', 'good');
            else say('<b>Good: a box-end wrench.</b> The closed ring grips all six corners of the bolt.', 'good');
            pullUse(place(k), next);
          }, wrong: {
            open: { kind: 'slip', t: 'The open-end wrench slipped off.', why: 'An open-end wrench grips only two sides. On a really tight bolt its jaws spread and slip off.', fix: BOX_FIX },
            adj: { kind: 'slip', t: 'The adjustable wrench slipped.', why: 'An adjustable wrench is handy, but it is more likely to slip, and a really tight bolt makes it slip.', fix: BOX_FIX } } }]
      },
      adj: {
        name: 'Odd-size nut', card: 'Your wrench set is missing the size for this nut. Use the adjustable wrench, and set it right.',
        lesson: 'Adjustable wrench: roll the thumb wheel until the jaw is snug on the nut. It is handy, but more likely to slip than a wrench that fits.',
        scene: drawTight,
        stages: [{ direct: true, use: function (k, next) { adjUse(next); } }]
      },
      slipj: {
        name: 'Thick round rod', card: 'Grip this thick, round rod and hold it still. It has no flat sides.',
        lesson: 'Thick, round part: slip-joint pliers. Move the pivot to the wide spot for the bigger jaw size.',
        scene: drawRod,
        stages: [{ ask: 'Drag (or tap) a tool that can grip the round rod.', again: 'Drag (or tap) a different tool onto the rod.', wall: ['needle', 'slip', 'dikes', 'box'], right: ['slip'], use: function (k, next) { slipUse(next); }, wrong: {
          box: { kind: 'spin', t: 'The box-end wrench just spins.', why: 'A wrench pushes on flat sides and corners. A round rod has none, so the ring spins around it.', fix: SLIP_FIX },
          needle: { kind: 'slip', t: 'The needle-nose pliers slipped off.', why: 'Needle-nose pliers have long, thin jaws for small parts. They can’t hold a thick rod.', fix: SLIP_FIX },
          dikes: { kind: 'no', pop: 'NICK!', show: function (g) { mk('path', { d: 'M ' + (F.x - 10) + ',' + (F.y - 30) + ' l 10,14 l 10,-14', fill: 'none', stroke: '#e0453a', 'stroke-width': 6 }, g); }, t: 'The cutters bit into the rod.', why: 'Diagonal cutters are made to cut. They nick the rod instead of holding it.', fix: SLIP_FIX } } }]
      },
      zip: {
        name: 'Old zip tie', card: 'An old zip tie holds this wiring bundle together. Cut it off.',
        lesson: 'Zip ties and wire: diagonal cutters (dikes) cut them.',
        scene: drawZip,
        stages: [{ ask: 'Drag (or tap) a tool onto the zip tie.', again: 'Drag (or tap) a different tool onto the zip tie.', wall: ['needle', 'dikes', 'slip', 'lock'], right: ['dikes'], use: function (k, next) { cutUse(next); }, wrong: {
          needle: { kind: 'pinch', pop: 'JUST PINCHES', t: 'Needle-nose pliers only pinch it.', why: 'Needle-nose pliers have long, thin jaws for holding small parts. They grab; they don’t cut.', fix: DIKES_FIX },
          slip: { kind: 'pinch', pop: 'JUST SQUEEZES', t: 'Slip-joint pliers just squeeze it.', why: 'Slip-joint pliers grip things. They have no cutting edge.', fix: DIKES_FIX },
          lock: { kind: 'pinch', pop: 'CLAMPED', t: 'Locking pliers clamp on, but don’t cut.', why: 'Locking pliers clamp down and stay locked. They have no cutting edge.', fix: DIKES_FIX } } }]
      },
      drop: {
        name: 'Dropped nut', card: 'You dropped a small nut down a narrow gap between two engine parts. Get it out.',
        lesson: 'Small part in a tight spot: needle-nose pliers, with long, thin jaws.',
        scene: drawDrop,
        stages: [{ ask: 'Drag (or tap) a tool that can reach the dropped nut.', again: 'Drag (or tap) a different tool to the gap.', wall: ['slip', 'lock', 'needle', 'dikes'], right: ['needle'], use: function (k, next) { reachUse(next); }, wrong: {
          slip: { kind: 'nofit', pop: 'TOO WIDE', t: 'The slip-joint pliers won’t fit.', why: 'Slip-joint pliers have short, wide jaws. They can’t fit down the narrow gap.', fix: NEEDLE_FIX },
          lock: { kind: 'nofit', pop: 'TOO WIDE', t: 'The locking pliers won’t fit.', why: 'Locking pliers have short, wide jaws for clamping. They can’t reach down the gap.', fix: NEEDLE_FIX },
          dikes: { kind: 'nofit', pop: 'WON’T REACH', t: 'The cutters won’t reach it.', why: 'Diagonal cutters are for cutting wire and zip ties. Their short jaws can’t reach down the gap, and they would cut the part, not hold it.', fix: NEEDLE_FIX } } }]
      }
    };

    /* ---------- scenes ---------- */
    function rail(g) {
      mk('rect', { x: 20, y: 20, width: 1040, height: 78, fill: '#33373f' }, g);
      for (var x = 120; x < 1060; x += 200) mk('circle', { cx: x, cy: 59, r: 9, fill: '#555b66' }, g);
      txt(g, 40, 70, 'frame rail', 'wrench-tag');
    }
    function headG(g, color) {
      st.headG = mk('g', {}, g);
      st.head = mk('path', { d: cornerPath(F.x, F.y, HR, st.k || 0), fill: color, stroke: '#4b515d', 'stroke-width': 5 }, st.headG);
      mk('circle', { cx: F.x, cy: F.y, r: HR * 0.5, fill: 'none', stroke: 'rgba(0,0,0,.18)', 'stroke-width': 3 }, st.headG);
      st.target = st.headG;
    }
    function drawTight(g) {
      rail(g);
      mk('rect', { x: F.x - 250, y: 150, width: 560, height: 400, rx: 24, fill: '#5d6472', stroke: '#3d434f', 'stroke-width': 5 }, g);
      mk('circle', { cx: F.x, cy: F.y, r: HR * 1.4, fill: '#8f96a3', stroke: '#454b57', 'stroke-width': 4 }, g);
      st.k = 0; headG(g, '#a3a9b4');
      txt(g, F.x + 70, F.y + 140, st.job === JOBS.adj ? 'nut' : 'engine mount bolt', 'wrench-tag');
    }
    var INS = { x: 860, y: 165, r: 105 };
    function drawSide(g) {
      txt(g, 40, 70, 'Side view', 'wrench-tag');
      mk('rect', { x: 180, y: 440, width: 760, height: 90, rx: 10, fill: '#7a8190', stroke: '#454b57', 'stroke-width': 4 }, g);
      mk('rect', { x: F.x - 12, y: 330, width: 24, height: 112, fill: '#9aa0ad', stroke: ST, 'stroke-width': 2 }, g);
      st.target = mk('g', {}, g);
      mk('rect', { x: F.x - 56, y: 360, width: 112, height: 80, rx: 6, fill: '#c5cad3', stroke: ST, 'stroke-width': 4 }, st.target);
      [-20, 20].forEach(function (d) { mk('line', { x1: F.x + d, y1: 362, x2: F.x + d, y2: 438, stroke: '#8f96a3', 'stroke-width': 3 }, st.target); });
      mk('rect', { x: 20, y: 286, width: 1040, height: 66, fill: '#6a5a4c', stroke: '#3b3029', 'stroke-width': 5 }, g);
      mk('line', { x1: 20, y1: 300, x2: 1060, y2: 300, stroke: '#8a7866', 'stroke-width': 6 }, g);
      txt(g, 40, 332, 'pipe', 'wrench-tag'); txt(g, F.x - 76, 425, 'nut', 'wrench-tag', 'end'); txt(g, 200, 500, 'bracket', 'wrench-tag');
      /* the "seen from above" bubble */
      mk('circle', { cx: INS.x, cy: INS.y, r: INS.r, fill: '#2b3040', stroke: '#ffe14d', 'stroke-width': 4 }, g);
      var cl = mk('g', { 'clip-path': 'url(#wrclip)' }, g);
      mk('path', { d: cornerPath(INS.x, INS.y, 37, 0), fill: '#c5cad3', stroke: ST, 'stroke-width': 3 }, cl);
      st.insW = mk('g', {}, cl);
      mk('rect', { x: INS.x - 110, y: INS.y - 24, width: 220, height: 48, fill: '#6a5a4c', opacity: 0.6 }, cl);
      txt(g, INS.x, 48, 'Seen from above', 'wrench-tag', 'middle');
    }
    function drawRod(g) {
      rail(g);
      mk('rect', { x: F.x - 330, y: F.y - 120, width: 300, height: 240, rx: 18, fill: '#5d6472', stroke: '#3d434f', 'stroke-width': 5 }, g);
      mk('rect', { x: F.x - 40, y: F.y - 26, width: 20, height: 52, fill: '#7a8190' }, g);
      st.target = mk('g', {}, g);
      mk('circle', { cx: F.x, cy: F.y, r: 26, fill: '#c5cad3', stroke: ST, 'stroke-width': 4 }, st.target);
      mk('circle', { cx: F.x, cy: F.y, r: 12, fill: 'none', stroke: 'rgba(0,0,0,.2)', 'stroke-width': 3 }, st.target);
      txt(g, F.x + 20, F.y - 70, 'round rod (end view)', 'wrench-tag', 'middle');
    }
    var CUT = { x: F.x, y: F.y + 62 };
    function drawZip(g) {
      ['#d33', '#2f6fd6', '#2f8f4e', '#e2a21b', '#222'].forEach(function (c, i) { mk('rect', { x: 40, y: F.y - 35 + i * 14, width: 1000, height: 14, rx: 7, fill: c }, g); });
      txt(g, 60, F.y - 52, 'wiring', 'wrench-tag');
      st.tieG = mk('g', {}, g); st.target = st.tieG;
      mk('rect', { x: F.x - 11, y: F.y - 52, width: 22, height: 132, rx: 8, fill: '#efefe8', stroke: '#a8a89c', 'stroke-width': 2 }, st.tieG);
      mk('rect', { x: F.x - 18, y: F.y - 82, width: 36, height: 32, rx: 4, fill: '#efefe8', stroke: '#a8a89c', 'stroke-width': 2 }, st.tieG);
      mk('rect', { x: F.x + 18, y: F.y - 76, width: 90, height: 12, rx: 4, fill: '#efefe8', stroke: '#a8a89c', 'stroke-width': 2 }, st.tieG);
      txt(g, F.x + 120, F.y - 62, 'zip tie', 'wrench-tag');
    }
    var GAPT = 330, PARTY = 590;
    function drawDrop(g) {
      mk('rect', { x: 120, y: GAPT, width: F.x - 22 - 120, height: 290, rx: 10, fill: '#5d6472', stroke: '#3d434f', 'stroke-width': 4 }, g);
      mk('rect', { x: F.x + 22, y: GAPT, width: 1000 - F.x - 22, height: 290, rx: 10, fill: '#5d6472', stroke: '#3d434f', 'stroke-width': 4 }, g);
      mk('rect', { x: F.x - 22, y: GAPT, width: 44, height: 290, fill: '#15181d' }, g);
      st.part = mk('g', {}, g); st.target = st.part;
      mk('rect', { x: F.x - 16, y: PARTY - 10, width: 32, height: 20, rx: 3, fill: '#c9a95a', stroke: '#7d6630', 'stroke-width': 2 }, st.part);
      txt(g, F.x - 70, GAPT - 14, 'narrow gap', 'wrench-tag', 'end');
      txt(g, F.x + 40, PARTY + 8, '◀' + NB + 'dropped nut', 'wrench-tag');
    }
    function sideBlocked(g) {
      mk('rect', { x: F.x - 70, y: 210, width: 480, height: 24, rx: 8, fill: '#e0453a', opacity: 0.8 }, g);
      mk('path', { d: 'M ' + F.x + ',236 L ' + F.x + ',278', stroke: '#e0453a', 'stroke-width': 8 }, g);
      mk('path', { d: 'M ' + (F.x - 22) + ',258 L ' + (F.x + 22) + ',284 M ' + (F.x + 22) + ',258 L ' + (F.x - 22) + ',284', stroke: '#fff', 'stroke-width': 7 }, g);
    }

    /* ---------- panel (job card) ---------- */
    function panel() {
      var g = st.pan; g.innerHTML = ''; var J = st.job;
      mk('rect', { x: 1080, y: 20, width: 500, height: 620, rx: 18, fill: '#2b3040' }, g);
      txt(g, 1110, 70, 'JOB ' + (st.j + 1) + ' OF ' + st.jobs.length, 'wrench-ph');
      wrap(J.name, 24).forEach(function (l, i) { txt(g, 1110, 116 + i * 36, l, 'wrench-tag'); });
      wrap(J.card, 32).forEach(function (l, i) { txt(g, 1110, 200 + i * 34, l, 'wrench-pt'); });
    }

    /* ---------- the pegboard ---------- */
    function tiles() { return [].slice.call(st.wall.querySelectorAll('.wrench-tile')); }
    function drawWall() {
      var g = st.wall; g.innerHTML = '';
      mk('rect', { x: 20, y: 655, width: 1560, height: 335, rx: 18, fill: '#c8a875' }, g);
      for (var yy = 675; yy < 985; yy += 34) for (var xx = 40; xx < 1570; xx += 34) mk('circle', { cx: xx, cy: yy, r: 4, fill: '#9c7f52' }, g);
      var keys = st.wallKeys || [], n = keys.length;
      if (!n) { txt(g, 800, 830, 'Use the tool on the job above.', 'wrench-lbl', 'middle'); return; }
      var gap = 22, tw = Math.min(360, (1520 - (n - 1) * gap) / n), x0 = 800 - (n * tw + (n - 1) * gap) / 2;
      keys.forEach(function (k, i) {
        var T = TOOLS[k], cx = x0 + i * (tw + gap) + tw / 2;
        var t = mk('g', { class: 'wrench-tile', tabindex: 0, role: 'button', 'aria-label': T[0] }, g);
        mk('rect', { class: 'wrench-card', x: cx - tw / 2, y: 672, width: tw, height: 300, rx: 16, fill: '#f6f1e6', stroke: '#8a6d40', 'stroke-width': 3 }, t);
        var s = Math.min(1.15, (tw - 50) / (T[2] - T[1])), tx = cx - (T[1] + T[2]) / 2 * s;
        var tg = mk('g', { transform: 'translate(' + tx.toFixed(1) + ',800) scale(' + s.toFixed(3) + ')' }, t);
        drawTool(tg, k, 0.5);
        wrap(T[0], tw > 300 ? 24 : 18).forEach(function (l, j, a) { txt(t, cx, 930 + j * 30 - (a.length - 1) * 15, l, 'wrench-lbl', 'middle'); });
        dragTile(t, tg, k, tx, s);
      });
      if (!st.busy) hi(tiles());
    }
    /* the whole tool lifts off the board and follows the pointer; the tile itself is never moved in the DOM */
    function dragTile(t, tg, k, tx, s) {
      var ghost = null, start = null, moved = 0;
      t.addEventListener('pointerdown', function (ev) {
        if (st.busy) return; ev.preventDefault(); FX.audio();
        t.setPointerCapture(ev.pointerId);
        start = toSvg(ev); moved = 0;
        ghost = mk('g', { style: 'pointer-events:none;filter:drop-shadow(8px 14px 8px rgba(0,0,0,.45))' }, st.fx);
        drawTool(mk('g', { transform: 'translate(' + tx.toFixed(1) + ',800) scale(' + (s * 1.08).toFixed(3) + ')' }, ghost), k, 0.5);
        tg.style.opacity = '0.2';
        if (st.target) st.target.classList.add('cc-next');
      });
      t.addEventListener('pointermove', function (ev) {
        if (!ghost) return; var p = toSvg(ev); moved = Math.max(moved, Math.hypot(p.x - start.x, p.y - start.y));
        ghost.setAttribute('transform', 'translate(' + (p.x - start.x).toFixed(1) + ',' + (p.y - start.y).toFixed(1) + ')');
      });
      function up(ev) {
        if (!ghost) return; var p = toSvg(ev); ghost.remove(); ghost = null; tg.style.opacity = '';
        if (st.target) st.target.classList.remove('cc-next');
        if (ev.type === 'pointerup' && (moved < 12 || (p.y < 645 && p.x < 1065))) pick(k);
      }
      t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
      t.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !st.busy) { e.preventDefault(); FX.audio(); pick(k); } });
    }

    /* ---------- placing a tool in the scene ---------- */
    function placeAt(k, x, y, ang, sc, open, jc) {
      var rot = mk('g', {}, st.toolL), inner = mk('g', { transform: 'translate(' + x + ',' + y + ') rotate(' + ang + ') scale(' + sc + ') translate(' + (jc || 0) + ',0)' }, rot);
      var T = TOOLS[k], P = { rot: rot, inner: inner, cx: x, cy: y };
      P.draw = function (o) { inner.innerHTML = ''; drawTool(inner, k, o); mk('rect', { x: T[1] - 10, y: -60, width: T[2] - T[1] + 20, height: 170, fill: 'transparent', class: 'wrench-grab' }, inner); };
      P.set = function (a, dx, dy) { rot.setAttribute('transform', 'translate(' + (dx || 0).toFixed(1) + ',' + (dy || 0).toFixed(1) + ') rotate(' + a.toFixed(1) + ' ' + x + ' ' + y + ')'); };
      P.draw(open); return P;
    }
    function place(k) { return placeAt(k, F.x, F.y, 180, k === 'combo' ? 1.6 : SCL, JC[k] ? 0.15 : 0, JC[k] || 0); }

    /* ---------- pull, don't push ---------- */
    function knuckle(x, y, word) {
      var r = mk('rect', { x: 20, y: 20, width: 1040, height: 620, rx: 18, fill: '#e0261b', opacity: 0 }, st.fx);
      if (!RM) r.animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.15 }, { opacity: 0 }], { duration: 650, fill: 'forwards' });
      later(function () { r.remove(); }, 700);
      FX.tone(90, 0.3, 0.4, 'square'); FX.noise(0.15, 0.5, 2000); pop(x, y, word);
            shake(svg.closest('.simwrap'), 2);
    }
    /* o.check(ang) may return false to stop the turn (used by the adjustable wrench when the jaw is loose) */
    function pullUse(P, next, o) {
      o = o || {};
      var gd = mk('g', {}, st.toolL); st.toolL.insertBefore(gd, st.toolL.firstChild);
      mk('rect', { x: 20, y: 598, width: 1040, height: 42, fill: '#1c2030', opacity: 0.88 }, gd);
      txt(gd, 540, 628, '▼' + NB + NB + 'YOU are standing here' + NB + NB + '▼', 'wrench-tag', 'middle');
      var hx = F.x - 330;
      mk('path', { d: 'M ' + hx + ',' + (F.y + 40) + ' Q ' + (hx - 30) + ',' + (F.y + 130) + ' ' + (hx + 10) + ',' + (F.y + 215), class: 'wrench-arrow' }, gd);
      mk('path', { d: 'M ' + (hx - 10) + ',' + (F.y + 205) + ' l 24,40 l 18,-44 z', fill: '#ffcf33' }, gd);
      txt(gd, hx + 40, F.y + 150, 'PULL', 'wrench-tag');
      var ang = 0, last = null, live = true, PULL = 'Pull the handle down, toward you (or tap ▼ Pull).';
      if (!o.wait) { setStep(PULL); hi([P.rot]); }
      function turn(d) {
        if (!live) return;
        var before = ang; ang += d; P.set(ang);
        if (d < 0 && Math.floor(-ang / 10) > Math.floor(-before / 10)) sfx.click();
        if (ang >= 14) { live = false; return pushFail(); }
        if (o.check && ang < -8 && o.check() === false) { live = false; return; }
        if (ang <= -36) { live = false; ang = -36; P.set(ang); gd.remove(); pad(); sfx.clip(); FX.tone(660, 0.12, 0.12, 'sine'); pop(F.x, F.y - 160, 'LOOSE!', true); say('<b>Loose!</b> You pulled the wrench toward you. If it slips while you pull, your hand comes toward you, not into the metal.', 'good'); next(); }
      }
      function pushFail() {
        hi([]); setStep('Watch what happens.'); mistake('Pushed the wrench away');
        var a0 = ang;
        tween(220, function (q) { P.set(a0 + (34 - a0) * q, -10 * q, -26 * q); }, function () {
          knuckle(F.x - 330, 170, 'BONK!');
          say('<b>✗ BONK! You pushed the wrench away from you.</b> When a wrench slips while you push, your hand keeps going and your knuckles hit the metal. <div class="rightans">Pull a wrench toward you; don’t push it. Pull the handle down, toward you.</div>', 'bad');
          later(function () { ang = 0; P.set(0); live = true; last = null; setStep(PULL); hi([P.rot]); }, 1500);
        });
      }
      P.rot.addEventListener('pointerdown', function (ev) {
        if (!live || (o.skip && o.skip(ev))) return; ev.preventDefault(); FX.audio(); P.rot.setPointerCapture(ev.pointerId);
        var p = toSvg(ev); last = Math.atan2(p.y - F.y, p.x - F.x);
      });
      P.rot.addEventListener('pointermove', function (ev) {
        if (last === null || !live) return; var p = toSvg(ev);
        if (Math.hypot(p.x - F.x, p.y - F.y) < 50) return;
        var a = Math.atan2(p.y - F.y, p.x - F.x), d = a - last;
        if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; last = a; turn(d * 180 / Math.PI);
      });
      function up() { last = null; }
      P.rot.addEventListener('pointerup', up); P.rot.addEventListener('pointercancel', up);
      P.rot.setAttribute('tabindex', 0); P.rot.setAttribute('role', 'slider'); P.rot.setAttribute('aria-label', 'Wrench handle. Down arrow pulls it toward you, up arrow pushes it away.');
      P.rot.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); turn(-12); } else if (e.key === 'ArrowUp') { e.preventDefault(); turn(12); } });
      var btns = [['▼ Pull', 'Pull the handle down, toward you', function () { turn(-12); }], ['▲ Push', 'Push the handle up, away from you', function () { turn(12); }]];
      pad((o.extra || []).concat(btns));
      return { btns: btns, reset: function () { ang = 0; P.set(0); live = true; last = null; }, msg: PULL };
    }

    /* ---------- right-tool interactions ---------- */
    function slideUse(k, next) {
      var dx = 260, g = mk('g', {}, st.toolL), sw = mk('g', {}, g);
      mk('rect', { x: F.x + 62, y: 393, width: 460, height: 16, rx: 6, fill: M, stroke: ST, 'stroke-width': 2 }, sw);
      if (k === 'combo') mk('rect', { x: F.x + 515, y: 387, width: 64, height: 28, rx: 8, fill: M, stroke: ST, 'stroke-width': 2 }, sw);
      mk('rect', { x: F.x - 62, y: 386, width: 126, height: 30, rx: 6, fill: M, stroke: ST, 'stroke-width': 2 }, sw);
      mk('rect', { x: F.x - 80, y: 350, width: 680, height: 90, fill: 'transparent', class: 'wrench-grab' }, sw);
      var iw = mk('g', {}, st.insW);
      if (k === 'combo') dCombo(mk('g', { transform: 'translate(250,0) scale(-1,1)' }, iw), 250); else dWrench(iw, 'open', 210);
      var arr = mk('g', {}, st.toolL);
      mk('path', { d: 'M ' + (F.x + 330) + ',470 L ' + (F.x + 130) + ',470', class: 'wrench-arrow' }, arr);
      mk('path', { d: 'M ' + (F.x + 130) + ',448 l -40,22 l 40,22 z', fill: '#ffcf33' }, arr);
      function setX() { sw.setAttribute('transform', 'translate(' + dx.toFixed(1) + ',0)'); iw.setAttribute('transform', 'translate(' + (INS.x + dx * 0.6).toFixed(1) + ',' + INS.y + ') scale(1.6)'); }
      setX(); setStep('Slide the wrench onto the nut: drag it left (or tap ◀).'); hi([g]);
      var x0 = null, d0 = 0, live = true;
      function moveTo(v) {
        if (!live) return; dx = clamp(v, 0, 260); setX();
        if (dx < 12) { live = false; dx = 0; setX(); arr.remove(); hi([]); pad(); sfx.clip(); pop(F.x, 240, 'SLID ON!', true); say('<b>It slid right on from the side.</b> The U-shaped opening doesn’t need any room above the nut.', 'good'); next(); }
      }
      g.addEventListener('pointerdown', function (ev) { if (!live) return; ev.preventDefault(); FX.audio(); g.setPointerCapture(ev.pointerId); x0 = toSvg(ev).x; d0 = dx; });
      g.addEventListener('pointermove', function (ev) { if (x0 === null) return; moveTo(d0 + toSvg(ev).x - x0); });
      g.addEventListener('pointerup', function () { x0 = null; }); g.addEventListener('pointercancel', function () { x0 = null; });
      g.setAttribute('tabindex', 0); g.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { e.preventDefault(); moveTo(dx - 60); } });
      pad([['◀ Slide left', 'Slide the wrench left onto the nut', function () { moveTo(dx - 60); }]]);
    }
    function comboPick(next) {
      var ov = mk('g', {}, st.toolL), openRight = Math.random() < 0.5, L = 250, s = 1.15;
      mk('rect', { x: 60, y: 528, width: 960, height: 106, rx: 16, fill: '#232733', opacity: 0.95 }, ov);
      txt(ov, 80, 590, 'combination wrench:', 'wrench-tag');
      var w = mk('g', { transform: openRight ? 'translate(470,581) scale(' + s + ')' : 'translate(' + (470 + L * s) + ',581) scale(' + (-s) + ',' + s + ')' }, ov);
      mk('rect', { x: 30, y: -12, width: L - 60, height: 24, rx: 12, fill: M, stroke: ST, 'stroke-width': 2 }, w);
      var hb = mk('g', { class: 'wrench-end', tabindex: 0, role: 'button', 'aria-label': 'One end' }, w); boxHead(hb); mk('circle', { cx: 0, cy: 0, r: 44, fill: 'transparent' }, hb);
      var ho = mk('g', { class: 'wrench-end', tabindex: 0, role: 'button', 'aria-label': 'Other end' }, w); openHead(mk('g', { transform: 'translate(' + L + ',0) scale(-1,1)' }, ho)); mk('circle', { cx: L, cy: 0, r: 44, fill: 'transparent' }, ho);
      setStep('Tap the end that slides on from the side.'); hi([hb, ho]);
      say('<b>A combination wrench has two ends, the same size.</b> One end is open, one end is a closed box.', '');
      function choose(open) {
        FX.audio();
        if (!open) {
          mistake('Tried the box end under the pipe'); FX.tone(160, 0.2, 0.25, 'square'); pop(F.x, 250, 'BLOCKED');
          var tmp = mk('g', {}, st.toolL); sideBlocked(tmp); later(function () { tmp.remove(); }, 1600);
          return say('<b>✗ The box end can’t get on.</b> It is a closed ring, so it has to drop down over the top of the nut, and the pipe is in the way. <div class="rightans">Use the <b>open end</b>: the U-shaped end slides on from the side.</div>', 'bad');
        }
        ov.remove(); sfx.click(); fb.innerHTML = ''; slideUse('combo', next);
      }
      [[hb, false], [ho, true]].forEach(function (p) {
        p[0].addEventListener('click', function () { choose(p[1]); });
        p[0].addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(p[1]); } });
      });
    }
    function adjUse(next) {
      var gap = 24, L = 210, rot = mk('g', {}, st.toolL), inner = mk('g', { transform: 'translate(' + F.x + ',' + F.y + ') rotate(180) scale(' + SCL + ')' }, rot);
      var P = { rot: rot, set: function (a, dx, dy) { rot.setAttribute('transform', 'translate(' + (dx || 0).toFixed(1) + ',' + (dy || 0).toFixed(1) + ') rotate(' + a.toFixed(1) + ' ' + F.x + ' ' + F.y + ')'); } };
      var jawG = mk('g', {}, inner), wheel = mk('g', { class: 'wrench-grab', tabindex: 0, role: 'slider', 'aria-label': 'Thumb wheel. Down arrow closes the jaw.' }, inner);
      var lbl = mk('g', {}, st.toolL);
      var WX = F.x - 2 * 44, WY = F.y - 2 * 52;
      txt(lbl, WX, WY - 44, 'thumb wheel', 'wrench-tag', 'middle');
      function draw() {
        jawG.innerHTML = ''; dAdj(jawG, gap, L);
        mk('rect', { x: 50, y: -40, width: L - 40, height: 80, fill: 'transparent', class: 'wrench-grab' }, jawG);
        wheel.innerHTML = '';
        mk('circle', { cx: 44, cy: 52, r: 14, fill: '#9aa0ad', stroke: ST, 'stroke-width': 2 }, wheel);
        for (var i = 0; i < 5; i++) { var x = 44 - 12 + ((i * 6 + gap * 1.7) % 24); mk('line', { x1: x, y1: 40, x2: x, y2: 64, stroke: ST, 'stroke-width': 2 }, wheel); }
        mk('circle', { cx: 44, cy: 52, r: 30, fill: 'transparent' }, wheel);
      }
      draw();
      var snug = false, y0 = null, g0 = 0;
      setStep('Drag the thumb wheel down to close the jaw on the nut (or tap ▼ Roll wheel).'); hi([wheel]);
      say('<b>The jaw is wide open.</b> See the gap between the jaw and the nut? An adjustable wrench has to be set snug first.', '');
      function setGap(v) {
        if (snug) return; gap = clamp(v, 0, 30); draw();
        if (gap < 1.5) {
          snug = true; gap = 0; draw(); sfx.click(); pop(F.x, F.y - 160, 'SNUG', true); lbl.remove();
          say('<b>Snug: no gap.</b> The jaw grips the nut tight. Now pull.', 'good');
          pull.reset(); pad(pull.btns); setStep(pull.msg); hi([rot]);
        }
      }
      wheel.addEventListener('pointerdown', function (ev) { if (snug) return; ev.preventDefault(); ev.stopPropagation(); FX.audio(); wheel.setPointerCapture(ev.pointerId); y0 = toSvg(ev).y; g0 = gap; });
      wheel.addEventListener('pointermove', function (ev) { if (y0 === null) return; var v = g0 - (toSvg(ev).y - y0) / SCL; if (Math.abs(v - gap) > 3) sfx.click(); setGap(v); });
      wheel.addEventListener('pointerup', function () { y0 = null; }); wheel.addEventListener('pointercancel', function () { y0 = null; });
      wheel.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); setGap(gap - 6); } });
      var pull = pullUse(P, function () { lbl.remove(); next(); }, {
        wait: true,
        extra: [['▼ Roll wheel', 'Roll the thumb wheel down to close the jaw', function () { setGap(gap - 6); }]],
        skip: function (ev) { return wheel.contains(ev.target); },
        check: function () {
          if (snug) return true;
          hi([]); setStep('Watch what happens.'); mistake('Pulled with the jaw still loose');
          FX.noise(0.5, 0.35, 5000); FX.sparks(st.fx, F.x, F.y, 12);
          tween(260, function (q) { P.set(-8 - 30 * q, -20 * q, 50 * q); }, function () {
            pop(F.x, 140, 'SLIPPED!'); shake(st.scene, 2);
            say('<b>✗ The wrench slipped.</b> The jaw was still loose, so it slid around the nut and started to round the corners. <div class="rightans">Roll the <b>thumb wheel</b> until the jaw is snug on the nut, with no gap. Then pull.</div>', 'bad');
            later(function () { pull.reset(); setStep('Drag the thumb wheel down to close the jaw on the nut (or tap ▼ Roll wheel).'); hi([wheel]); }, 1400);
          });
          return false;
        }
      });
    }
    function slipUse(next) {
      var off = 0, s = 8, sc = 2, px = F.x + 60, py = F.y + 190, dx = 0, dy = 0;
      var rot = mk('g', {}, st.toolL), inner = mk('g', {}, rot), knob = mk('g', { class: 'wrench-grab', tabindex: 0, role: 'slider', 'aria-label': 'Pivot. Down arrow moves it to the wide spot.' }, rot);
      var lbl = mk('g', {}, st.toolL);
      function draw() {
        inner.setAttribute('transform', 'translate(' + (px + dx) + ',' + (py + dy) + ') scale(' + sc + ')');
        inner.innerHTML = ''; dPl(inner, 'slip', s, off);
        mk('rect', { x: -70, y: -50, width: 290, height: 130, fill: 'transparent', class: 'wrench-grab' }, inner);
        knob.innerHTML = '';
        mk('circle', { cx: px + dx, cy: py + dy + off * sc, r: 30, fill: 'transparent' }, knob);
        mk('circle', { cx: px + dx, cy: py + dy + off * sc, r: 13, fill: '#ffcf33', stroke: '#7a5200', 'stroke-width': 3 }, knob);
      }
      draw();
      txt(lbl, px - 60, py + 112, 'pivot: 2 spots', 'wrench-tag', 'middle');
      setStep('Drag the yellow pivot down to the wide jaw spot (or tap ▼ Pivot).'); hi([knob]);
      pad([['▼ Pivot', 'Move the pivot down to the wide spot', function () { if (!phase) setOff(off + 13); }]]);
      say('<b>The jaws are on the small setting.</b> They can’t open wide enough for this thick rod.', '');
      var phase = 0, y0 = null, g0 = 0, start = null;
      function setOff(v) {
        off = clamp(v, 0, 26); draw();
        if (off > 22) { off = 26; draw(); phase = 1; y0 = null; sfx.click(); pop(px, py - 60, 'WIDE', true); lbl.remove(); setStep('Drag (or tap) the pliers up onto the round rod.'); hi([inner]);
          pad([['▲ Put on the rod', 'Put the pliers on the round rod', snapDrop]]); say('<b>Wide setting.</b> The pivot moved to its second spot, so the jaws open bigger.', 'good'); }
      }
      function tryDrop() {
        var jx = px + dx - 30 * sc, jy = py + dy + 13 * sc;
        if (Math.hypot(jx - F.x, jy - F.y) > 80) return;
        phase = 2; hi([]); pad(); dx = F.x - (px - 30 * sc); dy = F.y - (py + 13 * sc); draw();
        tween(400, function (q) { s = 8 * (1 - q); draw(); }, function () {
          sfx.clip(); pop(F.x, F.y - 120, 'GRIPPED!', true);
          say('<b>Gripped!</b> On the wide setting the jaws fit all the way around the thick rod.', 'good'); next();
        });
      }
      knob.addEventListener('pointerdown', function (ev) { if (phase) return; ev.preventDefault(); ev.stopPropagation(); FX.audio(); knob.setPointerCapture(ev.pointerId); y0 = toSvg(ev).y; g0 = off; });
      knob.addEventListener('pointermove', function (ev) { if (y0 === null || phase) return; setOff(g0 + (toSvg(ev).y - y0) / sc); });
      knob.addEventListener('pointerup', function () { y0 = null; }); knob.addEventListener('pointercancel', function () { y0 = null; });
      knob.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' && !phase) { e.preventDefault(); setOff(off + 13); } });
      inner.addEventListener('pointerdown', function (ev) {
        if (phase === 2) return; ev.preventDefault(); FX.audio();
        if (phase === 0) { shake(rot, 1); say('<b>Not yet: the jaws are too small for this rod.</b> <div class="rightans">First drag the yellow pivot down to the wide spot.</div>', ''); return; }
        inner.setPointerCapture(ev.pointerId); var p = toSvg(ev); start = { x: p.x, y: p.y, dx: dx, dy: dy };
      });
      inner.addEventListener('pointermove', function (ev) { if (!start || phase !== 1) return; var p = toSvg(ev); dx = start.dx + p.x - start.x; dy = start.dy + p.y - start.y; draw(); });
      function snapDrop() { if (phase !== 1) return; dx = F.x - (px - 30 * sc); dy = F.y - (py + 13 * sc); tryDrop(); }
      inner.addEventListener('pointerup', function () { if (!start) return; var s0 = start; start = null; if (phase !== 1) return; if (Math.hypot(dx - s0.dx, dy - s0.dy) < 8) snapDrop(); else tryDrop(); });
      inner.addEventListener('pointercancel', function () { start = null; });
      inner.setAttribute('tabindex', 0); inner.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && phase === 1) { e.preventDefault(); dx = F.x - (px - 30 * sc); dy = F.y - (py + 13 * sc); tryDrop(); } });
    }
    function cutUse(next) {
      var P = placeAt('dikes', CUT.x, CUT.y, 180, 1.7, 1, JC.dikes), open = 1, y0 = null, live = true;
      setStep('Squeeze the cutters: drag them down (or tap Squeeze).'); hi([P.rot]);
      pad([['✊ Squeeze', 'Squeeze the cutters', function () { setOpen(open - 0.35); }]]);
      function setOpen(v) {
        if (!live) return; open = clamp(v, 0, 1); P.draw(open);
        if (open <= 0.04) {
          live = false; P.draw(0); pad(); sfx.clip(); FX.tone(1400, 0.05, 0.2, 'square'); pop(F.x, F.y - 140, 'SNIP!', true); hi([]);
          tween(700, function (q) { st.tieG.setAttribute('transform', 'translate(' + (30 * q) + ',' + (320 * q * q) + ')'); st.tieG.style.opacity = String(1 - q); });
          say('<b>Snip!</b> The cutters’ sharp edges went right through the zip tie.', 'good'); next();
        }
      }
      P.rot.addEventListener('pointerdown', function (ev) { if (!live) return; ev.preventDefault(); FX.audio(); P.rot.setPointerCapture(ev.pointerId); y0 = toSvg(ev).y; });
      P.rot.addEventListener('pointermove', function (ev) { if (y0 === null) return; setOpen(1 - (toSvg(ev).y - y0) / 60); });
      P.rot.addEventListener('pointerup', function () { y0 = null; if (live) setOpen(1); }); P.rot.addEventListener('pointercancel', function () { y0 = null; });
      P.rot.setAttribute('tabindex', 0); P.rot.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); setOpen(open - 0.35); } });
    }
    function reachUse(next) {
      var start = 320, tip = start, P = placeAt('needle', F.x, start, -90, 1.1, 0.25, TIP.needle), grabbed = false, live = true, y0 = null, t0 = 0;
      setStep('Drag the pliers down the gap to the nut (or tap ▼ Down).'); hi([P.rot]);
      pad([['▼ Down', 'Move the pliers down', function () { setTip(tip + 70); }], ['▲ Up', 'Move the pliers up', function () { setTip(tip - 70); }]]);
      function setTip(v) {
        if (!live) return; tip = clamp(v, 290, 576); P.set(0, 0, tip - start);
        if (grabbed) st.part.setAttribute('transform', 'translate(0,' + (tip - 576).toFixed(1) + ')');
        if (!grabbed && tip >= 572) { grabbed = true; tip = 576; P.set(0, 0, tip - start); P.draw(0); sfx.click(); pop(F.x + 200, 480, 'GOT IT', true); setStep('Drag the pliers back up, out of the gap (or tap ▲ Up).'); y0 = null; }
        else if (grabbed && tip <= 300) { live = false; hi([]); pad(); sfx.clip(); pop(F.x, 240, 'OUT!', true); say('<b>Got it out!</b> The long, thin jaws fit down the narrow gap and held the small nut.', 'good'); next(); }
      }
      P.rot.addEventListener('pointerdown', function (ev) { if (!live) return; ev.preventDefault(); FX.audio(); P.rot.setPointerCapture(ev.pointerId); y0 = toSvg(ev).y; t0 = tip; });
      P.rot.addEventListener('pointermove', function (ev) { if (y0 === null) return; setTip(t0 + toSvg(ev).y - y0); });
      P.rot.addEventListener('pointerup', function () { y0 = null; }); P.rot.addEventListener('pointercancel', function () { y0 = null; });
      P.rot.setAttribute('tabindex', 0); P.rot.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); setTip(tip + 70); } else if (e.key === 'ArrowUp') { e.preventDefault(); setTip(tip - 70); } });
    }

    /* ---------- wrong-tool animations ---------- */
    function wrongAnim(k, w, after) {
      var P;
      if (w.kind === 'slip') {
        P = place(k);
        tween(450, function (q) { P.set(-12 * q, 0, 0); }, function () {
          FX.noise(0.4, 0.35, 5000); FX.sparks(st.fx, F.x, F.y, 12);
          if (st.head) st.head.setAttribute('d', cornerPath(F.x, F.y, HR, 0.2));
          tween(240, function (q) { P.set(-12 - 34 * q, -20 * q, 60 * q); }, function () { pop(F.x, 140, 'SLIPPED!'); shake(st.scene, 2); later(function () { P.rot.remove(); after(); }, 900); });
        });
      } else if (w.kind === 'spin') {
        P = place(k); FX.noise(0.9, 0.3, 3000);
        tween(1000, function (q) { P.set(-420 * q, 0, 0); }, function () { pop(F.x, 140, 'SPINS!'); later(function () { P.rot.remove(); after(); }, 800); });
      } else if (w.kind === 'pinch') {
        var lockT = k === 'lock';
        P = placeAt(k, CUT.x, CUT.y, 180, 1.7, 1, lockT ? 0 : JC[k]);
        tween(500, function (q) { P.draw(1 - q); }, function () {
          FX.tone(220, 0.15, 0.2, 'square'); shake(st.tieG, 3); pop(F.x, F.y - 130, w.pop);
          later(function () { P.rot.remove(); after(); }, 1300);
        });
      } else if (w.kind === 'nofit') {
        P = placeAt(k, F.x, 0, -90, 1.1, 0.8, TIP[k]);
        tween(600, function (q) { P.set(0, 0, 150 + (GAPT - 4 - 150) * q); }, function () {
          FX.tone(140, 0.2, 0.35, 'square'); FX.noise(0.1, 0.4, 1500); FX.sparks(st.fx, F.x, GAPT, 10); shake(st.toolL, 2); pop(F.x + 250, 250, w.pop);
          later(function () { P.rot.remove(); after(); }, 1300);
        });
      } else after();
    }

    /* ---------- flow ---------- */
    function mistake(what) { st.mistakes++; st.log.push(st.job.name + ': ' + what); showStats(); }
    function bad(w) { say('<b>✗ ' + w.t + '</b> ' + w.why + ' <div class="rightans">' + w.fix + '</div>', 'bad'); }
    function pick(k) {
      if (st.busy) return; var S = st.job.stages[st.si];
      if (S.right.indexOf(k) >= 0) { st.busy = true; drawWallOff(); hi([]); fb.innerHTML = ''; return S.use(k, nextStage); }
      var w = S.wrong[k]; if (!w) return;
      mistake(TOOLS[k][0]);
      if (w.kind === 'no') {
        FX.tone(160, 0.2, 0.25, 'square'); pop(F.x, 150, w.pop || 'NOPE'); shake(st.scene, 2);
        if (w.show) { var tmp = mk('g', {}, st.toolL); w.show(tmp); later(function () { tmp.remove(); }, 1600); }
        setStep(S.again); hi(tiles());
        return bad(w);
      }
      st.busy = true; drawWallOff(); hi([]); fb.innerHTML = ''; setStep('Watch what happens.');
      wrongAnim(k, w, function () { bad(w); redraw(); st.busy = false; drawWall(); setStep(S.again); });
    }
    function drawWallOff() { tiles().forEach(function (t) { t.classList.add('off'); }); }
    function redraw() { pad(); st.gen = ++GEN; st.scene.innerHTML = ''; st.toolL.innerHTML = ''; st.fx.innerHTML = ''; st.head = null; st.job.scene(st.scene); }
    function nextStage() {
      st.si++; hi([]); pad();
      if (st.si < st.job.stages.length) { setStep('Watch: the job is moving on.'); later(function () { redraw(); startStage(); }, 900); return; }
      var last = st.j === st.jobs.length - 1;
      setStep(last ? 'Tap See my results.' : 'Tap Next job.');
      later(function () { say('<b>Job done!</b> ' + st.job.lesson, 'good'); }, 1000);
      act.innerHTML = '<button class="btn primary wrench-next" type="button">' + (last ? 'See my results' : 'Next job →') + '</button>';
      var b = act.querySelector('.wrench-next'); hi([b]);
      b.onclick = function () { ui.stopTalk(); act.innerHTML = ''; st.j++; if (st.j >= st.jobs.length) done(); else startJob(); };
    }
    function startStage() {
      var S = st.job.stages[st.si];
      if (S.direct) { st.busy = true; st.wallKeys = []; drawWall(); return S.use(null, nextStage); }
      st.busy = false; st.wallKeys = shuffle(S.wall); drawWall(); setStep(S.ask);
    }
    function startJob() {
      st.timers.forEach(clearTimeout); st.timers = []; st.gen = ++GEN;
      st.job = JOBS[st.jobs[st.j]]; st.si = 0; st.head = null; pad();
      svg.innerHTML = '';
      mk('defs', {}, svg).innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="wrm" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8c929e"/><stop offset=".4" stop-color="#eef1f5"/><stop offset=".65" stop-color="#c3c8d1"/><stop offset="1" stop-color="#7d8390"/></linearGradient>' +
        '<clipPath id="wrclip"><circle cx="' + INS.x + '" cy="' + INS.y + '" r="' + (INS.r - 3) + '"/></clipPath>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#d9d4cc' }, svg);
      mk('rect', { x: 20, y: 20, width: 1040, height: 620, rx: 18, fill: '#4a5160' }, svg);
      st.scene = mk('g', {}, svg); st.toolL = mk('g', {}, svg); st.pan = mk('g', {}, svg); st.wall = mk('g', {}, svg); st.fx = mk('g', {}, svg);
      st.job.scene(st.scene); panel(); fb.innerHTML = ''; act.innerHTML = ''; showStats(); startStage();
    }
    function done() {
      setStep('Read your results, or tap Do it again.');
      var pct = Math.max(0, 100 - st.mistakes * 10); ui.setBest('sim:wrench', pct); if (!st.mistakes) ui.confetti();
      var lessons = st.jobs.map(function (k) { return '<li>' + ui.esc(JOBS[k].lesson) + '</li>'; }).join('');
      say('<b>🔧 All ' + st.jobs.length + ' jobs done!</b> Mistakes: ' + st.mistakes + '.' +
        (st.log.length ? '<ul style="margin:6px 0 0 18px;padding:0">' + st.log.map(function (l) { return '<li>' + ui.esc(l) + '</li>'; }).join('') + '</ul>' : ' A clean run!') +
        '<div class="rightans"><b>Remember:</b><ul style="margin:4px 0 0 18px;padding:0">' + lessons + '<li>Pull a wrench toward you; don’t push it.</li></ul></div>', 'good');
      act.innerHTML = '<button class="btn primary wrench-again" type="button">Do it again</button>';
      hi([act.querySelector('.wrench-again')]); act.querySelector('.wrench-again').onclick = reset;
      stats.innerHTML = '<span>Jobs: ' + st.jobs.length + '</span><span>Mistakes: ' + st.mistakes + '</span>';
    }
    function reset() {
      ui.stopTalk(); if (st) st.timers.forEach(clearTimeout);
      /* the adjustable job comes after the box-end job, so "pull, don't push" is learned first */
      var order = shuffle(['side', 'tight', 'slipj', 'zip', 'drop']), ti = order.indexOf('tight');
      order.splice(ti + 1, 0, 'adj');
      st = { j: 0, mistakes: 0, log: [], timers: [], gen: ++GEN, jobs: order };
      startJob();
    }
    reset();
  };
})();

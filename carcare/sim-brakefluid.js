/* asl.cool/carcare: Brake fluid lab (2026-12-09).
   Part 1, three fill jobs: the reservoir cap prints the spec (DOT 3, DOT 4 or DOT 5.1, random order). Wipe the cap with the rag,
   open it, drag a bottle from the shelf, hold to pour between MIN and MAX, cap on, test the pedal.
   Bottles: DOT 3, DOT 4, DOT 5.1, DOT 5 (silicone), power steering fluid, and an opened, year-old bottle of the right DOT.
   Higher glycol DOT over a lower one = OK if the manual allows (no mistake). Lower DOT = boils, pedal fades.
   DOT 5 = gel clumps + spongy pedal. Power steering fluid = seals swell, brakes fail. Old opened bottle = water in it, spongy.
   One job drips on the fender: wipe it with the wet rag before the paint blisters. Overfilling spills too.
   Part 2: sort brake fluid samples by color: fresh (clear to light yellow) or old (dark). Her picture: img/sim/brakefluid-comparison.png. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'brakefluid', unit: 'brakes', icon: '🧪', title: 'Brake fluid lab', sub: 'Pick the right DOT fluid, fill to the line, and spot old fluid.' });

  var CSS = '.bf-lbl{font:900 20px system-ui,sans-serif;fill:#1b1e3a;pointer-events:none}' +
    '.bf-t{font:800 28px system-ui,sans-serif;fill:#eef0fa;pointer-events:none}' +
    '.bf-sm{font:700 22px system-ui,sans-serif;fill:#a4aaca;pointer-events:none}' +
    '.bf-mark{font:900 24px system-ui,sans-serif;fill:#ffd84d;pointer-events:none}' +
    '.bf-spec{font:900 34px system-ui,sans-serif;fill:#ffd84d;pointer-events:none}' +
    '.bf-big{font:900 60px system-ui,sans-serif;fill:#fff;stroke:#5a0716;stroke-width:10px;paint-order:stroke;pointer-events:none}' +
    '.bf-grab{cursor:grab}.sim.dragging .bf-grab{cursor:grabbing}.bf-tap{cursor:pointer}' +
    '.bf-grab.sel{filter:drop-shadow(0 0 10px #ffe14d) drop-shadow(0 0 4px #ffe14d) drop-shadow(0 10px 8px rgba(0,0,0,.4))}.sim.bf-picking{cursor:pointer}' +
    '.bf-btn{cursor:pointer}.bf-btn text{font:900 32px system-ui,sans-serif;pointer-events:none}.bf-btn.on rect{filter:brightness(1.3)}' +
    '.bf-ring{fill:rgba(255,225,77,.14);stroke:#ffcf33;stroke-width:6;stroke-dasharray:16 10;pointer-events:none}' +
    '.bf-pulse{animation:bfpulse 1.2s ease-in-out infinite}@keyframes bfpulse{50%{opacity:.25}}' +
    '.bf-stream{stroke-dasharray:16 9;animation:bfstream .3s linear infinite}@keyframes bfstream{to{stroke-dashoffset:-25}}' +
    '.bf-ref{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-top:8px}.bf-ref img{width:160px;border-radius:10px}' +
    '.bf-q{font-weight:800;margin:4px 0 2px;width:100%}.bf-qb{display:flex;flex-direction:column;gap:8px;width:100%}' +
    '@media (prefers-reduced-motion:reduce){.bf-pulse,.bf-stream{animation:none}}';
  function addCss() { if (document.getElementById('brakefluid-style')) return; var s = document.createElement('style'); s.id = 'brakefluid-style'; s.textContent = CSS; document.head.appendChild(s); }
  function strip(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/✗|✓|💥|🎉|⚠️|🧽/g, '').replace(/\s+/g, ' ').trim(); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var RES = { x: 430, y: 300, w: 280, h: 220 }, MIN = 0.36, MAX = 0.76;
  var MOUTH = { x: 570, y: 290 };
  var DRIP = { x: 190, y: 560 };
  var RANK = { 'DOT 3': 3, 'DOT 4': 4, 'DOT 5.1': 5 };
  var GLY = '#efe0a0';

  CC.sims.brakefluid = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addCss();
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    box.innerHTML = '<div class="simbar"><div class="simstep" id="bfstep"></div><div class="simstats" id="bfstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="bfsvg" viewBox="0 0 1600 1000" aria-label="A brake fluid reservoir on the master cylinder, a fender, a brake pedal and a shelf of bottles"></svg></div>' +
      '<div id="bffb" class="simfb"></div><div class="actions" id="bfact"></div>';
    var svg = box.querySelector('#bfsvg'), stepEl = box.querySelector('#bfstep'), fb = box.querySelector('#bffb'), act = box.querySelector('#bfact'), stats = box.querySelector('#bfstats');
    var st, L = {};

    function t(x, y, s, cls, parent, extra) { var a = { x: x, y: y, 'text-anchor': 'middle', class: cls }; for (var k in extra || {}) a[k] = extra[k]; var e = mk('text', a, parent); e.textContent = s; if (extra && extra.fill) e.style.fill = extra.fill; if (extra && extra['font-size']) e.style.fontSize = extra['font-size'] + 'px'; return e; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || strip(html), 'Read'); }
    function showStats() { stats.innerHTML = '<span>' + (st.part === 2 ? 'Color check' : 'Job ' + Math.min(st.job + 1, 3) + ' of 3') + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function setStep(text) { stepEl.innerHTML = '<b>' + ui.esc(text) + '</b> ' + ui.sayBtn(text); showStats(); }
    function bad(html) { st.mistakes++; showStats(); say(html, 'bad'); }
    /* glow the thing(s) to touch now; clears every other glow in this sim */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      [].forEach.call(els || [], function (e) { if (e) e.classList.add('cc-next'); });
    }
    function pickStep() { setStep('Read the cap: ' + st.spec + '. Drag (or tap) the matching bottle, then the cap.'); nextOn(st.bot.map(function (b) { return b.g; })); }
    function pourStep() {
      if (st.level < MIN) { setStep('Hold the POUR button. Let go between MIN and MAX.'); nextOn([st.pourBtn]); }
      else { setStep('Tap the cap to put it back on.'); nextOn([L.cap]); }
    }
    function A(el, frames, opt) { if (RM) { var last = frames[frames.length - 1]; if (last.opacity !== undefined) el.setAttribute('opacity', last.opacity); return; } return el.animate(frames, opt); }
    function shake() { var w = svg.closest('.simwrap'); if (!w || RM) return; w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); }
    /* h.tap(p): a press that didn't move (for students who can't drag) */
    function draggable(el, h) {
      var on = false, p0 = null, moved = false;
      el.addEventListener('pointerdown', function (ev) {
        if (st.busy) return; var p = toSvg(ev); if (h.down(p) === false) return;
        ev.preventDefault(); F.audio(); on = true; p0 = p; moved = false; try { el.setPointerCapture(ev.pointerId); } catch (e) {}
      });
      el.addEventListener('pointermove', function (ev) {
        if (!on) return; var p = toSvg(ev);
        if (!moved) { if (Math.hypot(p.x - p0.x, p.y - p0.y) < 8) return; moved = true; svg.classList.add('dragging'); if (st.sel) unsel(); }
        if (h.move) h.move(p);
      });
      function up(ev) {
        if (!on) return; on = false; svg.classList.remove('dragging');
        if (!moved && h.tap) return h.tap(toSvg(ev));
        if (h.up) h.up(toSvg(ev));
      }
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    }
    /* tap a thing, then tap where it goes. drop(p) returns true when p is a place it can go. */
    function unsel() { if (st.sel) st.sel.el.classList.remove('sel'); st.sel = null; svg.classList.remove('bf-picking'); }
    function pick(el, msg, drop, back) {
      if (st.sel && st.sel.el === el) { unsel(); fb.innerHTML = ''; if (back) back(); return; }
      unsel(); st.sel = { el: el, drop: drop, back: back }; el.classList.add('sel'); svg.classList.add('bf-picking');
      say(msg, ''); setStep(msg);
    }
    svg.addEventListener('click', function (ev) {
      if (!st.sel) return;
      if (st.busy) return unsel();
      for (var e = ev.target; e && e !== svg; e = e.parentNode) if (e === st.sel.el) return;
      var k = st.sel;
      if (k.drop(toSvg(ev))) { ev.stopPropagation(); if (st.sel === k) unsel(); return; }
      for (e = ev.target; e && e !== svg; e = e.parentNode) if (e.getAttribute && e.getAttribute('role') === 'button') return unsel();
    }, true);
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.sel) { var k = st.sel; unsel(); fb.innerHTML = ''; if (k.back) k.back(); } });

    /* ================= part 1: the fill jobs ================= */
    function build() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<linearGradient id="bfbay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4152"/><stop offset="1" stop-color="#20242f"/></linearGradient>' +
        '<linearGradient id="bfpaint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2343f"/><stop offset=".6" stop-color="#a8141f"/><stop offset="1" stop-color="#7a0d16"/></linearGradient>' +
        '<linearGradient id="bfmetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9dde3"/><stop offset="1" stop-color="#7d838d"/></linearGradient>' +
        '<linearGradient id="bfshelf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4ddd5"/><stop offset="1" stop-color="#cfc6bc"/></linearGradient>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 760, fill: 'url(#bfbay)' }, svg);
      /* firewall */
      mk('rect', { x: 0, y: 0, width: 1600, height: 120, fill: '#2a2e3a' }, svg);
      t(800, 70, 'FIREWALL (driver’s side)', 'bf-sm', svg, { fill: '#6d748c' });
      /* fender */
      mk('path', { d: 'M 0,330 Q 160,300 300,360 L 330,760 L 0,760 Z', fill: 'url(#bfpaint)' }, svg);
      mk('path', { d: 'M 0,340 Q 160,312 300,370', fill: 'none', stroke: '#ff8a8f', 'stroke-width': 6, opacity: 0.6 }, svg);
      t(150, 720, 'FENDER (paint)', 'bf-sm', svg, { fill: '#ffd0d4' });
      L.paint = mk('g', {}, svg);
      /* master cylinder + brake lines */
      mk('rect', { x: 400, y: 520, width: 340, height: 90, rx: 16, fill: 'url(#bfmetal)' }, svg);
      mk('path', { d: 'M 740,560 C 820,560 820,700 900,700 L 1100,700', fill: 'none', stroke: '#b0b6c0', 'stroke-width': 10 }, svg);
      mk('path', { d: 'M 740,585 C 800,585 800,740 880,740 L 1100,740', fill: 'none', stroke: '#b0b6c0', 'stroke-width': 10 }, svg);
      t(570, 650, 'MASTER CYLINDER', 'bf-sm', svg);
      /* reservoir */
      mk('rect', { x: RES.x, y: RES.y, width: RES.w, height: RES.h, rx: 22, fill: '#f3efe2', opacity: 0.35, stroke: '#e8e2cf', 'stroke-width': 6 }, svg);
      L.fluid = mk('rect', { x: RES.x + 6, y: RES.y + RES.h, width: RES.w - 12, height: 0, rx: 16, fill: GLY, opacity: 0.9 }, svg);
      L.inres = mk('g', {}, svg);
      [[MAX, 'MAX'], [MIN, 'MIN']].forEach(function (m) {
        var y = RES.y + RES.h - m[0] * RES.h;
        mk('line', { x1: RES.x - 10, x2: RES.x + 40, y1: y, y2: y, stroke: '#ffd84d', 'stroke-width': 5 }, svg);
        t(RES.x - 50, y + 8, m[1], 'bf-mark', svg);
      });
      L.sticker = mk('g', {}, svg);
      /* neck + cap */
      mk('rect', { x: MOUTH.x - 45, y: 262, width: 90, height: 44, fill: '#e8e2cf', opacity: 0.6 }, svg);
      L.mouth = mk('ellipse', { cx: MOUTH.x, cy: 270, rx: 44, ry: 14, fill: '#0b0b0e' }, svg);
      L.cap = mk('g', { class: 'bf-tap', role: 'button', tabindex: 0, 'aria-label': 'Brake fluid reservoir cap' }, svg);
      mk('rect', { x: -95, y: -40, width: 190, height: 72, rx: 14, fill: '#1d1e24', stroke: '#444', 'stroke-width': 4 }, L.cap);
      for (var i = 0; i < 9; i++) mk('rect', { x: -88 + i * 20, y: -40, width: 8, height: 72, fill: '#2a2b33' }, L.cap);
      L.capSpec = t(0, 10, '', 'bf-spec', L.cap);
      L.dirt = mk('g', {}, L.cap);
      L.cap.addEventListener('click', capTap);
      L.cap.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); capTap(); } });
      /* pedal inset */
      var pi = mk('g', {}, svg);
      mk('rect', { x: 1190, y: 150, width: 390, height: 300, rx: 20, fill: '#14162b', stroke: '#353a62', 'stroke-width': 4 }, pi);
      t(1385, 192, 'BRAKE PEDAL FEEL', 'bf-sm', pi, { fill: '#cfd3ea' });
      mk('line', { x1: 1220, x2: 1550, y1: 430, y2: 430, stroke: '#4b5072', 'stroke-width': 8 }, pi);
      L.ped = mk('g', { class: 'bf-tap', role: 'button', tabindex: 0, 'aria-label': 'Press the brake pedal' }, pi);
      mk('line', { x1: 1385, y1: 215, x2: 1385, y2: 335, stroke: '#9aa0b8', 'stroke-width': 16, 'stroke-linecap': 'round' }, L.ped);
      mk('rect', { x: 1325, y: 330, width: 120, height: 34, rx: 8, fill: '#3a3d4e', stroke: '#9aa0b8', 'stroke-width': 4 }, L.ped);
      L.ped.style.transformOrigin = '1385px 215px'; L.ped.style.transformBox = 'view-box';
      L.pedTxt = t(1385, 410, '', 'bf-t', pi, { 'font-size': 24 });
      L.ped.addEventListener('click', pedalTap);
      L.ped.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pedalTap(); } });
      /* shelf */
      mk('rect', { x: 0, y: 760, width: 1600, height: 240, fill: 'url(#bfshelf)' }, svg);
      mk('rect', { x: 20, y: 968, width: 1560, height: 24, rx: 6, fill: '#8b6a4c' }, svg);
      L.stream = mk('g', {}, svg);
      L.bottles = mk('g', {}, svg);
      L.panel = mk('g', {}, svg);
      /* rag */
      L.rag = mk('g', { class: 'bf-grab', role: 'button', tabindex: 0, 'aria-label': 'Wet rag' }, svg);
      mk('path', { d: 'M -70,-40 Q -30,-60 10,-44 Q 50,-60 74,-30 Q 60,10 72,40 Q 20,58 -20,44 Q -60,60 -74,30 Q -60,0 -70,-40 Z', fill: '#cfe6f5', stroke: '#7fa7c2', 'stroke-width': 4 }, L.rag);
      mk('path', { d: 'M -40,-20 Q 0,-30 40,-14 M -46,10 Q 0,0 44,16', fill: 'none', stroke: '#9cc0d8', 'stroke-width': 4 }, L.rag);
      t(0, 90, '🧽 wet rag', 'bf-sm', L.rag, { fill: '#cfd3ea' });
      st.ragHome = [1000, 250]; placeRag(1000, 250);
      draggable(L.rag, {
        down: function () { if (st.part !== 1) return false; svg.appendChild(L.rag); },
        move: function (p) { placeRag(p.x, p.y); if (st.phase === 'wipe' && Math.hypot(p.x - MOUTH.x, p.y - 270) < 110) wipeCap(); if (st.spill && Math.hypot(p.x - DRIP.x, p.y - DRIP.y) < 110) wipeSpill(); },
        up: function (p) {
          if (st.phase === 'wipe' && Math.hypot(p.x - MOUTH.x, p.y - 270) < 130) wipeCap();
          else if (st.spill && Math.hypot(p.x - DRIP.x, p.y - DRIP.y) < 130) wipeSpill();
          homeRag();
        },
        tap: function () {
          pick(L.rag, st.spill ? 'Rag picked up. Now tap the drip on the fender.' : st.phase === 'wipe' ? 'Rag picked up. Now tap the cap.' : 'Rag picked up. Now tap what to wipe.', function (p) {
            var cap = st.phase === 'wipe' && Math.hypot(p.x - MOUTH.x, p.y - 270) < 130, drip = st.spill && Math.hypot(p.x - DRIP.x, p.y - DRIP.y) < 130;
            if (!cap && !drip) return false;
            unsel(); homeRag();
            if (cap) wipeCap(); else wipeSpill();
            return true;
          }, function () { if (st.spill) { setStep('Quick! Drag (or tap) the wet rag, then the drip on the fender.'); nextOn([L.rag, st.ring]); } else if (st.phase === 'wipe') { setStep('Fluid is low. Drag (or tap) the wet rag, then the cap, to clean it.'); nextOn([L.rag]); } });
          if (st.phase === 'wipe' && !st.spill) nextOn([L.rag, L.cap]); else if (st.spill) nextOn([L.rag, st.ring]);
        }
      });
      L.fx = mk('g', {}, svg);
    }
    function placeRag(x, y) { st.rag = [x, y]; L.rag.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
    function homeRag() { var f = st.rag.slice(), to = st.ragHome, t0 = performance.now(); if (RM) return placeRag(to[0], to[1]); (function s(now) { var k = Math.min(1, (now - t0) / 300); placeRag(f[0] + (to[0] - f[0]) * k, f[1] + (to[1] - f[1]) * k); if (k < 1) requestAnimationFrame(s); })(t0); }
    function placeCap(open) {
      st.capOpen = open;
      L.cap.setAttribute('transform', open ? 'translate(860,300) rotate(-14)' : 'translate(' + MOUTH.x + ',260)');
      L.mouth.setAttribute('opacity', open ? 1 : 0);
    }
    function setLevel() { var h = Math.max(0, Math.min(1.05, st.level)) * RES.h; L.fluid.setAttribute('y', RES.y + RES.h - h); L.fluid.setAttribute('height', h); }

    function bottleDefs(spec) {
      return [
        { id: 'DOT 3', lines: ['BRAKE', 'FLUID', 'DOT 3'], body: '#f3f1ea', fl: GLY, kind: 'gly' },
        { id: 'DOT 4', lines: ['BRAKE', 'FLUID', 'DOT 4'], body: '#f3f1ea', fl: GLY, kind: 'gly' },
        { id: 'DOT 5.1', lines: ['BRAKE', 'FLUID', 'DOT 5.1'], body: '#f3f1ea', fl: GLY, kind: 'gly' },
        { id: 'DOT 5', lines: ['DOT 5', 'SILICONE'], body: '#b48ae6', fl: '#9b59d0', kind: 'silicone' },
        { id: 'PS', lines: ['POWER', 'STEERING', 'FLUID'], body: '#b3202a', fl: '#d84a4a', kind: 'ps' },
        { id: 'OLD', lines: ['BRAKE', 'FLUID', spec], body: '#e9dfc4', fl: '#9a6a2a', kind: 'old', tag: 'opened last year' }
      ];
    }
    function drawBottles(spec) {
      L.bottles.innerHTML = ''; st.bot = [];
      var defs = shuffle(bottleDefs(spec)), gap = 1600 / defs.length;
      defs.forEach(function (b, i) {
        var g = mk('g', { class: 'bf-grab', role: 'button', tabindex: 0, 'aria-label': (b.kind === 'old' ? 'Opened, year-old bottle of ' + spec : b.lines.join(' ')) }, L.bottles);
        mk('ellipse', { cx: 0, cy: 4, rx: 55, ry: 10, fill: '#000', opacity: 0.18 }, g);
        mk('path', { d: 'M -48,-12 Q -48,0 -36,0 L 36,0 Q 48,0 48,-12 L 48,-130 L 17,-156 L 17,-172 L -17,-172 L -17,-156 L -48,-130 Z', fill: b.body, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 3 }, g);
        if (b.kind === 'old') mk('rect', { x: -24, y: -206, width: 48, height: 26, rx: 6, fill: '#22232b', transform: 'rotate(-28 0 -190) translate(26,-6)' }, g);
        else mk('rect', { x: -24, y: -198, width: 48, height: 26, rx: 6, fill: '#22232b' }, g);
        var lh = b.lines.length * 26 + 12, ly = -70 - lh / 2;
        mk('rect', { x: -46, y: ly, width: 92, height: lh, rx: 5, fill: '#fff', opacity: 0.95 }, g);
        b.lines.forEach(function (ln, k) { t(0, ly + 29 + k * 26, ln, 'bf-lbl', g, { 'font-size': ln.length > 7 ? 17 : 22 }); });
        if (b.tag) { mk('rect', { x: -88, y: 10, width: 176, height: 36, rx: 18, fill: '#ffcf33' }, g); t(0, 35, b.tag, 'bf-lbl', g, { 'font-size': 20 }); }
        var bo = { d: b, g: g, hx: gap * (i + 0.5), hy: 950, x: 0, y: 0, rot: 0 };
        st.bot.push(bo); placeB(bo, bo.hx, bo.hy, 0);
        var grab = null;
        draggable(g, {
          down: function (p) { if (st.phase === 'pour' && st.docked === bo) { startPour(true); return false; } if (st.phase !== 'pick') { if (st.phase === 'wipe' || st.phase === 'open') say(st.phase === 'wipe' ? 'First wipe the cap clean with the wet rag.' : 'Open the cap first: tap it.', ''); return false; } grab = [p.x - bo.x, p.y - bo.y]; L.bottles.appendChild(g); },
          move: function (p) { placeB(bo, p.x - grab[0], p.y - grab[1], -8); },
          up: function (p) { if (Math.hypot(p.x - MOUTH.x, p.y - 380) < 240) dropBottle(bo); else homeB(bo); },
          tap: function () {
            pick(g, 'Bottle picked up. Now tap the open reservoir.', function (p) {
              if (st.phase !== 'pick' || Math.hypot(p.x - MOUTH.x, p.y - 380) >= 240) return false;
              unsel(); fb.innerHTML = ''; dropBottle(bo); return true;
            }, pickStep);
            nextOn([g, L.cap, L.mouth]);
          }
        });
      });
    }
    function placeB(bo, x, y, r) { bo.x = x; bo.y = y; bo.rot = r || 0; bo.g.setAttribute('transform', 'translate(' + x + ',' + y + ') rotate(' + bo.rot + ')'); }
    function homeB(bo) { var f = [bo.x, bo.y, bo.rot], t0 = performance.now(); if (RM) return placeB(bo, bo.hx, bo.hy, 0); (function s(now) { var k = Math.min(1, (now - t0) / 350), e = 1 - Math.pow(1 - k, 3); placeB(bo, f[0] + (bo.hx - f[0]) * e, f[1] + (bo.hy - f[1]) * e, f[2] * (1 - e)); if (k < 1) requestAnimationFrame(s); })(t0); }
    function dockB(bo) { placeB(bo, MOUTH.x + 150, 150, -125); }
    function spout(bo) { var a = bo.rot * Math.PI / 180, sx = 0, sy = -198; return [bo.x + sx * Math.cos(a) - sy * Math.sin(a), bo.y + sx * Math.sin(a) + sy * Math.cos(a)]; }

    function reset() {
      ui.stopTalk(); fb.innerHTML = ''; act.innerHTML = '';
      if (st) unsel();
      st = { part: 1, specs: shuffle(['DOT 3', 'DOT 4', 'DOT 5.1']), job: 0, mistakes: 0, busy: false, spillJob: Math.floor(Math.random() * 3), log: [] };
      build(); startJob();
    }
    function startJob() {
      var spec = st.spec = st.specs[st.job];
      unsel(); st.phase = 'wipe'; st.level = rnd(0.12, 0.24); st.docked = null; st.spill = false; st.spilled = false; st.pourWarn = false;
      L.inres.innerHTML = ''; L.fx.innerHTML = ''; L.panel.innerHTML = ''; L.stream.innerHTML = '';
      L.fluid.setAttribute('fill', GLY); setLevel(); placeCap(false);
      L.capSpec.textContent = '⚠ ' + spec;
      L.sticker.innerHTML = '';
      mk('rect', { x: RES.x + 40, y: RES.y + 120, width: RES.w - 80, height: 66, rx: 8, fill: '#fff', opacity: 0.9 }, L.sticker);
      t(MOUTH.x, RES.y + 148, 'USE ONLY ' + spec, 'bf-lbl', L.sticker, { 'font-size': 20 });
      t(MOUTH.x, RES.y + 174, 'FROM A SEALED CONTAINER', 'bf-lbl', L.sticker, { 'font-size': 14 });
      L.dirt.innerHTML = '';
      for (var i = 0; i < 18; i++) mk('circle', { cx: rnd(-85, 85), cy: rnd(-36, 28), r: rnd(3, 7), fill: ['#6b5232', '#8a7048', '#4a3a24'][i % 3] }, L.dirt);
      pedalLook('ready');
      drawBottles(spec);
      setStep('Fluid is low. Drag (or tap) the wet rag, then the cap, to clean it.');
      nextOn([L.rag]);
      showStats();
    }
    function wipeCap() {
      if (st.phase !== 'wipe') return;
      st.phase = 'open'; L.dirt.innerHTML = ''; sfx.clip();
      setStep('Tap the cap to open it.'); nextOn([L.cap]);
      say('<b>✓ Cap wiped clean.</b> Now no dirt can fall into the fluid when you open it.', 'good');
    }
    function capTap() {
      if (st.busy || st.part !== 1) return;
      F.audio();
      if (st.phase === 'wipe') {
        st.mistakes++; showStats(); placeCap(true); st.phase = 'pick';
        L.dirt.innerHTML = '';
        for (var i = 0; i < 12; i++) {
          var c = mk('circle', { cx: MOUTH.x + rnd(-30, 30), cy: 272, r: rnd(3, 6), fill: '#6b5232', class: 'bf-dirt' }, L.inres);
          A(c, [{ transform: 'translate(0,0)' }, { transform: 'translate(' + rnd(-80, 80) + 'px,' + rnd(150, 200) + 'px)' }], { duration: 900, delay: i * 40, easing: 'ease-in', fill: 'forwards' });
          if (RM) c.setAttribute('cy', 272 + 170);
        }
        setTimeout(function () { [].forEach.call(svg.querySelectorAll('.bf-dirt'), function (d) { d.remove(); }); }, 2500);
        pickStep();
        return say('<b>✗ Wipe the cap first.</b> The dirt on the cap just fell into the brake fluid. Grit can scratch the rubber seals and clog the tiny holes in the master cylinder.<div class="rightans">Always wipe the cap and the area around it before you open it. (We fished the dirt out this time.)</div>', 'bad');
      }
      if (st.phase === 'open') { placeCap(true); st.phase = 'pick'; sfx.click(); pickStep(); return say('Cap off. Read what it says: <b>' + st.spec + '</b>.', ''); }
      if (st.phase === 'pour') return capOn();
      if (st.phase === 'pick') return say('Pick a bottle first and fill it to the line.', '');
    }

    /* ---------- pick a bottle ---------- */
    function dropBottle(bo) {
      var b = bo.d, spec = st.spec;
      if (b.kind === 'gly') {
        if (b.id === spec) return startFill(bo, '<b>✓ ' + spec + ', exactly what the cap says.</b> Hold to pour, and stop between MIN and MAX.');
        if (RANK[b.id] > RANK[spec]) return startFill(bo, '<b>OK.</b> ' + b.id + ' is glycol-based like ' + spec + ' and has a higher boiling point, so it can usually go in if the owner’s manual allows. Mixing them lowers the boiling point of the better fluid a little. Best choice: the one printed on the cap.');
        return wreck(bo, 'boil', 'BRAKE FADE', '<b>✗ ' + b.id + ' isn’t good enough for this car.</b> It’s glycol and it mixes, but it boils at a lower temperature than the ' + spec + ' this car needs. Going down a long hill or stopping hard, it can boil into vapor bubbles. Bubbles squeeze, so the pedal goes soft and the brakes fade.<div class="rightans">Use the DOT on the cap (' + spec + '). A higher glycol DOT is usually OK if the manual allows; a lower one is not.</div>');
      }
      if (b.kind === 'silicone') return wreck(bo, 'gel', 'GEL + SPONGY PEDAL', '<b>✗ DOT 5 is silicone.</b> It does NOT mix with the glycol fluids (DOT 3, DOT 4, DOT 5.1). They separate and clump into a gel, seals can fail, and the pedal goes spongy. The whole system would have to be flushed.<div class="rightans">The numbers look close, but DOT 5 is different. Use the ' + spec + ' printed on the cap.</div>');
      if (b.kind === 'ps') return wreck(bo, 'swell', 'BRAKES FAIL', '<b>✗ Power steering fluid is oil-based.</b> Oil makes the rubber seals in the brakes swell up. Swollen seals leak and stick, and the brakes can fail. Don’t drive: the whole system has to be flushed and the seals replaced.<div class="rightans">Only brake fluid goes in the brake reservoir: the ' + spec + ' on the cap.</div>');
      return wreck(bo, 'wet', 'SPONGY PEDAL', '<b>✗ That bottle was opened a year ago.</b> Brake fluid is <b>hygroscopic</b>: it soaks up water from the air, even through a loose cap. Water lowers the boiling point. Hard braking turns it into steam bubbles, and the pedal goes spongy.<div class="rightans">Use a new, sealed bottle of ' + spec + ', and close the bottle tight right after you pour.</div>');
    }
    function startFill(bo, html) {
      st.phase = 'pour'; st.docked = bo; dockB(bo); sfx.click();
      say(html, html.indexOf('✓') >= 0 ? 'good' : '');
      var pb = mk('g', { class: 'bf-btn', role: 'button', tabindex: 0, 'aria-label': 'Hold to pour' }, L.panel);
      mk('rect', { x: 820, y: 400, width: 300, height: 110, rx: 24, fill: '#d29a2a' }, pb);
      t(970, 468, 'HOLD TO POUR', '', pb, { fill: '#1b1203' });
      st.pourBtn = pb;
      pourStep();
      pb.addEventListener('pointerdown', function (ev) { ev.preventDefault(); startPour(true); });
      pb.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); startPour(false); setTimeout(stopPour, 350); } });
    }
    function startPour(useWin) {
      if (st.phase !== 'pour' || st.busy || st.pouring || st.spill) return;
      F.audio(); st.pouring = true; st.lt = performance.now(); st.pourBtn.classList.add('on');
      var sp = spout(st.docked);
      L.stream.innerHTML = '';
      mk('line', { x1: sp[0], y1: sp[1], x2: MOUTH.x, y2: 275, stroke: GLY, 'stroke-width': 10, 'stroke-linecap': 'round', class: 'bf-stream' }, L.stream);
      if (useWin) { var stop = function () { stopPour(); window.removeEventListener('pointerup', stop); window.removeEventListener('pointercancel', stop); }; window.addEventListener('pointerup', stop); window.addEventListener('pointercancel', stop); }
      (function loop(now) {
        if (!st.pouring) return;
        var dt = Math.min(0.1, (now - st.lt) / 1000); st.lt = now;
        st.level += dt * 0.12; setLevel();
        if (st.job === st.spillJob && !st.spilled && st.level > MIN - 0.04) { stopPour(); return spillDrip(); }
        if (st.level > MAX + 0.07) { stopPour(); return overfill(); }
        requestAnimationFrame(loop);
      })(st.lt);
    }
    function stopPour() {
      if (!st.pouring) return; st.pouring = false; L.stream.innerHTML = ''; if (st.pourBtn) st.pourBtn.classList.remove('on');
      if (st.busy || st.spill || st.phase !== 'pour') return;
      pourStep();
      if (st.level < MIN) say('Still below MIN. Pour a little more.', '');
      else if (st.level <= MAX) say('<b>✓ Between MIN and MAX.</b> Now tap the cap to put it back on.', 'good');
      else say('Right at MAX. Stop here and tap the cap.', '');
    }

    /* ---------- spills ---------- */
    function spillDrip() {
      st.spill = true; st.spilled = true;
      var d = mk('ellipse', { cx: RES.x + 10, cy: 300, rx: 9, ry: 14, fill: GLY }, L.fx);
      var path = [{ transform: 'translate(0,0)' }, { transform: 'translate(' + (DRIP.x - RES.x - 10) + 'px,' + (DRIP.y - 300) + 'px)' }];
      A(d, path, { duration: 700, easing: 'ease-in', fill: 'forwards' });
      setTimeout(function () {
        d.remove();
        st.spot = mk('ellipse', { cx: DRIP.x, cy: DRIP.y, rx: 26, ry: 16, fill: '#f6e9b0', opacity: 0.9 }, L.paint);
        st.ring = mk('circle', { cx: DRIP.x, cy: DRIP.y, r: 90, class: 'bf-ring' + (RM ? '' : ' bf-pulse') }, L.paint);
        sfx.click();
        setStep('Quick! Drag (or tap) the wet rag, then the drip on the fender.'); nextOn([L.rag, st.ring]);
        say('<b>⚠️ A drip ran down onto the fender!</b> Brake fluid eats paint. Wipe it with the wet rag right away.', 'bad');
        var t0 = performance.now();
        (function eat(now) {
          if (!st.spill) return;
          var k = (now - t0) / 6000;
          st.spot.setAttribute('rx', 26 + k * 40); st.spot.setAttribute('ry', 16 + k * 24);
          st.spot.setAttribute('fill', k < 0.5 ? '#f6e9b0' : '#d8b98c');
          if (k >= 1) return paintRuined();
          requestAnimationFrame(eat);
        })(t0);
      }, RM ? 50 : 700);
    }
    function wipeSpill() {
      if (!st.spill) return;
      st.spill = false; sfx.clip(); L.paint.innerHTML = '';
      say('<b>✓ Wiped and rinsed. The paint is saved.</b> Brake fluid eats paint, so wipe spills right away and rinse with water. Keep a rag handy whenever you pour.', 'good');
      pourStep();
    }
    function paintRuined() {
      st.spill = false; st.mistakes++; showStats();
      if (st.ring) st.ring.remove();
      for (var i = 0; i < 10; i++) mk('circle', { cx: DRIP.x + rnd(-50, 50), cy: DRIP.y + rnd(-30, 30), r: rnd(5, 12), fill: '#c9b089', stroke: '#7a0d16', 'stroke-width': 2 }, L.paint);
      mk('ellipse', { cx: DRIP.x, cy: DRIP.y, rx: 60, ry: 36, fill: '#8f8f8f', opacity: 0.6 }, L.paint);
      t(DRIP.x, DRIP.y - 60, 'PAINT RUINED', 'bf-big', L.paint, { 'font-size': 40 });
      say('<b>✗ Too slow: the paint blistered and peeled.</b> Brake fluid works like paint stripper. Even a few seconds on the paint can leave a mark.<div class="rightans">Wipe any spill right away and rinse it with water. Keep a wet rag ready before you open the bottle.</div>', 'bad');
      pourStep();
    }
    function overfill() {
      st.busy = true; st.mistakes++; showStats();
      setStep('Watch: it is overflowing.'); nextOn([]);
      for (var i = 0; i < 8; i++) {
        var d = mk('ellipse', { cx: RES.x + rnd(0, 30), cy: RES.y + 10, rx: 9, ry: 14, fill: GLY }, L.fx);
        A(d, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + (DRIP.x - RES.x + rnd(-40, 20)) + 'px,' + (DRIP.y - RES.y + rnd(-20, 20)) + 'px)', opacity: 0.9 }], { duration: 800, delay: i * 90, easing: 'ease-in', fill: 'forwards' });
      }
      F.noise(0.5, 0.2, 1500);
      setTimeout(function () {
        L.fx.innerHTML = '';
        st.level = MAX - 0.03; setLevel(); st.busy = false; pourStep();
        say('<b>✗ Over MAX!</b> It overflowed and ran down onto the fender, and brake fluid eats paint. Also, the level needs room: it rises and falls as the brakes work.<div class="rightans">Fill between MIN and MAX, never over. (We wiped up the extra with the wet rag right away.) Now tap the cap.</div>', 'bad');
      }, RM ? 200 : 1100);
    }
    function capOn() {
      if (st.busy || st.spill) return say('Wipe the spill first!', 'bad');
      if (st.level < MIN) return say('Not yet. The level is still below MIN. Hold to pour a little more.', '');
      stopPour(); placeCap(false); sfx.clip();
      L.panel.innerHTML = ''; homeB(st.docked); st.docked = null; st.phase = 'pedal';
      setStep('Tap the brake pedal to test it.'); nextOn([L.ped]);
      say('<b>✓ Cap on tight, and the bottle is closed tight too.</b> A sealed cap keeps moist air out, because brake fluid soaks up water.', 'good');
    }

    /* ---------- the pedal ---------- */
    function pedalLook(kind) {
      L.ped.getAnimations && L.ped.getAnimations().forEach(function (a) { a.cancel(); });
      L.ped.style.transform = '';
      L.pedTxt.textContent = kind === 'firm' ? '✓ FIRM' : kind === 'soft' ? 'SPONGY!' : '';
      L.pedTxt.style.fill = (kind === 'firm' ? '#8be3a5' : '#ff8a8a');
    }
    function pedalTap() {
      if (st.busy || st.part !== 1) return;
      if (st.phase !== 'pedal') return say(st.phase === 'pour' ? 'Finish filling and put the cap on first.' : 'Fill the reservoir first, then test the pedal.', '');
      F.audio(); sfx.click();
      A(L.ped, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(-7deg)', offset: 0.7 }, { transform: 'rotate(0deg)' }], { duration: 900, easing: 'ease-out' });
      pedalLook('firm');
      st.log.push(st.spec);
      st.phase = 'next';
      say('<b>✓ Firm pedal.</b> It stops high and hard, the way it should. Fluid can’t be squeezed, so your push goes straight to the brakes.', 'good');
      act.innerHTML = '<button class="btn primary" id="bfnext">' + (st.job < 2 ? 'Next job ▶' : 'On to the color check ▶') + '</button>';
      setStep(st.job < 2 ? 'Firm! Tap Next job below the picture.' : 'Firm! Tap On to the color check below the picture.');
      nextOn([act.querySelector('#bfnext')]);
      act.querySelector('#bfnext').onclick = function () { act.innerHTML = ''; st.job++; if (st.job < 3) startJob(); else colorStation(); };
    }

    /* ---------- disasters ---------- */
    function wreck(bo, kind, caption, html) {
      st.busy = true; st.mistakes++; showStats(); sfx.click();
      setStep('Watch what this fluid does to the brakes.'); nextOn([]);
      dockB(bo);
      var sp = spout(bo);
      mk('line', { x1: sp[0], y1: sp[1], x2: MOUTH.x, y2: 275, stroke: bo.d.fl, 'stroke-width': 10, 'stroke-linecap': 'round', class: 'bf-stream' }, L.stream);
      var cx = RES.x + RES.w / 2, by = RES.y + RES.h - 20;
      setTimeout(function () {
        L.stream.innerHTML = '';
        if (kind === 'gel') {
          L.fluid.setAttribute('fill', '#cdbfa0');
          for (var i = 0; i < 16; i++) {
            var b = mk('circle', { cx: cx + rnd(-110, 110), cy: RES.y + rnd(110, 200), r: rnd(8, 18), fill: i % 2 ? '#9b59d0' : '#b9a7c9', opacity: 0.9 }, L.inres);
            A(b, [{ transform: 'translate(0,0) scale(.4)' }, { transform: 'translate(' + ((cx - +b.getAttribute('cx')) * 0.5) + 'px,' + rnd(-10, 20) + 'px) scale(1.5)' }], { duration: 1500, delay: i * 50, easing: 'ease-in-out', fill: 'forwards' });
          }
          t(cx, RES.y + 90, 'GEL CLUMPS', 'bf-t', L.inres, { fill: '#e9d6ff' });
        } else if (kind === 'swell') {
          L.fluid.setAttribute('fill', '#e5a07c');
          var seal = mk('circle', { cx: 570, cy: 565, r: 26, fill: 'none', stroke: '#1a1a1a', 'stroke-width': 12 }, L.inres);
          A(seal, [{ r: 26, strokeWidth: 12 }, { r: 40, strokeWidth: 26 }], { duration: 1300, easing: 'ease-out', fill: 'forwards' });
          t(570, 640, 'SEALS SWELL', 'bf-t', L.inres, { fill: '#ffd0d0' });
        } else {
          if (kind === 'wet') L.fluid.setAttribute('fill', '#b88a3e');
          for (var j = 0; j < 18; j++) {
            var bb = mk('circle', { cx: cx + rnd(-110, 110), cy: by, r: rnd(5, 12), fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: 0 }, L.inres);
            A(bb, [{ transform: 'translateY(0)', opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { transform: 'translateY(-' + rnd(60, 120) + 'px)', opacity: 0 }], { duration: rnd(700, 1200), delay: j * 80, iterations: 2, fill: 'forwards' });
          }
          t(cx, RES.y + 90, kind === 'wet' ? 'WATER BOILS' : 'IT BOILS', 'bf-t', L.inres, { fill: '#fff' });
        }
        /* the pedal sinks */
        L.pedTxt.textContent = '';
        A(L.ped, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-12deg)', offset: 0.3 }, { transform: 'rotate(-30deg)' }], { duration: 1300, delay: 500, easing: 'ease-in', fill: 'forwards' });
        if (RM) L.ped.style.transform = 'rotate(-30deg)';
        setTimeout(function () { L.pedTxt.textContent = 'SINKS TO THE FLOOR'; L.pedTxt.style.fill = ('#ff8a8a'); shake(); F.tone(140, 0.7, 0.2, 'sawtooth'); }, RM ? 0 : 1500);
        var cap = t(800, 740, caption, 'bf-big', L.fx);
        A(cap, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 900, fill: 'both' });
      }, RM ? 80 : 600);
      setTimeout(function () {
        say(html, 'bad');
        act.innerHTML = '<button class="btn primary" id="bftry">Drain it and try again</button>';
        setStep('Read why, then tap Drain it and try again below the picture.');
        nextOn([act.querySelector('#bftry')]);
        act.querySelector('#bftry').onclick = function () {
          act.innerHTML = ''; st.busy = false; L.inres.innerHTML = ''; L.fx.innerHTML = ''; L.fluid.setAttribute('fill', GLY);
          pedalLook('ready'); homeB(bo); st.phase = 'pick';
          pickStep(); fb.innerHTML = '';
        };
      }, RM ? 500 : 2600);
    }

    /* ================= part 2: fresh or old? ================= */
    var SAMPLES = [
      { c: '#f4f1e4', name: 'clear', fresh: true, why: 'Clear fluid is new.' },
      { c: '#f1e7b6', name: 'pale yellow', fresh: true, why: 'Clear to light yellow is fresh brake fluid.' },
      { c: '#ecd889', name: 'light yellow', fresh: true, why: 'Light yellow is still fresh.' },
      { c: '#9a6224', name: 'dark amber-brown', fresh: false, why: 'It has turned dark from heat and worn rubber bits. Fluid this old has almost surely soaked up water too.' },
      { c: '#5a3413', name: 'dark brown', fresh: false, why: 'Dark brown fluid is old. Old fluid has soaked up water too, so it boils too easily.' },
      { c: '#2a1a0d', name: 'almost black', fresh: false, why: 'Almost black: very old fluid, full of dirt and worn-out bits, and water too.' }
    ];
    function colorStation() {
      unsel(); st.part = 2; st.phase = 'sort'; st.sorted = 0; fb.innerHTML = '';
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<linearGradient id="bfwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef2f6"/><stop offset="1" stop-color="#d5dde6"/></linearGradient>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#bfwall)' }, svg);
      mk('rect', { x: 0, y: 470, width: 1600, height: 530, fill: '#4a5266' }, svg);
      t(800, 60, 'Drag (or tap) each brake fluid sample, then a bin', 'bf-t', svg, { fill: '#1b1e3a' });
      var bins = [{ k: true, x: 400, label: 'FRESH: OK', sub: 'clear to light yellow', col: '#3ecf8e' }, { k: false, x: 1200, label: 'OLD: FLUSH & REPLACE', sub: 'dark', col: '#f2668b' }];
      st.bins = bins;
      bins.forEach(function (b) {
        mk('rect', { x: b.x - 330, y: 560, width: 660, height: 400, rx: 26, fill: '#14162b', stroke: b.col, 'stroke-width': 6 }, svg);
        t(b.x, 620, b.label, 'bf-t', svg, { fill: b.col, 'font-size': 34 });
        t(b.x, 660, b.sub, 'bf-sm', svg);
        b.n = 0;
      });
      L.vials = mk('g', {}, svg);
      var order = shuffle(SAMPLES.slice()), gap = 1600 / order.length;
      order.forEach(function (s, i) { vial(s, gap * (i + 0.5), 360); });
      sortStep();
      showStats();
    }
    function sortStep() {
      setStep('Drag (or tap) each sample, then the FRESH bin or the OLD bin.');
      nextOn([].filter.call(L.vials.childNodes, function (v) { return !v.done; }));
    }
    function vial(s, hx, hy) {
      var g = mk('g', { class: 'bf-grab', role: 'button', tabindex: 0, 'aria-label': 'Sample: ' + s.name }, L.vials);
      mk('rect', { x: -48, y: -210, width: 96, height: 210, rx: 18, fill: '#fff', opacity: 0.35, stroke: '#8a94a6', 'stroke-width': 4 }, g);
      mk('rect', { x: -42, y: -160, width: 84, height: 154, rx: 14, fill: s.c }, g);
      mk('rect', { x: -52, y: -240, width: 104, height: 38, rx: 8, fill: '#22232b' }, g);
      mk('rect', { x: -34, y: -150, width: 12, height: 130, rx: 6, fill: '#fff', opacity: 0.35 }, g);
      var pos = { x: hx, y: hy };
      function place(x, y) { pos.x = x; pos.y = y; g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
      place(hx, hy);
      var grab = null;
      draggable(g, {
        down: function (p) { if (st.phase !== 'sort' || g.done) return false; grab = [p.x - pos.x, p.y - pos.y]; L.vials.appendChild(g); },
        move: function (p) { place(p.x - grab[0], p.y - grab[1]); },
        up: function (p) {
          var bin = binAt(p);
          if (!bin) return place(hx, hy);
          sortInto(bin);
        },
        tap: function () {
          pick(g, 'Sample picked up. Now tap the FRESH bin or the OLD bin.', function (p) {
            var bin = binAt(p); if (!bin || g.done) return false;
            unsel(); sortInto(bin); return true;
          }, sortStep);
          nextOn([g]);
        }
      });
      function binAt(p) { var bin = null; st.bins.forEach(function (b) { if (Math.abs(p.x - b.x) < 340 && p.y > 470) bin = b; }); return bin; }
      function sortInto(bin) {
          if (bin.k !== s.fresh) {
            place(hx, hy);
            return bad('<b>✗ Not ' + (bin.k ? 'fresh' : 'old') + '.</b> This one is ' + s.name + '. ' + s.why + '<div class="rightans">Fresh brake fluid is clear to light yellow. As it gets old, heat and dirt turn it dark. Dark fluid = flush and replace. (Color is only a rough clue: clear fluid can still hold water. Shops use test strips or a moisture tester.)</div>');
          }
          g.done = true; sfx.clip();
          place(bin.x - 200 + bin.n * 200, 945); bin.n++;
          say('<b>✓ ' + (s.fresh ? 'Fresh' : 'Old') + '.</b> ' + s.why, 'good');
          st.sorted++;
          if (st.sorted === SAMPLES.length) { nextOn([]); setTimeout(hygroQ, 500); } else sortStep();
      }
    }
    function hygroQ() {
      st.phase = 'q';
      setStep('Why does old brake fluid need replacing? Pick an answer below the picture.');
      var opts = shuffle([
        ['It soaks up water from the air (it’s hygroscopic), so its boiling point drops', 1, '<b>✓ Right: hygroscopic.</b> Glycol brake fluid (DOT 3, 4, 5.1) pulls water out of the air. Water lowers the boiling point, so hard braking can make vapor bubbles and a spongy pedal. Water doesn’t change the color, so clear fluid can still be wet. That’s why it gets flushed and replaced on a schedule (many owner’s manuals say every 2–3 years), why shops test it with strips or a moisture tester, and why bottles stay sealed.'],
        ['It burns up a little every time you brake', 0, '<b>✗ No.</b> Brake fluid doesn’t burn. It just carries the pressure from the pedal to the wheels. It wears out because it soaks up water.'],
        ['It turns into DOT 5 over time', 0, '<b>✗ No.</b> DOT 5 is a totally different fluid (silicone). Glycol fluid wears out because it soaks up water.'],
        ['Old fluid is fine as long as it looks clear', 0, '<b>✗ No.</b> Water doesn’t show. Old fluid has soaked up water, so it boils too easily, even if it looks clear. Replace it on schedule.']
      ]);
      act.innerHTML = '<div class="bf-q">Why does old brake fluid need replacing? ' + ui.sayBtn('Why does old brake fluid need replacing? ' + opts.map(function (o) { return o[0]; }).join('. ') + '.', 'Read') + '</div><div class="bf-qb">' +
        opts.map(function (o, i) { return '<button class="choice" data-i="' + i + '"><span>' + ui.esc(o[0]) + '</span></button>'; }).join('') + '</div>';
      nextOn(act.querySelectorAll('.choice'));
      [].forEach.call(act.querySelectorAll('.choice'), function (b) {
        b.onclick = function () {
          var o = opts[+b.dataset.i];
          if (!o[1]) { b.classList.add('wrong'); b.disabled = true; b.classList.remove('cc-next'); return bad(o[2]); }
          nextOn([]);
          b.classList.add('right'); sfx.clip(); say(o[2], 'good');
          [].forEach.call(act.querySelectorAll('.choice'), function (c) { c.disabled = true; });
          setTimeout(finish, RM ? 600 : 1800);
        };
      });
    }
    function finish() {
      st.phase = 'done';
      setStep('Read your results, or tap Do it again.');
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:brakefluid', pct); if (!st.mistakes) ui.confetti();
      var html = '<b>🎉 Lab complete!</b> Mistakes: ' + st.mistakes + '.<div class="rightans"><b>Remember:</b> Wipe the cap, then open it. Use the DOT printed on the cap, from a new sealed bottle. DOT 3, 4 and 5.1 are glycol and mix (a higher one is usually OK if the manual allows). DOT 5 is silicone: never mix it with the others. Fill between MIN and MAX. Brake fluid eats paint: wipe spills right away. It soaks up water (hygroscopic), so dark fluid gets flushed and replaced. Color is only a rough clue: clear fluid can still hold water, so shops use test strips or a moisture tester, and many owner’s manuals say to replace it every 2–3 years.</div>' +
        '<div class="bf-ref"><img src="img/sim/brakefluid-comparison.png" alt="Three jars of brake fluid: clear new fluid, amber aging fluid, and dark brown old fluid"><span>Real samples: clear is new, amber is aging, dark brown is old and needs replacing.</span></div>';
      say(html, 'good');
      act.innerHTML = '<button class="btn primary" id="bfagain">Do it again</button>';
      act.querySelector('#bfagain').onclick = reset;
      nextOn([act.querySelector('#bfagain')]);
    }
    reset();
  };
})();

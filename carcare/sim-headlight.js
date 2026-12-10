/* asl.cool/carcare: Headlight restoration (2026-12-09; her batch 22 art swapped in the same day).
   Her art (img/sim/hl22-*, 1000 x 625, all layers line up): the clean panel is the base. Her oxidation overlay
   (mild, moderate or heavy, picked at random each run) is the yellow layer. Each grit leaves its own sand overlay
   where the student rubs (800 = coarse, 1500 = medium, 3000 = fine), each finer paper wipes the last one away,
   polish wipes the fine scratches and leaves her polish haze, the microfiber towel wipes the haze off, and the UV
   sealant paints in her UV coating. Her foam shows where the sponge has washed; her water overlay fades with the
   wetness meter. Her four tape strips appear piece by piece as the edge is taped and peel off at the end.
   Steps follow the course's 'headlight' order (data2.js): clean, tape, wet-sand 800, 1500, 3000, polish, UV sealant.
   Mistakes: no tape = scuffed paint; sanding dry = deep scratches + heat; fine grit first = no progress;
   coarse grit after a finer one = hazy scratches; polish or UV too early; skipping the UV sealant = time-lapse,
   yellow again. */
(function () {
  window.CC = window.CC || {};
  CC.sims = CC.sims || {};
  CC.simList = CC.simList || [];
  CC.simList.push({ id: 'headlight', unit: 'detail', icon: '💡', title: 'Headlight restoration', sub: 'Clean, tape, wet-sand coarse to fine, polish, seal. Rub the lens clear.' });

  function css() {
    if (document.getElementById('headlight-css')) return;
    var s = document.createElement('style'); s.id = 'headlight-css';
    s.textContent =
      '.headlight-row{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start}' +
      '.headlight-left{flex:1 1 380px;max-width:680px}' +
      '.headlight-wrap{background:#0b1830}.headlight-cv{cursor:crosshair}' +
      '.headlight-hud{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;margin-top:8px;font-size:14px;font-weight:700;color:var(--mute)}' +
      '.headlight-meter{display:inline-block;width:120px;height:12px;border-radius:6px;background:#2b2f4d;overflow:hidden;vertical-align:middle;margin-left:6px}' +
      '.headlight-meter i{display:block;height:100%;background:var(--green);transition:width .15s}' +
      '.headlight-meter.water i{background:var(--blue)}.headlight-meter.low i{background:var(--pink)}' +
      '.headlight-side{flex:1 1 230px;min-width:0;display:flex;flex-direction:column;gap:10px}' +
      '.headlight-tray{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}' +
      '.headlight-tool{min-width:0;display:flex;align-items:center;gap:8px;padding:6px 9px;border-radius:12px;border:2px solid var(--line);background:var(--card2);color:var(--ink);font-weight:700;font-size:14px;line-height:1.2;text-align:left;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}' +
      '.headlight-tool svg{flex:0 0 auto}@media (max-width:480px){.headlight-tool{font-size:13px;gap:6px;padding:5px 7px}.headlight-tool svg{width:44px;height:auto}}.headlight-tool.on{border-color:var(--yellow);background:#3a3a2a;box-shadow:0 0 0 3px rgba(245,197,55,.3)}' +
      '.headlight-chips{display:flex;flex-wrap:wrap;gap:5px}.headlight-chips span{font-size:12px;font-weight:700;padding:3px 8px;border-radius:999px;background:#2b2f4d;color:var(--mute)}' +
      '.headlight-chips span.ok{background:rgba(62,207,142,.18);color:var(--goodink)}.headlight-chips span.cur{background:rgba(245,197,55,.2);color:#ffe7a0}' +
      '.headlight-cursor{position:fixed;left:0;top:0;pointer-events:none;z-index:50;transform:translate(-50%,-50%);display:none;filter:drop-shadow(3px 6px 4px rgba(0,0,0,.45))}' +
      '.headlight-rub{min-height:44px;padding:6px 14px}' +
      '.headlight-cursor svg{display:block}.headlight-fin{margin-top:2px}';
    document.head.appendChild(s);
  }

  var A = 'img/sim/hl22-';
  var W = 1000, H = 625, BR = 46; /* her 1000 x 625 viewBox; brush radius */
  /* her lens outline (anchors.json) = the work area; her four tape strips (from her tape SVGs) */
  var LENS_D = 'M103 349 Q119 221 251 192 L819 109 Q890 107 905 167 L937 319 Q945 366 901 391 L673 489 Q624 510 567 501 L146 456 Q93 448 103 349 Z';
  var TAPE = [
    ['top', 'M114 291 Q148 215 247 181 L819 99 Q874 95 899 129'],
    ['right', 'M909 139 L946 315 Q955 365 911 397'],
    ['bottom', 'M898 402 L674 502 Q624 526 565 514 L144 469'],
    ['left', 'M136 467 Q80 457 91 350 L107 302']
  ];
  var LEVELS = {
    mild: { say: 'This lens has MILD oxidation: a light, cloudy haze. It still gets every step.', aria: 'mild' },
    moderate: { say: 'This lens has MODERATE oxidation: cloudy and yellow.', aria: 'moderate' },
    heavy: { say: 'This lens has HEAVY oxidation: thick, yellow and crusty.', aria: 'heavy' }
  };
  var STEPS = [
    { id: 'wash', tool: 'sponge', name: 'Clean the headlight', say: 'Step 1: Get the headlight clean. Rub the whole lens.', bar: 'Step 1: Clean the lens. Pick a tool and rub the whole lens.', done: 'Clean. Dirt and grit under sandpaper would make deep scratches, and tape won’t stick to a dirty surface.' },
    { id: 'tape', tool: 'tape', name: 'Tape off the paint around it', say: 'Step 2: Protect the paint around the headlight. Rub all the way around the edge.', bar: 'Step 2: Protect the paint. Pick a tool and rub around the edge.', done: 'Taped. The painter’s tape protects the paint from the sandpaper.' },
    { id: 's800', tool: 'p800', grit: 800, name: 'Wet-sand with coarse grit (800)', say: 'Step 3: Wet-sand off the yellow layer. Which sandpaper do you START with? Keep it wet.', bar: 'Step 3: Which sandpaper do you START with? Keep the lens wet.', done: 'The yellow is gone. It looks frosty white: that’s normal. Those are coarse scratches the next papers will remove.' },
    { id: 's1500', tool: 'p1500', grit: 1500, name: 'Wet-sand with medium grit (1500)', say: 'Step 4: Sand out the scratches from the last paper. Which grit is next? Keep it wet.', bar: 'Step 4: Which grit is next? Keep the lens wet.', done: 'Smoother. Each finer paper removes the scratches from the one before.' },
    { id: 's3000', tool: 'p3000', grit: 3000, name: 'Wet-sand with fine grit (3000)', say: 'Step 5: One more sanding step. Keep it wet.', bar: 'Step 5: One more sanding step. Keep the lens wet.', done: 'Almost clear now: just a light haze.' },
    { id: 'polish', tool: 'polish', name: 'Polish and wipe clean', say: 'Step 6: Make the lens clear and shiny.', bar: 'Step 6: Make the lens clear and shiny. Pick a tool.', done: 'Clear and shiny! Polish brings back the shine.' },
    { id: 'uv', tool: 'uv', name: 'Apply UV sealant / clear coat', say: 'Step 7: Protect the lens so it stays clear. Rub it over the whole lens.', bar: 'Step 7: Protect the lens so it stays clear. Pick a tool.', done: 'Sealed! The UV sealant blocks the sun so the plastic doesn’t yellow again.' }
  ];
  var WIPE_SAY = 'Step 6: Wipe the polish haze off with the microfiber towel.';
  var GRIT = { p800: 800, p1500: 1500, p3000: 3000 };

  /* ---------- her tool sprites (labels drawn in code) ---------- */
  function part(n, x, y, w, h) { return '<image href="' + A + n + '.png" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>'; }
  function bottle(n, x, y, s, lines, color) { /* her blank bottles: the name goes on the white label (labelRect 72,140,116,121) */
    var out = part(n, x, y, 260 * s, 350 * s), fs = (lines.length > 1 ? 22 : 34) * s, cx = x + 130 * s, cy = y + 200 * s - (lines.length - 1) * fs * 0.55;
    lines.forEach(function (l, i) { out += '<text x="' + cx + '" y="' + (cy + i * fs * 1.1 + fs * 0.35) + '" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="' + (i === 0 && l.length <= 3 ? fs * 1.5 : fs) + '" fill="' + color + '">' + l + '</text>'; });
    return out;
  }
  function padArt(n, grit) {
    return part(n, 0, 0, 320, 230) + '<text x="160" y="132" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="' + (grit > 999 ? 64 : 76) + '" fill="#fff" stroke="#1b1f26" stroke-width="7" paint-order="stroke">' + grit + '</text>';
  }
  /* vb = viewBox, c = the point that touches the lens, cw = cursor width in px, tray = extra art for the tray icon */
  var TOOLS = [
    { k: 'sponge', name: 'Soapy sponge', vb: [300, 240], c: [150, 120], cw: 92, art: part('wash-sponge', 0, 0, 300, 240),
      trayVb: [430, 300], tray: part('wash-sponge', 0, 60, 300, 240) + bottle('soap-bottle', 290, 0, 0.55, ['SOAP'], '#7a5a10') },
    { k: 'tape', name: 'Painter’s tape', vb: [300, 260], c: [270, 185], cw: 82, art: part('tape-roll', 0, 0, 300, 260) },
    { k: 'spray', name: 'Spray bottle (water)', vb: [220, 350], c: [110, 175], cw: 62,
      art: part('water-spray-bottle', 0, 0, 220, 350) + '<text x="110" y="258" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="34" fill="#bfe6ff">WATER</text>' },
    { k: 'p3000', name: 'Sandpaper 3000', vb: [320, 230], c: [160, 110], cw: 96, art: padArt('sanding-pad-fine', 3000) },
    { k: 'p800', name: 'Sandpaper 800', vb: [320, 230], c: [160, 110], cw: 96, art: padArt('sanding-pad-coarse', 800) },
    { k: 'p1500', name: 'Sandpaper 1500', vb: [320, 230], c: [160, 110], cw: 96, art: padArt('sanding-pad-medium', 1500) },
    { k: 'uv', name: 'UV sealant', vb: [260, 350], c: [130, 175], cw: 56, art: bottle('uv-protectant-bottle', 0, 0, 1, ['UV', 'SEALANT'], '#4b2a8c') },
    { k: 'polish', name: 'Polish + pad', vb: [420, 310], c: [140, 255], cw: 130, art: part('polisher-body', 0, 0, 420, 250) + part('polishing-pad', 20, 205, 240, 100),
      trayVb: [560, 320], tray: part('polisher-body', 0, 0, 420, 250) + part('polishing-pad', 20, 205, 240, 100) + bottle('plastic-polish-bottle', 420, 80, 0.6, ['PLASTIC', 'POLISH'], '#26313d') },
    { k: 'towel', name: 'Microfiber towel', vb: [300, 240], c: [150, 110], cw: 92, art: part('microfiber-towel', 0, 0, 300, 240) }
  ];
  var TOOL = {}; TOOLS.forEach(function (t) { TOOL[t.k] = t; });
  function trayIcon(t) {
    var vb = t.trayVb || t.vb, h = 46, w = Math.min(84, Math.round(h * vb[0] / vb[1]));
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + vb[0] + ' ' + vb[1] + '" aria-hidden="true">' + (t.tray || t.art) + '</svg>';
  }
  function cursorArt(t) {
    return '<svg width="' + t.cw + '" height="' + Math.round(t.cw * t.vb[1] / t.vb[0]) + '" viewBox="0 0 ' + t.vb[0] + ' ' + t.vb[1] + '" aria-hidden="true">' + t.art + '</svg>';
  }

  /* SVG path (M, L, Q, Z only) -> points every ~step units */
  function sample(d, step) {
    var tok = d.match(/[MLQZ]|-?[\d.]+/g), i = 0, pts = [], x = 0, y = 0, x0 = 0, y0 = 0, cmd = 'M';
    function num() { return parseFloat(tok[i++]); }
    function line(x1, y1) { var n = Math.max(1, Math.round(Math.hypot(x1 - x, y1 - y) / step)); for (var j = 1; j <= n; j++) pts.push([x + (x1 - x) * j / n, y + (y1 - y) * j / n]); x = x1; y = y1; }
    while (i < tok.length) {
      if (/[MLQZ]/.test(tok[i])) cmd = tok[i++];
      if (cmd === 'M') { x = x0 = num(); y = y0 = num(); pts.push([x, y]); cmd = 'L'; }
      else if (cmd === 'L') line(num(), num());
      else if (cmd === 'Q') {
        var qx = num(), qy = num(), ex = num(), ey = num(), n = Math.max(2, Math.round((Math.hypot(qx - x, qy - y) + Math.hypot(ex - qx, ey - qy)) / step));
        for (var j = 1; j <= n; j++) { var t = j / n, u = 1 - t; pts.push([u * u * x + 2 * u * t * qx + t * t * ex, u * u * y + 2 * u * t * qy + t * t * ey]); }
        x = ex; y = ey;
      } else if (cmd === 'Z') { line(x0, y0); }
    }
    return pts;
  }
  function inPoly(poly, px, py) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  CC.sims.headlight = function (box, ui) {
    css();
    var F = CC.simFx, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var st = null, ready = false;

    box.innerHTML = '<div class="simbar"><div class="simstep headlight-step"></div><div class="simstats headlight-stats"></div></div>' +
      '<div class="headlight-row"><div class="headlight-left"><div class="simwrap headlight-wrap"><canvas class="sim headlight-cv" width="' + W + '" height="' + H + '" aria-label="A cloudy yellow headlight on a car. Rub tools over the lens."></canvas></div>' +
      '<div class="headlight-hud"><span>This step: <span class="headlight-meter headlight-prog"><i style="width:0"></i></span> <span class="headlight-pct">0%</span></span>' +
      '<button type="button" class="btn headlight-rub">✋ Rub it</button>' +
      '<span class="headlight-waterbox" hidden>Water: <span class="headlight-meter water headlight-water"><i style="width:0"></i></span></span></div></div>' +
      '<div class="headlight-side"><div class="headlight-chips"></div><div class="headlight-tray"></div><div class="headlight-fin"></div></div></div>' +
      '<div class="simfb headlight-fb"></div><div class="actions headlight-act"></div><div class="headlight-cursor"></div>';
    var cv = box.querySelector('.headlight-cv'), ctx = cv.getContext('2d');
    var stepEl = box.querySelector('.headlight-step'), stats = box.querySelector('.headlight-stats'), fb = box.querySelector('.headlight-fb'), act = box.querySelector('.headlight-act');
    var tray = box.querySelector('.headlight-tray'), chips = box.querySelector('.headlight-chips'), fin = box.querySelector('.headlight-fin'), cursor = box.querySelector('.headlight-cursor');
    var progEl = box.querySelector('.headlight-prog i'), pctEl = box.querySelector('.headlight-pct'), waterBox = box.querySelector('.headlight-waterbox'), waterEl = box.querySelector('.headlight-water');

    var rubBtn = box.querySelector('.headlight-rub');
    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read'); }
    function setStep(msg) { stepEl.innerHTML = '<b>' + ui.esc(msg) + '</b> ' + ui.sayBtn(msg); }
    /* glow the thing(s) to touch now; clears every other glow in this sim */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      [].forEach.call(els || [], function (e) { if (e) e.classList.add('cc-next'); });
    }
    function toolBtns() { return [].slice.call(tray.querySelectorAll('.headlight-tool')); }
    function toolBtn(k) { return tray.querySelector('.headlight-tool[data-k="' + k + '"]'); }
    /* the step's tool choice: glow every tool (plus Finished on the last step), never only the right one */
    function pickGlow() { nextOn(toolBtns().concat([fin.querySelector('.headlight-done')])); }
    function wrongTool() {
      if (!st || st.finished || st.s >= STEPS.length) return;
      setStep('Not that tool now. Pick a different tool from the tray.'); pickGlow();
    }
    function showStats() { stats.innerHTML = '<span>Step ' + Math.min(st.s + 1, 7) + ' of 7</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function alive() { return document.body.contains(cv); }
    function canvas() { var c = document.createElement('canvas'); c.width = W; c.height = H; return c; }

    /* ---------- her pictures ---------- */
    var IMG = { panel: 'clean-panel', ox_mild: 'overlay-oxidation-mild', ox_moderate: 'overlay-oxidation-moderate', ox_heavy: 'overlay-oxidation-heavy',
      sandC: 'overlay-sand-coarse', sandM: 'overlay-sand-medium', sandF: 'overlay-sand-fine', foam: 'overlay-foam', water: 'overlay-water',
      residue: 'overlay-polish-residue', uv: 'overlay-uv-coating', sparkle: 'sparkle' };
    TAPE.forEach(function (t) { IMG['tape_' + t[0]] = 'tape-' + t[0]; });
    var I = {};

    /* ---------- geometry ---------- */
    var poly = sample(LENS_D, 12);
    var cxm = 0, cym = 0; poly.forEach(function (p) { cxm += p[0]; cym += p[1]; }); cxm /= poly.length; cym /= poly.length;
    var lensPath = new Path2D(LENS_D);
    function tracePoly(c) { poly.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); }
    var CELL = 14, cells = [];
    for (var gy = CELL / 2; gy < H; gy += CELL) for (var gx = CELL / 2; gx < W; gx += CELL) if (inPoly(poly, gx, gy)) cells.push([gx, gy]);
    /* tape spots: along her four tape strips, just outside the lens edge */
    var tapePts = [], tapeDir = [];
    TAPE.forEach(function (t, j) {
      var pts = sample(t[1], 22), mx = 0, my = 0;
      pts.forEach(function (p) { tapePts.push([p[0], p[1], j]); mx += p[0]; my += p[1]; });
      mx /= pts.length; my /= pts.length; var d = Math.hypot(mx - cxm, my - cym) || 1; tapeDir.push([(mx - cxm) / d, (my - cym) / d]);
    });

    /* ---------- layers ---------- */
    var L = {}, M = {}, MS = {}; /* L = pictures we rub away; M = masks that show her overlays where they are painted; MS: 0 empty, 1 some, 2 full */
    ['foam', 'c', 'm', 'f', 'res', 'seal', 'tape'].forEach(function (k) { M[k] = canvas(); MS[k] = 0; });
    function mFill(k) { var c = M[k].getContext('2d'); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); MS[k] = 2; }
    function mClear(k) { M[k].getContext('2d').clearRect(0, 0, W, H); MS[k] = 0; }
    function mDot(k, p, r) { var c = M[k].getContext('2d'); c.fillStyle = '#fff'; c.beginPath(); c.arc(p[0], p[1], r || BR, 0, 6.28); c.fill(); if (MS[k] !== 2) MS[k] = 1; }
    function mErase(k, p) { if (!MS[k]) return; erase(M[k], p); if (MS[k] === 2) MS[k] = 1; }
    function buildLayers() {
      var bg = L.bg = canvas(); bg.getContext('2d').drawImage(I.panel, 0, 0, W, H);
      var c = L.cloudy = canvas(); c.getContext('2d').drawImage(I['ox_' + st.level], 0, 0, W, H);
      var d = L.dirt = canvas(), y = d.getContext('2d'); y.save(); y.clip(lensPath);
      y.fillStyle = 'rgba(120,96,60,.28)'; y.fillRect(0, 0, W, H);
      for (var i = 0; i < 900; i++) { y.fillStyle = 'rgba(' + (60 + Math.random() * 50 | 0) + ',' + (45 + Math.random() * 30 | 0) + ',20,' + rnd(0.3, 0.8) + ')'; y.beginPath(); y.arc(Math.random() * W, Math.random() * H, rnd(1, 4), 0, 6.28); y.fill(); }
      for (var j = 0; j < 14; j++) { var bx = Math.random() * W, by = Math.random() * H; y.fillStyle = 'rgba(40,30,15,.75)'; y.beginPath(); y.ellipse(bx, by, rnd(4, 9), rnd(3, 6), rnd(0, 3), 0, 6.28); y.fill(); y.strokeStyle = 'rgba(160,150,60,.5)'; y.lineWidth = 2; y.beginPath(); y.moveTo(bx, by); y.lineTo(bx + rnd(-18, 18), by + rnd(-18, 18)); y.stroke(); }
      y.restore();
      L.damage = canvas(); L.tmp = canvas();
      for (var k in M) mClear(k);
    }

    /* ---------- drawing ---------- */
    var dirty = false;
    function redraw() { if (!dirty) { dirty = true; requestAnimationFrame(paint); } }
    function masked(img, k, alpha, dx, dy) { /* her overlay, shown only where mask k is painted */
      if (!MS[k]) return;
      ctx.globalAlpha = alpha === undefined ? 1 : alpha;
      if (MS[k] === 2) ctx.drawImage(img, dx || 0, dy || 0, W, H);
      else {
        var t = L.tmp.getContext('2d'); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, W, H); t.drawImage(img, 0, 0, W, H);
        t.globalCompositeOperation = 'destination-in'; t.drawImage(M[k], 0, 0); t.globalCompositeOperation = 'source-over';
        ctx.drawImage(L.tmp, dx || 0, dy || 0);
      }
      ctx.globalAlpha = 1;
    }
    function paint() {
      dirty = false; if (!ready) return;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(L.bg, 0, 0);
      masked(I.sandF, 'f'); masked(I.sandM, 'm'); masked(I.sandC, 'c');
      ctx.drawImage(L.cloudy, 0, 0);
      if (st.yellow > 0) { ctx.globalAlpha = st.yellow; ctx.drawImage(I.ox_heavy, 0, 0, W, H); ctx.globalAlpha = 1; }
      ctx.drawImage(L.damage, 0, 0);
      ctx.drawImage(L.dirt, 0, 0);
      if (st.foamA > 0) masked(I.foam, 'foam', st.foamA);
      masked(I.residue, 'res');
      masked(I.uv, 'seal');
      if (st.wet > 0 && st.s >= 2 && st.s <= 4) { ctx.globalAlpha = Math.min(1, st.wet); ctx.drawImage(I.water, 0, 0, W, H); ctx.globalAlpha = 1; }
      drawTape();
      if (st.heat > 0) { var hg = ctx.createRadialGradient(st.heatX, st.heatY, 4, st.heatX, st.heatY, 110); hg.addColorStop(0, 'rgba(255,120,20,' + (0.75 * st.heat) + ')'); hg.addColorStop(1, 'rgba(255,60,0,0)'); ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H); }
      if (st.spark) {
        var sz = 46 + 44 * Math.sin(Math.PI * Math.min(1, st.spark)) + (st.spark >= 1 ? 20 : 0);
        [[300, 250], [560, 205], [790, 175], [430, 400]].forEach(function (q, i) { var s = sz * (i % 2 ? 0.75 : 1); ctx.drawImage(I.sparkle, q[0] - s / 2, q[1] - s / 2, s, s); });
      }
      if (st.banner) {
        ctx.fillStyle = 'rgba(12,13,31,.78)'; ctx.fillRect(0, H - 100, W, 100);
        ctx.fillStyle = '#fff'; ctx.font = '800 44px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(st.banner, W / 2, H - 36); ctx.textAlign = 'start';
        if (st.sun) { ctx.fillStyle = '#ffd23c'; ctx.beginPath(); ctx.arc(W - 70, 70, 34, 0, 6.28); ctx.fill(); ctx.strokeStyle = '#ffd23c'; ctx.lineWidth = 5; for (var i = 0; i < 10; i++) { var a = i * 0.628 + st.sun; ctx.beginPath(); ctx.moveTo(W - 70 + Math.cos(a) * 44, 70 + Math.sin(a) * 44); ctx.lineTo(W - 70 + Math.cos(a) * 62, 70 + Math.sin(a) * 62); ctx.stroke(); } }
      }
    }
    function drawTape() {
      if (st.tapeOff) return;
      if (STEPS[st.s] && STEPS[st.s].id === 'tape' && MS.tape !== 2) { /* faint guide: where the tape goes */
        TAPE.forEach(function (t) { ctx.globalAlpha = 0.2; ctx.drawImage(I['tape_' + t[0]], 0, 0, W, H); }); ctx.globalAlpha = 1;
      }
      if (!MS.tape) return;
      TAPE.forEach(function (t, j) {
        var k = st.peel ? Math.max(0, Math.min(1, st.peel * 4 - j)) : 0; /* peel the strips off one at a time */
        if (k >= 1) return;
        var dx = tapeDir[j][0] * 90 * k, dy = tapeDir[j][1] * 90 * k - 40 * k;
        masked(I['tape_' + t[0]], 'tape', 1 - k, dx, dy);
      });
    }

    /* ---------- state ---------- */
    function reset() {
      ui.stopTalk();
      var lv = ['mild', 'moderate', 'heavy'][Math.floor(Math.random() * 3)];
      st = { s: 0, level: lv, mistakes: 0, log: [], hand: null, wet: 0, cov: new Uint8Array(cells.length), covN: 0, taped: new Uint8Array(tapePts.length), tapedN: 0,
        slowRub: 0, slowWarned: {}, dryWarned: {}, coarseWarned: {}, polishWarned: false, uvWarned: false, scuffed: false, yellow: 0, heat: 0, banner: '', sun: 0, busy: false, finished: false,
        foamA: 1, wipe: false, peel: 0, tapeOff: false, spark: 0 };
      fb.innerHTML = ''; act.innerHTML = ''; fin.innerHTML = '';
      cv.setAttribute('aria-label', 'A headlight on a blue car with ' + LEVELS[lv].aria + ' oxidation. Rub tools over the lens.');
      if (ready) buildLayers();
      drawTray(); drawChips(); stepUI(); showStats(); redraw();
      say(ui.esc(LEVELS[lv].say), LEVELS[lv].say, '');
    }
    function stepUI() {
      var S = STEPS[st.s];
      if (!S) return;
      setStep(S.id === 'polish' && st.wipe ? WIPE_SAY : S.bar); progress(0);
      waterBox.hidden = !(st.s >= 2 && st.s <= 4); water();
      drawChips();
      fin.innerHTML = st.s >= 6 && !st.finished ? '<button class="btn primary headlight-done" type="button">🚗 Finished: put it back on the car</button>' : '';
      var b = fin.querySelector('.headlight-done'); if (b) b.onclick = finish;
      if (S.id === 'polish' && st.wipe) nextOn([toolBtn('towel')]); else pickGlow();
    }
    function drawChips() {
      var n = st.sealed ? 7 : st.s;
      chips.innerHTML = STEPS.map(function (S, i) { return '<span class="' + (i < n ? 'ok' : i === n ? 'cur' : '') + '">' + (i + 1) + (i < n ? ' ✓ ' + ui.esc(S.name.replace(/ \([^)]+\)$/, '').replace('Wet-sand with ', '')) : i === n ? ' now' : '') + '</span>'; }).join('');
    }
    function progress(p) { progEl.style.width = Math.round(p * 100) + '%'; pctEl.textContent = Math.round(p * 100) + '%'; }
    function water() { waterEl.style.width = Math.round(st.wet * 100) + '%'; waterEl.parentNode.classList.toggle('low', st.wet < 0.25); }
    function mistake(t) { st.mistakes++; st.log.push(t); showStats(); }

    /* ---------- the tool tray ---------- */
    function drawTray() {
      tray.innerHTML = TOOLS.map(function (t) { return '<button type="button" class="headlight-tool" data-k="' + t.k + '" aria-label="' + ui.esc(t.name) + '">' + trayIcon(t) + '<span>' + ui.esc(t.name) + '</span></button>'; }).join('');
      [].forEach.call(tray.querySelectorAll('.headlight-tool'), function (b) {
        var k = b.getAttribute('data-k'), down = false;
        b.addEventListener('pointerdown', function (ev) {
          if (st.busy) return;
          ev.preventDefault(); F.audio(); down = true; b.setPointerCapture(ev.pointerId);
          take(k); showCursor(ev); lastPt = null;
        });
        b.addEventListener('pointermove', function (ev) { if (!down) return; showCursor(ev); var p = cvPt(ev); if (p) rubTo(p); else lastPt = null; });
        function up() { if (!down) return; down = false; lastPt = null; cursor.style.display = 'none'; endStroke(); }
        b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
        b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); take(k); autoRub(); } });
      });
    }
    function take(k) {
      st.hand = k;
      [].forEach.call(tray.querySelectorAll('.headlight-tool'), function (x) { x.classList.toggle('on', x.getAttribute('data-k') === k); });
      var t = TOOL[k];
      cursor.innerHTML = cursorArt(t);
      cursor.style.transform = 'translate(' + (-100 * t.c[0] / t.vb[0]).toFixed(1) + '%,' + (-100 * t.c[1] / t.vb[1]).toFixed(1) + '%)';
      if (k === 'spray') { spray(); return; }
      var S = STEPS[st.s];
      if (S && !st.busy) { setStep('Rub the ' + (/^[A-Z][a-z]/.test(t.name) ? t.name.charAt(0).toLowerCase() + t.name.slice(1) : t.name) + (k === 'tape' ? ' all the way around the edge' : ' over the whole lens') + ', or tap Rub it.'); nextOn([cv, toolBtn(k), rubBtn]); }
    }
    function showCursor(ev) { cursor.style.display = 'block'; cursor.style.left = ev.clientX + 'px'; cursor.style.top = ev.clientY + 'px'; }
    function cvPt(ev) {
      var r = cv.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return null;
      return [(ev.clientX - r.left) * W / r.width, (ev.clientY - r.top) * H / r.height];
    }
    var lastPt = null, drawing = false;
    function endStroke() { lastPt = null; noiseT = 0; st.lock = false; }
    cv.addEventListener('pointerdown', function (ev) {
      if (!st || st.busy) return;
      if (!st.hand) return say('Pick a tool first: drag it from the tray onto the lens, or tap it and then tap Rub it.', 'Pick a tool first. Drag it from the tray onto the lens, or tap it and then tap Rub it.', '');
      ev.preventDefault(); F.audio(); drawing = true; cv.setPointerCapture(ev.pointerId); lastPt = null; showCursor(ev);
      if (st.hand === 'spray') return spray();
      var p = cvPt(ev); if (p) rubTo(p);
    });
    cv.addEventListener('pointermove', function (ev) { if (!drawing) return; showCursor(ev); var p = cvPt(ev); if (p) rubTo(p); });
    function cvUp() { if (!drawing) return; drawing = false; lastPt = null; cursor.style.display = 'none'; endStroke(); }
    cv.addEventListener('pointerup', cvUp); cv.addEventListener('pointercancel', cvUp);
    /* tap Rub it (no dragging needed): sweeps the tool in hand across the lens, same as the keyboard */
    rubBtn.addEventListener('click', function () {
      if (!st || st.busy || st.autoing) return;
      F.audio();
      if (!st.hand) return say('Pick a tool first: tap it in the tray, then tap Rub it.', 'Pick a tool first. Tap it in the tray, then tap Rub it.', '');
      if (st.hand === 'spray') return spray();
      autoRub();
    });
    function autoRub() { /* keyboard or the Rub it button: sweep the tool across the lens */
      if (st.hand === 'spray' || st.autoing) return;
      st.autoing = true; var me = st;
      var pts = [], row = 0; for (var y = 105; y < 535; y += 45, row++) for (var x = 90; x < 960; x += 36) pts.push([row % 2 ? 1050 - x : x, y]);
      if (st.hand === 'tape') pts = tapePts.map(function (p) { return [p[0], p[1]]; });
      lastPt = null; var i = 0;
      (function go() { if (!alive() || st !== me || st.busy) { me.autoing = false; return; } for (var k = 0; k < 12 && i < pts.length; k++, i++) rubTo(pts[i]); if (i < pts.length) requestAnimationFrame(go); else { me.autoing = false; lastPt = null; endStroke(); } })();
    }

    /* ---------- rubbing ---------- */
    var noiseT = 0;
    function rubTo(p) {
      if (st.busy) return;
      if (!lastPt) { lastPt = p; return dab(p, 0); }
      var lp = lastPt, dx = p[0] - lp[0], dy = p[1] - lp[1], d = Math.hypot(dx, dy), n = Math.max(1, Math.ceil(d / 14)), s0 = st.s, w0 = st.wipe;
      lastPt = p;
      for (var i = 1; i <= n; i++) { if (st.busy || st.s !== s0 || st.wipe !== w0) break; dab([lp[0] + dx * i / n, lp[1] + dy * i / n], d / n); }
    }
    function erase(c, p, r) { var x = c.getContext('2d'); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(p[0], p[1], r || BR, 0, 6.28); x.fill(); x.globalCompositeOperation = 'source-over'; }
    function cover(p) {
      var r2 = (BR + 4) * (BR + 4);
      for (var i = 0; i < cells.length; i++) { if (st.cov[i]) continue; var c = cells[i], dx = c[0] - p[0], dy = c[1] - p[1]; if (dx * dx + dy * dy < r2) { st.cov[i] = 1; st.covN++; } }
      var pr = st.covN / cells.length; progress(Math.min(1, pr / 0.85)); return pr;
    }
    function rubSound() { var now = performance.now(); if (now - noiseT > 120) { noiseT = now; F.noise(0.1, 0.08, GRIT[st.hand] ? 2500 + GRIT[st.hand] : 1200); } }
    function onLens(p) { return inPoly(poly, p[0], p[1]); }
    function dab(p, dist) {
      var S = STEPS[st.s], k = st.hand;
      if (!S || st.lock || !k) return;
      if (k === 'spray') return;
      /* tape: only near the edge; her strips show up piece by piece */
      if (k === 'tape') {
        if (S.id === 'wash') return wrongOnce('tape0', 'Clean it first. Tape doesn’t stick to dirty plastic, and grit left under the tape scratches.', 'wash');
        if (S.id !== 'tape') return note('The tape is already on.');
        var got = 0;
        for (var i = 0; i < tapePts.length; i++) if (!st.taped[i] && Math.hypot(tapePts[i][0] - p[0], tapePts[i][1] - p[1]) < 60) { st.taped[i] = 1; st.tapedN++; got++; mDot('tape', tapePts[i], 24); }
        if (got) { sfx.click(); progress(Math.min(1, st.tapedN / tapePts.length / 0.88)); redraw(); }
        if (st.tapedN / tapePts.length >= 0.88) { for (var j = 0; j < tapePts.length; j++) st.taped[j] = 1; mFill('tape'); stepDone(); }
        return;
      }
      if (!onLens(p)) return;
      rubSound();
      if (k === 'sponge') {
        if (S.id !== 'wash') return note('It’s already clean.');
        erase(L.dirt, p); mDot('foam', p); redraw();
        if (cover(p) >= 0.85) { L.dirt.getContext('2d').clearRect(0, 0, W, H); mFill('foam'); rinse(); stepDone(); }
        return;
      }
      if (k === 'towel') {
        if (S.id === 'polish' && st.wipe) {
          mErase('res', p); erase(L.damage, p); redraw();
          if (cover(p) >= 0.85) { mClear('res'); L.damage.getContext('2d').clearRect(0, 0, W, H); stepDone(); }
          return;
        }
        return note(S.id === 'wash' ? 'Wash it with the soapy sponge first.' : S.id === 'polish' ? 'Polish first. Then wipe off the haze with the towel.' : S.id === 'uv' ? 'It’s already wiped clean. Time to protect it.' : 'The towel is for wiping off polish. That comes later.');
      }
      if (S.id === 'wash') return wrongOnce('wash-' + k, 'Clean it first. Dirt and grit get dragged under the ' + (GRIT[k] ? 'sandpaper' : 'pad') + ' and make deep scratches.', 'wash');
      if (GRIT[k]) return sand(k, p, dist);
      if (k === 'polish') {
        if (S.id === 'tape') return wrongOnce('pol-tape', 'Tape off the paint first. Then sanding comes before polishing.', 'tape');
        if (S.id === 'uv') return note('It’s already polished. Time to protect it.');
        if (S.id !== 'polish') {
          st.slowRub += dist;
          if (st.slowRub > 900 && !st.polishWarned) {
            st.polishWarned = true; mistake('Polished before sanding was done'); wrongTool();
            say('<b>✗ Polish isn’t doing much.</b> Polish is a very mild abrasive. It can’t cut through ' + (S.id === 's800' ? 'the yellow, oxidized layer' : 'sanding scratches') + '. You’d rub for hours. <div class="rightans">Finish wet-sanding first (coarse to fine). Polish comes after the 3000 grit.</div>',
              'Polish isn’t doing much. It can’t cut through ' + (S.id === 's800' ? 'the yellow oxidized layer' : 'sanding scratches') + '. Finish wet-sanding first, coarse to fine. Polish comes after the 3000 grit.', 'bad');
          }
          return;
        }
        mErase('f', p); erase(L.damage, p); mDot('res', p); redraw();
        if (st.wipe) return note('Polished. Now wipe off the haze with the microfiber towel.');
        if (cover(p) >= 0.85) polished();
        return;
      }
      if (k === 'uv') {
        if (S.id === 'polish' && st.wipe) return note('Wipe off the polish haze first, or the sealant seals the haze in.');
        if (S.id !== 'uv') {
          if (!st.uvWarned) { st.uvWarned = true; mistake('Put UV sealant on too early'); }
          wrongTool();
          return say('<b>✗ Not yet.</b> The UV sealant locks in whatever is under it: yellow, scratches and all. <div class="rightans">Seal it last, after it’s sanded and polished clear.</div>', 'Not yet. The UV sealant locks in whatever is under it. Seal it last, after it’s sanded and polished clear.', 'bad');
        }
        mDot('seal', p); redraw();
        if (cover(p) >= 0.85) { mFill('seal'); stepDone(); }
      }
    }
    function polished() { /* polish is done: now the towel wipes off her polish haze */
      mClear('f'); L.damage.getContext('2d').clearRect(0, 0, W, H); mFill('res');
      st.wipe = true; st.cov = new Uint8Array(cells.length); st.covN = 0; lastPt = null; st.lock = true; st.hand = null;
      [].forEach.call(tray.querySelectorAll('.headlight-tool'), function (x) { x.classList.remove('on'); });
      sfx.click(); redraw(); progress(0); setStep(WIPE_SAY); nextOn([toolBtn('towel')]);
      say('<b>✓ Polished.</b> Polish leaves a thin, cloudy haze. Wipe it off with a clean microfiber towel.', 'Polished. Polish leaves a thin, cloudy haze. Wipe it off with a clean microfiber towel.', 'good');
    }
    function rinse() { /* the foam rinses away after washing */
      animate(700, function (k) { st.foamA = 1 - k; redraw(); }, function () { st.foamA = 0; mClear('foam'); redraw(); });
    }
    function sand(k, p, dist) {
      var S = STEPS[st.s], g = GRIT[k];
      if (S.id === 'tape') return scuff(p);
      if (S.id === 'uv' || st.finished) return wrongOnce('sand-uv', 'Don’t sand now: it’s already clear. Sanding again means doing every finer grit and the polish all over.', null);
      if (!S.grit) { /* polish step */
        if (g < 3000) return coarseLast(k, p);
        return note('The 3000 grit is done. Now polish.');
      }
      if (st.wet <= 0) return dry(p);
      st.wet = Math.max(0, st.wet - dist / 6000); water();
      if (st.wet <= 0) return dry(p);
      if (st.wet < 0.25 && !st.lowSaid) { st.lowSaid = true; say('Getting dry. Spray more water before it runs out.', 'Getting dry. Spray more water.', ''); }
      if (g > S.grit) { /* too fine for this step */
        st.slowRub += dist;
        if (st.slowRub > 700 && !st.slowWarned[S.id]) {
          st.slowWarned[S.id] = true; mistake('Started with ' + g + ' grit when ' + S.grit + ' was next'); wrongTool();
          say('<b>✗ Barely any progress.</b> ' + g + ' grit is too fine for this step. ' + (S.grit === 800 ? 'Fine paper only smooths. It would take forever to cut through the yellow layer.' : 'It skips a step, so it can’t remove the deeper scratches from the last paper.') + ' <div class="rightans">Go coarse to fine: lower number first. Use the <b>' + S.grit + '</b> now.</div>',
            'Barely any progress. ' + g + ' grit is too fine for this step. Go coarse to fine, lower number first. Use the ' + S.grit + ' now.', 'bad');
        }
        return;
      }
      if (g < S.grit) return coarseLast(k, p);
      /* each paper wipes away the last layer and leaves its own scratch pattern (her sand overlays) */
      if (S.id === 's800') { erase(L.cloudy, p); mDot('c', p); }
      else if (S.id === 's1500') { mErase('c', p); mDot('m', p); }
      else { mErase('m', p); mDot('f', p); }
      erase(L.damage, p); redraw();
      if (cover(p) >= 0.85) {
        if (S.id === 's800') { L.cloudy.getContext('2d').clearRect(0, 0, W, H); mFill('c'); }
        else if (S.id === 's1500') { mClear('c'); mFill('m'); }
        else { mClear('m'); mFill('f'); }
        L.damage.getContext('2d').clearRect(0, 0, W, H); stepDone();
      }
    }
    function spray() {
      var S = STEPS[st.s]; F.noise(0.25, 0.12, 9000);
      if (!S || S.id === 'wash' || S.id === 'tape') return note('Water helps when you sand. Right now: ' + (S ? S.name.toLowerCase() : 'you’re done') + '.');
      if (S.id === 'polish' || S.id === 'uv') return note('No more sanding, so no more spraying. Dry the lens and keep going.');
      st.wet = 1; st.lowSaid = false; water(); redraw();
      setStep('The lens is wet. Pick a sandpaper and rub the lens.'); pickGlow();
      say('<b>💦 Wet.</b> Water keeps the sandpaper from clogging, washes the grit away, and keeps the plastic cool.', 'Wet. Water keeps the sandpaper from clogging, washes the grit away, and keeps the plastic cool.', 'good');
    }
    var noteT = 0;
    function note(t) { var now = performance.now(); if (now - noteT < 2500) return; noteT = now; say(ui.esc(t), t, ''); wrongTool(); }
    var onceT = {};
    function wrongOnce(key, why, fixStep) {
      var now = performance.now(); if (onceT[key] && now - onceT[key] < 3000) return; onceT[key] = now;
      if (!st['w_' + key]) { st['w_' + key] = 1; mistake(why.split('.')[0]); }
      var S = STEPS[st.s]; wrongTool();
      say('<b>✗ Not yet.</b> ' + ui.esc(why) + ' <div class="rightans">' + ui.esc(S ? S.say : '') + '</div>', 'Not yet. ' + why, 'bad');
    }

    /* ---------- the mistakes with animations ---------- */
    function animate(ms, f, done) { var t0 = performance.now(); if (RM) { f(1); if (done) done(); return; } (function go(now) { var k = Math.min(1, (now - t0) / ms); f(k); if (k < 1 && alive()) requestAnimationFrame(go); else if (done) done(); })(t0); }
    function shake() { var wrap = cv.closest('.simwrap'); if (wrap && !RM) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); } }
    function scuff(p) {
      if (st.busy) return;
      st.busy = true; if (!st.scuffed) { st.scuffed = true; mistake('Sanded without taping the paint'); }
      F.noise(0.7, 0.4, 4000); shake();
      var b = L.bg.getContext('2d'), lines = [];
      for (var i = 0; i < 70; i++) {
        var t = tapePts[Math.floor(Math.random() * tapePts.length)], a = rnd(0, 6.28), len = rnd(25, 80), dx = t[0] - cxm, dy = t[1] - cym, d = Math.hypot(dx, dy), ox = t[0] + dx / d * rnd(6, 60), oy = t[1] + dy / d * rnd(6, 60);
        lines.push([ox, oy, ox + Math.cos(a) * len, oy + Math.sin(a) * len]);
      }
      var drawn = 0;
      animate(900, function (k) {
        var upto = Math.round(lines.length * k);
        b.save(); b.beginPath(); b.rect(0, 0, W, H); tracePoly(b); b.clip('evenodd'); /* scratches land on the paint, not the lens */
        b.lineCap = 'round';
        for (; drawn < upto; drawn++) { var l = lines[drawn]; b.strokeStyle = 'rgba(225,232,245,.75)'; b.lineWidth = rnd(1.5, 3.5); b.beginPath(); b.moveTo(l[0], l[1]); b.lineTo(l[2], l[3]); b.stroke(); }
        b.restore();
        redraw();
      }, function () {
        st.busy = false; wrongTool();
        say('<b>✗ You scuffed the paint!</b> Sandpaper scratches the car’s paint just as easily as the lens. Now the paint needs its own repair. <div class="rightans">Tape off the paint around the headlight first: rub the painter’s tape all the way around the edge.</div>',
          'You scuffed the paint! Sandpaper scratches the car’s paint just as easily as the lens. Tape off the paint around the headlight first.', 'bad');
      });
    }
    function dry(p) {
      if (st.busy) return;
      st.busy = true; var S = STEPS[st.s];
      if (!st.dryWarned[S.id]) { st.dryWarned[S.id] = true; mistake('Sanded dry'); }
      F.noise(0.6, 0.45, 2000); F.tone(90, 0.4, 0.2, 'sawtooth'); shake();
      var d = L.damage.getContext('2d'); d.save(); d.clip(lensPath); d.lineCap = 'round';
      for (var i = 0; i < 26; i++) {
        var a = rnd(-0.5, 0.5) + (i % 2 ? 0 : 3.14), x = p[0] + rnd(-90, 90), y = p[1] + rnd(-90, 90), len = rnd(50, 160);
        d.strokeStyle = 'rgba(70,60,50,.55)'; d.lineWidth = rnd(2, 4.5); d.beginPath(); d.moveTo(x, y); d.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); d.stroke();
        d.strokeStyle = 'rgba(255,255,255,.7)'; d.lineWidth = 1.5; d.beginPath(); d.moveTo(x + 2, y + 2); d.lineTo(x + 2 + Math.cos(a) * len, y + 2 + Math.sin(a) * len); d.stroke();
      }
      d.restore();
      st.heatX = p[0]; st.heatY = p[1];
      animate(1400, function (k) { st.heat = k < 0.3 ? k / 0.3 : 1 - (k - 0.3) / 0.7; redraw(); }, function () {
        st.heat = 0; st.busy = false; redraw();
        setStep('Tap the spray bottle to wet the lens, then keep sanding.'); nextOn([toolBtn('spray')]);
        say('<b>✗ Sanding dry!</b> Without water the paper clogs, digs deep scratches, and gets hot enough to soften the plastic. See the scratches? <div class="rightans">Grab the <b>spray bottle</b> and keep the lens wet the whole time you sand. (Wet sanding will smooth those scratches out.)</div>',
          'Sanding dry! Without water the paper clogs, digs deep scratches, and gets hot enough to soften the plastic. Use the spray bottle and keep the lens wet the whole time you sand.', 'bad');
      });
    }
    function coarseLast(k, p) {
      if (st.busy) return;
      var S = STEPS[st.s], g = GRIT[k];
      st.busy = true;
      if (!st.coarseWarned[S.id + k]) { st.coarseWarned[S.id + k] = 1; mistake('Used ' + g + ' grit after a finer grit'); }
      F.noise(0.5, 0.3, 3000);
      var d = L.damage.getContext('2d'); d.save(); d.clip(lensPath);
      for (var i = 0; i < 160; i++) { var x = p[0] + rnd(-150, 150), y = p[1] + rnd(-150, 150), a = rnd(0, 6.28), r = rnd(10, 40); d.strokeStyle = 'rgba(245,246,248,' + rnd(0.35, 0.7) + ')'; d.lineWidth = rnd(1, 2.5); d.beginPath(); d.arc(x, y, r, a, a + rnd(0.5, 1.8)); d.stroke(); }
      d.fillStyle = 'rgba(236,238,240,.25)'; d.beginPath(); d.arc(p[0], p[1], 150, 0, 6.28); d.fill();
      d.restore();
      animate(500, function () { redraw(); }, function () {
        st.busy = false; wrongTool();
        var next = S.grit ? 'the ' + S.grit : 'polish';
        say('<b>✗ Hazy scratches!</b> ' + g + ' grit is coarser than the paper you just used, so it put deep scratches back in. Ending on a coarse grit leaves the lens hazy. <div class="rightans">Always go coarse to fine (low number to high) and never go back. Rub with ' + next + ' to smooth that patch out.</div>',
          'Hazy scratches! ' + g + ' grit is coarser than the paper you just used, so it put deep scratches back. Always go coarse to fine and never go back. Rub with ' + next + ' to smooth that patch out.', 'bad');
      });
    }

    /* ---------- steps ---------- */
    function stepDone() {
      var S = STEPS[st.s];
      sfx.clip(); F.tone(880, 0.12, 0.1, 'sine'); progress(1);
      st.cov = new Uint8Array(cells.length); st.covN = 0; st.slowRub = 0; lastPt = null; st.wipe = false; redraw();
      st.lock = true; st.hand = null; /* finish this stroke without using the old tool on the next step */
      [].forEach.call(tray.querySelectorAll('.headlight-tool'), function (x) { x.classList.remove('on'); });
      say('<b>✓ ' + ui.esc(S.name) + '.</b> ' + ui.esc(S.done), S.name + '. ' + S.done, 'good');
      st.s++;
      if (st.s === 5) st.wet = 0;
      showStats();
      if (st.s >= STEPS.length) { st.s = 6; st.sealed = true; setStep('Sealed! Tap Finished: put it back on the car.'); drawChips(); fin.innerHTML = '<button class="btn primary headlight-done" type="button">🚗 Finished: put it back on the car</button>'; fin.querySelector('.headlight-done').onclick = finish; nextOn([fin.querySelector('.headlight-done')]); return; }
      nextOn([]);
      setTimeout(function () { if (alive()) stepUI(); }, 50);
    }
    function peelTape(then) { /* the painter's tape comes off before it goes back on the car */
      if (st.tapeOff || !MS.tape) { st.tapeOff = true; return then(); }
      F.noise(0.5, 0.12, 2500);
      animate(900, function (k) { st.peel = k; redraw(); }, function () { st.tapeOff = true; redraw(); then(); });
    }
    function finish() {
      if (st.busy) return;
      st.busy = true; fin.innerHTML = ''; var sealed = !!st.sealed;
      setStep('Watch: time passes…'); nextOn([]);
      say('Peel off the painter’s tape…', 'Peel off the painter’s tape.', '');
      peelTape(function () {
        if (!alive()) return;
        if (!sealed) mistake('Skipped the UV sealant');
        var months = sealed ? 12 : 6;
        animate(RM ? 1 : 3600, function (k) {
          var m = Math.max(1, Math.ceil(k * months));
          st.banner = (sealed ? '' : '☀ ') + m + (m === 1 ? ' month' : ' months') + ' later…'; st.sun = k * 12;
          st.yellow = sealed ? 0 : Math.min(0.92, k * 1.0);
          redraw();
        }, function () {
          if (sealed) {
            st.banner = '1 year later: still clear!'; st.finished = true; redraw();
            animate(1200, function (k) { st.spark = k; redraw(); }, function () { st.spark = 1; redraw(); });
            done();
            return;
          }
          say('<b>✗ It turned yellow again!</b> Sanding and polishing took off the factory UV coating. Bare plastic yellows in the sun in just a few months. <div class="rightans">The last step is always the <b>UV sealant / clear coat</b>. It blocks the sun so it stays clear.</div>',
            'It turned yellow again! Sanding took off the factory UV coating, and bare plastic yellows in the sun in a few months. The last step is always the UV sealant.', 'bad');
          act.innerHTML = '<button class="btn primary headlight-back" type="button">⏪ Go back and seal it</button>';
          setStep('Read why, then tap Go back and seal it.'); nextOn([act.querySelector('.headlight-back')]);
          act.querySelector('.headlight-back').onclick = function () { act.innerHTML = ''; st.yellow = 0; st.banner = ''; st.peel = 0; st.tapeOff = false; st.busy = false; redraw(); stepUI(); say('Back to the day you polished it. Now protect it.', 'Back to the day you polished it. Now protect it.', ''); };
        });
      });
    }
    function done() {
      st.busy = false;
      setStep('Read your results, or tap Do it again.');
      var pct = Math.max(0, 100 - st.mistakes * 10); ui.setBest('sim:headlight', pct); if (!st.mistakes) ui.confetti();
      var order = STEPS.map(function (S) { return S.name; }).join(', then ') + ', then peel off the tape';
      say('<b>💡 Headlight restored!</b> Mistakes: ' + st.mistakes + '.' + (st.log.length ? '<ul style="margin:6px 0 0 18px;padding:0">' + st.log.map(function (l) { return '<li>' + ui.esc(l) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="rightans"><b>The order:</b> ' + ui.esc(order) + '. Keep it wet while you sand, and go coarse to fine (higher number = finer).</div>',
        'Headlight restored! Mistakes: ' + st.mistakes + '. The order: ' + order + '. Keep it wet while you sand, and go coarse to fine. Higher number means finer.', 'good');
      act.innerHTML = '<button class="btn primary headlight-again" type="button">Do it again</button>';
      act.querySelector('.headlight-again').onclick = reset;
      nextOn([act.querySelector('.headlight-again')]);
    }

    setStep('Loading the headlight…');
    st = { s: 0, level: 'moderate', mistakes: 0, log: [], taped: new Uint8Array(tapePts.length), yellow: 0, heat: 0, banner: '', wet: 0, foamA: 0, peel: 0, tapeOff: false, spark: 0 };
    var keys = Object.keys(IMG), left = keys.length, failed = false;
    keys.forEach(function (k) {
      var im = new Image();
      im.onload = function () { I[k] = im; if (--left === 0 && !failed && alive()) { ready = true; reset(); } };
      im.onerror = function () { if (failed) return; failed = true; say('The headlight pictures didn’t load. Check your connection and reload the page.', 'The headlight pictures didn’t load.', 'bad'); };
      im.src = A + IMG[k] + '.png';
    });
  };
})();

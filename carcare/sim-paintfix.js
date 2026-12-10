/* asl.cool/carcare: "Paint layers lab" simulator, 2026-12-09.
   Left: a close-up of a red hood (panel SVG). Right: a magnified side view of the paint at that spot (metal, primer, base coat, clear coat,
   and wax once it is on). Six problems on the same hood, in the class detail order (wash, clay, polish, wax):
   water spots, bonded contamination, swirl marks, oxidation, a scratch in the clear coat, a scratch down to the primer.
   For each: do the test (bag test = drag a bag-covered hand; fingernail test = drag a fingernail across), pick the LEAST aggressive fix,
   then do it by dragging the tool over the panel. Polish and compound take a slice off the clear coat (the side view gets thinner and the
   "Clear coat left" number drops); compound cuts more. The DA polisher must keep moving in slow passes: held still it heats
   up and cuts too much clear coat in that spot (side view: a dip in the clear coat; panel: dull hazy spot; smoke + shake).
   A DA is the safer polisher; a rotary is the real burn-through risk (class notes).
   Then wax (adds a layer, removes nothing), and microfiber laundry (wash separately, no fabric softener, toss a dropped towel).
   Mistakes: wrong fix (why + hint, the answer on the 2nd miss), polishing over bumps (grinds new scratches), compound on a scratch
   your nail catches in (cuts clear coat, scratch stays), holding the DA still (too hot, cuts too much), compound instead of wax at the end, laundry mistakes.
   All art is drawn here. */
(function () {
  window.CC = window.CC || {};
  CC.sims = CC.sims || {};
  CC.simList = CC.simList || [];
  CC.simList.push({ id: 'paintfix', unit: 'detail', icon: '🔬', title: 'Paint layers lab', sub: 'Test the paint, pick the gentlest fix, and polish without cutting too much.' });

  function css() {
    if (document.getElementById('paintfix-css')) return;
    var s = document.createElement('style'); s.id = 'paintfix-css';
    s.textContent =
      '.paintfix-row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start}' +
      '.paintfix-pan{flex:1 1 420px;max-width:660px}.paintfix-sec{flex:1 1 220px;max-width:330px}' +
      '.paintfix-wrap{background:#1b2030}.paintfix-swrap{background:#10131f;border-radius:14px;overflow:hidden}' +
      '.paintfix-sec svg{width:100%;height:auto;display:block}' +
      '.paintfix-hud{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;margin-top:8px;font-size:14px;font-weight:700;color:var(--mute)}' +
      '.paintfix-meter{display:inline-block;width:110px;height:12px;border-radius:6px;background:#2b2f4d;overflow:hidden;vertical-align:middle;margin-left:6px}' +
      '.paintfix-meter i{display:block;height:100%;width:0;background:var(--green);transition:width .12s}.paintfix-meter.heat i{background:linear-gradient(90deg,#f5c537,#ff4b12)}' +
      '.paintfix-warn{color:#ffb08a}' +
      '.paintfix-ch{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
      '.paintfix-ch button{display:flex;align-items:center;gap:8px;border:2px solid var(--line);background:var(--card2);color:var(--ink);border-radius:12px;padding:9px 12px;font-weight:700;font-size:15px;cursor:pointer}' +
      '.paintfix-ch button:hover{border-color:var(--purple)}.paintfix-ch button span{font-size:22px}' +
      '.sim .paintfix-t{font:800 30px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:7px;paint-order:stroke;pointer-events:none}' +
      '.sim .paintfix-tool{cursor:grab}.sim .paintfix-sel{filter:drop-shadow(0 0 5px #ffcf33) drop-shadow(0 0 9px #ffcf33)}' +
      '.paintfix-tap{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.paintfix-tap button{min-height:48px;padding:8px 16px;font-size:16px;touch-action:none;user-select:none;-webkit-user-select:none}' +
      '.paintfix-tap .paintfix-holdbtn.held{transform:scale(.97);box-shadow:0 0 0 4px rgba(255,207,51,.45)}';
    document.head.appendChild(s);
  }

  /* ---------- geometry ---------- */
  var PX = 30, PY = 40, PW = 940, PH = 620, DOCK = [500, 770];
  var COLS = 8, ROWS = 6;
  /* side view (viewBox 600 x 680) */
  var SX0 = 30, SX1 = 380, SCX = 205, STOP = 200, SCT = 220, SBASE = 420, SPRI = 500, SMET = 570, SBOT = 650;
  var PAINT = '#b3202c';
  var SCR_DEEP = [[180, 250], [330, 300], [470, 350], [640, 420], [800, 480]];
  var SCR_PRI = [[240, 560], [380, 455], [520, 350], [640, 260], [760, 170]];

  var FIX = {
    wash: ['🧽', 'Wash and dry with microfiber'], clay: ['🧱', 'Clay bar + lube'], polish: ['🌀', 'Polish (fine cut)'],
    compound: ['⚙️', 'Compound (heavy cut)'], shop: ['🖌️', 'Touch-up paint or body shop'], wax: ['🕯️', 'Wax only']
  };
  var FIX_ORDER = ['wash', 'clay', 'polish', 'compound', 'shop', 'wax'];

  var CASES = [
    { def: 'spots', name: 'Water spots', test: 'bag',
      intro: 'Problem 1 of 6: White rings all over the hood. Do the bag test.',
      res: 'Smooth as glass. No bumps. These white rings are minerals left behind when water dried on the paint (like washing in the sun).',
      stages: [{ fix: 'wash', hint: 'Start with the gentlest fix. These spots sit on top of the paint.', right: 'Wash it again and dry it with a clean microfiber towel.' }],
      wrong: { clay: 'Clay is for bumps you can feel, and the bag test was smooth.', polish: 'Polish cuts off clear coat. These spots sit on top, so a wash comes first.',
        compound: 'Compound is the heaviest cut. Way too much for spots sitting on top of the paint.', shop: 'Nothing is damaged. A wash can fix this for free.',
        wax: 'Wax over the spots just seals them in under the wax.' },
      done: 'Spots gone. Fresh water spots usually come off with another wash and a microfiber dry. Spots baked on in hot sun or left for weeks can etch into the clear coat, and those need polishing. Wash in the shade to prevent them.' },
    { def: 'bumps', name: 'Bonded contamination', test: 'bag',
      intro: 'Problem 2 of 6: The hood is clean, but something feels off. Do the bag test again.',
      res: 'Bumpy and gritty, like sandpaper! Those are bonded contaminants (tree sap, rail dust, overspray). They are stuck on, so washing left them.',
      stages: [{ fix: 'clay', hint: 'You can feel bumps stuck ON the paint. Which tool pulls them off without cutting the paint?', right: 'Clay bar with clay lube.' }],
      wrong: { wash: 'You just washed it. These are bonded (stuck on). Washing leaves them.', shop: 'The paint under the bumps is fine. It only needs the bumps pulled off.',
        wax: 'Wax over bumps seals the grit in, and the paint still feels rough.' },
      grind: 'Polishing over bumps grinds that grit into the paint and makes NEW scratches.',
      done: 'Smooth as glass. Clay pulls out what washing leaves, and it takes off no clear coat. (If you drop a clay bar, throw it away.)' },
    { def: 'swirl', name: 'Swirl marks', test: 'nail',
      intro: 'Problem 3 of 6: Fine circles (swirl marks) show in the sunlight. Do the fingernail test.',
      res: 'Your nail glides right over them. The swirls are very shallow scratches in the top of the clear coat.',
      stages: [{ fix: 'polish', hint: 'The swirls are shallow, only in the clear coat. Pick the gentlest tool that cuts a tiny bit.', right: 'Polish with the DA polisher.', eff: 1, amount: 0.06 }],
      wrong: { wash: 'Washing cleans, but it can’t remove scratches. (Washing with a dirty mitt is what CAUSES swirls.)', clay: 'Clay lifts contamination. It doesn’t cut, so the swirls stay.',
        compound: 'Compound would work, but it removes more clear coat than polish. Least aggressive first.', shop: 'Your nail didn’t catch, so it’s most likely only in the clear coat. You can fix it yourself.',
        wax: 'Wax can hide swirls for a few washes, then they come back. Wax protects; it doesn’t correct.' },
      done: 'Swirls gone! Look at the side view: polish took a thin slice off the clear coat.' },
    { def: 'oxid', name: 'Dull, oxidized paint', test: 'bag',
      intro: 'Problem 4 of 6: This part of the hood looks dull and chalky, not shiny. Do the bag test.',
      res: 'Smooth, no bumps. The top of the clear coat is oxidized: years of sun made it dull and chalky.',
      stages: [{ fix: 'polish', hint: 'The damage is the very top of the clear coat. Pick the gentlest tool that cuts a tiny bit.', right: 'Polish with the DA polisher.', eff: 1, amount: 0.06 }],
      wrong: { wash: 'The oxidation is part of the clear coat. Soap can’t take it off.', clay: 'No bumps, so clay won’t help. Clay doesn’t cut.',
        compound: 'Start with the least aggressive fix that might work: polish. Step up to compound only if polish isn’t enough.', shop: 'The paint is dull, not missing. You can fix this yourself.',
        wax: 'Wax over dull paint is still dull underneath. Polish removes the oxidized top. Wax comes after.' },
      done: 'Shiny again! Polish cut off the dull top. Polish corrects; wax protects.' },
    { def: 'deep', name: 'Scratch in the clear coat', test: 'nail',
      intro: 'Problem 5 of 6: A thin scratch from a branch. Do the fingernail test.',
      res: 'You can feel it a little, but your nail does NOT catch. It is most likely still in the clear coat.',
      stages: [
        { fix: 'polish', hint: 'Your nail didn’t catch. Least aggressive first: which tool cuts the least?', right: 'Try polish first.', eff: 0.4, amount: 0.06 },
        { fix: 'compound', ask: 'Better, but you can still see the scratch. Polish wasn’t enough. What next?', hint: 'Polish helped but didn’t finish it. Step up ONE level.', right: 'Compound (heavy cut) with the DA polisher.', eff: 1, amount: 0.18, haze: true,
          wrong: { polish: 'You already polished. It helped, but the scratch is still there. Step up one level.', shop: 'Your nail didn’t catch, so it’s probably still in the clear coat. Try one step stronger first.' } },
        { fix: 'polish', auto: true, ask: 'Scratch gone! But compound leaves a light haze. Finish with polish to bring the gloss back.', eff: 1, amount: 0.03, target: 'haze' }
      ],
      wrong: { wash: 'Washing can’t remove a scratch.', clay: 'Clay lifts bumps off the paint. It doesn’t cut, so the scratch stays.',
        compound: 'Least aggressive first. Try polish, and step up to compound only if polish isn’t enough. Every cut uses up clear coat.',
        shop: 'Your nail didn’t catch, so it’s probably in the clear coat. You can try to fix it yourself.', wax: 'Wax might hide it for a week. It doesn’t remove anything.' },
      done: 'Scratch gone. Look at the clear coat number: compound cut much more than polish. Clear coat doesn’t grow back, so a hood only takes so many corrections.' },
    { def: 'primer', name: 'Scratch down to the primer', test: 'nail',
      intro: 'Problem 6 of 6: A long scratch with gray in it. Do the fingernail test.',
      res: 'CATCH! Your nail snags in it. The scratch goes through the clear coat AND the color, down to the gray primer.',
      stages: [{ fix: 'shop', hint: 'Your nail caught. That usually means it’s too deep to polish out. Here, paint is missing.', right: 'Touch-up paint for a small scratch, or a body shop.' }],
      wrong: { wash: 'Washing can’t put paint back.', clay: 'Clay doesn’t fill anything. The paint is missing.', wax: 'Wax can’t fill a scratch your nail catches in. The paint is missing.' },
      cut: 'The compound thinned the clear coat all around, but the scratch is still there. Cutting only REMOVES paint; it can’t put color back.',
      done: 'Filled. Touch-up paint puts color back in a small scratch. A big or long one goes to a body shop to be repainted.' }
  ];

  CC.sims.paintfix = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx, esc = ui.esc;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    box.innerHTML = '<div class="simbar"><div class="simstep paintfix-step"></div><div class="simstats paintfix-stats"></div></div>' +
      '<div class="paintfix-row"><div class="paintfix-pan"><div class="simwrap paintfix-wrap"><svg class="sim paintfix-svg" viewBox="0 0 1000 860" aria-label="Close-up of a red car hood. Drag the tool onto the paint."></svg></div>' +
      '<div class="paintfix-hud"><span>Progress <span class="paintfix-meter paintfix-prog"><i></i></span></span>' +
      '<span class="paintfix-heatbox" hidden>Pad heat <span class="paintfix-meter heat paintfix-heat"><i></i></span></span><span class="paintfix-warn"></span></div>' +
      '<div class="paintfix-tap"><button type="button" class="btn primary paintfix-testbtn" hidden>✋ Do the test</button><button type="button" class="btn primary paintfix-holdbtn" hidden>✋ Hold to polish</button></div></div>' +
      '<div class="paintfix-sec"><div class="paintfix-swrap"><svg class="paintfix-ssvg" viewBox="0 0 600 680" aria-label="Magnified side view of the paint layers"></svg></div></div></div>' +
      '<div class="paintfix-ch"></div><div class="paintfix-wait small" aria-live="polite"></div><div class="simfb paintfix-fb"></div><div class="actions paintfix-act"></div>';
    var svg = box.querySelector('.paintfix-svg'), ssvg = box.querySelector('.paintfix-ssvg');
    var stepEl = box.querySelector('.paintfix-step'), stats = box.querySelector('.paintfix-stats'), fb = box.querySelector('.paintfix-fb'), act = box.querySelector('.paintfix-act'), chEl = box.querySelector('.paintfix-ch'), waitEl = box.querySelector('.paintfix-wait'), waitT = 0;
    function waitNote() { waitEl.textContent = 'Wait for it to finish…'; clearTimeout(waitT); waitT = setTimeout(function () { waitEl.textContent = ''; }, 1600); }
    var progEl = box.querySelector('.paintfix-prog i'), heatBox = box.querySelector('.paintfix-heatbox'), heatEl = box.querySelector('.paintfix-heat i'), warnEl = box.querySelector('.paintfix-warn');

    function alive() { return document.body.contains(svg); }
    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read'); }
    function bad(title, why, right) { say('<b>✗ ' + esc(title) + '</b> ' + esc(why) + '<div class="rightans">' + esc(right) + '</div>', title + ' ' + why + ' ' + right, 'bad'); }
    function setStep(msg) { stepEl.innerHTML = '<b>' + esc(msg) + '</b> ' + ui.sayBtn(msg); }
    function showStats() { stats.innerHTML = '<span>' + (st.phase === 'laundry' ? 'Towel care' : st.c < CASES.length ? 'Problem ' + (st.c + 1) + ' of 6' : 'Protect') + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function mistake(label) { st.mistakes++; if (label && st.log.indexOf(label) < 0) st.log.push(label); showStats(); }
    function animate(ms, f, done) { var t0 = performance.now(); if (RM) { f(1); if (done) done(); return; } (function go(now) { var k = Math.min(1, (now - t0) / ms); f(k); if (k < 1 && alive()) requestAnimationFrame(go); else if (done && alive()) done(); })(t0); }
    function shake() { var w = svg.closest('.simwrap'); if (w && !RM) { w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); } }
    function setProg(k) { progEl.style.width = Math.round(Math.min(1, k) * 100) + '%'; }
    function setHeat(h) { heatEl.style.width = Math.round(Math.min(1, h) * 100) + '%'; }
    function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
    function inPanel(p) { return p[0] > PX && p[0] < PX + PW && p[1] > PY && p[1] < PY + PH; }
    function segX(a, b, c, d) { /* do segments ab and cd cross? */
      function o(p, q, r) { return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); }
      return (o(a, b, c) > 0) !== (o(a, b, d) > 0) && (o(c, d, a) > 0) !== (o(c, d, b) > 0);
    }
    function crossesLine(a, b, line) { for (var i = 1; i < line.length; i++) if (segX(a, b, line[i - 1], line[i])) return true; return false; }
    function pathOf(line) { return 'M ' + line.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L '); }

    /* ---------- panel SVG layers ---------- */
    var defs = mk('defs', {}, svg);
    defs.innerHTML = '<linearGradient id="paintfix-pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d0323e"/><stop offset=".55" stop-color="#b3202c"/><stop offset="1" stop-color="#7e131c"/></linearGradient>' +
      '<radialGradient id="paintfix-sun"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="paintfix-smoke"><stop offset="0" stop-color="#4a4a52" stop-opacity=".9"/><stop offset="1" stop-color="#4a4a52" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="paintfix-clip"><rect x="' + PX + '" y="' + PY + '" width="' + PW + '" height="' + PH + '" rx="28"/></clipPath>';
    var panelG = mk('g', { 'clip-path': 'url(#paintfix-clip)' }, svg);
    var frame = mk('rect', { x: PX, y: PY, width: PW, height: PH, rx: 28, fill: 'none', stroke: '#0b0c1c', 'stroke-width': 4 }, svg);
    var labelG = mk('g', {}, svg);
    var toolG = mk('g', {}, svg);
    var fxG = mk('g', {}, svg);
    var maskN = 0;

    var st = null, drag = null, L = {};
    var testBtn = box.querySelector('.paintfix-testbtn'), holdBtn = box.querySelector('.paintfix-holdbtn');

    function drawDefect(g, type) {
      var i;
      if (type === 'spots') for (i = 0; i < 34; i++) mk('circle', { cx: rnd(PX + 40, PX + PW - 40), cy: rnd(PY + 40, PY + PH - 40), r: rnd(8, 22), fill: '#fff', 'fill-opacity': 0.12, stroke: '#f6f1e6', 'stroke-width': 3, opacity: 0.85 }, g);
      if (type === 'bumps') for (i = 0; i < 140; i++) mk('circle', { cx: rnd(PX + 20, PX + PW - 20), cy: rnd(PY + 20, PY + PH - 20), r: rnd(2, 4.5), fill: i % 3 ? '#2a1712' : '#d99a1e', opacity: 0.9 }, g);
      if (type === 'swirl') for (i = 0; i < 70; i++) mk('circle', { cx: 520 + rnd(-40, 40), cy: 300 + rnd(-30, 30), r: rnd(30, 300), fill: 'none', stroke: '#fff', 'stroke-width': 1.8, opacity: 0.55, 'stroke-dasharray': rnd(20, 70) + ' ' + rnd(30, 120), 'stroke-dashoffset': rnd(0, 200) }, g);
      if (type === 'oxid') {
        mk('rect', { x: PX, y: PY, width: PW, height: PH, fill: '#efe2da', opacity: 0.55 }, g);
        for (i = 0; i < 260; i++) mk('circle', { cx: rnd(PX, PX + PW), cy: rnd(PY, PY + PH), r: rnd(1, 3), fill: '#fff', opacity: 0.5 }, g);
      }
      if (type === 'deep') { mk('path', { d: pathOf(SCR_DEEP), fill: 'none', stroke: '#5a0d12', 'stroke-width': 6, 'stroke-linecap': 'round' }, g); mk('path', { d: pathOf(SCR_DEEP), fill: 'none', stroke: '#fbeeee', 'stroke-width': 3, 'stroke-linecap': 'round' }, g); }
      if (type === 'primer') { mk('path', { d: pathOf(SCR_PRI), fill: 'none', stroke: '#4a0a10', 'stroke-width': 16, 'stroke-linecap': 'round' }, g); mk('path', { d: pathOf(SCR_PRI), fill: 'none', stroke: '#cfcfc6', 'stroke-width': 9, 'stroke-linecap': 'round' }, g); }
    }

    /* rebuild the panel from the state */
    function buildPanel() {
      panelG.innerHTML = ''; fxG.innerHTML = ''; labelG.innerHTML = '';
      mk('rect', { x: PX, y: PY, width: PW, height: PH, fill: 'url(#paintfix-pg)' }, panelG);
      mk('path', { d: 'M 30 420 Q 400 300 970 120 L 970 200 Q 420 370 30 500 Z', fill: '#fff', opacity: 0.1 }, panelG);
      mk('ellipse', { cx: 520, cy: 300, rx: 120, ry: 70, fill: 'url(#paintfix-sun)' }, panelG);
      L.defWrap = mk('g', {}, panelG);
      L.def = mk('g', { opacity: st.defOp }, L.defWrap);
      if (st.c < CASES.length && st.defOp > 0.01) drawDefect(L.def, CASES[st.c].def);
      L.fill = mk('g', {}, panelG);
      L.burn = mk('g', {}, panelG);
      if (st.burnAt) drawBurn(st.burnAt, 1);
      L.hazeWrap = mk('g', {}, panelG);
      L.haze = mk('g', {}, L.hazeWrap);
      if (st.haze) mk('rect', { x: PX, y: PY, width: PW, height: PH, fill: '#fff', opacity: 0.28 }, L.haze);
      L.paint = mk('g', {}, panelG); /* foam, lube, wax film painted in */
      if (st.foam) for (var f = 0; f < 90; f++) mk('circle', { cx: rnd(PX, PX + PW), cy: rnd(PY, PY + PH), r: rnd(10, 26), fill: '#fff', 'fill-opacity': 0.8, stroke: '#dfe9f2', 'stroke-width': 2 }, L.paint);
      if (st.lubeFilm) mk('rect', { x: PX, y: PY, width: PW, height: PH, fill: '#bfe6ff', opacity: 0.3 }, L.paint);
      if (st.shine) mk('path', { d: 'M 30 380 Q 420 260 970 80 L 970 140 Q 420 320 30 440 Z', fill: '#fff', opacity: 0.18 }, panelG);
    }
    function drawBurn(p, k) {
      L.burn.innerHTML = '';
      mk('circle', { cx: p[0], cy: p[1], r: 95 * k, fill: '#fff', opacity: 0.22 }, L.burn);
      mk('circle', { cx: p[0], cy: p[1], r: 60 * k, fill: '#fff', opacity: 0.2 }, L.burn);
      mk('circle', { cx: p[0], cy: p[1], r: 98 * k, fill: 'none', stroke: '#7a1a12', 'stroke-width': 4, opacity: 0.4 }, L.burn);
    }
    /* erase a layer group where the tool passes: wrap it in a mask; black circles go in the returned group */
    function eraser(target, eff) {
      var id = 'paintfix-m' + (++maskN);
      var m = mk('mask', { id: id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1000, height: 860 }, defs);
      mk('rect', { x: 0, y: 0, width: 1000, height: 860, fill: '#fff' }, m);
      var g = mk('g', { opacity: eff }, m);
      var w = mk('g', { mask: 'url(#' + id + ')' }, target.parentNode);
      target.parentNode.insertBefore(w, target); w.appendChild(target);
      return g;
    }

    /* ---------- side view ---------- */
    function sText(x, y, s, size, anchor, fill) { var t = mk('text', { x: x, y: y, 'text-anchor': anchor || 'start', 'font-family': 'system-ui,sans-serif', 'font-weight': 800, 'font-size': size || 26, fill: fill || '#fff' }, ssvg); t.textContent = s; return t; }
    function yAt(r) { return STOP + r * SCT; }
    function drawSec() {
      ssvg.innerHTML = '';
      var r = st.removed + (st.roundCut || 0), yT = yAt(r), C = st.c < CASES.length ? CASES[st.c] : null, def = C ? C.def : '';
      sText(300, 40, 'MAGNIFIED SIDE VIEW', 26, 'middle', '#a4aaca');
      var left = Math.max(0, Math.round((1 - r) * 100)), hotLeft = Math.round(left * (1 - 0.6 * (st.burnK || 0)));
      sText(300, 82, (st.burnK > 0 ? 'Cut too much! Clear coat here: ' + hotLeft + '%' : 'Clear coat left: ' + left + '%'), st.burnK > 0 ? 26 : 30, 'middle', st.burnK > 0 || left < 50 ? '#ff8a8a' : left < 75 ? '#f5c537' : '#3ecf8e');
      sText(300, 116, 'Clear coat is thinner than a sheet of paper.', 21, 'middle', '#a4aaca');
      mk('rect', { x: SX0, y: SMET, width: SX1 - SX0, height: SBOT - SMET, fill: '#8d949c' }, ssvg);
      for (var i = 0; i < 6; i++) mk('line', { x1: SX0, y1: SMET + 12 + i * 12, x2: SX1, y2: SMET + 12 + i * 12, stroke: '#7a8189', 'stroke-width': 2 }, ssvg);
      mk('rect', { x: SX0, y: SPRI, width: SX1 - SX0, height: SMET - SPRI, fill: '#c9c9c0' }, ssvg);
      mk('rect', { x: SX0, y: SBASE, width: SX1 - SX0, height: SPRI - SBASE, fill: PAINT }, ssvg);
      var yd = yT + (SBASE - yT) * 0.6 * (st.burnK || 0);
      mk('path', { d: 'M ' + SX0 + ' ' + yT + ' L ' + (SCX - 80) + ' ' + yT + ' L ' + (SCX - 45) + ' ' + yd + ' L ' + (SCX + 45) + ' ' + yd + ' L ' + (SCX + 80) + ' ' + yT + ' L ' + SX1 + ' ' + yT + ' L ' + SX1 + ' ' + SBASE + ' L ' + SX0 + ' ' + SBASE + ' Z', fill: '#bfe2ff', 'fill-opacity': 0.42 }, ssvg);
      mk('path', { d: 'M ' + SX0 + ' ' + yT + ' L ' + (SCX - 80) + ' ' + yT + ' L ' + (SCX - 45) + ' ' + yd + ' L ' + (SCX + 45) + ' ' + yd + ' L ' + (SCX + 80) + ' ' + yT + ' L ' + SX1 + ' ' + yT, fill: 'none', stroke: '#fff', 'stroke-width': 3 }, ssvg);
      var k = st.secK; /* how much of an on-top defect is left */
      var top0 = yAt(st.caseTop);
      function notch(x, depth, w0, col) { var yb = top0 + depth * SCT; if (yb <= yT + 1) return; var w = w0 * (yb - yT) / (depth * SCT); mk('path', { d: 'M ' + (x - w) + ' ' + (yT - 0.5) + ' L ' + x + ' ' + yb + ' L ' + (x + w) + ' ' + (yT - 0.5) + ' Z', fill: col || '#20242e' }, ssvg); }
      if (def === 'spots' && k > 0) [SCX - 110, SCX - 10, SCX + 100].forEach(function (x) { mk('ellipse', { cx: x, cy: yT - 3, rx: 22, ry: 5, fill: '#f6f1e6', opacity: k }, ssvg); });
      if (def === 'bumps' && k > 0) [SCX - 130, SCX - 60, SCX + 20, SCX + 90, SCX + 150].forEach(function (x, j) { mk('circle', { cx: x, cy: yT - 3, r: 8, fill: j % 2 ? '#d99a1e' : '#2a1712', opacity: k }, ssvg); });
      if (def === 'swirl') [SCX - 120, SCX - 40, SCX + 50, SCX + 130].forEach(function (x) { notch(x, 0.05, 9); });
      if (def === 'oxid') { var yb = top0 + 0.055 * SCT; if (yb > yT + 0.5) mk('rect', { x: SX0, y: yT, width: SX1 - SX0, height: yb - yT, fill: '#f0e4da', opacity: 0.85 }, ssvg); }
      if (def === 'deep') notch(SCX + 70, 0.16, 16);
      if (def === 'primer') {
        mk('path', { d: 'M ' + (SCX - 22) + ' ' + yT + ' L ' + (SCX - 4) + ' ' + (SPRI + 22) + ' L ' + (SCX + 4) + ' ' + (SPRI + 22) + ' L ' + (SCX + 22) + ' ' + yT + ' Z', fill: '#20242e' }, ssvg);
        if (st.fillK > 0) mk('path', { d: 'M ' + (SCX - 22) + ' ' + yT + ' L ' + (SCX - 4) + ' ' + (SPRI + 22) + ' L ' + (SCX + 4) + ' ' + (SPRI + 22) + ' L ' + (SCX + 22) + ' ' + yT + ' Z', fill: PAINT, opacity: st.fillK }, ssvg);
      }
      if (st.hazeK > 0) mk('rect', { x: SX0, y: yT, width: SX1 - SX0, height: 5, fill: '#fff', opacity: 0.7 * st.hazeK }, ssvg);
      if (st.lubeK > 0) mk('rect', { x: SX0, y: yT - 7, width: SX1 - SX0, height: 7, fill: '#7cc6ff', opacity: 0.55 * st.lubeK }, ssvg);
      if (st.wax > 0) { var wt = 16 * st.wax; mk('rect', { x: SX0, y: yT - wt, width: SX1 - SX0, height: wt, fill: '#ffd666', opacity: 0.8 }, ssvg); sText(392, yT - 14, 'Wax', 26, 'start', '#ffd666'); }
      sText(392, (yT + SBASE) / 2 + 9, 'Clear coat', 26, 'start', '#bfe2ff');
      sText(392, SBASE + 34, 'Base coat', 26); sText(392, SBASE + 62, '(color)', 22, 'start', '#ffb3b3');
      sText(392, SPRI + 44, 'Primer', 26, 'start', '#e4e4dc');
      sText(392, SMET + 50, 'Metal', 26, 'start', '#c9ced4');
    }

    /* ---------- tools ---------- */
    var TOOLS = {
      nail: { name: 'fingernail', r: 10, art: function (g) {
        mk('path', { d: 'M -30 20 Q -32 -4 0 -6 Q 32 -4 30 20 L 34 190 L -34 190 Z', fill: '#e2a982', stroke: '#8a5a3c', 'stroke-width': 3 }, g);
        mk('path', { d: 'M -20 30 Q -20 2 0 2 Q 20 2 20 30 L 18 58 Q 0 64 -18 58 Z', fill: '#f8dcd2', stroke: '#b98474', 'stroke-width': 2.5 }, g);
        mk('path', { d: 'M -16 10 Q 0 2 16 10', stroke: '#fff', 'stroke-width': 4, fill: 'none', opacity: 0.8 }, g);
      } },
      bag: { name: 'hand in a plastic bag', r: 70, art: function (g) {
        mk('path', { d: 'M -70 -40 Q -60 -90 0 -92 Q 60 -90 70 -40 L 60 60 Q 0 80 -60 60 Z', fill: '#e2a982', stroke: '#8a5a3c', 'stroke-width': 3 }, g);
        [-45, -15, 15, 45].forEach(function (x) { mk('path', { d: 'M ' + x + ' -60 L ' + x + ' -96', stroke: '#c38c66', 'stroke-width': 3 }, g); });
        mk('path', { d: 'M -95 -60 Q -90 -125 0 -125 Q 95 -125 95 -60 L 100 120 Q 0 140 -100 120 Z', fill: '#f2f6fa', 'fill-opacity': 0.35, stroke: '#e8eef4', 'stroke-width': 4 }, g);
        mk('path', { d: 'M -70 -95 Q -40 -112 -10 -108', stroke: '#fff', 'stroke-width': 6, fill: 'none', opacity: 0.8 }, g);
      } },
      mitt: { name: 'soapy wash mitt', r: 85, art: function (g) {
        mk('path', { d: 'M -70 90 L -70 -20 Q -70 -90 0 -90 Q 70 -90 70 -20 L 70 90 Z', fill: '#4dabf7', stroke: '#1864ab', 'stroke-width': 3 }, g);
        for (var i = 0; i < 14; i++) mk('circle', { cx: rnd(-55, 55), cy: rnd(-70, 70), r: rnd(9, 15), fill: '#a5d8ff' }, g);
        mk('rect', { x: -74, y: 80, width: 148, height: 22, rx: 6, fill: '#1864ab' }, g);
      } },
      towel: { name: 'microfiber towel', r: 85, art: function (g) {
        mk('rect', { x: -80, y: -80, width: 160, height: 160, rx: 14, fill: '#5c7cfa', stroke: '#364fc7', 'stroke-width': 3, transform: 'rotate(8)' }, g);
        for (var i = -60; i <= 60; i += 20) { mk('line', { x1: -70, y1: i, x2: 70, y2: i, stroke: '#748ffc', 'stroke-width': 3, transform: 'rotate(8)' }, g); }
      } },
      spray: { name: 'clay lube spray bottle', r: 110, art: function (g) {
        mk('rect', { x: -32, y: -10, width: 64, height: 120, rx: 14, fill: '#7cc6ff', stroke: '#2b6ca3', 'stroke-width': 3 }, g);
        mk('path', { d: 'M -18 -10 L -18 -40 L 30 -46 L 40 -30 L 14 -30 L 14 -10 Z', fill: '#eee', stroke: '#555', 'stroke-width': 3 }, g);
        var t = mk('text', { x: 0, y: 60, 'text-anchor': 'middle', 'font-family': 'system-ui,sans-serif', 'font-weight': 900, 'font-size': 22, fill: '#123' }, g); t.textContent = 'LUBE';
      } },
      clay: { name: 'clay bar', r: 75, art: function (g) {
        mk('rect', { x: -75, y: -42, width: 150, height: 84, rx: 34, fill: '#5b7fd6', stroke: '#2c4a8f', 'stroke-width': 3 }, g);
        mk('path', { d: 'M -50 -15 Q 0 -32 50 -8', stroke: '#8fa9ea', 'stroke-width': 5, fill: 'none' }, g);
      } },
      da: { name: 'DA polisher', r: 85, art: function (g, t) {
        mk('rect', { x: 40, y: 20, width: 70, height: 210, rx: 30, fill: '#3b4250', stroke: '#1b1f26', 'stroke-width': 3, transform: 'rotate(-35)' }, g);
        mk('circle', { r: 92, fill: '#1b1f26' }, g);
        var spin = mk('g', {}, g); t.spin = spin;
        mk('circle', { r: 85, fill: t.pad === 'compound' ? '#f08c00' : '#f1f3f5', stroke: '#495057', 'stroke-width': 3 }, spin);
        for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; mk('line', { x1: 30 * Math.cos(a), y1: 30 * Math.sin(a), x2: 78 * Math.cos(a), y2: 78 * Math.sin(a), stroke: t.pad === 'compound' ? '#b35f00' : '#adb5bd', 'stroke-width': 4 }, spin); }
        t.glow = mk('circle', { r: 85, fill: '#ff4b12', opacity: 0 }, g);
        var tx = mk('text', { x: 0, y: 10, 'text-anchor': 'middle', 'font-family': 'system-ui,sans-serif', 'font-weight': 900, 'font-size': 28, fill: '#1b1f26' }, g); tx.textContent = t.pad === 'compound' ? 'CUT' : 'POLISH';
      } },
      wax: { name: 'wax applicator', r: 75, art: function (g) {
        mk('ellipse', { rx: 75, ry: 62, fill: '#ffd43b', stroke: '#b08900', 'stroke-width': 3 }, g);
        var t = mk('text', { x: 0, y: 10, 'text-anchor': 'middle', 'font-family': 'system-ui,sans-serif', 'font-weight': 900, 'font-size': 28, fill: '#6b5200' }, g); t.textContent = 'WAX';
      } },
      pen: { name: 'touch-up paint pen', r: 30, art: function (g) {
        mk('path', { d: 'M 0 0 L 14 -30 L 34 -20 Z', fill: PAINT, stroke: '#4a0a10', 'stroke-width': 2 }, g);
        mk('rect', { x: 10, y: -38, width: 40, height: 170, rx: 10, fill: '#f1f3f5', stroke: '#495057', 'stroke-width': 3, transform: 'rotate(-27 30 -20)' }, g);
        mk('rect', { x: 10, y: 30, width: 40, height: 60, rx: 6, fill: PAINT, transform: 'rotate(-27 30 -20)' }, g);
      } }
    };
    function placeTool(p) { if (L.tool) L.tool.setAttribute('transform', 'translate(' + p[0] + ' ' + p[1] + ')'); }
    function setTool(k, pad) {
      toolG.innerHTML = ''; L.tool = null; L.t = null; st.autoPts = null;
      if (!k) return tapUI();
      var t = { k: k, pad: pad, r: TOOLS[k].r };
      var g = mk('g', { class: 'paintfix-tool cc-next', 'data-drag': 'tool' }, toolG);
      mk('circle', { r: 110, fill: '#fff', 'fill-opacity': 0.001 }, g);
      TOOLS[k].art(g, t);
      L.tool = g; L.t = t; placeTool(DOCK); tapUI();
    }

    /* ---------- the flow ---------- */
    function reset() {
      st = { c: 0, stage: 0, phase: 'test', mistakes: 0, log: [], removed: 0, roundCut: 0, caseTop: 0, defOp: 1, secK: 1, burnK: 0, burnAt: null, foam: false, lubeFilm: false,
        haze: false, hazeK: 0, lubeK: 0, wax: 0, fillK: 0, shine: false, heat: 0, missed: {}, busy: false };
      fb.innerHTML = ''; act.innerHTML = ''; chEl.innerHTML = '';
      startCase(0);
    }
    function startCase(i) {
      st.c = i; st.stage = 0; st.defOp = 1; st.secK = 1; st.caseTop = st.removed; st.haze = false; st.hazeK = 0; st.fillK = 0; st.missed = {};
      st.phase = 'test'; st.testDist = 0; st.testDone = false;
      var C = CASES[i];
      buildPanel(); drawSec(); showStats(); setProg(0); heatBox.hidden = true; warnEl.textContent = '';
      chEl.innerHTML = ''; act.innerHTML = '';
      setTool(C.test);
      var stp = 'Drag the ' + TOOLS[C.test].name + ' across the ' + (C.test === 'nail' && C.def !== 'swirl' ? 'scratch' : C.test === 'nail' ? 'swirls' : 'paint') + ', or tap Do the test.';
      setStep(stp);
      say(esc(C.intro), C.intro, '');
    }
    function testResult() {
      var C = CASES[st.c]; st.testDone = true; st.phase = 'choose';
      setTool(null); setProg(1);
      say('<b>' + (C.def === 'primer' ? '⚠️ ' : '') + 'Test result:</b> ' + esc(C.res), 'Test result: ' + C.res, C.def === 'primer' ? 'bad' : 'good');
      askFix('Pick the LEAST aggressive fix that will work.');
    }
    function askFix(q) {
      setStep(q); st.phase = 'choose';
      chEl.innerHTML = FIX_ORDER.map(function (k) { return '<button type="button" class="cc-next" data-fix="' + k + '"><span aria-hidden="true">' + FIX[k][0] + '</span>' + esc(FIX[k][1]) + '</button>'; }).join('');
    }
    chEl.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-fix]'); if (!b) return; if (st.busy) return waitNote();
      if (st.phase === 'choose') pickFix(b.getAttribute('data-fix'));
      else if (st.phase === 'protect') pickProtect(b.getAttribute('data-fix'));
    });
    function missMsg(S, why, key) {
      var n = (st.missed.n || 0) + 1; st.missed.n = n;
      if (!st.missed[key]) { st.missed[key] = 1; mistake('Problem ' + (st.c + 1) + ' (' + CASES[st.c].name + '): picked ' + FIX[key][1]); }
      bad('Not the best fix.', why, n > 1 ? 'Answer: ' + S.right : 'Hint: ' + S.hint);
    }
    function pickFix(key) {
      var C = CASES[st.c], S = C.stages[st.stage];
      if (key === S.fix) { chEl.innerHTML = ''; fb.innerHTML = ''; st.missed = {}; startStage(); return; }
      var why = (S.wrong && S.wrong[key]) || C.wrong[key];
      if (!why && C.grind && (key === 'polish' || key === 'compound')) return grind(S, key);
      if (!why && C.cut && (key === 'polish' || key === 'compound')) return cutPreview(S, key);
      missMsg(S, why || 'That isn’t the right tool for this problem.', key);
    }
    /* polishing over bonded bumps: new scratches */
    function grind(S, key) {
      st.busy = true; chEl.style.visibility = 'hidden';
      F.noise(0.9, 0.35, 2500); shake();
      var lines = [];
      for (var i = 0; i < 40; i++) { var x = rnd(PX + 60, PX + PW - 60), y = rnd(PY + 60, PY + PH - 60), rr = rnd(20, 70), a = rnd(0, 6); lines.push('M ' + x + ' ' + y + ' a ' + rr + ' ' + rr + ' 0 0 1 ' + (rr * Math.cos(a)) + ' ' + (rr * Math.sin(a))); }
      var g = mk('g', { 'clip-path': 'url(#paintfix-clip)' }, fxG), drawn = 0;
      animate(1000, function (k) { for (; drawn < Math.round(lines.length * k); drawn++) mk('path', { d: lines[drawn], fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: 0.75 }, g); }, function () {
        st.busy = false; chEl.style.visibility = '';
        missMsg(S, CASES[st.c].grind + ' See the new scratches? Bumps come off first, then you polish if you need to.', key);
        setTimeout(function () { if (alive() && st.phase === 'choose') fxG.innerHTML = ''; }, 2500);
      });
    }
    /* compound on a scratch the nail catches in */
    function cutPreview(S, key) {
      st.busy = true; chEl.style.visibility = 'hidden';
      var r0 = st.removed; F.tone(140, 1.2, 0.08, 'sawtooth');
      animate(1400, function (k) { st.removed = r0 + 0.18 * k; drawSec(); }, function () {
        setTimeout(function () {
          if (!alive()) return;
          st.removed = r0; drawSec(); st.busy = false; chEl.style.visibility = '';
        }, 2200);
        missMsg(S, CASES[st.c].cut + ' (The side view jumps back so you can try again.)', key);
      });
    }

    var ROUNDS = {
      wash: [{ tool: 'mitt', target: 'def', paint: 'foam', need: 1.2, say: 'Rub the soapy mitt over the whole panel.' },
        { tool: 'towel', target: 'paint', need: 1.2, say: 'Wipe the whole panel dry with the microfiber towel.' }],
      clay: [{ tool: 'spray', paint: 'lube', need: 0.8, say: 'Spray clay lube over the whole panel.' },
        { tool: 'clay', target: 'def', also: 'paint', need: 1.2, say: 'Glide the clay bar over the whole panel.' }],
      polish: [{ tool: 'da', pad: 'polish', target: 'def', need: 2.5, say: 'Move the polisher over the whole panel in slow, overlapping passes.' }],
      compound: [{ tool: 'da', pad: 'compound', target: 'def', need: 2.5, say: 'Move the polisher over the whole panel in slow, overlapping passes.' }],
      shop: [{ tool: 'pen', line: SCR_PRI, say: 'Drag the touch-up pen along the whole scratch.' }],
      wax: [{ tool: 'wax', paint: 'wax', need: 1, say: 'Spread a thin coat of wax over the whole panel.' },
        { tool: 'towel', target: 'paint', need: 1.2, haze: true, say: 'Buff the hazy wax off with the microfiber towel.' }]
    };
    function startStage() {
      var C = st.c < CASES.length ? CASES[st.c] : null, S = C ? C.stages[st.stage] : null;
      st.rounds = ROUNDS[S ? S.fix : 'wax']; st.r = 0; startRound();
    }
    function startRound() {
      var C = st.c < CASES.length ? CASES[st.c] : null, S = C ? C.stages[st.stage] : null, R = st.rounds[st.r];
      st.phase = 'work'; st.work = []; for (var i = 0; i < COLS * ROWS; i++) st.work.push(0);
      st.roundCut = 0; st.heat = 0; st.lastStamp = null; st.penPts = R.line ? samplePts(R.line) : null;
      st.penHit = R.line ? st.penPts.map(function () { return 0; }) : null;
      buildPanel(); drawSec(); setProg(0); setHeat(0); warnEl.textContent = '';
      heatBox.hidden = R.tool !== 'da';
      if (R.haze) mk('rect', { x: PX, y: PY, width: PW, height: PH, fill: '#fff', opacity: 0.35 }, L.paint);
      st.eraseG = null; st.eraseG2 = null;
      if (R.target) {
        var tgt = R.target === 'def' ? (S && S.target === 'haze' ? L.haze : L.def) : L.paint;
        st.eraseG = eraser(tgt, R.target === 'def' && S && S.target !== 'haze' ? (S.eff || 1) : 1);
        if (R.also) st.eraseG2 = eraser(L.paint, 1);
      }
      setTool(R.tool, R.pad);
      setStep(R.say);
      var tip = 'Drag the ' + TOOLS[R.tool].name + ' from the bottom onto the paint, or press and hold the ' + holdLabel(R.tool) + ' button.' + (R.tool === 'da' ? ' Keep it moving: held in one spot, the paint gets hot and it cuts too much.' : R.tool === 'clay' ? ' Light pressure; let it slide on the lube.' : '');
      say(esc(tip), tip, '');
    }
    function samplePts(line) { var out = []; for (var i = 1; i < line.length; i++) { var a = line[i - 1], b = line[i], n = Math.ceil(dist(a, b) / 25); for (var j = 0; j < n; j++) out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } out.push(line[line.length - 1]); return out; }
    function cellC(i) { return [PX + (i % COLS + 0.5) * PW / COLS, PY + (Math.floor(i / COLS) + 0.5) * PH / ROWS]; }

    /* one drag step of the active tool */
    function work(p, seg, speed) {
      var R = st.rounds[st.r], C = st.c < CASES.length ? CASES[st.c] : null, S = C ? C.stages[st.stage] : null;
      if (R.line) {
        var cnt = 0;
        st.penPts.forEach(function (q, i) { if (!st.penHit[i] && dist(p, q) < 30) { st.penHit[i] = 1; mk('circle', { cx: q[0], cy: q[1], r: 11, fill: PAINT }, L.fill); } cnt += st.penHit[i]; });
        var k = cnt / st.penPts.length; st.fillK = k; setProg(k); drawSec();
        if (k >= 0.95) roundDone();
        return;
      }
      if (!inPanel(p)) return;
      if (R.tool === 'da' && speed > 1500) { warnEl.textContent = 'Too fast! Slow passes do the work.'; return; }
      if (warnEl.textContent.indexOf('Too') === 0) warnEl.textContent = '';
      var r = L.t.r, add = Math.min(seg, 50) / 50;
      for (var i = 0; i < st.work.length; i++) if (dist(cellC(i), p) < r + 20) st.work[i] += add;
      if (!st.lastStamp || dist(st.lastStamp, p) > r * 0.3) {
        st.lastStamp = p;
        if (st.eraseG) mk('circle', { cx: p[0], cy: p[1], r: r, fill: '#000' }, st.eraseG);
        if (st.eraseG2) mk('circle', { cx: p[0], cy: p[1], r: r, fill: '#000' }, st.eraseG2);
        if (R.paint === 'foam') for (var f = 0; f < 4; f++) mk('circle', { cx: p[0] + rnd(-60, 60), cy: p[1] + rnd(-60, 60), r: rnd(10, 24), fill: '#fff', 'fill-opacity': 0.8, stroke: '#dfe9f2', 'stroke-width': 2 }, L.paint);
        if (R.paint === 'lube') mk('circle', { cx: p[0] + rnd(-20, 20), cy: p[1] + rnd(-20, 20), r: r * 0.9, fill: '#bfe6ff', opacity: 0.28 }, L.paint);
        if (R.paint === 'wax') mk('circle', { cx: p[0], cy: p[1], r: r, fill: '#fff6d0', opacity: 0.3 }, L.paint);
      }
      var done = 0; st.work.forEach(function (w) { if (w >= R.need) done++; });
      var prog = done / st.work.length; setProg(prog);
      if (R.tool === 'da') { st.roundCut = (S.amount || 0) * prog; if (S.target === 'haze') st.hazeK = 1 - prog; drawSec(); }
      else if (R.target === 'def') { st.secK = 1 - prog; if (R.also) st.lubeK = 1 - prog; drawSec(); }
      if (R.paint === 'lube') { st.lubeK = prog; drawSec(); }
      if (R.paint === 'wax') { st.wax = prog; drawSec(); }
      if (prog >= 0.92) roundDone();
    }
    function roundDone() {
      var C = st.c < CASES.length ? CASES[st.c] : null, S = C ? C.stages[st.stage] : null, R = st.rounds[st.r];
      endDrag(); st.phase = 'between';
      if (R.tool === 'da') { st.removed += S.amount; st.roundCut = 0; if (S.target === 'haze') { st.haze = false; st.hazeK = 0; } else st.defOp *= 1 - (S.eff || 1); if (S.haze) { st.haze = true; st.hazeK = 1; } }
      if (R.target === 'def' && R.tool !== 'da') { st.defOp = 0; st.secK = 0; }
      if (R.paint === 'lube') { st.lubeK = 1; st.lubeFilm = true; }
      if (R.paint === 'foam') st.foam = true;
      if (R.target === 'paint') st.foam = false;
      if (R.also) { st.lubeK = 0; st.lubeFilm = false; }
      if (R.line) { st.fillK = 1; st.defOp = 0; }
      if (R.paint === 'wax') st.wax = 1;
      sfx.clip();
      st.r++;
      if (st.r < st.rounds.length) {
        var next = st.rounds[st.r];
        if (next.haze) {
          setTool(null); setStep('Wait for the wax to haze…'); buildPanel(); mk('rect', { x: PX, y: PY, width: PW, height: PH, fill: '#fff', opacity: 0.35 }, L.paint);
          setTimeout(function () { if (alive()) startRound(); }, RM ? 300 : 1600); return;
        }
        startRound(); return;
      }
      setTool(null); buildPanel(); drawSec(); setProg(1); heatBox.hidden = true; warnEl.textContent = '';
      if (!C) return protectDone();
      if (st.stage + 1 < C.stages.length) {
        st.stage++; var S2 = C.stages[st.stage];
        if (S2.auto) { say('<b>' + esc(S2.ask) + '</b>', S2.ask, 'good'); act.innerHTML = '<button class="btn primary cc-next" type="button">Finish with polish</button>'; act.firstChild.onclick = function () { act.innerHTML = ''; startStage(); }; setStep('Tap Finish with polish.'); return; }
        say(esc(S2.ask), S2.ask, ''); askFix('Pick the next fix.'); return;
      }
      say('<b>✓ ' + esc(C.name) + ': fixed.</b> ' + esc(C.done), C.name + ': fixed. ' + C.done, 'good');
      setStep('Tap ' + (st.c + 1 < CASES.length ? 'Next problem.' : 'Protect the paint.'));
      act.innerHTML = '<button class="btn primary cc-next" type="button">' + (st.c + 1 < CASES.length ? 'Next problem' : 'Protect the paint') + '</button>';
      act.firstChild.onclick = function () { act.innerHTML = ''; if (st.c + 1 < CASES.length) startCase(st.c + 1); else startProtect(); };
    }

    /* ---------- held still: too hot, cuts too much ---------- */
    function burn(p) {
      endDrag(); st.busy = true; mistake('Held the polisher in one spot: too hot, cut too much clear coat');
      st.burnAt = p; F.noise(1.2, 0.35, 1200); F.tone(70, 0.8, 0.3, 'sawtooth'); shake();
      setTool(null); heatBox.hidden = true;
      var fl = document.createElement('div'); fl.className = 'simflash'; svg.closest('.simwrap').appendChild(fl); setTimeout(function () { fl.remove(); }, 700);
      if (!RM) for (var j = 0; j < 9; j++) {
        var s = mk('circle', { cx: p[0] + rnd(-40, 40), cy: p[1] + rnd(-20, 20), r: rnd(30, 55), fill: 'url(#paintfix-smoke)', opacity: 0 }, fxG);
        s.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 0 }, { opacity: 0.9, offset: 0.25 }, { transform: 'translate(' + rnd(-80, 80) + 'px,' + rnd(-260, -160) + 'px) scale(2.4)', opacity: 0 }], { duration: rnd(1600, 2600), delay: j * 90, easing: 'ease-out', fill: 'forwards' });
      }
      var t = mk('text', { x: Math.max(200, Math.min(800, p[0])), y: Math.max(110, p[1] - 120), 'text-anchor': 'middle', class: 'paintfix-t', style: 'font-size:56px' }, fxG); t.textContent = 'TOO HOT!';
      animate(1500, function (k) { drawBurn(p, k); st.burnK = k; drawSec(); }, function () {
        st.busy = false;
        bad('Too hot! You cut too much in one spot.', 'The pad sat in one spot too long. Friction made the paint hot, and the pad cut away too much clear coat there. Clear coat never grows back. On edges and body lines, where the paint is thinnest, it could cut through. A DA polisher is the safer choice; a rotary buffer is the one that can burn through paint fast.',
          'Keep the polisher moving in slow, overlapping passes, like mowing a lawn. Never hold it in one spot. Watch the heat meter.');
        act.innerHTML = '<button class="btn primary cc-next" type="button">Try again</button>';
        act.firstChild.onclick = function () { act.innerHTML = ''; st.burnAt = null; st.burnK = 0; fxG.innerHTML = ''; startRound(); };
      });
    }

    /* ---------- protect (wax) ---------- */
    function startProtect() {
      st.c = CASES.length; st.missed = {}; st.phase = 'protect'; buildPanel(); drawSec(); showStats();
      var q = 'All six problems are fixed. Polishing also took off any old wax. What is the last step?';
      setStep('Pick the last step.'); say(esc(q), q, '');
      chEl.innerHTML = [['wax', '🕯️', 'Wax (protect)'], ['compound', '⚙️', 'One more pass of compound'], ['none', '🚗', 'Nothing: drive it home']].map(function (o) { return '<button type="button" class="cc-next" data-fix="' + o[0] + '"><span aria-hidden="true">' + o[1] + '</span>' + esc(o[2]) + '</button>'; }).join('');
    }
    function pickProtect(k) {
      if (k === 'wax') { chEl.innerHTML = ''; fb.innerHTML = ''; st.rounds = ROUNDS.wax; st.r = 0; startRound(); return; }
      if (!st.missed[k]) { st.missed[k] = 1; mistake(k === 'compound' ? 'Picked compound instead of wax at the end' : 'Skipped the wax'); }
      if (k === 'compound') bad('Not compound.', 'The paint is already corrected. Every compound pass cuts more clear coat, and you only have so much.', 'Wax it. Polish corrects; wax protects.');
      else bad('Not protected.', 'Bare clear coat takes the sun, bird droppings, and water spots with nothing in the way. It will dull again fast.', 'Wax it. Wax adds a thin layer on top that shines and makes water bead up.');
    }
    function protectDone() {
      st.shine = true; buildPanel(); drawSec();
      say('<b>✓ Protected.</b> Look at the side view: wax ADDED a thin layer on top. It removed nothing. Polish and compound take clear coat off; wax puts protection on.',
        'Protected. Look at the side view: wax added a thin layer on top. It removed nothing. Polish and compound take clear coat off; wax puts protection on.', 'good');
      setStep('Tap Wash the towels.');
      act.innerHTML = '<button class="btn primary cc-next" type="button">Wash the towels</button>';
      act.firstChild.onclick = function () { act.innerHTML = ''; startLaundry(); };
    }

    /* ---------- microfiber laundry ---------- */
    var ITEMS = [
      { k: 'mf', name: 'Microfiber towels', go: 'washer', home: [120, 770] },
      { k: 'det', name: 'Detergent', go: 'washer', home: [300, 770] },
      { k: 'soft', name: 'Fabric softener', go: 'out', home: [480, 770] },
      { k: 'bath', name: 'Cotton bath towels', go: 'out', home: [660, 770] },
      { k: 'drop', name: 'Towel dropped in the gravel', go: 'trash', home: [860, 770] }
    ];
    var WASH = [330, 360], TRASH = [790, 380];
    function itemArt(g, k) {
      if (k === 'mf' || k === 'bath' || k === 'drop') {
        var c = k === 'bath' ? '#f2c2d4' : '#5c7cfa';
        for (var i = 2; i >= 0; i--) mk('rect', { x: -60, y: -30 + i * 14, width: 120, height: 26, rx: 8, fill: c, stroke: k === 'bath' ? '#b5718b' : '#364fc7', 'stroke-width': 2 }, g);
        if (k === 'drop') for (var j = 0; j < 14; j++) mk('circle', { cx: rnd(-55, 55), cy: rnd(-25, 25), r: rnd(2, 5), fill: '#7a6a55' }, g);
      } else {
        mk('rect', { x: -32, y: -50, width: 64, height: 92, rx: 12, fill: k === 'det' ? '#4dabf7' : '#da77f2', stroke: '#222', 'stroke-width': 2 }, g);
        mk('rect', { x: -14, y: -64, width: 28, height: 16, rx: 3, fill: '#eee', stroke: '#222', 'stroke-width': 2 }, g);
        var t = mk('text', { x: 0, y: 2, 'text-anchor': 'middle', 'font-family': 'system-ui,sans-serif', 'font-weight': 900, 'font-size': k === 'det' ? 13 : 12, fill: '#fff' }, g); t.textContent = k === 'det' ? 'SOAP' : 'SOFTENER';
      }
      var n = mk('text', { x: 0, y: 72, 'text-anchor': 'middle', class: 'paintfix-t', style: 'font-size:20px;stroke-width:5px' }, g);
      n.textContent = { mf: 'Microfiber', det: 'Detergent', soft: 'Fabric softener', bath: 'Bath towels', drop: 'Dropped towel' }[k];
    }
    function startLaundry() {
      st.phase = 'laundry'; st.place = {}; st.missed = {}; st.selItem = null; showStats(); setTool(null); heatBox.hidden = true; setProg(0);
      panelG.innerHTML = ''; fxG.innerHTML = ''; labelG.innerHTML = '';
      mk('rect', { x: PX, y: PY, width: PW, height: PH, fill: '#d9dee5' }, panelG);
      mk('rect', { x: PX, y: 560, width: PW, height: 100, fill: '#b8bfc8' }, panelG);
      mk('rect', { x: 150, y: 140, width: 360, height: 420, rx: 20, fill: '#f8f9fa', stroke: '#868e96', 'stroke-width': 4 }, panelG);
      mk('rect', { x: 170, y: 155, width: 320, height: 40, rx: 8, fill: '#dee2e6' }, panelG);
      mk('circle', { cx: WASH[0], cy: WASH[1], r: 135, fill: '#adb5bd', stroke: '#495057', 'stroke-width': 6 }, panelG);
      L.drum = mk('g', { transform: 'translate(' + WASH[0] + ' ' + WASH[1] + ')' }, panelG);
      mk('circle', { r: 112, fill: '#343a40' }, L.drum);
      for (var i = 0; i < 3; i++) { var a = i * 2.094; mk('rect', { x: 90 * Math.cos(a) - 10, y: 90 * Math.sin(a) - 10, width: 20, height: 20, fill: '#6c757d' }, L.drum); }
      L.inDrum = mk('g', {}, L.drum);
      mk('path', { d: 'M 730 300 L 850 300 L 838 470 L 742 470 Z', fill: '#495057', stroke: '#212529', 'stroke-width': 4 }, panelG);
      mk('rect', { x: 720, y: 286, width: 140, height: 18, rx: 5, fill: '#343a40' }, panelG);
      var t1 = mk('text', { x: WASH[0], y: 120, 'text-anchor': 'middle', class: 'paintfix-t' }, labelG); t1.textContent = 'WASHER';
      var t2 = mk('text', { x: TRASH[0], y: 270, 'text-anchor': 'middle', class: 'paintfix-t' }, labelG); t2.textContent = 'TRASH';
      L.items = {};
      ITEMS.forEach(function (it) {
        var g = mk('g', { class: 'paintfix-tool', 'data-drag': 'item', 'data-k': it.k, transform: 'translate(' + it.home[0] + ' ' + it.home[1] + ')' }, toolG);
        mk('rect', { x: -80, y: -75, width: 160, height: 160, fill: '#fff', 'fill-opacity': 0.001 }, g);
        itemArt(g, it.k); L.items[it.k] = g;
      });
      var q = 'Get the towels ready to wash. Drag each thing (or tap it, then tap where it goes) into the washer, into the trash, or leave it out.';
      setStep('Drag or tap each item to the washer, the trash, or leave it out.'); say(esc(q) + ' Then tap Start the washer.', q + ' Then tap Start the washer.', '');
      act.innerHTML = '<button class="btn primary" type="button">Start the washer</button>';
      act.firstChild.onclick = startWasher;
      laundryNext();
    }
    function dropItem(k, p) {
      var it = ITEMS.filter(function (x) { return x.k === k; })[0], g = L.items[k];
      var where = dist(p, WASH) < 170 ? 'washer' : (p[0] > 700 && p[0] < 880 && p[1] > 250 && p[1] < 490) ? 'trash' : 'out';
      function home() { g.setAttribute('transform', 'translate(' + it.home[0] + ' ' + it.home[1] + ')'); }
      if (where === it.go) {
        st.place[k] = where; sfx.click();
        if (where === 'out') home(); else g.setAttribute('transform', 'translate(' + (where === 'washer' ? WASH[0] + rnd(-40, 40) : TRASH[0]) + ' ' + (where === 'washer' ? WASH[1] + rnd(-30, 30) : 380) + ') scale(.6)');
        if (where !== 'out') say('<b>✓ ' + esc(it.name) + ': ' + (where === 'washer' ? 'in the washer.' : 'in the trash.') + '</b>' + (k === 'drop' ? ' A dropped towel picks up grit that won’t wash out all the way. It would scratch the paint.' : ''), it.name + (where === 'washer' ? ' in the washer.' : ' in the trash.'), 'good');
        laundryNext(); return;
      }
      home(); st.place[k] = null; laundryNext();
      if (where === 'out') return;
      if (!st.missed[k]) { st.missed[k] = 1; mistake('Towel care: ' + it.name + ' in the ' + where); }
      if (k === 'soft') {
        if (!RM) { var drip = mk('rect', { x: WASH[0] - 8, y: WASH[1] - 110, width: 16, height: 0, fill: '#da77f2' }, fxG); drip.animate([{ height: '0px' }, { height: '150px', opacity: 1 }, { height: '150px', opacity: 0 }], { duration: 1200, fill: 'forwards' }); }
        bad('No fabric softener!', 'Softener coats and clogs the tiny fibers. Then the towel can’t grab dirt or soak up water, and it smears instead of cleaning.', 'Leave the fabric softener out. Wash microfiber with plain detergent.');
      } else if (k === 'bath') bad('Keep cotton towels out.', 'Cotton sheds lint, and microfiber grabs it. Lint-covered towels leave fuzz on the paint.', 'Wash microfiber separately, with no other towels.');
      else if (k === 'drop') bad('Throw that one away.', 'A towel that hit the gravel has grit stuck deep in the fibers. Washing won’t get it all out, and it would scratch the paint.', 'Put the dropped towel in the trash.');
      else bad('Not the trash.', 'These are clean-up tools you need. Only a towel that was dropped on the ground gets thrown away.', 'Put the ' + it.name.toLowerCase() + ' in the washer.');
    }
    function laundryNext() {
      var need = ITEMS.filter(function (it) { return it.go !== 'out' && st.place[it.k] !== it.go; }).length;
      ITEMS.forEach(function (it) { var g = L.items[it.k], inTray = st.place[it.k] !== 'washer' && st.place[it.k] !== 'trash'; g.classList.toggle('cc-next', !!need && inTray); });
      var b = act.querySelector('button'); if (b) b.classList.toggle('cc-next', !need);
    }
    function startWasher() {
      if (st.busy) return waitNote();
      var need = ITEMS.filter(function (it) { return it.go !== 'out' && st.place[it.k] !== it.go; });
      if (need.length) { var m = 'Not ready yet. Still to do: ' + need.map(function (it) { return it.name.toLowerCase() + (it.go === 'washer' ? ' into the washer' : ' into the trash'); }).join(', ') + '.'; say(esc(m), m, ''); return; }
      st.busy = true; act.innerHTML = ''; F.noise(1.6, 0.08, 600);
      ITEMS.forEach(function (it) { if (it.go === 'washer') L.inDrum.appendChild(L.items[it.k]); });
      animate(1800, function (k) { L.drum.setAttribute('transform', 'translate(' + WASH[0] + ' ' + WASH[1] + ') rotate(' + (k * 720) + ')'); setProg(k); }, function () { st.busy = false; finish(); });
    }

    /* ---------- end ---------- */
    function finish() {
      st.phase = 'done'; setTool(null);
      var pct = Math.max(0, 100 - st.mistakes * 10); ui.setBest('sim:paintfix', pct); if (!st.mistakes) ui.confetti();
      var left = Math.round((1 - st.removed) * 100);
      setStep('Read your results, or tap Do it again.');
      var recap = [
        'Least aggressive first: wash, then clay, then polish, then compound, then touch-up paint or a body shop.',
        'Bag test: bumps you can feel mean clay bar with lube.',
        'Fingernail test (a rule of thumb, not a guarantee): if your nail catches, it is usually too deep to polish out. Touch-up paint or a body shop.',
        'Compound cuts more clear coat than polish. This hood has ' + left + '% of its clear coat left, and it never grows back.',
        'Keep a DA polisher moving in slow, overlapping passes. Held in one spot, it gets hot and cuts too much clear coat, especially on edges and body lines. A rotary buffer is the real burn-through risk.',
        'Wax protects: it adds a layer and removes nothing. Polish corrects; wax protects.',
        'Microfiber: wash it separately, no fabric softener, and throw away a towel you dropped.'
      ];
      say('<b>🔬 Paint lab complete!</b> You fixed 6 problems. Mistakes: ' + st.mistakes + '.' +
        (st.log.length ? '<ul style="margin:6px 0 0 18px;padding:0">' + st.log.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="rightans"><b>Remember:</b><ul style="margin:4px 0 0 18px;padding:0">' + recap.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>',
        'Paint lab complete! You fixed 6 problems. Mistakes: ' + st.mistakes + '. Remember: ' + recap.join(' '), 'good');
      act.innerHTML = '<button class="btn primary cc-next" type="button">Do it again</button>';
      act.firstChild.onclick = reset;
    }

    /* ---------- dragging ---------- */
    function pt(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; var q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; }
    function endDrag() { autoOff(); if (drag && drag.raf) cancelAnimationFrame(drag.raf); drag = null; if (L.tool) { placeTool(DOCK); L.tool.classList.add('cc-next'); } if (L.t && L.t.glow) L.t.glow.setAttribute('opacity', 0); tapUI(); }
    svg.addEventListener('pointerdown', function (ev) {
      var el = ev.target.closest && ev.target.closest('[data-drag]');
      if (el && st.selItem && el.getAttribute('data-drag') === 'item' && st.place && /washer|trash/.test(st.place[el.getAttribute('data-k')] || '')) el = null;   /* tapping an item already in the washer or trash = tapping that spot */
      if (!el && st.selItem && !st.busy && !drag) { ev.preventDefault(); var sk = st.selItem; unselItem(); dropItem(sk, pt(ev)); return; }   /* tap where the picked-up item goes */
      if (!el || st.busy || drag) return;
      ev.preventDefault(); try { svg.setPointerCapture(ev.pointerId); } catch (e) { }
      var p = pt(ev);
      if (el.getAttribute('data-drag') === 'item') { var k = el.getAttribute('data-k'), m = /translate\(([-\d.]+)[ ,]+([-\d.]+)/.exec(el.getAttribute('transform') || ''); drag = { kind: 'item', k: k, el: el, pid: ev.pointerId, p0: p, off: [Number(m[1]) - p[0], Number(m[2]) - p[1]], home: [Number(m[1]), Number(m[2])] }; return; }
      if (!L.tool) return;
      drag = { kind: 'tool', pid: ev.pointerId, off: [DOCK[0] - p[0], DOCK[1] - p[1]], last: DOCK, hist: [[performance.now(), DOCK]] };
      L.tool.classList.remove('cc-next');
      if (L.t.k === 'da') { F.tone(110, 0.25, 0.05, 'sawtooth'); drag.t0 = performance.now(); drag.raf = requestAnimationFrame(tick); }
    });
    svg.addEventListener('pointermove', function (ev) {
      if (!drag || ev.pointerId !== drag.pid) return;
      var p = pt(ev), q = [p[0] + drag.off[0], p[1] + drag.off[1]];
      if (drag.kind === 'item') { if (!drag.at && dist(p, drag.p0) < 10) return; drag.el.setAttribute('transform', 'translate(' + q[0] + ' ' + q[1] + ')'); drag.at = q; return; }
      toolMove(q);
    });
    /* one move of the tool (a real drag or the Hold button), with its speed */
    function toolMove(q) {
      var seg = dist(q, drag.last), a = drag.last; drag.last = q; placeTool(q);
      var now = performance.now(); drag.hist.push([now, q]); while (drag.hist.length > 2 && now - drag.hist[0][0] > 300) drag.hist.shift();
      var h0 = drag.hist[0], speed = now - h0[0] > 30 ? dist(q, h0[1]) / ((now - h0[0]) / 1000) : 0;
      if (st.phase === 'test') testMove(a, q, seg);
      else if (st.phase === 'work') work(q, seg, speed);
    }
    function up(ev) {
      if (!drag || ev.pointerId !== drag.pid) return;
      if (drag.kind === 'item') {
        var d = drag; drag = null;
        if (!d.at) { d.el.setAttribute('transform', 'translate(' + d.home[0] + ' ' + d.home[1] + ')'); return pickItem(d.k); }   /* a tap: pick it up */
        unselItem(); dropItem(d.k, d.at); return;
      }
      endDrag(); st.heat = 0; setHeat(0); if (st.phase === 'work') warnEl.textContent = '';
    }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);

    /* ---------- no dragging needed: tap-tap laundry, Do the test, and Hold to scrub ---------- */
    function pickItem(k) {
      if (st.selItem === k) { unselItem(); return; }
      unselItem(); st.selItem = k; var g = L.items[k]; g.classList.add('paintfix-sel');
      g.setAttribute('transform', (g.getAttribute('transform') || '').replace(/ scale\([^)]*\)/, '') + ' scale(1.1)');
      say('<b>Picked up.</b> Now tap where it goes: the washer, the trash, or anywhere else to leave it out.', 'Picked up. Now tap where it goes: the washer, the trash, or anywhere else to leave it out.', '');
    }
    function unselItem() {
      if (!st || !st.selItem) return; var g = L.items && L.items[st.selItem]; st.selItem = null;
      if (g) { g.classList.remove('paintfix-sel'); g.setAttribute('transform', (g.getAttribute('transform') || '').replace(/ scale\(1\.1\)/, '')); }
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st && st.selItem && alive()) unselItem(); });
    function holdLabel(k) { return 'Hold to ' + ({ mitt: 'scrub', towel: 'wipe', spray: 'spray', clay: 'glide', da: 'polish', wax: 'spread wax', pen: 'paint' }[k] || 'scrub'); }
    function tapUI() {
      var t = L.t, work = !!t && st && st.phase === 'work';
      testBtn.hidden = !(t && st && st.phase === 'test');
      holdBtn.hidden = !work; if (work) holdBtn.textContent = '✋ ' + holdLabel(t.k);
      if (holdBtn.hidden) holdBtn.classList.remove('held');
    }
    /* the path the tool follows by itself: zigzag rows through the middle of each progress cell (or along the scratch, or across it) */
    function autoPath() {
      var C = CASES[st.c], R = st.phase === 'work' ? st.rounds[st.r] : null, pts = [], x, y, j;
      function line(a, b) { var n = Math.max(1, Math.ceil(dist(a, b) / 26)); for (var i = 1; i <= n; i++) pts.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); }
      if (st.phase === 'test' && C.test === 'nail' && (C.def === 'primer' || C.def === 'deep')) {
        var sl = C.def === 'primer' ? SCR_PRI : SCR_DEEP, m = sl[2], d = [sl[3][0] - sl[1][0], sl[3][1] - sl[1][1]], dl = Math.hypot(d[0], d[1]), n = [-d[1] / dl * 140, d[0] / dl * 140];
        pts.push([m[0] - n[0], m[1] - n[1]]); line(pts[0], [m[0] + n[0], m[1] + n[1]]); return pts;   /* one stroke straight across the scratch */
      }
      if (st.phase === 'test' && C.test === 'nail') { pts.push([360, 220]); for (j = 0; j < 8; j++) line(pts[pts.length - 1], [j % 2 ? 360 : 680, 220 + j * 22]); return pts; }
      if (R && R.line) { var sp = samplePts(R.line); return sp.concat(sp.slice().reverse()); }
      for (j = 0; j < ROWS; j++) {
        y = PY + (j + 0.5) * PH / ROWS;
        var a = [j % 2 ? PX + PW - 45 : PX + 45, y], b = [j % 2 ? PX + 45 : PX + PW - 45, y];
        if (!pts.length) pts.push(a); else line(pts[pts.length - 1], a);
        line(a, b);
      }
      line(pts[pts.length - 1], pts[0]);
      return pts;
    }
    var auto = null;
    function autoOff() { if (auto) { clearInterval(auto); auto = null; } holdBtn.classList.remove('held'); }
    function autoDrag() {   /* the tool goes onto the paint, as if dragged there */
      if (!st.autoPts) { st.autoPts = autoPath(); st.autoI = 0; }
      var q = st.autoPts[st.autoI % st.autoPts.length];
      drag = { kind: 'tool', pid: 'auto', auto: true, off: [0, 0], last: q, hist: [[performance.now(), q]] };
      L.tool.classList.remove('cc-next'); placeTool(q);
      if (L.t.k === 'da') { F.tone(110, 0.25, 0.05, 'sawtooth'); drag.t0 = performance.now(); drag.raf = requestAnimationFrame(tick); }
    }
    function autoRun(stopAtEnd) {
      autoOff();
      auto = setInterval(function () {
        if (!alive() || !drag || !drag.auto || st.busy || !st.autoPts) return autoOff();
        st.autoI++;
        if (stopAtEnd && st.autoI >= st.autoPts.length) { autoOff(); endDrag(); return; }
        toolMove(st.autoPts[st.autoI % st.autoPts.length]);
      }, RM ? 40 : 30);
    }
    testBtn.addEventListener('click', function () {
      if (!st || st.busy || st.phase !== 'test' || !L.tool || (drag && !drag.auto)) return;
      F.audio(); if (!drag) autoDrag(); autoRun(true); tapUI();
    });
    function holdStart(e) {
      if (!st || st.busy || st.phase !== 'work' || !L.tool || (drag && !drag.auto) || auto) return;
      if (e) { e.preventDefault(); try { holdBtn.setPointerCapture(e.pointerId); } catch (x) { } }
      F.audio(); if (!drag) autoDrag(); autoRun(false); holdBtn.classList.add('held'); tapUI();
    }
    function holdEnd() {
      if (!auto) return; autoOff();
      if (!drag || !drag.auto) return tapUI();
      endDrag(); st.heat = 0; setHeat(0); if (st.phase === 'work' && warnEl.textContent.indexOf('HOT') === 0) warnEl.textContent = '';   /* letting go lifts the pad, the same as ending a drag */
    }
    holdBtn.addEventListener('pointerdown', holdStart);
    holdBtn.addEventListener('pointerup', holdEnd); holdBtn.addEventListener('pointercancel', holdEnd); holdBtn.addEventListener('lostpointercapture', holdEnd);
    holdBtn.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdStart(e); });
    holdBtn.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') holdEnd(); });
    holdBtn.addEventListener('click', function (e) { e.preventDefault(); });

    /* DA heat: builds while the pad sits still on the paint, cools while it moves */
    function tick(now) {
      if (!drag || drag.kind !== 'tool' || !alive() || st.phase !== 'work') return;
      var dt = Math.min(0.1, (now - (drag.tl || now)) / 1000); drag.tl = now;
      var h0 = drag.hist[0], q = drag.last, recent = now - h0[0] > 150 ? dist(q, h0[1]) / ((now - h0[0]) / 1000) : 999;
      if (dist(q, h0[1]) < 1 && now - h0[0] < 300) recent = 0;
      if (now - drag.hist[drag.hist.length - 1][0] > 300) recent = 0; /* no movement lately */
      var S = CASES[st.c] ? CASES[st.c].stages[st.stage] : null, rate = S && S.fix === 'compound' ? 0.6 : 0.45;
      if (inPanel(q) && recent < 90) st.heat += dt * rate; else st.heat = Math.max(0, st.heat - dt * 0.5);
      setHeat(st.heat);
      if (L.t && L.t.glow) L.t.glow.setAttribute('opacity', Math.min(0.75, st.heat * 0.75));
      if (L.t && L.t.spin && !RM) L.t.spin.setAttribute('transform', 'rotate(' + ((now - drag.t0) * 0.9 % 360) + ')');
      warnEl.textContent = st.heat > 0.45 ? 'HOT! Keep it moving!' : (warnEl.textContent.indexOf('HOT') === 0 ? '' : warnEl.textContent);
      if (st.heat >= 1) { burn(q); return; }
      drag.raf = requestAnimationFrame(tick);
    }

    /* the tests */
    function testMove(a, q, seg) {
      var C = CASES[st.c];
      if (C.test === 'nail' && (C.def === 'primer' || C.def === 'deep')) {
        if (crossesLine(a, q, C.def === 'primer' ? SCR_PRI : SCR_DEEP)) {
          if (C.def === 'primer') { sfx.click(); var t = mk('text', { x: q[0], y: Math.max(70, q[1] - 90), 'text-anchor': 'middle', class: 'paintfix-t', style: 'font-size:48px' }, labelG); t.textContent = 'CATCH!'; }
          else { F.tone(300, 0.08, 0.08); var t2 = mk('text', { x: q[0], y: Math.max(70, q[1] - 90), 'text-anchor': 'middle', class: 'paintfix-t' }, labelG); t2.textContent = 'glides over'; }
          endDrag(); testResult();
        }
        return;
      }
      if (!inPanel(q)) return;
      if (C.test === 'nail' && dist(q, [520, 300]) > 300) return;
      st.testDist += seg; setProg(st.testDist / (C.test === 'bag' ? 700 : 350));
      if (C.def === 'bumps' && Math.random() < 0.15) F.noise(0.05, 0.12, 5000);
      if (st.testDist >= (C.test === 'bag' ? 700 : 350)) { endDrag(); testResult(); }
    }

    reset();
  };
})();

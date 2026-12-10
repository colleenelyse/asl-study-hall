/* asl.cool/carcare: Oil viscosity lab (2026-12-09).
   A lab bench with glass funnels of oil over measuring cylinders and a thermometer you drag (cold morning 0°F or hot engine 212°F).
   Each experiment: set the temperature, predict which oil pours fastest (or slowest, or a tie), press Pour and watch the race.
   Model (the class's rule): cold speed comes from the W number, hot speed from the second number; single-grade SAE 30 is very thick cold.
   Between races: what W means (winter), what the second number means (thickness hot), why multigrade.
   Last: the owner's manual says a grade; drag the right bottle to the oil fill cap. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'viscosity', unit: 'oil', icon: '🌡️', title: 'Oil viscosity lab', sub: 'Race oils cold and hot. What do 5W and 30 really mean?' });

  var CSS = '.vis-grade{font:900 44px ui-monospace,Menlo,monospace;fill:#1b1e3a;pointer-events:none}' +
    '.vis-small{font:700 24px system-ui,sans-serif;fill:#39405a;pointer-events:none}' +
    '.vis-res{font:900 30px system-ui,sans-serif;pointer-events:none}' +
    '.vis-tl{font:800 26px system-ui,sans-serif;fill:#1b1e3a;pointer-events:none}' +
    '.vis-st{cursor:pointer}.vis-st:hover .vis-hit{fill:rgba(166,133,242,.10)}' +
    '.vis-hit{fill:rgba(0,0,0,0);stroke:none;rx:24}' +
    '.vis-st.pick .vis-hit{fill:rgba(255,207,51,.18);stroke:#ffcf33;stroke-width:6;stroke-dasharray:16 10}' +
    '.vis-knob{cursor:grab}.vis-knob.drag{cursor:grabbing}' +
    '.vis-flag{font:900 28px system-ui,sans-serif;fill:#1b1203;pointer-events:none}' +
    '.vis-glint{animation:visglint 1.6s ease-in-out infinite}@keyframes visglint{50%{opacity:.25}}' +
    '.vis-heat{animation:visheat 1.8s ease-in-out infinite}@keyframes visheat{0%{transform:translateY(0);opacity:0}40%{opacity:.7}100%{transform:translateY(-50px);opacity:0}}' +
    '.vis-qbtns{display:flex;flex-direction:column;gap:8px;width:100%}.vis-qbtns .choice{width:100%}' +
    '.vis-q{font-weight:800;margin:4px 0 2px;width:100%}' +
    '.vis-grab{cursor:grab}' +
    '@media (prefers-reduced-motion:reduce){.vis-glint,.vis-heat{animation:none}}';
  function addCss() { if (document.getElementById('viscosity-style')) return; var s = document.createElement('style'); s.id = 'viscosity-style'; s.textContent = CSS; document.head.appendChild(s); }
  function strip(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/✗|✓|💥|🎉|❄️|🔥|🏁|▶/g, '').replace(/\s+/g, ' ').trim(); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }

  function oil(g) {
    var m = /^(\d+)W-(\d+)$/.exec(g);
    if (m) return { g: g, w: +m[1], hot: +m[2] };
    return { g: g, w: null, hot: +g.replace(/\D/g, '') };
  }
  /* the class's simple model: cold = the W number (single grades are very thick cold), hot = the second number */
  function idx(o, temp) { return temp === 'cold' ? (o.w !== null ? o.w : o.hot * 1.6) : o.hot; }
  function dur(o, temp) { var i = idx(o, temp); return temp === 'cold' ? 2.4 + i * 0.2 : 1.0 + (i - 10) * 0.05; }
  var RACE_MAX = 7;
  var TEMP = { cold: 0, hot: 212, room: 70 };
  var TNAME = { cold: 'cold morning (0°F)', hot: 'hot engine (212°F)' };

  var Q = {
    W: ['In 5W-30, what does the W stand for?', [
      ['Winter', 1, '<b>✓ W = winter.</b> The W number is the cold rating: how easily the oil flows on a cold start. Lower W = flows better cold. You just saw it in the race.'],
      ['Weight', 0, '<b>✗ Not weight.</b> Lots of people say that, but it’s wrong. W stands for <b>winter</b>: the cold-start rating.'],
      ['Warm', 0, '<b>✗ Backwards.</b> The W number is the <b>cold</b> rating. The number after the dash is the hot one.'],
      ['Water', 0, '<b>✗ No water in oil.</b> Water in oil makes milky sludge. W stands for <b>winter</b>.']]],
    second: ['In 5W-30, what does the 30 tell you?', [
      ['How thick the oil is at operating temperature (hot engine)', 1, '<b>✓ Right.</b> The second number is the hot rating. Higher = thicker when the engine is hot. A 30 stays thicker hot than a 20.'],
      ['How thick it is on a cold start', 0, '<b>✗ That’s the W number</b> (the 5W). The second number is the thickness when the engine is <b>hot</b>.'],
      ['How many thousand miles it lasts', 0, '<b>✗ No.</b> It’s a thickness (viscosity) rating, not a schedule. Use the sticker or the oil life monitor for that.'],
      ['The API service rating', 0, '<b>✗ No.</b> The API rating is letters like SP, on the top of the donut. 5W-30 is the SAE viscosity grade, in the middle of the donut.']]],
    multi: ['Why do most cars use multigrade oil like 10W-30?', [
      ['It flows like a thin oil on a cold start and protects like a thicker oil when hot', 1, '<b>✓ That’s multigrade.</b> 10W-30 flowed like the SAE 10 in the cold race and matched the SAE 30 in the hot race. Additives called viscosity index improvers make that work.'],
      ['It is thicker when cold, so it protects better', 0, '<b>✗ No.</b> Thick oil in the cold barely moves (look at the SAE 30 in the cold race). 10W-30 is <b>thin</b> when cold, like a 10.'],
      ['It never needs to be changed', 0, '<b>✗ No.</b> All oil wears out and gets dirty. It still needs regular changes.'],
      ['It is half oil and half coolant', 0, '<b>✗ Never!</b> Coolant in oil is milky sludge. Multigrade oil is all oil, with additives.']]]
  };

  CC.sims.viscosity = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addCss();
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    box.innerHTML = '<div class="simbar"><div class="simstep" id="vstep"></div><div class="simstats" id="vstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="vsvg" viewBox="0 0 1600 1000" aria-label="A lab bench with funnels of motor oil and a thermometer"></svg></div>' +
      '<div id="vfb" class="simfb"></div><div class="actions" id="vact"></div>';
    var svg = box.querySelector('#vsvg'), stepEl = box.querySelector('#vstep'), fb = box.querySelector('#vfb'), act = box.querySelector('#vact'), stats = box.querySelector('#vstats');
    var st, L = {};

    function t(x, y, s, cls, parent, extra) { var a = { x: x, y: y, 'text-anchor': 'middle', class: cls }; for (var k in extra || {}) a[k] = extra[k]; var e = mk('text', a, parent); e.textContent = s; if (extra && extra.fill) e.style.fill = extra.fill; if (extra && extra['font-size']) e.style.fontSize = extra['font-size'] + 'px'; return e; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || strip(html), 'Read'); }
    function showStats() { stats.innerHTML = '<span>Experiment ' + Math.min(st.r + 1, st.rounds.length) + ' of ' + st.rounds.length + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function setStep(text) { stepEl.innerHTML = '<b>' + ui.esc(text) + '</b> ' + ui.sayBtn(text); showStats(); }
    function bad(html) { st.mistakes++; showStats(); say(html, 'bad'); }
    /* glow only what to touch now */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    /* the yellow bar during a race: thermometer, then prediction, then Pour */
    function guide() {
      if (st.phase !== 'race') return;
      var R = st.round;
      if (st.racing) { setStep('Watch the oils pour.'); return nextOn([]); }
      if (st.temp !== R.temp) { setStep(R.temp === 'cold' ? 'Set the thermometer to 0°F: drag the knob DOWN or tap ❄️.' : 'Set the thermometer to 212°F: drag the knob UP or tap 🔥.'); return nextOn([L.knob]); }
      if (st.pick === null) {
        setStep('Which oil pours ' + (R.ask === 'fast' ? 'FASTEST' : 'SLOWEST') + '? Tap a funnel, or TIE.');
        return nextOn(st.sta.map(function (x) { return x.g; }).concat([L.svgTie, act.querySelector('#vtie')]));
      }
      setStep('Tap POUR to test your prediction.'); nextOn([L.svgPour, act.querySelector('#vpour')]);
    }
    /* a button drawn inside the picture, so students do not have to scroll */
    function svgBtn(x, y, w, label, fill, fn) {
      var b = mk('g', { class: 'vis-st', role: 'button', tabindex: 0, 'aria-label': label.replace(/[^A-Za-z ]/g, '').trim() }, L.main);
      mk('rect', { x: x, y: y, width: w, height: 76, rx: 38, fill: fill, stroke: '#1b1e3a', 'stroke-width': 4 }, b);
      t(x + w / 2, y + 50, label, '', b, { style: 'font:900 32px system-ui,sans-serif;fill:#1b1e3a;pointer-events:none' });
      b.addEventListener('click', fn);
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
      return b;
    }
    function oilColor(o) { var k = Math.min(1, Math.max(0, (o.hot - 10) / 40)); return 'rgb(' + Math.round(232 - 70 * k) + ',' + Math.round(170 - 75 * k) + ',' + Math.round(60 - 35 * k) + ')'; }

    /* ---------- the bench ---------- */
    function build() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<linearGradient id="viswall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef2f6"/><stop offset="1" stop-color="#d5dde6"/></linearGradient>' +
        '<linearGradient id="visbench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5266"/><stop offset="1" stop-color="#2c3140"/></linearGradient>' +
        '<linearGradient id="visglass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#viswall)' }, svg);
      for (var i = 0; i < 9; i++) mk('line', { x1: 0, x2: 1600, y1: 90 * i + 40, y2: 90 * i + 40, stroke: '#c9d2dc', 'stroke-width': 2 }, svg);
      mk('rect', { x: 0, y: 790, width: 1600, height: 210, fill: 'url(#visbench)' }, svg);
      mk('rect', { x: 0, y: 790, width: 1600, height: 10, fill: '#6b748c' }, svg);
      L.tint = mk('g', {}, svg);
      L.main = mk('g', {}, svg);
      L.therm = mk('g', {}, svg);
      L.fx = mk('g', {}, svg);
      buildTherm();
    }

    /* ---------- thermometer ---------- */
    var TX = 1450, TY0 = 150, TY1 = 700;
    function tToY(f) { return TY1 - (f + 20) / 260 * (TY1 - TY0); }
    function buildTherm() {
      var g = L.therm;
      mk('rect', { x: TX - 105, y: 40, width: 210, height: 860, rx: 30, fill: '#fff', opacity: 0.75, stroke: '#b9c3d0', 'stroke-width': 3 }, g);
      t(TX, 84, 'TEMPERATURE', 'vis-tl', g, { 'font-size': 24 });
      mk('rect', { x: TX - 18, y: TY0 - 20, width: 36, height: TY1 - TY0 + 90, rx: 18, fill: '#f4f6f9', stroke: '#8a94a6', 'stroke-width': 4 }, g);
      mk('circle', { cx: TX, cy: TY1 + 100, r: 44, fill: '#e53935', stroke: '#8a94a6', 'stroke-width': 4 }, g);
      L.merc = mk('rect', { x: TX - 9, y: tToY(70), width: 18, height: TY1 + 80 - tToY(70), fill: '#e53935' }, g);
      [[0, '0°F', 'cold'], [212, '212°F', 'hot']].forEach(function (m) {
        var y = tToY(m[0]);
        mk('line', { x1: TX - 40, x2: TX - 20, y1: y, y2: y, stroke: '#39405a', 'stroke-width': 4 }, g);
        t(TX - 62, y + 8, m[1], 'vis-small', g, { 'text-anchor': 'end', 'font-size': 24 });
        var lab = t(TX + 48, y + 8, m[2] === 'cold' ? '❄️' : '🔥', 'vis-small', g, { 'text-anchor': 'start', 'font-size': 30 });
        lab.style.pointerEvents = 'auto'; lab.style.cursor = 'pointer';
        lab.addEventListener('click', function () { setTemp(m[2], true); });
      });
      t(TX, TY1 + 175, 'drag or tap', 'vis-small', g, { 'font-size': 24 });
      var k = mk('g', { class: 'vis-knob', role: 'slider', tabindex: 0, 'aria-label': 'Temperature knob. Up for hot, down for cold.' }, g);
      mk('circle', { cx: 0, cy: 0, r: 36, fill: '#2b2f63', stroke: '#fff', 'stroke-width': 5 }, k);
      L.kTxt = t(0, 9, '70°', '', k, { fill: '#fff', style: 'font:900 22px system-ui,sans-serif;pointer-events:none' });
      L.knob = k; placeKnob(70);
      var on = false;
      k.addEventListener('pointerdown', function (ev) { if (st.busy || st.racing) return; ev.preventDefault(); F.audio(); on = true; try { k.setPointerCapture(ev.pointerId); } catch (e) {} k.classList.add('drag'); });
      k.addEventListener('pointermove', function (ev) { if (!on) return; var p = toSvg(ev), y = Math.max(tToY(240), Math.min(tToY(-20), p.y)); var f = Math.round((TY1 - y) / (TY1 - TY0) * 260 - 20); placeKnob(f); });
      function up() { if (!on) return; on = false; k.classList.remove('drag'); setTemp(st.f > 106 ? 'hot' : 'cold', true); }
      k.addEventListener('pointerup', up); k.addEventListener('pointercancel', up);
      k.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); setTemp('hot', true); } if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); setTemp('cold', true); } });
    }
    function placeKnob(f) {
      st.f = f; var y = tToY(f);
      L.knob.setAttribute('transform', 'translate(' + TX + ',' + y + ')');
      L.kTxt.textContent = f + '°';
      L.merc.setAttribute('y', y); L.merc.setAttribute('height', TY1 + 80 - y);
    }
    function setTemp(k, user) {
      if (st.busy || st.racing) return;
      var from = st.f, to = TEMP[k], t0 = performance.now();
      st.temp = k;
      if (RM) placeKnob(to);
      else (function f(now) { var q = Math.min(1, (now - t0) / 350); placeKnob(Math.round(from + (to - from) * q)); if (q < 1) requestAnimationFrame(f); })(t0);
      tint(k);
      if (user) { sfx.click(); if (st.phase === 'race') say((k === 'cold' ? '❄️ Set to 0°F: a cold winter morning, before the engine starts.' : '🔥 Set to 212°F: a hot engine at running temperature.'), ''); }
      if (user) guide();
    }
    function tint(k) {
      L.tint.innerHTML = '';
      if (k === 'cold') {
        mk('rect', { x: 0, y: 0, width: 1340, height: 790, fill: '#bfe3ff', opacity: 0.35 }, L.tint);
        for (var i = 0; i < 18; i++) t(rnd(20, 1320), rnd(30, 760), '❄', 'vis-small', L.tint, { fill: '#ffffff', 'font-size': rnd(20, 40), opacity: 0.8 });
        t(660, 960, '❄️ 0°F: cold winter morning (cold start)', 'vis-tl', L.tint, { fill: '#cfe9ff' });
      } else if (k === 'hot') {
        mk('rect', { x: 0, y: 0, width: 1340, height: 790, fill: '#ff9a4d', opacity: 0.18 }, L.tint);
        for (var j = 0; j < 8; j++) {
          var x = 80 + j * 160, p = mk('path', { d: 'M ' + x + ',780 q 12,-18 0,-36 q -12,-18 0,-36', fill: 'none', stroke: '#ff7a3a', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: RM ? 0.5 : 0, class: RM ? '' : 'vis-heat' }, L.tint);
          p.style.animationDelay = (j * 0.21) + 's';
        }
        t(660, 960, '🔥 212°F: hot engine (running temperature)', 'vis-tl', L.tint, { fill: '#ffd2b8' });
      } else t(600, 960, 'Room temperature (70°F). Set the thermometer for the experiment.', 'vis-tl', L.tint, { fill: '#cfd3ea', 'font-size': 24 });
    }

    /* ---------- stations ---------- */
    function drawStations(oils) {
      L.main.innerHTML = ''; st.sta = [];
      var n = oils.length, left = 140, right = 1240, gap = (right - left) / n;
      oils.forEach(function (o, i) {
        var cx = left + gap * (i + 0.5), g = mk('g', { class: 'vis-st', role: 'button', tabindex: 0, 'aria-label': 'Funnel of ' + o.g + ' oil' }, L.main);
        mk('rect', { x: cx - gap / 2 + 10, y: 50, width: gap - 20, height: 730, class: 'vis-hit' }, g);
        /* stand */
        mk('rect', { x: cx - gap / 2 + 26, y: 130, width: 10, height: 660, fill: '#8a94a6' }, g);
        mk('rect', { x: cx - gap / 2 + 26, y: 330, width: gap / 2 - 50, height: 10, fill: '#8a94a6' }, g);
        /* tag */
        mk('rect', { x: cx - 105, y: 66, width: 210, height: 64, rx: 12, fill: '#fff', stroke: '#39405a', 'stroke-width': 4 }, g);
        t(cx, 116, o.g, 'vis-grade', g, { 'font-size': o.g.length > 5 ? 38 : 44 });
        /* funnel: top 150, neck at 330, tip at 390 */
        var fun = 'M ' + (cx - 100) + ',150 L ' + (cx + 100) + ',150 L ' + (cx + 14) + ',330 L ' + (cx + 14) + ',390 L ' + (cx - 14) + ',390 L ' + (cx - 14) + ',330 Z';
        var cid = 'visclip' + i + Math.floor(Math.random() * 1e6);
        var cp = mk('clipPath', { id: cid }, g); mk('path', { d: fun }, cp);
        var oilG = mk('g', { 'clip-path': 'url(#' + cid + ')' }, g);
        var lvl = mk('rect', { x: cx - 110, y: 166, width: 220, height: 230, fill: oilColor(o) }, oilG);
        mk('path', { d: fun, fill: 'url(#visglass)', stroke: '#7f8aa0', 'stroke-width': 5, 'stroke-linejoin': 'round' }, g);
        mk('ellipse', { cx: cx, cy: 150, rx: 100, ry: 12, fill: 'none', stroke: '#7f8aa0', 'stroke-width': 5 }, g);
        /* stream */
        var stream = mk('rect', { x: cx - 4, y: 390, width: 8, height: 0, fill: oilColor(o), rx: 4 }, g);
        /* cylinder: 470 to 760 */
        var cy0 = 470, cy1 = 770;
        mk('rect', { x: cx - 58, y: cy0, width: 116, height: cy1 - cy0, rx: 10, fill: '#fff', opacity: 0.25 }, g);
        var cfill = mk('rect', { x: cx - 52, y: cy1 - 6, width: 104, height: 0, fill: oilColor(o) }, g);
        mk('rect', { x: cx - 58, y: cy0, width: 116, height: cy1 - cy0, rx: 10, fill: 'url(#visglass)', stroke: '#7f8aa0', 'stroke-width': 5 }, g);
        for (var k = 1; k < 10; k++) mk('line', { x1: cx + 24, x2: cx + 52, y1: cy1 - k * 28, y2: cy1 - k * 28, stroke: '#7f8aa0', 'stroke-width': k % 5 ? 2 : 4 }, g);
        var finY = cy1 - 6 - 0.86 * (cy1 - cy0 - 20);
        mk('line', { x1: cx - 70, x2: cx + 70, y1: finY, y2: finY, stroke: '#3ecf8e', 'stroke-width': 5, 'stroke-dasharray': '12 8' }, g);
        mk('rect', { x: cx - 80, y: cy1, width: 160, height: 24, rx: 6, fill: '#20242f' }, g);
        var res = t(cx, 850, '', 'vis-res', g, { fill: '#fff' });
        var flag = mk('g', { opacity: 0 }, g);
        mk('rect', { x: cx - 90, y: 8, width: 180, height: 48, rx: 24, fill: '#ffcf33' }, flag);
        t(cx, 42, '🏁 MY PICK', 'vis-flag', flag);
        var s = { o: o, cx: cx, g: g, lvl: lvl, stream: stream, cfill: cfill, res: res, flag: flag, cy1: cy1, span: cy1 - cy0 - 20 };
        st.sta.push(s);
        g.addEventListener('click', function () { choose(i); });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(i); } });
      });
    }
    function choose(i) {
      if (st.phase !== 'race' || st.racing || st.busy) return;
      F.audio(); sfx.click(); st.pick = i;
      st.sta.forEach(function (s, k) { s.g.classList.toggle('pick', k === i); s.flag.setAttribute('opacity', k === i ? 1 : 0); });
      var tb = act.querySelector('#vtie'); if (tb) tb.classList.remove('primary');
      say('Your prediction: <b>' + st.sta[i].o.g + '</b> will pour ' + (st.round.ask === 'fast' ? 'fastest' : 'slowest') + '. Press Pour to test it.', '');
      guide();
    }

    /* ---------- rounds ---------- */
    function makeRounds() {
      var cold = pickOne([['0W-20', '5W-30', '10W-40', '20W-50'], ['15W-40', '0W-40', '10W-30', '5W-20'], ['5W-30', '20W-50', '0W-30', '10W-40']]);
      var hot = pickOne([['0W-40', '5W-20', '10W-30', '20W-50'], ['0W-30', '15W-40', '5W-20', '20W-50'], ['10W-30', '0W-40', '5W-50', '0W-20']]);
      var tie = Math.random() < 0.5 ? { temp: 'cold', oils: ['5W-20', '5W-30', '5W-40'] } : { temp: 'hot', oils: ['0W-30', '5W-30', '10W-30'] };
      var mono = shuffle(['SAE 10', 'SAE 30', '10W-30']);
      return [
        { kind: 'race', temp: 'cold', oils: shuffle(cold.slice()).map(oil), ask: Math.random() < 0.7 ? 'fast' : 'slow', q: 'W', title: 'Cold start race' },
        { kind: 'race', temp: 'hot', oils: shuffle(hot.slice()).map(oil), ask: Math.random() < 0.6 ? 'fast' : 'slow', q: 'second', title: 'Hot engine race' },
        { kind: 'race', temp: tie.temp, oils: shuffle(tie.oils.slice()).map(oil), ask: 'fast', title: tie.temp === 'cold' ? 'Cold race: look closely' : 'Hot race: look closely' },
        { kind: 'race', temp: 'cold', oils: mono.map(oil), ask: 'slow', title: 'Multigrade test, part 1 (cold)', mono: true },
        { kind: 'race', temp: 'hot', oils: mono.map(oil), ask: 'fast', q: 'multi', title: 'Multigrade test, part 2 (hot)', mono: true },
        { kind: 'manual', title: 'Use the owner’s manual' }
      ];
    }
    function reset() {
      ui.stopTalk(); fb.innerHTML = ''; act.innerHTML = '';
      st = { rounds: makeRounds(), r: 0, mistakes: 0, phase: 'race', busy: false, racing: false, f: 70, temp: 'room', log: [] };
      build(); tint('room'); startRound();
    }
    function startRound() {
      var R = st.round = st.rounds[st.r];
      st.pick = null; st.phase = R.kind === 'manual' ? 'manual' : 'race';
      fb.innerHTML = ''; act.innerHTML = ''; L.fx.innerHTML = '';
      if (R.kind === 'manual') return manualStage();
      L.therm.style.display = '';
      drawStations(R.oils);
      var words = (R.ask === 'fast' ? 'FASTEST' : 'SLOWEST');
      var text = R.title + '. Set the thermometer to ' + (R.temp === 'cold' ? '0°F (cold morning)' : '212°F (hot engine)') + '. Then tap the oil you think pours ' + words + ' (or “They tie”), and press Pour.';
      if (R.mono) text = R.title + '. Two single-grade oils (SAE 10 and SAE 30) and one multigrade (10W-30). Set the thermometer to ' + (R.temp === 'cold' ? '0°F' : '212°F') + '. Which pours ' + words + '?';
      say(ui.esc(text), '');
      act.innerHTML = '<button class="btn" id="vtie">🤝 They tie</button><button class="btn primary" id="vpour">▶ Pour!</button>';
      function pickTie() {
        if (st.racing || st.busy || st.phase !== 'race') return; st.pick = 'tie'; sfx.click(); F.audio();
        st.sta.forEach(function (s) { s.g.classList.remove('pick'); s.flag.setAttribute('opacity', 0); });
        var tb = act.querySelector('#vtie'); if (tb) tb.classList.add('primary');
        say('Your prediction: <b>they tie</b>. Press Pour to test it.', '');
        guide();
      }
      act.querySelector('#vtie').onclick = pickTie;
      act.querySelector('#vpour').onclick = race;
      L.svgTie = svgBtn(1120, 912, 200, '🤝 TIE', '#e3e7ee', pickTie);
      L.svgPour = svgBtn(1350, 912, 200, '▶ POUR', '#ffcf33', race);
      guide();
    }
    function answer(R) {
      var vals = R.oils.map(function (o) { return idx(o, R.temp); });
      var best = R.ask === 'fast' ? Math.min.apply(null, vals) : Math.max.apply(null, vals);
      var win = []; vals.forEach(function (v, i) { if (v === best) win.push(i); });
      if (win.length === R.oils.length) return { tie: true, win: win };
      return { tie: false, win: win };
    }
    function race() {
      if (st.racing || st.busy || st.phase !== 'race') return;
      var R = st.round;
      if (st.temp !== R.temp) { guide(); return say('Set the thermometer first. This experiment is a <b>' + TNAME[R.temp] + '</b>. Drag the knob ' + (R.temp === 'cold' ? 'down to 0°F' : 'up to 212°F') + ' (or tap ' + (R.temp === 'cold' ? '❄️' : '🔥') + ').', ''); }
      if (st.pick === null) { guide(); return say('Make your prediction first: tap the funnel you think will pour ' + (R.ask === 'fast' ? 'fastest' : 'slowest') + ', or tap “They tie”.', ''); }
      st.racing = true; F.audio(); act.innerHTML = ''; guide(); L.svgTie.remove(); L.svgPour.remove();
      var ds = R.oils.map(function (o) { return dur(o, R.temp); });
      var T = Math.min(RACE_MAX, Math.max.apply(null, ds) + 0.2), t0 = performance.now(), speed = RM ? 4 : 1;
      var order = ds.map(function (d, i) { return [d, i]; }).sort(function (a, b) { return a[0] - b[0]; });
      F.noise(0.4, 0.05, 700);
      (function frame(now) {
        var el = (now - t0) / 1000 * speed;
        st.sta.forEach(function (s, i) {
          var q = Math.min(1, el / ds[i]), flowing = q < 1 && el < T;
          s.lvl.setAttribute('y', 166 + q * 230);
          s.cfill.setAttribute('height', q * 0.86 * s.span); s.cfill.setAttribute('y', s.cy1 - 6 - q * 0.86 * s.span);
          var top = 390, bottom = s.cy1 - 6 - q * 0.86 * s.span, w = Math.max(3, 16 - ds[i] * 2);
          s.stream.setAttribute('height', flowing ? Math.max(0, bottom - top) : 0); s.stream.setAttribute('width', w); s.stream.setAttribute('x', s.cx - w / 2);
        });
        if (el < T) return requestAnimationFrame(frame);
        st.racing = false; results(ds, order);
      })(t0);
    }
    function results(ds, order) {
      var R = st.round, ans = answer(R);
      st.phase = 'result';
      var place = 0, prev = null;
      order.forEach(function (p, k) {
        var s = st.sta[p[1]];
        if (prev === null || p[0] !== prev) place = k + 1; prev = p[0];
        if (p[0] > RACE_MAX) { s.res.textContent = 'still oozing…'; s.res.style.fill = ('#ffb3b3'); }
        else { s.res.textContent = ['', '1st', '2nd', '3rd', '4th'][place] + '  ' + p[0].toFixed(1) + ' s'; s.res.style.fill = (place === 1 ? '#8be3a5' : '#fff'); }
      });
      var correct = ans.tie ? st.pick === 'tie' : (st.pick !== 'tie' && ans.win.indexOf(st.pick) >= 0);
      var html = explain(R, ans, correct);
      if (correct) { sfx.clip(); say(html, 'good'); } else bad(html);
      st.log.push(R.title + (correct ? ': right' : ': missed'));
      act.innerHTML = '';
      if (R.q) showQ(R.q); else nextBtn();
    }
    function g(i) { return st.round.oils[i].g; }
    function explain(R, ans, correct) {
      var cold = R.temp === 'cold', words = R.ask === 'fast' ? 'fastest' : 'slowest';
      var rule = cold ? 'On a cold start, the <b>W number</b> (the first number) decides. Lower W = thinner cold = pours faster.' : 'At running temperature, the <b>second number</b> decides. Higher number = thicker = pours slower.';
      if (R.mono) {
        if (cold) {
          if (correct) return '<b>✓ Right: SAE 30 barely moved.</b> A single-grade 30 is thick like syrup when it’s cold. On a cold start it would take too long to reach the engine’s parts. SAE 10 and 10W-30 both flowed like a 10.';
          return '<b>✗ Not that one.</b> ' + (st.pick === 'tie' ? 'They didn’t tie.' : g(st.pick) === '10W-30' ? '10W-30 is multigrade: the 10W means it flows like a 10 when cold.' : 'SAE 10 is a thin oil, so it flows easily cold.') + '<div class="rightans">The single-grade <b>SAE 30</b> was the slowest: it’s thick like syrup when cold.</div>';
        }
        if (correct) return '<b>✓ Right: SAE 10 is the thinnest when hot.</b> That’s a problem: hot, it may be too thin to keep a strong film between metal parts. Look: 10W-30 and SAE 30 tied, because they’re both a 30 when hot.';
        return '<b>✗ Not that one.</b> ' + (st.pick === 'tie' ? 'Not all three tied: SAE 10 was faster.' : 'When hot, 10W-30 and SAE 30 are the same thickness (both 30), so they tied.') + '<div class="rightans"><b>SAE 10</b> poured fastest hot: it’s the thinnest when hot.</div>';
      }
      var winTxt = ans.tie ? 'They tied' : ans.win.map(g).join(' and ') + ' poured ' + words;
      if (correct) {
        if (ans.tie) return '<b>✓ A tie!</b> ' + (cold ? 'All three are 5W, so on a cold start they flow the same. The second numbers only matter once the engine is hot.' : 'All three are 30s when hot, so they’re the same thickness at running temperature. The W numbers only matter on a cold start.');
        return '<b>✓ Right! ' + winTxt + '.</b> ' + rule + (cold ? '' : ' Notice every oil poured much faster hot than cold: heat thins oil.');
      }
      var why;
      if (ans.tie) why = 'Look at the ' + (cold ? 'W numbers: they are all 5W' : 'second numbers: they are all 30') + '. Same number = same thickness at this temperature, so they tie.';
      else if (st.pick === 'tie') why = 'They didn’t tie, because their ' + (cold ? 'W numbers' : 'second numbers') + ' are different.';
      else {
        var p = R.oils[st.pick], vals = R.oils.map(function (o) { return cold ? o.hot : o.w; });
        var other = R.ask === 'fast' ? Math.min.apply(null, vals) : Math.max.apply(null, vals);
        if ((cold ? p.hot : p.w) === other) why = 'You went by the ' + (cold ? 'second number. That’s the <b>hot</b> rating.' : '<b>W</b> number. That’s the <b>cold</b> rating.') + ' Right now the oil is ' + (cold ? 'cold, so read the W number.' : 'hot, so read the second number.');
        else why = 'Remember: higher number = thicker = slower, and lower number = thinner = faster.';
      }
      return '<b>✗ Not quite.</b> ' + why + '<div class="rightans">' + winTxt + '. ' + rule + '</div>';
    }
    function nextBtn() {
      act.innerHTML = '<button class="btn primary" id="vnext">Next experiment ▶</button>';
      setStep('Tap Next experiment, below the picture.'); nextOn([act.querySelector('#vnext')]);
      act.querySelector('#vnext').onclick = function () { st.r++; showStats(); startRound(); };
    }
    function showQ(key) {
      var q = Q[key], opts = shuffle(q[1].slice());
      act.innerHTML = '<div class="vis-q">' + ui.esc(q[0]) + ' ' + ui.sayBtn(q[0] + ' ' + opts.map(function (o) { return o[0]; }).join('. ') + '.', 'Read') + '</div><div class="vis-qbtns">' +
        opts.map(function (o, i) { return '<button class="choice" data-i="' + i + '"><span>' + ui.esc(o[0]) + '</span></button>'; }).join('') + '</div>';
      function qGlow() { nextOn([].slice.call(act.querySelectorAll('.choice:not([disabled])'))); }
      setStep(q[0] + ' Pick an answer below.'); qGlow();
      [].forEach.call(act.querySelectorAll('.choice'), function (b) {
        b.onclick = function () {
          var o = opts[+b.dataset.i];
          if (o[1]) { b.classList.add('right'); sfx.clip(); say(o[2], 'good'); [].forEach.call(act.querySelectorAll('.choice'), function (c) { c.disabled = true; }); setTimeout(nextBtn, 400); return; }
          b.classList.add('wrong'); b.disabled = true; bad(o[2]); qGlow();
        };
      });
    }

    /* ---------- owner's manual stage ---------- */
    function manualStage() {
      L.main.innerHTML = ''; L.tint.innerHTML = ''; L.therm.style.display = 'none';
      var spec = pickOne(['0W-20', '5W-20', '5W-30']);
      var pool = { '0W-20': ['0W-20', '5W-30', '10W-30', '20W-50'], '5W-20': ['5W-20', '0W-20', '10W-40', '5W-30'], '5W-30': ['5W-30', '0W-20', '10W-30', '20W-50'] }[spec];
      st.spec = oil(spec);
      setStep('Drag (or tap) the bottle the manual says onto the oil fill cap.');
      say('Last test: this car’s owner’s manual says <b>SAE ' + spec + '</b>. Drag (or tap) the right bottle to the oil fill cap.', '');
      var M = L.main;
      /* manual */
      mk('rect', { x: 90, y: 110, width: 380, height: 300, rx: 14, fill: '#2b2f63', stroke: '#1b1e3a', 'stroke-width': 6 }, M);
      mk('rect', { x: 110, y: 130, width: 340, height: 260, rx: 8, fill: '#f7f5ef' }, M);
      t(280, 180, 'OWNER’S MANUAL', 'vis-tl', M);
      t(280, 240, 'Engine oil:', 'vis-small', M, { 'font-size': 28 });
      t(280, 300, 'SAE ' + spec, 'vis-grade', M);
      t(280, 352, 'API SP', 'vis-small', M);
      /* oil fill cap */
      mk('circle', { cx: 760, cy: 330, r: 190, fill: '#3a3d48' }, M);
      mk('circle', { cx: 760, cy: 330, r: 150, fill: '#1e1f25', stroke: '#555a68', 'stroke-width': 8 }, M);
      t(760, 300, '🛢️', 'vis-small', M, { 'font-size': 60 });
      t(760, 380, 'SAE ' + spec, 'vis-grade', M, { fill: '#ffd84d', 'font-size': 40 });
      L.capRing = mk('circle', { cx: 760, cy: 330, r: 205, fill: 'none', stroke: '#ffcf33', 'stroke-width': 8, 'stroke-dasharray': '18 12', opacity: 0 }, M);
      t(760, 570, 'OIL FILL CAP', 'vis-tl', M);
      t(1200, 230, 'Tip: the grade is often', 'vis-small', M); t(1200, 266, 'printed right on the cap.', 'vis-small', M);
      shuffle(pool.slice()).forEach(function (gr, i) { manualBottle(oil(gr), 260 + i * 330, 930); });
      nextOn([].slice.call(L.main.querySelectorAll('.vis-grab')));
    }
    function manualBottle(o, hx, hy) {
      var b = mk('g', { class: 'vis-grab', role: 'button', tabindex: 0, 'aria-label': 'Quart of ' + o.g + ' oil' }, L.main);
      mk('path', { d: 'M -60,-12 Q -60,0 -48,0 L 48,0 Q 60,0 60,-12 L 60,-180 L 0,-220 L 0,-244 L -36,-244 L -36,-220 L -60,-200 Z', fill: '#2f4fa8', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 3 }, b);
      mk('rect', { x: -40, y: -270, width: 44, height: 28, rx: 6, fill: '#22232b' }, b);
      mk('rect', { x: -50, y: -150, width: 100, height: 96, rx: 8, fill: '#fff' }, b);
      t(0, -118, 'MOTOR OIL', 'vis-small', b, { 'font-size': 15, fill: '#1b1e3a' });
      t(0, -78, o.g, 'vis-grade', b, { 'font-size': 30 });
      var pos = { x: hx, y: hy };
      function place(x, y, r) { pos.x = x; pos.y = y; b.setAttribute('transform', 'translate(' + x + ',' + y + ') rotate(' + (r || 0) + ')'); }
      place(hx, hy);
      var grab = null;
      b.addEventListener('pointerdown', function (ev) { if (st.busy || st.phase !== 'manual') return; ev.preventDefault(); F.audio(); var p = toSvg(ev); grab = [p.x - pos.x, p.y - pos.y]; try { b.setPointerCapture(ev.pointerId); } catch (e) {} L.main.appendChild(b); svg.classList.add('dragging'); });
      b.addEventListener('pointermove', function (ev) { if (!grab) return; var p = toSvg(ev); place(p.x - grab[0], p.y - grab[1], -8); L.capRing.setAttribute('opacity', Math.hypot(p.x - 760, p.y - 330) < 260 ? 1 : 0.4); });
      function up(ev) {
        if (!grab) return; grab = null; svg.classList.remove('dragging'); L.capRing.setAttribute('opacity', 0);
        var p = toSvg(ev);
        /* a tap (no real movement) pours this bottle, the same as Enter */
        if (Math.hypot(pos.x - hx, pos.y - hy) < 12) { place(hx, hy); return pourManual(o, b, place, hx, hy); }
        if (Math.hypot(p.x - 760, p.y - 330) > 260) return place(hx, hy);
        pourManual(o, b, place, hx, hy);
      }
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
      b.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && st.phase === 'manual' && !st.busy) { e.preventDefault(); pourManual(o, b, place, hx, hy); } });
    }
    function pourManual(o, b, place, hx, hy) {
      var s = st.spec;
      if (o.g === s.g) {
        st.busy = true; place(900, 180, -125); sfx.clip();
        var line = mk('line', { x1: 800, y1: 260, x2: 762, y2: 330, stroke: '#c98a1b', 'stroke-width': 12, 'stroke-linecap': 'round' }, L.fx);
        setStep('Watch the oil pour in.'); nextOn([]);
        setTimeout(function () { line.remove(); act.innerHTML = '<button class="btn primary" id="vend">See your results ▶</button>'; act.querySelector('#vend').onclick = finish; setStep('Tap See your results, below the picture.'); nextOn([act.querySelector('#vend')]); }, RM ? 200 : 1100);
        return say('<b>✓ ' + o.g + ', just like the manual and the cap say.</b> The engine was designed for this thickness: thin enough to reach every part fast on a cold start, thick enough to protect it hot. Using the right grade also keeps your warranty claims safe.', 'good');
      }
      place(hx, hy);
      var cold = o.w - s.w, hot = o.hot - s.hot, parts = [];
      if (cold > 0) parts.push('Its W number (' + o.w + 'W) is higher, so it is <b>thicker on a cold start</b>. It takes longer to reach the parts, and most engine wear happens in those first seconds.');
      if (cold < 0) parts.push('Its W number (' + o.w + 'W) is lower, so it is thinner cold than this engine was tested with.');
      if (hot > 0) parts.push('Its second number (' + o.hot + ') is higher, so it is <b>thicker when hot</b>. The pump works harder, oil moves slower through the tiny gaps, and gas mileage drops.');
      if (hot < 0) parts.push('Its second number (' + o.hot + ') is lower, so it is <b>thinner when hot</b>. It may not keep a strong film between metal parts.');
      bad('<b>✗ Not ' + o.g + '.</b> ' + parts.join(' ') + '<div class="rightans">Use the grade in the owner’s manual (often printed on the oil fill cap): <b>' + s.g + '</b>. Using the wrong grade can also put a warranty claim at risk if it causes damage.</div>');
    }

    function finish() {
      st.phase = 'done'; st.busy = false; act.innerHTML = '';
      setStep('Read your results, or tap Do it again.');
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:viscosity', pct); if (!st.mistakes) ui.confetti();
      var html = '<b>🎉 Lab complete!</b> Mistakes: ' + st.mistakes + '.<div class="rightans"><b>What you proved:</b> Viscosity = resistance to flow. Higher number = thicker = slower. In <b>5W-30</b>, the <b>5W</b> is the winter (cold-start) rating: lower W flows better cold. The <b>30</b> is the thickness at running temperature (hot). Multigrade oil does both jobs. Always use the grade in the owner’s manual (often on the oil cap).</div>';
      say(html, 'good');
      act.innerHTML = '<button class="btn primary" id="vagain">Do it again</button>';
      nextOn([act.querySelector('#vagain')]);
      act.querySelector('#vagain').onclick = reset;
    }
    reset();
  };
})();

/* Biology Study Lab: Unit 1 Lab. General scientific-skills practice (not tied to any one class case):
   1) Microscope parts (a drawn microscope with one part highlighted) and what each part does
   2) Magnification and size math (generated numbers)
   3) Using a microscope: put the steps in order
   4) Claim, evidence, reasoning sorter
   5) Variables in an experiment
   Untimed, button-based, an explanation every time. */
(function () {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[rnd(a.length)]; }
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- microscope drawing ---------- */
  var PARTS = [
    { id: 'eyepiece', name: 'Eyepiece (ocular lens)', where: 'The lens at the very top that you look through.', does: 'You look through it. It magnifies the image (usually 10×).' },
    { id: 'nosepiece', name: 'Revolving nosepiece', where: 'The turning piece below the body tube that holds the objective lenses.', does: 'Turns to change from one objective lens to another.' },
    { id: 'objective', name: 'Objective lenses', where: 'The short lenses that hang down from the nosepiece, closest to the slide.', does: 'Give different magnifications (for example 4×, 10×, 40×).' },
    { id: 'stage', name: 'Stage', where: 'The flat platform below the objective lenses.', does: 'Holds the slide in place.' },
    { id: 'clips', name: 'Stage clips', where: 'The two small metal clips on top of the stage.', does: 'Hold the slide steady on the stage.' },
    { id: 'diaphragm', name: 'Diaphragm', where: 'Under the stage, between the stage and the light.', does: 'Controls how much light reaches the specimen.' },
    { id: 'light', name: 'Light source', where: 'The lamp low in the base, under the diaphragm.', does: 'Shines light up through the specimen so you can see it.' },
    { id: 'coarse', name: 'Coarse focus knob', where: 'The larger knob on the arm.', does: 'Moves the stage a large distance to bring the image roughly into focus (low power only).' },
    { id: 'fine', name: 'Fine focus knob', where: 'The smaller knob on the arm.', does: 'Makes small changes to sharpen the image (use it on high power).' },
    { id: 'arm', name: 'Arm', where: 'The curved piece that connects the top of the microscope to the base.', does: 'Supports the top. Hold it with one hand when you carry the microscope.' },
    { id: 'base', name: 'Base', where: 'The flat bottom of the microscope.', does: 'Supports the microscope. Hold it with your other hand when you carry it.' }
  ];
  /* The picture is a real-looking microscope (assets/microscope.png, 800 x 1000). Each part has an outline drawn over it in the same coordinates. */
  var HOT = {
    eyepiece: ['<rect x="230" y="26" width="104" height="116" rx="20"/>'],
    nosepiece: ['<ellipse cx="262" cy="388" rx="110" ry="44" transform="rotate(-6 262 388)"/>'],
    objective: ['<rect x="134" y="395" width="58" height="104" rx="14" transform="rotate(30 163 447)"/>', '<rect x="220" y="414" width="66" height="140" rx="12"/>', '<rect x="316" y="418" width="58" height="100" rx="14" transform="rotate(-28 345 468)"/>'],
    stage: ['<rect x="74" y="562" width="430" height="86" rx="8"/>'],
    clips: ['<ellipse cx="158" cy="572" rx="56" ry="30" transform="rotate(-28 158 572)"/>', '<ellipse cx="386" cy="573" rx="58" ry="30" transform="rotate(22 386 573)"/>'],
    diaphragm: ['<ellipse cx="290" cy="706" rx="100" ry="34"/>', '<rect x="102" y="688" width="98" height="28" rx="8"/>'],
    light: ['<rect x="205" y="738" width="176" height="82" rx="38"/>'],
    coarse: ['<circle cx="618" cy="465" r="78"/>'],
    fine: ['<circle cx="622" cy="641" r="52"/>'],
    arm: ['<path d="M395 226 C560 226 668 330 672 440 L672 600 C672 700 640 790 596 846 L478 846 C494 780 514 700 518 640 L522 450 C522 360 470 336 395 336 Z"/>'],
    base: ['<path d="M190 818 L736 880 Q744 886 744 900 L744 948 Q744 972 716 974 L112 974 Q90 972 88 950 L90 884 Q90 842 132 828 Z"/>']
  };
  function scope(hl) {
    var over = hl && HOT[hl] ? '<g fill="rgba(255,200,61,.30)" stroke="#ffc83d" stroke-width="8" stroke-linejoin="round" filter="url(#glow)">' + HOT[hl].join('') + '</g>' : '';
    return '<svg viewBox="0 0 800 1000" style="width:100%;max-width:340px;height:auto;display:block;margin:auto;background:#12142a;border-radius:10px" role="img" aria-label="A student compound microscope. Arm on the right, eyepiece on top, nosepiece with three objective lenses, stage with two clips, diaphragm, light source, two focus knobs and a base.">' +
      '<defs><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
      '<image href="assets/microscope.png" x="0" y="0" width="800" height="1000"/>' + over + '</svg>';
  }

  /* ---------- steps in order ---------- */
  var STEPS = [
    'Carry the microscope with two hands (one on the arm, one under the base), set it down, and turn on the light.',
    'Rotate the nosepiece to the lowest-power objective until it clicks into place.',
    'Place the slide on the stage and secure it with the stage clips.',
    'Use the coarse focus knob to bring the specimen into focus on low power.',
    'Adjust the diaphragm for good light, and center the part of the specimen you want to see.',
    'Rotate to the next higher-power objective.',
    'Use ONLY the fine focus knob to sharpen the image on high power.',
    'When finished, return to the lowest power, remove the slide, and put the microscope away carefully.'
  ];

  /* ---------- CER scenarios ---------- */
  var CER = [
    { q: 'Does the amount of light affect how tall bean plants grow?', c: 'Bean plants that get more light grow taller.', e: ['After 14 days, plants in bright light averaged 18 cm tall and plants in dim light averaged 9 cm.', 'All 10 plants in bright light were taller than every plant in dim light.'], r: 'Plants use light for photosynthesis to make the sugar they need to grow, so more light can mean more growth.', n: ['I like plants more than I like animals.', 'We measured the height with a ruler every two days.'] },
    { q: 'Does water temperature change how fast sugar dissolves?', c: 'Sugar dissolves faster in warm water than in cold water.', e: ['In 40 °C water the sugar dissolved in 25 seconds, and in 10 °C water it took 70 seconds.', 'Three trials at each temperature gave the same pattern.'], r: 'Particles move faster in warm water, so they bump into the sugar more often and pull it apart sooner.', n: ['Everybody should drink warm water.', 'We used 100 mL of water in each cup.'] },
    { q: 'Does the amount of sugar change how much gas yeast make?', c: 'Yeast make more gas when they have more sugar.', e: ['The balloon on the flask with 4 g of sugar grew to 14 cm around, and the balloon on the flask with 1 g grew to 6 cm.', 'The 4 g flask had visible bubbles after 5 minutes, but the 1 g flask had few.'], r: 'Yeast break down sugar for energy and release carbon dioxide gas, so more sugar gives them more to break down.', n: ['Yeast smells strange.', 'The flasks were kept in a warm water bath.'] },
    { q: 'Do mealworms prefer light or dark areas?', c: 'Mealworms prefer dark areas.', e: ['In 10 trials, 8 of 10 mealworms were in the dark half after five minutes.', 'The average number of mealworms in the light half was 2 out of 10.'], r: 'Many small animals move toward dark places because darkness can hide them from predators, which helps them survive.', n: ['Mealworms are cute.', 'A cardboard cover made one half of the dish dark.'] },
    { q: 'Does exercise change heart rate?', c: 'Heart rate increases during exercise.', e: ['The class average resting heart rate was 72 beats per minute.', 'After 3 minutes of jumping jacks the average was 128 beats per minute.'], r: 'Working muscles need more oxygen, so the heart beats faster to deliver more oxygen-rich blood.', n: ['Jumping jacks are fun.', 'Pulse was counted for 15 seconds and multiplied by 4.'] }
  ];

  /* ---------- variables ---------- */
  var VARS = [
    { s: 'A student tests how the amount of fertilizer affects the height of bean plants.', iv: 'The amount of fertilizer', dv: 'The height of the bean plants', cv: ['The amount of water', 'The type of bean', 'The amount of light'], oth: ['The color of the pot label', 'The day of the week'] },
    { s: 'A student tests how water temperature affects how long it takes sugar to dissolve.', iv: 'The temperature of the water', dv: 'The time it takes the sugar to dissolve', cv: ['The amount of sugar', 'The volume of water', 'How much the water is stirred'], oth: ['The color of the cup', 'The brand of the clock'] },
    { s: 'A student tests how the surface of a ramp (sand, carpet, tile) affects how far a toy car rolls.', iv: 'The type of surface', dv: 'The distance the car rolls', cv: ['The height of the ramp', 'The toy car used', 'The way the car is released'], oth: ['The name of the student', 'The color of the sand'] },
    { s: 'A student tests how the color of light (red, blue, green) affects the growth of identical plants.', iv: 'The color of the light', dv: 'How much the plants grow', cv: ['The type of plant', 'The amount of water', 'The number of hours of light'], oth: ['The size of the room clock', 'The student’s favorite color'] },
    { s: 'A student tests how the amount of caffeine in the water affects the heart rate of small water fleas.', iv: 'The amount of caffeine', dv: 'The heart rate of the water fleas', cv: ['The temperature of the water', 'The type of water flea', 'The time before counting'], oth: ['The brand of microscope', 'The day of the week'] },
    { s: 'A student tests how different types of music affect how many math problems classmates solve in 5 minutes.', iv: 'The type of music', dv: 'The number of problems solved correctly', cv: ['The set of math problems', 'The amount of time', 'The room'], oth: ['The volume knob color', 'The song title length'] }
  ];

  var st = { mode: 'parts', parts: null, fn: null, math: null, steps: null, cer: null, vars: null };

  function render(ctx) {
    var esc = ctx.esc, setMain = ctx.setMain, head = ctx.pageHead;
    var UR = window.UnitsReview, pm = UR && UR.preset;
    if (pm && { parts: 1, fn: 1, math: 1, steps: 1, cer: 1, vars: 1 }[pm]) { st.mode = pm; UR.preset = null; }
    function shell(inner) {
      var tab = function (m, l) { return '<button role="tab" aria-selected="' + (st.mode === m) + '" class="' + (st.mode === m ? 'active' : '') + '" data-m="' + m + '">' + l + '</button>'; };
      setMain(head('Earlier units', 'Unit 1 Lab', 'General science skills for Unit 1: the microscope, size and magnification, claims with evidence and reasoning, and experiment variables. These are original practice, so check them against your own study guide. Untimed, with an explanation every time.') +
        '<div class="tabs" role="tablist">' + tab('parts', 'Microscope parts') + tab('fn', 'What does it do?') + tab('math', 'Size and magnification') + tab('steps', 'Using a microscope') + tab('cer', 'Claim, evidence, reasoning') + tab('vars', 'Variables') + '</div>' + inner);
      Array.prototype.slice.call(document.querySelectorAll('.tabs [data-m]')).forEach(function (b) { b.onclick = function () { st.mode = b.getAttribute('data-m'); go(); }; });
    }
    function go() { ({ parts: parts, fn: fn, math: math, steps: steps, cer: cer, vars: vars })[st.mode](); }

    /* generic multiple-choice round runner */
    function runMC(key, build, title, cardHtml) {
      var r = st[key];
      if (!r) { r = st[key] = { list: [], i: 0, score: 0, missed: [] }; for (var k = 0; k < 8; k++) r.list.push(build()); }
      if (r.i >= r.list.length) {
        shell('<section class="card"><h2>' + r.score + ' of ' + r.list.length + ' right</h2>' + (r.missed.length ? '<p>To review:</p><ul>' + r.missed.map(function (m) { return '<li>' + esc(m.ans) + '. <span class="muted">' + esc(m.why) + '</span></li>'; }).join('') + '</ul>' : '<p>No misses this round.</p>') + '<button id="mc-new" class="primary">New round</button></section>');
        document.getElementById('mc-new').onclick = function () { st[key] = null; go(); }; return;
      }
      var q = r.list[r.i], opts = shuffled([q.a].concat(q.w));
      shell('<p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · ' + r.score + ' right so far</p><div class="progressbar" aria-hidden="true"><i style="width:' + (100 * r.i / r.list.length) + '%"></i></div><section class="card"><h2 id="mc-q">' + esc(q.q) + '</h2>' + (q.html || '') + '<div class="quiz-options" role="group" aria-labelledby="mc-q">' + opts.map(function (o, k) { return '<button class="option" data-a="' + esc(o) + '"><span class="letter">' + 'ABCD'[k] + '</span>' + esc(o) + '</button>'; }).join('') + '</div><div id="mc-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.quiz-options .option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = b.getAttribute('data-a') === q.a;
          btns.forEach(function (x) { x.disabled = true; if (x.getAttribute('data-a') === q.a) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) r.score++; else r.missed.push({ ans: q.a, why: q.why });
          document.getElementById('mc-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(q.a)) + '</strong>' + esc(q.why) + '</div><button id="mc-next" class="primary">' + (r.i + 1 >= r.list.length ? 'See my results' : 'Next') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          var nb = document.getElementById('mc-next'); nb.focus(); nb.onclick = function () { r.i++; go(); };
        };
      });
    }

    function parts() {
      runMC('parts', function () {
        var p = pick(PARTS), wr = shuffled(PARTS.filter(function (x) { return x !== p; })).slice(0, 3).map(function (x) { return x.name; });
        return { q: 'Which part of the microscope is highlighted?', a: p.name, w: wr, why: p.name + ': ' + p.does, html: '<div>' + scope(p.id) + '</div><details class="small" style="margin:10px 0"><summary>Show a text description of where it is</summary>' + esc(p.where) + '</details>' };
      });
    }
    function fn() {
      runMC('fn', function () {
        var p = pick(PARTS), wr = shuffled(PARTS.filter(function (x) { return x !== p; })).slice(0, 3).map(function (x) { return x.name; });
        return { q: 'Which part does this job? ' + p.does, a: p.name, w: wr, why: p.name + '. ' + p.where };
      });
    }
    function mathQ() {
      var t = rnd(5), e = [10, 10, 10, 15][rnd(4)], objs = [4, 10, 40, 100], o = pick(objs), r;
      if (t === 0) return { q: 'A microscope has a ×' + e + ' eyepiece and a ×' + o + ' objective lens. What is the total magnification?', u: '×', a: e * o, why: 'Total magnification = eyepiece × objective = ' + e + ' × ' + o + ' = ' + (e * o) + '.' };
      if (t === 1) return { q: 'The total magnification is ×' + (e * o) + ' and the eyepiece is ×' + e + '. What is the power of the objective lens?', u: '×', a: o, why: 'Objective = total ÷ eyepiece = ' + (e * o) + ' ÷ ' + e + ' = ' + o + '.' };
      if (t === 2) { var s = pick([10, 20, 25, 50, 100]), m = pick([40, 100, 400]), im = s * m / 1000; if (im < 1 || Math.round(im * 10) !== im * 10) { s = 50; m = 400; im = 20; } return { q: 'In a drawing magnified ×' + m + ', a cell is ' + im + ' mm long. How long is the real cell, in micrometers (µm)? (1 mm = 1000 µm)', u: 'µm', a: s, why: 'Actual size = image size ÷ magnification = ' + im + ' mm ÷ ' + m + ' = ' + (im / m) + ' mm, and ' + (im / m) + ' mm = ' + s + ' µm.' }; }
      if (t === 3) { var B = pick([5, 10, 20, 50]), b = pick([1, 2, 4]), k = 2 + rnd(5); return { q: 'In a micrograph, a scale bar that is ' + b + ' cm long stands for ' + B + ' µm. A cell in the picture is ' + (b * k) + ' cm long. How long is the real cell, in µm?', u: 'µm', a: B * k, why: 'The cell is ' + k + ' times as long as the scale bar, so it is ' + k + ' × ' + B + ' = ' + (B * k) + ' µm.' }; }
      var F = pick([2, 4]), n = F === 2 ? pick([4, 5, 8, 10, 20, 40]) : pick([5, 8, 10, 20, 25, 40]); return { q: 'The field of view is ' + F + ' mm wide, and ' + n + ' identical cells fit end to end across it. How long is one cell, in µm?', u: 'µm', a: F * 1000 / n, why: 'The field is ' + F + ' mm = ' + (F * 1000) + ' µm. Divide by the number of cells: ' + (F * 1000) + ' ÷ ' + n + ' = ' + (F * 1000 / n) + ' µm.' };
    }
    function math() {
      var r = st.math; if (!r) { r = st.math = { list: [], i: 0, score: 0 }; for (var k = 0; k < 8; k++) r.list.push(mathQ()); }
      if (r.i >= r.list.length) { shell('<section class="card"><h2>' + r.score + ' of ' + r.list.length + ' right</h2><p>Key ideas: total magnification = eyepiece × objective. Actual size = image size ÷ magnification. 1 mm = 1000 µm.</p><button id="m-new" class="primary">New round</button></section>'); document.getElementById('m-new').onclick = function () { st.math = null; math(); }; return; }
      var q = r.list[r.i];
      shell('<p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · ' + r.score + ' right so far</p><div class="progressbar" aria-hidden="true"><i style="width:' + (100 * r.i / r.list.length) + '%"></i></div><section class="card"><h2 id="m-q">' + esc(q.q) + '</h2><div class="field"><label for="m-n">Your answer (a number' + (q.u !== '×' ? ', in ' + q.u : '') + ')</label><input id="m-n" type="number" inputmode="decimal" step="any" style="max-width:160px"></div><button id="m-go" class="primary">Check</button><div id="m-fb" aria-live="polite"></div></section>');
      var inp = document.getElementById('m-n'); inp.focus();
      function check() { var g = document.getElementById('m-go'); if (g.disabled || inp.value === '') return; g.disabled = true; inp.disabled = true; var ok = Math.abs(+inp.value - q.a) <= Math.abs(q.a) * 0.01; if (ok) r.score++;
        document.getElementById('m-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is ' + q.a + (q.u !== '×' ? ' ' + q.u : '') + '.') + '</strong>' + esc(q.why) + '</div><button id="m-next" class="primary">' + (r.i + 1 >= r.list.length ? 'See my results' : 'Next') + '</button>';
        ctx.announce.textContent = ok ? 'Correct' : 'Incorrect'; var nb = document.getElementById('m-next'); nb.focus(); nb.onclick = function () { r.i++; math(); }; }
      document.getElementById('m-go').onclick = check; inp.onkeydown = function (e) { if (e.key === 'Enter') check(); };
    }

    function steps() {
      var o = st.steps; if (!o) o = st.steps = { deck: shuffled(STEPS.map(function (s, i) { return i; })), placed: [], checked: false };
      var pool = o.deck.filter(function (i) { return o.placed.indexOf(i) < 0; });
      var card = function (i, inSlot) { return '<button class="card" data-i="' + i + '" data-in="' + (inSlot ? 1 : 0) + '" style="display:block;width:100%;text-align:left;padding:12px"' + (o.checked ? ' disabled' : '') + '>' + esc(STEPS[i]) + '</button>'; };
      var slots = '';
      for (var k = 0; k < STEPS.length; k++) { var id = o.placed[k], mark = ''; if (o.checked) mark = id === k ? ' <strong style="color:#7be8bd">✓</strong>' : ' <strong style="color:#f493a6">✗ should be: ' + esc(STEPS[k]) + '</strong>'; slots += '<li style="margin:8px 0;list-style:none"><div class="small muted">Step ' + (k + 1) + mark + '</div>' + (id !== undefined ? card(id, true) : '<div class="slot">Empty</div>') + '</li>'; }
      var done = o.placed.length === STEPS.length;
      shell('<section class="card"><h2>Put the steps for using a microscope in order</h2><p>Select the steps one at a time, <strong>first step first</strong>. Select a placed step to take it back.</p><h3>Your order</h3><ol style="padding:0;margin:0 0 12px">' + slots + '</ol>' + (pool.length ? '<h3>Steps to place</h3><div style="display:grid;gap:8px;margin-bottom:12px">' + pool.map(function (i) { return card(i, false); }).join('') + '</div>' : '') + '<div class="row"><button id="s-check" class="primary"' + (done && !o.checked ? '' : ' disabled') + '>Check my order</button><button id="s-reset"' + (o.checked ? ' class="primary"' : '') + '>' + (o.checked ? 'New round' : 'Start over') + '</button></div><div id="s-fb" aria-live="polite"></div></section>');
      Array.prototype.slice.call(document.querySelectorAll('[data-i]')).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-i'); if (b.getAttribute('data-in') === '1') o.placed.splice(o.placed.indexOf(i), 1); else o.placed.push(i); steps(); }; });
      document.getElementById('s-reset').onclick = function () { st.steps = null; steps(); };
      document.getElementById('s-check').onclick = function () { o.checked = true; steps(); var sc = o.placed.filter(function (v, k) { return v === k; }).length; document.getElementById('s-fb').innerHTML = '<div role="status" class="callout ' + (sc === STEPS.length ? '' : 'err') + '"><strong>' + sc + ' of ' + STEPS.length + ' in the right place.</strong>Always start on the lowest power and use only the fine focus knob on high power. The coarse knob moves the stage a lot and could crack the slide.</div>'; ctx.announce.textContent = sc + ' of ' + STEPS.length + ' in the right place'; };
    }

    function cer() {
      var r = st.cer;
      if (!r) { var sc = pick(CER), items = [['claim', sc.c]].concat(sc.e.map(function (x) { return ['evidence', x]; }), [['reasoning', sc.r]], sc.n.map(function (x) { return ['neither', x]; })); r = st.cer = { sc: sc, list: shuffled(items), i: 0, score: 0 }; }
      if (r.i >= r.list.length) {
        shell('<section class="card"><h2>' + r.score + ' of ' + r.list.length + ' right</h2><p>Here is the finished CER for the question “' + esc(r.sc.q) + '”:</p><div class="callout"><strong>Claim</strong>' + esc(r.sc.c) + '<br><strong style="margin-top:8px">Evidence</strong>' + r.sc.e.map(esc).join(' ') + '<br><strong style="margin-top:8px">Reasoning</strong>' + esc(r.sc.r) + '</div><button id="c-new" class="primary">New scenario</button></section>');
        document.getElementById('c-new').onclick = function () { st.cer = null; cer(); }; return;
      }
      var q = r.list[r.i];
      shell('<p class="counter">Statement ' + (r.i + 1) + ' of ' + r.list.length + ' · ' + r.score + ' right so far</p><div class="progressbar" aria-hidden="true"><i style="width:' + (100 * r.i / r.list.length) + '%"></i></div><section class="card"><p class="small muted">Question being investigated:</p><h2>' + esc(r.sc.q) + '</h2><div class="statement">' + esc(q[1]) + '</div><h3>What is this statement?</h3><div class="quiz-options" role="group" aria-label="Choices"><button class="option" data-a="claim">Claim (the answer)</button><button class="option" data-a="evidence">Evidence (data or observations)</button><button class="option" data-a="reasoning">Reasoning (the science that connects them)</button><button class="option" data-a="neither">Neither (an opinion or a how-we-did-it detail)</button></div><div id="c-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.quiz-options .option'));
      var why = { claim: 'A claim answers the question. It is a statement, not a number or an explanation.', evidence: 'Evidence is specific data or observations (numbers, counts, what was seen).', reasoning: 'Reasoning explains WHY the evidence supports the claim, using a science idea.', neither: 'This is an opinion or a procedure detail. It does not answer the question, give data about it, or explain the science.' };
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = b.getAttribute('data-a') === q[0];
          btns.forEach(function (x) { x.disabled = true; if (x.getAttribute('data-a') === q[0]) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) r.score++;
          document.getElementById('c-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. This is ' + (q[0] === 'neither' ? 'neither' : 'the ' + q[0]) + '.') + '</strong>' + esc(why[q[0]]) + '</div><button id="c-next" class="primary">' + (r.i + 1 >= r.list.length ? 'See the finished CER' : 'Next') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          var nb = document.getElementById('c-next'); nb.focus(); nb.onclick = function () { r.i++; cer(); };
        };
      });
    }

    function vars() {
      runMC('vars', function () {
        var v = pick(VARS), kind = rnd(3), q, a, w;
        if (kind === 0) { q = 'What is the INDEPENDENT variable (the thing the student changes on purpose)?'; a = v.iv; w = [v.dv, pick(v.cv), pick(v.oth)]; }
        else if (kind === 1) { q = 'What is the DEPENDENT variable (the thing the student measures)?'; a = v.dv; w = [v.iv, pick(v.cv), pick(v.oth)]; }
        else { q = 'Which of these should be a CONTROLLED variable (kept the same for every group)?'; a = pick(v.cv); w = [v.iv, v.dv, pick(v.oth)]; }
        var why = kind === 0 ? 'The independent variable is the one the experimenter changes to see its effect.' : kind === 1 ? 'The dependent variable is measured to see how it responds to the change.' : 'Controlled variables stay the same so that only the independent variable can explain a difference in the results.';
        return { q: q, a: a, w: w, why: why, html: '<div class="statement" style="font-size:18px;min-height:0">' + esc(v.s) + '</div>' };
      });
    }
    go();
  }
  window.UnitOneLab = { render: render, _t: { st: st, scope: scope, STEPS: STEPS, CER: CER, VARS: VARS, PARTS: PARTS } };
})();

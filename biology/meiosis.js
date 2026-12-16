/* Biology Study Lab: Meiosis Lab (Unit 3). Three untimed activities:
   1) Walk through meiosis step by step with a drawn cell that has two pairs of chromosomes (a question at every step).
   2) Count the chromosomes: generated questions about body cells, gametes, zygotes and the cells meiosis makes.
   3) Mitosis, meiosis or both: sort statements. Pictures are drawn in code and every step has a plain-words description. */
(function () {
  'use strict';
  var PINK = '#ff8fb1', BLUE = '#7fb7ff', LONG = 34, SHORT = 20;
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- drawing ---------- */
  function rod(x, y, L, c, tip, tipc) { return '<rect x="' + x + '" y="' + y + '" width="6" height="' + L + '" rx="3" fill="' + c + '"/>' + (tip ? '<rect x="' + x + '" y="' + (y + L - 9) + '" width="6" height="9" rx="3" fill="' + tipc + '"/>' : ''); }
  /* a doubled chromosome (two sister chromatids joined at a dot); tip = bottom of the RIGHT chromatid is swapped (crossing over) */
  function dbl(x, y, L, c, tipc) { return rod(x, y, L, c, false) + rod(x + 7, y, L, c, !!tipc, tipc) + '<circle cx="' + (x + 6.5) + '" cy="' + (y + L * 0.4) + '" r="2.6" fill="#12142a" stroke="#e6e9ff" stroke-width=".8"/>'; }
  function cell(cx, cy, rx, ry) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#3a3f63" stroke="#8d96c4" stroke-width="2"/>'; }
  function label(x, y, t) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="9" fill="#dbeaf2">' + t + '</text>'; }

  var STEPS = [
    { h: 'Start: a body cell', t: 'This cell has 4 chromosomes in 2 pairs. In each pair, one chromosome came from the mother (pink) and one from the father (blue). A cell with pairs like this is diploid.',
      alt: 'One cell with four single chromosomes: a long pink and a long blue chromosome, and a short pink and a short blue one.',
      q: ['How many chromosomes does this diploid cell have?', '4', ['2', '8'], 'Count each rod: 2 pairs makes 4 chromosomes.'] },
    { h: 'DNA is copied', t: 'Before dividing, the cell copies its DNA. Each chromosome now has two identical sister chromatids joined in the middle. It is still 4 chromosomes.',
      alt: 'The same cell. Each of the four chromosomes now looks like two side-by-side rods joined at a dot.',
      q: ['After the DNA is copied, how many chromosomes does the cell have?', '4 (each has two sister chromatids)', ['8', '2'], 'Copying makes sister chromatids, but the chromosomes are still counted by their centromeres: 4.'] },
    { h: 'Prophase I: pairs join and cross over', t: 'Homologous chromosomes (one from each parent) pair up and can swap pieces. This is crossing over. It mixes the mother’s and father’s genes.',
      alt: 'Each long pair sits side by side. The bottom tip of one chromatid on the pink chromosome is blue and the bottom tip of one chromatid on the blue chromosome is pink, showing swapped pieces. The short pair sits side by side too.',
      q: ['What is crossing over?', 'Homologous chromosomes swap pieces', ['Sister chromatids are pulled apart', 'An egg and a sperm join'], 'Crossing over swaps pieces between homologous chromosomes. It is one reason the four cells end up different.'] },
    { h: 'Metaphase I: pairs line up', t: 'The homologous PAIRS line up along the middle. Which side each parent’s chromosome goes to is random. Try the other arrangement to see how this changes the result.',
      alt: 'Two pairs of doubled chromosomes line up in a column down the middle of the cell, with one member of each pair on each side.',
      q: ['What lines up in the middle in metaphase I?', 'Pairs of homologous chromosomes', ['Single chromosomes, one at a time', 'Chromosomes that are not copied'], 'In meiosis I the homologous pairs line up together. In mitosis, chromosomes line up one by one.'] },
    { h: 'End of meiosis I: homologs separate', t: 'The homologous chromosomes are pulled apart, and the cell divides into two cells. Each new cell has 2 chromosomes (one from each pair), so it is haploid, but the chromosomes are still doubled.',
      alt: 'Two cells. Each contains two doubled chromosomes, one long and one short.',
      q: ['How many chromosomes are in each cell after meiosis I?', '2', ['4', '1'], 'The pairs were separated, so each cell has one chromosome from each pair: 2.'] },
    { h: 'Meiosis II: sister chromatids separate', t: 'Each of the two cells divides again, and the sister chromatids are pulled apart. The result is 4 cells, each with 2 single chromosomes. These are haploid gametes, and they are not all the same.',
      alt: 'Four small cells. Each has two single chromosomes, one long and one short. The cells have different color combinations.',
      q: ['How many cells are made, and how many chromosomes does each have?', '4 cells with 2 chromosomes each', ['2 cells with 4 chromosomes each', '4 cells with 4 chromosomes each'], 'Meiosis makes four haploid cells, each with half the chromosome number of the starting cell.'] }
  ];

  function stepSvg(i, o) {
    /* o = orientation (0 or 1): which parent’s short chromosome goes to the left cell */
    var b = '', p2L = o ? BLUE : PINK, p2R = o ? PINK : BLUE;
    if (i === 0) {
      b = cell(120, 70, 100, 56) + rod(82, 50, LONG, PINK) + rod(100, 50, LONG, BLUE) + rod(134, 58, SHORT, PINK) + rod(152, 58, SHORT, BLUE) + label(91, 100, 'long pair') + label(143, 100, 'short pair');
    } else if (i === 1) {
      b = cell(120, 70, 100, 56) + dbl(76, 48, LONG, PINK) + dbl(100, 48, LONG, BLUE) + dbl(132, 56, SHORT, PINK) + dbl(156, 56, SHORT, BLUE);
    } else if (i === 2) {
      b = cell(120, 70, 100, 56) + dbl(78, 46, LONG, PINK, BLUE) + dbl(93, 46, LONG, BLUE, PINK) + dbl(136, 54, SHORT, PINK) + dbl(151, 54, SHORT, BLUE) + label(94, 100, 'pieces swapped') + label(150, 100, 'pair');
    } else if (i === 3) {
      b = cell(120, 70, 104, 56) + '<line x1="120" y1="18" x2="120" y2="122" stroke="#b9c0e8" stroke-width="1" stroke-dasharray="3 3" opacity=".6"/>' + dbl(100, 32, SHORT + 4, PINK, BLUE) + dbl(122, 32, SHORT + 4, BLUE, PINK) + dbl(100, 74, SHORT, p2L) + dbl(122, 74, SHORT, p2R) + label(120, 128, 'middle of the cell');
    } else if (i === 4) {
      b = cell(62, 70, 56, 52) + cell(178, 70, 56, 52) + dbl(40, 40, LONG - 6, PINK, BLUE) + dbl(66, 60, SHORT, p2L) + dbl(156, 40, LONG - 6, BLUE, PINK) + dbl(182, 60, SHORT, p2R);
    } else {
      var cs = [[31, PINK, p2L, false], [91, PINK, p2L, true], [151, BLUE, p2R, false], [209, BLUE, p2R, true]];
      cs.forEach(function (c, k) {
        var swap = c[3], tip = swap ? (c[1] === PINK ? BLUE : PINK) : null;
        b += cell(c[0], 70, 27, 40) + rod(c[0] - 12, 46, LONG - 8, c[1], !!tip, tip) + rod(c[0] + 6, 60, SHORT - 2, c[2]);
      });
      b += '<g></g>';
    }
    return '<svg viewBox="0 0 240 140" style="width:100%;height:auto;display:block;background:#12142a;border-radius:10px" role="img" aria-label="' + STEPS[i].alt.replace(/"/g, '&quot;') + '">' + b + '</svg>';
  }

  /* ---------- count the chromosomes ---------- */
  var ORGS = [['a human', 46], ['a cat', 38], ['a dog', 78], ['a fruit fly', 8], ['a garden pea plant', 14], ['corn', 20], ['a chimpanzee', 48], ['a horse', 64]];
  function countQ() {
    var o = ORGS[rnd(ORGS.length)], n = o[1], h = n / 2, who = o[0], kind = rnd(8);
    var T = [
      ['A body cell of ' + who + ' has ' + n + ' chromosomes. How many chromosomes are in one of its egg or sperm cells?', h, 'Gametes are haploid: half of ' + n + ' is ' + h + '.'],
      ['A sperm cell of ' + who + ' has ' + h + ' chromosomes. How many are in one of its body cells?', n, 'Body cells are diploid (2n). Two gametes join in fertilization, so ' + h + ' + ' + h + ' = ' + n + '.'],
      ['An egg (' + h + ' chromosomes) and a sperm (' + h + ' chromosomes) of ' + who + ' join. How many chromosomes are in the zygote?', n, 'Fertilization adds the two halves: ' + h + ' + ' + h + ' = ' + n + '.'],
      ['A body cell of ' + who + ' has ' + n + ' chromosomes. It divides by mitosis and cytokinesis. How many chromosomes are in each daughter cell?', n, 'Mitosis makes identical diploid cells, so the number stays ' + n + '.'],
      ['A body cell of ' + who + ' (' + n + ' chromosomes) goes through meiosis. How many chromosomes are in each of the cells at the end of meiosis II?', h, 'Meiosis halves the number: ' + n + ' ÷ 2 = ' + h + '.'],
      ['A cell of ' + who + ' with ' + n + ' chromosomes goes through meiosis I. How many chromosomes are in each of the two cells it makes?', h, 'Meiosis I separates the homologous pairs, so each cell gets half: ' + h + '.'],
      ['How many cells does ONE cell make by meiosis (meiosis I and II together)?', 4, 'Two divisions in a row make 4 cells.'],
      ['How many cells does ONE cell make by mitosis and cytokinesis?', 2, 'One division makes 2 identical cells.']
    ];
    return T[kind];
  }

  /* ---------- mitosis, meiosis or both ---------- */
  var STATEMENTS = [
    ['Makes egg and sperm cells', 'meiosis', 'Meiosis makes gametes.'], ['Used for growth and repair of body tissue', 'mitosis', 'Mitosis makes new body cells to grow and repair.'],
    ['Produces 2 daughter cells', 'mitosis', 'One division gives two cells.'], ['Produces 4 daughter cells', 'meiosis', 'Two divisions in a row give four cells.'],
    ['Daughter cells are genetically identical to the parent cell', 'mitosis', 'Mitosis copies the cell exactly.'], ['Daughter cells are genetically different from each other', 'meiosis', 'Crossing over and random lining up of pairs create variety.'],
    ['Crossing over can happen', 'meiosis', 'Crossing over swaps pieces between homologous chromosomes in meiosis I.'], ['The cell divides only once', 'mitosis', 'Meiosis divides twice (meiosis I and II).'],
    ['The cell divides twice', 'meiosis', 'Meiosis has two divisions.'], ['Daughter cells are diploid', 'mitosis', 'Mitosis keeps the full chromosome number.'],
    ['Daughter cells are haploid', 'meiosis', 'Meiosis halves the chromosome number.'], ['DNA is copied once before the division begins', 'both', 'Both start with one round of DNA replication in interphase.'],
    ['Homologous pairs line up together in the middle', 'meiosis', 'This happens in metaphase I of meiosis.'], ['Sister chromatids are pulled apart', 'both', 'It happens in anaphase of mitosis and in anaphase of meiosis II.'],
    ['Chromosomes line up in the middle of the cell', 'both', 'Metaphase (and metaphase I and II) lines chromosomes up in the middle.'], ['Takes place in body (non-reproductive) cells', 'mitosis', 'Meiosis happens only in reproductive cells.'],
    ['Takes place in the reproductive organs to make gametes', 'meiosis', 'Only certain reproductive cells go through meiosis.']
  ];

  var W = { u: 0, play: false, speed: 1, raf: 0, last: 0, done: false };
  var st = { mode: 'watch', i: 0, o: 0, answered: {}, cq: null, sq: null };

  function render(ctx) {
    var esc = ctx.esc, setMain = ctx.setMain, head = ctx.pageHead;
    function shell(inner) {
      var tab = function (m, l) { return '<button role="tab" aria-selected="' + (st.mode === m) + '" class="' + (st.mode === m ? 'active' : '') + '" data-m="' + m + '">' + l + '</button>'; };
      setMain(head('Earlier units', 'Meiosis Lab', 'See how one cell becomes four different gametes, practice the chromosome counts, and compare meiosis with mitosis. Untimed, with an explanation every time. The cell here has just 4 chromosomes to keep it clear.') +
        '<div class="tabs" role="tablist">' + tab('watch', 'Watch it move') + tab('walk', 'Walk through meiosis') + tab('count', 'Count the chromosomes') + tab('sort', 'Mitosis or meiosis?') + '</div>' + inner);
      Array.prototype.slice.call(document.querySelectorAll('.tabs [data-m]')).forEach(function (b) { b.onclick = function () { st.mode = b.getAttribute('data-m'); go(); }; });
    }
    function go() { cancelAnimationFrame(W.raf); W.play = false; if (st.mode === 'watch') watch(); else if (st.mode === 'walk') walk(); else if (st.mode === 'count') count(); else sort(); }

    /* ---- watch it move: the animation engine from Animated Processes, with its meiosis stages ---- */
    function watch() {
      var T = window.Animate && window.Animate._t;
      if (!T) { shell('<section class="card"><h2>Watch it move</h2><p>The animation did not load. Try reloading the page, or open Animated Processes under Learn.</p></section>'); return; }
      var P = T.procs()[1], reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, last = -1;
      shell('<section class="card"><h2>Watch meiosis move</h2><p class="small muted">Press Play to watch one cell become four different cells. Or step one stage at a time. The cell here has just 4 chromosomes to keep it clear. Pink chromosomes came from the mother and blue from the father. Pictures are not to scale.</p>' +
        '<svg id="mw-svg" viewBox="0 0 400 260" role="img" aria-labelledby="mw-alt" style="width:100%;max-width:640px;height:auto;display:block;margin:0 auto;background:#12142a;border-radius:12px"></svg><p id="mw-alt" class="sr-only"></p>' +
        '<div class="row" style="gap:8px;margin:12px 0;flex-wrap:wrap;justify-content:center"><button id="mw-restart">⏮ Start</button><button id="mw-prev">◀ Back</button><button id="mw-play" class="primary" style="min-width:110px">▶ Play</button><button id="mw-next">Next ▶</button><label class="small muted">Speed <select id="mw-speed"><option value="0.5">Slow</option><option value="1" selected>Normal</option><option value="2">Fast</option></select></label></div>' +
        '<label class="small muted" for="mw-range">Position in the process</label><input id="mw-range" type="range" min="0" max="' + (P.K - 1) + '" step="0.01" value="' + W.u + '" style="width:100%">' +
        '<div class="row" style="gap:6px;flex-wrap:wrap;margin:10px 0">' + P.stages.map(function (s2, i) { return '<button class="chip" data-s="' + i + '">' + (i + 1) + '. ' + esc(s2.name) + '</button>'; }).join('') + '</div><div id="mw-info" aria-live="polite"></div>' +
        '<p class="small muted">Want to practice what you see? Try Walk through meiosis next.</p></section>');
      var svg = document.getElementById('mw-svg'), range = document.getElementById('mw-range');
      function idx() { return Math.min(P.K - 1, Math.round(W.u)); }
      function draw() {
        if (!document.getElementById('mw-svg')) { W.play = false; return; }
        svg.innerHTML = T.frame(P, W.u); range.value = W.u; var k = idx(), s2 = P.stages[k];
        Array.prototype.forEach.call(document.querySelectorAll('.chip[data-s]'), function (b, i) { b.classList.toggle('active', i === k); b.setAttribute('aria-pressed', i === k); });
        if (k !== last) { last = k; document.getElementById('mw-alt').textContent = s2.alt; document.getElementById('mw-info').innerHTML = '<h3 style="margin:6px 0">Stage ' + (k + 1) + ' of ' + P.K + ': ' + esc(s2.name) + '</h3><p>' + esc(s2.desc) + '</p>'; ctx.announce.textContent = 'Stage ' + (k + 1) + ': ' + s2.name; }
        if (W.u >= P.K - 1 && !W.done) { W.done = true; if (ctx.complete) ctx.complete('meiosiswatch'); }
      }
      function setPlay(on) {
        W.play = on; document.getElementById('mw-play').textContent = on ? '⏸ Pause' : '▶ Play'; cancelAnimationFrame(W.raf); if (!on) return;
        if (W.u >= P.K - 1) W.u = 0; W.last = performance.now(); var snap = 0;
        (function tick(now) { if (!W.play) return; var dt = (now - W.last) / 1000; W.last = now;
          if (reduced) { snap += dt * W.speed; if (snap > 2.5) { snap = 0; W.u = Math.min(P.K - 1, Math.round(W.u) + 1); } } else W.u = Math.min(P.K - 1, W.u + dt * W.speed * 0.5);
          draw(); if (W.u >= P.K - 1) { setPlay(false); return; } W.raf = requestAnimationFrame(tick); })(performance.now());
      }
      function goStage(k) { setPlay(false); W.u = Math.max(0, Math.min(P.K - 1, k)); draw(); }
      document.getElementById('mw-play').onclick = function () { setPlay(!W.play); };
      document.getElementById('mw-next').onclick = function () { goStage(Math.floor(W.u + 0.001) + 1); };
      document.getElementById('mw-prev').onclick = function () { goStage(Math.ceil(W.u - 0.001) - 1); };
      document.getElementById('mw-restart').onclick = function () { goStage(0); };
      document.getElementById('mw-speed').onchange = function (e) { W.speed = +e.target.value; };
      range.oninput = function () { setPlay(false); W.u = +range.value; draw(); };
      Array.prototype.forEach.call(document.querySelectorAll('.chip[data-s]'), function (b) { b.onclick = function () { goStage(+b.getAttribute('data-s')); }; });
      if (reduced) document.getElementById('mw-info').insertAdjacentHTML('beforebegin', '<p class="small muted">Reduced motion is on: Play moves one stage at a time.</p>');
      draw();
    }
    function walk() {
      var i = st.i, S = STEPS[i], q = S.q;
      var opts = shuffled([q[1]].concat(q[2]));
      var ans = st.answered[i];
      shell('<p class="counter">Step ' + (i + 1) + ' of ' + STEPS.length + '</p><div class="progressbar" aria-hidden="true"><i style="width:' + (100 * (i + 1) / STEPS.length) + '%"></i></div><div class="workspace"><section class="card">' + stepSvg(i, st.o) +
        (i >= 3 ? '<div class="row" style="margin-top:10px" role="group" aria-label="Arrangement"><span class="small muted">Which way do the short chromosomes line up?</span><button class="smallbtn' + (st.o === 0 ? ' selected' : '') + '" data-o="0">Arrangement 1</button><button class="smallbtn' + (st.o === 1 ? ' selected' : '') + '" data-o="1">Arrangement 2</button></div>' : '') +
        '</section><section class="card"><h2>' + esc(S.h) + '</h2><p>' + esc(S.t) + '</p><h3>' + esc(q[0]) + '</h3><div class="quiz-options" role="group" aria-label="Answers">' + opts.map(function (o, k) { return '<button class="option" data-a="' + esc(o) + '"' + (ans ? ' disabled' : '') + '>' + 'ABC'[k] + '. ' + esc(o) + '</button>'; }).join('') + '</div><div id="w-fb" aria-live="polite"></div>' +
        '<div class="row"><button id="w-prev"' + (i === 0 ? ' disabled' : '') + '>Back</button><button id="w-next" class="primary"' + (i === STEPS.length - 1 ? ' disabled' : '') + '>Next step</button>' + (i === STEPS.length - 1 ? '<button id="w-again">Start over</button>' : '') + '</div></section></div>' +
        (i === STEPS.length - 1 ? '<section class="card" style="margin-top:12px"><h3>What to notice</h3><ul class="teach"><li>One diploid cell (4 chromosomes) made <strong>4 haploid cells</strong> (2 chromosomes each).</li><li>The four cells are <strong>not identical</strong>: crossing over and the random way the pairs lined up changed which pieces each cell got.</li><li>When a sperm and an egg join in fertilization, the chromosome number is restored (2 + 2 = 4) and a new, unique zygote begins.</li></ul></section>' : ''));
      var btns = Array.prototype.slice.call(document.querySelectorAll('.quiz-options .option'));
      function mark(chosen) { btns.forEach(function (x) { x.disabled = true; if (x.getAttribute('data-a') === q[1]) x.classList.add('correct'); else if (x.getAttribute('data-a') === chosen) x.classList.add('wrong'); }); document.getElementById('w-fb').innerHTML = '<div role="status" class="callout ' + (chosen === q[1] ? '' : 'err') + '"><strong>' + (chosen === q[1] ? 'Correct.' : 'Not quite. The answer is: ' + esc(q[1])) + '</strong>' + esc(q[3]) + '</div>'; }
      if (ans) mark(ans);
      btns.forEach(function (b) { b.onclick = function () { st.answered[i] = b.getAttribute('data-a'); mark(st.answered[i]); ctx.announce.textContent = st.answered[i] === q[1] ? 'Correct' : 'Incorrect'; }; });
      Array.prototype.slice.call(document.querySelectorAll('[data-o]')).forEach(function (b) { b.onclick = function () { st.o = +b.getAttribute('data-o'); walk(); }; });
      document.getElementById('w-prev').onclick = function () { st.i--; walk(); };
      document.getElementById('w-next').onclick = function () { st.i++; walk(); };
      var ag = document.getElementById('w-again'); if (ag) ag.onclick = function () { st.i = 0; st.answered = {}; walk(); };
    }

    function count() {
      if (!st.cq) st.cq = { list: [], i: 0, score: 0 };
      var c = st.cq; if (!c.list.length) for (var k = 0; k < 8; k++) c.list.push(countQ());
      if (c.i >= c.list.length) {
        shell('<section class="card"><h2>' + c.score + ' of ' + c.list.length + ' right</h2><p>' + (c.score === c.list.length ? 'Perfect. The key idea: meiosis halves the number, fertilization restores it, and mitosis keeps it the same.' : 'Remember: meiosis halves the number, fertilization restores it, and mitosis keeps it the same.') + '</p><button id="c-new" class="primary">New round</button></section>');
        document.getElementById('c-new').onclick = function () { st.cq = null; count(); }; return;
      }
      var q = c.list[c.i];
      shell('<p class="counter">Question ' + (c.i + 1) + ' of ' + c.list.length + ' · ' + c.score + ' right so far</p><div class="progressbar" aria-hidden="true"><i style="width:' + (100 * c.i / c.list.length) + '%"></i></div><section class="card"><h2 id="c-q">' + esc(q[0]) + '</h2><div class="field"><label for="c-n">Your answer (a number)</label><input id="c-n" type="number" inputmode="numeric" min="0" max="200" style="max-width:140px" aria-describedby="c-q"></div><button id="c-go" class="primary">Check</button><div id="c-fb" aria-live="polite"></div></section>');
      var inp = document.getElementById('c-n'); inp.focus();
      function check() {
        var go = document.getElementById('c-go'); if (go.disabled) return; var ok = +inp.value === q[1] && inp.value !== '';
        go.disabled = true; inp.disabled = true; if (ok) c.score++;
        document.getElementById('c-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is ' + q[1] + '.') + '</strong>' + esc(q[2]) + '</div><button id="c-next" class="primary">' + (c.i + 1 >= c.list.length ? 'See my results' : 'Next') + '</button>';
        ctx.announce.textContent = ok ? 'Correct' : 'Incorrect. The answer is ' + q[1];
        var nb = document.getElementById('c-next'); nb.focus(); nb.onclick = function () { c.i++; count(); };
      }
      document.getElementById('c-go').onclick = check; inp.onkeydown = function (e) { if (e.key === 'Enter') check(); };
    }

    function sort() {
      if (!st.sq) st.sq = { list: shuffled(STATEMENTS).slice(0, 10), i: 0, score: 0, missed: [] };
      var s = st.sq;
      if (s.i >= s.list.length) {
        shell('<section class="card"><h2>' + s.score + ' of ' + s.list.length + ' right</h2>' + (s.missed.length ? '<p>To review:</p><ul>' + s.missed.map(function (m) { return '<li><strong>' + esc(m[0]) + '</strong> → ' + esc(m[1]) + '. ' + esc(m[2]) + '</li>'; }).join('') + '</ul>' : '<p>No misses.</p>') + '<button id="s-new" class="primary">New round</button></section>');
        document.getElementById('s-new').onclick = function () { st.sq = null; sort(); }; return;
      }
      var q = s.list[s.i];
      shell('<p class="counter">Statement ' + (s.i + 1) + ' of ' + s.list.length + ' · ' + s.score + ' right so far</p><div class="progressbar" aria-hidden="true"><i style="width:' + (100 * s.i / s.list.length) + '%"></i></div><section class="card"><h2>Which process does this describe?</h2><div class="statement">' + esc(q[0]) + '</div><div class="quiz-options" role="group" aria-label="Choices"><button class="option" data-a="mitosis">Mitosis</button><button class="option" data-a="meiosis">Meiosis</button><button class="option" data-a="both">Both mitosis and meiosis</button></div><div id="s-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.quiz-options .option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = b.getAttribute('data-a') === q[1];
          btns.forEach(function (x) { x.disabled = true; if (x.getAttribute('data-a') === q[1]) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) s.score++; else s.missed.push(q);
          document.getElementById('s-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is ' + (q[1] === 'both' ? 'both' : q[1]) + '.') + '</strong>' + esc(q[2]) + '</div><button id="s-next" class="primary">' + (s.i + 1 >= s.list.length ? 'See my results' : 'Next') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          var nb = document.getElementById('s-next'); nb.focus(); nb.onclick = function () { s.i++; sort(); };
        };
      });
    }
    go();
  }
  window.MeiosisLab = { render: render, _t: { st: st, stepSvg: stepSvg, STEPS: STEPS, STATEMENTS: STATEMENTS, countQ: countQ } };
})();

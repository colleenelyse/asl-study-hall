/* Biology Study Lab: Mitosis Sorter (Unit 3). Cell pictures are drawn in code (no image files).
   Three untimed activities: put the six stages in order, name the stage from a picture, name the stage from a description.
   Everything works with buttons (no dragging), and each picture has a plain-words description. */
(function () {
  'use strict';
  var STAGES = [
    { id: 'interphase', name: 'Interphase', alt: 'A round cell with a whole nucleus in the middle. Thin tangled threads fill the nucleus and there is a darker dot inside it.', d: 'The cell grows and its DNA is copied. The nucleus is visible and the chromosomes are not condensed yet.' },
    { id: 'prophase', name: 'Prophase', alt: 'A round cell. The nuclear membrane is fading. Four X-shaped chromosomes are scattered in the middle.', d: 'Chromosomes condense and become visible, each made of two sister chromatids. The nuclear membrane breaks down.' },
    { id: 'metaphase', name: 'Metaphase', alt: 'A cell with four X-shaped chromosomes lined up in a column across the middle. Thin fibers run from each end of the cell to the chromosomes.', d: 'Chromosomes line up along the middle of the cell, attached to spindle fibers.' },
    { id: 'anaphase', name: 'Anaphase', alt: 'A stretched cell. Four V-shaped chromatids are at the left end and four at the right end, with fibers pulling them toward the ends.', d: 'Sister chromatids are pulled apart toward opposite ends of the cell.' },
    { id: 'telophase', name: 'Telophase', alt: 'A long cell that is pinching in at the middle. At each end there is a small group of threads inside a new nuclear membrane.', d: 'Nuclear membranes re-form around the two sets of chromosomes, and the chromosomes begin to uncoil.' },
    { id: 'cytokinesis', name: 'Cytokinesis', alt: 'Two separate round cells side by side, each with its own nucleus.', d: 'The cytoplasm divides, making two separate daughter cells that are genetically identical.' }
  ];
  var PINK = '#ff8fb1', BLUE = '#7fb7ff', COL = [PINK, BLUE, PINK, BLUE];
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function jit(n) { return (Math.random() - 0.5) * n; }

  function X(x, y, c, rot) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')" stroke="' + c + '" stroke-width="5" stroke-linecap="round"><line x1="-6" y1="-8" x2="6" y2="8"/><line x1="-6" y1="8" x2="6" y2="-8"/></g>'; }
  function arrow(x, y, c, dir) { var s = dir; return '<path d="M' + (x - 6 * s) + ' ' + (y - 7) + ' L' + (x + 2 * s) + ' ' + y + ' L' + (x - 6 * s) + ' ' + (y + 7) + '" fill="none" stroke="' + c + '" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function squig(x, y, c, w) { return '<path d="M' + (x - w) + ' ' + y + ' q' + (w / 2) + ' -7 ' + w + ' 0 t' + w + ' 0" fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round"/>'; }
  function fibers(pts, left) { return pts.map(function (p) { return '<line x1="' + (left ? 14 : 106) + '" y1="50" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#b9c0e8" stroke-width="1" opacity=".55"/>'; }).join(''); }

  function picture(id) {
    var cell = '<ellipse cx="60" cy="50" rx="50" ry="38" fill="#3a3f63" stroke="#8d96c4" stroke-width="2"/>', body = '', i;
    if (id === 'interphase') {
      body = cell + '<circle cx="60" cy="50" r="24" fill="#4a3f73" stroke="#c9b8ff" stroke-width="2"/><circle cx="66" cy="44" r="5" fill="#2b2250"/>' + squig(52, 52, PINK, 7) + squig(54, 60, BLUE, 7) + squig(60, 40, BLUE, 6) + squig(48, 44, PINK, 6);
    } else if (id === 'prophase') {
      body = cell + '<circle cx="60" cy="50" r="27" fill="none" stroke="#c9b8ff" stroke-width="1.6" stroke-dasharray="3 5" opacity=".55"/>';
      var pp = [[48, 40], [70, 44], [52, 60], [72, 58]]; for (i = 0; i < 4; i++) body += X(pp[i][0] + jit(4), pp[i][1] + jit(4), COL[i], rnd(60) - 30);
    } else if (id === 'metaphase') {
      var ys = [26, 40, 58, 74], pts = ys.map(function (y) { return [60, y]; });
      body = cell + fibers(pts, true) + fibers(pts, false) + '<circle cx="14" cy="50" r="3" fill="#e6e9ff"/><circle cx="106" cy="50" r="3" fill="#e6e9ff"/>';
      for (i = 0; i < 4; i++) body += X(60 + jit(3), ys[i] + jit(3), COL[i], rnd(20) - 10);
    } else if (id === 'anaphase') {
      var ay = [30, 42, 58, 70];
      body = '<ellipse cx="60" cy="50" rx="55" ry="32" fill="#3a3f63" stroke="#8d96c4" stroke-width="2"/>' + fibers(ay.map(function (y) { return [28, y]; }), true) + fibers(ay.map(function (y) { return [92, y]; }), false) + '<circle cx="9" cy="50" r="3" fill="#e6e9ff"/><circle cx="111" cy="50" r="3" fill="#e6e9ff"/>';
      for (i = 0; i < 4; i++) body += arrow(28 + jit(2), ay[i], COL[i], -1) + arrow(92 + jit(2), ay[i], COL[i], 1);
    } else if (id === 'telophase') {
      body = '<path d="M6 50 C6 22 36 20 60 32 C84 20 114 22 114 50 C114 78 84 80 60 68 C36 80 6 78 6 50 Z" fill="#3a3f63" stroke="#8d96c4" stroke-width="2"/><circle cx="30" cy="50" r="16" fill="none" stroke="#c9b8ff" stroke-width="1.8" stroke-dasharray="4 3"/><circle cx="90" cy="50" r="16" fill="none" stroke="#c9b8ff" stroke-width="1.8" stroke-dasharray="4 3"/>' + squig(25, 44, PINK, 6) + squig(25, 54, BLUE, 6) + squig(85, 44, PINK, 6) + squig(85, 54, BLUE, 6);
    } else {
      body = '<circle cx="32" cy="50" r="29" fill="#3a3f63" stroke="#8d96c4" stroke-width="2"/><circle cx="88" cy="50" r="29" fill="#3a3f63" stroke="#8d96c4" stroke-width="2"/><circle cx="32" cy="50" r="15" fill="#4a3f73" stroke="#c9b8ff" stroke-width="1.8"/><circle cx="88" cy="50" r="15" fill="#4a3f73" stroke="#c9b8ff" stroke-width="1.8"/>' + squig(28, 48, PINK, 5) + squig(28, 55, BLUE, 5) + squig(84, 48, PINK, 5) + squig(84, 55, BLUE, 5);
    }
    return '<svg viewBox="0 0 120 100" style="width:100%;height:auto;display:block;background:#12142a;border-radius:10px" aria-hidden="true">' + body + '</svg>';
  }
  function stage(id) { return STAGES.filter(function (s) { return s.id === id; })[0]; }

  var st = { mode: 'order', o: null, q: null };

  function render(ctx) {
    var esc = ctx.esc, setMain = ctx.setMain, head = ctx.pageHead;
    function shell(inner) {
      var tab = function (m, label) { return '<button role="tab" aria-selected="' + (st.mode === m) + '" class="' + (st.mode === m ? 'active' : '') + '" data-m="' + m + '">' + label + '</button>'; };
      setMain(head('Earlier units', 'Mitosis Sorter', 'Learn the order of the cell cycle’s division stages and what each one looks like. The cells are drawn with four chromosomes to keep it simple. Untimed, with an explanation every time.') +
        '<div class="tabs" role="tablist">' + tab('order', 'Put them in order') + tab('pic', 'Name the picture') + tab('desc', 'Name the description') + '</div>' + inner);
      Array.prototype.slice.call(document.querySelectorAll('.tabs [data-m]')).forEach(function (b) { b.onclick = function () { st.mode = b.getAttribute('data-m'); st.o = null; st.q = null; go(); }; });
    }
    function go() { if (st.mode === 'order') order(); else quiz(); }

    /* ---- order ---- */
    function order() {
      if (!st.o) st.o = { deck: shuffled(STAGES.map(function (s) { return s.id; })), placed: [], checked: false };
      var o = st.o;
      var pool = o.deck.filter(function (id) { return o.placed.indexOf(id) < 0; });
      var card = function (id, k, inSlot) { return '<button class="card" data-id="' + id + '" data-in="' + (inSlot ? 1 : 0) + '" style="padding:8px;display:block;width:100%;text-align:left" aria-label="' + (inSlot ? 'Position ' + (k + 1) + ': ' : '') + esc(stage(id).alt) + (inSlot && !o.checked ? ' Select to take it back.' : !inSlot ? ' Select to place it next.' : '') + '"' + (o.checked ? ' disabled' : '') + '>' + picture(id) + (o.checked ? '<div class="small" style="margin-top:6px"><strong>' + esc(stage(id).name) + '</strong></div>' : '') + '</button>'; };
      var slots = '';
      for (var i = 0; i < 6; i++) {
        var id = o.placed[i], mark = '';
        if (o.checked) mark = id === STAGES[i].id ? '<div class="small" style="color:#7be8bd;font-weight:800">✓ Correct</div>' : '<div class="small" style="color:#f493a6;font-weight:800">✗ Should be ' + esc(STAGES[i].name) + '</div>';
        slots += '<li style="list-style:none;min-width:0"><div class="small muted" style="margin-bottom:4px">Step ' + (i + 1) + '</div>' + (id ? card(id, i, true) : '<div class="slot" style="min-height:96px;justify-content:center">Empty</div>') + mark + '</li>';
      }
      var done = o.placed.length === 6;
      var score = o.checked ? o.placed.filter(function (id, k) { return id === STAGES[k].id; }).length : 0;
      shell('<section class="card"><h2>Put the stages of the cell cycle in order</h2><p>These six pictures are mixed up. Select the pictures one at a time, <strong>earliest stage first</strong>. Select a placed picture to take it back.</p>' +
        '<h3>Your order</h3><ol style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;padding:0;margin:0 0 14px">' + slots + '</ol>' +
        (pool.length ? '<h3>Pictures to place</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:14px">' + pool.map(function (id) { return card(id, 0, false); }).join('') + '</div>' : '') +
        '<div class="row"><button id="o-check" class="primary"' + (done && !o.checked ? '' : ' disabled') + '>Check my order</button><button id="o-reset"' + (o.checked ? ' class="primary"' : '') + '>' + (o.checked ? 'New round' : 'Start over') + '</button></div><div id="o-fb" aria-live="polite"></div></section>');
      Array.prototype.slice.call(document.querySelectorAll('[data-id]')).forEach(function (b) {
        b.onclick = function () {
          var id = b.getAttribute('data-id');
          if (b.getAttribute('data-in') === '1') o.placed.splice(o.placed.indexOf(id), 1); else o.placed.push(id);
          order(); var nf = document.querySelector(done ? '#o-check' : '[data-id]'); void nf;
        };
      });
      document.getElementById('o-reset').onclick = function () { st.o = null; order(); };
      document.getElementById('o-check').onclick = function () {
        o.checked = true; order();
        var sc = o.placed.filter(function (id, k) { return id === STAGES[k].id; }).length;
        var list = STAGES.map(function (s, k) { return '<li><strong>' + (k + 1) + '. ' + esc(s.name) + '.</strong> ' + esc(s.d) + '</li>'; }).join('');
        document.getElementById('o-fb').innerHTML = '<div role="status" class="callout ' + (sc === 6 ? '' : 'err') + '"><strong>' + sc + ' of 6 in the right place.</strong>' + (sc === 6 ? 'Perfect order. A memory aid: <em>I</em>nterphase, then <em>P</em>rophase, <em>M</em>etaphase, <em>A</em>naphase, <em>T</em>elophase, and finally cytokinesis splits the cytoplasm.' : 'Compare with the correct order below.') + '</div><ol style="padding-left:20px">' + list + '</ol>';
        ctx.announce.textContent = sc + ' of 6 in the right place';
      };
    }

    /* ---- quiz (picture or description) ---- */
    function quiz() {
      if (!st.q) st.q = { list: shuffled(STAGES.concat(STAGES.slice(0, 4))).slice(0, 10), i: 0, score: 0, missed: [] };
      var q = st.q;
      if (q.i >= q.list.length) return results();
      var s = q.list[q.i], pic = st.mode === 'pic';
      var opts = STAGES.map(function (x) { return '<button class="option" data-id="' + x.id + '">' + esc(x.name) + '</button>'; }).join('');
      shell('<p class="counter">Question ' + (q.i + 1) + ' of ' + q.list.length + ' · ' + q.score + ' right so far</p><div class="progressbar" aria-hidden="true"><i style="width:' + (100 * q.i / q.list.length) + '%"></i></div>' +
        '<section class="card"><h2>' + (pic ? 'Which stage is this?' : 'Which stage is described?') + '</h2>' +
        (pic ? '<div style="max-width:340px;margin:10px 0" role="img" aria-label="' + esc(s.alt) + '">' + picture(s.id) + '</div><details class="small"><summary>Show a text description of the picture</summary>' + esc(s.alt) + '</details>' : '<div class="statement">' + esc(s.d) + '</div>') +
        '<div class="quiz-options" role="group" aria-label="Stages">' + opts + '</div><div id="q-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.quiz-options .option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = b.getAttribute('data-id') === s.id;
          btns.forEach(function (x) { x.disabled = true; if (x.getAttribute('data-id') === s.id) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) q.score++; else q.missed.push(s);
          document.getElementById('q-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. This is ' + esc(s.name) + '.') + '</strong>' + esc(s.d) + '</div><button id="q-next" class="primary">' + (q.i + 1 >= q.list.length ? 'See my results' : 'Next') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect. It is ' + s.name;
          var nb = document.getElementById('q-next'); nb.focus(); nb.onclick = function () { q.i++; quiz(); };
        };
      });
    }
    function results() {
      var q = st.q;
      var miss = {}; q.missed.forEach(function (s) { miss[s.id] = s; });
      var ml = Object.keys(miss).map(function (k) { return '<li><strong>' + esc(miss[k].name) + ':</strong> ' + esc(miss[k].d) + '</li>'; }).join('');
      shell('<section class="card"><h2>' + q.score + ' of ' + q.list.length + ' right</h2>' + (ml ? '<p>Stages to review:</p><ul>' + ml + '</ul>' : '<p>No misses. Try the other two activities, or the Final mix on the Units 1 to 3 review page.</p>') + '<button id="q-new" class="primary">New round</button></section>');
      document.getElementById('q-new').onclick = function () { st.q = null; quiz(); };
    }
    go();
  }
  window.MitosisSorter = { render: render, _t: { STAGES: STAGES, st: st, picture: picture } };
})();

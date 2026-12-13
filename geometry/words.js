/* Real-World Word Problems (asl.cool/geometry/#/word), 2026-12-12. Plain ES5.
   Data: words-data.js (GEO.wordProblems). Each problem: a cartoon from everyday life, an exact diagram with the givens,
   an optional hint drawing, an optional "plan it first" question, then the answer.
   Number answers are checked automatically; exact answers (90√2, 36π) are compared as expressions;
   "explain why" answers are self-checked against the model answer.
   The cartoon is decoration, not to scale: the diagram and the question hold the givens.
   app.js calls GEO.words.list(h) and GEO.words.run(h, key) with its helpers h = { page, esc, spk, back, I, uc, lname, unitName, saveSpot }. */
(function () {
  var KEY = 'aslcool-geometry-words-v1';
  var ALL = GEO.wordProblems || [];
  // Teacher Portal (2026-12-12): leave out problems whose unit or lesson a teacher closed; teachers (not previewing) see all. Next-semester problems (no lesson) always show.
  function okP(p) { var F = window.ASLF; if (!p.les || !F || (F.teacher && !F.preview)) return true; return F.show('u' + unitOf(p.les)) !== false && !(F.hit && F.hit('#/l/' + p.les)); }
  function vis() { return ALL.filter(okP); }
  var NEXT = { '6': 'Special Quadrilaterals', '9A': 'Right Triangles', '9B': 'Right Triangle Trigonometry', '10': 'Circles', '12': 'Surface Area and Volume' };
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function unitOf(les) { return les ? +les.split('.')[0] : 0; }

  /* groups: site units 1–6 (by matching lesson), then next-semester topics */
  function groups() {
    var P = vis(), g = [], i, n;
    for (n = 1; n <= 6; n++) {
      var a = P.filter(function (p) { return unitOf(p.les) === n; });
      if (a.length) g.push({ key: 'u' + n, n: n, items: a });
    }
    var seen = {};
    P.forEach(function (p) { if (!p.les && !seen[p.bu]) { seen[p.bu] = 1; g.push({ key: 'n' + p.bu, next: p.bu, items: P.filter(function (q) { return !q.les && q.bu === p.bu; }) }); } });
    return g;
  }
  function gTitle(g, h) { return g.n ? 'Unit ' + g.n + ': ' + h.unitName(g.n) : (NEXT[g.next] || g.items[0].but); }
  function itemsFor(key) {
    var P = vis();
    if (/^\d+\.\d+$/.test(key)) return { title: 'Lesson ' + key, items: P.filter(function (p) { return p.les === key; }), les: key };
    var gs = groups();
    for (var i = 0; i < gs.length; i++) if (gs[i].key === key) return { g: gs[i], items: gs[i].items, nextG: gs[i + 1] };
    for (i = 0; i < P.length; i++) if (P[i].id === key) return { items: [P[i]] };
    return null;
  }
  function forLesson(id) { return vis().filter(function (p) { return p.les === id; }).length; }

  function list(h) {
    var P = vis(), st = load(), gs = groups(), done = 0;
    P.forEach(function (p) { if (st[p.id]) done++; });
    var html = h.back('#/', 'All Units') + '<h2>🏙️ Real-World Word Problems</h2>' +
      '<p class="mute">Each problem starts with a picture from everyday life. Switch to the <b>diagram</b> for the exact measurements. ' +
      'Use <b>Show Hint</b> if you get stuck. You have solved <b>' + done + ' of ' + P.length + '</b>.</p>';
    var first = null;
    gs.forEach(function (g, gi) {
      if (gi && !gs[gi - 1].next && g.next) html += '<h3 class="sec">Coming up next semester</h3><p class="mute" style="margin-top:-4px">Topics after the first-semester final. Try them early if you like.</p>';
      var left = g.items.filter(function (p) { return !st[p.id]; }).length;
      if (!first && left) first = g.key;
      html += '<section class="card" style="margin:10px 0;' + (g.n ? '--uc:' + h.uc(g.n) + ';border-left:6px solid var(--uc)' : '') + '"><div class="row" style="justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
        '<div><b style="font-size:18px">' + h.esc(gTitle(g, h)) + '</b><div class="mute">' + g.items.length + ' problem' + (g.items.length > 1 ? 's' : '') + ' · ' + (g.items.length - left) + ' solved</div></div>' +
        '<a class="k-btn ' + (left ? 'k-primary' : 'k-secondary') + '" href="#/word/' + g.key + '">' + (left === g.items.length ? 'Start' : left ? 'Continue' : 'Practice Again') + '</a></div>' +
        '<ul style="margin:8px 0 0;padding-left:20px">' + g.items.map(function (p) {
          return '<li style="margin:4px 0"><a href="#/word/' + p.id + '">' + h.esc(p.title) + '</a> <span class="mute">· ' + h.esc(p.skill) + (p.les ? ' · Lesson ' + p.les : '') + '</span>' + (st[p.id] ? ' ✓' : '') + '</li>';
        }).join('') + '</ul></section>';
    });
    h.page(html, 'Real-World Word Problems');
  }

  /* ---------- answer checking ---------- */
  function num(t) { var m = /-?\d*\.?\d+/.exec(String(t).replace(/,/g, '')); return m ? parseFloat(m[0]) : null; }
  function dec(v) { var s = String(v), i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; }
  function norm(t) {
    return String(t).toLowerCase().replace(/\s+/g, '').replace(/[×*]/g, '').replace(/√/g, 'sqrt').replace(/π/g, 'pi')
      .replace(/sqrt\((\d+)\)/g, 'sqrt$1').replace(/(ft|in|cm|mm|m|units?)(\^?[23²³])?\.?$/, '').replace(/[²³]$/, '');
  }
  function check(p, t) {
    if (!String(t).replace(/\s/g, '')) return { empty: 1 };
    if (p.type === 'expression') {
      var n = norm(t), ok = (p.acc || []).some(function (a) { return norm(a) === n; });
      if (ok) return { ok: 1 };
      var x = num(t);
      if (x != null && /^-?[\d.,]+$/.test(n) && p.val && Math.abs(x - p.val) <= p.val * 0.006) return { close: 1 };
      return { ok: 0 };
    }
    var v = num(t); if (v == null) return { ok: 0, nan: 1 };
    var ok2 = (p.acc || []).some(function (a) { return Math.abs(v - a) <= 0.5 * Math.pow(10, -dec(a)) + 1e-9; });
    return { ok: ok2 ? 1 : 0 };
  }

  /* ---------- one run through a set of problems ---------- */
  function run(h, key) {
    var set = itemsFor(key); if (!set || !set.items.length) return list(h);
    var items = set.items, single = items.length === 1 && !set.g && !set.les, i = 0, st = load(), right = 0;
    if (!single) { var firstOpen = items.map(function (p) { return !st[p.id]; }).indexOf(true); i = firstOpen > 0 ? firstOpen : 0; }
    var where = set.les ? 'Lesson ' + set.les + ' · ' + h.lname(set.les) : set.g ? gTitle(set.g, h) : items[0].skill;
    var backHref = set.les ? '#/l/' + set.les : '#/word';

    function show() {
      var p = items[i], tries = 0, done = false, preOk = !p.pre, picMode = 'ctx';
      h.saveSpot({ href: '#/word/' + key, label: 'Word problems: ' + where, where: 'Real-World Word Problems' });
      var opts = p.pre ? p.pre.o.map(function (o, k) { return { t: o, ok: k === p.pre.c }; }) : [];
      for (var s = opts.length - 1; s > 0; s--) { var r = Math.floor(Math.random() * (s + 1)), tmp = opts[s]; opts[s] = opts[r]; opts[r] = tmp; }
      var isText = p.type === 'short_text', isExp = p.type === 'expression';
      var html = '<div class="k-bar"><a class="k-btn k-tertiary" href="' + backHref + '">← Save and Exit</a><span class="k-name">' + h.esc(where) + ' · <b>Word Problems</b></span>' +
        '<span class="k-prog">Problem ' + (i + 1) + ' of ' + items.length + '</span></div>' +
        '<div class="k-track" role="progressbar" aria-valuemin="0" aria-valuemax="' + items.length + '" aria-valuenow="' + i + '" aria-label="Progress"><i style="width:' + (i / items.length * 100) + '%"></i></div>' +
        '<div class="qcard"' + (unitOf(p.les) ? ' style="--uc:' + h.uc(unitOf(p.les)) + '"' : '') + '><div class="qgrid hasfig"><div class="qfig">' +
        '<div class="wp-sw" role="group" aria-label="Picture or diagram"><button type="button" data-pic="ctx" aria-pressed="true">Picture</button><button type="button" data-pic="diag" aria-pressed="false">Diagram</button></div>' +
        '<div class="wp-pic"><img id="wpimg" src="' + p.ctx + '" alt="' + h.esc(p.alt) + '"></div>' +
        '<p class="mute wp-note" id="wpnote">The picture is not to scale. Switch to the diagram for the measurements.</p></div>' +
        '<div class="qmain"><div class="label">' + h.esc(p.skill) + (p.les ? ' · Lesson ' + p.les : '') + '</div><div class="k-q" id="qtext"><b>' + h.esc(p.title) + '.</b> ' + h.esc(p.q) + '</div>' +
        '<div class="spkrow">' + h.spk(p.title + '. ' + p.q + (p.pre ? ' First: ' + p.pre.q : ''), 'Read Aloud') + '</div>' +
        (p.pre ? '<div class="wp-pre"><div class="label">Plan it first</div><p style="margin:4px 0 8px"><b>' + h.esc(p.pre.q) + '</b></p><div role="group" aria-label="' + h.esc(p.pre.q) + '">' +
          opts.map(function (o, k) { return '<button class="k-opt" type="button" data-pre="' + k + '" aria-pressed="false"><span class="k-l">' + 'ABC'[k] + '</span><span>' + h.esc(o.t) + '</span><span class="k-mark"></span></button>'; }).join('') +
          '</div><div id="prefb"></div></div>' : '') +
        '<div id="wpans"' + (preOk ? '' : ' hidden') + '>' +
        (isText ? '<label class="label" for="wpin">Your answer (and why)</label><textarea id="wpin" class="wp-in" rows="3" placeholder="Type your answer and the reason"></textarea>' :
          '<label class="label" for="wpin">Your answer' + (p.unit ? ' (in ' + h.esc(p.unit) + ')' : '') + '</label><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><input id="wpin" class="wp-in" type="text" autocomplete="off" spellcheck="false"' + (isExp ? '' : ' inputmode="decimal"') + ' placeholder="' + (isExp ? 'Exact answer, like 5√3 or 12π' : 'Type a number') + '">' +
          (isExp ? '<button type="button" class="k-btn k-tertiary" data-ins="√">√</button><button type="button" class="k-btn k-tertiary" data-ins="π">π</button>' : '') + '</div>') +
        '</div><div id="wphint" hidden></div><div id="fb"></div></div></div>' +
        '<div class="k-actions"><button class="k-btn k-secondary" id="hintB" type="button">Show Hint</button><span class="k-grow"></span>' +
        '<button class="k-btn k-primary" id="go" type="button"' + (preOk ? '' : ' disabled') + '>Check Answer</button></div></div>';
      h.page(html, 'Word Problems');
      var $ = function (id) { return document.getElementById(id); }, goB = $('go'), fb = $('fb'), inp = $('wpin');

      [].forEach.call(document.querySelectorAll('[data-pic]'), function (b) {
        b.onclick = function () {
          picMode = b.getAttribute('data-pic');
          [].forEach.call(document.querySelectorAll('[data-pic]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          var img = $('wpimg'); img.src = picMode === 'ctx' ? p.ctx : p.diag;
          img.alt = picMode === 'ctx' ? p.alt : 'Diagram for ' + p.title + ' with the measurements from the question. Not necessarily to scale.';
          img.parentNode.className = 'wp-pic' + (picMode === 'ctx' ? '' : ' wp-diag');
          $('wpnote').textContent = picMode === 'ctx' ? 'The picture is not to scale. Switch to the diagram for the measurements.' : 'The diagram shows the givens. It is not always drawn to scale.';
        };
      });
      [].forEach.call(document.querySelectorAll('[data-ins]'), function (b) {
        b.onclick = function () {
          var c = b.getAttribute('data-ins'), s0 = inp.selectionStart == null ? inp.value.length : inp.selectionStart, s1 = inp.selectionEnd == null ? s0 : inp.selectionEnd;
          inp.value = inp.value.slice(0, s0) + c + inp.value.slice(s1); inp.focus(); inp.setSelectionRange(s0 + c.length, s0 + c.length);
        };
      });
      [].forEach.call(document.querySelectorAll('[data-pre]'), function (b) {
        b.onclick = function () {
          if (preOk) return;
          var o = opts[+b.getAttribute('data-pre')], pf = $('prefb');
          b.setAttribute('aria-pressed', 'true');
          if (o.ok) {
            preOk = true; b.classList.add('k-right');
            [].forEach.call(document.querySelectorAll('[data-pre]'), function (x) { x.disabled = true; });
            pf.innerHTML = '<div class="k-fb k-ok" role="status"><div class="k-head">✓ Yes: ' + h.esc(o.t) + '.</div>Now solve the problem.</div>';
            $('wpans').hidden = false; goB.disabled = false; inp.focus();
          } else {
            b.classList.add('k-wrong'); b.disabled = true;
            pf.innerHTML = '<div class="k-fb k-no" role="status"><div class="k-head">Not quite.</div>Look at the diagram, then try another choice.</div>';
          }
        };
      });
      $('hintB').onclick = function () {
        var hb = $('wphint');
        hb.innerHTML = '<div class="tip"><b>Hint:</b> ' + h.esc(p.hint) + (p.hpic ? '<div class="wp-pic wp-diag" style="margin-top:8px"><img src="' + p.hpic + '" alt="The diagram again, with a helpful extra line or shading."></div>' : '') + '</div>';
        hb.hidden = false; this.disabled = true;
      };
      if (inp && !isText) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !goB.disabled) goB.click(); });

      function finish(ok, head, body) {
        done = true;
        if (ok) { right++; st = load(); st[p.id] = 1; save(st); }
        fb.innerHTML = '<div class="k-fb ' + (ok ? 'k-ok' : 'k-no') + '" role="status"><div class="k-head">' + head + '</div>' + body + movieBox(ok) + '</div>';
        playMovie();
        if (inp) inp.disabled = true;
        goB.textContent = i + 1 < items.length ? 'Next Question' : 'See Results';
        goB.focus();
      }
      function movieBox(ok) {      // 2026-12-12 moving-picture solution (words-anim.js): open after a mistake, folded after a right answer
        if (!(GEO.wordMovies && GEO.wordMovies[p.id] && GEO.anim) || (window.ASLF && window.ASLF.show('anim') === false)) return '';
        return '<details class="wp-mv"' + (ok ? '' : ' open') + '><summary>▶ Watch why</summary><div class="ga-wrap" id="wpmv"></div></details>';
      }
      function playMovie() {
        var el = $('wpmv'); if (!el) return;
        var d = el.parentNode, go = function () { if (!el.firstChild) GEO.anim.player(el, { wp: p.id }, { title: 'Watch why' }); };
        if (d.open) go(); else d.addEventListener('toggle', go);
      }
      var whyHtml = '<div class="k-line"><b>Answer:</b> ' + h.esc(p.ans) + '</div><div class="k-line">' + h.esc(p.why) + '</div>';
      goB.onclick = function () {
        if (done) { i++; return i < items.length ? show() : results(); }
        if (isText) {
          if (goB.getAttribute('data-self')) return;
          goB.setAttribute('data-self', '1'); if (inp) inp.disabled = true;
          fb.innerHTML = '<div class="k-fb k-ok" role="status" style="background:var(--k-surface2);color:var(--k-ink);border-color:var(--k-accent)"><div class="k-head">Compare with the model answer</div>' + whyHtml +
            '<div class="row" style="gap:8px;margin-top:10px"><button type="button" class="k-btn k-primary" id="selfY">Mine matches</button><button type="button" class="k-btn k-secondary" id="selfN">Not yet</button></div></div>';
          goB.disabled = true;
          $('selfY').onclick = function () { goB.disabled = false; finish(true, '✓ Nice work.', whyHtml); };
          $('selfN').onclick = function () { goB.disabled = false; finish(false, 'Good to check.', whyHtml + '<div class="k-line">Read the explanation, then try the next one.</div>'); };
          return;
        }
        var c = check(p, inp.value);
        if (c.empty) { fb.innerHTML = '<div class="k-fb k-no" role="status">Type an answer first.</div>'; inp.focus(); return; }
        if (c.ok) return finish(true, '✓ Correct!', whyHtml);
        tries++;
        if (c.close) { fb.innerHTML = '<div class="k-fb k-no" role="status"><div class="k-head">Close: that is the decimal.</div>The problem asks for an <b>exact</b> answer. Keep the √ or π in it.</div>'; inp.focus(); return; }
        if (tries < 2) {
          fb.innerHTML = '<div class="k-fb k-no" role="status"><div class="k-head">Not quite. Try Again.</div>' + (c.nan ? 'Type a number. ' : '') + 'Hint: ' + h.esc(p.hint) + '</div>';
          inp.select(); return;
        }
        finish(false, 'Here is how it works.', whyHtml);
      };
    }
    function results() {
      var nextG = set.nextG, html = h.back(backHref, set.les ? 'Return to Lesson' : 'All Word Problems') + '<h2>Word problems finished</h2>' +
        '<div class="card"><p style="font-size:20px;margin:0 0 6px">You solved <b>' + right + ' of ' + items.length + '</b> on this try.</p>' +
        '<p class="mute" style="margin:0">' + h.esc(where) + '</p></div><div class="k-next sec"><div class="row">';
      if (right < items.length) html += '<a class="k-btn k-primary" href="#/word/' + key + '" data-again>Try Again</a>';
      else if (nextG) html += '<a class="k-btn k-primary" href="#/word/' + nextG.key + '">Next: ' + h.esc(gTitle(nextG, h)) + '</a>';
      else if (set.les) html += '<a class="k-btn k-primary" href="#/p/' + set.les + '">Practice This Lesson</a>';
      html += '<a class="k-btn k-secondary" href="#/word">All Word Problems</a>' + (set.les ? '<a class="k-btn k-tertiary" href="#/l/' + set.les + '">Return to Lesson</a>' : '<a class="k-btn k-tertiary" href="#/">All Units</a>') + '</div></div>';
      h.page(html, 'Word Problems');
      var ag = document.querySelector('[data-again]'); if (ag) ag.onclick = function (e) { e.preventDefault(); i = 0; right = 0; show(); };
    }
    show();
  }

  if (!document.getElementById('wp-style')) {
    var css = document.createElement('style'); css.id = 'wp-style';
    css.textContent = '.wp-sw{display:inline-flex;gap:0;margin:0 0 8px;border:2px solid var(--k-line);border-radius:999px;overflow:hidden}' +
      '.wp-sw button{min-height:40px;padding:6px 16px;border:0;background:transparent;color:var(--k-ink);font:inherit;font-weight:800;cursor:pointer}' +
      '.wp-sw button[aria-pressed=true]{background:var(--k-accent);color:var(--k-accent-ink)}' +
      '.wp-pic{border-radius:var(--k-radius);overflow:hidden;background:var(--k-surface2);display:flex;justify-content:center}' +
      '.wp-pic img{display:block;width:100%;height:auto;max-height:420px;object-fit:contain}' +
      '.wp-pic.wp-diag{background:#fff}' +
      '.wp-note{font-size:14px;margin:6px 0 0}' +
      '.wp-pre{margin:10px 0 12px;padding:10px 12px;border-radius:var(--k-radius);background:var(--k-surface2)}' +
      '.wp-in{font:inherit;font-size:20px;padding:10px 12px;border-radius:var(--k-radius-sm);border:2px solid var(--k-line);background:var(--k-surface);color:var(--k-ink);min-height:48px;width:100%;max-width:340px;box-sizing:border-box}' +
      'textarea.wp-in{max-width:100%;font-size:18px}' +
      '.wp-in:focus{outline:3px solid var(--k-accent);outline-offset:1px}';
    document.head.appendChild(css);
  }
  GEO.words = { list: list, run: run, forLesson: forLesson };
  Object.defineProperty(GEO.words, 'count', { get: function () { return vis().length; } });
})();

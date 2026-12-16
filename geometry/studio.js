/* asl.cool/geometry: Proof Studio (2026-12-15). Six short practice stations from Colleen's batch 6: logic, reading a diagram, matching reasons,
   triangle shortcuts, filling in proof reasons, and finding the mistake. Questions: studio-data.js (right choice first, shuffled here).
   app.js passes { on: lesson is open, mine: lesson is in the student's class, course: class key, back }. Best scores stay in this browser. Plain ES5. */
(function () {
  var GEO = window.GEO, KEY = 'aslcool-geometry-studio-v1';
  var ST = [
    { k: 'logic', i: '🔀', n: 'If–Then Statements', s: 'Converse, inverse, contrapositive, and counterexamples. What really follows?' },
    { k: 'assumptions', i: '🔎', n: 'Diagram Detective', s: 'What can you read from a picture, and what needs a mark or a given?' },
    { k: 'reasons', i: '🔑', n: 'Match the Reason', s: 'Pick the definition, postulate, or theorem that backs up the statement.' },
    { k: 'congruence', i: '🔺', n: 'Which Shortcut?', s: 'SSS, SAS, ASA, AAS, HL, or not enough? Then match the parts.' },
    { k: 'proofs', i: '🧱', n: 'Fill In the Reasons', s: 'The statements are written for you. Choose the reason for each one.' },
    { k: 'errors', i: '🩺', n: 'Find the Mistake', s: 'A student made an error. What went wrong, and what is the fix?' }
  ];
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function best(k, p) { var d = load(); if (p != null && !(d[k] >= p)) { d[k] = p; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} } return load()[k]; }
  function pic(d) { return d ? '<img class="st-i" src="img/studio/' + d + '.svg" alt="' + esc(GEO.studioData.alt[d] || '') + '" width="800" height="500">' : ''; }
  function pool(k, o) {
    var all = (k === 'proofs' ? GEO.studioData.proofs : GEO.studioData.cards.filter(function (c) { return c.m === k; })).filter(function (c) { return o.on(c.l); });
    var mine = all.filter(function (c) { return o.mine(c.l); });
    return mine.length ? mine : all;
  }
  function list(el, o) {
    var h = '<h2>🧠 Proof Studio</h2><p class="lead">Short practice for the thinking skills behind proofs. Pick one station. Every answer is explained.</p><div class="ways">';
    ST.forEach(function (s) {
      var n = pool(s.k, o).length, b = best(s.k); if (!n) return;
      h += '<a class="way" href="#/studio/' + s.k + '"><span class="wi" style="font-size:22px" aria-hidden="true">' + s.i + '</span><span><b>' + s.n + '</b><small>' + s.s + '</small><small>' + n + (s.k === 'proofs' ? ' proofs' : ' questions') + (b != null ? ' · Your best: ' + b + '%' : '') + '</small></span></a>';
    });
    el.innerHTML = h + '</div>';
  }
  function station(el, k, o) {
    var s = ST.filter(function (x) { return x.k === k; })[0]; if (!s) return list(el, o);
    var items = shuf(pool(k, o)); if (!items.length) return list(el, o);
    var i = 0, row = 0, right = 0, total = 0, miss = {};
    function top() { return '<h2>' + s.i + ' ' + s.n + '</h2><p class="k-prog" style="margin:0 0 12px">' + (k === 'proofs' ? 'Proof ' : 'Question ') + (i + 1) + ' of ' + items.length + '</p>'; }
    function focus() { var h = el.querySelector('[data-f]'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } if (el.getBoundingClientRect().top < 0) el.scrollIntoView(); }
    function choices(c, w, l, label, next) {      // one question: wrong picks are explained and can be tried again; only the first pick counts
      var ord = shuf(c.map(function (x, n) { return n; })), first = true, box = el.querySelector('[data-ch]');
      box.innerHTML = '<div class="st-ch">' + ord.map(function (n) { return '<button type="button" class="k-btn k-secondary" data-n="' + n + '">' + esc(c[n]) + '</button>'; }).join('') + '</div><div data-fb aria-live="polite"></div>';
      box.onclick = function (e) {
        var b = e.target.closest('[data-n]'); if (!b || b.disabled) return;
        var n = +b.getAttribute('data-n'), fb = box.querySelector('[data-fb]');
        if (first) { total++; if (n === 0) right++; else miss[l] = 1; first = false; }
        if (n) { b.disabled = true; fb.innerHTML = '<div class="k-fb k-no"><p class="k-head">Not that one.</p><p>' + esc(w[n]) + '</p><p>Try another choice.</p></div>'; return; }
        Array.prototype.forEach.call(box.querySelectorAll('[data-n]'), function (x) { x.disabled = true; }); b.classList.add('st-ok');
        fb.innerHTML = '<div class="k-fb k-ok"><p class="k-head">✓ Right!</p><p>' + esc(w[0]) + '</p></div><div class="row"><button type="button" class="k-btn k-primary" data-go>' + label + '</button></div>';
        var g = fb.querySelector('[data-go]'); g.onclick = next; g.focus({ preventScroll: true });
      };
    }
    function adv() { i++; row = 0; if (i < items.length) show(); else end(); }
    function show() {
      var c = items[i], last = i === items.length - 1;
      if (k !== 'proofs') {
        el.innerHTML = top() + '<div class="card st-g' + (c.d ? '' : ' st-no') + '">' + pic(c.d) + '<div><p class="st-q" data-f>' + esc(c.q) + '</p><div data-ch></div></div></div>';
        choices(c.c, c.w, c.l, last ? 'See My Results' : 'Next Question', adv);
      } else {
        var prep = o.course === 'prep', rows = c.r.slice(0, row).map(function (r, n) { return '<tr><td>' + (n + 1) + '. ' + esc(r.s) + '</td><td>' + esc(r.c[0]) + (prep && r.c[0] !== 'Given' ? '<small>' + esc(r.p) + '</small>' : '') + '</td></tr>'; }).join(''), r = c.r[row];
        el.innerHTML = top() + '<div class="card st-g">' + pic(c.d) + '<div><h3 style="margin:0 0 6px">' + esc(c.t) + '</h3><p><b>Given:</b> ' + esc(c.g) + '<br><b>Goal:</b> ' + esc(c.s) + '</p><table class="dt st-t"><tr><th>Statement</th><th>Reason</th></tr>' + rows + '<tr class="st-now"><td>' + (row + 1) + '. ' + esc(r.s) + '</td><td>?</td></tr></table><p class="st-q" data-f>What is the reason for step ' + (row + 1) + '?</p><div data-ch></div></div></div>';
        var lr = row === c.r.length - 1;
        choices(r.c, r.w, c.l, !lr ? 'Next Step' : last ? 'See My Results' : 'Next Proof', function () { if (lr) adv(); else { row++; show(); } });
      }
      focus();
    }
    function end() {
      var p = Math.round(100 * right / total), b = best(k, p), ls = Object.keys(miss).sort();
      el.innerHTML = '<h2>' + s.i + ' ' + s.n + '</h2><div class="card"><h3 data-f>You got ' + right + ' of ' + total + ' right on the first try (' + p + '%).</h3><p>' + (p === b ? 'That is your best so far.' : 'Your best is ' + b + '%.') + '</p>' +
        (ls.length ? '<p><b>Worth another look:</b></p><div class="row">' + ls.map(function (l) { return '<a class="k-btn k-secondary" href="#/l/' + l + '">Lesson ' + l + '</a>'; }).join('') + '</div>' : '<p>No misses. Nice thinking!</p>') +
        '</div><div class="k-next"><div class="row"><button type="button" class="k-btn k-primary" data-again>Practice Again</button><a class="k-btn k-secondary" href="#/studio">All Stations</a></div></div>';
      el.querySelector('[data-again]').onclick = function () { station(el, k, o); }; focus();
    }
    show();
  }
  GEO.studio = { any: function (o) { return ST.some(function (s) { return pool(s.k, o).length; }); }, run: function (el, k, o) { if (k) station(el, k, o); else list(el, o); } };
})();

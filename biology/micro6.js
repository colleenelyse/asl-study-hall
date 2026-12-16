/* Biology Study Lab: Microscope Challenge (Unit 1), graphics batch 06. Simulated microscope views, not real micrographs. */
(function () {
  'use strict';
  var D = window.MICRO6_DATA, st = { tab: 'look', r: {} };
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pic(id, w, o) {
    o = o || {}; var a = D.assets[id], rc = o.rect && a.rect, h = '';
    if (rc) h += '<div aria-hidden="true" style="position:absolute;left:' + rc.x + '%;top:' + rc.y + '%;width:' + rc.width + '%;height:' + rc.height + '%;border:3px solid #fff;outline:3px solid #111;border-radius:6px;box-sizing:border-box"></div>';
    if (o.marks) h += D.markers.map(function (m, i) { return '<span aria-hidden="true" style="position:absolute;left:' + m.xPct + '%;top:' + m.yPct + '%;width:30px;height:30px;margin:-15px 0 0 -15px;border:3px solid #fff;outline:2px solid #111;border-radius:50%;box-sizing:border-box;color:#fff;font:800 12px/24px sans-serif;text-align:center;text-shadow:0 0 3px #000">' + (i + 1) + '</span>'; }).join('');
    return '<div style="position:relative;width:100%;max-width:' + w + 'px;aspect-ratio:1/1;margin:0 auto;border-radius:12px;overflow:hidden;background:#eee"><img src="assets/micro-06/' + a.file + '" alt="' + (o.reveal ? a.alt.replace(/"/g, '&quot;') : 'Simulated microscope view.') + '" style="width:100%;height:100%;object-fit:cover;display:block">' + h + '</div>';
  }
  function render(ctx) {
    var esc = ctx.esc, course = ctx.course();
    var TABS = [['look', 'Look closely'], ['nuc', 'Count the nuclei'], ['div', 'Extra: dividing cells']];
    function shell(body) {
      ctx.setMain(ctx.pageHead('Practice', 'Microscope Challenge', 'Study simulated microscope views of plant cells, animal cells and tissues. They are made-up teaching pictures, not real photos from a microscope, so do not measure sizes from them. Untimed, with feedback after every answer.') +
        '<div class="tabs" role="tablist">' + TABS.map(function (t) { return '<button role="tab" class="' + (st.tab === t[0] ? 'active' : '') + '" aria-selected="' + (st.tab === t[0]) + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body);
      Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { st.tab = b.getAttribute('data-t'); go(); }; });
    }
    function table() {
      var c = D.counts, v = c.series[0].values;
      return '<div class="chart-table"><table><caption class="small muted" style="text-align:left;padding:8px 12px">Made-up tally of ' + c.total + ' cells. It does not come from the pictures.</caption><thead><tr><th scope="col">Stage</th><th scope="col">Cells</th></tr></thead><tbody>' + c.x.map(function (x, i) { return '<tr><td>' + x + '</td><td>' + v[i] + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
    function quiz(key, list, highlight) {
      var r = st.r[key + course];
      if (!r) r = st.r[key + course] = { list: shuffled(list), i: 0, score: 0, missed: [] };
      if (r.i >= r.list.length) {
        shell('<section class="card"><h2>Round finished</h2><div class="statbig">' + r.score + ' / ' + r.list.length + '</div>' + (r.missed.length ? '<p>Review these:</p><ul class="teach">' + r.missed.map(function (m) { return '<li><strong>' + esc(m.a) + '</strong>. ' + esc(m.e) + '</li>'; }).join('') + '</ul>' : '<p>Every answer correct.</p>') + '<button class="primary" id="m-new">New round</button></section>');
        document.getElementById('m-new').onclick = function () { st.r[key + course] = null; go(); }; return;
      }
      var q = r.list[r.i], opts = shuffled(q.choices.map(function (t, i) { return { t: t, id: i }; })), ext = q.course.indexOf('extension') >= 0, a = D.assets[q.asset];
      shell('<section class="card">' + (ext ? '<div class="callout info"><strong>Extra practice.</strong>This may go beyond what is on your final. Check with your teacher.</div>' : '') + '<p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div>' +
        '<figure style="margin:0 0 12px;text-align:center">' + pic(q.asset, 380, { rect: !!q.overlay }) + '<figcaption class="small muted">Simulated microscope view.' + (q.overlay ? ' The white box marks the cell to look at.' : '') + '</figcaption></figure>' + (q.dataset ? table() : '') +
        '<h2>' + esc(q.prompt) + '</h2><div class="quiz-options" role="group">' + opts.map(function (o, k) { return '<button class="option" data-id="' + o.id + '"><span class="letter">' + 'ABCDE'[k] + '</span>' + esc(o.t) + '</button>'; }).join('') + '</div><div id="m-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = +b.getAttribute('data-id') === q.correctIndex, rt = q.choices[q.correctIndex];
          btns.forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-id') === q.correctIndex) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) r.score++; else r.missed.push({ a: rt, e: q.feedback });
          ctx.record({ id: 'micro6-' + q.id, objective: 'cells', difficulty: 'apply' }, ok);
          if (r.i + 1 === r.list.length) ctx.complete('micro6');
          document.getElementById('m-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(rt)) + '</strong>' + esc(q.feedback) + '<p class="small muted">What the picture shows: ' + esc(a.alt) + '</p></div><button class="primary" id="m-next">' + (r.i + 1 === r.list.length ? 'See results' : 'Next question') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          var nb = document.getElementById('m-next'); nb.focus(); nb.onclick = function () { r.i++; go(); };
        };
      });
    }
    function nuc() {
      var r = st.r.nuc || (st.r.nuc = { done: false });
      var vals = shuffled([2, 3, 4, 5]);
      shell('<section class="card"><h2>Count the marked nuclei</h2><p class="small muted">Only the numbered rings are nuclei to count. Some other cells in the field are not marked. Simulated microscope view.</p>' + pic('cheek-epithelium', 420, { marks: true }) +
        '<p style="margin-top:12px">How many nuclei are marked with a ring?</p><div class="quiz-options" role="group">' + vals.map(function (v, k) { return '<button class="option" data-id="' + v + '"><span class="letter">' + 'ABCD'[k] + '</span>' + v + '</button>'; }).join('') + '</div><div id="m-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = +b.getAttribute('data-id') === D.markers.length;
          btns.forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-id') === D.markers.length) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          ctx.record({ id: 'micro6-nuc', objective: 'cells', difficulty: 'apply' }, ok); ctx.complete('micro6nuc');
          document.getElementById('m-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is ' + D.markers.length + '.') + '</strong>Counting is a quantitative observation: it gives a number. Saying the nucleus is a dark blue oval is a qualitative observation. Each cheek cell has one nucleus, and you cannot see the finer parts, such as ribosomes, at this view.</div><button id="m-again">Try again</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect'; document.getElementById('m-again').onclick = nuc;
        };
      });
    }
    function go() {
      if (st.tab === 'nuc') nuc();
      else if (st.tab === 'div') quiz('div', D.questions.filter(function (q) { return q.course.indexOf('extension') >= 0; }));
      else quiz('look', D.questions.filter(function (q) { return q.course.indexOf(course) >= 0 && q.course.indexOf('extension') < 0; }));
    }
    go();
  }
  window.Micro6 = { render: render, _t: { D: D, st: st } };
})();

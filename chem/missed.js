/* asl.cool/chem: My Missed Questions (2026-12-10). Every practice problem with a mistake, a "Show me the answer" or a
   "Show me how" (and every Test Day question with a wrong step) is saved in this browser only (localStorage
   aslcool-chem-missed, see C.missAdd in core.js), as a seed, so the exact same problem can be made again.
   Clearing: right once with no mistakes and no hints on the SAME problem, then right on one LIKE it → it leaves the list. */
(function () {
  'use strict';
  var C = window.Chem;
  var CSS = '<style>.msl{display:grid;gap:10px;margin-top:12px}.msi{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}' +
    '.msi .mt{flex:1 1 260px;min-width:0}.msi .mt b{display:block;font-size:16px}.msi .mt small{display:block;color:var(--muted,#a4aaca);font-size:13.5px;margin-top:2px;overflow-wrap:anywhere}' +
    '.msi .pips{font-size:13px;color:var(--muted,#a4aaca);white-space:nowrap}.msi .pips i{display:inline-block;width:12px;height:12px;border-radius:50%;border:2px solid #86efac;margin-left:3px;vertical-align:-2px}.msi .pips i.on{background:#86efac}' +
    '.mstop{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;align-items:center}.mstop .btn{font-size:16px;padding:12px 16px}.msempty{text-align:center;padding:26px 10px;color:var(--muted,#a4aaca)}.msempty b{display:block;font-size:20px;color:var(--ink,#eef0fa);margin-bottom:6px}' +
    '.msnote{font-size:13.5px;color:var(--muted,#a4aaca);margin-top:10px}.mshead{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:6px}.mshead .tag{font-size:13px;border:1px solid var(--line);border-radius:999px;padding:3px 10px}</style>';
  function ago(t) { var d = Math.round((Date.now() - t) / 86400000); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; }
  function pips(ok) { return '<span class="pips" title="Right ' + ok + ' of 2 times">' + '<i class="' + (ok > 0 ? 'on' : '') + '"></i><i class="' + (ok > 1 ? 'on' : '') + '"></i></span>'; }
  /* 2026-12-11 Teacher Portal: questions from a closed unit stay saved but are skipped while it is closed */
  function openMiss() { return C.missList().filter(function (x) { return C[x.g.k] && (x.u == null || C.unitOpen(x.u)) && !C.qOff(x.q); }); } /* 2026-12-11: questions a teacher hid are left out */
  function list(stage) {
    var l = openMiss();
    var h = CSS + '<div class="card"><div class="levelhead"><a class="back" href="#/">↩ All Units</a><h2>🔁 My Missed Questions</h2><span class="blurb">Every problem you missed, saved so you can try the exact same one again. Get it right with no hints, then get one like it right, and it leaves your list.</span></div>';
    if (!l.length) h += '<div class="msempty"><b>Nothing here yet 🎉</b>When you miss a step in practice or on Test Day, the problem shows up here.</div>';
    else {
      h += '<div class="mstop"><a class="btn primary" href="#/missed/go">🔁 Practice them all (' + l.length + ')</a></div><div class="msl">';
      l.forEach(function (x, i) {
        h += '<div class="msi"><div class="mt"><b>' + C.ico(C.actType(x.id)) + ' ' + C.esc(C.noEmo(x.t)) + (x.u ? ' <span style="font-weight:600;font-size:13px;opacity:.8">· Unit ' + x.u + '</span>' : '') + '</b><small>' + C.esc(x.x || '') + '</small><small>Missed ' + ago(x.at) + (x.from === 'testday' ? ' on Test Day' : '') + '</small></div>' +
          pips(x.ok) + '<a class="btn" href="#/missed/go/' + i + '">' + (x.ok ? 'Try one like it →' : 'Try it again →') + '</a></div>';
      });
      h += '</div><div class="mstop"><button class="btn small" id="msClear">🗑️ Clear my list</button></div>';
    }
    h += '<p class="msnote">🔒 This list is saved only in this browser, on this device. Nothing is sent anywhere.</p></div>';
    stage.innerHTML = h;
    var cb = stage.querySelector('#msClear');
    if (cb) cb.onclick = function () { if (window.confirm('Clear all ' + l.length + ' saved questions? This cannot be undone.')) { C.missSave([]); list(stage); } };
  }
  /* practice: one saved item (index) or the whole list, oldest-first is not needed: newest first, one at a time */
  function practice(stage, idx) {
    var queue = openMiss().map(function (x) { return x.id; });
    if (idx != null && queue[idx]) queue = [queue[idx]];
    if (!queue.length) { location.hash = '#/missed'; return; }
    var qi = 0;
    stage.innerHTML = CSS + '<div class="card"><div class="levelhead"><a class="back" href="#/missed">← My Missed Questions</a><h2>🔁 Try it again</h2><span class="blurb">No hints this time if you can: a clean solve counts toward clearing it.</span></div><div class="mshead"></div><div class="probbox"></div></div>';
    var box = stage.querySelector('.probbox'), head = stage.querySelector('.mshead');
    function find(id) { var l = C.missList(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
    function run() {
      var x = find(queue[qi]);
      if (!x) { qi++; if (qi >= queue.length) return list(stage); return run(); }
      var like = x.ok > 0, p = C.replay(x.g, like);
      if (!p) { qi++; return run(); }
      head.innerHTML = '<span class="tag">' + (qi + 1) + ' of ' + queue.length + '</span><span class="tag">' + C.esc(C.noEmo(x.t)) + '</span><span class="tag">' + (like ? 'One like it' : 'The same problem') + '</span>' + pips(x.ok);
      var clean = true, last = qi === queue.length - 1;
      C.flow(box, p, {
        onMiss: function () { clean = false; },
        nextLabel: last ? 'Back to my list' : 'Next missed question →',
        onDone: function (stars) {
          var l = C.missList(), it = null; l.forEach(function (y) { if (y.id === x.id) it = y; });
          if (!it) return;
          if (clean && stars === 3) {
            it.ok++;
            if (it.ok >= 2) { l = l.filter(function (y) { return y.id !== x.id; }); C.toast('✅ Cleared! You got it right twice.'); }
            else C.toast('✔️ Right! Next time you’ll get one like it. One more and it’s cleared.');
          } else { it.ok = 0; it.at = Date.now(); C.toast('Keep it on the list. Try it again later.'); }
          C.missSave(l);
        },
        onNext: function () { qi++; if (qi >= queue.length) { location.hash = '#/missed'; list(stage); } else { run(); try { stage.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} } }
      });
    }
    run();
  }
  C.pageMissed = function (stage, parts) {
    if (parts[1] === 'go') return practice(stage, parts[2] == null ? null : parseInt(parts[2], 10));
    list(stage);
  };
})();

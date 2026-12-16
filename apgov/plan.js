/* asl.cool/apgov: Study plan to the AP exam (2026-12-16)
   #plan: three phases counted back from the exam (Tuesday, May 4, 2027, morning): Learn (until 10 weeks before), Practice (10 to 3 weeks before), Polish (last 3 weeks).
   The phase you are in is highlighted. Learn has a tick grid, one row per unit (notes, cards, quiz, challenge). Practice is a weekly routine. Polish is a countdown list.
   The phase lengths and the weekly routine are our suggestion, not the College Board's. Ticks are saved on this device (aslcool-apgov-plan). Needs GV.ui (page, on, esc, sayBtn). */
(function () {
  var PK = 'aslcool-apgov-plan', EXAM = new Date(2027, 4, 4);
  var UN = [null, ['📜', 'Foundations of American Democracy'], ['🏛️', 'Interactions Among Branches'], ['🗽', 'Civil Liberties and Civil Rights'], ['🧭', 'Political Ideologies and Beliefs'], ['🗳️', 'Political Participation']];
  function ui() { return GV.ui; }
  function load() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch (e) { return {}; } }
  function put(v) { try { localStorage.setItem(PK, JSON.stringify(v)); } catch (e) {} }
  function daysLeft() { var n = new Date(), a = new Date(n.getFullYear(), n.getMonth(), n.getDate()); return Math.round((EXAM - a) / 864e5); }
  function phase(d) { return d > 70 ? 'learn' : d > 21 ? 'practice' : 'polish'; }
  function fmt(d) { var x = new Date(EXAM.getTime() - d * 864e5); return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][x.getMonth()] + ' ' + x.getDate(); }
  function page() {
    var U = ui(), e = U.esc, S = load(), d = daysLeft(), ph = d < 0 ? 'done' : phase(d);
    var intro = 'This plan counts back from the AP exam on Tuesday, May 4, 2027. It has three phases. Learn the units first, then practice a little every week, then spend the last three weeks polishing. The lengths are our suggestion. Your teacher\u2019s calendar comes first.';
    function box(id, label) { return '<label style="display:inline-flex;gap:6px;align-items:center;margin:2px 10px 2px 0"><input type="checkbox" data-k="' + id + '"' + (S[id] ? ' checked' : '') + ' style="width:20px;height:20px"> <span>' + label + '</span></label>'; }
    function card(id, icon, title, when, body) {
      var on = ph === id;
      return '<div class="card" style="margin:12px 0;' + (on ? 'border:2px solid #f5c537' : '') + '"><h3 style="margin-top:0">' + icon + ' ' + title + (on ? ' <span class="small" style="color:#f5c537">\u2190 you are here</span>' : '') + '</h3><p class="small">' + when + '</p>' + body + '</div>';
    }
    var learn = '<p>Finish each unit once: read the notes, run the flashcards, and take the quick quiz. Then try the AP-level challenge. Tick them off as you go.</p>' +
      [1, 2, 3, 4, 5].map(function (n) {
        return '<div style="margin:8px 0"><b>' + UN[n][0] + ' Unit ' + n + ': ' + e(UN[n][1]) + '</b><div>' +
          box('u' + n + 'n', '<a href="#u/' + n + '">Notes</a>') + (U.on('u' + n + '.cards') ? box('u' + n + 'c', '<a href="#cards/' + n + '">Flashcards</a>') : '') +
          (U.on('u' + n + '.quiz') ? box('u' + n + 'q', '<a href="#quiz/' + n + '">Quick quiz</a>') : '') + (U.on('u' + n + '.hard') ? box('u' + n + 'h', '<a href="#quiz/' + n + '/hard">Challenge</a>') : '') + '</div></div>';
      }).join('') +
      '<p class="small">Also in this phase: ' + [U.on('cases') ? '<a href="#cases">the 14 required cases</a>' : '', U.on('docs') ? '<a href="#docs">the 13 required documents</a>' : ''].filter(Boolean).join(' and ') + '. Learn a few each week.</p>';
    var week = [['daily', 'Daily 10, five days a week', U.on('daily') ? '#daily' : ''], ['skill', 'One practice set on your weakest AP skill', U.on('skills') ? '#skills' : ''], ['write', 'One writing rep or free-response question', U.on('write') ? '#write' : U.on('frq') ? '#frq' : ''],
      ['stim', 'One set of charts, maps, or cartoons', U.on('stim') ? '#stim' : ''], ['review', 'Clear your missed questions', U.on('review') ? '#review' : '']];
    var practice = '<p>A little every week works better than a lot once. Aim for this routine, and tick it off each week (it clears itself on Mondays).</p>' + week.map(function (w) { return '<div>' + box('w:' + w[0], w[2] ? '<a href="' + w[2] + '">' + w[1] + '</a>' : w[1]) + '</div>'; }).join('') +
      '<p class="small">Every other week, take one section of a mock exam' + (U.on('mock') ? ' (<a href="#mock">mock exam</a>)' : '') + ', then go back and fix what you missed.</p>';
    var polish = '<ul>' + [[21, 'Take a full mock exam, both sections.', U.on('mock') ? '#mock' : ''], [14, 'Fix every question you missed. Re-read the cases and documents you mixed up.', U.on('review') ? '#review' : ''], [10, 'Do a second mock exam, or one section timed.', U.on('mock') ? '#mock' : ''], [5, 'Read how the exam works, so nothing is a surprise.', U.on('examday') ? '#examday' : ''], [1, 'The night before: follow the short plan, then rest.', U.on('night') ? '#night' : '']].map(function (x) {
      return '<li>' + box('p' + x[0], '<b>' + fmt(x[0]) + '</b> (' + x[0] + (x[0] === 1 ? ' day' : ' days') + ' before): ' + (x[2] ? '<a href="' + x[2] + '">' + x[1] + '</a>' : x[1])) + '</li>'; }).join('') + '</ul>';
    U.page(['#', 'Home'], '<div class="card setup"><h2>\uD83D\uDDD3\uFE0F Study plan to the AP exam</h2>' +
      (d >= 0 ? '<p class="small" style="margin:0 0 6px"><b>' + d + '</b> day' + (d === 1 ? '' : 's') + ' to go (about ' + Math.ceil(d / 7) + ' weeks).</p>' : '<p class="small">The exam date has passed. Good luck on your scores!</p>') +
      '<p class="lead">' + e(intro) + ' ' + U.sayBtn(intro) + '</p>' +
      card('learn', '\uD83D\uDCD6', 'Phase 1: Learn the units', 'Now until ' + fmt(70) + '.', learn) +
      card('practice', '\u270F\uFE0F', 'Phase 2: Practice every week', fmt(70) + ' to ' + fmt(21) + '.', practice) +
      card('polish', '\u2728', 'Phase 3: Polish', fmt(21) + ' to the exam.', polish) +
      '<div class="actions"><a class="btn" href="#">\u2190 Home</a><button class="btn ghost" id="planreset">Clear my ticks</button></div></div>');
    var mon = (function () { var n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() - ((n.getDay() + 6) % 7)); return m.getFullYear() + '-' + (m.getMonth() + 1) + '-' + m.getDate(); })();
    if (S.week !== mon) { Object.keys(S).forEach(function (k) { if (/^w:/.test(k)) delete S[k]; }); S.week = mon; put(S); }
    Array.prototype.forEach.call(document.querySelectorAll('input[data-k]'), function (b) { b.checked = !!S[b.dataset.k]; b.onchange = function () { if (b.checked) S[b.dataset.k] = 1; else delete S[b.dataset.k]; put(S); }; });
    document.getElementById('planreset').onclick = function () { put({}); page(); };
  }
  GV.plan = { page: page };
})();

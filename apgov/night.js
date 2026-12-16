/* asl.cool/apgov: Night before the exam (2026-12-16)
   #night: an hour-long plan for the evening before a test or the AP exam. Seven short steps that link to tools already on the site, a tick box for each (saved on this device),
   the student's own numbers (mistakes waiting, weakest AP skill, days left), and a "stop and rest" list. No new material, no timers, nothing leaves the device.
   Needs GV.ui from app.js (page, st, on, esc, sayBtn) and, when present, GV.skills (daily.js). Storage key aslcool-apgov-night. */
(function () {
  var NK = 'aslcool-apgov-night';
  function ui() { return GV.ui; }
  function load() { try { return JSON.parse(localStorage.getItem(NK)) || {}; } catch (e) { return {}; } }
  function put(v) { try { localStorage.setItem(NK, JSON.stringify(v)); } catch (e) {} }
  function stamp() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function weakest() {
    var S = GV.skills; if (!S) return null; var best = null, bp = 101;
    S.order.forEach(function (s) { var p = S.pct(s); if (p != null && p < bp) { bp = p; best = s; } });
    return best;
  }
  function steps() {
    var U = ui(), st = U.st(), bank = Object.keys(st.bank || {}).length, w = weakest(), N = GV.skills && w ? GV.skills.names[w] : null, list = [];
    if (U.on('sheet')) list.push({ id: 'sheet', min: 5, icon: '📄', name: 'Read the cheat sheet', href: '#sheet', why: 'Every unit on one page. Read it once, out loud if you can. Do not try to memorize it tonight.' });
    if (U.on('cases')) list.push({ id: 'cases', min: 8, icon: '⚖️', name: 'Say each required case in one line', href: '#cases', why: 'For each of the 14: the facts, the clause or amendment, and what the Court decided. If you can say it in a breath, you know it.' });
    if (U.on('docs')) list.push({ id: 'docs', min: 8, icon: '📜', name: 'Skim the required documents', href: '#docs', why: 'Find the main claim of each of the 13 in one sentence. Look for the pairs that disagree, such as Federalist No. 10 and Brutus No. 1.' });
    if (U.on('review')) list.push({ id: 'review', min: 10, icon: '🔁', name: 'Fix your mistakes', href: '#review', why: bank ? bank + ' question' + (bank === 1 ? '' : 's') + ' you missed ' + (bank === 1 ? 'is' : 'are') + ' waiting. Missed questions are the best use of an hour.' : 'You have no missed questions saved right now. Nice. Skip this one or try the Daily 10 instead.' });
    if (U.on('daily')) list.push({ id: 'daily', min: 10, icon: '📅', name: 'Do today’s Daily 10', href: '#daily', why: 'Ten mixed questions, the way the exam mixes the units.' });
    if (w && U.on('skills')) list.push({ id: 'skill', min: 5, icon: N[0], name: 'Practice your weakest skill: ' + N[1], href: '#skills/' + w, why: N[4] });
    if (U.on('essay')) list.push({ id: 'essay', min: 8, icon: '🗣️', name: 'Plan one argument essay, out loud', href: '#essay', why: 'Pick a claim, name two pieces of evidence, and say your reasoning in two sentences. Do not write the whole essay tonight.' });
    return list;
  }
  function page() {
    var U = ui(), S = load(), t = stamp(), done = S.day === t ? S.done || {} : {}, list = steps(), mins = 0, left = 0;
    list.forEach(function (x) { mins += x.min; if (!done[x.id]) left += x.min; });
    var cd = GV.skills && GV.skills.countdown ? GV.skills.countdown() : '';
    var intro = 'This is a plan for the evening before a test. It takes about ' + mins + ' minutes. Nothing here is new. The goal is to see what you already know, fix a few weak spots, and then stop. A rested brain remembers more than a tired one.';
    var rest = ['Stop studying about an hour before bed.', 'Pack your bag: pencils for the multiple-choice, blue or black pens for the free response, and anything your teacher or AP coordinator told you to bring.', 'Know where you need to be and when. Check the time and room with your teacher or AP coordinator.', 'Eat something, drink water, and sleep. Sleep helps memory.'];
    var facts = 'The exam has two parts. Section I: 55 multiple-choice questions in 80 minutes. Section II: four free-response questions in 100 minutes (a concept application, a quantitative analysis, a SCOTUS comparison, and an argument essay).';
    U.page(['#', 'Home'], '<div class="card setup"><h2>🌙 Night before the exam</h2>' + (cd ? '<p class="small" style="margin:0 0 6px">' + U.esc(cd) + '.</p>' : '') +
      '<p class="lead">' + U.esc(intro) + ' ' + U.sayBtn(intro) + '</p>' +
      '<ol class="nightlist" style="list-style:none;padding:0;margin:10px 0">' + list.map(function (x, i) {
        var on = !!done[x.id];
        return '<li class="card" style="margin:8px 0;display:flex;gap:12px;align-items:flex-start' + (on ? ';opacity:.7' : '') + '"><label style="display:flex;align-items:center;gap:8px;min-width:76px"><input type="checkbox" data-n="' + x.id + '"' + (on ? ' checked' : '') + ' style="width:22px;height:22px" aria-label="Done: ' + U.esc(x.name) + '"><span class="small">' + x.min + ' min</span></label>' +
          '<div style="flex:1"><b>' + (i + 1) + '. ' + x.icon + ' ' + U.esc(x.name) + '</b><div class="small" style="margin:3px 0 6px">' + U.esc(x.why) + '</div><a class="btn' + (on ? '' : ' primary') + '" href="' + x.href + '">Open →</a></div></li>';
      }).join('') + '</ol>' +
      '<p id="nightleft" class="small" role="status"></p>' +
      '<div class="card" style="margin:10px 0"><h3 style="margin-top:0">🛏️ Then stop and rest</h3><ul class="small">' + rest.map(function (r) { return '<li>' + U.esc(r) + '</li>'; }).join('') + '</ul></div>' +
      '<p class="small">' + U.esc(facts) + '</p>' +
      '<div class="actions">' + (U.on('examday') ? '<a class="btn" href="#examday">🧭 How the exam works</a>' : '') + '<a class="btn" href="#">← Home</a><button class="btn ghost" id="nightreset">Clear my ticks</button></div></div>');
    function paint() { var l = 0, c = 0; list.forEach(function (x) { if (done[x.id]) c++; else l += x.min; }); document.getElementById('nightleft').textContent = c === list.length ? 'All done. You are ready. Now stop and rest. 🌙' : c + ' of ' + list.length + ' steps done, about ' + l + ' minutes left.'; }
    Array.prototype.forEach.call(document.querySelectorAll('.nightlist input[type=checkbox]'), function (b) { b.onchange = function () { done[b.dataset.n] = b.checked; put({ day: t, done: done }); paint(); b.closest('li').style.opacity = b.checked ? '.7' : ''; }; });
    document.getElementById('nightreset').onclick = function () { put({}); page(); };
    paint();
  }
  GV.night = { page: page };
})();

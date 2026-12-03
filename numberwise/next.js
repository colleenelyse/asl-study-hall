/* The new layout for ASL Spellbound / ASL Numberwise (2026-12-03, Colleen approved the six mockup screens and four tabs; ROADMAP step 3).
   OFF unless this phone has the test switch: open the app with #next to turn it on, #classic to turn it off (kept in localStorage 'pa-next').
   Loaded BEFORE shell.js: it swaps the tabs (Home, Learn, Play, Progress) that shell.js then draws. The games themselves are unchanged:
   Home, the Play list and the Progress top are drawn here; the game sheet folds its extra settings under "More settings". Nothing is locked (no Plus on asl.cool). */
(function () {
  var H = document.documentElement, P = window.PAPP || {};
  var on = false;
  try {
    /* #next / #classic are read in the page's head (dev/build-phone-apps.py), before the games load */
    on = localStorage.getItem('pa-next') === '1';
  } catch (e) {}
  if (!on) return;
  H.classList.add('pa-next');
  var NUM = /numberwise/i.test(P.name || '');
  P.tabs = [['#/home', '🏠', 'Home'], ['#/games/learn', '📘', 'Learn'], ['#/games/play', '🎮', 'Play'], ['#/progress', '📈', 'Progress']];
  if (!location.hash || location.hash === '#' || location.hash === '#/' || location.hash === '#/games') location.replace('#/home');      // the app opens on Home

  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t === undefined || t === null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var get = function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  var put = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var SPEEDS = ['Beginner', 'Intermediate', 'Advanced', 'Deaf'];
  var GOAL = 20, WORD = NUM ? 'numbers' : 'words';

  /* ---------- the numbers Home and Progress show (all from this phone: the rounds the games already save) ---------- */
  function rounds() {
    var a = sessions(), c = get('fsp.camrounds', []) || [];
    return a.concat((Array.isArray(c) ? c : []).filter(function (s) { return s && (s.kind === 'numbers') === NUM; }));
  }
  /* asl.cool keeps one set of rounds for every practice page: each app counts only its own kind (letters or numbers) */
  var NUMG = /^(ntms|numbers|npick|nquiz|yread|ypick|aread|apick)$/;
  function sessions() { return (get('fsp.sessions', []) || []).filter(function (s) { return s && !s.review && NUMG.test(s.game || '') === NUM; }); }
  var dayOf = function (t) { var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  function streak(all) {
    var days = {}; all.forEach(function (s) { if (s.at) days[dayOf(s.at)] = 1; });
    var d = new Date(), n = 0;
    if (!days[dayOf(d)]) d.setDate(d.getDate() - 1);      // today not played yet: yesterday's streak still counts
    while (days[dayOf(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function today(all) { var t = dayOf(new Date()); return all.filter(function (s) { return s.at && dayOf(s.at) === t; }).reduce(function (a, s) { return a + (+s.n || 0); }, 0); }
  function mixups(all) {
    var m = {}; all.forEach(function (s) { (s.items || []).forEach(function (x) { (x.mix || []).forEach(function (p) { if (p && p.length === 2) { var k = p.split('').sort().join(' / '); m[k] = (m[k] || 0) + 1; } }); }); });
    return Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).slice(0, 4);
  }

  /* ---------- the cards the games page already built (with their pictures) ---------- */
  function card(href) { return $$('#g-groups a.gcard').filter(function (a) { return a.getAttribute('href') === href; })[0] || null; }
  function cardPic(a) { var i = a && a.querySelector('.gi img'); return i ? i.getAttribute('src') : ''; }
  function cardIcon(a) { var g = a && a.querySelector('.gi'); return g && !g.querySelector('img') ? g.textContent : ''; }
  function cardName(a) { var b = a && a.querySelector('b'); return b ? b.textContent : ''; }
  function picHtml(a, cls) { var p = cardPic(a); return '<span class="' + cls + '">' + (p ? '<img src="' + esc(p) + '" alt="">' : '<span aria-hidden="true">' + esc(cardIcon(a) || '🖐️') + '</span>') + '</span>'; }

  /* ---------- start a game with its saved settings (Home's Play, Play again) ---------- */
  var pending = '';
  function startGame(g) {
    var to = '#/setup/' + g;
    if (location.hash === to) { var b = $('#s-go'); if (b && !b.disabled) b.click(); return; }
    pending = g; location.hash = to;
  }
  window.addEventListener('hashchange', function () {
    if (pending && location.hash === '#/setup/' + pending) { pending = ''; setTimeout(function () { var b = $('#s-go'); if (b && !b.disabled) b.click(); }, 0); }
  });

  /* recently played: every card tapped, newest first */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('#g-groups a.gcard'); if (!a) return;
    var h = a.getAttribute('href'), r = (get('pa-recent', []) || []).filter(function (x) { return x !== h; }); r.unshift(h); put('pa-recent', r.slice(0, 8));
  }, true);
  /* Play again: straight into a new round with the same settings */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('#r-again'); if (!a) return;
    var m = /^#\/setup\/(\w+)$/.exec(a.getAttribute('href') || ''); if (!m) return;
    e.preventDefault(); startGame(m[1]);
  }, true);

  /* ---------- Home ---------- */
  function usual(all) {
    var c = {}, last = '';
    all.slice(-30).forEach(function (s) { if (s.game && !s.cam && card('#/setup/' + s.game)) { c[s.game] = (c[s.game] || 0) + 1; last = s.game; } });
    var best = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; })[0];
    return best || last || '';
  }
  function summary(g) {
    var S = (window.FSP && window.FSP.S) || {}, out = [SPEEDS[Math.round((+S.speed || 0) * 3)] || 'Beginner'];
    if (/^(type|pick|fill|ladder)$/.test(g)) { if (+S.limit) out.push(S.limit + ' letters or fewer'); }
    if (/^(type|pick|fill)$/.test(g)) out.push((S.count || 10) + ' words');
    return out.join(' · ');
  }
  function nextLesson() {
    var F = window.FSP || {}, L = (NUM ? F.LESSONS : F.LESSONS_FS) || [], done = get('fs-learned', []) || [];
    for (var i = 0; i < L.length; i++) if (done.indexOf(L[i].id) < 0) return { L: L[i], i: i, n: L.length, done: L.filter(function (x) { return done.indexOf(x.id) >= 0; }).length };
    return null;
  }
  function drawHome() {
    var box = $('#pa-home'); if (!box) return;
    var all = rounds(), st = streak(all), td = today(all), pct = Math.min(100, Math.round(td / GOAL * 100));
    var g = usual(all), first = !g;
    var a = g ? card('#/setup/' + g) : ($('#grp-practice a.gcard') || $('#g-groups a.gcard'));
    var name = cardName(a), sub = g ? summary(g) : 'A good place to start';
    var nl = nextLesson();
    var recent = (get('pa-recent', []) || []).map(card).filter(Boolean).slice(0, 3);
    var linkOn = window.paLinkOn && window.paLinkOn(), signed = linkOn && window.paLink && window.paLink.signedIn(), later = get('pa-link-later', 0);
    box.innerHTML =
      '<h1 class="pa-sr">' + esc(P.name || '') + ' home</h1><div class="pa-hero"><div class="pa-chip"><span class="pa-flame" aria-hidden="true">🔥</span><span><b>' + st + ' day' + (st === 1 ? '' : 's') + '</b><small>streak</small></span></div>' +
      '<div class="pa-chip pa-goal"><span class="pa-row1"><span>Today</span><b>' + Math.min(td, 999) + ' / ' + GOAL + ' ' + WORD + '</b></span><span class="pa-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + GOAL + '" aria-valuenow="' + td + '" aria-label="Today’s goal"><i style="width:' + pct + '%"></i></span></div></div>' +
      (linkOn && !signed && !later ? '<button class="pa-card pa-class" type="button" data-open="sheet"><b>In an ASL class?</b><span>Sign in so your practice counts for your teacher.</span><span class="pa-chev" aria-hidden="true">›</span></button>' : '') +
      (a ? '<div class="pa-card pa-usual">' + '<div class="pa-urow">' + picHtml(a, 'pa-upic') + '<div><div class="pa-kicker">' + (first ? 'Start here' : 'Your usual') + '</div><h2>' + esc(name) + '</h2><p>' + esc(sub) + '</p></div></div>' +
        '<div class="pa-urow2"><button class="pa-play" type="button" data-play="' + esc(g || '') + '" aria-label="Play ' + esc(name) + '"><span aria-hidden="true">▶</span> Play</button>' + (g ? '<a class="pa-change" href="#/setup/' + esc(g) + '" aria-label="Change the settings for ' + esc(name) + '">Change</a>' : '') + '</div></div>' : '') +
      (nl ? '<a class="pa-card pa-next" href="#/learn/' + esc(nl.L.id) + '"><span class="pa-nic" aria-hidden="true">' + esc(nl.L.icon || '📘') + '</span><span><small>' + (nl.done ? 'Pick up where you left off' : 'Your first tutorial') + '</small><b>' + esc(nl.L.name) + ' · ' + (nl.i + 1) + ' of ' + nl.n + '</b></span><span class="pa-chev" aria-hidden="true">›</span></a>' : '') +
      (recent.length ? '<div class="pa-h3row"><h3>Recently played</h3><a href="#/games/play">All games</a></div><div class="pa-recent">' + recent.map(function (c, i) { return '<button type="button" class="pa-mini" data-recent="' + i + '">' + picHtml(c, 'pa-mpic') + '<b>' + esc(cardName(c)) + '</b></button>'; }).join('') + '</div>' : '') +
      '<h3>Your path</h3><div class="pa-path">' + [['learn', 'Learn', '#/games/learn'], ['practice', 'Practice', '#/games/practice'], ['games', 'Games', '#/games/games'], ['check', 'Check yourself', '#/games/check']].map(function (s, i) { return '<a href="' + s[2] + '" class="pa-step s' + (i + 1) + '" aria-label="Step ' + (i + 1) + ': ' + s[1] + '"><span aria-hidden="true">' + (i + 1) + '</span>' + s[1] + '</a>'; }).join('') + '</div>';
    var pb = $('[data-play]', box); if (pb) pb.onclick = function () { if (g) startGame(g); else if (a) a.click(); };
    $$('[data-recent]', box).forEach(function (b) { b.onclick = function () { recent[+b.dataset.recent].click(); }; });
    $$('[data-open="sheet"]', box).forEach(function (b) { b.onclick = function () { var x = $('#pa-gear'); if (x) x.click(); }; });
  }

  /* ---------- Progress: the summary and the settings rows on top; the full tables stay below ---------- */
  function drawProgress() {
    var box = $('#pa-prog'); if (!box) return;
    var all = rounds(), st = streak(all), words = 0, right = 0;
    var sess = sessions(); sess.forEach(function (s) { words += +s.n || 0; right += +s.right || 0; });
    var mx = NUM ? [] : mixups(sess);
    var top = sess.reduce(function (m, s) { return Math.max(m, s.pct >= 80 ? +s.speed || 0 : 0); }, 0);
    var badges = [['1st', 'First round', all.length > 0], ['7', '7-day streak', st >= 7], ['100', '100 ' + WORD, words >= 100], ['4/s', 'Advanced speed', top >= 0.66], ['8/s', 'Deaf speed', top >= 0.99]];
    var link = window.paLinkOn && window.paLinkOn();
    var rows = [
      link ? ['#5DB6F2', 'For my class', 'Sign in to your teacher’s class', 'sheet'] : null,
      ['#F6C24B', 'Proof for my teacher', 'Show what you practiced today', '#/proof'],
      ['#6FCB9F', 'Make my report', 'A page to save or share', '#/report'],
      ['#A884E0', 'Look and the hand', 'Colors, dark mode, text size, skin tone', 'sheet'],
      $('a.gcard[href="#/class"]') ? ['#F2766A', 'Teacher tools', 'Projector Mode, Bingo cards', '#/games/games'] : null,
      ['#5A6185', 'Help and privacy', 'Put the app on your home screen, privacy', 'sheet']
    ].filter(Boolean);
    box.innerHTML =
      '<h1 class="pa-sr">Progress</h1><div class="pa-phead"><div class="pa-stats"><div><b class="y">' + st + '</b><span>day streak</span></div><div><b>' + words + '</b><span>' + WORD + ' read</span></div><div><b class="g">' + (words ? Math.round(right / words * 100) + '%' : '–') + '</b><span>right</span></div></div></div>' +
      (mx.length ? '<div class="pa-card"><h3>Letters you mix up</h3><div class="pa-mix">' + mx.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('') + '</div>' + (card('#/setup/pairs') ? '<a class="pa-soft" href="#/setup/pairs">Practice these</a>' : '') + '</div>' : '') +
      '<div class="pa-card"><h3>Badges</h3><div class="pa-badges" role="list">' + badges.map(function (b, i) { return '<div role="listitem" class="' + (b[2] ? 'got' : '') + '" aria-label="' + esc(b[1]) + (b[2] ? ': earned' : ': not earned yet') + '"><span class="b' + i + '" aria-hidden="true">' + esc(b[0]) + '</span><small aria-hidden="true">' + esc(b[1]) + '</small></div>'; }).join('') + '</div></div>' +
      '<div class="pa-card pa-rows">' + rows.map(function (r) { return (r[3] === 'sheet' ? '<button type="button" data-open="sheet"' : '<a href="' + r[3] + '"') + ' class="pa-rowi"><span class="sw" style="background:' + r[0] + '"></span><span class="tx"><b>' + esc(r[1]) + '</b><small>' + esc(r[2]) + '</small></span><span class="pa-chev" aria-hidden="true">›</span>' + (r[3] === 'sheet' ? '</button>' : '</a>'); }).join('') + '</div>' +
      '<h3 class="pa-detail">All the details</h3>';
    $$('[data-open="sheet"]', box).forEach(function (b) { b.onclick = function () { var x = $('#pa-gear'); if (x) x.click(); }; });
  }

  /* ---------- the game sheet: Speed and Words, then More settings ---------- */
  function foldSetup() {
    var f = $('#s-fields'); if (!f || $('#pa-more')) return;
    var keep = function (el) { return el.id === 's-about' || el.id === 's-pool' || !!el.querySelector('#s-speed, #s-bank, #s-qrange'); };
    var more = document.createElement('details'); more.id = 'pa-more'; more.className = 'field';
    more.innerHTML = '<summary><span><b>More settings</b><small id="pa-moresum"></small></span></summary><div class="pa-morebox"></div>';
    var inner = $('.pa-morebox', more);
    $$(':scope > *', f).forEach(function (el) { if (!keep(el)) inner.appendChild(el); });
    var pool = $('#s-pool'); f.insertBefore(more, pool && pool.parentNode === f ? pool : null);
    var go = $('#s-go'); if (go && !$('#pa-saved')) go.insertAdjacentHTML('afterend', '<p class="pa-saved" id="pa-saved">Your choices are saved for next time.</p>');
  }
  function moreSummary() {
    var s = $('#pa-moresum'); if (!s) return;
    var labs = $$('.pa-morebox > *').filter(function (el) { return !el.hidden && getComputedStyle(el).display !== 'none'; })
      .map(function (el) { var l = el.querySelector('.lab'); return l ? l.textContent.trim() : ''; }).filter(Boolean);
    s.textContent = labs.slice(0, 5).join(' · ') + (labs.length > 5 ? ' …' : '');
    var m = $('#pa-more'); if (m) m.hidden = !labs.length;
  }

  /* ---------- each screen ---------- */
  function onRoute() {
    var h = location.hash, m = /^#\/games\/(practice|games|check)$/.exec(h);
    if (m) { history.replaceState(null, '', '#/games/play'); window.dispatchEvent(new HashChangeEvent('hashchange')); setTimeout(function () { var s = $('#grp-' + m[1]); if (s) s.scrollIntoView({ block: 'start' }); }, 60); return; }      // the old step links land on the Play tab, at that step
    H.classList.toggle('pa-onhome', h === '#/home');
    H.classList.toggle('pa-onplaylist', h === '#/games/play');
    H.classList.toggle('pa-root', /^#\/(home|progress|games\/(learn|play))$/.test(h));      // tab pages have no Back button
    if (h === '#/home') drawHome();
    if (/^#\/progress/.test(h)) drawProgress();
    if (/^#\/(setup|play)\b/.test(h)) setTimeout(moreSummary, 0);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var home = $('section[data-screen="home"]'); if (home && !$('#pa-home')) home.insertAdjacentHTML('afterbegin', '<div id="pa-home"></div>');
    var prog = $('section[data-screen="progress"] .card'); if (prog && !$('#pa-prog')) prog.insertAdjacentHTML('beforebegin', '<div id="pa-prog"></div>');
    var games = $('section[data-screen="games"]');
    if (games && !$('#pa-switch')) {
      games.insertAdjacentHTML('afterbegin', '<div class="pa-playhead"><h1>Play</h1><div class="pa-switch" id="pa-switch" role="group" aria-label="How you play"><button type="button" data-m="read">Read the hand</button><button type="button" data-m="cam">Sign to the camera</button></div></div>');
      var mode = get('pa-mode', 'read'), paint = function () { H.classList.toggle('pa-cam', mode === 'cam'); $$('#pa-switch button').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); b.setAttribute('aria-pressed', b.dataset.m === mode); }); };
      $('#pa-switch').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; mode = b.dataset.m; put('pa-mode', mode); paint(); };
      paint();
      if (document.body.classList.contains('nocam')) $('#pa-switch').hidden = true;
    }
    foldSetup();
    var brand = $('header.top .brand'); if (brand) brand.setAttribute('href', '#/home');      // the app's name goes Home
    /* the phone's own dark mode, until a color is chosen in Settings (look.js keeps the choice in simulatorColors) */
    var dm = window.matchMedia && matchMedia('(prefers-color-scheme: dark)'), follow = function () {
      var saved = null; try { saved = localStorage.getItem('simulatorColors'); } catch (e) {}
      if (saved) return;
      document.body.classList.toggle('dark', !!(dm && dm.matches)); var sel = $('#lookColors'); if (sel) sel.value = dm && dm.matches ? 'dark' : 'light';
    };
    follow(); if (dm && dm.addEventListener) dm.addEventListener('change', follow);
    window.addEventListener('hashchange', onRoute); window.addEventListener('pa-link', function () { if (location.hash === '#/home') drawHome(); });
    onRoute();
  });
})();

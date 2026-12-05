// Typecast: the backstage scene's moving parts (Colleen's page design, 2026-12-04).
// Broadway Through the Years: the window onto West 45th Street shows one musical a day from the history of the
// Gerald Schoenfeld (the Plymouth before 2005), the Music Box and the Imperial. It changes by date, apart from the daily puzzle.
// The road-case stencils and the two marquees across the street rotate on their own, too.
// Data: game/marquee.js (window.TC_MARQUEE, made by gen/build-marquee.js). Picture: p.art (her images only), else our own card.
// Lights: Backstage.lights('warm' | 'dim' | 'off' | 'bows').
(function () {
  var HAVE = [];      // 2026-12-05: scene.js builds the backstage now and loads only the pictures it uses      // add a layer's name here when her picture for it is saved in typecast/backstage/
  // her layer pictures (typecast/backstage/): each one that exists replaces the drawn version (backstage.css, body.has-<name>)
  [['wall', '01-backstage-wall.webp'], ['floor', '02-floor.webp'], ['street', '03-street.webp'], ['frame', '05-window-frame.webp'],
   ['curtain-left', '06-curtain-left.webp'], ['curtain-right', '07-curtain-right.webp'], ['curtain-top', '08-curtain-top.webp'],
   ['light', '09-light.webp'], ['beam', '10-beam.webp'], ['case-1', '11-road-case-1.webp'], ['case-2', '11-road-case-2.webp'],
   ['script', '12-script.webp'], ['headset', '13-headset.webp'], ['cables', '14-cables.png']].forEach(function (a) {
    if (HAVE.indexOf(a[0]) < 0) return;      // only the pictures she has sent (no missing-file requests)
    var im = new Image(); im.onload = function () { document.body.classList.add('has-' + a[0]); }; im.src = 'backstage/' + a[1]; });
  var L = (window.TC_MARQUEE || []).filter(function (p) { return p && p.title; });
  var body = document.body;
  var lightMode = 'warm';
  function lights(mode) { body.classList.remove('lights-warm', 'lights-dim', 'lights-off', 'lights-bows'); body.classList.add('lights-' + mode); }
  window.Backstage = { lights: function (m) { lightMode = m; lights(m); } };
  window.Backstage.dim = function (on) { lights(on ? 'dim' : lightMode); };      // Tonight on 45th Street cards dim the stage while open
  if (!L.length) { var w0 = document.getElementById('bsWindow'); if (w0) w0.hidden = true; return; }

  var FULL = { Schoenfeld: 'Gerald Schoenfeld Theatre', 'Music Box': 'Music Box Theatre', Imperial: 'Imperial Theatre', Jacobs: 'Bernard B. Jacobs Theatre' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function dayNum(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
  var today = dayNum(new Date()), START = dayNum(new Date(2026, 11, 4));   // day one shows the first entry: A Chorus Line (2006)

  // a fixed shuffle (same for everyone), first entry kept first, so neighbors in the list don't follow each other
  function shuffled(n, seed) { var a = [], i, j, t, s = seed;
    for (i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 1; i--) { s = (s * 1103515245 + 12345) % 2147483648; j = 1 + (s % i); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a; }
  function pick(list, seed, offset) { if (!list.length) return null; var o = shuffled(list.length, seed), n = today - START + (offset || 0);
    return list[o[((n % list.length) + list.length) % list.length]]; }

  // Colleen 2026-12-05: the billboard across the street shows HER poster art (typecast/marquee/<id>.webp), one show a day in turn,
  // only from the theatres across the street (the Schoenfeld and the Jacobs). Before she has any, the show painted there: Come From Away.
  var ACROSS = L.filter(function (p) { return p.art && (p.theatre === 'Schoenfeld' || p.theatre === 'Jacobs'); });
  var feat = ACROSS.length ? pick(ACROSS, 4517) : (L.filter(function (p) { return p.id === 'come-from-away-2017-schoenfeld'; })[0] || pick(L, 4517));
  var wantP = (location.search.match(/[?&]poster=([\w-]+)/) || [])[1];      // ?poster=<id> shows one poster (for checking her art)
  if (wantP) feat = L.filter(function (p) { return p.id === wantP; })[0] || feat;
  window.Backstage.feature = feat;
  // Colleen 2026-12-05: the show playing INSIDE our theatre (her list of Music Box and Imperial productions), typed on the stage
  // manager's script; picked to match the years of the show across the street (most overlap, else the nearest in time)
  var OURS = ['side-by-side-by-sondheim-1977-music-box', 'pippin-2013-music-box', 'dear-evan-hansen-2016-music-box',
    'annie-get-your-gun-1946-imperial', 'gypsy-1959-imperial', 'oliver-1963-imperial', 'fiddler-on-the-roof-1964-imperial', 'cabaret-1966-imperial',
    'pippin-1972-imperial', 'dreamgirls-1981-imperial', 'cabaret-1987-imperial', 'chess-1988-imperial', 'les-miserables-1987-imperial',
    'les-miserables-2014-imperial', 'natasha-pierre-and-the-great-comet-of-1812-2016-imperial', 'chess-2025-imperial',
    'they-re-playing-our-song-1979-imperial', 'the-boy-from-oz-2003-imperial',      // added with her wordmarks batch 7
    'shuffle-along-or-the-making-of-the-musical-sensation-of-1921-and-all-that-followed-2016-music-box', 'bob-fosse-s-dancin-2023-music-box',
    'suffs-2024-music-box', 'billy-elliot-the-musical-2008-imperial', 'ain-t-too-proud-2019-imperial', 'bad-cinderella-2023-imperial',
    'water-for-elephants-2024-imperial'];      // batch 8
  function span(p) { var a = Date.parse(p.from || (p.year + '-06-01')), b = p.to ? Date.parse(p.to) : (new Date().getFullYear() - p.year > 3 ? a + 2 * 365 * 864e5 : Date.now()); return [a, Math.max(a, b)]; }      // no closing date: still running only if it opened recently
  // every inside show running at the same time as the billboard's show takes turns by day; if none overlaps, the nearest in time
  var inside = null, bestScore = -Infinity, fs = span(feat), same = [];
  OURS.forEach(function (id) { var p = L.filter(function (q) { return q.id === id; })[0]; if (!p || p === feat) return;
    var ps = span(p), ov = Math.min(fs[1], ps[1]) - Math.max(fs[0], ps[0]);      // overlap in ms (negative = the gap between them)
    if (ov > 0) same.push(p);
    if (ov > bestScore) { bestScore = ov; inside = p; } });
  if (same.length > 1) inside = same[((today % same.length) + same.length) % same.length];
  var wantI = (location.search.match(/[?&]inside=([\w-]+)/) || [])[1];      // ?inside=<id> shows one inside show (for checking her wordmarks)
  if (wantI) inside = L.filter(function (q) { return q.id === wantI; })[0] || inside;
  // Colleen 2026-12-05 (her Typecast_Wordmarks_Batch_05): the inside show's own wordmark, printed on the road case under the script
  var WORDMARKS = ['les-miserables-2014-imperial', 'chess-2025-imperial', 'dear-evan-hansen-2016-music-box',
    'natasha-pierre-and-the-great-comet-of-1812-2016-imperial', 'pippin-2013-music-box',
    'annie-get-your-gun-1946-imperial', 'gypsy-1959-imperial', 'oliver-1963-imperial', 'fiddler-on-the-roof-1964-imperial',      // her batch 6
    'side-by-side-by-sondheim-1977-music-box', 'dreamgirls-1981-imperial',
    'pippin-1972-imperial', 'chess-1988-imperial', 'the-boy-from-oz-2003-imperial', 'cabaret-1987-imperial',      // her batch 7
    'les-miserables-1987-imperial', 'cabaret-1966-imperial', 'they-re-playing-our-song-1979-imperial',
    'shuffle-along-or-the-making-of-the-musical-sensation-of-1921-and-all-that-followed-2016-music-box', 'bob-fosse-s-dancin-2023-music-box',
    'suffs-2024-music-box', 'billy-elliot-the-musical-2008-imperial', 'ain-t-too-proud-2019-imperial', 'bad-cinderella-2023-imperial',
    'water-for-elephants-2024-imperial'];      // her batch 8
  // Sprint 1 test scenes (her five dates): ?scene45=1..5. Her scene selector at asl.cool/colleen/typecast-scenes opens these.
  var TS = window.TC_TEST_SCENES || [], tn = +((location.search.match(/[?&]scene45=(\d)/) || [])[1] || 0), jac = null;
  var byId = function (id) { return L.filter(function (q) { return q.id === id; })[0] || null; };
  if (tn && TS[tn - 1]) { var sc0 = TS[tn - 1]; feat = byId(sc0.schoenfeld) || feat; jac = byId(sc0.jacobs); inside = byId(sc0.inside) || inside;
    window.Backstage.feature = feat; window.Backstage.sceneDate = sc0.date; window.Backstage.sceneN = tn; }
  // Colleen 2026-12-05 (her finalized preferences): a different approved scene on every full reload or fresh launch, the SAME scene
  // while she moves around the game (More puzzles, Find your level, a puzzle: those are page loads too, so the scene is kept for
  // this tab in sessionStorage; only a reload or a new tab picks again). Never the last scene twice in a row; every production
  // about equally often (TC_SCENE.pick). Her on/off choices come from asl.cool (her scene manager), saved on the device for the next load.
  var CS = window.TC_SCENE, PIDS = window.TC_PIDS || [], SC = (window.TC_SCENES || []).map(function (a) {
    return { i: PIDS[a[0]], s: PIDS[a[1]], j: PIDS[a[2]], tier: a[3], gap: a[4], from: a[5] || null, to: a[6] || null }; });
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  var MINE = ls('typecast-scene-status') || {};      // { status: { id: 'on'|'off' }, custom: [ { i, s, j, tier, gap, from, to } ] }
  (MINE.custom || []).forEach(function (c) { if (c && c.i && c.s && c.j) SC.push(c); });
  SC.forEach(function (x) { x.id = CS ? CS.id(x.i, x.s, x.j) : x.i + '|' + x.s + '|' + x.j; });
  try { fetch('/typecast/scenes.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j && j.status) ls('typecast-scene-status', j); }).catch(function () {}); } catch (e) {}
  var wantS = decodeURIComponent((location.search.match(/[?&]scene=([^&]+)/) || [])[1] || '');      // ?scene=<id>: her scene manager's preview (any scene)
  var live = CS ? SC.filter(function (x) { return CS.enabled(x, MINE.status); }) : [];
  window.Backstage.scenes = live;      // the archive's list of approved scenes
  if (!tn && !wantP && !wantI && CS && SC.length) {
    var navType = ''; try { navType = (performance.getEntriesByType('navigation')[0] || {}).type || ''; } catch (e) {}
    var kept = null; try { kept = sessionStorage.getItem('typecast-scene'); } catch (e) {}
    var sc = wantS ? SC.filter(function (x) { return x.id === wantS; })[0] || (function (a) { return a.length === 3 ? { id: wantS, i: a[0], s: a[1], j: a[2], tier: 5 } : null; })(wantS.split('|')) : null;
    if (!sc && kept && navType !== 'reload') sc = live.filter(function (x) { return x.id === kept; })[0];
    if (!sc) { sc = CS.pick(live, ls('typecast-scene-last')); if (sc) { ls('typecast-scene-last', sc.id); try { sessionStorage.setItem('typecast-scene', sc.id); } catch (e) {} } }
    if (sc && byId(sc.i) && byId(sc.s) && byId(sc.j)) { inside = byId(sc.i); feat = byId(sc.s); jac = byId(sc.j);
      window.Backstage.feature = feat; window.Backstage.scene = sc; }
  }
  window.Backstage.jacobs = jac;
  // her art for each production comes from the asset manifest (assets.js, built by gen/build-scenes.js); the lists below are the fallback
  var AS = window.TC_ASSETS && inside && window.TC_ASSETS[inside.id];
  if (AS) { if (AS.wordmark) inside.wordmark = AS.wordmark; if (AS.title_page) { inside.binder = AS.title_page; if (AS.title_page_aged) inside.binderAged = true; } }
  else if (inside && WORDMARKS.indexOf(inside.id) >= 0) inside.wordmark = 'wordmarks/' + inside.id + '.webp';
  // Colleen 2026-12-05 (her Typecast_Binder_Pages_Batch_09): the prompt book's title page for the inside show, laid on the open script
  var BINDER = ['chess-2025-imperial', 'dear-evan-hansen-2016-music-box', 'natasha-pierre-and-the-great-comet-of-1812-2016-imperial',
    'les-miserables-2014-imperial', 'pippin-2013-music-box', 'side-by-side-by-sondheim-1977-music-box',
    'annie-get-your-gun-1946-imperial', 'cabaret-1966-imperial', 'dreamgirls-1981-imperial', 'fiddler-on-the-roof-1964-imperial',      // her batch 10
    'gypsy-1959-imperial', 'oliver-1963-imperial',
    'les-miserables-1987-imperial', 'chess-1988-imperial', 'cabaret-1987-imperial', 'pippin-1972-imperial',      // her batch 11
    'the-boy-from-oz-2003-imperial', 'they-re-playing-our-song-1979-imperial',
    'shuffle-along-or-the-making-of-the-musical-sensation-of-1921-and-all-that-followed-2016-music-box', 'suffs-2024-music-box',      // her batch 12
    'bad-cinderella-2023-imperial', 'ain-t-too-proud-2019-imperial', 'water-for-elephants-2024-imperial', 'billy-elliot-the-musical-2008-imperial',
    'bob-fosse-s-dancin-2023-music-box'];
  if (!AS && inside && BINDER.indexOf(inside.id) >= 0) { inside.binder = 'binder/' + inside.id + '.webp'; if (BINDER.indexOf(inside.id) >= 6) inside.binderAged = true; }      // batch 10+ pages are already cream paper: lighter tint
  window.Backstage.inside = inside;      // scene.js puts it on the red marquee out the window
  var at = function (th) { return L.filter(function (p) { return p.theatre === th; }); };
  var mb = feat.theatre === 'Music Box' ? feat : pick(at('Music Box'), 991, 3);
  var imp = feat.theatre === 'Imperial' ? feat : pick(at('Imperial'), 1777, 5);
  var others = L.filter(function (p) { return p !== feat; });
  var case1 = pick(others, 2203, 11), case2 = pick(others.filter(function (p) { return p !== case1; }), 3301, 17);

  function theatreName(p) { var now = FULL[p.theatre] || p.theatre;
    return p.theatre_then && p.theatre_then !== now ? p.theatre_then + ' (now the ' + now + ')' : now; }
  function fmt(iso) { if (!iso) return ''; var m = String(iso).match(/^(\d{4})(?:-(\d\d))?(?:-(\d\d))?/); if (!m) return iso;
    var M = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
    return (m[2] ? M[+m[2] - 1] + ' ' : '') + (m[3] ? +m[3] + ', ' : '') + m[1]; }
  function dates(p) { return fmt(p.from) + (p.to ? ' – ' + fmt(p.to) : p.from ? ' – still running' : ''); }
  // the card: her picture if she has one for this production; otherwise our own card in the production's colors (never a real logo)
  function card(p, big) {
    var bg = p.bg || '#1d1a22', ink = p.ink || '#f5eee2';
    if (p.art) return { style: '', html: '<img src="' + esc(p.art) + '" alt="' + (big ? esc('Window card for ' + p.title + ' (' + p.year + ')') : '') + '">' };
    // Colleen 2026-12-05 ("the blue poster is weird"): one look for every production, a cream playbill-style card, never a random color
    return { style: '', html: '<i>Now playing in our window</i><b>' + esc(p.title) + '</b>' + (big ? '' : '<small>' + esc(p.year) + '</small>') };
  }

  var wc = document.getElementById('bsCard'), c = card(feat);
  if (wc) { wc.setAttribute('style', c.style); wc.innerHTML = c.html; }
  var set = function (id, t) { var e = document.getElementById(id); if (e) e.textContent = t || ''; };
  set('bsMb', mb && mb.title); set('bsImp', imp && imp.title);
  // 2026-12-05 her original window (Booth, Schoenfeld, Jacobs across the street): the Schoenfeld's marquee shows one of ITS musicals
  var sf = pick(at('Schoenfeld').filter(function (p) { return p !== feat; }), 2609, 7);   // never the same show as the card in our window set('bsSf', sf && sf.title);
  // Colleen 2026-12-05: no show titles on the road cases; real stage-crew stencils (from her first layer sheet)
  set('bsCase1', 'Props'); set('bsCase1s', 'Stage right'); set('bsCase2', 'LX-014'); set('bsCase2s', '26\u00b0 / 36\u00b0');

  var chip = document.getElementById('bsChip');
  if (chip) { var cc = card(feat);
    chip.innerHTML = '<span class="mini" style="' + cc.style + '">' + (feat.art ? cc.html : '') + '</span><span><b>Tonight on 45th Street</b> · ' + esc(feat.title) + '</span>'; }

  var dlg = document.getElementById('bsAbout');
  // Colleen 2026-12-05: the script's title page (and the wordmark on the road case) opens a card for the show playing INSIDE our theatre
  function openInside() {
    var p = inside, pic = p.binder || p.wordmark;
    dlg.innerHTML = '<div class="in">' +
      '<h2 id="bsAboutH">Playing in our theatre</h2>' +
      '<p>The stage manager’s script on the road case is the prompt book for the show playing inside our theatre, the ' + esc(FULL[p.theatre] || p.theatre) + '. It changes with the scene.</p>' +
      '<div class="feat"><div class="card"' + (p.binder ? '' : ' style="background:#1d1a22"') + '>' + (pic ? '<img src="' + esc(pic) + '" alt="" style="object-fit:contain">' : '<b>' + esc(p.title) + '</b>') + '</div><div><div class="t">' + esc(p.title) + '</div><dl>' +
        '<dt>Theatre</dt><dd>' + esc(theatreName(p)) + '</dd>' +
        '<dt>Production</dt><dd>' + (p.kind === 'revival' ? 'Broadway revival' : 'Original Broadway production') + '</dd>' +
        '<dt>Opened on Broadway</dt><dd>' + esc(p.year) + '</dd>' +
        '<dt>Here</dt><dd>' + esc(dates(p)) + '</dd></dl></div></div>' +
      (p.ibdb ? '<p><a href="' + esc(p.ibdb) + '" target="_blank" rel="noopener">This production on IBDB (Internet Broadway Database) ↗</a></p>' : '') +
      '<p class="fine">' + (pic ? 'Title page and road-case lettering: our own artwork, not the show’s.' : '') + '</p>' +
      '<button type="button" class="btn close">Close</button></div>';
    dlg.querySelector('.close').onclick = function () { dlg.close(); };
    lights('dim');
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  // the blade signs across the street link to each theatre's page on IBDB
  window.Backstage.venue = { Schoenfeld: 'https://www.ibdb.com/theatre/gerald-schoenfeld-theatre-1327', Jacobs: 'https://www.ibdb.com/theatre/bernard-b-jacobs-theatre-1346' };
  window.Backstage.showPoster = function () { if (dlg) open(); };
  window.Backstage.showInside = function () { if (dlg && inside) openInside(); };
  function open() {
    var cb = card(feat, true);
    dlg.innerHTML = '<div class="in">' +
      '<h2 id="bsAboutH">Broadway Through the Years</h2>' +
      '<p>Our backstage is a made-up corner of the ' + esc(inside ? FULL[inside.theatre] || inside.theatre : 'Music Box Theatre') + ' on West 45th Street. Out the window, across the street, are the Gerald Schoenfeld and the Jacobs. Each visit shows a different scene from their history.</p>' +
      '<div class="feat"><div class="card" style="' + cb.style + '">' + cb.html + '</div><div><div class="t">' + esc(feat.title) + '</div><dl>' +
        '<dt>Theatre</dt><dd>' + esc(theatreName(feat)) + '</dd>' +
        '<dt>Production</dt><dd>' + (feat.kind === 'revival' ? 'Broadway revival' : 'Original Broadway production') + '</dd>' +
        '<dt>Opened on Broadway</dt><dd>' + esc(feat.year) + '</dd>' +
        '<dt>Here</dt><dd>' + esc(dates(feat)) + '</dd></dl></div></div>' +
      (feat.ibdb ? '<p><a href="' + esc(feat.ibdb) + '" target="_blank" rel="noopener">This production on IBDB (Internet Broadway Database) ↗</a></p>' : '') +
      (inside ? '<p>Inside our theatre, the stage manager’s script on the road case is for <i>' + esc(inside.title) + '</i> (' + esc(theatreName(inside)) + ', ' + esc(dates(inside)) + ').</p>' : '') +
      '<p class="fine">' + (feat.art ? 'Poster: our own artwork for this production.' : 'Window card: our own design, not the show’s artwork.') + '</p>' +
      '<button type="button" class="btn close">Close</button></div>';
    dlg.querySelector('.close').onclick = function () { dlg.close(); };
    lights('dim');
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  if (dlg) {
    dlg.addEventListener('close', function () { lights(lightMode); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });   // click outside the box
  }
  // Colleen 2026-12-05: the window and the chip open Tonight on 45th Street (street45.js); the old box only if that file is missing
  [document.getElementById('bsWindow'), chip].forEach(function (b) { if (b) b.addEventListener('click', function () { if (window.Street45) window.Street45.overview(); else open(); }); });

  // her wall's fly ropes hang IN FRONT of the window (typecast/backstage/01b-ropes-front.webp, cut from the wall picture): clipped to the window's box
  var ropes = document.getElementById('bsRopes'), win = document.getElementById('bsWindow');
  function clipRopes() { if (!ropes || !win) return; var r = win.getBoundingClientRect();
    if (!r.width || getComputedStyle(win).display === 'none') { ropes.style.display = 'none'; return; }
    ropes.style.display = ''; ropes.style.clipPath = 'inset(' + r.top + 'px ' + (innerWidth - r.right) + 'px ' + (innerHeight - r.bottom) + 'px ' + r.left + 'px)'; }
  // 2026-12-05 her sheet: the right curtain's velvet covers the window's right edge (a copy of the leg, shown only over the window)
  var cf = document.getElementById('bsCurtainFront');
  function clipFront() { if (!cf || !win) return; var r = win.getBoundingClientRect(), c = cf.getBoundingClientRect();
    if (!r.width || !c.width) return; var x = Math.max(0, r.right - 44 - c.left);
    cf.style.clipPath = 'inset(' + Math.max(0, r.top - 14) + 'px 0 ' + Math.max(0, innerHeight - r.bottom - 6) + 'px ' + x + 'px)'; }
  function clipBoth() { clipRopes(); clipFront(); }
  clipBoth(); addEventListener('resize', clipBoth); setTimeout(clipBoth, 400);

  // bows: when a game ends, the lights come up for a moment
  var app = document.getElementById('app');
  if (app && window.MutationObserver) {
    var shown = false;
    new MutationObserver(function () { var end = !!app.querySelector('.end');
      if (end && !shown) { lights('bows'); setTimeout(function () { lights(lightMode); }, 2600); }
      shown = end; }).observe(app, { childList: true, subtree: true });
  }
})();

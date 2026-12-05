// Typecast: the backstage scene's moving parts (Colleen's page design, 2026-12-04).
// Broadway Through the Years: the window onto West 45th Street shows one musical a day from the history of the
// Gerald Schoenfeld (the Plymouth before 2005), the Music Box and the Imperial. It changes by date, apart from the daily puzzle.
// The road-case stencils and the two marquees across the street rotate on their own, too.
// Data: game/marquee.js (window.TC_MARQUEE, made by gen/build-marquee.js). Picture: p.art (her images only), else our own card.
// Lights: Backstage.lights('warm' | 'dim' | 'off' | 'bows').
(function () {
  var HAVE = ['wall', 'street', 'frame', 'curtain-left', 'curtain-right', 'curtain-top', 'light', 'beam', 'case-1', 'case-2', 'script', 'headset'];      // add a layer's name here when her picture for it is saved in typecast/backstage/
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
  if (!L.length) { var w0 = document.getElementById('bsWindow'); if (w0) w0.hidden = true; return; }

  var FULL = { Schoenfeld: 'Gerald Schoenfeld Theatre', 'Music Box': 'Music Box Theatre', Imperial: 'Imperial Theatre' };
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

  var feat = pick(L, 4517);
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
    chip.innerHTML = '<span class="mini" style="' + cc.style + '">' + (feat.art ? cc.html : '') + '</span><span><b>Broadway Through the Years</b> · ' + esc(feat.title) + '</span>'; }

  var dlg = document.getElementById('bsAbout');
  function open() {
    var cb = card(feat, true);
    dlg.innerHTML = '<div class="in">' +
      '<h2 id="bsAboutH">Broadway Through the Years</h2>' +
      '<p>Our backstage is a made-up corner of the Music Box Theatre on West 45th Street. Out the window, across the street, are the Booth, the Gerald Schoenfeld and the Jacobs. The Schoenfeld’s marquee shows a musical from its history, and every day a different musical from the history of the Schoenfeld, the Music Box and the Imperial hangs in our window. They didn’t all play at the same time: the window celebrates the street’s history, not one night.</p>' +
      '<div class="feat"><div class="card" style="' + cb.style + '">' + cb.html + '</div><div><div class="t">' + esc(feat.title) + '</div><dl>' +
        '<dt>Theatre</dt><dd>' + esc(theatreName(feat)) + '</dd>' +
        '<dt>Production</dt><dd>' + (feat.kind === 'revival' ? 'Broadway revival' : 'Original Broadway production') + '</dd>' +
        '<dt>Opened on Broadway</dt><dd>' + esc(feat.year) + '</dd>' +
        '<dt>Here</dt><dd>' + esc(dates(feat)) + '</dd></dl></div></div>' +
      (feat.ibdb ? '<p><a href="' + esc(feat.ibdb) + '" target="_blank" rel="noopener">This production on IBDB (Internet Broadway Database) ↗</a></p>' : '') +
      '<p class="fine">' + (feat.art ? 'Window card from the production.' : 'Window card: our own design, not the show’s artwork.') + ' A new musical goes up in the window every day.</p>' +
      '<button type="button" class="btn close">Close</button></div>';
    dlg.querySelector('.close').onclick = function () { dlg.close(); };
    lights('dim');
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  if (dlg) {
    dlg.addEventListener('close', function () { lights(lightMode); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });   // click outside the box
  }
  [document.getElementById('bsWindow'), chip].forEach(function (b) { if (b) b.addEventListener('click', open); });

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

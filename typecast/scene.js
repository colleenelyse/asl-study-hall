// Typecast backstage (2026-12-05, her favorite picture): ONE painted picture of the whole set is the stage
// (backstage/plate.webp, 1536 x 1024, from art/from-colleen/typecast-favorite-backstage.png). The live game sits exactly
// where the picture's own board is painted, so the marquee, curtain, light, cases, window and script stay as she likes them.
// Nothing is stretched: one scale for the whole picture. Phones and tall tablets: the marquee becomes the header.
// ?scene=debug outlines the game's box and the window; ?scene=only shows the picture without the game.
(function () {
  var W = 1536, H = 1024;
  // where things are painted in the picture (picture pixels, measured from her file)
  var BOARD = { x0: 296, y0: 342, x1: 1098, y1: 962 };    // painted board + its buttons: the live game covers this
  var WIN = { x0: 1180, y0: 30, x1: 1505, y1: 615 };       // the window: opens Broadway Through the Years
  // Colleen 2026-12-05: the marquee centered over the board, with her tagline. The sign is cut out of the picture itself and moved
  // SHIFT picture pixels left (its middle was about 43 px right of the board's middle); a strip of the wall beside it covers
  // where its right end used to be; the painted tagline is covered by a cream letter board with "There's a musical for that!"
  var SHIFT = 43;
  var MQ = { x0: 330 - SHIFT, y0: 8, x1: 1125 - SHIFT, y1: 340 };   // the TYPECAST marquee sign after the move (phone header)

  var q = location.search, body = document.body;
  if (/[?&]scene=debug\b/.test(q)) body.classList.add('scene-debug');
  if (/[?&]scene=only\b/.test(q)) body.classList.add('scene-only');

  var scene = document.getElementById('scene');
  if (!scene) return;
  // covers where the sign's right end used to be with the wall above it: the wall there is vertical pipes and seams, so a band of
  // its top rows (0-28, above the horizontal pipe) repeated downward lines up with the pipes around it
  function patch(x, y, w, h) {
    var out = '<div class="pl-patch" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px">';
    for (var t = 0; t < h; t += 28) out += '<i style="top:' + t + 'px;background-position:-' + x + 'px 0"></i>';
    return out + '</div>';
  }
  // CSS transform that lays a w x h box onto four picture points (a flat page seen in perspective)
  function quad(w, h, P) {
    var x0 = P[0][0], y0 = P[0][1], x1 = P[1][0], y1 = P[1][1], x2 = P[2][0], y2 = P[2][1], x3 = P[3][0], y3 = P[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
    var den = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / den, k = (dx1 * sy - sx * dy1) / den;
    var a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
    // unit square to the quad, then scale the box down to the unit square
    var m = [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
    return 'matrix3d(' + m.map(function (v) { return +v.toFixed(8); }).join(',') + ')';
  }
  scene.innerHTML = '<div class="pl-fill"></div><div class="pl-img"><div class="pl-set">' +
    '<div class="pl-base"></div>' + patch(958, 30, 56, 92) + patch(1024, 86, 100, 260) +
    // Colleen 2026-12-05: today's poster (her art) on the billboard across the street (backstage.js Backstage.feature), lit like the
    // painted one: a soft glow around it, a little haze for the distance, the street's blue-purple light on it
    '<div class="pl-bloom"><img alt=""></div><div class="pl-bb"><img alt=""><i></i></div>' +
    '<div class="pl-page"><div><img alt=""><i></i></div></div>' +      // her prompt-book title page on the script's left page
    // Colleen 2026-12-05: her universal annotated right-hand page under the headset (the headset is cut from the picture and laid back on top)
    '<div class="pl-rpage"><div><img alt="" src="binder/universal-right-page.webp"><i></i></div></div><div class="pl-headset"><img alt="" src="backstage/headset.webp"></div>' +
    '<div class="pl-lx"><b>LX–012</b></div>' +      // the road case's permanent equipment label, in marker on its yellow tape
    '<div class="pl-script"><b></b></div>' +
    '<div class="pl-stencil"><img alt=""></div>' +      // her wordmark for the inside show, printed on the road case (when she has made one)      // Colleen 2026-12-05: the show playing in our theatre, typed on the script (backstage.js Backstage.inside)
    '<div class="pl-mq" style="--shift:' + SHIFT + 'px"><div class="pl-tag"><span>★</span><b>There’s a musical for that!</b><span>★</span></div></div>' +
    '</div></div>';
  var img = scene.querySelector('.pl-img'), set = scene.querySelector('.pl-set');
  var F = window.Backstage && window.Backstage.feature;
  if (F && F.art) scene.querySelectorAll('.pl-bb img, .pl-bloom img').forEach(function (im) { im.src = F.art; });
  else scene.querySelectorAll('.pl-bb, .pl-bloom').forEach(function (e) { e.remove(); });      // no poster: the painted billboard stays
  var IN = window.Backstage && window.Backstage.inside, sc = scene.querySelector('.pl-script');
  if (IN) sc.querySelector('b').textContent = IN.title.split(/,\s*or,|:/)[0];      // short title on the script (Shuffle Along, Billy Elliot) else sc.remove();
  var pg = scene.querySelector('.pl-page');
  if (IN && IN.binder) {
    pg.querySelector('img').src = IN.binder;
    if (IN.binderAged) pg.classList.add('aged');
    // the left page's four corners in the picture (top-left, top-right at the spine, bottom-right at the spine, bottom-left)
    pg.firstChild.style.transform = quad(440, 602, [[1184, 684], [1327, 690], [1265, 838], [1108, 821]]);
    if (sc.parentNode) sc.remove();      // the title page names the show; no typed label
  } else pg.remove();
  scene.querySelector('.pl-rpage > div').style.transform = quad(440, 569, [[1329, 697], [1524, 714], [1501, 856], [1266, 843]]);
  var st = scene.querySelector('.pl-stencil');
  if (IN && IN.wordmark) st.querySelector('img').src = IN.wordmark; else st.remove();

  var win = document.createElement('button');
  win.type = 'button'; win.className = 'pl-window';
  win.setAttribute('aria-label', 'Tonight on 45th Street (the window)');
  win.addEventListener('click', function () { var c = document.getElementById('bsChip'); if (c) c.click(); });
  body.appendChild(win);

  // Colleen 2026-12-05: click spots on the picture (picture pixels): the poster opens its show card, the SCHOENFELD and JACOBS blade signs
  // open the theatres on IBDB, the script's title page opens a card for the show playing in our theatre
  var B = window.Backstage || {}, V = B.venue || {}, HOT = [];
  function hot(tag, box, label, act, clip) {
    var e = document.createElement(tag); e.className = 'pl-hot'; e.setAttribute('aria-label', label); e.title = label;
    if (tag === 'a') { e.href = act; e.target = '_blank'; e.rel = 'noopener'; } else { e.type = 'button'; e.addEventListener('click', act); }
    if (clip) e.style.clipPath = clip;
    body.appendChild(e); HOT.push({ e: e, b: box });
  }
  var S = window.Street45, TH = { 'Music Box': 'music-box', Imperial: 'imperial' };
  if (S) {
    if (F && F.art) hot('button', { x0: 1258, y0: 262, x1: 1374, y1: 424 }, 'About this production: ' + F.title, function () { S.production(F.id); });
    hot('button', { x0: 1186, y0: 46, x1: 1262, y1: 440 }, 'About the Gerald Schoenfeld Theatre', function () { S.theatre('schoenfeld'); });
    hot('button', { x0: 1412, y0: 234, x1: 1466, y1: 482 }, 'About the Bernard B. Jacobs Theatre', function () { S.theatre('jacobs'); });
    if (IN) {
      // the left page (same corners as the title page) as a polygon inside its box
      var PB = { x0: 1106, y0: 680, x1: 1330, y1: 842 }, pw = PB.x1 - PB.x0, ph = PB.y1 - PB.y0;
      var poly = [[1184, 684], [1327, 690], [1265, 838], [1108, 821]].map(function (q) { return ((q[0] - PB.x0) / pw * 100).toFixed(1) + '% ' + ((q[1] - PB.y0) / ph * 100).toFixed(1) + '%'; }).join(', ');
      var showIn = function () { S.production(IN.id); };
      hot('button', PB, 'About the show in our theatre: ' + IN.title, showIn, 'polygon(' + poly + ')');
      if (IN.wordmark) hot('button', { x0: 1210, y0: 878, x1: 1316, y1: 940 }, 'About the show in our theatre: ' + IN.title, showIn);
      var tid = TH[IN.theatre] || 'imperial';
      hot('button', { x0: 1326, y0: 898, x1: 1462, y1: 948 }, 'About our theatre, the ' + (tid === 'music-box' ? 'Music Box' : 'Imperial') + ' Theatre (equipment case LX–012)', function () { S.theatre(tid); });
    }
  }

  var dbg = null;
  if (body.classList.contains('scene-debug')) { dbg = document.createElement('div'); dbg.className = 'pl-debug'; dbg.setAttribute('data-label', 'game box'); body.appendChild(dbg); }

  var root = document.documentElement;
  function px(n) { return Math.round(n) + 'px'; }

  function layout() {
    var vw = root.clientWidth, vh = window.innerHeight;
    // fill the screen, but never crop more than ~12% off the bottom, and keep the painted board on screen
    var s = Math.min(Math.max(vw / W, vh / H), vh / 900, (vw - 24) / 830);
    var iw = W * s, ih = H * s, ix = (vw - iw) / 2;
    var bw = (BOARD.x1 - BOARD.x0) * s, top = BOARD.y0 * s, bot = Math.min(BOARD.y1 * s, vh - 10);
    var wide = vw >= 760 && vw / vh >= 1.15 && bw >= 500 && bot - top >= 330;
    body.classList.toggle('pl-wide', wide);
    body.classList.toggle('pl-narrow', !wide);
    body.classList.toggle('no-window', !wide);
    if (wide) {
      img.style.cssText = 'left:' + px(ix) + ';top:0;width:' + px(iw) + ';height:' + px(ih);
      set.style.transform = 'scale(' + s + ')';
      root.style.setProperty('--gx', px(ix + BOARD.x0 * s));
      root.style.setProperty('--gy', px(top));
      root.style.setProperty('--gw', px(bw));
      root.style.setProperty('--gh', px(bot - top));
      root.style.setProperty('--ps', s.toFixed(4));
      body.classList.toggle('pl-short', bot - top < 520);
      HOT.forEach(function (h) { h.e.style.left = px(ix + h.b.x0 * s); h.e.style.top = px(h.b.y0 * s); h.e.style.width = px((h.b.x1 - h.b.x0) * s); h.e.style.height = px((h.b.y1 - h.b.y0) * s); });
      win.style.cssText = 'left:' + px(ix + WIN.x0 * s) + ';top:' + px(WIN.y0 * s) + ';width:' + px((WIN.x1 - WIN.x0) * s) + ';height:' + px((WIN.y1 - WIN.y0) * s);
      if (dbg) dbg.style.cssText = 'left:' + px(ix + BOARD.x0 * s) + ';top:' + px(top) + ';width:' + px(bw) + ';height:' + px(bot - top);
    } else {
      // the marquee sign, full width, as the header; the rest of the picture dark and soft behind the page
      var k = Math.min(vw / (MQ.x1 - MQ.x0), 1.1), hh = (MQ.y1 - MQ.y0) * k;
      img.style.cssText = 'left:' + px(vw / 2 - ((MQ.x0 + MQ.x1) / 2) * k) + ';top:' + px(-MQ.y0 * k) + ';width:' + px(W * k) + ';height:' + px(H * k);
      set.style.transform = 'scale(' + k + ')';
      root.style.setProperty('--hh', px(hh));
      body.classList.remove('pl-short');
      win.style.cssText = '';
      if (dbg) dbg.style.cssText = 'display:none';
    }
  }
  // a new page in the game starts at the top of the board (the board scrolls, not the window)
  var app = document.getElementById('app'), wrap = document.querySelector('.wrap'), last = null;
  if (app && wrap && window.MutationObserver) new MutationObserver(function () {
    var v = app.firstElementChild && app.firstElementChild.className;
    if (v !== last) { last = v; wrap.scrollTop = 0; }
  }).observe(app, { childList: true });
  // Colleen 2026-12-05: "doesn't scroll from anywhere on the page". In the wide layout only the board scrolls, so the mouse wheel
  // (and Page Up/Down, arrows, space) anywhere on the picture scrolls the board too. Pop-ups that scroll themselves keep their own wheel.
  function selfScrolls(t) {
    for (var n = t; n && n !== document.body && n.nodeType === 1; n = n.parentElement) {
      if (n === wrap) return true;
      var o = getComputedStyle(n).overflowY;
      if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight) return true;
    }
    return false;
  }
  if (wrap) {
    window.addEventListener('wheel', function (e) {
      if (!body.classList.contains('pl-wide') || e.ctrlKey || selfScrolls(e.target)) return;
      var dy = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? wrap.clientHeight : 1);
      if (!dy) return;
      wrap.scrollTop += dy; e.preventDefault();
    }, { passive: false });
    window.addEventListener('keydown', function (e) {
      if (!body.classList.contains('pl-wide') || e.altKey || e.ctrlKey || e.metaKey) return;
      var a = document.activeElement;
      if (a && a !== body && a !== document.documentElement && (wrap.contains(a) || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(a.tagName) || a.isContentEditable)) return;
      var h = wrap.clientHeight, step = { ArrowDown: 40, ArrowUp: -40, PageDown: h * .9, PageUp: -h * .9, ' ': e.shiftKey ? -h * .9 : h * .9, End: 1e6, Home: -1e6 }[e.key];
      if (step == null) return;
      wrap.scrollTop += step; e.preventDefault();
    });
  }
  layout();
  window.addEventListener('resize', layout);
  setTimeout(layout, 300);
})();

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
  var MQ = { x0: 330, y0: 8, x1: 1125, y1: 340 };          // the TYPECAST marquee sign (phone header)

  var q = location.search, body = document.body;
  if (/[?&]scene=debug\b/.test(q)) body.classList.add('scene-debug');
  if (/[?&]scene=only\b/.test(q)) body.classList.add('scene-only');

  var scene = document.getElementById('scene');
  if (!scene) return;
  scene.innerHTML = '<div class="pl-fill"></div><div class="pl-img"></div><div class="pl-shade"></div>';
  var img = scene.querySelector('.pl-img');

  var win = document.createElement('button');
  win.type = 'button'; win.className = 'pl-window';
  win.setAttribute('aria-label', 'Broadway Through the Years (the window)');
  win.addEventListener('click', function () { var c = document.getElementById('bsChip'); if (c) c.click(); });
  body.appendChild(win);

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
      root.style.setProperty('--gx', px(ix + BOARD.x0 * s));
      root.style.setProperty('--gy', px(top));
      root.style.setProperty('--gw', px(bw));
      root.style.setProperty('--gh', px(bot - top));
      root.style.setProperty('--ps', s.toFixed(4));
      body.classList.toggle('pl-short', bot - top < 520);
      win.style.cssText = 'left:' + px(ix + WIN.x0 * s) + ';top:' + px(WIN.y0 * s) + ';width:' + px((WIN.x1 - WIN.x0) * s) + ';height:' + px((WIN.y1 - WIN.y0) * s);
      if (dbg) dbg.style.cssText = 'left:' + px(ix + BOARD.x0 * s) + ';top:' + px(top) + ';width:' + px(bw) + ';height:' + px(bot - top);
    } else {
      // the marquee sign, full width, as the header; the rest of the picture dark and soft behind the page
      var k = Math.min(vw / (MQ.x1 - MQ.x0), 1.1), hh = (MQ.y1 - MQ.y0) * k;
      img.style.cssText = 'left:' + px(vw / 2 - ((MQ.x0 + MQ.x1) / 2) * k) + ';top:' + px(-MQ.y0 * k) + ';width:' + px(W * k) + ';height:' + px(H * k);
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
  layout();
  window.addEventListener('resize', layout);
  setTimeout(layout, 300);
})();

/* asl.cool/chem: tap any drawing to enlarge it (2026-12-10, the same redesign as asl.cool/aphg).
   Every picture students read (atoms, molecules, Lewis structures, heating curves, energy diagrams, example walk-throughs,
   the Bohr model in the periodic table's element box) gets a "🔍 Tap to enlarge" badge. Tapping opens it full screen with
   − / ＋ zoom and ✕ Close; it opens at 2.5× on phones (innerWidth < 700) and closes with Esc.
   Left alone: hands-on labs (their drag and slider drawings are not in .art), pictures inside answer buttons, tiny icons,
   and drawings that replay when tapped (begin="….click"): those get only the badge, so tapping the drawing still replays it.
   Class names start with zm- so they never clash with the rest of the site. */
(function () {
  'use strict';
  var HOST = '.art, figure.cylfig, .pt-bohr, .donebox .bohrbox, .donebox .ionrow';
  var SKIP = 'button, a, label, .choice, [role="button"], .dt-board, .zm-ov';
  function svgOf(host) { return host.querySelector('svg'); }
  function replays(svg) { return /\.click/.test(svg.innerHTML); }
  function ok(host) {
    if (host.closest(SKIP) || host.querySelector('input, select, textarea, button:not(.zm-b)')) return false;
    if (host.parentElement && host.parentElement.closest('.zm-host, .art, .donebox .bohrbox, .donebox .ionrow') && !host.matches('.art')) return false; /* an outer box is the host */
    var s = svgOf(host); if (!s) return false;
    var w = s.getBoundingClientRect().width; return !w || w >= 90;
  }
  function mark() {
    document.querySelectorAll(HOST).forEach(function (h) {
      if (h._zm) return;
      if (!svgOf(h)) return; /* text-only .art: look again later */
      h._zm = 1;
      if (!ok(h)) return;
      h.classList.add('zm-host');
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'zm-b'; b.textContent = '🔍 Tap to enlarge';
      b.setAttribute('aria-label', 'Enlarge this picture');
      h.appendChild(b);
    });
  }
  var queued = false;
  new MutationObserver(function () { if (queued) return; queued = true; setTimeout(function () { queued = false; mark(); }, 60); })
    .observe(document.documentElement, { childList: true, subtree: true });
  mark();

  function open(host) {
    var src = svgOf(host); if (!src) return;
    /* one drawing: copy the svg and let it fill the width. Several side by side (an ion row, two Bohr models): copy the whole box */
    var multi = host.querySelectorAll('svg').length > 1, back = document.activeElement, z = 1, base = 1;
    var sv = (multi ? host : src).cloneNode(true);
    if (multi) { sv.classList.remove('zm-host'); sv.querySelectorAll('.zm-b').forEach(function (b) { b.remove(); }); var L = 1e9, R = -1e9; host.querySelectorAll('svg').forEach(function (g) { var r = g.getBoundingClientRect(); if (r.width) { L = Math.min(L, r.left); R = Math.max(R, r.right); } }); base = Math.max(1, Math.min(3, (innerWidth - 40) / Math.max(1, R - L))); }
    else { sv.removeAttribute('width'); sv.removeAttribute('height'); sv.style.width = '100%'; sv.style.height = 'auto'; sv.style.maxWidth = 'none'; }
    /* copies need their own ids: rename them, and every url(#…), href="#…" and begin="….click" that points at them */
    var ids = {};
    if (sv.id) { ids[sv.id] = 1; sv.id += '-zm'; }
    sv.querySelectorAll('[id]').forEach(function (n) { ids[n.id] = 1; n.setAttribute('id', n.id + '-zm'); });
    sv.querySelectorAll('*').forEach(function (n) {
      for (var i = 0; i < n.attributes.length; i++) {
        var a = n.attributes[i], v = a.value, w = v.replace(/url\(#([^)]+)\)/g, function (m, k) { return ids[k] ? 'url(#' + k + '-zm)' : m; });
        if ((a.name === 'href' || a.name === 'xlink:href') && v.charAt(0) === '#' && ids[v.slice(1)]) w = v + '-zm';
        if (a.name === 'begin') w = w.replace(/([A-Za-z][\w-]*)\.click/g, function (m, k) { return ids[k] ? k + '-zm.click' : m; });
        if (w !== v) n.setAttribute(a.name, w);
      }
    });
    var name = src.getAttribute('aria-label') || '';
    var cap = host.querySelector('figcaption'), capT = cap ? cap.textContent : '';
    var ov = document.createElement('div'); ov.className = 'zm-ov';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Enlarged picture' + (name ? ': ' + name : ''));
    ov.innerHTML = '<div class="zm-bar"><b>🔍 ' + (capT || (name.length < 90 ? name : '') || 'Enlarged picture').replace(/[<>&]/g, '') + '</b><span><button class="btn" data-z="-1" aria-label="Zoom out">−</button><button class="btn" data-z="1" aria-label="Zoom in">＋</button><button class="btn primary" data-x aria-label="Close">✕ Close</button></span></div><div class="zm-area"><div class="zm-in"></div></div>';
    ov.querySelector('.zm-in').appendChild(sv);
    document.body.appendChild(ov);
    var keep = document.body.style.overflow; document.body.style.overflow = 'hidden';
    var zin = ov.querySelector('.zm-in');
    function setZ(v) { z = Math.max(1, Math.min(4, v)); if (multi) zin.style.zoom = String(base * z); else zin.style.width = (z * 100) + '%'; }
    if (multi) { zin.classList.add('zm-multi'); setZ(1); }
    function close() { ov.remove(); document.body.style.overflow = keep; document.removeEventListener('keydown', key, true); if (back && back.focus) back.focus(); }
    function key(e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      else if (e.key === '+' || e.key === '=') setZ(z + 0.5);
      else if (e.key === '-') setZ(z - 0.5);
    }
    if (innerWidth < 700) setZ(2.5);
    document.addEventListener('keydown', key, true);
    ov.querySelectorAll('[data-z]').forEach(function (b) { b.onclick = function () { setZ(z + 0.5 * +b.dataset.z); }; });
    ov.querySelector('[data-x]').onclick = close;
    ov.querySelector('.zm-area').onclick = function (e) { if (e.target === this) close(); };
    ov.querySelector('[data-x]').focus();
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var b = t.closest('.zm-b');
    if (b) { e.preventDefault(); e.stopPropagation(); open(b.parentElement); return; }
    var h = t.closest('.zm-host'); if (!h || t.closest(SKIP)) return;
    var s = svgOf(h); if (!s || !s.contains(t) || replays(s)) return;
    e.preventDefault(); open(h);
  });

  var css = document.createElement('style');
  css.textContent =
    '.zm-host{position:relative;cursor:zoom-in}.zm-host svg{cursor:zoom-in}' +
    '.zm-b{position:absolute;right:6px;bottom:6px;z-index:2;background:rgba(10,12,30,.82);border:1px solid rgba(255,255,255,.25);color:#fff;font:700 12px system-ui,sans-serif;border-radius:999px;padding:3px 9px;cursor:pointer}' +
    '.zm-b:hover,.zm-b:focus-visible{background:#2a2f5e;outline:2px solid #f5c537}' +
    '.art.center.zm-host .zm-b{right:6px}' +
    '.zm-ov{position:fixed;inset:0;z-index:300;background:#06071a;display:flex;flex-direction:column}' +
    '.zm-bar{background:#0c0d1f;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-bottom:1px solid #2a2f55;flex-wrap:wrap}' +
    '.zm-bar b{font-size:17px}.zm-bar span{display:flex;gap:6px}.zm-bar .btn{padding:7px 14px;font-size:17px}' +
    '.zm-area{flex:1;overflow:auto;padding:12px;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y pinch-zoom}' +
    '.zm-in{width:100%;margin:0 auto;transition:width .2s}.zm-in>svg{display:block;background:transparent}.zm-in.zm-multi{width:auto}' +
    '@media print{.zm-b{display:none!important}}';
  document.head.appendChild(css);
})();

/* asl.cool shared kit — ✏️ Scratch Paper (2026-12-11; one shared file for every math site since 2026-12-14: Algebra 1, Algebra 2, Geometry, AP Micro, Chem). Write right on the screen with a stylus, finger, or mouse.
   Pen, marker, eraser, 4 colors; paper: see-through (write on the question), grid lines, or blank graph paper with the question pinned on top.
   "Click the page" keeps the ink but lets clicks reach the page (answer buttons). Undo, Clear. Nothing is saved or sent anywhere:
   the ink is cleared when the question or page changes. Once a stylus is used, finger and palm touches are ignored (palm rejection).
   Sits above the yellow Teacher view bar when a teacher is signed in. Works in the arcade games too (ink clears on each new question).
   2026-12-14: Writing panel (default): the page moves left and the right side becomes a paper area (bottom half on phones);
   the page stays clickable. Pen sizes Extra fine to Thick (pressure changes the width only a little). Paper and size are remembered.
   2026-12-14 (Colleen): the problem is pre-printed on the paper. With a figure (geometry), the figure is centered on the page with its
   labels and the question sits small above it; without one (algebra), the problem is centered at the top. Printed, so Clear and the
   eraser never remove it. Writing panel and Blank page only (See-through and Grid lines already sit on top of the real question).
   2026-12-15 (Colleen): the printed problem is LARGE, with its math on its own line, and students choose: just the problem, or
   "Show Me How to Start", which prints a blank setup to fill in (the synthetic division frame, the slope formula with blanks, and so on).
   A site supplies setups with window.KSCRATCH_START = function () { return { html } or null }; with none, the button does not show.
   Setups use <span class="bl"> (a blank), <span class="fr"><span>top</span><span>bottom</span></span> (a fraction), table.syn, table.ar.
   Teacher Portal switch: 'scratch'. Plain ES5, no libraries. */
(function () {
  var CSS = '#scrBtn{position:fixed;left:14px;bottom:14px;z-index:62;display:flex;align-items:center;gap:6px;min-height:46px;padding:8px 16px;border-radius:999px;border:2px solid var(--k-line,#3a3f6b);background:var(--k-surface2,#23264a);color:var(--k-ink,#fff);font:inherit;font-weight:800;font-size:16px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.35)}#scrBtn:hover{border-color:var(--k-accent,#4fd1c5)}' +
    '#scrCv,#scrLive{position:absolute;left:0;top:0;z-index:58;touch-action:none;cursor:crosshair}#scrLive{z-index:59;pointer-events:none}body.scr-click #scrCv{pointer-events:none}' +
    '#scrBg{position:fixed;inset:0;z-index:57;pointer-events:none;display:none}#scrBg.grid{display:block;background-image:linear-gradient(rgba(140,160,255,.22) 1px,transparent 1px),linear-gradient(90deg,rgba(140,160,255,.22) 1px,transparent 1px);background-size:28px 28px}' +
    '#scrBg.blank{display:block;background-color:#141631;background-image:linear-gradient(rgba(140,160,255,.2) 1px,transparent 1px),linear-gradient(90deg,rgba(140,160,255,.2) 1px,transparent 1px);background-size:28px 28px}' +
    '#scrPin{position:fixed;left:50%;transform:translateX(-50%);top:10px;z-index:60;max-width:min(92vw,900px);background:var(--k-surface,#1b1e3d);border:1px solid var(--k-line,#3a3f6b);border-radius:12px;padding:8px 14px;font-weight:800;font-size:clamp(16px,2.2vw,22px);display:none;pointer-events:none;max-height:30vh;overflow:hidden}body.scr-blank #scrPin{display:block}' +
    '#scrBar{position:fixed;left:8px;right:8px;margin:0 auto;width:fit-content;bottom:10px;z-index:62;display:none;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;max-width:calc(100vw - 16px);padding:8px;border-radius:16px;background:rgba(18,20,42,.96);border:2px solid var(--k-line,#3a3f6b);box-shadow:0 6px 24px rgba(0,0,0,.5)}body.scr-on #scrBar{display:flex}body.scr-top #scrBar{bottom:auto;top:10px}body.scr-top.scr-blank #scrPin{top:auto;bottom:10px}body.scr-on #scrBtn{display:none}' +
    '#scrBar button{min-width:44px;min-height:44px;padding:6px 10px;border-radius:10px;border:2px solid transparent;background:#262a52;color:#fff;font:inherit;font-weight:800;font-size:15px;cursor:pointer;display:inline-flex;align-items:center;gap:5px}#scrBar button:hover{border-color:#6c74c9}#scrBar button[aria-pressed="true"]{border-color:var(--k-accent,#4fd1c5);background:#1f4d52}' +
    '#scrBar .sw{width:44px;padding:0;justify-content:center}#scrBar .sw i{display:block;width:22px;height:22px;border-radius:50%;border:2px solid rgba(255,255,255,.6)}#scrBar .sep{width:2px;align-self:stretch;background:#3a3f6b;margin:0 2px}#scrBar .done{background:var(--k-accent,#4fd1c5);color:var(--k-accent-ink,#06201e)}' +
    '#scrTip{position:fixed;left:8px;right:8px;margin:0 auto;width:fit-content;max-width:calc(100vw - 16px);top:42%;z-index:62;background:#262a52;color:#fff;border-radius:10px;padding:6px 12px;font-weight:700;font-size:14px;display:none}' +
    ':root{--scrW:clamp(380px,45vw,760px);--scrH:52vh}#scrSide{position:fixed;top:0;right:0;bottom:0;width:var(--scrW);z-index:57;display:none;background-color:#12142e;background-image:linear-gradient(rgba(140,160,255,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(140,160,255,.16) 1px,transparent 1px);background-size:28px 28px;border-left:3px solid var(--k-accent,#4fd1c5);box-shadow:-8px 0 24px rgba(0,0,0,.4);overflow:hidden}body.scr-side #scrSide{display:block}' +
    '#scrSide .hd{position:absolute;left:12px;top:8px;font-weight:800;font-size:14px;color:#aab0e8;pointer-events:none}body.scr-side #scrBar{left:auto;right:8px;width:auto;max-width:calc(var(--scrW) - 16px)}body.scr-side #scrTip{left:auto;right:12px;top:36px;max-width:calc(var(--scrW) - 24px)}body.scr-side [data-a="click"]{display:none!important}' +
    'body.scr-side.scr-narrow #scrSide{top:auto;left:0;width:auto;height:var(--scrH);border-left:0;border-top:3px solid var(--k-accent,#4fd1c5)}body.scr-side.scr-narrow #scrBar{left:8px;right:8px;max-width:calc(100vw - 16px)}body.scr-side.scr-narrow.scr-top #scrBar{top:calc(100vh - var(--scrH) + 8px)}body.scr-side.scr-narrow #scrTip{left:8px;right:8px;top:calc(100vh - var(--scrH) + 34px);max-width:none}' +
    '#scrBar .sz{width:44px;padding:0;justify-content:center}#scrBar .sz i{display:block;border-radius:50%;background:#fff}' +
    '#scrPre{position:absolute;inset:40px 14px 84px;pointer-events:none;display:none;flex-direction:column;align-items:flex-start;color:#eef0fa;z-index:0;overflow:hidden}body.scr-side #scrPre.has{display:flex}#scrPre .pq{flex:0 0 auto;font-weight:800;max-width:100%;line-height:1.35;font-size:var(--pq,32px);overflow-wrap:break-word}#scrPre .pl,#scrPin .pl{display:block;font-size:.62em;opacity:.85}#scrPre .pm,#scrPin .pm{display:block;font-size:1.15em}#scrPre table.dt{font-size:min(1em,24px)}' +
    '#scrPre .pf{flex:0 1 auto;display:flex;width:100%;min-height:0;margin-top:8px}#scrPre .pf svg,#scrPre .pf img{max-width:100%;max-height:min(46vh,100%);width:auto;height:auto;display:block}body.scr-side.scr-narrow #scrPre .pf svg,body.scr-side.scr-narrow #scrPre .pf img{max-height:24vh}#scrPre.st .pf{display:none}#scrPre.geo:not(.st) .pf{justify-content:center}#scrSide canvas{position:absolute;z-index:1}' +
    '#scrPre .ps,#scrPin .ps{flex:0 0 auto;width:100%;font-size:clamp(18px,1.7vw,23px);line-height:1.5;font-weight:700;margin-top:10px;padding-top:8px;border-top:2px dashed #5b63a8}.ps ol{margin:6px 0;padding-left:1.3em}.ps li{margin:8px 0}.ps p{margin:8px 0}.ps .big{font-size:1.2em;font-weight:800}' +
    '#scrPre .pq table,#scrPin .pq table{font-size:.6em;border-collapse:collapse;margin:6px 0;max-width:100%}#scrPre .pq td,#scrPre .pq th,#scrPin .pq td,#scrPin .pq th{padding:2px 8px;border:1px solid #5b63a8}' +
    '.ps .bl{display:inline-block;min-width:2.1em;height:1.25em;border-bottom:3px solid #ffd166;vertical-align:baseline;margin:0 2px}.ps .fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 4px}.ps .fr>span:first-child{border-bottom:3px solid currentColor;padding:0 6px 3px}.ps .fr>span:last-child{padding:3px 6px 0}' +
    '.ps table{border-collapse:separate;border-spacing:0;margin:4px 0 8px}.ps .syn td{width:clamp(46px,5vw,68px);height:clamp(42px,6.4vh,56px);text-align:center;border:0;background:none;padding:0}.ps .syn .pw td{height:auto;color:#ffd166;font-size:.85em}.ps .syn .bx{border:4px solid #eef0fa;border-radius:4px}.ps .syn .md td:not(:first-child){border-bottom:4px solid #eef0fa}.ps .syn td.u{border-bottom:2px dotted #5b63a8}.ps .ar td,.ps .ar th{width:96px;height:56px;border:2px solid #8b93d6;text-align:center;background:none;padding:0}.ps .ar tr:first-child td{border:0}' +
    '#scrHow{position:absolute;right:10px;top:4px;z-index:3;min-height:44px;padding:6px 14px;border-radius:999px;border:2px solid #ffd166;background:#2b2a3a;color:#ffe49a;font:inherit;font-weight:800;font-size:15px;cursor:pointer;display:none;pointer-events:auto}#scrHow.has{display:inline-block}#scrHow:focus-visible{outline:3px solid #fff;outline-offset:2px}#scrPin #scrHow{position:static;margin-top:8px}body.scr-side #scrSide .hd{top:14px}body.scr-side #scrPre{top:56px}body.scr-side #scrTip{top:52%}' +
    '#scrPin .pf{display:flex;justify-content:center;margin-top:8px}#scrPin .pf svg,#scrPin .pf img{max-width:90%;max-height:34vh;width:auto;height:auto}#scrPin.geo,#scrPin.st{max-height:62vh}' +
    'body.scr-side.scr-narrow{--scrH:60vh}body.scr-side.scr-narrow.scr-help{--scrH:82vh}body.scr-side.scr-narrow #scrBar{flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;-webkit-overflow-scrolling:touch}body.scr-side.scr-narrow #scrBar>*{flex:0 0 auto}body.scr-side.scr-narrow #scrBar .done{order:-1}body.scr-side.scr-narrow #scrSide .hd span{display:none}' +
    '@media (max-width:700px){#scrBar .lb{display:none}#scrBtn .lb{display:none}#scrBtn{padding:8px 13px}}';
  var SIZES = [[1, 'Extra fine'], [2, 'Fine'], [3.5, 'Medium'], [6, 'Thick']];
  var COLORS = [['#ffffff', 'White'], ['#ffe066', 'Yellow'], ['#ff8fb1', 'Pink'], ['#6ee7f2', 'Blue']];
  var on = false, tool = 'pen', color = COLORS[0][0], paper = mem('scrPaper', 'side'), pen = +mem('scrSize', 2) || 2, strokes = [], cur = null, penSeen = false, pageKey = '', dpr = 1, W = 0, H = 0;
  var cv, lv, cx, lx, bar, btn, bg, pin, tip, side, pre, how, help = mem('scrHelp', '') === '1';
  function mem(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function keep(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function narrow() { return window.innerWidth < 900; }

  function show() { return !window.ASLF || !window.ASLF.show || window.ASLF.show('scratch'); }
  function hidden() { return /^#\/class/.test(location.hash) || !show(); }
  function el(tag, id, html) { var e = document.createElement(tag); if (id) e.id = id; if (html != null) e.innerHTML = html; return e; }
  function b(act, icon, label, extra) { return '<button type="button" data-a="' + act + '" aria-label="' + label + '" title="' + label + '"' + (extra || '') + '>' + icon + '<span class="lb">' + label + '</span></button>'; }

  function build() {
    var st = el('style', 'scrCss'); st.textContent = CSS; document.head.appendChild(st);
    btn = el('button', 'scrBtn', '✏️<span class="lb">Scratch Paper</span>'); btn.type = 'button'; btn.setAttribute('aria-label', 'Open scratch paper: write on the screen');
    side = el('div', 'scrSide', '<div class="hd">✏️ Scratch paper<span> · nothing is saved</span></div>'); pre = el('div', 'scrPre'); pre.setAttribute('aria-hidden', 'true'); side.appendChild(pre); how = el('button', 'scrHow'); how.type = 'button'; how.onclick = function () { help = !help; keep('scrHelp', help ? '1' : ''); setPin(); size(); pad(hidden()); setPin(); how.focus(); }; side.appendChild(how); bg = el('div', 'scrBg'); pin = el('div', 'scrPin'); tip = el('div', 'scrTip'); tip.setAttribute('role', 'status');
    cv = el('canvas', 'scrCv'); lv = el('canvas', 'scrLive'); cv.setAttribute('aria-label', 'Scratch paper: draw here'); cv.setAttribute('role', 'img');
    bar = el('div', 'scrBar'); bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Scratch paper tools');
    bar.innerHTML = b('pen', '✏️', 'Pen') + b('marker', '🖍️', 'Marker') + b('eraser', '🧽', 'Eraser') + '<span class="sep"></span>' +
      SIZES.map(function (z) { var d = Math.round(3 + z[0] * 2.2); return '<button type="button" class="sz" data-s="' + z[0] + '" aria-label="Pen size: ' + z[1] + '" title="' + z[1] + '"><i style="width:' + d + 'px;height:' + d + 'px"></i></button>'; }).join('') + '<span class="sep"></span>' +
      COLORS.map(function (c) { return '<button type="button" class="sw" data-c="' + c[0] + '" aria-label="' + c[1] + ' ink" title="' + c[1] + '"><i style="background:' + c[0] + '"></i></button>'; }).join('') + '<span class="sep"></span>' +
      b('paper', '📄', 'Paper: See-through') + b('click', '👆', 'Click the page') + '<span class="sep"></span>' + b('move', '⇅', 'Move tools') + b('undo', '↩', 'Undo') + b('clear', '🗑️', 'Clear') + '<button type="button" class="done" data-a="close" aria-label="Close scratch paper">✕<span class="lb">Close</span></button>';
    [side, bg, pin, cv, lv, bar, tip, btn].forEach(function (e) { document.body.appendChild(e); });
    cv.style.display = lv.style.display = 'none';
    cx = cv.getContext('2d'); lx = lv.getContext('2d');
    btn.onclick = open;
    bar.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return; var a = t.getAttribute('data-a'), c = t.getAttribute('data-c'), z = t.getAttribute('data-s');
      if (z) { pen = +z; keep('scrSize', z); if (tool === 'eraser') tool = 'pen'; }
      else if (c) { color = c; if (tool === 'eraser') tool = 'pen'; setClick(false); }
      else if (a === 'pen' || a === 'marker' || a === 'eraser') { tool = a; setClick(false); }
      else if (a === 'paper') { paper = { side: 'see', see: 'grid', grid: 'blank', blank: 'side' }[paper] || 'side'; keep('scrPaper', paper); setPaper(); size(); }
      else if (a === 'click') setClick(!document.body.classList.contains('scr-click'));
      else if (a === 'undo') { strokes.pop(); redraw(); }
      else if (a === 'clear') { strokes = []; redraw(); }
      else if (a === 'close') close();
      else if (a === 'move') { document.body.classList.toggle('scr-top'); check(); }
      sync();
    });
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
    document.addEventListener('keydown', function (e) { if (on && e.key === 'Escape') close(); });
    window.addEventListener('resize', function () { if (!on) check(); if (on) { setPaper(); size(); pad(hidden()); } });
    window.addEventListener('hashchange', check); window.addEventListener('scroll', place, { passive: true });
    new MutationObserver(function () { clearTimeout(check.t); check.t = setTimeout(check, 120); }).observe(document.body, { childList: true, subtree: true, characterData: true });
    check();
  }
  function keyNow() { var q = document.querySelector('#ka-read .ka-qt') || document.querySelector('#qtext') || document.querySelector('.stp .prob') || document.querySelector('main h2, h2'); return location.hash + '|' + (q ? q.textContent : ''); }
  function check() {
    if (!btn) return;
    var hide = hidden(), L = lift(); btn.style.display = hide || on ? 'none' : ''; btn.style.bottom = (14 + L + (hide || on ? 0 : row())) + 'px'; bar.style.bottom = L && !document.body.classList.contains('scr-top') && !(on && paper === 'side' && !narrow()) ? (10 + L) + 'px' : ''; pad(hide);
    if (hide && on) close();
    var k = keyNow(); if (k !== pageKey) { pageKey = k; if (strokes.length) { strokes = []; redraw(); } if (on) { size(); setPin(); } }
  }
  function lift() { var t = document.getElementById('aslf-bar'); return t && t.getClientRects().length ? t.offsetHeight + 10 : 0; }
  /* the question's own button row sticks to the bottom: keep off its left-hand buttons (Show Hint) */
  function row() { var r = !on && document.querySelector('.k-actions'); if (!r || !r.getClientRects().length) return 0; var f = r.querySelector('button, a'), b = f && f.getBoundingClientRect(), a = r.getBoundingClientRect(), z = innerHeight - 14 - lift(); return b && b.left < 14 + (btn.offsetWidth || 170) + 6 && a.bottom > z - 50 && a.top < z ? z - a.top + 6 : 0; }
  function place() { if (btn && !on && btn.style.display !== 'none') btn.style.bottom = (14 + lift() + row()) + 'px'; }
  function pad(hide) {
    var sd = on && paper === 'side' && !hide, nw = narrow();
    document.body.style.paddingRight = sd && !nw ? side.offsetWidth + 'px' : '';
    if (sd) { side.style.bottom = nw ? lift() + 'px' : ''; document.body.style.paddingBottom = nw ? (side.offsetHeight + lift() + 16) + 'px' : '24px'; size(); return; }
    side.style.bottom = '';
    var top = on && document.body.classList.contains('scr-top'), h = (on ? bar.offsetHeight + 24 : 70) + lift(); document.body.style.paddingBottom = hide ? '' : (top ? '70px' : h + 'px'); if (on) size(); }
  function sync() {
    pad(hidden());
    [].forEach.call(bar.querySelectorAll('[data-a]'), function (t) { var a = t.getAttribute('data-a'); if (/^(pen|marker|eraser)$/.test(a)) t.setAttribute('aria-pressed', String(tool === a)); });
    [].forEach.call(bar.querySelectorAll('[data-c]'), function (t) { t.setAttribute('aria-pressed', String(t.getAttribute('data-c') === color && tool !== 'eraser')); });
    var ck = document.body.classList.contains('scr-click'), cb = bar.querySelector('[data-a="click"]'); cb.setAttribute('aria-pressed', String(ck)); cb.querySelector('.lb').textContent = ck ? 'Back to writing' : 'Click the page';
    [].forEach.call(bar.querySelectorAll('[data-s]'), function (t) { t.setAttribute('aria-pressed', String(+t.getAttribute('data-s') === pen && tool !== 'eraser')); });
    var pl = { side: 'Paper: Writing panel', see: 'Paper: See-through', grid: 'Paper: Grid lines', blank: 'Paper: Blank page' }[paper], pb = bar.querySelector('[data-a="paper"]'); pb.querySelector('.lb').textContent = pl; pb.setAttribute('aria-label', pl + ' (tap to change)'); pb.title = pl;
  }
  function say(t) { tip.textContent = t; tip.style.display = 'block'; clearTimeout(say.t); say.t = setTimeout(function () { tip.style.display = 'none'; }, 2600); }
  function setClick(v) { document.body.classList.toggle('scr-click', v); if (v) say('Your writing stays. Click answers and buttons now.'); }
  function setPaper() {
    var sd = on && paper === 'side', B = document.body;
    bg.className = paper === 'see' || paper === 'side' ? '' : paper; B.classList.toggle('scr-blank', paper === 'blank'); B.classList.toggle('scr-side', sd); B.classList.toggle('scr-narrow', narrow());
    var home = sd ? side : B; if (cv.parentNode !== home) { home.appendChild(cv); home.appendChild(lv); W = H = 0; }
    if (sd) B.classList.remove('scr-click');
    setPin();
  }
  /* the current problem: its text, and its figure when it has one (a site can supply its own with window.KSCRATCH_PROBLEM = function () { return { html, fig } }) */
  function problem() {
    if (window.KSCRATCH_PROBLEM) { try { var o = window.KSCRATCH_PROBLEM(); if (o) return o; } catch (e) {} }
    var q = document.querySelector('#ka-read .ka-qt') || document.querySelector('#qtext') || document.querySelector('.stp .prob') || document.querySelector('main .k-q'); if (!q) return null;
    var card = (q.closest && q.closest('.qcard, #ka-read, .stp, .k-card, .card')) || document, f = card.querySelector('.qfig svg, .qfig img, svg.gfig, .figbox svg, .wp-pic img');
    return { html: q.innerHTML, fig: f };
  }
  function figCopy(f) {
    if (!f) return null; var c = f.cloneNode(true), o = c.querySelectorAll ? c.querySelectorAll('.clar') : []; for (var i = 0; i < o.length; i++) o[i].parentNode.removeChild(o[i]);
    c.removeAttribute('id'); c.removeAttribute('width'); c.removeAttribute('height'); if (c.tagName.toLowerCase() === 'svg' && !c.getAttribute('viewBox')) { var r = f.getBoundingClientRect(); c.setAttribute('viewBox', '0 0 ' + Math.round(r.width) + ' ' + Math.round(r.height)); }
    return c;
  }
  /* "Solve: 2x² + 4 = 0" → a small direction and the math on its own big line; a sentence stays one large sentence */
  function bigProblem(h) {
    var m = String(h).match(/^\s*((?:Solve|Simplify|Factor|Multiply|Divide|Expand|Evaluate|Add|Subtract|Rewrite|Write|Find|Choose|Combine|Rationalize|Convert)[^<:.0-9=]*?)(?::\s*|\s+(?=[(\-−√∛|\d]|[a-z](?:[\s²³^(=<]|$)))([\s\S]+?)\.?\s*$/);
    if (m && !/<(table|img|svg|div)/.test(m[2]) && !/[A-Za-z]{4,}/.test(m[2].replace(/<[^>]+>|&[a-z]+;/g, ''))) return '<span class="pl">' + m[1] + ':</span><span class="pm">' + m[2] + '</span>';
    return h;
  }
  function setPin() {
    var pr = problem(), fc = pr ? figCopy(pr.fig) : null, st = null, big = pr ? bigProblem(pr.html) : '';
    if (pr && window.KSCRATCH_START) { try { st = window.KSCRATCH_START(); } catch (e) {} }
    var sup = st && help ? '<div class="ps">' + st.html + '</div>' : '';
    function fig() { if (!fc) return null; var d = el('div', null); d.className = 'pf'; d.appendChild(figCopy(pr.fig)); return d; }
    document.body.classList.toggle('scr-help', !!sup);
    if (how) { how.className = st ? 'has' : ''; how.textContent = help ? 'Just the Problem' : '🧩 Show Me How to Start'; how.setAttribute('aria-pressed', String(help)); if (paper !== 'blank' && how.parentNode !== side) side.appendChild(how); }
    pin.className = (fc ? 'geo' : '') + (sup ? ' st' : ''); if (how && paper === 'blank' && how.parentNode === pin) pin.removeChild(how);
    pin.innerHTML = big; if (fc) pin.appendChild(fig()); if (sup) pin.insertAdjacentHTML('beforeend', sup); if (how && paper === 'blank') pin.appendChild(how);
    if (!pre) return; pre.className = pr ? (fc ? 'geo has' : 'alg has') + (sup ? ' st' : '') : ''; pre.innerHTML = pr ? '<div class="pq">' + big + '</div>' : '';
    if (fc) pre.appendChild(fig()); if (sup) pre.insertAdjacentHTML('beforeend', sup);
    /* keep the problem and setup above the toolbar, however many rows it wraps to (2026-12-16) */
    if (pre && bar && bar.offsetHeight) { var br = bar.getBoundingClientRect(), sr = side.getBoundingClientRect(); pre.style.bottom = (br.top > sr.top + sr.height / 2 ? Math.max(84, Math.round(sr.bottom - br.top + 10)) : 84) + 'px'; }
    /* as large as it can be and still leave most of the paper for writing */
    if (pr && side.clientHeight) { var q = pre.firstChild, room = side.clientHeight * (fc || sup ? 0.24 : 0.36), z = narrow() ? 28 : sup ? 32 : 38; do { pre.style.setProperty('--pq', z + 'px'); z -= 2; } while (z >= (sup ? 16 : 20) && (q.offsetHeight > room || q.scrollWidth > q.clientWidth + 1));
      /* a long problem plus a setup: shrink the setup text until it all fits above the toolbar (2026-12-16) */
      var ps = sup ? pre.querySelector('.ps') : null; if (ps) { var f = parseFloat(getComputedStyle(ps).fontSize) || 20; while (f > 14 && pre.scrollHeight > pre.clientHeight + 1) { f -= 1; ps.style.fontSize = f + 'px'; } } }
  }
  function open() { on = true; document.body.classList.add('scr-on'); cv.style.display = lv.style.display = 'block'; setClick(false); setPaper(); size(); sync(); btn.style.display = 'none'; say(paper === 'side' ? 'Write here. The page still works.' : 'Write anywhere. Nothing is saved.'); var f = bar.querySelector('[data-a="pen"]'); if (f) f.focus(); }
  function close() { on = false; document.body.classList.remove('scr-on', 'scr-click', 'scr-blank', 'scr-side', 'scr-help'); document.body.style.paddingRight = ''; bg.className = ''; cv.style.display = lv.style.display = 'none'; check(); btn.focus(); }

  function size() {
    var sd = cv.parentNode === side, w = sd ? side.clientWidth : document.documentElement.clientWidth, h = sd ? side.clientHeight : Math.max(document.documentElement.scrollHeight, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2); if (h * dpr > 16000) dpr = Math.max(1, 16000 / h);
    if (w === W && h === H) return; W = w; H = h;
    [cv, lv].forEach(function (c) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px'; });
    redraw();
  }
  function pt(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, e.pointerType === 'pen' ? (e.pressure || 0.5) : 0.5]; }
  function down(e) {
    if (e.pointerType === 'pen') penSeen = true;
    if (penSeen && e.pointerType === 'touch') return;       // palm rejection once a stylus has been used
    if (e.button > 0) return;
    if (cv.parentNode !== side && document.documentElement.scrollHeight > H) size();
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    cur = { id: e.pointerId, tool: tool, color: color, size: pen, p: [pt(e)] };
  }
  function move(e) {
    if (!cur || e.pointerId !== cur.id) return; e.preventDefault();
    var list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!list.length) list = [e];
    list.forEach(function (ev) { cur.p.push(pt(ev)); });
    if (cur.tool === 'eraser') { strokeOn(cx, cur, Math.max(0, cur.p.length - list.length - 2)); }
    else { lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, lv.width, lv.height); strokeOn(lx, cur, 0); }
  }
  function up(e) {
    if (!cur || (e && e.pointerId !== cur.id)) return;
    if (cur.p.length === 1) cur.p.push([cur.p[0][0] + 0.1, cur.p[0][1] + 0.1, cur.p[0][2]]);
    strokes.push(cur); var c = cur; cur = null;
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, lv.width, lv.height);
    if (c.tool !== 'eraser') strokeOn(cx, c, 0);
  }
  function strokeOn(g, s, from) {
    var p = s.p; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.save(); g.lineCap = g.lineJoin = 'round';
    if (s.tool === 'eraser') { g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineWidth = 12 + 4 * (s.size || 3); }
    else if (s.tool === 'marker') { g.globalAlpha = 0.35; g.strokeStyle = s.color; g.lineWidth = 8 + 3 * (s.size || 3); }
    else { g.strokeStyle = s.color; g.lineWidth = (s.size || 3) * (0.8 + 0.4 * avgP(p)); }   /* mouse and finger: exactly the size; stylus pressure: 80% to 120% */
    g.beginPath(); g.moveTo(p[from][0], p[from][1]);
    for (var i = from + 1; i < p.length - 1; i++) { var mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2; g.quadraticCurveTo(p[i][0], p[i][1], mx, my); }
    g.lineTo(p[p.length - 1][0], p[p.length - 1][1]); g.stroke(); g.restore();
  }
  function avgP(p) { var t = 0; for (var i = 0; i < p.length; i++) t += p[i][2]; return t / p.length; }
  function redraw() { if (!cx) return; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); strokes.forEach(function (s) { strokeOn(cx, s, 0); }); }

  window.KSCRATCH = window.ALG2SCRATCH = { open: function () { if (!on) open(); }, close: function () { if (on) close(); }, _state: function () { return { on: on, tool: tool, color: color, paper: paper, size: pen, strokes: strokes.length, penSeen: penSeen, W: W, H: H }; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();

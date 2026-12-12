/* Draw on it (2026-12-12, Colleen: "allow students to use a stylus to draw right on top of those images").
   A focused screen for one Real Life picture: pen (pressure), highlighter, eraser, straight line,
   right-angle box, tick marks, parallel arrows, angle arcs, and typed labels.
   Marks are stored as fractions of the picture's size, so they stay on the right spot at any screen size.
   Saved on this device only (localStorage), one drawing per picture. Nothing is sent anywhere.
   Teacher Portal switch: 'draw'. Public API: window.GEODRAW.open({ img, src, alt, q, a, title }). ES5. */
(function () {
  var KEY = 'aslcool-geometry-draw-';
  var COLORS = [['#ff3b30', 'Red'], ['#2f80ff', 'Blue'], ['#ffd60a', 'Yellow'], ['#ffffff', 'White'], ['#111111', 'Black']];
  var TOOLS = [
    ['pen', '✏️', 'Pen', 'Draw with the pen.'],
    ['hl', '🖍️', 'Highlighter', 'Highlight a part of the picture.'],
    ['line', '📏', 'Straight line', 'Press where the line starts and drag to where it ends.'],
    ['right', '∟', 'Right angle', 'Press on the corner and drag into the angle.'],
    ['tick', '|', 'Equal mark', 'Drag a short way along a side to put a tick mark on it.'],
    ['par', '➤', 'Parallel arrow', 'Drag a short way along a line, in the direction the arrow should point.'],
    ['arc', '◠', 'Angle arc', 'Press on the corner, drag out along one side, then swing around to the other side.'],
    ['text', 'Aa', 'Label', 'Type a label below, then tap the picture where it goes.'],
    ['eraser', '🧽', 'Eraser', 'Rub over a mark to remove it.']
  ];
  var CSS = '#gdw{position:fixed;inset:0;z-index:80;background:#0d0f22;color:#fff;display:none;flex-direction:column}#gdw.on{display:flex}' +
    '#gdw .gtop{display:flex;align-items:flex-start;gap:10px;padding:10px 14px;border-bottom:1px solid #2c3060;background:#151838}' +
    '#gdw .gq{flex:1;min-width:0;font-size:clamp(15px,1.9vw,19px);line-height:1.45}#gdw .gq b{color:var(--uc,#8fe3d8)}#gdw .ga{margin-top:6px;padding:6px 10px;border-radius:8px;background:rgba(62,207,142,.16)}' +
    '#gdw .gstage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:8px;position:relative}' +
    '#gdw .gbox{position:relative;touch-action:none;box-shadow:0 4px 24px rgba(0,0,0,.6);border-radius:6px;overflow:hidden;background:#000}' +
    '#gdw .gbox img{display:block;width:100%;height:100%;user-select:none;-webkit-user-drag:none;pointer-events:none}' +
    '#gdw canvas{position:absolute;left:0;top:0;touch-action:none;cursor:crosshair}' +
    '#gdw .gbar{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;padding:8px;background:#151838;border-top:1px solid #2c3060}' +
    '#gdw button{min-width:44px;min-height:44px;padding:6px 10px;border-radius:10px;border:2px solid transparent;background:#262a52;color:#fff;font:inherit;font-weight:800;font-size:15px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px}' +
    '#gdw button:hover{border-color:#6c74c9}#gdw button:focus-visible{outline:3px solid #8fe3d8;outline-offset:2px}#gdw button[aria-pressed="true"]{border-color:#4fd1c5;background:#1f4d52}' +
    '#gdw .ti{font-size:18px;min-width:20px;text-align:center}#gdw .sw{width:44px;padding:0}#gdw .sw i{display:block;width:24px;height:24px;border-radius:50%;border:2px solid rgba(255,255,255,.7)}' +
    '#gdw .sep{width:2px;align-self:stretch;background:#2c3060;margin:0 2px}#gdw .done{background:#4fd1c5;color:#06201e}' +
    '#gdw .gtxt{display:none;align-items:center;gap:6px}#gdw.t-text .gtxt{display:inline-flex}#gdw .gtxt input{font:inherit;font-size:17px;font-weight:700;width:9em;min-height:44px;padding:4px 10px;border-radius:10px;border:2px solid #4fd1c5;background:#0d0f22;color:#fff}' +
    '#gdw .ghelp{padding:4px 14px 0;text-align:center;font-size:14px;color:#c9cdf5;min-height:22px}' +
    '@media (max-width:760px){#gdw .lb{display:none}#gdw .gq{font-size:15px}}';

  var root, box, img, cv, cx, help, qEl, aEl, aBtn, txtIn, lastFocus;
  var marks = [], hist = [], fut = [], cur = null, tool = 'pen', color = COLORS[0][0], penSeen = false, W = 0, H = 0, dpr = 1, key = '', info = null;

  function el(t, cls, html) { var e = document.createElement(t); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function btn(attr, icon, label) { return '<button type="button" ' + attr + ' aria-label="' + label + '" title="' + label + '"><span class="ti" aria-hidden="true">' + icon + '</span><span class="lb">' + label + '</span></button>'; }
  function say(t) { if (window.KIT && KIT.announce) KIT.announce(t); }

  function build() {
    var st = el('style'); st.textContent = CSS; document.head.appendChild(st);
    root = el('div'); root.id = 'gdw'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Draw on the picture');
    var top = el('div', 'gtop'); qEl = el('div', 'gq'); top.appendChild(qEl);
    aBtn = el('button', '', 'Show the answer'); aBtn.type = 'button'; top.appendChild(aBtn);
    var stage = el('div', 'gstage'); box = el('div', 'gbox'); img = el('img'); img.alt = ''; cv = el('canvas');
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Drawing area on top of the picture. Use a stylus, a finger, or a mouse.');
    box.appendChild(img); box.appendChild(cv); stage.appendChild(box);
    help = el('div', 'ghelp'); help.setAttribute('aria-live', 'polite');
    var bar = el('div', 'gbar'); bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Drawing tools');
    bar.innerHTML = TOOLS.map(function (t) { return btn('data-t="' + t[0] + '"', t[1], t[2]); }).join('') + '<span class="sep"></span>' +
      COLORS.map(function (c) { return '<button type="button" class="sw" data-c="' + c[0] + '" aria-label="' + c[1] + ' ink" title="' + c[1] + '"><i style="background:' + c[0] + '"></i></button>'; }).join('') +
      '<span class="gtxt"><label for="gdwTxt" class="lb">Label:</label><input id="gdwTxt" maxlength="24" placeholder="50°" autocomplete="off">' +
      '<button type="button" data-ins="°" aria-label="Add a degree sign" title="Add a degree sign">°</button>' + '</span><span class="sep"></span>' +
      btn('data-a="undo"', '↶', 'Undo') + btn('data-a="redo"', '↷', 'Redo') + btn('data-a="clear"', '🗑️', 'Clear') + btn('data-a="save"', '💾', 'Save as a picture') +
      '<button type="button" class="done" data-a="done">Done</button>';
    root.appendChild(top); root.appendChild(stage); root.appendChild(help); root.appendChild(bar);
    document.body.appendChild(root);
    txtIn = root.querySelector('#gdwTxt');
    cx = cv.getContext('2d');

    bar.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      var t = b.getAttribute('data-t'), c = b.getAttribute('data-c'), a = b.getAttribute('data-a'), ins = b.getAttribute('data-ins');
      if (t) setTool(t);
      else if (c) { color = c; if (tool === 'eraser') setTool('pen'); sync(); say(b.getAttribute('title') + ' ink'); }
      else if (ins) { txtIn.value += ins; txtIn.focus(); }
      else if (a === 'undo') undo(); else if (a === 'redo') redo();
      else if (a === 'clear') { if (marks.length && window.confirm('Clear every mark on this picture?')) { push(); marks = []; store(); redraw(); say('Cleared'); } }
      else if (a === 'save') savePng(); else if (a === 'done') close();
    });
    aBtn.addEventListener('click', function () { if (!aEl) return; aEl.hidden = !aEl.hidden; aBtn.textContent = aEl.hidden ? 'Show the answer' : 'Hide the answer'; });
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z') && e.target !== txtIn) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (e.key === 'Tab') trap(e);
    });
    window.addEventListener('resize', function () { if (root.classList.contains('on')) fit(); });
    window.addEventListener('popstate', function () { if (root.classList.contains('on')) close(true); });
  }
  function trap(e) {
    var f = [].filter.call(root.querySelectorAll('button,input'), function (x) { return x.offsetParent !== null; }); if (!f.length) return;
    var i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }
  function setTool(t) {
    tool = t; root.classList.toggle('t-text', t === 'text'); sync();
    for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i][0] === t) { help.textContent = TOOLS[i][3]; break; }
    if (t === 'text') setTimeout(function () { txtIn.focus(); }, 0);
  }
  function sync() {
    [].forEach.call(root.querySelectorAll('[data-t]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-t') === tool)); });
    [].forEach.call(root.querySelectorAll('[data-c]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-c') === color && tool !== 'eraser')); });
  }

  /* ---------- open / close ---------- */
  function open(o) {
    if (!root) build();
    info = o; key = KEY + o.img.replace(/^img\//, '').replace(/\.jpg$/, '');
    lastFocus = document.activeElement;
    qEl.innerHTML = (o.title ? '<b>' + o.title + '</b> ' : '') + (o.q ? 'Think about it: ' + o.q : '') + (o.a ? '<div class="ga" hidden><b>Answer:</b> ' + o.a + '</div>' : '');
    aEl = qEl.querySelector('.ga'); aBtn.hidden = !aEl; aBtn.textContent = 'Show the answer';
    marks = load(); hist = []; fut = []; cur = null;
    root.classList.add('on'); document.documentElement.style.overflow = 'hidden';
    img.onload = function () { fit(); };
    img.src = o.img; img.alt = o.alt || '';
    if (img.complete && img.naturalWidth) fit();
    setTool(tool); sync();
    try { history.pushState({ gdw: 1 }, ''); } catch (e) {}
    say('Drawing screen open. ' + (marks.length ? 'Your earlier drawing is back.' : 'Draw right on the picture.'));
    var f = root.querySelector('[data-t="' + tool + '"]'); if (f) f.focus();
  }
  function close(fromPop) {
    root.classList.remove('on'); document.documentElement.style.overflow = '';
    if (!fromPop) { try { if (history.state && history.state.gdw) history.back(); } catch (e) {} }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    say(marks.length ? 'Your drawing is saved on this device.' : 'Drawing screen closed.');
    if (info && info.onClose) info.onClose(marks.length);
  }
  function fit() {
    var st = box.parentNode, aw = st.clientWidth - 16, ah = st.clientHeight - 16, nw = img.naturalWidth || 4, nh = img.naturalHeight || 3;
    var s = Math.min(aw / nw, ah / nh); W = Math.max(50, Math.floor(nw * s)); H = Math.max(40, Math.floor(nh * s));
    box.style.width = W + 'px'; box.style.height = H + 'px';
    dpr = window.devicePixelRatio || 1; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    redraw();
  }

  /* ---------- storage + history ---------- */
  function load() { try { var v = JSON.parse(localStorage.getItem(key) || '[]'); return v && v.length ? v : []; } catch (e) { return []; } }
  function store() { try { if (marks.length) localStorage.setItem(key, JSON.stringify(marks)); else localStorage.removeItem(key); } catch (e) { help.textContent = 'This device is out of room, so the drawing could not be saved.'; } }
  function push() { hist.push(JSON.stringify(marks)); if (hist.length > 60) hist.shift(); fut = []; }
  function undo() { if (!hist.length) { say('Nothing to undo'); return; } fut.push(JSON.stringify(marks)); marks = JSON.parse(hist.pop()); store(); redraw(); say('Undone'); }
  function redo() { if (!fut.length) { say('Nothing to redo'); return; } hist.push(JSON.stringify(marks)); marks = JSON.parse(fut.pop()); store(); redraw(); say('Redone'); }

  /* ---------- pointer input (points kept as fractions of the picture) ---------- */
  function pt(e) { var r = cv.getBoundingClientRect(); return [r4((e.clientX - r.left) / r.width), r4((e.clientY - r.top) / r.height), e.pointerType === 'pen' ? r4(e.pressure || 0.5) : 0.5]; }
  function r4(v) { return Math.round(v * 10000) / 10000; }
  function px(p) { return [p[0] * W, p[1] * H]; }
  function down(e) {
    if (e.pointerType === 'pen') penSeen = true;
    if (penSeen && e.pointerType === 'touch') return;        // palm rejection once a stylus has been used
    if (e.button > 0) return;
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    var p = pt(e);
    if (tool === 'text') {
      var t = (txtIn.value || '').trim(); if (!t) { help.textContent = 'Type a label first, then tap the picture.'; txtIn.focus(); return; }
      push(); marks.push({ t: 'text', c: color, p: [p], s: t }); store(); redraw(); say('Label placed: ' + t); return;
    }
    cur = { id: e.pointerId, t: tool, c: color, p: [p] };
    if (tool === 'eraser') { cur.hit = 0; push(); eraseAt(p); }
  }
  function move(e) {
    if (!cur || e.pointerId !== cur.id) return; e.preventDefault();
    var list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!list.length) list = [e];
    if (cur.t === 'pen' || cur.t === 'hl' || cur.t === 'eraser') list.forEach(function (ev) { var p = pt(ev); cur.p.push(p); if (cur.t === 'eraser') eraseAt(p); });
    else if (cur.t === 'arc') arcMove(pt(e));
    else cur.p[1] = pt(e);
    redraw();
  }
  function up(e) {
    if (!cur || (e && e.pointerId !== cur.id)) return;
    var c = cur; cur = null;
    if (c.t === 'eraser') { if (!c.hit) hist.pop(); else store(); redraw(); return; }
    var a = px(c.p[0]), b = c.p[1] ? px(c.p[1]) : a, d = Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1]));
    if (c.t === 'pen' || c.t === 'hl') { if (c.p.length === 1) c.p.push([c.p[0][0] + 0.001, c.p[0][1] + 0.001, c.p[0][2]]); }
    else if (c.t === 'arc') { if (c.a0 == null || Math.abs(c.sw || 0) < 0.08) { help.textContent = TOOLS[6][3]; redraw(); return; } }
    else if (d < 6) { for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i][0] === c.t) help.textContent = TOOLS[i][3]; redraw(); return; }
    delete c.id; push(); marks.push(c); store(); redraw();
  }
  function arcMove(p) {
    var v = px(cur.p[0]), q = px(p), dx = q[0] - v[0], dy = q[1] - v[1], dist = Math.sqrt(dx * dx + dy * dy), ang = Math.atan2(dy, dx);
    if (cur.a0 == null) { if (dist > 18) { cur.a0 = ang; cur.last = ang; cur.sw = 0; } return; }
    var step = ang - cur.last; while (step > Math.PI) step -= 2 * Math.PI; while (step < -Math.PI) step += 2 * Math.PI;
    cur.sw = Math.max(-2 * Math.PI + 0.01, Math.min(2 * Math.PI - 0.01, cur.sw + step)); cur.last = ang;
  }
  function eraseAt(p) {
    var q = px(p), r = 16, keep = [];
    marks.forEach(function (m) { if (near(m, q, r)) cur.hit++; else keep.push(m); });
    marks = keep;
  }
  function near(m, q, r) {
    if (m.t === 'text') { var a = px(m.p[0]); return Math.abs(q[0] - a[0] - 20) < 30 + r && Math.abs(q[1] - a[1]) < 16 + r; }
    if (m.t === 'pen' || m.t === 'hl') { for (var i = 0; i < m.p.length; i++) { var a2 = px(m.p[i]); if (Math.abs(a2[0] - q[0]) < r && Math.abs(a2[1] - q[1]) < r) return true; } return false; }
    var a3 = px(m.p[0]), b3 = m.p[1] ? px(m.p[1]) : a3;
    return segDist(q, a3, b3) < r + (m.t === 'arc' ? 28 : 6);
  }
  function segDist(p, a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, t = L ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L : 0; t = Math.max(0, Math.min(1, t));
    var x = a[0] + t * dx - p[0], y = a[1] + t * dy - p[1]; return Math.sqrt(x * x + y * y);
  }

  /* ---------- drawing ---------- */
  function redraw() {
    if (!cx) return; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
    paint(cx, W, H, dpr, marks); if (cur && cur.t !== 'eraser') paint(cx, W, H, dpr, [cur]);
  }
  function halo(c) { return c === '#111111' ? 'rgba(255,255,255,.75)' : 'rgba(0,0,0,.55)'; }
  function paint(g, w, h, k, list) {
    var u = Math.max(1, Math.min(w, h) / 420);            // marks scale gently with the picture size
    list.forEach(function (m) {
      g.setTransform(k, 0, 0, k, 0, 0); g.save(); g.lineCap = g.lineJoin = 'round';
      var P = m.p.map(function (p) { return [p[0] * w, p[1] * h, p[2]]; });
      if (m.t === 'hl') { g.globalAlpha = 0.38; g.strokeStyle = m.c; g.lineWidth = 16 * u; path(g, P); g.restore(); return; }
      if (m.t === 'text') {
        g.font = '800 ' + Math.round(20 * u) + 'px system-ui,sans-serif'; g.textBaseline = 'middle';
        g.lineWidth = 4 * u; g.strokeStyle = halo(m.c); g.strokeText(m.s, P[0][0], P[0][1]); g.fillStyle = m.c; g.fillText(m.s, P[0][0], P[0][1]); g.restore(); return;
      }
      var lw = m.t === 'pen' ? (1.6 + 3.4 * avgP(m.p)) * u : 3 * u;
      [[halo(m.c), lw + 2.5 * u], [m.c, lw]].forEach(function (pass) {
        g.strokeStyle = pass[0]; g.fillStyle = pass[0]; g.lineWidth = pass[1];
        if (m.t === 'pen') path(g, P); else shape(g, m, P, u);
      });
      g.restore();
    });
  }
  function path(g, P) {
    g.beginPath(); g.moveTo(P[0][0], P[0][1]);
    for (var i = 1; i < P.length - 1; i++) { var mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; g.quadraticCurveTo(P[i][0], P[i][1], mx, my); }
    g.lineTo(P[P.length - 1][0], P[P.length - 1][1]); g.stroke();
  }
  function shape(g, m, P, u) {
    var a = P[0], b = P[1] || P[0], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L;
    g.beginPath();
    if (m.t === 'line') { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }
    else if (m.t === 'right') {                           // square whose diagonal points from the corner toward the drag
      var s = 22 * u, c1x = (ux - uy) / Math.SQRT2, c1y = (uy + ux) / Math.SQRT2, c2x = (ux + uy) / Math.SQRT2, c2y = (uy - ux) / Math.SQRT2;
      g.moveTo(a[0] + c1x * s, a[1] + c1y * s); g.lineTo(a[0] + (c1x + c2x) * s, a[1] + (c1y + c2y) * s); g.lineTo(a[0] + c2x * s, a[1] + c2y * s);
    }
    else if (m.t === 'tick') { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, t = 9 * u; g.moveTo(mx - uy * t, my + ux * t); g.lineTo(mx + uy * t, my - ux * t); }
    else if (m.t === 'par') {
      var cx2 = (a[0] + b[0]) / 2 + ux * 5 * u, cy2 = (a[1] + b[1]) / 2 + uy * 5 * u, t2 = 10 * u;
      g.moveTo(cx2 - ux * t2 - uy * t2 * 0.8, cy2 - uy * t2 + ux * t2 * 0.8); g.lineTo(cx2, cy2); g.lineTo(cx2 - ux * t2 + uy * t2 * 0.8, cy2 - uy * t2 - ux * t2 * 0.8);
    }
    else if (m.t === 'arc') {
      if (m.a0 == null) { g.arc(a[0], a[1], 3 * u, 0, 2 * Math.PI); g.fill(); return; }
      var r = 26 * u; g.arc(a[0], a[1], r, m.a0, m.a0 + m.sw, m.sw < 0);
    }
    g.stroke();
  }
  function avgP(p) { var t = 0; for (var i = 0; i < p.length; i++) t += p[i][2]; return t / p.length; }

  /* ---------- save as a picture (PNG of the photo with the marks) ---------- */
  function savePng() {
    var nw = img.naturalWidth, nh = img.naturalHeight, sc = Math.max(1, 1000 / nw), w = Math.round(nw * sc), h = Math.round(nh * sc);
    var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d');
    try {
      g.drawImage(img, 0, 0, w, h); paint(g, w, h, 1, marks);
      var a = document.createElement('a'); a.download = 'geometry-' + key.slice(KEY.length).replace(/[^a-z0-9-]+/gi, '-') + '.png'; a.href = c.toDataURL('image/png');
      document.body.appendChild(a); a.click(); a.remove(); say('Picture saved to your downloads');
      help.textContent = 'Saved to your downloads. You can upload it to a Canvas assignment.';
    } catch (e) { help.textContent = 'This browser could not save the picture. Try a screenshot instead.'; }
  }

  window.GEODRAW = { open: open, close: function () { if (root && root.classList.contains('on')) close(); },
    has: function (imgPath) { try { return !!localStorage.getItem(KEY + imgPath.replace(/^img\//, '').replace(/\.jpg$/, '')); } catch (e) { return false; } },
    _state: function () { return { tool: tool, color: color, marks: marks.length, penSeen: penSeen, W: W, H: H, key: key }; } };
})();

/* asl.cool/forensics — Scene labs (2026-12-15). Lesson 2.4, the 7 S's.
   Search the Scene: five scenes; pick line, grid, spiral, zone, or wheel; searchers walk it, the searched ground lights up, evidence pops up when found,
   and anything missed is circled. Area searched, time, and evidence found are shown, so patterns can be compared. The teacher's rules decide the answer.
   Sketch the Scene: measure three items from two fixed corners (rough sketch notes), place them on a to-scale grid (final sketch) using the two
   measurements, add the north arrow and the key. Backgrounds: img/lab/scene-*-top.jpg (made for asl.cool). Uses the shared CSS from labs.js. */
(function () {
  var FS = window.FS = window.FS || {}; FS.labs = FS.labs || {};
  var KEY = 'aslcool-forensics-labs-v1';
  function db() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function put(k, v) { var d = db(); d[k] = v; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var IMG = 'img/lab/';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function txt(h) { var d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' ').trim(); }
  function spk(h, label) { return '<button class="k-spk" type="button" data-say="' + esc(txt(h)) + '" aria-label="Read aloud">🔊 <span>' + (label || 'Read Aloud') + '</span></button>'; }
  function say(root, msg) { var l = root.querySelector('.lb-live'); if (!l) return; l.textContent = ''; setTimeout(function () { l.textContent = msg; }, 40); }
  function load(src) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; }); }
  var CSS = [
    '.sc-wrap{display:grid;grid-template-columns:minmax(300px,1.35fr) minmax(260px,1fr);gap:18px;align-items:start}@media(max-width:860px){.sc-wrap{grid-template-columns:1fr}}',
    '.sc-stick{position:sticky;top:6px;z-index:3;background:var(--k-surface);border-radius:14px}@media(max-height:520px){.sc-stick{position:static}}',
    '.sc-cv{position:relative;border-radius:14px;overflow:hidden;background:#0b0d16;box-shadow:0 8px 20px rgba(0,0,0,.35)}.sc-cv canvas{display:block;width:100%;height:auto}',
    '.sc-pats{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px;margin:10px 0}',
    '.sc-pat{display:flex;flex-direction:column;align-items:center;gap:4px;background:var(--k-surface2);border:2px solid var(--k-line);border-radius:12px;padding:8px 6px;min-height:44px;cursor:pointer;color:var(--k-ink);font-weight:800;font-size:15px}',
    '.sc-pat svg{width:54px;height:40px}.sc-pat small{font-weight:600;color:var(--k-mute);font-size:12px;text-align:center}',
    '.sc-pat:hover,.sc-pat:focus-visible{border-color:var(--k-accent);background:var(--k-accent-soft)}.sc-pat[disabled]{opacity:.55;cursor:default}.sc-pat.on{border-color:var(--k-accent);opacity:1}',
    '.sc-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.sc-stats div{background:var(--k-surface2);border:1px solid var(--k-line);border-radius:10px;padding:8px;text-align:center}',
    '.sc-stats b{display:block;font-size:22px}.sc-stats span{font-size:13px;color:var(--k-mute)}',
    '.sc-story{font-size:17px;line-height:1.45;margin:0 0 6px}.sc-who{color:var(--k-mute);font-size:15px;margin:0 0 6px}',
    '.sc-tbl{width:100%;border-collapse:collapse;margin:8px 0;font-size:16px}.sc-tbl th,.sc-tbl td{border:1px solid var(--k-line);padding:6px 8px;text-align:left}.sc-tbl th{background:var(--k-surface2)}',
    '.sc-tbl td.sc-num{font-variant-numeric:tabular-nums;font-weight:800}',
    '.sc-chips{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.sc-chip{display:flex;align-items:center;gap:6px;background:var(--k-surface2);border:2px solid var(--k-line);border-radius:999px;padding:6px 12px;min-height:44px;cursor:pointer;color:var(--k-ink);font-weight:800}',
    '.sc-chip.on{border-color:var(--k-accent);background:var(--k-accent-soft)}.sc-chip.good{border-color:var(--k-good)}.sc-chip i{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#f5c537;color:#111;font-style:normal}',
    '.sc-arrow{display:flex;align-items:center;gap:10px;margin:8px 0}.sc-arrow svg{width:80px;height:80px;transition:transform .35s ease}',
    '.sc-key label{display:flex;align-items:center;gap:10px;margin:6px 0;font-weight:700}.sc-key select{min-height:44px;font-size:16px;border-radius:8px;padding:4px 8px;background:var(--k-surface2);color:var(--k-ink);border:2px solid var(--k-line)}',
    '.sc-key select.good{border-color:var(--k-good)}.sc-key select.bad{border-color:var(--k-bad)}',
    '@media (prefers-reduced-motion: reduce){.sc-arrow svg{transition:none}}'
  ].join('');
  function css() { if (FS.labCss) FS.labCss(); if (document.getElementById('sc-css')) return; var s = document.createElement('style'); s.id = 'sc-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* ================= SEARCH THE SCENE ================= */
  var PAT = {
    line: { name: 'Line', alt: 'Strip', use: 'searchers walk side by side in straight lines; for <b>large outdoor areas with many people</b>' },
    grid: { name: 'Grid', alt: '', use: 'two line searches that cross at right angles; the <b>most thorough, but slow</b>' },
    spiral: { name: 'Spiral', alt: '', use: '<b>one searcher</b> circles in toward the center; for <b>open areas</b> with nothing in the way' },
    zone: { name: 'Zone', alt: 'Quadrant', use: 'split the area into sections and search each one; <b>best indoors</b> (each room is a zone) and for cars' },
    wheel: { name: 'Wheel', alt: 'Ray', use: 'searchers walk straight out from the center like spokes; for <b>small round areas</b>; rarely used because it <b>misses the spaces between spokes</b>' }
  };
  var PORDER = ['line', 'grid', 'spiral', 'zone', 'wheel'];
  function patIcon(p) {
    var s = '<svg viewBox="0 0 54 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">', i;
    if (p === 'line' || p === 'grid') for (i = 0; i < 5; i++) s += '<path d="M' + (7 + i * 10) + ' 5v30"/>';
    if (p === 'grid') for (i = 0; i < 4; i++) s += '<path d="M4 ' + (7 + i * 9) + 'h46" opacity=".7"/>';
    if (p === 'spiral') s += '<path d="M5 5h44v30H9V9h36v22H13V13h28v14H17V17h20v6H21"/>';
    if (p === 'zone') s += '<rect x="5" y="5" width="44" height="30" rx="2"/><path d="M27 5v30M5 20h44" stroke-dasharray="3 3"/>';
    if (p === 'wheel') for (i = 0; i < 8; i++) { var a = i * Math.PI / 4; s += '<path d="M27 20L' + (27 + 17 * Math.cos(a)).toFixed(1) + ' ' + (20 + 17 * Math.sin(a)).toFixed(1) + '"/>'; }
    return s + '</g></svg>';
  }
  var RING = { ring: 1 };
  var SCN = [
    { bg: 'field', area: { t: 'rect', x: 0.1, y: 0.08, w: 0.8, h: 0.82 }, m: 100, n: 10, r: 0.04, ok: 'line',
      story: 'A hiker’s things were scattered somewhere in this big, open field.', who: 'Twenty volunteers came to help. Each dot is two people.',
      alt: { grid: 'A grid search is the most thorough, so it would work, but it takes about twice as long. With many volunteers in a big open field, your teacher’s answer is a <b>line search</b>.' },
      ev: [['shoe', 0.15, 0.3], ['phone', 0.45, 0.62], ['can', 0.65, 0.2], ['keys', 0.85, 0.78], ['receipt', 0.55, 0.45]] },
    { bg: 'field', area: { t: 'rect', x: 0.1, y: 0.08, w: 0.8, h: 0.82 }, m: 100, n: 10, r: 0.04, ok: 'grid',
      story: 'A tiny earring was lost somewhere in this field. You must not miss it, and there is plenty of time.', who: 'Twenty volunteers. Each dot is two people.',
      alt: {},
      ev: [['ring', 0.3, 0.55], ['can', 0.75, 0.25], ['receipt', 0.35, 0.85]] },
    { bg: 'field', area: { t: 'rect', x: 0.56, y: 0.52, w: 0.22, h: 0.3 }, m: 10, n: 1, r: 0.09, ok: 'spiral',
      story: 'A small, open patch of grass, about the size of a classroom, with nothing in the way.', who: 'One investigator is here.',
      alt: { zone: 'Splitting it into zones works, but with one investigator, a <b>spiral</b> is your teacher’s answer for a small open area.' },
      ev: [['glass', 0.3, 0.35], ['keys', 0.72, 0.7], ['phone', 0.5, 0.52]] },
    { bg: 'room', area: { t: 'rect', x: 0.1, y: 0.1, w: 0.805, h: 0.8 }, m: 5.5, n: 3, r: 0.065, ok: 'zone',
      story: 'Someone broke into this living room. There is furniture everywhere.', who: 'Three investigators are here.',
      alt: {},
      ev: [['phone', 0.22, 0.45], ['keys', 0.69, 0.86], ['note', 0.12, 0.85], ['glass', 0.92, 0.3]] },
    { bg: 'field', area: { t: 'circle', cx: 0.32, cy: 0.48, rr: 0.2 }, m: 14, n: 4, r: 0.06, ok: 'wheel',
      story: 'A bike was found tipped over in the grass. Search a small, round area around the spot.', who: 'Four investigators are here.',
      alt: { spiral: 'A spiral also works in a small open area and leaves no gaps. Your teacher’s answer for a small round area is the <b>wheel</b>, the pattern with spokes.' },
      ev: [['phone', 0.5, 0.5, 0, 0.35], ['keys', 0, 0, 90, 0.6], ['can', 0, 0, 202.5, 0.8], ['receipt', 0, 0, 270, 0.45]] }
  ];
  var CW = 900;
  function geom(sc, ch) {
    var a = sc.area;
    if (a.t === 'rect') return { t: 'rect', x: a.x * CW, y: a.y * ch, w: a.w * CW, h: a.h * ch };
    var R = a.rr * ch; return { t: 'circle', cx: a.cx * CW, cy: a.cy * ch, R: R, x: a.cx * CW - R, y: a.cy * ch - R, w: 2 * R, h: 2 * R };
  }
  function span(G, u, horiz, box) { // the stretch of a lane inside the area (and inside box, for zones)
    var b = box || G, lo, hi;
    if (!horiz) { lo = b.y; hi = b.y + b.h; } else { lo = b.x; hi = b.x + b.w; }
    if (G.t === 'circle') { var d = horiz ? u - G.cy : u - G.cx; if (Math.abs(d) >= G.R) return null; var c = Math.sqrt(G.R * G.R - d * d), m = horiz ? G.cx : G.cy; lo = Math.max(lo, m - c); hi = Math.min(hi, m + c); }
    return hi > lo ? [lo, hi] : null;
  }
  function serp(G, box, step, r, horiz) { // one searcher sweeping lanes back and forth
    var pts = [], k = 0, u0 = (horiz ? box.y : box.x) + r, u1 = horiz ? box.y + box.h : box.x + box.w;
    for (var u = u0; u < u1 + 0.01; u += step, k++) { var s = span(G, u, horiz, box); if (!s) continue; var a = [s[0] + r * 0.4, s[1] - r * 0.4]; if (k % 2) a.reverse(); pts.push(horiz ? [a[0], u, 1] : [u, a[0], 1]); pts.push(horiz ? [a[1], u, 1] : [u, a[1], 1]); }
    if (pts.length) pts[0][2] = 0; return pts;
  }
  function paths(sc, G, p) {
    var n = sc.n, r = sc.r * G.w, P = [], i, s;
    function lineSet(horiz) {
      var L = [], cnt = n, size = horiz ? G.h : G.w, base = horiz ? G.y : G.x;
      if (n === 1) return [serp(G, G, r * 1.9, r, horiz)];
      for (i = 0; i < cnt; i++) { var u = base + (i + 0.5) * size / cnt; s = span(G, u, horiz); if (!s) { L.push([]); continue; } L.push(horiz ? [[s[0], u, 0], [s[1], u, 1]] : [[u, s[0], 0], [u, s[1], 1]]); }
      return L;
    }
    if (p === 'line') return { P: lineSet(false), r: r };
    if (p === 'grid') { var a = lineSet(false), b = lineSet(true); for (i = 0; i < a.length; i++) { var q = (a[i] || []).concat((b[i] || []).map(function (x, j) { return [x[0], x[1], j === 0 ? 0 : 1]; })); P.push(q); } return { P: P, r: r }; }
    if (p === 'spiral') {
      var pts = [], st = r * (G.t === 'circle' ? 1.9 : 1.4);
      if (G.t === 'circle') { for (var th = 0, rad = G.R - r * 0.6; rad > 0; th += 0.08) { rad = G.R - r * 0.6 - st * th / (2 * Math.PI); if (rad < 0) break; pts.push([G.cx + rad * Math.cos(th), G.cy + rad * Math.sin(th), pts.length ? 1 : 0]); } }
      else { var x0 = G.x + r * 0.7, y0 = G.y + r * 0.7, x1 = G.x + G.w - r * 0.7, y1 = G.y + G.h - r * 0.7; pts.push([x0, y0, 0]); while (x1 - x0 > 0 && y1 - y0 > 0) { pts.push([x1, y0, 1]); pts.push([x1, y1, 1]); pts.push([x0, y1, 1]); y0 += st; if (y1 - y0 <= 0) break; pts.push([x0, y0, 1]); x0 += st; x1 -= st; y1 -= st; } }
      return { P: [pts], r: r };
    }
    if (p === 'zone') {
      var zs = [], hw = G.w / 2, hh = G.h / 2, m = Math.min(n, 4);
      for (i = 0; i < 4; i++) zs.push({ x: G.x + (i % 2) * hw, y: G.y + Math.floor(i / 2) * hh, w: hw, h: hh });
      for (i = 0; i < m; i++) P.push([]);
      zs.forEach(function (z, k) { var q = serp(G, z, r * 1.9, r, false); if (P[k % m].length && q.length) q[0][2] = 0; P[k % m] = P[k % m].concat(q); });
      return { P: P, r: r, zones: zs };
    }
    if (p === 'wheel') {
      var cx = G.x + G.w / 2, cy = G.y + G.h / 2, spokes = 8, mm = Math.max(1, n); for (i = 0; i < mm; i++) P.push([]);
      for (var k = 0; k < spokes; k++) {
        var ang = k * Math.PI * 2 / spokes, rim;
        if (G.t === 'circle') rim = G.R - r * 0.5; else { var dx = Math.cos(ang), dy = Math.sin(ang), tx = dx ? (G.w / 2 - r * 0.5) / Math.abs(dx) : 1e9, ty = dy ? (G.h / 2 - r * 0.5) / Math.abs(dy) : 1e9; rim = Math.min(tx, ty); }
        var who = P[k % mm]; who.push([cx, cy, who.length ? 1 : 0]); who.push([cx + rim * Math.cos(ang), cy + rim * Math.sin(ang), 1]); who.push([cx, cy, 1]);
      }
      return { P: P, r: r };
    }
  }
  function seg(a, b) { return b[2] ? Math.hypot(b[0] - a[0], b[1] - a[1]) : 0; } // moving to a new start spot is not search time
  function plen(pts) { var L = 0; for (var i = 1; i < pts.length; i++) L += seg(pts[i - 1], pts[i]); return L; }
  function evPos(sc, G, e) {
    if (G.t === 'circle' && e[3] != null) { var a = e[3] * Math.PI / 180; return [G.cx + Math.cos(a) * e[4] * G.R, G.cy + Math.sin(a) * e[4] * G.R]; }
    if (G.t === 'circle') return [G.cx, G.cy];
    return [G.x + e[1] * G.w, G.y + e[2] * G.h];
  }
  var COLORS = ['#ff6b6b', '#4dabf7', '#ffd43b', '#69db7c', '#da77f2', '#ffa94d', '#38d9a9', '#f783ac', '#a9e34b', '#74c0fc'];
  function srHome(el) { css(); var d = db().sr || {}; srScene(el, d.i && d.i < SCN.length ? d.i : 0); }
  function srScene(el, idx) {
    var sc = SCN[idx], d = db().sr || {}; if (idx === 0) d = { i: 0, score: 0, miss: [] }; d.i = idx; put('sr', d);
    var h = '<div class="lb"><div class="lb-live" aria-live="polite"></div><div class="lb-top"><span class="lb-prog">Scene ' + (idx + 1) + ' of ' + SCN.length + '</span>' + (idx ? '<button class="k-btn k-tertiary" type="button" data-go="restart">Start over</button>' : '') + '</div>' +
      '<div class="sc-wrap"><div class="sc-stick"><div class="sc-cv"><canvas width="' + CW + '" height="600" role="img" aria-label="Top-down view of the scene, with the search area taped off"></canvas></div>' +
      '<div class="sc-stats" aria-live="polite"><div><b data-k="found">–</b><span>evidence found</span></div><div><b data-k="cov">–</b><span>area searched</span></div><div><b data-k="time">–</b><span>search time</span></div></div></div>' +
      '<div><p class="sc-story">' + sc.story + '</p><p class="sc-who">' + sc.who + '</p>' + spk(sc.story + ' ' + sc.who) +
      '<p class="lb-q" style="margin-top:12px">Pick a search pattern.</p><div class="sc-pats">' + PORDER.map(function (p) { return '<button class="sc-pat" type="button" data-p="' + p + '">' + patIcon(p) + PAT[p].name + (PAT[p].alt ? '<small>(' + PAT[p].alt + ')</small>' : '') + '</button>'; }).join('') + '</div>' +
      '<div id="srFb"></div></div></div></div>';
    el.innerHTML = h;
    var r = el.querySelector('[data-go=restart]'); if (r) r.onclick = function () { put('sr', {}); srScene(el, 0); };
    var cv = el.querySelector('canvas'), st = { el: el, sc: sc, idx: idx, cv: cv, ctx: cv.getContext('2d'), tries: 0, firstWrong: false, done: false };
    Promise.all([load(IMG + (sc.bg === 'room' ? 'scene-room-top.jpg' : 'scene-field-top.jpg'))].concat(sc.ev.map(function (e) { return e[0] === 'ring' ? Promise.resolve(null) : load(IMG + 'ev/' + e[0] + '.png'); }))).then(function (imgs) {
      st.bg = imgs[0]; st.evImg = imgs.slice(1); var ch = st.bg ? Math.round(CW * st.bg.naturalHeight / st.bg.naturalWidth) : 600; cv.height = ch; st.ch = ch; st.G = geom(sc, ch);
      st.ev = sc.ev.map(function (e, k) { var p = evPos(sc, st.G, e); return { kind: e[0], x: p[0], y: p[1], img: st.evImg[k], found: 0 }; });
      st.mask = document.createElement('canvas'); st.mask.width = CW; st.mask.height = ch; st.veil = document.createElement('canvas'); st.veil.width = CW; st.veil.height = ch;
      srDraw(st, null);
    });
    el.querySelectorAll('.sc-pat').forEach(function (b) { b.onclick = function () { srRun(st, b.getAttribute('data-p')); }; });
  }
  function areaPath(ctx, G) { ctx.beginPath(); if (G.t === 'circle') ctx.arc(G.cx, G.cy, G.R, 0, Math.PI * 2); else ctx.rect(G.x, G.y, G.w, G.h); }
  function srDraw(st, run) {
    var c = st.ctx, G = st.G, ch = st.ch;
    if (st.bg) c.drawImage(st.bg, 0, 0, CW, ch); else { c.fillStyle = '#2f6a2f'; c.fillRect(0, 0, CW, ch); }
    var v = st.veil.getContext('2d'); v.clearRect(0, 0, CW, ch); v.globalCompositeOperation = 'source-over'; v.fillStyle = 'rgba(8,10,20,.55)'; areaPath(v, G); v.fill();
    v.globalCompositeOperation = 'destination-out'; v.drawImage(st.mask, 0, 0); v.globalCompositeOperation = 'source-over';
    c.drawImage(st.veil, 0, 0);
    if (run && run.zones) { c.save(); c.setLineDash([8, 6]); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; run.zones.forEach(function (z, k) { c.strokeRect(z.x, z.y, z.w, z.h); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(z.x + 6, z.y + 6, 26, 22); c.fillStyle = '#fff'; c.font = '800 15px system-ui'; c.fillText('ABCD'[k], z.x + 13, z.y + 22); }); c.restore(); }
    c.save(); c.setLineDash([14, 8]); c.lineWidth = 5; c.strokeStyle = '#f5c537'; areaPath(c, G); c.stroke(); c.setLineDash([]); c.restore();
    var num = 0;
    st.ev.forEach(function (e) {
      if (e.found) { num++; var k = Math.min(1, (performance.now() - e.found) / 350), sc = calm ? 1 : 0.6 + 0.4 * Math.sin(k * Math.PI / 2) + (k < 1 ? 0.15 * Math.sin(k * Math.PI) : 0), s = 34 * sc;
        if (e.img) c.drawImage(e.img, e.x - s / 2, e.y - s / 2, s, s * e.img.naturalHeight / e.img.naturalWidth); else { c.fillStyle = '#ffd43b'; c.strokeStyle = '#8a6d00'; c.lineWidth = 2; c.beginPath(); c.arc(e.x, e.y, 6 * sc, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillRect(e.x - 1, e.y - 12 * sc, 2, 6); }
        marker(c, e.x + 20, e.y - 16, e.no || (e.no = ++st.no)); }
      else if (e.missed) { c.save(); c.strokeStyle = '#ff4d4f'; c.lineWidth = 4; c.setLineDash([6, 5]); c.beginPath(); c.arc(e.x, e.y, 24, 0, 7); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(e.x - 30, e.y + 27, 60, 20); c.fillStyle = '#ffb3b3'; c.font = '800 13px system-ui'; c.textAlign = 'center'; c.fillText('Missed', e.x, e.y + 42); c.restore();
        if (e.img) { c.globalAlpha = 0.85; c.drawImage(e.img, e.x - 14, e.y - 14, 28, 28 * e.img.naturalHeight / e.img.naturalWidth); c.globalAlpha = 1; } else { c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(e.x, e.y, 6, 0, 7); c.fill(); } }
    });
    if (run) run.P.forEach(function (pts, i) {
      var col = COLORS[i % COLORS.length], pos = run.pos[i]; if (!pos) return;
      c.save(); c.strokeStyle = col; c.globalAlpha = 0.55; c.lineWidth = 2; c.beginPath(); var d = 0, drawn = false;
      for (var k = 1; k < pts.length && d < run.d[i]; k++) { var L = seg(pts[k - 1], pts[k]), f = Math.min(1, (run.d[i] - d) / (L || 1)); if (pts[k][2]) { c.moveTo(pts[k - 1][0], pts[k - 1][1]); c.lineTo(pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f); drawn = true; } d += L; }
      if (drawn) c.stroke(); c.restore();
      c.beginPath(); c.arc(pos[0], pos[1], 8, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke();
    });
  }
  function marker(c, x, y, n) { c.save(); c.translate(x, y); c.scale(1.45, 1.45); c.translate(-x, -y); c.beginPath(); c.moveTo(x - 11, y + 10); c.lineTo(x, y - 12); c.lineTo(x + 11, y + 10); c.closePath(); c.fillStyle = '#f5c537'; c.fill(); c.strokeStyle = '#111'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#111'; c.font = '900 12px system-ui'; c.textAlign = 'center'; c.fillText(n, x, y + 7); c.restore(); }
  function srRun(st, p) {
    if (st.running) return; st.running = true; st.tries++;
    var sc = st.sc, G = st.G, el = st.el, run = paths(sc, G, p); run.p = p;
    st.mask.getContext('2d').clearRect(0, 0, CW, st.ch); st.ev.forEach(function (e) { e.found = 0; e.missed = 0; e.no = 0; }); st.no = 0;
    el.querySelectorAll('.sc-pat').forEach(function (b) { b.disabled = true; b.classList.toggle('on', b.getAttribute('data-p') === p); });
    el.querySelector('#srFb').innerHTML = '<p class="lb-note">' + esc(PAT[p].name) + ' search: watch the searchers.</p><div class="lb-row"><button class="k-btn k-secondary" type="button" id="srSkip">Skip to the result</button></div>';
    var top = el.querySelector('.sc-stick'), tb = top.getBoundingClientRect(); if (tb.top < 0 || tb.bottom > innerHeight) top.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
    say(el, PAT[p].name + ' search started.');
    var lens = run.P.map(plen), longest = Math.max.apply(null, lens.concat([1])), pxPerM = G.w / sc.m, speed = 3 * pxPerM; // careful searching: about 3 meters a minute
    var minutes = longest / speed, dur = calm ? 0 : 5200, t0 = performance.now(), m = st.mask.getContext('2d'), lastD = run.P.map(function () { return 0; });
    run.d = run.P.map(function () { return 0; }); run.pos = run.P.map(function (pts) { return pts[0] ? [pts[0][0], pts[0][1]] : null; });
    m.save(); areaPath(m, G); m.clip(); m.fillStyle = '#000';
    function advance(frac) {
      run.P.forEach(function (pts, i) {
        var target = Math.min(lens[i], frac * longest), d = 0;
        for (var k = 1; k < pts.length; k++) {
          var a = pts[k - 1], b = pts[k], L = seg(a, b); if (!L) continue;
          var s0 = Math.max(lastD[i], d), s1 = Math.min(target, d + L);
          if (s1 > s0 && b[2]) for (var s = s0; s <= s1; s += run.r * 0.4) { var f = (s - d) / L; m.beginPath(); m.arc(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, run.r, 0, 7); m.fill(); }
          if (target >= d && target <= d + L) { var g = (target - d) / L; run.pos[i] = [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g]; }
          d += L;
        }
        lastD[i] = target; run.d[i] = target;
      });
      var md = m.getImageData(0, 0, CW, st.ch).data;
      st.ev.forEach(function (e) { if (!e.found && md[(Math.round(e.y) * CW + Math.round(e.x)) * 4 + 3] > 0) { e.found = performance.now(); } });
    }
    function finish() {
      m.restore(); st.running = false; cancelAnimationFrame(st.raf);
      st.ev.forEach(function (e) { if (!e.found) e.missed = 1; }); run.pos = run.P.map(function () { return null; }); srDraw(st, run);
      var found = st.ev.filter(function (e) { return e.found; }).length, cov = coverage(st);
      setStat(el, 'found', found + ' of ' + st.ev.length); setStat(el, 'cov', Math.round(cov * 100) + '%'); setStat(el, 'time', fmtTime(minutes));
      srFeedback(st, p, found, cov, minutes);
    }
    el.querySelector('#srSkip').onclick = function () { advance(1); finish(); };
    if (calm) { advance(1); return finish(); }
    (function tick(now) { if (!st.running) return; var f = Math.min(1, (now - t0) / dur); advance(f); srDraw(st, run); setStat(el, 'time', fmtTime(minutes * f)); if (f < 1) st.raf = requestAnimationFrame(tick); else finish(); })(t0);
  }
  function coverage(st) { var G = st.G, md = st.mask.getContext('2d').getImageData(0, 0, CW, st.ch).data, n = 0, c = 0; for (var y = Math.floor(G.y); y < G.y + G.h; y += 4) for (var x = Math.floor(G.x); x < G.x + G.w; x += 4) { if (G.t === 'circle' && Math.hypot(x - G.cx, y - G.cy) > G.R) continue; n++; if (md[(y * CW + x) * 4 + 3] > 0) c++; } return n ? c / n : 0; }
  function setStat(el, k, v) { var b = el.querySelector('[data-k=' + k + ']'); if (b) b.textContent = v; }
  function fmtTime(m) { if (m < 1) return 'under 1 min'; if (m < 90) return Math.round(m) + ' min'; return (Math.round(m / 6) / 10) + ' hours'; }
  function srFeedback(st, p, found, cov, minutes) {
    var sc = st.sc, el = st.el, ok = p === sc.ok, alt = !ok && sc.alt[p], total = st.ev.length, kind = ok ? 'ok' : alt ? 'alt' : 'no', body = '', missed = total - found;
    var pct = Math.round(cov * 100); if (missed) pct = Math.min(99, pct);
    setStat(el, 'cov', pct + '%');
    var result = '<p>You found <b>' + found + ' of ' + total + '</b>, searched <b>' + pct + '%</b> of the area, in about <b>' + fmtTime(minutes) + '</b>.' + (missed ? ' The red circles show what was missed.' : '') + '</p>';
    if (ok) body = '<p><b>' + PAT[p].name + '</b>: ' + PAT[p].use + '.</p>' + (p === 'wheel' ? '<p>See the gap? The wheel ' + (missed ? 'missed evidence between the spokes. That is why it is rarely used.' : 'leaves spaces between the spokes near the edge. That is why it is rarely used.') + '</p>' : p === 'grid' ? '<p>The second pass, at a right angle, caught what slipped between the first lines.</p>' : '');
    else if (alt) body = '<p>' + alt + '</p>';
    else {
      var why = { line: sc.n < 3 ? 'A line search needs many people walking side by side.' : sc.bg === 'room' ? 'A line of people walking side by side does not work in a room full of furniture.' : 'A line search is for large outdoor areas with many people.',
        grid: sc.bg === 'room' ? 'A grid is two line searches, and lines of people do not fit a room full of furniture.' : sc.n < 3 ? 'A grid needs lines of searchers, twice. With so few people, it is very slow.' : 'A grid is the most thorough, but it is slow. This small area does not need it.',
        spiral: sc.n > 3 ? 'A spiral uses only one searcher, so everyone else stands around and it takes far too long.' : sc.bg === 'room' ? 'A spiral needs an open area. Furniture is in the way here.' : 'A spiral is for one searcher in an open area.',
        zone: sc.bg === 'room' ? '' : 'Zones work best indoors, where each room or section is a natural zone.',
        wheel: 'A wheel is for small round areas, and it misses the spaces between spokes.' }[p];
      body = '<p>' + why + '</p>';
    }
    var head = ok ? '✓ Right: ' + PAT[p].name + ' search' : alt ? '✓ Also works: ' + PAT[p].name + ' search' : '✗ Not the best pattern here';
    if (!ok && !alt) st.firstWrong = true;
    var fbBox = el.querySelector('#srFb');
    fbBox.innerHTML = '<div class="lb-fb ' + kind + '" role="status"><b class="h">' + head + '</b>' + result + body + (kind === 'no' ? '<p>Try another pattern.</p>' : '') + '<div class="lb-row" id="srAct">' + spk(head + ' ' + txt(result + body)) + '</div></div>';
    say(el, txt(head + ' ' + result + body));
    var act = fbBox.querySelector('#srAct');
    function btn(label, cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'k-btn ' + cls; b.textContent = label; b.onclick = fn; act.insertBefore(b, act.lastChild); return b; }
    if (ok || alt) {
      if (!st.done) { st.done = true; var d = db().sr || {}; if (!st.firstWrong && st.tries === 1) d.score = (d.score || 0) + 1; else (d.miss = d.miss || []).push(st.idx); d.i = st.idx + 1; put('sr', d); }
      var last = st.idx + 1 >= SCN.length, nb = btn(last ? 'See Results' : 'Next Scene', 'k-primary', function () { if (last) srResults(el); else srScene(el, st.idx + 1); });
      btn('Try another pattern here', 'k-secondary', function () { unlock(); });
      setTimeout(function () { nb.focus({ preventScroll: true }); }, 30);
    } else { var tb = btn('Try another pattern', 'k-primary', function () { unlock(); }); setTimeout(function () { tb.focus({ preventScroll: true }); }, 30); }
    function unlock() { el.querySelectorAll('.sc-pat').forEach(function (b) { b.disabled = false; b.classList.remove('on'); }); fbBox.innerHTML = ''; var f = el.querySelector('.sc-pat'); if (f) f.focus({ preventScroll: true }); }
  }
  function srResults(el) {
    var d = db().sr || {}, sc = d.score || 0, miss = (d.miss || []).filter(function (x, i, a) { return a.indexOf(x) === i; });
    var h = '<div class="lb pk-res"><div class="lb-live" aria-live="polite"></div><h3 style="margin:0">Search the Scene: results</h3><p class="pk-score">' + sc + ' of ' + SCN.length + ' right on the first try</p>';
    h += miss.length ? '<p><b>Review these:</b></p><ul>' + miss.map(function (i) { var s = SCN[i]; return '<li>' + s.story + ' → <b>' + PAT[s.ok].name + '</b>: ' + PAT[s.ok].use + '.</li>'; }).join('') + '</ul>' : '<p>You picked the best pattern every time.</p>';
    h += '<p class="lb-note">The five patterns: line, grid, spiral, zone, and wheel. Search the scene is step 6 of the 7 S’s.</p><div class="lb-row"><button class="k-btn k-primary" type="button" data-go="again">' + (miss.length ? 'Try Again' : 'Play Again') + '</button></div></div>';
    el.innerHTML = h; put('sr', { best: Math.max(sc, (db().sr || {}).best || 0) }); say(el, sc + ' of ' + SCN.length + ' right on the first try.');
    el.querySelector('[data-go=again]').onclick = function () { put('sr', {}); srScene(el, 0); };
  }

  /* ================= SKETCH THE SCENE ================= */
  var RW = 18, RH = 10, RB = { x: 0.1, y: 0.1, w: 0.805, h: 0.8 };
  var ITEMS = [{ k: 'phone', name: 'Cell phone', x: 4, y: 4.5 }, { k: 'keys', name: 'Keys', x: 12.5, y: 8.6 }, { k: 'receipt', name: 'Receipt', x: 2.5, y: 8.8 }];
  ITEMS.forEach(function (it) { it.a = Math.round(Math.hypot(it.x, it.y) * 10) / 10; it.b = Math.round(Math.hypot(RW - it.x, it.y) * 10) / 10; });
  var PX = 34, MG = 36, SW = RW * PX + MG * 2, SH = RH * PX + MG * 2;
  function skHome(el) {
    css(); var st = { el: el, step: 0, measured: {}, placed: {}, arrow: 0, sel: null };
    var h = '<div class="lb"><div class="lb-live" aria-live="polite"></div><ol class="lb-steps" aria-label="Steps">' + ['Measure (rough sketch)', 'Draw to scale (final sketch)', 'North arrow', 'Key'].map(function (x, i) { return '<li data-st="' + i + '">' + (i + 1) + '. ' + x + '</li>'; }).join('') + '</ol>' +
      '<div class="sc-wrap"><div class="sc-stick"><div class="sc-cv" id="skPhoto"><canvas width="' + CW + '" height="506" role="img" aria-label="Top-down view of the living room with three numbered evidence markers"></canvas></div><div class="sc-cv" id="skSketch" style="display:none;background:#0f2a4a"><canvas width="' + SW + '" height="' + SH + '" role="img" aria-label="Your to-scale sketch of the room on graph paper, one square equals one foot"></canvas></div></div><div id="skSide"></div></div></div>';
    el.innerHTML = h; st.cv = el.querySelector('#skPhoto canvas'); st.ctx = st.cv.getContext('2d'); st.sk = el.querySelector('#skSketch canvas'); st.sx = st.sk.getContext('2d');
    Promise.all([load(IMG + 'scene-room-top.jpg')].concat(ITEMS.map(function (it) { return load(IMG + 'ev/' + it.k + '.png'); }))).then(function (im) {
      st.bg = im[0]; st.img = im.slice(1); var ch = st.bg ? Math.round(CW * st.bg.naturalHeight / st.bg.naturalWidth) : 506; st.cv.height = ch; st.ch = ch; skPhoto(st, null, 1); skMeasure(st);
    });
    st.cv.addEventListener('click', function (e) { if (st.step !== 0) return; var r = st.cv.getBoundingClientRect(), x = (e.clientX - r.left) * CW / r.width, y = (e.clientY - r.top) * st.ch / r.height; ITEMS.forEach(function (it, i) { var p = toPhoto(st, it.x, it.y); if (Math.hypot(p[0] - x, p[1] - y) < 34) measure(st, i); }); });
  }
  function toPhoto(st, fx, fy) { return [(RB.x + fx / RW * RB.w) * CW, (RB.y + fy / RH * RB.h) * st.ch]; }
  function skPhoto(st, tape, k) {
    var c = st.ctx; if (st.bg) c.drawImage(st.bg, 0, 0, CW, st.ch);
    var A = toPhoto(st, 0, 0), B = toPhoto(st, RW, 0);
    ITEMS.forEach(function (it, i) { var p = toPhoto(st, it.x, it.y), im = st.img[i]; if (im) { var s = 40; c.drawImage(im, p[0] - s / 2, p[1] - s / 2, s, s * im.naturalHeight / im.naturalWidth); } marker(c, p[0] + 26, p[1] - 14, i + 1); });
    Object.keys(st.measured).forEach(function (i) { tapeLine(st, +i, 1); });
    if (tape != null) tapeLine(st, tape, k);
    [[A, 'A'], [B, 'B']].forEach(function (q) { c.beginPath(); c.arc(q[0][0], q[0][1], 13, 0, 7); c.fillStyle = '#f5c537'; c.fill(); c.strokeStyle = '#111'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#111'; c.font = '900 15px system-ui'; c.textAlign = 'center'; c.fillText(q[1], q[0][0], q[0][1] + 5); c.textAlign = 'start'; });
  }
  function tapeLine(st, i, k) {
    var c = st.ctx, it = ITEMS[i], p = toPhoto(st, it.x, it.y), A = toPhoto(st, 0, 0), B = toPhoto(st, RW, 0);
    [[A, it.a], [B, it.b]].forEach(function (q) {
      var ex = q[0][0] + (p[0] - q[0][0]) * k, ey = q[0][1] + (p[1] - q[0][1]) * k;
      c.save(); c.strokeStyle = '#ffd43b'; c.lineWidth = 6; c.globalAlpha = 0.9; c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = '#111'; c.lineWidth = 1; c.setLineDash([2, 8]); c.stroke(); c.setLineDash([]);
      if (k >= 1) { var mx = (q[0][0] + p[0]) / 2, my = (q[0][1] + p[1]) / 2, t = q[1].toFixed(1) + ' ft'; c.font = '800 14px system-ui'; var w = c.measureText(t).width + 10; c.globalAlpha = 1; c.fillStyle = 'rgba(0,0,0,.78)'; c.fillRect(mx - w / 2, my - 11, w, 22); c.fillStyle = '#ffe38a'; c.textAlign = 'center'; c.fillText(t, mx, my + 5); }
      c.restore();
    });
  }
  function view(st, photo) { st.el.querySelector('#skPhoto').style.display = photo ? '' : 'none'; st.el.querySelector('#skSketch').style.display = photo ? 'none' : ''; }
  function steps(st) { st.el.querySelectorAll('.lb-steps li').forEach(function (li, i) { li.className = i < st.step ? 'done' : i === st.step ? 'on' : ''; }); }
  function side(st, h) { var s = st.el.querySelector('#skSide'); s.innerHTML = h; return s; }
  function notes(st) { return '<table class="sc-tbl"><caption class="lb-note" style="text-align:left">Rough sketch notes</caption><tr><th>#</th><th>Item</th><th>From A</th><th>From B</th></tr>' + ITEMS.map(function (it, i) { var m = st.measured[i]; return '<tr><td>' + (i + 1) + '</td><td>' + esc(it.name) + '</td><td class="sc-num">' + (m ? it.a.toFixed(1) + ' ft' : '…') + '</td><td class="sc-num">' + (m ? it.b.toFixed(1) + ' ft' : '…') + '</td></tr>'; }).join('') + '</table>'; }
  function skMeasure(st) {
    st.step = 0; steps(st);
    var s = side(st, '<p class="lb-q">Measure each item from two fixed points.</p><p>A and B are the two corners on the window wall. Stretch a tape measure from each corner to each numbered item. Click an item in the picture, or use the buttons.</p>' + spk('Measure each item from two fixed points. A and B are the two corners on the window wall. Stretch a tape measure from each corner to each numbered item.') +
      '<div class="lb-row">' + ITEMS.map(function (it, i) { return '<button class="k-btn k-secondary" type="button" data-m="' + i + '">📏 Measure #' + (i + 1) + '</button>'; }).join('') + '</div><div id="skNotes">' + notes(st) + '</div><div id="fpFb"></div>');
    s.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { measure(st, +b.getAttribute('data-m')); }; });
  }
  function measure(st, i) {
    if (st.measured[i] || st.anim) return; st.anim = true; var t0 = performance.now(), it = ITEMS[i];
    (function tick(now) { var k = calm ? 1 : Math.min(1, (now - t0) / 900); skPhoto(st, i, k); if (k < 1) return requestAnimationFrame(tick); st.anim = false; st.measured[i] = 1;
      var b = st.el.querySelector('[data-m="' + i + '"]'); if (b) { b.disabled = true; b.textContent = '✓ #' + (i + 1) + ' measured'; }
      st.el.querySelector('#skNotes').innerHTML = notes(st); say(st.el, it.name + ': ' + it.a.toFixed(1) + ' feet from A, ' + it.b.toFixed(1) + ' feet from B.');
      if (Object.keys(st.measured).length === ITEMS.length) { var f = st.el.querySelector('#fpFb'); f.innerHTML = '<div class="lb-fb ok" role="status"><b class="h">✓ Every item is measured</b><p>Each item is measured from <b>fixed points</b> that will not move, like the corners of the room. These notes and a quick drawing are the <b>rough sketch</b>, made at the scene. Next, use them to draw a neat sketch <b>to scale</b>.</p><div class="lb-row"><button class="k-btn k-primary" type="button" id="skGo">Draw it to scale</button></div></div>'; f.querySelector('#skGo').onclick = function () { skDraw(st); }; f.querySelector('#skGo').focus({ preventScroll: true }); }
    })(t0);
  }
  function fromSketch(px, py) { return [(px - MG) / PX, (py - MG) / PX]; }
  function toSketch(fx, fy) { return [MG + fx * PX, MG + fy * PX]; }
  function drawSketch(st, arcs) {
    var c = st.sx; c.fillStyle = '#0f2a4a'; c.fillRect(0, 0, SW, SH);
    c.strokeStyle = 'rgba(160,200,255,.18)'; c.lineWidth = 1; for (var x = 0; x <= RW; x++) { c.beginPath(); c.moveTo(MG + x * PX, MG); c.lineTo(MG + x * PX, MG + RH * PX); c.stroke(); } for (var y = 0; y <= RH; y++) { c.beginPath(); c.moveTo(MG, MG + y * PX); c.lineTo(MG + RW * PX, MG + y * PX); c.stroke(); }
    c.strokeStyle = '#dbe8ff'; c.lineWidth = 4; c.strokeRect(MG, MG, RW * PX, RH * PX);
    c.fillStyle = '#9fc3ff'; [[1.6, 4.9], [9.8, 5.2]].forEach(function (w) { c.fillRect(MG + w[0] * PX, MG - 4, w[1] * PX, 8); });
    c.fillStyle = '#dbe8ff'; c.font = '700 12px system-ui'; c.fillText('windows', MG + 1.6 * PX, MG - 10); c.fillText('windows', MG + 9.8 * PX, MG - 10); c.fillText('1 square = 1 foot', MG, SH - 10);
    [[0, 'A'], [RW, 'B']].forEach(function (q) { var p = toSketch(q[0], 0); c.beginPath(); c.arc(p[0], p[1], 11, 0, 7); c.fillStyle = '#f5c537'; c.fill(); c.fillStyle = '#111'; c.font = '900 13px system-ui'; c.textAlign = 'center'; c.fillText(q[1], p[0], p[1] + 5); c.textAlign = 'start'; });
    if (arcs) arcs.forEach(function (a) { var it = ITEMS[a.i], A = toSketch(0, 0), B = toSketch(RW, 0); c.save(); c.strokeStyle = 'rgba(255,212,59,.85)'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.arc(A[0], A[1], it.a * PX * a.k, 0, Math.PI / 2); c.stroke(); c.beginPath(); c.arc(B[0], B[1], it.b * PX * a.k, Math.PI / 2, Math.PI); c.stroke(); c.restore(); });
    Object.keys(st.placed).forEach(function (i) { var p = st.placed[i], q = toSketch(p[0], p[1]); c.beginPath(); c.arc(q[0], q[1], 13, 0, 7); c.fillStyle = st.sel === +i ? '#fff' : (p.ok ? '#69db7c' : '#f5c537'); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#111'; c.font = '900 13px system-ui'; c.textAlign = 'center'; c.fillText(+i + 1, q[0], q[1] + 5); c.textAlign = 'start'; });
    if (st.step >= 2) { c.save(); c.translate(MG + RW * PX - 44, MG + 56); c.rotate(st.arrow * Math.PI / 180); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -18); c.lineTo(8, 10); c.lineTo(0, 5); c.lineTo(-8, 10); c.closePath(); c.fill(); c.font = '900 12px system-ui'; c.textAlign = 'center'; c.fillText('N', 0, -22); c.restore(); }
  }
  function skDraw(st) {
    st.step = 1; steps(st); view(st, false);
    var s = side(st, '<p class="lb-q">Put each item on the sketch, to scale.</p><p>Pick an item, then click the graph paper where it goes. One square is one foot. Use both measurements: the item is the one spot that is the right distance from <b>A</b> and from <b>B</b>.</p><p class="lb-note">Keyboard: pick an item, then use the arrow keys to move it half a foot at a time.</p>' + spk('Put each item on the sketch, to scale. One square is one foot. The item is the one spot that is the right distance from A and from B.') +
      '<div class="sc-chips">' + ITEMS.map(function (it, i) { return '<button class="sc-chip" type="button" data-s="' + i + '"><i>' + (i + 1) + '</i>' + esc(it.name) + '</button>'; }).join('') + '</div>' + notes(st) +
      '<div class="lb-row"><button class="k-btn k-primary" type="button" id="skChk" disabled>Check Answer</button><button class="k-btn k-tertiary" type="button" id="skHelp">Show me how</button></div><div id="fpFb"></div>');
    drawSketch(st);
    function pick(i) { st.sel = i; s.querySelectorAll('.sc-chip').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-s') === i); }); if (!st.placed[i]) { st.placed[i] = [RW / 2, RH / 2]; } drawSketch(st); upd(); st.sk.focus({ preventScroll: true }); say(st.el, 'Item ' + (i + 1) + ' picked. Click the sketch or use the arrow keys.'); }
    function upd() { s.querySelector('#skChk').disabled = Object.keys(st.placed).length < ITEMS.length; }
    s.querySelectorAll('.sc-chip').forEach(function (b) { b.onclick = function () { pick(+b.getAttribute('data-s')); }; });
    st.sk.tabIndex = 0;
    st.sk.onclick = function (e) { if (st.step !== 1 || st.sel == null) return; var r = st.sk.getBoundingClientRect(), f = fromSketch((e.clientX - r.left) * SW / r.width, (e.clientY - r.top) * SH / r.height); f = [Math.max(0, Math.min(RW, Math.round(f[0] * 2) / 2)), Math.max(0, Math.min(RH, Math.round(f[1] * 2) / 2))]; st.placed[st.sel] = f; drawSketch(st); upd(); };
    st.sk.onkeydown = function (e) { if (st.step !== 1 || st.sel == null) return; var p = st.placed[st.sel], d = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] }[e.key]; if (!d) return; e.preventDefault(); st.placed[st.sel] = [Math.max(0, Math.min(RW, p[0] + d[0])), Math.max(0, Math.min(RH, p[1] + d[1]))]; drawSketch(st); var q = st.placed[st.sel]; say(st.el, q[0] + ' feet across, ' + q[1] + ' feet down.'); };
    s.querySelector('#skHelp').onclick = function () { arcsAnim(st, ITEMS.map(function (x, i) { return i; }), function () { ITEMS.forEach(function (it, i) { st.placed[i] = [it.x, it.y]; st.placed[i].ok = 1; }); drawSketch(st); upd();
      fbk(st, 'alt', 'Here is how', '<p>Draw an arc (part of a circle) from A as long as the first measurement, and one from B as long as the second. The item is where the two arcs cross. This is how a sketch is built from two measurements.</p>'); st.helped = true; doneBtn(); }); };
    s.querySelector('#skChk').onclick = function () {
      var bad = []; ITEMS.forEach(function (it, i) { var p = st.placed[i], da = Math.abs(Math.hypot(p[0], p[1]) - it.a), dbb = Math.abs(Math.hypot(RW - p[0], p[1]) - it.b); p.ok = da < 0.9 && dbb < 0.9; if (!p.ok) bad.push(i); });
      st.sel = null; drawSketch(st);
      if (!bad.length) { fbk(st, 'ok', '✓ Right: every item is in place', '<p>Each item sits where its two measurements meet. A sketch drawn to scale shows exactly where everything was, even after the scene is cleaned up.</p>'); doneBtn(); return; }
      st.missed = true; arcsAnim(st, bad, function () { fbk(st, 'no', '✗ Not quite: #' + bad.map(function (i) { return i + 1; }).join(' and #'), '<p>The dashed arcs show every spot that is the right distance from A and from B. The item belongs where its two arcs cross. Move it there and check again.</p>'); });
    };
    function doneBtn() { var f = st.el.querySelector('#fpFb .lb-row'); var b = document.createElement('button'); b.className = 'k-btn k-primary'; b.type = 'button'; b.textContent = 'Next: north arrow'; b.onclick = function () { skArrow(st); }; f.insertBefore(b, f.firstChild); b.focus({ preventScroll: true }); }
  }
  function arcsAnim(st, list, done) { var t0 = performance.now(); (function tick(now) { var k = calm ? 1 : Math.min(1, (now - t0) / 1100); drawSketch(st, list.map(function (i) { return { i: i, k: k }; })); if (k < 1) requestAnimationFrame(tick); else done(); })(t0); }
  function fbk(st, kind, head, body) { var f = st.el.querySelector('#fpFb'); f.innerHTML = '<div class="lb-fb ' + kind + '" role="status"><b class="h">' + head + '</b>' + body + '<div class="lb-row">' + spk(head + ' ' + body) + '</div></div>'; say(st.el, txt(head + ' ' + body)); }
  function skArrow(st) {
    st.step = 2; steps(st); drawSketch(st);
    var s = side(st, '<p class="lb-q">Add the north arrow.</p><p>The windows on the top wall face <b>east</b>. Turn the arrow so it points <b>north</b>.</p>' + spk('Add the north arrow. The windows on the top wall face east. Turn the arrow so it points north.') +
      '<div class="sc-arrow"><button class="k-btn k-secondary" type="button" id="skL" aria-label="Turn left">⟲ Turn</button><svg viewBox="-40 -40 80 80" aria-hidden="true"><circle r="36" fill="none" stroke="currentColor" stroke-opacity=".3"/><path d="M0 -30L10 12 0 6 -10 12z" fill="currentColor"/><text y="-32" text-anchor="middle" font-size="11" font-weight="900" fill="currentColor">N</text></svg><button class="k-btn k-secondary" type="button" id="skR" aria-label="Turn right">Turn ⟳</button></div><p class="lb-note" id="skDir">The arrow points up.</p>' +
      '<div class="lb-row"><button class="k-btn k-primary" type="button" id="skChk">Check Answer</button></div><div id="fpFb"></div>');
    var svg = s.querySelector('.sc-arrow svg'), DIR = { 0: 'up', 45: 'up and right', 90: 'right', 135: 'down and right', 180: 'down', 225: 'down and left', 270: 'left', 315: 'up and left' };
    function turn(d) { st.arrow = (st.arrow + d + 360) % 360; svg.style.transform = 'rotate(' + st.arrow + 'deg)'; s.querySelector('#skDir').textContent = 'The arrow points ' + DIR[st.arrow] + '.'; drawSketch(st); say(st.el, 'The arrow points ' + DIR[st.arrow] + '.'); }
    s.querySelector('#skL').onclick = function () { turn(-45); }; s.querySelector('#skR').onclick = function () { turn(45); };
    s.querySelector('#skChk').onclick = function () {
      if (st.arrow === 270) { fbk(st, 'ok', '✓ Right: north is to the left', '<p>Facing the windows means facing east. North is a quarter turn to your left. Every sketch needs a <b>north arrow</b>, so anyone can line it up with the real scene.</p>'); var f = st.el.querySelector('#fpFb .lb-row'), b = document.createElement('button'); b.className = 'k-btn k-primary'; b.type = 'button'; b.textContent = 'Next: the key'; b.onclick = function () { skKey(st); }; f.insertBefore(b, f.firstChild); b.focus({ preventScroll: true }); return; }
      st.missed = true; fbk(st, 'no', '✗ Not quite', '<p>' + (st.arrow === 0 ? 'Up is the window wall, and the windows face east, so up is <b>east</b>.' : st.arrow === 90 ? 'Right is a quarter turn clockwise from east. That is <b>south</b>.' : 'Start from east (the window wall, up). North is a quarter turn counterclockwise from east.') + ' Turn the arrow and check again.</p>');
    };
  }
  function skKey(st) {
    st.step = 3; steps(st); view(st, true);
    var opts = ['Cell phone', 'Keys', 'Receipt', 'Wallet'];
    var s = side(st, '<p class="lb-q">Finish the key (legend).</p><p>The key tells what each number on the sketch means.</p>' + spk('Finish the key. The key tells what each number on the sketch means.') +
      '<div class="sc-key">' + ITEMS.map(function (it, i) { return '<label>#' + (i + 1) + ' <select data-i="' + i + '"><option value="">Choose…</option>' + opts.map(function (o) { return '<option>' + o + '</option>'; }).join('') + '</select></label>'; }).join('') + '</div>' +
      '<div class="lb-row"><button class="k-btn k-primary" type="button" id="skChk">Check Answer</button></div><div id="fpFb"></div>');
    s.querySelector('#skChk').onclick = function () {
      var bad = 0; s.querySelectorAll('select').forEach(function (x) { var ok = x.value === ITEMS[+x.getAttribute('data-i')].name; x.className = ok ? 'good' : 'bad'; if (!ok) bad++; });
      if (bad) { st.missed = true; fbk(st, 'no', '✗ Not quite', '<p>Look back at the photo: each yellow marker number sits next to its item. Fix the red ones and check again.</p>'); return; }
      s.querySelectorAll('select').forEach(function (x) { x.disabled = true; }); this.remove();
      finish(st);
    };
  }
  function finish(st) {
    st.step = 4; steps(st); view(st, false); drawSketch(st);
    var c = st.sx; c.save(); c.fillStyle = 'rgba(0,0,0,.6)'; var kx = MG + RW * PX - 250, ky = MG + 10; c.fillRect(kx, ky, 150, 66); c.fillStyle = '#fff'; c.font = '800 12px system-ui'; c.fillText('KEY', kx + 8, ky + 16); c.font = '600 12px system-ui'; ITEMS.forEach(function (it, i) { c.fillText((i + 1) + '  ' + it.name, kx + 8, ky + 32 + i * 14); }); c.restore();
    var d = db(); d.sk = { done: 1 }; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
    fbk(st, 'ok', '✓ Sketch finished', '<p>Your sketch has the three things every crime scene sketch needs: <b>measurements</b>, a <b>north arrow</b>, and a <b>key</b>. At the scene, investigators make the <b>rough sketch</b> with measurements. The neat <b>final sketch</b> is drawn to scale later.</p>' + (st.missed || st.helped ? '<p class="lb-note">Try it again any time for a clean run.</p>' : ''));
    var f = st.el.querySelector('#fpFb .lb-row'), b = document.createElement('button'); b.className = 'k-btn k-primary'; b.type = 'button'; b.textContent = 'Sketch Again'; b.onclick = function () { skHome(st.el); }; f.insertBefore(b, f.firstChild);
  }

  FS.labs.search = { u: 2, lesson: '2.4', name: 'Search the Scene', blurb: 'Pick a search pattern, then watch the searchers. See what each pattern finds, misses, and how long it takes.', render: function (el) { srHome(el); } };
  FS.labs.sketch = { u: 2, lesson: '2.4', name: 'Sketch the Scene', blurb: 'Measure evidence from two corners, draw it to scale, and add the north arrow and key.', render: function (el) { skHome(el); } };
})();

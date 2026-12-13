/* asl.cool/carcare: mistake replays (2026-12-13, Colleen: on every study site, after a wrong answer show the student's OWN pick
   next to the right one, with the exact point where they differ; already live on Algebra 2 and Geometry).

   CC.replay.html(q, v, o) → the "🔎 Your pick vs. the right one" card, or '' (right answer, or nothing picked)
     q = an app.js question, v = what she picked (a choice index, or a list for mark-all), o.probs = app.js multiProbs(q, v).list
   CC.replay.talk(q, v)    → the words the card's 🔊 reads
   CC.replay.gauge(q, v)   → { type, pick, right, svg } for a number question (psi, ft-lb, inches, quarts, miles, and more), or null
   CC.replay.parse(text)   → { kind, v, lo, hi, n } (one quantity with a unit) or null
   CC.replay.diff(a, b)    → word-level diff: { a: [[word, changed]], b: [[word, changed]], common: n }
   Uses the shared look from ../kit/mistake.js (KMIST.css: .kmx, .kmx-row, .kmx-diff). Every word on the card comes from the
   question's own data: the exact choice text she saw, each choice's own why, the fix line, and numbers parsed from the choices.
   The class answer is always the ✓. Nothing is saved or sent. Reduced motion: every row and the final gauge show at once. */
window.CC = window.CC || {};
(function () {
  var PINK = '#ff7b8f', GREEN = '#6fdc8c', YEL = '#f5c537';
  var CSS = '' +
    '.ccrp .kmx-row{grid-template-columns:minmax(150px,36%) 1fr auto}' +
    '.ccrp .kmx-row b{font-size:17px;line-height:1.35}.ccrp .kmx-row .kmx-math{font-size:16px;line-height:1.45}' +
    '.ccrp .rpcl{display:block;margin-top:4px;font-weight:800}.ccrp .rpcl:first-child{margin-top:0}' +
    '.ccrp .kmx-diff li{line-height:1.5}.ccrp .kmx-diff .rpvs{color:var(--k-mute,#a4aaca);font-weight:700;margin:0 4px}' +
    '.ccrp .rpq{font-style:normal}.ccrp .rpnote{margin:8px 0 0;font-size:15px;color:var(--k-mute,#a4aaca)}' +
    '.ccrp .rpg{margin:10px 0 0;opacity:0;animation:kmxin .5s ease-out forwards}' +
    '.ccrp .rpg svg{display:block;width:100%;max-width:560px;height:auto;border-radius:10px}' +
    '.ccrp .rpctl{margin-top:8px}.ccrp .rpg .kmx-key{font-size:15px;font-weight:700;color:var(--k-ink,#eef0fa)}' +
    '.cv .ccrp .rpg .kmx-key{color:#2d3b45}.cv .exbtn{color:#4a3500;background:#fff3c4;border-color:#b8860b}.cv .exbtn[aria-expanded="true"]{background:#f5c537;color:#2a1f00}' +
    '.rp-mv{animation:rpmv 1.1s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--d,0s)}' +
    '.rp-rot{animation:rprot 1.3s cubic-bezier(.2,.8,.3,1) both;animation-delay:var(--d,0s);transform-box:view-box;transform-origin:var(--o)}' +
    '.rp-sx{animation:rpsx 1s ease-out both;animation-delay:var(--d,0s);transform-box:fill-box;transform-origin:left center}' +
    '.rp-fd{animation:rpfd .45s ease-out both;animation-delay:var(--d,0s)}' +
    '@keyframes rpmv{from{transform:translateX(var(--dx,0px))}}@keyframes rprot{from{transform:rotate(var(--r,0deg))}}' +
    '@keyframes rpsx{from{transform:scaleX(0)}}@keyframes rpfd{from{opacity:0}}' +
    /* the Canvas look is a white page: the same card, in its colors */
    '.cv .ccrp{background:#fff6f8;border-color:#e8a3b1;color:#2d3b45}.cv .ccrp .kmx-sub,.cv .ccrp .rpnote,.cv .ccrp .kmx-diff .rpvs{color:#4a5a66}' +
    '.cv .ccrp .kmx-row,.cv .ccrp .kmx-diff li{background:#fff;border:1px solid #d5dbe0}.cv .ccrp .kmx-row.no{border-left:5px solid #c4314b}.cv .ccrp .kmx-row.ok{border-left:5px solid #0b6b3a}' +
    '.cv .ccrp .kmx-row .kmx-tag{color:#4a5a66}.cv .ccrp .kmx-row.no .kmx-res,.cv .ccrp .kmx-diff .y{color:#a1061a}.cv .ccrp .kmx-row.ok .kmx-res,.cv .ccrp .kmx-diff .r{color:#0b6b3a}' +
    '@media (max-width:620px){.ccrp .kmx-row{grid-template-columns:1fr auto}}' +
    '@media (prefers-reduced-motion:reduce){.ccrp .rpg,.rp-mv,.rp-rot,.rp-sx,.rp-fd{animation:none!important;opacity:1}}';
  function css() {
    if (window.KMIST) KMIST.css();
    if (document.getElementById('ccrpcss')) return;
    var s = document.createElement('style'); s.id = 'ccrpcss'; s.textContent = CSS; document.head.appendChild(s);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function strip(h) { return String(h == null ? '' : h).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'); }
  function say(text, label) {
    if (CC.sayBtn) return CC.sayBtn(text, label);
    return '<button class="say" type="button" data-say="' + esc(text) + '" aria-label="Read aloud">🔊 <span>' + label + '</span></button>';
  }

  /* a why that has "For your class ... On a real car / In real shops ..." keeps both parts, each on its own line */
  function whyHtml(h) {
    h = String(h || '');
    var m = /^([\s\S]*?)(?:<b>)?For your class(?::|,)?(?:<\/b>)?\s*([\s\S]*?)\s*(?:<b>)?(On a real car|In real shops|On real cars|In the real world)(?::|,)?(?:<\/b>)?\s*([\s\S]*)$/.exec(h);
    if (!m || !m[2]) return h;
    return (m[1].trim() ? '<span class="rpcl">' + m[1].trim() + '</span>' : '') + '<span class="rpcl">📚 For your class:</span>' + m[2] + '<span class="rpcl">🚗 ' + m[3] + ':</span>' + m[4];
  }

  /* ---------- word-level diff ---------- */
  var STOP = ' a an the of to and or is it its it’s it\'s in on for with at by be are as that this your you from so but its into than then when do does can will just like about ';
  function words(t) { return String(t || '').split(/\s+/).filter(Boolean); }
  function norm(w) { return w.toLowerCase().replace(/^[(“"‘'¿]+/, '').replace(/[)”"’',.;:!?]+$/, ''); }
  /* words for the diff: a hyphenated word splits into its parts (Under-inflated → Under / inflated), each remembering what follows it */
  function toks(t) {
    var out = [];
    words(t).forEach(function (w) {
      while (/([A-Za-z])-([A-Za-z])/.test(w)) w = w.replace(/([A-Za-z])-([A-Za-z])/, '$1\u0001$2');
      var parts = w.split('\u0001');
      parts.forEach(function (p, k) { out.push([p, k < parts.length - 1 ? '-' : ' ']); });
    });
    return out;
  }
  function diff(a, b) {
    var A = toks(a), B = toks(b), na = A.map(function (x) { return norm(x[0]); }), nb = B.map(function (x) { return norm(x[0]); }), i, j, L = [];
    for (i = 0; i <= A.length; i++) { L.push([]); for (j = 0; j <= B.length; j++) L[i].push(0); }
    for (i = A.length - 1; i >= 0; i--) for (j = B.length - 1; j >= 0; j--) L[i][j] = na[i] === nb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var ka = A.map(function () { return true; }), kb = B.map(function () { return true; }), common = 0, cw = 0;
    i = 0; j = 0;
    while (i < A.length && j < B.length) {
      if (na[i] === nb[j]) { ka[i] = kb[j] = false; common++; if (STOP.indexOf(' ' + na[i] + ' ') < 0) cw++; i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
    }
    return { a: A.map(function (w, k) { return [w[0], ka[k], w[1]]; }), b: B.map(function (w, k) { return [w[0], kb[k], w[1]]; }), common: common, content: cw };
  }
  /* the words, with each changed run wrapped in span.cls; long answers keep one word of context around each run */
  function marked(list, cls) {
    var long = list.length > 12, out = '', open = false, k;
    for (k = 0; k < list.length; k++) {
      var w = list[k], near = (list[k - 1] && list[k - 1][1]) || (list[k + 1] && list[k + 1][1]), sep = k < list.length - 1 ? w[2] : '';
      if (long && !w[1] && !near) { if (open) { out += '</span>'; open = false; } if (!/… $/.test(out)) out += '… '; continue; }
      if (w[1] && !open) { out += '<span class="' + cls + '">'; open = true; }
      if (!w[1] && open) { var end = out.slice(-1); out = end === ' ' || end === '-' ? out.slice(0, -1) + '</span>' + end : out + '</span>'; open = false; }
      out += esc(w[0]) + sep;
    }
    if (open) out += '</span>';
    return out.trim();
  }
  function changedWords(list) { return list.filter(function (w) { return w[1]; }).map(function (w) { return w[0]; }); }

  /* ---------- quantities: one number with a unit ---------- */
  var UNITS = [
    ['psi', /^\s*psi\b/i, 'psi', 1], ['ftlb', /^\s*(ft-?\s?lbs?|foot-?\s?pounds?|lb-?\s?ft)\b/i, 'ft-lb', 1],
    ['inch', /^\s*(inch|inches|in\.)(?![a-z])/i, 'in', 1], ['inch', /^\s*"/, 'in', 1],
    ['quart', /^\s*(quarts?|qts?)\b/i, 'qt', 1], ['quart', /^\s*gallons?\b/i, 'gal', 4], ['quart', /^\s*cups?\b/i, 'cup', 0.25],
    ['miles', /^\s*miles?\b/i, 'miles', 1], ['mph', /^\s*mph\b/i, 'mph', 1], ['db', /^\s*(decibels?|dB)\b/i, 'dB', 1],
    ['degF', /^\s*°\s?F\b/, '°F', 1], ['pct', /^\s*%/, '%', 1]];
  function big(s) { return /^\d{4,}$/.test(s) ? fmtN(+s) : s; }      /* 10000 → 10,000 (the comma was taken out to read it) */
  function num(s) { var f = /^(\d+)\/(\d+)$/.exec(s); return f ? +f[1] / +f[2] : +s; }
  function parse(text) {
    var t = strip(text).replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/[–—]/g, '-');
    if (/less than|\bdrain\b/i.test(t)) return null;
    t = t.replace(/\bhalf an? (quart|inch)/i, '1/2 $1');
    var re = /\d+(?:\.\d+)?(?:\/\d+)?/g, m, N = [];
    while ((m = re.exec(t))) N.push({ s: m[0], i: m.index, e: m.index + m[0].length });
    if (!N.length || N.length > 2) return null;
    var lo = null, last = N[N.length - 1];
    if (N.length === 2) { if (!/^\s*(-|to)\s*$/.test(t.slice(N[0].e, N[1].i))) return null; lo = num(N[0].s); }
    if (/^[A-Za-z]/.test(t.slice(last.e)) && !/^\s*(inch|inches|in\.|quarts?|qts?|gallons?|cups?|miles?|mph|psi|decibels?|dB|ft|foot|lb)/i.test(t.slice(last.e))) return null;
    if (N[0].i > 0 && /[A-Za-z0-9\/]$/.test(t.slice(0, N[0].i))) return null;      /* 5W-30, P215, DOT3 */
    var rest = t.slice(last.e), v = num(last.s);
    for (var k = 0; k < UNITS.length; k++) {
      var U = UNITS[k];
      if (U[1].test(rest)) {
        var kind = U[0];
        if (kind === 'inch' && v > 1) kind = 'inchbig';
        return { kind: kind, v: v * U[3], lo: lo === null ? null : lo * U[3], n: (lo === null ? '' : big(N[0].s) + ' to ') + big(last.s) + ' ' + U[2], u: U[2], f: U[3] };
      }
    }
    if (lo === null && /^\d{4}$/.test(last.s) && v >= 1900 && v <= 2099) return { kind: 'year', v: v, lo: null, n: last.s, u: '', f: 1 };
    return null;
  }
  var TIRE = /\b(P|LT)?\d{3}\/\d{2}\s?R\d{2}\b/;
  /* the question's number kind: the right answer's kind, when at least half the choices (and at least 2) share it */
  function qKind(q) {
    if (q.type || !q.choices || TIRE.test(strip(q.q))) return null;
    var P = q.choices.map(function (c) { return parse(c.t); }), R = P[q.ans];
    if (!R) return null;
    var same = P.filter(function (p) { return p && p.kind === R.kind; }).length;
    if (same < 2 || same * 2 < q.choices.length) return null;
    return { kind: R.kind, P: P };
  }
  function gtype(kind, q) {
    if (kind === 'inch') return /tread|bald/i.test(strip(q.q)) ? 'tread' : 'ruler';
    return { psi: 'pressure', ftlb: 'torque', quart: 'quart', miles: 'miles' }[kind] || 'line';
  }

  /* ---------- the gauges (svg). Values all come from parse() of the choices; the question's own number shows in yellow. ---------- */
  function niceStep(span, n) { var raw = span / (n || 5), p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
  function fmtN(v) { var r = Math.round(v * 100) / 100; return String(r).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function T(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 14) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.f || '#eef0fa') + '" text-anchor="' + (o.a || 'middle') + '">' + esc(s) + '</text>'; }
  function label(m) { return (m.cls === 'p' ? '✗ Yours: ' : m.cls === 'r' ? '✓ Answer: ' : '') + m.txt; }
  function col(m) { return m.cls === 'p' ? PINK : m.cls === 'r' ? GREEN : YEL; }
  /* a horizontal scale (ruler, dipstick, mileage line, number line); markers are points, or bands for a range like 3,000 to 5,000 */
  function hscale(o) {
    var W = 560, x0 = 46, x1 = 500, H = 186, yb = 96, X = function (v) { return x0 + (v - o.lo) / (o.hi - o.lo) * (x1 - x0); }, s = '', v;
    s += '<rect width="' + W + '" height="' + H + '" rx="12" fill="#0e1124"/>' + T(16, 22, o.title, { a: 'start', s: 14, f: '#c9cede' });
    if (o.body === 'ruler') s += '<rect x="' + (x0 - 14) + '" y="' + yb + '" width="' + (x1 - x0 + 28) + '" height="34" rx="4" fill="#e9d9a6" stroke="#b89d52"/>';
    else if (o.body === 'stick') s += '<circle cx="' + (x0 - 18) + '" cy="' + (yb + 8) + '" r="12" fill="none" stroke="#c9cede" stroke-width="5"/><rect x="' + (x0 - 6) + '" y="' + yb + '" width="' + (x1 - x0 + 22) + '" height="16" rx="8" fill="#b8bfd0"/>';
    else s += '<line x1="' + x0 + '" y1="' + yb + '" x2="' + x1 + '" y2="' + yb + '" stroke="#8d94c8" stroke-width="3"/>';
    var tickC = o.body === 'ruler' ? '#3a2a00' : o.body === 'stick' ? '#2a2f4a' : '#8d94c8', labC = o.body === 'ruler' ? '#3a2a00' : '#c9cede', ly = o.body === 'ruler' ? yb + 30 : yb + 34;
    for (v = o.lo; v <= o.hi + 1e-9; v += o.minor) {
      var major = Math.abs(Math.round((v - o.lo) / o.major) * o.major - (v - o.lo)) < 1e-6, x = X(v).toFixed(1);
      s += '<line x1="' + x + '" y1="' + yb + '" x2="' + x + '" y2="' + (yb + (major ? 16 : 8)) + '" stroke="' + tickC + '" stroke-width="' + (major ? 2 : 1) + '"/>';
      if (major) s += T(x, ly, o.fmt(v), { s: 12, f: labC });
    }
    s += T(W / 2, H - 8, o.unit, { s: 12, f: '#a4aaca' });
    o.marks.forEach(function (m, k) {
      var c = col(m), ty = m.cls === 'q' ? yb + 66 : k === 0 ? 46 : 70, d = 0.3 + k * 0.5;
      if (m.lo !== null && m.lo !== undefined) {
        var bx = X(m.lo), bw = Math.max(4, X(m.v) - bx), by = m.cls === 'p' ? yb - 26 : yb - 14;
        s += '<rect x="' + bx.toFixed(1) + '" y="' + by + '" width="' + bw.toFixed(1) + '" height="10" rx="4" fill="' + c + '" class="rp-sx" style="--d:' + d + 's"/>';
        s += '<g class="rp-fd" style="--d:' + (d + 0.8) + 's">' + T(Math.min(W - 70, Math.max(70, bx + bw / 2)), ty, label(m), { s: 14, f: c, w: 800 }) + '</g>';
        return;
      }
      var mx = X(m.v), dx = (X(o.lo) - mx).toFixed(1), tipY = m.cls === 'q' ? yb + 40 : yb - 6, tri = m.cls === 'q' ? (mx - 7) + ',' + (tipY + 10) + ' ' + (mx + 7) + ',' + (tipY + 10) + ' ' + mx + ',' + tipY : (mx - 8) + ',' + (tipY - 12) + ' ' + (mx + 8) + ',' + (tipY - 12) + ' ' + mx + ',' + tipY;
      s += '<g class="rp-mv" style="--dx:' + dx + 'px;--d:' + d + 's"><line x1="' + mx.toFixed(1) + '" y1="' + (m.cls === 'q' ? yb : yb - 18) + '" x2="' + mx.toFixed(1) + '" y2="' + (yb + (o.body === 'line' ? 12 : 34)) + '" stroke="' + c + '" stroke-width="3"' + (m.cls === 'p' ? ' stroke-dasharray="5 3"' : '') + '/><polygon points="' + tri + '" fill="' + c + '"/></g>';
      s += '<g class="rp-fd" style="--d:' + (d + 0.9) + 's">' + T(Math.min(W - 80, Math.max(80, mx)), ty + (m.cls === 'q' ? 0 : 0), label(m), { s: 14, f: c, w: 800 }) + '</g>';
    });
    return { svg: s, H: H };
  }
  /* a round dial (tire pressure gauge, torque wrench scale): 0 on the left, the top value on the right */
  function dial(o) {
    var W = 560, H = 224, cx = 280, cy = 176, r = 128, s = '', v, ang = function (x) { return Math.PI - Math.PI * (x - o.lo) / (o.hi - o.lo); };
    s += '<rect width="' + W + '" height="' + H + '" rx="12" fill="#0e1124"/>' + T(16, 22, o.title, { a: 'start', s: 14, f: '#c9cede' });
    s += '<path d="M' + (cx - r) + ' ' + cy + ' A' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + cy + '" fill="#1b1e3a" stroke="#8d94c8" stroke-width="4"/>';
    for (v = o.lo; v <= o.hi + 1e-9; v += o.minor) {
      var a = ang(v), major = Math.abs(Math.round((v - o.lo) / o.major) * o.major - (v - o.lo)) < 1e-6, r2 = r - (major ? 16 : 8);
      s += '<line x1="' + (cx + r * Math.cos(a)).toFixed(1) + '" y1="' + (cy - r * Math.sin(a)).toFixed(1) + '" x2="' + (cx + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (cy - r2 * Math.sin(a)).toFixed(1) + '" stroke="#c9cede" stroke-width="' + (major ? 2.5 : 1) + '"/>';
      if (major) s += T((cx + (r - 30) * Math.cos(a)).toFixed(1), (cy - (r - 30) * Math.sin(a) + 5).toFixed(1), fmtN(v), { s: 12, f: '#c9cede' });
    }
    s += T(cx, cy - 40, o.unit, { s: 15, f: '#a4aaca', w: 800 });
    o.marks.forEach(function (m, k) {
      var a = ang(m.v), c = col(m), d = 0.3 + k * 0.5, len = r - 22, deg = (Math.PI - a) * 180 / Math.PI;
      s += '<g class="rp-rot" style="--r:' + (-deg).toFixed(1) + 'deg;--o:' + cx + 'px ' + cy + 'px;--d:' + d + 's"><line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + len * Math.cos(a)).toFixed(1) + '" y2="' + (cy - len * Math.sin(a)).toFixed(1) + '" stroke="' + c + '" stroke-width="' + (m.cls === 'r' ? 6 : 5) + '" stroke-linecap="round"' + (m.cls === 'p' ? ' stroke-dasharray="10 5"' : '') + '/></g>';
      var lx = cx + (r + 14) * Math.cos(a), ly = cy - (r + 14) * Math.sin(a);
      s += '<g class="rp-fd" style="--d:' + (d + 1.1) + 's">' + T(Math.min(W - 70, Math.max(70, lx)).toFixed(1), Math.max(44, Math.min(cy, ly)).toFixed(1), label(m), { s: 14, f: c, w: 800, a: lx < cx - 30 ? 'end' : lx > cx + 30 ? 'start' : 'middle' }) + '</g>';
    });
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="#c9cede"/>';
    return { svg: s, H: H };
  }
  function gauge(q, v) {
    var K = qKind(q); if (!K || q.type || v === undefined || v === null || v === q.ans) return null;
    var P = K.P[v], R = K.P[q.ans]; if (!P || P.kind !== K.kind) return null;
    if (P.v === R.v && P.lo === R.lo) return null;
    var type = gtype(K.kind, q), QV = null, qt = strip(q.q), m, re = /\d[\d,]*(?:\.\d+)?(?:\/\d+)?\s*[^\s\d]*(?:\s[a-z]+)?/g, found = [];
    while ((m = re.exec(qt))) { var pq = parse(m[0]); if (pq && pq.kind === K.kind) found.push(pq); }
    if (found.length === 1) QV = found[0];
    var all = [P, R].concat(QV ? [QV] : []), lo = Math.min.apply(null, all.map(function (p) { return p.lo !== null ? p.lo : p.v; })), hi = Math.max.apply(null, all.map(function (p) { return p.v; }));
    var marks = [{ cls: 'p', v: P.v, lo: P.lo, txt: P.n }, { cls: 'r', v: R.v, lo: R.lo, txt: R.n }];
    if (QV) marks.push({ cls: 'q', v: QV.v, lo: QV.lo, txt: 'In the question: ' + QV.n });
    var o, g;
    if (type === 'tread' || type === 'ruler') {
      var top = Math.max(8, Math.ceil(hi * 32 * 1.15 / 4) * 4) / 32;
      marks.forEach(function (mk) { if (mk.txt.indexOf('/32') < 0 && mk.v > 0 && mk.v < 1) mk.txt += ' (' + Math.round(mk.v * 32) + '/32)'; });
      o = { title: type === 'tread' ? 'Tread depth ruler, in 32nds of an inch' : 'Thickness ruler, in 32nds of an inch', lo: 0, hi: top, minor: 1 / 32, major: top > 1 ? 8 / 32 : 4 / 32, body: 'ruler', unit: 'inches', marks: marks,
        fmt: function (x) { var n = Math.round(x * 32); return n === 0 ? '0' : n % 32 === 0 ? (n / 32) + '"' : n + '/32'; } };
      g = hscale(o);
    } else if (type === 'pressure' || type === 'torque') {
      var st = niceStep(hi * 1.1, 6), tp = Math.ceil(hi * 1.1 / st) * st;
      g = dial({ title: type === 'pressure' ? 'Pressure gauge (psi)' : 'Torque wrench scale (ft-lb)', lo: 0, hi: tp, major: st, minor: st / 2, unit: type === 'pressure' ? 'psi' : 'ft-lb', marks: marks });
    } else if (type === 'quart') {
      var qs = hi > 3 ? 1 : 0.5, qtp = Math.ceil(hi * 1.15 / qs) * qs;
      marks.forEach(function (mk, k) { var src = k === 0 ? P : k === 1 ? R : QV; if (src.f !== 1) mk.txt += ' (' + fmtN(src.v) + ' qt)'; });
      g = hscale({ title: 'Quart scale, like a dipstick', lo: 0, hi: qtp, minor: qs / 2, major: qs, body: 'stick', unit: 'quarts', marks: marks, fmt: function (x) { return x === 0.5 ? '½' : x % 1 === 0.5 ? Math.floor(x) + '½' : fmtN(x); } });
    } else {
      var base = K.kind === 'year' ? lo : (lo >= 0 && lo < hi * 0.6 ? 0 : lo);
      var stp = niceStep(Math.max(hi - base, 1) * 1.1, 6), l0 = Math.floor(base / stp) * stp, h0 = Math.ceil((hi + stp * 0.3) / stp) * stp;
      if (K.kind === 'year') { l0 = Math.floor((lo - stp * 0.3) / stp) * stp; }
      g = hscale({ title: type === 'miles' ? 'Mileage line' : 'Number line', lo: l0, hi: h0, minor: stp / 2, major: stp, body: 'line', unit: type === 'miles' ? 'miles' : (R.u === '' ? 'year' : R.u), marks: marks, fmt: K.kind === 'year' ? String : fmtN });
    }
    var alt = 'Your pick, ' + P.n + ', in pink. The answer, ' + R.n + ', in green.' + (QV ? ' The question’s ' + QV.n + ' in yellow.' : '');
    return { type: type, kind: K.kind, pick: P, right: R, q: QV,
      svg: '<svg viewBox="0 0 560 ' + g.H + '" role="img" aria-label="' + esc(alt) + '" data-pick="' + P.v + '" data-right="' + R.v + '" data-type="' + type + '" data-pick-lo="' + (P.lo === null ? '' : P.lo) + '" data-right-lo="' + (R.lo === null ? '' : R.lo) + '" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif">' + g.svg + '</svg>' };
  }

  /* ---------- the card ---------- */
  function row(cls, tag, text, why, k) {
    return '<div class="kmx-row ' + cls + '" style="animation-delay:' + (0.2 + k * 0.7).toFixed(1) + 's"><b><span class="kmx-tag">' + tag + '</span><span class="rpt">' + esc(text) + '</span></b>' +
      '<span class="kmx-math">' + whyHtml(why) + '</span><span class="kmx-res">' + (cls === 'ok' ? '✓' : '✗') + '</span></div>';
  }
  function li(h, k) { return '<li style="animation-delay:' + (0.4 + k * 0.7).toFixed(1) + 's">' + h + '</li>'; }
  var LET = 'ABCDEFGH';
  /* "All of the above", "Both of the above", "A or C should work": which choices it means */
  function combo(q) {
    var t = q.choices[q.ans].t, m;
    if (/^(all|both) (of )?the above$/i.test(t)) return { all: true, ks: q.choices.map(function (c, k) { return k; }).filter(function (k) { return k < q.ans && !/above/i.test(q.choices[k].t); }) };
    if ((m = /^([A-H]) or ([A-H])( should work)?$/i.exec(t))) return { all: false, ks: [LET.indexOf(m[1].toUpperCase()), LET.indexOf(m[2].toUpperCase())].filter(function (k) { return k >= 0 && k < q.choices.length; }) };
    return null;
  }
  function comboNote(q, C) {
    return '“' + esc(q.choices[q.ans].t) + '” here means ' + C.ks.map(function (k) { return LET[k] + ': ' + esc(q.choices[k].t); }).join(C.all ? '; and ' : '; or ') + '.';
  }
  /* the "The difference:" line for two multiple-choice answers */
  function mcDiff(q, v) {
    var pt = q.choices[v].t, rt = q.choices[q.ans].t, C = combo(q);
    if (C && C.ks.indexOf(v) >= 0) {
      return { h: 'The difference: <span class="y">' + esc(pt) + '</span> is ' + (C.all ? 'only one of them' : 'one that works') + '. <span class="r">' + esc(rt) + '</span> covers ' + C.ks.map(function (k) { return LET[k]; }).join(C.all ? ', ' : ' or ').replace(/, ([A-H])$/, ', and $1') + '.',
        t: 'The difference: ' + pt + ' is ' + (C.all ? 'only one of them' : 'one that works') + '. ' + rt + ' covers ' + C.ks.map(function (k) { return LET[k]; }).join(C.all ? ', ' : ' or ') + '.' };
    }
    var D = diff(pt, rt), cy = changedWords(D.a), cr = changedWords(D.b), na = D.a.length, nb = D.b.length;
    var share = D.content > 0 || (D.common >= 2 && na <= 8 && nb <= 8), most = cy.length > 0.75 * na && cr.length > 0.75 * nb;
    if (share && !most && (cy.length || cr.length)) {
      return { h: 'The difference: <span class="rpq">' + marked(D.a, 'y') + '</span><span class="rpvs">vs.</span><span class="rpq">' + marked(D.b, 'r') + '</span>',
        t: 'The difference: ' + (cy.length ? cy.join(' ') : 'nothing extra') + ', versus ' + (cr.length ? cr.join(' ') : 'nothing') + '.' };
    }
    return { h: 'The difference: you picked <span class="y">' + esc(cut(pt)) + '</span>; the class answer is <span class="r">' + esc(cut(rt)) + '</span>.', t: 'The difference: you picked ' + pt + '. The class answer is ' + rt + '.' };
  }
  function cut(t) { var w = words(t); return w.length > 12 ? w.slice(0, 10).join(' ') + ' …' : t; }
  /* a fix line: capital words that are new (BASE) are the right part; "not the top of the flames" is the wrong part */
  function fixHtml(fix, stmt) {
    var S = ' ' + strip(stmt) + ' ';
    return esc(fix).replace(/\b(not|NOT) ([^.;:,]+)/g, function (m0, n, rest) { return n + ' <span class="y">' + rest + '</span>'; })
      .replace(/\b([A-Z]{3,})\b/g, function (w) { return S.indexOf(' ' + w + ' ') >= 0 || S.indexOf(w) >= 0 ? w : '<span class="r">' + w + '</span>'; });
  }
  function build(q, v, o) {
    o = o || {};
    if (v === undefined || v === null || !q || !q.choices) return null;
    var rows = [], diffs = [], talk = [], note = '', gsvg = '', k = 0;
    if (q.type === 'multi') {
      var probs = o.probs || q.choices.map(function (c, j) { var p = v.indexOf(j) >= 0; return c.ok && !p ? ['miss', c] : !c.ok && p ? ['extra', c] : null; }).filter(Boolean);
      if (!probs.length) return null;
      probs.forEach(function (x) {
        if (x[0] === 'extra') { rows.push(row('no', '✗ You marked it, but it doesn’t belong', x[1].t, esc(x[1].why), k++)); talk.push('You marked ' + x[1].t + ', but it does not belong. ' + strip(x[1].why)); }
      });
      probs.forEach(function (x) {
        if (x[0] === 'miss') { rows.push(row('ok', '✓ You missed this right one', x[1].t, esc(x[1].why), k++)); talk.push('You missed ' + x[1].t + '. ' + strip(x[1].why)); }
      });
      var nr = q.ans.length, got = v.filter(function (j) { return q.ans.indexOf(j) >= 0; }).length, ex = v.length - got;
      var line = 'The difference: you marked <span class="' + (got === nr ? 'r' : 'y') + '">' + got + ' of the ' + nr + ' right answers</span>' + (ex ? ', plus <span class="y">' + ex + ' that ' + (ex === 1 ? 'doesn’t' : 'don’t') + ' belong</span>' : '') + '.';
      diffs.push(li(line, k)); talk.push(strip(line));
    } else if (q.type === 'tf') {
      if (v === q.ans) return null;
      var pc = q.choices[v], rc = q.choices[q.ans];
      rows.push(row('no', '✗ You picked', pc.t, esc(pc.why || ''), k++));
      rows.push(row('ok', '✓ The answer', rc.t, q.why, k++));
      talk.push('You picked ' + pc.t + '. The answer is ' + rc.t + '.');
      if (q.fix) { diffs.push(li('The difference: ' + fixHtml(q.fix, q.q), k)); talk.push('The difference: ' + q.fix); }
      else if (q.ans === 0) { diffs.push(li('The difference: <span class="r">every part</span> of that sentence is right, so it is <span class="r">True</span>.', k)); talk.push('The difference: every part of that sentence is right, so it is true.'); }
      else { diffs.push(li('The difference: <span class="y">one part</span> of that sentence is wrong, so it is <span class="r">False</span>.', k)); talk.push('The difference: one part of that sentence is wrong, so it is false.'); }
      talk.push(strip(q.why));
    } else {
      if (v === q.ans || !q.choices[v]) return null;
      var p = q.choices[v], r = q.choices[q.ans];
      rows.push(row('no', '✗ Your pick', p.t, esc(p.why || ''), k++));
      rows.push(row('ok', '✓ The class answer', r.t, q.why, k++));
      var D = mcDiff(q, v);
      diffs.push(li(D.h, k));
      talk.push('You picked ' + p.t + '. ' + strip(p.why) + ' The answer is ' + r.t + '. ' + strip(q.why) + ' ' + D.t);
      var C = combo(q); if (C && C.ks.length) note = comboNote(q, C);
      var G = gauge(q, v);
      if (G) { gsvg = '<div class="rpg" style="animation-delay:' + (0.4 + k * 0.7).toFixed(1) + 's">' + G.svg +
          '<div class="kmx-key"><span><i style="background:' + PINK + '"></i>✗ Yours: ' + esc(G.pick.n) + '</span><span><i style="background:' + GREEN + '"></i>✓ Answer: ' + esc(G.right.n) + '</span>' +
          (G.q ? '<span><i style="background:' + YEL + '"></i>In the question: ' + esc(G.q.n) + '</span>' : '') + '</div></div>'; talk.push('On the ' + (G.type === 'pressure' ? 'pressure gauge' : G.type === 'torque' ? 'torque scale' : G.type === 'tread' ? 'tread ruler' : G.type === 'ruler' ? 'ruler' : G.type === 'quart' ? 'quart scale' : G.type === 'miles' ? 'mileage line' : 'number line') + ': yours is ' + G.pick.n + ', and the answer is ' + G.right.n + '.'); }
    }
    var html = '<div class="kmx ccrp" role="region" aria-label="Your pick vs. the right one"><h4>🔎 Your pick vs. the right one</h4>' +
      '<p class="kmx-sub">Pink ✗ is what you ' + (q.type === 'multi' ? 'marked' : 'picked') + '. Green ✓ is the class answer.</p>' + rows.join('') + gsvg +
      '<ul class="kmx-diff">' + diffs.join('') + '</ul>' + (note ? '<p class="rpnote">' + note + '</p>' : '') +
      '<div class="rpctl">' + say(talk.join(' '), 'Read my pick vs. the answer') + '</div></div>';
    return { html: html, talk: talk.join(' ') };
  }
  function html(q, v, o) { var b = build(q, v, o); if (!b) return ''; if (document.head) css(); return b.html; }
  function talk(q, v, o) { var b = build(q, v, o); return b ? b.talk : ''; }
  CC.replay = { html: html, talk: talk, gauge: gauge, parse: parse, diff: diff, css: css, kind: qKind };
})();

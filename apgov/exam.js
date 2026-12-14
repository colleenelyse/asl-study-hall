/* asl.cool/apgov: exam-style practice (2026-12-11)
   1. Charts, maps, readings, and cartoons: AP-style stimulus questions (#stim). Data in exam-data.js (GV.STIM).
   2. Free-response scoring guide (#frq/u/i): write, then check each part against an AP-style rubric with real point values.
   3. Argument Essay builder (#essay): pick a side, claim, two pieces of evidence, reasoning, rebuttal, then a full essay to copy.
   Needs GV.ui from app.js (runQuiz, page, dia, st, save, units, on, confetti). Loaded before app.js; app.js calls GV.exam at route time. */
(function () {
  var DKEY = 'aslcool-apgov-drafts';
  var drafts = {};
  try { drafts = JSON.parse(localStorage.getItem(DKEY)) || {}; } catch (e) {}
  function dsave() { try { localStorage.setItem(DKEY, JSON.stringify(drafts)); } catch (e) {} }
  function ui() { return GV.ui; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function strip(h) { return String(h || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' '); }
  function say(t, l) { return ui().sayBtn(t, l); }

  /* ---------- CSS ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '.stimbox{background:#fbfaf6;color:#1b1b1b;border-radius:10px;padding:14px 16px;margin:4px 0 12px;border:1px solid #d9d4c4;font-family:Georgia,"Times New Roman",serif;font-size:16.5px;line-height:1.55}',
    '.stimbox .sth{font-family:system-ui,sans-serif;font-weight:800;font-size:14px;text-transform:uppercase;letter-spacing:.04em;color:#5a4b1e;margin-bottom:6px}',
    '.stimbox .src{font-family:system-ui,sans-serif;font-size:12.5px;color:#5b5b5b;margin-top:8px;font-style:italic}',
    '.stimbox,.qtxt .stimbox{font-weight:400}.stimbox p{margin:6px 0}.stimbox b{color:#000;font-weight:700}',
    '.stimbox table{border-collapse:collapse;width:100%;font-family:system-ui,sans-serif;font-size:15px;background:#fff}',
    '.stimbox th,.stimbox td{border:1px solid #b8b2a0;padding:6px 8px;text-align:center}.stimbox th{background:#ece6d4}.stimbox td:first-child,.stimbox th:first-child{text-align:left}',
    '.stimbox caption{font-family:system-ui,sans-serif;font-weight:800;text-align:left;padding-bottom:6px}',
    '.gwrap svg.stimsvg{background:#fff;border-radius:8px}',
    '.zoomov a[href*="graph/stim"]{display:none}',
    '.srt{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
    '.stkind{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:10px 0}',
    '.stk{display:block;background:var(--card2);border:2px solid var(--line);border-radius:14px;padding:12px 14px;text-decoration:none;color:var(--ink)}.stk:hover{border-color:var(--purple)}',
    '.stk .i{font-size:28px}.stk b{display:block;font-size:17px;margin:2px 0}.stk span{color:var(--mute);font-size:14px}.stk .lt{float:right;color:var(--green);font-weight:800;font-size:13px}',
    /* free-response */
    '.rubric{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin:10px 0}',
    '.rubric table{width:100%;border-collapse:collapse;font-size:15px}.rubric td{padding:4px 6px;border-bottom:1px solid var(--line)}.rubric td:last-child{text-align:right;font-weight:800;white-space:nowrap}',
    '.fpart{border-left:4px solid var(--purple);padding:6px 0 6px 12px;margin:16px 0}',
    '.fpart textarea,.ess textarea,.ess input[type=text]{width:100%;box-sizing:border-box;background:#0f1126;color:var(--ink);border:2px solid var(--line);border-radius:10px;padding:10px 12px;font:inherit;font-size:16px;line-height:1.5;margin-top:6px}',
    '.fpart textarea{min-height:96px}.fpart textarea:focus,.ess textarea:focus,.ess input:focus{outline:none;border-color:var(--purple)}',
    '.wc{font-size:12.5px;color:var(--mute);text-align:right}',
    '.cmp{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0}@media(max-width:720px){.cmp{grid-template-columns:1fr}}',
    '.cmp>div{border-radius:10px;padding:10px 12px;font-size:15.5px}.cmp .mine{background:#0f1126;border:2px dashed var(--line);white-space:pre-wrap}.cmp .theirs{background:#0f1126;border:2px solid var(--green)}',
    '.cmp h4{margin:0 0 4px;font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:var(--mute)}',
    '.qc{font-size:14.5px;background:rgba(245,197,55,.08);border:1px solid rgba(245,197,55,.4);border-radius:10px;padding:8px 12px;margin:8px 0}',
    '.qc .kw{display:inline-block;border-radius:999px;padding:1px 9px;margin:2px 3px;font-size:13.5px;font-weight:700}.qc .y{background:rgba(62,207,142,.2);color:#b6f5d6}.qc .n{background:rgba(164,170,202,.15);color:var(--mute)}',
    '.chk{display:flex;gap:10px;align-items:flex-start;background:var(--card2);border:2px solid var(--line);border-radius:10px;padding:9px 12px;margin:6px 0;cursor:pointer;font-size:15.5px}',
    '.chk input{width:22px;height:22px;flex:none;margin-top:1px;accent-color:#3ecf8e}.chk.on{border-color:var(--green);background:rgba(62,207,142,.1)}',
    '.chk .pt{margin-left:auto;font-weight:800;color:var(--yellow);white-space:nowrap;padding-left:8px}',
    '.ptbox{display:inline-block;font-weight:800;border-radius:999px;padding:2px 10px;font-size:14px;background:rgba(166,133,242,.18);color:#e2d6ff}',
    '.lose{font-size:14px;color:var(--mute);margin-top:6px}',
    /* essay builder */
    '.esteps{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 14px}.esteps button{border:2px solid var(--line);background:var(--card2);color:var(--ink);border-radius:999px;padding:5px 12px;font-weight:700;font-size:14px}',
    '.esteps button.on{border-color:var(--purple);background:rgba(166,133,242,.22)}.esteps button.ok::before{content:"✓ ";color:var(--green)}',
    '.ess .frame{background:#0f1126;border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin:8px 0;font-size:15.5px}',
    '.ess .frame b{color:var(--yellow)}',
    '.sides{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:720px){.sides{grid-template-columns:1fr}}',
    '.side{border:2px solid var(--line);background:var(--card2);color:var(--ink);border-radius:14px;padding:14px;text-align:left;font-size:16px;font-weight:600}.side.on{border-color:var(--purple);background:rgba(166,133,242,.2)}',
    '.dpick{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin:8px 0}',
    '.dpk{border:2px solid var(--line);background:var(--card2);color:var(--ink);border-radius:12px;padding:10px;text-align:left;font-size:14.5px}.dpk b{display:block;font-size:15.5px}.dpk.on{border-color:var(--yellow);background:rgba(245,197,55,.12)}',
    '.dhelp{background:rgba(74,176,245,.08);border:1px solid rgba(74,176,245,.45);border-radius:12px;padding:10px 14px;margin:8px 0;font-size:15.5px}',
    '.dhelp blockquote{margin:6px 0;padding:6px 10px;border-left:3px solid var(--yellow);background:#0f1126;border-radius:6px}',
    '.essay{background:#fbfaf6;color:#1b1b1b;border-radius:10px;padding:16px 20px;font-family:Georgia,serif;font-size:17px;line-height:1.65}.essay p{margin:0 0 12px}.essay .miss{color:#a33;font-style:italic}',
    '.tipline{font-size:14.5px;color:var(--mute);margin:4px 0}',
    '@media print{.essay{background:#fff}.ess .actions,.esteps{display:none}}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- drawing helpers (fixed print colors: these look like exam pages) ---------- */
  var INK = '#1b1b1b', GRID = '#d7d7d7', C1 = '#1f3b73', C2 = '#d07a1f', C3 = '#7a7a7a', C4 = '#3f8f5a';
  function t(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.fs || 13) + '" fill="' + (o.fill || INK) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + (o.w ? ' font-weight="' + o.w + '"' : '') + (o.it ? ' font-style="italic"' : '') + (o.rot ? ' transform="rotate(' + o.rot + ' ' + x + ' ' + y + ')"' : '') + ' font-family="system-ui,Arial,sans-serif">' + esc(s) + '</text>'; }
  function svg(w, h, body, label) { return '<svg class="stimsvg" viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(label || '') + '"><rect width="' + w + '" height="' + h + '" fill="#fff"/>' + body + '</svg>'; }
  function head(w, title, src) { return t(w / 2, 24, title, { a: 'middle', w: 800, fs: 15 }) + (src ? '' : ''); }
  function foot() { return ''; }      // the source line is shown under the picture instead (it wraps there)
  function legend(x, y, series, kind) {
    var out = '', cx = x;
    series.forEach(function (s) {
      out += kind === 'line' ? '<line x1="' + cx + '" y1="' + (y - 4) + '" x2="' + (cx + 22) + '" y2="' + (y - 4) + '" stroke="' + s.col + '" stroke-width="3"' + (s.dash ? ' stroke-dasharray="6 4"' : '') + '/>' : '<rect x="' + cx + '" y="' + (y - 11) + '" width="14" height="14" fill="' + s.col + '"/>';
      out += t(cx + (kind === 'line' ? 28 : 19), y, s.name, { fs: 12.5 });
      cx += (kind === 'line' ? 36 : 26) + s.name.length * 6.6;
    });
    return out;
  }
  function yaxis(L, T, W, H, min, max, step, unit) {
    var out = '';
    for (var v = min; v <= max + 1e-9; v += step) {
      var y = T + H - (v - min) / (max - min) * H;
      out += '<line x1="' + L + '" y1="' + y + '" x2="' + (L + W) + '" y2="' + y + '" stroke="' + GRID + '"/>' + t(L - 6, y + 4, (Math.round(v * 10) / 10) + (unit || ''), { a: 'end', fs: 12 });
    }
    return out + '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (T + H) + '" stroke="' + INK + '"/><line x1="' + L + '" y1="' + (T + H) + '" x2="' + (L + W) + '" y2="' + (T + H) + '" stroke="' + INK + '"/>';
  }
  /* o: { title, cats, series:[{name, vals, col}], min, max, step, unit, ylab, src, w } */
  function bars(o) {
    var w = o.w || 640, h = 380, L = 62, T = 58, W = w - L - 20, H = h - T - 74, min = o.min || 0;
    var out = head(w, o.title) + legend(L, 46, o.series) + yaxis(L, T, W, H, min, o.max, o.step, o.unit);
    var gw = W / o.cats.length, bw = Math.min(46, (gw - 14) / o.series.length);
    o.cats.forEach(function (c, i) {
      var gx = L + i * gw + (gw - bw * o.series.length) / 2;
      o.series.forEach(function (s, k) {
        var v = s.vals[i], bh = (v - min) / (o.max - min) * H, x = gx + k * bw;
        out += '<rect x="' + x + '" y="' + (T + H - bh) + '" width="' + (bw - 2) + '" height="' + bh + '" fill="' + s.col + '"/>';
        if (o.labels) out += t(x + bw / 2 - 1, T + H - bh - 4, v + (o.unit || ''), { a: 'middle', fs: 11 });
      });
      String(c).split('|').forEach(function (ln, j) { out += t(L + i * gw + gw / 2, T + H + 17 + j * 14, ln, { a: 'middle', fs: 12 }); });
    });
    if (o.ylab) out += t(16, T + H / 2, o.ylab, { a: 'middle', fs: 12, rot: -90 });
    return svg(w, h, out + foot(w, h, o.src), o.title);
  }
  /* o: { title, xs, series:[{name, vals, col, dash}], min, max, step, unit, ylab, src, marks:[{i,label}] } */
  function lines(o) {
    var w = o.w || 640, h = 380, L = 62, T = 58, W = w - L - 24, H = h - T - 66;
    var out = head(w, o.title) + legend(L, 46, o.series, 'line') + yaxis(L, T, W, H, o.min, o.max, o.step, o.unit);
    function X(i) { return L + 14 + i * (W - 28) / (o.xs.length - 1); }
    function Y(v) { return T + H - (v - o.min) / (o.max - o.min) * H; }
    (o.marks || []).forEach(function (m) { out += '<line x1="' + X(m.i) + '" y1="' + T + '" x2="' + X(m.i) + '" y2="' + (T + H) + '" stroke="#999" stroke-dasharray="3 3"/>' + t(X(m.i) + 4, T + 12, m.label, { fs: 11.5, fill: '#444' }); });
    o.series.forEach(function (s) {
      out += '<polyline fill="none" stroke="' + s.col + '" stroke-width="3"' + (s.dash ? ' stroke-dasharray="7 5"' : '') + ' points="' + s.vals.map(function (v, i) { return X(i) + ',' + Y(v); }).join(' ') + '"/>';
      s.vals.forEach(function (v, i) { out += '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="3.5" fill="' + s.col + '"/>'; });
    });
    var every = o.xs.length > 10 ? 2 : 1;
    o.xs.forEach(function (x, i) { if (i % every === 0 || i === o.xs.length - 1) out += t(X(i), T + H + 17, x, { a: 'middle', fs: 12 }); });
    if (o.ylab) out += t(16, T + H / 2, o.ylab, { a: 'middle', fs: 12, rot: -90 });
    return svg(w, h, out + foot(w, h, o.src), o.title);
  }
  /* U.S. tile map. o: { title, val: {ST: category}, cats: [{name, col, ink}], num: {ST: number}, src, hatch: [ST] } */
  var TILES = { AK: [0, 0], ME: [10, 0], VT: [9, 1], NH: [10, 1], WA: [0, 2], ID: [1, 2], MT: [2, 2], ND: [3, 2], MN: [4, 2], IL: [5, 2], WI: [6, 2], MI: [7, 2], NY: [8, 2], RI: [9, 2], MA: [10, 2],
    OR: [0, 3], NV: [1, 3], WY: [2, 3], SD: [3, 3], IA: [4, 3], IN: [5, 3], OH: [6, 3], PA: [7, 3], NJ: [8, 3], CT: [9, 3], CA: [0, 4], UT: [1, 4], CO: [2, 4], NE: [3, 4], MO: [4, 4], KY: [5, 4], WV: [6, 4], VA: [7, 4], MD: [8, 4], DE: [9, 4],
    AZ: [1, 5], NM: [2, 5], KS: [3, 5], AR: [4, 5], TN: [5, 5], NC: [6, 5], SC: [7, 5], DC: [8, 5], OK: [3, 6], LA: [4, 6], MS: [5, 6], AL: [6, 6], GA: [7, 6], HI: [0, 7], TX: [3, 7], FL: [8, 7] };
  function tileMap(o) {
    var w = 640, s = 50, L = 40, T = 44, h = T + 8 * s + 70, out = head(w, o.title);
    out += '<defs><pattern id="hx" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#000" stroke-width="2.2" opacity=".55"/></pattern></defs>';
    Object.keys(TILES).forEach(function (st) {
      var p = TILES[st], x = L + p[0] * s, y = T + p[1] * s, c = o.cats[o.val[st] == null ? o.cats.length - 1 : o.val[st]];
      out += '<rect x="' + x + '" y="' + y + '" width="' + (s - 3) + '" height="' + (s - 3) + '" rx="4" fill="' + c.col + '" stroke="#666" stroke-width=".6"/>';
      if (o.hatch && o.hatch.indexOf(st) >= 0) out += '<rect x="' + x + '" y="' + y + '" width="' + (s - 3) + '" height="' + (s - 3) + '" rx="4" fill="url(#hx)"/>';
      out += t(x + (s - 3) / 2, y + (o.num ? 19 : 28), st, { a: 'middle', fs: 13, w: 700, fill: c.ink || INK });
      if (o.num && o.num[st] != null) out += t(x + (s - 3) / 2, y + 37, o.num[st], { a: 'middle', fs: 12.5, fill: c.ink || INK });
    });
    var lx = L, ly = T + 8 * s + 22;
    o.cats.forEach(function (c) { out += '<rect x="' + lx + '" y="' + (ly - 12) + '" width="16" height="16" rx="3" fill="' + c.col + '" stroke="#666" stroke-width=".6"/>' + t(lx + 22, ly + 1, c.name, { fs: 12.5 }); lx += 34 + c.name.length * 6.7; });
    if (o.hatchName) { out += '<rect x="' + lx + '" y="' + (ly - 12) + '" width="16" height="16" rx="3" fill="#eee" stroke="#666" stroke-width=".6"/><rect x="' + lx + '" y="' + (ly - 12) + '" width="16" height="16" rx="3" fill="url(#hx)"/>' + t(lx + 22, ly + 1, o.hatchName, { fs: 12.5 }); }
    return svg(w, h, out + foot(w, h, o.src), o.title);
  }
  /* cartoon frame: body = drawing; caption under it */
  function cartoon(body, caption, label) {
    var w = 640, h = 420;
    return svg(w, h, '<rect x="6" y="6" width="' + (w - 12) + '" height="' + (h - 52) + '" fill="#fff" stroke="#222" stroke-width="2.5"/>' + body + (caption ? t(w / 2, h - 18, caption, { a: 'middle', fs: 15, it: 1, w: 600 }) : ''), label);
  }
  function person(x, y, o) {   // simple cartoon person standing at feet (x,y); o: { s: scale, shirt, label, arm: 'up'|'out'|'down', hat }
    o = o || {}; var k = o.s || 1, sh = o.shirt || '#ddd', g = '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" stroke="#222" stroke-width="2.4" stroke-linecap="round" fill="none">';
    g += '<line x1="-9" y1="0" x2="-5" y2="-38"/><line x1="9" y1="0" x2="5" y2="-38"/>';
    g += '<path d="M-16 -40 Q-17 -78 0 -80 Q17 -78 16 -40 Z" fill="' + sh + '"/>';
    var ar = o.arm || 'down';
    g += ar === 'up' ? '<path d="M-14 -72 L-26 -100"/><path d="M14 -72 L26 -100"/>' : ar === 'out' ? '<path d="M-14 -72 L-38 -60"/><path d="M14 -72 L38 -66"/>' : ar === 'point' ? '<path d="M-14 -72 L-24 -44"/><path d="M14 -72 L42 -84"/>' : '<path d="M-14 -72 L-22 -44"/><path d="M14 -72 L22 -44"/>';
    var SK = ['#f6e3cf', '#e8b98f', '#b27b52', '#8a5636'];   // vary skin tones (her rule); fixed per position so a drawing never changes
    g += '<circle cx="0" cy="-94" r="14" fill="' + (o.skin || SK[Math.abs(Math.round(x / 37)) % 4]) + '"/><circle cx="-5" cy="-96" r="1.6" fill="#222"/><circle cx="5" cy="-96" r="1.6" fill="#222"/>' + (o.mouth === 'o' ? '<circle cx="0" cy="-88" r="3" fill="#222"/>' : o.mouth === 'sad' ? '<path d="M-5 -86 Q0 -90 5 -86"/>' : '<path d="M-5 -89 Q0 -85 5 -89"/>');
    if (o.hat === 'top') g += '<rect x="-12" y="-128" width="24" height="22" fill="#333"/><line x1="-19" y1="-106" x2="19" y2="-106"/>';
    if (o.sleep) g += '</g>' + t(x + 14 * k, y - 112 * k, 'z z z', { fs: 14 * k, w: 700 }) + '<g>';
    g += '</g>';
    if (o.label) g += label(x, y + 18 * k, o.label);
    return g;
  }
  function label(x, y, s, fs) { var w = s.length * (fs || 12.5) * 0.6 + 12; return '<rect x="' + (x - w / 2) + '" y="' + (y - 13) + '" width="' + w + '" height="18" rx="4" fill="#fff8d6" stroke="#222"/>' + t(x, y + 1, s, { a: 'middle', fs: fs || 12.5, w: 700 }); }
  function bubble(x, y, w, lines_, tailX, tailY) {
    var h = lines_.length * 17 + 12, out = '<path d="M' + (x + 20) + ' ' + (y + h) + ' L' + tailX + ' ' + tailY + ' L' + (x + 44) + ' ' + (y + h) + '" fill="#fff" stroke="#222" stroke-width="2"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12" fill="#fff" stroke="#222" stroke-width="2"/><rect x="' + (x + 19) + '" y="' + (y + h - 3) + '" width="26" height="5" fill="#fff"/>';
    lines_.forEach(function (l, i) { out += t(x + w / 2, y + 21 + i * 17, l, { a: 'middle', fs: 13.5, w: 600 }); });
    return out;
  }
  GV.examDraw = { bars: bars, lines: lines, tileMap: tileMap, cartoon: cartoon, person: person, label: label, bubble: bubble, t: t, C: [C1, C2, C3, C4] };

  /* ---------- 1. stimulus questions ---------- */
  var KINDS = { chart: ['📈', 'Charts and graphs', 'Line graphs and bar graphs: read the numbers, spot the trend, then explain it.'],
    table: ['🧮', 'Tables and polls', 'Read rows and columns, compare groups, and judge a poll.'],
    map: ['🗺️', 'Maps', 'Find the pattern across states, then connect it to a course idea.'],
    text: ['📜', 'Readings', 'Founding documents, the Constitution, and short passages written by scholars.'],
    cartoon: ['🖍️', 'Cartoons', 'Figure out the cartoonist’s point and the course idea behind it.'] };
  var sets = [], byId = {};
  function ensure() {
    if (sets.length || !GV.STIM) return;
    GV.STIM.forEach(function (s) {
      if (s.draw) { s.svgId = 'stim-' + s.id; }
      byId[s.id] = s; sets.push(s);
    });
    var og = GV.g; GV.g = function (id) { if (/^stim-/.test(id)) { var s = byId[id.slice(5)]; if (s) { if (!s.svg) s.svg = s.draw(GV.examDraw); return s.svg; } } return og(id); };
    sets.forEach(function (s) { if (s.svgId) GV.graphNames[s.svgId] = s.title; });
  }
  function stimHtml(s) {    // the reading or table part that goes inside the question text
    if (s.draw) return '<span class="srt">' + esc(s.alt || s.title) + '. </span>';
    return '<div class="stimbox"><div class="sth">' + esc(s.title) + '</div>' + s.html + (s.src ? '<div class="src">' + s.src + '</div>' : '') + '</div>';
  }
  function makeItem(s, qi) {
    var x = s.qs[qi]; if (!x) return null;
    return { key: 's:' + s.id + ':' + qi, u: s.u, lvl: x[3] || 2, tag: 'Unit ' + s.u + ' · ' + KINDS[s.kind][1].replace(/s$/, '').replace(/ and graph$/, ''), s: s.svgId || null, src: s.draw ? s.src : '',
      q: stimHtml(s) + (s.draw && s.src ? '<div class="small" style="margin:-6px 0 8px">' + s.src + '</div>' : '') + x[0],
      ch: x[1].map(function (c, j) { return { t: c, ok: j === 0, why: x[2][j] }; }) };
  }
  function item(key) { ensure(); var p = key.split(':'), s = byId[p[1]]; return s ? makeItem(s, +p[2]) : null; }
  function setItems(list) { var out = []; list.forEach(function (s) { s.qs.forEach(function (q, i) { var it = makeItem(s, i); if (it) out.push(it); }); }); return out; }
  function pickSets(filter, nq) {   // whole sets (questions stay with their chart), about nq questions
    var pool = shuffle(sets.filter(filter)), out = [], n = 0;
    for (var i = 0; i < pool.length && n < nq; i++) { out.push(pool[i]); n += pool[i].qs.length; }
    return setItems(out).filter(function (it) { return !(window.ASLF && ASLF.qOff && ASLF.qOff(it.q)); });
  }
  function count(u) { ensure(); return sets.filter(function (s) { return s.u === u; }).reduce(function (n, s) { return n + s.qs.length; }, 0); }
  function stim(p) {
    ensure();
    var U = ui(), best = U.st().best, UN = U.units;
    function run(title, key, filter, n, back) { var mk = function () { return pickSets(filter, n); }; U.runQuiz({ title: title, key: key, back: back || ['#stim', 'Charts, maps & cartoons'], items: mk(), remake: mk }); }
    if (p[1] === 'mix') return run('Charts, maps & cartoons: mixed', 'stim', function () { return true; }, 10);
    if (p[1] === 'k' && KINDS[p[2]]) return run(KINDS[p[2]][1], 'stim-' + p[2], function (s) { return s.kind === p[2]; }, 10);
    if (p[1] === 'u' && UN[+p[2]]) return run('Unit ' + p[2] + ': charts, maps & cartoons', 'stim-u' + p[2], function (s) { return s.u === +p[2]; }, 10, ['#u/' + p[2] + '/quiz', 'Unit ' + p[2]]);
    if (p[1] === 'all') return U.runQuiz({ title: 'Every chart, map, reading, and cartoon', key: 'stim-all', back: ['#stim', 'Charts, maps & cartoons'], items: setItems(sets) });
    var nq = sets.reduce(function (n, s) { return n + s.qs.length; }, 0);
    var intro = 'On the AP exam, many multiple-choice questions start with something to read or look at first: a chart, a table, a map, a short reading, or a cartoon. Two or three questions then ask about it. These ' + nq + ' questions work the same way. Read the stimulus first, then ask yourself three things: What does it show? What is the pattern? Which course idea explains it?';
    function bk(k) { return best[k] != null ? '<span class="lt">Best ' + best[k] + '%</span>' : ''; }
    U.page(['#', 'Home'], '<div class="card"><h2>📊 Charts, maps, readings, and cartoons</h2><p class="lead">' + intro + ' ' + say(intro) + '</p>' +
      '<div class="actions" style="margin-top:0"><a class="btn primary" href="#stim/mix">▶ Mixed practice (about 10)</a><a class="btn" href="#stim/all">All ' + nq + ' questions</a></div></div>' +
      '<div class="sem">By kind</div><div class="stkind">' + Object.keys(KINDS).map(function (k) { var n = sets.filter(function (s) { return s.kind === k; }).reduce(function (a, s) { return a + s.qs.length; }, 0); return n ? '<a class="stk" href="#stim/k/' + k + '">' + bk('stim-' + k) + '<div class="i">' + KINDS[k][0] + '</div><b>' + KINDS[k][1] + '</b><span>' + KINDS[k][2] + ' (' + n + ')</span></a>' : ''; }).join('') + '</div>' +
      '<div class="sem">By unit</div><div class="stkind">' + [1, 2, 3, 4, 5].filter(function (u) { return U.on('u' + u); }).map(function (u) { return '<a class="stk" href="#stim/u/' + u + '">' + bk('stim-u' + u) + '<div class="i">' + UN[u].emoji + '</div><b>Unit ' + u + '</b><span>' + UN[u].name + ' (' + count(u) + ')</span></a>'; }).join('') + '</div>' +
      '<div class="card"><h3 style="margin-top:0">How to read a stimulus</h3><ul><li><b>Charts and tables:</b> read the title, the labels on each axis, and the source first. Then find the biggest change or the biggest difference.</li><li><b>Maps:</b> look at the key, then look for a regional pattern (South, Northeast, Sun Belt).</li><li><b>Readings:</b> find the author’s main claim. Ask: would a Federalist or an Anti-Federalist agree?</li><li><b>Cartoons:</b> read every label. The cartoonist is making one point; say it in one sentence before you look at the choices.</li></ul><p class="small">Charts marked “practice data” use numbers made up to show a real pattern. The maps of electoral votes and House seats use real census numbers.</p></div>');
  }

  /* ---------- 2. free-response scoring guide ---------- */
  var KIND = { concept: ['💡', 'Concept Application'], quant: ['📈', 'Quantitative Analysis'], scotus: ['⚖️', 'SCOTUS Comparison'], argument: ['🗣️', 'Argument Essay'] };
  var RUBRIC = {
    concept: { total: 3, rows: [['Part A: describe or identify the concept in the scenario', 1], ['Part B: explain how it connects to the scenario', 1], ['Part C: explain a related effect, response, or check', 1]], time: 'about 20 minutes' },
    quant: { total: 4, rows: [['Part A: identify or describe what the data show', 1], ['Part B: describe a pattern or trend', 1], ['Part C: draw a conclusion about the pattern', 1], ['Part D: explain how it connects to a course idea', 1]], time: 'about 20 minutes' },
    scotus: { total: 4, rows: [['Part A: identify the clause or principle both cases share', 1], ['Part B: describe the required case, and explain why the outcomes are alike or different', 2], ['Part C: explain a response, effect, or connection', 1]], time: 'about 20 minutes' },
    argument: { total: 6, rows: [['Claim or thesis that sets up a line of reasoning', 1], ['Evidence: two pieces, one from a listed document, that support the claim', 3], ['Reasoning: explain HOW the evidence supports the claim', 1], ['Respond to an opposing view (refute, concede, or rebut)', 1]], time: 'about 40 minutes' }
  };
  var VERB = {
    identify: ['I named a specific thing, not a general idea.', 'Writing a whole paragraph is fine, but the exact name has to be there.'],
    describe: ['I gave real details, more than just a name.', 'A one-word answer can’t earn a “describe” point.'],
    explain: ['I said HOW or WHY (because…, which leads to…, so…).', 'Students lose “explain” points by describing what happened without saying why.'],
    compare: ['I talked about BOTH things and said how they are alike or different.', 'Talking about only one side earns nothing.'],
    draw: ['I made a conclusion that goes beyond repeating the numbers.', 'Restating the data is not a conclusion.'],
    develop: ['I took one clear position.', '']
  };
  function verbOf(q) { var m = /\b(Identify|Describe|Explain|Compare|Draw a conclusion|Develop)\b/i.exec(strip(q)); if (!m) return null; var v = m[1].toLowerCase(); return v.indexOf('draw') === 0 ? 'draw' : v; }
  function keyTerms(html) {
    var out = [], re = /<b>([^<]{2,48})<\/b>/g, m;
    while ((m = re.exec(html))) { var k = m[1].replace(/[.,:;]$/, '').trim(); if (k.length > 2 && out.indexOf(k) < 0) out.push(k); }
    return out.slice(0, 6);
  }
  function has(text, term) {
    var tx = text.toLowerCase(), w = term.toLowerCase().replace(/^the /, '').replace(/[“”"’']/g, '');
    if (tx.indexOf(w) >= 0) return true;
    var words = w.split(/[\s\-–]+/).filter(function (x) { return x.length > 3 && !/^(with|from|that|this|their|which|amendment|clause)$/.test(x); });
    return words.length > 0 && words.every(function (x) { return tx.indexOf(x.slice(0, Math.max(4, x.length - 2))) >= 0; });
  }
  function quick(text, part, verb) {
    var words = (text.match(/\S+/g) || []).length, tips = [];
    if (!words) return '<div class="qc">You didn’t type an answer for this part. That’s OK if you wrote it on paper: compare your paper answer with the model.</div>';
    var kt = keyTerms(part.a);
    if (verb === 'explain' && !/\b(because|so that|so\b|which (means|leads|causes|makes|allows)|therefore|as a result|leads to|this means|in order to|since|thus|that is why|causing|results? in|allow|allows|forces?)\b/i.test(text)) tips.push('“Explain” answers usually need a cause-and-effect word like <b>because</b>, <b>so</b>, or <b>which leads to</b>.');
    if ((verb === 'explain' || verb === 'describe') && words < 15) tips.push('This is short for a “' + verb + '” answer. Most full-credit answers are two or three sentences.');
    if (verb === 'compare' && !/\b(both|while|whereas|unlike|but|however|similar|differ|alike|also)\b/i.test(text)) tips.push('“Compare” answers need a word like <b>both</b>, <b>unlike</b>, or <b>whereas</b> so the reader sees the comparison.');
    return '<div class="qc"><b>🤖 Quick checks</b> <span class="small">(a computer can’t grade writing; use these as hints)</span>' +
      (kt.length ? '<div>Key words from the model answer: ' + kt.map(function (k) { return '<span class="kw ' + (has(text, k) ? 'y">✓ ' : 'n">') + esc(k) + '</span>'; }).join('') + '</div>' : '') +
      (tips.length ? tips.map(function (x) { return '<div>💡 ' + x + '</div>'; }).join('') : '<div>👍 Length and wording look like a real answer. Now check it against the rubric.</div>') + '</div>';
  }
  /* a list of point checks for one part: [{label, pt, needs:[checkbox labels]}] */
  function checksFor(f, k, part) {
    var verb = verbOf(part.q), pts = part.pts || 'Matches the model answer.';
    if (f.kind === 'scotus' && k === 1) return [{ pt: 1, label: 'Point 1: I described the facts or the ruling of the required case accurately.', needs: ['I named the required case and told what happened or what the Court decided.'] },
      { pt: 1, label: 'Point 2: ' + pts, needs: [VERB.explain[0], 'I connected BOTH cases to the clause from Part A.'] }];
    if (f.kind === 'argument') {
      if (k === 0) return [{ pt: 1, label: 'Claim: ' + pts, needs: ['My claim takes ONE side (not “both sides have a point”).', 'It gives a reason (a line of reasoning), not just a restatement of the prompt.'] }];
      if (k === 1 || k === 2) return [{ ev: k, pt: 0, label: (k === 1 ? 'Evidence 1: ' : 'Evidence 2: ') + pts, needs: ['It is accurate and specific (a real fact, quote, or idea, with its name).', 'I showed how it supports MY claim.'].concat(k === 1 ? ['It comes from one of the documents listed in the prompt.'] : []) }];
      if (k === 3) return [{ pt: 1, label: 'Reasoning: ' + pts, needs: ['I explained HOW or WHY my evidence proves my claim.', 'I did more than repeat the evidence.'] }];
      return [{ pt: 1, label: 'Opposing view: ' + pts, needs: ['I described a real opposing or different view.', 'I answered it (showed it is wrong, admitted part of it, or turned it around) and my claim still stands.'] }];
    }
    return [{ pt: 1, label: 'To earn the point: ' + pts, needs: ['My answer says what this point needs (compare with the model).'].concat(verb && VERB[verb] ? [VERB[verb][0]] : []) }];
  }
  function frq(u, i, mo) {      // mo (mock exam): { answers: [...], back: [href, label], onSave: function (got, total) }
    var U = ui(), f = (U.U(u).frq || [])[i]; if (!f) { location.hash = '#frq'; return; }
    var key = u + ':' + i, d = mo ? { a: mo.answers || [] } : drafts['f' + key] || (drafts['f' + key] = { a: [] }), r = RUBRIC[f.kind] || RUBRIC.concept, K = KIND[f.kind] || KIND.concept;
    var top = '<div class="card"><div class="small">' + K.join(' ') + ' · Unit ' + u + '</div><h2>' + esc(f.title) + '</h2>' + (f.s ? U.dia(f.s, 'big') : '') + '<div class="qtxt" style="font-weight:500">' + f.setup + ' ' + say(f.setup) + '</div>' +
      '<details class="rubric"><summary><b>📋 How this question is scored on the AP exam: ' + r.total + ' points, ' + r.time + '</b></summary><table>' + r.rows.map(function (x) { return '<tr><td>' + x[0] + '</td><td>' + x[1] + ' pt' + (x[1] > 1 ? 's' : '') + '</td></tr>'; }).join('') + '</table>' +
      (f.kind === 'argument' ? '<p class="small">Evidence: 1 point for one accurate, relevant piece; 2 points if that piece supports your claim; 3 points for two pieces that support your claim, with one from a listed document.</p>' : '') + '</details>';
    function write() {
      U.page(['#frq', 'Free-response'], top + '<p class="tipline">✍️ Type your answer to each part (it saves on this device), or write on paper. Then score yourself with the AP rubric.</p>' +
        (f.kind === 'argument' ? '<div class="msg info">🗣️ New to the Argument Essay? <a href="#essay">Build it step by step</a> with sentence starters and document help.</div>' : '') +
        f.parts.map(function (p, k) { var v = verbOf(p.q); return '<div class="fpart"><b>' + p.q + '</b> ' + say(strip(p.q)) + (v && VERB[v] ? '<div class="tipline">Task verb: <b>' + v + '</b>. ' + VERB[v][0] + '</div>' : '') + '<textarea data-k="' + k + '" aria-label="Your answer to part ' + 'ABCDE'[k] + '" placeholder="Your answer…">' + esc(d.a[k] || '') + '</textarea><div class="wc" id="wc' + k + '"></div></div>'; }).join('') +
        '<div class="actions"><button class="btn primary" id="score">📋 Score my answer</button><a class="btn" href="#frq">Back to the list</a></div></div>');
      document.querySelectorAll('.fpart textarea').forEach(function (ta) {
        function wc() { var n = (ta.value.match(/\S+/g) || []).length; document.getElementById('wc' + ta.dataset.k).textContent = n ? n + ' word' + (n === 1 ? '' : 's') : ''; }
        ta.oninput = function () { d.a[+ta.dataset.k] = ta.value; dsave(); wc(); }; wc();
      });
      document.getElementById('score').onclick = function () { score(); };
    }
    function score() {
      var ticks = {};
      var body = f.parts.map(function (p, k) {
        var v = verbOf(p.q), cs = checksFor(f, k, p), mine = d.a[k] || '';
        return '<div class="fpart"><b>' + p.q + '</b><div class="cmp"><div class="mine"><h4>Your answer</h4>' + (mine ? esc(mine) : '<i>(on paper)</i>') + '</div><div class="theirs"><h4>A full-credit answer</h4>' + p.a + ' ' + say(strip(p.a)) + '</div></div>' + quick(mine, p, v) +
          cs.map(function (c, j) { return '<div class="small" style="margin-top:8px"><b>' + c.label + '</b>' + (c.pt ? ' <span class="ptbox">' + c.pt + ' pt</span>' : '') + '</div>' + c.needs.map(function (n, m) { return '<label class="chk"><input type="checkbox" data-c="' + k + '-' + j + '-' + m + '"><span>' + n + '</span></label>'; }).join(''); }).join('') +
          (v && VERB[v] && VERB[v][1] ? '<div class="lose">⚠️ ' + VERB[v][1] + '</div>' : '') + '</div>';
      }).join('');
      U.page(mo ? mo.back : ['#frq', 'Free-response'], top + '<p class="tipline">Read the full-credit answer next to yours. Tick a box only if your answer really does it. A point counts only when every box under it is ticked.</p>' + body +
        '<div class="card inner" id="tot"></div><div class="actions"><button class="btn primary" id="save">✅ Save my score</button>' + (mo ? '<a class="btn" href="' + mo.back[0] + '">' + esc(mo.back[1]) + '</a>' : '<button class="btn" id="edit">✏️ Change my answer</button><a class="btn" href="#frq">More free-response</a>') + '</div></div>');
      function tally() {
        var got = 0, parts = [], ev = { acc: 0, sup: 0, doc: false };
        f.parts.forEach(function (p, k) {
          checksFor(f, k, p).forEach(function (c, j) {
            var all = c.needs.every(function (n, m) { return ticks[k + '-' + j + '-' + m]; });
            if (c.ev) { var acc = ticks[k + '-' + j + '-0'], sup = acc && ticks[k + '-' + j + '-1']; if (acc) ev.acc++; if (sup) ev.sup++; if (c.ev === 1 && sup && ticks[k + '-' + j + '-2']) ev.doc = true; return; }
            if (all) got += c.pt; parts.push([f.kind === 'argument' ? c.label.split(':')[0] : 'Part ' + 'ABCDE'[k] + (f.kind === 'scotus' && k === 1 ? ' (point ' + (j + 1) + ')' : ''), all ? c.pt : 0, c.pt]);
          });
        });
        if (f.kind === 'argument') { var e = ev.sup >= 2 && ev.doc ? 3 : ev.sup >= 1 ? 2 : ev.acc >= 1 ? 1 : 0; got += e; parts.splice(1, 0, ['Evidence', e, 3]); }
        return { got: got, parts: parts };
      }
      function show() {
        var s = tally();
        document.getElementById('tot').innerHTML = '<b style="font-size:20px">Your score: ' + s.got + ' of ' + r.total + ' points</b><div class="small">' + s.parts.map(function (x) { return x[0] + ': ' + x[1] + '/' + x[2]; }).join(' · ') + '</div>' +
          (f.kind === 'argument' ? '<div class="small">Evidence counts 3 points only with two pieces that support your claim, one from a listed document.</div>' : '');
        return s;
      }
      document.querySelectorAll('.chk input').forEach(function (cb) { cb.onchange = function () { ticks[cb.dataset.c] = cb.checked; cb.parentNode.classList.toggle('on', cb.checked); show(); }; });
      show();
      var ed = document.getElementById('edit'); if (ed) ed.onclick = write;
      document.getElementById('save').onclick = function () {
        var s = show(), st = U.st(); st.frq[key] = [s.got, r.total]; U.save(); if (mo && mo.onSave) mo.onSave(s.got, r.total);
        if (s.got === r.total) U.confetti();
        document.getElementById('tot').insertAdjacentHTML('beforeend', '<div class="msg ' + (s.got === r.total ? 'good">🌟 Full marks! Saved.' : 'info">Saved. Look at the boxes you couldn’t tick: that’s what to add next time.') + '</div>');
        this.disabled = true;
      };
    }
    if (mo) score(); else write();
  }

  /* ---------- 3. Argument Essay builder ---------- */
  var STEPS = ['Side', 'Claim', 'Evidence 1', 'Evidence 2', 'Opposing view', 'Essay'];
  function docBy(id) { return (GV.docs || []).filter(function (d) { return d.id === id; })[0]; }
  function caseBy(id) { return (GV.cases || []).filter(function (d) { return d.id === id; })[0]; }
  function essayList() {
    var U = ui(), P = GV.ESSAYS || [];
    var intro = 'The Argument Essay is worth 6 points: 1 for a claim, 3 for evidence, 1 for reasoning, and 1 for answering the other side. This builder walks you through it one step at a time, with sentence starters and help from the required documents. At the end you get a full essay to copy or print, and you can score it with the AP rubric.';
    U.page(['#', 'Home'], '<div class="card"><h2>🗣️ Argument Essay builder</h2><p class="lead">' + intro + ' ' + say(intro) + '</p>' +
      '<div class="small">Tip: you don’t have to agree with your side. Pick the side you can prove best.</div></div>' +
      '<div class="card"><h3 class="ch">Pick a prompt</h3>' + P.map(function (p, i) {
        var d = drafts['e' + p.id], st = d ? (d.done ? '✅ Essay done' : '✏️ In progress') : '';
        return '<a class="act" href="#essay/' + p.id + '"><span class="ai">' + U.units[p.u].emoji + '</span><span><div class="an">' + esc(p.title) + '</div><div class="ap">Unit ' + p.u + ' · documents: ' + p.docs.map(function (id) { var x = docBy(id); return x ? esc(x.name) : id; }).join(', ') + '</div></span>' + (st ? '<span class="lt">' + st + '</span>' : '') + '</a>';
      }).join('') + '</div>');
  }
  function essay(p) {
    var U = ui(), P = (GV.ESSAYS || []).filter(function (x) { return x.id === p[1]; })[0];
    if (!P) return essayList();
    var d = drafts['e' + P.id] || (drafts['e' + P.id] = { step: 0, side: null, claim: '', because: '', e1doc: '', e1: '', e1how: '', e2src: '', e2: '', e2how: '', rtype: 'rebuttal', opp: '', reply: '', concl: '' });
    function sideTxt() { return d.side === 2 ? (d.own || 'my position') : d.side != null ? P.sides[d.side].pos : ''; }
    function okStep(i) { return i === 0 ? d.side != null : i === 1 ? !!(d.claim && d.because) : i === 2 ? !!(d.e1doc && d.e1 && d.e1how) : i === 3 ? !!(d.e2 && d.e2how) : i === 4 ? !!(d.opp && d.reply) : i === 5 ? !!d.done : false; }
    function promptBox() { return '<details class="rubric"' + (d.step === 0 ? ' open' : '') + '><summary><b>📝 The prompt</b></summary><p>' + P.prompt + ' ' + say(strip(P.prompt)) + '</p><div class="small">Use at least one of these documents: ' + P.docs.map(function (id) { var x = docBy(id); return x ? '<a href="#doc/' + id + '">' + esc(x.name) + '</a>' : id; }).join(', ') + '.</div></details>'; }
    function docHelp(id) {
      var x = docBy(id); if (!x) return '';
      return '<div class="dhelp"><b>📜 ' + esc(x.name) + '</b> (' + esc(String(x.author).split(' (')[0]) + ', ' + x.year + ')<div><b>Big idea:</b> ' + x.big + '</div>' +
        (x.quotes && x.quotes.length ? x.quotes.slice(0, 2).map(function (q) { return '<blockquote>“' + q + '”</blockquote>'; }).join('') : '') +
        (x.use ? '<div><b>Using it in an essay:</b> ' + x.use + '</div>' : '') + '</div>';
    }
    function field(k, lab, ph, big) { return '<label class="tipline" for="f-' + k + '"><b>' + lab + '</b></label>' + (big ? '<textarea id="f-' + k + '" data-f="' + k + '" rows="3" placeholder="' + esc(ph) + '">' + esc(d[k] || '') + '</textarea>' : '<input type="text" id="f-' + k + '" data-f="' + k + '" placeholder="' + esc(ph) + '" value="' + esc(d[k] || '') + '">'); }
    function hint(s) { return '<details><summary class="tipline" style="cursor:pointer">💡 Stuck? See an example</summary><div class="dhelp">' + s + '</div></details>'; }
    function nav() { return '<div class="actions">' + (d.step > 0 ? '<button class="btn" id="prev">← Back</button>' : '') + (d.step < 5 ? '<button class="btn primary" id="next">Next →</button>' : '') + '</div><div id="warn"></div>'; }
    function render() {
      var sd = d.side != null && d.side < 2 ? P.sides[d.side] : null, body = '';
      if (d.step === 0) {
        body = '<h3>Step 1: Pick your side</h3><p class="tipline">Read the prompt above. Which side can you back up with the documents?</p><div class="sides">' + P.sides.map(function (s, i) { return '<button class="side' + (d.side === i ? ' on' : '') + '" data-side="' + i + '">' + esc(s.pos) + '<div class="small" style="margin-top:6px">Helpful documents: ' + s.docs.map(function (id) { var x = docBy(id); return x ? esc(x.name) : id; }).join(', ') + '</div></button>'; }).join('') + '</div>' +
          '<details' + (d.side === 2 ? ' open' : '') + '><summary class="tipline" style="cursor:pointer">✏️ I have a different position</summary>' + field('own', 'My position', 'Write your position in a few words') + '<button class="btn" id="useown" style="margin-top:8px">Use my position</button></details>';
      } else if (d.step === 1) {
        body = '<h3>Step 2: Write your claim (1 point)</h3><p class="tipline">A claim takes one side AND gives your reasons. Readers call this a “line of reasoning.” Just repeating the prompt earns nothing.</p>' +
          field('claim', 'My position', 'e.g. ' + sideTxt()) + field('because', 'because… (your main reason or two)', 'e.g. ' + (sd ? sd.because : 'it protects…'), true) +
          '<div class="frame">Your claim: <b>' + esc(d.claim || '…') + '</b> because <b>' + esc(d.because || '…') + '</b>.</div>' + (sd ? hint('<b>Example claim:</b> ' + esc(sd.pos) + ' because ' + esc(sd.because) + '.') : '');
      } else if (d.step === 2) {
        body = '<h3>Step 3: Evidence from a listed document</h3><p class="tipline">Pick one of the listed documents, then use a specific idea or quote from it. Name the document.</p><div class="dpick">' + P.docs.map(function (id) { var x = docBy(id); return x ? '<button class="dpk' + (d.e1doc === id ? ' on' : '') + '" data-doc="' + id + '"><b>' + esc(x.name) + '</b>' + esc(x.clue || '') + '</button>' : ''; }).join('') + '</div>' +
          (d.e1doc ? docHelp(d.e1doc) + field('e1', 'What the document says (in your words, or a short quote)', 'In ' + (docBy(d.e1doc) || {}).name + ', the author argues that…', true) + field('e1how', 'How this supports your claim (this is your reasoning)', 'This supports my claim because…', true) +
            (sd && sd.ev && sd.ev[d.e1doc] ? hint(esc(sd.ev[d.e1doc])) : '') : '');
      } else if (d.step === 3) {
        var others = P.docs.filter(function (id) { return id !== d.e1doc; });
        body = '<h3>Step 4: A second piece of evidence</h3><p class="tipline">Use another listed document, a Supreme Court case, or something real you learned in class (a law, an event, a court ruling). It must be specific: names, dates, what happened.</p>' +
          '<div class="dpick">' + others.map(function (id) { var x = docBy(id); return x ? '<button class="dpk' + (d.e2src === id ? ' on' : '') + '" data-src2="' + id + '"><b>📜 ' + esc(x.name) + '</b>' + esc(x.clue || '') + '</button>' : ''; }).join('') +
          '<button class="dpk' + (d.e2src === 'own' ? ' on' : '') + '" data-src2="own"><b>🧠 My own knowledge</b>A case, law, or event from class</button></div>' +
          (d.e2src && d.e2src !== 'own' ? docHelp(d.e2src) : '') + (d.e2src === 'own' && sd && sd.own ? '<div class="dhelp"><b>Ideas that fit your side:</b> ' + sd.own + '</div>' : '') +
          (d.e2src ? field('e2', 'Your second piece of evidence', 'For example, …', true) + field('e2how', 'How this supports your claim', 'This shows that… because…', true) : '');
      } else if (d.step === 4) {
        var other = d.side === 0 ? P.sides[1] : d.side === 1 ? P.sides[0] : null;
        body = '<h3>Step 5: Answer the other side (1 point)</h3><p class="tipline">Describe a real opposing view, then answer it. Pick a way to answer:</p><div class="chips">' + [['refutation', 'Refute: show it is wrong'], ['concession', 'Concede: admit part of it, then explain why your side still wins'], ['rebuttal', 'Rebut: turn their point around']].map(function (x) { return '<button class="chipbtn' + (d.rtype === x[0] ? ' on' : '') + '" data-rt="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
          (other ? '<div class="dhelp"><b>The other side says:</b> ' + esc(other.pos) + ' because ' + esc(other.because) + '.' + (other.docs.length ? ' They would cite ' + other.docs.map(function (id) { var x = docBy(id); return x ? esc(x.name) : id; }).join(' or ') + '.' : '') + '</div>' : '') +
          field('opp', 'The opposing view', d.rtype === 'concession' ? 'Although some argue that…' : 'Some people argue that…', true) +
          field('reply', 'Your answer to it', d.rtype === 'concession' ? 'That is partly true, but… so my claim still holds.' : d.rtype === 'refutation' ? 'However, this is wrong because…' : 'However, that same point actually shows…', true);
      } else {
        var paras = assemble();
        body = '<h3>Step 6: Your essay</h3><p class="tipline">Here is your essay put together. Read it out loud, fix anything that sounds off (go back to any step above), then copy it or print it.</p>' +
          field('concl', 'One-sentence conclusion (optional)', 'In conclusion, …') +
          '<div class="essay" id="essayout">' + paras.map(function (x) { return '<p>' + x + '</p>'; }).join('') + '</div>' +
          '<div class="actions"><button class="btn primary" id="copy">📋 Copy my essay</button><button class="btn" id="print">🖨️ Print</button><button class="btn" id="rub">📋 Score it with the AP rubric</button></div><div id="rubout"></div>';
      }
      U.page(['#essay', 'Argument Essay builder'], '<div class="card ess"><div class="small">🗣️ Argument Essay · Unit ' + P.u + '</div><h2>' + esc(P.title) + '</h2>' + promptBox() +
        '<div class="esteps">' + STEPS.map(function (s, i) { return '<button data-step="' + i + '" class="' + (i === d.step ? 'on ' : '') + (okStep(i) ? 'ok' : '') + '">' + (i + 1) + '. ' + s + '</button>'; }).join('') + '</div>' + body + nav() + '</div>');
      wire();
    }
    function sent(s) { s = String(s || '').trim(); if (!s) return ''; s = s.charAt(0).toUpperCase() + s.slice(1); return /[.!?”"]$/.test(s) ? s : s + '.'; }
    function low(s) { s = String(s || '').trim(); return s.charAt(0).toLowerCase() + s.slice(1); }
    function miss(s) { return '<span class="miss">[' + s + ']</span>'; }
    function assemble() {
      var claim = d.claim && d.because ? esc(sent(d.claim.replace(/[.]$/, '') + ' because ' + low(d.because))) : miss('your claim (Step 2)');
      var e1n = d.e1doc && docBy(d.e1doc) ? docBy(d.e1doc).name : '';
      var p1 = d.e1 ? esc(sent(d.e1)) + ' ' + esc(sent(d.e1how)) : miss('evidence from ' + (e1n || 'a listed document') + ' (Step 3)');
      var p2 = d.e2 ? esc(sent(d.e2)) + ' ' + esc(sent(d.e2how)) : miss('your second piece of evidence (Step 4)');
      var p3 = d.opp ? (/^\s*(although|while|even though)\b/i.test(d.opp) && d.reply ? esc(sent(d.opp.trim().replace(/[.,]$/, '') + ', ' + low(d.reply))) : esc(sent(d.opp)) + ' ' + esc(sent(d.reply))) : miss('the opposing view and your answer (Step 5)');
      var c = d.concl ? esc(sent(d.concl)) : (d.claim ? 'In conclusion, ' + esc(low(d.claim).replace(/[.]$/, '')) + '.' : '');
      return [claim, p1, p2, p3].concat(c ? [c] : []);
    }
    function wire() {
      document.querySelectorAll('[data-f]').forEach(function (el) { el.oninput = function () { d[el.dataset.f] = el.value; dsave(); var fr = document.querySelector('.frame'); if (fr && d.step === 1) fr.innerHTML = 'Your claim: <b>' + esc(d.claim || '…') + '</b> because <b>' + esc(d.because || '…') + '</b>.'; if (d.step === 5) document.getElementById('essayout').innerHTML = assemble().map(function (x) { return '<p>' + x + '</p>'; }).join(''); }; });
      document.querySelectorAll('[data-step]').forEach(function (b) { b.onclick = function () { d.step = +b.dataset.step; dsave(); render(); }; });
      document.querySelectorAll('[data-side]').forEach(function (b) { b.onclick = function () { d.side = +b.dataset.side; if (!d.claim || P.sides.some(function (s) { return s.pos === d.claim; })) d.claim = P.sides[d.side].pos; dsave(); render(); }; });
      var uo = document.getElementById('useown'); if (uo) uo.onclick = function () { if (!d.own) return; d.side = 2; d.claim = d.own; dsave(); render(); };
      document.querySelectorAll('[data-doc]').forEach(function (b) { b.onclick = function () { d.e1doc = b.dataset.doc; var x = docBy(d.e1doc); if (!d.e1 && x) d.e1 = 'In ' + x.name + ', '; dsave(); render(); }; });
      document.querySelectorAll('[data-src2]').forEach(function (b) { b.onclick = function () { d.e2src = b.dataset.src2; var x = docBy(d.e2src); if ((!d.e2 || /^In [^,]+, $/.test(d.e2)) && x) d.e2 = 'In ' + x.name + ', '; else if (d.e2src === 'own' && /^In [^,]+, $/.test(d.e2)) d.e2 = ''; dsave(); render(); }; });
      document.querySelectorAll('[data-rt]').forEach(function (b) { b.onclick = function () { d.rtype = b.dataset.rt; dsave(); render(); }; });
      var pv = document.getElementById('prev'); if (pv) pv.onclick = function () { d.step--; dsave(); render(); };
      var nx = document.getElementById('next'); if (nx) nx.onclick = function () {
        var warn = '';
        if (d.step === 1 && d.because && d.because.trim().split(/\s+/).length < 4) warn = 'Your reason is very short. A strong claim says WHY in a full phrase.';
        if (d.step === 2 && d.e1how && strip(d.e1how).trim().split(/\s+/).length < 8) warn = 'Say more about HOW this proves your claim. That sentence is your reasoning point.';
        if (!okStep(d.step) && d.step < 5) warn = 'Fill in this step first, or tap a step above to skip ahead.';
        if (warn && !nx.dataset.w) { document.getElementById('warn').innerHTML = '<div class="msg info">' + warn + ' (Tap Next again to keep going anyway.)</div>'; nx.dataset.w = 1; return; }
        d.step++; dsave(); render();
      };
      var cp = document.getElementById('copy'); if (cp) cp.onclick = function () {
        var txt = assemble().map(function (x) { return strip(x).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"'); }).join('\n\n');
        d.done = true; dsave();
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { cp.textContent = '✅ Copied!'; }, function () { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); cp.textContent = '✅ Copied!'; } catch (e) {} ta.remove(); });
      };
      var pr = document.getElementById('print'); if (pr) pr.onclick = function () { d.done = true; dsave(); window.print(); };
      var rb = document.getElementById('rub'); if (rb) rb.onclick = function () {
        d.done = true; dsave();
        var rows = [['Claim', 1, ['My claim takes one side.', 'It gives a reason, not just the prompt again.']], ['Evidence', 3, ['Evidence 1 is specific and comes from a listed document.', 'Evidence 1 supports my claim.', 'Evidence 2 is specific (a document, a case, or a real event).', 'Evidence 2 supports my claim.']], ['Reasoning', 1, ['I explained HOW my evidence proves my claim, not just what it says.']], ['Opposing view', 1, ['I described a real opposing view and answered it.']]];
        var out = document.getElementById('rubout');
        out.innerHTML = '<div class="rubric">' + rows.map(function (r, i) { return '<div class="small" style="margin-top:8px"><b>' + r[0] + '</b> <span class="ptbox">' + r[1] + ' pt' + (r[1] > 1 ? 's' : '') + '</span></div>' + r[2].map(function (n, j) { return '<label class="chk"><input type="checkbox" data-r="' + i + '-' + j + '"><span>' + n + '</span></label>'; }).join(''); }).join('') + '<div id="rtot" style="margin-top:10px;font-weight:800;font-size:18px"></div></div>';
        var tk = {};
        function tot() {
          var c = tk['0-0'] && tk['0-1'] ? 1 : 0, s1 = tk['1-0'] && tk['1-1'], s2 = tk['1-2'] && tk['1-3'], ev = s1 && s2 ? 3 : (s1 || s2) ? 2 : (tk['1-0'] || tk['1-2']) ? 1 : 0;
          var r = tk['2-0'] ? 1 : 0, o = tk['3-0'] ? 1 : 0, sum = c + ev + r + o;
          document.getElementById('rtot').textContent = 'Your score: ' + sum + ' of 6 (claim ' + c + ', evidence ' + ev + ', reasoning ' + r + ', opposing view ' + o + ')';
          if (sum === 6 && !tot.cheered) { tot.cheered = 1; U.confetti(); }
        }
        out.querySelectorAll('input').forEach(function (cb) { cb.onchange = function () { tk[cb.dataset.r] = cb.checked; cb.parentNode.classList.toggle('on', cb.checked); tot(); }; });
        tot(); out.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    }
    render();
  }

  GV.exam = { verbOf: verbOf, checksFor: checksFor, quick: quick, verbs: VERB, item: item, count: count, stimItems: function (n) { ensure(); return pickSets(function () { return true; }, n); }, rubric: RUBRIC, kinds: KIND, stim: stim, frq: frq, essay: function (p) { return p[1] ? essay(p) : essayList(); }, ensure: ensure };
})();

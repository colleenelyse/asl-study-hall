window.US = window.US || {}; US.U = US.U || {};
/* asl.cool/apush: drawings. 2026-12-12: one timeline per period, drawn from that period's tl list (uN.js).
   US.g(id) returns SVG markup; US.graphNames and US.graphUnit list every drawing. */
(function () {
  var C = { ink: '#0f1126', txt: '#e6e8f7', mut: '#8b91b8', line: '#3a4174' };
  var COL = [null, '#f2668b', '#f5c537', '#3ecf8e', '#a685f2', '#4ab0f5', '#ff9f43', '#5ee0e0', '#ff7eb6', '#b5e655'];
  var YRS = [null, '1491–1607', '1607–1754', '1754–1800', '1800–1848', '1844–1877', '1865–1898', '1890–1945', '1945–1980', '1980–present'];
  var NAMES = {}, UNIT = {};
  for (var n = 1; n <= 9; n++) { NAMES['tl-' + n] = 'Period ' + n + ' timeline (' + YRS[n] + ')'; UNIT['tl-' + n] = n; }
  function esc(s) { return String(s).replace(/<[^>]+>/g, '').replace(/&(?![a-z#0-9]+;)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function wrap(s, max) { var w = String(s).split(' '), out = [], cur = ''; w.forEach(function (x) { if ((cur + ' ' + x).trim().length > max && cur) { out.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); }); if (cur) out.push(cur); return out; }
  function timeline(n) {
    var tl = (US.U[n] && US.U[n].tl) || [], col = COL[n], W = 900, top = 26, rows = [], y = top;
    tl.forEach(function (e, i) { var lines = wrap(e[1], 62); rows.push({ y: y, e: e, lines: lines, alt: i % 2 }); y += 18 + lines.length * 21; });
    var H = y + 16;
    var out = '<svg class="graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(NAMES['tl-' + n] + ': ' + tl.map(function (e) { return e[0] + ' ' + e[1]; }).join('; ')) + '" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif">' +
      '<rect width="' + W + '" height="' + H + '" rx="12" fill="' + C.ink + '"/>' +
      '<line x1="132" y1="' + (top - 8) + '" x2="132" y2="' + (H - 14) + '" stroke="' + col + '" stroke-width="5" stroke-linecap="round" opacity=".55"/>';
    rows.forEach(function (r) {
      var cy = r.y + 14;
      if (r.alt) out += '<rect x="150" y="' + (r.y - 2) + '" width="' + (W - 166) + '" height="' + (r.lines.length * 21 + 12) + '" rx="8" fill="#1b1e3a"/>';
      out += '<text x="112" y="' + (cy + 7) + '" text-anchor="end" font-size="21" font-weight="800" fill="' + col + '">' + esc(r.e[0]) + '</text>' +
        '<circle cx="132" cy="' + cy + '" r="8" fill="' + C.ink + '" stroke="' + col + '" stroke-width="4"/>' +
        r.lines.map(function (l, k) { return '<text x="164" y="' + (cy + 7 + k * 21) + '" font-size="19" fill="' + C.txt + '">' + esc(l) + '</text>'; }).join('');
    });
    return out + '</svg>';
  }
  US.graphNames = NAMES; US.graphUnit = UNIT;
  US.g = function (id) { var m = /^tl-(\d)$/.exec(id || ''); return m ? timeline(+m[1]) : ''; };
})();

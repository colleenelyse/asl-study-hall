/* Biology Study Lab: DNA and RNA puzzle pieces, drawn in code (SVG).
   Rules the shapes follow: A fits only T (DNA) or U (RNA) with TWO round tabs; C fits only G with THREE square tabs.
   A and G are big (two-ring bases), C, T and U are small (one-ring bases), so every pair is the same total width.
   T has one extra small bump (the methyl group); U does not. The colors are the same on every page; every piece also shows its letter.
   Pieces.strands({top, bottom, topKind, bottomKind, gap, hl, ends, rails, label}) -> svg string
   Pieces.groups(top, bottom, opts)  -> one small svg per codon (3 bases), wrapped in a flex row
   Pieces.legend()                   -> the three pairs that fit, with a one-line explanation */
(function () {
  'use strict';
  var COL = { A: '#3ecf8e', T: '#f2668b', C: '#4ab0f5', G: '#f5c537', U: '#f5923a' }, INK = '#12142A';
  var PUR = { A: 1, G: 1 }, H = { A: 50, G: 50, C: 34, T: 34, U: 34 }, PITCH = 56, uid = 0;
  var NAME = { A: 'adenine', T: 'thymine', C: 'cytosine', G: 'guanine', U: 'uracil' };

  /* local drawing, connector edge at the bottom (y = h); returns {defs, shape} */
  function shape(b) {
    var h = H[b], c = COL[b], id = 'pm' + (++uid), defs = '', s = '', i, x;
    if (PUR[b]) {
      s += '<rect x="2" y="0" width="48" height="' + h + '" rx="6" fill="' + c + '" stroke="' + INK + '" stroke-width="1"/>';
      if (b === 'A') [16, 36].forEach(function (cx) { s += '<rect x="' + (cx - 4) + '" y="' + h + '" width="8" height="3" fill="' + c + '"/><circle cx="' + cx + '" cy="' + (h + 3) + '" r="5.5" fill="' + c + '" stroke="' + INK + '" stroke-width="1"/><rect x="' + (cx - 4) + '" y="' + (h - 1) + '" width="8" height="5" fill="' + c + '"/>'; });
      else [11, 26, 41].forEach(function (cx) { s += '<rect x="' + (cx - 4.5) + '" y="' + (h - 1) + '" width="9" height="9" fill="' + c + '" stroke="' + INK + '" stroke-width="1"/><rect x="' + (cx - 3.5) + '" y="' + (h - 2) + '" width="7" height="4" fill="' + c + '"/>'; });
    } else {
      var m = '<rect x="-10" y="-12" width="80" height="80" fill="#fff"/>';
      if (b === 'C') [11, 26, 41].forEach(function (cx) { m += '<rect x="' + (cx - 5.2) + '" y="' + (h - 8.5) + '" width="10.4" height="10" fill="#000"/>'; });
      else [16, 36].forEach(function (cx) { m += '<circle cx="' + cx + '" cy="' + (h - 2.5) + '" r="6.6" fill="#000"/>'; });
      defs = '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="-10" y="-12" width="80" height="80">' + m + '</mask>';
      s += '<rect x="2" y="0" width="48" height="' + h + '" rx="6" fill="' + c + '" mask="url(#' + id + ')"/>';
      if (b === 'T') s += '<circle cx="42" cy="-1" r="4.5" fill="' + c + '" stroke="' + INK + '" stroke-width="1"/><rect x="38" y="0" width="8" height="3" fill="' + c + '"/>';
    }
    return { defs: defs, shape: s };
  }
  function piece(b, x, yTop, face, hl) {
    var h = H[b], p = shape(b), g = '', tx = x + 26, ty = yTop + h / 2 + 7;
    if (face === 'down') g = '<g transform="translate(' + x + ',' + yTop + ')">' + p.shape + '</g>';
    else g = '<g transform="translate(' + x + ',' + (yTop + h) + ') scale(1,-1)">' + p.shape + '</g>';
    if (hl) g += '<rect x="' + (x + 1) + '" y="' + (yTop - 1) + '" width="50" height="' + (h + 2) + '" rx="7" fill="none" stroke="#fff" stroke-width="3.5"/>';
    g += '<text x="' + tx + '" y="' + ty + '" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="22" fill="' + INK + '">' + b + '</text>';
    return { defs: p.defs, g: g };
  }
  function pent(cx, cy, rna) {
    var pts = [[0, -8], [8, -2.5], [5, 7], [-5, 7], [-8, -2.5]].map(function (p) { return (cx + p[0]) + ',' + (cy + p[1]); }).join(' ');
    return '<polygon points="' + pts + '" fill="#a685f2" stroke="' + INK + '" stroke-width="1"/>' + (rna ? '<circle cx="' + (cx + 9) + '" cy="' + (cy + 6) + '" r="3" fill="#d8c8ff" stroke="' + INK + '" stroke-width="1"/>' : '');
  }
  function strands(o) {
    var top = (o.top || '').split(''), bot = (o.bottom || '').split(''), n = Math.max(top.length, bot.length), gap = o.gap || 0, rails = o.rails !== false;
    var hl = o.hl || [], padx = o.ends ? 22 : 4, railH = rails ? 32 : 4, defs = '', body = '', i;
    var hasB = bot.length > 0, y0 = railH, yb = y0 + (hasB ? 84 : 52) + gap, W = n * PITCH + padx * 2, Ht = hasB ? yb + railH : y0 + 58;
    if (rails) {
      var ty = 14, by = yb + 18;
      body += '<line x1="' + padx + '" y1="' + ty + '" x2="' + (padx + n * PITCH) + '" y2="' + ty + '" stroke="#c9cfee" stroke-width="3"/>';
      if (bot.length) body += '<line x1="' + padx + '" y1="' + by + '" x2="' + (padx + n * PITCH) + '" y2="' + by + '" stroke="#c9cfee" stroke-width="3"/>';
      for (i = 0; i <= n; i++) {
        body += '<circle cx="' + (padx + i * PITCH) + '" cy="' + ty + '" r="5" fill="#f5f0c0" stroke="' + INK + '" stroke-width="1"/>';
        if (bot.length) body += '<circle cx="' + (padx + i * PITCH) + '" cy="' + by + '" r="5" fill="#f5f0c0" stroke="' + INK + '" stroke-width="1"/>';
      }
    }
    for (i = 0; i < n; i++) {
      var x = padx + i * PITCH + 2, t = top[i], b = bot[i], cx = padx + i * PITCH + 28;
      if (t && t !== '?') {
        if (rails) body += '<rect x="' + (cx - 2) + '" y="20" width="4" height="' + (y0 - 20) + '" fill="#c9cfee"/>' + pent(cx, 14, (o.topKind || 'dna') === 'rna');
        var pt = piece(t, x, y0, 'down', hl.indexOf(i) >= 0); defs += pt.defs; body += pt.g;
      }
      if (b && b !== '?' && t && t !== '?') {
        var hb = H[b], pb = piece(b, x, yb - hb, 'up', hl.indexOf(i) >= 0); defs += pb.defs; body += pb.g;
        if (rails) body += '<rect x="' + (cx - 2) + '" y="' + yb + '" width="4" height="' + (by - yb - 6) + '" fill="#c9cfee"/>' + pent(cx, by, (o.bottomKind || 'dna') === 'rna');
      } else if (b === '?') {
        var hq = 84 - H[t || 'A']; body += '<rect x="' + x + '" y="' + (yb - hq) + '" width="48" height="' + hq + '" rx="6" fill="none" stroke="#9aa3d6" stroke-width="2" stroke-dasharray="5 4"/><text x="' + (x + 26) + '" y="' + (yb - hq / 2 + 8) + '" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="22" fill="#9aa3d6">?</text>';
        if (rails) body += '<rect x="' + (cx - 2) + '" y="' + yb + '" width="4" height="' + (by - yb - 6) + '" fill="#c9cfee"/>' + pent(cx, by, (o.bottomKind || 'dna') === 'rna');
      }
    }
    if (o.ends && rails) {
      var tt = function (x, y, s) { return '<text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" font-size="14" fill="#c9cfee">' + s + '</text>'; };
      body += tt(10, 14, "5'") + tt(W - 10, 14, "3'");
      if (bot.length) body += tt(10, yb + 18, "3'") + tt(W - 10, yb + 18, "5'");
    }
    var label = o.label || ('Puzzle pieces. Top strand ' + top.join(' ') + (bot.length ? '. Bottom strand ' + bot.join(' ') : '') + '.');
    return '<svg viewBox="0 0 ' + W + ' ' + Ht + '" style="width:100%;max-width:' + (o.max || Math.max(160, Math.round(W * (o.scale || 1.15)))) + 'px;height:auto;display:block;background:#12142a;border-radius:10px" role="img" aria-label="' + label.replace(/"/g, '') + '"><defs>' + defs + '</defs>' + body + '</svg>';
  }
  function groups(top, bottom, o) {
    o = o || {};
    var out = '', n = Math.max(top.length, bottom.length), hl = o.hl || [];
    for (var i = 0; i < n; i += 3) {
      var h2 = hl.filter(function (k) { return k >= i && k < i + 3; }).map(function (k) { return k - i; });
      out += '<div style="flex:0 1 210px;min-width:150px">' + strands({ top: top.slice(i, i + 3), bottom: bottom.slice(i, i + 3), topKind: o.topKind, bottomKind: o.bottomKind, gap: o.gap, hl: h2, label: 'Codon ' + (i / 3 + 1) + '. Top ' + top.slice(i, i + 3).split('').join(' ') + (bottom ? '. Bottom ' + bottom.slice(i, i + 3).split('').join(' ') : ''), scale: 1.2 }) +
        (o.names && o.names[i / 3] ? '<p class="small" style="text-align:center;margin:4px 0 0"><strong>' + o.names[i / 3] + '</strong></p>' : '') + '</div>';
    }
    return '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start">' + out + '</div>';
  }
  function legend() {
    return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">' +
      '<div>' + strands({ top: 'A', bottom: 'T', rails: false, label: 'Adenine fits thymine with two round tabs', max: 120 }) + '<p class="small"><strong>A with T</strong> in DNA: two round tabs.</p></div>' +
      '<div>' + strands({ top: 'A', bottom: 'U', rails: false, bottomKind: 'rna', label: 'Adenine fits uracil with two round tabs', max: 120 }) + '<p class="small"><strong>A with U</strong> in RNA: two round tabs. U is T without the small bump.</p></div>' +
      '<div>' + strands({ top: 'C', bottom: 'G', rails: false, label: 'Cytosine fits guanine with three square tabs', max: 120 }) + '<p class="small"><strong>C with G</strong>: three square tabs. No other pair fits.</p></div></div>';
  }
  function comp(s, rna) { var m = { A: rna ? 'U' : 'T', T: 'A', C: 'G', G: 'C', U: 'A' }; return s.split('').map(function (c) { return m[c]; }).join(''); }
  window.Pieces = { strands: strands, groups: groups, legend: legend, comp: comp, COL: COL };
})();

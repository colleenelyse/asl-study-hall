/* asl.cool font previews for people logged in with the asl.cool password (2026-12-16):
   the REAL font draws the words, big and sharp, on a transparent background: no watermark, copyable, savable as a PNG.
   The font files only load for a signed-in visitor (the worker checks the cookie), so this file holds no font. */
(function () {
  var K = '#2A2140', F = 'ASL Handcrafted';
  var S = { regular: [F, K], left: [F + ' Regular - Left Hand', K], labeled: [F + ' Labeled', '#2F7BFF'], 'labeled-black': [F + ' Labeled - Black Letters', '#E0458F'],
    fill: [F + ' Fill', '#7A4DFF'], 'white-black': [F + ' White with Black Lines'], 'white-color': [F + ' White with Color Lines', '#7A4DFF'],
    'high-contrast': [F + ' High Contrast'], 'black-white': [F + ' Black with White Lines'],
    skin1: [F + ' Skin Tone 1 - Fair'], skin2: [F + ' Skin Tone 2 - Medium Fair'], skin3: [F + ' Skin Tone 3 - Medium'], skin4: [F + ' Skin Tone 4 - Medium Dark'], skin5: [F + ' Skin Tone 5 - Dark'],
    berry: [F + ' Berry + Magenta'], ocean: [F + ' Ocean + Sapphire'], mint: [F + ' Mint + Emerald'], grape: [F + ' Grape + Amethyst'], sunshine: [F + ' Sunshine + Topaz'], aqua: [F + ' Aqua + Turquoise'],
    'rainbow-pastel': [F + ' Rainbow Pastel'], 'rainbow-jewel': [F + ' Rainbow Jewel'], 'gradient-pastel': [F + ' Rainbow Gradient Pastel'], 'gradient-bright': [F + ' Rainbow Gradient Bright'] };
  var PAIRS = /^(berry|ocean|mint|grape|sunshine|aqua)$/;
  var LO = { a: 2, b: 0, c: 0, d: 5, e: 3, f: 0, g: 5, h: 1, i: 4, j: 4, k: 4, l: 1, m: 5, n: 1, o: 2, p: 0, q: 2, r: 1, s: 0, t: 5, u: 4, v: 5, w: 3, x: 1, y: 4, z: 3 },
      UP = { a: 4, b: 5, c: 5, d: 4, e: 0, f: 1, g: 3, h: 4, i: 2, j: 1, k: 1, l: 5, m: 1, n: 0, o: 3, p: 4, q: 1, r: 5, s: 1, t: 3, u: 0, v: 1, w: 5, x: 5, y: 2, z: 5 };
  function rainbow(t, grad) {      // as few capitals as possible so no two neighbors match
    var col = function (ch) { var l = ch.toLowerCase(); if (!(l in LO)) return -1; return ch === l ? LO[l] : (grad ? (LO[l] + 3) % 6 : UP[l]); };
    var opts = function (ch) { var l = ch.toLowerCase(); if (!(l in LO)) return [ch]; return ch === l ? [ch, ch.toUpperCase()] : [ch, l]; };
    var n = t.length, O = [], cost = [], from = [], i, a, b;
    for (i = 0; i < n; i++) O.push(opts(t[i]));
    for (i = 0; i < n; i++) { cost.push([]); from.push([]);
      for (a = 0; a < O[i].length; a++) { var own = a ? 1 : 0;
        if (!i) { cost[i][a] = own; from[i][a] = -1; continue; }
        var best = 1e9, bi = 0;
        for (b = 0; b < O[i - 1].length; b++) { var c = cost[i - 1][b] + own, p = col(O[i - 1][b]), q = col(O[i][a]); if (p >= 0 && p === q) c += 100; if (c < best) { best = c; bi = b; } }
        cost[i][a] = best; from[i][a] = bi; } }
    if (!n) return t;
    a = 0; var last = cost[n - 1]; for (var k = 1; k < last.length; k++) if (last[k] < last[a]) a = k;
    var out = []; for (i = n - 1; i >= 0; i--) { out.unshift(O[i][a]); a = from[i][a]; } return out.join('');
  }
  var css = null, me = null;
  function loadCss() {
    if (css) return css;
    css = new Promise(function (ok, no) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/font/webfonts/asl-handcrafted.css'; l.onload = ok; l.onerror = no; document.head.appendChild(l); });
    return css;
  }
  // true when this visitor is signed in (the worker answers from the password cookie)
  function check() {
    if (!me) me = fetch('/font/me', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) { return !!d.unlocked; }).catch(function () { return false; });
    return me;
  }
  // a transparent PNG (Blob): the hands trimmed with a little room, 240 px tall hands
  function render(text, style) {
    var s = S[style] || S.regular, fam = s[0], color = s[1] || K, px = 240, lab = style.indexOf('labeled') === 0, lh = px * (lab ? 1.7 : 1.35);
    var lines = PAIRS.test(style) && /[a-z]/i.test(text) ? [text.toLowerCase(), text.toUpperCase()]
      : /^(rainbow|gradient)/.test(style) ? [rainbow(text, style.indexOf('gradient') === 0)] : [text];
    var font = px + 'px "' + fam + '"';
    return loadCss().then(function () { return document.fonts.load(font, lines.join('')); }).then(function () {
      var c = document.createElement('canvas'), ctx = c.getContext('2d'); ctx.font = font;
      var w = 0; lines.forEach(function (l) { w = Math.max(w, ctx.measureText(l).width); });
      c.width = Math.ceil(w + px * 2); c.height = Math.ceil(lh * lines.length + px * 2);
      ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      lines.forEach(function (l, i) { ctx.fillText(l, c.width / 2, px + lh * (i + 0.5)); });
      var d = ctx.getImageData(0, 0, c.width, c.height).data, W = c.width, H = c.height, x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) throw new Error('Type a letter or number first.');
      var pad = Math.round(px * 0.12), o = document.createElement('canvas'); o.width = x1 - x0 + 1 + pad * 2; o.height = y1 - y0 + 1 + pad * 2;
      o.getContext('2d').drawImage(c, x0, y0, x1 - x0 + 1, y1 - y0 + 1, pad, pad, x1 - x0 + 1, y1 - y0 + 1);
      return new Promise(function (ok, no) { o.toBlob(function (b) { b ? ok(b) : no(new Error('Could not make the picture.')); }, 'image/png'); });
    });
  }
  function copy(blob) {
    if (!(navigator.clipboard && window.ClipboardItem)) return Promise.reject(new Error('This browser cannot copy pictures. Use Save PNG instead.'));
    return navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  }
  function save(blob, name) {
    var a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  }
  window.aslHQ = { check: check, render: render, copy: copy, save: save };
})();

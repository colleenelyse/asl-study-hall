/* asl.cool/chem: "Watch it step by step" walkthroughs for Unit 3 (Atom and Nuclear) and Unit 4 (Periodic Table and Ions).
   Same player as walk.js (read its header). Every walkthrough uses its OWN example (never a student's problem):
   nitrogen-15, a made-up nucleus on the band, radon-220 and sodium-24, U-235 → Cs-140 + Rb-93, a 60 g sample with a
   7-day half-life, element X (X-20 and X-22), bismuth, iodine, sulfur, lithium's flame, and charges tripled. */
(function () {
  var C = window.Chem; if (!C || !C.walk) return;
  var W = C.wd, K = C.WC;
  var RED = '#dc2626', GRAY = '#94a3b8', BG = '#12142a', CELL = '#2a2f57';
  var KM = '#4ab0f5', KN = '#4ade80', KD = '#c084fc';      /* metal, nonmetal, metalloid (the same colors as classify.js) */
  function f1(v) { return String(Math.round(v * 10) / 10); }
  /* fade a group in (now) or just show it (not now) */
  function show(inner, now, begin, dur) {
    if (!now) return '<g>' + inner + '</g>';
    return '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="' + (begin || 0) + 's" dur="' + (dur || 0.5) + 's" fill="freeze"/>' + inner + '</g>';
  }
  /* fade a group out (now); gone when the step is over */
  function gone(inner, now, begin, dur) {
    if (!now) return '';
    return '<g><animate attributeName="opacity" from="1" to="0" begin="' + (begin || 0) + 's" dur="' + (dur || 0.4) + 's" fill="freeze"/>' + inner + '</g>';
  }
  function grp(inner, cls, delay) { return '<g class="' + cls + '"' + (delay ? ' style="animation-delay:' + delay + 's"' : '') + '>' + inner + '</g>'; }

  /* ---------- shared drawings ---------- */
  /* a nucleus: p protons (red) and n neutrons (gray) packed in a sunflower. o.only = 'p' or 'n' draws just one kind */
  function nuc(cx, cy, p, n, r, o) {
    o = o || {}; r = r || 7; var tot = p + n, out = '';
    for (var i = 0; i < tot; i++) {
      var isP = Math.floor((i + 1) * p / tot) > Math.floor(i * p / tot);
      if ((o.only === 'p' && !isP) || (o.only === 'n' && isP)) continue;
      var a = i * 2.39996, d = r * 0.95 * Math.sqrt(i + 0.5);
      out += '<circle cx="' + f1(cx + Math.cos(a) * d) + '" cy="' + f1(cy + Math.sin(a) * d) + '" r="' + r + '" fill="' + (isP ? RED : GRAY) + '" stroke="' + BG + '" stroke-width="1"/>';
    }
    return out;
  }
  function rings(cx, cy, radii) {
    return radii.map(function (r, i) {
      var outer = i === radii.length - 1;
      return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + (outer ? K.yellow : GRAY) + '" stroke-width="' + (outer ? 2.5 : 1.5) + '" stroke-dasharray="4 5"/>';
    }).join('');
  }
  function dots(cx, cy, r, k) {
    var out = '';
    for (var i = 0; i < k; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / k; out += W.e(f1(cx + r * Math.cos(a)), f1(cy + r * Math.sin(a))); }
    return out;
  }
  /* an atom as rings: red nucleus (Z+), n rings out to radius R, val electrons on the yellow outer ring (8 spots, filled in order).
     o.from: the rings start at this radius and shrink or grow to R (now). o.empty: draw the empty spots too. */
  function atomR(cx, cy, R, n, Z, val, now, o) {
    o = o || {}; var nr = 17, out = '', R0 = o.from || R, an = !!(now && R0 !== R), T = ' begin="' + (o.begin == null ? 0.6 : o.begin) + 's" dur="1.4s" fill="freeze"';
    function rr(Rx, j) { return nr + 6 + (Rx - nr - 6) * j / n; }
    for (var j = 1; j <= n; j++) {
      var outer = j === n;
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + f1(an ? rr(R0, j) : rr(R, j)) + '" fill="none" stroke="' + (outer ? K.yellow : GRAY) + '" stroke-width="' + (outer ? 2.5 : 1.5) + '" stroke-dasharray="4 5">' +
        (an ? '<animate attributeName="r" from="' + f1(rr(R0, j)) + '" to="' + f1(rr(R, j)) + '"' + T + '/>' : '') + '</circle>';
    }
    for (var k = 0; k < 8; k++) {
      var a = spotA(R, k), x0 = cx + R0 * Math.cos(a), y0 = cy + R0 * Math.sin(a), x1 = cx + R * Math.cos(a), y1 = cy + R * Math.sin(a);
      if (k < val) out += '<circle cx="' + f1(an ? x0 : x1) + '" cy="' + f1(an ? y0 : y1) + '" r="6" fill="' + K.yellow + '" stroke="' + BG + '" stroke-width="1.5">' +
        (an ? '<animate attributeName="cx" from="' + f1(x0) + '" to="' + f1(x1) + '"' + T + '/><animate attributeName="cy" from="' + f1(y0) + '" to="' + f1(y1) + '"' + T + '/>' : '') + '</circle>';
      else if (o.empty) out += '<circle cx="' + f1(x1) + '" cy="' + f1(y1) + '" r="6" fill="none" stroke="' + K.yellow + '" stroke-width="1.5" stroke-dasharray="2 2"/>';
    }
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + nr + '" fill="' + RED + '" stroke="#fff" stroke-width="1"/>' + W.t(cx, cy + 6, Z + '+', { size: 16, c: '#fff', w: 900 });
    return out;
  }
  function spotA(R, k) { var off = Math.min(0.3, 9 / R); return -Math.PI / 2 + (k % 4) * Math.PI / 2 + (k < 4 ? -off : off); }
  function spot(cx, cy, R, k) { var a = spotA(R, k); return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; }
  /* isotope notation: mass number top left, atomic number bottom left, then the symbol (its left edge at x) */
  function iso(x, y, A, Z, sym, o) {
    o = o || {}; var s = o.size || 30, ns = Math.max(16, Math.round(s * 0.58));
    return W.t(x - 2, y - Math.round(s * 0.52), A, { size: ns, c: o.ac || o.c || K.ink, a: 'end' }) + W.t(x - 2, y + 3, Z, { size: ns, c: o.zc || o.c || K.ink, a: 'end' }) +
      W.t(x, y, sym, { size: s, c: o.c || K.ink, a: 'start', w: 800 });
  }
  function numW(A, Z, s) { return Math.max(String(A).length, String(Z).length) * Math.max(16, Math.round(s * 0.58)) * 0.6 + 2; }
  /* one nuclear equation centered at cx. items: [A, Z, sym, {c, cls, delay}] or a plain string ('→', '+', '3', '+ energy') */
  function eqRow(items, cx, y, s) {
    var ws = items.map(function (it) { return typeof it === 'string' ? (it.length > 2 ? it.length * s * 0.5 + 12 : s * 1.3) : numW(it[0], it[1], s) + String(it[2]).length * s * 0.66 + 8; });
    var x = cx - ws.reduce(function (a, b) { return a + b; }, 0) / 2, out = '';
    items.forEach(function (it, i) {
      var m;
      if (typeof it === 'string') m = W.t(f1(x + ws[i] / 2), y, it, { size: s, c: it === '→' || it === '+' ? K.mute : K.ink });
      else {
        var o = it[3] || {};
        m = iso(f1(x + numW(it[0], it[1], s) + 2), y, it[0], it[1], it[2], { size: s, c: o.c });
        if (o.cls) m = grp(m, o.cls, o.delay);
      }
      out += m; x += ws[i];
    });
    return out;
  }
  /* the periodic table (periods 1-6, main shape) as small squares */
  var POS = { H: [1, 1], He: [18, 1], Li: [1, 2], Be: [2, 2], B: [13, 2], C: [14, 2], N: [15, 2], O: [16, 2], F: [17, 2], Ne: [18, 2],
    Na: [1, 3], Mg: [2, 3], Al: [13, 3], Si: [14, 3], P: [15, 3], S: [16, 3], Cl: [17, 3], Ar: [18, 3],
    K: [1, 4], Ca: [2, 4], Ga: [13, 4], Ge: [14, 4], As: [15, 4], Se: [16, 4], Br: [17, 4], Kr: [18, 4],
    Rb: [1, 5], Sr: [2, 5], In: [13, 5], Sn: [14, 5], Sb: [15, 5], Te: [16, 5], I: [17, 5], Xe: [18, 5],
    Cs: [1, 6], Ba: [2, 6], Tl: [13, 6], Pb: [14, 6], Bi: [15, 6], Po: [16, 6], At: [17, 6], Rn: [18, 6] };
  var AT = {}; Object.keys(POS).forEach(function (s) { AT[POS[s].join(',')] = s; });
  var METALLOID = ['B', 'Si', 'Ge', 'As', 'Sb', 'Te'], NONMETAL = ['H', 'C', 'N', 'O', 'F', 'P', 'S', 'Cl', 'Se', 'Br', 'I', 'He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'];
  function hasCell(g, p) { return p === 1 ? (g === 1 || g === 18) : p <= 3 ? (g <= 2 || g >= 13) : true; }
  /* pick(sym, g, p) → a fill color or ''. o.lab(sym) → write the symbol. o.tc = text color */
  function cells(x0, y0, cw, pick, o) {
    o = o || {}; var out = '';
    for (var p = 1; p <= 6; p++) for (var g = 1; g <= 18; g++) {
      if (!hasCell(g, p)) continue;
      var s = AT[g + ',' + p] || '', fill = pick(s, g, p); if (!fill) continue;
      var x = x0 + (g - 1) * cw, y = y0 + (p - 1) * cw;
      out += '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="' + (cw - 2) + '" height="' + (cw - 2) + '" rx="3" fill="' + fill + '"/>';
      if (o.lab && s && o.lab(s)) out += W.t(x + cw / 2, y + cw / 2 + 6, s, { size: 16, c: o.tc || BG, w: 800 });
    }
    return out;
  }
  function stair(x0, y0, cw, cls) {
    var pts = [[13, 1], [13, 3], [14, 3], [14, 4], [15, 4], [15, 5], [16, 5], [16, 6]].map(function (q) { return (x0 + q[0] * cw) + ',' + (y0 + q[1] * cw); }).join(' ');
    return '<polyline points="' + pts + '" fill="none" stroke="' + K.bad + '" stroke-width="4" stroke-linejoin="round"' + (cls ? ' class="' + cls + '"' : '') + '/>';
  }
  function cellBox(sym, x0, y0, cw, col, cls) {
    var q = POS[sym], x = x0 + (q[0] - 1) * cw, y = y0 + (q[1] - 1) * cw;
    return '<rect x="' + (x - 1) + '" y="' + (y - 1) + '" width="' + (cw + 2) + '" height="' + (cw + 2) + '" rx="4" fill="none" stroke="' + col + '" stroke-width="3.5"' + (cls ? ' class="' + cls + '"' : '') + '/>';
  }
  function cellC(sym, x0, y0, cw) { var q = POS[sym]; return [x0 + (q[0] - 0.5) * cw, y0 + (q[1] - 0.5) * cw]; }
  /* bars that grow (now) with the symbol under and the value over each */
  function bars(x0, base, list, max, H, bw, gap, col, now) {
    var out = '';
    list.forEach(function (it, i) {
      var h = it[1] / max * H, x = x0 + i * (bw + gap), y = base - h, b = (i * 0.3).toFixed(1);
      out += '<rect x="' + x + '" y="' + f1(now ? base : y) + '" width="' + bw + '" height="' + f1(now ? 0 : h) + '" rx="3" fill="' + col + '">' +
        (now ? '<animate attributeName="height" from="0" to="' + f1(h) + '" begin="' + b + 's" dur=".6s" fill="freeze"/><animate attributeName="y" from="' + base + '" to="' + f1(y) + '" begin="' + b + 's" dur=".6s" fill="freeze"/>' : '') + '</rect>' +
        W.t(x + bw / 2, base + 22, it[0], { size: 18 }) + show(W.t(x + bw / 2, f1(y - 8), it[2] || it[1], { size: 16, c: K.mute }), now, i * 0.3 + 0.5, 0.3);
    });
    return out;
  }
  /* the mini table for trend summaries: grid at (150, 64), 24 px squares */
  var TX = 150, TY = 64, TW = 24;
  function miniTable() { return cells(TX, TY, TW, function () { return CELL; }); }

  /* =============== Unit 3: atoms and isotopes =============== */
  var AX = 330, AY = 150;
  C.walk.reg('i-atom', { title: 'Inside an atom: nitrogen-15', steps: [
    { cap: 'This is <b>nitrogen-15</b> as an isotope symbol. The <b>top</b> number is the <b>mass number</b> (15). The <b>bottom</b> number is the <b>atomic number</b> (7).', svg: function (now) {
      return iso(112, 168, '15', '7', 'N', { size: 64, ac: K.yellow, zc: K.bad }) +
        grp(W.t(80, 62, 'mass number', { size: 18, c: K.yellow }) + W.arrow(80, 70, 84, 104, { c: K.yellow }), 'w-in') +
        grp(W.t(80, 240, 'atomic number', { size: 18, c: K.bad }) + W.arrow(80, 222, 84, 184, { c: K.bad }), 'w-in', 0.6);
    } },
    { cap: '<b>Protons = atomic number</b>. Nitrogen has <b>7 protons</b> (+). The number of protons is what makes it nitrogen.', svg: function (now) {
      return grp(nuc(AX, AY, 7, 8, 7, { only: 'p' }), 'w-pop') +
        grp(W.t(540, 84, '7 protons', { size: 22, c: K.bad }) + W.t(540, 108, '= atomic number', { size: 16, c: K.mute }), 'w-in', 0.3);
    } },
    { cap: '<b>Neutrons = mass number − atomic number</b>: 15 − 7 = <b>8 neutrons</b>. Neutrons have no charge.', svg: function (now) {
      return W.slide(nuc(AX, AY, 7, 8, 7, { only: 'n' }), 0, -200, 0, 0, now, 1.2) +
        grp(W.t(540, 150, '8 neutrons', { size: 22 }) + W.t(540, 174, '15 − 7 = 8', { size: 18, c: K.yellow }), 'w-in', 0.8);
    } },
    { cap: 'A neutral atom has <b>as many electrons as protons</b>: <b>7 electrons</b> (−). 2 on the first ring, 5 on the outer ring.', svg: function (now) {
      return rings(AX, AY, [62, 100]) + grp(dots(AX, AY, 62, 2), 'w-pop') + grp(dots(AX, AY, 100, 5), 'w-pop', 0.4) +
        grp(W.t(540, 214, '7 electrons', { size: 22, c: K.yellow }) + W.t(540, 238, '= 7 protons', { size: 16, c: K.mute }), 'w-in', 0.7);
    } },
    { cap: 'Check: <b>protons + neutrons = mass number</b>, 7 + 8 = 15 ✓. Electrons are too light to count. Nitrogen-14 has only 7 neutrons: same element, different neutrons = <b>isotopes</b>.', svg: function (now) {
      return grp(W.box(462, 254, 156, 40, { c: K.good, sw: 3 }) + W.t(540, 281, '7 + 8 = 15 ✓', { size: 20, c: K.good }), 'w-pop');
    } }
  ] });

  /* =============== Unit 3: nuclear =============== */
  /* the band of stability, the same shape as nuclear.js */
  function center(Z) { var d = Math.max(0, Z - 20); return Z + 0.45 * d + 0.004 * d * d; }
  function wid(Z) { return 1.5 + 0.06 * Z; }
  function chart(z0, z1, n0, n1) {
    var X0 = 70, X1 = 416, Y0 = 268, Y1 = 38;
    var sx = function (Z) { return X0 + (Z - z0) / (z1 - z0) * (X1 - X0); }, sy = function (N) { return Y0 - (N - n0) / (n1 - n0) * (Y0 - Y1); };
    function cl(N) { return Math.min(n1, Math.max(n0, N)); }
    return { sx: sx, sy: sy,
      axes: function (tz, tn) {
        var h = '<rect x="' + X0 + '" y="' + Y1 + '" width="' + (X1 - X0) + '" height="' + (Y0 - Y1) + '" fill="#151833"/>';
        tz.forEach(function (z) { h += '<line x1="' + f1(sx(z)) + '" y1="' + Y1 + '" x2="' + f1(sx(z)) + '" y2="' + Y0 + '" stroke="#2a3060"/>' + W.t(f1(sx(z)), Y0 + 20, z, { size: 16, c: K.mute, w: 600 }); });
        tn.forEach(function (n) { h += '<line x1="' + X0 + '" y1="' + f1(sy(n)) + '" x2="' + X1 + '" y2="' + f1(sy(n)) + '" stroke="#2a3060"/>' + W.t(X0 - 6, f1(sy(n) + 6), n, { size: 16, c: K.mute, w: 600, a: 'end' }); });
        return h + W.t(70, 26, 'neutrons ↑', { size: 16, c: K.mute, a: 'start' }) + W.t(436, 292, 'protons →', { size: 16, c: K.mute, a: 'start' });
      },
      band: function (cls) {
        var up = [], lo = [];
        for (var Z = Math.max(1, z0); Z <= Math.min(83, z1); Z += 0.5) {
          up.push(f1(sx(Z)) + ',' + f1(sy(cl(center(Z) + wid(Z))))); lo.unshift(f1(sx(Z)) + ',' + f1(sy(cl(center(Z) - wid(Z)))));
        }
        return '<polygon points="' + up.concat(lo).join(' ') + '" fill="#22c55e" fill-opacity=".4" stroke="#22c55e" stroke-width="1.5"' + (cls ? ' class="' + cls + '"' : '') + '/>';
      },
      line83: function () { return z1 >= 83 ? '<line x1="' + f1(sx(83)) + '" y1="' + Y1 + '" x2="' + f1(sx(83)) + '" y2="' + Y0 + '" stroke="#f87171" stroke-width="2" stroke-dasharray="5 4"/>' + W.t(f1(sx(83)), Y1 - 6, '83', { size: 16, c: '#f87171' }) : ''; },
      dot: function (Z, N, cls) { return '<circle cx="' + f1(sx(Z)) + '" cy="' + f1(sy(N)) + '" r="8" fill="#fff" stroke="' + BG + '" stroke-width="2"' + (cls ? ' class="' + cls + '"' : '') + '/>'; },
      /* the dot hops along a path (now): one hop = one decay */
      hop: function (path, col, now, dt) {
        var out = '', n = path.length - 1, D = 0.8 + n * dt, i, sxp = this.sx, syp = this.sy;
        for (i = 1; i <= n; i++) {
          out += '<line x1="' + f1(sxp(path[i - 1][0])) + '" y1="' + f1(syp(path[i - 1][1])) + '" x2="' + f1(sxp(path[i][0])) + '" y2="' + f1(syp(path[i][1])) + '" stroke="' + col + '" stroke-width="3.5" stroke-linecap="round"' +
            (now ? ' opacity="0"><animate attributeName="opacity" from="0" to="1" begin="' + (0.8 + i * dt - 0.1).toFixed(2) + 's" dur=".1s" fill="freeze"/></line>' : '/>');
        }
        for (i = 1; i < n; i++) out += '<circle cx="' + f1(sxp(path[i][0])) + '" cy="' + f1(syp(path[i][1])) + '" r="4" fill="' + col + '"/>';
        var last = path[n];
        if (!now) return out + this.dot(last[0], last[1]);
        var xs = [sxp(path[0][0])].concat(path.map(function (p) { return sxp(p[0]); })).map(f1).join(';');
        var ys = [syp(path[0][1])].concat(path.map(function (p) { return syp(p[1]); })).map(f1).join(';');
        var kt = [0]; for (i = 0; i <= n; i++) kt.push(((0.8 + i * dt) / D).toFixed(3));
        return out + '<circle cx="' + f1(sxp(path[0][0])) + '" cy="' + f1(syp(path[0][1])) + '" r="8" fill="#fff" stroke="' + BG + '" stroke-width="2">' +
          '<animate attributeName="cx" values="' + xs + '" keyTimes="' + kt.join(';') + '" dur="' + D.toFixed(2) + 's" fill="freeze"/><animate attributeName="cy" values="' + ys + '" keyTimes="' + kt.join(';') + '" dur="' + D.toFixed(2) + 's" fill="freeze"/></circle>';
      } };
  }
  var FULL = chart(0, 96, 0, 160);
  function fullChart(now) {
    var c = FULL;
    return c.axes([0, 20, 40, 60, 80], [0, 40, 80, 120, 160]) + c.band(now ? 'w-in' : '') +
      '<line x1="' + f1(c.sx(0)) + '" y1="' + f1(c.sy(0)) + '" x2="' + f1(c.sx(96)) + '" y2="' + f1(c.sy(96)) + '" stroke="' + K.yellow + '" stroke-width="1.5" stroke-dasharray="5 5"/>' +
      W.t(316, 196, '1 : 1 line', { size: 16, c: K.yellow, a: 'start' }) + c.line83();
  }
  /* beta: too many neutrons, one hop = +1 proton, −1 neutron, until it reaches the band (same rule as nuclear.js) */
  var BPATH = (function () { var z = 30, n = 52, p = [[z, n]]; for (var i = 0; i < 8 && n > center(z) + wid(z) * 0.4; i++) { z += 1; n -= 1; p.push([z, n]); } return p; })();
  var APATH = (function () { var z = 92, n = 146, p = [[z, n]]; for (var i = 0; i < 5 && z > 82; i++) { z -= 2; n -= 2; p.push([z, n]); } return p; })();
  var BZ = chart(24, 44, 28, 58), AZ = chart(74, 96, 116, 152);
  C.walk.reg('n-band', { title: 'The band of stability', steps: [
    { cap: 'Every nucleus is one dot: <b>protons</b> across, <b>neutrons</b> up. The <b>green band</b> is where the <b>stable</b> nuclei are.', svg: function (now) {
      return fullChart(now) + grp(W.t(440, 80, 'green band', { size: 20, c: '#86efac', a: 'start' }) + W.t(440, 104, '= stable nuclei', { size: 16, a: 'start' }), 'w-in', 0.6);
    } },
    { cap: 'Small atoms are stable near <b>1 : 1</b> (the same number of protons and neutrons). Big atoms need <b>more neutrons</b>, so the band bends up.', svg: function (now) {
      var c = FULL;
      return grp(c.dot(8, 8) + W.t(112, 250, 'O-16: 8 p, 8 n', { size: 16, a: 'start' }), 'w-pop') +
        grp(c.dot(80, 122) + W.t(350, 70, 'Hg-202: 80 p, 122 n', { size: 16, a: 'end' }), 'w-pop', 0.6) +
        grp(W.t(440, 150, 'small: 1 : 1', { size: 18, c: K.yellow, a: 'start' }) + W.t(440, 182, 'big: more', { size: 18, a: 'start' }) + W.t(440, 204, 'neutrons', { size: 18, a: 'start' }), 'w-in', 1);
    } },
    { clear: true, cap: 'Zoom in. A dot <b>above</b> the band has <b>too many neutrons</b>. It fixes that with <b>beta decay</b>: each time, <b>a neutron turns into a proton</b>.', svg: function (now) {
      var c = BZ, s = BPATH[0];
      return c.axes([25, 30, 35, 40], [30, 40, 50]) + c.band() + W.t(f1(c.sx(s[0])), f1(c.sy(s[1]) - 16), 'too many n', { size: 16, c: K.bad }) +
        c.hop(BPATH, K.blue, now, 0.5) +
        W.t(440, 90, 'β decay:', { size: 20, c: K.blue, a: 'start' }) + W.t(440, 116, '+1 proton', { size: 18, a: 'start' }) + W.t(440, 140, '−1 neutron', { size: 18, a: 'start' }) +
        W.t(440, 176, 'one step right,', { size: 16, c: K.mute, a: 'start' }) + W.t(440, 198, 'one step down', { size: 16, c: K.mute, a: 'start' });
    } },
    { clear: true, cap: 'Past <b>83 protons</b> nothing is stable: the nucleus is <b>too big</b>. Uranium-238 uses <b>alpha decay</b>: each time it loses <b>2 protons and 2 neutrons</b>.', svg: function (now) {
      var c = AZ, s = APATH[0];
      return c.axes([75, 80, 85, 90, 95], [120, 130, 140, 150]) + c.band() + c.line83() + W.t(f1(c.sx(s[0])), f1(c.sy(s[1]) - 16), 'U-238', { size: 16, c: K.bad }) +
        c.hop(APATH, K.yellow, now, 0.6) +
        W.t(440, 90, 'α decay:', { size: 20, c: K.yellow, a: 'start' }) + W.t(440, 116, '−2 protons', { size: 18, a: 'start' }) + W.t(440, 140, '−2 neutrons', { size: 18, a: 'start' }) +
        W.t(440, 176, 'smaller, toward', { size: 16, c: K.mute, a: 'start' }) + W.t(440, 198, 'the band', { size: 16, c: K.mute, a: 'start' });
    } },
    { clear: true, cap: 'The rule: <b>inside the band = stable</b>. Above = too many neutrons → <b>beta</b>. Past 83 protons = too big → <b>alpha</b>. Below = too few neutrons: it also decays toward the band.', svg: function (now) {
      return fullChart(false) +
        grp(W.t(80, 105, 'too many n → β', { size: 16, c: K.blue, a: 'start' }), 'w-in') +
        grp(W.t(376, 62, 'too big → α', { size: 16, c: K.yellow, a: 'start' }), 'w-in', 0.4) +
        grp(W.t(330, 250, 'too few n', { size: 16, c: K.bad }), 'w-in', 0.8) +
        grp(W.t(226, 190, 'stable', { size: 16, c: '#eafff2', w: 900 }), 'w-in', 1.2) +
        grp(W.t(440, 140, 'inside = stable', { size: 18, c: K.good, a: 'start' }) + W.t(440, 168, 'outside = decays', { size: 18, a: 'start' }), 'w-pop', 1.6);
    } }
  ] });

  /* alpha, beta and gamma */
  function shields(now) {
    var walls = [['paper', 250, 8, '#f1f5f9'], ['aluminum', 380, 14, '#cbd5e1'], ['lead', 510, 30, '#64748b']], out = '';
    walls.forEach(function (w) { out += '<rect x="' + w[1] + '" y="50" width="' + w[2] + '" height="186" rx="2" fill="' + w[3] + '"/>' + W.t(w[1] + w[2] / 2, 262, w[0], { size: 16 }); });
    [['α', K.yellow, 246, 9, 90], ['β', K.blue, 376, 5, 145], ['γ', K.purple, 506, 0, 200]].forEach(function (r, i) {
      out += W.t(30, r[4] + 7, r[0], { size: 24, c: r[1], w: 900 });
      var stopX = r[2] - (r[3] || 14);
      var body = r[3] ? '<circle cx="0" cy="' + r[4] + '" r="' + r[3] + '" fill="' + r[1] + '"/>' : '<path d="M-28 ' + r[4] + ' q4 -9 8 0 t8 0 t8 0" fill="none" stroke="' + r[1] + '" stroke-width="3.5" stroke-linecap="round"/>';
      out += W.slide(body, 60, 0, stopX, 0, now, 1.5, i * 0.5);
    });
    return out;
  }
  C.walk.reg('n-decay', { title: 'Alpha, beta and gamma decay', steps: [
    { cap: 'An unstable nucleus throws something out. <b>Alpha (α)</b> = a helium nucleus: <b>2 protons + 2 neutrons</b>, written ⁴₂He.', svg: function (now) {
      return nuc(110, 120, 9, 11, 7) + W.t(110, 186, 'radon-220', { size: 16, c: K.mute }) +
        W.slide(nuc(0, 0, 2, 2, 7), 110, 120, 310, 120, now, 1.2) +
        show(iso(300, 182, '4', '2', 'He', { size: 30, c: K.yellow }) + W.t(320, 84, 'alpha particle', { size: 18, c: K.yellow }), now, 1.2);
    } },
    { cap: 'Radon-220 gives off an alpha. <b>Top</b> numbers: 220 = ? + 4, so <b>216</b>. <b>Bottom</b> numbers: 86 = ? + 2, so <b>84</b>. Element 84 is polonium (Po).', svg: function (now) {
      return eqRow([['220', '86', 'Rn'], '→', ['216', '84', 'Po', { c: K.good, cls: 'w-pop', delay: 1.4 }], '+', ['4', '2', 'He', { c: K.yellow }]], 300, 268, 30) +
        grp(W.t(440, 100, 'top: 220 − 4 = 216', { size: 18, a: 'start' }), 'w-in') +
        grp(W.t(440, 132, 'bottom: 86 − 2 = 84', { size: 18, a: 'start' }), 'w-in', 0.6) +
        grp(W.t(440, 164, '84 = Po', { size: 18, c: K.good, a: 'start' }), 'w-in', 1.2);
    } },
    { clear: true, cap: '<b>Beta (β)</b> = a fast electron, ⁰₋₁e. Inside the nucleus, <b>a neutron turns into a proton</b>, and the electron shoots out.', svg: function (now) {
      var change = '<circle cx="110" cy="120" r="8" fill="' + (now ? GRAY : RED) + '" stroke="#fff" stroke-width="2">' + (now ? '<animate attributeName="fill" from="' + GRAY + '" to="' + RED + '" begin=".6s" dur=".3s" fill="freeze"/>' : '') + '</circle>';
      return nuc(110, 120, 6, 8, 7) + change + W.t(110, 186, 'sodium-24', { size: 16, c: K.mute }) +
        W.slide(W.e(0, 0), 110, 120, 330, 84, now, 1, 0.8) +
        show(iso(318, 56, '0', '−1', 'e', { size: 30, c: K.yellow }) + W.t(110, 214, 'neutron → proton', { size: 18, c: K.bad }), now, 1.4);
    } },
    { cap: 'Sodium-24 gives off a beta. <b>Top</b>: 24 = ? + 0, so <b>24</b> (the mass stays the same). <b>Bottom</b>: 11 = ? + (−1), so <b>12</b>. Element 12 is magnesium.', svg: function (now) {
      return eqRow([['24', '11', 'Na'], '→', ['24', '12', 'Mg', { c: K.good, cls: 'w-pop', delay: 1.4 }], '+', ['0', '−1', 'e', { c: K.yellow }]], 300, 268, 30) +
        grp(W.t(440, 110, 'top: 24 − 0 = 24', { size: 18, a: 'start' }), 'w-in') +
        grp(W.t(440, 142, 'bottom: 11 + 1 = 12', { size: 18, a: 'start' }), 'w-in', 0.6) +
        grp(W.t(440, 174, '12 = Mg', { size: 18, c: K.good, a: 'start' }), 'w-in', 1.2);
    } },
    { clear: true, cap: '<b>Gamma (γ)</b> = pure energy, ⁰₀γ: no mass, no charge, so the numbers <b>do not change</b>. Paper stops α. Aluminum stops β. Only <b>lead</b> or concrete stops γ.', svg: function (now) {
      return shields(now);
    } },
    { clear: true, cap: 'The rule: the <b>top numbers</b> add up the same on both sides, and so do the <b>bottom numbers</b>. Alpha: mass − 4, atomic number − 2. Beta: mass the same, atomic number + 1.', svg: function (now) {
      var out = '';
      [[110, 'α alpha', '4', '2', 'He', K.yellow, 'mass − 4', 'atomic # − 2'], [320, 'β beta', '0', '−1', 'e', K.blue, 'mass same', 'atomic # + 1'], [530, 'γ gamma', '0', '0', 'γ', K.purple, 'no change', 'just energy']].forEach(function (c, i) {
        out += grp(W.box(c[0] - 95, 30, 190, 190, { c: c[5], sw: 2.5 }) + W.t(c[0], 64, c[1], { size: 22, c: c[5] }) + iso(c[0] - 6, 126, c[2], c[3], c[4], { size: 36, c: c[5] }) +
          W.t(c[0], 170, c[6], { size: 18 }) + W.t(c[0], 198, c[7], { size: 18 }), 'w-pop', i * 0.4);
      });
      return out + grp(W.t(320, 262, 'top numbers balance · bottom numbers balance', { size: 18, c: K.good }), 'w-in', 1.4);
    } }
  ] });

  /* fission and fusion */
  function flash(cx, cy, now, begin) {
    return now ? '<circle cx="' + cx + '" cy="' + cy + '" r="10" fill="#fde047" opacity="0"><animate attributeName="r" from="10" to="90" begin="' + begin + 's" dur=".7s" fill="freeze"/><animate attributeName="opacity" values="0;.9;0" begin="' + begin + 's" dur=".8s" fill="freeze"/></circle>' : '';
  }
  function neutron(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="7" fill="' + GRAY + '" stroke="#fff" stroke-width="1.5"/>'; }
  C.walk.reg('n-ff', { title: 'Fission and fusion', steps: [
    { cap: '<b>Fission</b> means a big nucleus <b>splits</b>. It starts when a <b>neutron</b> hits a uranium-235 nucleus.', svg: function (now) {
      return nuc(300, 120, 13, 17, 6) + W.t(300, 186, 'uranium-235', { size: 16, c: K.mute }) +
        (now ? W.slide(neutron(0, 120), 30, 0, 250, 0, now, 1.2) + gone(W.t(60, 96, 'neutron', { size: 16 }), now, 1.2) : '');
    } },
    { clear: true, cap: 'It <b>splits</b> into two middle-sized nuclei and gives off <b>3 more neutrons</b> and a <b>huge</b> amount of energy.', svg: function (now) {
      var out = gone(nuc(300, 120, 13, 17, 6), now, 0.3, 0.2) + flash(300, 120, now, 0.3);
      out += W.slide(nuc(0, 0, 7, 9, 6), 300, 120, 175, 115, now, 1, 0.4) + W.slide(nuc(0, 0, 5, 7, 6), 300, 120, 430, 115, now, 1, 0.4);
      [[600, 50], [615, 120], [600, 190]].forEach(function (p) { out += W.slide(neutron(0, 0), 300, 120, p[0], p[1], now, 1, 0.4); });
      return out + show(W.t(175, 178, 'cesium-140', { size: 16, c: K.mute }) + W.t(430, 178, 'rubidium-93', { size: 16, c: K.mute }) + W.t(300, 50, 'energy!', { size: 22, c: K.yellow }) + W.t(600, 236, '3 neutrons', { size: 16, c: K.mute }), now, 1.3);
    } },
    { cap: 'Check the numbers. <b>Top</b>: 235 + 1 = 236, and 140 + 93 + 3 = 236 ✓. <b>Bottom</b>: 92 + 0 = 92, and 55 + 37 = 92 ✓.', svg: function (now) {
      return grp(eqRow([['235', '92', 'U'], '+', ['1', '0', 'n'], '→', ['140', '55', 'Cs'], '+', ['93', '37', 'Rb'], '+', '3', ['1', '0', 'n']], 320, 250, 26), 'w-in') +
        grp(W.t(320, 290, 'top: 236 = 236 ✓   bottom: 92 = 92 ✓', { size: 16, c: K.good }), 'w-in', 0.8);
    } },
    { clear: true, cap: '<b>Fusion</b> means small nuclei <b>join</b> (fuse) into a bigger one. It needs millions of degrees, like inside the <b>sun</b>.', svg: function (now) {
      var out = W.t(320, 36, 'millions of degrees, like in the sun', { size: 18, c: K.yellow });
      if (now) {
        out += gone(W.slide(nuc(0, 0, 1, 0, 8), 60, 130, 300, 130, now, 1.2), now, 1.2, 0.1) + gone(W.slide(nuc(0, 0, 1, 1, 8), 580, 130, 340, 130, now, 1.2), now, 1.2, 0.1) +
          gone(W.t(60, 172, 'hydrogen-1', { size: 16, c: K.mute }) + W.t(580, 172, 'hydrogen-2', { size: 16, c: K.mute }), now, 0.8);
      }
      return out + flash(320, 130, now, 1.2) + show(nuc(320, 130, 2, 1, 8) + W.t(320, 186, 'helium-3', { size: 16, c: K.mute }) + W.t(320, 220, '+ energy', { size: 20, c: K.yellow }), now, 1.3);
    } },
    { cap: 'Check: <b>top</b> 1 + 2 = 3 ✓, <b>bottom</b> 1 + 1 = 2 ✓. Two hydrogen nuclei made one helium nucleus.', svg: function (now) {
      return grp(eqRow([['1', '1', 'H'], '+', ['2', '1', 'H'], '→', ['3', '2', 'He'], '+ energy'], 320, 264, 28), 'w-in');
    } },
    { clear: true, cap: 'Remember: <b>fission = split</b> (nuclear power plants). <b>Fusion = fuse, join</b> (the sun and the stars). Both give off <b>huge energy</b>.', svg: function (now) {
      var a = W.box(20, 30, 290, 210, { c: K.bad, sw: 2.5 }) + '<circle cx="80" cy="110" r="32" fill="' + RED + '" fill-opacity=".8"/>' + W.arrow(122, 110, 168, 110, { c: K.ink }) +
        '<circle cx="210" cy="88" r="20" fill="' + RED + '" fill-opacity=".8"/><circle cx="240" cy="136" r="17" fill="' + RED + '" fill-opacity=".8"/>' +
        W.t(165, 200, 'FISSION = split', { size: 22, c: K.bad }) + W.t(165, 226, 'power plants', { size: 16, c: K.mute });
      var b = W.box(330, 30, 290, 210, { c: K.blue, sw: 2.5 }) + '<circle cx="390" cy="92" r="13" fill="' + K.blue + '"/><circle cx="390" cy="132" r="13" fill="' + K.blue + '"/>' + W.arrow(420, 112, 466, 112, { c: K.ink }) +
        '<circle cx="530" cy="112" r="26" fill="' + K.blue + '"/>' + W.t(475, 200, 'FUSION = join', { size: 22, c: K.blue }) + W.t(475, 226, 'the sun and stars', { size: 16, c: K.mute });
      return grp(a, 'w-pop') + grp(b, 'w-pop', 0.4) + grp(W.t(320, 278, 'Both give off huge energy.', { size: 20, c: K.yellow }), 'w-in', 0.9);
    } }
  ] });

  /* half-life: 32 candies stand for a 60 g sample (half-life 7 days) */
  var MM = ['#ef4444', '#f59e0b', '#facc15', '#22c55e', '#3b82f6', '#a16207'];
  var ORDER = (function () { var a = [], s = 11, i; for (i = 0; i < 32; i++) a.push(i); for (i = 31; i > 0; i--) { s = (s * 9301 + 49297) % 233280; var j = Math.floor(s / 233280 * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; })();
  function candyXY(i) { return [44 + (i % 8) * 36, 74 + Math.floor(i / 8) * 36]; }
  function flips(from, to, now) {
    var out = '';
    for (var k = from; k < to; k++) {
      var p = candyXY(ORDER[k]), b = ((k - from) * 0.08).toFixed(2);
      out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="15" fill="#475569"' + (now ? ' opacity="0"><animate attributeName="opacity" from="0" to="1" begin="' + b + 's" dur=".25s" fill="freeze"/></circle>' : '/>');
    }
    return out;
  }
  var HG = [[0, 60], [7, 30], [14, 15], [21, 7.5]];
  function hx(d) { return 390 + d * 10; }
  function hy(g) { return 230 - g * 3; }
  function hpoint(i, lab, la) {
    var p = HG[i], q = HG[i - 1];
    return (q ? '<line class="w-tr" x1="' + hx(q[0]) + '" y1="' + f1(hy(q[1])) + '" x2="' + hx(p[0]) + '" y2="' + f1(hy(p[1])) + '" stroke="' + K.yellow + '" stroke-width="3"/>' : '') +
      grp('<circle cx="' + hx(p[0]) + '" cy="' + f1(hy(p[1])) + '" r="6" fill="' + K.yellow + '"/>' + (la === 'end' ? W.t(614, 196, lab, { size: 18, c: K.yellow, a: 'end' }) : W.t(hx(p[0]) + 10, f1(hy(p[1]) - 8), lab, { size: 18, c: K.yellow, a: 'start' })) +
        W.t(hx(p[0]), 254, p[0], { size: 16, c: K.mute }), 'w-pop', q ? 1 : 0);
  }
  C.walk.reg('n-half', { title: 'Half-life: halving over and over', steps: [
    { cap: 'A <b>half-life</b> is the time it takes for <b>half</b> of a radioactive sample to decay. Our sample: <b>60 g</b>, half-life <b>7 days</b>. 32 candies stand for the 60 g.', svg: function (now) {
      var out = '';
      for (var i = 0; i < 32; i++) { var p = candyXY(i); out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="15" fill="' + MM[i % 6] + '"/>' + W.t(p[0], p[1] + 5, 'm', { size: 16, c: '#fff', w: 900 }); }
      return grp(out, 'w-in') + W.t(170, 222, 'colored = not decayed yet', { size: 16, c: K.mute }) +
        '<line x1="390" y1="44" x2="390" y2="230" stroke="' + K.mute + '" stroke-width="1.5"/><line x1="390" y1="230" x2="612" y2="230" stroke="' + K.mute + '" stroke-width="1.5"/>' +
        W.t(380, 40, 'grams', { size: 16, c: K.mute, a: 'end' }) + W.t(500, 282, 'days', { size: 16, c: K.mute }) + hpoint(0, '60 g');
    } },
    { cap: 'After <b>7 days</b> (1 half-life), half of it has decayed: 60 ÷ 2 = <b>30 g</b> left.', svg: function (now) { return flips(0, 16, now) + hpoint(1, '30 g'); } },
    { cap: 'After <b>14 days</b> (2 half-lives): 30 ÷ 2 = <b>15 g</b>. Each time, half of what is <b>left</b> decays, not half of the start.', svg: function (now) { return flips(16, 24, now) + hpoint(2, '15 g'); } },
    { cap: 'After <b>21 days</b> (3 half-lives): 15 ÷ 2 = <b>7.5 g</b> left.', svg: function (now) { return flips(24, 28, now) + hpoint(3, '7.5 g', 'end'); } },
    { cap: 'The shortcut: number of half-lives = <b>time ÷ half-life</b> = 21 ÷ 7 = <b>3</b>. Then halve 3 times: 60 → 30 → 15 → 7.5 g. (Not 60 ÷ 3!)', svg: function (now) {
      return grp(W.box(20, 236, 320, 60, { c: K.good, sw: 2.5 }) + W.t(180, 260, '21 ÷ 7 = 3 half-lives', { size: 18 }) + W.t(180, 286, '60 → 30 → 15 → 7.5 g', { size: 18, c: K.good }), 'w-pop');
    } }
  ] });

  /* average atomic mass (Accel): element X, X-20 is 80 %, X-22 is 20 % */
  C.walk.reg('avgmass', { title: 'Average atomic mass: a weighted average', steps: [
    { cap: 'Element X has two isotopes. Out of every 10 atoms, <b>8 are X-20</b> (80%) and <b>2 are X-22</b> (20%). The average should be <b>close to 20</b>.', svg: function (now) {
      var out = '';
      for (var i = 0; i < 8; i++) out += grp('<circle cx="' + (44 + i * 34) + '" cy="96" r="15" fill="#f2668b"/>' + W.t(44 + i * 34, 102, '20', { size: 16, c: BG, w: 900 }), 'w-pop', (i * 0.08).toFixed(2));
      for (i = 0; i < 2; i++) out += grp('<circle cx="' + (46 + i * 38) + '" cy="182" r="17" fill="' + K.blue + '"/>' + W.t(46 + i * 38, 188, '22', { size: 16, c: BG, w: 900 }), 'w-pop', (0.8 + i * 0.1).toFixed(2));
      return out + W.t(30, 138, '80% are X-20', { size: 18, c: '#f2668b', a: 'start' }) + W.t(30, 226, '20% are X-22', { size: 18, c: K.blue, a: 'start' });
    } },
    { cap: 'Change each percent to a <b>decimal</b>: divide by 100. 80% → <b>0.80</b> and 20% → <b>0.20</b>. The decimals add up to 1.', svg: function (now) {
      return W.t(350, 62, 'isotope', { size: 16, c: K.mute }) + W.t(428, 62, 'decimal', { size: 16, c: K.mute }) + W.t(550, 62, 'mass × decimal', { size: 16, c: K.mute }) +
        '<line x1="316" y1="72" x2="626" y2="72" stroke="' + K.line + '" stroke-width="2"/>' +
        W.t(350, 110, 'X-20', { size: 20, c: '#f2668b' }) + W.t(350, 160, 'X-22', { size: 20, c: K.blue }) +
        grp(W.t(428, 110, '0.80', { size: 20 }) + W.t(428, 160, '0.20', { size: 20 }), 'w-in', 0.3);
    } },
    { cap: 'Multiply each <b>mass × decimal</b>: 20 × 0.80 = <b>16.00</b> and 22 × 0.20 = <b>4.40</b>. That is how much each isotope adds.', svg: function (now) {
      return grp(W.t(550, 110, '20 × 0.80 = 16.00', { size: 16 }), 'w-in') + grp(W.t(550, 160, '22 × 0.20 = 4.40', { size: 16 }), 'w-in', 0.5);
    } },
    { cap: 'Add the shares: 16.00 + 4.40 = <b>20.40 amu</b>. That is the average atomic mass.', svg: function (now) {
      return '<line x1="490" y1="176" x2="626" y2="176" stroke="' + K.mute + '" stroke-width="2"/>' +
        grp(W.box(368, 190, 252, 40, { c: K.good, sw: 3 }) + W.t(494, 217, '16.00 + 4.40 = 20.40 amu', { size: 18, c: K.good }), 'w-pop', 0.3);
    } },
    { clear: true, cap: 'Check with a seesaw: it balances at <b>20.40</b>, closest to X-20, the <b>most common</b> isotope. The average always lands between the masses, nearest the most common one.', svg: function (now) {
      var mx = function (m) { return 80 + (m - 19) * 120; }, piv0 = mx(21), piv1 = mx(20.4), out = '';
      for (var m = 19; m <= 23; m++) out += '<line x1="' + mx(m) + '" y1="210" x2="' + mx(m) + '" y2="218" stroke="' + K.mute + '" stroke-width="2"/>' + W.t(mx(m), 238, m, { size: 16, c: K.mute });
      out += '<line x1="60" y1="210" x2="580" y2="210" stroke="' + K.line + '" stroke-width="2"/>';
      var beam = '<rect x="70" y="150" width="500" height="7" rx="3" fill="' + K.mute + '"/>' +
        '<circle cx="' + mx(20) + '" cy="116" r="34" fill="#f2668b"/>' + W.t(mx(20), 122, '80%', { size: 18, c: BG, w: 900 }) +
        '<circle cx="' + mx(22) + '" cy="133" r="17" fill="' + K.blue + '"/>' + W.t(mx(22), 139, '20%', { size: 16, c: BG, w: 900 });
      out += now ? '<g transform="rotate(-7 ' + piv0 + ' 157)"><animateTransform attributeName="transform" type="rotate" from="-7 ' + piv0 + ' 157" to="0 ' + f1(piv1) + ' 157" begin="1s" dur="1.6s" fill="freeze"/>' + beam + '</g>' : beam;
      var tri = '<polygon points="' + f1(piv1) + ',158 ' + f1(piv1 - 16) + ',208 ' + f1(piv1 + 16) + ',208" fill="' + K.yellow + '"/>';
      out += now ? W.slide(tri, piv0 - piv1, 0, 0, 0, true, 1.6, 1) : tri;
      return out + show(W.t(f1(piv1), 272, 'balances at 20.40', { size: 20, c: K.yellow }), now, 2.6);
    } }
  ] });

  /* =============== Unit 4: the periodic table =============== */
  var GX = 40, GY = 48, GW = 26;
  function kindOf(s, g, p) { if (s === 'At') return ''; return METALLOID.indexOf(s) >= 0 ? 'd' : NONMETAL.indexOf(s) >= 0 ? 'n' : 'm'; }
  function legend(x, col, txt) { return '<rect x="' + x + '" y="232" width="20" height="20" rx="4" fill="' + col + '"/>' + W.t(x + 28, 248, txt, { size: 18, a: 'start' }); }
  C.walk.reg('cl-loc', { title: 'Metals, nonmetals and metalloids', steps: [
    { cap: 'Find the <b>staircase</b> on the right side of the periodic table. It starts under boron (B) and steps down.', svg: function (now) {
      return cells(GX, GY, GW, function () { return CELL; }, { lab: function (s) { return s === 'B' || s === 'Al'; }, tc: K.ink }) +
        stair(GX, GY, GW, now ? 'w-tr' : '') + show(W.t(GX + 13 * GW - 4, GY - 10, 'staircase', { size: 16, c: K.bad, a: 'end' }), now, 0.8);
    } },
    { cap: '<b>Metals</b> are on the <b>left</b> of the staircase. That is most of the table!', svg: function (now) {
      return grp(cells(GX, GY, GW, function (s, g, p) { return kindOf(s, g, p) === 'm' && s !== 'H' ? KM : ''; }, { lab: function (s) { return s === 'Na' || s === 'Al'; } }), 'w-in') + stair(GX, GY, GW) + legend(60, KM, 'metals');
    } },
    { cap: '<b>Nonmetals</b> are on the <b>right</b> of the staircase. <b>Hydrogen</b> is a nonmetal too, even though it sits on the left.', svg: function (now) {
      return grp(cells(GX, GY, GW, function (s) { return NONMETAL.indexOf(s) >= 0 ? KN : ''; }, { lab: function (s) { return s === 'H' || s === 'O' || s === 'Cl'; } }), 'w-in') + stair(GX, GY, GW) +
        cellBox('H', GX, GY, GW, '#fff', 'w-pulse') + legend(210, KN, 'nonmetals');
    } },
    { cap: '<b>Metalloids</b> touch the staircase: <b>B, Si, Ge, As, Sb, Te</b>. Aluminum touches it too, but aluminum is a metal.', svg: function (now) {
      return grp(cells(GX, GY, GW, function (s) { return METALLOID.indexOf(s) >= 0 ? KD : ''; }, { lab: function () { return true; } }), 'w-pop') + stair(GX, GY, GW) + legend(390, KD, 'metalloids');
    } },
    { cap: 'Try one: <b>bismuth (Bi)</b>, period 6, group 15. It is <b>left</b> of the staircase, so it is a <b>metal</b>, even though it is in a group with nonmetals at the top.', svg: function (now) {
      return cells(GX, GY, GW, function (s) { return s === 'Bi' ? KM : ''; }, { lab: function (s) { return s === 'Bi'; } }) + cellBox('Bi', GX, GY, GW, K.yellow, 'w-pulse') +
        grp(W.t(320, 286, 'Bi: left of the staircase → metal', { size: 18, c: KM }), 'w-in', 0.4);
    } }
  ] });

  /* classify from properties: a metal bar bends, a nonmetal lump crumbles, a metalloid crystal shatters */
  function bulb(x, y, glow, now, begin) {
    return (glow ? '<circle cx="' + x + '" cy="' + y + '" r="' + (glow > 0.5 ? 48 : 36) + '" fill="#ffe49a" opacity="' + (now ? 0 : glow) + '">' + (now ? '<animate attributeName="opacity" from="0" to="' + glow + '" begin="' + begin + 's" dur=".5s" fill="freeze"/>' : '') + '</circle>' : '') +
      '<circle cx="' + x + '" cy="' + y + '" r="24" fill="' + (glow ? '#fff7d6' : CELL) + '" fill-opacity="' + (glow ? glow : 1) + '" stroke="' + K.ink + '" stroke-width="2"/>' +
      '<rect x="' + (x - 11) + '" y="' + (y + 22) + '" width="22" height="16" rx="3" fill="' + GRAY + '"/>';
  }
  C.walk.reg('cl-prop', { title: 'Classify from properties', steps: [
    { cap: '<b>Metals</b> are <b>shiny</b> (luster), <b>malleable</b> (you can bend or hammer them without breaking), and they <b>conduct</b> electricity and heat.', svg: function (now) {
      var bar = '<path d="M60 110 Q110 ' + (now ? 110 : 148) + ' 160 110" fill="none" stroke="#cbd5e1" stroke-width="16" stroke-linecap="round">' +
        (now ? '<animate attributeName="d" from="M60 110 Q110 110 160 110" to="M60 110 Q110 148 160 110" begin=".6s" dur="1.2s" fill="freeze"/>' : '') + '</path>' +
        '<path d="M64 104 Q110 ' + (now ? 104 : 141) + ' 156 104" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8">' +
        (now ? '<animate attributeName="d" from="M64 104 Q110 104 156 104" to="M64 104 Q110 141 156 104" begin=".6s" dur="1.2s" fill="freeze"/>' : '') + '</path>' +
        '<polygon class="w-pulse" points="150,72 154,82 164,86 154,90 150,100 146,90 136,86 146,82" fill="#fff"/>';
      return W.t(110, 46, 'METAL', { size: 22, c: KM }) + bar + W.t(110, 186, 'shiny', { size: 18 }) + W.t(110, 210, 'bends, not breaks', { size: 18 }) + W.t(110, 234, 'conducts', { size: 18 });
    } },
    { cap: '<b>Nonmetals</b> are <b>dull</b> and <b>brittle</b> (a solid one crumbles), they do <b>not conduct</b>, and many are <b>gases</b>.', svg: function (now) {
      var L = '<polygon points="270,92 300,78 320,96 314,140 282,146 266,122" fill="#facc15"/>', R = '<polygon points="320,96 346,84 372,104 366,138 340,150 314,140" fill="#eab308"/>';
      return W.t(320, 46, 'NONMETAL', { size: 22, c: KN }) + W.slide(L, 0, 0, -16, 10, now, 0.8, 0.6) + W.slide(R, 0, 0, 16, 12, now, 0.8, 0.6) +
        show('<circle cx="304" cy="166" r="4" fill="#facc15"/><circle cx="330" cy="170" r="3" fill="#facc15"/><circle cx="318" cy="162" r="3" fill="#eab308"/>', now, 1.2) +
        W.t(320, 186, 'dull', { size: 18 }) + W.t(320, 210, 'brittle (crumbles)', { size: 18 }) + W.t(320, 234, 'no conducting', { size: 18 }) + W.t(320, 258, 'many are gases', { size: 18 });
    } },
    { cap: '<b>Metalloids</b> are a <b>mix</b>: shiny like a metal but brittle, and they conduct <b>a little</b> (semiconductors, used in computer chips).', svg: function (now) {
      var L = '<polygon points="500,80 530,74 530,150 496,140 486,108" fill="#6b7280" stroke="#e5e7eb" stroke-width="2"/>', R = '<polygon points="530,74 562,84 574,112 562,144 530,150" fill="#4b5563" stroke="#e5e7eb" stroke-width="2"/>';
      return W.t(530, 46, 'METALLOID', { size: 22, c: KD }) + W.slide(L, 0, 0, -12, 4, now, 0.6, 0.8) + W.slide(R, 0, 0, 12, 6, now, 0.6, 0.8) +
        '<line x1="506" y1="92" x2="520" y2="86" stroke="#fff" stroke-width="3" stroke-linecap="round" class="w-pulse"/>' +
        W.t(530, 186, 'shiny', { size: 18 }) + W.t(530, 210, 'but brittle', { size: 18 }) + W.t(530, 234, 'conducts a little', { size: 18 });
    } },
    { clear: true, cap: 'The conductivity test: put the sample in a circuit with a bulb. Metal → <b>bright</b>. Metalloid → <b>dim</b>. Nonmetal → <b>off</b>.', svg: function (now) {
      var out = '';
      [[110, '#cbd5e1', 0.9, 'metal: bright', KM], [320, '#4b5563', 0.35, 'metalloid: dim', KD], [530, '#facc15', 0, 'nonmetal: off', KN]].forEach(function (c, i) {
        out += '<polyline points="' + (c[0] - 40) + ',213 ' + (c[0] - 40) + ',150 ' + (c[0] - 8) + ',150" fill="none" stroke="' + K.mute + '" stroke-width="3"/><polyline points="' + (c[0] + 40) + ',213 ' + (c[0] + 40) + ',150 ' + (c[0] + 8) + ',150" fill="none" stroke="' + K.mute + '" stroke-width="3"/>' +
          '<rect x="' + (c[0] - 44) + '" y="204" width="88" height="22" rx="4" fill="' + c[1] + '"/>' + bulb(c[0], 100, c[2], now, 0.4 + i * 0.5) + W.t(c[0], 262, c[3], { size: 18, c: c[4] });
      });
      return out;
    } },
    { clear: true, cap: 'Try one: a <b>dark purple</b> solid that <b>crumbles</b>, and the bulb stays <b>off</b>. No metal signs, so it is a <b>nonmetal</b>. All metal signs → metal. None → nonmetal. Some of each → metalloid.', svg: function (now) {
      var L = '<polygon points="96,104 124,90 140,108 134,146 102,150 88,128" fill="#4c1d95" stroke="#a78bfa" stroke-width="2"/>', R = '<polygon points="140,108 166,98 186,116 178,146 152,156 134,146" fill="#3b0764" stroke="#a78bfa" stroke-width="2"/>';
      return W.slide(L, 0, 0, -12, 8, now, 0.8, 0.4) + W.slide(R, 0, 0, 12, 10, now, 0.8, 0.4) + W.t(138, 200, 'crumbles', { size: 18 }) + bulb(320, 110, 0, false) + W.t(320, 200, 'bulb off', { size: 18 }) +
        grp(W.t(430, 96, 'shiny, bends? no', { size: 18, a: 'start' }) + W.t(430, 126, 'conducts? no', { size: 18, a: 'start' }), 'w-in', 0.8) +
        grp(W.box(424, 150, 196, 46, { c: K.good, sw: 3 }) + W.t(522, 181, '→ nonmetal', { size: 22, c: K.good }), 'w-pop', 1.4);
    } }
  ] });

  /* trends */
  function arrowLab(x1, y1, x2, y2, col, txt, tx, ty, ta) { return W.arrow(x1, y1, x2, y2, { c: col, sw: 4 }) + W.t(tx, ty, txt, { size: 18, c: col, a: ta || 'middle' }); }
  C.walk.reg('t-rad', { title: 'Atomic radius: the size of an atom', steps: [
    { cap: '<b>Atomic radius</b> = the size of an atom. Look <b>down</b> group 1: lithium, sodium, potassium.', svg: function (now) {
      return grp(atomR(110, 150, 64, 2, 3, 1, false), 'w-pop') + grp(atomR(300, 150, 78, 3, 11, 1, false), 'w-pop', 0.4) + grp(atomR(510, 150, 95, 4, 19, 1, false), 'w-pop', 0.8) +
        W.t(110, 270, 'Li', { size: 22 }) + W.t(300, 270, 'Na', { size: 22 }) + W.t(510, 270, 'K', { size: 22 });
    } },
    { cap: 'Each row down adds <b>one more ring</b> of electrons. More rings → a <b>bigger</b> atom.', svg: function (now) {
      return grp(W.t(110, 292, '2 rings', { size: 16, c: K.mute }) + W.t(300, 292, '3 rings', { size: 16, c: K.mute }) + W.t(510, 292, '4 rings', { size: 16, c: K.mute }), 'w-in') +
        grp(arrowLab(190, 38, 440, 38, K.yellow, 'down the group: bigger', 315, 24), 'w-tr', 0.4);
    } },
    { clear: true, cap: 'Now go <b>across</b> period 3: sodium, silicon, chlorine. They all have <b>3 rings</b>, but more <b>protons</b>: 11+, 14+, 17+.', svg: function (now) {
      return atomR(110, 150, 78, 3, 11, 1, now) + atomR(320, 150, 50, 3, 14, 4, now, { from: 78, begin: 1 }) + atomR(530, 150, 42, 3, 17, 7, now, { from: 78, begin: 1 }) +
        W.t(110, 270, 'Na', { size: 22 }) + W.t(320, 270, 'Si', { size: 22 }) + W.t(530, 270, 'Cl', { size: 22 });
    } },
    { cap: 'More protons <b>pull</b> the same rings in tighter, so the atoms get <b>smaller</b> going right.', svg: function (now) {
      var out = '';
      [[320, 50], [530, 42]].forEach(function (a) {
        [45, 135, 225, 315].forEach(function (d) {
          var r = d * Math.PI / 180, x1 = a[0] + Math.cos(r) * (a[1] + 30), y1 = 150 + Math.sin(r) * (a[1] + 30), x2 = a[0] + Math.cos(r) * (a[1] + 10), y2 = 150 + Math.sin(r) * (a[1] + 10);
          out += W.arrow(f1(x1), f1(y1), f1(x2), f1(y2), { c: K.bad, sw: 3 });
        });
      });
      return grp(out, 'w-pulse') + grp(arrowLab(200, 38, 450, 38, K.yellow, 'across: smaller', 325, 24), 'w-tr', 0.4);
    } },
    { clear: true, cap: 'The rule: atomic radius gets <b>bigger going down</b> (more rings) and <b>bigger going left</b> (fewer protons pulling). The biggest atoms are at the <b>bottom left</b>.', svg: function (now) {
      var cs = cellC('Cs', TX, TY, TW);
      return miniTable() + grp(arrowLab(560, 46, 170, 46, K.yellow, 'bigger', 365, 32), 'w-in') + grp(arrowLab(126, 70, 126, 204, K.yellow, 'bigger', 118, 140, 'end'), 'w-in', 0.4) +
        grp(cells(TX, TY, TW, function (s) { return s === 'Cs' ? K.yellow : ''; }, { lab: function (s) { return s === 'Cs'; } }) + W.t(cs[0] - 10, 238, 'Cs: one of the biggest', { size: 18, c: K.yellow, a: 'start' }), 'w-pop', 0.9);
    } }
  ] });

  function tug(now) {
    var pair = W.e(-7, 0) + W.e(7, 0);
    return '<circle cx="230" cy="140" r="44" fill="' + CELL + '" stroke="' + GRAY + '" stroke-width="2"/><circle cx="380" cy="140" r="70" fill="' + CELL + '" stroke="' + K.good + '" stroke-width="2.5" fill-opacity=".8"/>' +
      W.t(222, 147, 'H', { size: 22 }) + W.t(400, 147, 'Cl', { size: 22 }) + W.slide(pair, 291, 140, 336, 140, now, 1.4, 0.6) +
      W.t(230, 230, 'H: 2.20', { size: 18, c: K.mute }) + W.t(400, 240, 'Cl: 3.16', { size: 18, c: K.good }) + show(W.arrow(320, 96, 380, 96, { c: K.good, sw: 4 }) + W.t(350, 80, 'Cl pulls harder', { size: 16, c: K.good }), now, 1.6);
  }
  C.walk.reg('t-en', { title: 'Electronegativity: the pull on shared electrons', steps: [
    { cap: '<b>Electronegativity</b> = how hard an atom <b>pulls on shared electrons</b> in a bond. It is a tug-of-war over the electron pair.', svg: function (now) { return tug(now); } },
    { clear: true, cap: 'Going <b>across</b> period 2, electronegativity <b>goes up</b>: more protons and smaller atoms pull harder.', svg: function (now) {
      return W.t(180, 36, 'across period 2 →', { size: 18, c: K.blue }) + bars(40, 228, [['Li', 0.98, '0.98'], ['C', 2.55, '2.55'], ['N', 3.04, '3.04'], ['O', 3.44, '3.44'], ['F', 3.98, '3.98']], 4, 160, 40, 20, K.blue, now);
    } },
    { cap: 'Going <b>down</b> group 17, it <b>goes down</b>: the outer electrons are <b>farther away</b> and blocked by more inner rings (shielding).', svg: function (now) {
      return W.t(490, 36, 'down group 17', { size: 18, c: K.purple }) + bars(380, 228, [['F', 3.98, '3.98'], ['Cl', 3.16, '3.16'], ['Br', 2.96, '2.96'], ['I', 2.66, '2.66']], 4, 160, 40, 20, K.purple, now);
    } },
    { clear: true, cap: 'Which pulls harder, <b>oxygen or sulfur</b>? Oxygen is <b>higher up</b> in group 16: smaller, so its pull is stronger. O 3.44, S 2.58.', svg: function (now) {
      var o = spot(190, 150, 50, 7), s = spot(450, 150, 76, 7);
      return atomR(190, 150, 50, 2, 8, 6, false, { empty: true }) + atomR(450, 150, 76, 3, 16, 6, false, { empty: true }) +
        (now ? W.slide(W.e(0, 0), 90, 40, o[0], o[1], true, 0.6, 0.5) + W.slide(W.e(0, 0), 340, 30, s[0], s[1], true, 1.8, 0.5) : W.e(f1(o[0]), f1(o[1])) + W.e(f1(s[0]), f1(s[1]))) +
        W.t(190, 250, 'O: 3.44', { size: 20, c: K.good }) + W.t(450, 262, 'S: 2.58', { size: 20, c: K.mute });
    } },
    { clear: true, cap: 'The rule: electronegativity goes <b>up</b> going <b>up</b> a group and going <b>right</b>. <b>Fluorine</b> is the highest. Noble gases are left out.', svg: function (now) {
      var f = cellC('F', TX, TY, TW);
      return miniTable() + grp(arrowLab(170, 46, 560, 46, K.yellow, 'higher', 365, 32), 'w-in') + grp(arrowLab(126, 204, 126, 70, K.yellow, 'higher', 118, 140, 'end'), 'w-in', 0.4) +
        '<rect x="' + (TX + 17 * TW) + '" y="' + TY + '" width="' + TW + '" height="' + 6 * TW + '" fill="' + BG + '" fill-opacity=".75" stroke="' + K.mute + '" stroke-dasharray="4 4"/>' +
        W.t(TX + 17.5 * TW, 228, 'left out', { size: 16, c: K.mute }) +
        grp(cells(TX, TY, TW, function (s) { return s === 'F' ? K.yellow : ''; }, { lab: function (s) { return s === 'F'; } }) + W.t(f[0] - 30, 262, 'F: 3.98, the highest', { size: 18, c: K.yellow, a: 'end' }), 'w-pop', 0.9);
    } }
  ] });

  C.walk.reg('t-ie', { title: 'Ionization energy: pulling off an electron', steps: [
    { cap: '<b>Ionization energy</b> = the energy needed to <b>pull one electron off</b> an atom. Here energy goes in and sodium loses its outer electron.', svg: function (now) {
      var e0 = spot(200, 150, 80, 2);
      return atomR(200, 150, 80, 3, 11, 0, false) + (now ? W.slide(W.e(0, 0), e0[0], e0[1], 470, 150, true, 1.2, 1) : W.e(470, 150)) +
        grp(W.arrow(330, 60, 268, 104, { c: K.yellow, sw: 4 }) + W.t(370, 52, 'energy in', { size: 18, c: K.yellow }), 'w-in') +
        show(W.t(470, 186, 'the electron leaves', { size: 16, c: K.mute }) + W.t(200, 270, 'Na → Na⁺', { size: 20, c: K.good }), now, 2.2);
    } },
    { clear: true, cap: 'Going <b>down</b> group 1 it <b>goes down</b>. The outer electron is <b>farther away</b>, so it is <b>easier</b> to pull off.', svg: function (now) {
      return W.t(170, 34, 'down group 1', { size: 18, c: K.purple }) + bars(30, 228, [['Li', 520], ['Na', 496], ['K', 419], ['Rb', 403], ['Cs', 376]], 1300, 170, 38, 18, K.purple, now) +
        W.t(320, 292, 'energy to pull off one electron (kJ/mol)', { size: 16, c: K.mute });
    } },
    { cap: 'Going <b>across</b> period 3 it <b>goes up</b>. More protons hold the electrons <b>tighter</b>, so it takes <b>more energy</b>.', svg: function (now) {
      return W.t(481, 34, 'across period 3 →', { size: 18, c: K.blue }) + bars(350, 228, [['Na', 496], ['Mg', 738], ['Si', 787], ['P', 1012], ['Cl', 1251]], 1300, 170, 38, 18, K.blue, now);
    } },
    { clear: true, cap: 'The rule: ionization energy goes <b>up</b> going <b>up</b> a group and going <b>right</b>, the same way as electronegativity. <b>Noble gases</b> are the highest. It is the opposite of atomic radius.', svg: function (now) {
      return miniTable() + grp(arrowLab(170, 46, 560, 46, K.yellow, 'higher', 365, 32), 'w-in') + grp(arrowLab(126, 204, 126, 70, K.yellow, 'higher', 118, 140, 'end'), 'w-in', 0.4) +
        grp(cells(TX, TY, TW, function (s, g) { return g === 18 ? K.yellow : ''; }) + W.t(TX + 17.5 * TW, 238, 'noble gases: highest', { size: 18, c: K.yellow, a: 'end' }), 'w-pop', 0.9);
    } }
  ] });

  /* reactivity: rising bubbles show how fast each metal reacts with water */
  function bubbles(x, w, n, speed, seed) {
    var out = '', s = seed;
    for (var i = 0; i < n; i++) {
      s = (s * 9301 + 49297) % 233280; var bx = x + 10 + (s / 233280) * (w - 20), d = (2.6 / speed * (0.7 + (i % 3) * 0.2)).toFixed(2), b = (i * 0.37 % 2).toFixed(2);
      out += '<circle cx="' + f1(bx) + '" cy="232" r="4" fill="none" stroke="#e0f2fe" stroke-width="1.5"><animate attributeName="cy" from="232" to="128" dur="' + d + 's" begin="' + b + 's" repeatCount="indefinite"/></circle>';
    }
    return out;
  }
  function beaker(x, sym, n, speed, fire, lab) {
    var out = '<rect x="' + (x - 70) + '" y="120" width="140" height="120" fill="' + K.blue + '" fill-opacity=".25"/>' +
      '<polyline points="' + (x - 70) + ',90 ' + (x - 70) + ',240 ' + (x + 70) + ',240 ' + (x + 70) + ',90" fill="none" stroke="' + K.ink + '" stroke-width="3"/>' +
      bubbles(x - 70, 140, n, speed, 7 + n) + '<rect x="' + (x - 14) + '" y="112" width="28" height="12" rx="3" fill="#cbd5e1"/>';
    if (fire) out += '<path d="M' + x + ' 30 C' + (x + 10) + ' 50 ' + (x + 24) + ' 64 ' + (x + 20) + ' 86 C' + (x + 16) + ' 100 ' + (x - 16) + ' 100 ' + (x - 20) + ' 86 C' + (x - 24) + ' 66 ' + (x - 6) + ' 52 ' + x + ' 30 Z" fill="#c58cff" opacity=".85"><animate attributeName="opacity" values=".85;.55;.85" dur=".7s" repeatCount="indefinite"/></path>';
    return out + W.t(x, 268, lab, { size: 16 });
  }
  C.walk.reg('t-react', { title: 'Reactivity: metals and nonmetals', steps: [
    { cap: '<b>Metals react by losing</b> electrons. Drop group 1 metals in water: lithium <b>fizzes</b>, sodium <b>zips around</b>, potassium <b>bursts into a lilac flame</b>.', svg: function (now) {
      return beaker(110, 'Li', 3, 0.6, false, 'Li: fizzes') + beaker(320, 'Na', 8, 1.2, false, 'Na: zips around') + beaker(530, 'K', 16, 2.2, true, 'K: flame!');
    } },
    { cap: 'Going <b>down</b> group 1, the outer electron is <b>farther from the nucleus</b> and easier to lose, so the metal is <b>more reactive</b>.', svg: function (now) {
      return grp(arrowLab(170, 22, 450, 22, K.yellow, 'more reactive →', 160, 28, 'end'), 'w-tr') + grp(W.t(320, 292, 'farther electron = easier to lose', { size: 16, c: K.yellow }), 'w-in', 0.6);
    } },
    { clear: true, cap: '<b>Nonmetals react by gaining</b> electrons. Fluorine is small, so its pull is strong: it <b>grabs</b> an electron fast. Iodine is big, so its pull is weak.', svg: function (now) {
      var f = spot(170, 160, 48, 7), i = spot(450, 150, 100, 7);
      return atomR(170, 160, 48, 2, 9, 7, false, { empty: true }) + atomR(450, 150, 100, 5, 53, 7, false, { empty: true }) +
        (now ? W.slide(W.e(0, 0), 60, 40, f[0], f[1], true, 0.5, 0.5) + W.slide(W.e(0, 0), 300, 30, i[0], i[1], true, 2.2, 0.5) : W.e(f1(f[0]), f1(f[1])) + W.e(f1(i[0]), f1(i[1]))) +
        W.t(170, 240, 'F: strong pull', { size: 18, c: K.good }) + W.t(450, 284, 'I: weak pull', { size: 18, c: K.mute });
    } },
    { cap: 'Going <b>up</b> group 17 the atoms get <b>smaller</b> and pull harder, so they are <b>more reactive</b>. Fluorine is the most reactive nonmetal.', svg: function (now) {
      return grp(W.arrow(380, 24, 230, 24, { c: K.yellow, sw: 4 }) + W.t(400, 30, 'more reactive', { size: 18, c: K.yellow, a: 'start' }), 'w-tr');
    } },
    { clear: true, cap: 'The rule: <b>metals</b> are most reactive at the <b>bottom left</b> (cesium, francium). <b>Nonmetals</b> are most reactive at the <b>top right</b> (fluorine). Noble gases barely react.', svg: function (now) {
      var cs = cellC('Cs', TX, TY, TW), f = cellC('F', TX, TY, TW);
      return miniTable() + cells(TX, TY, TW, function (s, g) { return g === 18 ? '#475569' : ''; }) +
        grp(cells(TX, TY, TW, function (s) { return s === 'Cs' ? KM : ''; }, { lab: function (s) { return s === 'Cs'; } }) + W.arrow(cs[0] + 90, cs[1] - 60, cs[0] + 18, cs[1] - 10, { c: KM, sw: 4 }) +
          W.t(cs[0] - 10, 238, 'most reactive metal', { size: 18, c: KM, a: 'start' }), 'w-pop') +
        grp(cells(TX, TY, TW, function (s) { return s === 'F' ? KN : ''; }, { lab: function (s) { return s === 'F'; } }) + W.arrow(f[0] - 90, f[1] + 60, f[0] - 16, f[1] + 10, { c: KN, sw: 4 }) +
          W.t(f[0] + 4, 30, 'most reactive nonmetal', { size: 18, c: KN, a: 'end' }), 'w-pop', 0.6) +
        grp(W.t(TX + 17.5 * TW, 238, 'noble gases', { size: 16, c: K.mute, a: 'middle' }), 'w-in', 1.1);
    } }
  ] });

  /* best replacement (Accel) */
  function chip(x, y, sym, name, col, fill) {
    return '<rect x="' + (x - 80) + '" y="' + y + '" width="160" height="40" rx="8" fill="' + (fill || CELL) + '" stroke="' + (col || K.line) + '" stroke-width="' + (col ? 3 : 2) + '"/>' +
      W.t(x - 52, y + 27, sym, { size: 22, c: fill ? BG : K.ink }) + W.t(x + 22, y + 26, name, { size: 16, c: fill ? BG : K.mute });
  }
  var FAM2 = [['Be', 'beryllium'], ['Mg', 'magnesium'], ['Ca', 'calcium'], ['Sr', 'strontium'], ['Ba', 'barium']], FAM16 = [['O', 'oxygen'], ['S', 'sulfur'], ['Se', 'selenium']];
  C.walk.reg('t-acc', { title: 'The best replacement', steps: [
    { cap: 'Find a replacement for <b>calcium (Ca)</b> that is <b>less reactive</b>. A replacement must be in the <b>same family</b> (column), because a family acts alike.', svg: function (now) {
      return grp(FAM2.map(function (e, i) { return chip(140, 40 + i * 48, e[0], e[1], e[0] === 'Ca' ? K.yellow : ''); }).join(''), 'w-in') + W.t(140, 292, 'group 2', { size: 16, c: K.mute });
    } },
    { cap: 'Calcium is in group 2, so it is a <b>metal</b>. Metals get <b>more reactive going down</b>: the outer electrons are farther away and easier to lose.', svg: function (now) {
      return grp(W.arrow(45, 44, 45, 268, { c: K.blue, sw: 4 }), 'w-tr') + show(W.t(8, 26, 'more reactive', { size: 16, c: K.blue, a: 'start' }), now, 0.6);
    } },
    { cap: 'Less reactive → go <b>up</b> one step in the same column: <b>magnesium (Mg)</b>.', svg: function (now) {
      return '<path class="w-tr" d="M224 156 C262 150 262 114 226 108" fill="none" stroke="' + K.good + '" stroke-width="4" stroke-linecap="round"/>' +
        grp(chip(140, 88, 'Mg', 'magnesium', K.good, K.good) + W.t(266, 137, 'less', { size: 16, c: K.good, a: 'start' }), 'w-pop', 1);
    } },
    { cap: 'For a <b>nonmetal</b> it flips: nonmetals get <b>more reactive going up</b>. More reactive than sulfur (S) → one up: <b>oxygen (O)</b>.', svg: function (now) {
      return grp(FAM16.map(function (e, i) { return chip(470, 88 + i * 48, e[0], e[1], e[0] === 'S' ? K.yellow : ''); }).join('') + W.t(470, 76, 'group 16', { size: 16, c: K.mute }), 'w-in') +
        grp(W.arrow(578, 222, 578, 84, { c: K.good, sw: 4 }) + W.t(578, 70, 'more reactive', { size: 16, c: K.good }), 'w-tr', 0.5) +
        '<path class="w-tr" style="animation-delay:1s" d="M386 156 C348 150 348 114 384 108" fill="none" stroke="' + K.good + '" stroke-width="4" stroke-linecap="round"/>' +
        grp(chip(470, 88, 'O', 'oxygen', K.good, K.good) + W.t(374, 137, 'more', { size: 16, c: K.good, a: 'end' }), 'w-pop', 2);
    } },
    { cap: 'The rule: stay in the <b>same column</b> and move <b>one step</b>. Metals: <b>down</b> = more reactive. Nonmetals: <b>up</b> = more reactive.', svg: function (now) {
      return grp(W.box(330, 236, 296, 60, { c: K.yellow, sw: 2.5 }) + W.t(478, 260, 'same column, one step', { size: 18, c: K.yellow }) + W.t(478, 286, 'metals ↓   nonmetals ↑', { size: 18 }), 'w-pop');
    } }
  ] });

  /* electron configurations (Accel): sulfur */
  var SUBS = [['1s', 1, 2], ['2s', 1, 2], ['2p', 3, 6], ['3s', 1, 2], ['3p', 3, 4]], BOXW = 40;
  var SCOL = { s: '#f2668b', p: '#3ecf8e', d: '#a685f2' };
  function boxX() { var x = 88, out = []; SUBS.forEach(function (s) { out.push(x); x += s[1] * (BOXW + 4) - 4 + 22; }); return out; }
  C.walk.reg('econfig', { title: 'Electron configuration: sulfur', steps: [
    { cap: '<b>Sulfur</b> is element <b>16</b>, so a neutral sulfur atom has <b>16 electrons</b> to place.', svg: function (now) {
      var out = W.box(60, 80, 130, 130, { c: K.yellow, sw: 3, fill: CELL }) + W.t(76, 106, '16', { size: 20, a: 'start' }) + W.t(125, 172, 'S', { size: 52 }) + W.t(125, 200, 'sulfur', { size: 16, c: K.mute });
      for (var i = 0; i < 16; i++) out += grp(W.e(270 + (i % 4) * 30, 100 + Math.floor(i / 4) * 30), 'w-pop', (i * 0.06).toFixed(2));
      return out + show(W.t(470, 150, '16 electrons', { size: 22, c: K.yellow }), now, 1.1);
    } },
    { clear: true, cap: 'Fill the sublevels in <b>ladder order</b>: 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p. An <b>s</b> holds <b>2</b>, a <b>p</b> holds <b>6</b>, a <b>d</b> holds <b>10</b>.', svg: function (now) {
      var out = '';
      [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2], ['3d', 10], ['4p', 6]].forEach(function (o, i) {
        var x = 26 + i * 74, c = SCOL[o[0].charAt(1)];
        out += grp('<rect x="' + x + '" y="12" width="68" height="56" rx="8" fill="' + c + '" fill-opacity=".22" stroke="' + c + '" stroke-width="2"/>' + W.t(x + 34, 36, o[0], { size: 20, c: c }) + W.t(x + 34, 60, 'holds ' + o[1], { size: 16, c: K.mute }), 'w-in', (i * 0.12).toFixed(2));
      });
      return out + W.arrow(30, 80, 610, 80, { c: K.mute, cls: 'w-tr' });
    } },
    { cap: 'Put in the most each one holds until you reach 16: <b>1s² 2s² 2p⁶ 3s² 3p⁴</b>. In a p, put <b>one in each box</b> before you pair them. 2 + 2 + 6 + 2 + 4 = 16 ✓', svg: function (now) {
      var xs = boxX(), out = '', idx = 0;
      SUBS.forEach(function (s, si) {
        var c = SCOL[s[0].charAt(1)], x0 = xs[si];
        for (var b = 0; b < s[1]; b++) out += '<rect x="' + (x0 + b * (BOXW + 4)) + '" y="120" width="' + BOXW + '" height="40" rx="6" fill="' + CELL + '" stroke="' + c + '" stroke-width="2"/>';
        out += W.t(x0 + (s[1] * (BOXW + 4) - 4) / 2, 186, s[0], { size: 18, c: c });
        for (var k = 0; k < s[2]; k++) {
          var bx = k % s[1], up = k < s[1], x = x0 + bx * (BOXW + 4) + (up ? 12 : 28), t = W.t(x, 148, up ? '↑' : '↓', { size: 22, c: K.yellow, w: 900 });
          out += now ? W.slide(show(t, true, (0.3 + idx * 0.15).toFixed(2), 0.15), 0, -14, 0, 0, true, 0.15, (0.3 + idx * 0.15).toFixed(2)) : t;
          idx++;
        }
      });
      return out + show(W.t(320, 224, '1s² 2s² 2p⁶ 3s² 3p⁴', { size: 26 }) + W.t(320, 252, '2 + 2 + 6 + 2 + 4 = 16 ✓', { size: 18, c: K.good }), now, 2.8);
    } },
    { cap: 'The outer level is <b>3</b>: 3s² + 3p⁴ = <b>6 valence electrons</b>. That matches sulfur’s spot in group 16.', svg: function (now) {
      var xs = boxX(), x0 = xs[3] - 6, x1 = xs[4] + 3 * (BOXW + 4) - 4 + 6;
      return grp('<rect x="' + x0 + '" y="112" width="' + (x1 - x0) + '" height="56" rx="8" fill="none" stroke="' + K.yellow + '" stroke-width="3"/>' + W.t((x0 + x1) / 2, 104, '3s² + 3p⁴ = 6 valence', { size: 16, c: K.yellow }), 'w-pop');
    } },
    { cap: 'Shorthand: neon already covers the first 10 electrons (1s² 2s² 2p⁶). Write the noble gas in brackets, then the rest: <b>[Ne] 3s² 3p⁴</b>.', svg: function (now) {
      var xs = boxX(), x1 = xs[2] + 3 * (BOXW + 4) - 4;
      return grp('<polyline points="' + xs[0] + ',112 ' + xs[0] + ',104 ' + x1 + ',104 ' + x1 + ',112" fill="none" stroke="' + K.purple + '" stroke-width="3"/>' + W.t((xs[0] + x1) / 2, 98, '[Ne] = the first 10', { size: 16, c: K.purple }), 'w-in') +
        grp(W.box(210, 262, 220, 36, { c: K.good, sw: 3 }) + W.t(320, 288, '[Ne] 3s² 3p⁴', { size: 22, c: K.good }), 'w-pop', 0.6);
    } }
  ] });

  /* flame tests: lithium's outer electron jumps up and falls back */
  var LX = 180, LY = 140, LG = spot(LX, LY, 85, 1), LE = spot(LX, LY, 112, 1);
  function liAtom(e) {
    return '<circle cx="' + LX + '" cy="' + LY + '" r="112" fill="none" stroke="' + K.mute + '" stroke-width="1.5" stroke-dasharray="3 6"/>' + rings(LX, LY, [50, 85]) + dots(LX, LY, 50, 2) +
      '<circle cx="' + LX + '" cy="' + LY + '" r="17" fill="' + RED + '"/>' + W.t(LX, LY + 6, '3+', { size: 16, c: '#fff', w: 900 }) + (e || '');
  }
  function flameShape(x, y, s, col) {
    return '<path d="M' + x + ' ' + (y - 60 * s) + ' C' + f1(x + 12 * s) + ' ' + f1(y - 30 * s) + ' ' + f1(x + 30 * s) + ' ' + f1(y - 14 * s) + ' ' + f1(x + 26 * s) + ' ' + f1(y + 10 * s) + ' C' + f1(x + 22 * s) + ' ' + f1(y + 34 * s) + ' ' + f1(x - 22 * s) + ' ' + f1(y + 34 * s) + ' ' + f1(x - 26 * s) + ' ' + f1(y + 10 * s) + ' C' + f1(x - 30 * s) + ' ' + f1(y - 14 * s) + ' ' + f1(x - 12 * s) + ' ' + f1(y - 30 * s) + ' ' + x + ' ' + f1(y - 60 * s) + ' Z" fill="' + col + '" opacity=".85"><animate attributeName="opacity" values=".85;.6;.85" dur=".9s" repeatCount="indefinite"/></path>';
  }
  function wave(x, y, col) { return '<path d="M' + x + ' ' + y + ' q6 -10 12 0 t12 0 t12 0 t12 0" fill="none" stroke="' + col + '" stroke-width="4" stroke-linecap="round"/>'; }
  var FL = [['Li', 'crimson red', '#e0203f'], ['Na', 'yellow-orange', '#ffb31a'], ['K', 'lilac', '#c58cff'], ['Cu', 'blue-green', '#19c4b0']];
  var flameSteps = [
    { cap: 'In a <b>flame test</b>, the flame gives energy to the atom’s <b>outer electron</b>. Here is lithium: 2 electrons inside, 1 on the outer ring.', svg: function (now) {
      return liAtom(W.e(f1(LG[0]), f1(LG[1]))) + flameShape(470, 220, 1.1, '#ff8a3d') + grp(W.arrow(420, 170, 300, 150, { c: K.yellow, sw: 4 }) + W.t(470, 86, 'heat energy', { size: 18, c: K.yellow }), 'w-in');
    } },
    { clear: true, cap: 'The electron <b>absorbs</b> the energy and <b>jumps</b> to a higher energy level, farther out: the <b>excited state</b>.', svg: function (now) {
      return liAtom(now ? W.slide(W.e(0, 0), LG[0], LG[1], LE[0], LE[1], true, 0.8, 0.5) : W.e(f1(LE[0]), f1(LE[1]))) + show(W.t(470, 100, 'excited state', { size: 20, c: K.yellow }), now, 1.2);
    } },
    { clear: true, cap: 'The excited state is unstable, so the electron <b>falls back</b>. It gives the same energy off as <b>light</b>. Lithium’s light is <b>crimson red</b>.', svg: function (now) {
      return liAtom(now ? W.slide(W.e(0, 0), LE[0], LE[1], LG[0], LG[1], true, 0.6, 0.4) : W.e(f1(LG[0]), f1(LG[1]))) +
        (now ? show(W.slide(wave(0, 0, '#e0203f'), LE[0] + 10, LE[1], 470, 70, true, 1.2, 1), true, 1) : wave(470, 70, '#e0203f')) + show(W.t(500, 120, 'red light', { size: 20, c: '#ff6b81' }), now, 2);
    } },
    { clear: true, cap: 'Every element has its <b>own</b> energy levels, so its own drop and its own color, like a fingerprint.', svg: function (now) {
      var out = '';
      FL.forEach(function (f, i) { var x = 90 + i * 150; out += grp(flameShape(x, 190, 1.2, f[2]) + W.t(x, 252, f[0], { size: 22 }) + W.t(x, 278, f[1], { size: 16, c: K.mute }), 'w-pop', (i * 0.3).toFixed(1)); });
      return out;
    } },
    { cap: 'The rule: a <b>bigger drop</b> gives light with <b>more energy</b>. Red is the least energy; violet is the most.', svg: function (now) {
      var cols = ['#e0203f', '#ff8a3d', '#ffd23d', '#3ecf8e', '#19c4b0', '#4ab0f5', '#a685f2'], out = '';
      cols.forEach(function (c, i) { out += '<rect x="' + (60 + i * 74) + '" y="20" width="74" height="18" fill="' + c + '"/>'; });
      return grp(out + W.arrow(60, 56, 578, 56, { c: K.ink, sw: 3 }) + W.t(320, 80, 'more energy (bigger drop) →', { size: 16 }), 'w-in');
    } }
  ];
  C.walk.reg('econfig:flame', { title: 'Flame tests: why atoms glow colors', steps: flameSteps });

  /* Coulomb's law (Accel): both charges ×3, then the distance ×3 */
  function pairPic(s0, s1, now) {
    var cx = 320, cy = 130, D = 1.4, B = 0.5;
    function rad(q) { return 20 + 6 * (q - 1); }
    function bw(q1, q2, d) { return Math.max(3, 5 * Math.sqrt(q1 * q2 / (d * d))); }
    var an = now && (s0[0] !== s1[0] || s0[1] !== s1[1] || s0[2] !== s1[2]);
    function A(attr, a, b) { return an && a !== b ? '<animate attributeName="' + attr + '" from="' + f1(a) + '" to="' + f1(b) + '" begin="' + B + 's" dur="' + D + 's" fill="freeze"/>' : ''; }
    var d0 = 140 * s0[2], d1 = 140 * s1[2], w0 = bw(s0[0], s0[1], s0[2]), w1 = bw(s1[0], s1[1], s1[2]);
    var out = '<line x1="' + f1(an ? cx - d0 / 2 : cx - d1 / 2) + '" y1="210" x2="' + f1(an ? cx + d0 / 2 : cx + d1 / 2) + '" y2="210" stroke="' + K.yellow + '" stroke-linecap="round" stroke-width="' + f1(an ? w0 : w1) + '">' +
      A('x1', cx - d0 / 2, cx - d1 / 2) + A('x2', cx + d0 / 2, cx + d1 / 2) + A('stroke-width', w0, w1) + '</line>';
    [[-1, 0, RED, '+'], [1, 1, '#2563eb', '−']].forEach(function (b) {
      var q0 = s0[b[1]], q1 = s1[b[1]], x0 = cx + b[0] * d0 / 2, x1 = cx + b[0] * d1 / 2;
      out += '<circle cx="' + f1(an ? x0 : x1) + '" cy="' + cy + '" r="' + (an ? rad(q0) : rad(q1)) + '" fill="' + b[2] + '" stroke="#fff" stroke-width="1.5">' + A('cx', x0, x1) + A('r', rad(q0), rad(q1)) + '</circle>';
      var lab = function (q) { return (q > 1 ? q : '') + b[3]; }, tx = function (x) { return '<text x="' + f1(x) + '" y="' + (cy + 7) + '" text-anchor="middle" font-size="20" font-weight="900" fill="#fff"'; };
      if (an && q0 !== q1) out += tx(x0) + '>' + lab(q0) + A('x', x0, x1) + '<animate attributeName="opacity" from="1" to="0" begin="' + B + 's" dur=".4s" fill="freeze"/></text>' + tx(x0) + ' opacity="0">' + lab(q1) + A('x', x0, x1) + '<animate attributeName="opacity" from="0" to="1" begin="' + (B + 0.4) + 's" dur=".4s" fill="freeze"/></text>';
      else out += tx(an ? x0 : x1) + '>' + lab(q1) + A('x', x0, x1) + '</text>';
    });
    return W.t(320, 44, 'F = k · q₁ · q₂ / d²', { size: 26 }) + out + W.t(320, 240, 'yellow bar = the pull', { size: 16, c: K.mute });
  }
  C.walk.reg('coulomb', { title: 'Coulomb’s law: charges and distance', steps: [
    { cap: '<b>Coulomb’s law</b>: opposite charges <b>pull</b> on each other, a bit like two magnets. The thicker the yellow bar, the stronger the pull.', svg: function (now) {
      return pairPic([1, 1, 1], [1, 1, 1], now) + W.t(320, 280, 'start: force ×1', { size: 18, c: K.yellow });
    } },
    { clear: true, cap: 'The <b>charges multiply</b>. Make <b>both</b> charges 3 times bigger: ×3 × 3 = <b>×9</b>, so the pull is 9 times as strong.', svg: function (now) {
      return pairPic([1, 1, 1], [3, 3, 1], now) + show(W.t(320, 280, 'charges ×3 × 3 → force ×9', { size: 18, c: K.yellow }), now, 1.6);
    } },
    { clear: true, cap: 'The <b>distance is squared</b> and on the <b>bottom</b>. Make the distance 3 times bigger: 3² = 9, so the force is <b>÷9</b>.', svg: function (now) {
      return pairPic([3, 3, 1], [3, 3, 3], now) + show(W.t(320, 280, 'distance ×3 → 3² = 9 → force ÷9', { size: 18, c: K.yellow }), now, 1.6);
    } },
    { cap: 'Put them together: ×9 and ÷9 → the <b>same force</b> as at the start. Always do the charges, then the distance, then multiply.', svg: function (now) {
      return grp(W.box(170, 252, 300, 44, { c: K.good, sw: 3, fill: BG }) + W.t(320, 281, '×9 ÷ 9 = the same force', { size: 20, c: K.good }), 'w-pop');
    } },
    { clear: true, cap: 'The rule: the <b>charges</b> are on top and <b>multiply</b>. The <b>distance</b> is on the bottom and <b>squared</b>. In atoms: more rings → bigger distance → <b>weaker pull</b>.', svg: function (now) {
      return W.t(250, 142, 'F = k ·', { size: 34, a: 'end' }) + W.t(320, 118, 'q₁ · q₂', { size: 34, c: K.bad }) + '<line x1="264" y1="132" x2="376" y2="132" stroke="' + K.ink + '" stroke-width="3"/>' + W.t(320, 172, 'd²', { size: 34, c: K.blue }) +
        grp(W.t(400, 110, 'charges: multiply', { size: 18, c: K.bad, a: 'start' }), 'w-in', 0.3) +
        grp(W.t(400, 164, 'distance: squared,', { size: 18, c: K.blue, a: 'start' }) + W.t(400, 188, 'on the bottom', { size: 18, c: K.blue, a: 'start' }), 'w-in', 0.8) +
        grp(W.t(320, 258, 'more rings → bigger d → weaker pull', { size: 18, c: K.yellow }), 'w-in', 1.4);
    } }
  ] });
})();

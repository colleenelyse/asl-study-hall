/* 🔨 Fix It: Home Repair and Design Math (asl.cool/fixit, Colleen 2026-12-14: "useful practice for skills they might actually use").
   Projects → practice problems with new numbers every time, drawn plans, teaching feedback.
   Every rule of thumb used here is a real, common one and is stated in the problem; prices and tax rates are made up and say so.
   window.FIXIT = { PROJECTS, KINDS, R }  (Node: module.exports, for _tools/test.js). Plain ES5. */
(function () {
  function R(seed) {
    var s = (seed >>> 0) || 1;
    function f() { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    return { f: f, i: function (a, b) { return a + Math.floor(f() * (b - a + 1)); }, p: function (a) { return a[Math.floor(f() * a.length)]; } };
  }
  function n(v, d) { var k = Math.pow(10, d == null ? 2 : d); v = Math.round(v * k) / k; return v < 0 ? '−' + (-v) : String(v); }
  function an(x) { return /^(8|11|18|80|81|82|83|84|85|86|87|88|89)(\D|$)/.test(String(x)) ? 'an ' : 'a '; }
  function $(v) { return '$' + (Math.round(v * 100) / 100).toFixed(2); }
  function ceil(v) { return Math.ceil(v - 1e-9); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function pickW(ans, cands) {
    var seen = {}, out = []; seen[ans] = 1;
    for (var i = 0; i < cands.length && out.length < 3; i++) { var t = cands[i][0]; if (seen[t] || /NaN|undefined|Infinity/.test(t)) continue; seen[t] = 1; out.push({ t: t, why: cands[i][1] }); }
    return out.length === 3 ? out : null;
  }
  function task(q, ans, why, wrongs, sol, scene) { return wrongs ? { q: q, ch: [{ t: ans, why: why, ok: true }].concat(wrongs), sol: sol, scene: scene } : null; }

  /* ---------- drawings (dimension labels show only the givens) ---------- */
  function lbl(x, y, t, a, s, c) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || 'middle') + '" font-size="' + (s || 14) + '" font-weight="700" fill="' + (c || '#fff') + '" font-family="system-ui,sans-serif">' + esc(t) + '</text>'; }
  function svg(w, h, b, alt) { return '<svg class="fx-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(alt) + '"><rect width="' + w + '" height="' + h + '" rx="10" fill="#171a36"/>' + b + '</svg>'; }
  function dimH(x1, x2, y, t) { return '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="#ffe49a" stroke-width="1.5" marker-start="url(#fxA)" marker-end="url(#fxA)"/>' + '<rect x="' + ((x1 + x2) / 2 - 34) + '" y="' + (y - 11) + '" width="68" height="22" rx="6" fill="#171a36"/>' + lbl((x1 + x2) / 2, y + 5, t, 'middle', 14, '#ffe49a'); }
  function dimV(x, y1, y2, t) { return '<line x1="' + x + '" y1="' + y1 + '" x2="' + x + '" y2="' + y2 + '" stroke="#ffe49a" stroke-width="1.5" marker-start="url(#fxA)" marker-end="url(#fxA)"/>' + '<rect x="' + (x - 34) + '" y="' + ((y1 + y2) / 2 - 11) + '" width="68" height="22" rx="6" fill="#171a36"/>' + lbl(x, (y1 + y2) / 2 + 5, t, 'middle', 14, '#ffe49a'); }
  var DEFS = '<defs><marker id="fxA" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9z" fill="#ffe49a"/></marker><pattern id="fxTile" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#d9cbb3"/><path d="M20 0 V20 H0" fill="none" stroke="#9c8b70" stroke-width="1.5"/></pattern><pattern id="fxWood" width="60" height="14" patternUnits="userSpaceOnUse"><rect width="60" height="14" fill="#b5835a"/><path d="M0 13.5 H60 M38 0 V14" stroke="#7a5236" stroke-width="1"/></pattern></defs>';
  /* floor plan: L × W feet, fill 'tile' | 'wood' | 'plain'; opts.door (ft wide on bottom wall), opts.windows (count on top wall) */
  function plan(L, W, fill, o) {
    o = o || {};
    return function () {
      var maxW = 380, maxH = 220, sc = Math.min(maxW / L, maxH / W), w = L * sc, h = W * sc, x = (520 - w) / 2, y = 40;
      var tp = (o.tileFt || 1) * sc, b = DEFS + (fill === 'tile' ? '<defs><pattern id="fxT2" x="' + x + '" y="' + y + '" width="' + tp + '" height="' + tp + '" patternUnits="userSpaceOnUse"><rect width="' + tp + '" height="' + tp + '" fill="#d9cbb3"/><path d="M' + tp + ' 0 V' + tp + ' H0" fill="none" stroke="#9c8b70" stroke-width="1.5"/></pattern></defs>' : '') + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (fill === 'tile' ? 'url(#fxT2)' : fill === 'wood' ? 'url(#fxWood)' : '#2a2f5c') + '" stroke="#eef0fa" stroke-width="5"/>';
      if (o.door) { var dw = o.door * sc; b += '<rect x="' + (x + w * 0.2) + '" y="' + (y + h - 4) + '" width="' + dw + '" height="8" fill="#171a36"/><path d="M' + (x + w * 0.2) + ' ' + (y + h) + ' a' + dw + ' ' + dw + ' 0 0 1 ' + dw + ' ' + (-dw) + '" fill="none" stroke="#b4b9d6" stroke-dasharray="4 3"/>' + lbl(x + w * 0.2 + dw / 2, y + h + 20, 'door', 'middle', 12, '#b4b9d6'); }
      for (var i = 0; i < (o.windows || 0); i++) { var wx = x + w * (i + 1) / ((o.windows || 0) + 1); b += '<rect x="' + (wx - 18) + '" y="' + (y - 4) + '" width="36" height="8" fill="#4ab0f5"/>'; }
      if (!o.nodims) b += dimH(x, x + w, y + h + (o.door ? 40 : 24), L + ' ft') + dimV(x - 40, y, y + h, W + ' ft');
      if (o.note) b += lbl(260, 22, o.note, 'middle', 13, '#b4b9d6');
      return svg(520, 320, b, (o.nodims ? 'Floor plan of a room' : 'Floor plan of a room ' + L + ' feet by ' + W + ' feet') + (o.door ? ' with a ' + o.door + '-foot door' : '') + (o.windows ? ' and ' + o.windows + ' window' + (o.windows > 1 ? 's' : '') : '') + '.');
    };
  }
  function bed(L, W, d, what, o) {      // a raised bed / patio slab in 3D
    return function () {
      var D = d / 12, sc = Math.min(300 / (L + W * 0.43), 130 / (W * 0.25 + D)), w = L * sc, dx = W * sc * 0.43, dy = -W * sc * 0.25, th = Math.max(3, D * sc), x = 60 + (330 - w - dx) / 2 + 40, y = 70 - dy + Math.max(0, (60 - th) / 2), h = 0;
      var top = what === 'concrete' ? '#b9bcc4' : '#5b3b22';
      var b = DEFS + '<path d="M' + x + ' ' + y + ' l' + w + ' 0 l' + dx + ' ' + dy + ' l' + (-w) + ' 0z" fill="' + top + '" stroke="#eef0fa" stroke-width="2"/>' +
        '<path d="M' + x + ' ' + y + ' l' + w + ' 0 l0 ' + th + ' l' + (-w) + ' 0z" fill="' + (what === 'concrete' ? '#8d9099' : '#9a6a3a') + '" stroke="#eef0fa" stroke-width="2"/>' +
        '<path d="M' + (x + w) + ' ' + y + ' l' + dx + ' ' + dy + ' l0 ' + th + ' l' + (-dx) + ' ' + (-dy) + 'z" fill="' + (what === 'concrete' ? '#a3a6ae' : '#7d5430') + '" stroke="#eef0fa" stroke-width="2"/>';
      if (what !== 'concrete') for (var i = 0; i < Math.max(2, Math.floor(L / 2)); i++) b += '<circle cx="' + (x + dx * 0.5 + (i + 0.5) * w / Math.max(2, Math.floor(L / 2)) + 0) + '" cy="' + (y - 6) + '" r="5" fill="#3ecf8e"/>';
      if (o && o.note) b += lbl(260, 236, o.note, 'middle', 15, '#ffe49a');
      else b += dimH(x, x + w, y + th + 30, L + ' ft') + lbl(x + w + dx + 10, y + dy + th / 2 + 5, W + ' ft', 'start', 14, '#ffe49a') + lbl(x - 10, y + th / 2 + 5, d + ' in deep', 'end', 14, '#ffe49a');
      return svg(520, 260, b, o && o.note ? 'A raised garden bed. ' + o.note + '.' : (what === 'concrete' ? 'A concrete patio slab ' : 'A raised garden bed ') + L + ' feet long, ' + W + ' feet wide, ' + d + ' inches deep.');
    };
  }
  function wallTri(H, base, kind, opt) {      // ladder against a wall, or a ramp
    return function () {
      var b = DEFS, gx = 70, gy = 250;
      if (kind === 'ladder') {
        var sc = 200 / H, bx = (base == null ? H / 4 : base) * sc;
        b += '<rect x="' + gx + '" y="30" width="18" height="220" fill="#8a90c4"/><line x1="40" y1="' + gy + '" x2="500" y2="' + gy + '" stroke="#3ecf8e" stroke-width="4"/>';
        b += '<line x1="' + (gx + 18) + '" y1="' + (gy - 200) + '" x2="' + (gx + 18 + bx) + '" y2="' + gy + '" stroke="#f5c537" stroke-width="7" stroke-linecap="round"/>';
        b += dimV(gx - 22, gy - 200, gy, H + ' ft') + (base != null && opt !== 'hide' ? dimH(gx + 18, gx + 18 + bx, gy + 22, n(base) + ' ft') : lbl(gx + 18 + bx / 2, gy + 26, '? ft', 'middle', 15, '#f5c537'));
        return svg(520, 290, b, 'A ladder leaning against a wall, reaching ' + H + ' feet up.');
      }
      var Lft = opt, lenIn = Lft ? Lft * 12 : H * 12, sc2 = 400 / lenIn, rise = H * sc2;
      b += '<line x1="30" y1="' + gy + '" x2="500" y2="' + gy + '" stroke="#3ecf8e" stroke-width="4"/><path d="M60 ' + gy + ' L460 ' + (gy - Math.max(rise, 3)) + ' L460 ' + gy + 'z" fill="#8d9099" stroke="#eef0fa" stroke-width="2"/><rect x="460" y="' + (gy - Math.max(rise, 3) - 4) + '" width="40" height="' + (Math.max(rise, 3) + 4) + '" fill="#5a4f9e"/>';
      b += dimV(480, gy - Math.max(rise, 3), gy, H + ' in') + (Lft ? dimH(60, 460, gy + 22, Lft + ' ft') : lbl(260, gy + 26, 'length = ?', 'middle', 14, '#ffe49a'));
      return svg(520, 290, b, 'A ramp up to a doorway step ' + H + ' inches high.');
    };
  }
  function fenceYard(L, W, gate) {
    return function () {
      var sc = Math.min(380 / L, 200 / W), w = L * sc, h = W * sc, x = (520 - w) / 2, y = 40, b = DEFS + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#2f7a4f" stroke="#c9a46b" stroke-width="6" stroke-dasharray="14 4"/>';
      if (gate) { var gw = Math.max(gate * sc, 14); b += '<rect x="' + (x + w / 2 - gw / 2) + '" y="' + (y + h - 5) + '" width="' + gw + '" height="10" fill="#2f7a4f"/>' + lbl(x + w / 2, y + h + 22, 'gate ' + gate + ' ft', 'middle', 12, '#b4b9d6'); }
      b += '<rect x="' + (x + w * 0.3) + '" y="' + (y + h * 0.3) + '" width="' + w * 0.4 + '" height="' + h * 0.3 + '" fill="#5a4f9e"/>' + lbl(x + w / 2, y + h * 0.48, 'house', 'middle', 12);
      b += dimH(x, x + w, y + h + 44, L + ' ft') + dimV(x - 40, y, y + h, W + ' ft');
      return svg(520, 320, b, 'A rectangular yard ' + L + ' by ' + W + ' feet with a fence around it' + (gate ? ' and a ' + gate + '-foot gate' : '') + '.');
    };
  }
  function straightFence(F, sp) {
    return function () {
      var k = F / sp, x0 = 40, x1 = 480, b = DEFS + '<line x1="20" y1="200" x2="500" y2="200" stroke="#3ecf8e" stroke-width="4"/>';
      for (var i = 0; i < k; i++) { var a = x0 + (x1 - x0) * i / k, c = x0 + (x1 - x0) * (i + 1) / k; b += '<rect x="' + a + '" y="130" width="' + (c - a) + '" height="10" fill="#c9a46b"/><rect x="' + a + '" y="165" width="' + (c - a) + '" height="10" fill="#c9a46b"/>'; }
      b += '<rect x="' + (x0 - 5) + '" y="115" width="10" height="85" fill="#7a5236"/>' + lbl(x0, 105, 'post', 'middle', 12, '#b4b9d6');
      b += dimH(x0, x0 + (x1 - x0) / k, 225, sp + ' ft') + dimH(x0, x1, 262, F + ' ft');
      return svg(520, 290, b, 'A straight fence ' + F + ' feet long with posts every ' + sp + ' feet; only the first post is drawn.');
    };
  }
  function frames(Win, nF, f) {
    return function () {
      var sc = 440 / Win, b = DEFS + '<rect x="40" y="40" width="440" height="190" fill="#e8dcc8"/>';
      for (var i = 0; i < nF; i++) { var gx = (Win - nF * f) / (nF + 1), fx = 40 + (gx * (i + 1) + f * i) * sc; b += '<rect x="' + fx + '" y="90" width="' + f * sc + '" height="80" fill="#4ab0f5" stroke="#3b2210" stroke-width="5"/>'; }
      b += dimH(40, 480, 258, Win + ' in') + dimH(40 + (Win - nF * f) / (nF + 1) * sc, 40 + ((Win - nF * f) / (nF + 1) + f) * sc, 66, f + ' in');
      return svg(520, 290, b, 'A wall ' + Win + ' inches wide with ' + nF + ' frames, each ' + f + ' inches wide.');
    };
  }
  function stairs(T, k) {      // k steps drawn to scale (10-inch treads); no k = count unknown, so no steps are drawn
    return function () {
      var b = DEFS, run = (k || Math.ceil(T / 7.75)) * 10, sc = Math.min(180 / T, 380 / run), x0 = 110, y0 = 240, top = y0 - T * sc;
      if (k) for (var i = 0; i < k; i++) b += '<rect x="' + (x0 + i * 10 * sc) + '" y="' + (y0 - (i + 1) * T / k * sc) + '" width="' + (10 * sc * (k - i)) + '" height="' + (T / k * sc) + '" fill="#b5835a" stroke="#7a5236" stroke-width="1.5"/>';
      else b += '<path d="M' + x0 + ' ' + y0 + ' L' + (x0 + run * sc) + ' ' + top + ' L' + (x0 + run * sc) + ' ' + y0 + 'z" fill="rgba(181,131,90,.25)" stroke="#b5835a" stroke-width="2" stroke-dasharray="6 4"/>' + lbl(x0 + run * sc * 0.62, y0 - 12, '? steps', 'middle', 15, '#ffe49a');
      b += '<rect x="' + (x0 + run * sc) + '" y="' + top + '" width="' + Math.max(20, 470 - x0 - run * sc) + '" height="6" fill="#8a90c4"/><line x1="60" y1="240" x2="500" y2="240" stroke="#3ecf8e" stroke-width="4"/>' + dimV(80, top, y0, T + ' in');
      return svg(520, 280, b, 'A staircase that must rise ' + T + ' inches in all.');
    };
  }
  function receipt(items, note) {
    return function () {
      var b = '<rect x="150" y="20" width="220" height="' + (70 + items.length * 26) + '" rx="6" fill="#f4f1e8"/>' + lbl(260, 46, 'ROOM MAKEOVER LIST', 'middle', 13, '#222');
      items.forEach(function (it, i) { b += lbl(166, 76 + i * 26, it[0], 'start', 13, '#222') + lbl(354, 76 + i * 26, $(it[1]), 'end', 13, '#222'); });
      if (note) b += lbl(260, 76 + items.length * 26 + 8, note, 'middle', 12, '#555');
      return svg(520, Math.max(240, 110 + items.length * 26), b, 'A shopping list: ' + items.map(function (it) { return it[0] + ' ' + $(it[1]); }).join(', ') + '.');
    };
  }
  function scalePlan(dIn, label) {
    return function () {
      var b = DEFS + '<rect x="40" y="30" width="440" height="200" fill="#f4f1e8"/><g stroke="#c9d3e6" stroke-width="1">';
      for (var x = 40; x <= 480; x += 20) b += '<line x1="' + x + '" y1="30" x2="' + x + '" y2="230"/>';
      for (var y = 30; y <= 230; y += 20) b += '<line x1="40" y1="' + y + '" x2="480" y2="' + y + '"/>';
      b += '</g><rect x="80" y="90" width="' + Math.min(360, dIn * 80) + '" height="60" fill="none" stroke="#222" stroke-width="3"/>' + lbl(80 + Math.min(360, dIn * 80) / 2, 126, label, 'middle', 14, '#222');
      b += lbl(260, 254, 'Scale: ¼ inch = 1 foot', 'middle', 14, '#ffe49a');
      return svg(520, 270, b, 'A floor plan on graph paper. Scale: one quarter inch equals one foot.');
    };
  }

  /* ---------- projects ---------- */
  var PROJECTS = [
    { id: 'tile', icon: '🔲', name: 'Tile a Floor', skill: 'Area, rounding up, unit price', why: 'Buy too few tiles and you’re back at the store mid-job. Buy enough at once: a later batch can be a slightly different color.', tip: 'Pros usually buy about 10% extra tile for cuts and breaks.' },
    { id: 'paint', icon: '🎨', name: 'Paint a Room', skill: 'Surface area, subtracting openings, rates', why: 'Paint is pricey. Measuring the walls (not the floor!) keeps you from buying double.', tip: 'The paint label says how many square feet a gallon covers. Many walls need two coats.' },
    { id: 'trim', icon: '📏', name: 'Put Up Baseboard Trim', skill: 'Perimeter, rounding up', why: 'Trim runs around the room’s edge, so this is a perimeter problem, not an area problem.', tip: 'Skip the doorways: there’s no baseboard across an open door.' },
    { id: 'floor', icon: '🪵', name: 'Lay Wood-Look Flooring', skill: 'Area, percent, rounding up', why: 'Flooring is sold by the box, and each box covers a set number of square feet.', tip: 'Plan for extra flooring (often 10%) for cuts at the walls.' },
    { id: 'soil', icon: '🌱', name: 'Fill a Garden Bed', skill: 'Volume, unit conversions', why: 'Soil and mulch are sold by volume: bags in cubic feet, bulk deliveries in cubic yards.', tip: '1 cubic yard = 27 cubic feet (3 ft × 3 ft × 3 ft). Depth is usually given in inches: divide by 12.' },
    { id: 'concrete', icon: '🧱', name: 'Pour a Small Patio', skill: 'Volume, conversions, rounding up', why: 'Run out of concrete halfway and you get a weak seam. You have to get the amount right before you start.', tip: 'Patios are often 4 inches thick. An 80-pound bag of concrete mix makes about 0.6 cubic feet.' },
    { id: 'fence', icon: '🚧', name: 'Build a Fence', skill: 'Perimeter, patterns (the fencepost problem)', why: 'Fence posts are the classic trap: a fence with 3 sections needs 4 posts.', tip: 'Posts are often set every 8 feet. Count posts = sections + 1 for a straight run.' },
    { id: 'ladder', icon: '🪜', name: 'Set Up a Ladder Safely', skill: 'Ratios, Pythagorean theorem', why: 'A ladder set too steep tips backward; too shallow and the feet slide out. The safe angle is a ratio.', tip: 'Ladder safety rule: for every 4 feet of height, the base goes 1 foot out from the wall.' },
    { id: 'ramp', icon: '♿', name: 'Build a Wheelchair Ramp', skill: 'Slope, ratios, unit conversions', why: 'Too steep and a ramp is dangerous to use. Accessibility rules set the slope.', tip: 'The ADA standard: at most 1 inch of rise for every 12 inches (1 foot) of ramp.' },
    { id: 'frames', icon: '🖼️', name: 'Hang Pictures Evenly', skill: 'Equations, spacing, measurement', why: 'Evenly spaced frames look professional. It’s one equation, and it beats guessing with a hammer.', tip: 'A common designer guideline: hang art so its center is about 57 inches from the floor.' },
    { id: 'stairs', icon: '🪜', name: 'Plan a Set of Stairs', skill: 'Division, rounding, measurement', why: 'Every step has to be the same height, or people trip.', tip: 'Many home building codes limit each step’s rise to 7¾ inches.' },
    { id: 'budget', icon: '🧾', name: 'Budget a Room Makeover', skill: 'Percents, sales tax, inequalities', why: 'The price tag isn’t the price: sales tax comes on top.', tip: 'Sales tax rates depend on where you live. These problems use made-up rates and prices.' },
    { id: 'scale', icon: '📐', name: 'Read a Floor Plan', skill: 'Scale and proportions', why: 'Will the couch fit? A scale drawing tells you before you carry it up the stairs.', tip: 'Architects often use the scale ¼ inch = 1 foot.' }
  ];
  var KINDS = {};
  function K(id, proj, gen) { KINDS[id] = { id: id, proj: proj, gen: gen }; }

  /* tile */
  K('tile1', 'tile', function (r) {
    var L = r.i(8, 16), W = r.i(6, 14), A = L * W, N = ceil(A * 1.1);
    return task('A bathroom floor is ' + L + ' ft by ' + W + ' ft. The tiles are 1 ft by 1 ft. How many tiles should you buy, including 10% extra for cuts and breaks?', N + ' tiles', 'Area ' + A + ' sq ft = ' + A + ' tiles. 10% extra: ' + A + ' × 1.1 = ' + n(A * 1.1) + ', rounded UP to ' + N + '.',
      pickW(N + ' tiles', [[A + ' tiles', 'That’s exactly the floor, with nothing extra for cuts and breaks.'], [ceil(A * 0.1) + ' tiles', 'That’s only the extra 10%. Add it to the ' + A + '.'], [2 * (L + W) + ' tiles', 'That’s the perimeter (the edge). Tile covers the whole area.'], [(A + 10) + ' tiles', '10% means 10 percent of ' + A + ', not 10 tiles.']]),
      ['Area: ' + L + ' × ' + W + ' = ' + A + ' sq ft.', 'Each tile is 1 sq ft, so ' + A + ' tiles.', '10% extra: ' + A + ' × 1.1 = ' + n(A * 1.1) + '.', 'You can’t buy part of a tile: round up to ' + N + '.'], plan(L, W, 'tile', { tileFt: 1 }));
  });
  K('tile2', 'tile', function (r) {
    var L = r.p([9, 10.5, 12, 13.5, 15]), W = r.p([6, 7.5, 9, 10.5, 12]), a = L / 1.5, b = W / 1.5, N = a * b;
    return task('A kitchen is ' + L + ' ft by ' + W + ' ft. You’re using 18-inch square tiles. How many tiles cover the floor (before adding extra)?', N + ' tiles', '18 in = 1.5 ft. Across: ' + L + ' ÷ 1.5 = ' + a + '. Down: ' + W + ' ÷ 1.5 = ' + b + '. ' + a + ' × ' + b + ' = ' + N + '.',
      pickW(N + ' tiles', [[n(L * W / 1.5, 0) + ' tiles', 'Each tile covers 1.5 × 1.5 = 2.25 sq ft, not 1.5.'], [n(L * W / 18, 0) + ' tiles', 'Change 18 inches to feet first: 1.5 ft.'], [L * W + ' tiles', 'That’s the number of 1-ft tiles. These are bigger.'], [n(N * 2, 0) + ' tiles', 'Divide each side by 1.5, then multiply.']]),
      ['18 inches ÷ 12 = 1.5 ft per tile.', 'Tiles across: ' + L + ' ÷ 1.5 = ' + a + '.', 'Tiles down: ' + W + ' ÷ 1.5 = ' + b + '.', 'Total: ' + a + ' × ' + b + ' = ' + N + ' tiles.'], plan(L, W, 'tile', { tileFt: 1.5, note: 'tiles: 18 in × 18 in' }));
  });
  K('tile3', 'tile', function (r) {
    var N = r.i(60, 180), b = r.p([8, 10, 12, 15]), p = r.p([24.98, 29.5, 34.75, 39.99]); if (N % b === 0) return null; var bx = ceil(N / b), c = bx * p;
    return task('You need ' + N + ' tiles. They come ' + b + ' to a box, and each box costs ' + $(p) + ' (made-up price). How much do the tiles cost?', $(c), N + ' ÷ ' + b + ' = ' + n(N / b) + ' → ' + bx + ' boxes (you can’t buy part of a box). ' + bx + ' × ' + $(p) + ' = ' + $(c) + '.',
      pickW($(c), [[$(N / b * p), 'Stores don’t sell part of a box: round up to ' + bx + ' boxes.'], [$(Math.floor(N / b) * p), 'Rounding down leaves you ' + (N - Math.floor(N / b) * b) + ' tiles short.'], [$(N * p), 'That’s the box price for every single tile.'], [$((bx + 1) * p), 'Check: ' + bx + ' boxes give ' + bx * b + ' tiles, enough already.']]),
      ['Boxes: ' + N + ' ÷ ' + b + ' = ' + n(N / b) + '.', 'Round up: ' + bx + ' boxes (' + bx * b + ' tiles).', 'Cost: ' + bx + ' × ' + $(p) + ' = ' + $(c) + '.'], plan(12, 10, 'tile', { nodims: 1, note: N + ' tiles needed' }));
  });

  /* paint */
  K('paint1', 'paint', function (r) {
    var L = r.i(10, 16), W = r.i(9, 14), H = r.p([8, 9]), w = r.i(1, 3), A = 2 * (L + W) * H - 21 - 15 * w;
    return task('A bedroom is ' + L + ' ft by ' + W + ' ft with ' + H + '-ft walls. Take out one door (21 sq ft) and ' + w + ' window' + (w > 1 ? 's' : '') + ' (15 sq ft each). How many square feet of wall will you paint?', A + ' sq ft', 'Walls: 2(' + L + ' + ' + W + ') × ' + H + ' = ' + 2 * (L + W) * H + '. Minus 21 and ' + 15 * w + ' = ' + A + '.',
      pickW(A + ' sq ft', [[2 * (L + W) * H + ' sq ft', 'Subtract the door and windows: no paint goes on those.'], [L * W + ' sq ft', 'That’s the floor. You’re painting the walls.'], [L * W * H + ' sq ft', 'That’s the room’s volume (cubic feet), not wall area.'], [((L + W) * H - 21 - 15 * w) + ' sq ft', 'There are four walls: two ' + L + '-ft walls and two ' + W + '-ft walls.']]),
      ['Perimeter: 2(' + L + ' + ' + W + ') = ' + 2 * (L + W) + ' ft.', 'Wall area: ' + 2 * (L + W) + ' × ' + H + ' = ' + 2 * (L + W) * H + ' sq ft.', 'Openings: 21 + ' + w + ' × 15 = ' + (21 + 15 * w) + '.', 'Paint: ' + 2 * (L + W) * H + ' − ' + (21 + 15 * w) + ' = ' + A + ' sq ft.'], plan(L, W, 'plain', { door: 3, windows: w, note: H + '-ft walls' }));
  });
  K('paint2', 'paint', function (r) {
    var A = r.i(28, 60) * 10, cov = r.p([350, 400]), g = ceil(2 * A / cov); if ((2 * A) % cov === 0) return null;
    return task('You’re painting ' + A + ' sq ft of wall with 2 coats. The label says one gallon covers ' + cov + ' sq ft. How many gallons should you buy?', g + ' gallons', '2 coats: ' + A + ' × 2 = ' + 2 * A + ' sq ft. ' + 2 * A + ' ÷ ' + cov + ' = ' + n(2 * A / cov) + ' → buy ' + g + '.',
      pickW(g + ' gallons', [[ceil(A / cov) + ' gallons', 'That’s only one coat.'], [n(2 * A / cov) + ' gallons', 'Stores sell whole gallons: round up.'], [Math.floor(2 * A / cov) + ' gallons', 'Rounding down means you run out before the last wall.'], [ceil(2 * A / cov) * 2 + ' gallons', 'The 2 coats were already counted in ' + 2 * A + ' sq ft.']]),
      ['Total to cover: ' + A + ' × 2 coats = ' + 2 * A + ' sq ft.', 'Gallons: ' + 2 * A + ' ÷ ' + cov + ' = ' + n(2 * A / cov) + '.', 'Round up: ' + g + ' gallons.'], plan(14, 12, 'plain', { nodims: 1, door: 3, windows: 2, note: A + ' sq ft of wall · 2 coats' }));
  });
  K('paint3', 'paint', function (r) {
    var G = r.i(3, 9), gal = r.p([32, 38, 42]), bk = r.p([135, 150, 165]); if (bk >= 5 * gal) return null;
    var best = Infinity, how = ''; for (var k = 0; k <= 2; k++) { var rest = Math.max(0, G - 5 * k), c = k * bk + rest * gal; if (c < best - 0.001) { best = c; how = k + ' bucket' + (k === 1 ? '' : 's') + ' + ' + rest + ' gallon' + (rest === 1 ? '' : 's'); } }
    var allG = G * gal, allB = ceil(G / 5) * bk;
    return task('You need ' + G + ' gallons of paint. A 1-gallon can costs ' + $(gal) + ' and a 5-gallon bucket costs ' + $(bk) + ' (made-up prices). What is the lowest cost to get at least ' + G + ' gallons?', $(best), 'Cheapest: ' + how + ' = ' + $(best) + '.',
      pickW($(best), [[$(allG), 'All single gallons: ' + G + ' × ' + $(gal) + '. A bucket might be cheaper.'], [$(allB), 'All buckets: ' + ceil(G / 5) + ' × ' + $(bk) + '. Check mixing buckets and cans.'], [$(G / 5 * bk), 'You can’t buy part of a bucket.'], [$(best + gal), 'There’s a cheaper mix: ' + how + '.']]),
      ['0 buckets: ' + G + ' × ' + $(gal) + ' = ' + $(allG) + '.', '1 bucket: ' + $(bk) + ' + ' + Math.max(0, G - 5) + ' × ' + $(gal) + ' = ' + $(bk + Math.max(0, G - 5) * gal) + '.', '2 buckets: ' + $(2 * bk) + '.', 'Cheapest: ' + how + ' = ' + $(best) + '.'], plan(14, 12, 'plain', { nodims: 1, door: 3, windows: 2, note: G + ' gallons needed' }));
  });

  /* trim */
  K('trim1', 'trim', function (r) {
    var L = r.i(9, 18), W = r.i(8, 15), d = 3, T = 2 * (L + W) - d;
    return task('A living room is ' + L + ' ft by ' + W + ' ft with one 3-ft doorway. How many feet of baseboard go around the room?', T + ' ft', '2(' + L + ' + ' + W + ') = ' + 2 * (L + W) + ', minus the 3-ft doorway = ' + T + '.',
      pickW(T + ' ft', [[2 * (L + W) + ' ft', 'There’s no baseboard across the open doorway: subtract 3.'], [L * W + ' ft', 'That’s area. Trim goes around the edge: perimeter.'], [(L + W - 3) + ' ft', 'Go all the way around: two long walls and two short walls.'], [(2 * (L + W) + 3) + ' ft', 'Subtract the doorway; don’t add it.']]),
      ['Perimeter: 2(' + L + ' + ' + W + ') = ' + 2 * (L + W) + ' ft.', 'Minus the doorway: ' + 2 * (L + W) + ' − 3 = ' + T + ' ft.'], plan(L, W, 'wood', { door: 3 }));
  });
  K('trim2', 'trim', function (r) {
    var T = r.i(34, 70), bl = r.p([8, 12, 16]); if (T % bl === 0) return null; var k = ceil(T / bl);
    return task('You need ' + T + ' ft of baseboard. It comes in ' + bl + '-ft boards. How many boards do you buy?', k + ' boards', T + ' ÷ ' + bl + ' = ' + n(T / bl) + ' → ' + k + ' boards. Leftover pieces cover the corners.',
      pickW(k + ' boards', [[Math.floor(T / bl) + ' boards', 'That leaves you ' + (T - Math.floor(T / bl) * bl) + ' ft short. Round up.'], [n(T / bl) + ' boards', 'You can only buy whole boards.'], [T * bl + ' boards', 'Divide the length by the board size.'], [(k + 2) + ' boards', 'Check: ' + k + ' boards = ' + k * bl + ' ft, already enough.']]),
      [T + ' ÷ ' + bl + ' = ' + n(T / bl) + '.', 'Round up: ' + k + ' boards (' + k * bl + ' ft).'], plan(14, 12, 'wood', { nodims: 1, door: 3, note: T + ' ft of trim needed' }));
  });
  K('trim3', 'trim', function (r) {
    var L = r.i(10, 16), W = r.i(9, 14), T = 2 * (L + W) - 3, bl = 8, k = ceil(T / bl), p = r.p([9.48, 12.25, 14.98]), c = k * p;
    return task('A ' + L + ' ft by ' + W + ' ft room has one 3-ft doorway. Baseboard comes in 8-ft boards at ' + $(p) + ' each (made-up price). What does the baseboard cost?', $(c), 'Trim: ' + T + ' ft. ' + T + ' ÷ 8 = ' + n(T / 8) + ' → ' + k + ' boards. ' + k + ' × ' + $(p) + ' = ' + $(c) + '.',
      pickW($(c), [[$(T * p), 'The price is per 8-ft BOARD, not per foot.'], [$(T / 8 * p), 'Round the boards up to ' + k + '.'], [$(ceil(2 * (L + W) / 8) * p), 'Take out the 3-ft doorway first.'], [$(ceil(L * W / 8) * p), 'Trim follows the perimeter, not the area.']]),
      ['Perimeter − doorway: ' + 2 * (L + W) + ' − 3 = ' + T + ' ft.', 'Boards: ' + T + ' ÷ 8 = ' + n(T / 8) + ' → ' + k + '.', 'Cost: ' + k + ' × ' + $(p) + ' = ' + $(c) + '.'], plan(L, W, 'wood', { door: 3 }));
  });

  /* flooring */
  K('floor1', 'floor', function (r) {
    var L = r.i(10, 18), W = r.i(9, 15), A = L * W, cov = r.p([18, 20, 22, 24]), need = A * 1.1, bx = ceil(need / cov);
    return task('A ' + L + ' ft by ' + W + ' ft room gets wood-look flooring. Each box covers ' + cov + ' sq ft. With 10% extra for cuts, how many boxes do you need?', bx + ' boxes', A + ' × 1.1 = ' + n(need) + ' sq ft. ÷ ' + cov + ' = ' + n(need / cov) + ' → ' + bx + ' boxes.',
      pickW(bx + ' boxes', [[ceil(A / cov) + ' boxes', 'Add the 10% extra first.'], [n(need / cov) + ' boxes', 'You can’t buy part of a box.'], [ceil(2 * (L + W) * 1.1 / cov) + ' boxes', 'Flooring covers the area, not the perimeter.'], [ceil(A * 1.1) + ' boxes', 'Divide by the ' + cov + ' sq ft in each box.']]),
      ['Area: ' + L + ' × ' + W + ' = ' + A + ' sq ft.', 'With 10%: ' + A + ' × 1.1 = ' + n(need) + '.', 'Boxes: ' + n(need) + ' ÷ ' + cov + ' = ' + n(need / cov) + ' → ' + bx + '.'], plan(L, W, 'wood'));
  });
  K('floor2', 'floor', function (r) {
    var a = r.i(10, 16), b = r.i(8, 12), c = r.i(4, 8), d = r.i(4, 7); if (c >= a || d >= b) return null;
    var A = a * b - c * d;
    return task('An L-shaped room is a ' + a + ' ft by ' + b + ' ft rectangle with a ' + c + ' ft by ' + d + ' ft corner cut out (a closet that won’t get flooring). How many square feet need flooring?', A + ' sq ft', a + ' × ' + b + ' = ' + a * b + '; minus ' + c + ' × ' + d + ' = ' + c * d + ': ' + A + ' sq ft.',
      pickW(A + ' sq ft', [[a * b + ' sq ft', 'Subtract the closet corner.'], [(a * b + c * d) + ' sq ft', 'The closet is cut OUT: subtract it.'], [(a * b - c - d) + ' sq ft', 'The cutout is ' + c + ' × ' + d + ' = ' + c * d + ' sq ft.'], [2 * (a + b) + ' sq ft', 'That’s a perimeter.']]),
      ['Whole rectangle: ' + a + ' × ' + b + ' = ' + a * b + '.', 'Closet: ' + c + ' × ' + d + ' = ' + c * d + '.', 'Flooring: ' + a * b + ' − ' + c * d + ' = ' + A + ' sq ft.'],
      function () {
        var sc = Math.min(360 / a, 210 / b), w = a * sc, h = b * sc, x = (520 - w) / 2, y = 40, cw = c * sc, ch = d * sc;
        var bb = DEFS + '<path d="M' + x + ' ' + y + ' h' + (w - cw) + ' v' + ch + ' h' + cw + ' v' + (h - ch) + ' h' + (-w) + 'z" fill="url(#fxWood)" stroke="#eef0fa" stroke-width="5"/><rect x="' + (x + w - cw) + '" y="' + y + '" width="' + cw + '" height="' + ch + '" fill="#2a2f5c" stroke="#b4b9d6" stroke-dasharray="5 4"/>' + lbl(x + w - cw / 2, y + ch / 2 + 5, 'closet', 'middle', 12, '#b4b9d6');
        bb += dimH(x, x + w, y + h + 24, a + ' ft') + dimV(x - 40, y, y + h, b + ' ft') + dimH(x + w - cw, x + w, y - 16, c + ' ft') + dimV(x + w + 40, y, y + ch, d + ' ft');
        return svg(520, 320, bb, 'An L-shaped room: ' + a + ' by ' + b + ' feet with a ' + c + ' by ' + d + ' foot closet corner cut out.');
      });
  });

  /* soil */
  K('soil1', 'soil', function (r) {
    var L = r.i(4, 12), W = r.p([2, 3, 4]), d = r.p([6, 8, 9, 12, 18]), V = L * W * d / 12;
    return task('A raised garden bed is ' + L + ' ft long, ' + W + ' ft wide, and needs soil ' + d + ' inches deep. How many cubic feet of soil is that?', n(V) + ' cu ft', d + ' in = ' + n(d / 12) + ' ft. ' + L + ' × ' + W + ' × ' + n(d / 12) + ' = ' + n(V) + '.',
      pickW(n(V) + ' cu ft', [[L * W * d + ' cu ft', 'Change ' + d + ' inches to feet first (÷ 12).'], [L * W + ' cu ft', 'That’s the top area. Multiply by the depth too.'], [n(L * W * d / 10) + ' cu ft', 'There are 12 inches in a foot, not 10.'], [n(V * 2) + ' cu ft', 'Depth in feet: ' + d + ' ÷ 12 = ' + n(d / 12) + '.']]),
      ['Depth: ' + d + ' ÷ 12 = ' + n(d / 12) + ' ft.', 'Volume: ' + L + ' × ' + W + ' × ' + n(d / 12) + ' = ' + n(V) + ' cu ft.'], bed(L, W, d));
  });
  K('soil2', 'soil', function (r) {
    var yd = r.i(1, 6), extra = r.p([0, 9, 18]), V = yd * 27 + extra, Y = V / 27;
    return task('A garden project needs ' + V + ' cubic feet of mulch. A landscape yard sells it by the cubic yard. How many cubic yards is that? (1 cu yd = 27 cu ft)', n(Y, 2) + ' cu yd', V + ' ÷ 27 = ' + n(Y, 2) + '.',
      pickW(n(Y, 2) + ' cu yd', [[n(V / 9, 2) + ' cu yd', '9 sq ft make a square yard. For VOLUME it’s 27 cu ft per cubic yard.'], [n(V / 3, 2) + ' cu yd', 'A cubic yard is 3 × 3 × 3 = 27 cu ft, not 3.'], [V * 27 + ' cu yd', 'Yards are bigger than feet, so the number gets smaller: divide.'], [n(V / 12, 2) + ' cu yd', 'Use 27 cu ft per cu yd.']]),
      ['1 cubic yard = 3 ft × 3 ft × 3 ft = 27 cu ft.', V + ' ÷ 27 = ' + n(Y, 2) + ' cu yd.'], bed(9, 3, 12, 'soil', { note: V + ' cubic feet of mulch' }));
  });
  K('soil3', 'soil', function (r) {
    var L = r.i(4, 10), W = r.p([2, 3, 4]), d = r.p([6, 9, 12]), V = L * W * d / 12, bag = r.p([1.5, 2]); if (Math.abs(V / bag - Math.round(V / bag)) < 1e-9) return null; var k = ceil(V / bag);
    return task('A ' + L + ' ft by ' + W + ' ft bed needs soil ' + d + ' inches deep. Bags hold ' + bag + ' cubic feet. How many bags should you buy?', k + ' bags', 'Volume: ' + L + ' × ' + W + ' × ' + n(d / 12) + ' = ' + n(V) + ' cu ft. ÷ ' + bag + ' = ' + n(V / bag) + ' → ' + k + ' bags.',
      pickW(k + ' bags', [[Math.floor(V / bag) + ' bags', 'Round up, or the bed won’t be full.'], [ceil(L * W * d / bag) + ' bags', 'Change the depth to feet: ÷ 12.'], [ceil(L * W / bag) + ' bags', 'Include the depth: volume, not area.'], [n(V / bag) + ' bags', 'Stores sell whole bags.']]),
      ['Depth: ' + d + ' in = ' + n(d / 12) + ' ft.', 'Volume: ' + n(V) + ' cu ft.', 'Bags: ' + n(V) + ' ÷ ' + bag + ' = ' + n(V / bag) + ' → ' + k + '.'], bed(L, W, d));
  });

  /* concrete */
  K('conc1', 'concrete', function (r) {
    var L = r.p([9, 12, 15, 18]), W = r.p([9, 10, 12]), V = L * W / 3, Y = V / 27;
    return task('A patio slab is ' + L + ' ft by ' + W + ' ft and 4 inches thick. How many cubic yards of concrete is that, to the nearest tenth? (1 cu yd = 27 cu ft)', n(Y, 1) + ' cu yd', '4 in = 1/3 ft. ' + L + ' × ' + W + ' × 1/3 = ' + n(V) + ' cu ft. ÷ 27 = ' + n(Y, 1) + '.',
      pickW(n(Y, 1) + ' cu yd', [[n(L * W * 4 / 27, 1) + ' cu yd', 'Change 4 inches to feet (1/3 ft) first.'], [n(V, 1) + ' cu yd', 'That’s cubic FEET. Divide by 27.'], [n(V / 9, 1) + ' cu yd', 'Volume uses 27 cu ft per cu yd.'], [n(L * W / 27, 1) + ' cu yd', 'Multiply by the thickness, 1/3 ft.']]),
      ['Thickness: 4 ÷ 12 = 1/3 ft.', 'Volume: ' + L + ' × ' + W + ' ÷ 3 = ' + n(V) + ' cu ft.', 'Yards: ' + n(V) + ' ÷ 27 ≈ ' + n(Y, 1) + ' cu yd.'], bed(L, W, 4, 'concrete'));
  });
  K('conc2', 'concrete', function (r) {
    var L = r.p([4, 5, 6, 8]), W = r.p([3, 4, 5]), V = L * W / 3, k = ceil(V / 0.6);
    return task('A small concrete pad is ' + L + ' ft by ' + W + ' ft and 4 inches thick. Each 80-lb bag of mix makes about 0.6 cubic feet. How many bags should you buy?', k + ' bags', 'Volume: ' + L + ' × ' + W + ' × 1/3 = ' + n(V) + ' cu ft. ÷ 0.6 = ' + n(V / 0.6) + ' → ' + k + ' bags.',
      pickW(k + ' bags', [[Math.floor(V / 0.6) + ' bags', 'Round up. A pad that comes up short gets a weak seam.'], [ceil(L * W * 4 / 0.6) + ' bags', '4 inches is 1/3 ft, not 4 ft.'], [ceil(V) + ' bags', 'Each bag makes only 0.6 cu ft, so divide by 0.6.'], [ceil(V * 0.6) + ' bags', 'Divide by 0.6; don’t multiply.']]),
      ['Volume: ' + L + ' × ' + W + ' × (4 ÷ 12) = ' + n(V) + ' cu ft.', 'Bags: ' + n(V) + ' ÷ 0.6 = ' + n(V / 0.6) + '.', 'Round up: ' + k + ' bags.'], bed(L, W, 4, 'concrete'));
  });

  /* fence */
  K('fence1', 'fence', function (r) {
    var L = r.i(40, 90), W = r.i(30, 70), g = r.p([4, 5, 6, 10]), F = 2 * (L + W) - g;
    return task('A backyard is ' + L + ' ft by ' + W + ' ft. You’re fencing all four sides, but leaving room for ' + an(g) + g + '-ft gate. How many feet of fencing do you need?', F + ' ft', '2(' + L + ' + ' + W + ') = ' + 2 * (L + W) + ', minus the ' + g + '-ft gate = ' + F + '.',
      pickW(F + ' ft', [[2 * (L + W) + ' ft', 'The gate takes up ' + g + ' ft of the fence line: subtract it.'], [L * W + ' ft', 'That’s the yard’s area. Fence goes around: perimeter.'], [(L + W - g) + ' ft', 'Fence all four sides.'], [(2 * (L + W) + g) + ' ft', 'Subtract the gate; don’t add it.']]),
      ['Perimeter: 2(' + L + ' + ' + W + ') = ' + 2 * (L + W) + ' ft.', 'Minus the gate: ' + 2 * (L + W) + ' − ' + g + ' = ' + F + ' ft.'], fenceYard(L, W, g));
  });
  K('fence2', 'fence', function (r) {
    var sp = r.p([6, 8, 10]), k = r.i(3, 12), F = sp * k;
    return task('A straight fence will be ' + F + ' ft long with a post every ' + sp + ' ft, including both ends. How many posts do you need?', (k + 1) + ' posts', F + ' ÷ ' + sp + ' = ' + k + ' sections. A straight run needs one more post than sections: ' + (k + 1) + '.',
      pickW((k + 1) + ' posts', [[k + ' posts', 'That’s the number of sections. The fence needs a post at BOTH ends: ' + (k + 1) + '.'], [(k + 2) + ' posts', 'Sections + 1, not + 2.'], [(2 * k) + ' posts', 'Each section shares its posts with the next one.'], [(k - 1) + ' posts', 'Count the end posts too.']]),
      ['Sections: ' + F + ' ÷ ' + sp + ' = ' + k + '.', 'Posts = sections + 1 = ' + (k + 1) + '.', 'Draw 3 sections to check: you need 4 posts.'], straightFence(F, sp));
  });
  K('fence3', 'fence', function (r) {
    var sp = 8, k = r.i(4, 14), F = sp * k, pp = r.p([12.5, 15, 18.75]), pan = r.p([45, 59, 72]), c = (k + 1) * pp + k * pan;
    return task('A straight ' + F + '-ft fence uses 8-ft panels with a post at both ends of every panel. Posts cost ' + $(pp) + ' and panels cost ' + $(pan) + ' (made-up prices). What’s the total?', $(c), k + ' panels and ' + (k + 1) + ' posts: ' + k + ' × ' + $(pan) + ' + ' + (k + 1) + ' × ' + $(pp) + ' = ' + $(c) + '.',
      pickW($(c), [[$(k * pp + k * pan), 'You need ' + (k + 1) + ' posts, one more than panels.'], [$((k + 1) * (pp + pan)), 'There’s one fewer panel than posts.'], [$(F * (pp + pan)), 'Count panels: ' + F + ' ÷ 8 = ' + k + '.'], [$(k * pan), 'Add the posts.']]),
      ['Panels: ' + F + ' ÷ 8 = ' + k + '.', 'Posts: ' + k + ' + 1 = ' + (k + 1) + '.', k + ' × ' + $(pan) + ' = ' + $(k * pan) + '; ' + (k + 1) + ' × ' + $(pp) + ' = ' + $((k + 1) * pp) + '.', 'Total: ' + $(c) + '.'], straightFence(F, sp));
  });

  /* ladder */
  K('lad1', 'ladder', function (r) {
    var H = r.p([8, 10, 12, 14, 16, 20, 24]), b = H / 4;
    return task('Your ladder will touch the wall ' + H + ' ft up. Using the 4-to-1 safety rule, how far from the wall should its base be?', n(b) + ' ft', 'For every 4 ft up, 1 ft out: ' + H + ' ÷ 4 = ' + n(b) + ' ft.',
      pickW(n(b) + ' ft', [[H * 4 + ' ft', 'That’s 4 ft OUT for every 1 ft up: way too flat. The feet would slide.'], [n(H / 2) + ' ft', 'The ratio is 4 to 1, not 2 to 1.'], [(H - 4) + ' ft', 'It’s a ratio: divide by 4.'], [n(b + 1) + ' ft', H + ' ÷ 4 = ' + n(b) + '.']]),
      ['Rule: base distance = height ÷ 4.', H + ' ÷ 4 = ' + n(b) + ' ft.'], wallTri(H, null, 'ladder', 'hide'));
  });
  K('lad2', 'ladder', function (r) {
    var H = r.p([8, 12, 16, 20, 24]), b = H / 4, Lg = Math.sqrt(H * H + b * b);
    return task('A ladder reaches ' + H + ' ft up a wall with its base ' + n(b) + ' ft out (the 4-to-1 rule). How long must the ladder be, to the nearest tenth of a foot?', n(Lg, 1) + ' ft', 'Pythagorean theorem: √(' + H + '² + ' + n(b) + '²) = √' + n(H * H + b * b) + ' ≈ ' + n(Lg, 1) + '.',
      pickW(n(Lg, 1) + ' ft', [[n(H + b, 1) + ' ft', 'The ladder is the slanted side: use a² + b² = c², not addition.'], [H + '.0 ft', 'The ladder is longer than the height because it leans.'], [n(Math.sqrt(H * H - b * b), 1) + ' ft', 'The ladder is the longest side (c): ADD the squares.'], [n(H * H + b * b, 1) + ' ft', 'Take the square root at the end.']]),
      ['a² + b² = c².', H + '² + ' + n(b) + '² = ' + H * H + ' + ' + n(b * b) + ' = ' + n(H * H + b * b) + '.', 'c = √' + n(H * H + b * b) + ' ≈ ' + n(Lg, 1) + ' ft.'], wallTri(H, b, 'ladder'));
  });
  K('lad3', 'ladder', function (r) {
    var H = r.p([12, 16, 20]), d = r.p([1, 2, 3, 4, 5, 6, 8]), ok = d === H / 4, flat = d > H / 4;
    var ans = ok ? 'Yes, it follows the 4-to-1 rule' : flat ? 'No: too far out, the feet could slide' : 'No: too steep, it could tip backward';
    return task('A ladder touches the wall ' + H + ' ft up, and its base is ' + d + ' ft from the wall. Is it set up safely by the 4-to-1 rule?', ans, 'Safe base: ' + H + ' ÷ 4 = ' + n(H / 4) + ' ft. The base is at ' + d + ' ft.',
      pickW(ans, [['Yes, it follows the 4-to-1 rule', 'Safe base would be ' + n(H / 4) + ' ft, not ' + d + ' ft.'], ['No: too far out, the feet could slide', d < H / 4 ? 'The base is CLOSER than ' + n(H / 4) + ' ft, so it’s steep, not flat.' : 'It is right at ' + n(H / 4) + ' ft.'], ['No: too steep, it could tip backward', d > H / 4 ? 'The base is FARTHER than ' + n(H / 4) + ' ft, so it’s too flat, not steep.' : 'It is right at ' + n(H / 4) + ' ft.'], ['You can’t tell without the ladder length', 'The rule only needs the height and the base distance.']]),
      ['Safe base: ' + H + ' ÷ 4 = ' + n(H / 4) + ' ft.', 'Actual: ' + d + ' ft → ' + (ok ? 'just right.' : flat ? 'too far out (too flat).' : 'too close (too steep).')], wallTri(H, d, 'ladder'));
  });

  /* ramp */
  K('ramp1', 'ramp', function (r) {
    var rise = r.p([6, 8, 12, 15, 18, 20, 24, 30]);
    return task('A doorway is ' + rise + ' inches above the ground. Using the ADA rule (1 inch of rise per 12 inches of ramp), how long must the ramp be, in feet?', rise + ' ft', rise + ' in × 12 = ' + rise * 12 + ' in of ramp = ' + rise + ' ft.',
      pickW(rise + ' ft', [[rise * 12 + ' ft', 'That’s the length in INCHES. ÷ 12 for feet.'], [n(rise / 12) + ' ft', 'Each inch of rise needs 12 inches of ramp: multiply.'], ['12 ft', 'The length depends on the rise: ' + rise + ' × 12 inches.'], [rise * 2 + ' ft', 'Use the 1 : 12 ratio.']]),
      ['Ramp length = rise × 12.', rise + ' × 12 = ' + rise * 12 + ' inches.', rise * 12 + ' ÷ 12 = ' + rise + ' ft.'], wallTri(rise, null, 'ramp', 0));
  });
  K('ramp2', 'ramp', function (r) {
    var rise = r.p([6, 8, 10, 12, 16]), Lft = r.p([4, 5, 6, 8, 10, 12, 16, 20]), ratio = Lft * 12 / rise; if (Math.abs(ratio - 12) < 1e-9 || ratio !== Math.round(ratio)) return null;
    var ans = ratio >= 12 ? 'Yes: 1 : ' + ratio + ' is gentle enough' : 'No: 1 : ' + ratio + ' is too steep';
    return task('A ramp rises ' + rise + ' inches over ' + Lft + ' ft of length. Does it meet the ADA limit of 1 : 12?', ans, Lft + ' ft = ' + Lft * 12 + ' in. ' + Lft * 12 + ' ÷ ' + rise + ' = ' + ratio + ', so the slope is 1 : ' + ratio + '. ' + (ratio >= 12 ? 'That’s at least 12, so it meets the rule.' : 'Less than 12 means steeper than allowed.'),
      pickW(ans, [[ratio >= 12 ? 'No: 1 : ' + ratio + ' is too steep' : 'Yes: 1 : ' + ratio + ' is gentle enough', 'Bigger second number = gentler ramp. 1 : 12 is the steepest allowed.'], ['Yes: 1 : ' + n(Lft / rise) + ' is gentle enough', 'Change feet to inches first: ' + Lft * 12 + ' in.'], ['No: 1 : ' + n(Lft / rise) + ' is too steep', 'Use inches for both: ' + Lft * 12 + ' in long.'], ['Yes: any ramp under 20 ft is fine', 'The rule is about slope, not just length.']]),
      ['Length in inches: ' + Lft + ' × 12 = ' + Lft * 12 + '.', 'Ratio: ' + Lft * 12 + ' ÷ ' + rise + ' = ' + ratio + ' → 1 : ' + ratio + '.', ratio >= 12 ? '1 : ' + ratio + ' is as gentle as 1 : 12 or gentler ✓' : '1 : ' + ratio + ' is steeper than 1 : 12 ✗'], wallTri(rise, null, 'ramp', Lft));
  });

  /* frames */
  K('fr1', 'frames', function (r) {
    var nF = r.i(2, 4), f = r.p([12, 16, 18, 20, 24]), gap = r.p([6, 8, 9, 10, 12]), Win = nF * f + (nF + 1) * gap;
    return task('A wall is ' + Win + ' inches wide. You’ll hang ' + nF + ' frames, each ' + f + ' inches wide, with equal gaps between them AND at both ends. How wide is each gap?', gap + ' in', 'Frames take ' + nF + ' × ' + f + ' = ' + nF * f + ' in. Space left: ' + (Win - nF * f) + '. ' + (nF + 1) + ' gaps: ' + (Win - nF * f) + ' ÷ ' + (nF + 1) + ' = ' + gap + '.',
      pickW(gap + ' in', [[n((Win - nF * f) / nF) + ' in', 'With ' + nF + ' frames there are ' + (nF + 1) + ' gaps (counting both ends).'], [n((Win - nF * f) / (nF - 1)) + ' in', 'Count the gaps at the two ends too: ' + (nF + 1) + ' gaps.'], [n(Win / (nF + 1)) + ' in', 'Subtract the frames’ width first.'], [n((Win - f) / (nF + 1)) + ' in', 'Subtract ALL ' + nF + ' frames: ' + nF * f + ' in.']]),
      ['Frames: ' + nF + ' × ' + f + ' = ' + nF * f + ' in.', 'Left over: ' + Win + ' − ' + nF * f + ' = ' + (Win - nF * f) + ' in.', 'Gaps: ' + nF + ' frames → ' + (nF + 1) + ' gaps.', (Win - nF * f) + ' ÷ ' + (nF + 1) + ' = ' + gap + ' in each.'], frames(Win, nF, f));
  });
  K('fr2', 'frames', function (r) {
    var h = r.p([16, 20, 24, 30, 36]), d = r.p([2, 3, 4, 5]), nail = 57 + h / 2 - d;
    return task('You want a frame’s center 57 inches from the floor. The frame is ' + h + ' inches tall, and its hanging wire pulls tight ' + d + ' inches below the top. How high should the nail go?', n(nail) + ' in', 'Top of frame: 57 + ' + h + ' ÷ 2 = ' + (57 + h / 2) + '. The nail sits ' + d + ' in lower: ' + n(nail) + '.',
      pickW(n(nail) + ' in', [[n(57 + h / 2) + ' in', 'That’s the top of the frame. The wire hangs ' + d + ' in below it.'], [n(57 - h / 2 + d) + ' in', 'The top is ABOVE the center: 57 + ' + h / 2 + '.'], ['57 in', 'That’s the center. The nail goes where the wire is.'], [n(57 + h - d) + ' in', 'Only half the frame is above the center: ' + h / 2 + ' in.']]),
      ['Half the frame: ' + h + ' ÷ 2 = ' + h / 2 + ' in.', 'Top: 57 + ' + h / 2 + ' = ' + (57 + h / 2) + ' in.', 'Nail: ' + (57 + h / 2) + ' − ' + d + ' = ' + n(nail) + ' in.'],
      function () { var b = DEFS + '<rect x="40" y="20" width="440" height="240" fill="#e8dcc8"/><rect x="200" y="70" width="120" height="' + Math.min(150, h * 4) + '" fill="#4ab0f5" stroke="#3b2210" stroke-width="5"/><path d="M205 ' + (70 + d * 6) + ' L260 52 L315 ' + (70 + d * 6) + '" fill="none" stroke="#555" stroke-width="2"/><circle cx="260" cy="52" r="4" fill="#222"/>' + lbl(260, 285, 'center of frame at 57 in', 'middle', 13, '#ffe49a') + lbl(350, 80, h + ' in tall', 'start', 13, '#222') + lbl(350, 100, 'wire ' + d + ' in below top', 'start', 13, '#222'); return svg(520, 300, b, 'A frame ' + h + ' inches tall with a wire ' + d + ' inches below its top, hanging on one nail.'); });
  });

  /* stairs */
  K('st1', 'stairs', function (r) {
    var T = r.i(84, 124), k = ceil(T / 7.75); if (Math.abs(T / 7.75 - Math.round(T / 7.75)) < 1e-9) return null;
    return task('A staircase must climb ' + T + ' inches. Each step can rise at most 7¾ inches (7.75). What is the fewest number of steps (risers)?', k + ' steps', T + ' ÷ 7.75 = ' + n(T / 7.75) + '. Round UP so no step is too tall: ' + k + '.',
      pickW(k + ' steps', [[Math.floor(T / 7.75) + ' steps', 'Then each step would be ' + n(T / Math.floor(T / 7.75)) + ' in, taller than 7.75. Round up.'], [n(T / 7.75) + ' steps', 'You can’t build part of a step.'], [ceil(T / 12) + ' steps', 'Use the 7.75-inch limit, not 12 inches.'], [(k + 2) + ' steps', 'That works but isn’t the FEWEST: ' + k + ' steps are each ' + n(T / k) + ' in.']]),
      [T + ' ÷ 7.75 = ' + n(T / 7.75) + '.', 'Round up: ' + k + ' steps.', 'Check: ' + T + ' ÷ ' + k + ' = ' + n(T / k) + ' in each, under 7.75 ✓'], stairs(T, 0));
  });
  K('st2', 'stairs', function (r) {
    var k = r.i(12, 16), T = r.i(84, 124), h = T / k; if (h > 7.75 || h < 6) return null;
    return task('A staircase climbs ' + T + ' inches with ' + k + ' equal steps. How tall is each step, to the nearest hundredth of an inch?', n(h) + ' in', T + ' ÷ ' + k + ' = ' + n(h) + ' in.',
      pickW(n(h) + ' in', [[n(T / (k - 1)) + ' in', 'Divide by the number of steps (' + k + ').'], [n(k / T, 3) + ' in', 'Divide the total height BY the steps.'], ['7.75 in', '7.75 is the most allowed; these steps share ' + T + ' in equally.'], [n(T / (k + 1)) + ' in', 'Divide by ' + k + ', the number of risers.']]),
      ['Equal steps: total ÷ number of steps.', T + ' ÷ ' + k + ' = ' + n(h) + ' in.'], stairs(T, k));
  });

  /* budget */
  K('bud1', 'budget', function (r) {
    var items = [['Paint', r.p([38, 42, 45])], ['Rug', r.p([79, 89, 99])], ['Lamp', r.p([24, 29, 34])], ['Shelf', r.p([45, 55, 60])]], tax = r.p([6, 7, 8, 9]), sub = items.reduce(function (a, b) { return a + b[1]; }, 0), tot = sub * (1 + tax / 100);
    return task('Your room makeover list is shown. Sales tax is ' + tax + '% (a made-up rate). What is the total with tax?', $(tot), 'Subtotal ' + $(sub) + '. Tax: ' + $(sub) + ' × 0.0' + tax + ' = ' + $(sub * tax / 100) + '. Total: ' + $(tot) + '.',
      pickW($(tot), [[$(sub), 'Add the sales tax.'], [$(sub * tax / 100), 'That’s only the tax. Add it to the subtotal.'], [$(sub + tax), tax + '% means ' + tax + ' per 100 dollars, not $' + tax + '.'], [$(sub * (1 + tax / 10)), tax + '% = 0.0' + tax + ', not 0.' + tax + '.']]),
      ['Subtotal: ' + items.map(function (i) { return i[1]; }).join(' + ') + ' = ' + $(sub) + '.', 'Tax: ' + $(sub) + ' × 0.0' + tax + ' = ' + $(sub * tax / 100) + '.', 'Total: ' + $(sub) + ' × 1.0' + tax + ' = ' + $(tot) + '.'], receipt(items));
  });
  K('bud2', 'budget', function (r) {
    var B = r.p([150, 200, 250, 300]), F = r.p([79, 99, 119]), p = r.p([12, 15, 18, 22]), k = Math.floor((B - F) / p); if (k < 1 || (B - F) % p === 0) return null;
    return task('You have ' + $(B) + ' for a room makeover. A new comforter costs ' + $(F) + '. Throw pillows are ' + $(p) + ' each (ignore tax). How many pillows can you buy and stay within budget?', k + ' pillows', F + ' + ' + p + 'x ≤ ' + B + ' → x ≤ ' + n((B - F) / p) + '. Round down: ' + k + '.',
      pickW(k + ' pillows', [[(k + 1) + ' pillows', 'That costs ' + $(F + (k + 1) * p) + ', over ' + $(B) + '. Round DOWN for a budget.'], [Math.floor(B / p) + ' pillows', 'Pay for the comforter first.'], [n((B - F) / p) + ' pillows', 'You can only buy whole pillows.'], [Math.floor((B + F) / p) + ' pillows', 'Subtract the comforter; don’t add it.']]),
      [F + ' + ' + p + 'x ≤ ' + B + '.', p + 'x ≤ ' + (B - F) + '.', 'x ≤ ' + n((B - F) / p) + ' → ' + k + ' pillows (' + $(F + k * p) + ').'], receipt([['Comforter', F], ['Throw pillow (each)', p]], 'Budget: ' + $(B)));
  });

  /* scale */
  K('sc1', 'scale', function (r) {
    var d = r.p([1.5, 2, 2.25, 2.5, 3, 3.5, 4]), real = d * 4;
    return task('On a floor plan with the scale ¼ inch = 1 foot, a wall measures ' + d + ' inches. How long is the real wall?', n(real) + ' ft', 'Each inch on paper = 4 ft (four ¼-inches). ' + d + ' × 4 = ' + n(real) + ' ft.',
      pickW(n(real) + ' ft', [[n(d / 4) + ' ft', 'Real rooms are BIGGER than the drawing: multiply by 4.'], [n(d * 12) + ' ft', '1 inch on paper = 4 ft here, not 12.'], [d + ' ft', 'Use the scale: ¼ inch = 1 foot.'], [n(d * 4 * 12) + ' ft', 'That’s in inches. The answer is ' + n(real) + ' ft.']]),
      ['¼ in = 1 ft, so 1 in = 4 ft.', d + ' × 4 = ' + n(real) + ' ft.'], scalePlan(d, 'wall: ' + d + ' in on paper'));
  });
  K('sc2', 'scale', function (r) {
    var L = r.p([5, 6, 7, 8, 9]), d = L / 4;
    return task('A couch is ' + L + ' ft long. How long should it be drawn on a floor plan with the scale ¼ inch = 1 foot?', n(d) + ' in', L + ' ft × ¼ in per ft = ' + n(d) + ' in.',
      pickW(n(d) + ' in', [[L * 4 + ' in', 'The drawing is SMALLER: each foot is only ¼ inch.'], [L + ' in', 'Each foot is ¼ inch, not 1 inch.'], [n(L / 12) + ' in', 'Use the scale ¼ in per foot.'], [n(L / 2) + ' in', '¼, not ½.']]),
      ['Each foot = ¼ inch.', L + ' × ¼ = ' + n(d) + ' in.'], scalePlan(d, 'couch'));
  });
  K('sc3', 'scale', function (r) {
    var a = r.p([2, 2.5, 3]), c = r.p([6, 7, 8, 9, 10, 11]), space = a * 4, fits = c <= space;
    var ans = fits ? 'Yes: the space is ' + n(space) + ' ft' : 'No: the space is only ' + n(space) + ' ft';
    return task('On a ¼ inch = 1 foot floor plan, the empty wall space measures ' + a + ' inches. Will ' + an(c) + c + '-ft couch fit?', ans, a + ' × 4 = ' + n(space) + ' ft of space. The couch is ' + c + ' ft.',
      pickW(ans, [[fits ? 'No: the space is only ' + n(space) + ' ft' : 'Yes: the space is ' + n(space) + ' ft', 'Compare: couch ' + c + ' ft vs. space ' + n(space) + ' ft.'], [(c <= a * 12 ? 'Yes' : 'No') + ': the space is ' + n(a * 12) + ' ft', 'Here 1 inch on paper = 4 ft, not 12.'], [(c <= a / 4 ? 'Yes' : 'No') + ': the space is ' + n(a / 4) + ' ft', 'Multiply by 4: real things are bigger.']]),
      ['Real space: ' + a + ' × 4 = ' + n(space) + ' ft.', 'Couch: ' + c + ' ft → ' + (fits ? 'fits ✓' : 'too long ✗')], scalePlan(a, 'open wall: ' + a + ' in'));
  });

  var api = { PROJECTS: PROJECTS, KINDS: KINDS, R: R };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.FIXIT = api;
})();

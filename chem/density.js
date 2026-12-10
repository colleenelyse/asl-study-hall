/* asl.cool/chem: Density Lab (Chem Prep 1.2: define density, solve D = m / V, water displacement).
   A drawn balance and graduated cylinders; word problems that solve for density, mass or volume; a block measured with a ruler. */
(function () {
  'use strict';
  var C = window.Chem;
  var SUB = [['Aluminum', 2.70, '#cbd5e1'], ['Zinc', 7.14, '#9ca3af'], ['Iron', 7.87, '#6b7280'], ['Copper', 8.96, '#c2763a'], ['Silver', 10.5, '#e5e7eb'],
    ['Lead', 11.3, '#64748b'], ['Gold', 19.3, '#eab308'], ['Glass', 2.50, '#a5f3fc']]; /* no granite: 2.75 is too close to aluminum's 2.70 */
  var FLOAT = [['Oak wood', 0.75, '#b45309'], ['Ice', 0.92, '#e0f2fe'], ['Cork', 0.24, '#d6a46b'], ['Plastic (HDPE)', 0.95, '#f5f5f4']];
  function r1(x) { return Math.round(x * 10) / 10; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function f1(x) { return (Math.round(x * 10) / 10).toFixed(1); }

  /* ---------- drawings ---------- */
  function balance(mass, color, shape) {
    var obj = shape === 'block' ? '<rect x="70" y="22" width="60" height="38" rx="4" fill="' + color + '" stroke="#334155" stroke-width="2"/>' :
      '<path d="M78 60 Q72 30 100 24 Q128 22 124 46 Q126 60 112 60 Z" fill="' + color + '" stroke="#334155" stroke-width="2"/>';
    return '<svg class="lab" viewBox="0 0 200 140" width="200" height="140" role="img" aria-label="A balance reading ' + f1(mass) + ' grams">' +
      '<ellipse cx="100" cy="64" rx="62" ry="7" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>' + obj +
      '<rect x="92" y="68" width="16" height="16" fill="#94a3b8"/><rect x="18" y="84" width="164" height="48" rx="10" fill="#334155"/>' +
      '<rect x="52" y="94" width="96" height="28" rx="5" fill="#bbf7d0"/><text x="140" y="115" text-anchor="end" font-family="ui-monospace,Menlo,monospace" font-size="20" font-weight="700" fill="#14532d">' + f1(mass) + ' g</text></svg>';
  }
  var cylN = 0;
  /* from = the water level before the object went in: then the object drops in and pushes the water up (tap to replay) */
  function cylinder(level, label, objColor, objH, from) {
    var top = 20, bot = 270, per = (bot - top) / 50, x0 = 34, x1 = 86, y = function (v) { return bot - v * per; }, h = [], id = 'dcy' + (++cylN);
    var go = 'dur="2s" begin="0s;' + id + '.click" fill="freeze"', kt = 'keyTimes="0;.25;.55;1"';
    h.push('<rect x="' + x0 + '" y="' + top + '" width="' + (x1 - x0) + '" height="' + (bot - top) + '" fill="#fff" stroke="#64748b" stroke-width="2"/>');
    function wp(lv) { var wy = y(lv); return 'M' + x0 + ' ' + (wy - 5) + ' Q' + (x0 + 4) + ' ' + wy + ' ' + (x0 + 14) + ' ' + wy + ' L' + (x1 - 14) + ' ' + wy + ' Q' + (x1 - 4) + ' ' + wy + ' ' + x1 + ' ' + (wy - 5) + ' L' + x1 + ' ' + bot + ' L' + x0 + ' ' + bot + ' Z'; }
    var anim = from != null && objColor;
    h.push('<path d="' + wp(level) + '" fill="#93c5fd" opacity=".75">' + (anim ? '<animate attributeName="d" values="' + wp(from) + ';' + wp(from) + ';' + wp(from) + ';' + wp(level) + '" ' + kt + ' ' + go + '/>' : '') + '</path>');
    if (objColor) h.push('<rect x="' + (x0 + 12) + '" y="' + (bot - objH) + '" width="' + (x1 - x0 - 24) + '" height="' + (objH - 2) + '" rx="4" fill="' + objColor + '" stroke="#334155" stroke-width="1.5">' +
      (anim ? '<animate attributeName="y" values="' + (top - objH - 10) + ';' + (top - objH - 10) + ';' + (y(from) - objH * 0.5) + ';' + (bot - objH) + '" ' + kt + ' ' + go + '/>' : '') + '</rect>');
    for (var v = 0; v <= 50; v++) {
      var yy = y(v), len = v % 10 === 0 ? 16 : v % 5 === 0 ? 11 : 6;
      h.push('<line x1="' + x0 + '" x2="' + (x0 + len) + '" y1="' + yy.toFixed(1) + '" y2="' + yy.toFixed(1) + '" stroke="#1e293b" stroke-width="' + (v % 10 === 0 ? 1.6 : 1) + '"/>');
      if (v % 10 === 0 && v) h.push('<text x="' + (x0 - 4) + '" y="' + (yy + 4).toFixed(1) + '" text-anchor="end" font-size="11" font-weight="700" fill="currentColor" font-family="system-ui,sans-serif">' + v + '</text>');
    }
    h.push('<path d="M' + (x0 - 8) + ' ' + bot + ' L' + (x1 + 8) + ' ' + bot + ' L' + (x1 + 14) + ' ' + (bot + 10) + ' L' + (x0 - 14) + ' ' + (bot + 10) + ' Z" fill="#7a82b0"/>');
    h.push('<text x="60" y="' + (bot + 26) + '" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor" font-family="system-ui,sans-serif">' + label + '</text>');
    h.push('<text x="' + (x1 + 4) + '" y="' + (top + 12) + '" font-size="10" fill="currentColor" font-family="system-ui,sans-serif">mL</text>');
    return '<svg class="lab cyl" id="' + id + '" viewBox="0 0 120 300" width="168" height="420"' + (from != null && objColor ? ' style="cursor:pointer"' : '') + ' role="img" aria-label="Graduated cylinder: ' + label + '">' + h.join('') + '</svg>';
  }
  function block(l, w, hgt, color) {
    var s = 22, L = l * s, H = hgt * s, D = w * s * 0.5, x = 30, y = 20 + D;
    return '<svg class="lab" viewBox="0 0 ' + (L + D + 90) + ' ' + (H + D + 60) + '" width="' + (L + D + 90) + '" height="' + (H + D + 60) + '" role="img" aria-label="A rectangular block">' +
      '<path d="M' + x + ' ' + y + ' l' + D + ' ' + (-D) + ' h' + L + ' l' + (-D) + ' ' + D + ' z" fill="' + color + '" stroke="#334155" stroke-width="2" style="filter:brightness(1.15)"/>' +
      '<path d="M' + (x + L) + ' ' + y + ' l' + D + ' ' + (-D) + ' v' + H + ' l' + (-D) + ' ' + D + ' z" fill="' + color + '" stroke="#334155" stroke-width="2" style="filter:brightness(.8)"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + L + '" height="' + H + '" fill="' + color + '" stroke="#334155" stroke-width="2"/>' +
      '<text x="' + (x + L / 2) + '" y="' + (y + H + 22) + '" text-anchor="middle" font-size="15" font-weight="800" fill="currentColor" font-family="system-ui,sans-serif">' + l + ' cm</text>' +
      '<text x="' + (x + L + D + 6) + '" y="' + (y - D + H / 2 + 5) + '" font-size="15" font-weight="800" fill="currentColor" font-family="system-ui,sans-serif">' + hgt + ' cm</text>' +
      '<text x="' + (x + L + D / 2 + 8) + '" y="' + (y - D / 2 - 2) + '" font-size="15" font-weight="800" fill="currentColor" font-family="system-ui,sans-serif">' + w + ' cm</text></svg>';
  }
  function table(hl) {
    return '<table class="dtab"><tr><th>Substance</th><th>Density (g/cm³ = g/mL)</th></tr>' + SUB.concat(FLOAT).map(function (s) { return '<tr' + (s[0] === hl ? ' class="hl"' : '') + '><td>' + s[0] + '</td><td>' + s[1].toFixed(2) + '</td></tr>'; }).join('') + '<tr><td>Water</td><td>1.00</td></tr></table>';
  }
  function idStep(sub, d) {
    var near = SUB.filter(function (s) { return s[0] !== sub[0]; }).sort(function (a, b) { return Math.abs(a[1] - d) - Math.abs(b[1] - d); }).slice(0, 3);
    return { type: 'choice', label: 'Mystery substance:', q: 'Use the density table. What is the object made of?', art: table(), cols: 2,
      opts: C.opts(sub[0], near.map(function (s) { return { h: s[0], fb: s[0] + ' is ' + s[1].toFixed(2) + ' g/mL. Find the one closest to ' + r2(d) + '.' }; })),
      hint: 'Density is a property of the substance: the same for a tiny piece or a huge one. Find the closest match in the table.',
      why: r2(d) + ' g/mL is closest to <b>' + sub[0] + '</b> (' + sub[1].toFixed(2) + '). Small differences come from measuring.' };
  }
  /* drop the object into a tank of water: it sinks to the bottom, or floats with (its density ÷ 1.00) of it under water */
  function tank(d, col) {
    var W = 200, H = 150, wl = 50, bot = 138, s = 30, sinks = d > 1, sub = Math.min(0.92, d);
    var yEnd = sinks ? bot - s : wl - s * (1 - sub), T = 'dur="4s" repeatCount="indefinite"', kt = 'keyTimes="0;.12;.3;.42;.52;.9;1"';
    var yv = sinks ? [-40, -40, wl - s * 0.5, (wl + yEnd) / 2, yEnd, yEnd, yEnd] : [-40, -40, wl - s * 0.2, yEnd + 6, yEnd - 3, yEnd, yEnd];
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="the object dropped into water: ' + (sinks ? 'it sinks' : 'it floats') + '">' +
      '<rect x="20" y="' + wl + '" width="160" height="' + (bot - wl + 2) + '" fill="#93c5fd" opacity=".55"/><path d="M18 10 V140 H182 V10" fill="none" stroke="#c7cbe6" stroke-width="3"/>' +
      '<text x="24" y="' + (wl + 13) + '" font-size="10" fill="#1e3a8a" font-weight="700">water 1.00 g/mL</text>' +
      '<rect x="' + (W / 2 - s / 2) + '" width="' + s + '" height="' + s + '" rx="4" fill="' + col + '" stroke="#334155" stroke-width="1.5"><animate attributeName="y" values="' + yv.join(';') + '" ' + kt + ' ' + T + '/><animate attributeName="opacity" values="1;1;1;1;1;1;0" ' + kt + ' ' + T + '/></rect>' +
      '<rect x="20" y="' + wl + '" width="160" height="' + (bot - wl + 2) + '" fill="#4ab0f5" opacity=".18"/></svg>';
  }
  function floatStep(d, col) {
    var sinks = d > 1;
    return { type: 'choice', label: 'In water:', q: 'Would it <b>float or sink</b> in water? (Water is 1.00 g/mL.)', cols: 2, opts: C.opts(sinks ? 'Sink' : 'Float', [{ h: sinks ? 'Float' : 'Sink', fb: 'Compare with water: 1.00 g/mL. Denser than water sinks.' }]),
      hint: 'More dense than water (bigger than 1.00) sinks. Less dense floats.', why: r2(d) + (sinks ? ' > 1.00, so it is denser than water and <b>sinks</b>.' : ' < 1.00, so it is less dense than water and <b>floats</b>.') + '<div class="art center">' + tank(d, col || '#f5c537') + '</div>' };
  }
  var dFb = function (m, V) { return function (v) { return Math.abs(v - V / m) < 0.02 ? 'Upside down! Density = <b>mass ÷ volume</b> (grams on top).' : Math.abs(v - m * V) < 0.5 ? 'You multiplied. Density = mass <b>÷</b> volume.' : ''; }; };

  /* water displacement, acted out (loops): the object drops in, the water climbs from the before line to the after
     line, the climb is bracketed as the object's volume, then the math builds line by line: after − before, mass,
     D = m ÷ V and the answer. 9 s loop. */
  function dispPic(v0, v1, m, d, nm, col) {
    var W = 320, H = 250, Dur = 9, h = '', top = 26, bot = 226, per = (bot - top) / 50, x0 = 40, x1 = 104, V = v1 - v0;
    var y = function (v) { return bot - v * per; }, oh = Math.min(y(0) - y(v0) - 6, 14 + V * 2.4);
    function k(t) { return (Math.max(0, Math.min(Dur, t)) / Dur).toFixed(4); }
    function an(attr, vals, ts) { return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + ts.map(k).join(';') + '" dur="' + Dur + 's" repeatCount="indefinite"/>'; }
    function win(a1, b1) { return an('opacity', [0, 0, 1, 1, 0, 0], [0, a1, a1 + 0.2, b1 - 0.2, b1, Dur]); }
    var T = ' font-family="system-ui,sans-serif" font-weight="800"', f1 = function (x) { return (Math.round(x * 10) / 10).toFixed(1); };
    h += '<rect x="' + x0 + '" y="' + top + '" width="' + (x1 - x0) + '" height="' + (bot - top) + '" fill="#1e2142" stroke="#a4aaca" stroke-width="2"/>';
    var tw = [0, 1.6, 2.5, Dur - 0.3, Dur];
    h += '<rect x="' + (x0 + 1) + '" width="' + (x1 - x0 - 2) + '" fill="#4ab0f5" fill-opacity=".55" y="' + y(v0).toFixed(1) + '" height="' + (bot - y(v0)).toFixed(1) + '">' +
      an('y', [y(v0), y(v0), y(v1), y(v1), y(v0)].map(function (z) { return z.toFixed(1); }), tw) + an('height', [bot - y(v0), bot - y(v0), bot - y(v1), bot - y(v1), bot - y(v0)].map(function (z) { return z.toFixed(1); }), tw) + '</rect>';
    h += '<rect x="' + (x0 + 14) + '" width="' + (x1 - x0 - 28) + '" height="' + oh.toFixed(1) + '" rx="4" fill="' + col + '" stroke="#14162b" stroke-width="1.5" y="' + (top - oh - 4).toFixed(1) + '">' +
      an('y', [top - oh - 4, top - oh - 4, y(v0) - oh * 0.4, bot - oh - 1, bot - oh - 1, top - oh - 4].map(function (z) { return z.toFixed(1); }), [0, 0.4, 1.4, 2.3, Dur - 0.3, Dur]) + an('opacity', [0, 1, 1, 0], [0, 0.3, Dur - 0.3, Dur]) + '</rect>';
    for (var v = 0; v <= 50; v += 5) { var yy = y(v).toFixed(1); h += '<line x1="' + x0 + '" x2="' + (x0 + (v % 10 ? 7 : 13)) + '" y1="' + yy + '" y2="' + yy + '" stroke="#eef0fa" stroke-width="' + (v % 10 ? 1 : 1.6) + '"/>' + (v % 10 || !v ? '' : '<text x="' + (x0 - 4) + '" y="' + (+yy + 4) + '" text-anchor="end" font-size="10" fill="#a4aaca"' + T + '>' + v + '</text>'); }
    h += '<text x="' + (x0 + x1) / 2 + '" y="' + (bot + 16) + '" text-anchor="middle" font-size="10" fill="#a4aaca"' + T + '>mL</text>';
    /* before line (dashed) and the bracket for the rise */
    h += '<line x1="' + (x0 - 2) + '" x2="' + (x1 + 4) + '" y1="' + y(v0).toFixed(1) + '" y2="' + y(v0).toFixed(1) + '" stroke="#f5c537" stroke-width="1.5" stroke-dasharray="4 3" opacity="0">' + win(0.5, Dur - 0.3) + '</line>' +
      '<path d="M' + (x1 + 6) + ' ' + y(v0).toFixed(1) + ' h6 V' + y(v1).toFixed(1) + ' h-6" fill="none" stroke="#f5c537" stroke-width="2" opacity="0">' + win(3.2, Dur - 0.3) + '</path>' +
      '<text x="' + (x1 + 16) + '" y="' + ((y(v0) + y(v1)) / 2 + 4).toFixed(1) + '" font-size="11" fill="#f5c537"' + T + ' opacity="0">' + win(3.2, Dur - 0.3) + '+' + V + '</text>';
    var lines = [[0.6, 'Before: ' + v0 + ' mL', '#a4aaca'], [2.6, 'After: ' + v1 + ' mL', '#a4aaca'], [3.4, 'Volume = ' + v1 + ' − ' + v0 + ' = ' + V + ' mL', '#f5c537'], [4.3, 'Mass = ' + f1(m) + ' g', '#eef0fa'],
      [5.2, 'D = ' + f1(m) + ' ÷ ' + V, '#eef0fa'], [6.0, '= ' + d.toFixed(2) + ' g/mL', '#3ecf8e'], [6.6, '→ ' + nm, '#3ecf8e']];
    lines.forEach(function (L, i) { h += '<text x="150" y="' + (60 + i * 24) + '" font-size="' + (i > 4 ? 14 : 12.5) + '" fill="' + L[2] + '"' + T + ' opacity="0">' + win(L[0], Dur - 0.3) + L[1] + '</text>'; });
    h += '<text x="' + W / 2 + '" y="16" text-anchor="middle" font-size="12.5" fill="#eef0fa"' + T + '>The water rises by the object’s volume</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Water displacement: the water rises by the object’s volume">' + h + '</svg></div>';
  }
  /* ---------- problems ---------- */
  function displacement(sub) {
    sub = sub || C.pick(SUB);
    var V = 3 + Math.floor(Math.random() * 13), v0 = 18 + Math.floor(Math.random() * 12), v1 = v0 + V, m = r1(sub[1] * V * (0.98 + Math.random() * 0.04)), d = m / V, oh = Math.min(70, 18 + V * 3);
    var art = '<div class="labrow">' + balance(m, sub[2]) + cylinder(v0, 'Before', '', 0) + cylinder(v1, 'After', sub[2], oh, v0) + '</div>';
    return {
      intro: '<p class="given-line">A mystery object is weighed, then dropped into a graduated cylinder of water. Find its density and what it’s made of.</p><div class="art center">' + art + '</div>',
      steps: [
        { type: 'num', label: 'Mass:', q: 'What is the object’s <b>mass</b>?', unit: 'g', ans: m, tol: 0.05, hint: 'Read the balance’s screen.', why: 'The balance reads <b>' + f1(m) + ' g</b>.' },
        { type: 'num', label: 'Water before:', q: 'Read the cylinder <b>before</b> the object goes in.', unit: 'mL', ans: v0, tol: 0.3, hint: 'Read at the <b>bottom of the curve</b> (the meniscus), at eye level. Long lines are every 10 mL, medium every 5, small every 1.', why: 'The bottom of the meniscus is at <b>' + v0 + ' mL</b>.' },
        { type: 'num', label: 'Water after:', q: 'Read the cylinder <b>after</b> the object goes in.', unit: 'mL', ans: v1, tol: 0.3, hint: 'Count up from the closest 10 mL line. Read the bottom of the curve.', why: 'Now the water is at <b>' + v1 + ' mL</b>. The object pushed the water up.' },
        { type: 'num', label: 'Object’s volume:', q: 'What is the <b>volume of the object</b>?', unit: 'mL', ans: V, tol: 0.3, hint: 'The water rose because the object takes up space. Volume = after − before.',
          fb: function (v) { return v === v1 ? 'That’s the water and the object together. Subtract the water that was already there.' : v === v0 + v1 ? 'Subtract, don’t add: after − before.' : ''; },
          why: 'Water displacement: ' + v1 + ' − ' + v0 + ' = <b>' + V + ' mL</b>. (1 mL = 1 cm³.)' },
        { type: 'num', label: 'Density:', q: 'What is its <b>density</b>? (Round to 2 decimal places.)', unit: 'g/mL', ans: d, tol: 0.015 + d * 0.005, hint: 'Density = mass ÷ volume = ' + f1(m) + ' ÷ ' + V + '.', fb: dFb(m, V),
          why: 'D = m ÷ V = ' + f1(m) + ' g ÷ ' + V + ' mL = <b>' + r2(d).toFixed(2) + ' g/mL</b>.' },
        idStep(sub, d), floatStep(d, sub[2])],
      done: '<div class="final">' + sub[0] + ': ' + r2(d).toFixed(2) + ' g/mL</div>' + dispPic(v0, v1, m, r2(d), sub[0], sub[2])
    };
  }
  function blockProb(sub) {
    sub = sub || C.pick(SUB.concat(FLOAT.slice(0, 1)));
    var l = 2 + Math.floor(Math.random() * 4), w = 1 + Math.floor(Math.random() * 3), h = 1 + Math.floor(Math.random() * 3), V = l * w * h, m = r1(sub[1] * V), d = m / V;
    return {
      intro: '<p class="given-line">A rectangular block is measured with a ruler and weighed. Find its density.</p><div class="art center"><div class="labrow">' + block(l, w, h, sub[2]) + balance(m, sub[2], 'block') + '</div></div>',
      steps: [
        { type: 'num', label: 'Volume:', q: 'What is the block’s <b>volume</b>?', unit: 'cm³', ans: V, hint: 'For a rectangular block: volume = length × width × height.',
          fb: function (v) { return v === l + w + h ? 'You added. Volume = length <b>×</b> width <b>×</b> height.' : ''; }, why: 'V = ' + l + ' × ' + w + ' × ' + h + ' = <b>' + V + ' cm³</b>.' },
        { type: 'num', label: 'Mass:', q: 'What is its <b>mass</b>?', unit: 'g', ans: m, tol: 0.05, hint: 'Read the balance.', why: 'The balance reads <b>' + f1(m) + ' g</b>.' },
        { type: 'num', label: 'Density:', q: 'What is its <b>density</b>? (Round to 2 decimal places.)', unit: 'g/cm³', ans: d, tol: 0.015 + d * 0.005, hint: 'Density = mass ÷ volume.', fb: dFb(m, V),
          why: 'D = ' + f1(m) + ' g ÷ ' + V + ' cm³ = <b>' + r2(d).toFixed(2) + ' g/cm³</b>.' },
        floatStep(d, sub[2])],
      done: '<div class="final">' + r2(d).toFixed(2) + ' g/cm³' + (d < 1 ? ': it floats! (' + sub[0] + ')' : ' (' + sub[0] + ')') + '</div>' + cubesPic('D', r2(d), V, m, sub[0], sub[2])
    };
  }
  /* density word problems, acted out: the piece is cut into 1 cm³ cubes, and each cube weighs D grams (that is what
     g/cm³ means). The cubes fill in one row at a time while a running count shows grams (find m), cubes (find V) or
     the grams shared out (find D). 8 s loop. */
  function cubesPic(find, D, V, m, nm, col) {
    var W = 320, H = 236, Dur = 8, n = Math.ceil(V - 1e-9), cols = 10, rows = Math.ceil(n / cols), s = 26, g = 2, x0 = W / 2 - (cols * (s + g) - g) / 2, y0 = 46, h = '';
    var st = Math.min(0.9, 4 / rows), lab = D >= 10 ? D.toFixed(1) : D.toFixed(2).replace(/0$/, '');
    function k(t) { return (Math.max(0, Math.min(Dur, t)) / Dur).toFixed(4); }
    function win(a1, b1) { return '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + [0, a1, a1 + 0.15, b1 - 0.15, b1, Dur].map(k).join(';') + '" dur="' + Dur + 's" repeatCount="indefinite"/>'; }
    var T = ' text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800"', f1 = function (x) { return (Math.round(x * 10) / 10).toFixed(1); };
    h += '<text x="' + W / 2 + '" y="18" font-size="12.5" fill="#eef0fa"' + T + '>Each 1 cm³ cube of ' + nm + ' = ' + lab + ' g</text>';
    for (var r = 0; r < rows; r++) {
      var ta = 0.5 + r * st, g2 = '';
      for (var c = 0; c < cols; c++) {
        var i = r * cols + c; if (i >= n) break;
        var fr = Math.min(1, V - i), x = x0 + c * (s + g), y = y0 + r * (s + g);
        g2 += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + (s * fr).toFixed(1) + '" height="' + s + '" rx="3" fill="' + col + '" stroke="#14162b" stroke-width="1.2"/>';
        if (fr > 0.75) g2 += '<text x="' + (x + s / 2).toFixed(1) + '" y="' + (y + s / 2 + 3.5) + '" font-size="8.5" fill="#14162b"' + T + '>' + lab + '</text>';
      }
      for (c = 0; c < cols && r * cols + c < n; c++) h += '<rect x="' + (x0 + c * (s + g)).toFixed(1) + '" y="' + (y0 + r * (s + g)) + '" width="' + (s * Math.min(1, V - r * cols - c)).toFixed(1) + '" height="' + s + '" rx="3" fill="none" stroke="#5d6390" stroke-dasharray="3 2"/>';
      h += '<g opacity="0">' + win(ta, Dur - 0.3) + g2 + '</g>';
      var cnt = Math.min(V, (r + 1) * cols), last = r === rows - 1, txt = find === 'm' ? 'Count so far: ' + f1(cnt * D) + ' g' : find === 'V' ? 'Cubes so far: ' + (last ? f1(V) : cnt) + ' cm³' : f1(m) + ' g shared over ' + (last ? f1(V) : cnt) + ' cm³';
      h += '<text x="' + W / 2 + '" y="' + (y0 + rows * (s + g) + 20) + '" font-size="13" fill="' + (last ? '#f5c537' : '#a4aaca') + '"' + T + ' opacity="0">' + win(ta + 0.1, last ? Dur - 0.3 : ta + st + 0.1) + txt + '</text>';
    }
    var te = 0.5 + (rows - 1) * st + 0.8, fin = find === 'm' ? f1(V) + ' cm³ × ' + D.toFixed(2) + ' g/cm³ = ' + f1(m) + ' g' : find === 'V' ? f1(m) + ' g ÷ ' + D.toFixed(2) + ' g per cm³ = ' + f1(V) + ' cm³' : f1(m) + ' g ÷ ' + f1(V) + ' cm³ = ' + D.toFixed(2) + ' g in each cm³';
    h += '<text x="' + W / 2 + '" y="' + (y0 + rows * (s + g) + 42) + '" font-size="13" fill="#eef0fa"' + T + ' opacity="0">' + win(te, Dur - 0.3) + fin + '</text>';
    var HH = y0 + rows * (s + g) + 52;
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + HH + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="The piece cut into 1 cm³ cubes">' + h + '</svg></div>';
  }
  function word(find, sub) {
    sub = sub || C.pick(SUB.concat(FLOAT)); find = find || C.pick(['D', 'm', 'V']);
    var D = sub[1], V = r1(2 + Math.random() * 40), m = r1(D * V), nm = sub[0].toLowerCase();
    var EQ = { D: 'D = m ÷ V', m: 'm = D × V', V: 'V = m ÷ D' }, UN = { D: 'g/cm³', m: 'g', V: 'cm³' };
    var text, ans, setup, wrongSetups;
    if (find === 'D') { text = 'A piece of ' + nm + ' has a mass of <b>' + f1(m) + ' g</b> and a volume of <b>' + f1(V) + ' cm³</b>. What is its density?'; ans = m / V; setup = f1(m) + ' ÷ ' + f1(V); wrongSetups = [f1(V) + ' ÷ ' + f1(m), f1(m) + ' × ' + f1(V)]; }
    else if (find === 'm') { text = 'A piece of ' + nm + ' has a volume of <b>' + f1(V) + ' cm³</b>. The density of ' + nm + ' is <b>' + D.toFixed(2) + ' g/cm³</b>. What is its mass?'; ans = D * V; setup = D.toFixed(2) + ' × ' + f1(V); wrongSetups = [D.toFixed(2) + ' ÷ ' + f1(V), f1(V) + ' ÷ ' + D.toFixed(2)]; }
    else { var mm = r1(D * V); text = 'A piece of ' + nm + ' has a mass of <b>' + f1(mm) + ' g</b>. The density of ' + nm + ' is <b>' + D.toFixed(2) + ' g/cm³</b>. What is its volume?'; ans = mm / D; setup = f1(mm) + ' ÷ ' + D.toFixed(2); wrongSetups = [D.toFixed(2) + ' ÷ ' + f1(mm), f1(mm) + ' × ' + D.toFixed(2)]; }
    var tri = '<div class="tri"><svg viewBox="0 0 160 120" width="150" height="112" role="img" aria-label="Density triangle: m on top, D and V on the bottom"><path d="M80 6 L154 114 L6 114 Z" fill="rgba(166,133,242,.15)" stroke="#a685f2" stroke-width="3"/><line x1="40" y1="64" x2="120" y2="64" stroke="#a685f2" stroke-width="3"/><line x1="80" y1="64" x2="80" y2="114" stroke="#a685f2" stroke-width="3"/><text x="80" y="54" text-anchor="middle" font-size="26" font-weight="800" fill="#d9ccff" font-family="system-ui,sans-serif">m</text><text x="50" y="102" text-anchor="middle" font-size="26" font-weight="800" fill="#d9ccff" font-family="system-ui,sans-serif">D</text><text x="110" y="102" text-anchor="middle" font-size="26" font-weight="800" fill="#d9ccff" font-family="system-ui,sans-serif">V</text></svg><small>Cover what you want to find.<br>m on top = divide by what’s below.<br>D and V side by side = multiply.</small></div>';
    return {
      intro: '<p class="given-line">' + text + '</p>',
      steps: [
        { type: 'choice', label: 'Equation:', q: 'Which form of the density equation do you need?', art: tri, cols: 3, opts: C.opts(EQ[find], ['D', 'm', 'V'].filter(function (k) { return k !== find; }).map(function (k) { return { h: EQ[k], fb: 'That one finds ' + ({ D: 'density', m: 'mass', V: 'volume' })[k] + '. What does the question ask for?' }; })),
          hint: 'What are you looking for: density, mass or volume? Cover it on the triangle.', why: 'We want ' + ({ D: 'density', m: 'mass', V: 'volume' })[find] + ': <b>' + EQ[find] + '</b>.' },
        { type: 'choice', label: 'Plug in:', q: 'Put the numbers in. Which setup is right?', cols: 3, opts: C.opts(setup, wrongSetups.map(function (w) { return { h: w, fb: 'Match each number to its letter in ' + EQ[find] + '.' }; })),
          hint: 'Mass is in grams (g). Volume is in cm³ or mL. Density is in g/cm³.', why: EQ[find] + ' → <b>' + setup + '</b>' },
        { type: 'num', label: 'Answer:', q: 'Work it out. (Round to 2 decimal places.)', unit: UN[find], ans: ans, tol: 0.015 + Math.abs(ans) * 0.005, hint: 'Type ' + setup + ' into a calculator.',
          why: setup + ' = <b>' + r2(ans) + ' ' + UN[find] + '</b>' },
        { type: 'choice', label: 'Units:', q: 'What <b>unit</b> goes with your answer?', cols: 3, opts: C.opts(UN[find], ['g', 'cm³', 'g/cm³'].filter(function (u) { return u !== UN[find]; }).map(function (u) { return { h: u, fb: 'Think: which quantity did you find?' }; })),
          hint: 'Mass → g. Volume → cm³ (or mL). Density → g/cm³ (grams per one cm³).', why: ({ D: 'Density', m: 'Mass', V: 'Volume' })[find] + ' is measured in <b>' + UN[find] + '</b>.' }],
      done: '<div class="final">' + ({ D: 'D', m: 'm', V: 'V' })[find] + ' = ' + r2(ans) + ' ' + UN[find] + '</div>' + cubesPic(find, D, find === 'V' ? mm / D : V, find === 'V' ? mm : m, nm, sub[2])
    };
  }
  /* ---------- mass vs. volume graph (1.2: "the graphical relationship of mass and volume") ---------- */
  function graph(lines) {
    var W = 340, H = 260, x0 = 50, y0 = 220, gw = 270, gh = 190, vmax = 20, dmax = 0;
    lines.forEach(function (l) { dmax = Math.max(dmax, l[1]); });
    var step = [5, 10, 20, 25, 50][[50, 100, 200, 250, 500].findIndex(function (m) { return m >= dmax * vmax; })] || 50, ymax = step * 10;
    var X = function (v) { return x0 + v / vmax * gw; }, Y = function (m) { return y0 - m / ymax * gh; }, h = '';
    for (var i = 0; i <= 10; i++) { var yy = Y(i * step); h += '<line x1="' + x0 + '" x2="' + (x0 + gw) + '" y1="' + yy + '" y2="' + yy + '" stroke="#353a62"/>' + (i % 2 === 0 ? '<text x="' + (x0 - 6) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="11" fill="currentColor" font-family="system-ui,sans-serif">' + i * step + '</text>' : ''); }
    for (var v = 0; v <= vmax; v += 2) { var xx = X(v); h += '<line x1="' + xx + '" x2="' + xx + '" y1="' + (y0 - gh) + '" y2="' + y0 + '" stroke="#353a62"/>' + (v % 4 === 0 ? '<text x="' + xx + '" y="' + (y0 + 16) + '" text-anchor="middle" font-size="11" fill="currentColor" font-family="system-ui,sans-serif">' + v + '</text>' : ''); }
    h += '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + (x0 + gw) + '" y2="' + y0 + '" stroke="currentColor" stroke-width="2"/><line x1="' + x0 + '" y1="' + y0 + '" x2="' + x0 + '" y2="' + (y0 - gh) + '" stroke="currentColor" stroke-width="2"/>' +
      '<text x="' + (x0 + gw / 2) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor" font-family="system-ui,sans-serif">Volume (cm³)</text>' +
      '<text x="14" y="' + (y0 - gh / 2) + '" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor" font-family="system-ui,sans-serif" transform="rotate(-90 14 ' + (y0 - gh / 2) + ')">Mass (g)</text>';
    var cols = ['#f2668b', '#4ab0f5'];
    lines.forEach(function (l, k) {
      var vEnd = Math.min(vmax, ymax / l[1]);
      h += '<line x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(vEnd) + '" y2="' + Y(l[1] * vEnd) + '" stroke="' + cols[k] + '" stroke-width="3"/>';
      [4, 8, 12, 16, 20].forEach(function (vv) { if (vv <= vEnd + 1e-9) h += '<circle cx="' + X(vv) + '" cy="' + Y(l[1] * vv) + '" r="4" fill="' + cols[k] + '"/>'; });
      h += '<text x="' + (X(vEnd) - 4) + '" y="' + (Y(l[1] * vEnd) - 8) + '" text-anchor="end" font-size="13" font-weight="800" fill="' + cols[k] + '" font-family="system-ui,sans-serif">' + l[0] + '</text>';
    });
    return { svg: '<svg class="lab" viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.25 + '" height="' + H * 1.25 + '" role="img" aria-label="Mass versus volume graph">' + h + '</svg>', step: step };
  }
  function graphProb(a, b) {
    var pool = SUB.filter(function (s) { return s[1] > 7 && s[1] <= 9; }); /* zinc, iron, copper: far enough apart to tell from a hand-read graph */
    a = a || C.pick(pool);
    b = b || C.pick(pool.concat(FLOAT).filter(function (s) { return Math.abs(s[1] - a[1]) > 1.5; }));
    var two = [['A', a[1]], ['B', b[1]]], g = graph(two), vR = 8, mR = a[1] * vR, dense = a[1] > b[1] ? 'A' : 'B';
    return {
      intro: '<p class="given-line">A class measured the mass and volume of different-sized pieces of two substances, <b>A</b> and <b>B</b>, and graphed them.</p><div class="art center">' + g.svg + '</div>',
      steps: [
        { type: 'num', label: 'Read the graph:', q: 'Find <b>8 cm³</b> on the bottom. Go up to line <b>A</b>. What is the mass?', unit: 'g', ans: mR, tol: g.step * 0.6,
          hint: 'Start at 8 on the Volume axis, go straight up to line A, then straight left to the Mass axis. Each gridline on the Mass axis is ' + g.step + ' g.', why: 'At 8 cm³, line A is at about <b>' + r1(mR) + ' g</b>.' },
        { type: 'num', label: 'Density of A:', q: 'The <b>slope</b> of the line is the density. Use your point: what is the density of A?', unit: 'g/cm³', ans: a[1], tol: Math.max(0.25, g.step * 0.5 / 8),
          hint: 'Density = mass ÷ volume = (your mass) ÷ 8.', fb: function (v) { return Math.abs(v - 8 / mR) < 0.05 ? 'Upside down: mass ÷ volume.' : ''; },
          why: r1(mR) + ' g ÷ 8 cm³ ≈ <b>' + a[1].toFixed(2) + ' g/cm³</b>. Every point on the line gives the same answer, because density doesn’t depend on size.' },
        idStep(a, a[1]),
        { type: 'choice', label: 'Denser:', q: 'Which substance is <b>denser</b>?', cols: 2, opts: C.opts('Substance ' + dense, [{ h: 'Substance ' + (dense === 'A' ? 'B' : 'A'), fb: 'Look at the steepness. Which line has more mass for the same volume?' }]),
          hint: 'The <b>steeper</b> line has more mass in each cm³, so it is denser.', why: 'Line ' + dense + ' is <b>steeper</b>: more grams in every cm³.' },
        { type: 'choice', label: 'B in water:', q: 'Water’s line would have a slope of 1 g/cm³. Would <b>B</b> float or sink in water?', cols: 2, opts: C.opts(b[1] > 1 ? 'Sink' : 'Float', [{ h: b[1] > 1 ? 'Float' : 'Sink', fb: 'Find B’s density from its line: mass ÷ volume. Compare it with 1.00.' }]),
          hint: 'Find B’s density from any point on its line. Bigger than 1.00 sinks.', why: 'B is about ' + b[1].toFixed(2) + ' g/cm³, ' + (b[1] > 1 ? 'more than water, so it <b>sinks</b>.' : 'less than water, so it <b>floats</b>.') }
      ],
      done: '<div class="final">A = ' + a[0] + ' (' + a[1].toFixed(2) + ' g/cm³), B = ' + b[0] + ' (' + b[1].toFixed(2) + ' g/cm³)</div>'
    };
  }
  var MODE_KEY = 'aslcool-chem-density', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return displacement(SUB[3]); }, function () { return word('m', SUB[0]); }, function () { return graphProb(SUB[0], FLOAT[0]); }, function () { return blockProb(FLOAT[0]); }];
  C.ACT_DENSITY = {
    id: 'density', title: 'Density Lab', icon: '⚖️', unit: [1], blurb: 'Read a balance and a graduated cylinder, use water displacement, read mass vs. volume graphs, and solve D = m ÷ V for any letter.',
    top: '<div class="chips" id="dnMode">' + [['mix', 'Mixed'], ['lab', 'Lab: water displacement'], ['block', 'Lab: measure a block'], ['graph', 'Graphs'], ['word', 'Word problems']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    makeMode: function (m) { var keep = mode; mode = m; try { return this.make(); } finally { mode = keep; } },
    make: function () {
      var m = C.noteMode(mode === 'mix' ? C.pick(['lab', 'lab', 'block', 'graph', 'word', 'word']) : mode);
      return m === 'lab' ? displacement() : m === 'block' ? blockProb() : m === 'graph' ? graphProb() : word();
    },
    mount: function (stage) {
      var b = stage.querySelector('#dnMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_DENSITY.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: density</summary><ul><li><b>Density</b> = how much mass is packed into each cm³. <b>D = m ÷ V</b>, <b>m = D × V</b>, <b>V = m ÷ D</b>.</li>' +
      '<li>Units: mass in g, volume in mL or cm³ (1 mL = 1 cm³), density in g/mL or g/cm³.</li><li><b>Water displacement</b>: volume of an object = water level after − water level before.</li>' +
      '<li>Read a graduated cylinder at the <b>bottom of the meniscus</b> (the curve), at eye level.</li><li>Density doesn’t depend on size: a small and a large piece of gold have the same density.</li>' +
      '<li>Denser than water (1.00 g/mL) sinks; less dense floats. On a mass vs. volume graph, the slope of the line is the density.</li></ul></details>'
  };
})();

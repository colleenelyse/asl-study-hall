/* asl.cool/anatomy — our own diagrams, drawn as SVG so every part can be tapped.
   Tappable parts carry class "hot" and data-p="<part id>". */
(function () {
  var A = AN.art = {};

  /* part names + one-line descriptions, per diagram */
  A.parts = {
    sarc: {
      z: ['Z line (Z disc)', 'the border at each end of a sarcomere; actin is anchored here'],
      m: ['M line', 'the center line that holds the myosin filaments together'],
      actin: ['actin (thin filament)', 'thin filaments attached to the Z lines; myosin grabs them'],
      myosin: ['myosin (thick filament)', 'thick filaments in the middle, with heads that form crossbridges'],
      a: ['A band (dark band)', 'where actin and myosin overlap; the whole length of the myosin; it stays the same length'],
      i: ['I band (light band)', 'the actin-only part on both sides of a Z line; it shrinks'],
      h: ['H zone', 'the myosin-only part in the center; it shrinks and can disappear'],
      sarc: ['sarcomere', 'one unit from Z line to Z line; the basic unit of contraction']
    },
    nmj: {
      neuron: ['motor neuron (axon)', 'carries the nerve impulse to the muscle'],
      knob: ['synaptic knob (axon terminal)', 'the end of the neuron; it releases acetylcholine'],
      ach: ['acetylcholine (ACh) in vesicles', 'the neurotransmitter, waiting in little sacs to be released'],
      cleft: ['synaptic cleft', 'the tiny gap between the neuron and the muscle'],
      endplate: ['motor end plate', 'the part of the sarcolemma that receives the message (it has ACh receptors)'],
      sarcolemma: ['sarcolemma', 'the cell membrane of the muscle fiber'],
      ttub: ['T-tubule (transverse tubule)', 'a tunnel of sarcolemma that carries the impulse deep into the fiber'],
      sr: ['sarcoplasmic reticulum (SR)', 'stores calcium and releases it when the impulse arrives'],
      ca: ['calcium (Ca²⁺)', 'released by the SR; it binds troponin'],
      myofib: ['myofibril', 'strands of sarcomeres inside the muscle fiber']
    },
    layers: {
      epi: ['epimysium', 'the outer wrapper around the whole muscle (epi = on the outside)'],
      peri: ['perimysium', 'the wrapper around each fascicle (peri = around)'],
      fasc: ['fascicle', 'a bundle of muscle fibers'],
      endo: ['endomysium', 'the thin wrapper around each single muscle fiber (endo = within)'],
      fiber: ['muscle fiber', 'one muscle cell: long, striated, with many nuclei'],
      sarcolemma: ['sarcolemma', 'the cell membrane of a muscle fiber'],
      myofib: ['myofibril', 'strands inside a fiber, made of sarcomeres in a row'],
      nuc: ['nucleus', 'skeletal muscle fibers have many nuclei, pushed to the edge'],
      tendon: ['tendon', 'where the wrappers come together; attaches muscle to bone'],
      muscle: ['muscle', 'the whole organ, like the biceps brachii']
    },
    xb: {
      actin: ['actin', 'the thin filament; its beads have binding sites for myosin'],
      tropo: ['tropomyosin', 'a strand lying along actin that covers the binding sites at rest'],
      troponin: ['troponin', 'binds calcium and pulls tropomyosin off the binding sites'],
      ca: ['calcium (Ca²⁺)', 'binds to troponin, which uncovers actin'],
      head: ['cross-bridge head (myosin head)', 'grabs actin and pulls in a powerstroke'],
      myosin: ['myosin (thick filament)', 'the thick filament the heads stick out from'],
      atp: ['ATP', 'makes myosin let go, then is split to cock the head back']
    }
  };
  A.parts.body = {};
  AN.muscles.forEach(function (m) { A.parts.body[m.id] = [m.name, m.where + ': ' + m.does]; });

  function hot(p, inner) { return '<g class="hot" data-p="' + p + '">' + inner + '</g>'; }

  /* ---------- sarcomere (t = 0 relaxed … 1 contracted) ---------- */
  A.sarc = function (t, opts) {
    opts = opts || {};
    t = t || 0;
    var C = 320, L = 220 - 62 * t, MY = 150, AC = 150;
    var z1 = C - L, z2 = C + L;
    var s = '<svg class="dia sarc" viewBox="0 0 640 330" role="img" aria-label="Sarcomere diagram">';
    s += '<defs><clipPath id="sclip"><rect x="0" y="40" width="640" height="200"/></clipPath></defs>';
    s += '<rect x="0" y="40" width="640" height="200" rx="14" fill="#0f1126"/>';
    s += '<g clip-path="url(#sclip)">';
    var actY = [72, 132, 192], myoY = [102, 162];
    // actin: from each Z line, inward AC and outward AC (neighbors)
    var act = '';
    [z1, z2].forEach(function (z) {
      actY.forEach(function (y) {
        act += '<rect x="' + (z - AC) + '" y="' + (y - 3) + '" width="' + (2 * AC) + '" height="6" rx="3" fill="#4ab0f5"/>';
      });
    });
    // myosin: center + neighbors
    var myo = '';
    [C, z1 - L, z2 + L].forEach(function (cx) {
      myoY.forEach(function (y) {
        myo += '<rect x="' + (cx - MY) + '" y="' + (y - 9) + '" width="' + (2 * MY) + '" height="18" rx="8" fill="#f2668b"/>';
        for (var x = cx - MY + 12; x <= cx + MY - 12; x += 16) {
          if (Math.abs(x - cx) < 22) continue;
          var dir = x < cx ? -1 : 1;
          [-1, 1].forEach(function (up) {
            myo += '<line x1="' + x + '" y1="' + (y + up * 9) + '" x2="' + (x + dir * 7) + '" y2="' + (y + up * 19) + '" stroke="#f2668b" stroke-width="4" stroke-linecap="round"/>';
          });
        }
      });
    });
    s += hot('actin', act) + hot('myosin', myo);
    // Z lines (zigzag)
    var zz = '';
    [z1, z2].forEach(function (z) {
      var d = 'M' + z + ',48';
      for (var y = 48, k = 0; y < 232; y += 12, k++) d += ' L' + (z + (k % 2 ? -7 : 7)) + ',' + (y + 12);
      zz += '<path d="' + d + '" fill="none" stroke="#f5c537" stroke-width="5" stroke-linejoin="round"/>';
      zz += '<rect x="' + (z - 12) + '" y="44" width="24" height="192" fill="transparent"/>';
    });
    s += hot('z', zz);
    s += hot('m', '<line x1="' + C + '" y1="52" x2="' + C + '" y2="228" stroke="#a685f2" stroke-width="4" stroke-dasharray="6 5"/><rect x="' + (C - 9) + '" y="48" width="18" height="186" fill="transparent"/>');
    s += '</g>';
    // brackets
    function br(x1, x2, y, label, p, col, up) {
      if (x2 - x1 < 2) return hot(p, '<text x="' + x1 + '" y="' + (y + 18) + '" fill="' + col + '" font-size="15" font-weight="800" text-anchor="middle">' + label + ' (gone)</text>');
      var dy = up ? 8 : -8, ty = up ? y - 8 : y + 20;
      return hot(p, '<path d="M' + x1 + ',' + (y + dy) + ' L' + x1 + ',' + y + ' L' + x2 + ',' + y + ' L' + x2 + ',' + (y + dy) + '" fill="none" stroke="' + col + '" stroke-width="3"/>' +
        '<rect x="' + x1 + '" y="' + (y - 14) + '" width="' + (x2 - x1) + '" height="30" fill="transparent"/>' +
        (opts.labels === false ? '' : '<text x="' + ((x1 + x2) / 2) + '" y="' + ty + '" fill="' + col + '" font-size="15" font-weight="800" text-anchor="middle">' + label + '</text>'));
    }
    s += br(z1, z2, 30, 'sarcomere', 'sarc', '#eef0fa', true);
    s += br(C - MY, C + MY, 256, 'A band', 'a', '#f2668b');
    var hh = Math.max(0, L - AC);
    s += br(C - hh, C + hh, 290, 'H zone', 'h', '#c9b4ff');
    var ih = L - MY;
    s += br(z1 - ih, z1 + ih, 290, 'I band', 'i', '#7fc8ff');
    s += br(z2 - ih, z2 + ih, 290, 'I band', 'i', '#7fc8ff');
    if (opts.labels !== false) {
      s += '<text x="' + z1 + '" y="252" fill="#f5c537" font-size="13" font-weight="800" text-anchor="middle">Z</text>';
      s += '<text x="' + z2 + '" y="252" fill="#f5c537" font-size="13" font-weight="800" text-anchor="middle">Z</text>';
      s += '<text x="' + C + '" y="250" fill="#a685f2" font-size="13" font-weight="800" text-anchor="middle">M</text>';
    }
    s += '</svg>';
    return s;
  };

  /* ---------- neuromuscular junction ---------- */
  A.nmj = function (opts) {
    opts = opts || {};
    var s = '<svg class="dia" viewBox="0 0 640 430" role="img" aria-label="Neuromuscular junction diagram">';
    s += '<rect x="0" y="0" width="640" height="430" rx="14" fill="#0f1126"/>';
    // neuron
    s += hot('neuron', '<path d="M300,0 L340,0 L338,70 L302,70 Z" fill="#ffd36e"/><path d="M296,0 L344,0" stroke="#ffd36e" stroke-width="2"/>');
    // knob
    s += hot('knob', '<path d="M302,66 C250,74 232,104 236,140 L404,140 C408,104 390,74 338,66 Z" fill="#ffcf5a" stroke="#b8862a" stroke-width="3"/>');
    // vesicles with ACh
    var ves = '';
    [[275, 100], [305, 92], [338, 96], [366, 108], [290, 122], [322, 120], [352, 126]].forEach(function (v) {
      ves += '<circle cx="' + v[0] + '" cy="' + v[1] + '" r="11" fill="#fff4cf" stroke="#c48d1a" stroke-width="2"/>';
      ves += '<circle cx="' + (v[0] - 4) + '" cy="' + (v[1] - 2) + '" r="2.4" fill="#2bb673"/><circle cx="' + (v[0] + 3) + '" cy="' + (v[1] + 3) + '" r="2.4" fill="#2bb673"/><circle cx="' + (v[0] + 4) + '" cy="' + (v[1] - 4) + '" r="2.4" fill="#2bb673"/>';
    });
    // released ACh in cleft
    [[270, 150], [300, 154], [330, 149], [362, 153], [388, 150]].forEach(function (v) { ves += '<circle cx="' + v[0] + '" cy="' + v[1] + '" r="3" fill="#2bb673"/>'; });
    s += hot('ach', ves);
    s += hot('cleft', '<rect x="232" y="141" width="176" height="18" fill="rgba(166,133,242,.18)"/><path d="M232,141 L408,141 M232,159 L408,159" stroke="#a685f2" stroke-width="1.5" stroke-dasharray="4 4"/>');
    // muscle fiber body
    s += '<rect x="20" y="160" width="600" height="250" rx="10" fill="#5a1f2c"/>';
    // sarcolemma line
    s += hot('sarcolemma', '<path d="M20,162 L230,162 M410,162 L620,162" stroke="#ff8fa6" stroke-width="7"/><path d="M20,162 L20,410 M620,162 L620,410" stroke="#ff8fa6" stroke-width="5"/>');
    // motor end plate (folded)
    var d = 'M230,162';
    for (var x = 230; x < 410; x += 20) d += ' L' + (x + 5) + ',162 L' + (x + 5) + ',178 L' + (x + 15) + ',178 L' + (x + 15) + ',162 L' + (x + 20) + ',162';
    s += hot('endplate', '<path d="' + d + '" fill="none" stroke="#ff5c86" stroke-width="7" stroke-linejoin="round"/>' +
      '<rect x="228" y="158" width="184" height="26" fill="transparent"/>');
    // myofibrils (striped)
    var mf = '';
    [232, 300, 368].forEach(function (y) {
      mf += '<rect x="40" y="' + y + '" width="560" height="40" rx="18" fill="#b8445a"/>';
      for (var x = 52; x < 590; x += 34) mf += '<rect x="' + x + '" y="' + (y + 2) + '" width="12" height="36" fill="#7d2238"/>';
    });
    s += hot('myofib', mf);
    // T-tubules
    s += hot('ttub', '<path d="M120,162 L120,412 M500,162 L500,412" stroke="#ff8fa6" stroke-width="9"/><path d="M120,162 L120,412 M500,162 L500,412" stroke="#5a1f2c" stroke-width="3"/>');
    // SR (lacy sacs next to the T-tubules)
    var sr = '';
    [[78, 108], [132, 162], [458, 488], [512, 542]].forEach(function (r) {
      [218, 286, 354].forEach(function (y) {
        sr += '<rect x="' + r[0] + '" y="' + y + '" width="' + (r[1] - r[0]) + '" height="12" rx="6" fill="#7ad9ff" opacity=".85"/>';
        sr += '<rect x="' + r[0] + '" y="' + (y + 54) + '" width="' + (r[1] - r[0]) + '" height="12" rx="6" fill="#7ad9ff" opacity=".85"/>';
      });
    });
    s += hot('sr', sr);
    // calcium dots
    var ca = '';
    [[96, 238], [148, 244], [470, 238], [528, 246], [100, 306], [524, 312]].forEach(function (v) { ca += '<circle cx="' + v[0] + '" cy="' + v[1] + '" r="5" fill="#ffffff" stroke="#4ab0f5" stroke-width="2"/>'; });
    s += hot('ca', ca);
    if (opts.labels !== false) {
      var L = function (x, y, t, a) { return '<text x="' + x + '" y="' + y + '" fill="#eef0fa" font-size="14" font-weight="800" text-anchor="' + (a || 'start') + '" paint-order="stroke" stroke="#0f1126" stroke-width="4">' + t + '</text>'; };
      s += L(350, 30, 'motor neuron') + L(418, 100, 'synaptic knob') + L(418, 154, 'synaptic cleft') + L(420, 188, 'motor end plate') + L(30, 192, 'sarcolemma') +
        L(128, 425, 'T-tubule', 'middle') + L(560, 214, 'SR', 'middle') + L(320, 228, 'myofibril', 'middle');
    }
    s += '</svg>';
    return s;
  };

  /* ---------- layers: muscle → fascicle → fiber ---------- */
  A.layers = function (opts) {
    opts = opts || {};
    var s = '<svg class="dia" viewBox="0 0 660 330" role="img" aria-label="Muscle layers diagram">';
    s += '<rect x="0" y="0" width="660" height="330" rx="14" fill="#0f1126"/>';
    // panel 1: whole muscle cross-section
    s += hot('tendon', '<path d="M20,60 L60,90 L60,230 L20,260 Z" fill="#e9e2d0"/>');
    s += hot('muscle', '<path d="M60,80 C80,40 190,40 210,80 L210,240 C190,280 80,280 60,240 Z" fill="#8a2a3a"/>');
    var fas = '', peri = '';
    [[111, 102], [159, 102], [87, 158], [135, 158], [183, 158], [111, 214], [159, 214]].forEach(function (c) {
      fas += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="21" fill="#c24e62"/>';
      peri += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="22" fill="none" stroke="#ffe1a8" stroke-width="3"/>';
    });
    s += hot('fasc', fas) + hot('peri', peri);
    s += hot('epi', '<path d="M60,80 C80,40 190,40 210,80 L210,240 C190,280 80,280 60,240 Z" fill="none" stroke="#f5c537" stroke-width="7"/>');
    // zoom lines
    s += '<path d="M162,118 L268,58 M162,242 L268,282" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="5 5"/>';
    // panel 2: fascicle with fibers
    var fib = '', endo = '';
    var pts = [[338, 110], [378, 106], [300, 145], [340, 150], [380, 148], [418, 150], [302, 190], [342, 194], [382, 192], [420, 190], [336, 234], [376, 234]];
    pts.forEach(function (c) {
      fib += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="17" fill="#d0607a"/><circle cx="' + (c[0] + 9) + '" cy="' + (c[1] - 9) + '" r="3" fill="#3a1020"/>';
      endo += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="18.5" fill="none" stroke="#fff3d6" stroke-width="2"/>';
    });
    s += '<circle cx="360" cy="170" r="104" fill="#a63a50"/>';
    s += hot('fiber', fib) + hot('endo', endo);
    s += hot('peri', '<circle cx="360" cy="170" r="104" fill="none" stroke="#ffe1a8" stroke-width="7"/>');
    // zoom lines
    s += '<path d="M420,174 L500,92 M420,206 L500,268" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="5 5"/>';
    // panel 3: one fiber (cylinder) with myofibrils sticking out
    var mf = '';
    [112, 140, 168, 196, 224].forEach(function (y, k) {
      var len = 600 + (k % 2 ? 20 : 34);
      mf += '<rect x="520" y="' + y + '" width="' + (len - 520) + '" height="22" rx="10" fill="#e07a90"/>';
      for (var x = 590; x < len - 6; x += 14) mf += '<rect x="' + x + '" y="' + (y + 1) + '" width="5" height="20" fill="#8f2c45"/>';
    });
    s += hot('fiber', '<rect x="500" y="92" width="100" height="176" rx="10" fill="#d0607a"/>');
    var stripes = '';
    for (var x2 = 506; x2 < 598; x2 += 12) stripes += '<rect x="' + x2 + '" y="96" width="4" height="168" fill="#a8425a" opacity=".7"/>';
    s += '<g pointer-events="none">' + stripes + '</g>';
    s += hot('myofib', mf);
    s += hot('nuc', '<ellipse cx="530" cy="98" rx="10" ry="4" fill="#3a1020"/><ellipse cx="572" cy="262" rx="10" ry="4" fill="#3a1020"/><ellipse cx="552" cy="98" rx="8" ry="4" fill="#3a1020"/>');
    s += hot('sarcolemma', '<rect x="500" y="92" width="100" height="176" rx="10" fill="none" stroke="#ff8fa6" stroke-width="5"/>');
    if (opts.labels !== false) {
      var L = function (x, y, t) { return '<text x="' + x + '" y="' + y + '" fill="#eef0fa" font-size="15" font-weight="800" text-anchor="middle">' + t + '</text>'; };
      s += L(135, 30, 'Muscle') + L(360, 30, 'Fascicle') + L(560, 30, 'Muscle fiber') + L(135, 310, '(cut across)') + L(360, 310, '(cut across)') + L(560, 310, '(one cell)');
    }
    s += '</svg>';
    return s;
  };

  /* ---------- crossbridge close-up ---------- */
  A.xb = function (opts) {
    opts = opts || {};
    var s = '<svg class="dia" viewBox="0 0 640 300" role="img" aria-label="Actin, tropomyosin, troponin and myosin close-up">';
    s += '<rect x="0" y="0" width="640" height="300" rx="14" fill="#0f1126"/>';
    var act = '';
    for (var x = 30; x < 620; x += 26) {
      act += '<circle cx="' + x + '" cy="80" r="14" fill="#4ab0f5"/><circle cx="' + (x + 13) + '" cy="96" r="14" fill="#2f8fd6"/>';
    }
    s += hot('actin', act);
    // tropomyosin: covered on left half, pulled aside on right half
    s += hot('tropo', '<path d="M20,84 C120,72 220,96 320,84" stroke="#a685f2" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M320,84 C360,48 520,50 620,46" stroke="#a685f2" stroke-width="9" fill="none" stroke-linecap="round"/>');
    s += hot('troponin', '<ellipse cx="170" cy="82" rx="16" ry="12" fill="#3ecf8e"/><ellipse cx="460" cy="50" rx="16" ry="12" fill="#3ecf8e"/>');
    s += hot('ca', '<circle cx="474" cy="38" r="7" fill="#fff" stroke="#4ab0f5" stroke-width="3"/>' + (opts.labels !== false ? '<text x="486" y="43" fill="#fff" font-size="13" font-weight="800">Ca²⁺</text>' : '') + '');
    // myosin
    s += hot('myosin', '<rect x="60" y="210" width="540" height="30" rx="14" fill="#f2668b"/>');
    var heads = '';
    // left heads: blocked (not attached)
    [120, 220].forEach(function (x) { heads += '<path d="M' + x + ',210 L' + (x - 10) + ',160" stroke="#f2668b" stroke-width="9" stroke-linecap="round"/><ellipse cx="' + (x - 14) + '" cy="150" rx="16" ry="11" fill="#ff8fa6"/>'; });
    // right heads: attached to actin
    [400, 520].forEach(function (x) { heads += '<path d="M' + x + ',210 L' + (x - 22) + ',128" stroke="#f2668b" stroke-width="9" stroke-linecap="round"/><ellipse cx="' + (x - 24) + '" cy="116" rx="16" ry="11" fill="#ff8fa6"/>'; });
    s += hot('head', heads);
    s += hot('atp', '<rect x="80" y="122" width="44" height="22" rx="11" fill="#f5c537"/>' + (opts.labels !== false ? '<text x="102" y="138" fill="#2a1f00" font-size="13" font-weight="900" text-anchor="middle">ATP</text>' : '') + '');
    if (opts.labels !== false) {
      var L = function (x, y, t, c) { return '<text x="' + x + '" y="' + y + '" fill="' + (c || '#eef0fa') + '" font-size="14" font-weight="800" text-anchor="middle">' + t + '</text>'; };
      s += L(160, 20, 'At rest: tropomyosin covers actin', '#c9b4ff') + L(470, 20, 'Calcium on troponin: actin uncovered', '#b6f5d6') + L(320, 280, 'myosin with heads (crossbridges)', '#ffc3d0');
      s += '<line x1="320" y1="40" x2="320" y2="200" stroke="#353a62" stroke-width="2" stroke-dasharray="5 5"/>';
    }
    s += '</svg>';
    return s;
  };

  /* ---------- body (front / back / deep front) ----------
     The pictures are Colleen's (img/body-*.jpg, 1200 x 2520 = 4 x the viewBox).
     The paths are invisible tap spots traced over the left half of each picture and mirrored. */
  var FRONT = [
    ['frontalis', 'M150,6 C138,6 128,12 125,22 L126,35 C134,33 142,33 150,34 Z'],
    ['temporalis', 'M123,22 C120,30 120,40 122,46 L127,44 C126,36 126,28 128,22 Z'],
    ['orboc', 'M137.5,31 C144,31 148,35 148,39 C148,43 144,46 137.5,46 C131,46 127,43 127,39 C127,35 131,31 137.5,31 Z'],
    ['zygo', 'M129,46 L133,45 L142,58 L139,60 Z'],
    ['masseter', 'M127,50 C126,57 128,63 133,67 L137,66 C135,60 133,55 131,49 Z'],
    ['bucc', 'M136,58 L139,61 C139,64 138,66 137,67 L134,63 Z'],
    ['platysma', 'M131,67 L136,69 C134,82 131,92 127,103 L117,103 C123,92 128,80 131,67 Z'],
    ['scm', 'M132,64 L137,65 L148,108 L142,110 Z'],
    ['trap', 'M126,86 C118,94 106,99 92,103 L100,107 C112,106 122,104 131,102 Z'],
    ['delt', 'M99,108 C84,103 69,111 65,128 C63,140 65,150 70,158 C79,153 88,146 94,138 L100,120 Z'],
    ['pec', 'M148,114 L101,110 C96,118 94,130 96,144 C104,156 120,164 148,166 Z'],
    ['serratus', 'M98,160 L112,167 L110,177 L114,186 L108,196 L99,190 Z'],
    ['biceps', 'M80,150 C70,162 66,180 68,200 L76,208 C84,196 88,176 88,156 Z'],
    ['brachialis', 'M64,170 C60,182 60,196 62,206 L68,204 C67,192 67,180 68,168 Z'],
    ['brachiorad', 'M51,213 C45,236 39,258 33,287 L39,287 C44,262 51,240 60,215 Z'],
    ['fcr', 'M60,215 C51,240 44,262 39,287 L44,287 C49,264 57,242 67,217 Z'],
    ['palmaris', 'M67,217 C57,242 49,264 44,287 L48,287 C53,266 62,244 73,219 Z'],
    ['fcu', 'M73,219 C62,244 53,266 48,287 L54,287 C60,268 70,246 81,221 Z'],
    ['rectab', 'M127,164 L149,164 L149,292 L142,292 C134,280 128,240 127,164 Z'],
    ['extobl', 'M113,170 L126,166 C125,200 126,236 130,266 L104,256 C100,232 100,210 104,196 L112,190 Z'],
    ['vastlat', 'M90,300 C86,330 88,360 96,385 L104,380 C100,352 100,326 103,298 Z'],
    ['rectfem', 'M106,290 C102,320 104,355 110,382 L116,382 C122,355 124,322 120,292 Z'],
    ['vastmed', 'M116,350 C126,358 134,374 134,390 L122,394 C118,382 116,366 116,350 Z'],
    ['sartorius', 'M104,272 L110,270 C122,310 134,350 142,392 L136,394 C128,354 116,312 104,272 Z'],
    ['addlong', 'M130,286 L146,294 L145,306 C140,318 136,330 132,340 C129,322 128,302 130,286 Z'],
    ['peroneus', 'M89.5,430 C86,460 87,500 91,535 L96,535 C94,500 94,465 95.5,430 Z'],
    ['tibant', 'M95,428 C94,465 96,505 101,540 L106,540 C106,505 105,465 105,430 Z'],
    ['gastroc', 'M112,420 C124,425 130,445 129,470 L114,476 Z'],
    ['soleus', 'M114,478 L128,474 C127,495 122,512 115,524 Z']
  ];
  var BACK = [
    ['occipitalis', 'M150,30 C140,30 132,32 127,36 C128,44 134,48 150,48 Z'],
    ['trap', 'M150,52 C146,70 138,88 100,104 L108,112 C120,116 132,130 140,160 L150,240 Z'],
    ['delt', 'M100,106 C84,103 67,111 63,128 C61,140 64,150 70,158 C79,153 88,146 94,138 L102,118 Z'],
    ['lat', 'M100,160 C116,170 132,200 144,236 L138,250 C124,252 110,250 100,246 C98,220 98,190 100,160 Z'],
    ['triceps', 'M66,150 C62,170 62,190 66,210 L82,208 C88,190 90,170 88,152 Z'],
    ['ecrl', 'M45,213 C40,238 35,262 30,287 L38,287 C43,262 49,238 56,214 Z'],
    ['extdig', 'M56,214 C49,238 43,262 38,287 L46,287 C52,262 59,238 67,216 Z'],
    ['ecu', 'M67,216 C59,238 52,262 46,287 L54,287 C61,262 70,240 79,218 Z'],
    ['glutmed', 'M100,258 C112,248 130,248 142,256 L138,268 C124,266 112,270 102,280 Z'],
    ['glutmax', 'M100,282 C112,272 128,270 148,276 L148,330 C134,340 114,340 98,330 C96,312 96,296 100,282 Z'],
    ['bicfem', 'M96,342 C94,370 96,396 102,418 L110,416 C108,392 106,366 106,342 Z'],
    ['semit', 'M108,342 C110,370 114,396 118,418 L126,416 C124,392 122,366 120,342 Z'],
    ['semim', 'M122,342 C126,370 132,396 136,416 L142,412 C140,390 136,366 132,344 Z'],
    ['gastroc', 'M92,432 C88,452 90,476 100,492 L112,490 L112,432 Z M114,432 L114,490 L126,492 C134,476 136,452 132,432 Z'],
    ['soleus', 'M94,490 C96,506 100,518 106,524 L110,508 Z M116,508 L120,524 C126,518 130,506 132,490 Z']
  ];
  var DEEP = [
    ['pecmin', 'M101,121 L108,121 L134,140 L133,158 L113,165 Z'],
    ['transab', 'M100,218 L126,214 L127,252 L104,246 C100,238 99,228 100,218 Z'],
    ['vastint', 'M101,305 C98,330 100,360 106,385 L124,385 C128,360 128,330 124,305 Z']
  ];
  var BODYPIC = { f: ['img/body-front.jpg', 'Front'], b: ['img/body-back.jpg', 'Back'], d: ['img/body-front-deep.jpg', 'Deep front'] };
  A.body = function (view, opts) {
    if (!BODYPIC[view]) view = 'f';
    var list = view === 'b' ? BACK : view === 'd' ? DEEP : FRONT;
    var s = '<svg class="dia body" viewBox="0 0 300 630" role="img" aria-label="' + BODYPIC[view][1] + ' view of the body\'s muscles">';
    s += '<image href="' + BODYPIC[view][0] + '" x="0" y="0" width="300" height="630"/>';
    var byId = {};
    list.forEach(function (m) { byId[m[0]] = (byId[m[0]] || '') + '<path d="' + m[1] + '"/><path d="' + m[1] + '" transform="translate(300,0) scale(-1,1)"/>'; });
    Object.keys(byId).forEach(function (id) { s += '<g class="hot mus" data-p="' + id + '">' + byId[id] + '</g>'; });
    if (view === 'f') s += '<g class="hot mus" data-p="orbor"><ellipse cx="150" cy="61" rx="11" ry="6.5"/></g>';
    return s + '</svg>';
  };
})();

/* ---------- movement words: small looping SVG animations ---------- */
(function () {
  var A = AN.art;
  var SK = '#e8b79e', SKD = '#9c6a52', MV = '#ffd23f', MVD = '#8a6a00';
  function rot(vals, cx, cy) {
    return '<animateTransform attributeName="transform" type="rotate" values="' + vals.map(function (v) { return v + ' ' + cx + ' ' + cy; }).join(';') + '" keyTimes="0;.2;.7;1" dur="2.8s" repeatCount="indefinite"/>';
  }
  function limb(x1, y1, x2, y2, w, c, d) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + d + '" stroke-width="' + (w + 4) + '" stroke-linecap="round"/><line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }
  function ghost(x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#a4aaca" stroke-width="3" stroke-dasharray="5 5" stroke-linecap="round"/>'; }
  function txt(x, y, t) { return '<text x="' + x + '" y="' + y + '" fill="#a4aaca" font-size="12" font-weight="700" text-anchor="middle">' + t + '</text>'; }
  function torso() { return '<circle cx="100" cy="24" r="16" fill="' + SK + '" stroke="' + SKD + '" stroke-width="2"/><rect x="78" y="42" width="44" height="80" rx="14" fill="' + SK + '" stroke="' + SKD + '" stroke-width="2"/>' + limb(88, 122, 86, 190, 14, SK, SKD) + limb(112, 122, 114, 190, 14, SK, SKD); }
  function midline() { return '<line x1="100" y1="2" x2="100" y2="198" stroke="#4ab0f5" stroke-width="1.5" stroke-dasharray="3 5"/>' + '<line x1="8" y1="190" x2="22" y2="190" stroke="#4ab0f5" stroke-width="2" stroke-dasharray="3 3"/>' + txt(44, 194, 'midline'); }
  var B = {};
  B.flex = function (rev) {
    var v = rev ? [-130, -130, 0, 0] : [0, 0, -130, -130];
    return ghost(100, 100, rev ? 154 : 100, rev ? 55 : 170) + limb(100, 26, 100, 100, 16, SK, SKD) + '<g>' + rot(v, 100, 100) + limb(100, 100, 100, 168, 14, MV, MVD) + '<circle cx="100" cy="178" r="10" fill="' + MV + '" stroke="' + MVD + '" stroke-width="2"/></g><circle cx="100" cy="100" r="6" fill="#fff"/>' + txt(138, 192, 'side view, elbow');
  };
  B.abd = function (rev) {
    var v = rev ? [-90, -90, 0, 0] : [0, 0, -90, -90];
    return midline() + torso() + limb(84, 50, 70, 120, 11, SK, SKD) + ghost(122, 50, rev ? 190 : 124, rev ? 50 : 118) + '<g>' + rot(v, 122, 50) + limb(122, 50, 124, 118, 11, MV, MVD) + '</g>' + txt(160, 16, 'front view');
  };
  B.dorsi = function (ang) {
    return limb(100, 14, 100, 126, 18, SK, SKD) + ghost(100, 132, 160, 136) + '<g>' + rot([0, 0, ang, ang], 100, 132) + '<path d="M88,124 L104,124 C130,126 158,128 166,136 L166,144 L88,144 Z" fill="' + MV + '" stroke="' + MVD + '" stroke-width="2"/></g><circle cx="100" cy="132" r="5" fill="#fff"/>' + txt(138, 176, 'toes point right') + txt(138, 192, 'side view, ankle');
  };
  B.rotation = function () {
    return '<circle cx="100" cy="96" r="52" fill="' + SK + '" stroke="' + SKD + '" stroke-width="2"/><g><animateTransform attributeName="transform" type="translate" values="0 0;-20 0;0 0;20 0;0 0" dur="2.4s" repeatCount="indefinite"/>' +
      '<circle cx="82" cy="86" r="6" fill="#333"/><circle cx="118" cy="86" r="6" fill="#333"/><path d="M100,92 L95,108 L104,108" fill="none" stroke="' + SKD + '" stroke-width="3"/><path d="M86,122 Q100,130 114,122" fill="none" stroke="#7a2a3a" stroke-width="3"/></g>' +
      '<path d="M60,30 Q100,10 140,30" fill="none" stroke="' + MV + '" stroke-width="4" marker-end="url(#ah)" marker-start="url(#ah2)"/>' + txt(100, 186, 'head turns on its long axis');
  };
  B.circ = function () {
    var pts = [], i;
    for (i = 0; i <= 24; i++) { var t = i / 24 * Math.PI * 2; pts.push([Math.round(160 + 26 * Math.cos(t)), Math.round(112 + 26 * Math.sin(t))]); }
    var xs = pts.map(function (p) { return p[0]; }).join(';'), ys = pts.map(function (p) { return p[1]; }).join(';');
    return torso() + limb(84, 50, 70, 120, 11, SK, SKD) + '<ellipse cx="160" cy="112" rx="26" ry="26" fill="none" stroke="#a4aaca" stroke-width="2" stroke-dasharray="4 5"/>' +
      '<line x1="122" y1="50" x2="186" y2="112" stroke="' + MVD + '" stroke-width="15" stroke-linecap="round"><animate attributeName="x2" values="' + xs + '" dur="2.4s" repeatCount="indefinite"/><animate attributeName="y2" values="' + ys + '" dur="2.4s" repeatCount="indefinite"/></line>' +
      '<line x1="122" y1="50" x2="186" y2="112" stroke="' + MV + '" stroke-width="11" stroke-linecap="round"><animate attributeName="x2" values="' + xs + '" dur="2.4s" repeatCount="indefinite"/><animate attributeName="y2" values="' + ys + '" dur="2.4s" repeatCount="indefinite"/></line>' + txt(150, 16, 'arm circles');
  };
  function hand(palm) {
    var c = palm ? '#f6d2bd' : '#d9a083';
    var s = '<rect x="76" y="40" width="48" height="64" rx="12" fill="' + c + '" stroke="' + SKD + '" stroke-width="2"/>';
    [80, 92, 104, 116].forEach(function (x) { s += '<rect x="' + (x - 4) + '" y="10" width="10" height="38" rx="5" fill="' + c + '" stroke="' + SKD + '" stroke-width="2"/>'; });
    var tx = palm ? 62 : 128;
    s += '<rect x="' + (tx - 4) + '" y="56" width="12" height="32" rx="6" fill="' + c + '" stroke="' + SKD + '" stroke-width="2" transform="rotate(' + (palm ? -25 : 25) + ' ' + (tx + 2) + ' 80)"/>';
    s += palm ? '<path d="M84,70 Q100,78 116,68 M86,86 Q100,92 112,84" stroke="#b97d62" stroke-width="2" fill="none"/>' : '<path d="M80,48 L82,52 M92,48 L94,52 M104,48 L106,52 M116,48 L118,52" stroke="#9c6a52" stroke-width="3"/>';
    s += txt(42, 150, palm ? 'palm' : 'back of');  s += txt(42, 164, palm ? 'side' : 'hand');
    return s;
  }
  B.sup = function (toPalm) {
    var first = toPalm ? hand(false) : hand(true), second = toPalm ? hand(true) : hand(false);
    return '<rect x="84" y="104" width="32" height="86" rx="10" fill="' + SK + '" stroke="' + SKD + '" stroke-width="2"/>' +
      '<g transform="translate(100 0)"><g><animateTransform attributeName="transform" type="scale" values="1 1;1 1;0.05 1;1 1;1 1" keyTimes="0;.3;.5;.7;1" dur="2.8s" repeatCount="indefinite"/><g transform="translate(-100 0)">' +
      '<g><animate attributeName="opacity" values="1;0" keyTimes="0;.5" calcMode="discrete" dur="2.8s" repeatCount="indefinite"/>' + first + '</g>' +
      '<g opacity="0"><animate attributeName="opacity" values="0;1" keyTimes="0;.5" calcMode="discrete" dur="2.8s" repeatCount="indefinite"/>' + second + '</g></g></g></g>' +
      txt(100, 160, '') + txt(150, 186, 'forearm turns');
  };
  B.elev = function (rev) {
    var v = rev ? '-16;-16;0;0' : '0;0;-16;-16';
    return '<circle cx="100" cy="30" r="16" fill="' + SK + '" stroke="' + SKD + '" stroke-width="2"/><rect x="78" y="62" width="44" height="80" rx="14" fill="' + SK + '" stroke="' + SKD + '" stroke-width="2"/>' +
      '<g><animateTransform attributeName="transform" type="translate" values="' + v.split(';').map(function (y) { return '0 ' + y; }).join(';') + '" keyTimes="0;.2;.7;1" dur="2.8s" repeatCount="indefinite"/>' +
      '<path d="M60,66 Q100,52 140,66" stroke="' + MVD + '" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M60,66 Q100,52 140,66" stroke="' + MV + '" stroke-width="12" fill="none" stroke-linecap="round"/>' + limb(60, 68, 56, 140, 11, MV, MVD) + limb(140, 68, 144, 140, 11, MV, MVD) + '</g>' +
      ghost(60, 66, 140, 66) + txt(100, 186, 'shoulders');
  };
  B.inv = function (ang) {
    return '<line x1="36" y1="10" x2="36" y2="190" stroke="#4ab0f5" stroke-width="1.5" stroke-dasharray="3 5"/>' + txt(36, 198, 'midline') +
      limb(110, 14, 110, 120, 20, SK, SKD) + ghost(70, 146, 150, 146) + '<g>' + rot([0, 0, ang, ang], 110, 132) + '<path d="M74,128 L146,128 Q154,140 146,152 L74,152 Q66,140 74,128 Z" fill="' + MV + '" stroke="' + MVD + '" stroke-width="2"/>' + txt(110, 166, 'sole') + '</g>' + txt(165, 182, 'back view,') + txt(165, 196, 'right foot');
  };
  var MAP = { 'flexion': function () { return B.flex(false); }, 'extension': function () { return B.flex(true); }, 'abduction': function () { return B.abd(false); }, 'adduction': function () { return B.abd(true); },
    'dorsiflexion': function () { return B.dorsi(-28); }, 'plantar flexion': function () { return B.dorsi(38); }, 'rotation': B.rotation, 'circumduction': B.circ,
    'supination': function () { return B.sup(true); }, 'pronation': function () { return B.sup(false); }, 'elevation': function () { return B.elev(false); }, 'depression': function () { return B.elev(true); },
    'inversion': function () { return B.inv(24); }, 'eversion': function () { return B.inv(-24); } };
  A.move = function (name) {
    return '<svg class="dia move" viewBox="0 0 200 200" role="img" aria-label="' + name + ' animation"><defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="' + MV + '"/></marker><marker id="ah2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="' + MV + '"/></marker></defs>' +
      '<rect width="200" height="200" rx="14" fill="#0f1126"/>' + MAP[name]() + '</svg>';
  };
})();

/* ---------- myogram (twitch, summation, tetanus) ---------- */
(function () {
  var A = AN.art;
  var MODES = {
    below: { stim: [50], weak: true },
    single: { stim: [50] },
    summation: { stim: [50, 88] },
    incomplete: { stim: (function () { var a = []; for (var t = 50; t <= 260; t += 42) a.push(t); return a; })() },
    complete: { stim: (function () { var a = []; for (var t = 50; t <= 260; t += 7) a.push(t); return a; })() }
  };
  A.myoModes = MODES;
  function tw(dt) {
    var L = 10, C = 25, Rl = 50;
    if (dt < L) return 0; var u = dt - L;
    if (u < C) return Math.sin(Math.PI / 2 * u / C);
    if (u < C + Rl) return Math.cos(Math.PI / 2 * (u - C) / Rl);
    return 0;
  }
  A.myo = function (mode, units, labels) {
    var m = MODES[mode] || MODES.single; units = units || 4;
    var amp = 0.4 + 0.2 * units, X0 = 50, X1 = 580, Y0 = 220, PX = (X1 - X0) / 340, PY = 56;
    var pts = [];
    for (var t = 0; t <= 340; t += 1) {
      var s = 0;
      if (!m.weak) m.stim.forEach(function (st) { if (t >= st) s += tw(t - st); });
      var y = 3 * (1 - Math.exp(-s / 3)) * amp;
      pts.push((X0 + t * PX).toFixed(1) + ',' + (Y0 - y * PY).toFixed(1));
    }
    var svg = '<svg class="dia myo" viewBox="0 0 600 270" role="img" aria-label="myogram: ' + mode + '"><rect width="600" height="270" rx="14" fill="#0f1126"/>' +
      '<line x1="' + X0 + '" y1="' + Y0 + '" x2="' + X1 + '" y2="' + Y0 + '" stroke="#a4aaca" stroke-width="2"/><line x1="' + X0 + '" y1="' + Y0 + '" x2="' + X0 + '" y2="20" stroke="#a4aaca" stroke-width="2"/>' +
      '<text x="315" y="262" fill="#a4aaca" font-size="13" text-anchor="middle">time →</text><text x="20" y="120" fill="#a4aaca" font-size="13" text-anchor="middle" transform="rotate(-90 20 120)">force (tension) →</text>';
    m.stim.forEach(function (st) { var x = X0 + st * PX; svg += '<path d="M' + x + ',' + (Y0 + 4) + ' l-5,14 h10 z" fill="' + (m.weak ? '#a4aaca' : '#ffd23f') + '"/>'; });
    svg += '<text x="' + (X0 + m.stim[0] * PX - 6) + '" y="' + (Y0 + 30) + '" fill="#ffd23f" font-size="11" text-anchor="start">' + (m.weak ? 'weak stimulus (below threshold)' : (m.stim.length > 1 ? '▲ = stimuli' : '▲ = stimulus')) + '</text>';
    svg += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#f2668b" stroke-width="3.5" stroke-linejoin="round"/>';
    if (labels && mode === 'single') {
      var xs = X0 + 50 * PX, xl = X0 + 60 * PX, xp = X0 + 85 * PX, xe = X0 + 135 * PX, yt = Y0 - 3 * (1 - Math.exp(-1 / 3)) * amp * PY;
      function br(a, b, y, t, c, an) { return '<path d="M' + a + ',' + (y + 6) + ' v-6 H' + b + ' v6" fill="none" stroke="' + c + '" stroke-width="2"/><text x="' + (an === 'end' ? b - 4 : a + 4) + '" y="' + (y - 6) + '" fill="' + c + '" font-size="12" font-weight="700" text-anchor="' + an + '">' + t + '</text>'; }
      svg += '<path d="M' + xs + ',' + (Y0 - 22) + ' v-6 M' + xs + ',' + (Y0 - 25) + ' H' + xl + ' M' + xl + ',' + (Y0 - 22) + ' v-6" stroke="#4ab0f5" stroke-width="2"/><text x="' + (xs - 6) + '" y="' + (Y0 - 21) + '" fill="#4ab0f5" font-size="12" font-weight="700" text-anchor="end">latent period →</text>';
      svg += br(xl, xp - 2, yt - 18, 'contraction', '#3ecf8e', 'end') + br(xp + 2, xe, yt - 18, 'relaxation', '#a685f2', 'start');
    }
    if (mode === 'complete') svg += '<text x="' + (X0 + 190 * PX) + '" y="' + (Y0 - 3 * 0.92 * amp * PY - 10) + '" fill="#ffd23f" font-size="12" font-weight="700" text-anchor="middle">smooth plateau: no relaxing</text>';
    return svg + '</svg>';
  };
})();

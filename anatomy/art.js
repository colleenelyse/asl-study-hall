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

  /* ---------- body (front / back) ---------- */
  var SIL = 'M150,8 C132,8 118,22 118,46 C118,62 122,74 130,82 L131,96 C116,100 100,100 88,106 C74,112 64,124 62,142 L58,200 C56,232 54,252 52,272 L46,340 C44,352 42,362 42,374 C40,388 44,400 52,404 C58,406 63,398 63,388 L65,372 L73,350 C78,320 84,290 88,262 L94,214 C97,202 101,192 105,188 L108,232 C108,262 103,290 99,310 L93,360 C90,400 94,430 98,460 C100,480 98,502 100,522 C102,552 106,576 108,590 C102,600 96,612 102,622 L138,622 C140,612 136,600 134,590 C137,560 140,530 140,502 C141,482 140,470 142,460 C146,420 149,372 150,330 Z';
  var FRONT = [
    ['temporalis', 'M121,28 C115,36 114,50 117,60 L124,54 C122,46 122,36 125,28 Z'],
    ['frontalis', 'M150,15 C134,15 123,24 121,40 C130,37 140,36 150,37 Z'],
    ['orboc', 'M138,43 C147,43 149,49 149,51 C149,56 145,58 138,58 C131,58 127,55 127,51 C127,47 131,43 138,43 Z'],
    ['zygo', 'M125,56 L130,54 L144,69 L140,72 Z'],
    ['masseter', 'M121,60 C119,68 121,76 127,81 L132,80 C130,72 129,64 128,58 Z'],
    ['bucc', 'M131,70 C135,69 138,72 138,76 L134,81 C132,79 130,74 131,70 Z'],
    ['platysma', 'M131,84 L137,85 C134,95 126,103 112,110 L104,109 C118,102 126,94 131,84 Z'],
    ['scm', 'M127,74 L133,71 L149,104 L142,107 Z'],
    ['trap', 'M134,88 C126,96 112,100 97,104 L103,109 C116,107 128,103 141,99 Z'],
    ['pec', 'M149,108 L104,110 C99,120 96,134 94,148 C110,162 130,166 149,164 Z'],
    ['delt', 'M98,104 C82,104 68,114 65,132 L69,164 C76,158 84,150 88,140 L101,114 Z'],
    ['serratus', 'M97,152 L105,160 L99,166 L107,174 L101,180 L108,188 L104,192 C100,180 96,166 97,152 Z'],
    ['brachialis', 'M62,196 C60,214 62,232 68,248 L77,246 C73,232 73,214 75,196 Z'],
    ['biceps', 'M84,156 C74,174 72,212 78,244 L92,242 C96,214 96,178 92,158 Z'],
    ['brachiorad', 'M60,250 C53,276 49,304 49,330 L56,332 C57,304 61,278 68,253 Z'],
    ['fcr', 'M68,258 C62,284 58,312 57,338 L62,340 C64,312 68,286 74,260 Z'],
    ['palmaris', 'M75,260 C70,286 66,312 64,340 L68,341 C71,314 74,288 79,262 Z'],
    ['fcu', 'M80,262 C76,288 72,314 70,342 L74,342 C78,316 82,292 86,266 Z'],
    ['extobl', 'M113,172 L130,170 C128,210 130,250 134,290 L121,294 C113,272 110,244 110,210 Z'],
    ['rectab', 'M132,168 L149,168 L149,292 L136,290 C132,250 130,206 132,168 Z'],
    ['vastlat', 'M98,330 C92,370 94,420 104,456 L114,452 C106,420 102,370 104,326 Z'],
    ['rectfem', 'M108,326 C104,370 108,416 118,448 L128,446 C128,408 124,366 116,330 Z'],
    ['addlong', 'M134,312 L148,318 L148,332 C142,350 138,362 133,372 C129,352 129,330 134,312 Z'],
    ['vastmed', 'M130,400 C138,412 142,436 136,458 L126,456 C126,440 126,420 130,400 Z'],
    ['sartorius', 'M100,306 L110,302 C122,352 136,410 144,456 L136,460 C126,412 112,356 100,306 Z'],
    ['peroneus', 'M102,494 C100,520 101,548 106,572 L110,570 C107,548 106,520 108,494 Z'],
    ['tibant', 'M112,492 C108,520 110,556 117,584 L123,584 C121,556 121,522 122,492 Z'],
    ['gastroc', 'M128,486 C140,496 142,524 136,548 L130,540 C130,520 128,500 128,486 Z'],
    ['soleus', 'M132,550 L137,552 C137,566 135,576 133,586 L128,584 Z']
  ];
  var BACK = [
    ['delt', 'M98,104 C82,104 68,114 65,132 L69,164 C76,158 84,150 88,140 L101,114 Z'],
    ['lat', 'M104,184 C116,178 132,172 146,190 L150,234 L150,282 C140,286 124,286 112,280 C110,250 108,220 104,184 Z'],
    ['trap', 'M150,60 C146,74 138,90 98,104 L104,110 C122,112 136,124 144,150 L150,232 Z'],
    ['triceps', 'M66,142 C62,172 64,210 72,246 L88,244 C92,216 92,182 88,150 C80,148 72,146 66,142 Z'],
    ['ecrl', 'M62,256 C56,286 54,316 56,340 L61,341 C62,314 64,286 68,257 Z'],
    ['extdig', 'M69,257 C65,286 63,314 62,341 L67,342 C69,314 72,288 76,257 Z'],
    ['ecu', 'M77,257 C74,288 71,316 68,342 L72,344 C76,316 80,286 84,258 Z'],
    ['occipitalis', 'M150,46 C138,46 126,50 121,60 C130,68 140,70 150,70 Z'],
    ['glutmed', 'M106,284 C120,280 138,282 149,288 L149,300 C134,300 118,304 104,312 C102,300 102,292 106,284 Z'],
    ['glutmax', 'M102,310 C118,302 136,300 149,302 L149,352 C134,360 116,358 100,348 C98,334 98,320 102,310 Z'],
    ['bicfem', 'M100,358 C98,392 100,428 108,458 L118,456 C116,424 114,390 114,360 Z'],
    ['semit', 'M118,362 C118,396 122,430 128,458 L135,456 C135,424 133,392 131,362 Z'],
    ['semim', 'M134,364 C139,396 143,426 145,452 L138,456 C138,424 136,392 134,364 Z'],
    ['gastroc', 'M104,476 C98,500 102,530 114,548 L120,546 L121,480 Z M124,480 L125,546 L131,548 C141,530 143,500 137,476 Z'],
    ['soleus', 'M104,540 C104,556 108,568 116,574 L118,560 Z M127,560 L129,574 C135,568 139,556 139,540 Z']
  ];

  A.body = function (view, opts) {
    opts = opts || {};
    var list = view === 'b' ? BACK : FRONT;
    var s = '<svg class="dia body" viewBox="0 0 300 630" role="img" aria-label="' + (view === 'b' ? 'Back' : 'Front') + ' view of the body\'s muscles">';
    s += '<path d="' + SIL + '" fill="#e8b79e" stroke="#9c6a52" stroke-width="2"/>';
    s += '<path d="' + SIL + '" fill="#e8b79e" stroke="#9c6a52" stroke-width="2" transform="translate(300,0) scale(-1,1)"/>';
    var byId = {};
    list.forEach(function (m) { byId[m[0]] = (byId[m[0]] || '') + '<path d="' + m[1] + '"/><path d="' + m[1] + '" transform="translate(300,0) scale(-1,1)"/>'; });
    Object.keys(byId).forEach(function (id) { s += '<g class="hot mus" data-p="' + id + '">' + byId[id] + '</g>'; });
    if (view !== 'b') {
      s += '<g class="hot mus" data-p="orbor"><ellipse cx="150" cy="73" rx="13" ry="6.5"/></g>';
      s += '<g pointer-events="none"><ellipse cx="138" cy="51" rx="6" ry="3.2" fill="#fff"/><ellipse cx="162" cy="51" rx="6" ry="3.2" fill="#fff"/><circle cx="138" cy="51" r="2.2" fill="#333"/><circle cx="162" cy="51" r="2.2" fill="#333"/>' +
        '<path d="M141,73 Q150,77 159,73" stroke="#5a1f2c" stroke-width="1.6" fill="none"/>' +
        '<path d="M132,196 L149,196 M132,222 L149,222 M133,250 L149,250 M151,196 L168,196 M151,222 L168,222 M151,250 L167,250" stroke="#6b1e2b" stroke-width="2"/>' +
        '<line x1="150" y1="168" x2="150" y2="292" stroke="#6b1e2b" stroke-width="2.5"/>' +
        '<circle cx="121" cy="468" r="8" fill="#e8d6c0" stroke="#9c6a52"/><circle cx="179" cy="468" r="8" fill="#e8d6c0" stroke="#9c6a52"/></g>';
    } else {
      s += '<g pointer-events="none"><path d="M150,60 L150,300" stroke="#6b1e2b" stroke-width="2"/><ellipse cx="150" cy="28" rx="30" ry="20" fill="#5b3a2a" opacity=".55"/></g>';
    }
    s += '</svg>';
    return s;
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

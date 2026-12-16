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
      receptor: ['ACh receptors', 'spots on the motor end plate where acetylcholine binds'],
      ca: ['calcium (Ca²⁺) entering the knob', 'when the impulse arrives, calcium flows into the synaptic knob, which makes it release ACh'],
      myofib: ['myofibril', 'strands of sarcomeres inside the muscle fiber']
    },
    layers: {
      epi: ['epimysium', 'the outer wrapper around the whole muscle (epi = on the outside)'],
      peri: ['perimysium', 'the wrapper around each fascicle (peri = around)'],
      fasc: ['fascicle', 'a bundle of muscle fibers'],
      endo: ['endomysium', 'the thin wrapper around each single muscle fiber (endo = within)'],
      fiber: ['muscle fiber', 'one muscle cell: long, striated, with many nuclei'],
      myofib: ['myofibril', 'strands inside a fiber, made of sarcomeres in a row'],
      filament: ['myofilaments', 'the thin (actin) and thick (myosin) protein strands inside a myofibril; they line up to make the sarcomeres'],
      nuc: ['nucleus', 'skeletal muscle fibers have many nuclei, pushed to the edge'],
      tendon: ['tendon', 'where the wrappers come together; attaches muscle to bone'],
      muscle: ['muscle', 'the whole organ, like the biceps brachii']
    },
    fiber: {
      sarcolemma: ['sarcolemma', 'the cell membrane of a muscle fiber (peeled back here)'],
      nuc: ['nucleus', 'skeletal muscle fibers have many nuclei, just under the sarcolemma'],
      myofib: ['myofibril', 'striped strands that fill the fiber, made of sarcomeres in a row'],
      sr: ['sarcoplasmic reticulum (SR)', 'the net of tubes around each myofibril that stores and releases calcium'],
      ttub: ['T-tubule', 'a tunnel of sarcolemma that carries the impulse deep into the fiber'],
      triad: ['triad', 'one T-tubule between two sacs of sarcoplasmic reticulum'],
      mito: ['mitochondria', 'make ATP with oxygen (aerobic respiration)']
    },
    xb: {
      actin: ['actin', 'the thin filament; its beads have binding sites for myosin'],
      tropo: ['tropomyosin', 'a strand lying along actin that covers the binding sites at rest'],
      troponin: ['troponin', 'binds calcium and pulls tropomyosin off the binding sites'],
      ca: ['calcium (Ca²⁺)', 'binds to troponin, which uncovers actin'],
      head: ['cross-bridge head (myosin head)', 'grabs actin and pulls in a powerstroke'],
      myosin: ['myosin (thick filament)', 'the thick filament the heads stick out from'],
      atp: ['ATP', 'makes myosin let go, then is split to cock the head back'],
      site: ['binding site', 'a spot on actin where a myosin head can attach; tropomyosin covers it at rest']
    },
    sarcp: {
      z: ['Z disc (Z line)', 'the purple zigzag at each end; actin is anchored here'],
      m: ['M line', 'the center line where the two halves of the myosin meet'],
      actin: ['actin (thin filament)', 'the blue beaded strands attached to the Z discs'],
      myosin: ['myosin (thick filament)', 'the red thick filaments in the middle, with heads that grab actin'],
      a: ['A band', 'the whole length of the myosin (it overlaps actin at its ends); stays the same length'],
      i: ['I band', 'actin only, on both sides of a Z disc; it shrinks'],
      h: ['H zone', 'the gap in the middle where there is myosin but no actin; it shrinks'],
      sarc: ['sarcomere', 'one unit from Z disc to Z disc']
    },
    mu: {
      cellbody: ['cell body of the motor neuron', 'holds the nucleus; the signal starts here'],
      axon: ['axon', 'the long fiber that carries the impulse toward the muscle'],
      terminal: ['axon terminals (synaptic knobs)', 'each branch ends at one muscle fiber, at a neuromuscular junction'],
      unit: ['muscle fibers of this motor unit', 'all the fibers this one neuron controls; they contract together']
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


  /* ---------- layers + inside a fiber: Colleen's pictures (batch 3) with invisible tap spots ---------- */
  var PH = {
    layers: { img: 'img/muscle-layers.jpg', w: 800, h: 173, name: 'From whole muscle to filaments', spots: [
      ['tendon', 'M50,80 L110,72 L112,128 L52,122 Z'],
      ['muscle', 'M110,66 C150,40 185,30 215,30 L215,170 C185,170 150,160 110,130 Z'],
      ['epi', 'M213,32 C245,26 262,60 263,98 C262,140 245,170 213,168 C185,168 166,135 166,100 C166,62 185,32 213,32 Z M214.5,37 C240,37 257,64 257,99.5 C257,135 240,162 214.5,162 C189,162 172,135 172,99.5 C172,64 189,37 214.5,37 Z'],
      ['fasc', 'M174.4,88.5 L178.2,72.2 L183.5,60.5 L192.3,49.2 L196.3,45.8 L201,55 L207.5,71 L206,81 L200,86 L185,87.5 Z M200,45 L199.3,43.8 L210.3,39.8 L222,40.5 L225,44 L224,66 L219,68 L212.5,67.5 L207.5,61 Z M225.8,41.8 L233.1,46.1 L241.1,54 L243.9,57.9 L230,66 L226,65 Z M231,69 L245.8,61.1 L248.8,66.9 L251.2,73.3 L252.1,76.3 L237.5,80 L232,77 Z M207.5,81 L212.5,75 L222.5,72.5 L230,77.5 L232,84 L250,78 L268,70 L292,65 L294,65 L294,141 L293,141 L268,135 L250,128 L235,122 L227.5,114 L220,117.5 L210,115 L206,102.5 L205,92.5 Z M173.8,95.6 L174.1,91 L191,90 L200,92.5 L201,105 L199,115 L185,129 L180.1,131.8 L176.7,122 L174.1,108.2 Z M185,140 L192.5,127.5 L201,119 L210,118 L224,121 L226,137.5 L225,157.5 L212.5,159.4 L198.7,154.8 L188.7,146 Z M229,126.5 L241,127.5 L250,129 L249.5,130.2 L245.3,138.9 L236.9,149.7 L230,151 L228,138 Z'],
      ['peri', 'M318,64 C337,64 343,84 343,105 C343,126 337,146 318,146 C300,146 292,126 292,105 C292,84 300,64 318,64 Z M318,72 C305,72 299,88 299,105 C299,122 305,138 318,138 C331,138 336,122 336,105 C336,88 331,72 318,72 Z'],
      ['endo', 'M318,72 C305,72 299,88 299,105 C299,122 305,138 318,138 C331,138 336,122 336,105 C336,88 331,72 318,72 Z M310,104 L314,97 L333,95 L333,117 L314,112 Z'],
      ['fiber', 'M375,82 L470,72 C485,85 488,125 472,138 L375,135 C372,120 372,96 375,82 Z M310,104 L314,97 L345,92 L371,88 L371,126 L345,118 L314,112 Z'],
      ['nuc', 'M383,112 C383,106.7 403,106.7 403,112 C403,117.3 383,117.3 383,112 Z M419,121 C419,115.7 441,115.7 441,121 C441,126.3 419,126.3 419,121 Z M414,83 C414,78.3 432,78.3 432,83 C432,87.7 414,87.7 414,83 Z'],
      ['myofib', 'M490,88 L590,80 C600,90 602,112 592,122 L490,124 C486,112 486,98 490,88 Z'],
      ['filament', 'M630,58 L770,48 C795,55 800,140 775,145 L632,140 C624,115 624,80 630,58 Z']
    ] },
    fiber: { img: 'img/muscle-fiber.jpg', w: 800, h: 184, name: 'Inside one muscle fiber', spots: [
      ['sarcolemma', 'M60,45 C100,25 200,22 280,28 L255,58 C190,54 130,60 120,90 C112,120 118,150 130,166 L105,175 C60,160 45,100 60,45 Z'],
      ['nuc', 'M165,31 C175,22 205,20 215,26 C208,36 180,40 165,31 Z M345,25 C360,18 385,20 393,26 C380,32 355,32 345,25 Z M465,25 C478,19 498,20 505,26 C495,32 475,32 465,25 Z M580,22 C592,15 615,17 625,22 C615,30 590,30 580,22 Z M141,176.5 C141,172.9 152.1,170 166,170 C179.8,170 191,172.9 191,176.5 C191,180.0 179.8,183 166,183 C152.1,183 141,180.0 141,176.5 Z M592,176 C592,172.4 600.5,169.5 611,169.5 C621.4,169.5 630,172.4 630,176 C630,179.5 621.4,182.5 611,182.5 C600.5,182.5 592,179.5 592,176 Z'],
      ['myofib', 'M140,95 C200,90 260,90 350,92 L350,115 C260,113 200,113 140,116 Z M130,135 C200,130 300,130 460,133 L460,152 C300,150 200,150 130,153 Z'],
      ['sr', 'M260,70 C330,62 360,60 370,65 L368,90 C330,92 290,90 260,92 Z M560,62 C600,58 640,58 668,62 L668,88 C630,90 600,90 560,90 Z M250,118 C280,116 300,116 310,118 L310,128 C290,128 270,128 250,128 Z'],
      ['triad', 'M355,52 L410,52 L412,100 L357,100 Z M485,52 L540,52 L542,100 L487,100 Z'],
      ['ttub', 'M376,48 L385,40 C392,60 388,90 383,108 L375,108 C380,90 381,65 376,48 Z M510,46 L519,40 C523,60 520,90 517,104 L508,104 C512,90 513,65 510,46 Z'],
      ['mito', 'M190,122 C192,112 222,108 248,114 C252,124 240,132 218,132 C200,132 190,128 190,122 Z M537,140 C540,128 570,128 600,140 C602,152 590,158 570,156 C548,154 536,150 537,140 Z M560,52 C562,40 600,36 626,44 C630,56 612,64 590,64 C570,64 560,60 560,52 Z']
    ] },
    nmj: { img: 'img/nmj.jpg', w: 800, h: 540, name: 'Neuromuscular junction', spots: [
      ['sarcolemma', 'M0,330 C40,280 120,262 185,265 L185,300 C120,300 60,320 30,360 L0,380 Z M520,282 C600,268 700,270 800,275 L800,315 C700,312 620,312 560,320 L522,300 Z'],
      ['myofib', 'M30,378 L800,378 L800,540 L30,540 Z'],
      ['ttub', 'M578,322 L606,322 L606,480 L578,480 Z'],
      ['neuron', 'M302,0 L400,0 L398,68 L330,70 Z'],
      ['knob', 'M330,70 L390,70 C420,110 470,120 520,140 C560,160 570,200 560,230 C540,255 450,262 300,262 C230,262 185,250 182,215 C182,180 215,160 260,140 C305,120 325,105 330,70 Z'],
      ['ach', 'M213.5,212.5 C213.5,180.6 261.5,180.6 261.5,212.5 C261.5,244.4 213.5,244.4 213.5,212.5 Z M258.5,172.5 C258.5,140.6 306.5,140.6 306.5,172.5 C306.5,204.4 258.5,204.4 258.5,172.5 Z M346.0,160.0 C346.0,128.1 394.0,128.1 394.0,160.0 C394.0,191.9 346.0,191.9 346.0,160.0 Z M376.0,200.0 C376.0,168.1 424.0,168.1 424.0,200.0 C424.0,231.9 376.0,231.9 376.0,200.0 Z M433.5,170.0 C433.5,138.1 481.5,138.1 481.5,170.0 C481.5,201.9 433.5,201.9 433.5,170.0 Z M488.5,207.5 C488.5,175.6 536.5,175.6 536.5,207.5 C536.5,239.4 488.5,239.4 488.5,207.5 Z M303.5,225.0 C303.5,193.1 351.5,193.1 351.5,225.0 C351.5,256.9 303.5,256.9 303.5,225.0 Z M421.0,232.5 C421.0,200.6 469.0,200.6 469.0,232.5 C469.0,264.4 421.0,264.4 421.0,232.5 Z'],
      ['cleft', 'M190,262 L520,262 L520,288 L190,288 Z'],
      ['endplate', 'M185,292 L522,292 L522,372 L185,372 Z'],
      ['receptor', 'M189,300 C189,285.4 215,285.4 215,300 C215,314.6 189,314.6 189,300 Z M234,300 C234,285.4 260,285.4 260,300 C260,314.6 234,314.6 234,300 Z M302,300 C302,285.4 328,285.4 328,300 C328,314.6 302,314.6 302,300 Z M362,300 C362,285.4 388,285.4 388,300 C388,314.6 362,314.6 362,300 Z M429,300 C429,285.4 455,285.4 455,300 C455,314.6 429,314.6 429,300 Z M489,300 C489,285.4 515,285.4 515,300 C515,314.6 489,314.6 489,300 Z'],
      ['ca', 'M450,95 C470,60 540,55 570,70 C575,110 555,140 520,140 C490,140 460,125 450,95 Z']
    ] },
    xb: { img: 'img/crossbridge.jpg', w: 800, h: 375, name: 'Crossbridge close-up', spots: [
      ['actin', 'M0,85 L800,85 L800,155 L0,155 Z'],
      ['tropo', 'M0,80 L25,81 L50,85 L75,95 L100,101 L125,108 L150,115 L175,123 L200,128 L225,127 L250,123 L275,106 L300,91 L325,78 L350,71 L375,68 L400,70 L425,85 L450,100 L475,107 L500,115 L525,122 L550,125 L575,119 L600,106 L625,93 L650,82 L675,78 L700,81 L725,94 L750,104 L775,116 L800,124 L800,138 L775,130 L750,118 L725,108 L700,95 L675,92 L650,96 L625,107 L600,120 L575,133 L550,139 L525,136 L500,129 L475,121 L450,114 L425,99 L400,84 L375,82 L350,85 L325,92 L300,105 L275,120 L250,137 L225,141 L200,142 L175,137 L150,129 L125,122 L100,115 L75,109 L50,99 L25,95 L0,94 Z'],
      ['site', 'M233,117 C233,103.7 257,103.7 257,117 C257,130.3 233,130.3 233,117 Z M400,120 C400,106.7 424,106.7 424,120 C424,133.3 400,133.3 400,120 Z M545,117 C545,103.7 569,103.7 569,117 C569,130.3 545,130.3 545,117 Z'],
      ['troponin', 'M61,78 C61,42.1 135,42.1 135,78 C135,113.9 61,113.9 61,78 Z M406,80 C406,45.4 478,45.4 478,80 C478,114.6 406,114.6 406,80 Z M701,77 C701,42.4 773,42.4 773,77 C773,111.6 701,111.6 701,77 Z'],
      ['ca', 'M420,40 C420,10 480,10 484,40 C486,62 455,68 438,64 C424,60 420,52 420,40 Z'],
      ['myosin', 'M0,258 L800,258 L800,362 L0,362 Z'],
      ['head', 'M62,195 C62,160.4 122,160.4 122,195 C122,229.6 62,229.6 62,195 Z M227,190 C227,155.4 287,155.4 287,190 C287,224.6 227,224.6 227,190 Z M387,165 C387,111.8 447,111.8 447,165 C447,218.2 387,218.2 387,165 Z M517,203 C517,168.4 577,168.4 577,203 C577,237.6 517,237.6 517,203 Z M700,200 C700,165.4 760,165.4 760,200 C760,234.6 700,234.6 700,200 Z'],
      ['atp', 'M572,205 C572,190 600,188 638,205 C640,218 610,224 590,222 C578,220 572,214 572,205 Z']
    ] },
    mu: { img: 'img/motor-unit-r2.jpg', w: 1536, h: 1024, name: 'A motor unit', spots: [
      ['unit', 'M618,179 L624,184 L637,184 L642,179 L650,185 L655,180 L660,184 L670,182 L705,194 L711,200 L694,224 L704,234 L710,231 L715,235 L726,226 L735,235 L744,226 L751,231 L760,222 L750,213 L807,215 L867,208 L876,208 L881,213 L890,209 L952,217 L1024,213 L1030,218 L1042,212 L1053,222 L1070,212 L1128,216 L1220,210 L1228,220 L1235,220 L1244,210 L1339,216 L1350,212 L1362,215 L1366,211 L1371,215 L1380,210 L1388,218 L1398,210 L1415,214 L1460,211 L1478,216 L1484,210 L1493,210 L1504,212 L1515,228 L1519,279 L1510,313 L1499,324 L1342,319 L1148,326 L941,320 L551,323 L533,310 L524,285 L525,258 L541,233 L574,220 L585,228 L595,221 L631,221 L664,215 L671,218 L692,214 L701,205 L688,193 L667,187 L620,184 L575,191 L584,183 L596,181 L600,185 L605,180 L611,185 Z M616,344 L623,350 L639,349 L644,344 L651,349 L655,345 L660,349 L670,347 L692,353 L702,365 L707,360 L714,365 L693,388 L702,398 L706,394 L717,397 L730,380 L726,374 L732,379 L736,375 L741,379 L746,375 L835,378 L839,374 L868,372 L876,382 L884,372 L890,376 L895,373 L950,381 L1030,376 L1038,380 L1046,375 L1054,385 L1065,375 L1149,380 L1205,374 L1216,379 L1222,373 L1240,373 L1244,377 L1254,374 L1273,375 L1277,379 L1301,376 L1338,380 L1375,374 L1390,384 L1405,374 L1424,378 L1461,378 L1467,374 L1481,378 L1499,374 L1514,388 L1520,435 L1512,472 L1500,487 L1334,482 L1150,489 L930,483 L550,486 L535,475 L524,447 L526,416 L540,396 L571,383 L576,387 L581,382 L638,384 L650,379 L675,380 L690,377 L699,368 L690,359 L656,350 L594,352 L604,345 L610,350 Z M627,506 L635,512 L642,507 L646,511 L651,508 L655,512 L659,509 L680,513 L711,525 L693,549 L702,559 L719,547 L729,555 L741,536 L747,540 L800,539 L865,533 L875,544 L882,533 L889,537 L894,534 L950,541 L1026,541 L1030,537 L1040,541 L1047,536 L1055,546 L1063,536 L1070,541 L1080,537 L1153,541 L1211,535 L1219,545 L1236,545 L1248,535 L1277,540 L1365,536 L1371,539 L1377,535 L1391,545 L1405,535 L1474,535 L1479,540 L1498,535 L1505,537 L1514,549 L1520,597 L1512,633 L1499,648 L1306,643 L1134,650 L942,644 L556,649 L535,636 L524,608 L526,577 L541,556 L578,543 L587,548 L592,543 L631,542 L635,546 L640,541 L673,541 L692,529 L683,520 L662,514 L634,513 L628,509 L615,512 Z M556,663 L563,670 L606,665 L612,671 L625,671 L632,666 L638,672 L644,667 L648,671 L653,668 L696,677 L704,689 L700,693 L703,697 L693,707 L702,716 L707,712 L717,716 L726,708 L735,717 L744,708 L735,698 L725,706 L731,700 L723,692 L741,699 L746,694 L834,696 L865,691 L876,702 L884,691 L891,695 L895,692 L956,699 L1014,699 L1031,695 L1039,699 L1047,694 L1054,705 L1063,694 L1073,699 L1079,695 L1094,699 L1099,695 L1138,695 L1150,699 L1205,693 L1218,698 L1224,692 L1238,692 L1272,694 L1279,699 L1288,695 L1339,699 L1364,694 L1370,697 L1375,693 L1391,703 L1408,693 L1420,697 L1461,697 L1472,693 L1479,698 L1500,693 L1510,700 L1516,713 L1519,763 L1512,791 L1500,806 L1340,801 L1147,808 L937,802 L552,805 L533,791 L524,764 L528,730 L541,714 L575,701 L587,709 L594,702 L675,698 L687,687 L678,678 L605,671 L599,665 L578,671 L548,670 Z M587,825 L598,830 L626,830 L632,825 L638,831 L644,826 L649,831 L653,827 L657,831 L667,829 L697,837 L713,846 L703,859 L726,878 L734,878 L743,871 L753,877 L763,867 L750,857 L838,858 L862,853 L873,863 L881,853 L945,861 L1014,861 L1036,857 L1041,862 L1047,856 L1056,861 L1061,856 L1069,861 L1077,857 L1096,861 L1100,857 L1172,861 L1177,857 L1185,860 L1211,855 L1219,865 L1237,865 L1246,855 L1281,861 L1289,857 L1362,860 L1376,855 L1384,865 L1391,865 L1402,855 L1421,860 L1427,856 L1460,859 L1470,855 L1479,860 L1499,855 L1514,869 L1520,916 L1514,948 L1500,968 L1331,963 L1151,970 L953,965 L550,967 L535,956 L524,928 L526,897 L541,876 L578,863 L587,869 L593,863 L637,865 L642,861 L682,860 L693,849 L684,840 L669,835 L637,832 L632,827 L628,831 L597,831 Z'],
      ['cellbody', 'M235,78 L261,103 L269,104 L277,96 L290,109 L291,124 L309,142 L312,144 L318,139 L331,152 L323,164 L320,182 L338,200 L325,213 L318,214 L288,247 L283,246 L267,255 L232,297 L217,299 L182,269 L165,267 L149,275 L136,262 L137,250 L120,233 L110,231 L97,218 L115,196 L114,185 L99,170 L112,157 L126,157 L144,139 L147,121 L143,111 L156,98 L175,116 L196,118 Z'],
      ['axon', 'M621,176 L626,179 L641,176 L648,180 L655,177 L685,183 L692,188 L689,198 L659,188 L637,186 L581,192 L511,212 L482,226 L452,248 L447,246 L450,233 L504,202 L552,187 L556,189 L560,185 L597,178 L601,181 L605,177 L613,180 Z M234,297 L247,300 L272,353 L344,324 L379,297 L394,300 L358,332 L305,355 L288,368 L281,383 L282,456 L363,431 L455,378 L481,368 L488,370 L491,365 L505,361 L518,358 L521,361 L531,355 L544,356 L561,349 L564,352 L572,347 L589,344 L592,347 L596,343 L601,346 L605,342 L612,345 L619,341 L627,344 L644,341 L648,345 L651,342 L662,343 L692,352 L689,362 L664,354 L621,352 L557,360 L497,375 L449,394 L371,442 L307,462 L288,474 L280,486 L272,555 L273,577 L307,569 L347,566 L383,555 L460,522 L520,509 L524,511 L535,507 L538,510 L542,506 L547,509 L551,505 L558,508 L562,504 L573,507 L577,503 L586,506 L626,503 L630,507 L640,504 L644,508 L647,505 L670,508 L689,513 L692,516 L689,526 L636,515 L579,514 L522,519 L476,528 L380,570 L346,579 L306,584 L287,591 L271,609 L268,639 L270,687 L277,706 L308,702 L331,704 L369,695 L434,671 L466,664 L469,667 L473,663 L477,666 L481,662 L487,665 L492,661 L498,664 L508,660 L531,660 L535,664 L555,661 L559,665 L582,662 L585,665 L615,666 L629,663 L633,667 L643,664 L688,672 L692,679 L689,685 L630,673 L495,671 L464,675 L438,681 L368,709 L294,720 L282,728 L278,743 L286,807 L291,821 L326,835 L370,838 L396,835 L454,820 L511,821 L519,818 L523,822 L532,819 L536,823 L540,820 L547,824 L554,821 L558,825 L569,822 L574,826 L587,826 L594,822 L659,825 L689,832 L692,835 L689,845 L647,834 L563,834 L481,829 L443,833 L370,852 L295,847 L289,854 L284,907 L268,979 L264,983 L260,978 L255,990 L246,996 L229,987 L232,969 L239,955 L237,951 L242,948 L253,906 L259,872 L256,861 L260,857 L257,808 L254,805 L256,800 L237,657 L245,524 L248,521 L246,514 L255,444 L255,402 L242,356 L208,301 L211,298 L218,302 L229,301 Z'],
      ['terminal', 'M672,183 L703,193 L728,212 L739,215 L750,213 L754,217 L777,220 L781,225 L773,227 L766,234 L757,235 L752,232 L746,238 L737,238 L733,234 L726,239 L710,239 L706,235 L694,238 L689,233 L681,235 L672,229 L677,228 L685,220 L700,218 L707,210 L697,198 L672,189 Z M672,348 L697,355 L728,376 L750,376 L755,381 L759,379 L767,384 L776,383 L780,388 L764,397 L752,395 L742,402 L732,397 L727,402 L721,399 L715,403 L705,398 L700,401 L693,401 L688,396 L681,398 L673,393 L673,389 L695,383 L706,374 L697,363 L672,354 Z M673,512 L699,519 L728,537 L749,537 L755,542 L764,541 L772,546 L777,544 L781,548 L765,558 L752,556 L745,562 L737,562 L732,558 L727,562 L721,560 L717,563 L710,563 L706,559 L694,562 L689,557 L682,559 L672,554 L674,549 L699,543 L706,536 L697,526 L672,518 Z M674,672 L701,679 L731,696 L741,697 L746,694 L760,701 L765,699 L774,704 L777,702 L781,706 L773,708 L764,716 L751,714 L744,720 L737,720 L732,716 L727,720 L721,718 L716,721 L711,721 L705,716 L698,720 L689,715 L679,716 L674,710 L683,704 L698,701 L705,693 L697,685 L673,678 Z M673,831 L699,838 L728,857 L749,857 L758,862 L763,860 L776,867 L779,865 L781,868 L774,870 L765,878 L758,879 L752,876 L742,883 L732,878 L726,883 L722,880 L710,883 L706,879 L701,882 L693,882 L688,877 L681,879 L672,874 L679,872 L686,864 L697,864 L706,854 L697,845 L672,837 Z']
    ] },
    sarcp: { img: 'img/sarcomere.jpg', w: 800, h: 392, ih: 290, name: 'The sarcomere', extra: '<g class="brk"><path d="M90 303V321M90 312H710M710 303V321" /><path d="M52 333V351M52 342H128M128 333V351" /><path d="M128 333V351M128 342H668M668 333V351" /><path d="M672 333V351M672 342H748M748 333V351" /><path d="M274 363V381M274 372H526M526 363V381" /><line x1="90" y1="0" x2="90" y2="290" class="brkz"/><line x1="710" y1="0" x2="710" y2="290" class="brkz"/></g>', spots: [
      ['actin', 'M105 25H370V37H105ZM430 25H695V37H430ZM25 56H210V68H25ZM590 56H775V68H590ZM105 88H272V100H105ZM528 88H695V100H528ZM25 114H205V126H25ZM595 114H775V126H595ZM105 150H272V162H105ZM528 150H695V162H528ZM25 180H205V192H25ZM595 180H775V192H595ZM105 216H272V228H105ZM528 216H695V228H528ZM25 251H370V263H25ZM430 251H775V263H430Z'],
      ['myosin', 'M128 72H668V88H128ZM128 134H668V151H128ZM128 196H668V213H128Z'],
      ['z', 'M72 8H108V290H72ZM692 8H728V290H692Z'],
      ['m', 'M393 66H407V218H393Z'],
      ['sarc', 'M90 300H710V324H90Z'],
      ['i', 'M50 330H128V354H50ZM672 330H750V354H672Z'],
      ['a', 'M130 330H668V354H130Z'],
      ['h', 'M272 360H528V384H272Z']
    ] }
  };
  function photo(k) {
    var c = PH[k];
    var s = '<svg class="dia body cu photo" viewBox="0 0 ' + c.w + ' ' + c.h + '" role="img" aria-label="' + c.name + '">';
    s += '<image href="' + c.img + '" x="0" y="0" width="' + c.w + '" height="' + (c.ih || c.h) + '"/>' + (c.extra || '');
    c.spots.forEach(function (sp) { s += '<g class="hot mus" data-p="' + sp[0] + '"><path d="' + sp[1] + '" fill-rule="evenodd"/></g>'; });
    return s + '</svg>';
  }
  /* 2026-12-12 whole course: units 1, 2, 3, 3.2 (course-u*.js) add their own photo diagrams and See-it pictures */
  A.photoKeys = ['layers', 'fiber', 'nmj', 'xb', 'mu', 'sarcp'];
  A.addPhoto = function (k, c) { PH[k] = c; A[k] = function () { return photo(k); }; A.parts[k] = c.parts; A.photoKeys.push(k); };
  A.photoName = function (k) { return PH[k] ? PH[k].name : ''; };
  A.addLife = function (k, img, w, h) { LIFE[k] = [w, h, img]; };
  A.layers = function () { return photo('layers'); };
  A.fiber = function () { return photo('fiber'); };
  A.nmj = function () { return photo('nmj'); };
  A.xb = function () { return photo('xb'); };
  A.mu = function () { return photo('mu'); };
  A.sarcp = function () { return photo('sarcp'); };
  var LIFE = { 'isotonic-isometric': [1000, 625], 'slow-fast-twitch': [1000, 625], 'hypertrophy-atrophy': [1000, 625], 'oxygen-debt': [768, 800], 'antagonists': [768, 800], 'muscle-origin-insertion': [1000, 551, 'img/life-muscle-origin-insertion-r2.jpg'], 'agonist-antagonist': [1000, 641], 'muscle-bone-attachment': [1000, 625], 'tendon-vs-ligament': [1000, 625], 'motor-unit-recruitment': [760, 760], 'muscle-fatigue-recovery': [760, 760], 'atp': [1000, 422], 'mitochondrion': [1000, 422], 'calcium-release': [1000, 422], 'creatine-phosphate': [1000, 202], 'aerobic-respiration': [1000, 202], 'anaerobic-glycolysis': [1000, 436, 'img/life-anaerobic-glycolysis-r2.jpg'] };
  A.life = function (k) { var d = LIFE[k]; return '<svg class="dia cu life" viewBox="0 0 ' + d[0] + ' ' + d[1] + '" role="img" aria-label="Real-life example"><image href="' + (d[2] || 'img/life-' + k + '.jpg') + '" x="0" y="0" width="' + d[0] + '" height="' + d[1] + '"/></svg>'; };
  A.tissue = function (k) { return '<svg class="dia cu tis" viewBox="0 0 700 700" role="img" aria-label="Muscle tissue under a microscope"><image href="img/tissue-' + k + '.jpg" x="0" y="0" width="700" height="700"/></svg>'; };

  /* ---------- crossbridge close-up ---------- */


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
    ['trap', 'M150,52 C146,70 138,88 100,104 L108,112 C116,120 122,134 125,147 L131,160 C134,168 140,182 150,207 Z'],
    ['delt', 'M100,106 C84,103 67,111 63,128 C61,140 64,150 70,158 C79,153 88,146 94,138 L102,118 Z'],
    ['lat', 'M98,162 L131,160 C134,168 140,182 150,207 L148,210 C140,217 132,226 126,237 C116,226 108,216 102,206 C99,192 97,176 98,162 Z'],
    ['triceps', 'M66,150 C62,170 62,190 66,210 L82,208 C88,190 90,170 88,152 Z'],
    ['ecrl', 'M45,213 C40,238 35,262 30,287 L38,287 C43,262 49,238 56,214 Z'],
    ['extdig', 'M56,214 C49,238 43,262 38,287 L46,287 C52,262 59,238 67,216 Z'],
    ['ecu', 'M67,216 C59,238 52,262 46,287 L54,287 C61,262 70,240 79,218 Z'],
    ['glutmed', 'M104,244 L122,240 L129,246 L130,251 L122,257 L112,266 L104,276 L99,283 L97,268 L99,255 Z'],
    ['glutmax', 'M130,251 L139,259 L147,270 L150,286 L149,300 L146,310 L138,317 L123,321 L109,324 L100,318 L95,305 L96,290 L101,280 L112,266 L122,257 Z'],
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
  /* close-ups (Colleen's batch 2): picture, viewBox size, tap spots in picture pixels / 4 */
  var CU = {
    head: { img: 'img/head-side.jpg', w: 370, h: 400, name: 'Head and neck (side)', spots: [
      ['occipitalis', 'M80,95 L110,100 C108,125 110,150 115,176 L95,178 C82,160 76,130 80,95 Z'],
      ['temporalis', 'M110,100 C118,72 145,52 190,49 C222,50 244,66 249,104 L194,138 L188,108 C175,96 155,94 140,98 Z'],
      ['frontalis', 'M235,22 L246,24 L257,32 L267,42 L274,52 L279,62 L283,72 L288,85 L291,91 C278,86 265,85 252,88 C254,70 250,50 235,22 Z'],
      ['orboc', 'M277,87 C294,87 307,100 307,115 C307,130 294,143 277,143 C260,143 247,130 247,115 C247,100 260,87 277,87 Z'],
      ['masseter', 'M197,152 C215,146 238,150 247,160 L247,212 C232,222 210,222 198,214 C194,195 194,170 197,152 Z'],
      ['bucc', 'M249,168 L278,175 L282,200 L250,212 Z'],
      ['zygo', 'M246,140 L262,136 L290,186 L278,194 Z'],
      ['orbor', 'M276,196 C276,183 284,174 293,174 C302,174 310,183 310,196 C310,209 302,218 293,218 C284,218 276,209 276,196 Z'],
      ['scm', 'M135,176 L160,172 L228,320 L210,334 Z'],
      ['trap', 'M114,182 L132,182 C118,240 105,290 100,330 L58,332 C78,290 98,240 114,182 Z'],
      ['platysma', 'M213,232 L240,236 C243,242 244,248 242,252 L235,262 L231,276 L226,290 L221,302 L214,296 C214,276 214,254 213,232 Z']
    ] },
    ff: { img: 'img/forearm-front.jpg', w: 250, h: 400, name: 'Forearm (palm side)', spots: [
      ['brachiorad', 'M80,0 L111,0 C109,50 103,110 98,160 L95,208 L90,208 C88,170 84,120 80,70 Z'],
      ['fcr', 'M120,38 L141,41 L131,75 L124,94 L116,112 L107,137 L102,160 L100,210 L95,210 L94,160 L93,133 L94,117 L100,92 L108,67 L117,44 Z'],
      ['palmaris', 'M138,58 L146,60 L143,86 L136,102 L130,126 L125,160 L121,186 L118,212 L112,212 L115,185 L119,160 L123,125 L127,100 L133,84 Z'],
      ['fcu', 'M146,36 L159,40 L158,80 L154,120 L146,160 L132,205 L126,205 L138,160 L145,120 L149,85 Z']
    ] },
    fb: { img: 'img/forearm-back.jpg', w: 250, h: 400, name: 'Forearm (back of the hand)', spots: [
      ['ecu', 'M90,48 L108,50 C108,100 112,150 118,205 L112,208 C102,150 92,100 90,48 Z'],
      ['extdig', 'M110,40 L138,40 C138,100 134,150 128,210 L118,210 C114,150 110,100 110,40 Z'],
      ['ecrl', 'M140,30 L158,32 C160,90 156,150 145,210 L135,210 C140,150 140,90 140,30 Z'],
      ['brachiorad', 'M150,0 L166,0 C168,40 166,80 162,112 L156,112 C156,70 154,35 150,0 Z']
    ] }
  };
  A.cuKeys = ['head', 'ff', 'fb'];
  A.cuName = function (k) { return CU[k].name; };
  A.cuOf = {};
  A.cuKeys.forEach(function (k) { CU[k].spots.forEach(function (sp) { (A.cuOf[sp[0]] = A.cuOf[sp[0]] || []).push(k); }); });
  A.cuHas = function (k, id) { return CU[k].spots.some(function (sp) { return sp[0] === id; }); };
  A.cu = function (k) {
    var c = CU[k];
    var s = '<svg class="dia body cu" viewBox="0 0 ' + c.w + ' ' + c.h + '" role="img" aria-label="' + c.name + ' close-up">';
    s += '<image href="' + c.img + '" x="0" y="0" width="' + c.w + '" height="' + c.h + '"/>';
    c.spots.forEach(function (sp) { s += '<g class="hot mus" data-p="' + sp[0] + '"><path d="' + sp[1] + '"/></g>'; });
    return s + '</svg>';
  };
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

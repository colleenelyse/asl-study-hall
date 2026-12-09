/* asl.cool/carcare: Colleen's photo versions of four diagrams (2026-12-09).
   Pictures: carcare/img/diagrams/<file>.jpg, 1600 x 1000. Each part's tap area is drawn over the photo in the same 1600 x 1000 space.
   A part listed here uses the name and explanation from its drawn diagram (art.js); parts not visible in the photo stay drawing-only.
   Shapes: ['r', x1, y1, x2, y2] rectangle, ['e', cx, cy, rx, ry] ellipse, ['p', 'x,y x,y …'] polygon, ['l', 'path d', width] thick line. */
window.CC = window.CC || {};
CC.photos = {
  hood: { img: 'hood', parts: {
    radiator: [['r', 495, 150, 1165, 292]],
    radcap: [['e', 808, 128, 55, 34]],
    overflow: [['r', 378, 148, 542, 356]],
    washer: [['p', '1270,240 1300,180 1460,178 1476,300 1420,336 1275,330']],
    battery: [['r', 108, 186, 405, 445]],
    oilcap: [['e', 972, 402, 52, 50]],
    dipstick: [['p', '1024,274 1080,274 1080,322 1052,362 1028,362']],
    airbox: [['p', '1188,350 1290,336 1500,336 1556,600 1552,684 1208,684']],
    psres: [['r', 230, 418, 374, 606]],
    atfstick: [['p', '1082,560 1144,560 1126,632 1104,664 1092,630']],
    brakeres: [['r', 230, 610, 354, 762]]
  } },
  disc: { img: 'disc-brake', parts: {
    rotor: [['e', 1088, 512, 322, 480]],
    caliper: [['p', '330,215 600,180 880,195 892,860 600,900 450,850 330,760']],
    pads: [['p', '624,368 818,378 818,738 638,742'], ['r', 460, 452, 530, 612]],
    hose: [['l', 'M 650,185 C 560,40 255,50 252,290 L 282,420 L 316,525', 46]],
    bleeder: [['e', 398, 314, 52, 60]],
    pins: [['e', 484, 252, 40, 40], ['e', 466, 818, 40, 40]],
    hub: [['e', 1135, 556, 118, 122]],
    studs: [['e', 1218, 383, 58, 32], ['e', 1032, 462, 58, 32], ['e', 1290, 580, 58, 32], ['e', 1026, 692, 58, 32], ['e', 1180, 748, 58, 32]]
  } },
  drum: { img: 'drum-brake', parts: {
    backing: [['e', 535, 502, 472, 472]],
    drum: [['e', 1265, 502, 282, 462]],
    shoes: [['p', '362,150 230,198 150,300 112,520 158,720 250,800 420,866 404,782 300,722 255,600 250,450 290,320 374,246'],
            ['p', '738,152 862,198 952,320 988,520 942,722 860,802 686,866 716,788 820,722 880,600 886,450 850,330 760,250']],
    wheelcyl: [['r', 368, 78, 738, 278]],
    springs: [['r', 264, 278, 798, 332], ['r', 350, 724, 772, 772], ['p', '300,222 342,232 304,514 258,508'], ['p', '818,356 858,366 792,718 758,712']],
    adjuster: [['r', 404, 768, 702, 862]],
    pbrake: [['p', '688,312 832,292 866,372 846,522 802,704 770,702 818,522 828,384 698,342']]
  } },
  tire: { img: 'tire-cut', parts: {
    tread: [['p', '190,180 420,48 900,14 1332,58 1392,212 1330,232 640,366 562,420 470,302']],
    sidewall: [['p', '58,1000 66,600 128,330 198,172 470,304 562,424 600,560 640,860 610,884 470,640 330,560 200,640 150,800 140,1000']],
    rim: [['p', '140,1000 150,760 222,620 330,560 450,600 600,800 650,890 740,862 762,772 900,732 1300,702 1342,742 1380,804 1452,822 1452,852 1382,882 1352,1000']],
    belts: [['p', '640,392 652,372 1356,252 1430,320 1446,388 762,496 704,470']],
    liner: [['p', '692,560 782,522 1420,446 1478,520 1488,690 1300,706 770,716 702,700']],
    plies: [['p', '578,420 630,390 700,600 722,800 682,832 650,792 640,600'], ['p', '1320,224 1382,230 1472,330 1522,480 1512,700 1442,782 1402,772 1472,690 1482,480 1422,342'], ['p', '734,502 760,480 1422,398 1428,442 760,526']],
    bead: [['e', 690, 840, 42, 40], ['e', 1398, 770, 42, 40]],
    valve: [['p', '870,812 928,828 906,882 882,978 838,978 850,882']]
  } }
};

/* Build the photo version of a drawn diagram: same parts and words, only the parts that show in the photo. */
CC.photoDiag = function (d) {
  var ph = CC.photos[d.id]; if (!ph) return null;
  var uid = 'pp' + Math.random().toString(36).slice(2, 8), fill = 'url(#' + uid + ')';
  var src = 'img/diagrams/' + ph.img + '.jpg';
  var svg = '<defs><pattern id="' + uid + '" patternUnits="userSpaceOnUse" width="1600" height="1000"><image href="' + src + '" width="1600" height="1000"/></pattern></defs>' +
    '<image href="' + src + '" width="1600" height="1000"/><rect class="shade" width="1600" height="1000"/>';
  var parts = d.parts.filter(function (p) { return ph.parts[p[0]]; });
  Object.keys(ph.parts).forEach(function (k) {
    svg += '<g data-p="' + k + '">' + ph.parts[k].map(function (s) {
      if (s[0] === 'r') return '<rect x="' + s[1] + '" y="' + s[2] + '" width="' + (s[3] - s[1]) + '" height="' + (s[4] - s[2]) + '" rx="10" fill="' + fill + '"/>';
      if (s[0] === 'e') return '<ellipse cx="' + s[1] + '" cy="' + s[2] + '" rx="' + s[3] + '" ry="' + s[4] + '" fill="' + fill + '"/>';
      if (s[0] === 'p') return '<polygon points="' + s[1] + '" fill="' + fill + '"/>';
      return '<path class="lo" d="' + s[1] + '" stroke-width="' + (s[2] + 12) + '"/><path class="ln" d="' + s[1] + '" stroke="' + fill + '" stroke-width="' + s[2] + '"/>';
    }).join('') + '</g>';
  });
  return { id: d.id, unit: d.unit, title: d.title, vb: '0 0 1600 1000', svg: svg, parts: parts, cls: 'ph', all: d };
};

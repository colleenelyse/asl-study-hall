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


/* Batch 08 (2026-12-09): photo versions of the brake system and oiling system drawings. */
CC.photos.bsys = { img: 'brake-system', parts: {
  frontdisc: [['e', 215, 300, 95, 95], ['e', 215, 745, 95, 95]],
  reardrum: [['e', 1365, 310, 95, 95], ['e', 1365, 720, 95, 95]],
  lines: [['l', 'M 345,440 L 345,470 L 312,492 L 312,645 L 700,645 L 716,560 L 758,560', 20], ['l', 'M 385,695 L 410,660 L 700,660 L 722,580 L 758,580', 20],
          ['l', 'M 700,415 L 818,415 L 818,505', 20], ['l', 'M 638,450 L 638,468 L 800,468 L 800,505', 20], ['l', 'M 848,505 L 848,458 L 1200,458 L 1200,350', 20],
          ['l', 'M 965,470 L 965,665 L 1170,670 L 1192,722 L 1215,722', 20], ['l', 'M 1060,470 L 1245,470 L 1245,632', 20]],
  hose: [['l', 'M 305,322 C 362,330 366,372 345,438', 30], ['l', 'M 312,745 C 360,745 385,722 385,692', 30], ['l', 'M 1250,276 C 1212,286 1205,322 1205,352', 30], ['l', 'M 1252,710 C 1226,714 1212,720 1200,726', 30]],
  pedal: [['p', '400,366 482,370 472,560 456,612 380,612 384,560 420,540']],
  booster: [['e', 536, 410, 46, 102]],
  master: [['p', '568,305 684,305 684,385 708,395 708,452 595,452 590,370']],
  abs: [['r', 752, 494, 942, 670]]
} };
CC.photos.oil = { img: 'oil-system', parts: {
  pan: [['p', '210,772 1290,772 1272,900 1180,952 360,952 230,882']],
  passages: [['l', 'M 350,650 L 1250,650 L 1290,620 L 1290,465 L 1365,465', 18], ['l', 'M 380,600 L 380,150 L 1175,150 L 1175,480 L 1220,500 L 1220,620', 18],
             ['l', 'M 572,250 L 572,640', 18], ['l', 'M 770,250 L 770,640', 18], ['l', 'M 970,250 L 970,640', 18]],
  pickup: [['l', 'M 290,700 C 280,760 300,792 360,800 L 440,812 L 462,880', 40], ['e', 470, 895, 72, 30]],
  pump: [['e', 265, 650, 62, 78]],
  filter: [['r', 1362, 398, 1538, 702]],
  dipstick: [['l', 'M 1352,72 L 1190,880', 26], ['e', 1360, 40, 40, 38]],
  fillcap: [['e', 1058, 35, 70, 36]],
  drain: [['e', 760, 966, 42, 32]]
} };

/* New photo-only diagrams (no drawing). Each has its own parts: [key, name, what it is]. */
CC.photoOnly = [
  { id: 'tire2', unit: 'tires', title: 'Tire on its rim', img: 'tire-drop-center', parts: [
      ['tread', 'Tread', 'The part that touches the road. Grooves move water away.'],
      ['sidewall', 'Sidewall', 'The side of the tire, where the size code is printed. Never repair it.'],
      ['liner', 'Inner liner', 'The airtight rubber layer inside (no inner tube).'],
      ['plies', 'Body plies', 'Cord layers that make up the tire’s body. You can see them curving down to the bead.'],
      ['bead', 'Bead', 'The steel-wire edge that seals against the rim.'],
      ['rim', 'Rim (wheel)', 'The metal wheel the tire sits on.'],
      ['dropcenter', 'Drop center', 'The low middle of the rim. When you mount or dismount a tire, the bead drops in here so it can slip over the rim’s edge.']],
    shapes: {
      tread: [['p', '200,140 330,70 520,30 800,15 1080,30 1300,70 1420,140 1330,190 1050,180 800,200 520,180 270,190']],
      sidewall: [['p', '20,700 40,420 100,250 200,140 140,250 110,380 120,480 180,520 210,600 160,620 130,800 80,1000 20,1000'], ['p', '1580,700 1560,420 1500,250 1420,140 1470,250 1490,380 1470,500 1420,540 1400,600 1450,640 1480,800 1530,1000 1580,1000']],
      liner: [['p', '150,330 230,220 400,200 800,200 1200,200 1380,220 1450,330 1440,440 1300,450 1200,540 400,540 300,450 160,440']],
      plies: [['p', '100,330 170,220 360,170 380,180 200,240 140,340 140,420 200,470 250,520 245,560 205,560 190,500 110,440'], ['p', '1500,330 1430,220 1260,170 1240,180 1400,240 1460,340 1460,420 1400,470 1350,520 1355,560 1395,560 1410,500 1490,440']],
      bead: [['e', 228, 545, 30, 32], ['e', 1362, 542, 30, 32]],
      rim: [['p', '130,480 200,490 210,580 300,600 380,700 600,760 1000,760 1220,700 1300,600 1390,580 1400,490 1470,480 1470,520 1420,600 1440,1000 160,1000 180,600 130,520']],
      dropcenter: [['p', '400,548 1200,548 1230,600 1210,690 1000,742 600,742 390,690 370,600']]
    } },
  { id: 'under', unit: 'oil', title: 'Under the car (on a lift)', img: 'under-car', parts: [
      ['drain', 'Oil drain plug', 'Unscrew it to drain the old oil. Use a new washer and don’t over-tighten it.'],
      ['pan', 'Oil pan', 'Holds the engine oil at the bottom of the engine.'],
      ['filter', 'Oil filter', 'Cleans the oil. Replace it at every oil change, and tighten the new one by hand.'],
      ['cvaxle', 'CV axle (boot)', 'Carries power to the front wheels. A torn rubber boot slings grease, and the joint starts clicking on turns.'],
      ['tierod', 'Tie rod', 'Connects the steering to the wheel. Worn tie rods make the steering loose and wear the tires.'],
      ['liftpads', 'Lift pads (on the lift points)', 'Set the lift arms only under the car’s lift points, or the car can slip or get damaged.'],
      ['catconv', 'Catalytic converter', 'Cleans harmful gases out of the exhaust.'],
      ['muffler', 'Muffler', 'Quiets the exhaust noise.']],
    shapes: {
      pan: [['p', '515,45 920,45 920,250 880,322 560,322 515,250']],
      drain: [['e', 735, 290, 32, 30]],
      filter: [['r', 943, 112, 1052, 252]],
      cvaxle: [['p', '285,236 500,250 500,302 285,332'], ['p', '1100,250 1315,236 1315,332 1100,302']],
      tierod: [['l', 'M 238,398 L 425,350', 28], ['l', 'M 1178,350 L 1362,400', 28]],
      liftpads: [['e', 375, 540, 62, 40], ['e', 1228, 540, 62, 40], ['e', 465, 818, 58, 36], ['e', 1092, 818, 58, 36]],
      catconv: [['e', 790, 648, 62, 64]],
      muffler: [['r', 698, 798, 862, 892]]
    } },
  { id: 'caps', unit: 'vin', title: 'Fluid caps', img: 'fluid-caps', parts: [
      ['oilcap', 'Engine oil cap', 'Oil can with a drip. Engine oil goes in here.'],
      ['coolcap', 'Coolant cap', 'Thermometer in waves. Coolant (antifreeze). Never open it when the engine is hot.'],
      ['brakecap', 'Brake fluid cap', 'A circle with ! inside. Use only the DOT fluid printed on the cap.'],
      ['washcap', 'Washer fluid cap', 'Windshield with a spray. Washer fluid only, never coolant or water in winter.'],
      ['pscap', 'Power steering cap', 'Steering wheel over waves. Power steering fluid.']],
    shapes: {
      oilcap: [['e', 180, 425, 155, 100]], coolcap: [['e', 497, 442, 140, 132]], brakecap: [['e', 826, 448, 128, 122]],
      washcap: [['e', 1130, 452, 142, 148]], pscap: [['e', 1438, 452, 142, 122]]
    } },
  { id: 'sidewall', unit: 'tires', title: 'Reading a tire sidewall', img: 'tire-sidewall', parts: [
      ['ptype', 'P', 'Passenger car tire. (LT means light truck.)'],
      ['width', '215', 'Width of the tire in millimeters.'],
      ['aspect', '65', 'Aspect ratio: the sidewall is 65% as tall as the tire is wide.'],
      ['radial', 'R', 'Radial construction.'],
      ['rimsize', '15', 'Fits a 15-inch rim (wheel).'],
      ['load', '95', 'Load index: how much weight each tire can carry.'],
      ['speed', 'H', 'Speed rating: the top safe speed (H = 130 mph).'],
      ['dot', 'DOT code', 'Shows the tire meets U.S. safety rules; the letters tell where and how it was made.'],
      ['date', '3226', 'Date code: made in week 32 of 2026. Week first, then year.'],
      ['maxpsi', 'Max press 44 psi', 'The most air the tire can ever hold. Do NOT fill to this; fill to the door sticker.'],
      ['valve', 'Valve stem', 'Where you check and add air.']],
    shapes: {
      ptype: [['r', 148, 285, 268, 432]], width: [['r', 268, 210, 565, 405]], aspect: [['r', 595, 200, 836, 350]],
      radial: [['r', 838, 198, 940, 328]], rimsize: [['r', 940, 198, 1112, 332]], load: [['r', 1200, 232, 1382, 382]],
      speed: [['r', 1382, 252, 1512, 398]], dot: [['p', '100,520 430,470 440,560 110,590']], date: [['r', 604, 428, 836, 522]],
      maxpsi: [['p', '985,445 1530,508 1520,578 980,500']], valve: [['r', 1170, 758, 1258, 912]]
    } },
  { id: 'sticker', unit: 'tires', title: 'The door sticker', img: 'door-sticker', parts: [
      ['front', 'Front tire pressure', 'Fill the front tires to this (35 psi), checked when the tires are cold.'],
      ['rear', 'Rear tire pressure', 'Fill the rear tires to this (33 psi). Front and back can be different.'],
      ['spare', 'Spare tire pressure', 'Small spares need much more air (60 psi). Check it too.'],
      ['size', 'Tire size for this car', 'The size the car came with. Use it when you buy new tires.'],
      ['loadlimit', 'Load limit', 'People and cargo together must stay under this weight (925 lb).'],
      ['seats', 'Seating capacity', 'How many people can ride: one per seat belt.']],
    shapes: {
      front: [['r', 762, 568, 1068, 638]], rear: [['r', 762, 640, 1068, 710]], spare: [['r', 762, 712, 1068, 786]],
      size: [['r', 490, 568, 760, 786]], loadlimit: [['r', 352, 398, 1282, 482]], seats: [['r', 480, 326, 1286, 394]]
    } },
  { id: 'jump', unit: 'road', title: 'Jump-start: where the clamps go', img: 'jumper-cables',
    labels: [[290, 52, 'DEAD CAR’S BATTERY'], [835, 52, 'GOOD CAR’S BATTERY'], [1360, 572, 'DEAD CAR’S ENGINE']],
    steps: ['deadpos', 'goodpos', 'goodneg', 'ground'],
    parts: [
      ['deadpos', 'Dead battery +', '1st: red clamp on the dead battery’s + post.'],
      ['goodpos', 'Good battery +', '2nd: the other red clamp on the good battery’s + post.'],
      ['goodneg', 'Good battery −', '3rd: black clamp on the good battery’s − post.'],
      ['ground', 'Bare metal on the dead car’s engine', 'Last: the other black clamp on bare metal on the dead car’s engine, away from the battery. The last clamp can spark, so keep it away from battery gas.'],
      ['deadneg', 'Dead battery −', 'Skip this one! Never put the last clamp on the dead battery’s − post: a spark there can ignite hydrogen gas from the battery.']],
    shapes: {
      deadpos: [['e', 120, 170, 62, 58]], deadneg: [['e', 470, 192, 62, 52]], goodpos: [['e', 655, 170, 62, 58]],
      goodneg: [['e', 1010, 192, 62, 52]], ground: [['e', 1325, 316, 72, 62]]
    } }
];
CC.photoOnly.forEach(function (x) {
  CC.photos[x.id] = { img: x.img, parts: x.shapes, labels: x.labels };
  CC.diagrams.push({ id: x.id, unit: x.unit, title: x.title, parts: x.parts, photoOnly: true, steps: x.steps });
});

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
  (ph.labels || []).forEach(function (l) { svg += '<text class="plbl" x="' + l[0] + '" y="' + l[1] + '" text-anchor="middle">' + l[2] + '</text>'; });
  return { id: d.id, unit: d.unit, title: d.title, vb: '0 0 1600 1000', svg: svg, parts: parts, cls: 'ph', all: d, steps: d.steps, photoOnly: d.photoOnly };
};

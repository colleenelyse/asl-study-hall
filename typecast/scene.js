// Typecast backstage scene (Colleen's composition brief, 2026-12-05).
// One virtual set, 1600 x 1000 "units". Every picture is placed by its VISIBLE edges (measured below), never stretched.
// Assemblies (each one position, one scale, its pieces placed relative to each other):
//   BackstageWall       the wall picture, full bleed behind everything
//   StageLight          batten pipe + fixture + beam from the lens               (left, back)
//   WindowAssembly      night street, blade signs, red marquee (today's show), frame, sill   (right, back)
//   CurtainAssembly     left + right curtains, shallow top border                  (both edges)
//   RoadCaseStack       big case on the floor, small case on its lid, stencils     (left, front)
//   StageManagerStation case + open script + headset resting on it               (right, front)
// Left assemblies hang off the left edge of the screen and right ones off the right edge, so a wider screen moves them
// apart instead of stretching them. When the game needs the room, an assembly slides out past the edge, then hides.
// Dev views: ?scene=debug (boxes, visible edges, anchors, floor line, layer order, the game's safe area), ?scene=only (no game).
(function () {
  var ROOT = document.getElementById('scene'); if (!ROOT) return;
  var DIR = 'backstage/';
  var Q = location.search, DEBUG = /[?&]scene=debug\b/.test(Q), ONLY = /[?&]scene=only\b/.test(Q);
  if (DEBUG) document.body.classList.add('scene-debug');
  if (ONLY) document.body.classList.add('scene-only');

  // Measured 2026-12-05 from the files (alpha > 24): image size, the visible object's box [x0, y0, x1, y1],
  // anchor points and surfaces, all in the picture's own pixels.
  var ASSETS = {
    light:   { src: '09-light.webp', w: 600, h: 700, box: [61, 15, 537, 645], anchors: { grip: [198, 77], lens: [330, 441] } },
    case1:   { src: '11-road-case-1.webp', w: 1200, h: 800, box: [65, 13, 1135, 788],
               anchors: { floor: [288, 788], lidFront: [660, 128] }, face: [234, 150, 1100, 610] },
    case2:   { src: '11-road-case-2.webp', w: 900, h: 560, box: [129, 78, 771, 491],
               anchors: { floor: [430, 487] }, face: [262, 128, 726, 462] },
    script:  { src: '12-script.webp', w: 1200, h: 800, box: [24, 34, 1185, 758], anchors: { rest: [600, 752] } },
    headset: { src: '13-headset.webp', w: 700, h: 600, box: [97, 18, 591, 582], anchors: { rest: [470, 560] } },
    curtainL: { src: '06-curtain-left.webp', w: 520, h: 2100, box: [0, 0, 515, 2091] },
    curtainR: { src: '07-curtain-right.webp', w: 644, h: 2100, box: [6, 0, 644, 2100] },
    valance: { src: '08-curtain-top.webp', w: 2400, h: 300, box: [0, 0, 2400, 168] }
  };
  var FLOOR = 975;      // the stage floor line, in units from the top of the set

  function div(cls, parent, style) { var d = document.createElement('div'); d.className = cls; if (style) d.setAttribute('style', style); if (parent) parent.appendChild(d); return d; }
  function px(n) { return Math.round(n * 10) / 10 + 'px'; }
  // place a picture so its VISIBLE box is `vw` units wide, with one of its anchors (or its visible bottom-left) at (x, y)
  function place(parent, name, vw, at, opt) {
    opt = opt || {}; var A = ASSETS[name], k = vw / (A.box[2] - A.box[0]);
    var ax = at.anchor ? A.anchors[at.anchor][0] : A.box[0], ay = at.anchor ? A.anchors[at.anchor][1] : A.box[3];
    var left = at.x - ax * k, top = at.y - ay * k;
    var p = div('piece ' + name + (opt.cls ? ' ' + opt.cls : ''), parent, 'left:' + px(left) + ';top:' + px(top) + ';width:' + px(A.w * k) + ';height:' + px(A.h * k) + ';z-index:' + (opt.z || 1));
    var im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; im.src = DIR + A.src; im.onerror = function () { p.style.display = 'none'; }; p.appendChild(im);
    p.dataset.label = name + ' (z ' + (opt.z || 1) + ')';
    if (DEBUG) {
      div('vis', p, 'left:' + px(A.box[0] * k) + ';top:' + px(A.box[1] * k) + ';width:' + px((A.box[2] - A.box[0]) * k) + ';height:' + px((A.box[3] - A.box[1]) * k));
      Object.keys(A.anchors || {}).forEach(function (n) { var d = div('anchor', p, 'left:' + px(A.anchors[n][0] * k) + ';top:' + px(A.anchors[n][1] * k)); d.dataset.label = n; });
    }
    // where things are, in set units, for the pieces that sit on or in front of this one
    p.geo = { left: left, top: top, k: k, pt: function (x, y) { return [left + x * k, top + y * k]; } };
    return p;
  }
  function frame(cls, z, label) { var f = div('frame ' + cls, ROOT, 'z-index:' + z); f.dataset.label = label + ' (layer ' + z + ')'; return f; }

  // ---------- BackstageWall ----------
  div('sc-wall', ROOT);

  // ---------- StageLight (left, behind the curtain's edge): a batten pipe, the fixture clamped to it, the beam from its lens ----------
  var LB = frame('sc-left back', 1, 'StageLight');
  div('batten', LB, 'left:-20px;top:58px;width:600px;height:11px');
  var lt = place(LB, 'light', 118, { anchor: 'grip', x: 352, y: 63 }, { z: 3 });
  var lens = lt.geo.pt(330, 441);
  div('beam', LB, 'left:' + px(lens[0] - 170) + ';top:' + px(lens[1] - 6) + ';width:340px;height:620px;z-index:2');
  div('lensglow', LB, 'left:' + px(lens[0] - 70) + ';top:' + px(lens[1] - 70) + ';width:140px;height:140px;z-index:4');

  // ---------- WindowAssembly (right, behind the right curtain): exterior, signs, today's marquee, frame and sill ----------
  // Drawn by the page until a clean exterior picture exists (the street pictures we have are the wide cream-marquee views).
  var RB = frame('sc-right back', 1, 'WindowAssembly');
  var win = div('win', RB, 'left:404px;top:150px;width:262px;height:400px');
  win.innerHTML =
    '<div class="ext">' +
      '<i class="sky"></i><i class="bld b1"></i><i class="bld b2"></i><i class="bld b3"></i><i class="bld b4"></i>' +
      '<div class="blade sf"><b>SCHOENFELD</b></div>' +
      '<div class="blade jc"><b>JACOBS</b></div>' +
      '<div class="mq"><b id="scMarquee"></b></div>' +
      '<i class="canopy"></i><i class="street"></i><i class="glass"></i>' +
    '</div>' +
    '<i class="fr"></i><i class="sill"></i>';
  win.addEventListener('click', function () { var c = document.getElementById('bsChip'); if (c) c.click(); });      // the Easter egg: Broadway Through the Years
  win.title = 'Broadway Through the Years';

  // ---------- CurtainAssembly (both edges, full height; the top border overlaps them) ----------
  var CU = div('sc-curtains', ROOT); CU.dataset.label = 'CurtainAssembly (layer 3)';
  var cl = document.createElement('img'); cl.className = 'cur l'; cl.alt = ''; cl.src = DIR + ASSETS.curtainL.src; CU.appendChild(cl);
  var cr = document.createElement('img'); cr.className = 'cur r'; cr.alt = ''; cr.src = DIR + ASSETS.curtainR.src; CU.appendChild(cr);
  div('sc-valance', ROOT).dataset.label = 'top border (layer 4)';

  // ---------- RoadCaseStack (left, in front of the curtain): big case on the floor, the small case ON its lid ----------
  var LF = frame('sc-left front', 5, 'RoadCaseStack');
  div('shadow', LF, 'left:20px;top:' + (FLOOR - 16) + 'px;width:320px;height:34px');
  var c1 = place(LF, 'case1', 292, { anchor: 'floor', x: 92, y: FLOOR }, { z: 2 });
  var lid = c1.geo.pt(660, 128);                                       // the middle of the big case's lid
  div('shadow lidshadow', LF, 'left:' + px(lid[0] - 125) + ';top:' + px(lid[1] - 12) + ';width:250px;height:22px;z-index:3');
  var c2 = place(LF, 'case2', 222, { anchor: 'floor', x: lid[0] - 10, y: lid[1] + 2 }, { z: 4 });
  stencil(LF, c1, ASSETS.case1.face, 'PROPS', 'SR', 6);
  stencil(LF, c2, ASSETS.case2.face, 'LX-014', '26° / 36°', 6);

  // ---------- StageManagerStation (right, in front of the curtain): a case as the work surface, the script on it, the headset on the script ----------
  var RF = frame('sc-right front', 5, 'StageManagerStation');
  div('shadow', RF, 'left:430px;top:' + (FLOOR - 16) + 'px;width:340px;height:34px');
  var c3 = place(RF, 'case1', 304, { anchor: 'floor', x: 600, y: FLOOR }, { z: 2 });
  var desk = c3.geo.pt(660, 124);
  var sc = place(RF, 'script', 232, { anchor: 'rest', x: desk[0] - 18, y: desk[1] + 14 }, { z: 4, cls: 'flat' });
  var page = sc.geo.pt(905, 600);                                      // the script's right-hand page, near its front
  place(RF, 'headset', 104, { anchor: 'rest', x: page[0] + 10, y: page[1] + 6 }, { z: 5 });
  stencil(RF, c3, ASSETS.case1.face, 'SM', 'STAGE LEFT', 3);

  function stencil(parent, piece, face, big, small, z) {
    var a = piece.geo.pt(face[0], face[1]), b = piece.geo.pt(face[2], face[3]);
    var s = div('stencil', parent, 'left:' + px(a[0]) + ';top:' + px(a[1]) + ';width:' + px(b[0] - a[0]) + ';height:' + px(b[1] - a[1]) + ';z-index:' + z);
    s.innerHTML = '<b></b><small></small>'; s.firstChild.textContent = big; s.lastChild.textContent = small;
  }

  // ---------- floor line and the game's safe area (debug only) ----------
  [LF, RF].forEach(function (f) { div('floorline', f, 'top:' + FLOOR + 'px'); });
  var safe = div('safe', document.body); safe.setAttribute('aria-hidden', 'true');

  // ---------- today's show on the red marquee (backstage.js chooses it) ----------
  function marquee() {
    var m = document.getElementById('scMarquee'), f = window.Backstage && window.Backstage.feature;
    if (!m) return; m.textContent = f ? f.title : 'Tonight';
    var box = m.parentNode, size = 30; m.style.fontSize = size + 'px';
    while (size > 9 && (m.scrollWidth > box.clientWidth - 14 || m.scrollHeight > box.clientHeight - 8)) { size -= 1; m.style.fontSize = size + 'px'; }
  }
  marquee();

  // ---------- one scale for the whole set; the side assemblies make way for the game ----------
  var app = document.getElementById('app');
  var NEED = { lb: 470, rb: 412, lf: 360, rf: 340 };                  // units each assembly reaches in from its screen edge
  function layout() {
    var vw = innerWidth, vh = innerHeight, s = Math.min(vw / 1600, vh / 1000);
    var r = app ? app.getBoundingClientRect() : { left: vw / 2, right: vw / 2 };
    var gut = Math.max(0, Math.min(r.left, vw - r.right)) / s;        // room beside the game, in units
    ROOT.style.setProperty('--s', s);
    Object.keys(NEED).forEach(function (k) {
      var off = Math.min(0, gut + 12 - NEED[k]);                       // slide out past the edge by what's missing
      ROOT.style.setProperty('--off-' + k, (off * s).toFixed(1) + 'px');
      ROOT.classList.toggle('hide-' + k, vw < 760 || -off > NEED[k] * .35);
    });
    ROOT.classList.toggle('phone', vw < 760);
    document.body.classList.toggle('no-window', ROOT.classList.contains('hide-rb'));      // then the chip under the title opens Broadway Through the Years
    if (DEBUG) { safe.style.cssText = 'left:' + r.left + 'px;width:' + (r.right - r.left) + 'px'; }
  }
  var queued = false;
  function soon() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; layout(); }); }
  layout(); addEventListener('resize', soon);
  if (app && window.MutationObserver) new MutationObserver(soon).observe(app, { childList: true, subtree: false });
  setTimeout(layout, 300);
})();

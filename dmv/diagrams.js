/* Illinois permit course: our own flat SVG diagrams.
   Each function returns one <svg> string. ES5 only, string concatenation.
   Lit flashing elements carry class="flash" (the page animates .flash). */
(function () {
  var NS = 'http:' + '/' + '/www.w3.org/2000/svg';
  var INK = '#1d2333', ROAD = '#5b6270', GRASS = '#cfe3c4', YEL = '#f2c230', WHITE = '#ffffff';
  var WALK = '#d9d4c7', CURB = '#c9c2b3';

  function svg(w, h, label, inner) {
    return '<svg xmlns="' + NS + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '"' +
      ' font-family="Arial, Helvetica, sans-serif">' +
      '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="16" fill="#e9edf5"/>' + inner + '</svg>';
  }
  function r(x, y, w, h, fill, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>';
  }
  function ln(x1, y1, x2, y2, color, w, extra) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + color + '" stroke-width="' + w + '"' + (extra ? ' ' + extra : '') + '/>';
  }
  function t(x, y, s, size, anchor, bold, fill) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 13) + '" text-anchor="' + (anchor || 'middle') + '"' +
      (bold ? ' font-weight="bold"' : '') + ' fill="' + (fill || INK) + '">' + s + '</text>';
  }
  function pill(x, y, s, color) {
    var w = Math.round(s.replace(/&#\d+;/g, 'x').length * 6.8 + 12);
    return '<rect x="' + (x - w / 2) + '" y="' + (y - 13) + '" width="' + w + '" height="18" rx="9" fill="#ffffff" stroke="' + (color || INK) + '" stroke-width="1"/>' +
      t(x, y, s, 12, 'middle', true, color || INK);
  }
  function head(x, y, ang, color, size) {
    var a = ang * Math.PI / 180, s = size || 9;
    var p1 = [x, y];
    var p2 = [x - s * Math.cos(a) + s * 0.6 * Math.sin(a), y - s * Math.sin(a) - s * 0.6 * Math.cos(a)];
    var p3 = [x - s * Math.cos(a) - s * 0.6 * Math.sin(a), y - s * Math.sin(a) + s * 0.6 * Math.cos(a)];
    function f(p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }
    return '<polygon points="' + f(p1) + ' ' + f(p2) + ' ' + f(p3) + '" fill="' + color + '"/>';
  }
  function arrow(x1, y1, x2, y2, color, w, dash) {
    var ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    var a = ang * Math.PI / 180, back = (w || 3) * 2.2;
    return ln(x1, y1, (x2 - back * Math.cos(a)).toFixed(1), (y2 - back * Math.sin(a)).toFixed(1), color, w || 3,
      'stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '')) + head(x2, y2, ang, color, (w || 3) * 3.2);
  }
  /* top-down car; rot 0 = facing up (north), 90 = east, 180 = south, 270 = west */
  function car(x, y, rot, color, lbl) {
    var s = '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' +
      '<rect x="-9" y="-16" width="18" height="32" rx="5" fill="' + color + '" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<rect x="-7" y="-10" width="14" height="6" rx="2" fill="#cfe6ff"/>' +
      '<rect x="-7" y="8" width="14" height="4" rx="1.5" fill="#cfe6ff"/></g>';
    if (lbl) {
      s += '<circle cx="' + x + '" cy="' + y + '" r="7.5" fill="#ffffff" stroke="' + INK + '" stroke-width="1"/>' +
        t(x, y + 4.5, lbl, 12, 'middle', true);
    }
    return s;
  }
  function stopSign(x, y, rr) {
    var p = [], i, a;
    rr = rr || 8;
    for (i = 0; i < 8; i++) {
      a = (22.5 + i * 45) * Math.PI / 180;
      p.push((x + rr * Math.cos(a)).toFixed(1) + ',' + (y + rr * Math.sin(a)).toFixed(1));
    }
    return '<polygon points="' + p.join(' ') + '" fill="#d62828" stroke="#ffffff" stroke-width="1.5"/>';
  }
  function bracketH(x1, x2, y, color) {
    var c = color || INK;
    return ln(x1, y, x2, y, c, 1.8) + ln(x1, y - 5, x1, y + 5, c, 1.8) + ln(x2, y - 5, x2, y + 5, c, 1.8);
  }
  function check(x, y) {
    return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#2e9e4f"/>' +
      '<polyline points="' + (x - 4.5) + ',' + y + ' ' + (x - 1) + ',' + (y + 4) + ' ' + (x + 5) + ',' + (y - 4) + '" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function xMark(x, y) {
    return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#d62828"/>' +
      ln(x - 4, y - 4, x + 4, y + 4, '#ffffff', 2.4, 'stroke-linecap="round"') + ln(x + 4, y - 4, x - 4, y + 4, '#ffffff', 2.4, 'stroke-linecap="round"');
  }
  function person(x, y, color) {
    return '<circle cx="' + x + '" cy="' + (y - 7) + '" r="3.6" fill="' + (color || INK) + '"/>' +
      '<rect x="' + (x - 3.5) + '" y="' + (y - 3) + '" width="7" height="10" rx="3" fill="' + (color || INK) + '"/>';
  }
  /* four-way intersection base used by two diagrams */
  function crossroads() {
    return r(8, 8, 344, 192, GRASS, 'rx="10"') +
      r(150, 8, 60, 192, ROAD) + r(8, 70, 344, 60, ROAD) +
      ln(180, 8, 180, 70, YEL, 2.5) + ln(180, 130, 180, 200, YEL, 2.5) +
      ln(8, 100, 150, 100, YEL, 2.5) + ln(210, 100, 352, 100, YEL, 2.5) +
      ln(180, 137, 210, 137, WHITE, 3) + ln(150, 63, 180, 63, WHITE, 3) +
      ln(143, 100, 143, 130, WHITE, 3) + ln(217, 70, 217, 100, WHITE, 3);
  }

  var D = {};

  D['dark-signal'] = function () {
    var s = crossroads(), pos = [[230, 50], [130, 50], [130, 150], [230, 150]], i, p;
    for (i = 0; i < pos.length; i++) {
      p = pos[i];
      s += r(p[0] - 7, p[1] - 17, 14, 34, '#2b2f38', 'rx="3"') +
        '<circle cx="' + p[0] + '" cy="' + (p[1] - 10) + '" r="4.5" fill="#868c97"/>' +
        '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="#868c97"/>' +
        '<circle cx="' + p[0] + '" cy="' + (p[1] + 10) + '" r="4.5" fill="#868c97"/>';
    }
    s += t(290, 40, 'Lights dark', 12, 'middle', true) + ln(262, 44, 240, 48, INK, 1.2);
    s += car(195, 162, 0, '#3f7fd9') + car(165, 38, 180, '#e0663a') + car(118, 115, 90, '#8a5cc9') + car(242, 85, 270, '#2e9e4f');
    s += t(180, 226, 'Signal not working = all-way stop', 14, 'middle', true);
    return svg(360, 240, 'Four-way intersection with all traffic lights dark. A car is stopped at each of the four stop lines. Signal not working equals all-way stop.', s);
  };

  D['walk-signals'] = function () {
    var s = '', xs = [18, 133, 248], i, cx, cy = 80;
    function hand(cx, cy) {
      return '<g fill="#ff8a1f">' +
        r(cx - 13, cy - 6, 26, 28, '#ff8a1f', 'rx="7"') +
        r(cx - 13, cy - 24, 6, 22, '#ff8a1f', 'rx="3"') + r(cx - 6, cy - 30, 6, 28, '#ff8a1f', 'rx="3"') +
        r(cx + 1, cy - 29, 6, 27, '#ff8a1f', 'rx="3"') + r(cx + 8, cy - 23, 5.5, 21, '#ff8a1f', 'rx="2.75"') +
        r(cx - 20, cy - 2, 7, 18, '#ff8a1f', 'rx="3.5" transform="rotate(-38 ' + (cx - 13) + ' ' + (cy + 12) + ')"') + '</g>';
    }
    for (i = 0; i < 3; i++) s += r(xs[i], 26, 94, 108, '#23262e', 'rx="12"');
    cx = xs[0] + 47;
    s += '<g stroke="#f4f4f4" stroke-width="6" stroke-linecap="round" fill="none">' +
      '<circle cx="' + (cx + 4) + '" cy="' + (cy - 30) + '" r="6" fill="#f4f4f4" stroke="none"/>' +
      ln(cx + 2, cy - 20, cx - 2, cy + 6, '#f4f4f4', 6) +
      ln(cx + 1, cy - 15, cx - 12, cy - 3, '#f4f4f4', 5) + ln(cx + 1, cy - 15, cx + 13, cy - 6, '#f4f4f4', 5) +
      ln(cx - 2, cy + 6, cx - 13, cy + 30, '#f4f4f4', 6) + ln(cx - 2, cy + 6, cx + 11, cy + 30, '#f4f4f4', 6) + '</g>';
    cx = xs[1] + 47;
    s += '<g class="flash">' + hand(cx, cy + 4) + '</g>' +
      '<g stroke="#ff8a1f" stroke-width="3" fill="none" stroke-linecap="round">' +
      '<path d="M' + (cx - 33) + ' ' + (cy - 16) + ' q -8 18 0 36"/><path d="M' + (cx + 33) + ' ' + (cy - 16) + ' q 8 18 0 36"/></g>';
    cx = xs[2] + 47;
    s += hand(cx, cy + 4);
    s += t(65, 156, 'WALK', 13, 'middle', true) + t(65, 174, 'You may cross', 12);
    s += t(180, 156, 'FLASHING:', 13, 'middle', true) + t(180, 172, 'DON&#8217;T START', 13, 'middle', true) +
      t(180, 192, 'Already crossing?', 12) + t(180, 207, 'Keep going.', 12);
    s += t(295, 156, 'DON&#8217;T WALK', 13, 'middle', true) + t(295, 174, 'Steady hand:', 12) + t(295, 189, 'do not enter', 12);
    return svg(360, 240, 'Three pedestrian signals: a white walking person means WALK; a flashing orange upraised hand means do not start crossing; a steady orange upraised hand means do not walk.', s);
  };

  D['lane-signals'] = function () {
    var s = '', cxs = [70, 180, 290], cy = 47, i, c;
    s += r(8, 110, 344, 122, GRASS, 'rx="8"');
    s += '<polygon points="150,110 210,110 350,232 10,232" fill="' + ROAD + '"/>';
    s += ln(170, 110, 123, 232, WHITE, 3, 'stroke-dasharray="12 10"') + ln(190, 110, 237, 232, WHITE, 3, 'stroke-dasharray="12 10"');
    s += ln(152, 110, 16, 232, WHITE, 2) + ln(208, 110, 344, 232, WHITE, 2);
    s += r(13, 14, 334, 8, '#7d8592') + r(13, 14, 7, 116, '#7d8592') + r(340, 14, 7, 116, '#7d8592');
    for (i = 0; i < 3; i++) { c = cxs[i]; s += r(c - 26, 22, 52, 46, '#23262e', 'rx="6"'); }
    c = cxs[0];
    s += ln(c - 13, cy - 13, c + 13, cy + 13, '#e53935', 6, 'stroke-linecap="round"') + ln(c + 13, cy - 13, c - 13, cy + 13, '#e53935', 6, 'stroke-linecap="round"');
    c = cxs[1];
    s += ln(c - 13, cy - 13, c + 13, cy + 13, '#f6c026', 6, 'stroke-linecap="round"') + ln(c + 13, cy - 13, c - 13, cy + 13, '#f6c026', 6, 'stroke-linecap="round"');
    c = cxs[2];
    s += ln(c, cy - 16, c, cy + 4, '#34c759', 6, 'stroke-linecap="round"') + '<polygon points="' + (c - 12) + ',' + (cy + 1) + ' ' + (c + 12) + ',' + (cy + 1) + ' ' + c + ',' + (cy + 17) + '" fill="#34c759"/>';
    s += t(70, 86, 'Red X', 12, 'middle', true) + t(70, 101, 'Never drive here', 12);
    s += t(180, 86, 'Yellow X', 12, 'middle', true) + t(180, 101, 'Leave this lane', 12);
    s += t(290, 86, 'Green arrow', 12, 'middle', true) + t(290, 101, 'OK to use', 12);
    return svg(360, 240, 'A three-lane highway seen from the driver seat with a signal over each lane: red X over the left lane, never drive here; yellow X over the middle lane, leave this lane; green downward arrow over the right lane, OK to use.', s);
  };

  D['white-lines'] = function () {
    var s = '', i, xs = [45, 105, 165];
    s += r(8, 8, 196, 224, GRASS, 'rx="10"') + r(15, 8, 180, 224, ROAD);
    s += ln(75, 8, 75, 232, WHITE, 3, 'stroke-dasharray="14 12"') + ln(135, 8, 135, 232, WHITE, 3) + ln(190, 8, 190, 232, WHITE, 3);
    for (i = 0; i < 3; i++) { s += arrow(xs[i], 205, xs[i], 170, WHITE, 3); s += arrow(xs[i], 60, xs[i], 25, WHITE, 3); }
    s += car(105, 110, 0, '#3f7fd9');
    function badge(x, y, n) {
      return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="' + INK + '" stroke="#ffffff" stroke-width="2"/>' + t(x, y + 4.5, n, 12, 'middle', true, '#ffffff');
    }
    s += badge(75, 150, '1') + badge(135, 150, '2') + badge(190, 150, '3');
    s += badge(224, 26, '1') + t(240, 30, 'Broken white', 13, 'start', true) + t(240, 46, 'OK to cross to', 12, 'start') + t(240, 60, 'change lanes', 12, 'start');
    s += badge(224, 84, '2') + t(240, 88, 'Solid white', 13, 'start', true) + t(240, 104, 'Crossing discouraged', 12, 'start');
    s += badge(224, 128, '3') + t(240, 132, 'Edge line', 13, 'start', true) + t(240, 148, 'Road edge', 12, 'start');
    s += r(212, 164, 180, 68, '#ffffff', 'rx="8" stroke="#b9c1cf"') + r(220, 170, 76, 56, ROAD);
    s += ln(255, 170, 255, 226, WHITE, 2.5) + ln(261, 170, 261, 226, WHITE, 2.5);
    s += arrow(237, 216, 237, 184, WHITE, 2.5) + arrow(279, 216, 279, 184, WHITE, 2.5);
    s += t(304, 188, 'Double solid', 12, 'start', true) + t(304, 202, 'white:', 12, 'start', true) + t(304, 218, 'Do not cross', 12, 'start');
    return svg(400, 240, 'Top-down road with three lanes going the same way. Line 1, broken white: OK to cross to change lanes. Line 2, solid white: crossing discouraged. Line 3, solid white edge line: road edge. Inset: double solid white lines, do not cross.', s);
  };

  D['yellow-lines'] = function () {
    var s = '';
    s += r(8, 8, 344, 224, GRASS, 'rx="10"') + r(110, 8, 140, 224, ROAD);
    s += ln(115, 8, 115, 232, WHITE, 2.5) + ln(245, 8, 245, 232, WHITE, 2.5);
    s += ln(176, 8, 176, 232, YEL, 3.5) + ln(184, 8, 184, 232, YEL, 3.5, 'stroke-dasharray="14 10"');
    s += car(215, 175, 0, '#3f7fd9') + car(145, 60, 180, '#e0663a');
    s += arrow(215, 70, 215, 30, WHITE, 3) + arrow(145, 170, 145, 210, WHITE, 3);
    s += ln(258, 112, 188, 112, INK, 1.3) + '<circle cx="186" cy="112" r="3" fill="' + INK + '"/>';
    s += t(262, 108, 'You may pass', 13, 'start', true) + t(262, 124, 'Broken line on', 12, 'start') + t(262, 138, 'your side', 12, 'start');
    s += ln(102, 132, 172, 132, INK, 1.3) + '<circle cx="174" cy="132" r="3" fill="' + INK + '"/>';
    s += t(98, 128, 'No passing', 13, 'end', true) + t(98, 144, 'Solid line on', 12, 'end') + t(98, 158, 'your side', 12, 'end');
    return svg(360, 240, 'Two-lane road, one lane going up and one going down, with a solid yellow line and a broken yellow line side by side in the center. The broken line is on the side of the upward car: you may pass. The solid line is on the side of the downward car: no passing.', s);
  };

  D['four-way-stop'] = function () {
    var s = crossroads();
    s += stopSign(226, 148) + stopSign(226, 52) + stopSign(134, 52) + stopSign(134, 148);
    s += arrow(222, 85, 70, 85, '#2e9e4f', 3.5, '8 6');
    s += car(195, 160, 0, '#3f7fd9', 'A') + car(240, 85, 270, '#e0663a', 'B');
    s += t(70, 60, 'B goes first', 13, 'middle', true, '#1f7a3a');
    s += t(282, 166, 'A waits', 13, 'middle', true) + t(282, 182, '(B is on A&#8217;s right)', 12);
    s += t(180, 226, 'Arrived together: left yields to right.', 14, 'middle', true);
    return svg(360, 240, 'Four-way stop seen from above with a stop sign at each corner. Car A from the south and Car B from the east arrive together. B is on A right, so B goes first and A waits. Arrived together: left yields to right.', s);
  };

  D['t-intersection-driveway'] = function () {
    var s = '';
    s += r(8, 8, 168, 224, GRASS, 'rx="10"') + r(184, 8, 168, 224, GRASS, 'rx="10"');
    s += t(92, 28, 'T-intersection', 13, 'middle', true) + t(268, 28, 'Driveway', 13, 'middle', true);
    s += r(8, 40, 168, 60, ROAD) + r(62, 100, 60, 96, ROAD);
    s += ln(8, 70, 176, 70, YEL, 2.5) + ln(92, 100, 92, 196, YEL, 2.5);
    s += car(40, 85, 90, '#3f7fd9', 'A') + arrow(58, 85, 84, 85, WHITE, 2.5);
    s += car(107, 132, 0, '#e0663a', 'B') + ln(93, 112, 121, 112, WHITE, 2.5, 'stroke-dasharray="4 3"');
    s += t(92, 214, 'B&#8217;s road ends:', 12, 'middle', true) + t(92, 228, 'B yields to A', 12, 'middle', true);
    s += r(184, 40, 168, 60, ROAD) + ln(184, 70, 352, 70, YEL, 2.5);
    s += r(184, 100, 168, 16, WALK) + ln(184, 100, 352, 100, '#8d8676', 2);
    s += r(248, 100, 40, 90, '#9aa0aa') + r(240, 190, 56, 6, '#8d8676');
    s += t(322, 112, 'Sidewalk', 12, 'middle', false);
    s += ln(250, 120, 286, 120, '#d62828', 3);
    s += car(268, 141, 0, '#e0663a', 'B');
    s += car(214, 85, 90, '#3f7fd9', 'A') + arrow(232, 85, 262, 85, WHITE, 2.5);
    s += t(268, 214, 'B stops before', 12, 'middle', true) + t(268, 228, 'the sidewalk', 12, 'middle', true);
    return svg(360, 240, 'Left: a T-intersection; Car A drives on the through road while Car B waits on the road that ends. Right: Car B stops in a driveway before the sidewalk while Car A drives past on the street.', s);
  };

  D['hand-signals'] = function () {
    var s = '', i, ox, skin = '#e0a77a';
    var labs = [['Right turn', 'Arm up'], ['Left turn', 'Arm straight out'], ['Slow or stop', 'Arm down']];
    s += t(180, 24, 'Driver&#8217;s left arm, seen from behind the car', 12, 'middle', true);
    for (i = 0; i < 3; i++) {
      ox = i * 120;
      if (i) s += ln(ox, 36, ox, 228, '#c9d0dc', 1);
      s += r(ox + 8, 176, 104, 4, '#9aa0aa', 'rx="2"');
      s += r(ox + 56, 160, 12, 16, '#2b2f38', 'rx="3"') + r(ox + 96, 160, 12, 16, '#2b2f38', 'rx="3"');
      s += '<polygon points="' + (ox + 58) + ',122 ' + (ox + 65) + ',92 ' + (ox + 99) + ',92 ' + (ox + 106) + ',122" fill="#4a7bd0"/>';
      s += '<polygon points="' + (ox + 67) + ',97 ' + (ox + 97) + ',97 ' + (ox + 101) + ',118 ' + (ox + 63) + ',118" fill="#cfe6ff"/>';
      s += '<circle cx="' + (ox + 74) + '" cy="108" r="6.5" fill="#5a4636"/>';
      s += r(ox + 50, 120, 64, 44, '#4a7bd0', 'rx="8"');
      s += r(ox + 54, 128, 9, 7, '#d62828', 'rx="2"') + r(ox + 101, 128, 9, 7, '#d62828', 'rx="2"');
      s += r(ox + 70, 140, 24, 10, '#f4f4f4', 'rx="2"');
      s += '<g stroke="' + skin + '" stroke-width="7" stroke-linecap="round" fill="none">';
      if (i === 0) s += '<polyline points="' + (ox + 64) + ',110 ' + (ox + 30) + ',110 ' + (ox + 30) + ',74"/>';
      if (i === 1) s += '<polyline points="' + (ox + 64) + ',110 ' + (ox + 10) + ',110"/>';
      if (i === 2) s += '<polyline points="' + (ox + 64) + ',110 ' + (ox + 30) + ',110 ' + (ox + 30) + ',146"/>';
      s += '</g>';
      if (i === 0) s += '<circle cx="' + (ox + 30) + '" cy="70" r="5.5" fill="' + skin + '"/>';
      if (i === 1) s += '<circle cx="' + (ox + 7) + '" cy="110" r="5.5" fill="' + skin + '"/>';
      if (i === 2) s += '<circle cx="' + (ox + 30) + '" cy="150" r="5.5" fill="' + skin + '"/>';
      s += t(ox + 60, 202, labs[i][0], 13, 'middle', true) + t(ox + 60, 219, labs[i][1], 12);
    }
    return svg(360, 240, 'Hand signals with the driver left arm, seen from behind the car: right turn, arm bent up; left turn, arm straight out; slow or stop, arm bent down.', s);
  };

  D['passing'] = function () {
    var s = '';
    s += r(8, 40, 404, 152, GRASS, 'rx="10"') + r(8, 70, 404, 100, ROAD);
    s += ln(8, 74, 412, 74, WHITE, 2) + ln(8, 166, 412, 166, WHITE, 2) + ln(8, 120, 412, 120, YEL, 3, 'stroke-dasharray="14 10"');
    s += '<path d="M28 145 Q70 97 125 97 L190 97 Q222 97 236 122" fill="none" stroke="#3f7fd9" stroke-width="2.5" stroke-dasharray="7 5"/>';
    s += ln(240, 132, 96, 140, INK, 1.4, 'stroke-dasharray="4 4"') + ln(240, 132, 96, 152, INK, 1.4, 'stroke-dasharray="4 4"');
    s += car(110, 145, 90, '#e0663a') + car(245, 133, 105, '#3f7fd9') + car(385, 95, 270, '#2e9e4f');
    s += bracketH(262, 369, 56) + t(315, 50, 'at least 200 feet', 13, 'middle', true);
    s += t(110, 186, 'See the whole car you passed', 12, 'middle', true) + t(110, 201, 'in your rearview mirror', 12, 'middle', true);
    s += t(385, 186, 'Oncoming', 12, 'middle');
    s += t(210, 226, 'Back in your lane before you get within 200 feet of an oncoming car.', 12);
    return svg(420, 240, 'Two-lane road from above. A blue car has passed a red car and is moving back into the right lane; dashed lines show the whole red car in its rearview mirror. An oncoming car is ahead, at least 200 feet away.', s);
  };

  D['move-over'] = function () {
    var s = '';
    s += r(8, 30, 384, 160, GRASS, 'rx="10"') + r(8, 60, 384, 80, ROAD) + r(8, 140, 384, 34, '#8a909b');
    s += ln(8, 64, 392, 64, YEL, 2.5) + ln(8, 100, 392, 100, WHITE, 3, 'stroke-dasharray="14 12"') + ln(8, 140, 392, 140, WHITE, 3);
    s += arrow(320, 80, 360, 80, WHITE, 2.5) + arrow(320, 120, 360, 120, WHITE, 2.5);
    s += '<path d="M40 120 Q105 120 135 100 Q160 82 188 81" fill="none" stroke="#2e9e4f" stroke-width="3" stroke-dasharray="8 5"/>';
    s += car(210, 81, 90, '#3f7fd9');
    s += t(110, 50, 'Move over a lane', 13, 'middle', true, '#1f6b35');
    s += car(270, 157, 90, '#f4f4f4');
    s += r(266, 148, 8, 9, '#d62828', 'class="flash"') + r(266, 157, 8, 9, '#1f5fd1');
    s += '<circle cx="270" cy="150" r="12" fill="#d62828" opacity=".25" class="flash"/>';
    s += t(296, 161, 'Lights flashing', 12, 'start', true);
    s += bracketH(60, 270, 196) + t(165, 214, '500 feet: no photos or phone', 13, 'middle', true);
    s += t(200, 233, 'Always slow down. Can&#8217;t change lanes? Slow even more.', 12);
    return svg(400, 240, 'Two-lane highway going one way. A police car with flashing lights is stopped on the right shoulder. A car has moved from the right lane to the left lane to pass it. Within 500 feet: no photos or phone.', s);
  };

  D['school-bus'] = function () {
    var s = '';
    function bus(cx, y1, y2) {
      var b = '';
      b += r(cx - 13, y1, 26, y2 - y1, '#f5b800', 'rx="4" stroke="' + INK + '" stroke-width="1.2"');
      b += r(cx - 10, y2 - 9, 20, 6, '#2b2f38', 'rx="2"');
      b += ln(cx - 13, y1 + 14, cx + 13, y1 + 14, INK, 0.8) + ln(cx - 13, y1 + 30, cx + 13, y1 + 30, INK, 0.8) + ln(cx - 13, y1 + 46, cx + 13, y1 + 46, INK, 0.8);
      b += '<g class="flash"><circle cx="' + (cx - 9) + '" cy="' + (y2 - 1) + '" r="3.2" fill="#ff2a2a"/><circle cx="' + (cx + 9) + '" cy="' + (y2 - 1) + '" r="3.2" fill="#ff2a2a"/>' +
        '<circle cx="' + (cx - 9) + '" cy="' + (y1 + 1) + '" r="3.2" fill="#ff2a2a"/><circle cx="' + (cx + 9) + '" cy="' + (y1 + 1) + '" r="3.2" fill="#ff2a2a"/></g>';
      b += ln(cx + 13, y2 - 18, cx + 20, y2 - 18, INK, 2) + stopSign(cx + 26, y2 - 18, 7);
      return b;
    }
    s += r(8, 8, 168, 192, GRASS, 'rx="10"') + r(184, 8, 168, 192, GRASS, 'rx="10"');
    s += r(40, 8, 100, 192, ROAD) + ln(90, 8, 90, 200, YEL, 2.5, 'stroke-dasharray="12 8"');
    s += bus(65, 72, 140);
    s += car(65, 40, 180, '#8a5cc9') + ln(56, 62, 74, 62, '#d62828', 3.5);
    s += car(115, 178, 0, '#3f7fd9') + ln(106, 156, 124, 156, '#d62828', 3.5);
    s += t(92, 222, 'Two lanes: everyone stops.', 12, 'middle', true);
    s += r(192, 8, 156, 192, ROAD);
    s += ln(231, 8, 231, 200, WHITE, 2.5, 'stroke-dasharray="12 10"') + ln(309, 8, 309, 200, WHITE, 2.5, 'stroke-dasharray="12 10"');
    s += ln(268, 8, 268, 200, YEL, 2.5) + ln(273, 8, 273, 200, YEL, 2.5);
    s += bus(211, 62, 130);
    s += car(290, 120, 0, '#2e9e4f') + arrow(290, 100, 290, 62, '#2e9e4f', 3);
    s += t(268, 214, 'Four lanes, other direction:', 12, 'middle', true) + t(268, 229, 'you may go.', 12, 'middle', true);
    return svg(360, 240, 'Left: two-lane road with a school bus stopped, stop arm out; the car behind it and the car coming the other way both stop. Two lanes: everyone stops. Right: four-lane road; a car on the other side going the opposite way keeps moving. Four lanes, other direction: you may go.', s);
  };

  D['stalled-on-tracks'] = function () {
    var s = '', x;
    s += r(8, 8, 344, 194, GRASS, 'rx="10"') + r(8, 98, 344, 34, '#b8aa96');
    for (x = 12; x < 352; x += 12) s += r(x, 99, 5, 32, '#7a5a3a');
    s += r(160, 8, 70, 194, ROAD) + ln(195, 8, 195, 98, YEL, 2.5) + ln(195, 132, 195, 202, YEL, 2.5);
    s += ln(8, 106, 352, 106, '#6b6b6b', 3) + ln(8, 124, 352, 124, '#6b6b6b', 3);
    s += r(10, 101, 84, 28, '#d64545', 'rx="5" stroke="' + INK + '" stroke-width="1.2"') + r(74, 105, 14, 20, '#cfe6ff', 'rx="2"') +
      '<circle cx="93" cy="115" r="3" fill="#fff4a0"/>';
    s += t(52, 88, 'Train', 13, 'middle', true) + arrow(80, 84, 120, 84, INK, 2.5);
    s += car(212, 115, 0, '#3f7fd9');
    s += arrow(200, 98, 126, 24, '#2e9e4f', 3, '8 6');
    s += person(178, 80, INK) + person(160, 62, INK) + person(142, 44, INK);
    s += '<path d="M174 98 A26 26 0 0 1 181.6 79.6" fill="none" stroke="' + INK + '" stroke-width="1.5"/>';
    s += ln(200, 98, 166, 98, INK, 1.2, 'stroke-dasharray="3 3"');
    s += t(158, 92, '45&#176;', 12, 'end', true);
    s += ln(248, 96, 248, 54, '#6b6b6b', 3);
    s += ln(238, 50, 258, 62, '#ffffff', 5) + ln(258, 50, 238, 62, '#ffffff', 5) + ln(238, 50, 258, 62, INK, 0.8) + ln(258, 50, 238, 62, INK, 0.8);
    s += r(240, 68, 16, 12, '#1f5fd1', 'rx="2"');
    s += t(264, 74, 'Blue sign:', 12, 'start', true) + t(264, 88, 'call the number', 12, 'start');
    s += t(180, 220, 'Get out. Call 911.', 13, 'middle', true) + t(180, 235, 'Walk away at 45&#176;, toward the train.', 12, 'middle', true);
    return svg(360, 240, 'A car stalled on railroad tracks with a train coming from the left. People walk away from the car at a 45 degree angle toward the side the train is coming from. A blue sign on the crossing post gives the railroad emergency number.', s);
  };

  D['hill-parking'] = function () {
    var s = '', i, ox;
    var titles = ['Downhill', 'Uphill with curb', 'No curb'];
    var caps = [['Turn wheels', 'toward the curb'], ['Turn wheels', 'away from curb'], ['Turn wheels', 'to the right']];
    var ang = [20, -20, 20], wheel = [25, -25, 25];
    function sideCar(gx, gy, a) {
      return '<g transform="translate(' + gx + ' ' + gy + ') rotate(' + a + ') translate(0 -7)">' +
        '<polygon points="-26,-14 -18,-27 6,-27 16,-14" fill="#4a7bd0" stroke="' + INK + '" stroke-width="1"/>' +
        '<polygon points="-22,-15 -16,-24 -6,-24 -6,-15" fill="#cfe6ff"/><polygon points="-3,-15 -3,-24 4,-24 12,-15" fill="#cfe6ff"/>' +
        '<rect x="-34" y="-15" width="68" height="14" rx="5" fill="#4a7bd0" stroke="' + INK + '" stroke-width="1"/>' +
        '<rect x="29" y="-12" width="5" height="4" rx="1" fill="#fff4a0"/><rect x="-34" y="-12" width="4" height="4" rx="1" fill="#d62828"/>' +
        '<circle cx="-20" cy="0" r="7" fill="#2b2f38"/><circle cx="20" cy="0" r="7" fill="#2b2f38"/>' +
        '<circle cx="-20" cy="0" r="2.5" fill="#c9d0dc"/><circle cx="20" cy="0" r="2.5" fill="#c9d0dc"/></g>';
    }
    for (i = 0; i < 3; i++) {
      ox = i * 120;
      if (i) s += ln(ox, 10, ox, 232, '#c9d0dc', 1);
      s += t(ox + 60, 22, titles[i], 13, 'middle', true);
      var yL = ang[i] > 0 ? 52 : 90, yR = ang[i] > 0 ? 90 : 52;
      if (i < 2) s += '<polygon points="' + (ox + 8) + ',' + (yL - 6) + ' ' + (ox + 112) + ',' + (yR - 6) + ' ' + (ox + 112) + ',' + yR + ' ' + (ox + 8) + ',' + yL + '" fill="' + CURB + '" stroke="#8d8676" stroke-width="1"/>';
      else s += '<polygon points="' + (ox + 8) + ',' + (yL - 6) + ' ' + (ox + 112) + ',' + (yR - 6) + ' ' + (ox + 112) + ',' + yR + ' ' + (ox + 8) + ',' + yL + '" fill="#7cbf6a"/>';
      s += '<polygon points="' + (ox + 8) + ',' + yL + ' ' + (ox + 112) + ',' + yR + ' ' + (ox + 112) + ',106 ' + (ox + 8) + ',106" fill="' + ROAD + '"/>';
      s += sideCar(ox + 60, (yL + yR) / 2, ang[i]);
      s += r(ox + 14, 116, 64, 82, ROAD, 'rx="4"');
      s += r(ox + 78, 116, 10, 82, i < 2 ? CURB : '#7cbf6a', i < 2 ? 'stroke="#8d8676" stroke-width="1"' : '');
      s += t(ox + 100, 160, i < 2 ? 'curb' : 'edge', 12, 'middle', false, INK).replace('<text ', '<text transform="rotate(90 ' + (ox + 100) + ' 156)" ');
      s += '<g transform="translate(' + (ox + 46) + ' 158)">' +
        '<rect x="-15" y="-34" width="30" height="66" rx="8" fill="#4a7bd0" stroke="' + INK + '" stroke-width="1"/>' +
        '<rect x="-11" y="-20" width="22" height="9" rx="2" fill="#cfe6ff"/>' +
        '<rect x="-23" y="10" width="7" height="14" rx="2" fill="#2b2f38"/><rect x="16" y="10" width="7" height="14" rx="2" fill="#2b2f38"/>' +
        '<rect x="-23" y="-27" width="7" height="14" rx="2" fill="#2b2f38" stroke="#f6c026" stroke-width="1.5" transform="rotate(' + wheel[i] + ' -19.5 -20)"/>' +
        '<rect x="16" y="-27" width="7" height="14" rx="2" fill="#2b2f38" stroke="#f6c026" stroke-width="1.5" transform="rotate(' + wheel[i] + ' 19.5 -20)"/></g>';
      s += t(ox + 46, 132, '', 12);
      s += t(ox + 60, 214, caps[i][0], 12, 'middle', true) + t(ox + 60, 229, caps[i][1], 12, 'middle', true);
    }
    s = s.replace(/<text[^>]*><\/text>/g, '');
    return svg(360, 240, 'Parking on a hill, side view and front wheels from above. Downhill: turn wheels toward the curb. Uphill with a curb: turn wheels away from the curb. No curb, uphill or downhill: turn wheels to the right, toward the side of the road.', s);
  };

  D['parking-distances'] = function () {
    var s = '', x;
    s += r(8, 8, 384, 152, '#dfe3ea', 'rx="10"');
    s += r(8, 14, 384, 76, ROAD) + r(330, 8, 62, 152, ROAD);
    s += ln(8, 50, 330, 50, YEL, 2.5, 'stroke-dasharray="12 8"');
    s += r(8, 90, 322, 18, WALK) + ln(8, 90, 330, 90, '#8d8676', 2);
    for (x = 334; x < 390; x += 9) s += r(x, 92, 4.5, 14, WHITE);
    s += r(50, 90, 36, 22, '#9aa0aa');
    s += r(20, 112, 96, 44, '#c94c4c', 'rx="3"') + r(50, 112, 36, 18, '#e9e2d0') + t(68, 150, 'Fire station', 12, 'middle', true, '#ffffff');
    s += r(10, 72, 116, 18, '#e53935', 'opacity=".28"') + r(158, 72, 60, 18, '#e53935', 'opacity=".28"') + r(262, 72, 68, 18, '#e53935', 'opacity=".28"');
    s += r(184, 93, 8, 11, '#d62828', 'rx="3"') + r(181, 96, 14, 4, '#d62828', 'rx="2"');
    s += ln(322, 106, 322, 100, '#6b6b6b', 2) + stopSign(322, 97, 6);
    s += car(240, 81, 90, '#2e9e4f');
    s += bracketH(10, 50, 81) + bracketH(86, 126, 81) + bracketH(158, 188, 81) + bracketH(188, 218, 81) + bracketH(262, 322, 81) + bracketH(290, 330, 42);
    s += pill(30, 66, '20 ft') + pill(106, 66, '20 ft') + pill(188, 66, '15 ft each side') + pill(292, 66, '30 ft') + pill(310, 30, '20 ft');
    s += pill(240, 40, 'OK to park', '#1f6b35');
    s += pill(188, 126, 'Hydrant') + pill(282, 126, 'Stop sign') + pill(361, 128, 'Crosswalk');
    s += r(8, 166, 384, 96, '#ffffff', 'rx="10" stroke="#b9c1cf"');
    s += r(296, 167, 36, 94, '#b8aa96');
    for (x = 170; x < 260; x += 9) s += r(296, x, 36, 4, '#7a5a3a');
    s += r(8, 206, 384, 46, ROAD) + ln(8, 229, 392, 229, YEL, 2, 'stroke-dasharray="10 8"');
    s += ln(302, 167, 302, 261, '#6b6b6b', 3) + ln(326, 167, 326, 261, '#6b6b6b', 3);
    s += r(202, 232, 100, 18, '#e53935', 'opacity=".35"') + bracketH(202, 302, 241, '#ffffff');
    s += t(20, 186, 'Railroad crossing', 13, 'start', true);
    s += t(222, 199, '50 ft from nearest rail', 13, 'middle', true);
    return svg(400, 270, 'Street corner from above with no-parking distances along the curb: 20 feet from a fire station driveway, 15 feet from a fire hydrant, 30 feet from a stop sign, 20 feet from the crosswalk at the corner. Inset: no parking within 50 feet of the nearest rail of a railroad crossing.', s);
  };

  /* ---------- Lesson 3 ---------- */

  D['right-hand-door'] = function () {
    var s = '';
    s += r(8, 8, 344, 194, ROAD, 'rx="10"');
    s += r(292, 8, 60, 194, WALK, 'rx="10"') + r(292, 8, 20, 194, WALK) + ln(292, 8, 292, 202, '#8d8676', 2.5);
    s += r(176, 8, 56, 194, '#3f8f6a') + ln(176, 8, 176, 202, WHITE, 3) + ln(232, 8, 232, 202, WHITE, 3);
    s += ln(90, 8, 90, 202, YEL, 2.5, 'stroke-dasharray="12 8"');
    s += t(204, 24, 'Bike lane', 12, 'middle', true, '#ffffff');
    s += t(322, 112, 'Curb', 12, 'middle', true).replace('<text ', '<text transform="rotate(90 322 108)" ');
    s += '<g transform="translate(262 100)">' +
      '<rect x="-24" y="-48" width="48" height="96" rx="12" fill="#4a7bd0" stroke="' + INK + '" stroke-width="1.3"/>' +
      '<rect x="-19" y="-34" width="38" height="14" rx="3" fill="#cfe6ff"/><rect x="-19" y="28" width="38" height="9" rx="3" fill="#cfe6ff"/>' +
      '<rect x="-20" y="-14" width="40" height="38" rx="4" fill="#5d8bdb"/></g>';
    s += r(237, 101, 3, 12, '#2b2f38', 'rx="1"');
    s += '<circle cx="251" cy="96" r="8.5" fill="#5a4636"/>';
    s += '<g stroke="#e0a77a" stroke-width="5" stroke-linecap="round" fill="none"><polyline points="260,104 252,114 241,108"/></g>' +
      '<circle cx="240" cy="107" r="3.6" fill="#e0a77a"/>';
    s += '<path d="M258.5 83 A15 15 0 0 0 238 103.5" fill="none" stroke="#f6c026" stroke-width="3"/>' + head(238, 103.5, 60, '#f6c026', 9);
    s += ln(246, 104, 212, 168, '#ffffff', 1.4, 'stroke-dasharray="4 4"');
    s += '<g transform="translate(204 184)">' +
      '<rect x="-2" y="-16" width="4" height="32" rx="2" fill="#2b2f38"/>' + ln(-8, -12, 8, -12, '#2b2f38', 2.5) +
      '<ellipse cx="0" cy="2" rx="7" ry="9" fill="#e0663a"/><circle cx="0" cy="-2" r="5" fill="#ffd24a" stroke="' + INK + '" stroke-width="1"/></g>';
    s += arrow(204, 164, 204, 140, '#ffffff', 2.5);
    s += t(90, 96, 'Right hand on', 12, 'middle', true, '#ffffff') + t(90, 111, 'the door, so you', 12, 'middle', true, '#ffffff') + t(90, 126, 'turn and look back', 12, 'middle', true, '#ffffff');
    s += t(180, 226, 'Use your right hand, look for bikes.', 14, 'middle', true);
    return svg(360, 240, 'Top-down view of a car parked at the curb with a bike lane beside the driver side. The driver reaches across with the right hand to the driver door handle, which turns the head and shoulders to look back over the left shoulder at a bicyclist coming from behind. Use your right hand, look for bikes.', s);
  };

  D['no-zones'] = function () {
    var s = '';
    s += r(8, 8, 384, 254, ROAD, 'rx="10"');
    s += ln(132, 8, 132, 262, WHITE, 3, 'stroke-dasharray="14 12"') + ln(268, 8, 268, 262, WHITE, 3, 'stroke-dasharray="14 12"');
    s += ln(14, 8, 14, 262, YEL, 2.5) + ln(386, 8, 386, 262, WHITE, 2.5);
    s += r(164, 10, 72, 34, '#e53935', 'opacity=".45" rx="4"');
    s += r(144, 60, 26, 120, '#e53935', 'opacity=".45" rx="4"');
    s += '<polygon points="230,56 300,56 330,190 230,190" fill="#e53935" opacity=".45"/>';
    s += r(170, 196, 60, 62, '#e53935', 'opacity=".45" rx="4"');
    s += r(176, 46, 48, 34, '#f4f4f4', 'rx="6" stroke="' + INK + '" stroke-width="1.3"') + r(180, 50, 40, 9, '#cfe6ff', 'rx="2"');
    s += r(170, 64, 6, 10, '#2b2f38', 'rx="1"') + r(224, 64, 6, 10, '#2b2f38', 'rx="1"');
    s += r(172, 84, 56, 108, '#d9dee7', 'rx="3" stroke="' + INK + '" stroke-width="1.3"');
    s += t(200, 30, 'NO ZONE', 12, 'middle', true, '#ffffff') + t(200, 232, 'NO ZONE', 12, 'middle', true, '#ffffff');
    s += t(157, 122, 'NO ZONE', 12, 'middle', true, '#ffffff').replace('<text ', '<text transform="rotate(-90 157 118)" ');
    s += t(262, 122, 'NO ZONE', 12, 'middle', true, '#ffffff');
    s += car(250, 150, 0, '#3f7fd9') + xMark(272, 150);
    s += car(100, 216, 0, '#2e9e4f') + check(122, 216);
    s += ln(100, 200, 170, 70, '#ffffff', 1.4, 'stroke-dasharray="4 4"');
    s += t(66, 150, 'The driver', 12, 'middle', true, '#ffffff') + t(66, 165, 'can see you in', 12, 'middle', true, '#ffffff') + t(66, 180, 'the side mirror', 12, 'middle', true, '#ffffff');
    s += t(334, 214, 'Hidden', 12, 'middle', true, '#ffffff') + t(334, 229, 'beside truck', 12, 'middle', true, '#ffffff');
    return svg(400, 270, 'A semi truck from above with four red No-Zones: directly in front of the cab, directly behind the trailer, and along both sides, the right side larger. A car inside the right-side No-Zone gets a red X. A car where the truck driver can see it in the side mirror gets a green check.', s);
  };

  D['four-ways'] = function () {
    var s = '', i, ox, w = 98;
    var names = ['SUSPENSION', 'REVOCATION', 'CANCELLATION', 'DENIAL'];
    var sub = [['for a while'], ['no end date;', 'reapply after', '1+ year'], ['error, or no', 'longer allowed'], ['can&#8217;t apply', 'yet']];
    function lic(cx, cy) {
      return r(cx - 26, cy - 17, 52, 34, '#ffffff', 'rx="4" stroke="' + INK + '" stroke-width="1.3"') +
        r(cx - 21, cy - 11, 14, 18, '#9ec3ff', 'rx="2"') + ln(cx - 3, cy - 8, cx + 20, cy - 8, '#9aa0aa', 3) + ln(cx - 3, cy, cx + 20, cy, '#9aa0aa', 3) + ln(cx - 3, cy + 8, cx + 14, cy + 8, '#9aa0aa', 3);
    }
    for (i = 0; i < 4; i++) {
      ox = 8 + i * (w + 4);
      s += r(ox, 16, w, 208, '#ffffff', 'rx="10" stroke="#b9c1cf"');
      var cx = ox + w / 2, cy = 74;
      if (i === 0) {
        s += lic(cx - 4, cy) + '<circle cx="' + (cx + 20) + '" cy="' + (cy + 14) + '" r="14" fill="#f6c026" stroke="' + INK + '" stroke-width="1.3"/>' +
          ln(cx + 20, cy + 14, cx + 20, cy + 5, INK, 2, 'stroke-linecap="round"') + ln(cx + 20, cy + 14, cx + 27, cy + 14, INK, 2, 'stroke-linecap="round"');
      } else if (i === 1) {
        s += '<g transform="rotate(-8 ' + (cx - 14) + ' ' + cy + ')"><polygon points="' + (cx - 30) + ',' + (cy - 17) + ' ' + (cx - 2) + ',' + (cy - 17) + ' ' + (cx - 7) + ',' + (cy - 5) + ' ' + (cx) + ',' + (cy + 5) + ' ' + (cx - 5) + ',' + (cy + 17) + ' ' + (cx - 30) + ',' + (cy + 17) + '" fill="#ffffff" stroke="' + INK + '" stroke-width="1.3"/>' +
          r(cx - 25, cy - 11, 14, 18, '#9ec3ff', 'rx="2"') + '</g>' +
          '<g transform="rotate(8 ' + (cx + 14) + ' ' + cy + ')"><polygon points="' + (cx + 4) + ',' + (cy - 17) + ' ' + (cx + 30) + ',' + (cy - 17) + ' ' + (cx + 30) + ',' + (cy + 17) + ' ' + (cx + 3) + ',' + (cy + 17) + ' ' + (cx + 8) + ',' + (cy + 5) + ' ' + (cx + 1) + ',' + (cy - 5) + '" fill="#ffffff" stroke="' + INK + '" stroke-width="1.3"/>' +
          ln(cx + 9, cy - 8, cx + 25, cy - 8, '#9aa0aa', 3) + ln(cx + 11, cy + 2, cx + 25, cy + 2, '#9aa0aa', 3) + '</g>';
      } else if (i === 2) {
        s += lic(cx, cy) + ln(cx - 20, cy - 20, cx + 20, cy + 20, '#d62828', 6, 'stroke-linecap="round"') + ln(cx + 20, cy - 20, cx - 20, cy + 20, '#d62828', 6, 'stroke-linecap="round"');
      } else {
        s += r(cx - 20, cy - 30, 40, 60, '#a8744a', 'rx="3" stroke="' + INK + '" stroke-width="1.3"') + '<circle cx="' + (cx + 12) + '" cy="' + cy + '" r="3" fill="#f6c026"/>' +
          r(cx - 14, cy - 24, 28, 20, '#946238', 'rx="2"');
      }
      s += t(cx, 132, names[i], 12, 'middle', true);
      for (var k = 0; k < sub[i].length; k++) s += t(cx, 156 + k * 16, sub[i][k], 12);
    }
    return svg(424, 240, 'Four cards. Suspension: license with a clock, for a while. Revocation: license torn in half, no end date, reapply after at least 1 year. Cancellation: license with an X, error or no longer allowed. Denial: closed door, cannot apply yet.', s);
  };

  D['three-second-rule'] = function () {
    var s = '';
    function sideCar(x, color) {
      return '<g transform="translate(' + x + ' 128)">' +
        '<polygon points="-22,-14 -14,-27 8,-27 18,-14" fill="' + color + '" stroke="' + INK + '" stroke-width="1"/>' +
        '<polygon points="-18,-15 -12,-24 -3,-24 -3,-15" fill="#cfe6ff"/><polygon points="0,-15 0,-24 6,-24 14,-15" fill="#cfe6ff"/>' +
        '<rect x="-30" y="-15" width="60" height="14" rx="5" fill="' + color + '" stroke="' + INK + '" stroke-width="1"/>' +
        '<circle cx="-17" cy="0" r="7" fill="#2b2f38"/><circle cx="17" cy="0" r="7" fill="#2b2f38"/></g>';
    }
    s += r(8, 8, 344, 128, '#dbe7f6', 'rx="10"') + r(8, 135, 344, 14, ROAD) + ln(8, 142, 352, 142, WHITE, 2, 'stroke-dasharray="12 10"');
    s += r(8, 149, 344, 8, GRASS);
    s += ln(250, 135, 250, 74, '#6b6b6b', 3) + r(236, 46, 28, 32, '#ffffff', 'rx="3" stroke="' + INK + '" stroke-width="1.3"') +
      t(250, 67, '55', 13, 'middle', true);
    s += t(250, 38, 'Fixed object', 12, 'middle', true);
    s += sideCar(290, '#e0663a') + t(290, 92, 'A', 13, 'middle', true);
    s += sideCar(90, '#3f7fd9') + t(90, 92, 'B (you)', 13, 'middle', true);
    s += '<circle cx="90" cy="46" r="15" fill="#ffffff" stroke="' + INK + '" stroke-width="1.5"/>' + r(86, 27, 8, 4, INK, 'rx="1"') +
      ln(90, 46, 90, 36, INK, 2, 'stroke-linecap="round"') + ln(90, 46, 97, 50, INK, 2, 'stroke-linecap="round"');
    s += t(150, 50, '1... 2... 3', 13, 'middle', true);
    s += bracketH(120, 250, 112) + t(185, 106, '3 seconds', 13, 'middle', true);
    s += r(70, 166, 220, 68, '#ffffff', 'rx="8" stroke="#b9c1cf"');
    s += t(180, 182, 'Three-second distance (about)', 12, 'middle', true);
    s += t(115, 200, '25 mph', 12, 'middle', true) + t(180, 200, '55 mph', 12, 'middle', true) + t(245, 200, '70 mph', 12, 'middle', true);
    s += t(115, 220, '111 ft', 13) + t(180, 220, '243 ft', 13) + t(245, 220, '309 ft', 13);
    return svg(360, 240, 'Three-second rule. Car A has just passed a sign post, the fixed object. Car B behind it counts 1, 2, 3; the gap between them is 3 seconds. About 111 feet at 25 mph, 243 feet at 55 mph, 309 feet at 70 mph.', s);
  };

  D['skid-steer'] = function () {
    var s = '';
    s += r(8, 8, 344, 224, '#d8e9f5', 'rx="10"') + r(110, 8, 140, 224, '#bcd6ea');
    s += ln(114, 8, 114, 232, WHITE, 2.5) + ln(246, 8, 246, 232, WHITE, 2.5);
    s += '<g fill="#ffffff" opacity=".75"><ellipse cx="140" cy="40" rx="14" ry="4"/><ellipse cx="222" cy="200" rx="18" ry="5"/><ellipse cx="135" cy="190" rx="10" ry="3"/><ellipse cx="226" cy="58" rx="9" ry="3"/></g>';
    /* car turned nose-left because the rear is sliding right */
    s += '<g transform="translate(180 125) rotate(-22)">' +
      '<rect x="-25" y="-36" width="7" height="15" rx="2" fill="#2b2f38" transform="rotate(25 -21.5 -28.5)"/>' +
      '<rect x="18" y="-36" width="7" height="15" rx="2" fill="#2b2f38" transform="rotate(25 21.5 -28.5)"/>' +
      '<rect x="-25" y="20" width="7" height="15" rx="2" fill="#2b2f38"/><rect x="18" y="20" width="7" height="15" rx="2" fill="#2b2f38"/>' +
      '<rect x="-20" y="-46" width="40" height="92" rx="11" fill="#3f7fd9" stroke="' + INK + '" stroke-width="1.3"/>' +
      '<rect x="-15" y="-30" width="30" height="13" rx="3" fill="#cfe6ff"/><rect x="-15" y="26" width="30" height="8" rx="3" fill="#cfe6ff"/></g>';
    s += '<path d="M188 178 Q215 180 236 166" fill="none" stroke="' + INK + '" stroke-width="2.5" stroke-dasharray="6 5"/>' + head(238, 164, -35, INK, 9);
    s += t(296, 196, 'Rear slides', 12, 'middle', true) + t(296, 211, 'right', 12, 'middle', true);
    s += arrow(196, 70, 236, 36, '#2e9e4f', 4);
    s += t(296, 30, 'Steer this way', 13, 'middle', true, '#1f6b35') + t(296, 46, '(into the skid)', 12, 'middle', false, '#1f6b35');
    s += r(18, 100, 80, 86, '#ffffff', 'rx="8" stroke="#b9c1cf"');
    s += r(32, 160, 16, 20, '#6b6b6b', 'rx="3"') + r(58, 154, 22, 26, '#6b6b6b', 'rx="3"');
    s += '<ellipse cx="58" cy="124" rx="8" ry="14" fill="#5a4636" transform="rotate(-25 58 124)"/>';
    s += arrow(80, 140, 80, 112, '#2e9e4f', 2.5);
    s += t(58, 204, 'Foot off', 12, 'middle', true) + t(58, 219, 'the pedals', 12, 'middle', true);
    s += t(60, 28, 'Icy road', 13, 'middle', true);
    return svg(360, 240, 'A car on an icy road from above. Its rear end slides to the right. The front wheels are turned to the right and a green arrow, steer this way, points in the direction of the skid. The driver foot is off the pedals.', s);
  };

  D['car-lights'] = function () {
    var s = '';
    /* side view, car facing right */
    s += r(8, 8, 384, 254, '#e9edf5');
    s += r(16, 150, 236, 5, '#9aa0aa', 'rx="2"');
    s += '<polygon points="70,92 92,62 160,62 186,92" fill="#4a7bd0" stroke="' + INK + '" stroke-width="1.2"/>';
    s += '<polygon points="80,91 97,68 124,68 124,91" fill="#cfe6ff"/><polygon points="130,91 130,68 157,68 175,91" fill="#cfe6ff"/>';
    s += r(30, 90, 196, 42, '#4a7bd0', 'rx="12" stroke="' + INK + '" stroke-width="1.2"');
    s += '<circle cx="70" cy="134" r="15" fill="#2b2f38"/><circle cx="188" cy="134" r="15" fill="#2b2f38"/><circle cx="70" cy="134" r="5" fill="#c9d0dc"/><circle cx="188" cy="134" r="5" fill="#c9d0dc"/>';
    s += r(216, 98, 10, 10, '#fff4a0', 'rx="2" stroke="' + INK + '" stroke-width="1"') + r(218, 110, 8, 6, '#ff9d1f', 'rx="1"') + r(208, 110, 8, 6, '#ffffff', 'stroke="' + INK + '" stroke-width=".8"');
    s += r(30, 98, 8, 12, '#d62828', 'rx="2"') + r(30, 112, 7, 6, '#ff9d1f', 'rx="1"');
    /* rear view */
    s += r(282, 132, 14, 18, '#2b2f38', 'rx="3"') + r(354, 132, 14, 18, '#2b2f38', 'rx="3"');
    s += '<polygon points="290,92 300,64 350,64 360,92" fill="#4a7bd0"/><polygon points="301,88 306,70 344,70 349,88" fill="#cfe6ff"/>';
    s += r(278, 90, 94, 46, '#4a7bd0', 'rx="10"');
    s += r(282, 98, 16, 12, '#d62828', 'rx="2"') + r(352, 98, 16, 12, '#d62828', 'rx="2"');
    s += r(282, 112, 16, 7, '#ff9d1f', 'rx="1"') + r(352, 112, 16, 7, '#ff9d1f', 'rx="1"');
    s += r(308, 106, 34, 18, '#ffffff', 'rx="2" stroke="' + INK + '" stroke-width="1"') + r(318, 101, 14, 4, '#fff4a0', 'rx="1"');
    s += t(128, 176, 'Side', 12, 'middle', true, '#6b7385') + t(325, 168, 'Rear', 12, 'middle', true, '#6b7385');
    function lead(x1, y1, x2, y2) {
      return ln(x1, y1, x2, y2, INK, 1.2) + '<circle cx="' + x1 + '" cy="' + y1 + '" r="2.5" fill="' + INK + '"/>';
    }
    function label(x, y, lines, anchor) {
      var o = '', k;
      for (k = 0; k < lines.length; k++) o += t(x, y + k * 14, lines[k], 12, anchor || 'middle', k === 0);
      return o;
    }
    s += lead(221, 103, 262, 46) + label(264, 34, ['Headlights', '2 required'], 'start');
    s += lead(34, 103, 40, 46) + label(16, 34, ['Taillights (red)', 'seen from 500 ft'], 'start');
    s += lead(212, 113, 150, 46) + lead(34, 115, 120, 46) + label(140, 20, ['Parking lights', 'front and rear']);
    s += lead(222, 114, 170, 192) + lead(33, 116, 110, 192) + label(140, 206, ['Turn signals', 'front and rear', 'seen from 300 ft']);
    s += lead(325, 108, 325, 192) + label(325, 206, ['Plate light (white)', 'plate readable', 'from 50 ft']);
    return svg(400, 270, 'A sedan from the side and from the rear. Headlights: 2 required. Red taillights seen from 500 feet. Turn signals front and rear seen from 300 feet. White license plate light: plate readable from 50 feet. Parking lights front and rear.', s);
  };

  window.DIAGRAMS = D;
})();

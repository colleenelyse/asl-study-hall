/* Illinois permit course: animated right-of-way scenes (2026-12-09).
   ES5. Roads, lines and signs are drawn here; cars are drawn here too until
   Colleen's top-down art arrives (ART below: put a file name per color to use a picture).
   A lesson screen uses  visual: "anim:<scene>"  and app.js calls ANIM.mount(container).
   Every rule shown comes from the course's lesson text (Rules of the Road 2026). */
(function () {
  var NS = 'http:' + '/' + '/www.w3.org/2000/svg';
  var C = 150;                                   // center of the 300 x 300 picture
  var ROAD = '#4a4d57', GRASS = '#3b6b3a', YEL = '#f5c537', WHT = '#f1f1f1';
  var ROT = { south: 0, west: 90, north: 180, east: 270 };   // car coming FROM that side: turn the "from the south" drawing this far
  var COLORS = { blue: '#3d8bfd', red: '#e8505b', yellow: '#f5c537', green: '#3ecf8e', purple: '#a685f2', white: '#f4f4f4' };
  var ART = { blue: 'anim/blue-sedan.png', red: 'anim/red-sedan.png', yellow: 'anim/yellow-sedan.png', white: 'anim/white-sedan.png',
    green: 'anim/green-suv.png', purple: 'anim/purple-car.png', gray: 'anim/gray-sedan.png' };   // Colleen's top-down pieces (aslcool-driving-game-pieces-02); more in anim/ for later scenes

  // ---------- paths (built as if the car comes from the south, then turned) ----------
  function Path() { this.p = []; this.m = {}; }
  Path.prototype.at = function (x, y) { this.p.push([x, y]); return this; };
  Path.prototype.last = function () { return this.p[this.p.length - 1]; };
  Path.prototype.line = function (x, y) {
    var a = this.last(), n = Math.max(1, Math.ceil(Math.hypot(x - a[0], y - a[1]) / 2));
    for (var i = 1; i <= n; i++) this.p.push([a[0] + (x - a[0]) * i / n, a[1] + (y - a[1]) * i / n]);
    return this;
  };
  Path.prototype.arc = function (cx, cy, r, a0, a1) {          // math angles in degrees (up = 90); a1 > a0 turns left
    var n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.PI / 180 * r / 2));
    for (var i = 0; i <= n; i++) { var a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; this.p.push([cx + r * Math.cos(a), cy - r * Math.sin(a)]); }
    return this;
  };
  Path.prototype.quad = function (qx, qy, x, y) {
    var a = this.last();
    for (var i = 1; i <= 16; i++) { var t = i / 16, u = 1 - t; this.p.push([u * u * a[0] + 2 * u * t * qx + t * t * x, u * u * a[1] + 2 * u * t * qy + t * t * y]); }
    return this;
  };
  Path.prototype.pts = function (list) { for (var i = 0; i < list.length; i++) this.p.push(list[i]); return this; };
  Path.prototype.mark = function (name) { this.m[name] = this.p.length - 1; return this; };
  function rot(pt, deg) {
    var a = deg * Math.PI / 180, dx = pt[0] - C, dy = pt[1] - C;
    return [C + dx * Math.cos(a) - dy * Math.sin(a), C + dx * Math.sin(a) + dy * Math.cos(a)];
  }
  Path.prototype.done = function (deg) {                        // turn, then measure
    var p = this.p.map(function (q) { return rot(q, deg || 0); }), s = [0];
    for (var i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    var m = {}, k; for (k in this.m) m[k] = s[this.m[k]];
    return { p: p, s: s, m: m, len: s[s.length - 1] };
  }
  function pos(path, d) {                                       // point and heading at distance d
    var s = path.s, p = path.p, lo = 0, hi = s.length - 1;
    if (d <= 0) lo = 0; else if (d >= path.len) lo = hi - 1;
    else { while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (s[mid] <= d) lo = mid; else hi = mid; } }
    var a = p[lo], b = p[Math.min(lo + 1, p.length - 1)], seg = (s[lo + 1] - s[lo]) || 1, f = Math.max(0, Math.min(1, (d - s[lo]) / seg));
    var j = Math.min(lo + 1, p.length - 1), i0 = Math.max(0, j - 1);
    var hx = p[j][0] - p[i0][0], hy = p[j][1] - p[i0][1];
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, h: Math.atan2(hx, -hy) * 180 / Math.PI };
  }

  // four-way intersection: lanes at x = 170 going north, 130 going south; y = 170 going east, 130 going west
  var STOP_Y = 217;                                             // car center when its nose is at the stop line (y = 198)
  function cross(from, move, opts) {
    var P = new Path().at(170, 345).line(170, (opts && opts.stopY) || STOP_Y).mark('stop').line(170, 190).mark('enter');
    if (move === 'right') P.arc(190, 190, 20, 180, 90).line(345, 170);
    else if (move === 'left') P.arc(110, 190, 60, 0, 90).line(-45, 130);
    else P.line(170, -45);
    return P.mark('end').done(ROT[from]);
  }
  // roundabout: circle lane radius 48, cars enter at -55 degrees and leave by turning off it
  var RL = 48;
  function exitPiece(deg) {                                     // leaving toward the north, turned by deg
    var a = 50 * Math.PI / 180, e = [C + RL * Math.cos(a), C - RL * Math.sin(a)], t = [-Math.sin(a), -Math.cos(a)];
    var P = new Path().at(e[0], e[1]).quad(e[0] + t[0] * 11, e[1] + t[1] * 11, 170, 78).line(170, -45);
    return P.p.slice(1).map(function (q) { return rot(q, deg); });
  }
  var EXIT = { right: 90, straight: 0, left: -90 };            // relative to the driver coming in
  function round(from, move) {
    var deg = EXIT[move], end = 50 - deg;
    var P = new Path().at(170, 345).line(170, 233).mark('yield');
    var a0 = -55 * Math.PI / 180;
    P.quad(170, 207, C + RL * Math.cos(a0), C - RL * Math.sin(a0)).mark('in').arc(C, C, RL, -55, end).mark('exit').pts(exitPiece(deg)).mark('end');
    return P.done(ROT[from]);
  }

  // straight road: drive north in lane x = 170, pull onto the right shoulder (x = 201) between y1 and y2, then back
  function pullOver(from, y0, y1, y2) {
    return new Path().at(170, y0).line(170, y1 + 34).quad(170, y1 + 12, 186, y1 - 2).quad(201, y1 - 14, 201, y1 - 34).line(201, y2).mark('stop')
      .quad(201, y2 - 22, 185, y2 - 34).quad(170, y2 - 46, 170, y2 - 68).line(170, -60).mark('end').done(ROT[from]);
  }
  function straight(from, y0) { return new Path().at(170, y0 == null ? 345 : y0).line(170, -60).mark('end').done(ROT[from]); }

  // ---------- car timelines ----------
  var V = 78;                                                   // ordinary speed, pixels a second
  function ease(k, f) { return k === 'out' ? 1 - (1 - f) * (1 - f) : k === 'in' ? f * f : k === 'io' ? f * f * (3 - 2 * f) : f; }
  function Car(id, color, path, start, o) {
    o = o || {}; this.id = id; this.color = color; this.path = path; this.k = [[start || 0, 0, '']]; this.sig = [];
    this.art = o.art; this.w = o.w || 22; this.h = o.h || 37; this.lights = o.lights; this.label = o.label == null ? id : o.label;   // o.art = a piece in anim/, o.lights = flashing red/blue + siren
    this.siren = o.siren !== false; this.lbY = o.lbY; this.plain = o.plain; this.hide = o.hide; this.extra = o.extra || ''; this.under = o.under || ''; this.onDraw = o.onDraw; this.rev = [];   // plain = person/tractor (no brake lights or signals), hide = unseen before it starts
  }
  Car.prototype.t = function () { return this.k[this.k.length - 1][0]; };
  Car.prototype.d = function () { return this.k[this.k.length - 1][1]; };
  Car.prototype.go = function (to, how, v) {                    // to = mark name or 'end'
    var d = typeof to === 'number' ? to : this.path.m[to], dist = Math.abs(d - this.d());
    var dur = dist / (v || V) * (how === 'io' ? 1.5 : how ? 1.35 : 1);
    this.k.push([this.t() + dur, d, how || '']); return this;
  };
  Car.prototype.wait = function (sec) { this.k.push([this.t() + sec, this.d(), '']); return this; };
  Car.prototype.until = function (t) { if (t > this.t()) this.k.push([t, this.d(), '']); return this; };
  Car.prototype.signal = function (side, from, to) { this.sig.push([side, from, to == null ? 1e9 : to]); return this; };
  Car.prototype.dist = function (t) {
    var k = this.k;
    if (t <= k[0][0]) return k[0][1];
    for (var i = 1; i < k.length; i++) if (t <= k[i][0]) { var f = (t - k[i - 1][0]) / ((k[i][0] - k[i - 1][0]) || 1); return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * ease(k[i][2], f); }
    return k[k.length - 1][1];
  };
  Car.prototype.when = function (d) {                           // time the car reaches distance d
    for (var t = this.k[0][0]; t < this.t() + 0.01; t += 0.02) if (this.dist(t) >= d - 0.5) return t;
    return this.t();
  };
  Car.prototype.whenAngle = function (deg) {                    // time the car passes this compass point on the circle
    var a = deg * Math.PI / 180, x = C + RL * Math.cos(a), y = C - RL * Math.sin(a);
    for (var t = this.k[0][0]; t < this.t(); t += 0.02) { var q = pos(this.path, this.dist(t)); if (Math.hypot(q.x - x, q.y - y) < 4) return t; }
    return this.t();
  };

  // ---------- drawing ----------
  function el(s) { return s; }
  function oct(x, y, r) { var a = []; for (var i = 0; i < 8; i++) { var t = Math.PI / 8 + i * Math.PI / 4; a.push((x + r * Math.cos(t)).toFixed(1) + ',' + (y + r * Math.sin(t)).toFixed(1)); } return a.join(' '); }
  function stopSign(from) { var q = rot([203, 214], ROT[from]); return '<polygon points="' + oct(q[0], q[1], 9) + '" fill="#c8102e" stroke="#fff" stroke-width="1.5"/>'; }
  function stopLine(from) { var a = rot([151, 198], ROT[from]), b = rot([189, 198], ROT[from]); return '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + WHT + '" stroke-width="4"/>'; }
  function light(from, color) {                                 // a small signal head on the far right corner
    var q = rot([200, 96], ROT[from]), cols = { red: ['#ff4a4a', '#5a3a1a', '#123d23'], green: ['#4a1a1a', '#5a3a1a', '#3ef07a'] }[color];
    return '<g transform="translate(' + q[0] + ',' + q[1] + ') rotate(' + ROT[from] + ')"><rect x="-6" y="-16" width="12" height="32" rx="3" fill="#222"/>' +
      '<circle cx="0" cy="-9" r="4" fill="' + cols[0] + '"/><circle cx="0" cy="0" r="4" fill="' + cols[1] + '"/><circle cx="0" cy="9" r="4" fill="' + cols[2] + '"/></g>';
  }
  function dashes(x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + YEL + '" stroke-width="3" stroke-dasharray="12 9"/>'; }
  function roads(kind) {
    var g = '<rect width="300" height="300" fill="' + GRASS + '"/>';
    if (kind === 'four') {                                      // four lanes, two each way, double yellow in the middle
      g += '<rect x="70" y="0" width="160" height="300" fill="' + ROAD + '"/>';
      g += '<line x1="147" y1="0" x2="147" y2="300" stroke="' + YEL + '" stroke-width="2.5"/><line x1="153" y1="0" x2="153" y2="300" stroke="' + YEL + '" stroke-width="2.5"/>';
      g += '<line x1="110" y1="0" x2="110" y2="300" stroke="' + WHT + '" stroke-width="2" stroke-dasharray="12 9"/><line x1="190" y1="0" x2="190" y2="300" stroke="' + WHT + '" stroke-width="2" stroke-dasharray="12 9"/>';
      g += '<line x1="71" y1="0" x2="71" y2="300" stroke="' + WHT + '" stroke-width="2"/><line x1="229" y1="0" x2="229" y2="300" stroke="' + WHT + '" stroke-width="2"/>';
    } else if (kind === 'straight') {                                   // two-lane road with gravel shoulders
      g += '<rect x="92" y="0" width="116" height="300" fill="#8d8473"/><rect x="110" y="0" width="80" height="300" fill="' + ROAD + '"/>';
      g += '<line x1="111" y1="0" x2="111" y2="300" stroke="' + WHT + '" stroke-width="2"/><line x1="189" y1="0" x2="189" y2="300" stroke="' + WHT + '" stroke-width="2"/>' + dashes(150, 0, 150, 300);
    } else if (kind === 'tee') {
      g += '<rect x="0" y="110" width="300" height="80" fill="' + ROAD + '"/><rect x="110" y="110" width="80" height="190" fill="' + ROAD + '"/>';
      g += dashes(0, 150, 300, 150) + dashes(150, 300, 150, 190);
    } else if (kind === 'round') {
      g += '<rect x="110" y="0" width="80" height="300" fill="' + ROAD + '"/><rect x="0" y="110" width="300" height="80" fill="' + ROAD + '"/>';
      g += '<circle cx="150" cy="150" r="70" fill="' + ROAD + '"/><circle cx="150" cy="150" r="27" fill="#4f8a3c" stroke="#d9d4c7" stroke-width="4"/>';
      g += '<circle cx="150" cy="150" r="13" fill="#e07aa5"/><circle cx="141" cy="143" r="5" fill="#f5c537"/><circle cx="158" cy="158" r="5" fill="#f5c537"/>';
      ['south', 'west', 'north', 'east'].forEach(function (f) {
        var r = ROT[f], a = rot([146, 218], r), b = rot([154, 258], r);    // splitter island between lanes in and out
        g += '<rect x="' + Math.min(a[0], b[0]) + '" y="' + Math.min(a[1], b[1]) + '" width="' + Math.abs(b[0] - a[0]) + '" height="' + Math.abs(b[1] - a[1]) + '" rx="3" fill="#d9d4c7"/>';
        for (var i = 0; i < 4; i++) { var p = rot([156 + i * 9, 214], r), q1 = rot([160 + i * 9, 222], r), q2 = rot([164 + i * 9, 214], r);   // yield triangles ("shark teeth")
          g += '<polygon points="' + p.join(',') + ' ' + q1.join(',') + ' ' + q2.join(',') + '" fill="' + WHT + '"/>'; }
      });
    } else {
      g += '<rect x="110" y="0" width="80" height="300" fill="' + ROAD + '"/><rect x="0" y="110" width="300" height="80" fill="' + ROAD + '"/>';
      g += dashes(150, 0, 150, 110) + dashes(150, 190, 150, 300) + dashes(0, 150, 110, 150) + dashes(190, 150, 300, 150);
    }
    return g;
  }
  function carSvg(c) {
    var col = COLORS[c.color] || c.color, art = c.art ? 'anim/' + c.art + '.png' : ART[c.color], w = c.w, h = c.h;
    var body = art ? '<image href="' + art + '" x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '"/>' :
      '<rect x="-10" y="-17" width="20" height="34" rx="6" fill="' + col + '" stroke="#111" stroke-width="1.2"/>' +
      '<rect x="-8" y="-9" width="16" height="7" rx="2" fill="#1d2333" opacity=".85"/><rect x="-8" y="8" width="16" height="5" rx="2" fill="#1d2333" opacity=".85"/>' +
      '<rect x="-8" y="-17.5" width="4" height="2" rx="1" fill="#fff8c8"/><rect x="4" y="-17.5" width="4" height="2" rx="1" fill="#fff8c8"/>';
    var rings = c.lights && c.siren ? '<circle class="ring" r="20" fill="none" stroke="#fff" stroke-width="2" opacity="0"/><circle class="ring" r="20" fill="none" stroke="#fff" stroke-width="2" opacity="0"/>' : '';
    var lb = c.lights ? '<circle class="lbR" cx="-5" cy="' + (c.lbY != null ? c.lbY : -h / 2 + 9) + '" r="4.5" fill="#ff2a2a" stroke="#fff" stroke-width=".8"/><circle class="lbB" cx="5" cy="' + (c.lbY != null ? c.lbY : -h / 2 + 9) + '" r="4.5" fill="#2a7bff" stroke="#fff" stroke-width=".8"/>' : '';
    var hx = w / 2 - 1.5, hy = h / 2 - 3.5, by = h / 2 - 2.5;
    var lamps = c.plain ? '' :
      '<rect class="brk" x="' + (-hx) + '" y="' + by + '" width="5" height="2.5" rx="1" fill="#ff2a2a" opacity=".35"/><rect class="brk" x="' + (hx - 5) + '" y="' + by + '" width="5" height="2.5" rx="1" fill="#ff2a2a" opacity=".35"/>' +
      '<rect class="rvs" x="' + (-hx + 5.5) + '" y="' + by + '" width="3" height="2.5" fill="#fff" opacity="0"/><rect class="rvs" x="' + (hx - 8.5) + '" y="' + by + '" width="3" height="2.5" fill="#fff" opacity="0"/>' +
      '<circle class="sL" cx="' + (-hx) + '" cy="' + (-hy) + '" r="2.4" fill="#ffb000" opacity="0"/><circle class="sL" cx="' + (-hx) + '" cy="' + hy + '" r="2.4" fill="#ffb000" opacity="0"/>' +
      '<circle class="sR" cx="' + hx + '" cy="' + (-hy) + '" r="2.4" fill="#ffb000" opacity="0"/><circle class="sR" cx="' + hx + '" cy="' + hy + '" r="2.4" fill="#ffb000" opacity="0"/>';
    return '<g class="car" data-id="' + c.id + '">' + rings + c.under + body + c.extra + lb + lamps +
      (c.label ? '<g class="lab"><circle r="7.5" fill="#fff" stroke="#111" stroke-width="1"/><text y="4" text-anchor="middle" font-family="Arial" font-weight="900" font-size="11" fill="#111">' + c.label + '</text></g>' : '<g class="lab"></g>') + '</g>';
  }

  // ---------- the scenes ----------
  var S = {};
  S['four-way-stop'] = {
    title: 'Four-way stop',
    parts: [
      { label: 'First to stop goes first', make: function () {
        var A = new Car('A', 'red', cross('north', 'straight'), 0), B = new Car('B', 'blue', cross('west', 'right'), 1.1), C2 = new Car('C', 'yellow', cross('south', 'left'), 2.2);
        A.go('stop', 'out').wait(1); var tA = A.t(); A.go('end', 'in');
        B.signal('R', 0).go('stop', 'out').until(Math.max(B.t() + 1, A.when(A.path.m.enter + 75))); var tB = B.t(); B.go('end', 'in');
        C2.signal('L', 0).go('stop', 'out').until(Math.max(C2.t() + 1, B.when(B.path.m.enter + 50))); var tC = C2.t(); C2.go('end', 'in');
        return { road: 'cross', signs: 'stop', cars: [A, B, C2], cap: [
          [0, 'Every direction has a STOP sign. Watch who stops first.'],
          [A.when(A.path.m.stop), 'Car <b>A</b> stops first.'],
          [tA, '<b>A</b> stopped first, so <b>A</b> goes first.'],
          [tB, '<b>B</b> stopped second, so <b>B</b> goes next.'],
          [tC, '<b>C</b> stopped last. Now it is <b>C</b>’s turn.']] };
      } },
      { label: 'Same time: left yields to right', make: function () {
        var A = new Car('A', 'red', cross('south', 'straight'), 0), B = new Car('B', 'blue', cross('east', 'straight'), 0);
        A.go('stop', 'out').wait(1.6); B.go('stop', 'out').wait(1.6);
        var tB = B.t(); B.go('end', 'in');
        A.until(B.when(B.path.m.enter + 80)); var tA = A.t(); A.go('end', 'in');
        return { road: 'cross', signs: 'stop', cars: [A, B], cap: [
          [0, 'Cars <b>A</b> and <b>B</b> come to a four-way stop.'],
          [A.when(A.path.m.stop) - 0.2, 'They stop <b>at the same time</b>.'],
          [tB - 0.9, '<b>B</b> is on <b>A</b>’s right. The car on the <b>left</b> yields to the car on the <b>right</b>.'],
          [tB, 'So <b>B</b> goes first.'],
          [tA, 'Then <b>A</b> goes.']] };
      } }]
  };
  S['emergency'] = {
    title: 'Emergency vehicle with a siren',
    parts: [
      { label: 'On the road', make: function () {
        var A = new Car('A', 'blue', pullOver('south', 280, 205, 150), 0), B = new Car('B', 'red', pullOver('north', 300, 255, 200), 0.2);
        var E = new Car('E', 'white', straight('south', 360), 2.0, { art: 'ambulance', w: 25, h: 47, lights: true, label: '' });
        E.go('end', '', 120);
        A.go('stop', 'out', 70); B.go('stop', 'out', 70);
        var sA = A.t(), sB = B.t();
        A.until(Math.max(A.t() + 0.4, E.when(360) + 0.6)); var tA = A.t(); A.go('end', 'in', 70);      // ambulance past A (A waits at y = 150)
        B.until(Math.max(B.t() + 0.4, E.when(360) + 1.0)); var tB = B.t(); B.go('end', 'in', 70);      // ...and past B (y = 100)
        A.sig = [['R', 0.6, sA + 0.2], ['L', tA - 0.6, tA + 1.2]];
        B.sig = [['R', 0.9, sB + 0.2], ['L', tB - 0.6, tB + 1.2]];
        return { road: 'straight', cars: [A, B, E], cap: [
          [0, 'Cars <b>A</b> and <b>B</b> are driving on a two-lane road.'],
          [0.5, 'An ambulance is coming up behind with its <b>lights and siren</b> on.'],
          [1.3, 'Both drivers <b>pull to the right side of the road right away</b> and stop.'],
          [Math.max(sA, sB) + 0.2, 'They stay stopped and <b>let it pass</b>.'],
          [tA, 'The ambulance is gone. Now they signal and pull back onto the road.']] };
      } },
      { label: 'At an intersection', make: function () {
        var A = new Car('A', 'blue', cross('south', 'straight'), 0), E = new Car('E', 'white', cross('east', 'straight'), 1.6, { art: 'ambulance', w: 25, h: 47, lights: true, label: '' });
        E.go('end', '', 120);
        A.go('stop', 'out').until(E.when(E.path.m.enter + 110)); var tA = A.t(); A.go('end', 'in');
        return { road: 'cross', signs: ['south', 'north'], cars: [A, E], cap: [
          [0, '<b>A</b> comes to a stop sign.'],
          [A.when(A.path.m.stop), '<b>A</b> stops. It is <b>A</b>’s turn to go…'],
          [1.9, '…but an ambulance is coming with its <b>lights and siren</b> on. <b>A</b> stays stopped.'],
          [E.when(E.path.m.enter), 'Stay stopped until the emergency vehicle has <b>gone through</b> the intersection.'],
          [tA, 'Now <b>A</b> can go.']] };
      } }]
  };
  S['t-intersection'] = {
    title: 'T-intersection',
    parts: [{ label: '', make: function () {
      var A = new Car('A', 'red', cross('south', 'left', { stopY: 222 }), 0), B = new Car('B', 'blue', cross('west', 'straight'), 0.6), C2 = new Car('C', 'green', cross('east', 'straight'), 2.3);
      B.go('end'); C2.go('end');
      A.signal('L', 0).go('stop', 'out').until(Math.max(A.t() + 0.6, C2.when(C2.path.m.enter + 70))); var tA = A.t(); A.go('end', 'in');
      return { road: 'tee', cars: [A, B, C2], cap: [
        [0, '<b>A</b> is on the road that <b>ends</b>. It wants to turn left.'],
        [A.when(A.path.m.stop) - 0.3, 'The driver on the road that ends must <b>yield</b> to traffic on the through road.'],
        [tA, 'Both lanes are clear. Now <b>A</b> turns.']] };
    } }]
  };
  S['left-turn'] = {
    title: 'Turning left on a green light',
    parts: [{ label: '', make: function () {
      var A = new Car('A', 'red', cross('south', 'left'), 0), B = new Car('B', 'blue', cross('north', 'straight'), 1.4), C2 = new Car('C', 'purple', cross('north', 'straight'), 2.4);
      B.go('end'); C2.go('end');
      A.signal('L', 0).go('enter', 'out').until(Math.max(A.t() + 0.5, C2.when(C2.path.m.enter + 60))); var tA = A.t(); A.go('end', 'in');
      return { road: 'cross', lights: true, cars: [A, B, C2], cap: [
        [0, 'The light is <b>green</b>. <b>A</b> wants to turn <b>left</b>.'],
        [A.when(A.path.m.enter) - 0.3, 'Turning left crosses the path of oncoming cars. <b>A</b> must <b>yield to oncoming traffic</b>.'],
        [tA, '<b>B</b> and <b>C</b> are through. Now <b>A</b> turns.']] };
    } }]
  };
  S['roundabout'] = {
    title: 'Roundabout',
    parts: [{ label: '', make: function () {
      var A = new Car('A', 'blue', round('north', 'left'), 0), B = new Car('B', 'red', round('south', 'straight'), 0.9);
      A.go('in', '', 70).go('exit', '', 58).signal('R', 0, 0).go('end', '', 70);
      A.sig = [['R', A.when(A.path.m.exit) - 1.3, A.when(A.path.m.exit) + 0.8]];
      B.go('yield', 'out');
      var clear = A.whenAngle(-30) + 0.2;
      B.until(Math.max(B.t() + 0.5, clear)); var tB = B.t();
      B.go('in', 'in', 62).go('exit', '', 58).go('end', '', 70);
      B.sig = [['R', B.when(B.path.m.exit) - 1.3, B.when(B.path.m.exit) + 0.8]];
      return { road: 'round', cars: [A, B], cap: [
        [0, 'Traffic goes around the island <b>counter-clockwise</b>.'],
        [B.when(B.path.m.yield) - 0.4, '<b>B</b> must <b>yield</b> to <b>A</b>, which is already in the circle.'],
        [tB, '<b>A</b> has passed. <b>B</b> enters by turning <b>right</b>.'],
        [B.when(B.path.m.exit) - 1.3, '<b>B</b> uses its <b>right turn signal</b> to show it is exiting.']] };
    } }]
  };

  // ---------- Round 1 scenes (2026-12-09): school bus, railroad, crosswalk, passing, expressway, move over ----------
  function pic(n, x, y, w, h, tr) { return '<image href="anim/' + n + '.png" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (tr ? ' transform="' + tr + '"' : '') + '/>'; }
  function lanePath(pts) { var P = new Path().at(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) { var q = pts[i]; if (typeof q === 'string') P.mark(q); else if (q.length === 4) P.quad(q[0], q[1], q[2], q[3]); else P.line(q[0], q[1]); } return P.done(0); }
  function zebra(x1, y1, x2, y2) {                              // crosswalk bars along the longer side
    var g = '', vert = (y2 - y1) > (x2 - x1);
    if (vert) for (var y = y1; y < y2 - 3; y += 9) g += '<rect x="' + x1 + '" y="' + y + '" width="' + (x2 - x1) + '" height="5" fill="' + WHT + '"/>';
    else for (var x = x1; x < x2 - 3; x += 9) g += '<rect x="' + x + '" y="' + y1 + '" width="5" height="' + (y2 - y1) + '" fill="' + WHT + '"/>';
    return g;
  }
  function wline(x1, y1, x2, y2, col, w, dash) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (col || WHT) + '" stroke-width="' + (w || 2) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
  var BUS = { art: 'yellow-school-bus', w: 27, h: 56, label: '' };
  function busLights(state) {                                    // amber, then red, flashing at the corners (local, front = up)
    var g = '';
    [-1, 1].forEach(function (sy) { [-1, 1].forEach(function (sx) {
      g += '<circle class="bA" cx="' + sx * 9.5 + '" cy="' + sy * 25.5 + '" r="2.6" fill="#ffb000" opacity="0"/><circle class="bR" cx="' + sx * 4.5 + '" cy="' + sy * 26 + '" r="2.6" fill="#ff2020" opacity="0"/>';
    }); });
    return { extra: g, onDraw: function (n, t) {
      var s = state(t), on = Math.floor(t / 0.3) % 2;
      [].forEach.call(n.querySelectorAll('.bA'), function (b, i) { b.setAttribute('opacity', s === 'amber' && (i % 2 === on) ? 1 : 0); });
      [].forEach.call(n.querySelectorAll('.bR'), function (b, i) { b.setAttribute('opacity', s === 'red' && (i % 2 === on) ? 1 : 0); });
    } };
  }
  function busCar(id, path, start, state) { var o = {}, k; for (k in BUS) o[k] = BUS[k]; var L = busLights(state); o.extra = L.extra; o.onDraw = L.onDraw; return new Car(id, 'yellow', path, start, o); }
  function stopArm(x, y, outFn) {                                // her stop-arm piece, swung out from the bus's left side (world coords, so the word reads)
    return { svg: '<g class="sarm" transform="translate(' + x + ',' + y + ') scale(0,1)">' + pic('school-bus-stop-arm-extended', 0, -7, 30, 14) + '</g>',
      tick: function (svg, t) { var a = svg.querySelector('.sarm'); a.setAttribute('transform', 'translate(' + x + ',' + y + ') scale(' + outFn(t).toFixed(2) + ',1)'); } };
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  S['school-bus'] = {
    title: 'Stopping for a school bus',
    parts: [
      { label: 'Two-lane road', make: function () {
        var bp = lanePath([[130, -75], [130, 120], 'stop', [130, 380], 'end']), tS, tIn;
        var bus = busCar('bus', bp, 0, function (t) { return t < tS ? 'amber' : t < tIn + 0.2 ? 'red' : ''; });
        bus.go('stop', 'out', 58); tS = bus.t(); tIn = tS + 5.6; bus.until(tIn + 0.6); bus.go('end', 'in', 70);
        var A = new Car('A', 'blue', lanePath([[170, 345], [170, 202], 'stop', [170, -60], 'end']), 2.4);
        A.go('stop', 'out').until(tIn + 0.9); var tA = A.t(); A.go('end', 'in');
        var B = new Car('B', 'red', lanePath([[130, -150], [130, 52], 'stop', [130, 380], 'end']), 1.1);
        B.go('stop', 'out', 62); B.until(Math.max(B.t(), bus.when(bus.path.m.stop + 70))); B.go('end', 'in');
        var K = new Car('k', 'white', lanePath([[115, 138], [62, 146], 'end']), tS + 1.0, { art: 'pedestrian-green', w: 13, h: 22, label: '', plain: true, hide: true });
        K.go('end', '', 20);
        var arm = stopArm(143.5, 134, function (t) { return clamp01((t - tS) / 0.5) * clamp01((tIn - t) / 0.5 + 1); });
        return { road: 'straight', cars: [bus, A, B, K], over: arm.svg, tick: arm.tick, cap: [
          [0, 'A school bus is about to stop. Its <b>amber</b> lights flash first.'],
          [tS, 'The bus stops. <b>Red</b> lights flash and the <b>stop arm</b> comes out.'],
          [tS + 0.9, 'On a <b>two-lane road</b>, traffic going <b>both ways</b> stops: <b>A</b> and <b>B</b>.'],
          [tIn - 0.2, 'The stop arm goes back in and the lights turn off.'],
          [tA, 'Now the cars may go.']] };
      } },
      { label: 'Four-lane road', make: function () {
        var bp = lanePath([[90, -75], [90, 150], 'stop', [90, 380], 'end']), tS, tIn;
        var bus = busCar('bus', bp, 0, function (t) { return t < tS ? 'amber' : t < tIn + 0.2 ? 'red' : ''; });
        bus.go('stop', 'out', 58); tS = bus.t(); tIn = tS + 5.6; bus.until(tIn + 0.6); bus.go('end', 'in', 70);
        var B = new Car('B', 'red', lanePath([[90, -150], [90, 82], 'stop', [90, 380], 'end']), 1.2);
        B.go('stop', 'out', 62); B.until(Math.max(B.t(), bus.when(bus.path.m.stop + 70))); B.go('end', 'in');
        var C2 = new Car('C', 'purple', lanePath([[130, -60], [130, 100], 'stop', [130, 380], 'end']), 2.6);
        C2.go('stop', 'out').until(tIn + 0.9); C2.go('end', 'in');
        var A = new Car('A', 'blue', lanePath([[210, 345], [210, -60], 'end']), tS + 1.6), D = new Car('D', 'green', lanePath([[170, 345], [170, -60], 'end']), tS + 3.0);
        A.go('end', '', 60); D.go('end', '', 60);
        var K = new Car('k', 'white', lanePath([[76, 168], [36, 174], 'end']), tS + 1.0, { art: 'pedestrian-green', w: 13, h: 22, label: '', plain: true, hide: true });
        K.go('end', '', 20);
        var arm = stopArm(103.5, 164, function (t) { return clamp01((t - tS) / 0.5) * clamp01((tIn - t) / 0.5 + 1); });
        return { road: 'four', cars: [bus, A, B, C2, D, K], over: arm.svg, tick: arm.tick, cap: [
          [0, 'This road has <b>four lanes</b>, two each way.'],
          [tS, 'The bus stops with its red lights flashing and stop arm out.'],
          [tS + 0.7, 'Traffic going the <b>same way as the bus</b> (<b>B</b> and <b>C</b>) must stop.'],
          [tS + 2.4, '<b>A</b> and <b>D</b> are going the <b>other way</b> on a four-lane road, so they do not have to stop.'],
          [tIn - 0.2, 'The stop arm goes back in. Now <b>B</b> and <b>C</b> may go.']] };
      } }]
  };

  S['railroad'] = {
    title: 'Railroad crossing with lights and gates',
    parts: [{ label: '', make: function () {
      var TY = 120, train = [], kinds = ['railroad-locomotive', 'freight-boxcar', 'freight-tanker-car', 'freight-boxcar-blue', 'freight-boxcar'], lens = [69, 58, 58, 58, 58];
      var x = -40, t0 = 3.6, vT = 120;
      for (var i = 0; i < kinds.length; i++) {
        var c = new Car('t' + i, 'white', lanePath([[x, TY], [x + 900, TY], 'end']), t0, { art: kinds[i], w: 24, h: lens[i], label: '', plain: true });
        c.go('end', '', vT); train.push(c);
        x -= (lens[i] / 2 + (lens[i + 1] || 0) / 2 + 3);
      }
      var tail = train[train.length - 1], clear = tail.when(-x + 70 + 300 + 34) , down0 = 0.9, down1 = 2.4, up0 = clear + 0.6, up1 = up0 + 1.6;
      var A = new Car('A', 'blue', lanePath([[170, 345], [170, 194], 'stop', [170, -60], 'end']), 0.6);
      A.go('stop', 'out').until(up1 + 0.9); var tA = A.t(); A.go('end', 'in');
      var B = new Car('B', 'red', lanePath([[130, -50], [130, 46], 'stop', [130, 380], 'end']), 1.4);
      B.go('stop', 'out').until(up1 + 1.3); B.go('end', 'in');
      function gate(t) { return t < down0 ? 0 : t < down1 ? (t - down0) / (down1 - down0) : t < up0 ? 1 : t < up1 ? 1 - (t - up0) / (up1 - up0) : 0; }
      var flashing = function (t) { return t >= 0.3 && t < up1; };
      var tiles = ''; for (var tx = 0; tx < 330; tx += 58) tiles += pic('railroad-tracks-straight', -15, -29, 30, 60, 'translate(' + tx + ',' + TY + ') rotate(90)');
      var under = tiles + wline(150, 176, 190, 176, WHT, 4) + wline(110, 64, 150, 64, WHT, 4) +
        '<text x="170" y="236" text-anchor="middle" font-family="Arial" font-weight="900" font-size="13" fill="' + WHT + '" opacity=".85">RXR</text>';
      function post(px, py) { return pic('railroad-crossing-gate', px - 9, py - 20, 18, 40) + '<circle class="xl" cx="' + (px - 3.8) + '" cy="' + (py - 2.5) + '" r="2.6" fill="#ff2a2a"/><circle class="xl" cx="' + (px + 3.8) + '" cy="' + (py - 2.5) + '" r="2.6" fill="#ff2a2a"/>'; }
      var over = '<g class="g1">' + pic('railroad-gate-arm', -2, -4.5, 52, 9) + '</g><g class="g2">' + pic('railroad-gate-arm', -2, -4.5, 52, 9) + '</g>' + post(214, 160) + post(86, 82);
      return { road: 'straight', under: under, over: over, cars: [A, B].concat(train), tick: function (svg, t) {
        var g = gate(t), s = Math.max(0.14, g), on = Math.floor(t / 0.4) % 2;
        svg.querySelector('.g1').setAttribute('transform', 'translate(206,162) rotate(180) scale(' + s.toFixed(2) + ',1)');
        svg.querySelector('.g2').setAttribute('transform', 'translate(94,80) scale(' + s.toFixed(2) + ',1)');
        [].forEach.call(svg.querySelectorAll('.xl'), function (l, i) { l.setAttribute('opacity', flashing(t) && i % 2 === on ? 1 : 0.15); });
      }, cap: [
        [0, '<b>A</b> and <b>B</b> are coming to a railroad crossing.'],
        [0.3, 'A train is coming. The lights flash and the gate comes down.'],
        [A.when(A.path.m.stop) - 0.3, 'Stop <b>15 to 50 feet</b> from the crossing. You must always yield to trains.'],
        [up0, 'The train has passed. Wait…'],
        [up1, 'The gate is <b>all the way up</b> and the lights have <b>stopped flashing</b>. Check all the tracks…'],
        [tA, '…then go.']] };
    } }]
  };

  S['crosswalk'] = {
    title: 'People in the crosswalk',
    parts: [
      { label: 'Turning right', make: function () {
        var P = new Car('p', 'white', lanePath([[201, 214], [201, 92], 'end']), 0.8, { art: 'wheelchair-user', w: 18, h: 20, label: '', plain: true });
        P.go('end', '', 19);
        var A = new Car('A', 'blue', cross('south', 'right', { stopY: 233 }), 0);
        A.signal('R', 0).go('stop', 'out').until(P.when(P.path.len - 4)); var tA = A.t(); A.go('end', 'in');
        A.sig = [['R', 0, A.t()]];
        var under = zebra(110, 194, 190, 208) + zebra(192, 110, 210, 190) + zebra(110, 92, 190, 106) + zebra(90, 110, 108, 190) + wline(150, 213, 190, 213, WHT, 4);
        return { road: 'cross', lights: true, under: under, cars: [A, P], cap: [
          [0, '<b>A</b> has a green light and wants to turn <b>right</b>.'],
          [1.0, 'A person is crossing in the crosswalk <b>A</b> is turning into.'],
          [A.when(A.path.m.stop), 'When you turn, you must <b>stop and yield</b> to people in the crosswalk.'],
          [tA, 'The person is all the way across. Now <b>A</b> turns.']] };
      } },
      { label: 'Marked crosswalk', make: function () {
        var P = new Car('p', 'white', lanePath([[78, 150], [226, 150], 'end']), 1.0, { art: 'pedestrian-with-white-cane', w: 13, h: 26, label: '', plain: true });
        P.go('end', '', 21);
        var done = P.when(P.path.len - 4);
        var A = new Car('A', 'blue', lanePath([[170, 345], [170, 191], 'stop', [170, -60], 'end']), 0);
        A.go('stop', 'out').until(done + 0.2); var tA = A.t(); A.go('end', 'in');
        var B = new Car('B', 'red', lanePath([[130, -45], [130, 109], 'stop', [130, 380], 'end']), 0.7);
        B.go('stop', 'out').until(done + 0.5); B.go('end', 'in');
        var under = zebra(110, 140, 190, 160) + wline(150, 172, 190, 172, WHT, 3) + wline(110, 128, 150, 128, WHT, 3);
        return { road: 'straight', under: under, cars: [A, B, P], cap: [
          [0, 'A person is crossing in a <b>marked crosswalk</b>.'],
          [A.when(A.path.m.stop) - 0.3, 'Drivers going <b>both ways</b> come to a <b>complete stop</b> and yield.'],
          [3.4, 'Always yield to a person with a disability, like this person with a white cane.'],
          [tA, 'The person is across. Now the cars may go.']] };
      } },
      { label: 'Unmarked crosswalk', make: function () {             // 2026-12-12 Road Ahead: a corner with no painted lines (handbook p. 27)
        var P = new Car('p', 'white', lanePath([[96, 201], [206, 201], 'end']), 1.2, { art: 'pedestrian-green', w: 13, h: 26, label: '', plain: true });
        P.go('end', '', 20);
        var done = P.when(P.path.len - 4);
        var A = new Car('A', 'blue', cross('south', 'straight', { stopY: 238 }), 0);
        A.go('stop', 'out').until(done + 0.2); var tA = A.t(); A.go('end', 'in');
        var ramp = function (x) { return '<rect x="' + x + '" y="194" width="12" height="14" rx="2" fill="#c98b6b" stroke="#fff" stroke-width="1" opacity=".9"/>'; };
        var under = ramp(97) + ramp(191) + '<rect x="110" y="194" width="80" height="14" fill="none" stroke="#ffd84a" stroke-width="1.5" stroke-dasharray="4 4" class="ucw" opacity="0"/>';
        return { road: 'cross', under: under, cars: [A, P], tick: function (svg, t) { var u = svg.querySelector('.ucw'); if (u) u.setAttribute('opacity', t > 0.6 && t < done ? 0.9 : 0); }, cap: [
          [0, 'A quiet corner: <b>no painted lines</b> and no signals.'],
          [0.6, 'The corner is still a crosswalk. It is called an <b>unmarked crosswalk</b> (the dotted box shows where it is).'],
          [A.when(A.path.m.stop) - 0.3, 'A person is crossing on <b>A</b>’s side of the road, so <b>A</b> stops and yields.'],
          [tA, 'The person is across. Now <b>A</b> may go.']] };
      } }]
  };

  S['passing'] = {
    title: 'Passing on a two-lane road',
    parts: [{ label: '', make: function () {
      var vB = 30, yB0 = 200;                                      // the camera follows the tractor
      var B = new Car('B', 'white', lanePath([[170, yB0], [170, -1400], 'end']), 0, { art: 'farm-tractor', w: 22, h: 35, plain: true });
      B.go('end', '', vB);
      var yb = function (t) { return yB0 - vB * t; };
      // A: catch up, follow, pull out, pass, come back when the whole tractor is in the mirror
      var t1 = 1.27, y1 = 300 - 60 * t1, t2 = t1 + 1.5, y2 = y1 - vB * 1.5, y3 = y2 - 50, d4 = (y3 - (yb(t2 + 1.07) - 55)) / 50, y4 = y3 - 80 * d4, y5 = y4 - 50;
      var A = new Car('A', 'blue', lanePath([[170, 300], [170, y1], 'f', [170, y2], 'out', [170, y2 - 22, 130, y3], 'left', [130, y4], 'back', [130, y4 - 22, 170, y5], 'in', [170, -1400], 'end']), 0);
      A.go('f', '', 60).go('out', '', vB).go('left', '', 60).go('back', '', 80).go('in', '', 70).go('end', '', 46);
      var tOut = A.when(A.path.m.out), tL = A.when(A.path.m.left), tBk = A.when(A.path.m.back), tIn = A.when(A.path.m['in']);
      A.sig = [['L', 1.2, tL], ['R', tBk - 0.5, tIn]];
      var zone = y5 - 110;
      var meet = tIn + 1.6, cy0 = yb(meet) - 40;                    // C (oncoming) reaches A's area well after A is back
      var C2 = new Car('C', 'red', lanePath([[130, cy0 - 55 * meet], [130, 600], 'end']), 0); C2.go('end', '', 55);
      var road = '<rect x="0" y="-1500" width="300" height="2000" fill="' + GRASS + '"/><rect x="92" y="-1500" width="116" height="2000" fill="#8d8473"/><rect x="110" y="-1500" width="80" height="2000" fill="' + ROAD + '"/>' +
        wline(111, -1500, 111, 500) + wline(189, -1500, 189, 500) + dashes(148, zone, 148, 500) + dashes(148, -1500, 148, zone) + wline(153, -1500, 153, zone, YEL, 3) +
        '<polygon points="208,' + (zone + 8) + ' 208,' + (zone - 8) + ' 230,' + zone + '" fill="#f5c537" stroke="#111" stroke-width="1"/>';
      return { end: meet + 2.5, under: road, cars: [B, A, C2], cam: function (t) { return 200 - yb(t); }, cap: [
        [0, '<b>B</b> is a slow farm tractor. The yellow line is <b>broken</b>, so <b>A</b> may pass when it is safe.'],
        [1.2, '<b>A</b> checks that the left lane is clear of oncoming traffic far enough ahead, and signals left.'],
        [tL, '<b>A</b> passes. The driver being passed must <b>not speed up</b>.'],
        [tBk - 0.5, '<b>A</b> can see the <b>whole</b> tractor in the rearview mirror, so it signals and moves back.'],
        [tIn + 0.3, 'A <b>solid yellow line</b> on your side means no passing. <b>A</b> is already back in its lane.'],
        [meet - 0.6, 'Be back in your lane before you are within <b>200 feet</b> of an oncoming car like <b>C</b>.']] };
    } }]
  };

  S['expressway'] = {
    title: 'Getting on the expressway',
    parts: [{ label: '', make: function () {
      var A = new Car('A', 'blue', lanePath([[338, 348], [228, 302, 220, 232], 'lane', [220, 150], 'look', [220, 112, 180, 74], 'in', [180, -60], 'end']), 0);
      A.go('lane', '', 45).go('look', 'in', 70).go('in', '', 92).go('end', '', 95);
      A.sig = [['L', A.when(A.path.m.lane) + 0.6, A.when(A.path.m['in'])]];
      var tLane = A.when(A.path.m.lane), tLook = A.when(A.path.m.look), tIn = A.when(A.path.m['in']);
      var B = new Car('B', 'red', lanePath([[180, 345], [180, -60], 'end']), tIn - 330 / 95), D = new Car('D', 'yellow', lanePath([[180, 345], [180, -60], 'end']), tIn - 195 / 95);
      var C2 = new Car('C', 'green', lanePath([[140, 345], [140, -60], 'end']), tLook - 1.4);
      B.go('end', '', 95); D.go('end', '', 95); C2.go('end', '', 105);
      [B, D, C2].forEach(function (c) { c.hide = true; });
      var g = '<rect width="300" height="300" fill="' + GRASS + '"/><rect x="0" y="0" width="70" height="300" fill="' + ROAD + '"/>' + wline(69, 0, 69, 300, YEL, 2) + dashes(35, 0, 35, 300).replace(YEL, WHT) +
        '<rect x="120" y="0" width="80" height="300" fill="' + ROAD + '"/>' +
        '<path d="M 350 352 Q 236 302 220 232 L 220 96" stroke="' + ROAD + '" stroke-width="40" fill="none"/><polygon points="200,96 240,96 200,30" fill="' + ROAD + '"/>' +
        wline(121, 0, 121, 300, YEL, 2) + dashes(160, 0, 160, 300).replace(YEL, WHT) + wline(199, 30, 199, 0) + wline(201, 96, 201, 232, WHT, 2, '8 7') + wline(200, 232, 200, 300) + wline(240, 96, 240, 232) + wline(240, 96, 201, 32);
      return { under: g, cars: [A, B, C2, D], cap: [
        [0, '<b>A</b> takes the on-ramp onto the expressway.'],
        [tLane - 0.2, 'In the <b>speed-change lane</b>, <b>A</b> speeds up to match the traffic.'],
        [tLook - 0.5, '<b>A</b> signals, checks the mirrors and looks for a gap.'],
        [tIn - 0.6, '<b>A</b> merges into the gap between <b>B</b> and <b>D</b>.'],
        [tIn + 1.0, 'The <b>right lane</b> is for slower traffic; the <b>left lane</b> is for passing.']] };
    } }]
  };

  S['move-over'] = {
    title: 'Stopped emergency vehicle (Scott’s Law)',
    parts: [
      { label: 'Move over', make: function () {
        var cop = new Car('P', 'white', lanePath([[226, 140], [226, 139], 'end']), 0, { art: 'police-car', w: 22, h: 40, lights: true, siren: false, lbY: -1, label: '' });
        var red = new Car('r', 'red', lanePath([[226, 84], [226, 83], 'end']), 0, { label: '' });
        var A = new Car('A', 'blue', lanePath([[190, 345], [190, 300], 'sig', [190, 270], 'out', [190, 245, 150, 215], 'over', [150, 120], 'past', [150, -60], 'end']), 0);
        A.go('sig', '', 80).go('out', '', 80).go('over', 'out', 60).go('past', '', 38).go('end', 'in', 60);
        A.sig = [['L', 0.35, A.when(A.path.m.over)]];
        var B = new Car('B', 'yellow', lanePath([[150, 345], [150, 280], 'slow', [150, -60], 'end']), 3.6);
        B.go('slow', 'out', 60).go('end', '', 36);
        var tO = A.when(A.path.m.over), tP = A.when(A.path.m.past);
        var g = '<rect width="300" height="300" fill="' + GRASS + '"/><rect x="210" y="0" width="34" height="300" fill="#8d8473"/><rect x="130" y="0" width="80" height="300" fill="' + ROAD + '"/>' +
          wline(131, 0, 131, 300, YEL, 2) + dashes(170, 0, 170, 300).replace(YEL, WHT) + wline(209, 0, 209, 300);
        return { under: g, cars: [cop, red, A, B], cap: [
          [0, 'A police car is <b>stopped</b> on the shoulder with its lights flashing.'],
          [0.4, '<b>A</b> slows down and <b>changes to a lane away</b> from it.'],
          [tO, 'Keep your speed down until you are past it. <b>B</b> slows down too.'],
          [tP, 'No photos and no phone within <b>500 feet</b> of an emergency scene.']] };
      } },
      { label: 'Can’t move over', make: function () {
        var cop = new Car('P', 'white', lanePath([[201, 130], [201, 129], 'end']), 0, { art: 'police-car', w: 22, h: 40, lights: true, siren: false, lbY: -1, label: '' });
        var A = new Car('A', 'blue', lanePath([[170, 345], [170, 230], 'slow', [170, 60], 'past', [170, -60], 'end']), 0);
        A.go('slow', 'out', 80).go('past', '', 26).go('end', 'in', 62);
        var B = new Car('B', 'red', lanePath([[130, -50], [130, 360], 'end']), 0.6); B.go('end', '', 64);
        var tS = A.when(A.path.m.slow), tP = A.when(A.path.m.past);
        return { road: 'straight', cars: [cop, A, B], cap: [
          [0, 'One lane each way, and <b>B</b> is coming the other way. <b>A</b> cannot change lanes.'],
          [tS - 0.6, 'So <b>A</b> <b>slows down even more</b> and goes carefully past the police car.'],
          [tP, 'Past it. Now <b>A</b> can speed back up.']] };
      } }]
  };

  // ---------- Round 2 scenes (2026-12-09): work zone, school zone, bicyclist, No-Zones, following distance, motorcycle, changing lanes, right on red ----------
  function tall(kind, y0, y1) {                                  // long roads for scenes where the picture follows a car
    var h = y1 - y0, g = '<rect x="0" y="' + y0 + '" width="300" height="' + h + '" fill="' + GRASS + '"/>';
    if (kind === 'one-way') g += '<rect x="130" y="' + y0 + '" width="80" height="' + h + '" fill="' + ROAD + '"/>' + wline(131, y0, 131, y1, YEL, 2) + wline(170, y0, 170, y1, WHT, 2, '12 9') + wline(209, y0, 209, y1);
    else g += '<rect x="92" y="' + y0 + '" width="116" height="' + h + '" fill="#8d8473"/><rect x="110" y="' + y0 + '" width="80" height="' + h + '" fill="' + ROAD + '"/>' + wline(111, y0, 111, y1) + wline(189, y0, 189, y1) + dashes(150, y0, 150, y1);
    for (var y = y0 + 60, i = 0; y < y1; y += 150, i++) g += pic(i % 3 === 1 ? 'pine-tree-canopy' : 'deciduous-tree-canopy', i % 2 ? 236 : 22, y, 44, 44);
    return g;
  }
  function hudBox(cls, x, y, w) { return '<g class="' + cls + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="22" rx="6" fill="#111a" /><text x="' + (x + w / 2) + '" y="' + (y + 15) + '" text-anchor="middle" font-family="Arial" font-weight="700" font-size="11.5" fill="#fff"></text></g>'; }
  function hudSet(svg, cls, txt, col) { var g = svg.querySelector('.' + cls); if (!g) return; var tx = g.querySelector('text'); if (tx.textContent !== txt) tx.textContent = txt; g.setAttribute('opacity', txt ? 1 : 0); if (col) tx.setAttribute('fill', col); }
  function speedOf(c, t) { return Math.max(0, (c.dist(t + 0.05) - c.dist(Math.max(c.k[0][0], t - 0.05))) / (t + 0.05 - Math.max(c.k[0][0], t - 0.05))); }
  function sign(x, y, lines, top) {                              // small white regulatory sign
    var g = '<rect x="' + (x - 17) + '" y="' + y + '" width="34" height="' + (12 + lines.length * 9) + '" rx="2" fill="#fff" stroke="#111" stroke-width="1"/>';
    if (top) g += '<rect x="' + (x - 17) + '" y="' + y + '" width="34" height="10" rx="2" fill="' + top + '" stroke="#111" stroke-width="1"/>';
    lines.forEach(function (l, i) { var big = /^\d+$/.test(l); g += '<text x="' + x + '" y="' + (y + 9 + i * 9 + (big ? 3 : 0)) + '" text-anchor="middle" font-family="Arial" font-weight="900" font-size="' + (big ? 11 : 6) + '" fill="#111">' + l + '</text>'; });
    return g;
  }
  function dynLight(x, y, rotDeg, cls) { return '<g transform="translate(' + x + ',' + y + ') rotate(' + rotDeg + ')"><rect x="-6" y="-16" width="12" height="32" rx="3" fill="#222"/><circle class="' + cls + 'r" cx="0" cy="-9" r="4"/><circle class="' + cls + 'y" cx="0" cy="0" r="4"/><circle class="' + cls + 'g" cx="0" cy="9" r="4"/></g>'; }
  function setLight(svg, cls, col) {
    var on = { r: '#ff4a4a', y: '#ffc21a', g: '#3ef07a' }, off = { r: '#4a1a1a', y: '#5a3a1a', g: '#123d23' };
    ['r', 'y', 'g'].forEach(function (k) { [].forEach.call(svg.querySelectorAll('.' + cls + k), function (c) { c.setAttribute('fill', col === k ? on[k] : off[k]); }); });
  }

  S['work-zone'] = {
    title: 'Driving through a work zone',
    parts: [{ label: '', make: function () {
      var A = new Car('A', 'blue', lanePath([[190, 345], [190, 290], 'sig', [190, 262], 'out', [190, 238, 150, 208], 'over', [150, -60], 'end']), 0);
      A.go('sig', '', 80).go('out', '', 74).go('over', 'out', 58).go('end', '', 50);
      A.sig = [['L', 0.4, A.when(A.path.m.over)]];
      var B = new Car('B', 'red', lanePath([[150, 150], [150, -60], 'end']), 0); B.go('end', '', 50);
      var C2 = new Car('C', 'yellow', lanePath([[150, 345], [150, -60], 'end']), 3.4, { hide: true }); C2.go('end', '', 50);
      var W1 = new Car('w', 'white', lanePath([[196, 70], [196, 69], 'end']), 0, { art: 'road-construction-worker', w: 17, h: 27, label: '', plain: true });
      var W2 = new Car('v', 'white', lanePath([[188, 116], [176, 112], [188, 108], 'end']), 3, { art: 'road-construction-worker', w: 17, h: 27, label: '', plain: true }); W2.go('end', '', 6);
      var g = '<rect width="300" height="300" fill="' + GRASS + '"/><rect x="130" y="0" width="80" height="300" fill="' + ROAD + '"/>' + wline(131, 0, 131, 300, YEL, 2) + wline(170, 0, 170, 300, WHT, 2, '12 9') + wline(209, 0, 209, 300);
      for (var i = 0; i <= 5; i++) g += pic('traffic-cone', 205 - i * 6.2 - 6, 232 - i * 18 - 7.5, 12, 15);   // taper from the right edge to the lane line
      for (var y = 128; y > -10; y -= 26) g += pic('work-zone-barrel', 170, y - 9, 13, 18);
      g += '<g transform="translate(190,262) scale(-1,1)">' + pic('arrow-board-trailer', -15, -19, 30, 38) + '</g>' + sign(108, 196, ['WORK', 'ZONE', 'SPEED', 'LIMIT', '45'], '#ff8a1a');
      return { under: g, cars: [A, B, C2, W1, W2], hud: hudBox('spd', 8, 8, 92), tick: function (svg, t) { hudSet(svg, 'spd', 'A: ' + Math.round(speedOf(A, t) * 0.81) + ' mph'); }, cap: [
        [0, 'The right lane is closed ahead for road work. Workers are in the road.'],
        [0.4, '<b>A</b> slows down, signals, and moves to the lane <b>away from the workers</b>.'],
        [A.when(A.path.m.over), 'Obey the work zone speed limit, <b>24 hours a day, 7 days a week</b>, even with no workers there.'],
        [6.4, 'No passing in a work zone, and no phone (under 19: none at all). Yield to workers and work vehicles.']] };
    } }]
  };

  // 2026-12-12: a flagger with a STOP / SLOW paddle (handbook: stop for a handheld STOP sign until the flagger signals it is safe to go).
  S['flagger'] = {
    title: 'A flagger with a STOP paddle',
    parts: [{ label: '', make: function () {
      var A = new Car('A', 'blue', lanePath([[190, 345], [190, 196], 'stop', [190, 176], [190, 150, 150, 112], [150, -60], 'end']), 0);
      A.go('stop', 'out', 46).until(8.6).go('end', 'in', 30);
      var B = new Car('B', 'red', lanePath([[150, -60], [150, 345], 'end']), 3.2, { hide: true }); B.go('end', '', 70);
      var F = new Car('f', 'white', lanePath([[221, 150], [221, 149], 'end']), 0, { art: 'road-construction-worker', w: 17, h: 27, label: '', plain: true });
      var g = '<rect width="300" height="300" fill="' + GRASS + '"/><rect x="130" y="0" width="80" height="300" fill="' + ROAD + '"/>' + wline(170, 0, 170, 300, YEL, 2) + wline(131, 0, 131, 300) + wline(209, 0, 209, 300);
      for (var i = 0; i <= 5; i++) g += pic('traffic-cone', 203 - i * 6 - 6, 128 - i * 12 - 7.5, 12, 15);   // taper closes your lane after the flagger
      for (var y2 = 56; y2 > -10; y2 -= 20) g += pic('traffic-cone', 167, y2 - 7.5, 12, 15);
      g += '<rect x="178" y="0" width="30" height="56" fill="#7a5a3a" opacity=".6"/>' + sign(250, 250, ['FLAGGER', 'AHEAD'], '#ff8a1a');
      var paddle = '<g class="pdl" transform="translate(236,128)"><line x1="0" y1="10" x2="0" y2="34" stroke="#444" stroke-width="2"/>' +
        '<g class="pS"><polygon points="' + oct(0, 0, 11) + '" fill="#c8102e" stroke="#fff" stroke-width="1.5"/><text y="3.5" text-anchor="middle" font-family="Arial" font-weight="900" font-size="7" fill="#fff">STOP</text></g>' +
        '<g class="pW" opacity="0"><polygon points="0,-12 12,0 0,12 -12,0" fill="#ff8a1a" stroke="#111" stroke-width="1.2"/><text y="3" text-anchor="middle" font-family="Arial" font-weight="900" font-size="6.5" fill="#111">SLOW</text></g></g>';
      return { under: g, over: paddle, cars: [A, B, F], end: 13, hud: hudBox('spd', 8, 8, 92), tick: function (svg, t) {
        var slow = t >= 8.2; svg.querySelector('.pS').setAttribute('opacity', slow ? 0 : 1); svg.querySelector('.pW').setAttribute('opacity', slow ? 1 : 0);
        hudSet(svg, 'spd', 'A: ' + Math.round(speedOf(A, t) * 0.81) + ' mph'); }, cap: [
        [0, 'A flagger ahead is holding up a <b>STOP</b> paddle.'],
        [1.4, '<b>A</b> slows down and <b>stops</b> before the flagger, just like at a stop sign.'],
        [3.4, 'Only one lane is open. Traffic from the other way goes first, so <b>A</b> waits.'],
        [8.2, 'The paddle turns to <b>SLOW</b>. Now <b>A</b> may go, slowly and carefully, through the open lane.']] };
    } }]
  };

  S['school-zone'] = {
    title: 'School zone and crossing guard',
    parts: [{ label: '', make: function () {
      var G = new Car('g', 'white', lanePath([[96, 141], [150, 141], 'mid', [150, 142], 'stay', [96, 141], 'end']), 1.2, { art: 'crossing-guard', w: 17, h: 27, label: '', plain: true });
      var kids = [];
      G.go('mid', '', 22);
      var tG = G.t();
      ['pedestrian-red', 'pedestrian-green', 'pedestrian-purple'].forEach(function (n, i) {
        var k = new Car('k' + i, 'white', lanePath([[84, 162 + (i % 2) * 4], [222, 163 - (i % 2) * 3], 'end']), tG + 0.4 + i * 1.0, { art: n, w: 11, h: 19, label: '', plain: true, hide: true });
        k.go('end', '', 24); kids.push(k);
      });
      var last = kids[2].when(kids[2].path.len - 4);
      G.until(last + 0.3).go('end', '', 22);
      var A = new Car('A', 'blue', lanePath([[170, 345], [170, 262], 'zone', [170, 188], 'stop', [170, -60], 'end']), 0);
      A.go('zone', '', 72).go('stop', 'out', 40).until(G.t() + 0.4); var tA = A.t(); A.go(A.path.m.stop + 60, 'in', 40).go('end', '', 40);
      var B = new Car('B', 'red', lanePath([[130, -45], [130, 108], 'stop', [130, 380], 'end']), 1.0);
      B.go('stop', 'out', 40).until(G.t() + 0.7); B.go('end', 'in', 40);
      var g = zebra(110, 140, 190, 162) + wline(150, 175, 190, 175, WHT, 3) + wline(110, 126, 150, 126, WHT, 3) + pic('school-roof', 2, 40, 88, 69) +
        sign(232, 238, ['SCHOOL', 'SPEED', 'LIMIT', '20'], '#e8e04a') + pic('playground-structure', 14, 178, 52, 46);
      return { road: 'straight', under: g, cars: [A, B, G].concat(kids), hud: hudBox('spd', 8, 268, 92), tick: function (svg, t) { hudSet(svg, 'spd', t < A.t() ? 'A: ' + Math.round(speedOf(A, t) * 0.5) + ' mph' : ''); }, cap: [
        [0, 'A marked <b>school zone</b> on a school day, with children present.'],
        [A.when(A.path.m.zone) - 0.3, '<b>A</b> slows to <b>20 mph</b>. No passing and no phone in a school zone.'],
        [tG - 0.6, 'The crossing guard steps out. Drivers going <b>both ways</b> stop and yield to the children.'],
        [last, 'Everyone is across and the guard is out of the road. Now the cars may go, still at 20 mph.']] };
    } }]
  };

  S['bicyclist'] = {
    title: 'Passing a bicyclist: 3 feet',
    parts: [{ label: '', make: function () {
      var K = new Car('k', 'white', lanePath([[198, 250], [198, -80], 'end']), 0, { art: 'cyclist-blue', w: 12, h: 22, label: '', plain: true }); K.go('end', '', 24);
      var B = new Car('B', 'red', lanePath([[130, 60], [130, 380], 'end']), 0); B.go('end', '', 70);
      var tW = 90 / 78, tPass = 3.3, yP = 300 - 24 * (tPass - tW);
      var A = new Car('A', 'blue', lanePath([[178, 390], [178, 300], 'wait', [178, yP], 'pull', [178, yP - 18, 166, yP - 40], 'side', [166, -10], 'by', [166, -24, 176, -44], [176, -70], 'end']), 0);
      A.go('wait', 'out', 78).go('pull', '', 24).go('side', '', 50).go('end', '', 62);
      A.sig = [['L', tPass - 0.7, A.when(A.path.m.side)]];
      var g = wline(188, 0, 188, 300, WHT, 1) + '<text x="200" y="296" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#222">SHOULDER</text>';
      return { road: 'straight', under: g, cars: [K, A, B], over: '<g class="gap" opacity="0"><line class="gl" stroke="#ffe14a" stroke-width="2"/><text class="gt" font-family="Arial" font-weight="900" font-size="10" fill="#ffe14a" text-anchor="middle">3 ft+</text></g>', tick: function (svg, t) {
        var a = pos(A.path, A.dist(t)), k = pos(K.path, K.dist(t)), on = Math.abs(a.y - k.y) < 30 && a.x < 172 && t > tPass;
        var gp = svg.querySelector('.gap'); gp.setAttribute('opacity', on ? 1 : 0);
        if (on) { var y = (a.y + k.y) / 2, l = svg.querySelector('.gl'), tx = svg.querySelector('.gt'); l.setAttribute('x1', a.x + 11); l.setAttribute('x2', k.x - 6); l.setAttribute('y1', y); l.setAttribute('y2', y); tx.setAttribute('x', (a.x + k.x) / 2 + 2); tx.setAttribute('y', y - 4); }
      }, cap: [
        [0, 'A bicyclist is riding on the shoulder. <b>B</b> is coming the other way.'],
        [1.1, '<b>A</b> slows and waits behind the bike until it can pass safely.'],
        [tPass, 'Leave at least <b>3 feet</b> when you pass a bicyclist, even on the shoulder or in a bike lane.'],
        [tPass + 3.4, 'The same goes for people walking: at least 3 feet.']] };
    } }]
  };

  S['no-zones'] = {
    title: 'Big trucks and No-Zones',
    parts: [{ label: '', make: function () {
      var vT = 60, T = new Car('T', 'white', lanePath([[190, 160], [190, -2000], 'end']), 0, { art: 'white-semi-truck', w: 26, h: 59, label: '',
        under: '<g opacity=".32" fill="#ff3b3b"><rect x="-13" y="-79" width="26" height="48"/><rect x="-13" y="30" width="26" height="66"/><rect x="-53" y="-18" width="38" height="56"/><rect x="15" y="-26" width="40" height="92"/></g>' });
      T.go('end', '', vT);
      var ty = function (t) { return 160 - vT * t; };
      var A = new Car('A', 'blue', lanePath([[150, 230], [150, ty(2.6) + 8], 'beside', [150, ty(4.3) - 112], 'ahead', [150, ty(4.3) - 140, 190, ty(4.3) - 190], 'in', [190, -2000], 'end']), 0);
      A.go('beside', '', (230 - ty(2.6) - 8) / 2.6).go('ahead', '', 108).go('in', '', 92).go('end', '', 72);
      A.sig = [['R', A.when(A.path.m.ahead) - 0.6, A.when(A.path.m['in'])]];
      var B = new Car('B', 'red', lanePath([[190, 265], [190, ty(1.2) + 62], 'close', [190, ty(6.2) + 62], 'drop', [190, -2000], 'end']), 0);
      B.go('close', '', (265 - ty(1.2) - 62) / 1.2).go('drop', '', vT).go('end', '', 46);
      var tB = A.when(A.path.m.beside), tAh = A.when(A.path.m.ahead);
      return { end: 9.5, under: tall('one-way', -2100, 600), cars: [T, A, B], cam: function (t) { return 150 - ty(t); }, cap: [
        [0, 'The red areas are the truck’s <b>No-Zones</b>: blind spots in front, behind and along both sides.'],
        [1.3, '<b>B</b> is following too close, right behind the truck. The driver cannot see <b>B</b>.'],
        [tB - 0.4, '<b>A</b> is riding beside the truck, in a No-Zone. Pass quickly. Do not ride beside a truck.'],
        [tAh - 0.6, '<b>A</b> waits until it is well ahead of the truck before moving back over. Do not cut in close in front.'],
        [6.4, '<b>B</b> drops back. Stay where the driver can see you in the side mirrors.']] };
    } }]
  };

  function follow(lead, gapSec, part) {                         // the counting game for following distance (the picture follows car A)
    var v = Math.min(60, 190 / gapSec), A, L, yA = function (t) { return 220 - v * t; };
    var gap = gapSec * v, mark = -150;                           // a tree beside the road at world y = mark
    L = new Car('L', lead.color || 'white', lanePath([[170, 220 - gap], [170, -2200], 'end']), 0, lead.o); L.go('end', '', v);
    A = new Car('A', 'blue', lanePath([[170, 220], [170, -2200], 'end']), 0); A.go('end', '', v);
    var tL = (220 - gap - mark) / v, tA = (220 - mark) / v;
    var g = tall('two', -2300, 600) + pic('deciduous-tree-canopy', 214, mark - 26, 52, 52) + '<line x1="190" y1="' + mark + '" x2="212" y2="' + mark + '" stroke="#ffe14a" stroke-width="2" stroke-dasharray="4 3"/>';
    var words = ['', 'one-thousand-one', 'one-thousand-two', 'one-thousand-three', 'one-thousand-four', 'one-thousand-five'];
    return { end: tA + 2.4, under: g, cars: [L, A], cam: function (t) { return 220 - yA(t); }, hud: hudBox('cnt', 60, 8, 180), tick: function (svg, t) {
      var s = '';
      if (t >= tL && t < tA) s = words[Math.min(5, Math.floor(t - tL) + 1)] + '…';
      else if (t >= tA) s = gapSec < part.need ? 'Only ' + gapSec + ' seconds: too close!' : gapSec + ' seconds: a safe distance.';
      hudSet(svg, 'cnt', s, t >= tA ? (gapSec < part.need ? '#ff8a8a' : '#7dffa8') : '#fff');
    }, cap: part.cap(tL, tA) };
  }
  S['following'] = {
    title: 'The three-second rule',
    parts: [
      { label: 'Too close', make: function () { return follow({ color: 'red', o: {} }, 1.5, { need: 3, cap: function (tL, tA) { return [
        [0, '<b>A</b> is following car <b>L</b>. Watch the tree.'],
        [tL, '<b>L</b> passes the tree. Start counting.'],
        [tA, '<b>A</b> reached the tree before “one-thousand-three.” That is <b>tailgating</b>, the cause of most rear-end crashes.']]; } }); } },
      { label: 'Three seconds', make: function () { return follow({ color: 'red', o: {} }, 3, { need: 3, cap: function (tL, tA) { return [
        [0, 'Now <b>A</b> leaves more room.'],
        [tL, '<b>L</b> passes the tree. Count.'],
        [tA, 'Three full seconds: good for dry roads. In rain, snow or fog, leave <b>even more</b>.']]; } }); } }]
  };
  S['motorcycle'] = {
    title: 'Following a motorcycle',
    parts: [{ label: '', make: function () { return follow({ o: { art: 'motorcyclist-with-helmet', w: 15, h: 28, label: 'M' } }, 4, { need: 3, cap: function (tL, tA) { return [
      [0, 'A motorcycle (<b>M</b>) is ahead. Motorcycles can stop in a shorter distance than a car.'],
      [tL, '<b>M</b> passes the tree. Count.'],
      [tA, 'Leave at least <b>3 to 4 seconds</b> behind a motorcycle.']]; } }); } }]
  };

  S['lane-change'] = {
    title: 'Changing lanes',
    parts: [{ label: '', make: function () {
      var v = 60, ya = function (t) { return 220 - v * t; };
      var B = new Car('B', 'red', lanePath([[150, 300], [150, -2200], 'end']), 0); B.go('end', '', 82);
      var tClear = (300 - 220 + 60) / (82 - v);
      var y1 = ya(tClear), A = new Car('A', 'blue', lanePath([[190, 220], [190, y1], 'look', [190, y1 - 40], 'go', [190, y1 - 72, 150, y1 - 110], 'in', [150, -2200], 'end']), 0);
      A.go('look', '', v).go('go', '', v).go('in', '', v).go('end', '', v);
      var tGo = A.when(A.path.m.look);
      A.sig = [['L', tGo, A.when(A.path.m['in'])]];
      return { end: tGo + 4.5, under: tall('one-way', -2300, 600), cars: [A, B], cam: function (t) { return 220 - ya(t); }, hud: hudBox('look', 70, 8, 160), tick: function (svg, t) {
        hudSet(svg, 'look', t > 0.6 && t < tGo ? '👀 A turns its head to look' : t >= tGo && t < tGo + 1.6 ? '✓ Clear. Signal left.' : '');
      }, cap: [
        [0, '<b>A</b> wants to move into the left lane.'],
        [0.6, 'Mirrors are not enough. <b>Turn your head</b> and check behind you and to the left.'],
        [1.6, '<b>B</b> is in <b>A</b>’s blind spot! <b>A</b> waits.'],
        [tGo, 'Now it is clear. <b>A</b> uses the <b>left-turn signal</b> and moves over carefully.'],
        [tGo + 2.4, '<b>Weaving</b> from lane to lane to go faster is against the law.']] };
    } }]
  };

  S['right-on-red'] = {
    title: 'Turning right on red',
    parts: [
      { label: 'Right on red', make: function () {
        var A = new Car('A', 'blue', cross('south', 'right'), 0), B = new Car('B', 'red', cross('west', 'straight'), 1.0);
        B.go('end', '', 78);
        A.go('stop', 'out').wait(1.0); var tS = A.t(); A.until(Math.max(tS, B.when(B.path.m.enter + 150))); var tA = A.t(); A.go('end', 'in');
        A.sig = [['R', 0, A.t()]];
        var lights = dynLight(200, 96 + 0, 0, 'Ls') + dynLight(100, 204, 180, 'Ln') + dynLight(204, 200, 90, 'Lw') + dynLight(96, 100, 270, 'Le');
        return { road: 'cross', under: lights + stopLine('south'), cars: [A, B], tick: function (svg) { setLight(svg, 'Ls', 'r'); setLight(svg, 'Ln', 'r'); setLight(svg, 'Lw', 'g'); setLight(svg, 'Le', 'g'); }, cap: [
          [0, '<b>A</b> has a <b>red light</b> and wants to turn right. There is no sign saying not to.'],
          [A.when(A.path.m.stop) - 0.2, 'First, a <b>complete stop</b>.'],
          [tS, 'Then yield. <b>B</b> has a green light, so <b>A</b> lets <b>B</b> go by.'],
          [tA, 'Clear. Now <b>A</b> may turn right on red.']] };
      } },
      { label: 'NO TURN ON RED', make: function () {
        var tG = 5.0;
        var A = new Car('A', 'blue', cross('south', 'right'), 0), B = new Car('B', 'red', cross('west', 'straight'), 0.6);
        B.go('end', '', 78);
        A.go('stop', 'out').until(tG + 0.6); var tA = A.t(); A.go('end', 'in');
        A.sig = [['R', 0, A.t()]];
        var lights = dynLight(200, 96, 0, 'Ls') + dynLight(100, 204, 180, 'Ln') + dynLight(204, 200, 90, 'Lw') + dynLight(96, 100, 270, 'Le');
        var nt = '<g transform="translate(220,232)"><rect x="-17" y="-20" width="34" height="40" rx="3" fill="#fff" stroke="#111" stroke-width="1.6"/>' +
          '<text y="-7" text-anchor="middle" font-family="Arial" font-weight="900" font-size="7" fill="#111">NO TURN</text><text y="4" text-anchor="middle" font-family="Arial" font-weight="900" font-size="7" fill="#111">ON</text><text y="15" text-anchor="middle" font-family="Arial" font-weight="900" font-size="7.5" fill="#d0021b">RED</text></g>';
        return { road: 'cross', under: lights + stopLine('south') + nt, cars: [A, B], tick: function (svg, t) {
          var ns = t < tG ? 'r' : 'g', ew = t < tG - 1.2 ? 'g' : t < tG ? 'y' : 'r';
          setLight(svg, 'Ls', ns); setLight(svg, 'Ln', ns); setLight(svg, 'Lw', ew); setLight(svg, 'Le', ew);
        }, cap: [
          [0, 'This corner has a <b>NO TURN ON RED</b> sign.'],
          [A.when(A.path.m.stop) - 0.2, '<b>A</b> must stop and <b>wait for the green light</b>, even if the road is clear.'],
          [tG + 0.6, 'Green. Now <b>A</b> turns right, still yielding to people walking.']] };
      } }]
  };

  // ---------- Round 3 scenes (2026-12-09): slow-moving vehicles, car door, pulled over, parallel parking, stuck on the tracks, center turn lane, funeral, weather ----------
  function beams(kind) { return kind === 'high' ? pic('headlight-beam-high', -10, -18.5 - 64, 20, 66) : pic('headlight-beam-low', -14, -18.5 - 34, 28, 36); }
  function headOpt(o, kind) { o.under = (o.under || '') + '<g class="beam" opacity=".75">' + beams(kind) + '</g>'; return o; }
  function hazards(c, t0, t1) { c.sig.push(['H', t0, t1]); return c; }
  function curbSide(x) { return '<rect x="' + x + '" y="0" width="' + (300 - x) + '" height="300" fill="#b9b4a8"/>' + wline(x, 0, x, 300, '#7a766c', 2); }

  S['slow-moving'] = {
    title: 'Slow-moving vehicles',
    parts: [
      { label: 'Farm tractor', make: function () {
        var T = new Car('T', 'white', lanePath([[170, 180], [170, 122], 'turn', [184, 98, 160, 84], [128, 72, 64, 78], [30, 80], 'end']), 0, { art: 'farm-tractor', w: 22, h: 35, label: '', plain: true });
        T.go('turn', '', 16).wait(0.4).go('end', '', 14);
        var clear = T.when(T.path.m.turn + 75);
        var A = new Car('A', 'blue', lanePath([[170, 380], [170, 250], 'close', [170, 206], 'wait', [170, -60], 'end']), 0);
        A.go('close', 'out', 82).go('wait', 'out', 16).until(clear); var tA = A.t(); A.go('end', 'in', 70);
        var field = '<rect x="0" y="20" width="92" height="160" fill="#7a5a3a"/>' ; for (var y = 26; y < 180; y += 10) field += wline(4, y, 88, y, '#5e4429', 3);
        field += '<rect x="20" y="62" width="72" height="34" fill="#8d7b5f"/>';
        return { road: 'straight', under: field, cars: [T, A], hud: hudBox('spd', 8, 268, 92), tick: function (svg, t) { hudSet(svg, 'spd', 'A: ' + Math.round(speedOf(A, t) * 0.62) + ' mph'); }, cap: [
          [0, 'A farm tractor (<b>T</b>) shows an <b>orange triangle</b>: a slow-moving vehicle, about <b>5 to 20 mph</b>.'],
          [1.2, 'You catch up much faster than you think. <b>A</b> slows down early.'],
          [T.when(T.path.m.turn) - 0.6, 'Tractors may make <b>wide turns</b> into fields with no warning. <b>A</b> stays back.'],
          [tA, 'The tractor is in the field. Only pass when it is safe and the driver knows you are there.']] };
      } },
      { label: 'Horse and buggy', make: function () {
        var vb = 18, yb = function (t) { return 260 - vb * t; };
        var H = new Car('H', 'white', lanePath([[172, 260], [172, -80], 'end']), 0, { art: 'horse-and-buggy', w: 20, h: 44, label: '', plain: true }); H.go('end', '', vb);
        var B = new Car('B', 'red', lanePath([[130, -40], [130, 380], 'end']), 0); B.go('end', '', 100);
        var t1 = 2, y1 = yb(t1) + 78, tOut = 4.0, y2 = y1 - vb * (tOut - t1), vp = 46, sAh = (y2 - 50 - (yb(tOut + 1.5) - 64)) / (vp - vb), y3 = y2 - 50 - vp * sAh;
        var A = new Car('A', 'blue', lanePath([[170, 380], [170, y1], 'f', [170, y2], 'out', [170, y2 - 22, 132, y2 - 50], 'l', [132, y3], 'b', [132, y3 - 22, 170, y3 - 50], 'in', [170, -70], 'end']), 0);
        A.go('f', 'out', (380 - y1) * 1.35 / t1).go('out', '', vb).go('l', '', 33).go('b', '', vp).go('in', '', 40).go('end', '', 55);
        A.sig = [['L', tOut - 0.8, A.when(A.path.m.l)], ['R', A.when(A.path.m.b) - 0.5, A.when(A.path.m['in'])]];
        return { road: 'straight', cars: [H, B, A], cap: [
          [0, 'A horse-drawn buggy goes only about <b>5 to 20 mph</b>. <b>A</b> slows down early.'],
          [2.2, '<b>Never honk your horn</b> near a horse. The sound can scare the animal and cause a crash.'],
          [tOut, '<b>B</b> has passed and the way is clear. <b>A</b> passes <b>slowly</b>, leaving plenty of room.'],
          [A.when(A.path.m['in']), 'Be ready to stop. Horseback riders ride with traffic, as far right as they can.']] };
      } }]
  };

  S['car-door'] = {
    title: 'Open your door the safe way',
    parts: [{ label: '', make: function () {
      var K = new Car('k', 'white', lanePath([[182, 330], [182, -60], 'end']), 0.4, { art: 'cyclist-pink', w: 12, h: 22, label: '', plain: true }); K.go('end', '', 34);
      var tOpen = Math.max(4.2, K.when(330 - 105) + 0.3);
      var P = new Car('A', 'blue', lanePath([[203, 150], [203, 149], 'end']), 0, { extra: '<g class="door" transform="translate(-10.5,-7) rotate(0)"><rect x="-1.5" y="0" width="3" height="13" rx="1" fill="#2f6fd6" stroke="#111" stroke-width=".8"/></g>',
        onDraw: function (n, t) { n.querySelector('.door').setAttribute('transform', 'translate(-10.5,-7) rotate(' + (55 * clamp01((t - tOpen) / 0.6)).toFixed(1) + ')'); } });
      var Q = new Car('q', 'gray', lanePath([[203, 236], [203, 235], 'end']), 0, { label: '' });
      var D = new Car('d', 'white', lanePath([[186, 146], [178, 138], 'out']), tOpen + 0.7, { art: 'pedestrian-blue', w: 12, h: 21, label: '', plain: true, hide: true });
      D.go('out', '', 8);
      var g = curbSide(214) + '<rect x="190" y="0" width="24" height="300" fill="' + ROAD + '"/>' + wline(190, 0, 190, 300, WHT, 1.5);
      return { road: 'straight', under: g, cars: [Q, P, K, D], hud: hudBox('look', 40, 8, 220), tick: function (svg, t) {
        hudSet(svg, 'look', t < 0.6 ? '' : t < 2.2 ? '✋ Driver reaches with the RIGHT hand…' : t < tOpen ? '👀 …turns, looks back: a bike! Wait.' : t < tOpen + 1.6 ? '✓ Clear. Open the door.' : '');
      }, cap: [
        [0, '<b>A</b> just parked. Before opening the door, check for bikes coming from behind.'],
        [0.6, 'A good habit: open the driver’s door with your <b>right hand</b>. Reaching across turns your body…'],
        [2.2, '…so you look back and <b>see the rider coming</b>.'],
        [tOpen, 'The bike has passed. Now it is safe to open the door.']] };
    } }]
  };

  S['pulled-over'] = {
    title: 'If police pull you over',
    parts: [{ label: '', make: function () {
      var A = new Car('A', 'blue', lanePath([[170, 360], [170, 205], 'sig', [170, 184, 186, 170], [201, 156, 201, 136], [201, 128], 'stop']), 0);
      A.go('sig', '', 70).go('stop', 'out', 46);
      A.sig = [['R', 0.9, A.t() + 0.4]];
      var P = new Car('P', 'white', lanePath([[170, 420], [170, 262], 'sig', [170, 242, 186, 228], [201, 214, 201, 196], [201, 190], 'stop']), 0.4, { art: 'police-car', w: 22, h: 40, lights: true, siren: false, lbY: -1, label: '' });
      P.go('sig', '', 80).go('stop', 'out', 48);
      var tS = Math.max(A.t(), P.t());
      var O = new Car('o', 'white', lanePath([[186, 196], [182, 130], 'at']), tS + 0.8, { art: 'police-officer', w: 14, h: 23, label: '', plain: true, hide: true }); O.go('at', '', 14);
      var tO = O.t();
      var steps = ['✓ Signal, pull onto the right shoulder', '✓ Stay in the car', '✓ Both hands on the wheel', '✓ Tell the officer before you reach'];
      var hud = steps.map(function (s, i) { return hudBox('st' + i, 8, 8 + i * 25, 200); }).join('');
      var at = [A.t() - 0.6, tS + 0.4, tS + 1.4, tO + 0.4];
      return { end: tO + 7, road: 'straight', cars: [A, P, O], hud: hud, tick: function (svg, t) { steps.forEach(function (s, i) { hudSet(svg, 'st' + i, t >= at[i] ? s : ''); }); }, cap: [
        [0, 'A police car with flashing lights is behind <b>A</b>.'],
        [0.9, '<b>A</b> signals and pulls over safely onto the <b>right shoulder</b>.'],
        [tS + 0.3, '<b>Stay in the car</b> with both hands on the steering wheel. Do not get out unless the officer asks.'],
        [tO, 'License or insurance in the glove box? <b>Tell the officer first</b>, then reach for it. At night you may turn on the inside light.'],
        [tO + 4, 'Got a ticket? <b>Sign it.</b> Signing does not mean you are guilty, only that you got it.']] };
    } }]
  };

  S['parallel-park'] = {
    title: 'Parallel parking',
    parts: [{ label: '', make: function () {
      var F = new Car('f', 'red', lanePath([[203, 98], [203, 97], 'end']), 0, { label: '' }), R = new Car('r', 'yellow', lanePath([[203, 222], [203, 221], 'end']), 0, { label: '' });
      var A = new Car('A', 'blue', lanePath([[172, 360], [172, 140], 'slow', [178, 100], 'side', [178, 122], [178, 146, 190, 152], [203, 158, 203, 178], 'back', [202, 160], 'park']), 0);
      A.go('slow', '', 70).go('side', 'out', 40).wait(0.8).go('back', 'io', 16).wait(0.4).go('park', 'io', 12);
      A.rev = [[A.path.m.side, A.path.m.back]];
      A.sig = [['R', 0.8, A.when(A.path.m.back)]];
      var tB = A.when(A.path.m.side) + 0.8, tE = A.t();
      var g = curbSide(214) + '<rect x="190" y="0" width="24" height="300" fill="' + ROAD + '"/>' + wline(190, 0, 190, 300, WHT, 1.5);
      var over = '<g class="inch" opacity="0"><line x1="213.5" y1="168" x2="213.5" y2="152" stroke="#ffe14a" stroke-width="2"/><text x="260" y="164" text-anchor="middle" font-family="Arial" font-weight="900" font-size="9" fill="#111">≤ 12 inches</text><line x1="218" y1="160" x2="236" y2="160" stroke="#111" stroke-width="1"/></g>';
      return { road: 'straight', under: g, over: over, cars: [F, R, A], tick: function (svg, t) { svg.querySelector('.inch').setAttribute('opacity', t > tE ? 1 : 0); }, cap: [
        [0, '<b>A</b> wants to park in the space between two parked cars.'],
        [1.0, '<b>A</b> signals, pulls up beside the front car and stops.'],
        [tB, '<b>A</b> backs in slowly, looking behind and checking the mirrors. The white lights mean reverse.'],
        [tE - 0.4, 'Parked <b>facing the same direction</b> traffic moves, with the right wheels <b>within 12 inches</b> of the curb.']] };
    } }]
  };

  S['stuck-tracks'] = {
    title: 'Stuck on the tracks',
    parts: [{ label: '', make: function () {
      var TY = 120, A = new Car('A', 'blue', lanePath([[170, 330], [170, 122], 'stop']), 0); A.go('stop', 'out', 46);
      var tS = A.t(); hazards(A, tS + 0.3, 99);
      var p1 = new Car('p1', 'white', lanePath([[183, 114], [196, 104], [262, 38], 'end']), tS + 1.0, { art: 'pedestrian-red', w: 12, h: 21, label: '', plain: true, hide: true });
      var p2 = new Car('p2', 'white', lanePath([[157, 114], [150, 100], [176, 84], [242, 18], 'end']), tS + 1.4, { art: 'pedestrian-green', w: 12, h: 21, label: '', plain: true, hide: true });
      p1.go('end', '', 26); p2.go('end', '', 26);
      var tOut = p2.t(), kinds = ['railroad-locomotive', 'freight-boxcar', 'freight-boxcar-blue'], lens = [69, 58, 58], train = [], x = 420;
      for (var i = 0; i < 3; i++) { var c = new Car('t' + i, 'white', lanePath([[x, TY], [x - 900, TY], 'end']), tS + 1.2, { art: kinds[i], w: 24, h: lens[i], label: '', plain: true }); c.go('end', '', 40); train.push(c); x += lens[i] / 2 + (lens[i + 1] || 0) / 2 + 3; }
      var stopAt = train[0].when(420 - 262);                           // the scene ends before the train reaches the car
      var tiles = ''; for (var tx = 0; tx < 330; tx += 58) tiles += pic('railroad-tracks-straight', -15, -29, 30, 60, 'translate(' + tx + ',' + TY + ') rotate(90)');
      var blue = '<g transform="translate(222,168)"><rect x="-20" y="-11" width="40" height="22" rx="2" fill="#1f5fbf" stroke="#fff" stroke-width="1"/><text y="-2" text-anchor="middle" font-family="Arial" font-weight="900" font-size="5.5" fill="#fff">EMERGENCY</text><text y="7" text-anchor="middle" font-family="Arial" font-weight="900" font-size="5.5" fill="#fff">CALL 1-800-…</text></g>';
      var arrow = '<g class="ang" opacity="0"><line x1="200" y1="100" x2="244" y2="56" stroke="#ffe14a" stroke-width="2" stroke-dasharray="5 4"/><text x="226" y="96" font-family="Arial" font-weight="900" font-size="9" fill="#ffe14a">45°</text></g>';
      return { end: stopAt, road: 'straight', under: tiles + blue, over: arrow, cars: [A, p1, p2].concat(train), hud: hudBox('call', 8, 268, 120), tick: function (svg, t) {
        svg.querySelector('.ang').setAttribute('opacity', t > tS + 1 ? 1 : 0); hudSet(svg, 'call', t > tOut - 1.5 ? '📞 Calling 911…' : '');
      }, cap: [
        [0, '<b>A</b>’s car stalls on the railroad tracks.'],
        [tS + 0.6, 'Everyone gets <b>out right away</b>.'],
        [tS + 1.6, 'Move away from the tracks at a <b>45-degree angle toward the train</b>. This keeps you away from flying pieces.'],
        [tOut - 1.5, 'Call <b>911</b>. If you can, call the railroad’s number on the <b>blue sign</b> at the crossing.']] };
    } }]
  };

  S['center-turn-lane'] = {
    title: 'Two-way left turn lane',
    parts: [{ label: '', make: function () {
      var A = new Car('A', 'blue', lanePath([[200, 360], [200, 262], 'sig', [200, 236, 160, 204], 'center', [160, 116], 'wait', [160, 90, 132, 82], [40, 80], 'end']), 0);
      A.go('sig', '', 72).go('center', '', 60).go('wait', 'out', 46);
      var B = new Car('B', 'red', lanePath([[120, -60], [120, 380], 'end']), 1.4); B.go('end', '', 72);
      var tGo = Math.max(A.t() + 0.4, B.when(60 + 80 + 40)); A.until(tGo).go('end', 'in', 46);
      A.sig = [['L', 0.4, A.when(A.path.m.wait) + 2]];
      var C2 = new Car('C', 'green', lanePath([[200, 380], [200, -60], 'end']), 2.4, { hide: true }); C2.go('end', '', 76);
      var D = new Car('D', 'yellow', lanePath([[120, -60], [120, 30], 'go', [120, 56, 160, 76], 'center', [160, 200], 'wait', [160, 232, 196, 238], [300, 240], 'end']), tGo + 2.2, { hide: true });
      D.go('go', '', 70).go('center', '', 55).go('wait', 'out', 40).wait(0.6).go('end', 'in', 46);
      D.sig = [['L', tGo + 2.2, D.when(D.path.m.wait) + 1]];
      var g = '<rect width="300" height="300" fill="' + GRASS + '"/><rect x="100" y="0" width="120" height="300" fill="' + ROAD + '"/>' +
        '<rect x="0" y="66" width="100" height="28" fill="' + ROAD + '"/><rect x="220" y="226" width="80" height="28" fill="' + ROAD + '"/>' + pic('gas-station-canopy', 0, 14, 80, 48) + pic('house-roof', 238, 252, 46, 50) +
        wline(101, 0, 101, 300) + wline(219, 0, 219, 300) + wline(139, 0, 139, 300, YEL, 2) + wline(143.5, 0, 143.5, 300, YEL, 2, '12 9') + wline(176.5, 0, 176.5, 300, YEL, 2, '12 9') + wline(181, 0, 181, 300, YEL, 2) +
        '';
      function ltArrow(x, y, r) { return '<path transform="translate(' + x + ',' + y + ') rotate(' + r + ')" d="M2 9 L2 -3 L-4 -3 L-4 -7 L-10 -1 L-4 5 L-4 1 L-2 1 L-2 9 Z" fill="' + WHT + '"/>'; }
      [150, 36, 262].forEach(function (y) { g += ltArrow(164, y - 10, 0) + ltArrow(156, y + 12, 180); });
      return { road: '', under: g, cars: [A, B, C2, D], cap: [
        [0, 'The middle lane is a <b>two-way left turn lane</b>: for cars turning left, from <b>either</b> direction.'],
        [0.4, '<b>A</b> signals and moves into it to wait, out of the way of traffic behind.'],
        [A.when(A.path.m.wait) - 0.4, '<b>A</b> waits for <b>B</b>, coming the other way.'],
        [tGo, 'Clear. <b>A</b> turns left into the gas station.'],
        [D.when(D.path.m.center), 'Cars going the other way use the same lane to turn left, like <b>D</b>.']] };
    } }]
  };

  S['funeral'] = {
    title: 'Funeral procession',
    parts: [{ label: '', make: function () {
      var cars = [], cols = ['gray', 'white', 'gray', 'white'];
      var E = new Car('P', 'white', cross('west', 'straight'), 0.4, { art: 'police-car', w: 22, h: 40, lights: true, siren: false, lbY: -1, label: '' }); E.go('end', '', 52); cars.push(E);
      cols.forEach(function (c, i) {
        var f = new Car('f' + i, c, cross('west', 'straight'), 0.4 + (i + 1) * 1.15, headOpt({ label: '', extra: '<rect x="-9" y="-16" width="7" height="4" fill="#6b2fbf"/>' }, 'low'));
        f.go('end', '', 52); hazards(f, 0, 99); cars.push(f);
      });
      var last = cars[cars.length - 1];
      var A = new Car('A', 'blue', cross('south', 'straight'), 0.8); A.go('stop', 'out').until(last.when(last.path.m.enter + 70)); var tA = A.t(); A.go('end', 'in');
      return { road: 'cross', signs: ['south', 'north'], cars: [A].concat(cars), cap: [
        [0, 'A <b>funeral procession</b>: a line of cars with <b>headlights and hazard lights</b> on, led by a police car.'],
        [A.when(A.path.m.stop) - 0.2, '<b>A</b> must <b>yield</b> to every car in the procession.'],
        [3.6, 'Do <b>not</b> drive between the cars unless a police officer tells you to, and do not join the line.'],
        [tA, 'The last car has passed. Now <b>A</b> may go.']] };
    } }]
  };

  S['weather'] = {
    title: 'Rain, fog and winter',
    parts: [
      { label: 'Rain', make: function () {
        var A = new Car('A', 'blue', lanePath([[170, 380], [170, 200], 'water', [170, -70], 'end']), 0, headOpt({}, 'low'));
        A.go('water', 'out', 70).go('end', '', 34);
        var B = new Car('B', 'red', lanePath([[130, -60], [130, 380], 'end']), 1.2, headOpt({}, 'low')); B.go('end', '', 38);
        var rain = '<defs><pattern id="rainP" width="26" height="42" patternUnits="userSpaceOnUse"><line x1="5" y1="0" x2="1" y2="12" stroke="#d6ebff" stroke-width="1.2" opacity=".75"/><line x1="18" y1="20" x2="14" y2="32" stroke="#d6ebff" stroke-width="1.2" opacity=".75"/></pattern></defs><rect class="rain" width="300" height="300" fill="url(#rainP)"/><rect width="300" height="300" fill="#0b1a33" opacity=".28"/>';
        return { road: 'straight', under: pic('standing-water', 140, 120, 56, 38), hud: rain + hudBox('spd', 8, 268, 92) + hudBox('wip', 150, 8, 140), cars: [A, B], tick: function (svg, t) {
          svg.querySelector('#rainP').setAttribute('patternTransform', 'translate(' + (-(t * 40) % 26).toFixed(1) + ',' + ((t * 260) % 42).toFixed(1) + ')');
          hudSet(svg, 'spd', 'A: ' + Math.round(speedOf(A, t) * 0.62) + ' mph'); hudSet(svg, 'wip', 'Wipers ON = lights ON');
        }, cap: [
          [0, 'Illinois law: <b>wipers on = headlights on</b>.'],
          [1.2, 'Roads get slippery as soon as light rain starts. <b>A</b> slows down.'],
          [3.0, 'Slow down to avoid <b>hydroplaning</b> (tires riding on top of water).'],
          [5.0, 'If you skid, take your foot off the gas and ride it out. <b>Never</b> drive through a flooded road.']] };
      } },
      { label: 'Fog', make: function () {
        var tLow = 2.6, A = new Car('A', 'blue', lanePath([[170, 380], [170, -70], 'end']), 0, { under: '<g class="bh" opacity=".8">' + beams('high') + '</g><g class="bl" opacity="0">' + beams('low') + '</g>',
          onDraw: function (n, t) { n.querySelector('.bh').setAttribute('opacity', t < tLow ? 0.8 : 0); n.querySelector('.bl').setAttribute('opacity', t < tLow ? 0 : 0.8); } });
        A.go(150, 'out', 60).go('end', '', 30);
        var L = new Car('L', 'red', lanePath([[170, 60], [170, -70], 'end']), 0); L.go('end', '', 30);
        var fog = '<rect class="fog" width="300" height="300" fill="#e9eef2" opacity=".55"/>';
        return { road: 'straight', cars: [L, A], hud: fog + hudBox('lt', 150, 8, 140), tick: function (svg, t) {
          svg.querySelector('.fog').setAttribute('opacity', t < tLow ? 0.7 : 0.5); hudSet(svg, 'lt', t < tLow ? 'High beams: ✗' : 'Low beams: ✓', t < tLow ? '#ff8a8a' : '#7dffa8');
        }, cap: [
          [0, 'In fog, high beams make it <b>harder</b> to see.'],
          [tLow, 'Use <b>low beams</b> (dim lights) or fog lights, not high beams.'],
          [4.0, 'Slow down, turn off cruise control and leave more space. If the fog is too thick, pull off the road and stop.']] };
      } },
      { label: 'Winter bridge', make: function () {
        var A = new Car('A', 'blue', lanePath([[170, 380], [170, 250], 'brake', [170, 190], 'bridge', [170, -70], 'end']), 0);
        A.go('brake', '', 66).go('bridge', 'out', 46).go('end', '', 26);
        var snow = '<rect width="300" height="300" fill="#eef3f7"/><rect x="0" y="80" width="300" height="80" fill="#4f86b8"/>';
        var g = '<rect x="104" y="72" width="92" height="96" fill="#9aa1a8"/><rect x="110" y="0" width="80" height="300" fill="' + ROAD + '"/>' + wline(111, 0, 111, 300) + wline(189, 0, 189, 300) + dashes(150, 0, 150, 300) +
          wline(106, 72, 106, 168, '#6b7178', 4) + wline(194, 72, 194, 168, '#6b7178', 4) + pic('ice-patch', 118, 90, 66, 46) +
          '<text x="250" y="124" text-anchor="middle" font-family="Arial" font-weight="900" font-size="9" fill="#fff">BRIDGE</text>' + sign(68, 196, ['BRIDGE', 'ICES', 'BEFORE', 'ROAD'], '#f5c537');
        return { road: '', under: snow + g, cars: [A], hud: hudBox('spd', 8, 268, 92), tick: function (svg, t) { hudSet(svg, 'spd', 'A: ' + Math.round(speedOf(A, t) * 0.62) + ' mph'); }, cap: [
          [0, 'The road is clear, but the bridge ahead still has ice.'],
          [1.6, '<b>Bridges, overpasses, and shady spots</b> can stay icy after the rest of the road is clear.'],
          [3.2, '<b>A</b> brakes <b>gently and early</b>, before the bridge, and crosses slowly. No cruise control on icy roads.']] };
      } }]
  };

  // ---------- player ----------
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mount(box) {
    var sc = S[box.getAttribute('data-anim')]; if (!sc || box.getAttribute('data-on')) return;
    box.setAttribute('data-on', '1');
    var part = Math.max(0, Math.min(sc.parts.length - 1, +(box.getAttribute('data-part') || 0) || 0)), data, svg, world, cars, t = 0, last = 0, playing = false, raf = 0, end = 0;   // data-part: open on that part
    box.innerHTML = (sc.parts.length > 1 ? '<div class="atabs">' + sc.parts.map(function (p, i) { return '<button class="btn sm" data-p="' + i + '">' + p.label + '</button>'; }).join('') + '</div>' : '') +
      '<div class="astage"></div><div class="acap" role="status"></div>' +
      '<div class="actl"><button class="btn sm main" data-a="play">▶ Play</button><button class="btn sm" data-a="again">↺ Watch again</button></div>';
    var stage = box.querySelector('.astage'), cap = box.querySelector('.acap'), playBtn = box.querySelector('[data-a=play]');
    function build() {
      data = sc.parts[part].make(); end = 0;
      data.cars.forEach(function (c) { end = Math.max(end, c.t()); });
      end += 0.6; if (data.end) end = data.end;
      var g = '<svg xmlns="' + NS + '" viewBox="0 0 300 300" role="img" aria-label="' + sc.title + ' animation"><g class="world">' + (data.road ? roads(data.road) : '') + (data.under || '');
      if (data.signs) (data.signs === 'stop' ? ['south', 'west', 'north', 'east'] : data.signs).forEach(function (f) { g += stopLine(f) + stopSign(f); });
      if (data.lights) { g += light('south', 'green') + light('north', 'green') + light('east', 'red') + light('west', 'red'); }
      g += data.cars.map(carSvg).join('') + (data.over || '') + '</g>' + (data.hud || '') + (data.noN ? '' : '<text x="292" y="16" text-anchor="end" font-family="Arial" font-size="11" font-weight="700" fill="#fff">N ↑</text>') + '</svg>';
      stage.innerHTML = g; svg = stage.firstChild; world = svg.querySelector('.world');
      cars = data.cars.map(function (c) { var n = svg.querySelector('[data-id="' + c.id + '"]'); return { c: c, n: n, lab: n.querySelector('.lab'), brk: n.querySelectorAll('.brk'), L: n.querySelectorAll('.sL'), R: n.querySelectorAll('.sR') }; });
      [].forEach.call(box.querySelectorAll('[data-p]'), function (b) { b.classList.toggle('main', +b.getAttribute('data-p') === part); });
      t = 0; draw();
    }
    function draw() {
      cars.forEach(function (o) {
        var c = o.c, d = c.dist(t), q = pos(c.path, d), v = (c.dist(t + 0.05) - d) / 0.05, vb = (d - c.dist(Math.max(0, t - 0.05))) / 0.05;
        var gone = c.path.m.end != null && c.k.length > 1 && d >= c.path.len - 1;   // only cars that drive off the picture vanish
        var back = c.rev.some(function (r) { return d > r[0] + 0.01 && d <= r[1] + 0.01; }); if (back) q.h += 180;
        [].forEach.call(o.n.querySelectorAll('.rvs'), function (b) { b.setAttribute('opacity', back && d < c.rev[0][1] - 0.5 ? 1 : 0); });
        o.n.setAttribute('transform', 'translate(' + q.x.toFixed(1) + ',' + q.y.toFixed(1) + ') rotate(' + q.h.toFixed(1) + ')');
        o.n.style.opacity = gone || (c.hide && t < c.k[0][0]) ? 0 : 1;
        if (c.onDraw) c.onDraw(o.n, t);
        o.lab.setAttribute('transform', 'rotate(' + (-q.h).toFixed(1) + ')');
        var braking = t > c.k[0][0] && d > 0 && (v < 4 || v < vb - 1.2);
        [].forEach.call(o.brk, function (b) { b.setAttribute('opacity', braking ? 1 : 0.35); });
        if (c.lights) {
          var fl = Math.floor(t / 0.22) % 2 === 0, rings = o.n.querySelectorAll('.ring');
          o.n.querySelector('.lbR').setAttribute('opacity', fl ? 1 : 0.2); o.n.querySelector('.lbB').setAttribute('opacity', fl ? 0.2 : 1);
          [].forEach.call(rings, function (r, k) { var f = (t * 1.4 + k / 2) % 1; r.setAttribute('r', (16 + f * 30).toFixed(1)); r.setAttribute('opacity', (0.75 * (1 - f)).toFixed(2)); });
        }
        var on = { L: false, R: false }, blink = Math.floor(t / 0.35) % 2 === 0;
        c.sig.forEach(function (s) { if (t >= s[1] && t <= s[2]) { if (s[0] === 'H') on.L = on.R = blink; else on[s[0]] = blink; } });
        [].forEach.call(o.L, function (b) { b.setAttribute('opacity', on.L ? 1 : 0); });
        [].forEach.call(o.R, function (b) { b.setAttribute('opacity', on.R ? 1 : 0); });
      });
      if (data.cam) world.setAttribute('transform', 'translate(0,' + data.cam(t).toFixed(1) + ')');
      if (data.tick) data.tick(svg, t);
      var txt = ''; data.cap.forEach(function (c) { if (t >= c[0]) txt = c[1]; });
      if (cap.innerHTML !== txt) cap.innerHTML = txt;
    }
    function frame(now) {
      if (!document.body.contains(box)) { playing = false; return; }
      if (!playing) return;
      t += Math.min(0.3, Math.max(0, (now - last) / 1000)); last = now;      // real time, so slow computers keep the right speed
      if (t >= end) { t = end; playing = false; playBtn.textContent = '▶ Play'; }
      draw();
      if (playing) raf = requestAnimationFrame(frame);
    }
    function play() { if (t >= end) t = 0; playing = true; playBtn.textContent = '⏸ Pause'; last = performance.now(); raf = requestAnimationFrame(frame); }
    function pause() { playing = false; playBtn.textContent = '▶ Play'; }
    box.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-p')) { pause(); part = +b.getAttribute('data-p'); build(); play(); return; }
      var a = b.getAttribute('data-a');
      if (a === 'play') { if (playing) pause(); else play(); }
      if (a === 'again') { pause(); t = 0; draw(); play(); }
    };
    build();
    var dbg = /[?&]animt=([0-9.]+)/.exec(location.search);           // testing: show the scene frozen at this second
    if (dbg) { var dp = /[?&]animp=([0-9])/.exec(location.search); if (dp && sc.parts[+dp[1]]) { part = +dp[1]; build(); } t = Math.min(end, +dbg[1]); draw(); return; }
    if (!reduce) play();
  }

  // ---------- 2026-12-12 (Colleen: explanations as visual and animated as possible): lessons that had no picture ----------
  function hiwayG() { return '<rect width="300" height="300" fill="' + GRASS + '"/><rect x="210" y="0" width="34" height="300" fill="#8d8473"/><rect x="130" y="0" width="80" height="300" fill="' + ROAD + '"/>' +
    wline(131, 0, 131, 300, YEL, 2) + dashes(170, 0, 170, 300).replace(YEL, WHT) + wline(209, 0, 209, 300); }
  S['blowout'] = {
    title: 'A tire blows out',
    parts: [{ label: '', make: function () {
      var A = new Car('A', 'blue', lanePath([[170, 345], [170, 250], 'pop', [165, 234], [175, 218], [166, 202], [173, 186], [170, 170], [170, 140, 201, 100], [201, 60], 'stop']), 0);
      A.go('pop', '', 72).go('stop', 'out', 66);
      var tP = A.when(A.path.m.pop), tS = A.t();
      A.sig = [['R', tP + 1.3, tS], ['L', tS, 1e9], ['R', tS, 1e9]];
      return { road: 'straight', cars: [A], end: tS + 2.2, hud: hudBox('spd', 8, 8, 84) + hudBox('msg', 98, 8, 178), tick: function (svg, t) {
        hudSet(svg, 'spd', 'A: ' + Math.round(speedOf(A, t) * 0.81) + ' mph');
        hudSet(svg, 'msg', t >= tP && t < tP + 1.3 ? '💥 BANG! A tire blew out' : t >= tP + 1.3 && t < tS ? 'Ease off gas · no hard braking' : t >= tS ? '⚠️ Flashers on' : '');
      }, cap: [
        [0, '<b>A</b> is driving along at a normal speed.'],
        [tP, '<b>Bang!</b> A tire bursts. The car shakes and pulls to one side.'],
        [tP + 1.3, '<b>Do not brake suddenly.</b> <b>A</b> eases off the gas and holds the wheel firmly.'],
        [tS - 1.6, '<b>A</b> slows down little by little and pulls off the road.'],
        [tS, 'Off the road and stopped, with the flashers on.']] };
    } }]
  };
  S['stranded'] = {
    title: 'If your car breaks down',
    parts: [
      { label: 'Busy highway', make: function () {
        var A = new Car('A', 'blue', lanePath([[190, 345], [190, 250], 'trouble', [190, 205, 226, 160], [226, 120], 'stop']), 0);
        A.go('trouble', '', 60).go('stop', 'out', 50); var tS = A.t();
        A.sig = [['R', 0.5, tS], ['L', tS, 1e9], ['R', tS, 1e9]];
        var B = new Car('B', 'red', lanePath([[190, 360], [190, -60], 'end']), tS + 0.3); B.go('end', '', 95);
        var C2 = new Car('C', 'yellow', lanePath([[150, 360], [150, -60], 'end']), tS + 1.1); C2.go('end', '', 105);
        return { under: hiwayG(), cars: [A, B, C2], end: tS + 5, hud: hudBox('msg', 8, 8, 230), tick: function (svg, t) {
          hudSet(svg, 'msg', t < 0.5 ? '⚠️ Engine trouble' : t >= tS + 0.8 ? '📞 Call 911 · stay in, seat belt on' : '');
        }, cap: [
          [0, '<b>A</b>’s engine starts to fail on a busy, fast highway.'],
          [0.5, '<b>A</b> signals and pulls as far onto the <b>right shoulder</b> as it can.'],
          [tS, 'Stopped. <b>Hazard lights</b> on. Call <b>911</b>.'],
          [tS + 1.6, 'Traffic is fast and close, so <b>stay in the car</b> with your seat belt on until help comes.']] };
      } },
      { label: 'Quiet road', make: function () {
        var A = new Car('A', 'blue', lanePath([[170, 345], [170, 250], 'trouble', [170, 215, 201, 175], [201, 140], 'stop']), 0);
        A.go('trouble', '', 50).go('stop', 'out', 42); var tS = A.t();
        A.sig = [['R', 0.5, tS], ['L', tS, 1e9], ['R', tS, 1e9]];
        var P = new Car('p', 'white', lanePath([[214, 138], [262, 168], [262, 200], 'out']), tS + 1.4, { art: 'pedestrian-green', w: 13, h: 22, label: '', plain: true, hide: true });
        P.go('out', '', 16);
        var rail = wline(250, 60, 250, 230, '#c8ccd4', 3);
        return { road: 'straight', under: rail, cars: [A, P], end: tS + 6, cap: [
          [0, '<b>A</b> breaks down on a quiet road.'],
          [0.5, '<b>A</b> signals and pulls far onto the <b>right shoulder</b>.'],
          [tS, 'Stopped. <b>Hazard lights</b> on. Call <b>911</b>.'],
          [tS + 1.4, 'If it is safe, get out on the side <b>away from traffic</b> and move away from the car, like behind a guard rail.']] };
      } }]
  };
  S['motorcycle-left'] = {
    title: 'Look for motorcycles before you turn left',
    parts: [{ label: '', make: function () {
      var A = new Car('A', 'red', cross('south', 'left'), 0), B = new Car('B', 'blue', cross('north', 'straight'), 0.9);
      var M = new Car('M', 'white', cross('north', 'straight'), 2.3, { art: 'motorcyclist-with-helmet', w: 15, h: 28, label: 'M' });
      B.go('end'); M.go('end');
      A.signal('L', 0).go('enter', 'out').until(Math.max(A.t() + 0.5, M.when(M.path.m.enter + 60))); var tA = A.t(); A.go('end', 'in');
      return { road: 'cross', lights: true, cars: [A, B, M], cap: [
        [0, 'The light is <b>green</b>. <b>A</b> wants to turn <b>left</b>.'],
        [1.0, '<b>B</b> is coming. Right behind it is a <b>motorcycle</b> (<b>M</b>). It is small and easy to miss.'],
        [2.6, 'The most common motorcycle crash: a car <b>turns left in front of</b> one. <b>A</b> keeps looking and waits.'],
        [tA, '<b>M</b> is through. Now <b>A</b> turns.']] };
    } }]
  };
  S['reaction'] = {
    title: 'Alcohol slows your reaction time',
    parts: [{ label: '', make: function () {
      var v = 80, tBall = 1.2;
      var A = new Car('A', 'blue', lanePath([[150, 345], [150, 345 - v * (tBall + 0.6)], 'see', [150, 150], 'stop']), 0);
      A.go('see', '', v).go('stop', 'out', v);
      var B = new Car('B', 'red', lanePath([[190, 345], [190, 345 - v * (tBall + 1.4)], 'see', [190, 345 - v * (tBall + 1.4) - 51], 'stop', [190, 0], 'end']), 0);
      B.go('see', '', v).go('stop', 'out', v);
      var tA = A.when(A.path.m.see), tB = B.when(B.path.m.see), tBs = B.when(B.path.m.stop);
      var balls = [150, 190].map(function (x, i) { return new Car('o' + i, 'white', lanePath([[x, 112], [x, 111], 'sit']), tBall, { art: 'ball-in-road', w: 14, h: 14, label: '', plain: true, hide: true }); });
      var g = '<rect width="300" height="300" fill="' + GRASS + '"/><rect x="130" y="0" width="80" height="300" fill="' + ROAD + '"/>' + wline(131, 0, 131, 300) + dashes(170, 0, 170, 300).replace(YEL, WHT) + wline(209, 0, 209, 300);
      return { under: g, cars: [A, B].concat(balls), end: tBs + 3, hud: hudBox('ra', 8, 8, 118) + hudBox('rb', 174, 8, 118), tick: function (svg, t) {
        hudSet(svg, 'ra', t >= tA ? 'A reacts: brakes' : '', '#9be7ff'); hudSet(svg, 'rb', t >= tB ? 'B reacts: brakes' : t >= tA ? 'B: still going…' : '', '#ffb3b3');
      }, cap: [
        [0, 'Same car, same speed. <b>A</b> is sober. <b>B</b> has been drinking.'],
        [tBall, 'A ball rolls into the road!'],
        [tA, '<b>A</b> sees it and brakes in time.'],
        [tA + 0.4, 'Alcohol <b>slows reaction time</b>. <b>B</b> is still going.'],
        [tB, '<b>B</b> brakes much later, and it is too late to stop before the ball.'],
        [tBs + 0.6, 'Alcohol affects your driving even below the legal limit. Only <b>time</b> removes it.']] };
    } }]
  };

  // ---------- 2026-12-13 What Went Wrong? traffic-camera replays (Colleen approved all five crashes 12/12). Captions never give the answer away. ----------
  function sAt(path, x, y) { var b = 0, bd = 1e9; for (var i = 0; i < path.p.length; i++) { var d = Math.hypot(path.p[i][0] - x, path.p[i][1] - y); if (d < bd) { bd = d; b = path.s[i]; } } return b; }
  function bumpFx(x, y, near) {
    var pts = []; for (var i = 0; i < 16; i++) { var r = i % 2 ? 7 : 16, a = i * Math.PI / 8; pts.push((r * Math.cos(a)).toFixed(1) + ',' + (r * Math.sin(a)).toFixed(1)); }
    return '<g class="bump" opacity="0" transform="translate(' + x + ',' + y + ')">' + (near ? '<circle r="15" fill="none" stroke="#ffd84a" stroke-width="3" stroke-dasharray="4 3"/><text y="5" text-anchor="middle" font-family="Arial" font-weight="900" font-size="15" fill="#ffd84a">!</text>' :
      '<polygon points="' + pts.join(' ') + '" fill="#ffd84a" stroke="#e8505b" stroke-width="2"/>') + '</g>';
  }
  function camTick(tB) { return function (svg, t) {
    var g = svg.querySelector('.bump'); if (g) { var on = t >= tB, f = Math.min(1, (t - tB) / 0.25); g.setAttribute('opacity', on ? 1 : 0); if (on) g.firstChild.setAttribute('transform', 'scale(' + (0.4 + 0.6 * f).toFixed(2) + ')'); }
    hudSet(svg, 'rec', (Math.floor(t * 2) % 2 ? '● ' : '○ ') + 'REC  CAM 3', '#ffb3b3');
  }; }
  function camOut(sc, tB, near) { sc.end = tB + 2.4; sc.hud = hudBox('rec', 8, 8, 104); sc.tick = camTick(tB); sc.cap.push([tB, near ? '😮 Close call!' : '💥 Bump!']); return sc; }

  S['cam-left-turn'] = { title: 'Traffic camera: left turn', parts: [{ label: '', make: function () {
    var A = new Car('A', 'blue', cross('south', 'left'), 0), B = new Car('B', 'red', cross('north', 'straight'), 0);
    var dA = sAt(A.path, 140, 137);                 // A's nose is across B's lane
    A.signal('L', 0).go('enter', '', 62).go(dA, '', 46); var tB = A.t();
    var dB = sAt(B.path, 130, 105), v = 88; B.k[0][0] = tB - dB / v; B.go(dB, '', v);
    A.sig = [['L', 0, tB]];
    var sc = { road: 'cross', lights: true, over: bumpFx(132, 124), cars: [A, B], cap: [[0, '📹 Camera replay. Both cars have a green light.'], [1.2, 'Watch car <b>A</b>.']] };
    return camOut(sc, tB);
  } }] };

  S['cam-rear-end'] = { title: 'Traffic camera: stopped at a red light', parts: [{ label: '', make: function () {
    var g = '<rect width="300" height="300" fill="' + GRASS + '"/><rect x="130" y="0" width="80" height="300" fill="' + ROAD + '"/><rect x="0" y="22" width="300" height="70" fill="' + ROAD + '"/>' +
      wline(131, 92, 131, 300) + wline(209, 92, 209, 300) + dashes(170, 92, 170, 300) + wline(170, 100, 209, 100, WHT, 4) + dashes(0, 57, 300, 57) + dynLight(222, 108, 0, 'Lr');
    var L1 = new Car('L', 'blue', lanePath([[190, 230], [190, 119], 'stop']), 0), L2 = new Car('M', 'red', lanePath([[190, 290], [190, 170], 'stop']), 0.5), L3 = new Car('W', 'white', lanePath([[190, 350], [190, 221], 'stop']), 1.0);
    L1.go('stop', 'out', 60); L2.go('stop', 'out', 60); L3.go('stop', 'out', 60);
    var C2 = new Car('G', 'green', lanePath([[190, 470], [190, 300], 'late', [190, 257], 'hit']), 2.2);
    C2.go('late', '', 90).go('hit', '', 70); var tB = C2.t();
    var sc = { under: g, over: bumpFx(190, 239), cars: [L1, L2, L3, C2], cap: [[0, '📹 Camera replay. The light is red, and cars stop in a line.'], [2.2, 'Watch car <b>G</b>.']] };
    camOut(sc, tB); var tk = sc.tick; sc.tick = function (svg, t) { setLight(svg, 'Lr', 'r'); tk(svg, t); }; return sc;
  } }] };

  S['cam-four-way'] = { title: 'Traffic camera: four-way stop', parts: [{ label: '', make: function () {
    var P = new Car('P', 'purple', cross('west', 'straight'), 0), Y = new Car('Y', 'yellow', cross('south', 'straight'), 0), G = new Car('C', 'green', cross('north', 'straight'), 0.4);
    P.go('stop', 'out').wait(1.0); var dP = sAt(P.path, 166, 170); P.go(dP, 'in');
    var tB = P.t();
    var dY = sAt(Y.path, 170, 200), v = 64; Y.k[0][0] = tB - dY / v; Y.go(dY, '', v);
    G.go('stop', 'out').until(tB + 2.4);
    var sc = { road: 'cross', signs: 'stop', over: bumpFx(170, 183), cars: [P, Y, G], cap: [[0, '📹 Camera replay. Every direction has a STOP sign.'], [0.8, 'Watch car <b>Y</b>.']] };
    return camOut(sc, tB);
  } }] };

  S['cam-blind-spot'] = { title: 'Traffic camera: two lanes going the same way', parts: [{ label: '', make: function () {
    var g = '<rect width="300" height="300" fill="' + GRASS + '"/><rect x="128" y="0" width="84" height="300" fill="' + ROAD + '"/>' + wline(129, 0, 129, 300, YEL, 2) + wline(211, 0, 211, 300) + wline(170, 0, 170, 300, WHT, 2, '12 9');
    var v = 42, A = new Car('A', 'blue', lanePath([[191, 340], [191, 232], 'sig', [191, 205, 171, 176], 'hit']), 0), G = new Car('B', 'gray', lanePath([[150, 380], [150, 204], 'hit']), 0);
    A.go('sig', '', v).go('hit', '', v); var tB = A.t();
    G.k[0][0] = tB - G.path.m.hit / v; G.go('hit', '', v);
    A.sig = [['L', A.when(A.path.m.sig) - 0.4, tB]];
    var sc = { under: g, over: bumpFx(162, 192), cars: [A, G], cap: [[0, '📹 Camera replay. Two lanes, both going the same way.'], [1.0, 'Watch car <b>A</b>.']] };
    return camOut(sc, tB);
  } }] };

  S['cam-right-on-red'] = { title: 'Traffic camera: right turn on red', parts: [{ label: '', make: function () {
    var A = new Car('A', 'red', cross('south', 'right', { stopY: 236 }), 0);
    var P = new Car('p', 'white', lanePath([[214, 201], [140, 201], 'end']), 0.6, { art: 'pedestrian-blue', w: 13, h: 26, label: '', plain: true });
    var dP = sAt(P.path, 182, 201); P.go(dP, '', 19); var tB = P.t(); P.wait(0.8).go('end', '', 19);
    var dA = sAt(A.path, 170, 226); A.k[0][0] = tB - (dA / 70) * 1.35; A.go(dA, 'out', 70);
    A.sig = [['R', 0, 1e9]];
    var lights = dynLight(200, 96, 0, 'Ls') + dynLight(80, 222, 180, 'Ln') + dynLight(216, 226, 90, 'Lw') + dynLight(96, 100, 270, 'Le');
    var walk = '<g transform="translate(94,201)"><rect x="-9" y="-9" width="18" height="18" rx="3" fill="#111"/><text y="5" text-anchor="middle" font-size="12">🚶</text></g>';
    var under = lights + zebra(110, 194, 190, 208) + wline(150, 216, 190, 216, WHT, 4) + walk;
    var sc = { road: 'cross', under: under, over: bumpFx(178, 205, true), cars: [A, P], cap: [[0, '📹 Camera replay. Car A has a red light. The cross street has a green light, and the WALK signal is on.'], [1.2, 'Watch car <b>A</b>.']] };
    camOut(sc, tB, true); var tk = sc.tick; sc.tick = function (svg, t) { setLight(svg, 'Ls', 'r'); setLight(svg, 'Ln', 'r'); setLight(svg, 'Lw', 'g'); setLight(svg, 'Le', 'g'); tk(svg, t); }; return sc;
  } }] };

  // ---------- 2026-12-13 animated explainers for law lessons that had no picture (Colleen: explanations as visual and animated as possible) ----------
  // No road, no cars: a drawing plus steps that appear on time. SVG words go through TX() (the page does not translate drawings).
  function TX(x) { var E = window.PERMIT_UI_ES; if (!E || !x) return x; if (E[x]) return E[x]; var nums = x.match(/\d+/g) || [], k = x.replace(/\d+/g, '#'), y = E[k]; if (!y) return x; var i = 0; return y.replace(/#/g, function () { return nums[i++] || ''; }); }   // numbers as #, like the page
  var BG = '#1e2540', INKW = '#eef1fb', MUTE = '#9aa6c7', OKC = '#3ecf8e', BADC = '#ff6b6b', GOLD = '#f5c537';
  function tx(x, y, s, size, fill, anchor, w) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" font-family="Arial" font-weight="' + (w || 700) + '" font-size="' + (size || 12) + '" fill="' + (fill || INKW) + '">' + TX(s) + '</text>'; }
  function stp(cls, inner) { return '<g class="' + cls + '" opacity="0">' + inner + '</g>'; }
  function steps(list) { return function (svg, t) { list.forEach(function (s) { var g = svg.querySelector('.' + s[0]); if (g) g.setAttribute('opacity', t >= s[1] && t < (s[2] == null ? 1e9 : s[2]) ? 1 : 0); }); }; }
  function both(a, b) { return function (svg, t) { a(svg, t); b(svg, t); }; }
  function mark(x, y, ok) { return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="' + (ok ? OKC : BADC) + '"/>' + tx(x, y + 4.5, ok ? '✓' : '✕', 12, '#111'); }
  function person(x, y, tag, col) { return '<circle cx="' + x + '" cy="' + y + '" r="15" fill="' + (col || '#a685f2') + '" stroke="#fff" stroke-width="1.5"/>' + '<circle cx="' + x + '" cy="' + (y - 4) + '" r="5" fill="#fff" opacity=".9"/><path d="M' + (x - 8) + ',' + (y + 9) + ' Q' + x + ',' + (y - 1) + ' ' + (x + 8) + ',' + (y + 9) + '" fill="#fff" opacity=".9"/>' + (tag ? tx(x, y + 28, tag, 10.5) : ''); }
  function belt(x, y) { return '<line x1="' + (x - 10) + '" y1="' + (y - 10) + '" x2="' + (x + 10) + '" y2="' + (y + 10) + '" stroke="' + GOLD + '" stroke-width="3" stroke-linecap="round"/>'; }
  function carTop() { return '<rect x="88" y="34" width="124" height="246" rx="44" fill="#3a4466" stroke="#c9d1ea" stroke-width="2"/><rect x="104" y="64" width="92" height="22" rx="8" fill="#26304f"/>' +
    [[125, 118], [175, 118], [114, 206], [150, 206], [186, 206]].map(function (p) { return '<rect x="' + (p[0] - 16) + '" y="' + (p[1] - 16) + '" width="32" height="32" rx="7" fill="#2b3454"/>'; }).join(''); }
  function plain(sc) { sc.cars = sc.cars || []; sc.noN = true; sc.under = '<rect width="300" height="300" fill="' + BG + '"/>' + (sc.under || ''); return sc; }

  S['passengers'] = { title: 'Passenger limits', parts: [
    { label: 'Permit Phase', make: function () {
      var g = carTop() + person(125, 118, 'You', '#3d8bfd') + stp('p1', person(175, 118, 'Adult 21+', '#3ecf8e') + mark(192, 102, true)) +
        stp('p2', person(114, 206, '', '#e8505b') + belt(114, 206)) + stp('p3', person(150, 206, '', '#f5c537') + belt(150, 206)) + stp('p4', person(186, 206, '', '#a685f2') + belt(186, 206)) +
        stp('p5', person(250, 206, 'No belt', '#888') + mark(266, 190, false));
      return plain({ under: g, end: 7.5, tick: steps([['p1', 1.0], ['p2', 2.4], ['p3', 2.9], ['p4', 3.4], ['p5', 4.8]]), cap: [
        [0, 'Permit Phase: you drive with a qualified adult in the front passenger seat.'],
        [1.0, 'Only one passenger may ride in the front seat.'],
        [2.4, 'In the back: only as many people as there are seat belts.'],
        [4.8, 'Three belts, three riders. A fourth person cannot ride.']] });
    } },
    { label: 'New license', make: function () {
      var g = carTop() + person(125, 118, 'You', '#3d8bfd') + stp('q1', person(175, 118, 'Friend, 17', '#3ecf8e') + mark(192, 102, true)) +
        stp('q2', person(150, 206, 'Friend, 16', '#e8505b') + mark(167, 190, false)) + stp('q3', person(150, 206, 'Sister, 14', '#f5c537') + mark(167, 190, true));
      return plain({ under: g, end: 8.5, tick: steps([['q1', 1.0], ['q2', 2.6, 4.6], ['q3', 4.6]]), cap: [
        [0, 'New license: the first 12 months, or until you turn 18 (whichever comes first).'],
        [1.0, 'One passenger under age 20 is OK.'],
        [2.6, 'A second friend under 20? Not allowed.'],
        [4.6, 'Brothers, sisters, stepsiblings, children, and stepchildren do not count toward the limit.'],
        [6.6, 'After that, the permit rule applies: one in front, and back seat riders only up to the number of belts.']] });
    } }] };

  S['practice-hours'] = { title: '50 hours of practice', parts: [{ label: '', make: function () {
    var g = tx(150, 40, 'Practice driving log', 15), cells = [];
    for (var i = 0; i < 50; i++) { var x = 33 + (i % 10) * 24, y = 62 + Math.floor(i / 10) * 30, night = i % 5 === 4;
      g += '<rect x="' + (x - 10) + '" y="' + y + '" width="20" height="22" rx="4" fill="#2b3454"/>' + stp('h' + i, '<rect x="' + (x - 10) + '" y="' + y + '" width="20" height="22" rx="4" fill="' + (night ? '#4b5bd6' : GOLD) + '"/>' + tx(x, y + 16, night ? '🌙' : '☀', 11, '#111')); cells.push(['h' + i, 0.6 + i * 0.09]); }
    g += '<g class="hc">' + tx(90, 240, '', 15, GOLD) + tx(210, 240, '', 15, '#aab4ff') + '</g>';
    var t1 = 0.6 + 49 * 0.09;
    return plain({ under: g, end: t1 + 4, tick: both(steps(cells), function (svg, t) { var n = Math.max(0, Math.min(50, Math.floor((t - 0.6) / 0.09) + 1)), tt = svg.querySelectorAll('.hc text');
      tt[0].textContent = n + ' / 50 ' + TX('hours'); tt[1].textContent = Math.floor(n / 5) + ' / 10 ' + TX('at night'); }), cap: [
      [0, 'Before your license: at least 50 hours of supervised driving.'],
      [1.5, 'At least 10 of those hours must be at night.'],
      [t1 + 0.4, 'These hours are in addition to driver education. Keep a log and bring it, signed, when you apply.']] });
  } }] };

  S['zero-tolerance'] = { title: 'Under 21: zero tolerance', parts: [{ label: '', make: function () {
    function gauge(x, lim, label, cls) { var y0 = 250, h = 170, ly = y0 - h * lim / 0.1;
      return tx(x, 50, label, 13) + '<rect x="' + (x - 20) + '" y="' + (y0 - h) + '" width="40" height="' + h + '" rx="10" fill="#2b3454" stroke="#c9d1ea"/>' +
        '<rect class="' + cls + '" x="' + (x - 16) + '" y="' + y0 + '" width="32" height="0" rx="7" fill="' + GOLD + '"/>' +
        '<line x1="' + (x - 30) + '" y1="' + ly + '" x2="' + (x + 30) + '" y2="' + ly + '" stroke="' + BADC + '" stroke-width="3"/>' + tx(x + 33, ly + 4, lim ? '.08' : '0.00', 11, BADC, 'start'); }
    var g = gauge(85, 0, 'Under 21', 'f1') + gauge(215, 0.08, '21 and older', 'f2') + tx(150, 282, 'Blood alcohol', 11, MUTE, 'middle', 400) +
      stp('z1', tx(85, 72, 'Suspended', 13, BADC));
    return plain({ under: g, end: 9, tick: both(steps([['z1', 2.2]]), function (svg, t) { var v = Math.min(0.02, Math.max(0, (t - 1.2) * 0.02)), h = 170 * v / 0.1;
      ['f1', 'f2'].forEach(function (c) { var r = svg.querySelector('.' + c); r.setAttribute('y', 250 - h); r.setAttribute('height', h); r.setAttribute('fill', c === 'f1' && v > 0 ? BADC : GOLD); }); }), cap: [
      [0, 'The legal limit is different under 21.'],
      [1.2, 'A driver has a small amount of alcohol in their blood…'],
      [2.2, 'Under 21, any trace while driving: license suspended for at least 3 months.'],
      [5.0, 'A DUI conviction under 21: license revoked for at least 2 years (first offense).'],
      [7.0, 'Buying, having, or drinking alcohol under 21 can cost your driving privileges even if you were not driving.']] });
  } }] };

  S['teen-tickets'] = { title: 'The teen ticket rule', parts: [{ label: '', make: function () {
    function row(y, label, rule, wMonths, ticks, cls) {
      var g = tx(20, y - 30, label, 13, INKW, 'start') + tx(280, y - 30, rule, 11, MUTE, 'end', 400) + '<rect x="20" y="' + (y - 10) + '" width="260" height="20" rx="6" fill="#2b3454"/>';
      for (var m = 0; m <= 24; m += 6) g += tx(20 + m * 260 / 24, y + 26, m === 0 ? '0' : m + ' mo', 9, MUTE, 'middle', 400);
      g += stp(cls + 'w', '<rect x="20" y="' + (y - 14) + '" width="' + (wMonths * 260 / 24) + '" height="28" rx="7" fill="none" stroke="' + GOLD + '" stroke-width="2" stroke-dasharray="5 3"/>');
      ticks.forEach(function (m, i) { g += stp(cls + i, tx(20 + m * 260 / 24, y + 8, '🎫', 22)); });
      return g + stp(cls + 's', tx(150, y + 48, 'Suspended', 14, BADC));
    }
    var g = row(85, 'Adults', '3 tickets in 12 months', 12, [2, 7, 11], 'a') + row(200, 'Under 21', '2 tickets in 24 months', 24, [3, 21], 'b');
    return plain({ under: g, end: 9.5, tick: steps([['aw', 0.8], ['a0', 1.4], ['a1', 2.0], ['a2', 2.8], ['as', 3.3], ['bw', 4.6], ['b0', 5.2], ['b1', 6.0], ['bs', 6.5]]), cap: [
      [0, 'How many tickets before your license is suspended?'],
      [1.4, 'Adults: 3 traffic convictions within 12 months.'],
      [4.6, 'Under 21: only 2 traffic violations within any 24 months, even far apart.'],
      [7.2, 'Under 21 there is also zero tolerance for alcohol.']] });
  } }] };

  S['crash-report'] = { title: 'When a crash must be reported', parts: [{ label: '', make: function () {
    var x = 110, y0 = 260, h = 200, ys = function (d) { return y0 - h * d / 2000; };
    var g = tx(x, 46, 'Damage', 13) + '<rect x="' + (x - 26) + '" y="' + (y0 - h) + '" width="52" height="' + h + '" rx="10" fill="#2b3454" stroke="#c9d1ea"/><rect class="dm" x="' + (x - 22) + '" y="' + y0 + '" width="44" height="0" rx="7" fill="' + GOLD + '"/>' +
      '<g class="lm"><line x1="' + (x - 36) + '" x2="' + (x + 36) + '" y1="0" y2="0" stroke="' + BADC + '" stroke-width="3"/>' + tx(x + 42, 4, '', 12, BADC, 'start') + '</g>' + tx(x, 286, '', 15, GOLD).replace('<text', '<text class="dv"') +
      stp('r1', tx(228, 120, 'File a', 14, OKC) + tx(228, 138, 'crash report', 14, OKC)) + stp('r2', tx(228, 170, 'One car has', 12, MUTE, 'middle', 400) + tx(228, 186, 'no insurance', 12, MUTE, 'middle', 400)) +
      stp('r3', tx(228, 120, 'File a', 14, OKC) + tx(228, 138, 'crash report', 14, OKC));
    var A = [0.6, 3.0], B = [5.2, 6.6];
    return plain({ under: g, end: 10.5, tick: both(steps([['r1', 3.0, 4.4], ['r2', 4.4], ['r3', 6.6]]), function (svg, t) {
      var lim = t < 4.4 ? 1500 : 500, d = t < 4.4 ? 1600 * Math.min(1, Math.max(0, (t - A[0]) / (A[1] - A[0]))) : 700 * Math.min(1, Math.max(0, (t - B[0]) / (B[1] - B[0])));
      var r = svg.querySelector('.dm'); r.setAttribute('y', ys(d)); r.setAttribute('height', y0 - ys(d)); r.setAttribute('fill', d > lim ? BADC : GOLD);
      var l = svg.querySelector('.lm'); l.setAttribute('transform', 'translate(0,' + ys(lim) + ')'); l.querySelector('text').textContent = '$' + lim.toLocaleString('en-US');
      svg.querySelector('.dv').textContent = '$' + Math.round(d / 10) * 10; }), cap: [
      [0, 'A crash with a death or an injury must always be reported, no matter whose fault it was.'],
      [0.6, 'With only damage, watch the cost…'],
      [3.0, 'More than $1,500 of damage: the driver must file a crash report.'],
      [4.4, 'If any car in the crash has no insurance, the limit drops to $500.'],
      [8.0, 'A report is also required for any crash involving a school bus.']] });
  } }] };

  S['summary-suspension'] = { title: 'Fail or refuse the test', parts: [{ label: '', make: function () {
    var sx = function (mo) { return 96 + mo * 184 / 36; };
    function bar(y, label, mo, col, cls) { return tx(90, y + 14, label, 11.5, INKW, 'end') + '<rect x="96" y="' + y + '" width="184" height="20" rx="5" fill="#2b3454"/><rect class="' + cls + '" x="96" y="' + y + '" width="0" height="20" rx="5" fill="' + col + '" data-w="' + (sx(mo) - 96) + '"/>' + stp(cls + 't', tx(sx(mo) + (mo > 30 ? -6 : 6), y + 14, mo === 6 ? '6 months' : mo === 12 ? '1 year' : '3 years', 11, mo > 30 ? '#111' : INKW, mo > 30 ? 'end' : 'start')); }
    var g = tx(150, 40, 'Statutory summary suspension', 14) + tx(20, 74, 'First time', 12, GOLD, 'start') + bar(84, 'Fail (.08+)', 6, GOLD, 'b1') + bar(112, 'Refuse', 12, BADC, 'b2') +
      tx(20, 160, 'Second offender within 5 years', 12, GOLD, 'start') + bar(170, 'Fail (.08+)', 12, GOLD, 'b3') + bar(198, 'Refuse', 36, BADC, 'b4') +
      stp('rc', '<rect x="20" y="238" width="260" height="44" rx="8" fill="#2b3454"/>' + tx(150, 256, 'At arrest: a receipt may let you drive 45 days.', 11, INKW, 'middle', 400) + tx(150, 273, 'The suspension starts on day 46.', 11, GOLD));
    var W = [['b1', 1.0], ['b2', 2.4], ['b3', 4.2], ['b4', 5.6]];
    return plain({ under: g, end: 11, tick: both(steps(W.map(function (w) { return [w[0] + 't', w[1] + 0.9]; }).concat([['rc', 7.6]])), function (svg, t) {
      W.forEach(function (w) { var r = svg.querySelector('.' + w[0]); r.setAttribute('width', (+r.getAttribute('data-w') * Math.min(1, Math.max(0, (t - w[1]) / 0.9))).toFixed(1)); }); }), cap: [
      [0, 'If you are arrested for DUI, the officer asks you to take a test.'],
      [1.0, 'Fail the test (BAC .08% or more): suspended 6 months.'],
      [2.4, 'Refuse the test: suspended 1 year. Refusing costs more.'],
      [4.2, 'A second offender within 5 years: 1 year for failing, 3 years for refusing.'],
      [7.6, 'This suspension is separate from any DUI conviction in court.']] });
  } }] };

  // ---------- 2026-12-13 more explainers (equipment, crashes, insurance) ----------
  function ftRuler(x, yFrom, pxPerFt, maxFt, step) { var g = ''; for (var f = 0; f <= maxFt; f += step) { var y = yFrom - f * pxPerFt; g += wline(x - 5, y, x + 5, y, '#c9d1ea', 1.5) + tx(x - 8, y + 4, f + ' ft', 9, MUTE, 'end', 400); } return g + wline(x, yFrom - maxFt * pxPerFt, x, yFrom, '#c9d1ea', 1.5); }

  S['brake-test'] = { title: 'Brakes must stop the car', parts: [{ label: '', make: function () {
    var k = 4, line = 262, cA = function (ft) { return line - ft * k + 18.5; };
    var g = '<rect width="300" height="300" fill="' + GRASS + '"/><rect x="100" y="0" width="140" height="300" fill="' + ROAD + '"/>' + wline(101, 0, 101, 300) + wline(239, 0, 239, 300) + dashes(170, 0, 170, 300).replace(YEL, WHT) +
      wline(100, line, 240, line, GOLD, 3, '6 4') + '<rect x="2" y="0" width="70" height="300" fill="' + BG + '" opacity=".75"/>' + ftRuler(60, line, k, 60, 10) +
      stp('fa', wline(110, line - 30 * k, 166, line - 30 * k, OKC, 3) + tx(138, line - 30 * k - 6, '30 ft', 11, OKC)) + stp('fb', wline(174, line - 55 * k, 230, line - 55 * k, OKC, 3) + tx(202, line - 55 * k - 6, '55 ft', 11, OKC));
    var A = new Car('F', 'blue', lanePath([[138, 420], [138, cA(0)], 'brk', [138, cA(30)], 'stop']), 0), B = new Car('P', 'red', lanePath([[202, 420], [202, cA(0)], 'brk', [202, cA(55)], 'stop']), 0);
    A.go('brk', '', 95).go('stop', 'out', 95); B.go('brk', '', 95).go('stop', 'out', 95);
    var tb = A.when(A.path.m.brk), ta = A.t(), tp = B.t();
    return { under: g, cars: [A, B], noN: true, end: tp + 3, hud: hudBox('bh', 78, 270, 144), tick: both(steps([['fa', ta], ['fb', tp]]), function (svg, t) {
      hudSet(svg, 'bh', t >= tb - 0.1 && t < tb + 1.2 ? TX('Both cars at 20 mph: brake!') : ''); }), cap: [
      [0, 'Every car needs two brake systems. Both cars are going 20 mph.'],
      [tb, 'At the yellow line, F uses the foot brake and P uses the emergency (parking) brake.'],
      [ta, 'The foot brake must stop the car from 20 mph within 30 feet.'],
      [tp, 'The emergency (parking) brake must stop it within 55 feet, and hold the car on a hill.']] };
  } }] };

  S['hit-parked-car'] = { title: 'You hit a parked car', parts: [{ label: '', make: function () {
    var P = new Car('p', 'gray', lanePath([[201, 150], [201, 149], 'sit']), 0, { label: '' });
    var A = new Car('A', 'blue', lanePath([[170, 345], [170, 205], 'a', [170, 182, 185, 160], 'hit', [186, 120, 201, 96], [201, 66], 'stop']), 0);
    A.go('hit', '', 70).wait(0.6).go('stop', 'out', 45); var tH = A.when(A.path.m.hit), tS = A.t();
    A.sig = [['L', tS + 0.1, 1e9], ['R', tS + 0.1, 1e9]];
    var W = new Car('w', 'white', lanePath([[222, 70], [222, 140], 'sit']), tS + 0.6, { art: 'pedestrian-green', w: 13, h: 26, label: '', plain: true, hide: true }); W.go('sit', '', 22); var tW = W.t();
    var note = stp('nt', '<g transform="translate(201,143)"><rect x="-8" y="-6" width="16" height="12" rx="2" fill="#fff" stroke="#111"/><line x1="-5" y1="-2" x2="5" y2="-2" stroke="#555"/><line x1="-5" y1="2" x2="3" y2="2" stroke="#555"/></g>');
    return { road: 'straight', cars: [P, A, W], over: bumpFx(193, 158) + note, end: tW + 5, hud: hudBox('ph', 8, 8, 150), tick: both(steps([['nt', tW + 0.6]]), function (svg, t) {
      var b = svg.querySelector('.bump'); if (b) b.setAttribute('opacity', t >= tH && t < tH + 1.2 ? 1 : 0);
      hudSet(svg, 'ph', t >= tW + 2.2 ? TX('📞 Tell the police') : ''); }), cap: [
      [0, 'A is driving past a parked car. No one is in it.'],
      [tH, 'Scrape! A hits the parked car.'],
      [tH + 0.7, 'Never just drive away. A stops where it is out of traffic.'],
      [tW, 'The owner is not around, so the driver leaves a note on the car: name, address, phone number, and plate number.'],
      [tW + 2.2, 'Then notify the police and finish any required reports. Leaving the scene of a crash is a crime.']] };
  } }] };

  S['insurance-minimums'] = { title: 'Insurance minimums', parts: [{ label: '', make: function () {
    var rows = [['🤕', 'Injury or death of one person', 25000, 1.0], ['👥', 'Injury or death of more than one person', 50000, 2.6], ['🚗', 'Damage to someone else’s property', 20000, 4.2]];
    var g = tx(150, 38, 'Liability insurance pays for others', 14);
    rows.forEach(function (r, i) { var y = 72 + i * 70; g += tx(22, y + 4, r[0], 20, INKW, 'start') + tx(52, y, r[1], 11, INKW, 'start', 400) + '<rect x="52" y="' + (y + 10) + '" width="226" height="22" rx="6" fill="#2b3454"/><rect class="ib' + i + '" x="52" y="' + (y + 10) + '" width="0" height="22" rx="6" fill="' + GOLD + '"/>' + tx(270, y + 26, '', 13, '#111', 'end').replace('<text', '<text class="iv' + i + '"'); });
    return plain({ under: g, end: 8.5, tick: function (svg, t) { rows.forEach(function (r, i) { var f = Math.min(1, Math.max(0, (t - r[3]) / 1.0)), v = Math.round(r[2] * f / 1000) * 1000;
      svg.querySelector('.ib' + i).setAttribute('width', (226 * r[2] / 50000 * f).toFixed(1)); svg.querySelector('.iv' + i).textContent = f > 0 ? '$' + v.toLocaleString('en-US') : ''; }); }, cap: [
      [0, 'Every vehicle driven in Illinois must have liability insurance. It pays for what you cause to other people.'],
      [1.0, 'At least $25,000 for the injury or death of one person.'],
      [2.6, 'At least $50,000 when more than one person is hurt or killed.'],
      [4.2, 'At least $20,000 for damage to someone else’s property.'],
      [5.8, 'Always carry proof of insurance. A card on your phone counts.']] });
  } }] };

  function soundScene(kind) {
    var horn = kind === 'horn', ft = horn ? 200 : 75, k = horn ? 1.1 : 2.8, y0 = 262, yP = y0 - ft * k;
    var g = '<rect width="300" height="300" fill="' + GRASS + '"/><rect x="110" y="0" width="80" height="300" fill="' + ROAD + '"/>' + dashes(150, 0, 150, 300) +
      wline(230, yP, 230, y0, '#fff', 1.5, '4 3') + tx(236, (yP + y0) / 2, ft + ' ft', 13, '#fff', 'start') + pic('pedestrian-purple', 218, yP - 24, 13, 26) +
      '<g class="wv"></g>' + stp('ok', mark(240, yP - 30, true)) + stp('no', mark(240, yP - 30, false));
    var A = new Car('A', 'blue', lanePath([[170, y0 + 18], [170, y0 + 17], 'sit']), 0, { label: '' });
    var reach = function (t) { if (horn) return Math.min(ft + 20, (t - 0.6) * 90); if (t < 4.6) return Math.min(ft + 25, (t - 0.6) * 40); return Math.min(ft - 25, (t - 4.6) * 30); };
    return { under: g, cars: [A], noN: true, end: horn ? 6 : 9.5, tick: both(steps(horn ? [['ok', 3.0]] : [['no', 3.4, 4.6], ['ok', 6.4]]), function (svg, t) {
      var w = svg.querySelector('.wv'), r = Math.max(0, reach(t)) * k, s = ''; for (var i = 0; i < 3; i++) { var rr = r - i * 14; if (rr > 4) s += '<path d="M' + (170 - rr * 0.6) + ',' + (y0 - rr * 0.8) + ' Q170,' + (y0 - rr * 1.05) + ' ' + (170 + rr * 0.6) + ',' + (y0 - rr * 0.8) + '" fill="none" stroke="' + (horn ? GOLD : '#ff8ad8') + '" stroke-width="3" opacity="' + (1 - i * 0.3) + '"/>'; } w.innerHTML = s; }),
      cap: horn ? [[0, 'Beep! A car horn must be loud enough to hear from 200 feet.'], [3.0, 'The person 200 feet away hears it. Sirens, whistles, and bells are only for emergency vehicles.']] :
        [[0, 'Music in the car: how loud is too loud?'], [3.4, 'If it can be heard 75 feet or more away, it is against the law.'], [4.6, 'Turn it down…'], [6.4, 'Now it cannot be heard 75 feet away.']] };
  }
  S['horn-distance'] = { title: 'A horn must be heard from 200 feet', parts: [{ label: '', make: function () { return soundScene('horn'); } }] };
  S['phones'] = { title: 'Phones while driving', parts: [{ label: '', make: function () {
    function row(y, label, cls, inner) { return stp(cls, tx(14, y + 4, label, 10.5, INKW, 'start') + inner); }
    var g = tx(150, 28, 'Phone rules', 14, GOLD) +
      row(58, 'Holding a phone', 'p1', mark(280, 58, false)) +
      row(94, 'Texting or video', 'p2', mark(280, 94, false)) +
      row(130, 'Speaker, but in your hand', 'p3', mark(280, 130, false)) +
      row(172, 'Hands-free (Bluetooth)', 'p4', tx(14, 202, 'Under 19', 10.5, MUTE, 'start', 400) + mark(112, 198, false) + tx(150, 202, '19 and older', 10.5, MUTE, 'start', 400) + mark(280, 198, true)) +
      row(250, 'Emergency, or parked on the shoulder', 'p5', mark(280, 250, true));
    return plain({ under: g, end: 12, tick: steps([['p1', 1.2], ['p2', 3], ['p3', 4.8], ['p4', 6.8], ['p5', 9.5]]), cap: [
      [0, 'Illinois has strict rules about phones while driving.'],
      [1.2, 'No holding a phone in your hand.'],
      [3, 'No texting, video calls, or social media.'],
      [4.8, 'Speaker does not count as hands-free if the phone is in your hand.'],
      [6.8, 'Hands-free is allowed only if you are 19 or older.'],
      [9.5, 'A handheld phone is allowed only to report an emergency, or when parked on the shoulder.']] });
  } }] };

  S['driving-exam'] = { title: 'The driving exam: backing up', parts: [{ label: '', make: function () {
    var k = 3.6, y0 = 100;
    var g = '<rect x="100" y="20" width="110" height="262" rx="4" fill="#2b3454"/>' + wline(100, 20, 100, 282, WHT, 2) + wline(210, 20, 210, 282, WHT, 2);
    for (var f = 0; f <= 50; f += 10) g += wline(78, y0 + f * k, 92, y0 + f * k, '#c9d1ea', 1.5) + tx(74, y0 + f * k + 4, f + ' ft', 9, MUTE, 'end', 400);
    g += wline(86, y0, 86, y0 + 50 * k, '#c9d1ea', 1.5) + wline(100, y0 + 50 * k, 210, y0 + 50 * k, GOLD, 3, '6 4') +
      '<g class="cx"><rect x="130" y="-60" width="50" height="62" rx="16" fill="#3a4466" stroke="#c9d1ea" stroke-width="2"/><rect x="138" y="-22" width="34" height="12" rx="4" fill="#26304f"/>' + tx(155, -34, '▲', 10, MUTE) + '</g>' +
      stp('e1', tx(155, y0 + 50 * k + 18, '50 ft', 12, OKC)) + stp('e2', mark(250, 60, false) + tx(250, 86, 'Violation', 11, BADC) + tx(250, 100, 'Fail', 11, BADC));
    return plain({ under: g, end: 12, tick: both(steps([['e1', 6.2], ['e2', 8.5]]), function (svg, t) {
      var d = Math.max(0, Math.min(50, (t - 1.5) / 4.5 * 50)), c = svg.querySelector('.cx'); if (c) c.setAttribute('transform', 'translate(0,' + (y0 + d * k) + ')'); }), cap: [
      [0, 'One part of the driving exam is backing up about 50 feet.'],
      [1.5, 'Go straight, and go slowly.'],
      [6.2, 'Only the examiner rides with you, and you both wear safety belts.'],
      [8.5, 'Any traffic violation or dangerous move means you fail right away.']] });
  } }] };

  S['loud-music'] = { title: 'Too loud: heard 75 feet away', parts: [{ label: '', make: function () { return soundScene('music'); } }] };

  S['no-insurance'] = { title: 'Driving without insurance', parts: [{ label: '', make: function () {
    var sx = function (mo) { return 30 + mo * 240 / 36; };
    var g = tx(150, 38, 'Convicted of driving without insurance', 13) + '<rect x="30" y="58" width="240" height="20" rx="5" fill="#2b3454"/><rect class="u1" x="30" y="58" width="0" height="20" rx="5" fill="' + BADC + '"/>' +
      stp('u1t', tx(sx(3) + 6, 72, 'License lost: at least 3 months', 11, INKW, 'start')) +
      stp('u2', '<rect x="30" y="96" width="112" height="30" rx="8" fill="#2b3454"/>' + tx(86, 116, '💵 $100 fee', 13, GOLD)) + stp('u3', '<rect x="158" y="96" width="112" height="30" rx="8" fill="#2b3454"/>' + tx(214, 116, '🚫 No permit', 13, BADC)) +
      tx(150, 168, 'After an uninsured crash', 13) + '<rect x="30" y="186" width="240" height="20" rx="5" fill="#2b3454"/><rect class="u4" x="30" y="186" width="0" height="20" rx="5" fill="' + GOLD + '"/>' +
      stp('u4t', tx(150, 200, 'Prove insurance (SR-22): 3 years', 11, '#111')) + [0, 12, 24, 36].map(function (m) { return tx(sx(m), 224, m === 0 ? '0' : m / 12 + ' yr', 9, MUTE, 'middle', 400); }).join('');
    return plain({ under: g, end: 10, tick: both(steps([['u1t', 1.6], ['u2', 3.0], ['u3', 4.2], ['u4t', 7.6]]), function (svg, t) {
      svg.querySelector('.u1').setAttribute('width', (sx(3) - 30) * Math.min(1, Math.max(0, (t - 0.8) / 0.8)));
      svg.querySelector('.u4').setAttribute('width', 240 * Math.min(1, Math.max(0, (t - 5.6) / 2))); }), cap: [
      [0, 'Every car must have insurance.'],
      [0.8, 'Convicted of driving without it: you lose your license for at least 3 months…'],
      [3.0, '…pay a $100 reinstatement fee…'],
      [4.2, '…and no driving permit is allowed.'],
      [5.6, 'After an uninsured crash, you must prove you have insurance (often a form called an SR-22) for 3 years.']] });
  } }] };

  // ---------- 2026-12-15 explainers: permit paths, windshield and mirror, the under-21 license, restricted permits ----------
  S['permit-paths'] = { title: 'Two ways to a license', parts: [
    { label: 'With driver ed', make: function () {
      var ax = function (age) { return 30 + (age - 15) * 48; };
      var g = tx(150, 36, 'Ages 15 to 17, with driver education', 13) + wline(30, 150, 270, 150, '#c9d1ea', 3);
      for (var a = 15; a <= 20; a++) g += wline(ax(a), 144, ax(a), 156, '#c9d1ea', 2) + tx(ax(a), 172, a + '', 11, MUTE, 'middle', 400);
      g += stp('w1', '<circle cx="' + ax(15) + '" cy="150" r="8" fill="' + GOLD + '"/>' + tx(ax(15) + 4, 92, 'Permit', 12, GOLD, 'start') + tx(ax(15) + 4, 107, 'enrolled in driver ed,', 10, INKW, 'start', 400) + tx(ax(15) + 4, 120, 'vision + written exams', 10, INKW, 'start', 400)) +
        stp('w2', '<rect x="' + ax(15) + '" y="190" width="' + (ax(15.75) - ax(15)) + '" height="14" rx="4" fill="' + GOLD + '"/>' + tx(ax(15), 222, 'Hold it at least 9 months in a row', 10.5, INKW, 'start', 400) + tx(ax(15), 237, '+ 50 hours (10 at night) + finish driver ed', 10.5, INKW, 'start', 400)) +
        stp('w3', '<circle cx="' + ax(16) + '" cy="150" r="8" fill="' + OKC + '"/>' + tx(ax(16) + 6, 132, 'License', 12, OKC, 'start')) +
        stp('w4', '<rect x="' + ax(15) + '" y="252" width="' + (ax(17) - ax(15)) + '" height="8" rx="3" fill="none" stroke="' + MUTE + '" stroke-dasharray="4 3"/>' + tx(ax(17) + 6, 260, 'Permit is good for 24 months', 10, MUTE, 'start', 400));
      return plain({ under: g, end: 8, tick: steps([['w1', 0.8], ['w2', 2.2], ['w3', 4.0], ['w4', 5.6]]), cap: [
        [0, 'To get a permit at ages 15 to 17 you need proof that you are enrolled in driver ed.'],
        [0.8, 'Pass the vision and written exams, and you get your instruction permit.'],
        [2.2, 'Hold the permit at least nine months in a row, and finish your 50 practice hours and driver ed.'],
        [4.0, 'The earliest you can get a license is 16.'],
        [5.6, 'The permit is good for 24 months.']] });
    } },
    { label: 'Without driver ed', make: function () {
      var ax = function (age) { return 30 + (age - 15) * 48; };
      var g = tx(150, 36, 'Age 17 and 3 months or older, no driver ed', 13) + wline(30, 150, 270, 150, '#c9d1ea', 3);
      for (var a = 15; a <= 20; a++) g += wline(ax(a), 144, ax(a), 156, '#c9d1ea', 2) + tx(ax(a), 172, a + '', 11, MUTE, 'middle', 400);
      g += stp('v1', '<circle cx="' + ax(17.25) + '" cy="150" r="8" fill="' + GOLD + '"/>' + tx(ax(17.25), 100, 'Permit', 12, GOLD) + tx(ax(17.25), 115, 'without driver ed', 10, INKW, 'middle', 400)) +
        stp('v2', '<rect x="' + ax(17.25) + '" y="190" width="' + (ax(18) - ax(17.25)) + '" height="14" rx="4" fill="' + BADC + '"/>' + tx(ax(17.6), 222, 'No license before 18', 10.5, BADC)) +
        stp('v3', '<circle cx="' + ax(18) + '" cy="150" r="8" fill="' + OKC + '"/>' + tx(ax(18) + 10, 248, 'At 18: a six-hour adult', 10.5, INKW, 'start', 400) + tx(ax(18) + 10, 262, 'driver ed course first', 10.5, INKW, 'start', 400) + tx(ax(18) + 6, 132, 'License', 12, OKC, 'start'));
      return plain({ under: g, end: 7, tick: steps([['v1', 0.8], ['v2', 2.2], ['v3', 3.8]]), cap: [
        [0, 'At 17 and 3 months or older, you can get a permit without driver ed.'],
        [2.2, 'But without driver ed, you cannot get a license until 18.'],
        [3.8, 'Then you must take a six-hour adult driver ed course first.']] });
    } }] };

  S['windshield-mirror'] = { title: 'Windows and mirrors', parts: [{ label: '', make: function () {
    var ws = '<path d="M40,70 L260,70 L285,220 L15,220 Z" fill="#7fb6e6" stroke="#c9d1ea" stroke-width="4"/>';
    var g = '<rect x="0" y="40" width="300" height="230" fill="#2b3454"/>' + ws + '<path d="M15,220 L285,220 L300,270 L0,270 Z" fill="#3a4466"/>' +
      '<path d="M60,200 Q150,120 240,200" fill="none" stroke="#e6edf7" stroke-width="2" opacity=".5"/>' +
      '<rect x="128" y="76" width="44" height="18" rx="5" fill="#222" stroke="#c9d1ea"/>' + stp('mi', '<rect x="132" y="80" width="36" height="10" rx="3" fill="#9cc7ef"/>' + '<rect x="146" y="82" width="8" height="5" rx="1" fill="#e8505b"/>' + tx(150, 112, 'See 200 feet behind', 11, '#111')) +
      stp('st', '<path d="M40,70 L260,70 L263,88 L37,88 Z" fill="#2f5d4f" opacity=".85"/>' + wline(270, 70, 270, 88, GOLD, 2) + tx(274, 84, '6 in', 11, GOLD, 'start') + mark(30, 60, true)) +
      stp('ft', '<path d="M40,70 L260,70 L285,220 L15,220 Z" fill="#111" opacity=".7"/>' + mark(150, 150, false)) +
      stp('sn', '<path d="M40,70 L260,70 L285,220 L15,220 Z" fill="#f4f7fb" opacity=".95"/>' + tx(150, 156, 'Snow and ice', 13, '#334') + mark(150, 180, false)) +
      stp('cl', mark(270, 205, true));
    return plain({ under: g, end: 11, tick: steps([['mi', 0.6], ['st', 2.4], ['ft', 4.4, 6.2], ['sn', 6.4, 8.4], ['cl', 8.4]]), cap: [
      [0, 'Every car needs safety glass and a rearview mirror.'],
      [0.6, 'The rearview mirror must let you see at least 200 feet behind.'],
      [2.4, 'No tint on the windshield, except a 6-inch strip across the top.'],
      [4.4, 'A tinted windshield is not allowed.'],
      [6.4, 'The windshield must be clear of snow, ice, fog, and cracks that block your view.'],
      [8.4, 'Clear it before you drive. The wipers must clear ice, snow, and moisture.']] });
  } }] };

  S['under21-license'] = { title: 'A license under 21', parts: [{ label: '', make: function () {
    var card = function (cls, vertical, col) { var w = vertical ? 92 : 150, h = vertical ? 140 : 94, x = 150 - w / 2, y = 128 - h / 2;
      return '<g class="' + cls + '" opacity="0"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + col + '" stroke="#fff" stroke-width="2"/>' +
        '<rect x="' + (x + 10) + '" y="' + (y + 12) + '" width="' + (vertical ? 44 : 46) + '" height="' + (vertical ? 52 : 56) + '" rx="5" fill="#2b3454"/>' + person(x + (vertical ? 32 : 33), y + (vertical ? 38 : 40), '', '#3d8bfd') +
        [0, 1, 2].map(function (i) { return '<rect x="' + (x + (vertical ? 10 : 66)) + '" y="' + (y + (vertical ? 76 : 16) + i * 14) + '" width="' + (vertical ? 70 : 72) + '" height="7" rx="3" fill="#fff" opacity=".7"/>'; }).join('') + '</g>'; };
    var g = stp('pf', '<rect x="96" y="40" width="108" height="34" rx="9" fill="#2b3454"/>' + tx(150, 62, 'Permit: $20', 14, GOLD)) + card('cv', true, '#b8573e') + card('ch', false, '#3e7bb8') +
      tx(150, 232, '', 15, INKW).replace('<text', '<text class="ag"') + stp('ex', tx(150, 260, 'Expires 3 months after your 21st birthday', 11.5, GOLD));
    return plain({ under: g, end: 9.5, tick: both(steps([['pf', 0.4, 2.2], ['cv', 2.2, 6.6], ['ex', 4.6], ['ch', 6.6]]), function (svg, t) {
      var age = t < 2.2 ? '' : t < 4.4 ? TX('Age') + ' ' + Math.min(20, 16 + Math.floor((t - 2.2) * 2.2)) : t < 6.6 ? TX('21st birthday + 3 months') : TX('Age 21+: horizontal');
      svg.querySelector('.ag').textContent = age; }), cap: [
      [0.4, 'An instruction permit costs $20. Get your license before the permit expires, and there is no extra fee for the license.'],
      [2.2, 'Licenses for drivers under 21 are printed vertically (up and down), so they look different.'],
      [4.6, 'A license for someone under 21 expires three months after your 21st birthday.'],
      [6.6, 'Then your new license is printed the regular way. Fees can change: check ilsos.gov.']] });
  } }] };

  S['restricted-permit'] = { title: 'Restricted Driving Permit', parts: [{ label: '', make: function () {
    var R = '#59607a', g = '<rect width="300" height="300" fill="#3b6b3a"/>';
    [60, 150, 240].forEach(function (v) { g += '<rect x="' + (v - 12) + '" y="0" width="24" height="300" fill="' + R + '"/><rect x="0" y="' + (v - 12) + '" width="300" height="24" fill="' + R + '"/>'; });
    g += '<path d="M60,285 L60,150 L240,150 L240,60" fill="none" stroke="' + OKC + '" stroke-width="6" opacity=".55" stroke-linejoin="round"/>' +
      tx(36, 290, '🏠', 22) + tx(268, 44, '🏫', 22) + tx(268, 196, '🏥', 20) + tx(150, 28, '🛍️', 20) +
      stp('dt', '<path d="M150,150 L150,40" fill="none" stroke="' + BADC + '" stroke-width="5" stroke-dasharray="7 5"/>' + mark(170, 92, false)) + stp('ok', mark(240, 32, true));
    var A = new Car('A', 'blue', lanePath([[60, 300], [60, 168], [60, 150, 78, 150], [222, 150], [240, 150, 240, 132], [240, 70], 'stop']), 0.6, { w: 16, h: 27 });
    A.go('stop', '', 60); var tA = A.t();
    return { under: g, cars: [A], noN: true, end: tA + 6, tick: steps([['ok', tA], ['dt', tA + 1.6]]), cap: [
      [0, 'Driving while suspended or revoked makes it last longer, and you can go to jail.'],
      [0.6, 'Sometimes the state gives a Restricted Driving Permit: driving only at set times and on set routes.'],
      [tA, 'It can be for work, school, child care, or medical care.'],
      [tA + 1.6, 'Anywhere else, like the mall, is not allowed. An RDP is not for anyone under 16.'],
      [tA + 3.6, 'An MDDP lets a first-time DUI offender drive with a breath-testing device in the car. Not for anyone under 18.']] };
  } }] };

  // 2026-12-12: quiz questions whose explanation has an animation here (checked one by one). 'scene:2' opens on that part.
  var FORQ = {"spl-8":"bicyclist","b34":"car-door","share-10":"car-door","a61":"center-turn-lane","a50":"crosswalk","a51":"crosswalk","a28":"emergency","tf-c4-5":"emergency","ss-5":"emergency","a37":"school-bus","b1":"following","b3":"following","tf-c11-3":"following","tf-c11-4":"following","safe-1":"following","safe-2":"following","a44":"four-way-stop","a45":"four-way-stop","a46":"four-way-stop","row-1":"four-way-stop","row-2":"four-way-stop","a33":"funeral","tf-c4-22":"funeral","ss-14":"funeral","a68":"lane-change","tf-c4-9":"lane-change","spl-14":"lane-change","a47":"left-turn","row-4":"left-turn","b35":"motorcycle","tf-c5-2":"motorcycle","share-6":"motorcycle","a30":"move-over","ss-3":"move-over","ss-4":"move-over","a29":"move-over","b38":"no-zones","b39":"no-zones","share-11":"no-zones","a87":"parallel-park","psl-3":"parallel-park","tf-c4-1":"passing","spl-6":"passing","spl-7":"passing","psl-13":"pulled-over","a39":"railroad","a42":"railroad","a43":"railroad","b28":"railroad","tf-c4-26":"railroad","tf-c4-27":"railroad","tf-c4-28":"railroad","ss-10":"railroad","ss-13":"railroad","a72":"right-on-red","tf-c4-2":"right-on-red","tf-c4-8":"right-on-red","sm-3":"right-on-red","a66":"roundabout","a67":"roundabout","row-10":"roundabout","row-11":"roundabout","a34":"school-bus","a35":"school-bus:1","tf-c4-4":"school-bus","ss-7":"school-bus","ss-8":"school-bus:1","a27":"school-zone","ss-6":"school-zone","b41":"slow-moving","a40":"stuck-tracks","b27":"stuck-tracks","ss-12":"stuck-tracks","a49":"t-intersection","tf-c4-10":"t-intersection","row-6":"t-intersection","row-7":"t-intersection","b8":"weather","b6":"weather:1","tf-c11-2":"weather:1","safe-4":"weather:1","ss-1":"work-zone","ss-2":"work-zone","b20":"blowout","b21":"blowout","tf-c11-8":"blowout","safe-13":"blowout","b26":"stranded","b37":"motorcycle-left","share-4":"motorcycle-left","a10":"passengers","a11":"passengers:1","tf-c3-1":"passengers:1","teen-7":"passengers:1","a6":"practice-hours","a7":"practice-hours","teen-1":"practice-hours","teen-2":"practice-hours","b47":"zero-tolerance","tf-c6-6":"zero-tolerance","teen-13":"zero-tolerance","dui-4":"zero-tolerance","lose-13":"zero-tolerance","a17":"teen-tickets","teen-11":"teen-tickets","lose-4":"teen-tickets","b53":"crash-report","tf-c7-1":"crash-report","crash-3":"crash-report","tf-c6-4":"summary-suspension","dui-6":"summary-suspension","dui-7":"summary-suspension","equip-3":"brake-test","crash-7":"hit-parked-car","b56":"insurance-minimums","own-1":"insurance-minimums","own-2":"insurance-minimums","b58":"horn-distance","tf-c12-3":"horn-distance","equip-4":"horn-distance","psl-14":"loud-music","a13":"phones","a14":"phones","a20":"phones","a21":"phones","b31":"phones","b32":"phones","tf-c4-15":"phones","teen-8":"phones","psl-11":"phones","psl-12":"phones","license-13":"driving-exam","license-14":"driving-exam","crash-10":"no-insurance","crash-12":"no-insurance","a2":"permit-paths","tf-c3-6":"permit-paths","a19":"permit-paths:1","license-3":"permit-paths:1","teen-15":"permit-paths:1","tf-c12-4":"windshield-mirror","equip-6":"windshield-mirror","equip-7":"windshield-mirror","license-15":"under21-license","tf-c8-4":"restricted-permit","lose-12":"restricted-permit","a48":"t-intersection","b62":"crosswalk:2","tf-c4-14":"crosswalk:2","row-13":"crosswalk:2","b42":"crosswalk:1","share-3":"crosswalk:1","tf-c5-5":"crosswalk:1","b43":"move-over","share-13":"move-over","share-8":"bicyclist","a54":"passing","a58":"expressway","a59":"expressway","spl-13":"expressway","tf-c4-17":"expressway","teen-9":"phones","equip-11":"phones","b48":"zero-tolerance","dui-5":"zero-tolerance","tf-c6-1":"summary-suspension","a3":"permit-paths","teen-3":"permit-paths","a12":"passengers:1","b57":"no-insurance","b9":"weather","safe-6":"weather","b10":"weather:2","safe-7":"weather:2","tf-c11-1":"weather:2","b7":"weather","safe-5":"weather","tf-c11-10":"weather","license-2":"permit-paths","a1":"permit-paths","license-12":"driving-exam","lose-11":"restricted-permit"};
  window.ANIM = { has: function (n) { return !!S[n]; }, mount: function (root) { [].forEach.call((root || document).querySelectorAll('[data-anim]'), mount); }, scenes: S, ART: ART, forQ: FORQ };
})();

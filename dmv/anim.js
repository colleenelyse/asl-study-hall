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
    this.siren = o.siren !== false; this.lbY = o.lbY; this.plain = o.plain; this.hide = o.hide; this.extra = o.extra || ''; this.under = o.under || ''; this.onDraw = o.onDraw;   // plain = person/tractor (no brake lights or signals), hide = unseen before it starts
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
        var nt = '<g transform="translate(216,230)"><rect x="-14" y="-18" width="28" height="36" rx="2" fill="#fff" stroke="#111" stroke-width="1.2"/>' +
          '<text y="-7" text-anchor="middle" font-family="Arial" font-weight="900" font-size="7.5" fill="#111">NO TURN</text><text y="3" text-anchor="middle" font-family="Arial" font-weight="900" font-size="7.5" fill="#111">ON</text><text y="13" text-anchor="middle" font-family="Arial" font-weight="900" font-size="7.5" fill="#d0021b">RED</text></g>';
        return { road: 'cross', under: lights + stopLine('south') + nt, cars: [A, B], tick: function (svg, t) {
          var ns = t < tG ? 'r' : 'g', ew = t < tG - 1.2 ? 'g' : t < tG ? 'y' : 'r';
          setLight(svg, 'Ls', ns); setLight(svg, 'Ln', ns); setLight(svg, 'Lw', ew); setLight(svg, 'Le', ew);
        }, cap: [
          [0, 'This corner has a <b>NO TURN ON RED</b> sign.'],
          [A.when(A.path.m.stop) - 0.2, '<b>A</b> must stop and <b>wait for the green light</b>, even if the road is clear.'],
          [tG + 0.6, 'Green. Now <b>A</b> turns right, still yielding to people walking.']] };
      } }]
  };

  // ---------- player ----------
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mount(box) {
    var sc = S[box.getAttribute('data-anim')]; if (!sc || box.getAttribute('data-on')) return;
    box.setAttribute('data-on', '1');
    var part = 0, data, svg, world, cars, t = 0, last = 0, playing = false, raf = 0, end = 0;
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
      g += data.cars.map(carSvg).join('') + (data.over || '') + '</g>' + (data.hud || '') + '<text x="292" y="16" text-anchor="end" font-family="Arial" font-size="11" font-weight="700" fill="#fff">N ↑</text></svg>';
      stage.innerHTML = g; svg = stage.firstChild; world = svg.querySelector('.world');
      cars = data.cars.map(function (c) { var n = svg.querySelector('[data-id="' + c.id + '"]'); return { c: c, n: n, lab: n.querySelector('.lab'), brk: n.querySelectorAll('.brk'), L: n.querySelectorAll('.sL'), R: n.querySelectorAll('.sR') }; });
      [].forEach.call(box.querySelectorAll('[data-p]'), function (b) { b.classList.toggle('main', +b.getAttribute('data-p') === part); });
      t = 0; draw();
    }
    function draw() {
      cars.forEach(function (o) {
        var c = o.c, d = c.dist(t), q = pos(c.path, d), v = (c.dist(t + 0.05) - d) / 0.05, vb = (d - c.dist(Math.max(0, t - 0.05))) / 0.05;
        var gone = c.k.length > 1 && d >= c.path.len - 1;            // parked pieces never leave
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
        c.sig.forEach(function (s) { if (t >= s[1] && t <= s[2]) on[s[0]] = blink; });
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
  window.ANIM = { has: function (n) { return !!S[n]; }, mount: function (root) { [].forEach.call((root || document).querySelectorAll('[data-anim]'), mount); }, scenes: S, ART: ART };
})();

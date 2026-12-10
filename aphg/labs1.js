// asl.cool/aphg labs, part 1 (2026-12-10): map projections, DTM explorer, pyramid lab, three densities, redistricting.
// Each lab: HG.labs[id] = { name, unit, icon, blurb, render(el) }. HG.ui (esc, shuffle, sayBtn, mc, tally) comes from app.js at render time.
(function () {
  HG.labs = HG.labs || {}; HG.labOrder = HG.labOrder || [];
  var C = HG.C || { pink: '#f2668b', yel: '#f5c537', grn: '#3ecf8e', pur: '#a685f2', blu: '#4ab0f5', org: '#ff9f43', teal: '#5ee0e0', txt: '#d6d9f2', mut: '#8b91b8', mut2: '#aab0d6', card: '#1b1e3a', card2: '#262b52', ink: '#0f1126', line: '#3a4174', white: '#ffffff' };
  var D2R = Math.PI / 180;

  var css = '.lab-prog{font-size:14px;color:#a4aaca;margin:2px 0 6px}.lab-prog b{color:#eef0fa}' +
    '.lab-sec{font-weight:800;margin:12px 0 4px;font-size:16px}.lab-sec:first-child{margin-top:0}' +
    '.lab-map{position:relative;cursor:pointer}.lab-cap{font-size:13.5px;font-weight:700;color:#d6d9f2;margin:8px 0 2px;text-align:center}' +
    '.lab-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.lab-row .btn{padding:7px 12px;font-size:15px}' +
    '.lab-val{font-weight:800;color:#f5c537}.lab-sl{display:block;margin:10px 0 2px;font-weight:700;font-size:15px}' +
    '.lab-ends{display:flex;justify-content:space-between;font-size:12px;color:#a4aaca;margin-top:-2px}' +
    '.lab-stage{font-size:22px;font-weight:900;color:#f5c537;margin:6px 0 2px}.lab-stage span{font-size:15px;color:#d6d9f2;font-weight:700}' +
    '.lab-tbl{width:100%;font-size:14px}.lab-tbl td{text-align:left;vertical-align:top}.lab-tbl th{text-align:left}' +
    '.lab-ul{margin:6px 0 0;padding-left:20px}.lab-ul li{margin:4px 0;line-height:1.45}' +
    '.lab-goal{display:inline-flex;align-items:center;gap:4px}.chipbtn.lab-met{border-color:#3ecf8e;color:#bff5dc}' +
    '.lab-pal{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.lab-pal button{border:3px solid transparent;border-radius:10px;padding:7px 12px;font-weight:800;font-size:15px;color:#0f1126}' +
    '.lab-pal button.on{border-color:#ffffff;box-shadow:0 0 0 2px #0f1126 inset}.lab-pal .lab-er{background:#262b52;color:#eef0fa;border-color:#3a4174}' +
    '.lab-grid{touch-action:none;max-width:420px;margin:0 auto;user-select:none;-webkit-user-select:none}' +
    '.lab-body .labgrid>*{min-width:0}table.dt.lab-dt{width:100%;font-size:14px}table.dt.lab-dt td,table.dt.lab-dt th{padding:4px 6px}table.dt.lab-dt td{white-space:nowrap}' +
    '.lab-ok{color:#3ecf8e;font-weight:800}.lab-no{color:#f2668b;font-weight:800}' +
    '.lab-qv{max-width:460px}.lab-big{font-size:17px;line-height:1.5}' +
    '@media (max-width:560px){table.dt.lab-tbl,table.dt.lab-dt{font-size:13px}table.dt.lab-tbl td,table.dt.lab-tbl th,table.dt.lab-dt td,table.dt.lab-dt th{padding:4px 4px}}';
  if (typeof document !== 'undefined' && document.head) { var sty = document.createElement('style'); sty.textContent = css; document.head.appendChild(sty); }

  // ---------- small kit ----------
  function ui() { return HG.ui; }
  function say(h, l) { return HG.ui.sayBtn(h, l); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function fmt(n, d) { d = d || 0; var s = Math.abs(n).toFixed(d), p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (n < 0 ? '−' : '') + p.join('.'); }
  function nice(n) { if (n >= 100) return fmt(n, 0); if (n >= 10) return fmt(n, 0); if (n >= 1) return fmt(n, 1); return n.toFixed(2); }
  function sig2(n) { if (!n) return 0; var m = Math.pow(10, Math.floor(Math.log(Math.abs(n)) / Math.LN10) - 1); return Math.round(n / m) * m; }
  function $(root, s) { return root.querySelector(s); }
  function $$(root, s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
  function svg(w, h, label, inner) {
    return '<svg class="graph" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"><rect width="' + w + '" height="' + h + '" rx="12" fill="' + C.ink + '"/>' + inner + '</svg>';
  }
  function T(x, y, s, o) {
    o = o || {};
    return '<text x="' + r1(x) + '" y="' + r1(y) + '" fill="' + (o.c || C.txt) + '" font-size="' + (o.s || 12) + '" font-weight="' + (o.w || 700) + '" text-anchor="' + (o.a || 'middle') + '"' +
      (o.halo ? ' stroke="' + C.ink + '" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke"' : '') + (o.rot ? ' transform="rotate(' + o.rot + ' ' + r1(x) + ' ' + r1(y) + ')"' : '') + '>' + esc(s) + '</text>';
  }
  function L(x1, y1, x2, y2, c, w, dash, op) { return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + c + '" stroke-width="' + (w || 1) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + (op != null ? ' opacity="' + op + '"' : '') + ' stroke-linecap="round"/>'; }
  function R(x, y, w, h, f, o) { o = o || {}; return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(Math.max(0, w)) + '" height="' + r1(Math.max(0, h)) + '" rx="' + (o.r || 0) + '" fill="' + f + '"' + (o.fo != null ? ' fill-opacity="' + o.fo + '"' : '') + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.sw || 1.5) + '"' : '') + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + (o.attr || '') + '/>'; }
  function poly(pts, f, fo, s, sw) { return '<path d="M' + pts.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join(' L') + ' Z" fill="' + f + '" fill-opacity="' + fo + '" stroke="' + s + '" stroke-width="' + (sw || 2) + '" stroke-linejoin="round"/>'; }
  function line(pts, s, sw) { return '<path d="M' + pts.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join(' L') + '" fill="none" stroke="' + s + '" stroke-width="' + (sw || 2.5) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function readout(rows) { return '<div class="meas">' + rows.map(function (r) { return '<div>' + r[0] + '<b' + (r[2] ? ' style="color:' + r[2] + '"' : '') + '>' + r[1] + '</b></div>'; }).join('') + '</div>'; }
  function notice(items) {
    return '<div class="card inner"><div class="lab-sec">👀 What to notice ' + say('What to notice. ' + items.join(' ')) + '</div><ul class="lab-ul">' + items.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>';
  }
  function modebar(list, cur) { return '<div class="modebar">' + list.map(function (m) { return '<button class="mode' + (m[0] === cur ? ' on' : '') + '" type="button" data-m="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>'; }
  // Render a lab with a mode bar; views[mode](body) fills the body.
  function shell(root, list, views) {
    var cur = list[0][0];
    function go(m) {
      cur = m;
      root.innerHTML = modebar(list, cur) + '<div class="lab-body"></div>';
      $$(root, '.modebar .mode').forEach(function (b) { b.onclick = function () { go(b.getAttribute('data-m')); }; });
      views[cur]($(root, '.lab-body'));
    }
    go(cur);
  }
  // pointer position inside an svg, in viewBox units
  function svgPoint(wrap, e, W, H) {
    var s = wrap.querySelector('svg'); if (!s) return null;
    var r = s.getBoundingClientRect(); if (!r.width) return null;
    return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height];
  }
  // tap (all devices) and mouse drag on a wrapper; fn(x, y) in viewBox units
  function tapDrag(wrap, W, H, fn) {
    var drag = false;
    wrap.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') { drag = true; var p = svgPoint(wrap, e, W, H); if (p) fn(p[0], p[1]); } });
    wrap.addEventListener('pointermove', function (e) { if (drag && e.buttons) { var p = svgPoint(wrap, e, W, H); if (p) fn(p[0], p[1]); } });
    window.addEventListener('pointerup', function () { drag = false; });
    wrap.addEventListener('click', function (e) { var p = svgPoint(wrap, e, W, H); if (p) fn(p[0], p[1]); });
  }

  // Challenge: gens = functions returning { q, c: [right, wrong x3], w: [...], vis: optional svg }
  function challenge(host, id, gens, n, intro) {
    n = n || 6;
    var order, i, score;
    function dup(c) { for (var a = 0; a < c.length; a++) for (var b = a + 1; b < c.length; b++) if (String(c[a]) === String(c[b])) return true; return false; }
    function start() {
      order = []; while (order.length < n) order = order.concat(ui().shuffle(gens));
      order = order.slice(0, n); i = 0; score = 0; step();
    }
    function step() {
      var x, tries = 0;
      do { x = order[i](); tries++; } while (dup(x.c) && tries < 40);
      host.innerHTML = (i === 0 && intro ? '<p class="lead">' + intro + ' ' + say(intro) + '</p>' : '') +
        '<div class="lab-prog"><b>🎯 Challenge</b> · Question ' + (i + 1) + ' of ' + n + ' · ' + score + ' right so far</div>' +
        (x.vis ? '<div class="gwrap lab-qv">' + x.vis + '</div>' : '') + '<div class="lab-q"></div><div class="actions lab-nx" style="display:none"><button class="btn primary" type="button">' + (i + 1 < n ? 'Next question →' : 'See my score') + '</button></div>';
      ui().mc($(host, '.lab-q'), { q: x.q, c: x.c, w: x.w }, function (ok) {
        ui().tally('lab-' + id, ok); if (ok) score++;
        var nx = $(host, '.lab-nx'); nx.style.display = 'flex';
        nx.querySelector('button').onclick = function () { i++; if (i < n) step(); else end(); };
      });
    }
    function end() {
      var msg = score === n ? 'Perfect! You really understand this model.' : score >= n - 1 ? 'Great work. Read the explanation for the one you missed.' : score >= n / 2 ? 'Good start. Go back to Explore, try the sliders again, then take another challenge.' : 'Keep going. Explore the model a little more, then try a new challenge: the questions change every time.';
      host.innerHTML = '<div class="msg ' + (score >= n - 1 ? 'good' : 'info') + '"><b>You got ' + score + ' of ' + n + ' right.</b> ' + msg + ' ' + say('You got ' + score + ' of ' + n + ' right. ' + msg) + '</div><div class="actions"><button class="btn primary" type="button">🔁 New challenge</button></div>';
      $(host, '.btn').onclick = start;
    }
    start();
  }

  // ======================================================================
  // 1. Map projection lab (Mercator vs equal-area)
  // ======================================================================
  var EARTH = 2 * Math.PI * 6371 * 6371; // km² of a hemisphere; a cap of angular radius rho has area EARTH × (1 − cos rho)
  function capRho(areaKm2) { return Math.acos(1 - areaKm2 / EARTH) / D2R; }
  var SHAPES = [
    { id: 'gr', name: 'Greenland-size', area: 2.17e6, real: 'Greenland (about 2.2 million km²)', col: C.yel },
    { id: 'in', name: 'India-size', area: 3.29e6, real: 'India (about 3.3 million km²)', col: C.pink },
    { id: 'br', name: 'Brazil-size', area: 8.52e6, real: 'Brazil (about 8.5 million km²)', col: C.blu }
  ];
  var AFR = 30.4e6, AFR_RHO = capRho(AFR);
  var MW = 400, LONH = 100, MR = MW / (2 * LONH * D2R);
  function mercY(phi) { return MR * Math.log(Math.tan(Math.PI / 4 + phi * D2R / 2)); }
  var MTOP = 12, MYMAX = mercY(80), MYMIN = mercY(-40), MH = Math.round(2 * MTOP + MYMAX - MYMIN);
  var EYMAX = MR * Math.sin(80 * D2R), EYMIN = MR * Math.sin(-40 * D2R), EH = Math.round(2 * MTOP + EYMAX - EYMIN);
  function MX(lon) { return MW / 2 + MR * lon * D2R; }
  function MY(phi) { return MTOP + MYMAX - mercY(phi); }
  function EY(phi) { return MTOP + EYMAX - MR * Math.sin(phi * D2R); }
  function cap(lat0, lon0, rho) { // points on the globe exactly rho degrees from the center
    var out = [], p0 = lat0 * D2R, r = rho * D2R;
    for (var k = 0; k < 120; k++) {
      var th = 2 * Math.PI * k / 120;
      var la = Math.asin(Math.sin(p0) * Math.cos(r) + Math.cos(p0) * Math.sin(r) * Math.cos(th));
      var lo = Math.atan2(Math.sin(th) * Math.sin(r) * Math.cos(p0), Math.cos(r) - Math.sin(p0) * Math.sin(la));
      out.push([la / D2R, lon0 + lo / D2R]);
    }
    return out;
  }
  function areaOf(pts) { var a = 0; for (var i = 0; i < pts.length; i++) { var p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a / 2); }
  function proj(pts, kind) { return pts.map(function (p) { return [MX(p[1]), kind === 'm' ? MY(p[0]) : EY(p[0])]; }); }
  function mapSvg(kind, sh, lat) {
    var H = kind === 'm' ? MH : EH, Y = kind === 'm' ? MY : EY, out = '', la, lo;
    for (lo = -100; lo <= 100; lo += 20) out += L(MX(lo), Y(80), MX(lo), Y(-40), C.line, 1, null, 0.7);
    for (la = -40; la <= 80; la += 20) {
      out += L(0, Y(la), MW, Y(la), la === 0 ? C.mut2 : C.line, la === 0 ? 1.6 : 1, null, la === 0 ? 0.9 : 0.8);
      if (kind === 'm' || la !== 80) out += T(4, la === 80 ? Y(la) + 15 : Y(la) - 4, la === 0 ? '0°' : Math.abs(la) + '°' + (la > 0 ? 'N' : 'S'), { a: 'start', s: 13, c: C.mut2, halo: 1 });
    }
    var af = cap(0, -50, AFR_RHO), mv = cap(lat, 50, capRho(sh.area));
    out += poly(proj(af, kind), C.grn, 0.3, C.grn, 2) + T(MX(-50), Y(0) + 5, 'Africa-size', { s: 15, c: C.white, halo: 1 });
    if (kind === 'm') {
      var k = 1 / Math.cos(lat * D2R);
      out += L(MX(4), Y(lat), MW - 4, Y(lat), C.yel, 1.4, '5 4', 0.8);
      out += T(MW - 6, Y(lat) - 6, '×' + k.toFixed(2), { a: 'end', s: 15, c: C.yel, halo: 1 });
    }
    var pm = proj(mv, kind), yl = Math.max.apply(null, pm.map(function (q) { return q[1]; }));
    out += poly(pm, sh.col, 0.45, sh.col, 2.2) + T(MX(50), Math.min(H - 6, yl + 17), sh.name, { s: 14, c: C.white, halo: 1 });
    return svg(MW, H, (kind === 'm' ? 'Mercator map' : 'Equal-area map') + ' with an Africa-size circle at the equator and a ' + sh.name + ' circle at ' + lat + ' degrees north', out);
  }
  function mercFacts(sh, lat) {
    var mv = cap(lat, 50, capRho(sh.area)), af = cap(0, -50, AFR_RHO);
    var looks = areaOf(proj(mv, 'm')) / areaOf(proj(mv, 'e'));
    var vsAf = areaOf(proj(mv, 'm')) / areaOf(proj(af, 'm'));
    return { k: 1 / Math.cos(lat * D2R), looks: looks, vsAf: vsAf, trueVs: sh.area / AFR };
  }

  HG.labs.mercator = { name: 'Map projection lab', unit: 1, icon: '🌐',
    blurb: 'Slide a shape toward the North Pole on a Mercator map and watch it grow. Compare it with an equal-area map.',
    render: function (root) {
      var st = { sh: SHAPES[0], lat: 20 };
      function maxLat() { return Math.floor(79.9 - capRho(st.sh.area)); }
      var NOTE = [
        'At the equator the Mercator stretch is 1: shapes there are drawn close to their true size.',
        'Mercator stretches widths AND heights by the same factor, 1 ÷ cos(latitude). That keeps shapes and directions right (conformal), but area grows by the square of the factor.',
        'At 60° the factor is 2, so areas look 2 × 2 = 4 times too big. At 70° they look about 8.5 times too big. The poles can’t be drawn at all.',
        'On the equal-area map the shape keeps its true size, but it gets squashed flat as it moves north. No flat map can keep both shape and area.',
        'Greenland (about 2.2 million km²) looks about as big as Africa (about 30 million km²) on a Mercator map. Africa is really about 14 times larger.'
      ];
      function readHtml() {
        var f = mercFacts(st.sh, st.lat);
        return readout([['Latitude', st.lat + '°' + (st.lat ? 'N' : ''), C.yel], ['Stretch: 1 ÷ cos(' + st.lat + '°)', f.k.toFixed(2) + '×'], ['Area factor (stretch²)', (f.k * f.k).toFixed(1) + '×'], ['The whole shape looks', f.looks.toFixed(1) + '× too big', f.looks > 1.6 ? C.pink : C.grn]]) +
          '<div class="msg info">On the Mercator map, the ' + st.sh.name + ' circle looks <b>' + Math.round(f.vsAf * 100) + '%</b> as big as the Africa-size circle. Really, it is only <b>' + Math.round(f.trueVs * 100) + '%</b> as big. On the equal-area map, it is drawn at its true ' + Math.round(f.trueVs * 100) + '%. ' +
          say('On the Mercator map, the ' + st.sh.name + ' circle looks ' + Math.round(f.vsAf * 100) + ' percent as big as the Africa-size circle. Really, it is only ' + Math.round(f.trueVs * 100) + ' percent as big.') + '</div>';
      }
      function explore(body) {
        body.innerHTML = '<div class="labgrid"><div>' +
          '<div class="lab-cap">Mercator map (conformal) · tap the map to move the shape</div><div class="gwrap lab-map" id="mm"></div>' +
          '<div class="lab-cap">Equal-area map (cylindrical equal-area, like Gall-Peters)</div><div class="gwrap" id="me"></div></div><div>' +
          '<div class="lab-sec">1. Pick a shape (a circle with the same area as…)</div><div class="chips" id="msh">' + SHAPES.map(function (s, i) { return '<button class="chipbtn' + (s === st.sh ? ' on' : '') + '" type="button" data-i="' + i + '">' + s.name + '</button>'; }).join('') + '</div>' +
          '<label class="lab-sl" for="mlat">2. Move it north: <span class="lab-val" id="mlv"></span></label><input class="slider" type="range" id="mlat" min="0" step="1">' +
          '<div class="lab-ends"><span>Equator</span><span>Far north</span></div>' +
          '<div class="lab-row"><button class="btn" type="button" id="mgr">Greenland’s latitude (about 72°N)</button><button class="btn" type="button" id="meq">Back to the equator</button></div>' +
          '<div id="mread"></div>' +
          '<div class="lab-sec">What each kind of projection keeps true ' + say('Mercator, a conformal projection, keeps shape and direction, good for sailing, but distorts area, badly near the poles. An equal-area projection like Gall-Peters keeps area, but distorts shape: lands look stretched or squashed. A compromise projection like Robinson keeps nothing perfectly, but has a little distortion of everything, so the world looks about right.') + '</div>' +
          '<table class="dt lab-tbl"><tr><th>Projection</th><th>Keeps true</th><th>Distorts</th></tr>' +
          '<tr><td><b>Mercator</b> (conformal)</td><td>Shape and direction (good for sailing)</td><td>Area, badly near the poles</td></tr>' +
          '<tr><td><b>Equal-area</b> (Gall-Peters)</td><td>Area (true relative size)</td><td>Shape: lands look stretched or squashed</td></tr>' +
          '<tr><td><b>Compromise</b> (Robinson)</td><td>Nothing perfectly</td><td>A little of everything, so the world looks about right</td></tr></table>' +
          '</div></div>' + notice(NOTE);
        var sl = $(body, '#mlat');
        function upd() {
          if (st.lat > maxLat()) st.lat = maxLat();
          sl.max = maxLat(); sl.value = st.lat;
          $(body, '#mlv').textContent = st.lat + '°' + (st.lat ? 'N' : '');
          $(body, '#mm').innerHTML = mapSvg('m', st.sh, st.lat);
          $(body, '#me').innerHTML = mapSvg('e', st.sh, st.lat);
          $(body, '#mread').innerHTML = readHtml();
        }
        sl.oninput = function () { st.lat = +sl.value; upd(); };
        $$(body, '#msh .chipbtn').forEach(function (b) { b.onclick = function () { st.sh = SHAPES[+b.getAttribute('data-i')]; $$(body, '#msh .chipbtn').forEach(function (x) { x.classList.toggle('on', x === b); }); upd(); }; });
        $(body, '#mgr').onclick = function () { st.lat = Math.min(72, maxLat()); upd(); };
        $(body, '#meq').onclick = function () { st.lat = 0; upd(); };
        tapDrag($(body, '#mm'), MW, MH, function (x, y) {
          var ym = MTOP + MYMAX - y, phi = (2 * Math.atan(Math.exp(ym / MR)) - Math.PI / 2) / D2R;
          var v = Math.max(0, Math.min(maxLat(), Math.round(phi)));
          if (v !== st.lat) { st.lat = v; upd(); }
        });
        upd();
      }
      var PROJ = ['Shape and direction (conformal)', 'Area (equal-area)', 'Nothing perfectly; it keeps every kind of distortion small (compromise)', 'Shape, area, distance, and direction, all at once'];
      var PROJW = ['Conformal maps like Mercator keep angles, so local shapes and compass directions are right.', 'Equal-area maps like Gall-Peters keep true relative size, but shapes get stretched or squashed.', 'Compromise maps like Robinson bend everything a little so the whole world looks about right.', 'No flat map can keep all four. Flattening a sphere always distorts something.'];
      function sq(a, b) { var r = Math.pow(Math.cos(a * D2R) / Math.cos(b * D2R), 2); return r; }
      var gens = [
        function () {
          var a = pick([0, 5, 10, 15, 20]), b = pick([50, 55, 60, 65, 70]), r = sq(a, b), lin = Math.sqrt(r);
          return { q: 'Two countries are really the same size. One is centered at ' + a + '°N and the other at ' + b + '°N. On a Mercator map, about how many times bigger does the one at ' + b + '°N look?',
            c: ['About ' + r.toFixed(1) + ' times bigger', 'About ' + lin.toFixed(1) + ' times bigger', 'They look the same size', 'About ' + (1 / r).toFixed(2) + ' times as big (it looks smaller)'],
            w: ['Right. Area grows by the square of 1 ÷ cos(latitude): (cos ' + a + '° ÷ cos ' + b + '°)² ≈ ' + r.toFixed(1) + '.', 'That is the stretch in ONE direction. Mercator stretches width and height both, so the area factor is that number squared: about ' + r.toFixed(1) + '.', 'Mercator is not equal-area. Things farther from the equator are drawn bigger.', 'Backward: the one closer to the pole is drawn BIGGER on a Mercator map, not smaller.'] };
        },
        function () {
          var L2 = pick([[0, '1', 'At the equator cos 0° = 1, so nothing is stretched.'], [45, '2', 'cos 45° ≈ 0.71, so the stretch is about 1.41 and the area factor is 1.41² = 2.'], [60, '4', 'cos 60° = 0.5, so the stretch is 2 and the area factor is 2² = 4.'], [75, '15', 'cos 75° ≈ 0.26, so the stretch is about 3.9 and the area factor is about 3.9² ≈ 15.']]);
          var lat = L2[0], ans = L2[1], lin = (Math.round(10 / Math.cos(lat * D2R)) / 10).toString();
          var wr = (lin !== ans ? [lin] : []).concat(ui().shuffle(['1', '2', '4', '15'].filter(function (x) { return x !== ans && x !== lin; }))).slice(0, 3);
          return { q: 'On a Mercator map, a country centered at ' + lat + '° latitude looks about how many times bigger than its true area?',
            c: ['About ' + ans + ' times'].concat(wr.map(function (x) { return 'About ' + x + ' times'; })),
            w: ['Right. ' + L2[2]].concat(wr.map(function (x) { return x === lin ? 'That is the stretch in ONE direction (1 ÷ cos ' + lat + '°). Area grows by that number squared: about ' + ans + '.' : 'Use (1 ÷ cos ' + lat + '°)². ' + L2[2]; })) };
        },
        function () {
          return { q: 'Why does Greenland look about as big as Africa on a Mercator map?',
            c: ['Mercator stretches area more and more toward the poles, and Greenland is far north', 'Greenland is really about as big as Africa', 'Mercator is an equal-area map, so it shows true sizes', 'Africa is drawn at a smaller scale because it sits on the equator'],
            w: ['Right. Around 70°N, areas are drawn about 8 or more times too big. Africa is really about 14 times larger than Greenland.', 'Not true: Africa (about 30 million km²) is about 14 times larger than Greenland (about 2.2 million km²).', 'Mercator is conformal (keeps shape and direction), not equal-area.', 'One map has one scale; Mercator’s stretch is about 1 at the equator, so Africa is close to its true size. Greenland is the one blown up.'] };
        },
        function () {
          var p = pick([['the Mercator projection', 0], ['an equal-area projection like Gall-Peters', 1], ['a compromise projection like Robinson', 2]]);
          var c = [PROJ[p[1]]].concat(PROJ.filter(function (x, i) { return i !== p[1]; }));
          var w = [PROJW[p[1]]].concat(PROJW.filter(function (x, i) { return i !== p[1]; }));
          return { q: 'What does ' + p[0] + ' keep true?', c: c, w: w };
        },
        function () {
          var p = pick([['A sailor wants a map where a straight line is a constant compass heading.', 0], ['A student wants to compare the land area of countries on a world map of farmland.', 1], ['A teacher wants a world wall map that looks about right everywhere, with no huge distortion.', 2]]);
          var all = ['Mercator', 'An equal-area projection like Gall-Peters', 'A compromise projection like Robinson', 'Any projection: they all keep area and shape'];
          var why = ['Mercator keeps direction, so straight lines are constant compass headings (made for navigation).', 'Equal-area maps keep true relative size, so area comparisons are fair.', 'A compromise like Robinson spreads small errors around, so no part of the world looks badly wrong.', 'Every flat map distorts something, so the choice of projection matters.'];
          return { q: p[0] + ' Which projection fits best?', c: [all[p[1]]].concat(all.filter(function (x, i) { return i !== p[1]; })),
            w: ['Right. ' + why[p[1]]].concat(why.filter(function (x, i) { return i !== p[1]; }).map(function (x, j) { return (j < 2 ? 'Not the best fit here. ' : '') + x; })) };
        },
        function () {
          var a = pick([0, 10, 20]), b = pick([55, 60, 65]), r = sq(a, b);
          return { q: 'On a Mercator map, two circles look exactly the same size: one at ' + a + '°N and one at ' + b + '°N. Which is really bigger?',
            c: ['The one at ' + a + '°N, about ' + r.toFixed(1) + ' times bigger', 'The one at ' + b + '°N, about ' + r.toFixed(1) + ' times bigger', 'They are really the same size', 'You can’t tell from a Mercator map at all'],
            w: ['Right. The far-north circle is drawn about ' + r.toFixed(1) + ' times too big compared with the one at ' + a + '°N, so it must really be smaller.', 'Backward. Mercator blows up the far-north one, so it is really the SMALLER one.', 'They only LOOK the same; Mercator draws places far from the equator bigger.', 'You can: Mercator’s stretch follows an exact rule, 1 ÷ cos(latitude), squared for area.'] };
        }
      ];
      shell(root, [['explore', '🧪 Explore'], ['chal', '🎯 Challenge']], {
        explore: explore,
        chal: function (body) { challenge(body, 'mercator', gens, 6, 'Six questions on Mercator stretch and what each projection keeps true.'); }
      });
    }
  };
  HG.labOrder.push('mercator');

  // ======================================================================
  // shared: population model (survival curves) and the pyramid drawing
  // ======================================================================
  function sig(z) { return 1 / (1 + Math.exp(-z)); }
  // share surviving to age a; p = 0 (high mortality, Stage 1) … 1 (low mortality); females live longer
  function surv(a, p, female) {
    var h0 = 0.42 * (1 - p) + 0.008 * p, A = Math.exp(-7.6 * (1 - p) - 10.3 * p) * (female ? 0.62 : 1), bg = 0.006 * (1 - p);
    return Math.exp(-h0 * (1 - Math.exp(-a / 1.2))) * Math.exp(-bg * a) * Math.exp(-(A / 0.09) * (Math.exp(0.09 * a) - 1));
  }
  var AGES = ['0–4', '5–9', '10–14', '15–19', '20–24', '25–29', '30–34', '35–39', '40–44', '45–49', '50–54', '55–59', '60–64', '65–69', '70–74', '75–79', '80+'];
  // births(a) = relative number of babies born a years ago
  function cohorts(births, p) {
    var M = [], F = [];
    for (var k = 0; k < 17; k++) {
      var ages = k < 16 ? [5 * k + 2.5] : [82.5, 87.5, 92.5, 97.5, 102.5], m = 0, f = 0;
      for (var j = 0; j < ages.length; j++) { var b = births(ages[j]); m += b * 0.512 * surv(ages[j], p, false); f += b * 0.488 * surv(ages[j], p, true); }
      M.push(m); F.push(f);
    }
    return { M: M, F: F };
  }
  function stable(r, p) { return cohorts(function (a) { return Math.exp(-r * a); }, p); }
  function pctOf(P) { var s = 0, i; for (i = 0; i < 17; i++) s += P.M[i] + P.F[i]; return { M: P.M.map(function (v) { return v * 100 / s; }), F: P.F.map(function (v) { return v * 100 / s; }) }; }
  function groups(P) { // percent 0–14, 15–64, 65+
    var q = pctOf(P), y = 0, w = 0, o = 0;
    for (var i = 0; i < 17; i++) { var v = q.M[i] + q.F[i]; if (i < 3) y += v; else if (i < 13) w += v; else o += v; }
    return { y: y, w: w, o: o };
  }
  // o: { top: axis max %, hl: [from, to], sex: 'b'|'m'|'f', base: {M,F} percents for a dashed outline, click: true }
  function pyrSvg(P, o) {
    o = o || {};
    var q = pctOf(P), W = 400, H = 340, cx = 200, gap = 26, half = 164, y0 = 26, bh = 14, bg = 2, out = '', i, mx = 0;
    for (i = 0; i < 17; i++) mx = Math.max(mx, q.M[i], q.F[i], o.base ? Math.max(o.base.M[i], o.base.F[i]) : 0);
    var top = o.top || (mx > 8 ? 10 : mx > 6 ? 8 : mx > 4 ? 6 : 4); if (mx > top) top = Math.ceil(mx / 2) * 2;
    var step = top > 6 ? 2 : 1, lstep = top > 6 ? 4 : 2;
    function XL(v) { return cx - gap - v * half / top; } function XR(v) { return cx + gap + v * half / top; }
    var yb = y0 + 17 * (bh + bg);
    out += T(XL(top / 2), 18, 'Males', { s: 15, c: C.blu }) + T(XR(top / 2), 18, 'Females', { s: 15, c: C.pink });
    for (var v = 0; v <= top; v += step) {
      out += L(XL(v), y0 - 2, XL(v), yb, C.line, 0.8) + L(XR(v), y0 - 2, XR(v), yb, C.line, 0.8);
      if (v % lstep === 0) out += T(XL(v), yb + 16, v + (v ? '%' : ''), { s: 12.5, w: 600, c: C.mut }) + (v ? T(XR(v), yb + 16, v + '%', { s: 12.5, w: 600, c: C.mut }) : '');
    }
    for (i = 0; i < 17; i++) {
      var y = y0 + (16 - i) * (bh + bg), inH = o.hl && i >= o.hl[0] && i <= o.hl[1];
      var hm = inH && o.sex !== 'f', hf = inH && o.sex !== 'm';
      if (inH) out += R(cx - gap - half - 2, y - 1, 2 * (gap + half) + 4, bh + 2, C.yel, { fo: 0.08, r: 3 });
      out += R(XL(q.M[i]), y, XL(0) - XL(q.M[i]), bh, C.blu, { fo: 0.85, r: 2, s: hm ? C.yel : null, sw: 2, attr: o.click ? ' data-k="' + i + '" data-s="m" style="cursor:pointer"' : '' });
      out += R(XR(0), y, XR(q.F[i]) - XR(0), bh, C.pink, { fo: 0.85, r: 2, s: hf ? C.yel : null, sw: 2, attr: o.click ? ' data-k="' + i + '" data-s="f" style="cursor:pointer"' : '' });
      if (o.base) {
        out += R(XL(o.base.M[i]), y, XL(0) - XL(o.base.M[i]), bh, 'none', { s: C.white, sw: 1.2, dash: '3 3' });
        out += R(XR(0), y, XR(o.base.F[i]) - XR(0), bh, 'none', { s: C.white, sw: 1.2, dash: '3 3' });
      }
      out += T(cx, y + 11.5, AGES[i], { s: 12, c: C.txt });
    }
    out += T(cx, H - 6, o.base ? 'Dashed outline = where you started' : 'Percent of the total population', { s: 13, w: 600, c: C.mut2 });
    return svg(W, H, o.label || 'Population pyramid', out);
  }

  // ======================================================================
  // 2. DTM explorer
  // ======================================================================
  function CBR(x) { x = Math.max(0, x); return 11 + 29 * (1 - sig((x - 2.6) * 3.3)) - 4 * sig((x - 4.3) * 8); }
  function CDR(x) { x = Math.max(0, x); return 11 + 28 * (1 - sig((x - 1.6) * 3.4)) + 2.2 * sig((x - 4.3) * 8); }
  var YPU = 120; // years per stage width in this model
  var LNP = (function () { var t = [0], I = 0; for (var i = 1; i <= 500; i++) { var x = (i - 0.5) / 100; I += (CBR(x) - CDR(x)) / 1000 * YPU / 100; t.push(I); } return t; })();
  function lnP(x) { if (x <= 0) return (CBR(0) - CDR(0)) / 1000 * YPU * x; var i = Math.min(499, Math.floor(x * 100)), f = x * 100 - i; return LNP[i] + (LNP[i + 1] - LNP[i]) * f; }
  function dtmPyr(x) { var p = sig((x - 1.6) * 3.4); return cohorts(function (a) { var t = x - a / YPU; return CBR(t) * Math.exp(lnP(t)); }, p); }
  var STAGES = [
    { n: 'High stationary', t: 'Births and deaths are both high (about 35 to 40 per 1,000), so the population barely grows. Famine, disease, and poor sanitation keep the death rate high. Families have many children because many die young and children help on the farm. No country is in Stage 1 today.' },
    { n: 'Early expanding', t: 'The death rate falls fast thanks to a better food supply, clean water, sanitation, and vaccines, but the birth rate stays high. The wide gap means rapid growth and a very young population, so the pyramid has a wide base. Niger and many other countries in sub-Saharan Africa are in or near Stage 2.' },
    { n: 'Late expanding', t: 'Now the birth rate falls: more people live in cities where children cost more, more women get an education and jobs, and contraception is easier to get. Growth slows, but it is still strong because so many young people are having children. Examples: India and Mexico.' },
    { n: 'Low stationary', t: 'Birth and death rates are both low, so growth is slow. The pyramid has fairly straight sides, and the share of older people grows. Examples: the United States, Canada, and France.' },
    { n: 'Declining', t: 'A possible fifth stage: the birth rate drops below the death rate, so the population shrinks unless immigrants arrive. The base of the pyramid narrows and the elderly share keeps rising. Examples: Japan, Italy, and South Korea.' }
  ];
  function stageAt(x) { return Math.min(4, Math.floor(x)); }
  var DW = 480, DH = 232, DX0 = 50, DX1 = 470, DYT = 30, DYB = 200;
  function DX(x) { return DX0 + x * (DX1 - DX0) / 5; } function DY(v) { return DYB - v * (DYB - DYT) / 45; }
  function dtmSvg(x) {
    var out = '', i, s = stageAt(x);
    for (i = 0; i < 5; i++) { out += R(DX(i) + 1, DYT - 2, DX(1) - DX(0) - 2, DYB - DYT + 2, i === s ? '#2c2a4a' : i % 2 ? C.card2 : C.card); out += T(DX(i + 0.5), 21, 'Stage ' + (i + 1), { s: 14, c: i === s ? C.yel : C.mut2 }); }
    for (i = 0; i <= 40; i += 10) out += T(DX0 - 6, DY(i) + 5, String(i), { a: 'end', s: 13, w: 600, c: C.mut }) + L(DX0, DY(i), DX1, DY(i), C.line, 0.8, null, 0.6);
    out += T(14, (DYT + DYB) / 2, 'per 1,000', { s: 13, rot: -90, c: C.mut2 });
    var b = [], d = [], pp = [], gi = [], pmax = 0, xx;
    for (i = 0; i <= 100; i++) pmax = Math.max(pmax, Math.exp(lnP(i / 20)));
    for (i = 0; i <= 100; i++) { xx = i / 20; b.push([DX(xx), DY(CBR(xx))]); d.push([DX(xx), DY(CDR(xx))]); pp.push([DX(xx), DYB - 6 - Math.exp(lnP(xx)) / pmax * (DYB - DYT - 30)]); }
    for (xx = 0; xx <= 5.0001; xx += 0.05) gi.push([DX(xx), DY(CBR(xx))]);
    for (xx = 5; xx >= -0.0001; xx -= 0.05) gi.push([DX(xx), DY(CDR(xx))]);
    out += poly(gi, C.grn, 0.13, 'none', 0);
    out += line(pp, C.grn, 2.6) + line(d, C.blu, 2.8) + line(b, C.pink, 2.8);
    out += L(DX(x), DYT - 2, DX(x), DYB, C.yel, 2.2);
    out += '<circle cx="' + r1(DX(x)) + '" cy="' + r1(DY(CBR(x))) + '" r="5.5" fill="' + C.pink + '" stroke="' + C.ink + '" stroke-width="2"/><circle cx="' + r1(DX(x)) + '" cy="' + r1(DY(CDR(x))) + '" r="5.5" fill="' + C.blu + '" stroke="' + C.ink + '" stroke-width="2"/>';
    out += L(DX0, DYB, DX1, DYB, C.mut, 1.6) + T((DX0 + DX1) / 2, DYB + 24, 'Time and development →', { s: 14, c: C.mut2 });
    return svg(DW, DH, 'Demographic transition model with a marker in Stage ' + (s + 1), out);
  }
  function dtmFacts(x) {
    var b = CBR(x), d = CDR(x), nir = (Math.round(b) - Math.round(d)) / 10;
    return { b: Math.round(b), d: Math.round(d), nir: nir, dbl: nir > 0.05 ? Math.round(70 / nir) : null };
  }
  HG.labs.dtm = { name: 'DTM explorer', unit: 2, icon: '📈',
    blurb: 'Move one country through the five stages and watch its birth rate, death rate, growth, and population pyramid change.',
    render: function (root) {
      var x = 0.4;
      var NOTE = [
        'The death rate falls FIRST (Stage 2). The birth rate falls LATER (Stage 3). The gap between them is the natural increase.',
        'The fastest growth (shortest doubling time) comes in late Stage 2 and early Stage 3, where the gap is widest.',
        'NIR = (CBR − CDR) ÷ 10, as a percent. Doubling time ≈ 70 ÷ NIR (the rule of 70).',
        'The pyramid follows the stage: expansive (wide base) in Stages 1 to 3, close to a column in Stage 4, and constrictive (narrow base) in Stage 5.',
        'The total population (green line) keeps growing long after the birth rate starts to fall, because so many young people are still having children.'
      ];
      function explore(body) {
        body.innerHTML = '<div class="gwrap wide" id="dch" style="cursor:pointer"></div>' +
          '<div class="legend"><span style="--c:' + C.pink + '">Crude birth rate (CBR)</span><span style="--c:' + C.blu + '">Crude death rate (CDR)</span><span style="--c:' + C.grn + '">Total population</span></div>' +
          '<label class="lab-sl" for="dsl">Move the country through time: <span class="lab-val" id="dsv"></span></label><input class="slider" type="range" id="dsl" min="0" max="500" step="1">' +
          '<div class="lab-ends"><span>Long ago</span><span>Today’s oldest populations</span></div>' +
          '<div class="labgrid" style="margin-top:10px"><div><div class="lab-cap">This country’s population pyramid</div><div class="gwrap small-g" id="dpy"></div></div><div id="drd"></div></div>' + notice(NOTE);
        var sl = $(body, '#dsl');
        function upd() {
          var f = dtmFacts(x), s = stageAt(x), P = dtmPyr(x), sh = ['expansive', 'expansive', 'expansive', 'stationary', 'constrictive'][s], g = groups(P);
          sl.value = Math.round(x * 100);
          $(body, '#dsv').textContent = 'Stage ' + (s + 1);
          $(body, '#dch').innerHTML = dtmSvg(x);
          $(body, '#dpy').innerHTML = pyrSvg(P, { top: 10, label: 'Population pyramid for a Stage ' + (s + 1) + ' country: ' + sh });
          var dbl = f.dbl ? f.dbl + ' years' : f.nir < -0.05 ? 'shrinking' : 'not growing';
          $(body, '#drd').innerHTML = '<div class="lab-stage">Stage ' + (s + 1) + ' <span>· ' + STAGES[s].n + '</span></div>' +
            readout([['CBR (births per 1,000)', f.b, C.pink], ['CDR (deaths per 1,000)', f.d, C.blu], ['NIR = (' + f.b + ' − ' + f.d + ') ÷ 10', (f.nir > 0 ? '+' : '') + f.nir.toFixed(1) + '%', f.nir < 0 ? C.pink : C.grn], ['Doubling time ≈ 70 ÷ NIR', dbl]]) +
            readout([['Pyramid shape', sh, C.yel], ['Ages 0–14', Math.round(g.y) + '%'], ['Ages 15–64', Math.round(g.w) + '%'], ['Ages 65+', Math.round(g.o) + '%']]) +
            '<div class="infobox"><b>What’s happening here</b> ' + say('Stage ' + (s + 1) + ', ' + STAGES[s].n + '. ' + STAGES[s].t) + '<div class="lab-big">' + STAGES[s].t + '</div></div>';
        }
        sl.oninput = function () { x = Math.min(4.99, +sl.value / 100); upd(); };
        tapDrag($(body, '#dch'), DW, DH, function (px) { var v = Math.max(0, Math.min(4.99, (px - DX0) / (DX1 - DX0) * 5)); x = Math.round(v * 100) / 100; upd(); });
        upd();
      }
      var NEXT = ['The death rate falls while the birth rate stays high, so growth speeds up', 'The birth rate starts to fall, so growth slows down', 'Birth and death rates both settle at low levels, so growth becomes slow', 'The birth rate may drop below the death rate, so the population may start to shrink'];
      var CHAL = ['Frequent famine and disease that kill many people of all ages', 'Feeding and schooling a fast-growing, very young population', 'Creating enough jobs and city housing as a huge young generation grows up', 'An aging population with a rising elderly dependency ratio', 'A shrinking workforce, with too few workers to support many retirees'];
      var CHALW = ['That fits Stage 1, when the death rate is still very high.', 'That fits Stage 2: rapid growth and a wide pyramid base mean lots of children.', 'That fits Stage 3: the big generation born in Stage 2 is now entering the workforce and moving to cities.', 'That fits Stage 4: low birth rates and long lives make the population older.', 'That fits Stage 5: deaths outnumber births and the workforce shrinks.'];
      function stats(s) { // made-up country stats for a stage (0-based)
        if (s === 0) { var b0 = rint(38, 44); return { b: b0, d: b0 - rint(0, 2), when: ' in the 1600s' }; }
        if (s === 1) return { b: rint(39, 46), d: rint(13, 20), when: '' };
        if (s === 2) return { b: rint(20, 27), d: rint(6, 9), when: '' };
        if (s === 3) { var d3 = rint(8, 10); return { b: d3 + rint(1, 3), d: d3, when: '' }; }
        var b5 = rint(7, 9); return { b: b5, d: b5 + rint(2, 4), when: '' };
      }
      function stTable(name, s) { return '<table class="dt"><tr><th>' + name + s.when + '</th><th>CBR</th><th>CDR</th></tr><tr><td>per 1,000 people</td><td>' + s.b + '</td><td>' + s.d + '</td></tr></table>'; }
      var gens = [
        function () {
          var s = pick([0, 1, 2, 3, 4, 1, 2, 4]), S = stats(s), nm = 'Country ' + pick(['K', 'M', 'R', 'V', 'Z']);
          var PAT = ['Stage 1 has births AND deaths both high, so there is almost no growth.', 'Stage 2 has a high birth rate but a falling death rate, so growth is fast.', 'Stage 3 has a low death rate and a birth rate that has fallen into the 20s, so growth is slowing.', 'Stage 4 has both rates low and close together, so growth is slow.', 'Stage 5 has the birth rate BELOW the death rate, so the population shrinks.'];
          var others = ui().shuffle([0, 1, 2, 3, 4].filter(function (k) { return k !== s; })).slice(0, 3);
          return { q: stTable(nm, S) + 'Which DTM stage is ' + nm + ' in?', c: ['Stage ' + (s + 1)].concat(others.map(function (k) { return 'Stage ' + (k + 1); })),
            w: ['Right. ' + PAT[s]].concat(others.map(function (k) { return PAT[k] + ' Here the CBR is ' + S.b + ' and the CDR is ' + S.d + ', which fits Stage ' + (s + 1) + '.'; })) };
        },
        function () {
          var b = rint(14, 44), d = rint(5, Math.min(14, b - 3)), nir = (b - d) / 10;
          return { q: 'A country has a CBR of ' + b + ' and a CDR of ' + d + ' (per 1,000). What is its rate of natural increase (NIR)?',
            c: [nir.toFixed(1) + '%', (b - d) + '%', (nir / 10).toFixed(2) + '%', ((b + d) / 10).toFixed(1) + '%'],
            w: ['Right. NIR = (' + b + ' − ' + d + ') ÷ 10 = ' + nir.toFixed(1) + '%.', 'Forgot to divide by 10. CBR and CDR are per 1,000, and a percent is per 100.', 'Divided by 100 instead of 10.', 'Added the rates. NIR is births MINUS deaths.'] };
        },
        function () {
          var nir = pick([0.5, 1, 1.4, 2, 2.5, 3.5]), dt = Math.round(70 / nir);
          return { q: 'A country’s population grows at an NIR of ' + nir + '% per year. About how long will it take to double?',
            c: ['About ' + dt + ' years', 'About ' + Math.round(nir * 70) + ' years', 'About ' + Math.round(100 / nir) + ' years', 'About ' + Math.round(dt / 2) + ' years'],
            w: ['Right. Rule of 70: 70 ÷ ' + nir + ' ≈ ' + dt + ' years.', 'Multiplied instead of dividing. Doubling time ≈ 70 ÷ NIR.', 'Used 100 instead of 70. The rule of 70 is ' + dt + ' years.', 'Halved the answer. Doubling time ≈ 70 ÷ NIR = ' + dt + ' years.'] };
        },
        function () {
          var s = rint(0, 3), S = stats(s), nm = 'Country ' + pick(['B', 'D', 'H', 'T']);
          var c = [NEXT[s]].concat(NEXT.filter(function (x, i) { return i !== s; }));
          var why = ['Stage 1 → 2: the death rate drops first.', 'Stage 2 → 3: the birth rate falls next.', 'Stage 3 → 4: both rates end up low.', 'Stage 4 → 5: births may fall below deaths.'];
          return { q: stTable(nm, S) + 'If ' + nm + ' follows the DTM, what happens next?', c: c,
            w: ['Right. This is Stage ' + (s + 1) + '. ' + why[s]].concat(why.filter(function (x, i) { return i !== s; }).map(function (x) { return 'That is a different step (' + x + ') This country is in Stage ' + (s + 1) + '.'; })) };
        },
        function () {
          var s = rint(1, 4), S = stats(s), nm = 'Country ' + pick(['F', 'G', 'P', 'W']);
          var others = ui().shuffle([0, 1, 2, 3, 4].filter(function (k) { return k !== s; })).slice(0, 3);
          return { q: stTable(nm, S) + 'Which challenge is ' + nm + ' most likely to face?', c: [CHAL[s]].concat(others.map(function (k) { return CHAL[k]; })),
            w: ['Right. This is Stage ' + (s + 1) + '. ' + CHALW[s]].concat(others.map(function (k) { return CHALW[k] + ' This country is in Stage ' + (s + 1) + '.'; })) };
        },
        function () {
          var s = pick([1, 3, 4]), S = stats(s), nm = 'Country ' + pick(['J', 'L', 'N']);
          var sh = s === 1 ? 0 : s === 3 ? 1 : 2;
          var A = ['Expansive: wide base, narrow top', 'Stationary: fairly straight sides', 'Constrictive: narrower base than middle', 'A big bulge of young working-age men only'];
          var W = ['Expansive pyramids come from high birth rates (Stages 1 to 3).', 'Stationary pyramids come from low birth and death rates (Stage 4).', 'Constrictive pyramids come from births falling below replacement (Stage 5).', 'A male bulge comes from migration (like guest workers), not from the DTM stage.'];
          return { q: stTable(nm, S) + 'Which population pyramid would ' + nm + ' most likely have?', c: [A[sh]].concat(A.filter(function (x, i) { return i !== sh; })),
            w: ['Right. ' + W[sh]].concat(W.filter(function (x, i) { return i !== sh; })) };
        }
      ];
      shell(root, [['explore', '🧪 Explore'], ['chal', '🎯 Challenge']], {
        explore: explore,
        chal: function (body) { challenge(body, 'dtm', gens, 6, 'Made-up countries: name the stage, do the math, and predict what comes next.'); }
      });
    }
  };
  HG.labOrder.push('dtm');

  // ======================================================================
  // 3. Pyramid lab
  // ======================================================================
  var BANDS = [['0–14', 0, 2], ['15–24', 3, 4], ['25–44', 5, 8], ['45–64', 9, 12], ['65–79', 13, 15], ['80+', 16, 16]];
  function bandSum(P, b, sex) { var s = 0; for (var i = BANDS[b][1]; i <= BANDS[b][2]; i++) { if (sex !== 'f') s += P.M[i]; if (sex !== 'm') s += P.F[i]; } return s; }
  function scale(P, from, to, sex, f) { var Q = { M: P.M.slice(), F: P.F.slice() }; for (var i = from; i <= to; i++) { if (sex !== 'f') Q.M[i] *= f; if (sex !== 'm') Q.F[i] *= f; } return Q; }
  var GOALS = [
    { id: 'boom', name: '👶 Baby boom', ask: 'Show a baby boom: a burst of births in the last 15 years.', hint: 'Pick ages 0–14, Both, and tap Grow.',
      ok: function (r) { return r(0, 'b') >= 1.25; }, done: 'A wide bulge at the bottom means many more babies than before, like the United States after 1946. That generation (the baby boomers) moves up the pyramid as it ages.' },
    { id: 'war', name: '⚔️ War losses (men)', ask: 'Show a war that killed many young men.', hint: 'Pick one adult age group, Males only, and tap Shrink.',
      ok: function (r) { for (var b = 1; b <= 4; b++) if (r(b, 'm') <= 0.8 && r(b, 'f') >= 0.9) return true; return false; }, done: 'Fewer men than women in one adult age group: a dent on the male side only. The Soviet Union’s pyramid showed this for decades after World War II.' },
    { id: 'out', name: '🧳 Young adults leave', ask: 'Show out-migration: young adults moving away to find work.', hint: 'Pick ages 15–24 or 25–44, Both, and tap Shrink.',
      ok: function (r) { return (r(1, 'm') <= 0.8 && r(1, 'f') <= 0.8) || (r(2, 'm') <= 0.8 && r(2, 'f') <= 0.8); }, done: 'A pinched waist: young adults (often with their future children) are missing. Many rural areas look like this, and the people left behind are older.' },
    { id: 'ret', name: '🏖️ Retirement spot', ask: 'Show a retirement destination: older people move in.', hint: 'Pick ages 65–79, Both, and tap Grow.',
      ok: function (r) { return r(4, 'b') >= 1.3; }, done: 'A top-heavy pyramid. Retirement communities like The Villages in Florida have far more people over 65 than children.' },
    { id: 'guest', name: '🏗️ Guest workers', ask: 'Show a country with many male guest workers.', hint: 'Pick ages 25–44 (or 15–24), Males only, and tap Grow a few times.',
      ok: function (r) { for (var b = 1; b <= 2; b++) if (r(b, 'm') >= 1.5 && r(b, 'f') <= 1.15) return true; return false; }, done: 'A huge bulge of working-age men only. Qatar and the United Arab Emirates look like this because most foreign construction and oil workers are men.' },
    { id: 'col', name: '🎓 College town', ask: 'Show a college town.', hint: 'Pick ages 15–24, Both, and tap Grow.',
      ok: function (r) { return r(1, 'b') >= 1.4; }, done: 'A bulge at ages 18 to 24 for both sexes: students move in for a few years, then most move away.' }
  ];
  var BASE = stable(0.003, 0.96);
  // made-up pyramids for Read mode and the challenge
  var SCEN = [
    { id: 'exp', name: 'expansive', tag: 'A high birth rate and a fast-growing, young population', story: 'Wide base and a narrow top: lots of children and few older people. A high birth rate (DTM Stage 2 or early Stage 3). It needs schools, childcare, and, soon, many new jobs.',
      make: function () { return stable(0.024 + Math.random() * 0.01, 0.45 + Math.random() * 0.15); } },
    { id: 'sta', name: 'stationary', tag: 'Low birth and death rates, with slow and steady growth', story: 'Fairly straight sides until old age: low birth and death rates and slow growth (DTM Stage 4). The elderly share is growing.',
      make: function () { return stable(0.002 + Math.random() * 0.004, 0.95); } },
    { id: 'con', name: 'constrictive', tag: 'Births below replacement; an aging, shrinking population', story: 'The base is narrower than the middle: fewer babies than in the past (below replacement). An aging population that may shrink (DTM Stage 5). Pensions and health care get expensive; workers get scarce.',
      make: function () { return stable(-0.014 - Math.random() * 0.006, 0.99); } },
    { id: 'guest', tag: 'Many young men arrived as guest workers', story: 'A giant bulge of men ages 20 to 44 only. Male guest workers, like those in Qatar and the United Arab Emirates, push the sex ratio far above 100.',
      make: function () { var P = stable(0.012, 0.95); return scale(P, 4, 8, 'm', 3 + Math.random()); } },
    { id: 'ret', tag: 'Older people moved in to retire', story: 'Top-heavy: far more people 65 and older than you would expect. A retirement destination, like parts of Florida or Arizona. The elderly dependency ratio is high.',
      make: function () { var P = stable(0.0, 0.97); P = scale(P, 13, 15, 'b', 2.1); return scale(P, 16, 16, 'b', 1.6); } },
    { id: 'war', tag: 'A war killed many young men decades ago', story: 'Men ages 60 to 74 are missing, but women the same age are not. Those men were young adults during a war about 40 to 50 years ago.',
      make: function () { return scale(stable(0.004, 0.96), 12, 14, 'm', 0.5); } },
    { id: 'col', tag: 'A college town full of students', story: 'A bulge at ages 15 to 24 for both sexes: students who come for college and leave after.',
      make: function () { return scale(stable(0.004, 0.96), 3, 4, 'b', 2.2); } },
    { id: 'out', tag: 'Young adults moved away to find work', story: 'A pinched middle: people ages 20 to 39 left, often for cities or other countries. Fewer young adults also means fewer children.',
      make: function () { var P = scale(stable(0.004, 0.96), 4, 7, 'b', 0.55); return scale(P, 0, 1, 'b', 0.75); } },
    { id: 'boom', tag: 'A baby boom about 60 to 75 years ago', story: 'A bulge of people ages 60 to 74, men AND women: a baby boom generation that is now retiring, like the U.S. baby boomers born from 1946 to 1964.',
      make: function () { return scale(stable(0.004, 0.97), 12, 14, 'b', 1.5); } }
  ];
  function roundedGroups(P) { var g = groups(P), y = Math.round(g.y), o = Math.round(g.o); return { y: y, o: o, w: 100 - y - o }; }
  function depTable(g) { return '<table class="dt"><tr><th>Ages 0–14</th><th>Ages 15–64</th><th>Ages 65+</th></tr><tr><td>' + g.y + '%</td><td>' + g.w + '%</td><td>' + g.o + '%</td></tr></table>'; }
  function depRatio(g) { return Math.round((g.y + g.o) / g.w * 100); }

  HG.labs.pyramid = { name: 'Pyramid lab', unit: 2, icon: '👥',
    blurb: 'Build pyramids that tell a story (baby boom, war, guest workers), then read made-up pyramids and work out the dependency ratio.',
    render: function (root) {
      var NOTE = [
        'Males are on the left and females on the right, in 5-year age groups (cohorts), youngest at the bottom.',
        'Events leave marks that move UP the pyramid as people age: a baby boom bulge, a war dent, a bulge of migrants.',
        'A change on ONE side only (men or women) usually means war or migration for work.',
        'Dependency ratio = (ages 0–14 + ages 65+) ÷ ages 15–64 × 100. It compares people who usually don’t work with working-age people.',
        'Sex ratio = males per 100 females. About 105 boys are born for every 100 girls; women outnumber men at older ages because they live longer.'
      ];
      function build(body) {
        var st = { P: BASE, band: 0, sex: 'b', goal: GOALS[0] };
        var basePct = pctOf(BASE);
        body.innerHTML = '<div class="labgrid"><div><div class="gwrap small-g" id="pp"></div><div class="small" style="text-align:center">Tip: tap a bar to pick that age group and side.</div></div><div>' +
          '<div class="lab-sec">1. Pick a story to build</div><div class="chips" id="pg">' + GOALS.map(function (g, i) { return '<button class="chipbtn" type="button" data-i="' + i + '">' + g.name + '</button>'; }).join('') + '</div><div id="pgm"></div>' +
          '<div class="lab-sec">2. Pick an age group</div><div class="chips" id="pb">' + BANDS.map(function (b, i) { return '<button class="chipbtn" type="button" data-i="' + i + '">' + b[0] + '</button>'; }).join('') + '</div>' +
          '<div class="lab-sec">3. Pick who</div><div class="chips" id="ps"><button class="chipbtn" type="button" data-s="b">Both</button><button class="chipbtn" type="button" data-s="m">Males only</button><button class="chipbtn" type="button" data-s="f">Females only</button></div>' +
          '<div class="lab-row" style="margin-top:10px"><button class="btn" type="button" id="pminus">➖ Shrink</button><button class="btn" type="button" id="pplus">➕ Grow</button><button class="btn" type="button" id="preset">↺ Start over</button></div>' +
          '<div id="prd"></div></div></div>' + notice(NOTE);
        function rel(b, sex) { return bandSum(st.P, b, sex) / bandSum(BASE, b, sex); }
        function upd() {
          var g = groups(st.P), sm = 0, sf = 0, i, met = st.goal.ok(rel);
          for (i = 0; i < 17; i++) { sm += st.P.M[i]; sf += st.P.F[i]; }
          $(body, '#pp').innerHTML = pyrSvg(st.P, { top: 8, hl: [BANDS[st.band][1], BANDS[st.band][2]], sex: st.sex, base: basePct, click: true, label: 'Population pyramid you are building' });
          $$(body, '#pg .chipbtn').forEach(function (b) { b.classList.toggle('on', GOALS[+b.getAttribute('data-i')] === st.goal); });
          $$(body, '#pb .chipbtn').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-i') === st.band); });
          $$(body, '#ps .chipbtn').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-s') === st.sex); });
          $(body, '#pgm').innerHTML = met ? '<div class="msg good">✅ <b>You built it!</b> ' + st.goal.done + ' ' + say(st.goal.done) + '</div>'
            : '<div class="msg info"><b>Goal:</b> ' + st.goal.ask + ' <span class="small" style="color:inherit">(' + st.goal.hint + ')</span> ' + say(st.goal.ask + ' ' + st.goal.hint) + '</div>';
          var bm = bandSum(st.P, st.band, 'm'), bf = bandSum(st.P, st.band, 'f');
          $(body, '#prd').innerHTML = readout([['Ages 0–14', Math.round(g.y) + '%'], ['Ages 65+', Math.round(g.o) + '%'], ['Dependency ratio', Math.round((g.y + g.o) / g.w * 100), C.yel], ['Sex ratio, ages ' + BANDS[st.band][0], Math.round(bm / bf * 100), bm / bf > 1.2 || bm / bf < 0.85 ? C.pink : C.grn]]) +
            '<div class="small" style="margin-top:6px">Sex ratio = males per 100 females. Whole country: ' + Math.round(sm / sf * 100) + '.</div>';
        }
        function change(f) { var b = BANDS[st.band], cur = rel(st.band, st.sex); if ((f > 1 && cur > 4) || (f < 1 && cur < 0.25)) return; st.P = scale(st.P, b[1], b[2], st.sex, f); upd(); }
        $$(body, '#pg .chipbtn').forEach(function (b) { b.onclick = function () { st.goal = GOALS[+b.getAttribute('data-i')]; st.P = BASE; upd(); }; });
        $$(body, '#pb .chipbtn').forEach(function (b) { b.onclick = function () { st.band = +b.getAttribute('data-i'); upd(); }; });
        $$(body, '#ps .chipbtn').forEach(function (b) { b.onclick = function () { st.sex = b.getAttribute('data-s'); upd(); }; });
        $(body, '#pplus').onclick = function () { change(1.2); };
        $(body, '#pminus').onclick = function () { change(1 / 1.2); };
        $(body, '#preset').onclick = function () { st.P = BASE; upd(); };
        $(body, '#pp').addEventListener('click', function (e) {
          var t = e.target.closest ? e.target.closest('[data-k]') : null; if (!t) return;
          var k = +t.getAttribute('data-k'); for (var b = 0; b < BANDS.length; b++) if (k >= BANDS[b][1] && k <= BANDS[b][2]) st.band = b;
          st.sex = t.getAttribute('data-s'); upd();
        });
        upd();
      }
      function read(body) {
        var sc, P, g;
        function fresh() {
          sc = pick(SCEN); P = sc.make(); g = roundedGroups(P);
          var d = depRatio(g), yd = Math.round(g.y / g.w * 100), od = Math.round(g.o / g.w * 100);
          var math = 'Dependency ratio = (' + g.y + ' + ' + g.o + ') ÷ ' + g.w + ' × 100 = ' + (g.y + g.o) + ' ÷ ' + g.w + ' × 100 ≈ <b>' + d + '</b> dependents for every 100 working-age people. Youth part: ' + yd + '. Elderly part: ' + od + '.';
          body.innerHTML = '<p class="lead">A made-up place. Read its pyramid, work out the dependency ratio yourself, then check. ' + say('A made-up place. Read its pyramid, work out the dependency ratio yourself, then check.') + '</p>' +
            '<div class="labgrid"><div class="gwrap small-g">' + pyrSvg(P, { label: 'Made-up population pyramid' }) + '</div><div>' +
            '<div class="lab-sec">Share of the population</div>' + depTable(g) +
            '<div class="small">Dependency ratio = (ages 0–14 + ages 65+) ÷ ages 15–64 × 100</div>' +
            '<div class="lab-row" style="margin-top:10px"><button class="btn" type="button" id="rm">🧮 Show the math</button><button class="btn" type="button" id="rs">📖 What’s the story?</button></div>' +
            '<div id="rmo"></div><div id="rso"></div>' +
            '<div class="actions"><button class="btn primary" type="button" id="rn">🔁 New pyramid</button></div></div></div>';
          $(body, '#rm').onclick = function () { $(body, '#rmo').innerHTML = '<div class="msg info">' + math + ' ' + say(math) + '</div>'; };
          $(body, '#rs').onclick = function () { $(body, '#rso').innerHTML = '<div class="msg info"><b>' + sc.tag + '.</b> ' + sc.story + ' ' + say(sc.tag + '. ' + sc.story) + '</div>'; };
          $(body, '#rn').onclick = fresh;
        }
        fresh();
      }
      var gens = [
        function () {
          var sc = pick(SCEN), g = roundedGroups(sc.make()), d = depRatio(g);
          var c = [String(d), String(g.y + g.o), String(Math.round(g.w / (g.y + g.o) * 100)), String(Math.round(g.y / g.w * 100))];
          if (c[3] === c[0]) c[3] = String(Math.round(g.o / g.w * 100));
          return { q: depTable(g) + 'What is this country’s dependency ratio?', c: c,
            w: ['Right. (' + g.y + ' + ' + g.o + ') ÷ ' + g.w + ' × 100 ≈ ' + d + '.', 'That is just the percent of people who are dependents. Divide it by the working-age share: (' + g.y + ' + ' + g.o + ') ÷ ' + g.w + ' × 100 ≈ ' + d + '.', 'Upside down: that is workers per 100 dependents. Put dependents on top: ≈ ' + d + '.', 'That counts only one group of dependents. Add BOTH ages 0–14 and 65+: ≈ ' + d + '.'] };
        },
        function () {
          var sc = pick(SCEN.slice(3)), others = ui().shuffle(SCEN.filter(function (s) { return s !== sc; })).slice(0, 3);
          return { vis: pyrSvg(sc.make(), { label: 'Made-up population pyramid' }), q: 'Which story best explains this pyramid?', c: [sc.tag].concat(others.map(function (s) { return s.tag; })),
            w: ['Right. ' + sc.story].concat(others.map(function (s) { return 'That story would look different: ' + s.story; })) };
        },
        function () {
          var k = rint(0, 2), sc = SCEN[k];
          var A = ['Expansive', 'Stationary', 'Constrictive', 'Hourglass (a male guest-worker bulge)'];
          var W = ['Expansive: a wide base and a narrow top, from high birth rates.', 'Stationary: fairly straight sides, from low birth and death rates.', 'Constrictive: a base narrower than the middle, from births falling below replacement.', 'There is no one-sided bulge of men here, so migration is not the story.'];
          return { vis: pyrSvg(sc.make(), { label: 'Made-up population pyramid' }), q: 'What kind of pyramid is this?', c: [A[k]].concat(A.filter(function (x, i) { return i !== k; })),
            w: ['Right. ' + W[k]].concat(W.filter(function (x, i) { return i !== k; }).map(function (x) { return 'Not this one. ' + x; })) };
        },
        function () {
          var young = Math.random() < 0.5, g = roundedGroups(young ? SCEN[0].make() : SCEN[2].make());
          return { q: depTable(g) + 'This country has a high dependency ratio. What will its government most likely have to spend more on?',
            c: young ? ['Schools and childcare', 'Pensions and nursing homes', 'Housing for guest workers', 'Nothing: a high ratio means many workers'] : ['Pensions and health care for older people', 'Building many new elementary schools', 'Housing for guest workers', 'Nothing: a high ratio means many workers'],
            w: young ? ['Right. ' + g.y + '% are under 15, so most dependents are children (a high YOUTH dependency ratio).', 'Only ' + g.o + '% are 65 and older; most dependents here are children.', 'Nothing in the table points to migrant workers.', 'Backward: a high dependency ratio means many dependents for each worker.']
              : ['Right. ' + g.o + '% are 65 and older, so most dependents are elderly (a high ELDERLY dependency ratio).', 'Only ' + g.y + '% are children, so schools are not the big cost.', 'Nothing in the table points to migrant workers.', 'Backward: a high dependency ratio means many dependents for each worker.'] };
        },
        function () {
          var m = rint(40, 90) / 10, f = rint(25, 45) / 10, sr = Math.round(m / f * 100);
          return { q: 'In a country’s pyramid, men ages 25–29 are ' + m.toFixed(1) + '% of the population and women ages 25–29 are ' + f.toFixed(1) + '%. What is the sex ratio for that age group, and the most likely reason?',
            c: ['About ' + sr + ': male guest workers', 'About ' + Math.round(f / m * 100) + ': a war killed many men', 'About ' + sr + ': women live longer than men', 'About ' + Math.round(m / (m + f) * 100) + ': a normal birth ratio'],
            w: ['Right. Sex ratio = males ÷ females × 100 = ' + m.toFixed(1) + ' ÷ ' + f.toFixed(1) + ' × 100 ≈ ' + sr + '. So many extra young men usually means male labor migrants.', 'Upside down (females ÷ males). There are MORE men here, not fewer.', 'Women living longer shows up at OLD ages, with fewer men, not extra men at 25–29.', 'That is the male share of the total, not males per 100 females, and normal is about 105.'] };
        },
        function () {
          var dent = Math.random() < 0.5, sc = dent ? SCEN[5] : SCEN[8];
          return { vis: pyrSvg(sc.make(), { label: 'Made-up population pyramid' }), q: 'Look at ages 60–74. What does this pyramid show?',
            c: dent ? ['Men that age are missing but women are not, probably from a war long ago', 'A baby boom about 60 to 75 years ago', 'A retirement community where older people move in', 'A normal pyramid; nothing unusual'] : ['A baby boom about 60 to 75 years ago, for men and women', 'A war long ago that killed many men', 'Young adults moving away for work', 'A normal pyramid; nothing unusual'],
            w: dent ? ['Right. A dent on the male side only points to war deaths; those men were young adults decades ago.', 'A baby boom would make BOTH sides bigger, not shrink the men.', 'Retirees moving in would add people of both sexes, not remove men.', 'The male bars for ages 60–74 are clearly shorter than the female bars.']
              : ['Right. Both sides bulge at ages 60–74: a big generation born 60 to 75 years ago, now retiring.', 'A war would shrink the MALE side only.', 'That would pinch ages 20 to 39, not add older people.', 'The 60–74 bars stick out on both sides.'] };
        }
      ];
      shell(root, [['build', '🛠️ Build'], ['read', '🔍 Read'], ['chal', '🎯 Challenge']], {
        build: build, read: read,
        chal: function (body) { challenge(body, 'pyramid', gens, 6, 'Made-up pyramids: find the dependency ratio, the shape, and the story.'); }
      });
    }
  };
  HG.labOrder.push('pyramid');

  // ======================================================================
  // 4. Three densities
  // ======================================================================
  var PRESETS = [ // rounded, about 2023; farmers = people who work in farming
    { n: 'Made-up country', pop: 50e6, land: 500e3, ar: 5, farm: 5e6 },
    { n: 'Egypt', pop: 110e6, land: 1.0e6, ar: 3, farm: 5e6, note: 'Most Egyptians live along the Nile and its delta; most of the rest is desert.' },
    { n: 'Bangladesh', pop: 170e6, land: 130e3, ar: 60, farm: 30e6, note: 'Very crowded, with a lot of farmland and many small farms worked by hand.' },
    { n: 'Japan', pop: 124e6, land: 365e3, ar: 11, farm: 2e6, note: 'Mountains leave little flat farmland, so pressure on it is high, but few people farm.' },
    { n: 'United States', pop: 335e6, land: 9.1e6, ar: 17, farm: 2.5e6, note: 'Lots of farmland and large, machine-driven farms.' },
    { n: 'Canada', pop: 40e6, land: 9.0e6, ar: 4, farm: 0.3e6, note: 'Huge, mostly cold land; most people live near the U.S. border.' }
  ];
  function logPos(v, lo, hi) { return Math.round((Math.log(v) / Math.LN10 - lo) / (hi - lo) * 1000); }
  function logVal(p, lo, hi) { return Math.pow(10, lo + (hi - lo) * p / 1000); }
  var SL = { pop: [5.7, 9.2], land: [3, 7.25], farm: [4, 8.7] };
  function bigNum(n) { if (n >= 1e9) return r1(n / 1e9) + ' billion'; if (n >= 1e6) return (n >= 1e7 ? Math.round(n / 1e6) : r1(n / 1e6)) + ' million'; return fmt(sig2(n), 0); }
  function densSvg(c) {
    var W = 360, H = 300, out = '', ar = c.land * c.ar / 100;
    var a = c.pop / c.land, ph = c.pop / ar, ag = c.farm / ar;
    // land strip: total land with the arable share in green
    out += T(12, 20, 'All land: ' + fmt(sig2(c.land)) + ' km²', { a: 'start', s: 14 });
    out += R(12, 28, W - 24, 26, '#5a4a32', { r: 6 }) + R(12, 28, Math.max(3, (W - 24) * c.ar / 100), 26, C.grn, { r: 4 });
    out += T(12, 72, 'Green = arable: ' + fmt(sig2(ar)) + ' km² (' + c.ar + '%)', { a: 'start', s: 14, c: C.grn });
    var x0 = 12, x1 = W - 12, lo = -1, hi = 5;
    function X(v) { return x0 + (Math.log(Math.max(v, 0.1)) / Math.LN10 - lo) / (hi - lo) * (x1 - x0); }
    var rows = [['Arithmetic', 'people ÷ all land', a, C.blu], ['Physiological', 'people ÷ arable land', ph, C.yel], ['Agricultural', 'farmers ÷ arable land', ag, C.org]];
    var tl = ['0.1', '1', '10', '100', '1k', '10k', '100k'];
    for (var e = lo; e <= hi; e++) { out += L(X(Math.pow(10, e)), 92, X(Math.pow(10, e)), 262, C.line, 1, '2 3'); out += T(Math.min(x1 - 14, Math.max(x0 + 8, X(Math.pow(10, e)))), 278, tl[e + 1], { s: 12, w: 600, c: C.mut }); }
    rows.forEach(function (r, i) {
      var y = 104 + i * 54;
      out += T(x0, y, r[0], { a: 'start', s: 14.5, c: r[3] }) + T(x1, y, r[1], { a: 'end', s: 12.5, w: 600, c: C.mut2 });
      out += R(x0, y + 7, X(r[2]) - x0, 24, r[3], { r: 4, fo: 0.9 });
      var lbl = nice(r[2]) + ' per km²', bx = X(r[2]);
      out += bx > x1 - 120 ? T(bx - 6, y + 24, lbl, { a: 'end', s: 14, c: C.ink }) : T(bx + 6, y + 24, lbl, { a: 'start', s: 14, c: C.txt });
    });
    out += T(W / 2, 295, 'Log scale: each line is 10 times the one before', { s: 12, w: 600, c: C.mut2 });
    return svg(W, H, 'Arithmetic, physiological, and agricultural density bars', out);
  }
  function densWhy(c) {
    var ar = c.land * c.ar / 100, a = c.pop / c.land, ph = c.pop / ar, ag = c.farm / ar, out = [];
    out.push('<b>Arithmetic</b> (' + nice(a) + '): how crowded the whole country is. It hides WHERE people live and whether the land is usable.');
    out.push('<b>Physiological</b> (' + nice(ph) + '): pressure on the farmland. It is ' + nice(ph / a) + ' times the arithmetic density because only ' + c.ar + '% of the land can be farmed. ' +
      (ph > 1500 ? 'That is very high: the country must farm very intensively or import food.' : ph > 500 ? 'That is high: each square kilometer of farmland must feed many people.' : 'That is fairly low: there is plenty of farmland for the people.'));
    out.push('<b>Agricultural</b> (' + nice(ag) + '): farmers per square kilometer of farmland. ' +
      (ag > 150 ? 'High: many small farms worked mostly by hand, which is common in less developed economies.' : ag < 15 ? 'Low: a few farmers with big machines farm large areas, which is common in more developed economies.' : 'In between: a mix of small and mechanized farms.'));
    return out;
  }
  HG.labs.density = { name: 'Three densities', unit: 2, icon: '🧑‍🌾',
    blurb: 'Change a country’s people, land, farmland, and farmers, and see what arithmetic, physiological, and agricultural density each tell you.',
    render: function (root) {
      var NOTE = [
        'All three are “people per square kilometer,” but they divide different things by different land.',
        'Arithmetic density uses ALL the land. Physiological and agricultural density use only ARABLE (farmable) land.',
        'Shrink the arable share and physiological density shoots up, even though the arithmetic density stays the same. That is Egypt.',
        'Agricultural density counts only farmers. Japan has a high physiological density but a low agricultural density: few farmers, with machines, and lots of imported food.',
        'High agricultural density usually means less mechanized farming and a less developed economy.'
      ];
      function explore(body) {
        var c = { n: PRESETS[0].n, pop: PRESETS[0].pop, land: PRESETS[0].land, ar: PRESETS[0].ar, farm: PRESETS[0].farm };
        body.innerHTML = '<div class="lab-sec">Start from a country (numbers rounded, about 2023)</div><div class="chips" id="dpre">' + PRESETS.map(function (p, i) { return '<button class="chipbtn' + (i ? '' : ' on') + '" type="button" data-i="' + i + '">' + p.n + '</button>'; }).join('') + '</div><div id="dnote"></div>' +
          '<div class="labgrid" style="margin-top:8px"><div><div class="gwrap" id="dsv"></div></div><div>' +
          '<label class="lab-sl" for="s1">👥 People: <span class="lab-val" id="v1"></span></label><input class="slider" type="range" id="s1" min="0" max="1000">' +
          '<label class="lab-sl" for="s2">🗺️ Total land: <span class="lab-val" id="v2"></span></label><input class="slider" type="range" id="s2" min="0" max="1000">' +
          '<label class="lab-sl" for="s3">🌾 Arable (farmable) share of the land: <span class="lab-val" id="v3"></span></label><input class="slider" type="range" id="s3" min="1" max="80" step="1">' +
          '<label class="lab-sl" for="s4">🧑‍🌾 Farmers: <span class="lab-val" id="v4"></span></label><input class="slider" type="range" id="s4" min="0" max="1000">' +
          '</div></div><div id="dread"></div><div id="dwhy"></div>' + notice(NOTE);
        function setSliders() {
          $(body, '#s1').value = logPos(c.pop, SL.pop[0], SL.pop[1]); $(body, '#s2').value = logPos(c.land, SL.land[0], SL.land[1]);
          $(body, '#s3').value = c.ar; $(body, '#s4').value = logPos(c.farm, SL.farm[0], SL.farm[1]);
        }
        function upd() {
          if (c.farm > c.pop * 0.7) c.farm = sig2(c.pop * 0.7);
          var ar = c.land * c.ar / 100;
          $(body, '#v1').textContent = bigNum(c.pop); $(body, '#v2').textContent = fmt(sig2(c.land)) + ' km²';
          $(body, '#v3').textContent = c.ar + '% = ' + fmt(sig2(ar)) + ' km²'; $(body, '#v4').textContent = bigNum(c.farm) + ' (' + r1(c.farm / c.pop * 100) + '% of people)';
          $(body, '#dsv').innerHTML = densSvg(c);
          $(body, '#dread').innerHTML = readout([['Arithmetic = ' + bigNum(c.pop) + ' ÷ ' + fmt(sig2(c.land)) + ' km²', nice(c.pop / c.land), C.blu], ['Physiological = ' + bigNum(c.pop) + ' ÷ ' + fmt(sig2(ar)) + ' km²', nice(c.pop / ar), C.yel], ['Agricultural = ' + bigNum(c.farm) + ' ÷ ' + fmt(sig2(ar)) + ' km²', nice(c.farm / ar), C.org], ['Physiological ÷ arithmetic', nice((c.pop / ar) / (c.pop / c.land)) + '×']]);
          var why = densWhy(c);
          $(body, '#dwhy').innerHTML = '<div class="infobox"><b>What each one tells you</b> ' + say(why.join(' ')) + '<ul class="lab-ul">' + why.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>';
        }
        $(body, '#s1').oninput = function () { c.pop = sig2(logVal(+this.value, SL.pop[0], SL.pop[1])); upd(); };
        $(body, '#s2').oninput = function () { c.land = sig2(logVal(+this.value, SL.land[0], SL.land[1])); upd(); };
        $(body, '#s3').oninput = function () { c.ar = +this.value; upd(); };
        $(body, '#s4').oninput = function () { c.farm = sig2(logVal(+this.value, SL.farm[0], SL.farm[1])); upd(); setSliders(); };
        $$(body, '#dpre .chipbtn').forEach(function (b) {
          b.onclick = function () {
            var p = PRESETS[+b.getAttribute('data-i')]; c = { n: p.n, pop: p.pop, land: p.land, ar: p.ar, farm: p.farm };
            $$(body, '#dpre .chipbtn').forEach(function (x) { x.classList.toggle('on', x === b); });
            $(body, '#dnote').innerHTML = p.note ? '<p class="small">' + p.n + ': about ' + bigNum(p.pop) + ' people, ' + fmt(p.land) + ' km² of land, about ' + p.ar + '% arable, about ' + bigNum(p.farm) + ' farmers. ' + p.note + ' ' + say(p.n + '. ' + p.note) + '</p>' : '';
            setSliders(); upd();
          };
        });
        setSliders(); upd();
      }
      function country(nm) {
        var pop = rint(4, 40) * 5e6, land = rint(2, 40) * 50e3, ar = rint(2, 45), farm = Math.round(pop * rint(2, 45) / 100 / 1e5) * 1e5;
        var arl = land * ar / 100;
        return { n: nm, pop: pop, land: land, ar: ar, arl: arl, farm: farm, a: pop / land, ph: pop / arl, ag: farm / arl };
      }
      function three() {
        for (var t = 0; t < 200; t++) {
          var cs = [country('Country A'), country('Country B'), country('Country C')], ok = true;
          ['a', 'ph', 'ag'].forEach(function (k) { var v = cs.map(function (x) { return x[k]; }).sort(function (p, q) { return p - q; }); if (v[1] / v[0] < 1.4 || v[2] / v[1] < 1.4) ok = false; });
          if (ok) return cs;
        }
        return cs;
      }
      function tbl(cs) {
        return '<table class="dt lab-dt"><tr><th></th><th>People</th><th>All land (km²)</th><th>Arable land (km²)</th><th>Farmers</th></tr>' + cs.map(function (x) { return '<tr><th>' + x.n.replace('Country ', '') + '</th><td>' + bigNum(x.pop) + '</td><td>' + fmt(x.land) + '</td><td>' + fmt(x.arl) + '</td><td>' + bigNum(x.farm) + '</td></tr>'; }).join('') + '</table>';
      }
      function best(cs, k, hi) { return cs.slice().sort(function (p, q) { return hi ? q[k] - p[k] : p[k] - q[k]; })[0]; }
      var QS = [
        ['How crowded is the country as a whole?', 0], ['How much pressure is there on the land that can grow food?', 1], ['How many farmers work each square kilometer of farmland?', 2],
        ['Can this country’s farmland feed its people without imports?', 1], ['Are farms mostly worked by hand or by machines?', 2], ['How many people are there for each square kilometer of the whole country?', 0]
      ];
      var DN = ['Arithmetic density', 'Physiological density', 'Agricultural density', 'Population distribution'];
      var DW = ['Arithmetic density = all people ÷ all land: overall crowding.', 'Physiological density = all people ÷ arable land: pressure on farmland.', 'Agricultural density = farmers ÷ arable land: how many farmers work the farmland (a clue to mechanization).', 'Distribution is WHERE people are spread, not a number per km².'];
      var gens = [
        function () {
          var q = pick(QS), k = q[1];
          return { q: 'Which measure best answers this question: “' + q[0] + '”', c: [DN[k]].concat(DN.filter(function (x, i) { return i !== k; })),
            w: ['Right. ' + DW[k]].concat(DW.filter(function (x, i) { return i !== k; })) };
        },
        function () {
          var cs = three(), x = pick(cs);
          return { q: tbl(cs) + 'What is the physiological density of ' + x.n + '?', c: [nice(x.ph) + ' per km²', nice(x.a) + ' per km²', nice(x.ag) + ' per km²', nice(x.arl / x.pop * 1e6) + ' km² per million people'],
            w: ['Right. Physiological = people ÷ ARABLE land = ' + bigNum(x.pop) + ' ÷ ' + fmt(x.arl) + ' ≈ ' + nice(x.ph) + '.', 'That divides by ALL the land: arithmetic density.', 'That uses only farmers: agricultural density.', 'Upside down. Density puts people on top.'] };
        },
        function () {
          var cs = three(), x = best(cs, 'ag', false);
          return { q: tbl(cs) + 'Which country most likely has the most mechanized farming?', c: [x.n].concat(cs.filter(function (y) { return y !== x; }).map(function (y) { return y.n; })).concat(['They are all the same']),
            w: ['Right. ' + x.n + ' has the LOWEST agricultural density (' + nice(x.ag) + ' farmers per km² of farmland), so few farmers work a lot of land, usually with machines.'].concat(cs.filter(function (y) { return y !== x; }).map(function (y) { return y.n + ' has ' + nice(y.ag) + ' farmers per km² of farmland, more than ' + x.n + '. More farmers per km² means more hand labor.'; })).concat(['Their agricultural densities are very different: compare farmers ÷ arable land.']) };
        },
        function () {
          var cs = three(), x = best(cs, 'ph', true);
          return { q: tbl(cs) + 'Which country’s farmland is under the most pressure to feed its people?', c: [x.n].concat(cs.filter(function (y) { return y !== x; }).map(function (y) { return y.n; })).concat(['The one with the most total land']),
            w: ['Right. ' + x.n + ' has the highest physiological density: ' + nice(x.ph) + ' people per km² of arable land.'].concat(cs.filter(function (y) { return y !== x; }).map(function (y) { return y.n + ' has a physiological density of ' + nice(y.ph) + ', lower than ' + x.n + '’s ' + nice(x.ph) + '.'; })).concat(['Total land doesn’t matter here: divide people by ARABLE land.']) };
        },
        function () {
          return { q: 'Country P and Country Q have the same arithmetic density, but P’s physiological density is 10 times Q’s. What best explains this?',
            c: ['P has much less arable land than Q', 'P has many more farmers than Q', 'P has many more people than Q', 'P’s farms use more machines than Q’s'],
            w: ['Right. Same people per total land, but P has far less farmable land, so its people per ARABLE km² is much higher (like Egypt’s desert).', 'Farmers affect agricultural density, not physiological density.', 'Same arithmetic density means people ÷ land is the same; the difference must be in the arable land.', 'Machines change agricultural density (fewer farmers), not physiological density.'] };
        },
        function () {
          var cs = three(), x = pick(cs);
          return { q: tbl(cs) + 'What is the agricultural density of ' + x.n + '?', c: [nice(x.ag) + ' farmers per km² of arable land', nice(x.ph) + ' people per km² of arable land', nice(x.farm / x.land) + ' farmers per km² of all land', nice(x.a) + ' people per km² of all land'],
            w: ['Right. Agricultural = farmers ÷ arable land = ' + bigNum(x.farm) + ' ÷ ' + fmt(x.arl) + ' ≈ ' + nice(x.ag) + '.', 'That is physiological density: ALL people ÷ arable land.', 'Agricultural density divides by ARABLE land, not all land.', 'That is arithmetic density.'] };
        }
      ];
      shell(root, [['explore', '🧪 Explore'], ['chal', '🎯 Challenge']], {
        explore: explore,
        chal: function (body) { challenge(body, 'density', gens, 6, 'Made-up countries: compute the densities and match each one to the question it answers.'); }
      });
    }
  };
  HG.labOrder.push('density');

  // ======================================================================
  // 5. Redistricting lab
  // ======================================================================
  // 6 × 6 voters, 4 districts of 9. Every goal below was checked against all 442,791 legal maps; ex = a compact example map.
  var MAPS = [
    { v: 'OOOPPPOOOPPOOOPPOPOPPOPPPOPPPOPPOPOP', ex: { pack: '000111000111000111222333222333222333', crack: '000000111100211130211333222333222233', fair: '000111200111200111200333222333222333', upset: '000000100203112233112223112223113333' } },
    { v: 'OOOPPPOOOPPPPOOOPPOPOOOPPOPOPOOOOPOP', ex: { pack: '000111000111000111222333222333222333', crack: '000000001110221111221133222333223333', fair: '000111000111000112333122333222333222', upset: '000111000112300112330112333332322222' } }
  ];
  var DCOL = ['#4ab0f5', '#3ecf8e', '#f5c537', '#f2668b'];
  var PCOL = { P: '#a685f2', O: '#ff9f43' }, PNAME = { P: 'Purple', O: 'Orange' };
  function tallyMap(v, a) { // a: array of district index or -1
    var d = [0, 1, 2, 3].map(function () { return { n: 0, P: 0, O: 0, cells: [] }; }), i;
    for (i = 0; i < 36; i++) if (a[i] >= 0) { d[a[i]].n++; d[a[i]][v[i]]++; d[a[i]].cells.push(i); }
    d.forEach(function (x, k) {
      x.conn = false;
      if (x.n) { var seen = {}, stack = [x.cells[0]], c = 0; seen[x.cells[0]] = 1; while (stack.length) { var q = stack.pop(); c++; [q - 6, q + 6, q % 6 ? q - 1 : -1, q % 6 < 5 ? q + 1 : -1].forEach(function (y) { if (y >= 0 && y < 36 && a[y] === k && !seen[y]) { seen[y] = 1; stack.push(y); } }); } x.conn = c === x.n; }
      x.win = x.P > x.O ? 'P' : x.O > x.P ? 'O' : '';
    });
    var legal = d.every(function (x) { return x.n === 9 && x.conn; });
    return { d: d, legal: legal, seats: { P: d.filter(function (x) { return legal && x.win === 'P'; }).length, O: d.filter(function (x) { return legal && x.win === 'O'; }).length } };
  }
  function gridSvg(v, a, o) {
    o = o || {};
    var S = 56, M = 6, W = 6 * S + 2 * M, out = '', i;
    for (i = 0; i < 36; i++) {
      var r = Math.floor(i / 6), c = i % 6, x = M + c * S, y = M + r * S;
      out += R(x + 1, y + 1, S - 2, S - 2, a[i] >= 0 ? DCOL[a[i]] : C.card2, { fo: a[i] >= 0 ? 0.32 : 1, r: 4, attr: ' data-c="' + i + '"' });
      if (v[i] === 'P') out += '<circle cx="' + (x + S / 2) + '" cy="' + (y + S / 2 + 2) + '" r="15" fill="' + PCOL.P + '" stroke="' + C.ink + '" stroke-width="2" pointer-events="none"/>';
      else out += '<rect x="' + (x + S / 2 - 14) + '" y="' + (y + S / 2 - 12) + '" width="28" height="28" rx="5" fill="' + PCOL.O + '" stroke="' + C.ink + '" stroke-width="2" pointer-events="none"/>';
      out += '<text x="' + (x + S / 2) + '" y="' + (y + S / 2 + 7) + '" fill="' + C.ink + '" font-size="15" font-weight="900" text-anchor="middle" pointer-events="none">' + v[i] + '</text>';
      if (a[i] >= 0) out += '<text x="' + (x + 5) + '" y="' + (y + 13) + '" fill="' + C.white + '" font-size="11" font-weight="800" pointer-events="none">' + (a[i] + 1) + '</text>';
    }
    for (i = 0; i < 36; i++) { // district borders
      var rr = Math.floor(i / 6), cc = i % 6, xx = M + cc * S, yy = M + rr * S;
      if (cc < 5 && a[i] !== a[i + 1]) out += L(xx + S, yy, xx + S, yy + S, C.white, 3);
      if (rr < 5 && a[i] !== a[i + 6]) out += L(xx, yy + S, xx + S, yy + S, C.white, 3);
    }
    out += R(M, M, 6 * S, 6 * S, 'none', { s: C.white, sw: 3, r: 4 });
    return svg(W, W, o.label || 'Grid of 36 voters', out);
  }
  function mapFrom(s) { return s.split('').map(Number); }
  HG.labs.gerrymander = { name: 'Redistricting lab', unit: 4, icon: '🗳️',
    blurb: 'Draw 4 equal districts on a grid of voters from two made-up parties. See how packing and cracking change who wins.',
    render: function (root) {
      var NOTE = [
        'Every district must have the same number of voters (equal population), and its squares must touch side to side (contiguous). Compact shapes are another common standard.',
        '<b>Packing</b>: crowd the other party’s voters into one or a few districts they win by a landslide. Their extra votes there are “wasted.”',
        '<b>Cracking</b>: spread the other party’s voters thinly across many districts so they lose each one narrowly.',
        'The SAME voters can produce very different seat counts, depending only on where the lines go. That is why redistricting matters.',
        'In the United States, district lines are redrawn after each census (every 10 years). Depending on the state, legislatures, commissions, or courts draw them.'
      ];
      function explore(body) {
        var mi = 0, v, a, cur = 0, goal = 'fair';
        function load(k) { mi = k; v = MAPS[mi].v.split(''); a = []; for (var i = 0; i < 36; i++) a.push(-1); }
        load(0);
        function parties() { var p = 0; v.forEach(function (x) { if (x === 'P') p++; }); var maj = p > 18 ? 'P' : 'O', min = maj === 'P' ? 'O' : 'P'; return { maj: maj, min: min, nMaj: maj === 'P' ? p : 36 - p, nMin: maj === 'P' ? 36 - p : p }; }
        function goals() {
          var pt = parties(), mn = PNAME[pt.min], mj = PNAME[pt.maj];
          return [
            { id: 'pack', name: '📦 Pack', ask: 'Pack the ' + mn + ' voters: draw a district where at least 8 of its 9 voters are ' + mn + '.', ok: function (t) { return t.d.some(function (x) { return x[pt.min] >= 8; }); }, done: 'Packed! ' + mn + ' wins that district by a landslide, but most of those votes are “wasted”: it needed only 5 to win. That leaves fewer ' + mn + ' voters for the other districts.' },
            { id: 'crack', name: '🔨 Crack', ask: 'Crack the ' + mn + ' voters: spread them out so ' + mn + ' wins zero districts.', ok: function (t) { return t.seats[pt.min] === 0; }, done: 'Cracked! ' + mn + ' has ' + Math.round(pt.nMin / 36 * 100) + '% of the votes but wins no seats: its voters were split so it falls just short in every district.' },
            { id: 'fair', name: '⚖️ Seats match votes', ask: 'Draw a map where the seats match the vote share: ' + mj + ' has ' + Math.round(pt.nMaj / 36 * 100) + '% of voters, so a 2 to 2 split is the closest match.', ok: function (t) { return t.seats.P === 2 && t.seats.O === 2; }, done: 'Each party’s share of seats is close to its share of votes (50% of seats vs. ' + Math.round(pt.nMaj / 36 * 100) + '% and ' + Math.round(pt.nMin / 36 * 100) + '% of votes).' },
            { id: 'upset', name: '🔄 Minority wins', ask: 'Make ' + mn + ', the party with FEWER voters, win 3 of the 4 seats.', ok: function (t) { return t.seats[pt.min] >= 3; }, done: 'With only ' + Math.round(pt.nMin / 36 * 100) + '% of the votes, ' + mn + ' wins 75% of the seats. ' + mj + '’s voters were packed into one district and cracked across the rest.' }
          ];
        }
        body.innerHTML = '<div class="chips" id="gmap"><span class="small">Voters:</span><button class="chipbtn on" type="button" data-i="0">Town 1</button><button class="chipbtn" type="button" data-i="1">Town 2</button></div>' +
          '<div class="labgrid" style="margin-top:8px"><div><div class="gwrap lab-grid" id="gg"></div>' +
          '<div class="legend"><span style="--c:' + PCOL.P + '">P = Purple Party voter</span><span style="--c:' + PCOL.O + '">O = Orange Party voter</span></div></div><div>' +
          '<div class="lab-sec">1. Pick a goal</div><div class="chips" id="ggo"></div><div id="ggm"></div>' +
          '<div class="lab-sec">2. Pick a district, then tap squares</div><div class="lab-pal" id="gpal">' + DCOL.map(function (c, k) { return '<button type="button" data-k="' + k + '" style="background:' + c + '">District ' + (k + 1) + '</button>'; }).join('') + '<button type="button" class="lab-er" data-k="-1">Eraser</button></div>' +
          '<div class="lab-row"><button class="btn" type="button" id="gclr">↺ Clear the map</button><button class="btn" type="button" id="gex">💡 Show me one</button></div>' +
          '<div id="gtab"></div></div></div>' + notice(NOTE);
        function upd() {
          var t = tallyMap(v, a), G = goals(), g = G.filter(function (x) { return x.id === goal; })[0], pt = parties();
          $(body, '#gg').innerHTML = gridSvg(v, a, { label: 'Voter grid with your districts' });
          $(body, '#ggo').innerHTML = G.map(function (x) { var met = t.legal && x.ok(t); return '<button class="chipbtn' + (x.id === goal ? ' on' : '') + (met ? ' lab-met' : '') + '" type="button" data-g="' + x.id + '">' + (met ? '✅ ' : '') + x.name + '</button>'; }).join('');
          $$(body, '#ggo .chipbtn').forEach(function (b) { b.onclick = function () { goal = b.getAttribute('data-g'); upd(); }; });
          var done = t.legal && g.ok(t);
          $(body, '#ggm').innerHTML = done ? '<div class="msg good">✅ <b>Goal met.</b> ' + g.done + ' ' + say(g.done) + '</div>' : '<div class="msg info"><b>Goal:</b> ' + g.ask + ' ' + say(g.ask) + '</div>';
          $$(body, '#gpal button').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-k') === cur); });
          var rows = t.d.map(function (x, k) {
            return '<tr><td><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:' + DCOL[k] + '"></span> ' + (k + 1) + '</td><td class="' + (x.n === 9 ? 'lab-ok' : 'lab-no') + '">' + x.n + '/9</td><td class="' + (x.n && x.conn ? 'lab-ok' : 'lab-no') + '">' + (x.n ? (x.conn ? 'Yes' : 'No') : '–') + '</td><td>' + x.P + '–' + x.O + '</td><td>' + (x.n === 9 && x.win ? '<b style="color:' + PCOL[x.win] + '">' + PNAME[x.win] + '</b>' : '–') + '</td></tr>';
          }).join('');
          var msg = t.legal ? '<div class="msg good"><b>Legal map.</b> Seats: <b style="color:' + PCOL.P + '">Purple ' + t.seats.P + '</b>, <b style="color:' + PCOL.O + '">Orange ' + t.seats.O + '</b>. Votes: Purple ' + Math.round((pt.maj === 'P' ? pt.nMaj : pt.nMin) / 36 * 100) + '%, Orange ' + Math.round((pt.maj === 'O' ? pt.nMaj : pt.nMin) / 36 * 100) + '%.</div>'
            : '<div class="msg info">To finish: every district needs exactly 9 voters, and its squares must touch side to side.</div>';
          $(body, '#gtab').innerHTML = '<table class="dt lab-dt"><tr><th>#</th><th>Size</th><th>Joined?</th><th>P–O</th><th>Winner</th></tr>' + rows + '</table>' + msg;
        }
        // painting: tap, or press and slide
        var gw = $(body, '#gg'), painting = false;
        function paintAt(e) {
          var p = svgPoint(gw, e, 348, 348); if (!p) return;
          var c = Math.floor((p[0] - 6) / 56), r = Math.floor((p[1] - 6) / 56); if (c < 0 || c > 5 || r < 0 || r > 5) return;
          var i = r * 6 + c; if (a[i] !== cur) { a[i] = cur; upd(); }
        }
        gw.addEventListener('pointerdown', function (e) { painting = true; if (gw.setPointerCapture) try { gw.setPointerCapture(e.pointerId); } catch (x) {} paintAt(e); e.preventDefault(); });
        gw.addEventListener('pointermove', function (e) { if (painting) paintAt(e); });
        gw.addEventListener('pointerup', function () { painting = false; });
        gw.addEventListener('pointercancel', function () { painting = false; });
        $$(body, '#gpal button').forEach(function (b) { b.onclick = function () { cur = +b.getAttribute('data-k'); upd(); }; });
        $(body, '#gclr').onclick = function () { for (var i = 0; i < 36; i++) a[i] = -1; upd(); };
        $(body, '#gex').onclick = function () { a = mapFrom(MAPS[mi].ex[goal]); upd(); };
        $$(body, '#gmap .chipbtn').forEach(function (b) { b.onclick = function () { load(+b.getAttribute('data-i')); $$(body, '#gmap .chipbtn').forEach(function (x) { x.classList.toggle('on', x === b); }); upd(); }; });
        upd();
      }
      function exMap(kind) { var m = pick(MAPS); var a = mapFrom(m.ex[kind]); return { v: m.v.split(''), a: a, t: tallyMap(m.v.split(''), a) }; }
      var gens = [
        function () {
          var x = exMap(pick(['pack', 'crack', 'fair', 'upset'])), o = x.t.seats.O;
          var c = [String(o)].concat(ui().shuffle([0, 1, 2, 3, 4].filter(function (k) { return k !== o; })).slice(0, 3).map(String));
          return { vis: gridSvg(x.v, x.a, { label: 'A finished district map' }), q: 'Each district has 9 voters. How many of the 4 seats does the Orange Party win on this map?', c: c,
            w: ['Right. Orange wins a district when it has 5 or more of its 9 voters. Orange counts by district: ' + x.t.d.map(function (d) { return d.O; }).join(', ') + '.'].concat(c.slice(1).map(function () { return 'Count the Orange (O) voters in each district; 5 or more of 9 wins it. The counts are ' + x.t.d.map(function (d) { return d.O; }).join(', ') + ', so Orange wins ' + o + '.'; })) };
        },
        function () {
          var x = exMap('pack'), pt = x.v.filter(function (s) { return s === 'P'; }).length > 18 ? 'O' : 'P', k = 0;
          x.t.d.forEach(function (d, j) { if (d[pt] >= 8) k = j; });
          return { vis: gridSvg(x.v, x.a, { label: 'A finished district map' }), q: 'Look at District ' + (k + 1) + ': ' + x.t.d[k][pt] + ' of its 9 voters are ' + PNAME[pt] + '. Which tactic does it show?',
            c: ['Packing', 'Cracking', 'Reapportionment', 'Contiguity'],
            w: ['Right. Packing crowds one party’s voters into one district they win by a landslide, so many of their votes are wasted there.', 'Cracking spreads voters thin so they lose narrowly everywhere; this district is a landslide.', 'Reapportionment is giving each state its number of House seats after the census, not drawing lines.', 'Contiguity is a rule (a district’s parts must touch), not a tactic.'] };
        },
        function () {
          var x = exMap('crack'), pt = x.v.filter(function (s) { return s === 'P'; }).length > 18 ? 'O' : 'P', n = x.v.filter(function (s) { return s === pt; }).length;
          return { vis: gridSvg(x.v, x.a, { label: 'A finished district map' }), q: 'The ' + PNAME[pt] + ' Party has ' + Math.round(n / 36 * 100) + '% of the voters but wins 0 of 4 seats on this map. Which tactic was used?',
            c: ['Cracking', 'Packing', 'Equal population', 'Devolution'],
            w: ['Right. ' + PNAME[pt] + ' voters were split so every district has only 4 of 9: always just short of a win.', 'Packing would give ' + PNAME[pt] + ' at least one landslide district. Here it wins none.', 'Equal population is a rule every map must follow; it is not a tactic.', 'Devolution moves power from a central government to regions; it has nothing to do with district lines.'] };
        },
        function () {
          var k = rint(0, 3), sz = [9, 9, 9, 9]; sz[k] = 11; sz[(k + 1) % 4] = 7;
          return { q: 'A new map has districts with ' + sz.join(', ') + ' voters. All are connected. Which rule does it break?',
            c: ['Equal population', 'Contiguity', 'Compactness', 'It breaks no rule'],
            w: ['Right. Districts should have (nearly) the same number of people, so each vote counts about the same.', 'Contiguity means every part of a district touches; the problem says they are all connected.', 'Shape isn’t described here. The sizes are the problem.', 'Districts of 11 and 7 voters are not equal, so one person’s vote counts more in the smaller district.'] };
        },
        function () {
          return { q: 'Why does gerrymandering matter for elections?',
            c: ['The share of seats a party wins can be very different from its share of votes', 'It changes how many people live in a state', 'It decides which party voters belong to', 'It only matters for elections in other countries'],
            w: ['Right. Where the lines go can turn the same votes into very different seat counts, and can make many seats safe (not competitive).', 'Lines move voters between districts; they don’t change how many people live there.', 'Voters choose their own party; the map only groups them.', 'District lines are drawn in the United States after every census, so it matters here too.'] };
        },
        function () {
          return { q: 'In the United States, when are congressional districts redrawn?',
            c: ['After each census, every 10 years', 'After every presidential election', 'Every year', 'Only when a state adds new land'],
            w: ['Right. The census counts people every 10 years; seats are reapportioned among states and districts are redrawn.', 'Elections don’t trigger redistricting; the census does.', 'Redistricting follows the census, which happens every 10 years.', 'Population, not land, drives redistricting.'] };
        }
      ];
      shell(root, [['explore', '🧪 Draw districts'], ['chal', '🎯 Challenge']], {
        explore: explore,
        chal: function (body) { challenge(body, 'gerrymander', gens, 6, 'Read finished maps and the rules of redistricting. Purple and Orange are made-up parties.'); }
      });
    }
  };
  HG.labOrder.push('gerrymander');
})();

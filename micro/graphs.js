/* asl.cool/micro — our own economics graphs, drawn from real math so the curves
   meet where they should (MC crosses AVC and ATC at their lowest points, etc.).
   MI.g(id) returns SVG markup. MI.plot(...) is the drawing kit the labs use too. */
window.MI = window.MI || {};
MI.U = MI.U || {};
(function () {
  var C = { d: '#4ab0f5', s: '#f2668b', mc: '#f5c537', atc: '#3ecf8e', avc: '#a685f2', afc: '#8b91b8', mr: '#ff9f43', p: '#5ee0e0', soc: '#ff6b6b', ax: '#8b91b8', txt: '#d6d9f2' };
  var FILL = { cs: 'rgba(74,176,245,.30)', ps: 'rgba(242,102,139,.30)', dwl: 'rgba(245,197,55,.55)', profit: 'rgba(62,207,142,.38)', loss: 'rgba(242,102,139,.40)', rev: 'rgba(166,133,242,.40)', gap: 'rgba(94,224,224,.22)' };
  MI.C = C; MI.FILL = FILL;

  function r1(n) { return Math.round(n * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  /* ---------- drawing kit: data space 0..10 by 0..10 ---------- */
  function Plot(o) {
    o = o || {};
    var W = o.w || 360, H = o.h || 300, ml = 44, mb = 34, mt = 36, mr = o.mr || 54, ox = o.x || 0;
    var xmax = o.xmax || 10, ymax = o.ymax || 10;
    var out = [];
    var p = {
      W: W, H: H,
      X: function (x) { return ox + ml + x * (W - ml - mr) / xmax; },
      Y: function (y) { return H - mb - y * (H - mb - mt) / ymax; },
      raw: function (s) { out.push(s); return p; },
      axes: function (yl, xl, title) {
        var x0 = p.X(0), y0 = p.Y(0);
        out.push('<path d="M' + x0 + ' ' + (mt - 8) + ' V' + y0 + ' H' + (ox + W - 14) + '" fill="none" stroke="' + C.ax + '" stroke-width="2"/>');
        out.push('<text x="' + (x0 - 6) + '" y="' + (mt - 12) + '" fill="' + C.txt + '" font-size="12.5" font-weight="700" text-anchor="start">' + esc(yl) + '</text>');
        out.push('<text x="' + (ox + W - 14) + '" y="' + (y0 + 26) + '" fill="' + C.txt + '" font-size="12.5" font-weight="700" text-anchor="end">' + esc(xl) + '</text>');
        out.push('<text x="' + (x0 - 6) + '" y="' + (y0 + 14) + '" fill="' + C.ax + '" font-size="11" text-anchor="end">0</text>');
        if (title && !MI.bare) out.push('<text x="' + (ox + W / 2 + 10) + '" y="13" fill="#fff" font-size="13" font-weight="800" text-anchor="middle">' + esc(title) + '</text>');
        return p;
      },
      path: function (pts, col, lab, opt) {
        opt = opt || {};
        var d = pts.map(function (q, i) { return (i ? 'L' : 'M') + p.X(q[0]).toFixed(1) + ' ' + p.Y(q[1]).toFixed(1); }).join(' ');
        if (MI.nolab) col = '#cfd3ee';
        out.push('<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (opt.w || 2.7) + '"' + (opt.dash ? ' stroke-dasharray="6 5"' : '') + ' stroke-linecap="round" stroke-linejoin="round"' + (opt.cls ? ' class="' + opt.cls + '"' : '') + '/>');
        if (opt.hot) out.push('<path class="hot curve" data-t="' + opt.hot + '" d="' + d + '" fill="none" stroke="transparent" stroke-width="20" stroke-linecap="round" pointer-events="stroke"/>');
        if (lab && !MI.nolab) {
          var e = opt.labAt != null ? pts[Math.min(opt.labAt, pts.length - 1)] : pts[pts.length - 1];
          out.push('<text x="' + (p.X(e[0]) + (opt.lx || 5)) + '" y="' + (p.Y(e[1]) + (opt.ly || 4)) + '" fill="' + col + '" font-size="13" font-weight="800"' + (opt.anchor ? ' text-anchor="' + opt.anchor + '"' : '') + '>' + esc(lab) + '</text>');
        }
        return p;
      },
      line: function (x1, y1, x2, y2, col, lab, opt) { return p.path([[x1, y1], [x2, y2]], col, lab, opt); },
      fn: function (f, a, b, col, lab, opt) {
        var pts = [], n = 60;
        for (var i = 0; i <= n; i++) { var x = a + (b - a) * i / n, y = f(x); if (y >= -0.05 && y <= ymax + 0.05) pts.push([x, y]); else if (pts.length) break; }
        return pts.length > 1 ? p.path(pts, col, lab, opt) : p;
      },
      area: function (pts, fill, lab, lx, ly) {
        out.push('<path d="' + pts.map(function (q, i) { return (i ? 'L' : 'M') + p.X(q[0]).toFixed(1) + ' ' + p.Y(q[1]).toFixed(1); }).join(' ') + 'Z" fill="' + fill + '" stroke="none"/>');
        if (lab && !MI.bare) out.push('<text x="' + p.X(lx) + '" y="' + p.Y(ly) + '" fill="#fff" font-size="11.5" font-weight="800" text-anchor="middle">' + esc(lab) + '</text>');
        return p;
      },
      fnArea: function (top, bot, a, b, fill, lab, lx, ly) {
        var pts = [], n = 30, i;
        for (i = 0; i <= n; i++) { var x = a + (b - a) * i / n; pts.push([x, top(x)]); }
        for (i = n; i >= 0; i--) { var x2 = a + (b - a) * i / n; pts.push([x2, bot(x2)]); }
        return p.area(pts, fill, lab, lx, ly);
      },
      guide: function (x, y, xl, yl, col) {
        col = col || C.ax;
        out.push('<path d="M' + p.X(0) + ' ' + p.Y(y) + ' H' + p.X(x) + ' V' + p.Y(0) + '" fill="none" stroke="' + col + '" stroke-width="1.3" stroke-dasharray="4 4"/>');
        if (yl) out.push('<text x="' + (p.X(0) - 5) + '" y="' + (p.Y(y) + 4) + '" fill="' + C.txt + '" font-size="11.5" font-weight="700" text-anchor="end">' + esc(yl) + '</text>');
        if (xl) out.push('<text x="' + p.X(x) + '" y="' + (p.Y(0) + 14) + '" fill="' + C.txt + '" font-size="11.5" font-weight="700" text-anchor="middle">' + esc(xl) + '</text>');
        return p;
      },
      vguide: function (x, y, xl, col) {
        out.push('<path d="M' + p.X(x) + ' ' + p.Y(y) + ' V' + p.Y(0) + '" fill="none" stroke="' + (col || C.ax) + '" stroke-width="1.3" stroke-dasharray="4 4"/>');
        if (xl) out.push('<text x="' + p.X(x) + '" y="' + (p.Y(0) + 14) + '" fill="' + C.txt + '" font-size="11.5" font-weight="700" text-anchor="middle">' + esc(xl) + '</text>');
        return p;
      },
      hguide: function (x, y, yl, col) {
        out.push('<path d="M' + p.X(0) + ' ' + p.Y(y) + ' H' + p.X(x) + '" fill="none" stroke="' + (col || C.ax) + '" stroke-width="1.3" stroke-dasharray="4 4"/>');
        if (yl) out.push('<text x="' + (p.X(0) - 5) + '" y="' + (p.Y(y) + 4) + '" fill="' + C.txt + '" font-size="11.5" font-weight="700" text-anchor="end">' + esc(yl) + '</text>');
        return p;
      },
      dot: function (x, y, lab, col, dx, dy) {
        out.push('<circle cx="' + p.X(x) + '" cy="' + p.Y(y) + '" r="4.5" fill="' + (col || '#fff') + '"/>');
        if (lab && !MI.bare) out.push('<text x="' + (p.X(x) + (dx == null ? 7 : dx)) + '" y="' + (p.Y(y) + (dy == null ? -6 : dy)) + '" fill="' + (col || '#fff') + '" font-size="12.5" font-weight="800">' + esc(lab) + '</text>');
        return p;
      },
      text: function (x, y, s, col, anchor, size) {
        if (MI.bare) return p;
        out.push('<text x="' + p.X(x) + '" y="' + p.Y(y) + '" fill="' + (col || C.txt) + '" font-size="' + (size || 12) + '" font-weight="700" text-anchor="' + (anchor || 'middle') + '">' + esc(s) + '</text>');
        return p;
      },
      arrow: function (x1, y1, x2, y2, col) {
        col = col || '#fff';
        var a = p.X(x1), b = p.Y(y1), c = p.X(x2), d = p.Y(y2), ang = Math.atan2(d - b, c - a), L = 9;
        out.push('<path d="M' + a + ' ' + b + ' L' + c + ' ' + d + '" stroke="' + col + '" stroke-width="2.2"/>');
        out.push('<path d="M' + c + ' ' + d + ' L' + (c - L * Math.cos(ang - 0.45)) + ' ' + (d - L * Math.sin(ang - 0.45)) + ' L' + (c - L * Math.cos(ang + 0.45)) + ' ' + (d - L * Math.sin(ang + 0.45)) + 'Z" fill="' + col + '"/>');
        return p;
      },
      brace: function (x1, x2, y, lab, col) {
        col = col || '#fff';
        out.push('<path d="M' + p.X(x1) + ' ' + (p.Y(y) - 5) + ' V' + p.Y(y) + ' H' + p.X(x2) + ' V' + (p.Y(y) - 5) + '" fill="none" stroke="' + col + '" stroke-width="1.8"/>');
        if (lab && !MI.bare) out.push('<text x="' + ((p.X(x1) + p.X(x2)) / 2) + '" y="' + (p.Y(y) + 14) + '" fill="' + col + '" font-size="12" font-weight="800" text-anchor="middle">' + esc(lab) + '</text>');
        return p;
      },
      hotArea: function (pts, id, fill) {
        out.push('<path class="hot zone" data-t="' + id + '" d="' + pts.map(function (q, i) { return (i ? 'L' : 'M') + p.X(q[0]).toFixed(1) + ' ' + p.Y(q[1]).toFixed(1); }).join(' ') + 'Z" fill="' + (fill || 'rgba(255,255,255,.10)') + '" stroke="rgba(255,255,255,.55)" stroke-width="1.2" stroke-dasharray="3 3"/>');
        return p;
      },
      hotFn: function (top, bot, a, b, id, fill) {
        var pts = [], n = 30, i;
        for (i = 0; i <= n; i++) { var x = a + (b - a) * i / n; pts.push([x, top(x)]); }
        for (i = n; i >= 0; i--) { var x2 = a + (b - a) * i / n; pts.push([x2, bot(x2)]); }
        return p.hotArea(pts, id, fill);
      },
      hotDot: function (x, y, id) {
        out.push('<g class="hot spot" data-t="' + id + '"><circle cx="' + p.X(x) + '" cy="' + p.Y(y) + '" r="16" fill="transparent"/><circle cx="' + p.X(x) + '" cy="' + p.Y(y) + '" r="7" fill="#fff" stroke="#12142a" stroke-width="2"/></g>');
        return p;
      },
      html: function () { return out.join(''); }
    };
    return p;
  }
  MI.Plot = Plot;
  function svg(inner, w, h, title) {
    return '<svg class="graph" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(title || 'graph') + '" xmlns="http://www.w3.org/2000/svg"><rect width="' + w + '" height="' + h + '" rx="12" fill="#0f1126"/>' + inner + '</svg>';
  }
  MI.svg = svg;
  function one(build, title) { var p = Plot(); build(p); return svg(p.html(), p.W, p.H, title); }
  function two(b1, b2, title) { var a = Plot({ w: 330 }), b = Plot({ w: 330, x: 330 }); b1(a); b2(b); return svg(a.html() + b.html(), 660, a.H, title); }
  MI.one = one; MI.two = two;

  /* ---------- the math ---------- */
  // Market lines: D: P = 10 - Q, S: P = 1 + 0.8Q  → equilibrium Q = 5, P = 5
  var D = function (q) { return 10 - q; }, S = function (q) { return 1 + 0.8 * q; };
  var Sq = function (pr) { return (pr - 1) / 0.8; }, Dq = function (pr) { return 10 - pr; };
  MI.mkt = { D: D, S: S, Sq: Sq, Dq: Dq };
  // Firm costs: VC = 6q - 1.2q² + 0.1q³, FC = 10
  var FC = 10;
  var cost = {
    FC: FC,
    VC: function (q) { return 6 * q - 1.2 * q * q + 0.1 * q * q * q; },
    MC: function (q) { return 6 - 2.4 * q + 0.3 * q * q; },
    AVC: function (q) { return 6 - 1.2 * q + 0.1 * q * q; },
    AFC: function (q) { return FC / q; },
    ATC: function (q) { return 6 - 1.2 * q + 0.1 * q * q + FC / q; },
    qForP: function (pr) { var a = 0.3, b = -2.4, c = 6 - pr, disc = b * b - 4 * a * c; return disc < 0 ? null : (-b + Math.sqrt(disc)) / (2 * a); }
  };
  (function () { var best = 99, bq = 0; for (var q = 3; q < 10; q += 0.001) { var v = cost.ATC(q); if (v < best) { best = v; bq = q; } } cost.minATCq = bq; cost.minATC = best; cost.minAVCq = 6; cost.minAVC = cost.AVC(6); })();
  MI.cost = cost;

  function sdBase(p, o) {
    o = o || {};
    p.axes(o.yl || 'Price', o.xl || 'Quantity', o.title);
    p.line(0.5, D(0.5), 9.5, D(9.5), C.d, o.dl || 'D', { labAt: 1 });
    p.line(0, S(0), 10, S(10) > 10 ? 10 : S(10), C.s, o.sl || 'S', {});
    return p;
  }
  function cap(f, a, b) { return f; }

  var G = {};
  /* ----- Unit 1 ----- */
  function ppcCurve(p, sx, sy, col, lab, opt) {
    p.fn(function (x) { return x >= sx ? 0 : sy * Math.sqrt(1 - (x * x) / (sx * sx)); }, 0, sx, col, lab, opt || { labAt: 20, lx: 4, ly: -6 });
  }
  G.ppc = function () { return one(function (p) {
    p.axes('Good Y (robots)', 'Good X (pizzas)', 'Production possibilities curve');
    ppcCurve(p, 8.5, 8.5, C.d, 'PPC');
    var ax = 8.5 * Math.cos(0.75), ay = 8.5 * Math.sin(0.75);
    p.dot(ax, ay, 'A: efficient', '#3ecf8e');
    p.dot(3.5, 3, 'B: inefficient (inside)', '#f5c537');
    p.dot(7.6, 7.2, 'C: not possible now', '#f2668b', -60, -10);
  }, 'PPC with points on, inside, and outside the curve'); };
  G['ppc-line'] = function () { return one(function (p) {
    p.axes('Good Y', 'Good X', 'Constant opportunity cost');
    p.line(0, 8, 8, 0, C.d, 'PPC', { labAt: 0, lx: 6, ly: 12 });
    p.text(5.4, 5.6, 'Straight line = same trade-off', C.txt, 'start', 11.5);
    p.text(5.4, 4.9, 'every step (same resources', C.txt, 'start', 11.5);
    p.text(5.4, 4.2, 'are good at both goods)', C.txt, 'start', 11.5);
  }, 'Straight-line PPC'); };
  G['ppc-out'] = function () { return one(function (p) {
    p.axes('Good Y', 'Good X', 'Economic growth: the PPC shifts out');
    ppcCurve(p, 6.5, 6.5, C.ax, 'PPC₁', { labAt: 30, lx: -40, ly: -6, dash: true });
    ppcCurve(p, 9, 9, C.d, 'PPC₂');
    p.arrow(4.6, 4.6, 6.1, 6.1, '#3ecf8e');
    p.text(4.6, 1.3, 'More resources or technology', C.txt, 'start', 11);
  }, 'PPC shifting outward'); };
  G['ppc-onegood'] = function () { return one(function (p) {
    p.axes('Good Y', 'Good X', 'Better technology for Good X only');
    ppcCurve(p, 6, 7.5, C.ax, 'PPC₁', { labAt: 40, lx: -46, ly: 0, dash: true });
    ppcCurve(p, 9.3, 7.5, C.d, 'PPC₂');
    p.arrow(6.1, 0.6, 8.9, 0.6, '#3ecf8e');
    p.text(0.3, 8.3, 'Same most of Good Y', C.txt, 'start', 11);
  }, 'PPC pivots out on the x-axis'); };

  /* ----- Unit 2 ----- */
  G.sd = function () { return one(function (p) { sdBase(p, { title: 'Market equilibrium' }); p.guide(5, 5, 'Qe', 'Pe'); p.dot(5, 5, 'Equilibrium'); }, 'Supply and demand equilibrium'); };
  function shift(kind) {
    return one(function (p) {
      var title = { 'd-up': 'Demand increases', 'd-down': 'Demand decreases', 's-up': 'Supply increases', 's-down': 'Supply decreases' }[kind];
      p.axes('Price', 'Quantity', title);
      var d2 = kind === 'd-up' ? function (q) { return 13 - q; } : kind === 'd-down' ? function (q) { return 7 - q; } : null;
      var s2 = kind === 's-up' ? function (q) { return -1.4 + 0.8 * q; } : kind === 's-down' ? function (q) { return 3.4 + 0.8 * q; } : null;
      p.line(0.5, D(0.5), 9.5, D(9.5), d2 ? C.ax : C.d, 'D₁', { labAt: 1, dash: !!d2 });
      p.line(0, S(0), 10, 9, s2 ? C.ax : C.s, 'S₁', { dash: !!s2 });
      var q2, p2;
      if (d2) { if (kind === 'd-up') { p.fn(d2, 3, 10, C.d, 'D₂'); q2 = 12 / 1.8; } else { p.fn(d2, 0, 6.8, C.d, 'D₂'); q2 = 6 / 1.8; } p2 = d2(q2); }
      if (s2) { if (kind === 's-up') { p.fn(s2, 2.4, 10, C.s, 'S₂'); q2 = 11.4 / 1.8; } else { p.fn(s2, 0, 8, C.s, 'S₂'); q2 = 6.6 / 1.8; } p2 = s2(q2); }
      p.guide(5, 5, 'Q₁', 'P₁'); p.guide(q2, p2, 'Q₂', 'P₂', '#fff');
      p.dot(5, 5); p.dot(q2, p2, '', '#f5c537');
      if (d2) p.arrow(kind === 'd-up' ? 7.3 : 7.3, kind === 'd-up' ? 2.9 : 2.7, kind === 'd-up' ? 9.2 : 5.5, kind === 'd-up' ? 3.9 : 1.6, '#fff');
      if (s2) p.arrow(2.2, 2.9, kind === 's-up' ? 4 : 0.6, kind === 's-up' ? 1.4 : 4.3, '#fff');
      var up = p2 > 5, more = q2 > 5;
      p.text(9.6, 9.2, 'P ' + (up ? '↑' : '↓') + '  Q ' + (more ? '↑' : '↓'), '#f5c537', 'end', 14);
    }, 'Supply and demand: ' + kind);
  }
  G['sd-d-up'] = function () { return shift('d-up'); };
  G['sd-d-down'] = function () { return shift('d-down'); };
  G['sd-s-up'] = function () { return shift('s-up'); };
  G['sd-s-down'] = function () { return shift('s-down'); };
  G['sd-surplus-areas'] = function () { return one(function (p) {
    p.axes('Price', 'Quantity', 'Consumer and producer surplus');
    p.area([[0, 10], [5, 5], [0, 5]], FILL.cs, 'Consumer surplus', 1.9, 6.3);
    p.area([[0, 1], [5, 5], [0, 5]], FILL.ps, 'Producer surplus', 1.9, 3.8);
    p.line(0, 10, 9.5, 0.5, C.d, 'D', { labAt: 1 }); p.line(0, 1, 10, 9, C.s, 'S');
    p.guide(5, 5, 'Qe', 'Pe'); p.dot(5, 5);
  }, 'Consumer and producer surplus'); };
  G['sd-ceiling'] = function () { return one(function (p) {
    sdBase(p, { title: 'Binding price ceiling (below equilibrium)' });
    p.line(0, 3, 9.6, 3, C.soc, 'Ceiling', { lx: -50, ly: 16 });
    p.vguide(Sq(3), 3, 'Qs'); p.vguide(Dq(3), 3, 'Qd'); p.dot(5, 5, 'Pe', '#8b91b8');
    p.brace(Sq(3), Dq(3), 2.1, 'Shortage', '#f5c537');
  }, 'Binding price ceiling'); };
  G['sd-floor'] = function () { return one(function (p) {
    sdBase(p, { title: 'Binding price floor (above equilibrium)' });
    p.line(0, 7, 9.6, 7, C.soc, 'Floor', { lx: -40, ly: -6 });
    p.vguide(Dq(7), 7, 'Qd'); p.vguide(Sq(7), 7, 'Qs'); p.dot(5, 5, 'Pe', '#8b91b8', 8, 14);
    p.brace(Dq(7), Sq(7), 7.9, '', '#f5c537'); p.text((Dq(7) + Sq(7)) / 2, 8.3, 'Surplus', '#f5c537');
  }, 'Binding price floor'); };
  G['sd-tax'] = function () { return one(function (p) {
    p.axes('Price', 'Quantity', 'Per-unit tax on sellers');
    var t = 2.7, q = 3.5, pb = 6.5, ps = 3.8;
    p.area([[0, pb], [q, pb], [q, ps], [0, ps]], FILL.rev, 'Tax revenue', q / 2, 5.05);
    p.area([[q, pb], [5, 5], [q, ps]], FILL.dwl);
    p.text(5.6, 5.9, 'DWL', '#f5c537', 'start', 12);
    p.line(0.5, D(0.5), 9.5, D(9.5), C.d, 'D', { labAt: 1 });
    p.line(0, 1, 10, 9, C.s, 'S');
    p.line(0, 1 + t, 7.5, 1 + t + 0.8 * 7.5, C.s, 'S + tax', { dash: true });
    p.guide(q, pb, 'Qt', 'Pb'); p.hguide(q, ps, 'Ps'); p.guide(5, 5, 'Qe', 'Pe');
    p.text(9.8, 0.6, 'Pb = buyers pay, Ps = sellers keep', C.txt, 'end', 10.5);
  }, 'Per-unit tax'); };
  G['sd-world'] = function () { return one(function (p) {
    sdBase(p, { title: 'Free trade at the world price (domestic S and D)' });
    p.line(0, 3, 9.6, 3, C.p, 'Pw', { lx: -26, ly: -6 });
    p.vguide(Sq(3), 3, 'Qs'); p.vguide(Dq(3), 3, 'Qd');
    p.brace(Sq(3), Dq(3), 2.1, 'Imports', '#5ee0e0'); p.dot(5, 5, 'Pe (no trade)', '#8b91b8');
  }, 'World price and imports'); };
  G['sd-export'] = function () { return one(function (p) {
    p.axes('Price', 'Quantity', 'Free trade: world price above home price');
    var pw = 7;
    p.area([[0, D(0)], [Dq(pw), pw], [0, pw]], FILL.cs, 'CS', 1, 8);
    p.area([[0, pw], [Sq(pw), pw], [0, S(0)]], FILL.ps, 'PS', 2.2, 5);
    p.line(0.5, D(0.5), 9.5, D(9.5), C.d, 'D', { labAt: 1 }); p.line(0, 1, 10, 9, C.s, 'S');
    p.line(0, pw, 9.6, pw, C.p, 'Pw', { lx: -26, ly: -6 });
    p.vguide(Dq(pw), pw, 'Qd'); p.vguide(Sq(pw), pw, 'Qs');
    p.brace(Dq(pw), Sq(pw), pw + 1.2, 'Exports', '#5ee0e0'); p.dot(5, 5, 'Pe (no trade)', '#8b91b8', 10, 20);
  }, 'World price and exports'); };
  G['sd-tariff'] = function () { return one(function (p) {
    p.axes('Price', 'Quantity', 'A tariff raises the price');
    var pw = 3, pt = 4.5, a = Sq(pt), b = Dq(pt);
    p.area([[a, pt], [b, pt], [b, pw], [a, pw]], FILL.rev, 'Tariff revenue', (a + b) / 2, 3.6);
    p.area([[Sq(pw), pw], [a, pt], [a, pw]], FILL.dwl); p.area([[b, pt], [Dq(pw), pw], [b, pw]], FILL.dwl);
    p.line(0.5, D(0.5), 9.5, D(9.5), C.d, 'D', { labAt: 1 }); p.line(0, 1, 10, 9, C.s, 'S');
    p.line(0, pw, 9.6, pw, C.p, 'Pw', { lx: -26, ly: 14 }); p.line(0, pt, 9.6, pt, C.soc, 'Pw + tariff', { lx: -70, ly: -6 });
    p.text(8, 1.6, 'Yellow = deadweight loss', '#f5c537', 'middle', 11);
    p.brace(a, b, 6.7, 'Imports now', '#5ee0e0');
  }, 'Tariff'); };
  G.elasticity = function () { return two(function (p) {
    p.axes('Price', 'Quantity', 'Elastic demand (flatter)');
    p.line(0.5, 7, 9.5, 3.4, C.d, 'D', { labAt: 1 });
    p.guide(3, 6, 'Q₁', 'P₁'); p.guide(5.5, 5, 'Q₂', 'P₂');
    p.text(6, 8.5, 'Small price cut →', C.txt, 'middle', 11.5); p.text(6, 7.8, 'BIG jump in quantity', '#f5c537', 'middle', 11.5);
  }, function (p) {
    p.axes('Price', 'Quantity', 'Inelastic demand (steeper)');
    p.line(3, 9.5, 6.5, 0.5, C.d, 'D', { labAt: 1 });
    p.guide(4, 6.93, 'Q₁', 'P₁'); p.guide(4.4, 5.9, 'Q₂', 'P₂');
    p.text(7.2, 8.5, 'Big price cut →', C.txt, 'middle', 11.5); p.text(7.2, 7.8, 'small change in quantity', '#f5c537', 'middle', 11.5);
  }, 'Elastic vs inelastic demand'); };
  G['elasticity-extremes'] = function () { return two(function (p) {
    p.axes('Price', 'Quantity', 'Perfectly elastic (Ed = ∞)'); p.line(0, 5, 9.5, 5, C.d, 'D', { lx: -12, ly: -8 });
    p.text(4.8, 7, 'Any price rise → buyers', C.txt, 'middle', 11.5); p.text(4.8, 6.3, 'buy NONE from you', C.txt, 'middle', 11.5);
  }, function (p) {
    p.axes('Price', 'Quantity', 'Perfectly inelastic (Ed = 0)'); p.line(5, 0, 5, 9.4, C.d, 'D', { lx: 6, ly: 4 });
    p.text(7.4, 6, 'Same quantity', C.txt, 'middle', 11.5); p.text(7.4, 5.3, 'at any price', C.txt, 'middle', 11.5);
    p.text(7.4, 4.3, '(insulin, for example)', C.ax, 'middle', 11);
  }, 'Perfectly elastic and perfectly inelastic demand'); };

  /* ----- Unit 3 ----- */
  var TP = function (L) { return L * L * (15 - L) / 50; }, MP = function (L) { return (30 * L - 3 * L * L) / 50 * 5; }, AP = function (L) { return L * (15 - L) / 50 * 5; };
  G['tp-mp'] = function () { return two(function (p) {
    p.axes('Total product', 'Workers', 'Total product (TP)');
    p.fn(TP, 0, 11.5, C.d, 'TP');
    p.vguide(5, TP(5), 'L=5'); p.dot(10, TP(10), 'TP is highest', '#fff', -30, -10);
  }, function (p) {
    p.axes('Output per worker', 'Workers', 'Marginal and average product');
    p.fn(MP, 0, 11, C.mc, 'MP', { labAt: 50, lx: 5, ly: 14 }); p.fn(AP, 0.2, 11.5, C.atc, 'AP');
    p.vguide(5, MP(5), 'L=5'); p.text(5.3, 9.3, 'Diminishing marginal', '#f5c537', 'start', 11); p.text(5.3, 8.7, 'returns start here', '#f5c537', 'start', 11);
    p.dot(7.5, AP(7.5), 'MP = AP at top of AP', '#fff', 6, -8);
  }, 'Total, marginal, and average product'); };
  function costCurves(p, opt) {
    opt = opt || {};
    p.fn(cost.MC, 1, 9.7, C.mc, 'MC');
    p.fn(cost.ATC, 1.6, 10, C.atc, 'ATC', { labAt: 60 });
    p.fn(cost.AVC, 0.5, 10, C.avc, 'AVC', { labAt: 60, ly: 14 });
    if (opt.afc) p.fn(cost.AFC, 1.1, 10, C.afc, 'AFC', { labAt: 60, ly: 2 });
  }
  G.costs = function () { return one(function (p) {
    p.axes('Cost ($)', 'Output (Q)', 'Short-run cost curves');
    costCurves(p, { afc: true });
    p.dot(cost.minAVCq, cost.minAVC, 'min AVC', '#a685f2', 6, 16); p.dot(cost.minATCq, cost.minATC, 'min ATC', '#3ecf8e', -64, -6);
  }, 'MC, ATC, AVC, and AFC'); };
  function firmGraph(pr, kind) {
    return one(function (p) {
      p.axes('Price, cost', 'Output (Q)', { profit: 'Firm earning an economic profit', loss: 'Firm with a loss (keeps producing)', shut: 'Price below min AVC: shut down' }[kind]);
      var q = cost.qForP(pr), atc = q ? cost.ATC(q) : 0;
      if (kind === 'profit') p.area([[0, pr], [q, pr], [q, atc], [0, atc]], FILL.profit, 'Profit', q / 2, (pr + atc) / 2 - 0.2);
      if (kind === 'loss') p.area([[0, atc], [q, atc], [q, pr], [0, pr]], FILL.loss, '', 0, 0);
      costCurves(p);
      p.line(0, pr, 9.8, pr, C.p, ''); p.text(0.2, kind === 'loss' ? pr - 0.55 : pr + 0.25, 'P = MR = D = AR', C.p, 'start', 12);
      if (kind !== 'shut') { p.guide(q, pr, 'Q*', 'P'); p.hguide(q, atc, 'ATC'); p.dot(q, pr, 'MR = MC', '#fff', 8, kind === 'loss' ? 18 : -8); }
      if (kind === 'loss') p.text(q / 2, atc + 1.4, 'Loss box: (ATC − P) × Q', '#ffd0dc', 'middle', 11.5);
      if (kind === 'loss') p.text(2.2, 1, 'P > AVC, so it still covers its variable costs', C.txt, 'start', 10.5);
      if (kind === 'shut') { p.dot(cost.minAVCq, cost.minAVC, 'min AVC', '#a685f2', 6, 16); p.text(5, 0.7, 'P < AVC → produce 0, lose only fixed cost', '#ffd0dc', 'middle', 11); }
    }, 'Perfectly competitive firm: ' + kind);
  }
  G['pc-profit'] = function () { return firmGraph(6, 'profit'); };
  G['pc-loss'] = function () { return firmGraph(3.3, 'loss'); };
  G['pc-shutdown'] = function () { return firmGraph(1.8, 'shut'); };
  G['pc-supply'] = function () { return one(function (p) {
    p.axes('Price, cost', 'Output (Q)', "The firm's supply curve");
    costCurves(p);
    p.fn(cost.MC, cost.minAVCq, 9.7, '#ffffff', '', { w: 6.5 }); p.fn(cost.MC, cost.minAVCq, 9.7, C.mc, '', { w: 3 });
    p.dot(cost.minAVCq, cost.minAVC, 'Shutdown point', '#a685f2', 6, 16); p.dot(cost.minATCq, cost.minATC, 'Break-even', '#3ecf8e', -70, -6);
    p.text(5, 9.3, 'Supply = MC above min AVC', '#f5c537', 'middle', 12);
  }, 'Firm supply curve'); };
  G['pc-lr'] = function () { var pr = cost.minATC, q = cost.minATCq; return two(function (p) {
    p.axes('Price', 'Quantity (market)', 'Market');
    p.line(0.5, pr + 4.5, 9.5, pr - 4.5, C.d, 'D', { labAt: 1 }); p.line(0.5, pr - 3.6, 10, pr + 4, C.s, 'S');
    p.guide(5, pr, 'Qm', 'Pe'); p.dot(5, pr);
  }, function (p) {
    p.axes('Price, cost', 'Output (firm)', 'Firm: long-run equilibrium');
    p.fn(cost.MC, 1, 9.7, C.mc, 'MC'); p.fn(cost.ATC, 1.6, 10, C.atc, 'ATC', { labAt: 60 });
    p.line(0, pr, 9.8, pr, C.p, ''); p.text(0.2, pr + 0.25, 'P = MR = D = AR', C.p, 'start', 12);
    p.guide(q, pr, 'q*', 'Pe'); p.dot(q, pr);
    p.text(5, 9.3, 'P = MC = min ATC', '#f5c537', 'middle', 12); p.text(5, 8.6, 'zero economic profit', C.txt, 'middle', 11.5);
  }, 'Long-run equilibrium in perfect competition'); };

  /* long-run average total cost: falls (economies of scale), flat (constant returns), rises (diseconomies) */
  function LR(q, s, mes) { s = s || 0; mes = mes == null ? 3.5 : mes; var a = 3.2 + s, e = mes + 3; return q < mes ? a + 0.32 * (mes - q) * (mes - q) : q <= e ? a : a + 0.32 * (q - e) * (q - e); }
  function LRd(q, mes) { mes = mes == null ? 3.5 : mes; var e = mes + 3; return q < mes ? -0.64 * (mes - q) : q <= e ? 0 : 0.64 * (q - e); }
  function SR(q0, s, mes) { var y = LR(q0, s, mes), d = LRd(q0, mes); return function (q) { return y + d * (q - q0) + 0.9 * (q - q0) * (q - q0); }; }
  MI.lratc = { LR: LR, SR: SR };
  G.lratc = function () { return one(function (p) {
    p.axes('Average cost ($)', 'Output (Q)', 'Long-run average total cost');
    [1.8, 5, 8.3].forEach(function (q0, i) { p.fn(SR(q0), Math.max(0.3, q0 - 1.9), Math.min(9.9, q0 + 1.9), C.avc, i === 0 ? 'SRATC' : '', { w: 1.8, labAt: 0, lx: -8, ly: -6 }); });
    p.fn(function (q) { return LR(q); }, 0.4, 9.9, C.atc, 'LRATC', { w: 3.4 });
    p.vguide(3.5, 3.2, 'MES'); p.dot(3.5, 3.2);
    p.text(1.6, 1.9, 'Economies', C.txt, 'middle', 11); p.text(1.6, 1.3, 'of scale', C.txt, 'middle', 11);
    p.text(5, 1.9, 'Constant', C.txt, 'middle', 11); p.text(5, 1.3, 'returns', C.txt, 'middle', 11);
    p.text(8.5, 1.9, 'Diseconomies', C.txt, 'middle', 11); p.text(8.5, 1.3, 'of scale', C.txt, 'middle', 11);
    p.text(5.6, 9.3, 'Each SRATC = one plant size', C.avc, 'middle', 11.5);
  }, 'Long-run average total cost'); };
  /* price elasticity of supply: short run (steep) vs long run (flat), same demand increase */
  G.pes = function () { return one(function (p) {
    p.axes('Price', 'Quantity', 'Supply: short run vs long run');
    p.line(1, 9, 9.5, 0.5, C.d, 'D1', { labAt: 1, lx: 6, ly: -2 }); p.line(2.5, 9.5, 10, 2, C.d, 'D2', { dash: true, labAt: 0, lx: 6, ly: 4 });
    p.line(2.5, 1, 7.4, 8.8, C.s, 'S short run', { lx: -52, ly: -6 }); p.line(0.5, 3.65, 10, 6.5, C.mr, 'S long run', { lx: -74, ly: -10 });
    p.dot(5, 5, '', '#fff'); p.dot(15 / 2.6, 12 - 15 / 2.6, 'SR', C.s, 8, -2); p.dot(8.5 / 1.3, 12 - 8.5 / 1.3, 'LR', C.mr, 4, 18);
    p.text(0.3, 0.9, 'Same demand increase: price rises more', C.txt, 'start', 10.5); p.text(0.3, 0.35, 'when supply is inelastic (steep)', C.txt, 'start', 10.5);
  }, 'Price elasticity of supply'); };

  /* ----- Unit 4 ----- */
  G.monopoly = function () { return one(function (p) {
    p.axes('Price, cost', 'Quantity', 'Monopoly');
    var Dm = function (q) { return 10 - q; }, MR = function (q) { return 10 - 2 * q; };
    var ATCm = function (q) { return cost.AVC(q) + 5 / q; };  // smaller fixed cost, so MC still crosses ATC at its lowest point
    var qm = (0.4 + Math.sqrt(0.16 + 4.8)) / 0.6, pm = Dm(qm), atc = ATCm(qm), mcq = MR(qm);
    var qs = (1.4 + Math.sqrt(1.96 + 4.8)) / 0.6;
    p.area([[0, pm], [qm, pm], [qm, atc], [0, atc]], FILL.profit, 'Profit', qm / 2, (pm + atc) / 2 - 0.2);
    p.fnArea(Dm, cost.MC, qm, qs, FILL.dwl); p.text(qm + 0.6, 3.5, 'DWL', '#f5c537', 'start', 11);
    p.line(0, 10, 9.6, 0.4, C.d, 'D', { labAt: 1 }); p.line(0, 10, 5, 0, C.mr, 'MR', { lx: 4, ly: -3 });
    p.fn(cost.MC, 1, 9.7, C.mc, 'MC'); p.fn(ATCm, 1.5, 10, C.atc, 'ATC', { labAt: 60 });
    p.guide(qm, pm, 'Qm', 'Pm'); p.hguide(qm, atc, 'ATC'); p.dot(qm, mcq, 'MR = MC', '#fff', 6, 12);
    p.dot(qs, Dm(qs), 'P = MC (efficient)', '#8b91b8', 6, -6);
  }, 'Monopoly graph'); };
  G['natural-monopoly'] = function () { return one(function (p) {
    p.axes('Price, cost', 'Quantity', 'Natural monopoly');
    var ATC = function (q) { return 2 + 12 / q; };
    p.line(0, 10, 9.6, 0.4, C.d, 'D', { labAt: 1 }); p.line(0, 10, 5, 0, C.mr, 'MR', { lx: 4, ly: -3 });
    p.fn(ATC, 1.5, 10, C.atc, 'ATC', { labAt: 50, ly: -6 }); p.line(0, 2, 9.7, 2, C.mc, 'MC', { lx: -26, ly: 15 });
    p.dot(4, 6, 'Unregulated: MR = MC', '#fff', 6, -6); p.vguide(4, 6, 'Qm');
    p.dot(6, 4, 'Fair return: P = ATC', '#3ecf8e', 6, -6); p.vguide(6, 4, 'Qf');
    p.dot(8, 2, 'Socially optimal: P = MC', '#f5c537', -150, -10); p.vguide(8, 2, 'Qso');
    p.text(9.8, 9.6, 'ATC falls the whole way:', C.txt, 'end', 10.5); p.text(9.8, 9.0, 'one big firm is cheapest', C.txt, 'end', 10.5);
  }, 'Natural monopoly and regulation'); };
  function mcomp(lr) {
    return one(function (p) {
      p.axes('Price, cost', 'Quantity', lr ? 'Monopolistic competition: long run' : 'Monopolistic competition: short run');
      var q0 = 4.6, a0 = cost.ATC(q0), sl, Dl, MR, qm, pm, atc;
      if (lr) {
        var h = 0.0001; sl = (cost.ATC(q0 + h) - cost.ATC(q0 - h)) / (2 * h);
        Dl = function (q) { return a0 + sl * (q - q0); }; MR = function (q) { return Dl(0) + 2 * sl * q; };
        qm = q0; pm = a0;
      } else {
        Dl = function (q) { return 9.2 - 0.75 * q; }; MR = function (q) { return 9.2 - 1.5 * q; };
        var lo = 2, hi = 9; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (MR(m) > cost.MC(m)) lo = m; else hi = m; } qm = lo; pm = Dl(qm); atc = cost.ATC(qm);
        p.area([[0, pm], [qm, pm], [qm, atc], [0, atc]], FILL.profit, 'Profit', qm / 2, (pm + atc) / 2 - 0.2);
      }
      p.fn(Dl, 0, lr ? Math.min(9.8, -Dl(0) / sl - 0.3) : 9.8, C.d, 'D', { labAt: lr ? 40 : 50, ly: -6 });
      p.fn(MR, 0, 9, C.mr, 'MR', { labAt: 35, ly: 14 });
      p.fn(cost.MC, 1, 9.7, C.mc, 'MC'); p.fn(cost.ATC, 1.6, 10, C.atc, 'ATC', { labAt: 60 });
      p.guide(qm, pm, 'Q', 'P'); p.dot(qm, MR(qm), 'MR = MC', '#fff', -60, 14);
      if (lr) {
        p.dot(qm, pm, 'D touches ATC: zero profit', '#fff', 8, -8);
        p.vguide(cost.minATCq, cost.minATC, 'min ATC'); p.brace(qm, cost.minATCq, 0.8, 'Excess capacity', '#f5c537');
      } else p.hguide(qm, atc, 'ATC');
    }, 'Monopolistic competition');
  }
  G['monop-comp-sr'] = function () { return mcomp(false); };
  G['monop-comp-lr'] = function () { return mcomp(true); };
  G['price-disc'] = function () { return one(function (p) {
    p.axes('Price, cost', 'Quantity', 'Perfect price discrimination');
    p.area([[0, 10], [8, 2], [0, 2]], FILL.profit, 'All of it is producer surplus', 2.7, 4.2);
    p.line(0, 10, 9.6, 0.4, C.d, 'D = MR', { labAt: 1, ly: -6 }); p.line(0, 2, 9.7, 2, C.mc, 'MC = ATC', { lx: -64, ly: 15 });
    p.guide(8, 2, 'Q = efficient', ''); p.text(5.8, 8.6, 'Each buyer pays the most', C.txt, 'start', 11.5); p.text(5.8, 8, 'they are willing to pay', C.txt, 'start', 11.5);
    p.text(5.8, 7.2, 'No consumer surplus, no DWL', '#f5c537', 'start', 11.5);
  }, 'Perfect price discrimination'); };

  /* ----- Unit 5 ----- */
  G['labor-pc'] = function () { return two(function (p) {
    p.axes('Wage', 'Workers (market)', 'Labor market');
    p.line(0.5, D(0.5), 9.5, D(9.5), C.d, 'D (MRP)', { labAt: 1 }); p.line(0, 1, 10, 9, C.s, 'S labor');
    p.guide(5, 5, 'Q market', 'W*');
  }, function (p) {
    p.axes('Wage', 'Workers (firm)', 'One firm: wage taker');
    p.line(0, 5, 9.6, 5, C.s, 'W = MRC = S', { lx: -92, ly: -7 }); p.line(0.5, 9.5, 9, 1, C.d, 'D = MRP', { labAt: 1 });
    p.guide(5, 5, 'Hire here', 'W*'); p.dot(5, 5, 'MRP = MRC', '#fff', 6, -8);
  }, 'Perfectly competitive labor market and firm'); };
  G['labor-shift'] = function () { return one(function (p) {
    p.axes('Wage', 'Workers', 'Labor demand (MRP) increases');
    var D2 = function (q) { return 13 - q; };
    p.line(0.5, 9.5, 9.5, 0.5, C.ax, 'D₁', { labAt: 1, dash: true });
    p.line(0, 1, 10, 9, C.s, 'S labor');
    p.fn(D2, 3, 10, C.d, 'D₂');
    var q2 = 12 / 1.8, w2 = D2(q2);
    p.guide(5, 5, 'Q₁', 'W₁'); p.guide(q2, w2, 'Q₂', 'W₂', '#fff');
    p.dot(5, 5); p.dot(q2, w2, '', '#f5c537');
    p.arrow(7.3, 2.9, 9.2, 3.9, '#fff');
  }, 'Labor demand increases: wage and employment rise'); };
  G.monopsony = function () { return one(function (p) {
    p.axes('Wage', 'Workers', 'Monopsony (one big employer)');
    var Sl = function (L) { return 1 + 0.8 * L; }, MRC = function (L) { return 1 + 1.6 * L; }, MRP = function (L) { return 9 - 0.8 * L; };
    var L = 8 / 2.4;
    p.line(0, 1, 10, 9, C.s, 'S = AFC'); p.fn(MRC, 0, 5.6, C.mr, 'MRC'); p.line(0, 9, 10, 1, C.d, 'D = MRP', { labAt: 1, lx: -20, ly: -8 });
    p.dot(L, MRC(L), 'MRP = MRC', '#fff', 6, -6); p.vguide(L, MRC(L), 'Lm'); p.guide(L, Sl(L), '', 'Wm');
    p.dot(L, Sl(L), 'Wage paid', '#f5c537', 8, 14); p.dot(5, 5, 'Competitive', '#8b91b8', 6, -6); p.vguide(5, 5, 'Lc');
  }, 'Monopsony labor market'); };
  G['min-wage'] = function () { return one(function (p) {
    sdBase(p, { yl: 'Wage', xl: 'Workers', title: 'Minimum wage above equilibrium', dl: 'D labor', sl: 'S labor' });
    p.line(0, 7, 9.6, 7, C.soc, 'Minimum wage', { lx: -90, ly: -6 });
    p.vguide(Dq(7), 7, 'Hired'); p.vguide(Sq(7), 7, 'Want jobs'); p.brace(Dq(7), Sq(7), 7.9, '', '#f5c537'); p.text((Dq(7) + Sq(7)) / 2, 8.3, 'Unemployment', '#f5c537');
  }, 'Minimum wage'); };

  /* ----- Unit 6 ----- */
  G['ext-neg'] = function () { return one(function (p) {
    p.axes('Price, cost', 'Quantity', 'Negative externality (pollution)');
    var MSC = function (q) { return 3.5 + 0.8 * q; }, qo = 6.5 / 1.8;
    p.fnArea(MSC, D, qo, 5, FILL.dwl); p.text(5.15, 6.3, 'DWL', '#f5c537', 'start', 11.5);
    p.line(0.5, D(0.5), 9.5, D(9.5), C.d, 'D = MPB = MSB', { labAt: 1, lx: -60, ly: -8 });
    p.line(0, 1, 10, 9, C.s, 'S = MPC', { lx: -64, ly: 16 }); p.fn(MSC, 0, 8, C.soc, 'MSC');
    p.guide(5, 5, 'Qmkt', ''); p.guide(qo, D(qo), 'Qopt', '');
    p.text(8.2, 2.2, 'Market makes too much', C.txt, 'middle', 11.5);
  }, 'Negative externality'); };
  G['ext-pos'] = function () { return one(function (p) {
    p.axes('Price, benefit', 'Quantity', 'Positive externality (vaccines)');
    var MSB = function (q) { return 12.5 - q; }, qo = 11.5 / 1.8;
    p.fnArea(MSB, S, 5, qo, FILL.dwl); p.text(5.6, 7.1, 'DWL', '#f5c537', 'start', 11.5);
    p.line(0.5, D(0.5), 9.5, D(9.5), C.d, 'D = MPB', { labAt: 1, lx: 4, ly: 12 }); p.fn(MSB, 2.6, 10, C.atc, 'MSB', { labAt: 0 });
    p.line(0, 1, 10, 9, C.s, 'S = MPC = MSC', { lx: -110, ly: 16 });
    p.guide(5, 5, 'Qmkt', ''); p.guide(qo, S(qo), 'Qopt', '');
    p.text(8.2, 2.2, 'Market makes too little', C.txt, 'middle', 11.5);
  }, 'Positive externality'); };
  G.lorenz = function () { return one(function (p) {
    p.axes('% of income', '% of households', 'Lorenz curve');
    var L = function (x) { return 10 * Math.pow(x / 10, 2.3); };
    p.fnArea(function (x) { return x; }, L, 0, 10, 'rgba(245,197,55,.35)');
    p.line(0, 0, 10, 10, C.ax, 'Perfect equality', { dash: true, lx: -110, ly: -6 }); p.fn(L, 0, 10, C.d, 'Lorenz curve', { labAt: 44, lx: 6, ly: 14 });
    p.text(5.2, 4.1, 'Gap', '#f5c537', 'middle', 12);
    p.text(0.4, 9, 'Bigger gap = more unequal', C.txt, 'start', 11.5); p.text(0.4, 8.3, 'Gini = gap ÷ whole triangle', C.txt, 'start', 11.5);
  }, 'Lorenz curve'); };

  MI.graphs = G;
  MI.g = function (id) { return G[id] ? G[id]() : ''; };
  MI.graphNames = {
    ppc: 'Production possibilities curve', 'ppc-line': 'Constant opportunity cost PPC', 'ppc-out': 'Economic growth (PPC shifts out)', 'ppc-onegood': 'Technology in one good',
    sd: 'Market equilibrium', 'sd-d-up': 'Demand increases', 'sd-d-down': 'Demand decreases', 'sd-s-up': 'Supply increases', 'sd-s-down': 'Supply decreases',
    'sd-surplus-areas': 'Consumer and producer surplus', 'sd-ceiling': 'Price ceiling', 'sd-floor': 'Price floor', 'sd-tax': 'Per-unit tax', 'sd-world': 'World price and imports', 'sd-tariff': 'Tariff', 'sd-export': 'World price and exports',
    elasticity: 'Elastic vs inelastic demand', 'elasticity-extremes': 'Perfectly elastic and inelastic', 'tp-mp': 'Total, marginal, and average product', costs: 'Short-run cost curves',
    'pc-profit': 'Perfect competition: profit', 'pc-loss': 'Perfect competition: loss', 'pc-shutdown': 'Perfect competition: shut down', 'pc-supply': "Firm's supply curve", 'pc-lr': 'Perfect competition: long run', lratc: 'Long-run average total cost (economies of scale)', pes: 'Elasticity of supply: short run vs long run',
    monopoly: 'Monopoly', 'natural-monopoly': 'Natural monopoly and regulation', 'monop-comp-sr': 'Monopolistic competition: short run', 'monop-comp-lr': 'Monopolistic competition: long run', 'price-disc': 'Perfect price discrimination',
    'labor-pc': 'Competitive labor market', 'labor-shift': 'Labor demand and supply shifts', monopsony: 'Monopsony', 'min-wage': 'Minimum wage', 'ext-neg': 'Negative externality', 'ext-pos': 'Positive externality', lorenz: 'Lorenz curve'
  };
  MI.graphUnit = { ppc: 1, 'ppc-line': 1, 'ppc-out': 1, 'ppc-onegood': 1, sd: 2, 'sd-d-up': 2, 'sd-d-down': 2, 'sd-s-up': 2, 'sd-s-down': 2, 'sd-surplus-areas': 2, 'sd-ceiling': 2, 'sd-floor': 2, 'sd-tax': 2, 'sd-world': 2, 'sd-tariff': 2, 'sd-export': 2, elasticity: 2, 'elasticity-extremes': 2, pes: 2,
    'labor-shift': 5, 'tp-mp': 3, costs: 3, 'pc-profit': 3, 'pc-loss': 3, 'pc-shutdown': 3, 'pc-supply': 3, 'pc-lr': 3, lratc: 3, monopoly: 4, 'natural-monopoly': 4, 'monop-comp-sr': 4, 'monop-comp-lr': 4, 'price-disc': 4, 'labor-pc': 5, monopsony: 5, 'min-wage': 5, 'ext-neg': 6, 'ext-pos': 6, lorenz: 6 };
})();

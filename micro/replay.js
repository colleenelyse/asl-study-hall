/* AP Micro: mistake replays (2026-12-12, Colleen via the Algebra 2 session: on every study site, after a wrong answer show the
   student's OWN pick next to the right one, with the exact spot where they split).
   MI.replay(it, j) → html or ''   it = a Number crunch question (it.ws holds its numbers), j = which wrong choice (0, 1, or 2, in the
   order the generator lists them). Each kind knows what each wrong choice really computes, so the card shows:
     ✗ Your answer: the math your number actually comes from      ✓ The right answer: the math it should be
   and, for area questions, a picture: your area as a pink dashed outline next to the right area in green.
   Uses the shared kit look (kit/mistake.js, KMIST.css). Nothing is saved or sent. Reduced motion: everything shows at once. */
(function () {
  if (!window.MI) return;
  var C = MI.C || {}, PINK = '#ff7b8f', GREEN = '#6fdc8c', WARN = '#f5c537', WHITE = '#ffffff';
  function r2(v) { return Math.round(v * 100) / 100; }
  function money(n) { var neg = n < 0; n = Math.abs(n); var s = '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, ''); s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return neg ? '−' + s : s; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var ICSS = '.kmx svg{display:block;width:100%;max-width:460px;height:auto;margin:8px auto 2px}' +
    '.kmx .rpl-you{fill:rgba(255,123,143,.18);stroke:' + PINK + ';stroke-width:2.5;stroke-dasharray:7 5}.kmx .rpl-ok{fill:rgba(111,220,140,.35);stroke:' + GREEN + ';stroke-width:2}' +
    '.kmx .rpl-a{opacity:0;animation:kmxin .6s ease-out forwards}' +
    '@media (prefers-reduced-motion:reduce){.kmx .rpl-a{animation:none;opacity:1}}';
  function css() { if (window.KMIST) KMIST.css(); if (document.getElementById('rplcss')) return; var s = document.createElement('style'); s.id = 'rplcss'; s.textContent = ICSS; document.head.appendChild(s); }

  /* a polygon in the plot: who = 'you' (pink dashed) or 'ok' (green); delay in seconds */
  function poly(p, pts, who, d) { p.raw('<polygon class="rpl-' + who + ' rpl-a" style="animation-delay:' + d + 's" points="' + pts.map(function (q) { return p.X(q[0]).toFixed(1) + ',' + p.Y(q[1]).toFixed(1); }).join(' ') + '"/>'); }
  function box(x1, y1, x2, y2) { return [[x1, y1], [x2, y1], [x2, y2], [x1, y2]]; }
  function pic(title, yl, xl, draw) {
    var p = MI.Plot({ w: 460, h: 280 });
    p.axes(yl, xl); draw(p);
    return MI.svg(p.html(), p.W, p.H, title) + '<div class="kmx-key"><span><i style="background:rgba(255,123,143,.35);border:2px dashed ' + PINK + '"></i>Your answer</span><span><i style="background:rgba(111,220,140,.55);border:2px solid ' + GREEN + '"></i>Right answer</span></div>';
  }
  /* the fixed tax shape used by the worked solution (not to scale) */
  var TX = { qe: 6.4, qt: 4.2, sl: 0.75, P0: 4.6 }; TX.gap = 2 * TX.sl * (TX.qe - TX.qt); TX.Pb = TX.P0 + TX.gap / 2; TX.Ps = TX.P0 - TX.gap / 2;
  function taxLines(p) {
    p.line(0, TX.P0 + TX.sl * TX.qe, 9.4, TX.P0 + TX.sl * TX.qe - TX.sl * 9.4, C.d, 'D', { w: 2.4, lx: 4, ly: 4 });
    var y0 = TX.P0 - TX.sl * TX.qe; p.line(-y0 / TX.sl, 0, 9.4, y0 + TX.sl * 9.4, C.s, 'S', { w: 2.4, lx: 4, ly: 4 });
    var y1 = y0 + TX.gap, x1 = Math.max(0, -y1 / TX.sl), x2 = Math.min(9.4, (9.6 - y1) / TX.sl); p.line(x1, y1 + TX.sl * x1, x2, y1 + TX.sl * x2, C.mc, 'S + tax', { w: 2.4, dash: true, lx: -64, ly: 14 });
  }

  /* what each wrong choice computes. Each returns { you: [math, value], right: [math, value], tip, draw? } */
  var K = {
    ppc: function (w, j) {
      var g = w.y1 - w.y2;
      return { right: [g + ' robots given up ÷ ' + w.dx + ' pizzas gained', w.per + ' robots'],
        you: [[w.dx + ' pizzas ÷ ' + g + ' robots (upside down)', r2(1 / w.per) + ' robots'], ['all ' + g + ' robots, for all ' + w.dx + ' pizzas (not one)', g + ' robots'], ['the ' + w.dx + ' pizzas you GAIN', w.dx + ' pizzas']][j],
        tip: ['Put what you give up on top.', 'Divide by the pizzas gained to get the cost of ONE.', 'Opportunity cost is what you give up: robots.'][j] };
    },
    perdollar: function (w, j) {
      var L = w.la || 'Tacos', R = w.lb || 'Smoothies', per = L + ' ' + w.ma + ' ÷ $' + w.pa + ' = ' + w.ra + ', ' + R.toLowerCase() + ' ' + w.mb + ' ÷ $' + w.pb + ' = ' + w.rb;
      return { right: ['per dollar: ' + per, w.best],
        you: [['the one with LESS per dollar (' + Math.min(w.ra, w.rb) + ' vs ' + Math.max(w.ra, w.rb) + ')', ''], ['the bigger number alone: ' + Math.max(w.ma, w.mb) + ' > ' + Math.min(w.ma, w.mb) + ', ignoring the price', ''], ['“no difference”, but ' + w.ra + ' ≠ ' + w.rb + ' per dollar', '']][j],
        tip: 'Divide by the price before you compare.' };
    },
    elas: function (w, j) {
      var aQ = (w.q1 + w.q2) / 2, aP = (w.p1 + w.p2) / 2, pq = r2(Math.abs(w.q2 - w.q1) / aQ * 100), pp = r2((w.p2 - w.p1) / aP * 100);
      var sq = r2(Math.abs(w.q2 - w.q1) / w.q1 * 100), sp = r2((w.p2 - w.p1) / w.p1 * 100);
      return { right: [pq + '% (change ÷ midpoint ' + aQ + ') ÷ ' + pp + '% (change ÷ midpoint ' + aP + ')', String(r2(w.e))],
        you: [[pp + '% ÷ ' + pq + '%: price on top (upside down)', String(r2(1 / w.e))], [sq + '% ÷ ' + sp + '%: divided by the STARTING values, not the midpoints', String(r2(sq / sp))], [Math.abs(w.q2 - w.q1) + ' units ÷ $' + (w.p2 - w.p1) + ': raw changes, not percents', String(r2(Math.abs(w.q2 - w.q1) / (w.p2 - w.p1)))]][j],
        tip: ['Quantity goes on top.', 'The midpoint method divides by the AVERAGE of the two values.', 'Elasticity compares percent changes.'][j] };
    },
    surplus: function (w, j) {
      var h = w.cs ? w.a - w.Pe : w.Pe - w.b, v = w.Qe * h / 2, oh = w.cs ? w.Pe - w.b : w.a - w.Pe, nm = w.cs ? 'consumer' : 'producer', on = w.cs ? 'producer' : 'consumer';
      var XM = w.Qe * 2, YM = w.a * 1.15, sx = 10 / XM, sy = 10 / YM, top = w.cs ? w.a : w.b, ot = w.cs ? w.b : w.a;
      return { right: ['½ × ' + w.Qe + ' × ($' + (w.cs ? w.a + ' − $' + w.Pe : w.Pe + ' − $' + w.b) + '), the ' + nm + ' triangle', money(v)],
        you: [[w.Qe + ' × $' + h + ' with no ½: a rectangle, twice the triangle', money(v * 2)], ['½ × ' + w.Qe + ' × $' + oh + ': the ' + on + ' surplus triangle', money(w.Qe * oh / 2)], ['½ × ' + w.Qe + ' × $' + w.Pe + ': used the price as the height', money(w.Pe * w.Qe / 2)]][j],
        tip: ['Surplus is a triangle: ½ × base × height.', 'Consumer surplus is above the price; producer surplus is below it.', 'The height is the gap between the price and where the curve starts.'][j],
        draw: function (p) {
          var e = [w.Qe * sx, w.Pe * sy];
          p.line(0, w.a * sy, 10, (w.a - (w.a - w.Pe) / w.Qe * XM) * sy, C.d, 'D', { w: 2.4, lx: 4, ly: 4 });
          var qs = Math.min(XM * 0.95, (YM * 0.95 - w.b) / ((w.Pe - w.b) / w.Qe)); p.line(0, w.b * sy, qs * sx, (w.b + (w.Pe - w.b) / w.Qe * qs) * sy, C.s, 'S', { w: 2.4, lx: 4, ly: 4 });
          poly(p, [[0, top * sy], e, [0, w.Pe * sy]], 'ok', 0.3);
          var you = j === 0 ? box(0, w.Pe * sy, e[0], top * sy) : j === 1 ? [[0, ot * sy], e, [0, w.Pe * sy]] : [[0, w.Pe * sy], e, [0, 0]];
          poly(p, you, 'you', 0.9);
        } };
    },
    tax: function (w, j) {
      var rev = w.t * w.Qt, dwl = w.t * (w.Qe - w.Qt) / 2, lost = w.Qe - w.Qt;
      var o = w.rev ? { right: ['$' + w.t + ' tax × ' + w.Qt + ' units that still sell', money(rev)],
        you: [['$' + w.t + ' × ' + w.Qe + ': the OLD quantity', money(w.t * w.Qe)], ['½ × $' + w.t + ' × ' + lost + ': that is the deadweight loss', money(dwl)], ['$' + w.t + ' × ' + lost + ': the units that STOPPED selling', money(w.t * lost)]][j],
        tip: ['The tax is paid only on the ' + w.Qt + ' units that still sell.', 'Revenue is the rectangle; DWL is the triangle next to it.', 'No tax is collected on units nobody buys.'][j] }
        : { right: ['½ × $' + w.t + ' × ' + lost + ' lost units: the triangle', money(dwl)],
        you: [['$' + w.t + ' × ' + lost + ' with no ½: a rectangle', money(w.t * lost)], ['$' + w.t + ' × ' + w.Qt + ': that is the tax revenue', money(rev)], ['½ × $' + w.t + ' × ' + w.Qe + ': used the OLD quantity as the base', money(w.t * w.Qe / 2)]][j],
        tip: ['The DWL is a triangle: don’t forget the ½.', 'Revenue is the rectangle; DWL is the triangle beside it.', 'The base is only the LOST units (' + lost + ').'][j] };
      o.draw = function (p) {
        taxLines(p);
        var R = box(0, TX.Ps, TX.qt, TX.Pb), D = [[TX.qt, TX.Pb], [TX.qt, TX.Ps], [TX.qe, TX.P0]];
        poly(p, w.rev ? R : D, 'ok', 0.3);
        var you = w.rev ? [box(0, TX.Ps, TX.qe, TX.Pb), D, box(TX.qt, TX.Ps, TX.qe, TX.Pb)][j] : [box(TX.qt, TX.Ps, TX.qe, TX.Pb), R, [[0, TX.Pb], [0, TX.Ps], [TX.qe, TX.P0]]][j];
        poly(p, you, 'you', 0.9);
        p.vguide(TX.qt, TX.Ps, String(w.Qt)); p.vguide(TX.qe, TX.P0, String(w.Qe));
      };
      return o;
    },
    shortage: function (w, j) {
      var c = w.prices[w.ci], qd = w.qd[w.ci], qs = w.qs[w.ci];
      return { right: ['at $' + c + ': buyers want ' + qd + ', sellers offer ' + qs + '; ' + qd + ' − ' + qs, 'A shortage of ' + (qd - qs)],
        you: [['“surplus”, but buyers want MORE than sellers offer (' + qd + ' > ' + qs + ')', ''], ['“not binding”, but $' + c + ' is below the equilibrium price of $' + w.prices[w.eq], ''], ['only Qd (' + qd + '), not the gap Qd − Qs', '']][j],
        tip: 'A ceiling below equilibrium makes a shortage: Qd − Qs.' };
    },
    incel: function (w, j) {
      var e = r2(w.qc / w.inc);
      return { right: [w.qc + '% ÷ ' + w.inc + '% = ' + e + ', ' + (e > 0 ? 'positive → normal' : 'negative → inferior'), String(e)],
        you: [['the sign flipped: quantity ' + (w.qc > 0 ? 'ROSE' : 'FELL') + ' when income rose', String(-e)], [w.inc + '% ÷ ' + w.qc + '%: income on top (upside down)', String(r2(w.inc / w.qc))], ['substitutes and complements come from CROSS-price elasticity', '']][j],
        tip: 'Income elasticity = %ΔQ ÷ %Δincome, and keep the sign.' };
    },
    profit: function (w, j) {
      var pf = (w.P - w.atc) * w.Q, XM = w.Q * 1.5, YM = Math.max(w.P, w.atc) * 1.45, sx = 10 / XM, sy = 10 / YM;
      return { right: ['($' + w.P + ' − $' + w.atc + ') × ' + w.Q, money(pf)],
        you: [['$' + w.P + ' × ' + w.Q + ': total revenue, with no costs taken out', money(w.P * w.Q)], ['the sign flipped: price is ' + (w.P > w.atc ? 'ABOVE' : 'BELOW') + ' ATC', money(-pf)], ['$' + w.P + ' − $' + w.atc + ' for ONE unit only', money(w.P - w.atc)]][j],
        tip: ['Profit = (P − ATC) × Q.', 'P above ATC is a profit; below is a loss.', 'Multiply the per-unit gap by the quantity.'][j],
        draw: j === 1 ? null : function (p) {
          p.line(0, w.P * sy, 9.6, w.P * sy, C.d, 'P $' + w.P, { w: 2.2, lx: -2, ly: -6, anchor: 'end' }); p.dot(w.Q * sx, w.atc * sy, 'ATC $' + w.atc, C.atc, 8, w.P > w.atc ? 16 : -8);
          poly(p, box(0, w.atc * sy, w.Q * sx, w.P * sy), 'ok', 0.3);
          poly(p, j === 0 ? box(0, 0, w.Q * sx, w.P * sy) : box(0, w.atc * sy, Math.max(0.25, sx), w.P * sy), 'you', 0.9);
          p.vguide(w.Q * sx, Math.min(w.P, w.atc) * sy, String(w.Q));
        } };
    },
    mc: function (w, j) {
      return { right: ['$' + w.tc2 + ' − $' + w.tc1 + ': the EXTRA cost of one more', '$' + w.mc],
        you: [['$' + w.tc2 + ' ÷ ' + (w.q + 1) + ': average total cost', money(w.tc2 / (w.q + 1))], ['$' + w.tc2 + ': the whole total cost', '$' + w.tc2], ['$' + w.tc1 + ' ÷ ' + w.q + ': average total cost at ' + w.q, money(w.tc1 / w.q)]][j],
        tip: 'Marginal = the change from one more unit.' };
    },
    fc: function (w, j) {
      var XM = w.Q * 1.5, YM = w.atc * 1.45, sx = 10 / XM, sy = 10 / YM;
      return { right: ['($' + w.atc + ' − $' + w.avc + ') × ' + w.Q + ': AFC times quantity', money(w.afc * w.Q)],
        you: [['$' + w.atc + ' − $' + w.avc + ': fixed cost for ONE unit (AFC)', '$' + w.afc], ['$' + w.atc + ' × ' + w.Q + ': total cost', money(w.atc * w.Q)], ['$' + w.avc + ' × ' + w.Q + ': total variable cost', money(w.avc * w.Q)]][j],
        tip: ['Multiply AFC by the quantity.', 'Fixed cost is only the gap between ATC and AVC.', 'Variable cost is the bottom part; fixed cost is the top part.'][j],
        draw: function (p) {
          p.dot(w.Q * sx, w.atc * sy, 'ATC $' + w.atc, C.atc, 8, -6); p.dot(w.Q * sx, w.avc * sy, 'AVC $' + w.avc, C.avc, 8, 14);
          poly(p, box(0, w.avc * sy, w.Q * sx, w.atc * sy), 'ok', 0.3);
          poly(p, [box(0, w.avc * sy, Math.max(0.25, sx), w.atc * sy), box(0, 0, w.Q * sx, w.atc * sy), box(0, 0, w.Q * sx, w.avc * sy)][j], 'you', 0.9);
          p.vguide(w.Q * sx, w.avc * sy, String(w.Q));
        } };
    },
    econ: function (w, j) {
      var acct = w.rev - w.exp, ec = acct - w.imp;
      return w.econ ? { right: [money(w.rev) + ' − ' + money(w.exp) + ' explicit − ' + money(w.imp) + ' implicit', money(ec)],
        you: [[money(w.rev) + ' − ' + money(w.exp) + ': accounting profit, left out the salary given up', money(acct)], [money(w.rev) + ' − ' + money(w.imp) + ': left out the explicit costs', money(w.rev - w.imp)], [money(w.rev) + ': revenue, with no costs taken out', money(w.rev)]][j],
        tip: 'Economic profit subtracts BOTH kinds of cost.' }
        : { right: [money(w.rev) + ' − ' + money(w.exp) + ' explicit costs only', money(acct)],
        you: [['also subtracted the ' + money(w.imp) + ' salary: that is economic profit', money(ec)], [money(w.rev) + ' − ' + money(w.imp) + ': subtracted the wrong cost', money(w.rev - w.imp)], [money(w.rev) + ': revenue, with no costs taken out', money(w.rev)]][j],
        tip: 'Accounting profit subtracts only the bills paid (explicit costs).' };
    },
    mr: function (w, j) {
      var drop = w.p1 - w.p2, sx = 10 / ((w.q + 1) * 1.45), h1 = 7.6, h2 = 7.6 - Math.max(1.5, Math.min(3, drop / w.p1 * 7.6));
      return { right: ['+$' + w.p2 + ' from the new unit − $' + drop + ' × ' + w.q + ' lost on the old ones', money(w.mr)],
        you: [['the new price only: forgot the price cut on the first ' + w.q, '$' + w.p2], ['$' + w.p2 + ' × ' + (w.q + 1) + ': all of the new total revenue', money(w.p2 * (w.q + 1))], ['the change in PRICE, not in total revenue', '−$' + drop]][j],
        tip: 'MR = the CHANGE in total revenue: what you gain minus what you lose.',
        draw: j === 2 ? null : function (p) {
          p.raw('<g class="rpl-a" style="animation-delay:.1s">'); p.line(0, h1, w.q * sx, h1, C.d, '', { w: 1.6, dash: true }); p.line(0, h2, (w.q + 1) * sx, h2, C.d, '', { w: 1.6, dash: true }); p.raw('</g>');
          poly(p, box(w.q * sx, 0, (w.q + 1) * sx, h2), 'ok', 0.3);
          p.raw('<polygon class="rpl-a" style="animation-delay:.6s" fill="rgba(255,107,107,.35)" points="' + box(0, h2, w.q * sx, h1).map(function (q) { return p.X(q[0]).toFixed(1) + ',' + p.Y(q[1]).toFixed(1); }).join(' ') + '"/>');
          p.text(w.q * sx / 2, (h1 + h2) / 2 - 0.15, '−$' + drop * w.q + ' (count it!)', WHITE, 'middle', 12);
          poly(p, j === 0 ? box(w.q * sx, 0, (w.q + 1) * sx, h2) : box(0, 0, (w.q + 1) * sx, h2), 'you', 0.9);
          p.text((w.q + 0.5) * sx, h2 / 2, '+$' + w.p2, WHITE, 'middle', 12);
        } };
    },
    mrp: function (w, j) {
      var mp = w.tp[w.n] - w.tp[w.n - 1];
      return { right: ['MP ' + mp + ' (' + w.tp[w.n] + ' − ' + w.tp[w.n - 1] + ') × $' + w.P, '$' + mp * w.P],
        you: [['TOTAL output ' + w.tp[w.n] + ' × $' + w.P + ', not the extra output', '$' + w.tp[w.n] * w.P], ['MP ' + mp + ' in units, not multiplied by the price', '$' + mp], ['$' + w.tp[w.n] * w.P + ' ÷ ' + w.n + ': revenue per worker (an average)', money(w.tp[w.n] * w.P / w.n)]][j],
        tip: 'MRP = the extra output of that one worker × the price.' };
    },
    extdwl: function (w, j) {
      var x = w.qm - w.qo;
      return { right: ['½ × $' + w.mec + ' × ' + x + ' extra units: the triangle', money(w.mec * x / 2)],
        you: [['$' + w.mec + ' × ' + x + ' with no ½', money(w.mec * x)], ['$' + w.mec + ' × ' + w.qm + ': the harm of ALL units', money(w.mec * w.qm)], ['½ × $' + w.mec + ' × ' + w.qo + ': used the best amount as the base', money(w.mec * w.qo / 2)]][j],
        tip: 'The DWL covers only the EXTRA units the market makes, as a triangle.' };
    },
    taxtype: function (w, j) {
      var wrongs = ['progressive', 'regressive', 'proportional'].filter(function (k) { return k !== w.kind; }).concat(['a lump-sum tax']);
      return { right: ['Ana ' + w.r1 + '% of income, Ben ' + w.r2 + '%', w.kind],
        you: [j < 2 ? ['“' + wrongs[j] + '”, but compare PERCENTS: ' + w.r1 + '% vs ' + w.r2 + '%', wrongs[j]] : ['a lump-sum tax is the same DOLLARS for everyone; ' + money(w.t1) + ' ≠ ' + money(w.t2), 'lump-sum']][0],
        tip: 'Judge a tax by the share of income, not the dollars.' };
    }
  };

  MI.replay = function (it, j) {
    if (!it || !it.ws || j < 0 || j > 2) return '';
    var f = K[it.ws.k]; if (!f) return '';
    var r; try { r = f(it.ws, j); } catch (e) { return ''; }
    if (!r || !r.you) return '';
    css();
    var picked = it.ch[j + 1] ? it.ch[j + 1].t : r.you[1], right = it.ch[0].t;
    var row = function (cls, tag, val, math, res, d) { return '<div class="kmx-row ' + cls + '" style="animation-delay:' + d + 's"><b><span class="kmx-tag">' + tag + '</span>' + esc(val) + '</b><span class="kmx-math">' + esc(math) + '</span><span class="kmx-res">' + res + '</span></div>'; };
    var svg = r.draw ? pic('Your answer compared with the right answer', ({ mr: 'Price (not to scale)', fc: 'Cost per unit', profit: 'Price and cost' })[it.ws.k] || 'Price', it.ws.k === 'mr' ? 'Units sold' : it.ws.k === 'tax' ? 'Quantity (not to scale)' : 'Quantity', r.draw) : '';
    return '<div class="kmx" role="region" aria-label="Your answer compared with the right answer"><h4>🔎 Where Your Answer Came From</h4><p class="kmx-sub">' + esc(r.tip) + '</p>' +
      row('no', 'Your answer', picked, r.you[0], '✗', 0.2) + row('ok', 'The right answer', right, r.right[0], '✓', 0.9) + svg + '</div>';
  };
  MI.replay.kinds = K;
  /* curve-shift drills (Shift it, Move the curve, the workout): the student's curves as pink dashes over the right ones in green */
  MI.replayShift = function (it, c) {
    if (!it || it.d == null || it.s == null || !c || !c.t) return '';
    var t = String(c.t), dm = t.match(/Demand (right|left)/), sm = t.match(/Supply (right|left)/);
    if (!dm && !sm && !/Neither|No curve/.test(t)) return '';
    var yd = dm ? (dm[1] === 'right' ? 1 : -1) : 0, ys = sm ? (sm[1] === 'right' ? 1 : -1) : 0, rd = it.d ? (it.d > 0 ? 1 : -1) : 0, rs = it.s ? (it.s > 0 ? 1 : -1) : 0;
    if (yd === rd && ys === rs) return '';
    css();
    var lab = it.u === 5, Dn = lab ? 'Demand for workers' : 'Demand', Sn = lab ? 'Supply of workers' : 'Supply';
    var p = MI.Plot({ w: 460, h: 300 }); p.axes(lab ? 'Wage' : 'Price', lab ? 'Workers' : 'Quantity');
    var D = function (o) { return function (q) { return 10 - (q - o); }; }, S = function (o) { return function (q) { return 1 + 0.8 * (q - o); }; };
    p.fn(D(0), 0, 10, C.ax || '#8a90b8', 'D₁', { w: 1.8, labAt: 1 }); p.fn(S(0), 0, 10, C.ax || '#8a90b8', 'S₁', { w: 1.8 });
    var g = function (cls, d) { p.raw('<g class="rpl-a" style="animation-delay:' + d + 's">'); };
    g('', 0.3); if (rd) p.fn(D(2 * rd), 0, 10, GREEN, 'D ✓', { w: 3.4, labAt: 3, lx: 6 }); if (rs) p.fn(S(2 * rs), 0, 10, GREEN, 'S ✓', { w: 3.4 }); if (!rd && !rs) p.text(5, 9.4, '✓ Neither curve moves', GREEN, 'middle', 13); p.raw('</g>');
    g('', 0.9); if (yd) p.fn(D(2 * yd), 0, 10, PINK, 'D (yours)', { w: 3, dash: true, labAt: 5, lx: 6 }); if (ys) p.fn(S(2 * ys), 0, 10, PINK, 'S (yours)', { w: 3, dash: true }); if (!yd && !ys) p.text(5, 8.7, 'You moved no curve', PINK, 'middle', 13); p.raw('</g>');
    var diff = [];
    function one(n, y, r) {
      if (y === r) return;
      var w = function (v) { return v ? 'shifts ' + (v > 0 ? 'right' : 'left') : 'stays put'; };
      diff.push('<li style="animation-delay:' + (1.2 + diff.length * 0.5) + 's">' + n + ': <span class="y">you said it ' + w(y) + '</span>; <span class="r">it ' + w(r) + '</span>.</li>');
    }
    one(Dn, yd, rd); one(Sn, ys, rs);
    var hint = rs && !rd ? 'This event changes what it costs to make or sell ' + (it.mk || 'the good') + ', so it moves supply.' : rd && !rs ? 'This event changes how much buyers want ' + (it.mk || 'the good') + ' at each price, so it moves demand.' : rd && rs ? 'Two things happen here, so both curves move.' : 'A change in the good’s OWN price is a movement along the curve, not a shift.';
    return '<div class="kmx" role="region" aria-label="Your curves compared with the right curves"><h4>🔎 Your Graph vs. the Right Graph</h4><p class="kmx-sub">' + esc(hint) + '</p>' +
      MI.svg(p.html(), p.W, p.H, 'Your curves (pink dashes) and the right curves (green)') +
      '<div class="kmx-key"><span><i style="background:' + PINK + '"></i>Your curves (dashed)</span><span><i style="background:' + GREEN + '"></i>Right curves</span><span><i style="background:#8a90b8"></i>Where they started</span></div>' +
      '<ul class="kmx-diff">' + diff.join('') + '</ul></div>';
  };   /* for the number check script */
})();

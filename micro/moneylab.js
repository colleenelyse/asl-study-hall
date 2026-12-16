/* AP Micro lab: Where Did the Money Go? (2026-12-16). Loads after labs.js.
   A tax, a price ceiling, a price floor, or a tariff. 1) Read the prices and quantity off the graph. 2) Each piece of surplus lights up: who has it now, or is it lost?
   3) Before and after bars: what moved to someone else (a transfer) and what disappeared (deadweight loss). Demand P = A − Q, supply P = B + Q, so every area is exact. */
(function () {
  var MI = window.MI;
  var WHO = { c: ['Consumers', '#4ab0f5', 'CS'], p: ['Producers', '#3ecf8e', 'PS'], g: ['Government', '#f5c537', 'Gov'], x: ['Nobody: it’s lost', '#f2668b', 'Lost'] };
  var KINDS = { tax: '🧾 Per-unit tax', ceiling: '⬇️ Price ceiling', floor: '⬆️ Price floor', tariff: '🚢 Tariff' };
  var GOODS = { tax: ['movie tickets', 'phone cases', 'sneakers'], ceiling: ['apartments', 'concert tickets', 'bike rentals'], floor: ['strawberries', 'milk', 'haircuts'], tariff: ['backpacks', 'bicycles', 'headphones'] };
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function n2(x) { return String(Math.round(x * 100) / 100); }
  function area(pts) { var s = 0; pts.forEach(function (a, i) { var b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; }); return Math.abs(s) / 2; }

  /* Everything about one market. Each piece: pts, was (who had it), now (who has it), f (how to find its size), why, and hint for picking "lost" or "someone" by mistake. */
  function make(kind, o) {
    o = o || {};
    var B = o.B || pick([2, 4]), Qe = o.Qe || pick(kind === 'tariff' ? [14, 16] : [12, 14, 16]), k = o.k || (Qe === 12 ? 4 : pick([4, 6])), A = B + 2 * Qe, Pe = B + Qe, good = o.good || pick(GOODS[kind]);
    var m = { kind: kind, A: A, B: B, Qe: Qe, Pe: Pe, good: good, k: k }, R = [], Q = Qe - k;
    function tri(b, h) { return '½ × ' + b + ' × ' + h + ' = $' + n2(b * h / 2); }
    function rect(w, h) { return w + ' × ' + h + ' = $' + n2(w * h); }
    function trap(w, a, b) { return '½ × (' + a + ' + ' + b + ') × ' + w + ' = $' + n2((a + b) / 2 * w); }
    var sold = 'These units (up to ' + Q + ') still get sold, so this piece still belongs to someone.', gone = 'These are the units between ' + Q + ' and ' + Qe + '. They don’t get sold anymore, so nobody gains anything from them.';
    if (kind === 'tax') {
      var t = 2 * k, Pb = Pe + k, Ps = Pe - k;
      m.story = 'The government puts a $' + t + ' tax on each unit of ' + good + '.'; m.ps = [Pb, Pe, Ps]; m.qs = [Q, Qe]; m.q1 = Q;
      m.ask = [['What price do buyers pay now?', Pb, [Pb, Pe, Ps], 'With the tax, quantity is ' + Q + '. Go up from ' + Q + ' to the demand curve: $' + Pb + '.'], ['What price do sellers get to keep?', Ps, [Pb, Pe, Ps], 'Go up from ' + Q + ' to the supply curve: $' + Ps + '. The $' + t + ' gap between the two prices is the tax.'], ['How many are sold now?', Q, [Q, Qe], 'The tax fits between demand and supply at ' + Q + ' units. ' + Qe + ' was the quantity before the tax.']];
      R = [[[[0, A], [0, Pb], [Q, Pb]], 'c', 'c', tri(Q, A - Pb), 'It is below demand and above the $' + Pb + ' buyers pay, so it is still consumer surplus.', sold],
        [[[0, Pb], [0, Pe], [Q, Pe], [Q, Pb]], 'c', 'g', rect(Q, k), 'Buyers now pay $' + k + ' more on each of the ' + Q + ' units, and that money goes to the government as tax revenue.', sold],
        [[[Q, Pb], [Q, Pe], [Qe, Pe]], 'c', 'x', tri(k, k), gone, gone],
        [[[0, Pe], [0, Ps], [Q, Ps], [Q, Pe]], 'p', 'g', rect(Q, k), 'Sellers keep $' + k + ' less on each of the ' + Q + ' units, and that money goes to the government as tax revenue.', sold],
        [[[Q, Pe], [Q, Ps], [Qe, Pe]], 'p', 'x', tri(k, k), gone, gone],
        [[[0, Ps], [0, B], [Q, Ps]], 'p', 'p', tri(Q, Ps - B), 'It is above supply and below the $' + Ps + ' sellers keep, so it is still producer surplus.', sold]];
      m.end = 'The tax revenue is not lost. It moved from buyers and sellers to the government. Only the two triangles past ' + Q + ' units disappeared.';
    } else if (kind === 'ceiling') {
      var Pc = Pe - k;
      m.story = 'The government sets a maximum price of $' + Pc + ' for ' + good + '.'; m.ps = [Pe, Pc]; m.qs = [Q, Qe, Qe + k]; m.q1 = Q; m.line = [Pc, 'Ceiling'];
      m.ask = [['What price do buyers pay now?', Pc, [Pe, Pc], 'The ceiling is below equilibrium, so it binds. The price can’t go above $' + Pc + '.'], ['How many are sold now?', Q, [Q, Qe, Qe + k], 'At $' + Pc + ', sellers only offer ' + Q + '. Buyers want ' + (Qe + k) + ', but they can’t buy what isn’t there.']];
      R = [[[[0, A], [0, Pe], [Q, Pe], [Q, A - Q]], 'c', 'c', trap(Q, A - Pe, A - Q - Pe), 'It is below demand and above the price, and these units still get bought. It stays consumer surplus.', sold],
        [[[Q, A - Q], [Q, Pe], [Qe, Pe]], 'c', 'x', tri(k, k), gone, gone],
        [[[0, Pe], [0, Pc], [Q, Pc], [Q, Pe]], 'p', 'c', rect(Q, k), 'Buyers pay $' + k + ' less on each of the ' + Q + ' units they still get. That savings used to go to sellers.', sold],
        [[[Q, Pe], [Q, Pc], [Qe, Pe]], 'p', 'x', tri(k, k), gone, gone],
        [[[0, Pc], [0, B], [Q, Pc]], 'p', 'p', tri(Q, Pc - B), 'It is above supply and below the $' + Pc + ' price, so it is still producer surplus.', sold]];
      m.end = 'The lower price moved money from sellers to the buyers who still got one. The two triangles disappeared, because ' + k + ' fewer units get sold.'; m.small = 'Like the AP exam, this assumes the units go to the buyers who value them most.';
    } else if (kind === 'floor') {
      var Pf = Pe + k;
      m.story = 'The government sets a minimum price of $' + Pf + ' for ' + good + '.'; m.ps = [Pf, Pe]; m.qs = [Q, Qe, Qe + k]; m.q1 = Q; m.line = [Pf, 'Floor'];
      m.ask = [['What price do buyers pay now?', Pf, [Pf, Pe], 'The floor is above equilibrium, so it binds. The price can’t go below $' + Pf + '.'], ['How many are sold now?', Q, [Q, Qe, Qe + k], 'At $' + Pf + ', buyers only want ' + Q + '. Sellers offer ' + (Qe + k) + ', but nobody has to buy the extra.']];
      R = [[[[0, A], [0, Pf], [Q, Pf]], 'c', 'c', tri(Q, A - Pf), 'It is below demand and above the $' + Pf + ' price, so it is still consumer surplus.', sold],
        [[[0, Pf], [0, Pe], [Q, Pe], [Q, Pf]], 'c', 'p', rect(Q, k), 'Buyers pay $' + k + ' more on each of the ' + Q + ' units, and that money goes to the sellers.', sold],
        [[[Q, Pf], [Q, Pe], [Qe, Pe]], 'c', 'x', tri(k, k), gone, gone],
        [[[Q, Pe], [Q, B + Q], [Qe, Pe]], 'p', 'x', tri(k, k), gone, gone],
        [[[0, Pe], [0, B], [Q, B + Q], [Q, Pe]], 'p', 'p', trap(Q, Pe - B, Pe - B - Q), 'It is above supply and below the price, and these units still get sold. It stays producer surplus.', sold]];
      m.end = 'The higher price moved money from buyers to the sellers who still made a sale. The two triangles disappeared, because ' + k + ' fewer units get sold.'; m.small = 'This assumes the lowest-cost sellers make the sales and the government does not buy the extra.';
    } else {
      var g = o.g || pick([8, 10]), T = 4, Pw = Pe - g, P2 = Pw + T, s1 = Qe - g, s2 = s1 + T, d1 = Qe + g, d2 = d1 - T;
      m.story = 'This country imports ' + good + ' at the world price of $' + Pw + '. Then it adds a $' + T + ' tariff to each import.'; m.ps = [Pe, P2, Pw]; m.qs = [s1, s2, d2, d1]; m.q1 = d2; m.line = [Pw, 'World price']; m.line2 = [P2, 'World price + tariff'];
      m.ask = [['What price do buyers pay now?', P2, [Pe, P2, Pw], 'World price $' + Pw + ' + tariff $' + T + ' = $' + P2 + '.'], ['How many are imported now?', d2 - s2, [d1 - s1, d2 - s2, d2 - s1], 'At $' + P2 + ', buyers want ' + d2 + ' and home sellers make ' + s2 + '. Imports fill the gap: ' + d2 + ' − ' + s2 + ' = ' + (d2 - s2) + '.']];
      R = [[[[0, A], [0, P2], [d2, P2]], 'c', 'c', tri(d2, A - P2), 'It is below demand and above the $' + P2 + ' buyers pay, so it is still consumer surplus.', 'Buyers still buy ' + d2 + ' units, so this piece still belongs to someone.'],
        [[[0, P2], [0, Pw], [s1, Pw], [s2, P2]], 'c', 'p', trap(T, s1, s2), 'Buyers pay more for the units made at home, and home sellers get that extra money.', 'Units made at home are still sold here, and someone collects the higher price.'],
        [[[s1, Pw], [s2, Pw], [s2, P2]], 'c', 'x', tri(T, T), 'Home sellers now make ' + T + ' units that the world could make for less. The extra cost of making them is wasted.', 'This is the extra cost of making units ' + s1 + ' to ' + s2 + ' at home instead of importing them. It is spent on making them, so nobody keeps it.'],
        [[[s2, P2], [s2, Pw], [d2, Pw], [d2, P2]], 'c', 'g', rect(d2 - s2, T), 'The $' + T + ' tariff is collected on each of the ' + (d2 - s2) + ' imports: that is government revenue.', 'This piece is imports × tariff. Those units still come in, and someone collects the $' + T + ' on each.'],
        [[[d2, P2], [d2, Pw], [d1, Pw]], 'c', 'x', tri(T, T), 'These are units ' + d2 + ' to ' + d1 + '. Buyers stopped buying them, so nobody gains anything from them.', 'These are units ' + d2 + ' to ' + d1 + '. They aren’t bought anymore, so nobody gains anything from them.'],
        [[[0, Pw], [0, B], [s1, Pw]], 'p', 'p', tri(s1, Pw - B), 'It is above supply and below the old price. Home sellers had it before, and they still do.', 'Home sellers still make these units, so this piece still belongs to someone.']];
      m.end = 'Buyers lose the whole strip between the two prices. Part of it moves to home sellers, part moves to the government, and the two triangles are lost.';
    }
    m.R = R.map(function (r) { return { pts: r[0], was: r[1], now: r[2], f: r[3], why: r[4], hint: r[5], a: area(r[0]) }; });
    function sum(w, key) { return m.R.reduce(function (s, r) { return s + (r[key] === w ? r.a : 0); }, 0); }
    m.before = { c: sum('c', 'was'), p: sum('p', 'was'), g: 0, x: 0 };
    m.after = { c: sum('c', 'now'), p: sum('p', 'now'), g: sum('g', 'now'), x: sum('x', 'now') };
    m.moved = m.R.reduce(function (s, r) { return s + (r.was !== r.now && r.now !== 'x' ? r.a : 0); }, 0);
    return m;
  }

  /* why a wrong pick is wrong */
  function wrong(m, r, w) {
    if (w === 'x') return r.hint;
    if (r.now === 'x') return r.hint;
    if (w === 'g' && (m.kind === 'ceiling' || m.kind === 'floor')) return 'The government sets the price here, but it doesn’t collect any money.';
    if (w === r.was) return WHO[w][0] + ' had this piece before. Now look at the new price: does it still go to them?';
    if (w === 'g') return m.kind === 'tax' ? 'The government only collects the gap between what buyers pay and what sellers keep. This piece is outside that gap.' : 'The government only collects the tariff on imports. This piece is not part of that.';
    return 'Compare this piece to the new price. Consumers get what is below demand and above the price they pay. Producers get what is above supply and below the price they keep.';
  }

  function graph(m, st) {
    var W = 460, H = 350, L = 46, Rr = 16, T = 22, Bt = 42, xm = Math.max(m.Qe * 1.65, m.qs[m.qs.length - 1] * 1.12), ym = m.A + 1;
    function X(q) { return L + q / xm * (W - L - Rr); } function Y(p) { return H - Bt - p / ym * (H - T - Bt); }
    function tx(x, y, s, c, a, z) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" fill="' + c + '" text-anchor="' + (a || 'middle') + '" font-size="' + (z || 13) + '" font-weight="700">' + s + '</text>'; }
    function ln(a, b, c, d, c2, w) { return '<line x1="' + X(a).toFixed(1) + '" y1="' + Y(b).toFixed(1) + '" x2="' + X(c).toFixed(1) + '" y2="' + Y(d).toFixed(1) + '" ' + c2 + ' stroke-width="' + (w || 3) + '"/>'; }
    var s = '<defs><pattern id="mlx" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#f2668b" fill-opacity=".35"/><line x1="0" y1="0" x2="0" y2="8" stroke="#f2668b" stroke-width="3"/></pattern></defs>', lab = '';
    m.R.forEach(function (r, i) {
      var done = i < st.i || st.done, on = st.step === 2 && i === st.i && !st.done; if (!done && !on && st.step < 2) return;
      var P = r.pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ');
      var who = done || (on && st.right) ? r.now : null;
      s += '<polygon points="' + P + '" class="' + (on ? (who ? 'mlin' : 'mlon') : '') + '" fill="' + (who === 'x' ? 'url(#mlx)' : who ? WHO[who][1] : on ? '#fff' : 'none') + '" fill-opacity="' + (who === 'x' ? 1 : who ? .5 : .38) + '" stroke="' + (on ? '#fff' : 'rgba(255,255,255,.25)') + '" stroke-width="' + (on ? 3 : 1) + '"/>';
      if (who) { var cx = 0, cy = 0; r.pts.forEach(function (p) { cx += X(p[0]) / r.pts.length; cy += Y(p[1]) / r.pts.length; }); lab += '<g stroke="#12142a" stroke-width="3" paint-order="stroke">' + tx(cx, cy + 4, WHO[who][2], '#fff', 'middle', 12) + '</g>'; }
    });
    s += '<path d="M' + L + ' ' + T + 'V' + (H - Bt) + 'H' + (W - Rr) + '" fill="none" stroke="#a4aaca" stroke-width="2"/>';
    s += ln(0, m.A, xm, m.A - xm, 'stroke="#4ab0f5"') + ln(0, m.B, xm * .97, m.B + xm * .97, 'stroke="#f5913e"');
    s += tx(X(1.6) + 8, Y(m.A - 1.6), 'D', '#4ab0f5', 'start', 15) + tx(X(xm * .97) - 10, Y(m.B + xm * .97) + 4, 'S', '#f5913e', 'end', 15);
    var dash = 'stroke="#a4aaca" stroke-dasharray="4 4"';
    m.ps.forEach(function (p) { var q = m.kind === 'tariff' ? (p === m.Pe ? m.Qe : 0) : p === m.Pe ? m.Qe : m.q1; if (q) s += ln(0, p, q, p, dash, 1.3); s += tx(L - 5, Y(p) + 4, '$' + p, '#eef0fa', 'end'); });
    m.qs.forEach(function (q) { var top = m.kind === 'tariff' ? (q === m.qs[0] || q === m.qs[3] ? m.ps[2] : m.ps[1]) : q === m.q1 ? (m.kind === 'ceiling' ? m.A - q : m.ps[0]) : q === m.Qe ? m.Pe : m.line[0]; s += ln(q, 0, q, top, dash, 1.3) + tx(X(q), H - Bt + 17, q, '#eef0fa'); });
    [m.line, m.line2].forEach(function (l) { if (l) { s += ln(0, l[0], xm, l[0], 'stroke="#c9a6ff"', 2.5) + '<g stroke="#12142a" stroke-width="4" paint-order="stroke">' + tx(W - Rr - 2, Y(l[0]) + (l === m.line2 || m.kind === 'floor' ? -6 : 15), l[1], '#d9c2ff', 'end', 12) + '</g>'; } });
    s += lab + tx(L - 40, 14, 'Price', '#a4aaca', 'start') + tx(W - Rr, H - 5, 'Quantity', '#a4aaca', 'end');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Supply and demand for ' + m.good + '. ' + m.story + ' Prices marked: $' + m.ps.join(', $') + '. Quantities marked: ' + m.qs.join(', ') + '." style="width:100%;height:auto;display:block">' + s + '</svg>';
  }

  function bars(m) {
    var tot = m.before.c + m.before.p;
    function row(name, o) { return '<div class="mlr"><b>' + name + '</b><div class="mlbar">' + ['c', 'p', 'g', 'x'].filter(function (k) { return o[k]; }).map(function (k) { return '<span class="mls ml-' + k + '" style="width:' + (o[k] / tot * 100) + '%"></span>'; }).join('') + '</div></div>'; }
    function line(k) { var d = m.after[k] - m.before[k]; return '<tr><th><i class="mlk ml-' + k + '"></i>' + (k === 'x' ? 'Lost (DWL)' : WHO[k][0]) + '</th><td>$' + n2(m.before[k]) + '</td><td>$' + n2(m.after[k]) + '</td><td>' + (d > 0 ? '+' : d < 0 ? '−' : '') + '$' + n2(Math.abs(d)) + '</td></tr>'; }
    return row('Before', m.before) + row('After', m.after) + '<table class="dt mlt"><tr><th>Who</th><th>Before</th><th>After</th><th>Change</th></tr>' + ['c', 'p', 'g', 'x'].filter(function (k) { return m.before[k] || m.after[k]; }).map(line).join('') + '</table>';
  }

  MI.labs.money = { name: 'Where did the money go?', unit: 2, icon: '💸', blurb: 'A tax, a ceiling, a floor, or a tariff: sort each piece into who has it now, or lost.',
    make: make, wrong: wrong,
    render: function (el) {
      var say = MI.ui.sayBtn, les = el.closest('.lesson'), num = les && les.querySelector('.lnum') ? les.querySelector('.lnum').textContent.trim() : '', kind = num === '2.9' ? 'tariff' : 'tax', m, st;
      function fresh(k) { kind = k; m = make(k); st = { step: 1, ask: 0, i: 0, miss: 0, first: 0 }; shell(); }
      function shell() {
        el.innerHTML = '<div class="chips" role="group" aria-label="Pick a policy">' + Object.keys(KINDS).map(function (k) { return '<button class="chipbtn' + (k === kind ? ' on' : '') + '" type="button" data-k="' + k + '" aria-pressed="' + (k === kind) + '">' + KINDS[k] + '</button>'; }).join('') + '</div>' +
          '<p><b>' + m.story + '</b> ' + say(m.story) + '</p><div class="labgrid"><div class="gwrap mlg"></div><div class="mlp"></div></div>';
        el.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { fresh(b.dataset.k); var n = el.querySelector('[data-k="' + kind + '"]'); if (n) n.focus({ preventScroll: true }); }; });
        draw(); panel();
      }
      function draw() { el.querySelector('.mlg').innerHTML = graph(m, st); }
      function fb(ok, h) { return '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ ' : '❌ ') + h + ' ' + say(h) + '</div>'; }
      function next(box, label, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn primary'; b.textContent = label; b.onclick = fn; box.appendChild(b); b.focus({ preventScroll: true }); }
      function choose(p, head, q, opts, test, after) {
        p.innerHTML = '<div class="small">' + head + '</div><h3 style="margin:4px 0 10px">' + q + ' ' + say(q) + '</h3><div class="mlo">' + opts.map(function (o, i) { return '<button class="btn" type="button" data-i="' + i + '">' + o[1] + '</button>'; }).join('') + '</div><div class="mlf" role="status"></div>';
        var miss = 0, f = p.querySelector('.mlf');
        p.querySelectorAll('[data-i]').forEach(function (b) {
          b.onclick = function () {
            var v = opts[+b.dataset.i][0], r = test(v);
            if (!r.ok) { miss++; b.disabled = true; f.innerHTML = fb(false, r.h + ' Try again.'); return; }
            p.querySelectorAll('[data-i]').forEach(function (x) { x.disabled = true; }); b.classList.add('mlright');
            if (!miss) st.first++; st.miss += miss ? 1 : 0; MI.ui.tally('lab-money', !miss);
            f.innerHTML = fb(true, r.h); after(f);
          };
        });
      }
      function panel() {
        var p = el.querySelector('.mlp');
        if (st.step === 1) {
          var a = m.ask[st.ask], imp = /import/.test(a[0]), mny = /price/.test(a[0]);
          choose(p, 'Step 1 of 3: read the graph', a[0], a[2].map(function (v) { return [v, (mny ? '$' : '') + v]; }), function (v) {
            return v === a[1] ? { ok: true, h: a[3] } : { ok: false, h: imp ? 'Imports are the gap between what buyers want and what home sellers make at the NEW price.' : mny ? (v === m.Pe ? '$' + v + ' is the price where supply and demand cross. That isn’t the price here.' : '$' + v + ' is a real price on this graph, but not this one. Check which side of the market the question asks about, or which line is the new price.') : (v === m.Qe ? v + ' is the equilibrium quantity, from before the change.' : v + ' is how many one side wants, but the other side won’t go along. The smaller amount is what gets sold.') };
          }, function (f) { next(f, 'Next →', function () { st.ask++; if (st.ask >= m.ask.length) { st.step = 2; draw(); } panel(); }); });
        } else if (st.step === 2) {
          var r = m.R[st.i];
          choose(p, 'Step 2 of 3: piece ' + (st.i + 1) + ' of ' + m.R.length + ' (glowing white)', WHO[r.was][0] + ' had this piece before. Who has it now?', ['c', 'p', 'g', 'x'].map(function (k) { return [k, '<i class="mlk ml-' + k + '"></i>' + WHO[k][0]]; }), function (v) {
            return v === r.now ? { ok: true, h: '<b>' + (r.now === 'x' ? 'Lost.' : r.now === r.was ? 'Stays with ' + WHO[r.now][0].toLowerCase() + '.' : 'Moved to ' + (r.now === 'g' ? 'the government' : WHO[r.now][0].toLowerCase()) + '.') + '</b> ' + r.why + ' Its size: ' + r.f + '.' } : { ok: false, h: wrong(m, r, v) };
          }, function (f) { st.right = 1; draw(); next(f, st.i + 1 < m.R.length ? 'Next piece →' : 'See before and after →', function () { st.right = 0; st.i++; if (st.i >= m.R.length) { st.step = 3; st.done = 1; } draw(); panel(); }); });
        } else {
          var L = m.after.x, opts = MI.ui.shuffle([L, m.moved, L + m.moved]);
          choose(p, 'Step 3 of 3: moved or lost?', 'How big is the deadweight loss?', opts.map(function (v) { return [v, '$' + n2(v)]; }), function (v) {
            return v === L ? { ok: true, h: 'Add the two lost pieces: ' + m.R.filter(function (r) { return r.now === 'x'; }).map(function (r) { return '$' + n2(r.a); }).join(' + ') + ' = $' + n2(L) + '.' } : { ok: false, h: v === m.moved ? '$' + n2(v) + ' moved to someone else. That is a transfer, not a loss.' : '$' + n2(v) + ' counts the money that moved, too. Only count the pieces nobody has.' };
          }, function (f) {
            f.insertAdjacentHTML('beforeend', bars(m) + '<p><b>Moved to someone else: $' + n2(m.moved) + '.</b> <b>Lost: $' + n2(m.after.x) + '.</b> ' + m.end + ' ' + say('Moved to someone else: $' + n2(m.moved) + '. Lost: $' + n2(m.after.x) + '. ' + m.end) + '</p>' + (m.small ? '<p class="small">' + m.small + '</p>' : '') +
              '<p class="small">First-try answers: ' + st.first + ' of ' + (m.ask.length + m.R.length + 1) + '</p><div class="actions mla"></div>');
            var ks = Object.keys(KINDS), nk = ks[(ks.indexOf(kind) + 1) % 4], box = f.querySelector('.mla');
            next(box, 'Next: ' + KINDS[nk].replace(/^\S+ /, ''), function () { fresh(nk); });
            var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = '🔁 Same policy, new numbers'; b.onclick = function () { fresh(kind); }; box.appendChild(b);
          });
        }
      }
      fresh(kind);
    } };
  MI.labOrder.splice(MI.labOrder.indexOf('controls') + 1, 0, 'money');
})();

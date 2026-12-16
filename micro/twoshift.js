/* AP Micro lab: Two shifts at once (2026-12-16). Loads after moneylab.js (uses its .mlo/.mlf/.mlp styles).
   1) Two things happen: predict price and quantity (up, down, or can't tell). 2) Prove it: change the SIZE of each shift until the unknown one has gone up AND down;
   every try leaves a dot. 3) Why can't you tell? Opposite forces, missing information, or you can tell. Demand P = 20 + d − Q, supply P = 4 − s + Q. */
(function () {
  var MI = window.MI, Q0 = 8, P0 = 12;
  /* [good, demand event, d sign, supply event, s sign, why demand, why supply] */
  var S = [
    ['Coffee', 'A study says coffee is good for you.', 1, 'Perfect weather brings a huge harvest.', 1, 'More people want coffee at every price.', 'Growers can sell more at every price.'],
    ['E-bikes', 'Gas prices jump, so more people want to ride.', 1, 'A new factory method makes e-bikes cheaper to build.', 1, 'Riding replaces driving, so demand rises.', 'Lower costs let sellers offer more at every price.'],
    ['Cookies', 'The school’s student count doubles.', 1, 'Five more bake sales open.', 1, 'More buyers means more demand.', 'More sellers means more supply.'],
    ['Orange juice', 'Flu season makes everyone want juice.', 1, 'A freeze ruins many of the oranges.', -1, 'More people want juice at every price.', 'Fewer oranges means less juice for sale at every price.'],
    ['Eggs', 'A baking show gets everyone making cakes.', 1, 'Chicken feed gets much more expensive.', -1, 'More bakers want eggs at every price.', 'Feed is an input, so higher costs cut supply.'],
    ['Hotel rooms', 'A big soccer tournament comes to town.', 1, 'A storm closes several hotels.', -1, 'More visitors want rooms.', 'Fewer hotels means fewer rooms at every price.'],
    ['Flip phones', 'Smartphones, a substitute, get cheaper.', -1, 'Better machines cut the cost of making flip phones.', 1, 'Buyers switch to the cheaper substitute, so demand falls.', 'Lower costs raise supply.'],
    ['Umbrellas', 'Forecasters promise a very dry year.', -1, 'Ten new companies start making umbrellas.', 1, 'Fewer people want umbrellas.', 'More sellers means more supply.'],
    ['Strawberries', 'Whipped cream, a complement, gets expensive.', -1, 'Farmers pick a record crop.', 1, 'People have fewer strawberries with cream, so demand falls.', 'A bigger crop raises supply.'],
    ['Movie tickets', 'Streaming, a substitute, gets cheaper.', -1, 'Rent for theaters goes way up, and some close.', -1, 'More people stay home and stream.', 'Fewer theaters means fewer seats at every price.'],
    ['Beef', 'A health report tells people to eat less beef.', -1, 'A drought makes it costly to raise cattle.', -1, 'Fewer people want beef at every price.', 'Higher costs cut supply.'],
    ['Winter coats', 'A warm winter is on the way.', -1, 'The price of wool, an input, doubles.', -1, 'Fewer people want heavy coats.', 'Wool is an input, so higher costs cut supply.']
  ];
  var WHY = { force: 'Can’t tell: opposite forces', info: 'Can’t tell: a fact is missing', know: 'You can tell' };
  var BANK = [
    ['Incomes rise. What happens to the demand for bus rides?', 'info', 'You need to know if bus rides are a normal good (demand rises) or an inferior good (demand falls).'],
    ['The price of tea changes. What happens to the demand for coffee?', 'info', 'You need to know if the price of tea went up or down.'],
    ['A store raises the price of its hats by 10%. What happens to total revenue?', 'info', 'You need to know how elastic demand is. Revenue falls if demand is elastic and rises if it is inelastic.'],
    ['Sellers of pens get a $2 tax per pack. How much of it do buyers end up paying?', 'info', 'You need to know how elastic supply and demand are. The less flexible side pays more.'],
    ['All you know is that the price of wheat rose. Did demand for wheat go up?', 'info', 'A price can rise because demand rose OR because supply fell. You need one more fact, like what happened to quantity.'],
    ['Demand for tents rises and supply rises. What happens to the price?', 'force', 'More demand pushes the price up and more supply pushes it down. It depends on which shift is bigger.'],
    ['Demand for radios falls and supply rises. What happens to the quantity?', 'force', 'Less demand pushes quantity down and more supply pushes it up. It depends on which shift is bigger.'],
    ['Demand for candles rises and supply falls. What happens to the quantity?', 'force', 'More demand pushes quantity up and less supply pushes it down. It depends on which shift is bigger.'],
    ['Demand for skis falls and supply falls. What happens to the price?', 'force', 'Less demand pushes the price down and less supply pushes it up. It depends on which shift is bigger.'],
    ['Demand for tents rises and supply rises. What happens to the quantity?', 'know', 'Both shifts push quantity up, so it rises no matter which shift is bigger.'],
    ['Demand for radios falls and supply rises. What happens to the price?', 'know', 'Both shifts push the price down, so it falls no matter which shift is bigger.'],
    ['A price floor is set above equilibrium. What happens to the quantity sold?', 'know', 'Buyers want less at the higher price, so quantity sold falls.'],
    ['Demand for skis falls and supply falls. What happens to the quantity?', 'know', 'Both shifts push quantity down, so it falls no matter which shift is bigger.']
  ];
  function usd(n) { return '$' + (n % 1 ? n.toFixed(2) : n); }
  function eq(d, s) { return { p: (24 + d - s) / 2, q: (16 + d + s) / 2 }; }
  function truth(ds, ss) { return { p: ds === ss ? 'x' : ds > 0 ? 'u' : 'd', q: ds !== ss ? 'x' : ds > 0 ? 'u' : 'd' }; }
  function arrow(n) { return n > 0 ? '<b>up</b>' : '<b>down</b>'; }

  function graph(d, s, dots, unk) {
    var W = 460, H = 350, L = 44, T = 22, B = 42, R = 14, xm = 17, ym = 22;
    function X(q) { return +(L + q / xm * (W - L - R)).toFixed(1); } function Y(p) { return +(H - B - p / ym * (H - T - B)).toFixed(1); }
    function tx(x, y, t, c, a, z) { return '<text x="' + x + '" y="' + y + '" fill="' + c + '" text-anchor="' + (a || 'middle') + '" font-size="' + (z || 13) + '" font-weight="700" stroke="#12142a" stroke-width="3" paint-order="stroke">' + t + '</text>'; }
    function seg(a, k, c, w, op, name, dy) {   /* P = a + kQ, cut to the box */
      var q1 = 0, q2 = xm; if (k < 0) { q1 = Math.max(0, a - ym); q2 = Math.min(xm, a); } else { q1 = Math.max(0, -a); q2 = Math.min(xm, ym - a); }
      return '<line x1="' + X(q1) + '" y1="' + Y(a + k * q1) + '" x2="' + X(q2) + '" y2="' + Y(a + k * q2) + '" stroke="' + c + '" stroke-width="' + w + '" opacity="' + op + '"' + (op < 1 ? ' stroke-dasharray="7 5"' : '') + '/>' + (name ? tx(X(q2) - (k < 0 ? 6 : 14), Y(a + k * q2) + dy, name, c, k < 0 ? 'end' : 'end', 15) : '');
    }
    var e = eq(d, s), o = '';
    if (unk === 'p') o += '<rect x="' + L + '" y="' + T + '" width="' + (W - L - R) + '" height="' + (Y(P0) - T) + '" fill="#f5c537" opacity=".1"/><rect x="' + L + '" y="' + Y(P0) + '" width="' + (W - L - R) + '" height="' + (H - B - Y(P0)) + '" fill="#a685f2" opacity=".14"/>' + tx(L + 8, T + 16, 'price is higher', '#f5c537', 'start', 12) + tx(L + 8, H - B - 8, 'price is lower', '#cdb6ff', 'start', 12);
    if (unk === 'q') o += '<rect x="' + X(Q0) + '" y="' + T + '" width="' + (W - R - X(Q0)) + '" height="' + (H - B - T) + '" fill="#f5c537" opacity=".1"/><rect x="' + L + '" y="' + T + '" width="' + (X(Q0) - L) + '" height="' + (H - B - T) + '" fill="#a685f2" opacity=".14"/>' + tx(W - R - 6, T + 14, 'quantity is higher', '#f5c537', 'end', 12) + tx(L + 8, H - B - 8, 'quantity is lower', '#cdb6ff', 'start', 12);
    o += '<path d="M' + L + ' ' + T + 'V' + (H - B) + 'H' + (W - R) + '" fill="none" stroke="#a4aaca" stroke-width="2"/>' + tx(6, 14, 'Price', '#a4aaca', 'start') + tx(W - R, H - 6, 'Quantity', '#a4aaca', 'end');
    var moved = d || s;
    o += seg(20, -1, '#4ab0f5', 2.5, moved ? .55 : 1, moved ? '' : 'D', -8) + seg(4, 1, '#f5913e', 2.5, moved ? .55 : 1, moved ? '' : 'S', 4);
    if (moved) o += seg(20 + d, -1, '#4ab0f5', 3.5, 1, 'D₂', -10) + seg(4 - s, 1, '#f5913e', 3.5, 1, 'S₂', 4);
    var dash = ' stroke="#eef0fa" stroke-width="1.3" stroke-dasharray="4 4" opacity=".7"/>';
    o += '<line x1="' + L + '" y1="' + Y(P0) + '" x2="' + X(Q0) + '" y2="' + Y(P0) + '"' + dash + '<line x1="' + X(Q0) + '" y1="' + Y(P0) + '" x2="' + X(Q0) + '" y2="' + (H - B) + '"' + dash;
    o += tx(L - 5, Y(P0) + 4, '$' + P0, '#a4aaca', 'end') + tx(X(Q0), H - B + 17, Q0, '#a4aaca');
    (dots || []).forEach(function (t) { var z = eq(t[0], t[1]); o += '<circle cx="' + X(z.q) + '" cy="' + Y(z.p) + '" r="4" fill="#fff" opacity=".55"/>'; });
    o += '<circle cx="' + X(Q0) + '" cy="' + Y(P0) + '" r="5.5" fill="#12142a" stroke="#fff" stroke-width="2"/>';
    if (moved) {
      o += '<line x1="' + L + '" y1="' + Y(e.p) + '" x2="' + X(e.q) + '" y2="' + Y(e.p) + '"' + dash + '<line x1="' + X(e.q) + '" y1="' + Y(e.p) + '" x2="' + X(e.q) + '" y2="' + (H - B) + '"' + dash + '<circle cx="' + X(e.q) + '" cy="' + Y(e.p) + '" r="8" fill="#3ecf8e" stroke="#fff" stroke-width="2.5"/>';
      if (Math.abs(e.p - P0) >= 1) o += tx(L - 5, Y(e.p) + 4, usd(e.p), '#3ecf8e', 'end'); if (Math.abs(e.q - Q0) >= 1) o += tx(X(e.q), H - B + 17, e.q, '#3ecf8e');
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Supply and demand. Before: price $' + P0 + ', quantity ' + Q0 + '.' + (moved ? ' Now: price ' + usd(e.p) + ', quantity ' + e.q + '.' : '') + '" style="width:100%;height:auto;display:block">' + o + '</svg>';
  }

  var bag = [], wbag = [];
  function deal(b, src) { if (!b.length) Array.prototype.push.apply(b, MI.ui.shuffle(src.map(function (x, i) { return i; }))); return src[b.pop()]; }

  MI.labs.twoshift = { name: 'Two shifts at once', unit: 2, icon: '🤷', blurb: 'Supply and demand both move. When can’t you tell what happens, and why?',
    stories: S, bank: BANK, truth: truth, eq: eq,
    render: function (el) {
      var say = MI.ui.sayBtn, st;
      function $(q) { return el.querySelector(q); }
      function fb(ok, h) { return '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ ' : '❌ ') + h + ' ' + say(h) + '</div>'; }
      function next(label, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn primary'; b.textContent = label; b.onclick = fn; $('.mlf').appendChild(b); b.focus({ preventScroll: true }); }
      function draw(d, s, dots, unk) { $('.mlg').innerHTML = graph(d, s, dots, unk); }
      function choose(head, q, opts, test, after) {
        $('.mlp').innerHTML = '<div class="small">' + head + '</div><h3 style="margin:4px 0 10px">' + q + ' ' + say(q) + '</h3><div class="mlo">' + opts.map(function (o, i) { return '<button class="btn" type="button" data-i="' + i + '">' + o[1] + '</button>'; }).join('') + '</div><div class="mlf" role="status"></div>';
        var miss = 0, bs = el.querySelectorAll('.mlp [data-i]');
        bs.forEach(function (b) { b.onclick = function () {
          var r = test(opts[+b.dataset.i][0]);
          if (!r.ok) { miss++; b.disabled = true; $('.mlf').innerHTML = fb(false, r.h + ' Try again.'); return; }
          bs.forEach(function (x) { x.disabled = true; }); b.classList.add('mlright'); MI.ui.tally('lab-twoshift', !miss); $('.mlf').innerHTML = fb(true, r.h); after();
        }; });
      }
      function fresh() {
        var x = deal(bag, S); st = { x: x, t: truth(x[2], x[4]), w: 0 }; st.unk = st.t.p === 'x' ? 'p' : 'q';
        var t = x[1] + ' At the same time: ' + x[3];
        el.innerHTML = '<p><b>' + x[0] + ':</b> ' + x[1] + ' <b>At the same time:</b> ' + x[3] + ' ' + say(x[0] + ': ' + t) + '</p><div class="labgrid"><div class="gwrap mlg"></div><div class="mlp"></div></div>';
        draw(0, 0); curves();
      }
      function dir(n) { return n > 0 ? 'right' : 'left'; }
      function curves() {
        var x = st.x, o = []; [1, -1].forEach(function (d) { [1, -1].forEach(function (s) { o.push([[d, s], 'Demand ' + dir(d) + ', supply ' + dir(s)]); }); });
        choose('Step 1 of 4: which way do the curves move?', 'Which way does each curve shift?', o, function (v) {
          if (v[0] === x[2] && v[1] === x[4]) return { ok: true, h: x[5] + ' Demand shifts ' + dir(x[2]) + '. ' + x[6] + ' Supply shifts ' + dir(x[4]) + '.' };
          return { ok: false, h: (v[0] !== x[2] ? 'Check demand. ' + x[5] : '') + (v[0] !== x[2] && v[1] !== x[4] ? ' ' : '') + (v[1] !== x[4] ? 'Check supply. ' + x[6] : '') };
        }, function () { next('Next →', function () { predict('p'); }); });
      }
      function force(k) {   /* what each shift does alone to price or quantity */
        var x = st.x, w = k === 'p' ? 'price' : 'quantity', a = x[2], b = k === 'p' ? -x[4] : x[4];
        return 'The demand shift pushes ' + w + ' ' + arrow(a) + '. The supply shift pushes ' + w + ' ' + arrow(b) + '.';
      }
      function predict(k) {
        var w = k === 'p' ? 'price' : 'quantity', T = st.t[k];
        choose('Step 2 of 4: predict the ' + w, 'What happens to the equilibrium ' + w + '?', [['u', '⬆️ It rises'], ['d', '⬇️ It falls'], ['x', '🤷 Can’t tell']], function (v) {
          if (v === T) return { ok: true, h: force(k) + (T === 'x' ? ' They disagree, so you can’t tell without knowing which shift is bigger.' : ' They agree, so it ' + (T === 'u' ? 'rises' : 'falls') + ' for sure.') };
          return { ok: false, h: force(k) + (T === 'x' ? ' Do those two agree?' : v === 'x' ? ' Those two agree, so you can tell.' : ' Both push the same way. Look at which way.') };
        }, function () { next(k === 'p' ? 'Next: quantity →' : 'Now prove it →', function () { if (k === 'p') predict('q'); else prove(); }); });
      }
      function prove() {
        var x = st.x, k = st.unk, w = k === 'p' ? 'price' : 'quantity', kn = k === 'p' ? 'quantity' : 'price', kd = st.t[k === 'p' ? 'q' : 'p'], dots = [], got = { u: 0, d: 0, s: 0 }, done = 0;
        $('.mlp').innerHTML = '<div class="small">Step 3 of 4: prove it</div><h3 style="margin:4px 0 6px">Make the ' + w + ' go up. Then make it go down. ' + say('Make the ' + w + ' go up. Then make it go down. Both curves still shift the same way. You only change how far.') + '</h3><p class="small" style="margin:0 0 8px">Both curves still shift the same way. You only change <b>how far</b>.</p>' +
          '<label class="small" for="tsd">🔵 How far demand shifts ' + dir(x[2]) + ': <b id="tsdv">3</b></label><input class="slider" type="range" id="tsd" min="1" max="6" step="1" value="3"><label class="small" for="tss">🟠 How far supply shifts ' + dir(x[4]) + ': <b id="tssv">3</b></label><input class="slider" type="range" id="tss" min="1" max="6" step="1" value="3">' +
          '<div class="tsr" role="status"></div><div class="tsg"><span data-g="u">☐ ' + w + ' went up</span><span data-g="d">☐ ' + w + ' went down</span><span data-g="s">☐ ' + w + ' stayed the same</span></div><div class="mlf" role="status"></div>';
        function run() {
          var a = +$('#tsd').value, b = +$('#tss').value, d = a * x[2], s = b * x[4], e = eq(d, s); $('#tsdv').textContent = a; $('#tssv').textContent = b;
          if (!dots.some(function (t) { return t[0] === d && t[1] === s; })) dots.push([d, s]);
          draw(d, s, dots, k);
          var dp = e.p - P0, dq = e.q - Q0, u = k === 'p' ? dp : dq, g = u > 0 ? 'u' : u < 0 ? 'd' : 's'; got[g] = 1;
          function r(n, v, dl, m) { return '<div><span>' + n + '</span><b>' + (m ? usd(v) : v) + '</b><span>' + (dl > 0 ? '⬆️ up ' : dl < 0 ? '⬇️ down ' : '➖ no change') + (dl ? (m ? usd(Math.abs(dl)) : Math.abs(dl)) : '') + '</span></div>'; }
          $('.tsr').innerHTML = r('Price', e.p, dp, '$') + r('Quantity', e.q, dq, '');
          ['u', 'd', 's'].forEach(function (z) { if (got[z]) { var n = $('[data-g=' + z + ']'); n.classList.add('on'); n.textContent = n.textContent.replace('☐', '✅'); } });
          if (got.u && got.d && !done) {
            done = 1; var h = 'You proved it. The same two events can make the ' + w + ' go up or down. When the demand shift is bigger, demand wins. When the supply shift is bigger, supply wins. But the ' + kn + ' ' + (kd === 'u' ? 'rose' : 'fell') + ' every single time.';
            $('.mlf').innerHTML = fb(true, h) + '<p class="small">Each white dot is one of your tries. Keep moving the sliders if you like.</p>';
            var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'btn primary'; b2.textContent = 'Last step →'; b2.onclick = function () { why(); }; $('.mlf').appendChild(b2);
          }
        }
        $('#tsd').oninput = $('#tss').oninput = run; run(); $('#tsd').focus({ preventScroll: true });
      }
      function why() {
        var b = deal(wbag, BANK); st.w++;
        choose('Step 4 of 4: can you tell? (' + st.w + ' of 3)', b[0], ['force', 'info', 'know'].map(function (k) { return [k, WHY[k]]; }), function (v) {
          if (v === b[1]) return { ok: true, h: b[2] };
          return { ok: false, h: b[1] === 'know' ? 'You have enough here. Ask what each change does by itself, and see if they agree.' : b[1] === 'force' ? (v === 'info' ? 'You know which way both curves move. The trouble is that they push in different directions.' : 'Ask what each shift does by itself. Do the two pushes agree?') : (v === 'force' ? 'There aren’t two curves pulling against each other here. Something about the situation wasn’t told to you.' : 'Could the answer go either way, depending on something the question didn’t say?') };
        }, function () { if (st.w < 3) next('Next →', why); else { $('.mlf').insertAdjacentHTML('beforeend', '<p><b>On the AP exam:</b> if two pushes disagree, write “indeterminate” and say which shift you’d need to be bigger.</p>'); next('🔁 New story', fresh); } });
      }
      fresh();
    } };
  MI.labOrder.splice(MI.labOrder.indexOf('shift') + 1, 0, 'twoshift');
})();

/* asl.cool/chem: Let Go!, a hands-on lab (Unit 11: strong vs. weak acids; strong is not the same as concentrated).
   Familiar first: two rooms of kids holding balloons. The Let-Go Club: EVERY kid lets go. The Hold-On Club: only a
   few let go (drawn as 1 in 5). Predict which ceiling gets more balloons, then Release. Sometimes the weak room has
   more kids, so students see "more kids" (concentrated) is not "lets go more" (strong).
   Then the real thing: HCl / HNO3 / HBr vs. HF / HC2H3O2 / HNO2 molecules splitting into H+ (red) and A− (blue). */
(function () {
  'use strict';
  var C = window.Chem;
  var RED = '#dc2626', BLUE = '#2563eb';
  var STRONG = [['HCl', 'Cl⁻', 'hydrochloric acid'], ['HNO₃', 'NO₃⁻', 'nitric acid'], ['HBr', 'Br⁻', 'hydrobromic acid']];
  var WEAK = [['HF', 'F⁻', 'hydrofluoric acid'], ['HC₂H₃O₂', 'C₂H₃O₂⁻', 'acetic acid (vinegar)'], ['HNO₂', 'NO₂⁻', 'nitrous acid']];
  var mode = 'fam', P = null, streak = 0;
  function fam() { return mode === 'fam'; }
  var PW = 250, PH = 320, COLS = 5, CELL = 50;
  function make() {
    var p = { miss: 0, t: 0 }, rooms = [];
    for (var tries = 0; tries < 50; tries++) {
      var sN = C.pick([2, 3, 4, 5, 6]), wN = C.pick([5, 10, 15, 20]);
      if (sN !== wN / 5) break;
    }
    rooms.push({ strong: true, n: sN, sp: C.pick(STRONG) });
    rooms.push({ strong: false, n: wN, sp: C.pick(WEAK) });
    rooms.forEach(function (r) {
      var k = r.strong ? r.n : r.n / 5, idx = C.shuffle(Array.from({ length: r.n }, function (_, i) { return i; })).slice(0, k);
      r.go = {}; idx.forEach(function (i) { r.go[i] = 1; }); r.up = k;
      r.dest = {}; idx.forEach(function (i, j) { r.dest[i] = 24 + (j + 0.5) * (PW - 48) / k; });
    });
    p.rooms = C.shuffle(rooms);
    return p;
  }
  function name(r) { return fam() ? (r.strong ? 'Let-Go Club' : 'Hold-On Club') : r.sp[0] + (r.strong ? ' (strong)' : ' (weak)'); }
  function room(r, ox, oy, tag) {
    var h = '<g transform="translate(' + ox + ' ' + oy + ')"><rect x="0" y="0" width="' + PW + '" height="' + PH + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>' +
      '<text x="' + PW / 2 + '" y="22" text-anchor="middle" font-size="15" font-weight="800" fill="#eef0fa">' + tag + ': ' + name(r) + '</text>' +
      '<line x1="10" y1="96" x2="' + (PW - 10) + '" y2="96" stroke="#3a3f6b" stroke-dasharray="4 3"/><text x="' + (PW - 12) + '" y="108" text-anchor="end" font-size="10" fill="#8b93c7">' + (fam() ? 'ceiling' : 'free H⁺ ions') + '</text>';
    var rows = Math.ceil(r.n / COLS), y0 = PH - 26 - rows * CELL + CELL / 2, t = P.t;
    for (var i = 0; i < r.n; i++) {
      var c = i % COLS, row = Math.floor(i / COLS), x = 25 + c * (PW - 50) / (COLS - 1), y = y0 + row * CELL, go = r.go[i] && t > 0;
      var bx0 = fam() ? x + 12 : x, by0 = fam() ? y - 12 : y - 20, bx = go ? bx0 + (r.dest[i] - bx0) * t : bx0, by = go ? by0 + (74 - by0) * t : by0;
      if (fam()) {
        var shirt = ['#a685f2', '#22c55e', '#f59e0b', '#38bdf8', '#f472b6'][i % 5];
        h += '<path d="M' + (x - 4) + ' ' + (y + 10) + ' L' + (x - 9) + ' ' + (y + 17) + ' M' + (x + 4) + ' ' + (y + 10) + ' L' + (x + 6) + ' ' + (y + 11) + '" stroke="#e9b98f" stroke-width="2.6" stroke-linecap="round"/>' +
          '<rect x="' + (x - 6) + '" y="' + (y + 6) + '" width="12" height="13" rx="4" fill="' + shirt + '"/><circle cx="' + x + '" cy="' + (y + 1) + '" r="6" fill="#e9b98f"/><path d="M' + (x - 6) + ' ' + y + ' q6 -9 12 0" fill="#5b3a29"/>';
        if (!go) h += '<line x1="' + (x + 6) + '" y1="' + (y + 11) + '" x2="' + bx + '" y2="' + (by + 8) + '" stroke="#cbd5e1" stroke-width="1"/>';
        else h += '<path d="M' + bx + ' ' + (by + 9) + ' q4 6 0 12" stroke="#cbd5e1" stroke-width="1" fill="none"/>';
        h += '<ellipse cx="' + bx + '" cy="' + by + '" rx="' + (go ? 7 : 6) + '" ry="' + (go ? 9 : 8) + '" fill="' + RED + '" stroke="#0007"/>';
      } else {
        var ay = y + 2;
        h += '<circle cx="' + x + '" cy="' + ay + '" r="11" fill="' + BLUE + '" stroke="#0008"/><text x="' + x + '" y="' + (ay + 4) + '" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">' + (go ? '−' : '') + '</text>';
        var hx = go ? bx : x + 9, hy = go ? by : ay - 10;
        h += '<circle cx="' + hx + '" cy="' + hy + '" r="6.5" fill="' + RED + '" stroke="#0008"/><text x="' + hx + '" y="' + (hy + 3.5) + '" text-anchor="middle" font-size="' + (go ? 10 : 8) + '" font-weight="900" fill="#fff">' + (go ? '+' : 'H') + '</text>';
      }
    }
    h += '<text x="' + PW / 2 + '" y="' + (PH - 8) + '" text-anchor="middle" font-size="13" fill="#cbd5e1">' + r.n + (fam() ? ' kids' : ' ' + r.sp[0] + ' molecules') + '</text>';
    if (t >= 1) h += '<text x="' + PW / 2 + '" y="48" text-anchor="middle" font-size="15" font-weight="900" fill="#f5c537">' + (fam() ? '🎈 ' + r.up + ' on the ceiling' : r.up + ' H⁺ ions') + '</text>';
    return h + '</g>';
  }
  function scene() {
    var nar = window.innerWidth < 560, h = '';
    PH = 150 + Math.ceil(Math.max(P.rooms[0].n, P.rooms[1].n) / COLS) * CELL;
    P.rooms.forEach(function (r, s) { h += room(r, nar ? 5 : 5 + s * (PW + 14), nar ? s * (PH + 12) : 0, s ? 'B' : 'A'); });
    return '<svg viewBox="0 0 ' + (nar ? PW + 10 : 2 * PW + 24) + ' ' + (nar ? 2 * PH + 20 : PH + 4) + '" role="img" aria-label="two rooms" style="width:100%;height:auto;display:block;margin:0 auto;' + (nar ? 'max-width:360px' : '') + '">' + h + '</svg>';
  }
  var CSS = '<style>.lg .fb{display:block}.lg .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.lg .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.lg .sfb{margin-top:6px;font-size:15px}' +
    '.lg table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.lg table.map td,.lg table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.lg table.map th{background:#252a55}.lg .note{font-size:13.5px;color:#9aa3d6;margin-top:6px}</style>';
  C.LAB_LETGO = {
    id: 'letgolab', title: 'Let Go!', icon: '🎈', unit: [11], lab: true,
    blurb: 'Two rooms of kids with balloons: one club lets go of every balloon, the other hangs on. Which ceiling gets more? Then real acids: strong vs. weak, and why strong is not the same as concentrated.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card lg"><div class="levelhead"><a class="back" href="#/unit/11">↩ Return to Unit 11</a><h2>🎈 Let Go!</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="lgM"><button class="chipbtn" data-m="fam">🎈 Balloons</button><button class="chipbtn" data-m="real">🧪 Real acids</button><span class="streak" id="lgS"></span></div><div id="lgB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: strong vs. weak acids</summary><ul><li>An acid gives away <b>H⁺</b> ions: HA → H⁺ + A⁻.</li><li><b>Strong acid:</b> every molecule lets go (100%). One arrow: HCl → H⁺ + Cl⁻. Strong acids: HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄.</li><li><b>Weak acid:</b> only a few let go; most stay whole. Double arrow: HF ⇌ H⁺ + F⁻.</li><li><b>Strong ≠ concentrated.</b> Strong/weak = how many let go. Concentrated/dilute = how many molecules are in the water.</li><li>More free H⁺ → <b>lower pH</b> (more acidic).</li></ul></details>';
      var B = stage.querySelector('#lgB');
      stage.querySelectorAll('#lgM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function draw() { B.querySelector('#lgV').innerHTML = scene(); }
      function fresh() {
        stage.querySelectorAll('#lgM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#lgS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make();
        var s = P.rooms.filter(function (r) { return r.strong; })[0], w = P.rooms.filter(function (r) { return !r.strong; })[0];
        B.innerHTML = '<div class="qbox">' + (fam() ? 'In the <b>Let-Go Club</b>, every kid lets go of their balloon. In the <b>Hold-On Club</b>, only about 1 kid in 5 lets go.' :
          '<b>' + s.sp[0] + '</b> (' + s.sp[2] + ') is a <b>strong</b> acid: every molecule lets go of its H⁺. <b>' + w.sp[0] + '</b> (' + w.sp[2] + ') is <b>weak</b>: only a few do.<div class="note">Drawn as 1 in 5 so you can see it. Real weak acids let go of even fewer, often about 1 in 100.</div>') +
          '</div><div id="lgV"></div><div id="lgQ"></div>';
        draw(); q1();
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#lgQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) { Q.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); cb(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function q1() {
        var A = P.rooms[0], Bb = P.rooms[1], win = A.up > Bb.up ? 0 : 1, w = P.rooms.filter(function (r) { return !r.strong; })[0];
        q('<b>Step 1: Predict.</b> Which room will have more ' + (fam() ? '🎈 balloons on the ceiling' : '<b>free H⁺ ions</b>') + '?', [{ h: 'Room A', ok: win === 0 }, { h: 'Room B', ok: win === 1 }, { h: 'The same', ok: false }],
          'Count who lets go. ' + P.rooms.map(function (r, i) { return 'Room ' + (i ? 'B' : 'A') + ': ' + r.n + (fam() ? ' kids' : ' molecules') + (r.strong ? ', all let go → ' + r.up : ', 1 in 5 let go → ' + r.n + ' ÷ 5 = ' + r.up); }).join('. ') + '.', release);
      }
      function release() {
        var t0 = performance.now();
        (function st(t) { if (!B.isConnected) return; P.t = Math.max(0, Math.min(1, (t - t0) / 1600)); draw(); if (P.t < 1) requestAnimationFrame(st); else setTimeout(q2, 500); })(t0);
      }
      function q2() {
        var s = P.rooms.filter(function (r) { return r.strong; })[0], w = P.rooms.filter(function (r) { return !r.strong; })[0], more = w.n > s.n;
        if (more) q('<b>Step 2:</b> The ' + (fam() ? 'Hold-On room' : w.sp[0] + ' room') + ' has <b>more ' + (fam() ? 'kids' : 'molecules') + '</b> (' + w.n + ' vs. ' + s.n + '). Does that make it the <b>stronger</b> one?',
          C.opts(fam() ? 'No: more kids just means a more crowded room. Strong is about letting go' : 'No: more molecules means more concentrated, not stronger', ['Yes: more is always stronger', 'Yes: it got more on the ceiling', 'Only if it’s warm']),
          fam() ? 'Strong means <b>every</b> kid lets go. A crowded room is a different thing. In chemistry that’s <b>concentrated</b>.' : '<b>Strong/weak</b> = what fraction let go of H⁺. <b>Concentrated/dilute</b> = how many molecules are in the water. A weak acid can be concentrated, and a strong acid can be dilute.', q3);
        else q('<b>Step 2:</b> Which word fits the ' + (fam() ? 'Let-Go Club' : s.sp[0]) + '?', C.opts('Strong: they all let go', ['Weak: only a few let go', 'Concentrated: it has more', 'Neutral: nothing happens']),
          'A <b>strong</b> acid lets go of <b>all</b> its H⁺ (100%). A <b>weak</b> acid keeps most of them.', q3);
      }
      function q3() {
        var s = P.rooms.filter(function (r) { return r.strong; })[0], w = P.rooms.filter(function (r) { return !r.strong; })[0], lo = s.up > w.up ? s : w;
        if (fam()) q('<b>Step 3:</b> Balloons on the ceiling are like H⁺ ions in an acid. The ceiling with more balloons is like…', C.opts('The more acidic one (lower pH)', ['The less acidic one (higher pH)', 'A base', 'Pure water']),
          'More free H⁺ → more acidic → <b>lower</b> pH. Every balloon up there is one free H⁺.', done);
        else if (Math.random() < 0.5) q('<b>Step 3:</b> Which equation fits <b>' + w.sp[0] + '</b>?', C.opts(w.sp[0] + ' ⇌ H⁺ + ' + w.sp[1], [w.sp[0] + ' → H⁺ + ' + w.sp[1], w.sp[0] + ' → OH⁻ + ' + w.sp[1].replace('⁻', '')]),
          'Weak acids use the <b>double arrow ⇌</b>: they go both ways, so most molecules stay whole. Strong acids use one arrow →: they all split.', done);
        else q('<b>Step 3:</b> Which room has the <b>lower pH</b>?', [{ h: lo.sp[0] + ' (' + lo.up + ' H⁺)', ok: true }, { h: (lo === s ? w : s).sp[0] + ' (' + (lo === s ? w : s).up + ' H⁺)', ok: false }, { h: 'The same pH', ok: false }],
          'pH depends on how many <b>free H⁺</b> are in the water. More H⁺ → <b>lower</b> pH.', done);
      }
      function done() {
        var Q = B.querySelector('#lgQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#lgS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = fam() ? '🎉 Letting go is what counts: the Let-Go Club is like a <b>strong</b> acid, the Hold-On Club like a <b>weak</b> one.' :
          '🎉 Strong acids let go of every H⁺; weak acids let go of only a few. How many molecules there are is a different thing: concentration.' +
          '<table class="map"><tr><th>🎈 Balloons</th><th>🧪 Acids</th></tr><tr><td>a kid holding a balloon</td><td>an acid molecule, HA</td></tr><tr><td>the balloon</td><td>the H⁺ ion</td></tr><tr><td>Let-Go Club: everyone lets go</td><td>strong acid: 100% split (→)</td></tr><tr><td>Hold-On Club: only a few let go</td><td>weak acid: a few split (⇌)</td></tr><tr><td>a crowded room</td><td>a concentrated solution</td></tr><tr><td>more balloons on the ceiling</td><td>more free H⁺ → lower pH</td></tr><tr><td colspan="2">⚠️ <b>Where the model breaks:</b> real H⁺ ions don’t float away. They stay in the water (as H₃O⁺); they just aren’t attached to their partner anymore.</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="lgN">Next →</button>' + (fam() ? '<button class="btn" id="lgR">🧪 Try real acids</button>' : '') + '</div></div>';
        Q.querySelector('#lgN').onclick = fresh;
        var r = Q.querySelector('#lgR'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
  C._lg = { make: function (m) { mode = m; return make(); } };
})();

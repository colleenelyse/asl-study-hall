/* asl.cool/chem: Calm the Class, a hands-on lab (Unit 3: why nuclei need neutrons; the band of stability).
   Classroom first: troublemakers (protons, + red) all push on EVERY other troublemaker, even across the room.
   Calm buddies (neutrons) only settle the people right next to them. Add buddies until the class calms down.
   Too few → too rowdy (someone gets kicked out); too many → a bored buddy turns into a troublemaker (beta decay).
   Bigger classes need MORE than one buddy per troublemaker. Then the real thing: build a stable nucleus and watch
   the dot move on the same band of stability chart the Nuclear Chemistry activity uses (C._nu.chart). */
(function () {
  'use strict';
  var C = window.Chem;
  /* [symbol, name, Z, neutrons in a real stable isotope] */
  var EL = [['C', 'carbon', 6, 6], ['O', 'oxygen', 8, 8], ['Ne', 'neon', 10, 10], ['Mg', 'magnesium', 12, 12], ['Ca', 'calcium', 20, 20], ['Fe', 'iron', 26, 30], ['Zn', 'zinc', 30, 34],
    ['Br', 'bromine', 35, 44], ['Ag', 'silver', 47, 60], ['Sn', 'tin', 50, 70], ['I', 'iodine', 53, 74], ['Au', 'gold', 79, 118], ['Pb', 'lead', 82, 126]];
  var mode = 'class', P = null, streak = 0;
  function cls() { return mode === 'class'; }
  function zone(Z) { var c = C._nu.center(Z), w = C._nu.wid(Z); return [Math.max(0, Math.ceil(c - w)), Math.floor(c + w)]; }
  function make() {
    var p = {};
    if (cls()) p.Z = C.pick([6, 8, 12, 20, 30, 40, 50]);
    else { p.el = C.pick(EL); p.Z = p.el[2]; }
    p.zone = zone(p.Z); p.max = Math.ceil(p.Z * 1.75) + 4; p.N = Math.random() < 0.5 ? Math.max(0, p.zone[0] - Math.ceil(p.Z * 0.3) - 2) : Math.min(p.max, p.zone[1] + Math.ceil(p.Z * 0.3) + 2);
    return p;
  }
  function state() { return P.N < P.zone[0] ? 'low' : P.N > P.zone[1] ? 'high' : 'ok'; }
  /* the nucleus (or the class) as a packed sunflower of dots, + and buddies mixed evenly */
  function nucleus() {
    var tot = P.Z + P.N, s = Math.max(6, Math.min(18, 118 / Math.sqrt(tot + 1))), r = s * 0.48, h = '', pi = 0;
    for (var i = 0; i < tot; i++) {
      var isP = Math.floor((i + 1) * P.Z / tot) > Math.floor(i * P.Z / tot);
      var a = i * 2.39996, d = s * 0.95 * Math.sqrt(i + 0.5), x = 130 + d * Math.cos(a), y = 125 + d * Math.sin(a);
      var shake = state() === 'low' && isP ? '<animateTransform attributeName="transform" type="translate" values="0 0;' + (Math.random() * 3 - 1.5).toFixed(1) + ' ' + (Math.random() * 3 - 1.5).toFixed(1) + ';0 0" dur="0.25s" repeatCount="indefinite"/>' : '';
      h += '<g>' + shake + '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + (isP ? '#dc2626' : '#94a3b8') + '" stroke="#0007" stroke-width=".8"/>' +
        (cls() && r > 3.5 ? faceSvg(x, y, r, isP) : r > 4.5 && isP ? '<text x="' + x.toFixed(1) + '" y="' + (y + r * 0.42).toFixed(1) + '" text-anchor="middle" font-size="' + (r * 1.25).toFixed(1) + '" font-weight="900" fill="#fff">+</text>' : '') + '</g>';
    }
    var st = state(), face = st === 'low' ? (cls() ? '😡 Too rowdy!' : '💥 Unstable: too few neutrons') : st === 'high' ? (cls() ? '🥱 Too many buddies' : '⚠️ Unstable: too many neutrons') : (cls() ? '😌 Calm class' : '✅ Stable');
    h += '<text x="130" y="262" text-anchor="middle" font-size="16" font-weight="900" fill="' + (st === 'ok' ? '#22c55e' : '#f5c537') + '">' + face + '</text>';
    return '<svg viewBox="0 0 260 272" role="img" aria-label="the nucleus" style="max-width:300px;width:100%;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  function faceSvg(x, y, r, mad) {
    var k = r / 6, X = function (v) { return (x + v * k).toFixed(1); }, Y = function (v) { return (y + v * k).toFixed(1); }, s = ' stroke="#1f2937" stroke-width="' + (1.1 * k).toFixed(2) + '" fill="none" stroke-linecap="round"';
    return mad ? '<path d="M' + X(-3.6) + ' ' + Y(-3) + ' L' + X(-1) + ' ' + Y(-1.6) + ' M' + X(3.6) + ' ' + Y(-3) + ' L' + X(1) + ' ' + Y(-1.6) + ' M' + X(-2.2) + ' ' + Y(2.8) + ' Q' + X(0) + ' ' + Y(0.8) + ' ' + X(2.2) + ' ' + Y(2.8) + '"' + s + '/><circle cx="' + X(-2) + '" cy="' + Y(-0.6) + '" r="' + (0.8 * k).toFixed(2) + '" fill="#1f2937"/><circle cx="' + X(2) + '" cy="' + Y(-0.6) + '" r="' + (0.8 * k).toFixed(2) + '" fill="#1f2937"/>'
      : '<path d="M' + X(-3.2) + ' ' + Y(-0.8) + ' Q' + X(-2) + ' ' + Y(0.4) + ' ' + X(-0.8) + ' ' + Y(-0.8) + ' M' + X(0.8) + ' ' + Y(-0.8) + ' Q' + X(2) + ' ' + Y(0.4) + ' ' + X(3.2) + ' ' + Y(-0.8) + ' M' + X(-2) + ' ' + Y(1.8) + ' Q' + X(0) + ' ' + Y(3.4) + ' ' + X(2) + ' ' + Y(1.8) + '"' + s + '/>';
  }
  function bar() {
    var W = 300, x = function (n) { return 10 + n / P.max * (W - 20); }, h = '';
    h += '<rect x="10" y="14" width="' + (W - 20) + '" height="12" rx="6" fill="#2a2f5c"/><rect x="' + x(P.zone[0]) + '" y="14" width="' + Math.max(4, x(P.zone[1]) - x(P.zone[0])) + '" height="12" rx="4" fill="#22c55e"/>';
    h += '<line x1="' + x(P.Z) + '" y1="8" x2="' + x(P.Z) + '" y2="32" stroke="#f5c537" stroke-dasharray="3 2"/><text x="' + x(P.Z) + '" y="44" text-anchor="middle" font-size="10" fill="#f5c537">1 each</text>';
    h += '<path d="M' + x(P.N) + ' 12 l-6 -9 h12z" fill="#fff"/>';
    return '<svg viewBox="0 0 ' + W + ' 48" style="width:100%;max-width:420px;display:block;margin:4px auto">' + h + '</svg>';
  }
  var CSS = '<style>.cc .fb{display:block}.cc .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.cc .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.cc .sfb{margin-top:6px;font-size:15px}' +
    '.cc .grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center}@media(max-width:620px){.cc .grid2{grid-template-columns:1fr}}.cc .ctl{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:6px}.cc .ctl b{font-size:22px;min-width:150px;text-align:center}.cc .ctl input{width:100%;max-width:420px}' +
    '.cc table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.cc table.map td,.cc table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.cc table.map th{background:#252a55}</style>';
  C.LAB_CALM = {
    id: 'calmlab', title: 'Calm the Class', icon: '😌', unit: [3], lab: true,
    blurb: 'Troublemakers push on everyone in the room; calm buddies only settle their neighbors. How many buddies does a class need? Then build real nuclei: why big atoms need extra neutrons.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card cc"><div class="levelhead"><a class="back" href="#/unit/3">↩ Return to Unit 3</a><h2>😌 Calm the Class</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="ccM"><button class="chipbtn" data-m="class">🏫 Classroom</button><button class="chipbtn" data-m="nuc">⚛️ Real nuclei</button><span class="streak" id="ccS"></span></div><div id="ccB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: the band of stability</summary><ul><li>Protons are all <b>+</b>, so they push each other apart, even across the whole nucleus.</li><li>The <b>strong force</b> holds protons and neutrons together, but only between <b>neighbors</b>. Neutrons add strong force without adding any push.</li><li>Small nuclei are stable at about <b>1 neutron per proton</b>. Big ones need more (lead-208: 126 neutrons for 82 protons, about 1.5 each).</li><li>Too many neutrons → <b>β (beta) decay</b>: a neutron turns into a proton. Too few neutrons → also unstable. Past 83 protons, nothing is stable (alpha decay).</li></ul></details>';
      var B = stage.querySelector('#ccB');
      stage.querySelectorAll('#ccM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function fresh() {
        stage.querySelectorAll('#ccM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#ccS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make(); P.miss = 0; P.got = false;
        B.innerHTML = '<div class="qbox" id="ccIntro"></div><div class="grid2"><div id="ccV"></div><div>' + (cls() ? '' : '<div id="ccC"></div>') + '<div id="ccBar"></div>' +
          '<div class="ctl"><button class="btn" id="ccMinus">− 1</button><b id="ccN"></b><button class="btn" id="ccPlus">+ 1</button><input type="range" id="ccIn" min="0" max="' + P.max + '" value="' + P.N + '"></div></div></div><div id="ccQ"></div>';
        B.querySelector('#ccIntro').innerHTML = '<b>Step 1:</b> ' + (cls() ? 'This class has <b>' + P.Z + ' troublemakers</b> (red). Add calm buddies (gray) until the class settles down (the green zone).' :
          '<b>' + P.el[1][0].toUpperCase() + P.el[1].slice(1) + '</b> has <b>' + P.Z + ' protons</b>. Add neutrons until the nucleus is <b>stable</b> (inside the band).') + ' <button class="btn showhow" id="ccHow"><span class="q">?</span> Show me how</button><div class="sfb"></div>';
        B.querySelector('#ccHow').onclick = function () { B.querySelector('#ccIntro .sfb').innerHTML = '💡 Watch the label: ' + (cls() ? '😡 means add buddies, 🥱 means take some away.' : '💥 means add neutrons, ⚠️ means take some away.') + ' The green zone is ' + P.zone[0] + ' to ' + P.zone[1] + '.'; };
        var In = B.querySelector('#ccIn');
        function set(n) { P.N = Math.max(0, Math.min(P.max, n)); In.value = P.N; redraw(); }
        In.oninput = function () { set(+In.value); };
        B.querySelector('#ccMinus').onclick = function () { set(P.N - 1); };
        B.querySelector('#ccPlus').onclick = function () { set(P.N + 1); };
        redraw();
      }
      function redraw() {
        B.querySelector('#ccV').innerHTML = nucleus();
        B.querySelector('#ccBar').innerHTML = bar();
        B.querySelector('#ccN').textContent = P.N + (cls() ? (P.N === 1 ? ' buddy' : ' buddies') : (P.N === 1 ? ' neutron' : ' neutrons'));
        var cc = B.querySelector('#ccC'); if (cc) cc.innerHTML = C._nu.chart(P.Z, P.N);
        if (state() === 'ok' && !P.got) { P.got = true; setTimeout(q2, 700); }
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#ccQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) cb(); else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function q2() {
        var ratio = Math.round(P.N / P.Z * 100) / 100, big = P.Z >= 30;
        var lead = '🎯 ' + (cls() ? 'Calm! ' : 'Stable! ') + P.N + ' ÷ ' + P.Z + ' = <b>' + ratio + '</b> ' + (cls() ? 'buddies per troublemaker' : 'neutrons per proton') + (cls() ? '' : '. (A real stable one: ' + P.el[0] + '-' + (P.Z + P.el[3]) + ', with ' + P.el[3] + ' neutrons.)') + '<br><br>';
        q(lead + '<b>Step 2:</b> ' + (big ? 'This ' + (cls() ? 'class' : 'nucleus') + ' needs <b>more than 1</b> per ' + (cls() ? 'troublemaker' : 'proton') + '. Why?' : 'Small ' + (cls() ? 'classes' : 'nuclei') + ' need about 1 each, but big ones need <b>more than 1</b>. Why?'),
          C.opts(cls() ? 'Each troublemaker pushes on ALL the others, but a buddy only calms its neighbors' : 'Every proton pushes on all the others, but the strong force only works between neighbors',
            [cls() ? 'Big classes have meaner troublemakers' : 'Big atoms have heavier protons', cls() ? 'Buddies get tired in big classes' : 'Neutrons push protons apart', 'It’s just a rule to memorize']),
          (cls() ? 'Add one more troublemaker and they push on <b>every</b> troublemaker in the room. A buddy only settles the few people sitting next to them. So the pushing grows faster than one buddy can fix.' :
            'The + charges repel across the <b>whole</b> nucleus, so the push grows fast as Z goes up. The strong force only reaches the <b>nearest</b> neighbors. Extra neutrons add more “glue” without adding any push.'), q3);
      }
      function q3() {
        q('<b>Step 3:</b> What if you added way too many ' + (cls() ? 'buddies' : 'neutrons') + '?', C.opts(cls() ? 'A bored buddy turns into a troublemaker' : 'β decay: a neutron turns into a proton (and shoots out an electron)',
          [cls() ? 'The troublemakers all leave' : 'The nucleus splits in half', cls() ? 'Nothing: more buddies is always better' : 'Nothing: more neutrons is always more stable', cls() ? 'The teacher leaves' : 'It gains electrons']),
          cls() ? 'Too many buddies is unstable too: one of them switches sides and becomes a troublemaker. That’s what beta decay does in a nucleus.' : 'Above the band (too many neutrons), a neutron changes into a proton and an electron (a β particle) shoots out. The dot moves down and right, toward the band.', done);
      }
      function done() {
        var Q = B.querySelector('#ccQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#ccS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = cls() ? '🎉 Bigger class, more buddies per troublemaker. Try a big one, like 50!' :
          '🎉 That’s the band of stability: about 1 : 1 for small nuclei, up to about 1.5 : 1 for the biggest stable ones.' +
          '<table class="map"><tr><th>🏫 Classroom</th><th>⚛️ Nucleus</th></tr><tr><td>😠 troublemaker</td><td>proton (+)</td></tr><tr><td>😌 calm buddy</td><td>neutron (no charge)</td></tr><tr><td>pushes on everyone in the room</td><td>+ charges repel across the whole nucleus</td></tr><tr><td>buddies calm their neighbors</td><td>the strong force works between neighbors</td></tr><tr><td>calm class</td><td>stable, inside the band</td></tr><tr><td>a bored buddy becomes a troublemaker</td><td>β decay: neutron → proton</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="ccNx">Next →</button>' + (cls() ? '<button class="btn" id="ccR">⚛️ Try real nuclei</button>' : '') + '</div></div>';
        Q.querySelector('#ccNx').onclick = fresh;
        var r = Q.querySelector('#ccR'); if (r) r.onclick = function () { mode = 'nuc'; fresh(); };
      }
      fresh();
    }
  };
  C._cc = { make: function (m) { mode = m; return make(); }, EL: EL, zone: zone };
})();

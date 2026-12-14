/* 2026-12-12 hands-on labs for the new units (Colleen: "keep going"; her priority: visual, animated, interactive).
   Every fact comes from the class notes (anatomy-materials/class-notes): u11/u12 homeostasis, u2path burns + rule of nines,
   u2rev speed round, u32 calcium homeostasis. app.js shows them at #lab/<id> and lists them on their section and unit pages.
   AN.labs[id] = { name, emoji, sec, sub, lead, run(host, k) }  with k = { say: sayBtn, esc } */
(function () {
  var AN = window.AN = window.AN || {};
  var L = AN.labs = {};
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(h, s) { return h.querySelector(s); }

  /* a step player: Play runs the steps one by one (Pause stops), Back/Next step by hand */
  function player(host, steps, show, k) {
    var i = -1, timer = null;
    host.insertAdjacentHTML('beforeend', '<div class="labctl"><button type="button" class="btn primary" data-p="play">▶ Play</button><button type="button" class="btn" data-p="back">◀ Back</button><button type="button" class="btn" data-p="next">Next ▶</button></div><div class="infobox labstep" aria-live="polite"></div>');
    var box = $(host, '.labstep'), bplay = $(host, '[data-p=play]');
    function go(n) { i = Math.max(0, Math.min(steps.length - 1, n)); show(steps[i], i); box.innerHTML = '<b>Step ' + (i + 1) + ' of ' + steps.length + '.</b> ' + steps[i].t + ' ' + k.say(steps[i].t.replace(/<[^>]+>/g, '')); }
    function stop() { if (timer) clearInterval(timer); timer = null; bplay.textContent = '▶ Play'; }
    bplay.onclick = function () {
      if (timer) return stop();
      if (i >= steps.length - 1) go(0); else go(i + 1);
      bplay.textContent = '⏸ Pause';
      timer = setInterval(function () { if (i >= steps.length - 1) return stop(); go(i + 1); }, reduce ? 4200 : 3200);
    };
    $(host, '[data-p=back]').onclick = function () { stop(); go(i - 1); };
    $(host, '[data-p=next]').onclick = function () { stop(); go(i + 1); };
    window.addEventListener('hashchange', stop, { once: true });
    return { go: go, stop: stop };
  }
  function tabs(host, list, cb) {
    host.insertAdjacentHTML('beforeend', '<div class="tabs wrap">' + list.map(function (t, j) { return '<button type="button" class="mode' + (j ? '' : ' on') + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>');
    host.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { host.querySelectorAll('[data-t]').forEach(function (x) { x.classList.toggle('on', x === b); }); cb(b.getAttribute('data-t')); }; });
  }

  /* ---------- 1. Unit 1: feedback loops (homeostasis) ---------- */
  var LOOP = ['Stimulus', 'Receptor', 'Control center', 'Effector', 'Response'];
  function loopSvg() {
    var pos = [[92, 70], [300, 70], [508, 70], [430, 230], [170, 230]], s = '<svg viewBox="0 0 600 300" class="labsvg" role="img" aria-label="Feedback loop: stimulus, receptor, control center, effector, response">';
    s += '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#8fa0d8"/></marker></defs>';
    var ar = [[180, 70, 210, 70], [388, 70, 418, 70], [495, 102, 452, 196], [340, 230, 262, 230], [140, 196, 100, 104]];
    ar.forEach(function (a, j) { s += '<line class="lar" data-a="' + j + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + a[2] + '" y2="' + a[3] + '" stroke="#8fa0d8" stroke-width="4" marker-end="url(#ah)"/>'; });
    pos.forEach(function (p, j) { s += '<g class="lbox" data-b="' + j + '"><rect x="' + (p[0] - 86) + '" y="' + (p[1] - 30) + '" width="172" height="60" rx="14"/><text x="' + p[0] + '" y="' + (p[1] - 4) + '" text-anchor="middle" class="lt">' + LOOP[j] + '</text><text x="' + p[0] + '" y="' + (p[1] + 18) + '" text-anchor="middle" class="ls" data-s="' + j + '"></text></g>'; });
    return s + '</svg>';
  }
  function thermo(t, lo, hi) {      // a thermometer from lo to hi °F with the set point line
    var y = function (v) { return 250 - (v - lo) / (hi - lo) * 220; }, set = y(98.6), col = t > 99.4 ? '#f2668b' : t < 97.8 ? '#4ab0f5' : '#3ecf8e';
    return '<svg viewBox="0 0 120 300" class="labsvg therm" role="img" aria-label="Body temperature ' + t.toFixed(1) + ' degrees Fahrenheit"><rect x="45" y="20" width="30" height="240" rx="15" fill="#1d2140" stroke="#5b648f" stroke-width="3"/>' +
      '<rect x="51" y="' + y(t) + '" width="18" height="' + (255 - y(t)) + '" rx="9" fill="' + col + '" style="transition:all .8s"/><circle cx="60" cy="270" r="22" fill="' + col + '" stroke="#5b648f" stroke-width="3"/>' +
      '<line x1="30" x2="90" y1="' + set + '" y2="' + set + '" stroke="#f5c537" stroke-width="3" stroke-dasharray="6 4"/><text x="96" y="' + (set + 5) + '" class="ls" fill="#f5c537">set</text>' +
      '<text x="60" y="14" text-anchor="middle" class="lt">' + t.toFixed(1) + '°F</text></svg>';
  }
  L.feedback = {
    name: 'Feedback loop lab', emoji: '🌡️', sec: 'homeo', sub: 'Watch the body fix a change, step by step',
    lead: 'The body keeps conditions near a <b>set point</b>, like body temperature at <b>98.6°F (37°C)</b>. Pick a situation, then press Play and watch each part of the loop do its job.',
    run: function (host, k) {
      var cur = 'hot', P;
      tabs(host, [['hot', '🥵 Too hot'], ['cold', '🥶 Too cold'], ['birth', '👶 Positive feedback: childbirth']], function (t) { cur = t; build(); });
      host.insertAdjacentHTML('beforeend', '<div class="labrow"><div class="labmain"></div><div class="labside"></div></div><div class="labp"></div>');
      var SC = {
        hot: [
          { t: 'You run laps on a hot day. Your body temperature <b>rises above the set point</b>. That change is the <b>stimulus</b>.', b: 0, temp: 100.8 },
          { t: 'Temperature <b>receptors</b> in the skin sense the change and send the information to the control center.', b: 1, temp: 100.8, s: ['', 'skin senses heat'] },
          { t: 'The <b>control center</b> (the brain) compares 100.8°F with the set point, 98.6°F, and decides what to do. It signals the effectors.', b: 2, temp: 100.8, s: ['', '', 'brain compares'] },
          { t: '<b>Effectors</b> respond: <b>sweat glands</b> make sweat that cools you as it evaporates, and the <b>blood vessels in the skin widen</b> to let heat out (your face turns red).', b: 3, temp: 100.2, s: ['', '', '', 'sweat, vessels widen'] },
          { t: 'The <b>response</b>: your temperature falls back toward 98.6°F.', b: 4, temp: 99.2, s: ['', '', '', '', 'temp falls'] },
          { t: 'Back at the set point, the stimulus is gone, so the effectors slow down. The correction <b>reversed</b> the change: that is <b>negative feedback</b>, and it keeps the correction from going too far.', b: -1, temp: 98.6, s: ['', '', '', '', 'back to 98.6°F'] }
        ],
        cold: [
          { t: 'You wait for the bus in the snow. Your body temperature <b>drops below the set point</b>: the <b>stimulus</b>.', b: 0, temp: 96.4 },
          { t: 'Temperature <b>receptors</b> in the skin sense the cold and send the information to the control center.', b: 1, temp: 96.4, s: ['', 'skin senses cold'] },
          { t: 'The <b>control center</b> (the brain) compares 96.4°F with the set point, 98.6°F, and signals the effectors.', b: 2, temp: 96.4, s: ['', '', 'brain compares'] },
          { t: '<b>Effectors</b> respond: the <b>blood vessels in the skin narrow</b> to keep warm blood deep inside, and your <b>skeletal muscles shiver</b>. Muscle contractions make heat (Unit 4).', b: 3, temp: 97.2, s: ['', '', '', 'vessels narrow, shiver'] },
          { t: 'The <b>response</b>: your temperature rises back toward 98.6°F.', b: 4, temp: 98.1, s: ['', '', '', '', 'temp rises'] },
          { t: 'Back at the set point, the shivering stops. The change was <b>reversed</b>: <b>negative feedback</b>.', b: -1, temp: 98.6, s: ['', '', '', '', 'back to 98.6°F'] }
        ],
        birth: [
          { t: 'During childbirth, the baby presses against the bottom of the uterus. That stretch is the <b>stimulus</b>.', b: 0, f: 1 },
          { t: '<b>Receptors</b> sense the stretch and send the message to the brain (the <b>control center</b>).', b: 1, f: 1, s: ['', 'senses stretch'] },
          { t: 'The brain releases the hormone <b>oxytocin</b>.', b: 2, f: 2, s: ['', '', 'oxytocin out'] },
          { t: 'Oxytocin makes the uterus muscle (the <b>effector</b>) contract <b>harder</b>.', b: 3, f: 3, s: ['', '', '', 'stronger contractions'] },
          { t: 'The <b>response</b> pushes the baby down even more, which causes even more stretch, so even more oxytocin. The change gets <b>bigger</b>, not smaller: <b>positive feedback</b>.', b: 4, f: 4, s: ['', '', '', '', 'more stretch'] },
          { t: 'The loop keeps building until the baby is born. Then the stretch stops and the loop ends. Positive feedback is rare and short (other example from your notes: <b>blood clotting</b>).', b: -1, f: 5, s: ['', '', '', '', 'baby born: loop ends'] }
        ]
      };
      function build() {
        if (P) P.stop();
        var main = $(host, '.labmain'), side = $(host, '.labside');
        main.innerHTML = loopSvg();
        side.innerHTML = cur === 'birth' ? '<div class="ls2">Contraction strength</div><div class="vbar"><i id="fb" style="height:10%"></i></div>' : thermo(98.6, 95, 102);
        var pl = $(host, '.labp'); pl.innerHTML = '';
        P = player(pl, SC[cur], function (st) {
          main.querySelectorAll('.lbox').forEach(function (g, j) { g.classList.toggle('on', j === st.b); g.classList.toggle('done', st.b < 0 || j < st.b); });
          main.querySelectorAll('.lar').forEach(function (a, j) { a.classList.toggle('on', j === st.b - 1 || (st.b < 0 && j === 4)); });
          main.querySelectorAll('[data-s]').forEach(function (t, j) { t.textContent = (st.s && st.s[j]) || ''; });
          if (cur === 'birth') { var fb = document.getElementById('fb'); if (fb) fb.style.height = (st.f / 5 * 100) + '%'; }
          else side.innerHTML = thermo(st.temp, 95, 102);
        }, k);
        P.go(0);
      }
      build();
    }
  };

  /* ---------- 2. Unit 2: rule of nines ---------- */
  var DEG = ['none', '1st degree', '2nd degree', '3rd degree'], DCOL = ['#2a3058', '#f7c98b', '#f08a5d', '#6e6a70'];
  function figure(cx, side) {      // zones: [id, name, percent, svg shape]
    var z = [], f = side === 'front' ? 'Front of the ' : 'Back of the ';
    z.push([side + '-head', f + 'head', 4.5, '<circle cx="' + cx + '" cy="48" r="28"/>']);
    z.push([side + '-trunk', (side === 'front' ? 'Front' : 'Back') + ' of the torso', 18, '<rect x="' + (cx - 36) + '" y="82" width="72" height="124" rx="12"/>']);
    z.push([side + '-larm', f + (side === 'front' ? 'right arm' : 'left arm'), 4.5, '<rect x="' + (cx - 66) + '" y="86" width="26" height="128" rx="12"/>']);
    z.push([side + '-rarm', f + (side === 'front' ? 'left arm' : 'right arm'), 4.5, '<rect x="' + (cx + 40) + '" y="86" width="26" height="128" rx="12"/>']);
    z.push([side + '-lleg', f + (side === 'front' ? 'right leg' : 'left leg'), 9, '<rect x="' + (cx - 34) + '" y="' + (side === 'front' ? 224 : 210) + '" width="31" height="' + (side === 'front' ? 150 : 164) + '" rx="12"/>']);
    z.push([side + '-rleg', f + (side === 'front' ? 'left leg' : 'right leg'), 9, '<rect x="' + (cx + 3) + '" y="' + (side === 'front' ? 224 : 210) + '" width="31" height="' + (side === 'front' ? 150 : 164) + '" rx="12"/>']);
    if (side === 'front') z.push(['front-groin', 'Groin', 1, '<rect x="' + (cx - 14) + '" y="208" width="28" height="13" rx="5"/>']);
    return z;
  }
  var ZONES = figure(130, 'front').concat(figure(390, 'back'));
  var CASES = [
    ['Both arms, 2nd degree', { 'front-larm': 2, 'front-rarm': 2, 'back-larm': 2, 'back-rarm': 2 }, 0],
    ['Right arm, 3rd degree', { 'front-larm': 3, 'back-rarm': 3 }, 0],
    ['Both arms and the chest, 2nd degree', { 'front-larm': 2, 'front-rarm': 2, 'back-larm': 2, 'back-rarm': 2, 'front-trunk': 2 }, 0],
    ['Tanning booth: 1st degree over 90%', { 'front-head': 1, 'back-head': 1, 'front-trunk': 1, 'back-trunk': 1, 'front-larm': 1, 'front-rarm': 1, 'back-larm': 1, 'back-rarm': 1, 'front-lleg': 1, 'front-rleg': 1, 'back-lleg': 1, 'back-rleg': 1 }, 0],
    ['Class review: 1 arm 3rd + front of the legs 2nd', { 'front-larm': 3, 'back-rarm': 3, 'front-lleg': 2, 'front-rleg': 2 }, 0]
  ];
  L.nines = {
    name: 'Rule of nines lab', emoji: '🔥', sec: 'burncancer', sub: 'Tap the body to burn areas and check if it is critical',
    lead: 'The <b>rule of nines</b> splits the body into areas of about <b>9%</b>: the head 9%, each arm 9% (front and back), each leg 18%, the front of the torso 18%, and the back of the torso 18%. Tap an area to change its burn (none → 1st → 2nd → 3rd degree), or try a case from class.',
    run: function (host, k) {
      var burn = {}, hf = false;
      var s = '<svg viewBox="0 0 520 400" class="labsvg nines" role="group" aria-label="Body front and back. Tap an area to change its burn.">' +
        '<text x="130" y="396" text-anchor="middle" class="ls">FRONT</text><text x="390" y="396" text-anchor="middle" class="ls">BACK</text>';
      ZONES.forEach(function (z) { s += '<g class="zone" data-z="' + z[0] + '" tabindex="0" role="button" aria-label="' + z[1] + ', ' + z[2] + ' percent">' + z[3] + '</g>'; });
      s += '</svg>';
      host.insertAdjacentHTML('beforeend', '<div class="labrow"><div class="labmain">' + s + '<div class="legend">' + DEG.map(function (d, j) { return '<span><i style="background:' + DCOL[j] + '"></i>' + (j ? d : 'not burned') + '</span>'; }).join('') + '</div></div>' +
        '<div class="labside wide"><div class="small"><b>Try a case from class:</b></div><div class="cases">' + CASES.map(function (c, j) { return '<button type="button" class="btn sm" data-c="' + j + '">' + c[0] + '</button>'; }).join('') + '<button type="button" class="btn sm" data-c="x">Clear</button></div>' +
        '<label class="small hfl"><input type="checkbox" id="hf"> The 3rd-degree burn includes a hand or foot</label><div class="ninesout" aria-live="polite"></div></div></div>');
      function paint() {
        host.querySelectorAll('.zone').forEach(function (g) { var d = burn[g.getAttribute('data-z')] || 0, z = ZONES.filter(function (x) { return x[0] === g.getAttribute('data-z'); })[0]; g.style.fill = DCOL[d]; g.setAttribute('aria-label', z[1] + ', ' + z[2] + ' percent, ' + (d ? DEG[d] : 'not burned')); });
        var tot = [0, 0, 0, 0]; ZONES.forEach(function (z) { tot[burn[z[0]] || 0] += z[2]; });
        var face3 = burn['front-head'] === 3, any3limb = ['front-larm', 'front-rarm', 'back-larm', 'back-rarm', 'front-lleg', 'front-rleg', 'back-lleg', 'back-rleg'].some(function (id) { return burn[id] === 3; });
        $(host, '.hfl').style.display = any3limb ? '' : 'none';
        var r = [], f = function (n) { return (Math.round(n * 10) / 10) + '%'; };
        if (tot[2] > 25) r.push('over 25% of the body has 2nd-degree burns (' + f(tot[2]) + ')');
        if (tot[3] > 10) r.push('over 10% of the body has 3rd-degree burns (' + f(tot[3]) + ')');
        if (face3) r.push('3rd-degree burns of the face');
        if (any3limb && hf) r.push('3rd-degree burns of the hands or feet');
        var t = '<table class="ntab"><tr><td>1st degree</td><td>' + f(tot[1]) + '</td></tr><tr><td>2nd degree</td><td>' + f(tot[2]) + '</td></tr><tr><td>3rd degree</td><td>' + f(tot[3]) + '</td></tr><tr><th>Total burned</th><th>' + f(tot[1] + tot[2] + tot[3]) + '</th></tr></table>';
        var verdict = r.length ? '<p class="crit bad">🚨 <b>Critical.</b> ' + r.map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1); }).join('. ') + '.</p>'
          : (tot[1] + tot[2] + tot[3] ? '<p class="crit ok">✅ <b>Not critical</b> by the three rules in your notes: over 25% 2nd degree, over 10% 3rd degree, or 3rd degree of the face, hands, or feet.' + (tot[1] && !tot[2] && !tot[3] ? ' First-degree burns damage only the epidermis and heal in 2 to 3 days.' : '') + '</p>' : '<p class="small">Tap an area of the body, or pick a case.</p>');
        if (!r.length && tot[2] && tot[3]) verdict += '<p class="small tnote">📝 <b>Ask your teacher:</b> your class review game marked "1 arm 3rd degree, front of the legs 2nd degree" as critical, even though neither limit is reached by itself (9% 3rd, 18% 2nd). Your teacher may add the 2nd- and 3rd-degree areas together.</p>';
        if (face3) verdict += '<p class="small">Facial burns are dangerous because the airways can be burned.</p>';
        $(host, '.ninesout').innerHTML = t + verdict;
      }
      function hit(g) { var id = g.getAttribute('data-z'); burn[id] = ((burn[id] || 0) + 1) % 4; paint(); }
      host.querySelectorAll('.zone').forEach(function (g) { g.onclick = function () { hit(g); }; g.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(g); } }; });
      host.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { var c = b.getAttribute('data-c'); burn = c === 'x' ? {} : JSON.parse(JSON.stringify(CASES[+c][1])); hf = false; $(host, '#hf').checked = false; paint(); }; });
      $(host, '#hf').onchange = function () { hf = this.checked; paint(); };
      paint();

      /* 2026-12-13 "Add it up" practice (Colleen: yes, ask students to add regions together) */
      var AREAS = [
        ['the head', ['front-head', 'back-head']], ['the face (front of the head)', ['front-head']],
        ['the right arm (hand not burned)', ['front-larm', 'back-rarm']], ['the left arm (hand not burned)', ['front-rarm', 'back-larm']],
        ['the front of the torso (chest and belly)', ['front-trunk']], ['the back of the torso', ['back-trunk']],
        ['the right leg (foot not burned)', ['front-lleg', 'back-rleg']], ['the left leg (foot not burned)', ['front-rleg', 'back-lleg']],
        ['the front of both legs (feet not burned)', ['front-lleg', 'front-rleg']], ['the groin', ['front-groin']]
      ];
      function pct(ids) { return ids.reduce(function (t, id) { return t + ZONES.filter(function (z) { return z[0] === id; })[0][2]; }, 0); }
      function fmt(n) { return (Math.round(n * 10) / 10) + '%'; }
      host.insertAdjacentHTML('beforeend', '<div class="addup"><h3>🧮 Practice: add it up</h3><p class="small">A new patient comes in. Add up the burned areas yourself, then decide if the burns are critical.</p><div class="labctl"><button type="button" class="btn primary" id="aunew">New patient</button></div><div id="aubox" aria-live="polite"></div></div>');
      var cur = null;
      function newCase() {
        var pool = AREAS.slice(), pick = [], used = {};
        while (pick.length < 2 + Math.floor(Math.random() * 2) && pool.length) {
          var a = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
          if (a[1].some(function (id) { return used[id]; })) continue;
          a[1].forEach(function (id) { used[id] = 1; });
          pick.push([a[0], a[1], Math.random() < 0.5 ? 2 : 3]);
        }
        burn = {}; hf = false; $(host, '#hf').checked = false;
        pick.forEach(function (p) { p[1].forEach(function (id) { burn[id] = p[2]; }); });
        paint();
        var t2 = 0, t3 = 0; pick.forEach(function (p) { if (p[2] === 2) t2 += pct(p[1]); else t3 += pct(p[1]); });
        cur = { pick: pick, t2: t2, t3: t3, step: 0 };
        $(host, '#aubox').innerHTML = '<p>The patient has ' + pick.map(function (p) { return '<b>' + (p[2] === 2 ? '2nd' : '3rd') + '-degree</b> burns on ' + p[0]; }).join(', and ') + '. The body picture above shows them.</p>' +
          '<label class="small" for="auin" id="auq"></label><div class="labctl"><input type="number" id="auin" inputmode="decimal" step="0.5" min="0" max="100" style="width:110px;font-size:18px;padding:8px;border-radius:8px"> <span>%</span><button type="button" class="btn primary" id="auchk">Check</button></div><div id="aufb"></div>';
        ask();
      }
      function work(deg) { var ps = cur.pick.filter(function (p) { return p[2] === deg; }); return ps.length ? ps.map(function (p) { return p[0].replace(/^the /, '').replace(/ \(.*\)$/, '') + ' ' + fmt(pct(p[1])); }).join(' + ') + ' = <b>' + fmt(deg === 2 ? cur.t2 : cur.t3) + '</b>' : 'none = <b>0%</b>'; }
      function ask() {
        var q = $(host, '#auq'), inp = $(host, '#auin');
        if (cur.step < 2) {
          q.innerHTML = 'Step ' + (cur.step + 1) + ' of 3: What percent of the body has <b>' + (cur.step ? '3rd' : '2nd') + '-degree</b> burns?';
          inp.value = ''; inp.disabled = false; $(host, '#auchk').disabled = false; inp.focus();
          return;
        }
        inp.parentNode.style.display = 'none';
        q.innerHTML = 'Step 3 of 3: Are these burns <b>critical</b>?';
        $(host, '#aufb').insertAdjacentHTML('beforeend', '<div class="choices" id="aucr"><button type="button" class="choice" data-a="1">Yes, critical</button><button type="button" class="choice" data-a="0">No, not critical</button></div>');
        var face = cur.pick.some(function (p) { return p[2] === 3 && p[1].indexOf('front-head') >= 0; });
        var why = []; if (cur.t2 > 25) why.push('over 25% has 2nd-degree burns (' + fmt(cur.t2) + ')'); if (cur.t3 > 10) why.push('over 10% has 3rd-degree burns (' + fmt(cur.t3) + ')'); if (face) why.push('there are 3rd-degree burns of the face');
        var crit = why.length > 0;
        $(host, '#aucr').querySelectorAll('.choice').forEach(function (b) {
          b.onclick = function () {
            var ok = (b.getAttribute('data-a') === '1') === crit;
            $(host, '#aucr').querySelectorAll('.choice').forEach(function (x) { x.disabled = true; x.classList.add((x.getAttribute('data-a') === '1') === crit ? 'right' : x === b ? 'wrong' : 'dim'); });
            var msg = (ok ? '✅ ' : '❌ ') + (crit ? '<b>Critical</b>, because ' + why.join(', and ') + '.' : '<b>Not critical</b> by the three rules in your notes: 2nd degree is not over 25%, 3rd degree is not over 10%, and there is no 3rd-degree burn of the face, hands, or feet.');
            if (!crit && cur.t2 && cur.t3) msg += ' <span class="small">(Your class review game also counted a mix of 2nd- and 3rd-degree burns as critical once; ask your teacher which way to answer on a test.)</span>';
            $(host, '#aufb').insertAdjacentHTML('beforeend', '<p>' + msg + ' ' + k.say(msg.replace(/<[^>]+>/g, '').replace(/[✅❌]/g, '')) + '</p>');
            var nb = $(host, '#aunew'); nb.textContent = 'Next patient'; nb.focus();
          };
        });
      }
      $(host, '#aunew').onclick = newCase;
      host.addEventListener('click', function (e) {
        if (!e.target.closest || !e.target.closest('#auchk') || !cur || cur.step > 1) return;
        var inp = $(host, '#auin'), v = parseFloat(inp.value), want = cur.step ? cur.t3 : cur.t2;
        if (isNaN(v)) { inp.focus(); return; }
        var ok = Math.abs(v - want) < 0.01;
        $(host, '#aufb').insertAdjacentHTML('beforeend', '<p>' + (ok ? '✅ Yes. ' : '❌ Not quite (you said ' + fmt(v) + '). ') + (cur.step ? '3rd' : '2nd') + ' degree: ' + work(cur.step ? 3 : 2) + '</p>');
        cur.step++; ask();
      });
      host.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'auin') { e.preventDefault(); $(host, '#auchk').click(); } });
    }
  };

  /* ---------- 3. Unit 2: how deep is the burn? (on the skin-block picture) ---------- */
  function findPic(key) { var out = null; (AN.units || []).forEach(function (u) { u.sections.forEach(function (s) { if (s.pics && s.pics[key]) out = s.pics[key]; }); }); return out; }
  L.burndepth = {
    name: 'How deep is the burn?', emoji: '🩹', sec: 'burncancer', sub: 'See which skin layers each burn damages',
    lead: 'Burns are named by <b>how deep</b> they go. Pick a burn and see which layers of the skin are damaged.',
    run: function (host, k) {
      var P = findPic('skinblock'); if (!P) { host.innerHTML = '<p>Picture not found.</p>'; return; }
      var sp = {}; P.spots.forEach(function (x) { sp[x[0]] = sp[x[0]] || x[1]; });
      var epi = sp.epi || sp.epidermis, der = sp.dermis;
      var INFO = {
        1: ['1st degree', '#f2668b', 'Only the <b>epidermis</b> is damaged. The skin is red and swollen, with temporary discomfort. It can regenerate and heals in 2 to 3 days.'],
        2: ['2nd degree', '#f08a5d', 'The <b>epidermis and the upper dermis</b> are damaged. The skin is red with <b>blisters</b> and it is painful. It can regenerate, with no scarring if infection does not occur.'],
        3: ['3rd degree', '#3a3640', 'The <b>entire skin</b> is destroyed (epidermis and all of the dermis). The burn is gray-white or black. It is <b>not painful</b> because the nerve endings are destroyed. It cannot regenerate: skin grafts are needed.']
      };
      host.insertAdjacentHTML('beforeend', '<div class="tabs wrap">' + [1, 2, 3].map(function (d) { return '<button type="button" class="mode' + (d === 1 ? ' on' : '') + '" data-d="' + d + '">' + INFO[d][0] + '</button>'; }).join('') + '</div>' +
        '<div class="diawrap"><svg class="photo" viewBox="0 0 ' + P.w + ' ' + P.h + '" role="img" aria-label="Skin block with the burned layers shaded"><image href="' + P.img + '" width="' + P.w + '" height="' + P.h + '"/>' +
        '<defs><clipPath id="updermis"><rect x="0" y="0" width="' + P.w + '" height="' + Math.round(P.h * 0.45) + '"/></clipPath></defs><g id="burnov"></g></svg></div><div class="infobox" aria-live="polite"></div>');
      function show(d) {
        var c = INFO[d][1], ov = '';
        if (epi) ov += '<path d="' + epi + '" style="fill:' + c + ';opacity:.7;stroke:none;pointer-events:none"/>';
        if (der && d === 2) ov += '<path d="' + der + '" clip-path="url(#updermis)" style="fill:' + c + ';opacity:.6;stroke:none;pointer-events:none"/>';
        if (der && d === 3) ov += '<path d="' + der + '" style="fill:' + c + ';opacity:.8;stroke:none;pointer-events:none"/>';
        $(host, '#burnov').innerHTML = ov;
        var t = '<b>' + INFO[d][0] + '.</b> ' + INFO[d][2];
        $(host, '.infobox').innerHTML = t + ' ' + k.say(t.replace(/<[^>]+>/g, ''));
      }
      host.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { host.querySelectorAll('[data-d]').forEach(function (x) { x.classList.toggle('on', x === b); }); show(+b.getAttribute('data-d')); }; });
      show(1);
    }
  };

  /* ---------- 4. Unit 3.2: calcium balance (PTH and calcitonin) ---------- */
  function caSvg(st) {
    var lvl = st.ca, y = 250 - lvl * 2.1, col = lvl < 40 ? '#4ab0f5' : lvl > 60 ? '#f2668b' : '#3ecf8e';
    var s = '<svg viewBox="0 0 640 300" class="labsvg" role="img" aria-label="Blood calcium level and the glands, bone, and kidneys">';
    // blood calcium gauge
    s += '<text x="85" y="20" text-anchor="middle" class="lt">Blood Ca²⁺</text><rect x="60" y="35" width="50" height="215" rx="10" fill="#1d2140" stroke="#5b648f" stroke-width="3"/>' +
      '<rect x="60" y="' + (250 - 60 * 2.1) + '" width="50" height="' + (20 * 2.1) + '" fill="#3ecf8e" opacity=".18"/><text x="54" y="' + (250 - 50 * 2.1 + 4) + '" text-anchor="end" class="ls">normal</text>' +
      '<rect x="66" y="' + y + '" width="38" height="' + (247 - y) + '" rx="7" fill="' + col + '" style="transition:all .8s"/>';
    // glands
    s += '<g class="org' + (st.g === 'thy' ? ' on' : '') + '"><path d="M200,60 q-30,-25 -45,5 q-10,30 25,35 q12,0 20,-12 q8,12 20,12 q35,-5 25,-35 q-15,-30 -45,-5Z" fill="#b07ad9"/><text x="200" y="125" text-anchor="middle" class="ls">thyroid (purple)</text></g>';
    s += '<g class="org' + (st.g === 'para' ? ' on' : '') + '"><circle cx="170" cy="62" r="7" fill="#f5c537"/><circle cx="230" cy="62" r="7" fill="#f5c537"/><circle cx="172" cy="86" r="7" fill="#f5c537"/><circle cx="228" cy="86" r="7" fill="#f5c537"/><text x="200" y="144" text-anchor="middle" class="ls">parathyroids (yellow dots)</text></g>';
    if (st.h) s += '<text x="200" y="172" text-anchor="middle" class="lt hormone">' + st.h + ' →</text>';
    // bone
    s += '<g class="org' + (st.bone ? ' on' : '') + '"><rect x="300" y="40" width="180" height="110" rx="20" fill="#e9dcc0"/><text x="390" y="168" text-anchor="middle" class="ls">bone</text>';
    if (st.bone === 'clast') s += '<ellipse cx="350" cy="95" rx="30" ry="18" fill="#c75c8a"/><text x="350" y="99" text-anchor="middle" class="ls" fill="#fff">clast</text><path d="M385,85 q20,-10 40,0 q-10,22 -40,0Z" fill="#9b8a6a"/>' + [0, 1, 2, 3].map(function (j) { return '<circle class="cadot up" cx="' + (420 + j * 14) + '" cy="' + (70 + j * 8) + '" r="6" fill="#f5c537"/>'; }).join('');
    if (st.bone === 'blast') s += '<ellipse cx="350" cy="95" rx="30" ry="18" fill="#4ab0f5"/><text x="350" y="99" text-anchor="middle" class="ls">blast</text><rect x="395" y="80" width="50" height="30" rx="6" fill="#cdb98f"/>' + [0, 1, 2, 3].map(function (j) { return '<circle class="cadot down" cx="' + (400 + j * 14) + '" cy="' + (60 + j * 4) + '" r="6" fill="#f5c537"/>'; }).join('');
    s += '</g>';
    // kidneys
    s += '<g class="org' + (st.kid ? ' on' : '') + '"><path d="M540,60 q-35,0 -35,45 q0,45 35,45 q15,0 12,-20 q-12,-25 0,-50 q3,-20 -12,-20Z" fill="#a8574f"/><path d="M590,60 q35,0 35,45 q0,45 -35,45 q-15,0 -12,-20 q12,-25 0,-50 q-3,-20 12,-20Z" fill="#a8574f"/><text x="565" y="168" text-anchor="middle" class="ls">kidneys</text>';
    if (st.kid) s += '<text x="565" y="195" text-anchor="middle" class="ls">' + (st.kid === 'keep' ? 'keep Ca²⁺ in the blood' : 'send Ca²⁺ into urine') + '</text>';
    s += '</g>';
    if (st.note) s += '<text x="390" y="250" text-anchor="middle" class="lt">' + st.note + '</text>';
    return s + '</svg>';
  }
  L.calcium = {
    name: 'Calcium balance lab', emoji: '⚖️', sec: 'bonegrow', sub: 'PTH and calcitonin keep blood calcium normal',
    lead: 'Your bones are a <b>calcium bank</b>. Two hormones keep blood calcium in the normal range using <b>negative feedback</b>. Pick a situation and press Play.',
    run: function (host, k) {
      var cur = 'low', P;
      tabs(host, [['low', '⬇️ Blood calcium too low'], ['high', '⬆️ Blood calcium too high']], function (t) { cur = t; build(); });
      host.insertAdjacentHTML('beforeend', '<div class="diawrap labpic"></div><div class="labp"></div>');
      var SC = {
        low: [
          { t: 'Blood calcium <b>drops below normal</b> (for example, not enough calcium in your food).', ca: 28 },
          { t: 'The <b>parathyroid glands</b> sense it and release <b>parathyroid hormone (PTH)</b>.', ca: 28, g: 'para', h: 'PTH' },
          { t: 'PTH <b>stimulates osteoclasts</b>. They break down bone matrix (<b>bone reabsorption</b>), releasing calcium (Ca²⁺) into the blood.', ca: 36, g: 'para', h: 'PTH', bone: 'clast' },
          { t: 'PTH also makes the <b>kidney tubules reabsorb calcium</b> back into the blood instead of losing it in urine.', ca: 44, g: 'para', h: 'PTH', bone: 'clast', kid: 'keep' },
          { t: 'Blood calcium rises <b>back to normal</b>, so PTH release slows down. The change was reversed: <b>negative feedback</b>. Memory trick: P<b>T</b>H <b>T</b>akes calcium out of bone.', ca: 50, note: 'back to normal' }
        ],
        high: [
          { t: 'Blood calcium <b>rises above normal</b>.', ca: 74 },
          { t: 'The <b>thyroid gland</b> senses it and releases <b>calcitonin</b>.', ca: 74, g: 'thy', h: 'calcitonin' },
          { t: 'Calcitonin <b>slows bone reabsorption</b> and <b>increases osteoblast activity</b>: osteoblasts build new bone matrix and deposit calcium into the bone.', ca: 66, g: 'thy', h: 'calcitonin', bone: 'blast' },
          { t: 'The <b>kidney tubules</b> send the extra calcium out in the <b>urine</b>.', ca: 58, g: 'thy', h: 'calcitonin', bone: 'blast', kid: 'out' },
          { t: 'Blood calcium falls <b>back to normal</b>, so calcitonin release slows down: <b>negative feedback</b>. Memory trick: calci<b>TONE</b>-in <b>TONES DOWN</b> blood calcium.', ca: 50, note: 'back to normal' }
        ]
      };
      function build() {
        if (P) P.stop();
        var pic = $(host, '.labpic'), pl = $(host, '.labp'); pl.innerHTML = '';
        P = player(pl, SC[cur], function (st) { pic.innerHTML = caSvg(st); }, k);
        P.go(0);
      }
      build();
    }
  };
})();

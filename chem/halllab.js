/* asl.cool/chem: The Crowded Hallway, a hands-on lab (Unit 1: gas pressure). Gas pressure is particles bumping the
   walls. A school hallway between classes is the familiar version: more students, a narrower hallway (half of it
   closed off), or everyone hurrying before the bell = more bumps into the lockers. Students PREDICT each change
   (more / fewer / same bumps), then watch the bump meter, then see the gas law it matches. Then the same hallway
   becomes a gas container (add gas, squeeze the volume, heat it) with the meter in atm. The meter is measured from
   the simulation itself (impulse on the walls per simulated second), not made up. */
(function () {
  'use strict';
  var C = window.Chem;
  var X0 = 20, X1 = 560, Y0 = 40, FULL = 170, raf = 0;
  var S = null;     // the simulation state
  function sim(n, speed, H) {
    var cols = ['#f472b6', '#60a5fa', '#facc15', '#34d399', '#a78bfa', '#fb923c', '#f87171', '#2dd4bf'];
    S = { H: H, Ht: H, speed: speed, p: [], hits: [], imp: 0, t: 0, win: [], flashes: [] };
    for (var i = 0; i < n; i++) addP(cols[i % cols.length]);
  }
  function addP(c) { var a = Math.random() * Math.PI * 2; S.p.push({ x: X0 + 20 + Math.random() * (X1 - X0 - 40), y: Y0 + 12 + Math.random() * (S.H - 24), a: a, c: c || ['#f472b6', '#60a5fa', '#facc15', '#34d399', '#a78bfa', '#fb923c'][S.p.length % 6] }); }
  function step(dt) {
    S.H += (S.Ht - S.H) * Math.min(1, dt * 4);
    var v = S.speed * 120, r = 8, bot = Y0 + S.H, imp = 0;
    S.p.forEach(function (q) {
      var vx = Math.cos(q.a) * v, vy = Math.sin(q.a) * v;
      q.x += vx * dt; q.y += vy * dt;
      var hit = 0;
      if (q.x < X0 + r) { q.x = X0 + r; vx = Math.abs(vx); hit = 1; S.flashes.push([X0, q.y, 1]); }
      if (q.x > X1 - r) { q.x = X1 - r; vx = -Math.abs(vx); hit = 1; S.flashes.push([X1, q.y, 1]); }
      if (q.y < Y0 + r) { q.y = Y0 + r; vy = Math.abs(vy); hit = 1; S.flashes.push([q.x, Y0, 1]); }
      if (q.y > bot - r) { q.y = bot - r; vy = -Math.abs(vy); hit = 1; S.flashes.push([q.x, bot, 1]); }
      if (hit) { imp += v; q.a = Math.atan2(vy, vx) + (Math.random() - 0.5) * 0.3; }
    });
    S.t += dt; S.win.push([S.t, imp]);
    while (S.win.length && S.win[0][0] < S.t - 5) S.win.shift();
    S.flashes.forEach(function (f) { f[2] -= dt * 3; }); S.flashes = S.flashes.filter(function (f) { return f[2] > 0; });
  }
  /* impulse per simulated second, scaled so 12 students walking in the full hallway = 1.0 */
  function reading() { if (!S.win.length) return 0; var span = Math.max(0.5, S.t - S.win[0][0]), s = 0; S.win.forEach(function (w) { s += w[1]; }); return s / span / BASE * (2 * (X1 - X0 + FULL)) / (2 * (X1 - X0 + S.H)); }
  var BASE = 1;
  (function cal() {     // the steady-state value of the formula for 12 particles, speed 1, full height (2D: impulse rate ∝ n·v²/area × perimeter-ish; measured once)
    sim(12, 1, FULL); var tot = 0; for (var i = 0; i < 30000; i++) { step(1 / 60); tot += S.win[S.win.length - 1][1]; } BASE = tot / S.t;
  })();
  function draw(gas) {
    var h = '', bot = Y0 + S.H;
    if (!gas) {
      for (var x = X0; x < X1; x += 30) { h += '<rect x="' + x + '" y="' + (Y0 - 30) + '" width="28" height="28" rx="2" fill="#1e3a8a" stroke="#0f172a"/><rect x="' + (x + 20) + '" y="' + (Y0 - 18) + '" width="3" height="6" fill="#94a3b8"/>'; h += '<rect x="' + x + '" y="' + (Y0 + FULL + 2) + '" width="28" height="28" rx="2" fill="#1e3a8a" stroke="#0f172a"/>'; }
      h += '<rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + S.H.toFixed(1) + '" fill="#3f3a35"/>';
      if (S.H < FULL - 2) { for (var cx = X0 + 10; cx < X1; cx += 34) h += '<text x="' + cx + '" y="' + (bot + 24).toFixed(1) + '" font-size="20">🚧</text>'; }
      h += '<line x1="' + X0 + '" y1="' + Y0 + '" x2="' + X1 + '" y2="' + Y0 + '" stroke="#cbd5e1" stroke-width="3"/><line x1="' + X0 + '" y1="' + bot.toFixed(1) + '" x2="' + X1 + '" y2="' + bot.toFixed(1) + '" stroke="#f59e0b" stroke-width="3"/>';
      h += '<line x1="' + X0 + '" y1="' + Y0 + '" x2="' + X0 + '" y2="' + bot.toFixed(1) + '" stroke="#cbd5e1" stroke-width="3"/><line x1="' + X1 + '" y1="' + Y0 + '" x2="' + X1 + '" y2="' + bot.toFixed(1) + '" stroke="#cbd5e1" stroke-width="3"/>';
    } else {
      h += '<rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + S.H.toFixed(1) + '" fill="#172042"/><rect x="' + (X0 - 4) + '" y="' + (Y0 - 4) + '" width="' + (X1 - X0 + 8) + '" height="' + (S.H + 8).toFixed(1) + '" fill="none" stroke="#94a3b8" stroke-width="4" rx="4"/>';
      h += '<rect x="' + X0 + '" y="' + bot.toFixed(1) + '" width="' + (X1 - X0) + '" height="10" fill="#64748b"/><rect x="' + ((X0 + X1) / 2 - 6) + '" y="' + (bot + 10).toFixed(1) + '" width="12" height="' + (Y0 + FULL + 40 - bot).toFixed(1) + '" fill="#475569"/>';
      if (S.speed > 1.2) h += '<text x="' + ((X0 + X1) / 2) + '" y="' + (Y0 - 8) + '" text-anchor="middle" font-size="18">🔥🔥🔥</text>';
    }
    S.flashes.forEach(function (f) { h += '<circle cx="' + f[0].toFixed(1) + '" cy="' + f[1].toFixed(1) + '" r="' + (4 + (1 - f[2]) * 10).toFixed(1) + '" fill="none" stroke="#fb923c" stroke-width="2.5" opacity="' + f[2].toFixed(2) + '"/>'; });
    S.p.forEach(function (q) {
      if (gas) h += '<circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="6" fill="#60a5fa" stroke="#bfdbfe"/>' + (S.speed > 1.2 ? '<line x1="' + q.x.toFixed(1) + '" y1="' + q.y.toFixed(1) + '" x2="' + (q.x - Math.cos(q.a) * 14).toFixed(1) + '" y2="' + (q.y - Math.sin(q.a) * 14).toFixed(1) + '" stroke="#60a5fa" stroke-width="2" opacity=".5"/>' : '');
      else h += '<circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="8" fill="' + q.c + '" stroke="#0007"/><circle cx="' + (q.x - Math.cos(q.a) * 6).toFixed(1) + '" cy="' + (q.y - Math.sin(q.a) * 6).toFixed(1) + '" r="4" fill="#1f2937"/>' + (S.speed > 1.2 ? '<text x="' + q.x.toFixed(1) + '" y="' + (q.y - 10).toFixed(1) + '" text-anchor="middle" font-size="9">💨</text>' : '');
    });
    return '<svg viewBox="0 0 580 ' + (gas ? 260 : 250) + '" role="img" aria-label="' + (gas ? 'gas container' : 'hallway') + '">' + h + '</svg>';
  }
  /* the challenges: [setup text, change text, apply(), expected 'up'|'down'|'same', law] */
  var HALL = [
    { q: 'The hallway has 12 students walking. <b>Another class lets out: 12 more students</b> pour in. The bumps into the lockers will…', go: 'Let them in', ap: function () { for (var i = 0; i < 12; i++) addP(); }, ans: 'up', why: 'More students in the same space = more bumps. Twice the students, about twice the bumps.', law: 'More gas particles → more pressure (more n, more P, when V and T stay the same). In a stretchy balloon, more n makes the <b>volume</b> grow instead: that is <b>Avogadro’s law</b> (V and n).' },
    { q: 'Now the janitor <b>closes off half the hallway</b> with cones. Same students, half the space. The bumps will…', go: 'Close half the hallway', ap: function () { S.Ht = FULL / 2; }, ans: 'up', why: 'Same students, half the room: they reach a wall twice as often. Half the space → about twice the bumps.', law: 'Smaller volume → more pressure (Boyle’s law: V down, P up).' },
    { q: 'The bell is about to ring! <b>Everyone hurries.</b> Same students, same space. The bumps will…', go: '🔔 Hurry!', ap: function () { S.speed = 2; }, ans: 'up', why: 'Faster students hit the lockers more often AND harder.', law: 'Hotter gas = faster particles → more pressure (Gay-Lussac’s law: T up, P up).' }];
  var GAS = [
    { q: 'A container has 12 gas particles. You <b>pump in 12 more</b>. The pressure will…', go: '⛽ Pump in gas', ap: function () { for (var i = 0; i < 12; i++) addP(); }, ans: 'up', why: 'Twice the particles in the same space hit the walls about twice as often.', law: 'Like the class letting out. n up → P up.' },
    { q: 'Push the piston in so the gas has <b>half the volume</b>. The pressure will…', go: '⬆️ Push the piston', ap: function () { S.Ht = FULL / 2; }, ans: 'up', why: 'The same particles reach a wall twice as often.', law: 'Like the cones closing half the hallway. Boyle’s law: P₁V₁ = P₂V₂.' },
    { q: 'Now <b>heat</b> the gas. Same particles, same volume. The pressure will…', go: '🔥 Heat it', ap: function () { S.speed = 1.5; }, ans: 'up', why: 'Hotter particles move faster, so they hit more often and harder.', law: 'Like everyone hurrying before the bell. Gay-Lussac: P₁/T₁ = P₂/T₂ (Kelvin!).' },
    { q: 'Last one: <b>let half the gas out</b> through a valve. The pressure will…', go: '💨 Open the valve', ap: function () { S.p.splice(0, Math.floor(S.p.length / 2)); }, ans: 'down', why: 'Fewer particles = fewer hits on the walls.', law: 'Like half the students leaving for lunch. n down → P down.' }];
  var CSS = '<style>.hl svg{width:100%;height:auto;display:block}.hl .meter{display:flex;align-items:center;gap:10px;max-width:520px;margin:6px auto}.hl .bar{flex:1;height:18px;background:#1e2347;border:1px solid var(--line);border-radius:9px;overflow:hidden}.hl .bar i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#f59e0b,#ef4444);transition:width .3s}.hl .mv{font-weight:900;font-size:20px;min-width:110px;text-align:right}' +
    '.hl .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.hl .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.hl .fb{display:block;margin-top:6px;font-size:15px;padding:0}.hl .cmp{display:flex;gap:10px;justify-content:center;margin:6px 0}.hl .cmp div{background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:6px 12px;text-align:center}.hl .cmp span{display:block;font-size:11px;color:#a4aaca}.hl .cmp b{font-size:20px}</style>';
  C._hl = { run: function (n, sp, H, secs) { sim(n, sp, H); for (var i = 0; i < secs * 60; i++) step(1 / 60); return reading(); } };
  C.LAB_HALL = {
    id: 'halllab', title: 'The Crowded Hallway', icon: '🏫', unit: [1], lab: true,
    blurb: 'Gas pressure is particles bumping into the walls. So is a hallway between classes. Predict what makes more bumps, watch it happen, then do it with gas.',
    page: function (stage) {
      cancelAnimationFrame(raf);
      stage.innerHTML = CSS + '<div class="card hl"><div class="levelhead"><a class="back" href="#/unit/1">↩ Return to Unit 1</a><h2>🏫 The Crowded Hallway</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="hlM"><button class="chipbtn" data-m="0">🏫 Hallway</button><button class="chipbtn" data-m="1">🫧 Gas particles</button></div>' +
        '<div id="hlS"></div><div class="meter"><b id="hlML">Bumps</b><div class="bar"><i id="hlB"></i></div><span class="mv" id="hlV"></span></div><div id="hlQ"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: what changes gas pressure</summary><ul><li><b>Pressure</b> = particles hitting the walls of the container.</li><li><b>More particles</b> (n up) → more hits → P up. (A class lets out into the hallway.)</li><li><b>Smaller volume</b> (V down) → walls are closer, more hits → P up. Boyle: P₁V₁ = P₂V₂. (Half the hallway closed.)</li><li><b>Higher temperature</b> (T up) → faster particles, more and harder hits → P up. Gay-Lussac: P₁/T₁ = P₂/T₂. (Everyone hurrying.)</li><li>Always use Kelvin: K = °C + 273.</li></ul></details>';
      var gas = 0, k = 0, list, Sv = stage.querySelector('#hlS'), Q = stage.querySelector('#hlQ'), busy = false;
      stage.querySelectorAll('#hlM [data-m]').forEach(function (b) { b.onclick = function () { if (busy) return; gas = +b.dataset.m; start(); }; });
      var last = performance.now();
      function loop(t) {
        if (!Sv.isConnected) return;
        var dt = Math.min(0.05, (t - last) / 1000); last = t;
        for (var s = 0; s < 2; s++) step(dt / 2);
        Sv.innerHTML = draw(gas);
        var r = reading(); stage.querySelector('#hlB').style.width = Math.min(100, r / 6 * 100) + '%';
        stage.querySelector('#hlV').textContent = gas ? (r * 0.5).toFixed(2) + ' atm' : String(Math.round(r * 20));
        raf = requestAnimationFrame(loop);
      }
      function start() {
        stage.querySelectorAll('#hlM [data-m]').forEach(function (b) { b.classList.toggle('on', +b.dataset.m === gas); });
        stage.querySelector('#hlML').textContent = gas ? 'Pressure' : 'Bump meter';
        sim(12, 1, FULL); list = gas ? GAS : HALL; k = 0;
        cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop);
        ask();
      }
      function val() { var r = reading(); return gas ? (r * 0.5).toFixed(2) + ' atm' : String(Math.round(r * 20)); }
      function ask() {
        if (k >= list.length) return end();
        var c = list[k];
        Q.innerHTML = '<div class="qbox"><div><b>' + (k + 1) + ' of ' + list.length + ':</b> ' + c.q + '</div><div class="choices"><button class="btn" data-a="up">⬆️ go up</button><button class="btn" data-a="down">⬇️ go down</button><button class="btn" data-a="same">➡️ stay the same</button></div><div class="fb"></div></div>';
        Q.querySelectorAll('[data-a]').forEach(function (b) {
          b.onclick = function () {
            if (busy) return; busy = true;
            var guess = b.dataset.a, before = val(), right = guess === c.ans;
            Q.querySelectorAll('[data-a]').forEach(function (x) { x.disabled = true; });
            b.style.outline = '3px solid #a685f2';
            Q.querySelector('.fb').innerHTML = 'You said it will <b>' + b.textContent.replace(/^\S+ /, '') + '</b>. Let’s see! <b>' + c.go + '</b>…';
            c.ap();
            var t0 = S.t;
            (function wait() {
              if (!Q.isConnected) { busy = false; return; }
              if (S.t - t0 < 6) return setTimeout(wait, 150);
              busy = false;
              var after = val();
              Q.querySelector('.fb').innerHTML = '<div class="cmp"><div><span>before</span><b>' + before + '</b></div><div style="border:none;background:none;padding-top:14px">→</div><div><span>after</span><b>' + after + '</b></div></div>' +
                (right ? '✅ <b>You predicted it!</b> ' : '🤔 <b>Not what you predicted.</b> ') + c.why + '<div style="margin-top:6px;color:#c4b5fd">🧪 ' + c.law + '</div><div class="actions"><button class="btn primary" id="hlN">Next →</button></div>';
              if (right) C.confetti();
              Q.querySelector('#hlN').onclick = function () { k++; ask(); };
            })();
          };
        });
      }
      function end() {
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + (gas ? '🎉 <b>That’s gas pressure.</b> More particles, less space, or hotter = more hits on the walls. Now try changing them yourself and recording data in the <a href="#/gaslab">🎛️ Gas Lab</a>.' : '🎉 <b>That’s exactly how gas pressure works.</b> The students are the particles, the lockers are the container walls, and the bumps are the pressure.') +
          '<div class="actions">' + (gas ? '<button class="btn" id="hlA">↺ Do it again</button>' : '<button class="btn primary" id="hlG">🫧 Now with gas particles →</button>') + '</div></div>';
        var g = Q.querySelector('#hlG'); if (g) g.onclick = function () { gas = 1; start(); };
        var a = Q.querySelector('#hlA'); if (a) a.onclick = start;
      }
      start();
    }
  };
})();

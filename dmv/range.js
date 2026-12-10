/* Practice Range (2026-12-10, DRAFT, hidden: #/range, no card on the course home yet).
   Colleen's driver's ed range: our own map drawn from her handout + satellite view (never published as pictures),
   no school name. Stations, route order, blind-spot stars and auto failures come from her "Range Final" handout;
   the steps at each station wait for her notes. Plan: dev/permit/practice-range-plan.md */
(function () {
  'use strict';
  var MAP = "<svg id=\"range\" viewBox=\"90 300 1240 860\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;display:block;border-radius:14px\" font-family=\"Arial\">\n<defs><pattern id=\"nodrive\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(45)\"><rect width=\"16\" height=\"16\" fill=\"#40444d\"/><rect width=\"3\" height=\"16\" fill=\"#fff\" opacity=\".2\"/></pattern><g id=\"stop\"><polygon points=\"-7,-17 7,-17 17,-7 17,7 7,17 -7,17 -17,7 -17,-7\" fill=\"#c8102e\" stroke=\"#fff\" stroke-width=\"2.5\"/></g>\n<g id=\"cone\"><polygon points=\"0,-11 7,9 -7,9\" fill=\"#ff7f00\" stroke=\"#fff\" stroke-width=\"1.5\"/></g>\n<g id=\"star\"><polygon points=\"0,-16 4.7,-6.5 15.2,-4.9 7.6,2.5 9.4,12.9 0,8 -9.4,12.9 -7.6,2.5 -15.2,-4.9 -4.7,-6.5\" fill=\"#4ab0f5\" stroke=\"#fff\" stroke-width=\"2\"/></g></defs>\n<rect x=\"90\" y=\"300\" width=\"1240\" height=\"860\" fill=\"#cfc6b4\"/>\n<circle cx=\"430\" cy=\"200\" r=\"140\" fill=\"#b9c3cc\" stroke=\"#8a96a1\" stroke-width=\"4\"/>\n<!-- the lot -->\n<polygon points=\"262,352 1255,352 1255,318 1300,318 1300,705 1262,708 115,1142 105,1142 105,540\" fill=\"#40444d\"/>\n<g stroke=\"#fff\" stroke-width=\"4\" fill=\"none\" opacity=\".9\">\n <path d=\"M580,352 L580,385 M670,352 L670,385 M760,352 L760,385 M860,352 L860,385 M955,352 L955,385 M1050,352 L1050,385\"/>\n <path d=\"M115,1100 L115,560 L265,392 L1120,392 Q1232,394 1232,500 L1232,690\"/>\n</g>\n<path d=\"M160,1040 L160,600 L290,440 L1110,440 Q1182,440 1182,520 L1182,688 Q1182,712 1158,721 L196,1083 Q160,1096 160,1060 Z\" fill=\"none\" stroke=\"#f5c537\" stroke-width=\"4\" stroke-dasharray=\"22 16\"/>\n<!-- no-drive areas: painted lines on flat pavement, not curbs (2026-12-10, from her marked-up handout) -->\n<g fill=\"url(#nodrive)\" stroke=\"#fff\" stroke-width=\"4\" stroke-linejoin=\"round\">\n <path d=\"M255,548 L255,690 L222,690 L222,800 L270,800 L270,975 Q270,1000 245,1000 L230,1000 Q205,1000 205,975 L205,580 Q205,548 237,548 Z\"/>\n <path d=\"M380,600 L380,560 Q380,485 442,485 Q505,485 505,560 L505,845 Q505,920 442,920 Q380,920 380,845 L380,800 L450,800 L450,600 Z\"/>\n <path d=\"M712,635 L765,635 Q815,635 815,690 L815,800 Q815,848 765,848 L630,848 Q580,848 580,800 L580,700 L640,700 Z\"/>\n <path d=\"M625,465 L1090,460 Q1140,460 1140,510 L1140,665 Q1140,715 1090,715 L950,715 Q905,715 905,670 L905,630 L975,630 L975,578 L905,578 L905,495 L845,495 L845,590 L578,590 L578,512 Q578,465 625,465 Z\"/>\n</g>\n<g stroke=\"#fff\" stroke-width=\"4\"><path d=\"M382,650 L450,650 M384,712 L450,665 M384,758 L450,711 M384,800 L450,757\"/></g>\n<g stroke=\"#fff\" stroke-width=\"4\" stroke-dasharray=\"18 16\"><path d=\"M340,525 L340,975 M542,525 L542,855 M857,640 L857,830\"/></g>\n<path d=\"M298,512 L298,975\" stroke=\"#f5c537\" stroke-width=\"5\"/>\n<g fill=\"#fff\"><rect x=\"295\" y=\"506\" width=\"85\" height=\"9\"/><rect x=\"530\" y=\"510\" width=\"48\" height=\"9\"/><rect x=\"505\" y=\"855\" width=\"40\" height=\"9\"/><rect x=\"771\" y=\"425\" width=\"11\" height=\"44\"/><rect x=\"926\" y=\"370\" width=\"11\" height=\"45\"/></g>\n<text x=\"955\" y=\"405\" font-size=\"22\" font-weight=\"900\" fill=\"#fff\">YIELD</text>\n<!-- stop signs, cones, blind-spot stars -->\n<use href=\"#stop\" x=\"598\" y=\"492\"/><use href=\"#stop\" x=\"442\" y=\"470\"/><use href=\"#stop\" x=\"478\" y=\"930\"/><use href=\"#stop\" x=\"232\" y=\"1022\"/><use href=\"#stop\" x=\"1248\" y=\"625\"/>\n<use href=\"#cone\" x=\"1270\" y=\"470\"/><use href=\"#cone\" x=\"1290\" y=\"470\"/><use href=\"#cone\" x=\"1270\" y=\"560\"/><use href=\"#cone\" x=\"1290\" y=\"560\"/>\n<use href=\"#star\" x=\"340\" y=\"640\"/><use href=\"#star\" x=\"296\" y=\"745\"/><use href=\"#star\" x=\"1215\" y=\"660\"/><use href=\"#star\" x=\"1250\" y=\"430\"/>\n<!-- stations -->\n<g font-weight=\"900\" font-size=\"28\" text-anchor=\"middle\">\n <g class=\"st\" data-st=\"1\" transform=\"translate(1050,585)\"><circle r=\"30\" fill=\"#a685f2\" stroke=\"#fff\" stroke-width=\"4\"/><text y=\"10\" fill=\"#140c2e\">1</text></g>\n <g class=\"st\" data-st=\"2\" transform=\"translate(735,770)\"><circle r=\"30\" fill=\"#a685f2\" stroke=\"#fff\" stroke-width=\"4\"/><text y=\"10\" fill=\"#140c2e\">2</text></g>\n <g class=\"st\" data-st=\"3\" transform=\"translate(442,860)\"><circle r=\"30\" fill=\"#a685f2\" stroke=\"#fff\" stroke-width=\"4\"/><text y=\"10\" fill=\"#140c2e\">3</text></g>\n <g class=\"st\" data-st=\"4\" transform=\"translate(1278,400)\"><circle r=\"30\" fill=\"#a685f2\" stroke=\"#fff\" stroke-width=\"4\"/><text y=\"10\" fill=\"#140c2e\">4</text></g>\n <g class=\"st\" data-st=\"5\" transform=\"translate(238,890)\"><circle r=\"30\" fill=\"#a685f2\" stroke=\"#fff\" stroke-width=\"4\"/><text y=\"10\" fill=\"#140c2e\">5</text></g>\n <text x=\"760\" y=\"935\" font-size=\"30\" fill=\"#3ecf8e\" transform=\"rotate(-20 760 935)\">START ➜</text>\n <text x=\"238\" y=\"1075\" font-size=\"30\" fill=\"#f2668b\">END</text>\n</g>\n</svg>";
  // [number, name, where, blind-spot check here?]  (route order = number order, from the handout)
  var ST = [
    [1, 'Two Point Turn', 'the notch at the top of the right island', false],
    [2, 'Left Angle Park', 'the angled space on your left, between the two halves of the middle island. Pull in, back out facing the way you came, and keep going', false],
    [3, 'Right Angle Park, then Lane Change', 'the angled spaces on the left side of the oval, then the lane change going up the lane beside it', true],
    [4, '3-Point Turn', 'out the side road on the far right, between the cones. To get there, go all the way around the outer loop', true],
    [5, 'Parallel Park', 'come back in along the top road, then down the lane beside the left island; park between the X boxes', true]];
  var ROUTE = 'M700,906 L840,868 L880,825 L880,650 L935,604 L880,600 L840,612 L720,612 L668,660 L705,618 L640,612 L585,625 L560,660 L560,860 L510,955 L420,962 L360,925 L360,760 L408,722 L360,690 L360,630 L319,575 L319,500 L300,450 L262,416 L137,565 L137,1075 L175,1107 L1215,722 L1278,690 L1278,420 L1278,600 L1250,640 L1207,640 L1207,470 L1170,416 L340,416 L284,480 L284,700 L244,745 L284,790 L284,975 L255,1010';   // from her handout's arrows: 1, 2, 3 + lane change, all the way around the outer loop, out to 4, back in to 5, END
  // 2026-12-10: the whole drive, step by step, from a student's voice memo (dev/permit/range/route-voice-memo.txt).
  // Each line is unique so "what comes next?" has one answer. "(k)" marks where station k starts.
  var FULL = [
    'Complete the Two Point Turn (1).',
    'Go forward and pull into the Left Angle Park (2).',
    'Come out of the angle space and go forward.',
    'Stop at the first stop sign.',
    'Look both ways to make sure no cars are coming.',
    'Turn left into the right lane.',
    'Drive forward and stop at the next stop sign.',
    'Yield to oncoming traffic. When no cars are coming, turn left.',
    'Pull into the Right Angle Park (3).',
    'Pull out of the angle space.',
    'Change lanes into the left lane. ★ Check your blind spot.',
    'Stop at the stop sign at the end of the left lane.',
    'Yield to oncoming traffic, then turn left.',
    'Go around the range to the 3-Point Turn (4).',
    'Wait until there are no cars at the 3-point turn, then go in.',
    'Complete the 3-point turn.',
    'Stop at the stop sign after the 3-point turn.',
    'Signal right.',
    'Turn right.',
    'Watch for cars coming from the two-point turn. If there are any, yield to them.',
    'Once that car has started backing up, keep driving.',
    'Keep going toward the Parallel Park (5). When you are near it, turn left.',
    'Complete the parallel park.',
    'Stop at the last stop sign. That is the END.'];
  function at(k) { for (var i = 0; i < FULL.length; i++) if (FULL[i].indexOf('(' + k + ')') >= 0) return i; return FULL.length; }
  function part(k) { return FULL.slice(at(k), k < 5 ? at(k + 1) : FULL.length); }
  var FAILS = ['Hitting a cone', 'Getting lost (not following the route)', 'Running a stop sign', 'Missing a blind-spot check (the blue ★ spots)'];
  // 2026-12-10: Colleen's batch 34 driver's-eye pictures (anim/range). A generic practice lot, not our exact range: shown after a Turn by turn answer.
  var RV = 'anim/range/', SL = [['stop-line', 'Stop completely behind the white line.']];
  var VIEWS = { 3: SL, 6: SL, 11: SL, 16: SL,
    4: [['check-left', 'Look left. A car is coming, so wait.'], ['check-right', 'Look right too. Go when it is clear.']],
    10: [['rearview-mirror', 'Check your rearview mirror.'], ['side-mirror', 'Check your left side mirror. A car is in the left lane, so wait. Then turn your head to check your blind spot.']],
    21: [['parallel-parking-approach', 'Getting near the parallel park: slow down, signal, and check around you.']] };
  function views(i) { var v = VIEWS[i]; return v ? '<div style="margin-top:8px;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">' + v.map(function (x) { return '<figure style="margin:0"><img src="' + RV + x[0] + '.jpg" alt="' + esc(x[1]) + '" style="width:100%;border-radius:10px"><figcaption class="small">' + esc(x[1]) + '</figcaption></figure>'; }).join('') + '</div><p class="small mute" style="margin:4px 0 0">A practice lot like ours, not our exact range.</p>' : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function css() {
    if (document.getElementById('rngcss')) return;
    var st = document.createElement('style'); st.id = 'rngcss';
    st.textContent = '.rng .st{cursor:pointer}.rng .st.on circle{fill:#f5c537;animation:rngp 1s infinite}.rng .st.hide text{opacity:0}@keyframes rngp{50%{stroke-width:12}}' +
      '.rng .draft{background:var(--warnbg);color:var(--warnink);border-radius:10px;padding:8px 12px;font-weight:700;margin:0 0 10px}.rng .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}' +
      '.rng .tabs .btn.on{background:var(--purple);color:#140c2e}.rng .opts{display:grid;gap:8px;margin-top:10px}.rng .fb{margin-top:10px}.rng li{margin:4px 0}';
    document.head.appendChild(st);
  }
  function play(main) {
    css();
    var mode = (/[?&]m=(\w+)/.exec(location.hash) || [])[1] || 'map', score = 0, n = 0;
    function shell(inner) {
      main.innerHTML = '<div class="card rng"><h2>🗺️ The Range</h2><div class="draft">🚧 Draft: how we do it at our range. Your teacher is still checking this map, and how to do each move is coming. The turn-by-turn route comes from a student’s description.</div>' +
        '<div class="tabs">' + [['map', '👆 Explore the map'], ['where', '📍 Where am I?'], ['next', '➡️ What’s next?'], ['turns', '🧭 Turn by turn']].map(function (t) { return '<a class="btn sm' + (t[0] === mode ? ' on' : '') + '" href="#/range?m=' + t[0] + '&' + Date.now() + '">' + t[1] + '</a>'; }).join('') + '</div>' +
        '<div id="rmap">' + MAP + '</div>' + inner + '<div class="row" style="margin-top:12px"><a class="btn" href="#/">🏠 Course</a></div></div>';
      return main.querySelector('#rmap svg');
    }
    function light(svg, k, hideNums) { svg.querySelectorAll('.st').forEach(function (g) { g.classList.toggle('on', +g.getAttribute('data-st') === k); g.classList.toggle('hide', !!hideNums); }); }
  // 2026-12-10: "Show the route" as a real drive. Each leg: p = points, r = backing up, w = pause at the end (ms), st = station lit at its start.
    // The car slows into the end of every leg (brake lights), pauses, and backs up with its white backup lights on.
    var LEGS = [
      { st: 1, p: [[700, 906], [840, 868], [880, 825], [880, 585]], w: 700 },
      { r: 1, p: [[880, 585], [905, 598], [935, 606]], w: 900 },
      { p: [[935, 606], [890, 608], [840, 612], [720, 612]], w: 300 },
      { st: 2, p: [[720, 612], [690, 632], [668, 660]], w: 900 },
      { r: 1, p: [[668, 660], [688, 632], [705, 618]], w: 700 },
      { p: [[705, 618], [640, 612], [585, 625], [560, 660], [560, 860], [528, 940], [495, 955]], w: 1200 },
      { p: [[495, 955], [420, 962], [360, 925], [360, 760]], w: 300 },
      { st: 3, p: [[360, 760], [385, 740], [408, 722]], w: 900 },
      { r: 1, p: [[408, 722], [385, 700], [360, 690]], w: 700 },
      { p: [[360, 690], [360, 630], [319, 575], [319, 500], [300, 450], [262, 416], [137, 565], [137, 1075], [175, 1107], [1215, 722], [1278, 690], [1278, 445]], w: 700 },
      { st: 4, p: [[1278, 445], [1270, 425], [1258, 408]], w: 800 },
      { r: 1, p: [[1258, 408], [1282, 414], [1296, 436]], w: 800 },
      { p: [[1296, 436], [1284, 470], [1278, 520], [1278, 600], [1264, 626]], w: 1200 },
      { p: [[1264, 626], [1250, 640], [1207, 640], [1207, 470], [1170, 416], [340, 416], [284, 480], [284, 818]], w: 900 },
      { st: 5, r: 1, p: [[284, 818], [283, 800], [276, 786], [262, 772]], w: 250 },
      { r: 1, p: [[262, 772], [252, 760], [247, 746], [246, 728]], w: 500 },
      { p: [[246, 728], [246, 745]], w: 1000 },
      { p: [[246, 745], [248, 770], [262, 792], [284, 818], [284, 975], [255, 1010]], w: 0 }];
    function drive(svg) {
      var ns = 'http:' + '/' + '/www.w3.org/2000/svg';
      ['#rtrail', '#rcar', '#rpath'].forEach(function (s) { var o = svg.querySelector(s); if (o) o.remove(); });
      var trail = document.createElementNS(ns, 'g'), car = document.createElementNS(ns, 'g'), run = (drive.run = (drive.run || 0) + 1);
      trail.id = 'rtrail'; svg.appendChild(trail);
      car.id = 'rcar';
      car.innerHTML = '<rect x="-13" y="-22" width="26" height="44" rx="7" fill="#4ab0f5" stroke="#fff" stroke-width="2.5"/><rect x="-9" y="-12" width="18" height="9" rx="2" fill="#123"/><rect x="-9" y="9" width="18" height="6" rx="2" fill="#123"/>' +
        '<rect x="-11" y="-23" width="6" height="4" rx="1" fill="#fff8c0"/><rect x="5" y="-23" width="6" height="4" rx="1" fill="#fff8c0"/>' +
        '<g class="brk"><rect x="-12" y="19" width="7" height="4" rx="1" fill="#7a1010"/><rect x="5" y="19" width="7" height="4" rx="1" fill="#7a1010"/></g>' +
        '<g class="rev" style="display:none"><rect x="-4" y="19" width="8" height="4" rx="1" fill="#fff"/><circle cx="0" cy="30" r="9" fill="#fff" opacity=".35"/></g>';
      svg.appendChild(car);
      var brk = car.querySelectorAll('.brk rect'), rev = car.querySelector('.rev');
      function lights(b, r) { brk.forEach(function (x) { x.setAttribute('fill', b ? '#ff2a2a' : '#7a1010'); x.style.filter = b ? 'drop-shadow(0 0 4px #f00)' : ''; }); rev.style.display = r ? '' : 'none'; }
      function smooth(p) { var d = 'M' + p[0]; for (var i = 1; i < p.length - 1; i++) { var a = p[i - 1], b = p[i], c = p[i + 1], k1 = Math.min(28, Math.hypot(b[0] - a[0], b[1] - a[1]) / 2) / Math.hypot(b[0] - a[0], b[1] - a[1]), k2 = Math.min(28, Math.hypot(c[0] - b[0], c[1] - b[1]) / 2) / Math.hypot(c[0] - b[0], c[1] - b[1]); d += ' L' + (b[0] - (b[0] - a[0]) * k1) + ',' + (b[1] - (b[1] - a[1]) * k1) + ' Q' + b + ' ' + (b[0] + (c[0] - b[0]) * k2) + ',' + (b[1] + (c[1] - b[1]) * k2); } return d + ' L' + p[p.length - 1]; }
      var L = LEGS.map(function (g) { var e = document.createElementNS(ns, 'path'); e.setAttribute('d', smooth(g.p)); e.setAttribute('fill', 'none'); e.setAttribute('stroke', 'none'); trail.appendChild(e); return { g: g, e: e, len: e.getTotalLength() }; });
      var li = -1, cur = null, t0 = 0, phase = 'go', head = 0;
      function place(l, s) { var p = l.e.getPointAtLength(s), a = l.e.getPointAtLength(Math.max(0, s - 3)), b = l.e.getPointAtLength(Math.min(l.len, s + 3)); if (Math.hypot(b.x - a.x, b.y - a.y) > 0.5) head = Math.atan2(b.x - a.x, -(b.y - a.y)) * 180 / Math.PI + (l.g.r ? 180 : 0); car.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ') rotate(' + head + ')'); return p; }
      function next(ts) {
        li++; if (li >= L.length) { lights(true, false); light(svg, 0); return false; }
        cur = L[li]; t0 = ts; phase = 'go'; if (cur.g.st) light(svg, cur.g.st);
        cur.line = document.createElementNS(ns, 'polyline'); cur.pts = [];
        cur.line.setAttribute('fill', 'none'); cur.line.setAttribute('stroke', cur.g.r ? '#fff' : '#3ecf8e'); cur.line.setAttribute('stroke-width', cur.g.r ? '4' : '6'); cur.line.setAttribute('stroke-linecap', 'round'); cur.line.setAttribute('stroke-linejoin', 'round'); cur.line.setAttribute('opacity', '.85');
        if (cur.g.r) cur.line.setAttribute('stroke-dasharray', '8 9');
        trail.appendChild(cur.line); cur.T = cur.len / (cur.g.r ? 70 : 190) * 1000 + 500; lights(false, !!cur.g.r); return true;
      }
      (function step(ts) {
        if (!document.body.contains(trail) || run !== drive.run) return;
        if (!cur && !next(ts)) return;
        var e = ts - t0;
        if (phase === 'go') {
          var t = Math.min(1, e / cur.T), f = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, p = place(cur, f * cur.len);
          cur.pts.push(p.x.toFixed(1) + ',' + p.y.toFixed(1)); cur.line.setAttribute('points', cur.pts.join(' '));
          lights(t > 0.72, !!cur.g.r);
          if (t >= 1) { phase = 'wait'; t0 = ts; lights(true, !!cur.g.r); }
        } else if (e >= (cur.g.w || 0)) { if (!next(ts)) return; }
        requestAnimationFrame(step);
      })(performance.now());
    }
    if (mode === 'map') {
      var svg = shell('<div class="row" style="margin:8px 0"><button class="btn main" id="rroute">▶ Show the route</button></div><div id="rinfo"><p><b>Tap a station number.</b> The route: START → 1 → 2 → 3 and the lane change → all the way around the outer loop and out to 4 → back in to 5 → END. Blue ★ = check over your shoulder (blind spot). Striped areas with white lines: don\'t drive there (they are painted lines, not curbs).</p></div>' +
        '<div class="fb no"><b>⛔ Automatic failures</b><ul>' + FAILS.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>');
      main.querySelector('#rroute').onclick = function () { drive(svg); };
      svg.querySelectorAll('.st').forEach(function (g) { g.onclick = function () {
        var s = ST[+g.getAttribute('data-st') - 1]; light(svg, s[0]);
        main.querySelector('#rinfo').innerHTML = '<h3>' + s[0] + '. ' + esc(s[1]) + '</h3><p>Where: ' + esc(s[2]) + '.</p>' + (s[3] ? '<p>★ <b>Blind-spot check</b> on the way: turn your head and look.</p>' : '') +
          '<p><b>Your part of the route, in order:</b></p><ol>' + part(s[0]).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol><p class="small mute">📝 How to do each move is coming from your teacher.</p>' + (s[0] === 3 ? '<p>Next: go <b>all the way around the outer loop</b> and out to <b>4. ' + esc(ST[3][1]) + '</b></p>' : s[0] === 4 ? '<p>Next: come back in to <b>5. ' + esc(ST[4][1]) + '</b></p>' : s[0] < 5 ? '<p>Next: <b>' + (s[0] + 1) + '. ' + esc(ST[s[0]][1]) + '</b></p>' : '<p>Then drive to <b>END</b> and stop at the stop sign.</p>');
      }; });
      return;
    }
    function quiz() {
      var tot = mode === 'next' ? 4 : mode === 'turns' ? 8 : 5;
      if (n >= tot) { shell('<div class="fb ok"><h3>' + score + ' of ' + tot + '</h3><p>' + (score === tot ? '🎉 You know the range!' : 'Play again until you get them all.') + '</p><a class="btn main" href="#/range?m=' + mode + '&' + Date.now() + '">Play again</a></div>'); return; }
      var order = quiz.order || (quiz.order = shuffle(mode === 'turns' ? FULL.slice(0, -1).map(function (x, i) { return i; }) : mode === 'next' ? [1, 2, 3, 4] : [1, 2, 3, 4, 5])), k = order[n], q, right, choices;
      if (mode === 'turns') {                                   // what do you do right after this step?
        var stn = 0; for (var j = 1; j <= 5; j++) if (at(j) <= k) stn = j;
        q = 'You just did this: “' + FULL[k] + '” What do you do next?'; right = FULL[k + 1];
        choices = shuffle([right].concat(shuffle(FULL.filter(function (x, i) { return i !== k && i !== k + 1; })).slice(0, 2)));
        var sv = shell('<p><b>' + esc(q) + '</b></p><div class="opts">' + choices.map(function (c) { return '<button class="opt" data-c="' + esc(c) + '"><span>' + esc(c) + '</span></button>'; }).join('') + '</div><div id="rfb"></div>');
        light(sv, stn, false);
        main.querySelectorAll('.opt').forEach(function (b) { b.onclick = function () {
          var ok = b.getAttribute('data-c') === right; if (ok) score++;
          main.querySelectorAll('.opt').forEach(function (x) { x.disabled = true; x.classList.toggle('right', x.getAttribute('data-c') === right); });
          if (!ok) b.classList.add('wrong');
          main.querySelector('#rfb').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '✅ Right!' : '❌ Next is: ' + esc(right)) + '</b><div>Getting lost is an automatic failure, so learn the order.</div></div>' + views(k + 1) + '<div class="row"><span class="grow"></span><button class="btn main" id="rnx">' + (n < tot - 1 ? 'Next ➜' : 'See my score') + '</button></div>';
          main.querySelector('#rnx').onclick = function () { n++; quiz(); };
        }; });
        return;
      }
      if (mode === 'where') { q = 'Which station is lit up on the map?'; right = ST[k - 1][1]; }
      else { q = 'You just finished station ' + k + ', ' + ST[k - 1][1] + '. Where do you go next?'; right = ST[k][1]; }
      choices = shuffle(ST.map(function (s) { return s[1]; }));
      var svg = shell('<p><b>' + esc(q) + '</b></p><div class="opts">' + choices.map(function (c) { return '<button class="opt" data-c="' + esc(c) + '"><span>' + esc(c) + '</span></button>'; }).join('') + '</div><div id="rfb"></div>');
      light(svg, k, mode === 'where');
      main.querySelectorAll('.opt').forEach(function (b) { b.onclick = function () {
        var ok = b.getAttribute('data-c') === right; if (ok) score++;
        main.querySelectorAll('.opt').forEach(function (x) { x.disabled = true; x.classList.toggle('right', x.getAttribute('data-c') === right); });
        if (!ok) b.classList.add('wrong'); light(svg, mode === 'where' ? k : k + 1, false);
        main.querySelector('#rfb').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '✅ Right!' : '❌ It’s ' + esc(right) + '.') + '</b>' + (mode === 'next' ? '<div>The route: 1 → 2 → 3 and the lane change → all the way around → 4 → back in → 5. Getting lost is an automatic failure.</div>' : '') +
          '</div><div class="row"><span class="grow"></span><button class="btn main" id="rnx">' + (n < tot - 1 ? 'Next ➜' : 'See my score') + '</button></div>';
        main.querySelector('#rnx').onclick = function () { n++; quiz(); };
      }; });
    }
    quiz.order = null; quiz();
  }
  window.RANGE = { play: play };
})();

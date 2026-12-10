/* Mirror Check (2026-12-10): a solo practice game for the permit course (asl.cool/dmv, #/mirror).
   Before you move the car, tap the places you would look: rearview mirror, side mirrors, over each shoulder.
   Each look shows what is there. Some rounds hide a car in the blind spot: only turning your head shows it.
   Then choose Go or Wait. Every check points to its lesson screen. Practice only, no timer; a hinted round does not count.
   Plan: dev/permit/mirror-check-plan.md. The mirror views are stand-in drawings until Colleen's pictures arrive. */
(function () {
  'use strict';
  var V = 'anim/view/', H = 'anim/view/hazards/';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lesson(u, n) {
    var D = window.PERMIT || { units: [] }, U = (D.units || []).filter(function (x) { return x.id === u; })[0], s = U && U.screens && U.screens[n];
    return { href: '#/u/' + u + '/' + n, title: s ? s.title : '', page: s && s.page ? 'page ' + s.page : '' };
  }

  // the five places to look
  var SPOTS = { rear: 'Rearview mirror', mirL: 'Left side mirror', mirR: 'Right side mirror', shL: 'Over your left shoulder', shR: 'Over your right shoulder' };
  // what can be there: [picture or emoji, words]
  var THING = {
    car: [H + 'oncoming-sedan-low-beams.png', 'a car'], carFar: [H + 'oncoming-sedan-low-beams.png', 'a car, farther back'],
    bike: ['🚴', 'a bicyclist'], child: [H + 'child-running-blue.png', 'a child'], amb: [H + 'ambulance-front.png', 'an ambulance with its lights flashing'],
    passed: [H + 'oncoming-sedan-low-beams.png', 'the whole car you passed, both headlights']
  };
  var LANE = ['speed-passing-lanes', 8];
  // need: [[spots (any one counts), label, rule]]; cases: [what is where, go?, what it means]
  var ROUNDS = [
    { id: 'left', scene: 'city-day', text: 'You want to move into the LEFT lane.', choices: ['Move over', 'Wait'], ref: LANE,
      need: [[['shL'], 'Turned your head to the left', 'Before you move left, turn your head and check behind you and to the left.'],
        [['rear', 'mirL'], 'Checked behind you in a mirror', 'Check behind you before you change lanes.']],
      cases: [[{}, true, 'All clear: signal left, then move over carefully.'], [{ shL: 'car' }, false, 'A car was in your blind spot. It was NOT in the mirror: only turning your head showed it.'],
        [{ mirL: 'car', rear: 'carFar', shL: 'car' }, false, 'A car was coming up in the left lane.']] },
    { id: 'right', scene: 'city-day', text: 'You want to move into the RIGHT lane.', choices: ['Move over', 'Wait'], ref: LANE,
      need: [[['shR'], 'Turned your head to the right', 'Moving right? Turn your head, check behind you and to the right, then signal.'],
        [['rear', 'mirR'], 'Checked behind you in a mirror', 'Check behind you before you change lanes.']],
      cases: [[{}, true, 'All clear: signal right, then move over carefully.'], [{ shR: 'car' }, false, 'A car was in your blind spot on the right. Only turning your head showed it.'],
        [{ mirR: 'car', shR: 'car' }, false, 'A car was coming up in the right lane.']] },
    { id: 'expressway', scene: 'expressway', text: 'On the expressway, you want to move one lane to the left.', choices: ['Move over', 'Wait'], ref: ['safe-driving', 4],
      need: [[['rear'], 'Checked the rearview mirror', 'Expressways: check mirrors and signal for every lane change.'], [['mirL'], 'Checked the left side mirror', 'Check your mirrors for every lane change.'],
        [['shL'], 'Turned your head to the left', 'Before you move left, turn your head and check behind you and to the left (Changing lanes).']],
      cases: [[{}, true, 'All clear: signal, then move over.'], [{ shL: 'car' }, false, 'A car was in your blind spot. The mirrors didn’t show it.'], [{ rear: 'carFar', mirL: 'car', shL: 'car' }, false, 'A fast car was coming up in the left lane.']] },
    { id: 'passing', scene: 'rural-two-lane', text: 'You are passing a car on a two-lane road. You want to move back into the right lane. Look for the car you passed.', choices: ['Move back now', 'Wait'], ref: ['speed-passing-lanes', 2],
      need: [[['rear'], 'Checked the rearview mirror', 'Do not move back until you can see the whole car you passed in your rearview mirror.']],
      cases: [[{ rear: 'passed' }, true, 'You can see the whole car you passed in your rearview mirror: signal right and move back.'],
        [{ mirR: 'car', shR: 'car' }, false, 'The car you passed was not in your rearview mirror yet: it was still right beside you.']] },
    { id: 'roundabout', scene: 'downtown-intersection', text: 'You are in the inside lane of a two-lane roundabout. Your exit is next, to the right.', choices: ['Exit now', 'Wait'], ref: ['right-of-way', 9],
      need: [[['shR'], 'Checked your blind spot on the right', 'Roundabouts: check for cars in your blind spots before you change lanes or exit.'], [['mirR', 'rear'], 'Checked a mirror', 'Look behind you before you move over.']],
      cases: [[{}, true, 'All clear: signal right and exit.'], [{ shR: 'car' }, false, 'A car was in your right blind spot. Exiting now would cut it off.']] },
    { id: 'door', scene: 'residential-neighborhood', text: 'You parked on the street. You want to open your door and get out.', choices: ['Open the door', 'Wait'], ref: ['sharing-the-road', 5],
      need: [[['shL'], 'Turned to look back for bikes', 'Before you open your door, check for bikes coming from behind. Opening it with your right hand makes you turn and look.']],
      cases: [[{}, true, 'All clear: open the door.'], [{ mirL: 'bike', shL: 'bike' }, false, 'A bicyclist was coming from behind. Opening the door now could hit them.'], [{ shL: 'bike' }, false, 'A bicyclist was right behind your door.']] },
    { id: 'driveway', scene: 'residential-neighborhood', text: 'You are backing out of a driveway. Children live on this street.', choices: ['Back out', 'Wait'], ref: ['sharing-the-road', 1],
      need: [[['rear'], 'Checked the rearview mirror', 'Look behind you before you back up.'], [['shL', 'shR'], 'Turned your head to look behind you', 'Be extra careful when you back out of a driveway if children are nearby.']],
      cases: [[{}, true, 'All clear: back out slowly.'], [{ shR: 'child', rear: 'child' }, false, 'A child was behind your car.'], [{ shL: 'child' }, false, 'A child was beside the back of your car, on the left. The mirror didn’t show it.']] },
    { id: 'curb', scene: 'city-day', text: 'You are parked at the curb (the curb is on your right). You want to pull out into the lane.', choices: ['Pull out', 'Wait'], ref: LANE,
      need: [[['shL'], 'Turned your head to the left', 'Before you move left, turn your head and check behind you and to the left.'], [['rear', 'mirL'], 'Checked behind you in a mirror', 'Check behind you, then use your left-turn signal.']],
      cases: [[{}, true, 'All clear: signal left and pull out.'], [{ mirL: 'car', rear: 'carFar', shL: 'car' }, false, 'A car was coming in the lane.'], [{ shL: 'bike' }, false, 'A bicyclist was passing right beside you.']] },
    { id: 'siren', scene: 'city-day', text: 'You hear a siren, but you don’t see any flashing lights ahead.', choices: ['Pull to the right side of the road and let it pass', 'Speed up to stay ahead of it', 'Stop right where you are in your lane'], ref: ['special-stops', 2],
      need: [[['rear'], 'Checked the rearview mirror', 'Find where the siren is: look in your mirrors.']],
      cases: [[{ rear: 'amb', mirL: 'amb' }, 0, 'An ambulance was behind you. Pull to the right side of the road right away and let it pass. Sometimes you will need to stop completely.']] }
  ];

  function css() {
    if (document.getElementById('mircss')) return;
    var st = document.createElement('style'); st.id = 'mircss';
    st.textContent = '.mck .shield{position:relative;width:100%;aspect-ratio:3/2;border-radius:14px;overflow:hidden;background:#000;user-select:none}' +
      '.mck .shield>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.8)}' +
      '.mck .sp{position:absolute;border:3px solid #1a1c21;border-radius:16px;background:linear-gradient(160deg,#a9bfd1,#62798d);color:#fff;font:800 13px/1.2 Arial;cursor:pointer;display:flex;align-items:center;justify-content:center;text-align:center;padding:4px;text-shadow:0 1px 3px #000;box-shadow:0 3px 10px #0008}' +
      '.mck .sp.sh{background:rgba(20,12,46,.78);border:2px dashed rgba(255,255,255,.5)}.mck .sp.seen{border-color:var(--green)}.mck .sp.seen:after{content:"✓";position:absolute;top:2px;right:6px;color:var(--green);font-size:18px}' +
      '.mck .sp.cur{outline:3px solid var(--purple);outline-offset:2px}.mck .sp.hint{outline:3px solid var(--yellow);outline-offset:2px;animation:mckp 1s infinite}@keyframes mckp{50%{outline-color:transparent}}' +
      '.mck .look{margin:10px 0;display:flex;gap:12px;align-items:center;flex-wrap:wrap;min-height:40px}.mck .look svg{width:min(100%,330px);height:auto;border-radius:12px;flex:0 0 auto}.mck .look p{flex:1 1 180px;margin:0}' +
      '.mck .tapnow{background:var(--warnbg);color:var(--warnink);border-radius:10px;padding:8px 12px;font-weight:700;margin:0 0 8px}.mck .fb li{margin:6px 0}.mck .fb .ok{color:var(--goodink)}.mck .fb .no{color:var(--badink)}.mck .howto li{margin:6px 0}' +
      '.mck .ch{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.mck .ch .btn{flex:1 1 160px;justify-content:center}';
    document.head.appendChild(st);
  }

  // stand-in drawing of what you see in one place (Colleen's pictures replace these later)
  function view(spot, what) {
    var T = what && THING[what], side = /L$/.test(spot) ? -1 : 1, sh = /^sh/.test(spot), G = '', W = 330, Hh = sh ? 200 : 150;
    if (spot === 'rear') {
      G += '<rect width="330" height="150" rx="40" fill="#1a1c21"/><rect x="10" y="10" width="310" height="130" rx="32" fill="#9ec3e6"/><rect x="10" y="62" width="310" height="10" fill="#6a9a5a"/>';
      G += '<polygon points="20,140 140,66 190,66 310,140" fill="#4a4e57"/><polygon points="163,140 164,66 166,66 167,140" fill="#f5c537"/>';
    } else if (!sh) {
      var cx = side < 0 ? 0 : 330;
      G += '<path d="M20,20 Q20,8 40,8 H290 Q310,8 310,30 V120 Q310,142 288,142 H42 Q20,142 20,120Z" fill="#1a1c21"/><path d="M30,20 H300 V130 H30Z" fill="#9ec3e6"/><rect x="30" y="58" width="270" height="10" fill="#6a9a5a"/>';
      G += '<polygon points="' + (side < 0 ? '30,130 150,66 230,66 300,130' : '30,130 100,66 180,66 300,130') + '" fill="#4a4e57"/><line x1="' + (side < 0 ? 210 : 120) + '" y1="130" x2="' + (side < 0 ? 190 : 140) + '" y2="66" stroke="#fff" stroke-width="3" stroke-dasharray="10 8"/>';
      G += '<path d="' + (side < 0 ? 'M300,20 V130 H262 Q250,80 270,20Z' : 'M30,20 V130 H68 Q80,80 60,20Z') + '" fill="#c9ced6"/>';
    } else {
      G += '<rect width="330" height="200" rx="16" fill="#26292f"/><path d="M' + (side < 0 ? '20,20 H260 L310,180 H20Z' : '70,20 H310 V180 H20Z') + '" fill="#9ec3e6"/><rect x="20" y="78" width="290" height="12" fill="#6a9a5a"/>';
      G += '<polygon points="20,180 120,90 210,90 310,180" fill="#4a4e57"/><circle cx="' + (side < 0 ? 290 : 40) + '" cy="150" r="54" fill="#3a3e47"/><text x="165" y="196" text-anchor="middle" font-family="Arial" font-size="13" fill="#aab">looking ' + (side < 0 ? 'back to the left' : 'back to the right') + '</text>';
    }
    if (T) {
      var big = sh ? 120 : what === 'carFar' ? 46 : what === 'passed' ? 92 : 78, x = spot === 'rear' ? 165 : sh ? 165 : side < 0 ? 150 : 175, y = spot === 'rear' ? 112 : sh ? 140 : 108;
      G += /\.png$/.test(T[0]) ? '<image href="' + T[0] + '" x="' + (x - big / 2) + '" y="' + (y - big * 0.62) + '" width="' + big + '" height="' + big + '" preserveAspectRatio="xMidYMax meet"/>' : '<text x="' + x + '" y="' + (y + 6) + '" text-anchor="middle" font-size="' + big * 0.7 + '">' + T[0] + '</text>';
    }
    return '<svg viewBox="0 0 ' + W + ' ' + Hh + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(SPOTS[spot] + ': ' + (T ? T[1] : 'nothing there')) + '">' + G + '</svg>';
  }

  function play(main) {
    css();
    var only = /[?&]r=([\w-]+)/.exec(location.hash), deck = only ? ROUNDS.filter(function (r) { return r.id === only[1]; }) : shuffle(ROUNDS), k = 0, safe = 0;
    var forceCase = /[?&]c=(\d)/.exec(location.hash);
    function next() {
      if (k >= deck.length) {
        if (!only && safe === deck.length && window.BADGE) window.BADGE.did('mirror:perfect');
        main.innerHTML = '<div class="card mck"><h2>🪞 ' + safe + ' of ' + deck.length + ' safe</h2><p>' + (safe === deck.length ? '🎉 You looked in all the right places every time!' : 'Rounds where you used a hint don’t count. Play again: what is hiding, and where, changes every time.') +
          '</p><div class="row"><a class="btn main" href="#/mirror?' + Date.now() + '">Play again</a><a class="btn" href="#/wheel">🚘 Behind the Wheel</a><a class="btn" href="#/">🏠 Course</a></div></div>';
        return;
      }
      round(deck[k]);
    }
    function round(R) {
      var C = R.cases[forceCase ? Math.min(+forceCase[1], R.cases.length - 1) : Math.floor(Math.random() * R.cases.length)], seen = {}, cur = '', hinted = false, ref = lesson(R.ref[0], R.ref[1]);
      main.innerHTML = '<div class="card mck" id="kread"><div class="top"><span>🪞 Mirror Check · ' + (k + 1) + ' of ' + deck.length + '</span><button class="k-spk noprint" aria-label="Read aloud" data-say="kread">🔊 <span>Read Aloud</span></button></div>' +
        '<p><b>' + esc(R.text) + '</b></p><div class="tapnow">👀 Tap every place you would look. Then choose what you do.</div>' +
        '<div class="shield"><img src="' + V + R.scene + '.jpg" alt="">' +
        sp('rear', 'Rearview<br>mirror', 'left:34%;top:3%;width:32%;height:17%') + sp('mirL', 'Left<br>mirror', 'left:2%;top:56%;width:20%;height:22%') + sp('mirR', 'Right<br>mirror', 'right:2%;top:56%;width:20%;height:22%') +
        sp('shL', '👀 Look over<br>left shoulder', 'left:2%;top:12%;width:17%;height:34%', 1) + sp('shR', '👀 Look over<br>right shoulder', 'right:2%;top:12%;width:17%;height:34%', 1) + '</div>' +
        '<div class="look" id="mlook"><p class="small mute">Nothing checked yet.</p></div>' +
        '<div class="ch" id="mch">' + R.choices.map(function (c, i) { return '<button class="btn" data-c="' + i + '">' + esc(c) + '</button>'; }).join('') + '</div>' +
        '<div class="row" style="margin-top:10px"><button class="btn" id="mhint">💡 Show me where to look</button></div>' +
        '<p class="small mute">📖 <a href="' + ref.href + '">' + esc(ref.title) + '</a> ' + esc(ref.page) + ' · The mirror views are stand-in drawings until the real pictures arrive.</p></div>';
      function sp(id, label, pos, shoulder) { return '<button class="sp' + (shoulder ? ' sh' : '') + '" data-s="' + id + '" style="' + pos + '" aria-label="' + esc(SPOTS[id]) + '">' + label + '</button>'; }
      function mark() {
        main.querySelectorAll('.sp').forEach(function (b) { var s = b.getAttribute('data-s'); b.classList.toggle('seen', !!seen[s]); b.classList.toggle('cur', s === cur);
          b.classList.toggle('hint', hinted && R.need.some(function (n) { return n[0][0] === s; })); });
      }
      main.querySelectorAll('.sp').forEach(function (b) { b.onclick = function () {
        var s = b.getAttribute('data-s'), w = C[0][s]; seen[s] = true; cur = s;
        main.querySelector('#mlook').innerHTML = view(s, w) + '<p><b>' + esc(SPOTS[s]) + ':</b> ' + (w ? 'you see ' + esc(THING[w][1]) + '.' : 'nothing there.') + '</p>';
        mark();
      }; });
      main.querySelector('#mhint').onclick = function () { hinted = true; this.disabled = true; mark(); };
      main.querySelectorAll('#mch .btn').forEach(function (b) { b.onclick = function () {
        var pick = +b.getAttribute('data-c'), want = C[1] === true ? 0 : C[1] === false ? 1 : C[1];
        var res = R.need.map(function (n) { return [n[0].some(function (s) { return seen[s]; }), n[1], n[2]]; }), okPick = pick === want;
        res.push([okPick, (okPick ? 'Chose: ' : 'The right move: ') + R.choices[want], C[2]]);
        var all = res.every(function (r) { return r[0]; }); if (all && !hinted) safe++;
        var where = Object.keys(C[0]).filter(function (s) { return !seen[s]; });
        main.querySelector('#mch').outerHTML = '<div class="fb"><h3>' + (all ? '✅ Safe!' : '⚠️ Not quite') + (hinted ? ' <span class="small mute">(hint used: doesn’t count)</span>' : '') + '</h3><ul>' +
          res.map(function (r) { return '<li class="' + (r[0] ? 'ok' : 'no') + '">' + (r[0] ? '✓ ' : '✗ ') + '<b>' + esc(r[1]) + '</b><br><span class="small">' + esc(r[2]) + '</span></li>'; }).join('') + '</ul>' +
          (where.length ? '<p class="small">You didn’t look at: ' + where.map(function (s) { return '<b>' + esc(SPOTS[s]) + '</b> (' + esc(THING[C[0][s]][1]) + ')'; }).join(', ') + '.</p>' : '') +
          '<div class="row">' + (all ? '' : '<button class="btn" id="magain">↺ Try this one again</button>') + '<span class="grow"></span><button class="btn main" id="mnext">' + (k + 1 < deck.length ? 'Next ➜' : 'See my score') + '</button></div></div>';
        var hb = main.querySelector('#mhint'); if (hb) hb.parentNode.remove();
        main.querySelectorAll('.sp').forEach(function (x) { x.disabled = true; });
        main.querySelector('#mnext').onclick = function () { k++; next(); };
        var ag = main.querySelector('#magain'); if (ag) ag.onclick = function () { round(R); };
      }; });
      mark();
    }
    if (only) { next(); return; }
    main.innerHTML = '<div class="card mck" id="kread"><div class="row"><h2 class="grow" style="margin:0 0 8px">🪞 Mirror Check</h2><button class="k-spk noprint" aria-label="Read aloud" data-say="kread">🔊 <span>Read Aloud</span></button></div>' +
      '<p>Before you move the car, <b>where do you look?</b> Each round you want to do something: change lanes, pull out, open your door, back up.</p>' +
      '<ol class="howto"><li>👀 Tap every place you would look: the mirrors, and over each shoulder. Each look shows you what is there.</li>' +
      '<li>🚦 Then choose what you do: go, or wait.</li><li>✅ You get a ✓ or ✗ for each place, with the rule.</li></ol>' +
      '<p class="small mute">Mirrors leave <b>blind spots</b>. Sometimes a car hides where only turning your head shows it. What hides, and where, changes every time. No timer.</p>' +
      '<div class="row"><button class="btn main" id="mgo">Start</button><a class="btn" href="#/">🏠 Course</a></div></div>';
    main.querySelector('#mgo').onclick = next;
  }
  window.MIRROR = { play: play, rounds: ROUNDS };
})();

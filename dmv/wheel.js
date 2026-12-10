/* Behind the Wheel (2026-12-09): a solo practice game for the permit course (asl.cool/dmv, #/wheel).
   The student sees a situation through the windshield and works the controls the way the
   Illinois Rules of the Road 2026 handbook says. Every check points to its lesson screen.
   Practice only: no timer, no course points. A round where the hint was used does not count.
   Pictures: Colleen's game pieces (anim/view = windshield scenes, anim/dash = controls). Plan: dev/permit/behind-the-wheel-plan.md */
(function () {
  'use strict';
  var V = 'anim/view/', H = 'anim/view/hazards/', DS = 'anim/dash/';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lesson(u, n) {                                         // page number and title from the course data
    var D = window.PERMIT || { units: [] }, U = (D.units || []).filter(function (x) { return x.id === u; })[0], s = U && U.screens && U.screens[n];
    return { href: '#/u/' + u + '/' + n, title: s ? s.title : '', page: s && s.page ? 'page ' + s.page : '' };
  }

  // ---------- the rounds (every check is a line from the lesson text) ----------
  var MOVING = function (s) { return s.speed > 0; };
  var ROUNDS = [
    { id: 'belt', scene: 'residential-neighborhood', text: 'You just got in the driver’s seat. Get ready to drive away.', start: { speed: 0, gear: 'P', belt: false },
      hint: ['belt', 'gearD'], ref: ['parking-safety-laws', 5],
      checks: [
        [function (s) { return s.belt; }, 'Seat belt buckled', 'All drivers and passengers age 8 and older must wear seat belts.'],
        [function (s, L) { var d = L.indexOf('gear:D'), b = L.indexOf('belt:on'); return d >= 0 && b >= 0 && b < d; }, 'Buckled up BEFORE shifting into Drive', 'Buckle up before the car moves. The driving exam checks your controls before you move.']] },
    { id: 'rain', scene: 'heavy-rain', text: 'It starts to rain hard.', start: { speed: 45 },
      hint: ['w-low', 'l-low', 'brake'], ref: ['safe-driving', 2],
      checks: [
        [function (s) { return s.wipers !== 'off'; }, 'Wipers on', 'Wipers must clear rain, snow and ice.'],
        [function (s) { return s.lights === 'low' || s.lights === 'high'; }, 'Headlights on', 'Illinois law says: wipers on = headlights on.'],
        [function (s) { return s.speed < 45; }, 'Slowed down', 'Roads get slippery as soon as rain starts. Slow down to avoid hydroplaning.']] },
    { id: 'fog', scene: 'dense-fog', over: ['fog-light'], text: 'You drive into thick fog.', start: { speed: 45, lights: 'high' },
      hint: ['l-low', 'brake'], ref: ['safe-driving', 2],
      checks: [
        [function (s) { return s.lights === 'low'; }, 'Low beams (not high beams)', 'In fog, use low beams (dim lights) or fog lights, not high beams.'],
        [function (s) { return s.speed < 45; }, 'Slowed down', 'In fog: slow down and leave more space.']] },
    { id: 'sunset', scene: 'night-driving', night: true, text: 'The sun has set and it is getting dark.', start: { speed: 35, lights: 'off' },
      hint: ['l-low'], ref: ['safe-driving', 5],
      checks: [[function (s) { return s.lights === 'low' || s.lights === 'high'; }, 'Headlights on (parking lights are not enough)', 'Use headlights from sunset to sunrise.']] },
    { id: 'dim', scene: 'pov/oncoming-headlight-glare', night: true, text: 'Night. Your high beams are on, and a car is coming toward you.', start: { speed: 45, lights: 'high' },
      hint: ['l-low'], ref: ['safe-driving', 5],
      checks: [[function (s) { return s.lights === 'low'; }, 'Switched to low beams', 'Dim your high beams 500 feet before meeting an oncoming car.']] },
    { id: 'town', scene: 'city-day', dist: 400, text: 'You are in town. Your right turn is coming up. Tap the gas pedal to drive closer.', start: { speed: 25 },
      hint: ['sigR', 'gas'], ref: ['right-of-way', 7],
      checks: [[function (s) { return s.sigAt >= 100 && s.sig === 'R'; }, 'Right signal on at least 100 feet before the turn', 'In a business or residential area, signal for at least 100 feet before you turn.']] },
    { id: 'country', scene: 'rural-two-lane', dist: 400, text: 'You are out in the country. Your right turn is coming up. Tap the gas pedal to drive closer.', start: { speed: 45 },
      hint: ['sigR', 'gas'], ref: ['right-of-way', 7],
      checks: [[function (s) { return s.sigAt >= 200 && s.sig === 'R'; }, 'Right signal on at least 200 feet before the turn', 'Outside business and residential areas, signal at least 200 feet before you turn.']] },
    { id: 'lane', scene: 'expressway', text: 'You want to move into the LEFT lane.', start: { speed: 60 },
      hint: ['lookL', 'sigL', 'wheelL'], ref: ['speed-passing-lanes', 8],
      checks: [
        [function (s, L) { var w = L.indexOf('wheel:-1'), k = L.indexOf('look:L'); return k >= 0 && (w < 0 || k < w); }, 'Turned your head to check behind and to the left', 'Before you move left, turn your head and check behind you and to the left.'],
        [function (s, L) { var w = L.indexOf('wheel:-1'), g = L.indexOf('sig:L'); return g >= 0 && (w < 0 || g < w); }, 'Left signal on before steering', 'If it is clear, use your left-turn signal and move over carefully.'],
        [function (s, L) { return L.indexOf('wheel:-1') >= 0 && s.wheel > -2; }, 'Steered gently left', 'Move over carefully.']] },
    { id: 'school', scene: 'school-zone', text: 'A school zone on a school day at 8 a.m. The school speed limit sign is posted and children are present. You are going 35 mph.', start: { speed: 35 },
      hint: ['brake'], ref: ['special-stops', 3],
      checks: [
        [function (s) { return s.speed <= 20; }, 'Slowed to 20 mph or less', 'In a school zone on school days when children are present: slow down to 20 mph.'],
        [function (s) { return !s.phoneMoving; }, 'Did not touch the phone', 'Stop using your phone in a school zone (under 19: no phone at all).']] },
    { id: 'work', scene: 'construction-zone', text: 'A work zone. The posted work zone speed limit is 45. You are going 55.', start: { speed: 55 },
      hint: ['brake'], ref: ['special-stops', 0],
      checks: [
        [function (s) { return s.speed <= 45; }, 'Slowed to the work zone limit', 'Slow down. Obey the work zone speed limit 24 hours a day, 7 days a week.'],
        [function (s) { return !s.phoneMoving; }, 'Did not touch the phone', 'In a work zone, stop using your phone (under 19: no phone at all).']] },
    { id: 'rail', scene: 'railroad-crossing', text: 'The railroad lights are flashing and a train is crossing.', start: { speed: 30 },
      hint: ['brake'], ref: ['special-stops', 6],
      checks: [[function (s) { return s.speed === 0; }, 'Came to a full stop', 'Stop 15 to 50 feet from the crossing when the lights are flashing or a train is coming. You must always yield to trains.']] },
    { id: 'bus', scene: 'pov/school-bus-ahead', text: 'A school bus ahead has stopped. Its red lights are flashing and the stop arm is out. This is a two-lane road.', start: { speed: 30 },
      hint: ['brake'], ref: ['special-stops', 4],
      checks: [[function (s) { return s.speed === 0; }, 'Stopped for the school bus', 'On a two-lane road, you must stop for a stopped school bus, even when it is coming the other way.']] },
    { id: 'winter', scene: 'winter-snow', over: ['snow-light'], text: 'Snow is falling and there is a bridge ahead.', start: { speed: 40 },
      hint: ['w-low', 'l-low', 'brake'], ref: ['safe-driving', 3],
      checks: [
        [function (s) { return s.wipers !== 'off'; }, 'Wipers on', 'Wipers must clear ice, snow, and moisture.'],
        [function (s) { return s.lights === 'low' || s.lights === 'high'; }, 'Headlights on', 'Wipers on = headlights on.'],
        [function (s) { return s.speed < 40; }, 'Braked gently and early', 'Drive slower and brake gently and early. Bridges and overpasses can stay icy after the rest of the road is clear.']] },
    { id: 'stranded', scene: 'rural-two-lane', text: 'Your car broke down on a busy highway. You pulled onto the right shoulder and stopped.', start: { speed: 0, belt: true },
      hint: ['haz', 'phone'], ref: ['safe-driving', 9],
      checks: [
        [function (s) { return s.haz; }, 'Hazard lights on', 'Turn on your hazard lights.'],
        [function (s) { return s.phoneStopped; }, 'Called 911', 'Call 911. (Using a phone is OK when you are stopped on the shoulder.)'],
        [function (s) { return !s.door && s.belt; }, 'Stayed in the car with the seat belt on', 'On busy, high-speed roads: stay in the car with your seatbelt on until help arrives.']] },
    { id: 'ring', scene: 'city-day', ring: true, text: 'Your phone rings while you are driving.', start: { speed: 30 },
      hint: [], ref: ['teen-drivers', 7],
      checks: [[function (s) { return !s.phoneMoving; }, 'Left the phone alone', 'If you are under 19, you may not use a cellphone while driving, not even hands-free.']] },
    { id: 'police', scene: 'rural-two-lane', mirror: 'police-car-front', text: 'A police car with flashing lights is behind you.', start: { speed: 45 },
      hint: ['sigR', 'wheelR', 'brake'], ref: ['parking-safety-laws', 8],
      checks: [
        [function (s, L) { return L.indexOf('sig:R') >= 0; }, 'Signaled right', 'Signal and pull over safely onto the right shoulder.'],
        [function (s, L) { return L.indexOf('wheel:1') >= 0; }, 'Steered onto the right shoulder', 'Pull over safely onto the right shoulder.'],
        [function (s) { return s.speed === 0; }, 'Stopped', 'Pull over and stop.'],
        [function (s) { return !s.door; }, 'Stayed in the car', 'Stay in the car with both hands on the steering wheel. Do not get out unless the officer asks.']] },
    { id: 'siren', scene: 'pov/emergency-vehicle-in-rearview-mirror', text: 'An ambulance with lights and a siren is coming up behind you.', start: { speed: 40 },
      hint: ['wheelR', 'brake'], ref: ['special-stops', 2],
      checks: [
        [function (s, L) { return L.indexOf('wheel:1') >= 0; }, 'Pulled to the right side of the road', 'When an emergency vehicle comes with lights and/or a siren, pull to the right side of the road right away.'],
        [function (s) { return s.speed < 40; }, 'Slowed down (or stopped) to let it pass', 'Let it pass. Sometimes you will need to stop completely.'],
        [function (s) { return !s.phoneMoving; }, 'Did not touch the phone', 'Under 19: no phone while driving.']] },
    // 2026-12-10: Colleen's batch 20 signal scenes (anim/view/signal). Flashing = two pictures swapped, 600 ms on / 500 ms off.
    { id: 'darksig', scene: 'signal/nonfunctioning-traffic-light', text: 'The power is out. The traffic lights ahead are completely dark, and no officer is directing traffic. You are going 20 mph.', start: { speed: 20 },
      hint: ['brake', 'lookL', 'lookR'], ref: ['signals-markings', 0],
      checks: [
        [function (s) { return s.speed === 0; }, 'Came to a complete stop', 'When traffic lights are not working, treat the intersection as an all-way stop: come to a complete stop.'],
        [function (s, L) { return L.indexOf('look:L') >= 0 && L.indexOf('look:R') >= 0; }, 'Looked left and right', 'Then look, and let others go first if they have the right-of-way.']] },
    { id: 'flashred', scene: 'signal/solid-red-light', flash: 'signal/nonfunctioning-traffic-light', text: 'The traffic lights ahead are FLASHING red. You want to go straight. You are going 20 mph.', start: { speed: 20 },
      hint: ['brake', 'lookL', 'lookR'], ref: ['signals-markings', 3],
      checks: [
        [function (s) { return s.speed === 0; }, 'Came to a complete stop', 'Flashing red: treat it like a stop sign. You must stop.'],
        [function (s, L) { return L.indexOf('look:L') >= 0 && L.indexOf('look:R') >= 0; }, 'Looked left and right', 'Let traffic in the intersection or crosswalk go, then go when it is safe.']] },
    { id: 'flashyellow', scene: 'signal/solid-yellow-light', flash: 'signal/nonfunctioning-traffic-light', text: 'The traffic lights ahead are FLASHING yellow. You are going 30 mph.', start: { speed: 30 },
      hint: ['brake'], ref: ['signals-markings', 3],
      checks: [
        [function (s) { return s.speed < 30; }, 'Slowed down', 'Flashing yellow: go ahead into the intersection with caution (be extra careful).'],
        [function (s) { return s.speed > 0; }, 'Kept going (no full stop needed)', 'Flashing yellow is not a stop. Flashing RED means stop.']] },
    { id: 'blocked', scene: 'signal/green-light-blocked-intersection', text: 'Your light is green, but the cars on the other side of the intersection are backed up. There is no room for your car over there. You are going 20 mph.', start: { speed: 20 },
      hint: ['brake'], ref: ['right-of-way', 0],
      checks: [
        [function (s) { return s.speed === 0; }, 'Stopped and waited behind the stop line', 'Do not drive into an intersection unless there is enough space on the other side, even on a green light.'],
        [function (s) { return s.gasN === 0; }, 'Did not speed up to squeeze in', 'If you get stuck in the middle, you block the cross traffic and the crosswalk.']] },
    // 2026-12-10: batch 20B left-turn arrows (the overhead left signal is for the left-turn lane; the round green is for the lane to the right)
    { id: 'greenarrow', top: true, scene: 'signal/protected-left-turn', text: 'You are stopped in the left-turn lane and want to turn left. Your left-turn signal shows a GREEN ARROW. The crosswalks and the street you are turning onto are clear.', start: { speed: 0 },
      hint: ['sigL', 'wheelL', 'gas'], ref: ['signals-markings', 4],
      checks: [
        [function (s, L) { return L.indexOf('sig:L') >= 0; }, 'Left signal on', 'Signal before you turn.'],
        [function (s, L) { return L.indexOf('wheel:-1') >= 0 && s.gasN >= 1; }, 'Turned left', 'A green arrow pointing left: you may turn left (after yielding to anyone still in the intersection or crosswalk).']] },
    { id: 'yellowarrow', top: true, scene: 'signal/flashing-yellow-left-arrow-on', flash: 'signal/flashing-yellow-left-arrow-off', text: 'You are stopped in the left-turn lane and want to turn left. Your left-turn arrow is FLASHING yellow, and the silver car is coming toward you through the intersection.', start: { speed: 0 },
      hint: ['sigL'], ref: ['signals-markings', 4],
      checks: [
        [function (s, L) { return L.indexOf('sig:L') >= 0; }, 'Left signal on', 'Signal before you turn.'],
        [function (s) { return s.gasN === 0; }, 'Waited for the silver car to pass', 'Flashing yellow arrow: you may turn only after yielding to oncoming vehicles and people walking. Turning now would cut in front of the silver car.']] },
    { id: 'redarrow', top: true, scene: 'signal/red-left-turn-arrow', text: 'You are stopped in the left-turn lane and want to turn left. Your left-turn arrow is RED. The round green light is for the lane to your right. Both streets are two-way.', start: { speed: 0 },
      hint: ['sigL'], ref: ['signals-markings', 4],
      checks: [
        [function (s, L) { return L.indexOf('sig:L') >= 0; }, 'Left signal on', 'Signal before you turn.'],
        [function (s) { return s.gasN === 0; }, 'Stayed behind the stop line', 'A steady red arrow means do not turn that way until a green arrow appears. The green light is for the other lane, not yours.']] },
    { id: 'hill', scene: 'residential-neighborhood', hill: true, start: { speed: 0, gear: 'D', belt: true },
      hint: ['gear', 'wheel'], ref: ['parking-safety-laws', 0] },
    { id: 'stuck', scene: 'rural-two-lane', text: 'Your gas pedal is stuck! You are going 50 mph.', start: { speed: 50 }, stuck: true,
      hint: ['gear', 'brake'], ref: ['safe-driving', 7],
      checks: [
        [function (s) { return s.gear === 'N'; }, 'Shifted to Neutral', 'Gas pedal stuck: shift to neutral.'],
        [function (s) { return s.brakeN >= 1; }, 'Braked gently', 'Gas pedal stuck: shift to neutral and brake gently.'],
        [function (s, L) { return !s.parkMoving; }, 'Did not shift into Park while moving', 'Neutral, not Park.']] },
    { id: 'brakes', scene: 'rural-two-lane', text: 'You press the brake… and nothing happens. Your brakes have failed!', start: { speed: 40 }, noBrakes: true,
      hint: ['brake', 'pb'], ref: ['safe-driving', 7],
      checks: [
        [function (s) { return s.brakeN >= 2; }, 'Pumped the brake pedal', 'Brakes fail: pump the brake pedal.'],
        [function (s, L) { var p = L.indexOf('pb:on'); return p >= 0 && L.slice(0, p).filter(function (x) { return x === 'brake'; }).length >= 2; }, 'Then used the parking brake', 'If pumping fails, use the parking brake and shift to a lower gear.']] },
    { id: 'blowout', scene: 'rural-two-lane', text: 'THUMP-THUMP-THUMP! A tire just blew out. You are going 50 mph.', start: { speed: 50 }, shake: true,
      hint: ['wheelR'], ref: ['safe-driving', 7],
      checks: [
        [function (s) { return s.gasN === 0; }, 'Eased off the gas', 'Blowout: ease off the gas.'],
        [function (s) { return s.brakeN <= 1; }, 'Did not brake suddenly', 'Do not brake suddenly.'],
        [function (s, L) { return L.indexOf('wheel:2') < 0 && L.indexOf('wheel:-2') < 0; }, 'Held the wheel firmly (no jerking)', 'Hold the wheel firmly.'],
        [function (s, L) { return L.indexOf('wheel:1') >= 0; }, 'Steered off the road', 'Pull off the road.']] },
    { id: 'nolights', scene: 'night-driving', night: true, deadLights: true, text: 'Night. Your headlights suddenly go out!', start: { speed: 40, lights: 'low' },
      hint: ['haz', 'l-parking', 'wheelR', 'brake'], ref: ['safe-driving', 7],
      checks: [
        [function (s) { return s.haz || s.lights === 'parking'; }, 'Tried flashers or parking lights', 'Headlights fail: try flashers or parking lights.'],
        [function (s, L) { return L.indexOf('wheel:1') >= 0 && s.speed === 0; }, 'Pulled off the road and stopped', 'Pull off the road.']] }
  ];
  // the hill round is one of three, picked each time
  var HILLS = [
    ['You parked facing DOWNHILL next to a curb (the curb is on your right).', 1, 'Turn your wheels toward the curb (right)', 'Downhill, with a curb: turn wheels toward the curb.'],
    ['You parked facing UPHILL next to a curb (the curb is on your right).', -1, 'Turn your wheels away from the curb (left)', 'Uphill, with a curb: turn wheels away from the curb. (That’s the handbook’s rule and the test’s answer. Illinois law words hill parking differently.)'],
    ['You parked on a hill with NO curb.', 1, 'Turn your wheels toward the side of the road (right)', 'No curb (up or down): turn wheels toward the side of the road (to the right).']];

  // ---------- the controls ----------
  var LIGHTS = ['off', 'parking', 'low', 'high'], WIPERS = ['off', 'intermittent', 'low', 'high'];
  var WHEEL = { '-2': 'left-90', '-1': 'left-45', '0': 'center', '1': 'right-45', '2': 'right-90' };
  function css() {
    if (document.getElementById('btwcss')) return;
    var st = document.createElement('style'); st.id = 'btwcss';
    st.textContent = '.btw .shield{position:relative;width:100%;aspect-ratio:3/2;border-radius:14px;overflow:hidden;background:#000}' +
      '.btw .shield img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.btw .shield .pc{position:absolute;height:auto;inset:auto}' +
      '.btw .glow{position:absolute;inset:0;pointer-events:none}.btw .mir{position:absolute;left:36%;top:2%;width:28%;aspect-ratio:3/1;border-radius:10px;overflow:hidden;border:3px solid #222;background:linear-gradient(#9fb6c9,#5d7489)}' +
      '.btw .mir img{position:absolute;left:30%;top:8%;width:40%;height:auto}.btw .hud{position:absolute;left:3%;top:4%;background:#000b;color:#fff;font-weight:800;padding:6px 10px;border-radius:9px;font-size:15px}' +
      '.btw .wwyd{position:absolute;right:3%;top:4%;background:var(--purple);color:#140c2e;font-weight:900;padding:6px 12px;border-radius:999px;font-size:15px}.btw .tapnow{background:var(--warnbg);color:var(--warnink);border-radius:10px;padding:8px 12px;font-weight:700;margin:0 0 4px}.btw .howto li{margin:6px 0}.btw .cab{position:relative;width:100%;aspect-ratio:1200/960;border-radius:14px;overflow:hidden;background:#24272e;user-select:none}.btw .cab .shield{position:absolute;left:0;top:0;width:100%;height:60%;aspect-ratio:auto;border-radius:0}.btw .cab .shield>img:first-child{object-position:50% 30%}.btw #bsvg,.btw .cp{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.btw .rvm{position:absolute;left:40.2%;top:4.6%;width:19.7%;height:7.5%;object-fit:contain}.btw .cab .ind{position:absolute;left:22%;top:56.6%;width:25%;margin:0;gap:3%;pointer-events:none}.btw .cab .ind img{width:13%;height:auto}.btw .hs{position:absolute;inset:0}.btw .spot{position:absolute;border:2px dashed rgba(255,255,255,.35);background:rgba(166,133,242,.08);border-radius:12px;color:#fff;font:700 12px/1.15 Arial;display:flex;align-items:flex-end;justify-content:center;padding:3px;cursor:pointer;text-shadow:0 1px 3px #000}.btw .spot:hover{border-color:var(--purple);background:rgba(166,133,242,.25)}.btw .spot span{background:rgba(0,0,0,.55);border-radius:8px;padding:2px 6px}.btw .spot small{font-weight:400;font-size:11px}.btw .spot.hint{outline:3px solid var(--yellow)}.btw .pop{display:none;position:absolute;z-index:3;background:var(--card);border:2px solid var(--purple);border-radius:12px;padding:8px;font-size:13px;color:var(--ink)}.btw .pop.open{display:block}.btw .pop .r{display:flex;gap:4px;margin:4px 0 6px;flex-wrap:wrap}.btw .pop .btn.on{background:var(--purple);color:#140c2e}.btw .sit{font-size:18px;font-weight:700;margin:10px 2px}.btw .dash{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;margin-top:8px}' +
      '.btw .ct{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:6px;text-align:center;color:var(--ink);font-weight:700;font-size:13px}' +
      '.btw .ct.wide{grid-column:span 2}.btw .ct img{height:58px;width:auto;display:block;margin:2px auto 4px}.btw .ct .r{display:flex;gap:4px;justify-content:center}.btw .ct button{min-width:36px;padding:6px 8px}' +
      '.btw button.ct{cursor:pointer}.btw .ct.on{border-color:var(--green);background:var(--goodbg)}.btw .ct.hint,.btw button.hint{outline:3px solid var(--yellow);outline-offset:2px;animation:btwp 1s infinite}' +
      '@keyframes btwp{50%{outline-color:transparent}}.btw .shake{animation:btws .12s infinite}@keyframes btws{50%{transform:translate(2px,-2px)}}' +
      '.btw .ring{animation:btwr .25s infinite}@keyframes btwr{25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}' +
      '.btw .ind{display:flex;gap:6px;justify-content:center;margin:6px 0 0}.btw .ind img{height:34px}.btw .fb li{margin:6px 0}.btw .fb .ok{color:var(--goodink)}.btw .fb .no{color:var(--badink)}';
    document.head.appendChild(st);
  }

  function play(main) {
    css();
    var only = /[?&]r=([\w-]+)/.exec(location.hash), deck = only ? ROUNDS.filter(function (r) { return r.id === only[1]; }) : [ROUNDS[0]].concat(shuffle(ROUNDS.slice(1)).slice(0, 9)), k = 0, safe = 0, timers = [];
    function stop() { timers.forEach(clearInterval); timers = []; }
    function next() {
      stop();
      if (k >= deck.length) {
        main.innerHTML = '<div class="card btw"><h2>🚘 ' + safe + ' of ' + deck.length + ' safe</h2><p>' + (safe === deck.length ? '🎉 Every round safe! You know your controls.' : 'Rounds where you used a hint don’t count. Play again for a new mix of situations.') +
          '</p><div class="row"><a class="btn main" href="#/wheel?' + Date.now() + '">Play again</a><a class="btn" href="#/">🏠 Course</a></div></div>';
        return;
      }
      round(deck[k]);
    }
    function round(R) {
      var st = { speed: 0, gear: 'D', belt: true, lights: 'off', wipers: 'off', haz: false, sig: '', wheel: 0, pb: false, gasN: 0, brakeN: 0, door: false, phoneMoving: false, phoneStopped: false, parkMoving: false, dist: R.dist || 0, sigAt: -1 }, L = [], hinted = false, text = R.text, checks = R.checks;
      Object.keys(R.start || {}).forEach(function (x) { st[x] = R.start[x]; });
      var scene = R.scene;
      var hl; if (R.hill) { hl = HILLS[Math.floor(Math.random() * HILLS.length)]; text = hl[0] + ' Finish parking.'; if (hl[1] < 0) scene = 'pov/steep-hill-uphill-curb'; checks = [
        [function (s) { return s.gear === 'P'; }, 'Shifted into Park', 'Put the car in park and set the parking brake if needed.'],
        [function (s) { return hl[1] > 0 ? s.wheel > 0 : s.wheel < 0; }, hl[2], hl[3]]]; }
      var ref = lesson(R.ref[0], R.ref[1]), night = R.night;
      main.innerHTML = '<div class="card btw" id="kread"><div class="top"><span>🚘 Behind the Wheel · ' + (k + 1) + ' of ' + deck.length + '</span><button class="k-spk noprint" aria-label="Read aloud" data-say="kread">🔊 <span>Read Aloud</span></button></div>' +
        '<div class="sit">' + esc(text) + '</div><div class="tapnow">👇 What do you do? Tap the controls in the car, then tap <b>Done</b>.</div>' +
        '<div class="cab">' +
        '<div class="shield' + (R.shake ? ' shake' : '') + '"><img id="bscn" src="' + V + scene + '.jpg" alt=""' + (R.top ? ' style="object-position:50% 0%"' : '') + '>' + (R.over || []).map(function (o) { return '<img src="' + V + 'overlays-' + o + '.png" alt="">'; }).join('') +
        (R.pieces || []).map(function (p) { return '<img class="pc" src="' + H + p[0] + '.png" alt="" style="left:' + p[1] + '%;top:' + p[2] + '%;width:' + p[3] + '%">'; }).join('') +
        '<div class="glow" id="bgl"></div><img id="bwp" src="' + V + 'wipers-wiper-00.png" alt="" style="opacity:0">' +
        (R.dist ? '<div class="hud" id="bds"></div>' : '') + '</div>' +
        '<div id="bsvg"></div>' +
        (R.mirror ? '<img class="rvm" src="' + H + R.mirror + '.png" alt="Police car with flashing lights in the rearview mirror">' : '') +
        '<div class="ind" id="bind"></div><div class="hs" id="bdash"></div></div>' +
        '<div class="row" style="margin-top:12px"><button class="btn" id="bhint">💡 Show me</button><span class="grow"></span><button class="btn main" id="bdone">Done ✓</button></div>' +
        '<p class="small mute">📖 <a href="' + ref.href + '">' + esc(ref.title) + '</a> ' + esc(ref.page) + ' · The car is a stand-in drawing until the real picture arrives.</p></div>';
      var dash = main.querySelector('#bdash'), wp = main.querySelector('#bwp'), frame = 0, dir = 1, pause = 0, pop = '';
      timers.push(setInterval(function () {                       // wipers and blinkers
        if (!document.body.contains(wp)) { stop(); return; }
        var fast = st.wipers === 'high' ? 1 : st.wipers === 'low' ? 2 : st.wipers === 'intermittent' ? 2 : 0;
        if (!fast) { wp.style.opacity = 0; } else {
          wp.style.opacity = 1;
          if (pause > 0) pause--; else if (++tick % fast === 0) { frame += dir; if (frame >= 5) dir = -1; if (frame <= 0) { dir = 1; if (st.wipers === 'intermittent') pause = 12; } wp.src = V + 'wipers-wiper-0' + frame + '.png'; }
        }
        if (++bt % 4 === 0) { blink = !blink; inds(); }      // about 1.4 flashes a second (seizure-safe, like real blinkers; audit 2026-12-10)
      }, 90));
      var tick = 0, bt = 0, blink = false;
      if (R.flash && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {   // flashing signal: 600 ms on, 500 ms off (reduced motion: the lit picture stays; the words say flashing)
        var scn = main.querySelector('#bscn'), fon = true, pics = [V + scene + '.jpg', V + R.flash + '.jpg'];
        new Image().src = pics[1];
        (function flip() { if (!document.body.contains(scn)) return; fon = !fon; scn.src = pics[fon ? 0 : 1]; timers.push(setTimeout(flip, fon ? 600 : 500)); })();
      }
      function log(x) { L.push(x); }
      // tap spots, in the 1200 x 960 drawing: [x, y, w, h]
      function spot(x, y, w, h, act, key, label, extra) { return '<button class="spot" style="left:' + (x / 12) + '%;top:' + (y / 9.6) + '%;width:' + (w / 12) + '%;height:' + (h / 9.6) + '%"' + (act ? ' data-a="' + act + '"' : '') + ' data-k="' + key + '"' + (extra || '') + ' aria-label="' + esc(label.replace(/<[^>]+>/g, '')) + '"><span>' + label + '</span></button>'; }
      function b(act, txt, aria, on) { return '<button class="btn sm' + (on ? ' on' : '') + '" data-a="' + act + '" aria-label="' + esc(aria || txt) + '">' + txt + '</button>'; }
      function cap(x) { return x === 'parking' ? 'Park' : x === 'intermittent' ? 'Int' : x[0].toUpperCase() + x.slice(1); }
      function cockpit() {                                        // stand-in drawing of the driver's seat (Colleen's picture replaces it later)
        var w = st.wheel * 45, gp = st.flashGas, bp = st.flashBrake, G = '';
        G += '<path d="M0,0 H1200 V36 Q600,26 0,36Z" fill="#15171b"/><path d="M0,0 L110,36 L40,556 L0,556Z" fill="#1d2026"/><path d="M1200,0 L1090,36 L1160,556 L1200,556Z" fill="#1d2026"/>';
        if (!R.top) G += '<rect x="470" y="34" width="260" height="92" rx="22" fill="#2a2d33"/><rect x="482" y="44" width="236" height="72" rx="16" fill="#8fa6b8"/>';   // R.top: overhead signals, so no mirror in the way
        G += '<rect x="18" y="392" width="146" height="96" rx="22" fill="#2a2d33"/><rect x="28" y="402" width="126" height="76" rx="16" fill="#8fa6b8"/><rect x="1036" y="392" width="146" height="96" rx="22" fill="#2a2d33"/><rect x="1046" y="402" width="126" height="76" rx="16" fill="#8fa6b8"/>';
        G += '<path d="M0,546 Q600,500 1200,546 V960 H0Z" fill="#24272e"/><path d="M0,546 Q600,500 1200,546" stroke="#3a3e47" stroke-width="6" fill="none"/>';
        G += '<rect x="250" y="540" width="300" height="106" rx="40" fill="#0b0d11" stroke="#333842" stroke-width="4"/><text x="400" y="622" text-anchor="middle" font-family="Arial" font-size="50" font-weight="800" fill="#e8f1ff">' + st.speed + '<tspan font-size="20" fill="#8fa6b8"> mph</tspan></text>';
        G += '<rect x="630" y="542" width="140" height="92" rx="14" fill="#1a1c21"/><polygon id="bhz" points="700,560 732,614 668,614" fill="#7a1d1d" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><rect x="630" y="646" width="140" height="66" rx="10" fill="#101216"/>';
        G += '<path d="M790,700 L1200,700 V960 H760Z" fill="#1b1d22"/><rect x="812" y="728" width="96" height="212" rx="18" fill="#101216" stroke="#3a3e47" stroke-width="3"/>';
        ['P', 'R', 'N', 'D'].forEach(function (g, j) { var y = 758 + j * 50; G += (st.gear === g ? '<circle cx="860" cy="' + y + '" r="21" fill="#f5c537"/>' : '') + '<text x="860" y="' + (y + 9) + '" text-anchor="middle" font-family="Arial" font-size="26" font-weight="900" fill="' + (st.gear === g ? '#140c2e' : '#8fa6b8') + '">' + g + '</text>'; });
        G += '<circle cx="965" cy="765" r="34" fill="#101216" stroke="' + (st.pb ? '#f2668b' : '#3a3e47') + '" stroke-width="6"/><text x="965" y="774" text-anchor="middle" font-family="Arial" font-size="24" font-weight="900" fill="' + (st.pb ? '#f2668b' : '#8fa6b8') + '">(P)</text>';
        G += '<circle cx="1075" cy="855" r="62" fill="#0d0f12" stroke="#3a3e47" stroke-width="4"/><rect x="1048" y="800" width="54" height="96" rx="9" fill="#111" stroke="#666" stroke-width="3" transform="rotate(12 1075 848)"/>' + (R.ring && !st.answered ? '<rect x="1054" y="808" width="42" height="80" rx="6" fill="#4ab0f5" transform="rotate(12 1075 848)"/>' : '');
        G += '<rect x="606" y="810" width="186" height="146" rx="12" fill="#111317"/><rect x="622" y="' + (bp ? 852 : 838) + '" width="82" height="96" rx="10" fill="' + (bp ? '#5a5f6b' : '#3a3e47') + '"/><rect x="720" y="' + (gp ? 836 : 822) + '" width="56" height="118" rx="10" fill="' + (gp ? '#5a5f6b' : '#3a3e47') + '"/>';
        G += '<path d="M0,556 L72,556 L72,960 L0,960Z" fill="' + (st.door ? '#6a3a3a' : '#1d2026') + '"/><rect x="16" y="625" width="40" height="70" rx="12" fill="#3a3e47"/>';
        G += '<rect x="92" y="868" width="96" height="62" rx="12" fill="' + (st.belt ? '#2c6b4f' : '#5a2230') + '"/><text x="140" y="908" text-anchor="middle" font-family="Arial" font-size="22" font-weight="900" fill="#fff">' + (st.belt ? '🔒' : 'OPEN') + '</text>';
        G += '<line x1="290" y1="728" x2="150" y2="668" stroke="#2f333b" stroke-width="20" stroke-linecap="round"/><line x1="510" y1="728" x2="640" y2="682" stroke="#2f333b" stroke-width="20" stroke-linecap="round"/>';
        G += '<g transform="rotate(' + w + ' 400 820)"><circle cx="400" cy="820" r="175" fill="none" stroke="#121418" stroke-width="40"/><circle cx="400" cy="820" r="175" fill="none" stroke="#2f333b" stroke-width="5"/><path d="M225,820 H575 M400,820 V995" stroke="#121418" stroke-width="32"/><circle cx="400" cy="820" r="58" fill="#1a1c21" stroke="#2f333b" stroke-width="6"/><circle cx="400" cy="645" r="10" fill="#f5c537"/></g>';
        return '<svg class="cp" viewBox="0 0 1200 960" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + G + '</svg>';
      }
      function draw() {
        main.querySelector('#bsvg').innerHTML = cockpit();
        var ring = R.ring && !st.answered;
        dash.innerHTML =
          spot(0, 150, 96, 200, 'lookL', 'look', '👀<br>Look left') + spot(1104, 150, 96, 200, 'lookR', 'look', '👀<br>Look right') +
          spot(90, 610, 160, 96, '', 'sig lights', 'Signal &amp; lights<br><small>' + (st.sig === 'L' ? '◀ left · ' : st.sig === 'R' ? 'right ▶ · ' : '') + 'lights ' + cap(st.lights).toLowerCase() + '</small>', ' data-pop="pl"') +
          spot(560, 650, 130, 80, '', 'wipers', 'Wipers<br><small>' + cap(st.wipers).toLowerCase() + '</small>', ' data-pop="pr"') +
          spot(652, 542, 96, 90, 'haz', 'haz', 'Hazards') +
          spot(210, 700, 190, 250, 'wheelL', 'wheel', '◀ Steer') + spot(400, 700, 190, 250, 'wheelR', 'wheel', 'Steer ▶') +
          ['P', 'R', 'N', 'D'].map(function (g, j) { return spot(815, 733 + j * 50, 90, 50, 'gear' + g, 'gear', g); }).join('') +
          spot(922, 722, 86, 86, 'pb', 'pb', 'Parking<br>brake') +
          spot(1010, 786, 130, 140, 'phone', 'phone', ring ? '<b class="ring">📱 Ringing!</b>' : 'Phone') +
          spot(618, 830, 92, 125, 'brake', 'brake', 'Brake') + spot(714, 814, 70, 140, 'gas', 'gas', 'Gas') +
          spot(86, 860, 110, 80, 'belt', 'belt', 'Seat belt') + spot(0, 600, 74, 120, 'door', 'door', 'Door') +
          '<div class="pop' + (pop === 'pl' ? ' open' : '') + '" style="left:6%;top:44%"><b>Turn signal</b><div class="r">' + b('sigL', '◀ Left', 'Left turn signal', st.sig === 'L') + b('sigR', 'Right ▶', 'Right turn signal', st.sig === 'R') + '</div><b>Headlights</b><div class="r">' + LIGHTS.map(function (x) { return b('l-' + x, cap(x), 'Headlights ' + x, st.lights === x); }).join('') + '</div></div>' +
          '<div class="pop' + (pop === 'pr' ? ' open' : '') + '" style="left:40%;top:48%"><b>Wipers</b><div class="r">' + WIPERS.map(function (x) { return b('w-' + x, cap(x), 'Wipers ' + x, st.wipers === x); }).join('') + '</div></div>';
        if (hinted) R.hint.forEach(function (h) { var key = h.replace(/[LR]$/, '').replace(/^l-.*/, 'lights').replace(/^w-.*/, 'wipers'); var bt = dash.querySelector('[data-a="' + h + '"]'); if (bt) bt.classList.add('hint'); dash.querySelectorAll('[data-k~="' + key + '"]' + (bt ? ':not([data-a])' : '')).forEach(function (el) { el.classList.add('hint'); }); });   // the exact spot, plus the pop-up that holds it
        var g = main.querySelector('#bgl'), lit = R.deadLights ? 'off' : st.lights, glow = '';
        if (night) glow = lit === 'high' ? 'radial-gradient(ellipse 55% 60% at 50% 75%,rgba(255,240,200,.35),transparent 70%)' : lit === 'low' ? 'radial-gradient(ellipse 45% 30% at 50% 85%,rgba(255,240,200,.3),transparent 70%)' : 'rgba(0,0,0,.45)';
        if (R.id === 'fog' && st.lights === 'high') glow = 'radial-gradient(ellipse 70% 60% at 50% 60%,rgba(255,255,255,.55),transparent 75%)';
        g.style.background = glow;
        var ds = main.querySelector('#bds'); if (ds) ds.textContent = st.dist > 0 ? 'Your turn: ' + st.dist + ' feet ahead' : 'Turn here!';
        inds();
      }
      function inds() {
        var el = main.querySelector('#bind'); if (!el) return;
        var on = function (n, v) { return '<img src="' + DS + 'dashboard-' + n + '-' + (v ? 'on' : 'off') + '.png" alt="">'; };
        el.innerHTML = on('left-indicator', (st.sig === 'L' || st.haz) && blink) + on('low-beam', st.lights === 'low' && !R.deadLights) + on('high-beam', st.lights === 'high' && !R.deadLights) + on('seat-belt', !st.belt) + on('parking-brake', st.pb) + on('right-indicator', (st.sig === 'R' || st.haz) && blink);
        var hz = main.querySelector('#bhz'); if (hz) hz.setAttribute('fill', st.haz && blink ? '#ff3b3b' : '#7a1d1d');
      }
      dash.onclick = function (e) {
        var bt = e.target.closest('button'); if (!bt) return; var a = bt.getAttribute('data-a'), pp = bt.getAttribute('data-pop');
        if (pp) { pop = pop === pp ? '' : pp; draw(); return; }
        if (a && /^(sig|l-|w-)/.test(a)) pop = '';
        if (a === 'gas') { st.gasN++; log('gas'); if (R.dist) { st.dist = Math.max(0, st.dist - 100); } else if (!R.stuck && !R.shake) st.speed = Math.min(80, st.speed + 5); st.flashGas = 1; setTimeout(function () { st.flashGas = 0; draw(); }, 250); }
        if (a === 'brake') { st.brakeN++; log('brake'); if (!R.noBrakes && !R.dist && !(R.stuck && st.gear !== 'N')) st.speed = Math.max(0, st.speed - 5); st.flashBrake = 1; setTimeout(function () { st.flashBrake = 0; draw(); }, 250); }
        if (a === 'wheelL' || a === 'wheelR') { st.wheel = Math.max(-2, Math.min(2, st.wheel + (a === 'wheelL' ? -1 : 1))); log('wheel:' + st.wheel); }
        if (a === 'sigL' || a === 'sigR') { var s = a.slice(-1); st.sig = st.sig === s ? '' : s; log('sig:' + (st.sig || 'off')); if (st.sig === 'R' && st.sigAt < 0) st.sigAt = st.dist; if (!st.sig) st.sigAt = -1; }
        if (a && a.indexOf('l-') === 0) { st.lights = a.slice(2); log('lights:' + st.lights); }
        if (a && a.indexOf('w-') === 0) { st.wipers = a.slice(2); log('wipers:' + st.wipers); }
        if (a === 'haz') { st.haz = !st.haz; log('haz:' + (st.haz ? 'on' : 'off')); }
        if (a && a.indexOf('gear') === 0) { var gg = a.slice(4); if (gg === 'P' && st.speed > 0) st.parkMoving = true; st.gear = gg; log('gear:' + gg); if (R.stuck && gg === 'N') st.speed = Math.max(0, st.speed); }
        if (a === 'pb') { st.pb = !st.pb; log('pb:' + (st.pb ? 'on' : 'off')); if (R.noBrakes && st.pb) st.speed = 0; }
        if (a === 'belt') { st.belt = !st.belt; log('belt:' + (st.belt ? 'on' : 'off')); }
        if (a === 'lookL' || a === 'lookR') log('look:' + a.slice(-1));
        if (a === 'phone') { if (MOVING(st)) st.phoneMoving = true; else st.phoneStopped = true; st.answered = true; log('phone'); }
        if (a === 'door') { st.door = true; log('door'); }
        draw();
      };
      main.querySelector('#bhint').onclick = function () { hinted = true; this.disabled = true; draw(); };
      main.querySelector('#bdone').onclick = function () {
        stop();
        var res = checks.map(function (c) { return [!!c[0](st, L), c[1], c[2]]; }), all = res.every(function (r) { return r[0]; });
        if (all && !hinted) { safe++; if (window.BADGE) window.BADGE.did('wheel:' + (R.hill ? 'hill' + HILLS.indexOf(hl) : R.id)); }
        main.querySelector('.row').outerHTML = '<div class="fb"><h3>' + (all ? '✅ Safe driving!' : '⚠️ Not quite') + (hinted ? ' <span class="small mute">(hint used: doesn’t count)</span>' : '') + '</h3><ul>' +
          res.map(function (r) { return '<li class="' + (r[0] ? 'ok' : 'no') + '">' + (r[0] ? '✓ ' : '✗ ') + '<b>' + esc(r[1]) + '</b><br><span class="small">' + esc(r[2]) + '</span></li>'; }).join('') + '</ul>' +
          '<div class="row">' + (all ? '' : '<button class="btn" id="bagain">↺ Try this one again</button>') + '<span class="grow"></span><button class="btn main" id="bnext">' + (k + 1 < deck.length ? 'Next ➜' : 'See my score') + '</button></div></div>';
        main.querySelector('#bnext').onclick = function () { k++; next(); };
        var ag = main.querySelector('#bagain'); if (ag) ag.onclick = function () { round(R); };
        Array.prototype.forEach.call(dash.querySelectorAll('button'), function (x) { x.disabled = true; });
      };
      draw();
    }
    if (only) { next(); return; }
    main.innerHTML = '<div class="card btw" id="kread"><div class="row"><h2 class="grow" style="margin:0 0 8px">🚘 Behind the Wheel</h2><button class="k-spk noprint" aria-label="Read aloud" data-say="kread">🔊 <span>Read Aloud</span></button></div>' +
      '<p><b>This is not a driving game.</b> Each round shows you a situation through the windshield. You show what a safe driver <b>does</b> by tapping the car’s controls.</p>' +
      '<ol class="howto"><li>👀 Read what is happening.</li><li>👆 Tap every control you would use (lights, wipers, signal, brake…). Some rounds need two or three.</li><li>✅ Tap <b>Done</b> to check. Each step gets a ✓ or ✗ with the rule.</li></ol>' +
      '<p class="small mute">No timer. Stuck? <b>💡 Show me</b> lights up the right controls (that round won’t count).</p>' +
      '<div class="row"><button class="btn main" id="bgo">Start</button><a class="btn" href="#/">🏠 Course</a></div></div>';
    main.querySelector('#bgo').onclick = next;
  }
  window.WHEEL = { play: play, rounds: ROUNDS };
})();

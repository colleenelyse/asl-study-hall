/* Behind the Wheel (2026-12-09): a solo practice game for the permit course (asl.cool/dmv, #/wheel).
   The student sees a situation through the windshield and works the controls the way the
   Illinois Rules of the Road 2026 handbook says. Every check points to its lesson screen.
   Practice only: no timer, no course points. A round where the hint was used does not count.
   Pictures: Colleen's game pieces (anim/view = windshield scenes, anim/dash = controls). Plan: dev/permit/behind-the-wheel-plan.md */
(function () {
  'use strict';
  var V = 'anim/view/', H = 'anim/view/hazards/', DS = 'anim/dash/', CP = 'anim/view/cockpit/';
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
      '.btw .wwyd{position:absolute;right:3%;top:4%;background:var(--purple);color:#140c2e;font-weight:900;padding:6px 12px;border-radius:999px;font-size:15px}.btw .tapnow{background:var(--warnbg);color:var(--warnink);border-radius:10px;padding:8px 12px;font-weight:700;margin:0 0 4px}.btw .howto li{margin:6px 0}.btw .cabw{overflow-x:auto;border-radius:14px;-webkit-overflow-scrolling:touch}.btw .swipe{display:none;font-size:14px;color:var(--mute);margin:0 0 4px}@media (max-width:700px){.btw .cab{min-width:660px}.btw .swipe{display:block}}.btw .cab{position:relative;width:100%;aspect-ratio:3/2;border-radius:14px;overflow:hidden;background:#24272e;user-select:none}.btw .cab .shield{position:absolute;left:0;top:0;width:100%;height:43%;aspect-ratio:auto;border-radius:0}.btw .cab .cpimg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.btw .cab .mbk{position:absolute;border-radius:40%;background:linear-gradient(#a9c3d8 0 45%,#59616e 45%)}.btw .cab .peds{position:absolute;left:27%;top:85.5%;width:21%;height:13.5%;background:#14161bdd;border-radius:10px;pointer-events:none}.btw .cab .peds img{position:absolute;inset:4% 3%;width:94%;height:92%;object-fit:contain;transition:transform .15s}.btw .cab .peds img.pb{clip-path:inset(0 52% 0 0)}.btw .cab .peds img.pg{clip-path:inset(0 0 0 60%)}.btw .cab .peds img.dn{transform:translateY(5%) scale(.97)}.btw .cab .shield>img:first-child{object-position:50% 30%}.btw #bsvg,.btw .cp{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.btw .rvm{position:absolute;left:52.6%;top:12.2%;width:18.6%;height:7.2%;object-fit:contain}.btw .cab .ind{position:absolute;left:28.5%;top:39.6%;width:20%;margin:0;gap:3%;pointer-events:none}.btw .cab .ind img{width:12%;height:auto;filter:drop-shadow(0 0 2px #000)}.btw .hs{position:absolute;inset:0}.btw .spot{position:absolute;border:2px dashed rgba(255,255,255,.35);background:rgba(166,133,242,.08);border-radius:12px;color:#fff;font:700 12px/1.15 Arial;display:flex;align-items:flex-end;justify-content:center;padding:3px;cursor:pointer;text-shadow:0 1px 3px #000}.btw .spot:hover{border-color:var(--purple);background:rgba(166,133,242,.25)}.btw .spot span{background:rgba(0,0,0,.55);border-radius:8px;padding:2px 6px}.btw .spot small{font-weight:400;font-size:11px}.btw .spot.hint{outline:3px solid var(--yellow)}.btw .pop{display:none;position:absolute;z-index:3;background:var(--card);border:2px solid var(--purple);border-radius:12px;padding:8px;font-size:13px;color:var(--ink)}.btw .pop.open{display:block}.btw .pop .r{display:flex;gap:4px;margin:4px 0 6px;flex-wrap:wrap}.btw .pop .btn.on{background:var(--purple);color:#140c2e}.btw .sit{font-size:18px;font-weight:700;margin:10px 2px}.btw .dash{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;margin-top:8px}' +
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
        '<p class="swipe">↔ <span>Swipe sideways to see the whole car.</span></p><div class="cabw"><div class="cab">' +
        '<div class="shield' + (R.shake ? ' shake' : '') + '"><img id="bscn" src="' + V + scene + '.jpg" alt=""' + (R.top ? ' style="object-position:50% 0%"' : '') + '>' + (R.over || []).map(function (o) { return '<img src="' + V + 'overlays-' + o + '.png" alt="">'; }).join('') +
        (R.pieces || []).map(function (p) { return '<img class="pc" src="' + H + p[0] + '.png" alt="" style="left:' + p[1] + '%;top:' + p[2] + '%;width:' + p[3] + '%">'; }).join('') +
        '<div class="glow" id="bgl"></div><img id="bwp" src="' + V + 'wipers-wiper-00.png" alt="" style="opacity:0">' +
        (R.dist ? '<div class="hud" id="bds"></div>' : '') + '</div>' +
        '<div class="mbk" style="left:52%;top:11.8%;width:19.6%;height:7.8%;border-radius:12px"></div><div class="mbk" style="left:2.6%;top:30.5%;width:12.6%;height:10.8%"></div><div class="mbk" style="left:90.6%;top:30.5%;width:9%;height:10%"></div>' +
        (R.mirror ? '<img class="rvm" src="' + H + R.mirror + '.png" alt="Police car with flashing lights in the rearview mirror">' : '') +
        '<img class="cpimg" src="' + CP + 'cockpit-driver-seat.png.webp" alt="">' +            // Colleen's driver's-seat picture (batch 3, 12/12): the glass is see-through
        '<div class="peds"><img class="pb" src="' + CP + 'cockpit-pedals.png" alt=""><img class="pg" src="' + CP + 'cockpit-pedals.png" alt=""></div>' +
        '<div id="bsvg"></div>' +
        '<div class="ind" id="bind"></div><div class="hs" id="bdash"></div></div></div>' +
        '<div class="row" style="margin-top:12px"><button class="btn" id="bhint">💡 Show me</button><span class="grow"></span><button class="btn main" id="bdone">Done ✓</button></div>' +
        '<p class="small mute">📖 <a href="' + ref.href + '">' + esc(ref.title) + '</a> ' + esc(ref.page) + '</p></div>';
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
      // tap spots, in percent of the driver's-seat picture: [x, y, w, h]
      function spot(x, y, w, h, act, key, label, extra) { return '<button class="spot" style="left:' + x + '%;top:' + y + '%;width:' + w + '%;height:' + h + '%"' + (act ? ' data-a="' + act + '"' : '') + ' data-k="' + key + '"' + (extra || '') + ' aria-label="' + esc(label.replace(/<[^>]+>/g, '')) + '"><span>' + label + '</span></button>'; }
      function b(act, txt, aria, on) { return '<button class="btn sm' + (on ? ' on' : '') + '" data-a="' + act + '" aria-label="' + esc(aria || txt) + '">' + txt + '</button>'; }
      function cap(x) { return x === 'parking' ? 'Park' : x === 'intermittent' ? 'Int' : x[0].toUpperCase() + x.slice(1); }
      function cockpit() {                                        // states drawn over Colleen's picture, in its 1536 x 1024 pixels
        var G = '', GX = { P: [985, 815], R: [992, 839], N: [999, 862], D: [1008, 884] }, T = function (x) { var E = window.PERMIT_UI_ES; return E && E[x] || x; };   // SVG text is not translated by the page, so look it up here
        G += '<text x="507" y="508" text-anchor="middle" font-family="Arial" font-size="44" font-weight="800" fill="#e8f1ff">' + st.speed + '</text><text x="507" y="534" text-anchor="middle" font-family="Arial" font-size="17" font-weight="700" fill="#8fa6b8">' + T('mph') + '</text>';
        G += '<circle cx="' + GX[st.gear][0] + '" cy="' + GX[st.gear][1] + '" r="15" fill="none" stroke="#f5c537" stroke-width="5"/>';
        G += '<circle id="bhz" cx="1018" cy="445" r="25" fill="transparent"/>';
        if (st.pb) G += '<circle cx="1083" cy="958" r="32" fill="none" stroke="#f2668b" stroke-width="6"/>';
        if (R.ring && !st.answered) G += '<rect x="1153" y="732" width="96" height="152" rx="16" fill="#4ab0f5" opacity=".75" transform="rotate(6 1201 808)"/>';
        if (st.door) G += '<path d="M0,500 L230,470 L250,1024 L0,1024Z" fill="#c0392b" opacity=".35"/>';
        G += '<rect x="282" y="868" width="108" height="34" rx="9" fill="' + (st.belt ? '#2c6b4f' : '#7a1d2e') + '" opacity=".92"/><text x="336" y="892" text-anchor="middle" font-family="Arial" font-size="19" font-weight="900" fill="#fff">' + T(st.belt ? 'Buckled' : 'Unbuckled') + '</text>';
        if (st.wheel) { var L2 = st.wheel < 0, n = Math.abs(st.wheel), cx = 614, cy = 620, r = 300, a0 = -90, a1 = a0 + (L2 ? -1 : 1) * 40 * n, rad = function (d) { return d * Math.PI / 180; };
          var x0 = cx + r * Math.cos(rad(a0)), y0 = cy + r * Math.sin(rad(a0)), x1 = cx + r * Math.cos(rad(a1)), y1 = cy + r * Math.sin(rad(a1));
          G += '<path d="M' + x0.toFixed(0) + ',' + y0.toFixed(0) + ' A' + r + ',' + r + ' 0 0 ' + (L2 ? 0 : 1) + ' ' + x1.toFixed(0) + ',' + y1.toFixed(0) + '" fill="none" stroke="#f5c537" stroke-width="12" stroke-linecap="round"/>' +
            '<circle cx="' + x1.toFixed(0) + '" cy="' + y1.toFixed(0) + '" r="16" fill="#f5c537"/><text x="614" y="292" text-anchor="middle" font-family="Arial" font-size="26" font-weight="900" fill="#f5c537" stroke="#000" stroke-width="5" paint-order="stroke">' + T((L2 ? '◀ Wheel turned left' : 'Wheel turned right ▶') + (n > 1 ? ' (all the way)' : '')) + '</text>'; }
        var pe = main.querySelectorAll('.peds img'); if (pe.length) { pe[0].classList.toggle('dn', !!st.flashBrake); pe[1].classList.toggle('dn', !!st.flashGas); }
        return '<svg class="cp" viewBox="0 0 1536 1024" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + G + '</svg>';
      }
      function draw() {
        main.querySelector('#bsvg').innerHTML = cockpit();
        var ring = R.ring && !st.answered;
        dash.innerHTML =
          spot(0, 8, 6.5, 20, 'lookL', 'look', '👀<br>Look left') + spot(93.5, 4, 6.5, 22, 'lookR', 'look', '👀<br>Look right') +
          spot(16.5, 47, 12.5, 8, '', 'sig lights', 'Signal &amp; lights<br><small>' + (st.sig === 'L' ? '◀ left · ' : st.sig === 'R' ? 'right ▶ · ' : '') + 'lights ' + cap(st.lights).toLowerCase() + '</small>', ' data-pop="pl"') +
          spot(49, 47, 10.5, 8, '', 'wipers', 'Wipers<br><small>' + cap(st.wipers).toLowerCase() + '</small>', ' data-pop="pr"') +
          spot(63.6, 40.2, 5.4, 7.4, 'haz', 'haz', 'Hazards') +
          spot(22, 61, 18, 22, 'wheelL', 'wheel', '◀ Steer') + spot(40, 61, 18, 22, 'wheelR', 'wheel', 'Steer ▶') +
          spot(61.5, 76.5, 6.8, 12, '', 'gear', 'Gear<br><small>' + st.gear + '</small>', ' data-pop="pg"') +
          spot(67.2, 89.4, 6.6, 8.4, 'pb', 'pb', 'Parking brake') +
          spot(74.5, 71, 7.5, 16, 'phone', 'phone', ring ? '<b class="ring">📱 Ringing!</b>' : 'Phone') +
          spot(27.5, 86, 10.5, 13, 'brake', 'brake', 'Brake') + spot(38.5, 86, 9, 13, 'gas', 'gas', 'Gas') +
          spot(17.5, 85.5, 9, 8.5, 'belt', 'belt', 'Seat belt') + spot(7.5, 52, 8, 10, 'door', 'door', 'Door') +
          '<div class="pop' + (pop === 'pl' ? ' open' : '') + '" style="left:6%;top:44%"><b>Turn signal</b><div class="r">' + b('sigL', '◀ Left', 'Left turn signal', st.sig === 'L') + b('sigR', 'Right ▶', 'Right turn signal', st.sig === 'R') + '</div><b>Headlights</b><div class="r">' + LIGHTS.map(function (x) { return b('l-' + x, cap(x), 'Headlights ' + x, st.lights === x); }).join('') + '</div></div>' +
          '<div class="pop' + (pop === 'pr' ? ' open' : '') + '" style="left:40%;top:48%"><b>Wipers</b><div class="r">' + WIPERS.map(function (x) { return b('w-' + x, cap(x), 'Wipers ' + x, st.wipers === x); }).join('') + '</div></div>' +
          '<div class="pop' + (pop === 'pg' ? ' open' : '') + '" style="left:50%;top:60%"><b>Gear</b><div class="r">' + ['P', 'R', 'N', 'D'].map(function (g) { return b('gear' + g, g, { P: 'Park', R: 'Reverse', N: 'Neutral', D: 'Drive' }[g], st.gear === g); }).join('') + '</div></div>';
        if (hinted) R.hint.forEach(function (h) { var key = h.replace(/^gear.*/, 'gear').replace(/[LR]$/, '').replace(/^l-.*/, 'lights').replace(/^w-.*/, 'wipers'); var bt = dash.querySelector('[data-a="' + h + '"]'); if (bt) bt.classList.add('hint'); dash.querySelectorAll('[data-k~="' + key + '"]' + (bt ? ':not([data-a])' : '')).forEach(function (el) { el.classList.add('hint'); }); });   // the exact spot, plus the pop-up that holds it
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
        var hz = main.querySelector('#bhz'); if (hz) hz.setAttribute('fill', st.haz && blink ? 'rgba(255,59,59,.85)' : 'transparent');
      }
      dash.onclick = function (e) {
        var bt = e.target.closest('button'); if (!bt) return; var a = bt.getAttribute('data-a'), pp = bt.getAttribute('data-pop');
        if (pp) { pop = pop === pp ? '' : pp; draw(); return; }
        if (a && /^(sig|l-|w-|gear)/.test(a)) pop = '';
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

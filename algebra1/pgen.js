/* asl.cool/algebra1 — picture problems (2026-12-13, Colleen's plan: "customized, interactive images a major component").
   Each TEMPLATE makes a fresh word problem from a seed: the same numbers go into the question, the picture's labels, the choices,
   the hint, and the worked steps. Each SCENE is one of her pictures with its blank surfaces measured (calibrated by eye on a grid, 12/13).

   ADDING A NEW BATCH (no engine changes needed):
   1. Put the pictures in img/real/ (1200 wide, 3:2) and add a scene(): regions measured on a 5% grid.
        ['b', left, top, width, height, 'w'?]  a blank sign, board, or screen (lines are stacked and shrink to fit; 'w' = white text)
        ['p', centerX, centerY, maxWidth, fontSize]  a white label pill (prices on things with no blank surface)
        ['t', centerX, centerY, maxWidth, fontSize]  text only, for small blank cards
      All numbers are % of the picture. Optional map: { meaningKey: regionName } so one template can use several pictures.
   2. Add T(id, [scene ids], lesson, level, function (r) { ... return { v, q, ov, a, why, w: [[wrong, why], ...], h, sol }; }).
      r.i(lo, hi) whole numbers, r.p(list), r.name(). Return null to reject a bad draw (the engine draws again).
      ov = { region: 'text' or ['line', 'line'] }. NEVER put the value the student must find in ov: write '?' or leave it out.
      g = [[x1, y1, x2, y2], ...] dimension lines (% of the picture). note = a small line under the picture ("Not to scale.").
      Every number in ov must also be in q (screen readers and the Hide Picture button rely on the text).
   3. Add an independent check to _tools/test-pgen.js and run: node _tools/test-pgen.js  (500 seeds per template). */
(function () {
  var G = window.GEO = window.GEO || {};
  var SC = {}, TP = [];
  function scene(id, src, alt, R, map, fixed) { SC[id] = { id: id, src: src, alt: alt, R: R, map: map || {}, fixed: fixed || '' }; }
  function T(id, scenes, t, lvl, gen) { TP.push({ id: id, scenes: scenes, t: t, lvl: lvl, gen: gen }); }

  /* ---------- numbers and words ---------- */
  function rnd(x, d) { var k = Math.pow(10, d == null ? 2 : d), y = x * k; return (y < 0 ? -1 : 1) * Math.round(Math.abs(y) + 1e-7) / k; }      // the 1e-7 makes 72.25 round to 72.3 like a calculator
  function N(x) { x = rnd(x, 2); return (x < 0 ? '−' : '') + Math.abs(x).toLocaleString('en-US'); }
  function M(x) { x = rnd(x, 2); var a = Math.abs(x), s = a % 1 ? a.toFixed(2) : String(a); if (a >= 1000) s = a.toLocaleString('en-US', { minimumFractionDigits: a % 1 ? 2 : 0, maximumFractionDigits: 2 }); return (x < 0 ? '−$' : '$') + s; }
  function term(c, v, first) { if (c === 0) return ''; var a = Math.abs(c), s = (a === 1 && v ? '' : N(a)) + v; return first ? (c < 0 ? '−' : '') + s : (c < 0 ? ' − ' : ' + ') + s; }
  function lin(m, b, x) { var s = term(m, x, true); return (s ? s + (b ? term(b, '', false) : '') : N(b)); }
  function poly(a, b, c) { return term(a, 'x²', true) + term(b, 'x', !a) + term(c, '', false); }
  function whole(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  var NAMES = ['Maya', 'DeShawn', 'Priya', 'Mateo', 'Aaliyah', 'Wei', 'Jordan', 'Fatima', 'Liam', 'Sofia', 'Kenji', 'Amara', 'Diego', 'Zoe', 'Malik', 'Ana', 'Noah', 'Leila'];
  function rng(seed) {
    var s = seed >>> 0;
    function f() { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    return { f: f, i: function (a, b) { return a + Math.floor(f() * (b - a + 1)); }, p: function (l) { return l[Math.floor(f() * l.length)]; }, name: function () { return NAMES[Math.floor(f() * NAMES.length)]; } };
  }

  /* ================= SCENES (regions measured 12/13 on a 5% grid) ================= */
  scene('movie-snack-counter', 'real/movie-snack-counter.jpg', 'A movie theater snack counter. A teen waits while a worker rings up 3 tickets and 2 popcorn tubs.',
    { tix1: ['p', 40.6, 82.5, 8, 2.6], tix2: ['p', 48.4, 82.5, 8, 2.6], tix3: ['p', 56.4, 82.5, 8, 2.6], tub1: ['p', 44.7, 66, 10, 3], tub2: ['p', 60.2, 66, 10, 3] }, null, '3 tickets and 2 popcorn tubs');
  scene('movie-snack-counter-overlay', 'real/movie-snack-counter-overlay.jpg', 'A movie theater snack counter with a three-part menu board above the popcorn machine and soda fountain.',
    { pT: ['b', 9, 9, 25, 22], pP: ['b', 37.5, 9, 25, 22], pD: ['b', 66, 9, 25, 22] });
  scene('gym-signup-desk-overlay', 'real/gym-signup-desk-overlay.jpg', 'A gym front desk. A worker talks with a teen in front of a big sign board.',
    { board: ['b', 36, 5, 33, 38] }, { fee: 'board', rate: 'board' });
  scene('gym-signup-desk', 'real/gym-signup-desk.jpg', 'A teen signs up at a gym desk. A small sign on the desk has two price panels.',
    { p1: ['p', 86, 56, 14, 2.1], p2: ['p', 86, 72.5, 14, 2.1] }, { fee: 'p1', rate: 'p2' });
  scene('outdoor-thermometer', 'real/outdoor-thermometer.jpg', 'A frosty dial thermometer outside a window on a snowy day.',
    { read: ['p', 80, 10, 34, 3] });
  scene('outdoor-thermometer-c', 'cartoon/outdoor-thermometer.jpg', 'A drawing of a dial thermometer outside a frosty window on a snowy day.',
    { read: ['p', 79, 8, 36, 3] });
  scene('table-measurement', 'real/table-measurement.jpg', 'A student measures the length of a classroom table with a tape measure.',
    { len: ['p', 53, 72, 20, 3.2], wid: ['p', 91, 84, 15, 3] });
  scene('rectangular-lawn', 'real/rectangular-lawn.jpg', 'A rectangular lawn seen from straight above, edged with mulch and bushes.',
    { top: ['p', 49.5, 15, 30, 3.2], left: ['p', 23, 49, 14, 3.2], mid: ['p', 49.5, 49, 44, 3.4] });
  scene('art-club-tshirts', 'real/art-club-tshirts.jpg', 'A rack of art club T-shirts in three colors with hanging price tags under a blank sign.',
    { board: ['b', 28, 4, 43, 17], tag1: ['p', 21.7, 49.5, 9, 2.4], tag2: ['p', 51.7, 49.5, 9, 2.4], tag3: ['p', 80.7, 49.5, 9, 2.4] });
  scene('grocery-bags-same', 'real/grocery-bags-same.jpg', 'Three paper grocery bags. Each bag holds 2 red apples and 1 loaf of bread.',
    { apple: ['p', 38.5, 15, 15, 3.4], bread: ['p', 71.5, 15, 15, 3.4] }, null, '3 bags, each with 2 apples and 1 loaf');
  scene('rideshare-phone', 'real/rideshare-phone.jpg', 'A hand holds a phone on a city street. The screen shows a ride receipt.',
    { screen: ['b', 39, 14, 22, 68] });
  scene('square-garden-bed', 'real/square-garden-bed.jpg', 'A square raised garden bed seen from straight above.',
    { L: ['p', 11, 49, 18, 3.2], Rr: ['p', 89, 49, 18, 3.2] });
  scene('concert-tickets', 'real/concert-tickets.jpg', 'A concert ticket board with three ticket rows and a price panel beside each.',
    { l1: ['b', 18, 27, 29, 17], l2: ['b', 18, 51, 29, 16], l3: ['b', 18, 75, 29, 16], r1: ['b', 62, 27, 22, 17], r2: ['b', 62, 51, 22, 16], r3: ['b', 62, 75, 22, 16] });
  scene('bake-sale-table', 'real/bake-sale-table.jpg', 'A school bake sale table with cupcakes, cookies, brownies, and rice treats, each with a price card.',
    { board: ['b', 33, 8, 34, 30], choc: ['t', 20.7, 52.5, 9, 2.2], cookie: ['t', 48.9, 62, 9, 2.6], van: ['t', 78.9, 52.5, 9, 2.2], brownie: ['t', 23.6, 83, 11, 2.6], rice: ['t', 76.9, 82.4, 11, 2.6] });
  scene('phone-repair-bench', 'real/phone-repair-bench.jpg', 'A phone repair counter with a cracked phone and a price board.',
    { board: ['b', 31, 18, 38, 52] });
  scene('two-candles', 'real/two-candles.jpg', 'Two lit candles: a taller candle A and a shorter candle B, each with a label.',
    { A: ['b', 24, 37, 17, 20], B: ['b', 57, 53, 17, 19] });
  scene('two-bike-shops', 'real/two-bike-shops.jpg', 'Two bike rental shops side by side, each with a price board.',
    { A: ['b', 7, 31, 38, 22], B: ['b', 57, 31, 37, 22] });
  scene('two-phones-plans', 'real/two-phones-plans.jpg', 'Two phone plan signs on a store counter.',
    { hA: ['b', 15, 14, 34, 6, 'w'], A: ['b', 15, 24, 34, 56], hB: ['b', 53, 14, 34, 6, 'w'], B: ['b', 53, 24, 34, 56] });
  scene('road-trip-car', 'real/road-trip-car.jpg', 'The inside of a car on a highway, with a big dashboard screen, a map, and a notebook.',
    { screen: ['b', 29, 21, 49, 33] });
  scene('dog-run-fence', 'real/dog-run-fence.jpg', 'A rectangular fenced dog run seen from above, with a dog, a ramp, a ball, and a water bowl.',
    { top: ['p', 50, 4.5, 30, 3], left: ['p', 12.5, 48, 17, 3.2], mid: ['p', 50, 62, 50, 3.4] });
  scene('circular-track', 'real/circular-track.jpg', 'A circular running track seen from straight above, with grass inside.',
    { rad: ['p', 63, 44, 17, 3.2], mid: ['p', 49, 62, 40, 3.4], wid: ['p', 89, 49, 16, 2.8] });
  scene('pizza-toppings', 'real/pizza-toppings.jpg', 'A pepperoni pizza cut into 8 slices beside 6 bowls of toppings and a blank menu card.',
    { menu: ['b', 71, 12, 23, 70] }, null, '8 slices and 6 toppings');
  scene('phone-battery-game', 'real/phone-battery-game.jpg', 'A phone standing on a desk next to a charger. The screen is blank.',
    { screen: ['b', 39, 14, 23, 70] });
  scene('field-trip-fundraiser', 'real/field-trip-fundraiser.jpg', 'A fundraiser table with a poster board of four blank boxes, a roll of tickets, and a money jar.',
    { title: ['b', 31, 9, 38, 17], left: ['b', 15, 32, 29, 21], right: ['b', 55, 32, 29, 21], bottom: ['b', 25, 59, 49, 18] });
  /* batch 12 supplement (alternates) and batch 13 */
  scene('circular-track-alt', 'real/circular-track-alt.jpg', 'A circular track from above with a radius line and a diameter line drawn across the grass circle, each with a blank label.',
    { ru: ['b', 45, 23, 13, 6.5], du: ['b', 40.5, 55.5, 19, 6], mid: ['p', 50, 76, 40, 3.2] });
  scene('dog-run-fence-context', 'real/dog-run-fence-context.jpg', 'A fenced dog park with two dogs, a bench, a gate, and a blank sign out front.',
    { sign: ['b', 68.5, 66, 17, 15] });
  scene('phone-battery-game-alt', 'real/phone-battery-game-alt.jpg', 'A phone showing a battery icon next to a blank card on a desk.',
    { card: ['b', 44, 26, 50, 50], bat: ['bat', 19.5, 31.5, 13, 34] }, { screen: 'card' });
  scene('pizza-toppings-alt', 'real/pizza-toppings-alt.jpg', 'A pizza with 4 toppings (pepperoni, mushrooms, green peppers, and olives) in front of a topping bar, beside a blank menu card.',
    { menu: ['b', 71, 14, 23, 48] }, null, '4 toppings on the pictured pizza');
  scene('road-trip-car-alt', 'real/road-trip-car-alt.jpg', 'A car parked by a highway next to a blank road sign. Its trip meter reads 0.0 miles.',
    { sign: ['b', 67, 11, 28, 27] }, { screen: 'sign' });
  scene('elevator-capacity', 'real/elevator-capacity.jpg', 'Inside an elevator, looking out at a school hallway. A certificate above the floor buttons lists the capacity.',
    { cap: ['t', 86.5, 16.8, 7, 1.7], per: ['t', 86.5, 20.3, 7, 1.7], card: ['p', 37, 22, 34, 2.8] });
  scene('food-truck', 'real/food-truck.jpg', 'A teal and yellow food truck with its service window open, a big blank chalkboard menu on its side, and a blank sidewalk chalkboard.',
    { menu: ['b', 67.5, 17, 26, 42, 'k'], aframe: ['b', 8.8, 60, 13.5, 25, 'k'] });
  scene('tomato-plant', 'real/tomato-plant.jpg', 'Tomato plants in a greenhouse bed with a blank wooden plant tag and a digital thermometer on a stake.',
    { tag: ['b', 5.5, 57.5, 21.5, 21], disp: ['b', 72.5, 31.5, 15.5, 12.5, 'l'] });
  scene('fair-ride-tickets', 'real/fair-ride-tickets.jpg', 'A fair ticket booth with a blank sign on top and a blank price board, a Ferris wheel behind it, and two sample tickets in front.',
    { head: ['b', 26, 6.5, 47, 13], prices: ['b', 74.5, 34, 21, 38] });
  scene('drone-battery', 'real/drone-battery.jpg', 'A drone and its controller on a wooden table by a field. The controller screen shows a battery outline and a blank readout.',
    { bat: ['hbat', 71.3, 50, 14.8, 9], read: ['b', 65.5, 62, 28, 9.5, 'c'] });
  scene('robotics-club', 'real/robotics-club.jpg', 'Four students in safety glasses build a robot at a workshop table with a money jar, cupcakes, cookies, and a blank chalkboard sign.',
    { board: ['b', 78, 37.5, 17, 25, 'k'] });
  scene('lizard-tank', 'real/lizard-tank.jpg', 'A bearded dragon on rocks in a glass tank with heat lamps, a wall thermometer, and a small digital sensor.',
    { disp: ['b', 84.2, 32.6, 7.6, 7.6, 'l'], card: ['p', 47, 21, 26, 2.8] });
  scene('ride-height-sign', 'real/ride-height-sign.jpg', 'A girl stands by a height post at the entrance to a roller coaster line, under a blank ride sign.',
    { sign: ['b', 55, 7.5, 37, 13.5] }, null, 'The marks on the height post are not a real scale.');
  scene('thermostat-wall', 'real/thermostat-wall.jpg', 'A digital thermostat on a living room wall, with up and down buttons.',
    { num: ['bx', 61.5, 36.5, 17, 14.5, '#02304f'], card: ['p', 71.5, 80, 30, 3] });
  scene('fair-ride-tickets-alt', 'real/fair-ride-tickets-alt.jpg', 'A ticket booth at a fair entrance with a worker inside, a blank sign board by the gate, and a Ferris wheel behind.',
    { prices: ['b', 47.5, 54.5, 12, 25] });
  scene('drone-battery-alt', 'real/drone-battery-alt.jpg', 'A drone on a rock overlooking a lake, next to its battery pack.',
    { bat: ['hbat', 76, 58.3, 14.5, 9.8, 'd'], read: ['p', 78, 85, 34, 2.6] });
  scene('jelly-bean-jar', 'real/jelly-bean-jar.jpg', 'A big glass jar of jelly beans on a classroom table.', { card: ['p', 76, 62, 40, 3.4], chart: ['ch', 48, 12, 44, 62] }, null, 'The beans are not meant to be counted.');
  scene('soccer-ball-scale', 'real/soccer-ball-scale.jpg', 'A soccer ball on a digital kitchen scale in a science lab.', { disp: ['b', 43, 66.4, 14.2, 5.4, 'l'], card: ['p', 25, 84, 40, 3.2] });
  scene('oven-dial', 'real/oven-dial.jpg', 'A stainless steel oven with a blank digital display between two knobs. The oven light is on.', { disp: ['b', 29, 10.5, 21, 10, 'o'], card: ['p', 50, 93, 44, 3.2] });
  scene('carry-on-bag', 'real/carry-on-bag.jpg', 'A blue carry-on suitcase next to a metal bag sizer with a blank blue sign at an airport.', { sign: ['b', 58, 19.5, 21.5, 13, 'w'], plate: ['b', 58.5, 35.5, 20.5, 10] }, null, 'The handle is pulled up.');
  scene('school-vans', 'real/school-vans.jpg', 'Three white passenger vans parked in front of a brick school.', { card: ['p', 70, 75, 46, 3.4] }, null, '3 vans');
  scene('lawn-mowing', 'real/lawn-mowing.jpg', 'A teen in safety glasses pushes a red lawn mower across a big green lawn.', { card: ['p', 72, 55, 44, 3.4] });
  scene('school-lockers', 'real/school-lockers.jpg', 'A row of blue, yellow, red, and green school lockers numbered 101 to 110.', { card: ['p', 83, 93, 32, 3.2] }, null, 'Lockers 101 to 110');
  scene('vending-machine-broken', 'real/vending-machine-broken.jpg', 'A vending machine full of snacks and drinks against a tiled wall.', { card: ['p', 86, 40, 26, 3.2] });
  scene('smoothie-shop-job', 'real/smoothie-shop-job.jpg', 'A smoothie shop counter with four smoothies, blenders, fruit, and a chalkboard menu.', { card: ['p', 76, 73, 40, 3.4] });
  scene('function-machine', 'real/function-machine.jpg', 'A toy function machine: an input card on the left conveyor, a rule window on the machine, and an output card on the right.',
    { inp: ['b', 12.3, 49.5, 12.5, 17], rule: ['b', 35, 37, 28, 11.5], out: ['b', 74.7, 49.5, 12.5, 17] });
  scene('car-wash-fundraiser', 'real/car-wash-fundraiser.jpg', 'A school car wash fundraiser with soapy cars, buckets, a hose, and a blank sign.', { sign: ['b', 5.5, 37, 19.5, 42] });
  scene('movie-tickets-four', 'real/movie-tickets-four.jpg', 'A movie theater snack counter with two tickets on the counter and a blank sign in a stand.', { stand: ['p', 80, 86, 34, 3.4] }, null, '2 tickets shown');
  scene('soccer-kick', 'real/soccer-kick.jpg', 'A teen kicks a soccer ball high into the air on a grass field.', { card: ['p', 70, 78, 44, 3.6], chart: ['ch', 62, 3, 36, 44] }, null, 'Context only; not a measured path.');
  scene('used-car-lot', 'real/used-car-lot.jpg', 'A gray used car with a blank sticker in the windshield on a car lot.', { card: ['p', 30, 9, 44, 3.4], chart: ['ch', 1.5, 2, 44, 44] }, null, 'SUV grille emblems blurred.');
  scene('rabbit-farm', 'real/rabbit-farm.jpg', 'Several rabbits on the grass in a fenced pen with a wooden hutch.', { card: ['p', 30, 10, 44, 3.4] });
  scene('theater-seat-rows', 'real/theater-seat-rows.jpg', 'Rows of red theater seats facing a stage with a red curtain.', { card: ['p', 50, 10, 44, 3.4] }, null, 'Photo rows are not a verified pattern.');
  scene('banquet-tables-row', 'real/banquet-tables-row.jpg', 'A long row of tables pushed end to end, with chairs on both sides, in a hall.', { card: ['p', 78, 75, 40, 3.2] });
  scene('running-shoes-calendar', 'real/running-shoes-calendar.jpg', 'A teen runs on a red track while someone holds a stopwatch.', { card: ['p', 62, 24, 40, 3.4] });
  scene('wheelchair-ramp', 'real/wheelchair-ramp.jpg', 'A concrete ramp with metal handrails along a brick school wall.', { tri: ['tri', 3, 10, 30, 28], card: ['p', 50, 90, 50, 3.4] }, null, 'Drawn triangle, not measured from the photo.');
  scene('stairs-side', 'real/stairs-side.jpg', 'A staircase seen from the side, with a wooden handrail on a cream wall.', { tri: ['tri', 4, 5, 34, 30], card: ['p', 80, 90, 34, 3.4] }, null, 'Drawn triangle, not measured from the photo.');
  scene('ski-slopes-four', 'real/ski-slopes-four.jpg', 'A snowy ski hill sloping down to a flat area, with pine trees and mountains.', { tri: ['tri', 66, 10, 31, 27], card: ['p', 76, 56, 40, 3.4] }, null, 'Drawn triangle, not measured from the photo.');
  scene('dog-walker', 'real/dog-walker.jpg', 'A teen walks a golden retriever on a leash along a sidewalk.', { card: ['p', 75, 17, 44, 3.4] });
  scene('climbing-gym', 'real/climbing-gym.jpg', 'A climber in a harness on an indoor climbing wall with colorful holds.', { card: ['p', 42, 85, 40, 3.4] });
  scene('candle-ruler', 'real/candle-ruler.jpg', 'A lit candle in a glass jar next to a wooden ruler.', { card: ['p', 78, 76, 40, 3.4] }, null, 'Ruler numbers blurred; heights are in the label.');
  scene('party-snacks', 'real/party-snacks.jpg', 'A party table with cupcakes, cookies, popcorn, chips, drinks on ice, and blue cups.', { card: ['p', 78, 91, 40, 3.4] }, null, 'Amounts are the shopping order, not what is pictured.');
  scene('city-grid-map', 'real/city-grid-map.jpg', 'An aerial view of city blocks on a street grid with a small park.', { card: ['p', 82, 93, 34, 3.4] });
  scene('soccer-field-lines', 'real/soccer-field-lines.jpg', 'An aerial view of a soccer field with its white lines.', { card: ['p', 50, 95, 50, 3.4] });
  scene('weather-morning', 'real/weather-morning.jpg', 'A frosty field at sunrise, seen past a post with a blank temperature panel.', { temp: ['b', 25, 30, 12.5, 28], card: ['p', 70, 88, 40, 3.4] }, null, 'Thermometer scale removed; temperatures are in the labels.');
  scene('two-runners-track', 'real/two-runners-track.jpg', 'Two teens run on a track: one in gray behind, one in blue ahead.', { gray: ['p', 20, 30, 24, 3.2], blue: ['p', 70, 30, 30, 3.2] }, null, 'Blue is ahead.');
  scene('two-savings-jars', 'real/two-savings-jars.jpg', 'Two glass savings jars with bills and coins, one labeled with a piggy bank picture and one with a beach picture.', { left: ['p', 31, 93, 30, 3.2], right: ['p', 67, 93, 30, 3.2] });
  scene('soccer-team-scoreboard', 'real/soccer-team-scoreboard.jpg', 'Soccer players by a bench in front of a blank scoreboard.', { top: ['p', 67.5, 13, 24, 3.4], left: ['p', 57, 25, 12, 3.2], right: ['p', 78.5, 25, 12, 3.2] }, null, 'Jersey numbers blurred.');
  scene('snack-bar-hotdogs', 'real/snack-bar-hotdogs.jpg', 'A snack bar window with hot dogs, pretzels, popcorn, and bottled water, under three blank black boards.', { p1: ['b', 16, 11.5, 22.5, 21, 'w'], p2: ['b', 40.5, 11.5, 21.5, 21, 'w'], p3: ['b', 63.5, 11.5, 22.5, 21, 'w'] }, null, 'Side boards painted blank.');
  scene('school-store', 'real/school-store.jpg', 'A school store shelf with notebooks, pencils, pens, binders, folders, rulers, and calculators, with blank price tags.', { nb: ['p', 17.5, 33, 18, 3.2], pen: ['p', 75.7, 33, 16, 3.2], card: ['p', 50, 79, 40, 3.2] });
  scene('dimes-quarters', 'real/dimes-quarters.jpg', 'Three quarters and four dimes on a wooden table next to a blank white card.', { card: ['b', 60, 18, 25, 48] }, null, '3 quarters, 4 dimes');
  scene('two-pools-draining', 'real/two-pools-draining.jpg', 'Two backyard pools side by side, each with a hose and a blank sign above.', { A: ['b', 8, 7, 33, 13], B: ['b', 59, 7, 33, 13] });
  scene('two-taxis', 'real/two-taxis.jpg', 'A yellow taxi and a white taxi at an airport curb, each behind a blank sign.', { L: ['b', 12, 37, 22, 44], R: ['b', 71, 36, 19.5, 44] });
  scene('storage-cube', 'real/storage-cube.jpg', 'A dark blue cube-shaped storage bin on a classroom desk, with arrows along its height, width, and depth.', { h: ['p', 24, 44.6, 12, 3.2], w: ['p', 46, 82.2, 12, 3.2], d: ['p', 77.5, 73.3, 12, 3.2], card: ['p', 78, 8, 40, 3.2] });
  scene('computer-chip', 'real/computer-chip.jpg', 'A tiny computer chip resting on a fingertip.', { card: ['p', 72, 82, 44, 3.4] });
  scene('sun-earth', 'real/sun-earth.jpg', 'The Sun on the left and a small Earth on the right, in space.', { card: ['p', 72, 85, 44, 3.4] }, null, 'Not to scale.');
  scene('red-blood-cells', 'real/red-blood-cells.jpg', 'Many round red blood cells seen under a microscope, with one larger purple-stained white blood cell.', { card: ['p', 50, 90, 46, 3.4] });
  scene('triangle-garden', 'real/triangle-garden.jpg', 'A triangle garden with sides labeled x + 3, x + 3, and 2x − 1.', { card: ['p', 82, 12, 26, 3.6] });
  scene('cardboard-window', 'real/cardboard-window.jpg', 'A cardboard rectangle (x + 6 by x + 4) with a window (x + 2 by x) cut out, leaving a 2-unit border.', { card: ['p', 50, 93, 40, 3.4] });
  scene('photo-frame', 'real/photo-frame.jpg', 'A wooden frame, x + 6 by x + 4, with a 3-unit border around a lake photo that is x by x − 2.', { card: ['p', 50, 93, 40, 3.4] });
  scene('poster-wall', 'real/poster-wall.jpg', 'A blank blue poster, x + 4 wide and x + 2 tall.', { card: ['p', 55, 50, 34, 4] });
  scene('garden-path-around', 'real/garden-path-around.jpg', 'A square garden of side x with a gravel path of width w on all sides; the whole square is x + 2w.', { card: ['p', 90, 60, 17, 3] });
  scene('patio-bigger', 'real/patio-bigger.jpg', 'A square dark-gray patio seen from above, with a strip of light pavers added along the right side and the bottom.', { top: ['p', 42.6, 8, 10, 3.6], left: ['p', 24, 40, 10, 3.6], addR: ['p', 73.3, 40, 12, 2.8], addB: ['p', 50, 86, 14, 3], side: ['p', 90, 50, 18, 3] });
  scene('drone-launch', 'real/drone-launch.jpg', 'A white camera drone hovering in a blue sky over a grassy field with trees.', { chart: ['ch', 44, 5, 53, 56], card: ['p', 70, 88, 50, 3.4] });
  scene('rectangular-garden', 'real/rectangular-garden.jpg', 'A rectangular garden bed seen from above: a lawn inside a wooden border planted with flowers.', { top: ['p', 50, 6.5, 22, 3.6], left: ['p', 22, 48, 14, 3.6], card: ['p', 50, 92, 40, 3.4] });
  scene('lawn-extension', 'real/lawn-extension.jpg', 'A backyard lawn seen from above, with dashed strips showing where it will be extended on the right and bottom.', { W: ['b', 41.6, 14.1, 12.3, 5.9], A: ['b', 82.5, 14.1, 7.3, 5], H: ['b', 5.6, 45, 9.1, 5.9], B: ['b', 4.8, 74.5, 7.1, 5.1] });
  scene('ball-toss', 'real/ball-toss.jpg', 'A teen throws a ball across a field; a dashed arc shows its path.', { card: ['p', 26, 12, 44, 3.4] });
  scene('drone-trajectory', 'real/drone-trajectory.jpg', 'A drone shown at several points along an arched flight path over a field, with height and time axes.', { card: ['p', 78, 9, 40, 3.2] }, null, 'Not to scale.');
  scene('garden-shed-corner', 'real/garden-shed-corner.jpg', 'A square green garden with a small square shed in its top-right corner.', { side: ['p', 50, 80, 8, 4], side2: ['p', 24, 44, 8, 4], shed: ['p', 65.4, 7, 8, 3.6], card: ['p', 86, 50, 22, 3.4] }, null, 'Not to scale.');
  scene('square-picture', 'real/square-picture.jpg', 'A square painting of hills in a wooden frame.', { outer: ['p', 50, 80, 16, 4], inner: ['p', 50, 66, 8, 3.6], card: ['p', 86, 50, 24, 3.4] }, null, 'Not to scale.');
  scene('basketball-court-sketch', 'real/basketball-court-sketch.jpg', 'A simple sketch of a basketball court from above.', { len: ['p', 50, 14, 20, 4], wid: ['p', 6.5, 50, 12, 3.4], card: ['p', 50, 89, 30, 3.6] }, null, 'Not to scale.');
  scene('sneaker-savings-jar', 'real/sneaker-savings-jar.jpg', 'A sneaker beside a savings jar with a blank label.', {}, null, '');      // waiting for a remake without the brand mark (12/13)
  SC['sneaker-savings-jar'].missing = true;

  /* ================= TEMPLATES ================= */
  /* ---- movie counter (fixed: 3 tickets, 2 popcorn tubs) ---- */
  T('movie-snack-counter-001', ['movie-snack-counter'], '1.1', 1, function (r) {
    var t = r.i(8, 18), p = r.i(4, 10), nm = r.name(), a = 3 * t + 2 * p;
    return { v: { t: t, p: p }, q: nm + ' buys the 3 movie tickets and 2 popcorn tubs on the counter. Tickets are ' + M(t) + ' each and popcorn is ' + M(p) + ' a tub. What is the total?',
      ov: { tix1: M(t), tix2: M(t), tix3: M(t), tub1: M(p), tub2: M(p) }, a: M(a), why: 'Multiply first: 3 · ' + t + ' = ' + 3 * t + ' and 2 · ' + p + ' = ' + 2 * p + '. Then add: ' + M(a) + '.',
      w: [[M((3 * t + 2) * p), 'You went left to right: 3 · ' + t + ' + 2 = ' + (3 * t + 2) + ', then times ' + p + '. Multiply before you add.'], [M(t + p), 'That is one ticket and one popcorn. There are 3 tickets and 2 tubs.'], [M(2 * t + 3 * p), 'You switched the counts. There are 3 tickets and 2 popcorns.'], [M(3 * (t + 2 * p)), 'You multiplied the popcorn by 3 too. Only the tickets come in a group of 3.']],
      h: 'Write it as 3 · (ticket price) + 2 · (popcorn price). Multiply before you add.', sol: ['Write the expression: 3 · ' + t + ' + 2 · ' + p + '.', 'Multiply first: 3 · ' + t + ' = ' + 3 * t + ' and 2 · ' + p + ' = ' + 2 * p + '.', 'Add: ' + 3 * t + ' + ' + 2 * p + ' = ' + a + '. The total is ' + M(a) + '.'] };
  });
  T('movie-snack-counter-002', ['movie-snack-counter'], '1.3', 1, function (r) {
    var t = r.i(8, 18), p = r.i(4, 10), T0 = 3 * t + 2 * p;
    return { v: { t: t, p: p, T: T0 }, q: 'The order on the counter (3 tickets and 2 popcorn tubs) costs ' + M(T0) + '. Tickets are ' + M(t) + ' each. What does one popcorn tub cost?',
      ov: { tix1: M(t), tix2: M(t), tix3: M(t), tub1: '?', tub2: '?' }, a: M(p), why: '2p + ' + 3 * t + ' = ' + T0 + ', so 2p = ' + 2 * p + ' and p = ' + M(p) + '.',
      w: [[M(T0 - 3 * t), 'That is what BOTH tubs cost. Divide by 2 for one tub.'], [M((T0 - t) / 2), 'You took away only one ticket. There are 3 tickets: subtract 3 · ' + t + '.'], [M((T0 + 3 * t) / 2), 'You added the tickets. Subtract them to undo.'], [M(T0 / 5), 'You split the total over 5 items, but tickets and popcorn cost different amounts.']],
      h: 'Write 3 · ' + t + ' + 2p = ' + T0 + '. Undo the adding first, then the multiplying.', sol: ['Write the equation: 3(' + t + ') + 2p = ' + T0 + ', so ' + 3 * t + ' + 2p = ' + T0 + '.', 'Subtract ' + 3 * t + ' from both sides: 2p = ' + 2 * p + '.', 'Divide both sides by 2: p = ' + p + '.', 'Check: ' + 3 * t + ' + 2(' + p + ') = ' + T0 + ' ✓'] };
  });
  T('movie-snack-counter-003', ['movie-snack-counter'], '1.1', 1, function (r) {
    var t = r.i(8, 18), p = r.i(4, 10), c = 3 * t + 2 * p, b = r.p([50, 60, 70, 80, 100].filter(function (x) { return x >= c; })) || (Math.ceil(c / 10) * 10 + 10), nm = r.name();
    return { v: { t: t, p: p, b: b }, q: nm + ' pays for the 3 tickets (' + M(t) + ' each) and 2 popcorn tubs (' + M(p) + ' each) with ' + M(b) + '. How much change does ' + nm + ' get?',
      ov: { tix1: M(t), tix2: M(t), tix3: M(t), tub1: M(p), tub2: M(p) }, a: M(b - c), why: 'Cost: 3 · ' + t + ' + 2 · ' + p + ' = ' + c + '. Change: ' + b + ' − ' + c + ' = ' + M(b - c) + '.',
      w: [[M(b - t - p), 'You paid for one ticket and one popcorn. There are 3 tickets and 2 tubs.'], [M(c), 'That is the cost of the order, not the change.'], [M(b - 3 * t), 'You forgot the popcorn.'], [M(b - 2 * t - 3 * p), 'You switched the counts: 3 tickets and 2 popcorns.']],
      h: 'Find the cost first (multiply, then add). Then subtract it from what ' + nm + ' paid.', sol: ['Cost: 3 · ' + t + ' + 2 · ' + p + '.', 'Multiply: ' + 3 * t + ' + ' + 2 * p + ' = ' + c + '.', 'Change: ' + b + ' − ' + c + ' = ' + (b - c) + '. The change is ' + M(b - c) + '.'] };
  });
  /* ---- movie menu board ---- */
  T('movie-snack-counter-overlay-004', ['movie-snack-counter-overlay'], '1.1', 1, function (r) {
    var t = r.i(8, 18), p = r.i(4, 10), d = r.i(2, 6), n = r.i(2, 5), m = r.i(1, 4), k = r.i(1, 4), a = n * t + m * p + k * d, nm = r.name();
    return { v: { t: t, p: p, d: d, n: n, m: m, k: k }, q: 'The menu board says tickets ' + M(t) + ', popcorn ' + M(p) + ', drinks ' + M(d) + '. ' + nm + ' buys ' + n + ' tickets, ' + m + ' popcorn' + (m > 1 ? 's' : '') + ', and ' + k + ' drink' + (k > 1 ? 's' : '') + '. What is the total?',
      ov: { pT: ['Tickets', M(t)], pP: ['Popcorn', M(p)], pD: ['Drinks', M(d)] }, a: M(a), why: n + ' · ' + t + ' + ' + m + ' · ' + p + ' + ' + k + ' · ' + d + ' = ' + n * t + ' + ' + m * p + ' + ' + k * d + ' = ' + M(a) + '.',
      w: [[M(t + p + d), 'That is one of each. Multiply each price by how many were bought.'], [M(n * t + m * p), 'You forgot the drinks.'], [M((n + m + k) * t), 'You charged every item the ticket price.'], [M(n * p + m * t + k * d), 'You mixed up which count goes with which price.']],
      h: 'Each count goes with its own price: (tickets)(price) + (popcorns)(price) + (drinks)(price).', sol: ['Write it: ' + n + ' · ' + t + ' + ' + m + ' · ' + p + ' + ' + k + ' · ' + d + '.', 'Multiply each part: ' + n * t + ' + ' + m * p + ' + ' + k * d + '.', 'Add: ' + M(a) + '.'] };
  });
  T('movie-snack-counter-overlay-005', ['movie-snack-counter-overlay'], '2.6', 2, function (r) {
    var t = r.i(8, 18), p = r.i(4, 10), d = r.i(2, 6), n = r.i(1, 2), b = r.i(40, 100), left = b - n * t, a = Math.floor(left / p);
    if (a < 1 || left % p === 0) return null;
    return { v: { t: t, p: p, n: n, b: b }, q: 'You have ' + M(b) + '. You buy ' + n + ' ticket' + (n > 1 ? 's' : '') + ' at ' + M(t) + ' each. How many popcorns at ' + M(p) + ' each can you still afford? (Drinks are ' + M(d) + ', but you skip them.)',
      ov: { pT: ['Tickets', M(t)], pP: ['Popcorn', M(p)], pD: ['Drinks', M(d)] }, a: String(a), why: n * t + ' + ' + p + 'x ≤ ' + b + ' gives x ≤ ' + rnd(left / p, 2) + '. You can only buy whole popcorns, so round DOWN to ' + a + '.',
      w: [[String(a + 1), 'You rounded up. ' + (a + 1) + ' popcorns would cost ' + M((a + 1) * p) + ', but only ' + M(left) + ' is left.'], [String(Math.floor(b / p)), 'You forgot to pay for the ticket' + (n > 1 ? 's' : '') + ' first.'], [String(Math.floor((b - t) / p) === a ? Math.floor(left / t) : Math.floor((b - t) / p)), Math.floor((b - t) / p) === a ? 'You divided by the ticket price instead of the popcorn price.' : 'You paid for only one ticket.'], [M(left), 'That is the money left, not the number of popcorns.']],
      h: 'Write ' + n * t + ' + ' + p + 'x ≤ ' + b + '. Solve, then think: can you buy part of a popcorn?', sol: ['Inequality: ' + n + '(' + t + ') + ' + p + 'x ≤ ' + b + ', so ' + n * t + ' + ' + p + 'x ≤ ' + b + '.', 'Subtract ' + n * t + ': ' + p + 'x ≤ ' + left + '.', 'Divide by ' + p + ': x ≤ ' + rnd(left / p, 2) + '.', 'Popcorns come whole, so round down: ' + a + ' popcorns.'] };
  });
  T('movie-snack-counter-overlay-006', ['movie-snack-counter-overlay'], '5.3', 2, function (r) {
    var t = r.i(8, 18), p = r.i(4, 10), d = r.i(2, 6), A = r.i(2, 5), B = r.i(2, 5), c = r.i(1, 3), T0 = A * t + B * p, U = A * t + (B + c) * p;
    if (t === p) return null;
    var aT = 'Tickets ' + M(t) + ', popcorn ' + M(p);
    return { v: { t: t, p: p, A: A, B: B, c: c }, q: 'The menu board prices are covered. One family buys ' + A + ' tickets and ' + B + ' popcorns for ' + M(T0) + '. Another buys ' + A + ' tickets and ' + (B + c) + ' popcorns for ' + M(U) + '. Find each price. (Drinks, still showing ' + M(d) + ', were not bought.)',
      ov: { pT: ['Tickets', '?'], pP: ['Popcorn', '?'], pD: ['Drinks', M(d)] }, a: aT, why: 'Subtract the orders: ' + c + 'p = ' + (U - T0) + ', so p = ' + p + '. Then ' + A + 't + ' + B * p + ' = ' + T0 + ', so t = ' + t + '.',
      w: [['Tickets ' + M(p) + ', popcorn ' + M(t), 'You switched the two prices. Check: ' + A + '(' + p + ') + ' + B + '(' + t + ') = ' + (A * p + B * t) + ', not ' + T0 + '.'], ['Tickets ' + M(t) + ', popcorn ' + M(U - T0), (c === 1 ? 'That popcorn price matches, but check the ticket price again.' : 'The difference ' + M(U - T0) + ' buys ' + c + ' popcorns. Divide by ' + c + '.')], ['Tickets ' + M(rnd((T0 - p) / A)) + ', popcorn ' + M(p), 'You subtracted only one popcorn. The first order has ' + B + ' popcorns: ' + T0 + ' − ' + B + '(' + p + ').'], ['Tickets ' + M(rnd(T0 / (A + B))) + ', popcorn ' + M(rnd(T0 / (A + B))), 'You split the money evenly, but the items cost different amounts.']],
      h: 'The orders have the same tickets. Subtract one equation from the other to get rid of t.', sol: ['Equations: ' + A + 't + ' + B + 'p = ' + T0 + ' and ' + A + 't + ' + (B + c) + 'p = ' + U + '.', 'Subtract the first from the second: ' + c + 'p = ' + (U - T0) + '.', 'Divide by ' + c + ': p = ' + p + '.', 'Plug in: ' + A + 't + ' + B * p + ' = ' + T0 + ', so ' + A + 't = ' + A * t + ' and t = ' + t + '.', 'Check: ' + A + '(' + t + ') + ' + (B + c) + '(' + p + ') = ' + U + ' ✓'] };
  });

  /* ---- gym (two pictures; fee and rate) ---- */
  var GYM = ['gym-signup-desk-overlay', 'gym-signup-desk'];
  T('gym-signup-desk-007', GYM, '1.1', 1, function (r) {
    var f = r.i(10, 50), rt = r.i(15, 45), m = r.i(2, 12), a = f + rt * m, nm = r.name();
    return { v: { f: f, r: rt, m: m }, q: 'The gym charges ' + M(f) + ' to join and ' + M(rt) + ' a month. What does ' + nm + ' pay in all for ' + m + ' months?',
      ov: { fee: M(f) + ' to join', rate: M(rt) + ' a month' }, a: M(a), why: f + ' + ' + rt + ' · ' + m + ' = ' + f + ' + ' + rt * m + ' = ' + M(a) + '.',
      w: [[M((f + rt) * m), 'You charged the joining fee every month. It is paid once.'], [M(rt * m), 'You forgot the joining fee.'], [M(f * m + rt), 'You switched the fee and the monthly price.'], [M(f + rt * (m - 1)), 'You counted one month too few.']],
      h: 'The fee is paid once. The monthly price is paid ' + m + ' times.', sol: ['Expression: ' + f + ' + ' + rt + 'm with m = ' + m + '.', 'Multiply first: ' + rt + ' · ' + m + ' = ' + rt * m + '.', 'Add the fee: ' + f + ' + ' + rt * m + ' = ' + a + '. Total: ' + M(a) + '.'] };
  });
  T('gym-signup-desk-008', GYM, '1.3', 1, function (r) {
    var f = r.i(10, 50), rt = r.i(15, 45), m = r.i(2, 12), T0 = f + rt * m, nm = r.name();
    return { v: { f: f, r: rt, m: m, T: T0 }, q: nm + ' has paid ' + M(T0) + ' so far, including the ' + M(f) + ' joining fee. The gym costs ' + M(rt) + ' a month. How many months has ' + nm + ' paid for?',
      ov: { fee: M(f) + ' to join', rate: M(rt) + ' a month' }, a: m + ' months', why: f + ' + ' + rt + 'm = ' + T0 + ', so ' + rt + 'm = ' + rt * m + ' and m = ' + m + '.',
      w: [[rnd(T0 / rt, 1) + ' months', 'You forgot to take away the joining fee first.'], [rnd((T0 + f) / rt, 1) + ' months', 'You added the fee. Subtract it to undo.'], [(T0 - f) + ' months', 'You stopped at ' + rt + 'm = ' + (T0 - f) + '. Divide by ' + rt + '.'], [(m + 1) + ' months', 'Check: ' + f + ' + ' + rt + '(' + (m + 1) + ') = ' + (f + rt * (m + 1)) + ', not ' + T0 + '.']],
      h: 'Write ' + f + ' + ' + rt + 'm = ' + T0 + '. Undo the + first.', sol: ['Equation: ' + f + ' + ' + rt + 'm = ' + T0 + '.', 'Subtract ' + f + ': ' + rt + 'm = ' + rt * m + '.', 'Divide by ' + rt + ': m = ' + m + '.', 'Check: ' + f + ' + ' + rt + '(' + m + ') = ' + T0 + ' ✓'] };
  });
  T('gym-signup-desk-009', GYM, '2.2', 1, function (r) {
    var f = r.i(10, 50), rt = r.i(15, 45), b = r.i(100, 350), a = Math.floor((b - f) / rt);
    if (a < 2 || (b - f) % rt === 0) return null;
    return { v: { f: f, r: rt, b: b }, q: 'You have ' + M(b) + ' for the gym. It costs ' + M(f) + ' to join and ' + M(rt) + ' a month. What is the greatest number of full months you can pay for?',
      ov: { fee: M(f) + ' to join', rate: M(rt) + ' a month' }, a: a + ' months', why: f + ' + ' + rt + 'm ≤ ' + b + ' gives m ≤ ' + rnd((b - f) / rt, 2) + '. Only full months count, so ' + a + '.',
      w: [[(a + 1) + ' months', 'You rounded up. ' + (a + 1) + ' months cost ' + M(f + rt * (a + 1)) + ', more than ' + M(b) + '.'], [Math.floor(b / rt) + ' months', 'You forgot the joining fee.'], [Math.floor((b + f) / rt) + ' months', 'You added the fee instead of subtracting it.'], [(b - f) + ' months', 'You stopped at ' + rt + 'm ≤ ' + (b - f) + '. Divide by ' + rt + '.']],
      h: 'Write ' + f + ' + ' + rt + 'm ≤ ' + b + ' and solve. Can you buy part of a month?', sol: ['Inequality: ' + f + ' + ' + rt + 'm ≤ ' + b + '.', 'Subtract ' + f + ': ' + rt + 'm ≤ ' + (b - f) + '.', 'Divide by ' + rt + ': m ≤ ' + rnd((b - f) / rt, 2) + '.', 'Round down to a whole month: ' + a + ' months.'] };
  });
  T('gym-signup-desk-010', GYM, '4.2', 1, function (r) {
    var f = r.i(10, 50), rt = r.i(15, 45);
    if (f === rt) return null;
    return { v: { f: f, r: rt }, q: 'A gym charges ' + M(f) + ' to join and ' + M(rt) + ' a month. Which function gives the total cost C after m months, and what are its slope and y-intercept?',
      ov: { fee: M(f) + ' to join', rate: M(rt) + ' a month' }, a: 'C = ' + rt + 'm + ' + f + '; slope ' + rt + ', y-intercept ' + f, why: 'The monthly price is the rate of change (slope). The joining fee is the cost at m = 0 (y-intercept).',
      w: [['C = ' + f + 'm + ' + rt + '; slope ' + f + ', y-intercept ' + rt, 'You switched them. The fee is paid once, so it is the starting value, not the slope.'], ['C = ' + (f + rt) + 'm; slope ' + (f + rt) + ', y-intercept 0', 'You added the fee to every month.'], ['C = ' + rt + 'm − ' + f + '; slope ' + rt + ', y-intercept −' + f, 'The fee is an extra cost, so it is added, not subtracted.'], ['C = ' + rt + 'm + ' + f + '; slope ' + f + ', y-intercept ' + rt, 'The function is right, but the slope is the number with m: ' + rt + '.']],
      h: 'Slope = what changes each month. y-intercept = the cost before any months.', sol: ['The cost grows ' + M(rt) + ' each month: slope m = ' + rt + '.', 'At 0 months you have paid the ' + M(f) + ' fee: y-intercept b = ' + f + '.', 'C = ' + rt + 'm + ' + f + '.'] };
  });
  T('gym-signup-desk-011', GYM, '5.5', 2, function (r) {
    var rt = r.i(15, 30), d = r.i(5, 12), m = r.i(2, 10), f = r.i(10, 30), g = f + d * m, s = rt - d;
    return { v: { f: f, r: rt, g: g, s: s, m: m }, q: 'Plan A costs ' + M(f) + ' to join plus ' + M(rt) + ' a month. Plan B costs ' + M(g) + ' to join plus ' + M(s) + ' a month. After how many months do the plans cost the same?',
      ov: { fee: 'A: ' + M(f) + ' + ' + M(rt) + '/month', rate: 'B: ' + M(g) + ' + ' + M(s) + '/month' }, a: m + ' months', why: f + ' + ' + rt + 'm = ' + g + ' + ' + s + 'm gives ' + d + 'm = ' + (g - f) + ', so m = ' + m + '.',
      w: [[rnd((g - f) / rt, 1) + ' months', 'You divided by one plan\'s rate. Divide by the DIFFERENCE in rates: ' + rt + ' − ' + s + ' = ' + d + '.'], [rnd((g - f) / (rt + s), 1) + ' months', 'You added the rates. Subtract them.'], [(g - f) + ' months', 'That is the difference in joining fees. Divide it by ' + d + '.'], [rnd((g + f) / d, 1) + ' months', 'You added the fees. Subtract them: ' + g + ' − ' + f + '.']],
      h: 'Set the two costs equal: ' + f + ' + ' + rt + 'm = ' + g + ' + ' + s + 'm.', sol: ['Set them equal: ' + f + ' + ' + rt + 'm = ' + g + ' + ' + s + 'm.', 'Subtract ' + s + 'm: ' + f + ' + ' + d + 'm = ' + g + '.', 'Subtract ' + f + ': ' + d + 'm = ' + (g - f) + '.', 'Divide by ' + d + ': m = ' + m + '. Check: both cost ' + M(f + rt * m) + ' ✓'] };
  });

  /* ---- thermometer (the dial is NOT read: the reading comes from a weather app label) ---- */
  var TH = ['outdoor-thermometer', 'outdoor-thermometer-c'];
  T('outdoor-thermometer-017', TH, '1.6', 1, function (r) {
    var c = 5 * r.i(-6, -1), a = 9 * c / 5 + 32; // the photo is a snowy day
    return { v: { c: c }, q: 'The weather app says it is ' + N(c) + '°C outside. Use F = 9C/5 + 32 to find the temperature in °F.',
      ov: { read: 'Weather app: ' + N(c) + '°C' }, a: N(a) + '°F', why: 'F = 9(' + N(c) + ')/5 + 32 = ' + N(9 * c / 5) + ' + 32 = ' + N(a) + '.',
      w: [[N(9 * c / 5) + '°F', 'You forgot to add 32.'], [N(rnd(5 * c / 9 + 32, 1)) + '°F', 'You flipped the fraction. It is 9/5, not 5/9.'], [N(rnd(9 * (c + 32) / 5, 1)) + '°F', 'You added 32 first. Multiply by 9/5 first, then add 32.'], [N(c + 32) + '°F', 'You skipped the 9/5.']],
      h: 'Plug C = ' + N(c) + ' into the formula. Multiply and divide before adding 32.', sol: ['Plug in: F = 9(' + N(c) + ')/5 + 32.', 'Multiply: 9(' + N(c) + ') = ' + N(9 * c) + '. Divide by 5: ' + N(9 * c / 5) + '.', 'Add 32: ' + N(9 * c / 5) + ' + 32 = ' + N(a) + '. It is ' + N(a) + '°F.'] };
  });
  T('outdoor-thermometer-018', TH, '1.6', 2, function (r) {
    var k = r.i(-6, -1), f = 9 * k + 32, a = 5 * k; // the photo is a snowy day
    return { v: { f: f }, q: 'The weather app says ' + N(f) + '°F. Use C = 5(F − 32)/9 to find the temperature in °C.',
      ov: { read: 'Weather app: ' + N(f) + '°F' }, a: N(a) + '°C', why: 'C = 5(' + N(f) + ' − 32)/9 = 5(' + N(f - 32) + ')/9 = ' + N(a) + '.',
      w: [[N(rnd(5 * f / 9 - 32, 1)) + '°C', 'You subtracted 32 at the end. Subtract 32 FIRST (it is in parentheses).'], [N(rnd(9 * (f - 32) / 5, 1)) + '°C', 'You used 9/5. To go from °F to °C, use 5/9.'], [N(rnd(5 * f / 9, 1)) + '°C', 'You forgot to subtract 32.'], [N(f - 32) + '°C', 'You stopped after subtracting 32. Now multiply by 5/9.']],
      h: 'Parentheses first: F − 32. Then multiply by 5 and divide by 9.', sol: ['Plug in: C = 5(' + N(f) + ' − 32)/9.', 'Parentheses: ' + N(f) + ' − 32 = ' + N(f - 32) + '.', 'Multiply by 5: ' + N(5 * (f - 32)) + '. Divide by 9: ' + N(a) + '.', 'It is ' + N(a) + '°C.'] };
  });
  T('outdoor-thermometer-019', TH, '2.4', 1, function (r) {
    var a = r.i(-15, 5), b = r.i(10, 30), nm = r.name();
    return { v: { a: a, b: b }, q: nm + '\'s outdoor camera works from ' + N(a) + '°C through ' + N(b) + '°C, including both. Which inequality shows the temperatures C where it works?',
      ov: { read: 'Works: ' + N(a) + '°C to ' + N(b) + '°C' }, a: N(a) + ' ≤ C ≤ ' + N(b), why: '"Through" and "including both" mean both ends count, so use ≤ on both sides. C is between them: an AND inequality.',
      w: [[N(a) + ' &lt; C &lt; ' + N(b), 'That leaves out the two end temperatures, but they are included.'], ['C ≤ ' + N(a) + ' or C ≥ ' + N(b), 'That is the temperatures where it does NOT work.'], [N(b) + ' ≤ C ≤ ' + N(a), 'You put the bigger number on the left. Write it smallest to largest.'], ['C ≥ ' + N(a), 'That has no upper limit. It stops working above ' + N(b) + '°C.']],
      h: 'Is C between the numbers or outside them? Do the ends count?', sol: ['The camera works between the two temperatures: an AND (compound) inequality.', 'Both ends are included, so use ≤.', 'Smallest to largest: ' + N(a) + ' ≤ C ≤ ' + N(b) + '.'] };
  });

  /* ---- table (lengths from labels; the tape is not read) ---- */
  T('table-measurement-023', ['table-measurement'], '1.6', 1, function (r) {
    var l = r.i(40, 80), w = r.i(20, 35), a = 2 * (l + w);
    return { v: { l: l, w: w }, q: 'The tabletop is ' + l + ' inches long and ' + w + ' inches wide. What is its perimeter?',
      ov: { len: l + ' in', wid: w + ' in' }, a: a + ' inches', why: 'P = 2l + 2w = 2(' + l + ') + 2(' + w + ') = ' + a + '.',
      w: [[(l + w) + ' inches', 'That is only two sides. A rectangle has four.'], [l * w + ' inches', 'That is the area (and area is in square inches).'], [(2 * l + w) + ' inches', 'You doubled only the length.'], [4 * l + ' inches', 'Only a square has four equal sides.']],
      h: 'Perimeter = all the way around: 2l + 2w.', sol: ['P = 2l + 2w.', 'Plug in: 2(' + l + ') + 2(' + w + ') = ' + 2 * l + ' + ' + 2 * w + '.', 'Add: ' + a + ' inches.'] };
  });
  T('table-measurement-024', ['table-measurement'], '1.6', 1, function (r) {
    var l = r.i(40, 80), w = r.i(20, 35), P = 2 * (l + w);
    return { v: { l: l, w: w, P: P }, q: 'A tabletop has a perimeter of ' + P + ' inches and is ' + w + ' inches wide. Solve P = 2l + 2w for the length.',
      ov: { len: 'l = ?', wid: w + ' in' }, a: l + ' inches', why: 'l = (P − 2w)/2 = (' + P + ' − ' + 2 * w + ')/2 = ' + l + '.',
      w: [[P / 2 + ' inches', 'You halved the perimeter but forgot to subtract the width.'], [(P - 2 * w) + ' inches', 'That is both lengths together. Divide by 2.'], [(P / 2 + w) + ' inches', 'You added the width. Subtract it.'], [rnd((P - w) / 2, 1) + ' inches', 'You subtracted only one width. There are two.']],
      h: 'Put the numbers in P = 2l + 2w, then undo the + and the × 2.', sol: ['Plug in: ' + P + ' = 2l + 2(' + w + ').', 'Multiply: ' + P + ' = 2l + ' + 2 * w + '.', 'Subtract ' + 2 * w + ': 2l = ' + 2 * l + '.', 'Divide by 2: l = ' + l + ' inches.'] };
  });
  function expandT(id, sc, t, lo, hi, lo2, hi2, ovf, story) {
    T(id, sc, t, 2, function (r) {
      var a = r.i(lo, hi), b = r.i(lo2, hi2);
      if (a === b) return null;
      var s = story(a, b);
      return { v: { a: a, b: b }, q: s.q, ov: ovf(a, b), a: poly(1, a + b, a * b), why: '(x + ' + a + ')(x + ' + b + ') = x² + ' + b + 'x + ' + a + 'x + ' + a * b + ' = ' + poly(1, a + b, a * b) + '.', note: s.note,
        w: [[poly(1, 0, a * b), 'You multiplied first terms and last terms only. The middle terms ' + a + 'x and ' + b + 'x are missing.'], [poly(1, a + b, a + b), 'The last term is ' + a + ' · ' + b + ' = ' + a * b + ', not ' + a + ' + ' + b + '.'], ['2x + ' + (a + b), 'You added the sides. Area means multiply.'], [poly(1, a * b, a + b), 'You mixed up the middle and last terms. Middle = ' + a + ' + ' + b + ', last = ' + a + ' · ' + b + '.']],
        h: 'Area = length × width. Multiply every term by every term (FOIL or a box).', sol: ['Area = (x + ' + a + ')(x + ' + b + ').', 'Multiply each pair: x · x = x², x · ' + b + ' = ' + b + 'x, ' + a + ' · x = ' + a + 'x, ' + a + ' · ' + b + ' = ' + a * b + '.', 'Combine like terms: ' + b + 'x + ' + a + 'x = ' + (a + b) + 'x.', 'Area = ' + poly(1, a + b, a * b) + '.'] };
    });
  }
  expandT('table-measurement-025', ['table-measurement'], '7.2', 20, 40, 10, 19, function (a, b) { return { len: 'x + ' + a, wid: 'x + ' + b }; },
    function (a, b) { return { q: 'A tabletop is (x + ' + a + ') inches long and (x + ' + b + ') inches wide. Which expression is its area, multiplied out?', note: 'Not to scale.' }; });

  /* ---- lawn (overhead; not to scale) ---- */
  T('rectangular-lawn-026', ['rectangular-lawn'], '1.6', 1, function (r) {
    var l = r.i(20, 60), w = r.i(10, 19), A = l * w, P = 2 * (l + w);
    return { v: { l: l, w: w }, q: 'The lawn is ' + l + ' feet long and ' + w + ' feet wide. Find its area and its perimeter.', note: 'Not to scale.',
      ov: { top: l + ' ft', left: w + ' ft' }, a: 'Area ' + A + ' sq ft, perimeter ' + P + ' ft', why: 'Area = lw = ' + l + ' · ' + w + ' = ' + A + '. Perimeter = 2l + 2w = ' + P + '.',
      w: [['Area ' + P + ' sq ft, perimeter ' + A + ' ft', 'You switched them. Area multiplies; perimeter goes around.'], ['Area ' + A + ' sq ft, perimeter ' + (l + w) + ' ft', 'The area is right. The perimeter counts all four sides.'], ['Area ' + 2 * A + ' sq ft, perimeter ' + P + ' ft', 'Area is just l · w. Do not double it.'], ['Area ' + (l + w) + ' sq ft, perimeter ' + P + ' ft', 'Area means multiply, not add.']],
      h: 'Area = l · w (square feet, to cover it). Perimeter = 2l + 2w (feet, to edge it).', sol: ['Area = l · w = ' + l + ' · ' + w + ' = ' + A + ' square feet.', 'Perimeter = 2l + 2w = ' + 2 * l + ' + ' + 2 * w + ' = ' + P + ' feet.'] };
  });
  expandT('rectangular-lawn-027', ['rectangular-lawn'], '7.2', 5, 15, 1, 4, function (a, b) { return { top: 'x + ' + a, left: 'x + ' + b }; },
    function (a, b) { return { q: 'The lawn is (x + ' + a + ') feet long and (x + ' + b + ') feet wide. Which is its area, multiplied out?', note: 'Not to scale.' }; });
  function factorT(id, sc, t, lo, hi, lo2, hi2, ovf, what) {
    T(id, sc, t, 2, function (r) {
      var a = r.i(lo, hi), b = r.i(lo2, hi2);
      if (a === b) return null;
      var A = poly(1, a + b, a * b);
      return { v: { a: a, b: b }, q: 'The ' + what + ' has an area of ' + A + ' square feet. Factor to find expressions for its length and width.', note: 'Not to scale.', ov: ovf(A),
        a: '(x + ' + a + ') and (x + ' + b + ')', why: a + ' · ' + b + ' = ' + a * b + ' and ' + a + ' + ' + b + ' = ' + (a + b) + ', so ' + A + ' = (x + ' + a + ')(x + ' + b + ').',
        w: [['(x + ' + (a + b) + ') and (x + 1)', 'Check by multiplying: that gives ' + poly(1, a + b + 1, a + b) + '.'], ['(x + ' + a * b + ') and (x + 1)', 'The two numbers must multiply to ' + a * b + ' AND add to ' + (a + b) + '. ' + a * b + ' + 1 = ' + (a * b + 1) + '.'], ['(x − ' + a + ') and (x − ' + b + ')', 'The signs are wrong: that gives −' + (a + b) + 'x.'], ['x and (x + ' + (a + b) + ')', 'That gives x² + ' + (a + b) + 'x, with no constant term.']],
        h: 'Find two numbers that multiply to ' + a * b + ' and add to ' + (a + b) + '.', sol: ['Look for two numbers with product ' + a * b + ' and sum ' + (a + b) + '.', 'Try pairs: ' + a + ' · ' + b + ' = ' + a * b + ' and ' + a + ' + ' + b + ' = ' + (a + b) + ' ✓', 'So ' + A + ' = (x + ' + a + ')(x + ' + b + ').', 'The sides are (x + ' + a + ') ft and (x + ' + b + ') ft.'] };
    });
  }
  factorT('rectangular-lawn-028', ['rectangular-lawn'], '7.5', 5, 15, 1, 4, function (A) { return { mid: 'Area = ' + A, top: '?', left: '?' }; }, 'lawn');
  function maxAreaT(id, sc, t, lo, hi, ovf, what) {
    T(id, sc, t, 2, function (r) {
      var s = 2 * r.i(lo, hi), h = s / 2, P = 2 * s;
      return { v: { s: s }, q: 'You have ' + P + ' feet of edging to go all the way around a rectangular ' + what + '. What length and width give the MOST area?', note: 'The picture is not to scale. The best shape may not look like it.',
        ov: ovf(P), a: h + ' ft by ' + h + ' ft', why: 'With w + l = ' + s + ', A = w(' + s + ' − w). This parabola peaks at w = ' + h + ', so the best rectangle is a ' + h + ' by ' + h + ' square (' + h * h + ' sq ft).',
        w: [[(h + 2) + ' ft by ' + (h - 2) + ' ft', 'That uses all the edging, but the area is only ' + (h * h - 4) + ' sq ft, less than ' + h * h + '.'], [s + ' ft by ' + s + ' ft', 'That needs ' + 4 * s + ' feet of edging, not ' + P + '.'], [(h / 2) + ' ft by ' + (h / 2) + ' ft', 'That uses only ' + s + ' feet of edging.'], ['1 ft by ' + (s - 1) + ' ft', 'Long and skinny gives the LEAST area: ' + (s - 1) + ' sq ft.']],
        h: 'Half the edging is one length plus one width. Write A = w(' + s + ' − w) and find the vertex.', sol: ['2l + 2w = ' + P + ', so l + w = ' + s + ' and l = ' + s + ' − w.', 'Area: A = w(' + s + ' − w) = −w² + ' + s + 'w.', 'The vertex is at w = −' + s + '/(2 · −1) = ' + h + '.', 'Then l = ' + s + ' − ' + h + ' = ' + h + '. The best shape is a ' + h + ' ft by ' + h + ' ft square.'] };
    });
  }
  maxAreaT('rectangular-lawn-029', ['rectangular-lawn'], '8.2', 5, 20, function (P) { return { mid: P + ' ft of edging' }; }, 'lawn');

  /* ---- art club T-shirts ---- */
  T('art-club-tshirts-030', ['art-club-tshirts'], '1.2', 1, function (r) {
    var p = r.i(12, 25), c = r.i(4, 11), k = p - c;
    return { v: { p: p, c: c }, q: 'The art club sells shirts for ' + M(p) + ' each. Each shirt costs ' + M(c) + ' to make. Simplify ' + p + 'x − ' + c + 'x, the profit for x shirts.',
      ov: { board: ['Art Club Shirts', 'Cost to make: ' + M(c)], tag1: M(p), tag2: M(p), tag3: M(p) }, a: k + 'x', why: p + 'x and ' + c + 'x are like terms: ' + p + ' − ' + c + ' = ' + k + ', so ' + k + 'x.',
      w: [[(p + c) + 'x', 'Profit takes away the cost. Subtract, do not add.'], [k + 'x²', 'Combining like terms keeps the variable the same: x, not x².'], [String(k), 'Keep the x. The profit depends on how many shirts are sold.'], [p + 'x − ' + c, 'The cost is per shirt, so it is ' + c + 'x, and the like terms combine.']],
      h: p + 'x and ' + c + 'x are like terms. Combine the numbers in front.', sol: ['Profit = sales − cost = ' + p + 'x − ' + c + 'x.', 'Like terms: subtract the coefficients, ' + p + ' − ' + c + ' = ' + k + '.', 'Profit = ' + k + 'x dollars.'] };
  });
  T('art-club-tshirts-031', ['art-club-tshirts'], '2.3', 2, function (r) {
    var p = r.i(12, 25), c = r.i(4, 11), f = 5 * r.i(4, 20), g = 10 * r.i(5, 20), k = p - c, a = Math.ceil((g + f) / k);
    if ((g + f) % k === 0) return null;
    return { v: { p: p, c: c, f: f, g: g }, q: 'The art club paid ' + M(f) + ' for screens and ink. Each shirt sells for ' + M(p) + ' and costs ' + M(c) + ' to make. How many shirts must they sell to make at least ' + M(g) + ' profit?',
      ov: { board: ['Art Club Shirts', 'Setup: ' + M(f) + ' · Each: ' + M(c)], tag1: M(p), tag2: M(p), tag3: M(p) }, a: a + ' shirts', why: k + 'x − ' + f + ' ≥ ' + g + ' gives x ≥ ' + rnd((g + f) / k, 2) + '. Round UP: ' + (a - 1) + ' shirts would not be enough.',
      w: [[(a - 1) + ' shirts', 'You rounded down. ' + (a - 1) + ' shirts make only ' + M(k * (a - 1) - f) + ' profit.'], [Math.ceil(g / k) + ' shirts', 'You forgot the ' + M(f) + ' setup cost.'], [Math.ceil((g + f) / p) + ' shirts', 'You used the price, not the profit per shirt (' + p + ' − ' + c + ' = ' + k + ').'], [Math.max(1, Math.ceil((g - f) / k)) + ' shirts', 'You subtracted the setup cost. Move it to the other side by ADDING.']],
      h: 'Profit per shirt is ' + p + ' − ' + c + '. Write (profit per shirt)x − setup ≥ goal.', sol: ['Profit per shirt: ' + p + ' − ' + c + ' = ' + k + '.', 'Inequality: ' + k + 'x − ' + f + ' ≥ ' + g + '.', 'Add ' + f + ': ' + k + 'x ≥ ' + (g + f) + '.', 'Divide by ' + k + ': x ≥ ' + rnd((g + f) / k, 2) + '.', 'Shirts come whole and you need AT LEAST the goal, so round up: ' + a + ' shirts.'] };
  });
  T('art-club-tshirts-032', ['art-club-tshirts'], '4.6', 1, function (r) {
    var p = r.i(12, 25), c = r.i(4, 11), f = 5 * r.i(4, 20), k = p - c;
    return { v: { p: p, c: c, f: f }, q: 'The art club spent ' + M(f) + ' on setup. Shirts sell for ' + M(p) + ' and cost ' + M(c) + ' each to make. Write the profit P as a function of x, the shirts sold.',
      ov: { board: ['Art Club Shirts', 'Setup: ' + M(f) + ' · Each: ' + M(c)], tag1: M(p), tag2: M(p), tag3: M(p) }, a: 'P(x) = ' + k + 'x − ' + f, why: 'Each shirt adds ' + p + ' − ' + c + ' = ' + k + ' dollars (slope). Before any sales they are down ' + M(f) + ' (y-intercept −' + f + ').',
      w: [['P(x) = ' + k + 'x + ' + f, 'The setup money was SPENT, so it is subtracted.'], ['P(x) = ' + p + 'x − ' + f, 'Each shirt also costs ' + M(c) + ' to make. The slope is ' + p + ' − ' + c + '.'], ['P(x) = ' + k + ' − ' + f + 'x', 'You switched the slope and the intercept.'], ['P(x) = ' + (p + c) + 'x − ' + f, 'Profit subtracts the making cost: ' + p + ' − ' + c + '.']],
      h: 'Slope = profit on one shirt. Starting value = where they are before selling any.', sol: ['Profit on one shirt: ' + p + ' − ' + c + ' = ' + k + ' (the slope).', 'At x = 0 they have spent ' + M(f) + ': the y-intercept is −' + f + '.', 'P(x) = ' + k + 'x − ' + f + '.'] };
  });
  expandT('art-club-tshirts-033', ['art-club-tshirts'], '7.2', 2, 8, 10, 20, function (a, b) { return { board: ['Sold: x + ' + a + ' shirts', 'Price: $(x + ' + b + ') each'] }; },
    function (a, b) { return { q: 'The art club sells (x + ' + a + ') shirts at (x + ' + b + ') dollars each. Which expression is the money they take in, multiplied out?' }; });

  /* ---- grocery bags (fixed: 3 bags, each 2 apples + 1 loaf) ---- */
  T('grocery-bags-same-034', ['grocery-bags-same'], '1.2', 1, function (r) {
    var a = r.i(1, 4), b = r.i(2, 7), one = 2 * a + b, tot = 3 * one;
    if (a === b) return null;
    return { v: { a: a, b: b }, q: 'Each of the 3 bags has 2 apples and 1 loaf of bread. Apples cost ' + M(a) + ' each and bread costs ' + M(b) + ' a loaf. Use 3(2 · ' + a + ' + ' + b + ') to find the cost of all 3 bags.',
      ov: { apple: ['Apples', M(a) + ' each'], bread: ['Bread', M(b) + ' a loaf'] }, a: M(tot), why: 'One bag: 2 · ' + a + ' + ' + b + ' = ' + one + '. Three bags: 3 · ' + one + ' = ' + M(tot) + '. (Or distribute: 6 · ' + a + ' + 3 · ' + b + '.)',
      w: [[M(6 * a + b), 'You multiplied only the apples by 3. Distribute to the bread too.'], [M(one), 'That is one bag. There are 3.'], [M(3 * (a + b)), 'Each bag has 2 apples, not 1.'], [M(2 * a + 3 * b), 'You tripled only the bread.']],
      h: 'Find one bag first, or distribute the 3 to BOTH terms.', sol: ['One bag: 2 · ' + a + ' + ' + b + ' = ' + one + '.', 'Three bags: 3(' + one + ') = ' + tot + '.', 'Same with distributing: 6 · ' + a + ' + 3 · ' + b + ' = ' + 6 * a + ' + ' + 3 * b + ' = ' + tot + '. Total: ' + M(tot) + '.'] };
  });
  T('grocery-bags-same-035', ['grocery-bags-same'], '1.2', 1, function (r) {
    return { v: {}, q: 'Each of the 3 bags has 2 apples and 1 loaf. An apple costs a dollars and a loaf costs b dollars. Which expression equals 3(2a + b), the cost of all 3 bags?',
      ov: { apple: ['Apples', 'a each'], bread: ['Bread', 'b a loaf'] }, a: '6a + 3b', why: '3 · 2a = 6a and 3 · b = 3b. Count them in the picture: 6 apples and 3 loaves.',
      w: [['6a + b', 'You did not distribute the 3 to b. There are 3 loaves.'], ['5a + 3b', 'You added 3 + 2. Distributing means multiply: 3 · 2a = 6a.'], ['9ab', '6a and 3b are not like terms, so they cannot combine.'], ['2a + 3b', 'Multiply the 3 by the 2a too: 6 apples in all.']],
      h: 'Multiply the 3 by EVERY term inside. Then count the apples and loaves in the picture to check.', sol: ['Distribute: 3 · 2a + 3 · b.', 'Multiply: 6a + 3b.', 'Check with the picture: 6 apples and 3 loaves ✓'] };
  });
  T('grocery-bags-same-036', ['grocery-bags-same'], '1.3', 2, function (r) {
    var a = r.i(1, 4), b = r.i(2, 7), T0 = 3 * (2 * a + b);
    if (a === b) return null;
    return { v: { a: a, b: b, T: T0 }, q: 'All 3 bags (each with 2 apples and 1 loaf) cost ' + M(T0) + ' together. A loaf costs ' + M(b) + '. What does one apple cost?',
      ov: { apple: ['Apples', '?'], bread: ['Bread', M(b) + ' a loaf'] }, a: M(a), why: '3(2a + ' + b + ') = ' + T0 + ', so 2a + ' + b + ' = ' + T0 / 3 + ', 2a = ' + 2 * a + ', and a = ' + M(a) + '.',
      w: [[M(2 * a), 'That is what 2 apples cost (one bag\'s apples). Divide by 2.'], [M(rnd((T0 - b) / 6)), 'You took away only 1 loaf. The 3 bags have 3 loaves.'], [M(rnd(T0 / 9)), 'You split the total over 9 items, but apples and bread cost different amounts.'], [M(T0 / 3 - b + 1), 'Check: 2 apples at that price plus a loaf is not ' + M(T0 / 3) + '.']],
      h: 'Divide by 3 first to get one bag. Then undo the bread and the 2 apples.', sol: ['Equation: 3(2a + ' + b + ') = ' + T0 + '.', 'Divide by 3: 2a + ' + b + ' = ' + T0 / 3 + '.', 'Subtract ' + b + ': 2a = ' + 2 * a + '.', 'Divide by 2: a = ' + a + '. An apple costs ' + M(a) + '.'] };
  });
  T('grocery-bags-same-037', ['grocery-bags-same'], '5.3', 2, function (r) {
    var a = r.i(1, 4), b = r.i(2, 7), T0 = 2 * a + b, U = 3 * a + b;
    if (a === b) return null;
    return { v: { a: a, b: b }, q: 'One bag in the picture (2 apples and 1 loaf) costs ' + M(T0) + '. A different bag, not pictured, with 3 apples and 1 loaf costs ' + M(U) + '. Find the price of an apple and of a loaf.',
      ov: { apple: ['Apples', '?'], bread: ['Bread', '?'] }, a: 'Apple ' + M(a) + ', loaf ' + M(b), why: 'Subtract: (3a + b) − (2a + b) = a, so a = ' + U + ' − ' + T0 + ' = ' + a + '. Then b = ' + T0 + ' − 2(' + a + ') = ' + b + '.',
      w: [['Apple ' + M(b) + ', loaf ' + M(a), 'You switched them. Check: 2(' + b + ') + ' + a + ' = ' + (2 * b + a) + ', not ' + T0 + '.'], ['Apple ' + M(a) + ', loaf ' + M(T0 - a), 'A bag has 2 apples. Subtract 2(' + a + '), not ' + a + '.'], ['Apple ' + M(a) + ', loaf ' + M(U - a), 'You used the second bag but took away only 1 apple. It has 3.'], ['Apple ' + M(rnd(U / 4)) + ', loaf ' + M(rnd(U / 4)), 'You split the money evenly, but apples and bread cost different amounts.']],
      h: 'Write 2a + b = ' + T0 + ' and 3a + b = ' + U + '. Subtract to get rid of b.', sol: ['Equations: 2a + b = ' + T0 + ' and 3a + b = ' + U + '.', 'Subtract the first from the second: a = ' + (U - T0) + '.', 'Plug in: 2(' + a + ') + b = ' + T0 + ', so b = ' + b + '.', 'Apple ' + M(a) + ', loaf ' + M(b) + '. Check: 3(' + a + ') + ' + b + ' = ' + U + ' ✓'] };
  });

  /* ---- rideshare receipt ---- */
  T('rideshare-phone-043', ['rideshare-phone'], '1.3', 1, function (r) {
    var f = r.i(2, 8), rt = r.i(2, 4), m = r.i(3, 20), T0 = f + rt * m;
    return { v: { f: f, r: rt, m: m, T: T0 }, q: 'The ride app charges ' + M(f) + ' to start plus ' + M(rt) + ' a mile. The ride cost ' + M(T0) + '. How many miles long was it?',
      ov: { screen: ['Your ride', M(f) + ' to start', '+ ' + M(rt) + ' a mile', 'Total ' + M(T0)] }, a: m + ' miles', why: f + ' + ' + rt + 'm = ' + T0 + ', so ' + rt + 'm = ' + (T0 - f) + ' and m = ' + m + '.',
      w: [[rnd(T0 / rt, 1) + ' miles', 'You forgot to take away the ' + M(f) + ' start fee.'], [rnd((T0 + f) / rt, 1) + ' miles', 'You added the start fee. Subtract it.'], [(T0 - f) + ' miles', 'You stopped at ' + rt + 'm = ' + (T0 - f) + '. Divide by ' + rt + '.'], [(m + 2) + ' miles', 'Check: ' + f + ' + ' + rt + '(' + (m + 2) + ') = ' + (f + rt * (m + 2)) + ', not ' + T0 + '.']],
      h: 'Write ' + f + ' + ' + rt + 'm = ' + T0 + ' and solve.', sol: ['Equation: ' + f + ' + ' + rt + 'm = ' + T0 + '.', 'Subtract ' + f + ': ' + rt + 'm = ' + (T0 - f) + '.', 'Divide by ' + rt + ': m = ' + m + ' miles.'] };
  });
  T('rideshare-phone-044', ['rideshare-phone'], '2.4', 2, function (r) {
    var f = r.i(2, 8), rt = r.i(2, 4), a = r.i(2, 5), b = r.i(8, 20), lo = f + rt * a, hi = f + rt * b;
    return { v: { f: f, r: rt, a: a, b: b }, q: 'Rides cost ' + M(f) + ' to start plus ' + M(rt) + ' a mile. Your rides this week cost from ' + M(lo) + ' to ' + M(hi) + ', including both. Which inequality shows the miles m?',
      ov: { screen: ['Fares', M(f) + ' to start', '+ ' + M(rt) + ' a mile'] }, a: a + ' ≤ m ≤ ' + b, why: lo + ' ≤ ' + f + ' + ' + rt + 'm ≤ ' + hi + '. Subtract ' + f + ' from all three parts, then divide by ' + rt + '.',
      w: [[lo + ' ≤ m ≤ ' + hi, 'Those are dollars. Solve for the miles.'], [a + ' &lt; m &lt; ' + b, '"Including both" means ≤, not &lt;.'], ['m ≤ ' + a + ' or m ≥ ' + b, 'The miles are BETWEEN the two values, not outside them.'], [rnd(lo / rt, 1) + ' ≤ m ≤ ' + rnd(hi / rt, 1), 'Subtract the ' + M(f) + ' start fee before dividing.']],
      h: 'Write ' + lo + ' ≤ ' + f + ' + ' + rt + 'm ≤ ' + hi + '. Do the same step to all three parts.', sol: ['Compound inequality: ' + lo + ' ≤ ' + f + ' + ' + rt + 'm ≤ ' + hi + '.', 'Subtract ' + f + ' from all parts: ' + (lo - f) + ' ≤ ' + rt + 'm ≤ ' + (hi - f) + '.', 'Divide all parts by ' + rt + ': ' + a + ' ≤ m ≤ ' + b + '.'] };
  });
  T('rideshare-phone-045', ['rideshare-phone'], '4.6', 1, function (r) {
    var f = r.i(2, 8), rt = r.i(2, 4);
    if (f === rt) return null;
    return { v: { f: f, r: rt }, q: 'A ride costs ' + M(f) + ' to start plus ' + M(rt) + ' a mile. Write the fare F as a function of the miles m.',
      ov: { screen: ['Fares', M(f) + ' to start', '+ ' + M(rt) + ' a mile'] }, a: 'F(m) = ' + rt + 'm + ' + f, why: 'Slope = the rate per mile, ' + rt + '. y-intercept = the start fee, ' + f + '.',
      w: [['F(m) = ' + f + 'm + ' + rt, 'You switched the start fee and the per-mile rate.'], ['F(m) = ' + (f + rt) + 'm', 'The start fee is paid once, not every mile.'], ['F(m) = ' + rt + 'm − ' + f, 'The start fee is added.'], ['F(m) = ' + rt + 'm', 'You forgot the start fee.']],
      h: 'What changes with each mile? What do you pay at 0 miles?', sol: ['Each mile adds ' + M(rt) + ': slope ' + rt + '.', 'At 0 miles you pay ' + M(f) + ': y-intercept ' + f + '.', 'F(m) = ' + rt + 'm + ' + f + '.'] };
  });

  /* ---- square garden bed ---- */
  T('square-garden-bed-046', ['square-garden-bed'], '1.3', 1, function (r) {
    var s = r.i(3, 15), P = 4 * s;
    return { v: { s: s, P: P }, q: 'The square garden bed takes ' + P + ' feet of edging to go around. How long is each side?',
      ov: { L: 's = ?', Rr: 'P = ' + P + ' ft' }, a: s + ' ft', why: '4s = ' + P + ', so s = ' + s + '.',
      w: [[P / 2 + ' ft', 'That is two sides. A square has four equal sides: divide by 4.'], [(P - 4) + ' ft', 'You subtracted 4. The 4 multiplies s, so divide.'], [4 * P + ' ft', 'You multiplied. Undo × 4 by dividing.'], [s * s + ' ft', 'That is the area. The question asks for a side.']],
      h: 'A square has 4 equal sides: P = 4s.', sol: ['P = 4s, so 4s = ' + P + '.', 'Divide by 4: s = ' + s + ' feet.'] };
  });
  T('square-garden-bed-047', ['square-garden-bed'], '1.6', 1, function (r) {
    var s = r.i(3, 15);
    if (s === 4) return null;
    return { v: { s: s }, q: 'Each side of the square garden bed is ' + s + ' feet. Find its area and perimeter.',
      ov: { L: s + ' ft', Rr: s + ' ft' }, a: 'Area ' + s * s + ' sq ft, perimeter ' + 4 * s + ' ft', why: 'Area = s² = ' + s * s + '. Perimeter = 4s = ' + 4 * s + '.',
      w: [['Area ' + 4 * s + ' sq ft, perimeter ' + s * s + ' ft', 'You switched them.'], ['Area ' + 2 * s + ' sq ft, perimeter ' + 4 * s + ' ft', 's² means s · s, not 2s.'], ['Area ' + s * s + ' sq ft, perimeter ' + 2 * s + ' ft', 'There are 4 sides, not 2.'], ['Area ' + s * s + ' sq ft, perimeter ' + s * s + ' ft', 'Perimeter adds the 4 sides: 4s.']],
      h: 'Area = s · s. Perimeter = s + s + s + s.', sol: ['Area = s² = ' + s + ' · ' + s + ' = ' + s * s + ' sq ft.', 'Perimeter = 4s = 4 · ' + s + ' = ' + 4 * s + ' ft.'] };
  });
  T('square-garden-bed-048', ['square-garden-bed'], '7.3', 2, function (r) {
    var a = r.i(1, 8);
    return { v: { a: a }, q: 'Each side of the square bed is (x + ' + a + ') feet. Which expression is its area, multiplied out?', note: 'Not to scale.',
      ov: { L: 'x + ' + a, Rr: 'x + ' + a }, a: poly(1, 2 * a, a * a), why: '(x + ' + a + ')² = x² + 2(' + a + ')x + ' + a + '² = ' + poly(1, 2 * a, a * a) + '.',
      w: [[poly(1, 0, a * a), 'Squaring a sum is not squaring each part. You lost the middle term ' + 2 * a + 'x.'], [poly(1, a, a * a), 'The middle term is doubled: 2 · ' + a + 'x = ' + 2 * a + 'x.'], ['2x + ' + 2 * a, 'You doubled instead of squaring. (x + ' + a + ')² means (x + ' + a + ')(x + ' + a + ').'], [poly(1, 2 * a, 2 * a), 'The last term is ' + a + '² = ' + a * a + '.']],
      h: '(x + a)² = (x + a)(x + a) = x² + 2ax + a².', sol: ['Area = (x + ' + a + ')(x + ' + a + ').', 'Multiply: x² + ' + a + 'x + ' + a + 'x + ' + a * a + '.', 'Combine: ' + poly(1, 2 * a, a * a) + '.'] };
  });
  T('square-garden-bed-049', ['square-garden-bed'], '8.4', 1, function (r) {
    var s = r.i(3, 15), A = s * s;
    return { v: { s: s, A: A }, q: 'The square garden bed has an area of ' + A + ' square feet. How long is each side?',
      ov: { L: 's = ?', Rr: ['Area', A + ' sq ft'] }, a: s + ' ft', why: 's² = ' + A + ', so s = √' + A + ' = ' + s + '. A length cannot be negative.',
      w: [['±' + s + ' ft', 'x² = ' + A + ' has two solutions, but a side length cannot be negative.'], [A / 2 + ' ft', 'You divided by 2. Undo squaring with a square root.'], [A / 4 + ' ft', 'Dividing by 4 works for perimeter, not area.'], [(s + 1) + ' ft', 'Check: ' + (s + 1) + '² = ' + (s + 1) * (s + 1) + ', not ' + A + '.']],
      h: 'Area = s². Undo squaring with a square root.', sol: ['s² = ' + A + '.', 'Take the square root: s = ±' + s + '.', 'A side cannot be negative, so s = ' + s + ' feet.'] };
  });

  /* ---- concert ticket board (3 tickets) ---- */
  T('concert-tickets-050', ['concert-tickets'], '1.4', 1, function (r) {
    var p = r.i(15, 80), f = r.i(3, 12), T0 = 3 * (p + f);
    return { v: { p: p, f: f, T: T0 }, q: 'Three concert tickets cost ' + M(T0) + ' in all, including a ' + M(f) + ' fee on EACH ticket. What is the price of one ticket before the fee?',
      ov: { l1: 'Ticket price', r1: '?', l2: 'Fee (each ticket)', r2: M(f), l3: '3 tickets in all', r3: M(T0) }, a: M(p), why: '3(p + ' + f + ') = ' + T0 + ', so p + ' + f + ' = ' + T0 / 3 + ' and p = ' + M(p) + '.',
      w: [[M(T0 / 3), 'That is one ticket WITH the fee. Subtract the ' + M(f) + ' fee.'], [M(rnd((T0 - f) / 3)), 'You took away the fee only once. Each of the 3 tickets has a fee.'], [M(T0 - 3 * f), 'That is all 3 tickets without fees. Divide by 3.'], [M(T0 / 3 + f), 'You added the fee. Subtract it.']],
      h: 'Write 3(p + ' + f + ') = ' + T0 + '. Divide by 3 first.', sol: ['Equation: 3(p + ' + f + ') = ' + T0 + '.', 'Divide by 3: p + ' + f + ' = ' + T0 / 3 + '.', 'Subtract ' + f + ': p = ' + p + '.', 'Check: 3(' + p + ' + ' + f + ') = ' + T0 + ' ✓'] };
  });
  T('concert-tickets-051', ['concert-tickets'], '1.2', 1, function (r) {
    var p = r.i(15, 80), f = r.i(3, 12), a = 3 * (p + f);
    return { v: { p: p, f: f }, q: 'Three concert tickets cost ' + M(p) + ' each plus a ' + M(f) + ' fee on each. Use 3(' + p + ' + ' + f + ') to find the total.',
      ov: { l1: 'Ticket price', r1: M(p), l2: 'Fee (each ticket)', r2: M(f), l3: '3 tickets in all', r3: '?' }, a: M(a), why: '3(' + p + ' + ' + f + ') = 3 · ' + p + ' + 3 · ' + f + ' = ' + 3 * p + ' + ' + 3 * f + ' = ' + M(a) + '.',
      w: [[M(3 * p + f), 'You added the fee once. The 3 multiplies the fee too.'], [M(p + 3 * f), 'You tripled only the fee.'], [M(p + f), 'That is one ticket.'], [M(3 * p * f), 'Inside the parentheses, add first: ' + p + ' + ' + f + '.']],
      h: 'Distribute the 3 to BOTH the price and the fee.', sol: ['Distribute: 3 · ' + p + ' + 3 · ' + f + '.', 'Multiply: ' + 3 * p + ' + ' + 3 * f + '.', 'Add: ' + M(a) + '.'] };
  });
  T('concert-tickets-052', ['concert-tickets'], '2.6', 2, function (r) {
    var p = r.i(15, 80), f = r.i(3, 12), b = 10 * r.i(10, 30), a = Math.floor(b / (p + f));
    if (b % (p + f) === 0 || a < 1) return null;
    return { v: { p: p, f: f, b: b }, q: 'You have ' + M(b) + ' for concert tickets. Each ticket costs ' + M(p) + ' plus a ' + M(f) + ' fee. How many tickets can you buy?',
      ov: { l1: 'Ticket price', r1: M(p), l2: 'Fee (each ticket)', r2: M(f), l3: 'Your budget', r3: M(b) }, a: a + ' ticket' + (a > 1 ? 's' : ''), why: '(' + p + ' + ' + f + ')x ≤ ' + b + ' gives x ≤ ' + rnd(b / (p + f), 2) + '. Round down to ' + a + '.',
      w: [[(a + 1) + ' tickets', 'You rounded up. ' + (a + 1) + ' tickets cost ' + M((a + 1) * (p + f)) + '.'], [Math.floor(b / p) + ' tickets', 'You forgot the fee on each ticket.'], [Math.floor((b - f) / p) + ' tickets', 'The fee is on EACH ticket, not once.'], [M(b - a * (p + f)), 'That is the money left over, not the number of tickets.']],
      h: 'Each ticket really costs ' + p + ' + ' + f + '. Write (cost)x ≤ ' + b + '.', sol: ['One ticket with the fee: ' + p + ' + ' + f + ' = ' + (p + f) + '.', 'Inequality: ' + (p + f) + 'x ≤ ' + b + '.', 'Divide: x ≤ ' + rnd(b / (p + f), 2) + '.', 'Tickets are whole: ' + a + '.'] };
  });

  /* ---- bake sale ---- */
  function bakeOv(c, b, hide) { return { board: 'Bake Sale!', cookie: hide ? '?' : M(c), brownie: hide ? '?' : M(b), choc: '$2.50', van: '$2.50', rice: '$1.50' }; }
  T('bake-sale-table-053', ['bake-sale-table'], '1.4', 1, function (r) {
    var c = r.i(1, 3), b = r.i(4, 6), n = r.i(2, 8), m = r.i(2, 8), a = n * c + m * b, nm = r.name();
    return { v: { c: c, b: b, n: n, m: m }, q: nm + ' buys ' + n + ' cookies at ' + M(c) + ' each and ' + m + ' brownies at ' + M(b) + ' each. What is the total?',
      ov: bakeOv(c, b), a: M(a), why: n + ' · ' + c + ' + ' + m + ' · ' + b + ' = ' + n * c + ' + ' + m * b + ' = ' + M(a) + '.',
      w: [[M(n * b + m * c), 'You matched the counts with the wrong prices.'], [M((n + m) * (c + b)), 'Each item has one price. Multiply each count by its own price.'], [M(n * c + b), 'You paid for only one brownie.'], [M(c + b), 'That is one of each.']],
      h: '(cookies)(cookie price) + (brownies)(brownie price).', sol: ['Expression: ' + n + ' · ' + c + ' + ' + m + ' · ' + b + '.', 'Multiply: ' + n * c + ' + ' + m * b + '.', 'Add: ' + M(a) + '.'] };
  });
  T('bake-sale-table-054', ['bake-sale-table'], '5.3', 2, function (r) {
    var c = r.i(1, 3), b = r.i(4, 6), n = r.i(2, 6), m = r.i(2, 6), k = r.i(1, 4), T0 = n * c + m * b, U = n * c + (m + k) * b;
    return { v: { c: c, b: b, n: n, m: m, k: k }, q: 'The cookie and brownie cards are blank. ' + n + ' cookies and ' + m + ' brownies cost ' + M(T0) + '. ' + n + ' cookies and ' + (m + k) + ' brownies cost ' + M(U) + '. Find each price.',
      ov: bakeOv(c, b, true), a: 'Cookies ' + M(c) + ', brownies ' + M(b), why: 'Subtract: ' + k + 'b = ' + (U - T0) + ', so b = ' + b + '. Then ' + n + 'c + ' + m * b + ' = ' + T0 + ', so c = ' + c + '.',
      w: [['Cookies ' + M(b) + ', brownies ' + M(c), 'You switched them. Check: ' + n + '(' + b + ') + ' + m + '(' + c + ') = ' + (n * b + m * c) + ', not ' + T0 + '.'], ['Cookies ' + M(rnd((T0 - b) / n)) + ', brownies ' + M(b), 'The first order has ' + m + ' brownies. Subtract ' + m + '(' + b + '), not just ' + b + '.'], ['Cookies ' + M(c) + ', brownies ' + M(U - T0), k === 1 ? 'Check the cookies again, then the brownies.' : 'The extra ' + M(U - T0) + ' buys ' + k + ' brownies. Divide by ' + k + '.'], ['Cookies ' + M(rnd(T0 / (n + m))) + ', brownies ' + M(rnd(T0 / (n + m))), 'You split the money evenly, but they have different prices.']],
      h: 'The cookies are the same in both orders. Subtract the equations.', sol: ['Equations: ' + n + 'c + ' + m + 'b = ' + T0 + ' and ' + n + 'c + ' + (m + k) + 'b = ' + U + '.', 'Subtract: ' + k + 'b = ' + (U - T0) + ', so b = ' + b + '.', 'Plug in: ' + n + 'c + ' + m * b + ' = ' + T0 + ', so ' + n + 'c = ' + n * c + ' and c = ' + c + '.', 'Cookies ' + M(c) + ', brownies ' + M(b) + '.'] };
  });
  T('bake-sale-table-055', ['bake-sale-table'], '5.6', 1, function (r) {
    var c = r.i(1, 3), b = r.i(4, 6), B = r.i(10, 40);
    return { v: { c: c, b: b, B: B }, q: 'Cookies are ' + M(c) + ' and brownies are ' + M(b) + '. You can spend at most ' + M(B) + '. Let x = cookies and y = brownies. Which inequality fits?',
      ov: bakeOv(c, b), a: c + 'x + ' + b + 'y ≤ ' + B, why: 'Money spent = ' + c + 'x + ' + b + 'y. "At most" means ≤. (And x ≥ 0, y ≥ 0, whole numbers.)',
      w: [[c + 'x + ' + b + 'y ≥ ' + B, '"At most" means you cannot go over: ≤.'], [b + 'x + ' + c + 'y ≤ ' + B, 'x counts cookies, so x goes with the cookie price.'], ['x + y ≤ ' + B, 'That limits the number of treats, not the money.'], [c + 'x + ' + b + 'y &lt; ' + B, 'Spending exactly ' + M(B) + ' is allowed, so use ≤.']],
      h: 'Cost = (price)(count) for each treat. "At most" means no more than.', sol: ['Cookie money: ' + c + 'x. Brownie money: ' + b + 'y.', 'Total ≤ budget: ' + c + 'x + ' + b + 'y ≤ ' + B + '.', 'Counts cannot be negative: x ≥ 0, y ≥ 0.'] };
  });

  /* ---- phone repair ---- */
  function repOv(p, rt, c) { return { board: ['Screen Repair', 'Parts: ' + M(p), 'Labor: ' + M(rt) + ' an hour', 'Coupon: −' + M(c)] }; }
  T('phone-repair-bench-056', ['phone-repair-bench'], '1.4', 1, function (r) {
    var p = r.i(30, 100), rt = r.i(15, 40), h = r.i(1, 4), c = r.i(5, 20), a = p + rt * h - c;
    if (h === 1) h = 2, a = p + rt * h - c;
    return { v: { p: p, r: rt, h: h, c: c }, q: 'A screen repair needs ' + M(p) + ' in parts and ' + h + ' hours of labor at ' + M(rt) + ' an hour. A coupon takes off ' + M(c) + '. What is the bill?',
      ov: repOv(p, rt, c), a: M(a), why: p + ' + ' + rt + ' · ' + h + ' − ' + c + ' = ' + p + ' + ' + rt * h + ' − ' + c + ' = ' + M(a) + '.',
      w: [[M(p + rt * h + c), 'The coupon SAVES money: subtract it.'], [M(p + rt - c), 'You paid for only 1 hour of labor.'], [M((p + rt) * h - c), 'You multiplied the parts by the hours too.'], [M(p + rt * h), 'You forgot the coupon.']],
      h: 'Parts + (rate)(hours) − coupon. Multiply before adding.', sol: ['Expression: ' + p + ' + ' + rt + ' · ' + h + ' − ' + c + '.', 'Multiply: ' + rt + ' · ' + h + ' = ' + rt * h + '.', 'Add and subtract left to right: ' + p + ' + ' + rt * h + ' = ' + (p + rt * h) + ', then − ' + c + ' = ' + a + '. Bill: ' + M(a) + '.'] };
  });
  T('phone-repair-bench-057', ['phone-repair-bench'], '1.4', 2, function (r) {
    var p = r.i(30, 100), rt = r.i(15, 40), h = r.i(1, 4), c = r.i(5, 20), T0 = p + rt * h - c;
    return { v: { p: p, r: rt, h: h, c: c, T: T0 }, q: 'A repair bill is ' + M(T0) + '. Parts cost ' + M(p) + ', the coupon took off ' + M(c) + ', and labor is ' + M(rt) + ' an hour. How many hours of labor?',
      ov: repOv(p, rt, c), a: h + ' hour' + (h > 1 ? 's' : ''), why: p + ' + ' + rt + 'h − ' + c + ' = ' + T0 + ', so ' + rt + 'h = ' + rt * h + ' and h = ' + h + '.',
      w: [[rnd((T0 - p) / rt, 2) + ' hours', 'You forgot to undo the coupon (add ' + c + ' back).'], [rnd((T0 - p - c) / rt, 2) + ' hours', 'To undo − ' + c + ', ADD ' + c + '.'], [rnd(T0 / rt, 2) + ' hours', 'Take away the parts and the coupon first.'], [(T0 - p + c) + ' hours', 'That is the labor cost in dollars. Divide by ' + rt + '.']],
      h: 'Write ' + p + ' + ' + rt + 'h − ' + c + ' = ' + T0 + '. Combine ' + p + ' − ' + c + ' first.', sol: ['Equation: ' + p + ' + ' + rt + 'h − ' + c + ' = ' + T0 + '.', 'Combine: ' + (p - c) + ' + ' + rt + 'h = ' + T0 + '.', 'Subtract ' + (p - c) + ': ' + rt + 'h = ' + rt * h + '.', 'Divide by ' + rt + ': h = ' + h + '.'] };
  });
  T('phone-repair-bench-058', ['phone-repair-bench'], '2.3', 2, function (r) {
    var p = r.i(30, 100), rt = r.i(15, 40), c = r.i(5, 20), B = r.i(120, 250), k = B - p + c, a = Math.floor(k / rt);
    if (a < 1 || k % rt === 0) return null;
    return { v: { p: p, r: rt, c: c, B: B }, q: 'You can spend at most ' + M(B) + ' on a repair: ' + M(p) + ' in parts, ' + M(rt) + ' an hour for labor, minus a ' + M(c) + ' coupon. How many FULL hours of labor fit your budget?',
      ov: repOv(p, rt, c), a: a + ' hour' + (a > 1 ? 's' : ''), why: p + ' + ' + rt + 'h − ' + c + ' ≤ ' + B + ' gives h ≤ ' + rnd(k / rt, 2) + ', so ' + a + ' full hours.',
      w: [[(a + 1) + ' hours', 'You rounded up. ' + (a + 1) + ' hours cost ' + M(p + rt * (a + 1) - c) + '.'], [Math.floor((B - p - c) / rt) === a ? (a + 2) + ' hours' : Math.floor((B - p - c) / rt) + ' hours', 'The coupon gives you MORE to spend: add it, do not subtract.'], [Math.floor(B / rt) + ' hours', 'You forgot to pay for the parts.'], [k + ' hours', 'That is the money for labor. Divide by ' + rt + '.']],
      h: 'Write ' + p + ' + ' + rt + 'h − ' + c + ' ≤ ' + B + '.', sol: ['Inequality: ' + p + ' + ' + rt + 'h − ' + c + ' ≤ ' + B + '.', 'Combine: ' + (p - c) + ' + ' + rt + 'h ≤ ' + B + '.', 'Subtract ' + (p - c) + ': ' + rt + 'h ≤ ' + k + '.', 'Divide: h ≤ ' + rnd(k / rt, 2) + '. Full hours only: ' + a + '.'] };
  });

  /* ---- two candles (A is the taller one in the picture) ---- */
  T('two-candles-059', ['two-candles'], '1.5', 2, function (r) {
    var s = r.i(10, 18), rt = r.i(1, 2), d = r.i(1, 2), t = r.i(2, 4), H = s + d * t;
    if (s - rt * t <= 0) return null;
    return { v: { s: s, r: rt, d: d, t: t, H: H }, q: 'Candle A is ' + H + ' cm tall and burns ' + (rt + d) + ' cm an hour. Candle B is ' + s + ' cm tall and burns ' + rt + ' cm an hour. After how many hours are they the same height?',
      ov: { A: ['A: ' + H + ' cm', '−' + (rt + d) + ' cm/hr'], B: ['B: ' + s + ' cm', '−' + rt + ' cm/hr'] }, a: t + ' hours', why: H + ' − ' + (rt + d) + 't = ' + s + ' − ' + rt + 't gives ' + d + 't = ' + (H - s) + ', so t = ' + t + '. Both are ' + (s - rt * t) + ' cm.',
      w: [[rnd((H - s) / (rt + d), 2) + ' hours', 'You divided by A\'s rate. Divide by the DIFFERENCE in rates, ' + d + '.'], [rnd((H + s) / d, 2) + ' hours', 'You added the heights. Subtract them: ' + H + ' − ' + s + '.'], [rnd((H - s) / (2 * rt + d), 2) + ' hours', 'You added the rates. Subtract them.'], [(t + 1) + ' hours', 'Check: after ' + (t + 1) + ' hours A is ' + (H - (rt + d) * (t + 1)) + ' cm and B is ' + (s - rt * (t + 1)) + ' cm.']],
      h: 'Height = start − (rate)(hours) for each candle. Set them equal.', sol: ['A: ' + H + ' − ' + (rt + d) + 't. B: ' + s + ' − ' + rt + 't.', 'Set equal: ' + H + ' − ' + (rt + d) + 't = ' + s + ' − ' + rt + 't.', 'Add ' + (rt + d) + 't to both sides: ' + H + ' = ' + s + ' + ' + d + 't.', 'Subtract ' + s + ': ' + d + 't = ' + (H - s) + ', so t = ' + t + ' hours.', 'Check: both are ' + (s - rt * t) + ' cm ✓'] };
  });
  T('two-candles-060', ['two-candles'], '4.2', 1, function (r) {
    var H = r.i(15, 25), rt = r.i(1, 3);
    return { v: { H: H, r: rt }, q: 'Candle A starts ' + H + ' cm tall and burns ' + rt + ' cm an hour. Which function gives its height h after t hours?',
      ov: { A: ['A: ' + H + ' cm', '−' + rt + ' cm/hr'], B: '' }, a: 'h(t) = ' + lin(-rt, H, 't'), why: 'It starts at ' + H + ' (y-intercept) and goes DOWN ' + rt + ' each hour (slope −' + rt + '). It works until it burns out at t = ' + rnd(H / rt, 2) + '.',
      w: [['h(t) = ' + lin(rt, H, 't'), 'The candle gets shorter, so the slope is negative.'], ['h(t) = ' + lin(H, -rt, 't'), 'You switched the slope and the starting height.'], ['h(t) = ' + lin(-H, rt, 't'), 'The rate of change is −' + rt + ' and the start is ' + H + '.'], ['h(t) = ' + lin(-rt, 0, 't'), 'You forgot the starting height.']],
      h: 'Starting value = y-intercept. Change per hour = slope (is it going up or down?).', sol: ['Start: ' + H + ' cm, so b = ' + H + '.', 'It loses ' + rt + ' cm each hour, so m = −' + rt + '.', 'h(t) = ' + lin(-rt, H, 't') + '.'] };
  });
  T('two-candles-061', ['two-candles'], '5.4', 2, function (r) {
    var a = r.i(18, 25), b = r.i(10, 17), rt = r.i(1, 3);
    return { v: { a: a, b: b, r: rt }, q: 'Candle A is ' + a + ' cm and candle B is ' + b + ' cm. Both burn ' + rt + ' cm an hour. Will they ever be the same height (while both are still burning)?',
      ov: { A: ['A: ' + a + ' cm', '−' + rt + ' cm/hr'], B: ['B: ' + b + ' cm', '−' + rt + ' cm/hr'] }, a: 'No: A always stays ' + (a - b) + ' cm taller', why: a + ' − ' + rt + 't = ' + b + ' − ' + rt + 't gives ' + a + ' = ' + b + ', which is false. Same slope, different starts: parallel lines, no solution.',
      w: [['Yes, after ' + rnd((a - b) / rt, 2) + ' hours', 'They burn at the same rate, so the gap never shrinks.'], ['Yes, after ' + rnd((a + b) / (2 * rt), 2) + ' hours', 'Check: at that time A and B are still ' + (a - b) + ' cm apart.'], ['Yes, they are always the same', 'They start at different heights, so they are never equal.'], ['Yes, after ' + (a - b) + ' hours', 'The gap stays ' + (a - b) + ' cm every hour.']],
      h: 'Set the heights equal and solve. What happens to t?', sol: ['A: ' + a + ' − ' + rt + 't. B: ' + b + ' − ' + rt + 't.', 'Set equal: ' + a + ' − ' + rt + 't = ' + b + ' − ' + rt + 't.', 'Add ' + rt + 't: ' + a + ' = ' + b + '. False!', 'No solution: same slope, different start (parallel lines).'] };
  });

  /* ---- two shops / two plans (same math, two pictures) ---- */
  function cmpOv(kind, f, rt, g, s, hideB) {
    if (kind === 'bike') return { A: ['Shop A: ' + M(f), '+ ' + M(rt) + ' an hour'], B: hideB ? ['Shop B: ' + M(g)] : ['Shop B: ' + M(g), '+ ' + M(s) + ' an hour'] };
    return { hA: 'Plan A', hB: 'Plan B', A: [M(f) + ' to start', '+ ' + M(rt) + ' a month'], B: hideB ? [M(g) + ' to start'] : [M(g) + ' to start', '+ ' + M(s) + ' a month'] };
  }
  function cmpWords(kind) { return kind === 'bike' ? { o: 'Shop', a: 'an', u: 'hour', us: 'hours', v: 'h', st: 'plus', thing: 'bike rental', x: 'h' } : { o: 'Plan', a: 'a', u: 'month', us: 'months', v: 'm', st: 'to start plus', thing: 'phone plan', x: 'm' }; }
  function cmpFig(f, rt, g, s, t, W) {
    var X = Math.max(t * 2, t + 3), Y = Math.max(f + rt * X, g + s * X), st = Y > 200 ? 50 : Y > 100 ? 20 : 10, ym = Math.ceil(Y / st) * st;
    return { alt: 'Graph of the two cost lines. Line A starts at ' + f + ' and rises ' + rt + ' per ' + W.u + '. Line B starts at ' + g + ' and rises ' + s + ' per ' + W.u + '.', grid: [0, X, 0, ym], step: [1, st], ax: [W.us, 'cost ($)'],
      fn: [{ e: rt + '*x + ' + f, d: [0, X], l: 'closed', c: 'a' }, { e: s + '*x + ' + g, d: [0, X], l: 'closed', c: 'b' }], txt: [[0.6, f + st * 0.6, 'A'], [0.6, g + st * 0.6, 'B']] };
  }
  function cmpSet(kind, sc) {
    var W = cmpWords(kind), O = W.o, P = kind === 'bike' ? 'two-bike-shops' : 'two-phones-plans';
    function draw(r) { var f = r.i(5, 20), rt = r.i(10, 20), d = r.i(2, 5), t = r.i(2, 8); return { f: f, r: rt, d: d, t: t, g: f + d * t, s: rt - d }; }
    function intro(x) { return O + ' A charges ' + M(x.f) + ' ' + W.st + ' ' + M(x.r) + ' ' + W.a + ' ' + W.u + '. ' + O + ' B charges ' + M(x.g) + ' ' + W.st + ' ' + M(x.s) + ' ' + W.a + ' ' + W.u + '.'; }
    T(P + '-062', sc, '1.5', 2, function (r) {
      var x = draw(r);
      return { v: x, q: intro(x) + ' After how many ' + W.us + ' do they cost the same?', ov: cmpOv(kind, x.f, x.r, x.g, x.s), a: x.t + ' ' + W.us, why: x.f + ' + ' + x.r + W.v + ' = ' + x.g + ' + ' + x.s + W.v + ' gives ' + x.d + W.v + ' = ' + (x.g - x.f) + ', so ' + W.v + ' = ' + x.t + '.',
        w: [[rnd((x.g - x.f) / x.r, 2) + ' ' + W.us, 'You divided by one rate. Divide by the difference, ' + x.r + ' − ' + x.s + ' = ' + x.d + '.'], [rnd((x.g - x.f) / (x.r + x.s), 2) + ' ' + W.us, 'You added the rates. Subtract them.'], [(x.g - x.f) + ' ' + W.us, 'That is the difference in starting costs. Divide it by ' + x.d + '.'], [rnd((x.g + x.f) / x.d, 2) + ' ' + W.us, 'Subtract the starting costs: ' + x.g + ' − ' + x.f + '.']],
        h: 'Set the two costs equal and get the ' + W.v + '-terms on one side.', sol: ['Set equal: ' + x.f + ' + ' + x.r + W.v + ' = ' + x.g + ' + ' + x.s + W.v + '.', 'Subtract ' + x.s + W.v + ': ' + x.f + ' + ' + x.d + W.v + ' = ' + x.g + '.', 'Subtract ' + x.f + ': ' + x.d + W.v + ' = ' + (x.g - x.f) + '.', 'Divide by ' + x.d + ': ' + W.v + ' = ' + x.t + '. Both cost ' + M(x.f + x.r * x.t) + ' ✓'] };
    });
    T(P + '-063', sc, '5.1', 2, function (r) {
      var x = draw(r), y = x.f + x.r * x.t;
      return { v: x, q: intro(x) + ' The graph shows both cost lines. Where do they cross?', ov: cmpOv(kind, x.f, x.r, x.g, x.s), f: cmpFig(x.f, x.r, x.g, x.s, x.t, W), a: '(' + x.t + ', ' + y + ')', why: 'At ' + W.v + ' = ' + x.t + ' both cost ' + M(y) + ': A: ' + x.f + ' + ' + x.r + '(' + x.t + ') = ' + y + ', B: ' + x.g + ' + ' + x.s + '(' + x.t + ') = ' + y + '.',
        w: [['(' + y + ', ' + x.t + ')', 'You swapped x and y. x is ' + W.us + ', y is cost.'], ['(' + x.t + ', ' + x.r * x.t + ')', 'You forgot the starting cost in y.'], ['(0, ' + x.f + ')', 'That is where line A starts, not where the lines cross.'], ['(' + (x.t + 1) + ', ' + (x.f + x.r * (x.t + 1)) + ')', 'That point is on line A only. B costs ' + (x.g + x.s * (x.t + 1)) + ' there.']],
        h: 'Solve ' + x.f + ' + ' + x.r + W.v + ' = ' + x.g + ' + ' + x.s + W.v + ' for ' + W.v + ', then find the cost.', sol: ['Set equal: ' + x.f + ' + ' + x.r + W.v + ' = ' + x.g + ' + ' + x.s + W.v + '.', 'Solve: ' + x.d + W.v + ' = ' + (x.g - x.f) + ', so ' + W.v + ' = ' + x.t + '.', 'Cost: ' + x.f + ' + ' + x.r + '(' + x.t + ') = ' + y + '.', 'The lines cross at (' + x.t + ', ' + y + ').'] };
    });
    T(P + '-064', sc, '2.3', 2, function (r) {
      var x = draw(r);
      return { v: x, q: intro(x) + ' For how many ' + W.us + ' ' + W.v + ' is ' + O + ' A cheaper?', ov: cmpOv(kind, x.f, x.r, x.g, x.s), a: W.v + ' &lt; ' + x.t, why: x.f + ' + ' + x.r + W.v + ' &lt; ' + x.g + ' + ' + x.s + W.v + ' gives ' + x.d + W.v + ' &lt; ' + (x.g - x.f) + ', so ' + W.v + ' &lt; ' + x.t + '. A starts cheaper but costs more each ' + W.u + '.',
        w: [[W.v + ' > ' + x.t, 'That is when A costs MORE. A has the lower start, so it wins early.'], [W.v + ' ≤ ' + x.t, 'At exactly ' + x.t + ' ' + W.us + ' they cost the same, so A is not cheaper there.'], [W.v + ' &lt; ' + (x.g - x.f), 'Divide by the difference in rates, ' + x.d + '.'], [W.v + ' &lt; ' + rnd((x.g - x.f) / x.r, 2), 'Divide by ' + x.r + ' − ' + x.s + ' = ' + x.d + ', not ' + x.r + '.']],
        h: 'Write A &lt; B and solve like an equation.', sol: ['A &lt; B: ' + x.f + ' + ' + x.r + W.v + ' &lt; ' + x.g + ' + ' + x.s + W.v + '.', 'Subtract ' + x.s + W.v + ' and ' + x.f + ': ' + x.d + W.v + ' &lt; ' + (x.g - x.f) + '.', 'Divide by ' + x.d + ' (positive, so the sign stays): ' + W.v + ' &lt; ' + x.t + '.'] };
    });
    T(P + '-065', sc, '5.4', 1, function (r) {
      var f = r.i(5, 20), g = r.i(25, 40), rt = r.i(10, 20);
      return { v: { f: f, g: g, r: rt }, q: O + ' A charges ' + M(f) + ' ' + W.st + ' ' + M(rt) + ' ' + W.a + ' ' + W.u + '. ' + O + ' B charges ' + M(g) + ' ' + W.st + ' the same ' + M(rt) + ' ' + W.a + ' ' + W.u + '. How many times do their cost lines cross?', ov: cmpOv(kind, f, rt, g, rt), a: 'Never: no solution (parallel lines)', why: 'Same slope (' + rt + '), different y-intercepts (' + f + ' and ' + g + '): parallel lines. B always costs ' + M(g - f) + ' more.',
        w: [['Once, at ' + W.v + ' = ' + rnd((g - f) / rt, 2), 'Same rate means the gap of ' + M(g - f) + ' never closes.'], ['Infinitely many times', 'That needs the SAME start and the same rate.'], ['Once, at ' + W.v + ' = 0', 'At 0 they cost ' + M(f) + ' and ' + M(g) + ', not the same.'], ['Twice', 'Two straight lines cross at most once.']],
        h: 'Compare the slopes and the y-intercepts.', sol: ['A: C = ' + rt + W.v + ' + ' + f + '. B: C = ' + rt + W.v + ' + ' + g + '.', 'Set equal: ' + f + ' = ' + g + '. False.', 'No solution: the lines are parallel.'] };
    });
    T(P + '-066', sc, '5.4', 1, function (r) {
      var f = r.i(5, 20), rt = r.i(10, 20);
      return { v: { f: f, r: rt }, q: 'Both ' + (kind === 'bike' ? 'shops' : 'plans') + ' charge ' + M(f) + ' ' + W.st + ' ' + M(rt) + ' ' + W.a + ' ' + W.u + '. How many solutions does "A\'s cost = B\'s cost" have?', ov: cmpOv(kind, f, rt, f, rt), a: 'Infinitely many', why: rt + W.v + ' + ' + f + ' = ' + rt + W.v + ' + ' + f + ' is true for every ' + W.v + ': the lines are the same line.',
        w: [['No solution', 'No solution happens when the slopes match but the starts differ. Here both match.'], ['One solution, ' + W.v + ' = 0', 'They are equal at 0, and at every other ' + W.v + ' too.'], ['One solution, ' + W.v + ' = ' + f, 'Every value works, not just one.'], ['Two solutions', 'Two lines cross once, never, or are the same line.']],
        h: 'Set them equal. What is left?', sol: ['Set equal: ' + rt + W.v + ' + ' + f + ' = ' + rt + W.v + ' + ' + f + '.', 'Subtract ' + rt + W.v + ' + ' + f + ': 0 = 0. True!', 'Every value works: infinitely many solutions (same line).'] };
    });
    T(P + '-x1', sc, '1.1', 1, function (r) {
      var x = draw(r), n = r.i(2, 9), A = x.f + x.r * n, B = x.g + x.s * n;
      if (A === B) return null;
      var ch = A < B ? 'A' : 'B';
      return { v: { f: x.f, r: x.r, g: x.g, s: x.s, n: n }, q: intro(x) + ' For ' + n + ' ' + W.us + ', which is cheaper, and by how much?', ov: cmpOv(kind, x.f, x.r, x.g, x.s), a: O + ' ' + ch + ', by ' + M(Math.abs(A - B)), why: 'A: ' + x.f + ' + ' + x.r + '(' + n + ') = ' + A + '. B: ' + x.g + ' + ' + x.s + '(' + n + ') = ' + B + '. ' + O + ' ' + ch + ' saves ' + M(Math.abs(A - B)) + '.',
        w: [[O + ' ' + (ch === 'A' ? 'B' : 'A') + ', by ' + M(Math.abs(A - B)), 'Find both totals: A is ' + M(A) + ' and B is ' + M(B) + '.'], [O + ' ' + ch + ', by ' + M(Math.abs((x.f + x.r) * n - (x.g + x.s) * n)), 'The starting cost is paid once, not every ' + W.u + '.'], [O + ' ' + (x.r * n < x.s * n ? 'A' : 'B') + ', by ' + M(Math.abs(x.r * n - x.s * n)), 'You forgot the starting costs.'], ['They cost the same', 'A is ' + M(A) + ' and B is ' + M(B) + '.']],
        h: 'Plug ' + W.v + ' = ' + n + ' into both: start + rate · ' + n + '.', sol: ['A: ' + x.f + ' + ' + x.r + ' · ' + n + ' = ' + x.f + ' + ' + x.r * n + ' = ' + A + '.', 'B: ' + x.g + ' + ' + x.s + ' · ' + n + ' = ' + x.g + ' + ' + x.s * n + ' = ' + B + '.', O + ' ' + ch + ' is cheaper by ' + Math.max(A, B) + ' − ' + Math.min(A, B) + ' = ' + M(Math.abs(A - B)) + '.'] };
    });
    T(P + '-x2', sc, '4.6', 1, function (r) {
      var x = draw(r);
      return { v: { g: x.g, s: x.s }, q: intro(x) + ' Write the cost C of ' + O + ' B for ' + W.x + ' ' + W.us + '.', ov: cmpOv(kind, x.f, x.r, x.g, x.s), a: 'C = ' + x.s + W.x + ' + ' + x.g, why: 'Slope = ' + x.s + ' (per ' + W.u + '). y-intercept = ' + x.g + ' (the starting cost).',
        w: [['C = ' + x.g + W.x + ' + ' + x.s, 'You switched the starting cost and the rate.'], ['C = ' + (x.g + x.s) + W.x, 'The starting cost is paid once.'], ['C = ' + x.r + W.x + ' + ' + x.f, 'That is ' + O + ' A. The question asks about B.'], ['C = ' + x.s + W.x + ' − ' + x.g, 'The starting cost is added.']],
        h: 'Rate per ' + W.u + ' = slope. Starting cost = y-intercept.', sol: ['Slope: ' + M(x.s) + ' ' + W.a + ' ' + W.u + ', so m = ' + x.s + '.', 'Start: ' + M(x.g) + ', so b = ' + x.g + '.', 'C = ' + x.s + W.x + ' + ' + x.g + '.'] };
    });
  }
  cmpSet('bike', ['two-bike-shops']);
  cmpSet('plan', ['two-phones-plans', 'mall-phone-plans']);

  /* ================= BANK 02 (batch 12) ================= */
  /* ---- road trip (dashboard screen) ---- */
  T('b12-001', ['road-trip-car'], '1.6', 1, function (r) {
    var rt = r.i(40, 70), t = r.i(2, 6), d = rt * t;
    return { v: { r: rt, t: t }, q: 'The family drives at an average of ' + rt + ' mph for ' + t + ' hours. Use d = rt to find how far they go.', ov: { screen: ['Trip', 'Average speed: ' + rt + ' mph', 'Time: ' + t + ' hours'] }, a: d + ' miles', why: 'd = rt = ' + rt + ' · ' + t + ' = ' + d + '.',
      w: [[(rt + t) + ' miles', 'd = rt means multiply, not add.'], [rnd(rt / t, 2) + ' miles', 'You divided. Distance = rate × time.'], [rt * (t - 1) + ' miles', 'You drove one hour too few.'], [rt * t * 2 + ' miles', 'That is a round trip. They drove one way.']],
      h: 'Distance = rate × time.', sol: ['d = rt.', 'd = ' + rt + ' · ' + t + ' = ' + d + ' miles.'] };
  });
  T('b12-002', ['road-trip-car', 'road-trip-car-alt'], '1.6', 1, function (r) {
    var rt = r.i(40, 70), t = r.i(2, 6), d = rt * t;
    return { v: { r: rt, d: d }, q: 'The trip is ' + d + ' miles at an average of ' + rt + ' mph. Solve d = rt for t to find the hours.', ov: { screen: ['Trip', 'Distance: ' + d + ' miles', 'Average speed: ' + rt + ' mph'] }, a: t + ' hours', why: 't = d/r = ' + d + ' ÷ ' + rt + ' = ' + t + '.',
      w: [[(d - rt) + ' hours', 'Undo × r by dividing, not subtracting.'], [rnd(rt / d, 3) + ' hours', 'You divided upside down: t = d/r.'], [d * rt + ' hours', 'Multiply was wrong: divide d by r.'], [(t + 1) + ' hours', 'Check: ' + rt + ' · ' + (t + 1) + ' = ' + rt * (t + 1) + ', not ' + d + '.']],
      h: 'd = rt. Divide both sides by r.', sol: ['d = rt, so t = d/r.', 't = ' + d + ' ÷ ' + rt + ' = ' + t + ' hours.'] };
  });
  T('b12-003', ['road-trip-car', 'road-trip-car-alt'], '1.6', 1, function (r) {
    var rt = r.i(40, 70), t = r.i(2, 6), d = rt * t;
    return { v: { t: t, d: d }, q: 'The family drives ' + d + ' miles in ' + t + ' hours. What is their average speed?', ov: { screen: ['Trip', 'Distance: ' + d + ' miles', 'Time: ' + t + ' hours'] }, a: rt + ' mph', why: 'r = d/t = ' + d + ' ÷ ' + t + ' = ' + rt + '.',
      w: [[(d - t) + ' mph', 'Undo × t by dividing.'], [rnd(t / d, 3) + ' mph', 'r = d/t, not t/d.'], [d * t + ' mph', 'Divide, do not multiply.'], [(rt + 5) + ' mph', 'Check: ' + (rt + 5) + ' · ' + t + ' = ' + (rt + 5) * t + ', not ' + d + '.']],
      h: 'Speed = distance ÷ time.', sol: ['r = d/t.', 'r = ' + d + ' ÷ ' + t + ' = ' + rt + ' mph.'] };
  });
  T('b12-004', ['road-trip-car'], '4.1', 1, function (r) {
    var rt = r.i(40, 70), a = r.i(1, 3), b = a + 2;
    return { v: { r: rt, a: a, b: b }, q: 'The car drives a steady ' + rt + ' mph. On a graph of distance (miles) versus time (hours), what is the slope from hour ' + a + ' to hour ' + b + '?', ov: { screen: ['Cruise control', rt + ' mph', 'Hour ' + a + ' → hour ' + b] }, a: rt + ' miles per hour', why: 'Distance goes from ' + rt * a + ' to ' + rt * b + ' (change ' + rt * (b - a) + ') while time changes 2: ' + rt * (b - a) + ' ÷ 2 = ' + rt + '.',
      w: [[rt * (b - a) + ' miles per hour', 'That is the change in distance. Divide it by the change in time, 2.'], [rnd(1 / rt, 3) + ' miles per hour', 'Slope = change in y ÷ change in x, not the other way.'], [rt * b + ' miles per hour', 'That is the distance at hour ' + b + ', not the slope.'], ['2 miles per hour', 'That is the change in time.']],
      h: 'Slope = (change in distance) ÷ (change in time).', sol: ['At hour ' + a + ': ' + rt * a + ' miles. At hour ' + b + ': ' + rt * b + ' miles.', 'Change in distance: ' + rt * (b - a) + '. Change in time: 2.', 'Slope = ' + rt * (b - a) + ' ÷ 2 = ' + rt + ' mph (the speed!).'] };
  });
  T('b12-005', ['road-trip-car'], '4.2', 1, function (r) {
    var d = r.i(10, 80), rt = r.i(40, 70);
    return { v: { d: d, r: rt }, q: 'The trip meter already shows ' + d + ' miles. It goes up ' + rt + ' miles each hour. Write the reading y after x hours.', ov: { screen: ['Trip meter', d + ' miles', '+ ' + rt + ' miles each hour'] }, a: 'y = ' + rt + 'x + ' + d, why: 'Slope = ' + rt + ' (miles per hour). y-intercept = ' + d + ' (the reading at x = 0).',
      w: [['y = ' + d + 'x + ' + rt, 'You switched the slope and the starting reading.'], ['y = ' + (rt + d) + 'x', 'The starting reading is there once, not every hour.'], ['y = ' + rt + 'x − ' + d, 'The meter starts AT ' + d + ', so add it.'], ['y = ' + rt + 'x', 'You forgot the ' + d + ' miles already on the meter.']],
      h: 'Starting value + (rate)(hours).', sol: ['Starting reading: ' + d + ' (b).', 'Rate: ' + rt + ' miles per hour (m).', 'y = ' + rt + 'x + ' + d + '.'] };
  });
  T('b12-006', ['road-trip-car', 'road-trip-car-alt'], '2.6', 2, function (r) {
    var rt = r.i(40, 65), t = r.i(2, 5), e = r.i(1, 30), D = rt * t + e, a = Math.ceil(D / rt);
    return { v: { r: rt, D: D }, q: 'The campground is ' + D + ' miles away. The family averages ' + rt + ' mph. What is the fewest WHOLE hours they need to plan for?', ov: { screen: ['Destination', D + ' miles', 'Average speed: ' + rt + ' mph'] }, a: a + ' hours', why: rt + 't ≥ ' + D + ' gives t ≥ ' + rnd(D / rt, 2) + '. ' + (a - 1) + ' hours only covers ' + rt * (a - 1) + ' miles, so round up to ' + a + '.',
      w: [[(a - 1) + ' hours', 'You rounded down. In ' + (a - 1) + ' hours they go only ' + rt * (a - 1) + ' miles.'], [rnd(D / rt, 2) + ' hours', 'The question asks for whole hours.'], [(D - rt) + ' hours', 'Divide distance by speed.'], [(a + 1) + ' hours', 'That is enough, but not the fewest.']],
      h: 'Write ' + rt + 't ≥ ' + D + '. Round so they actually get there.', sol: ['Inequality: ' + rt + 't ≥ ' + D + '.', 'Divide: t ≥ ' + rnd(D / rt, 2) + '.', 'Whole hours that are enough: round up to ' + a + '.'] };
  });
  T('b12-007', ['road-trip-car'], '5.1', 2, function (r) {
    var rt = r.i(40, 55), k = r.i(5, 15), t = r.i(2, 5), d = k * t;
    return { v: { r: rt, k: k, t: t, d: d }, q: 'Car A is ' + d + ' miles ahead, going ' + rt + ' mph. Car B follows at ' + (rt + k) + ' mph. After how many hours does B catch up?', ov: { screen: ['Trip planner', 'Car A: ' + d + ' mi ahead, ' + rt + ' mph', 'Car B: ' + (rt + k) + ' mph'] }, a: t + ' hours', why: d + ' + ' + rt + 't = ' + (rt + k) + 't gives ' + k + 't = ' + d + ', so t = ' + t + '. B gains ' + k + ' miles every hour.',
      w: [[rnd(d / rt, 2) + ' hours', 'Divide the lead by how fast B GAINS: ' + (rt + k) + ' − ' + rt + ' = ' + k + '.'], [rnd(d / (rt + k), 2) + ' hours', 'B is catching up only ' + k + ' mph faster than A.'], [rnd(d / (2 * rt + k), 2) + ' hours', 'You added the speeds. They go the same way, so subtract.'], [d + ' hours', 'Divide the ' + d + '-mile lead by ' + k + '.']],
      h: 'A: ' + d + ' + ' + rt + 't. B: ' + (rt + k) + 't. Set them equal.', sol: ['A\'s position: ' + d + ' + ' + rt + 't. B\'s position: ' + (rt + k) + 't.', 'Set equal: ' + d + ' + ' + rt + 't = ' + (rt + k) + 't.', 'Subtract ' + rt + 't: ' + d + ' = ' + k + 't.', 'Divide by ' + k + ': t = ' + t + ' hours.'] };
  });
  /* ---- dog run ---- */
  T('b12-008', ['dog-run-fence'], '1.6', 1, function (r) {
    var w = r.i(8, 15), l = w + r.i(4, 10), P = 2 * (l + w);
    return { v: { w: w, l: l, P: P }, q: 'The dog run has a perimeter of ' + P + ' feet and is ' + l + ' feet long. How wide is it?', note: 'Not to scale.', ov: { top: l + ' ft', left: 'w = ?', mid: 'Perimeter ' + P + ' ft' }, a: w + ' ft', why: 'w = P/2 − l = ' + P / 2 + ' − ' + l + ' = ' + w + '.',
      w: [[P / 2 + ' ft', 'That is one length plus one width. Subtract the length.'], [(P - 2 * l) + ' ft', 'That is both widths. Divide by 2.'], [rnd((P - l) / 2, 2) + ' ft', 'There are two lengths: subtract 2(' + l + ').'], [(P - l) + ' ft', 'Subtract BOTH lengths, then halve.']],
      h: 'P = 2l + 2w. Plug in, then solve for w.', sol: ['Plug in: ' + P + ' = 2(' + l + ') + 2w.', 'Multiply: ' + P + ' = ' + 2 * l + ' + 2w.', 'Subtract ' + 2 * l + ': 2w = ' + 2 * w + '.', 'Divide by 2: w = ' + w + ' ft.'] };
  });
  T('b12-009', ['dog-run-fence', 'dog-run-fence-context'], '1.6', 1, function (r) {
    var w = r.i(8, 15), l = w + r.i(4, 10), P = 2 * (l + w);
    return { v: { w: w, l: l }, q: 'How much fencing goes around a dog run ' + l + ' feet long and ' + w + ' feet wide?', note: 'Not to scale.', ov: { top: l + ' ft', left: w + ' ft', sign: ['Dog run', l + ' × ' + w + ' ft'] }, a: P + ' ft', why: 'P = 2(' + l + ') + 2(' + w + ') = ' + P + '.',
      w: [[(l + w) + ' ft', 'That is only two sides.'], [l * w + ' ft', 'That is the area.'], [(2 * l + w) + ' ft', 'You forgot the second width.'], [4 * l + ' ft', 'Only a square has four equal sides.']],
      h: 'Go all the way around: 2l + 2w.', sol: ['P = 2l + 2w.', 'P = ' + 2 * l + ' + ' + 2 * w + ' = ' + P + ' ft.'] };
  });
  expandT('b12-010', ['dog-run-fence'], '7.2', 4, 8, 1, 3, function (a, b) { return { top: 'x + ' + a, left: 'x + ' + b }; },
    function (a, b) { return { q: 'The dog run is (x + ' + a + ') feet long and (x + ' + b + ') feet wide. Which is its area, multiplied out?', note: 'Not to scale.' }; });
  factorT('b12-011', ['dog-run-fence'], '7.5', 4, 8, 1, 3, function (A) { return { mid: 'Area = ' + A, top: '?', left: '?' }; }, 'dog run');
  maxAreaT('b12-012', ['dog-run-fence'], '8.2', 12, 24, function (P) { return { mid: P + ' ft of fencing' }; }, 'dog run');
  T('b12-013', ['dog-run-fence', 'dog-run-fence-context'], '2.6', 2, function (r) {
    var w = r.i(8, 12), l = w + r.i(5, 10), rt = r.i(5, 12), e = r.i(1, 10) * 5, P = 2 * (l + w), C = P * rt, B = C + e;
    return { v: { w: w, l: l, r: rt, B: B }, q: 'Fencing costs ' + M(rt) + ' a foot. The family has ' + M(B) + ' to fence a run ' + l + ' feet by ' + w + ' feet. Can they afford it? How much is left?', note: 'Not to scale.', ov: { top: l + ' ft', left: w + ' ft', mid: 'Budget ' + M(B), sign: [l + ' × ' + w + ' ft', M(rt) + '/ft'] }, a: 'Yes, with ' + M(e) + ' left', why: 'Fence: 2(' + l + ') + 2(' + w + ') = ' + P + ' ft. Cost: ' + P + ' · ' + rt + ' = ' + M(C) + '. ' + M(B) + ' − ' + M(C) + ' = ' + M(e) + '.',
      w: [[B - (l + w) * rt > 0 ? 'Yes, with ' + M(B - (l + w) * rt) + ' left' : 'No, they are short', 'You fenced only two sides. A run needs all four.'], [B - l * w * rt > 0 ? 'Yes, with ' + M(B - l * w * rt) + ' left' : 'No, it costs ' + M(l * w * rt), 'You used the area (' + l * w + '). Fencing goes around: use the perimeter.'], ['No, they are ' + M(e) + ' short', 'Check the subtraction: ' + M(B) + ' is MORE than the ' + M(C) + ' cost.'], ['Yes, with ' + M(B - P) + ' left', 'Multiply the feet by ' + M(rt) + ' a foot.']],
      h: 'Find the perimeter, multiply by the price per foot, then compare to the budget.', sol: ['Perimeter: 2(' + l + ') + 2(' + w + ') = ' + P + ' feet.', 'Cost: ' + P + ' · ' + rt + ' = ' + M(C) + '.', 'Budget − cost: ' + B + ' − ' + C + ' = ' + e + '. Yes, with ' + M(e) + ' left.'] };
  });
  /* ---- circular track ---- */
  var CX = 49, CY = 49, RL = 28, RI = 25;      // center, lane centerline radius, inner edge radius (% of picture width)
  function yr(p) { return p * 1.5; }           // a width-% length as a height-%
  T('b12-014', ['circular-track'], '1.6', 1, function (r) {
    var rad = r.i(20, 60);
    return { v: { r: rad }, q: 'The middle of one running lane is a circle with radius ' + rad + ' m. How far is one lap? Leave π in your answer.', ov: { rad: 'r = ' + rad + ' m' }, g: [[CX, CY, CX + RL, CY]], note: 'Not to scale.', a: 2 * rad + 'π m', why: 'C = 2πr = 2π(' + rad + ') = ' + 2 * rad + 'π.',
      w: [[rad + 'π m', 'C = 2πr. You forgot the 2 (that is half a lap).'], [rad * rad + 'π m', 'πr² is the AREA inside, not the distance around.'], [2 * rad + ' m', 'You left out π.'], [4 * rad + 'π m', 'C = πd = 2πr. You doubled twice.']],
      h: 'Circumference: C = 2πr.', sol: ['C = 2πr.', 'C = 2π(' + rad + ') = ' + 2 * rad + 'π meters.'] };
  });
  T('b12-015', ['circular-track'], '1.6', 1, function (r) {
    var rad = r.i(20, 60), k = 2 * rad;
    return { v: { k: k }, q: 'One lap of a circular lane is ' + k + 'π meters. Find the radius.', ov: { mid: 'One lap: ' + k + 'π m' }, note: 'Not to scale.', a: rad + ' m', why: '2πr = ' + k + 'π, so r = ' + k + ' ÷ 2 = ' + rad + '.',
      w: [[k + ' m', 'That is the diameter. Divide by 2 for the radius.'], [k / 4 + ' m', 'Divide by 2π, not 4π.'], [2 * k + ' m', 'You multiplied by 2. Divide.'], [rnd(Math.sqrt(k), 2) + ' m', 'Square roots undo area. Circumference uses 2πr.']],
      h: 'C = 2πr. Divide both sides by 2π.', sol: ['2πr = ' + k + 'π.', 'Divide by 2π: r = ' + k + ' ÷ 2 = ' + rad + ' m.'] };
  });
  T('b12-016', ['circular-track', 'circular-track-alt'], '8.4', 1, function (r) {
    var rad = r.i(20, 60), A = rad * rad;
    return { v: { A: A }, q: 'The grass circle inside the track has an area of ' + A.toLocaleString('en-US') + 'π square meters. Find its radius.', ov: { mid: 'Grass: ' + A.toLocaleString('en-US') + 'π m²', ru: 'r = ?', du: 'd = ?' }, note: 'Not to scale.', a: rad + ' m', why: 'πr² = ' + A + 'π, so r² = ' + A + ' and r = √' + A + ' = ' + rad + '.',
      w: [['±' + rad + ' m', 'A radius cannot be negative.'], [A / 2 + ' m', 'Undo squaring with a square root, not ÷ 2.'], [A.toLocaleString('en-US') + ' m', 'That is r². Take the square root.'], [(rad * 2) + ' m', 'That is the diameter.']],
      h: 'A = πr². Divide by π, then take the square root.', sol: ['πr² = ' + A + 'π.', 'Divide by π: r² = ' + A + '.', 'Square root (positive only): r = ' + rad + ' m.'] };
  });
  T('b12-017', ['circular-track'], '7.2', 2, function (r) {
    var w = r.i(2, 5);
    return { v: { w: w }, q: 'The grass inside has radius x meters, and the track is ' + w + ' meters wide. The track\'s area is π(x + ' + w + ')² − πx². Which is that, multiplied out?', ov: { rad: 'x', wid: w + ' m wide' }, g: [[CX, CY, CX + RI, CY]], note: 'Not to scale.', a: 2 * w + 'πx + ' + w * w + 'π', why: 'π(x² + ' + 2 * w + 'x + ' + w * w + ') − πx² = ' + 2 * w + 'πx + ' + w * w + 'π.',
      w: [[w * w + 'π', '(x + ' + w + ')² is not x² + ' + w * w + '. You lost the middle term.'], [2 * w + 'πx', 'You forgot the ' + w + '² = ' + w * w + ' term.'], ['πx² + ' + 2 * w + 'πx + ' + w * w + 'π', 'That is the whole big circle. Subtract the grass, πx².'], [w + 'πx + ' + w * w + 'π', 'The middle term of (x + ' + w + ')² is 2 · ' + w + 'x = ' + 2 * w + 'x.']],
      h: 'Square (x + ' + w + ') first, multiply by π, then subtract πx².', sol: ['(x + ' + w + ')² = x² + ' + 2 * w + 'x + ' + w * w + '.', 'Times π: πx² + ' + 2 * w + 'πx + ' + w * w + 'π.', 'Subtract πx²: ' + 2 * w + 'πx + ' + w * w + 'π.'] };
  });
  T('b12-018', ['circular-track'], '1.6', 1, function (r) {
    var rad = r.i(20, 60), n = r.i(2, 8), nm = r.name();
    return { v: { r: rad, n: n }, q: nm + ' runs ' + n + ' laps of a lane with radius ' + rad + ' m. How far is that? Leave π in your answer.', ov: { rad: 'r = ' + rad + ' m', mid: n + ' laps' }, g: [[CX, CY, CX + RL, CY]], note: 'Not to scale.', a: 2 * n * rad + 'π m', why: 'One lap: 2π(' + rad + ') = ' + 2 * rad + 'π. ' + n + ' laps: ' + 2 * n * rad + 'π.',
      w: [[n * rad + 'π m', 'One lap is 2πr. You forgot the 2.'], [2 * rad + 'π m', 'That is one lap. Multiply by ' + n + '.'], [n * rad * rad + 'π m', 'πr² is area, not distance around.'], [(2 * rad + n) + 'π m', 'Multiply by the number of laps; do not add.']],
      h: 'One lap = 2πr. Then multiply by the laps.', sol: ['One lap: 2π(' + rad + ') = ' + 2 * rad + 'π m.', n + ' laps: ' + n + ' · ' + 2 * rad + 'π = ' + 2 * n * rad + 'π m.'] };
  });
  /* ---- pizza (fixed: 8 slices, 6 toppings; the pizza is a sample, not the order) ---- */
  function pz(lines) { return { menu: lines }; }
  T('b12-019', ['pizza-toppings'], '1.7', 1, function (r) {
    var b = r.i(10, 18), rt = r.i(1, 3), t = r.i(1, 6), a = b + rt * t, nm = r.name();
    return { v: { b: b, r: rt, t: t }, q: 'A pizza costs ' + M(b) + ', plus ' + M(rt) + ' for each extra topping. ' + nm + ' picks ' + t + ' topping' + (t > 1 ? 's' : '') + '. What is the price?', ov: pz(['Pizza', M(b), 'Toppings', M(rt) + ' each']), a: M(a), why: b + ' + ' + rt + ' · ' + t + ' = ' + M(a) + '.',
      w: [[M((b + rt) * t), 'You paid for the pizza ' + t + ' times. It is one pizza.'], [M(b + t), 'Each topping costs ' + M(rt) + ', not $1.'], [M(rt * t), 'You forgot the pizza itself.'], [M(b + rt), 'That is only one topping.']],
      h: 'Price = base + (topping price)(toppings).', sol: ['Equation: P = ' + b + ' + ' + rt + 't.', 'Plug in t = ' + t + ': ' + b + ' + ' + rt * t + ' = ' + a + '.', 'The price is ' + M(a) + '.'] };
  });
  T('b12-020', ['pizza-toppings'], '1.3', 1, function (r) {
    var b = r.i(10, 18), rt = r.i(2, 3), t = r.i(1, 6), T0 = b + rt * t;
    return { v: { b: b, r: rt, t: t, T: T0 }, q: 'A pizza order is ' + M(T0) + '. The pizza is ' + M(b) + ' and each extra topping is ' + M(rt) + '. How many toppings?', ov: pz(['Pizza', M(b), 'Toppings', M(rt) + ' each', 'Order: ' + M(T0)]), a: t + ' topping' + (t > 1 ? 's' : ''), why: b + ' + ' + rt + 't = ' + T0 + ', so ' + rt + 't = ' + (T0 - b) + ' and t = ' + t + '.',
      w: [[rnd(T0 / rt, 2) + ' toppings', 'Take away the pizza\'s ' + M(b) + ' first.'], [(T0 - b) + ' toppings', 'That is the topping money. Divide by ' + M(rt) + '.'], [rnd((T0 + b) / rt, 2) + ' toppings', 'Subtract the base price, do not add it.'], [(t + 1) + ' toppings', 'Check: ' + b + ' + ' + rt + '(' + (t + 1) + ') = ' + (b + rt * (t + 1)) + '.']],
      h: 'Write ' + b + ' + ' + rt + 't = ' + T0 + '.', sol: ['Equation: ' + b + ' + ' + rt + 't = ' + T0 + '.', 'Subtract ' + b + ': ' + rt + 't = ' + (T0 - b) + '.', 'Divide by ' + rt + ': t = ' + t + '.'] };
  });
  T('b12-021', ['pizza-toppings', 'pizza-toppings-alt'], '2.2', 1, function (r) {
    var b = r.i(10, 18), rt = r.i(2, 3), t = r.i(1, 5), e = r.i(1, rt - 1), B = b + rt * t + e;
    return { v: { b: b, r: rt, B: B }, q: 'You have ' + M(B) + '. A pizza is ' + M(b) + ' plus ' + M(rt) + ' per topping (6 toppings to choose from). What is the most toppings you can afford?', ov: pz(['Pizza', M(b), 'Toppings', M(rt) + ' each']), a: t + ' topping' + (t > 1 ? 's' : ''), why: b + ' + ' + rt + 't ≤ ' + B + ' gives t ≤ ' + rnd((B - b) / rt, 2) + '. Whole toppings: ' + t + '.',
      w: [[(t + 1) + ' toppings', 'You rounded up. That costs ' + M(b + rt * (t + 1)) + '.'], [Math.floor(B / rt) + ' toppings', 'You forgot to pay for the pizza.'], [(B - b) + ' toppings', 'That is the topping money. Divide by ' + M(rt) + '.'], [rnd((B - b) / rt, 2) + ' toppings', 'You cannot buy part of a topping. Round down.']],
      h: 'Write ' + b + ' + ' + rt + 't ≤ ' + B + '.', sol: ['Inequality: ' + b + ' + ' + rt + 't ≤ ' + B + '.', 'Subtract ' + b + ': ' + rt + 't ≤ ' + (B - b) + '.', 'Divide: t ≤ ' + rnd((B - b) / rt, 2) + '. Round down: ' + t + '.'] };
  });
  T('b12-022', ['pizza-toppings', 'pizza-toppings-alt'], '4.2', 1, function (r) {
    var b = r.i(10, 18), rt = r.i(1, 3);
    return { v: { b: b, r: rt }, q: 'A pizza is ' + M(b) + ' plus ' + M(rt) + ' per topping. Write the price P for x toppings.', ov: pz(['Pizza', M(b), 'Toppings', M(rt) + ' each']), a: 'P = ' + lin(rt, b, 'x'), why: 'Slope = ' + rt + ' per topping. y-intercept = ' + b + ' (no toppings).',
      w: [['P = ' + lin(b, rt, 'x'), 'You switched the base price and the topping price.'], ['P = ' + (b + rt) + 'x', 'The pizza is paid for once.'], ['P = ' + lin(rt, -b, 'x'), 'The base price is added.'], ['P = ' + lin(rt, 0, 'x'), 'You forgot the pizza itself.']],
      h: 'Price with 0 toppings = y-intercept. Price per topping = slope.', sol: ['0 toppings: ' + M(b) + ', so b = ' + b + '.', 'Each topping: ' + M(rt) + ', so m = ' + rt + '.', 'P = ' + lin(rt, b, 'x') + '.'] };
  });
  T('b12-023', ['pizza-toppings', 'pizza-toppings-alt'], '5.1', 2, function (r) {
    var b = r.i(8, 14), rt = r.i(2, 4), t = r.i(2, 5), k = r.i(1, rt - 1), c = b + k * t;
    return { v: { b: b, r: rt, k: k, c: c, t: t }, q: 'Shop A: ' + M(b) + ' plus ' + M(rt) + ' a topping. Shop B: ' + M(c) + ' plus ' + M(rt - k) + ' a topping. For how many toppings do they cost the same?', ov: pz(['Shop A', M(b), '+ ' + M(rt) + ' each', 'Shop B', M(c), '+ ' + M(rt - k) + ' each']), a: t + ' toppings', why: b + ' + ' + rt + 't = ' + c + ' + ' + (rt - k) + 't gives ' + k + 't = ' + (c - b) + ', so t = ' + t + '.',
      w: [[rnd((c - b) / rt, 2) + ' toppings', 'Divide by the difference in topping prices, ' + k + '.'], [(c - b) + ' toppings', 'That is the difference in base prices. Divide by ' + k + '.'], [rnd((c - b) / (2 * rt - k), 2) + ' toppings', 'You added the topping prices. Subtract.'], [rnd((b + c) / k, 2) + ' toppings', 'Subtract the base prices: ' + c + ' − ' + b + '.']],
      h: 'Set the two prices equal.', sol: ['Set equal: ' + b + ' + ' + rt + 't = ' + c + ' + ' + (rt - k) + 't.', 'Subtract ' + (rt - k) + 't: ' + b + ' + ' + k + 't = ' + c + '.', 'Subtract ' + b + ': ' + k + 't = ' + (c - b) + '.', 'Divide by ' + k + ': t = ' + t + '. Both cost ' + M(b + rt * t) + ' ✓'] };
  });
  T('b12-024', ['pizza-toppings', 'pizza-toppings-alt'], '8.4', 1, function (r) {
    var rad = r.i(5, 9), A = rad * rad;
    return { v: { A: A }, q: 'A round pizza covers ' + A + 'π square inches. What is its radius?', ov: pz(['Pizza size', A + 'π sq in']), a: rad + ' in', why: 'πr² = ' + A + 'π, so r² = ' + A + ' and r = ' + rad + '.',
      w: [['±' + rad + ' in', 'A radius cannot be negative.'], [A / 2 + ' in', 'Undo squaring with a square root.'], [A + ' in', 'That is r². Take the square root.'], [2 * rad + ' in', 'That is the diameter.']],
      h: 'A = πr². Divide by π, then take the square root.', sol: ['πr² = ' + A + 'π.', 'Divide by π: r² = ' + A + '.', 'Square root: r = ' + rad + ' inches.'] };
  });
  /* ---- phone battery (percentage POINTS, except the exponential one) ---- */
  T('b12-025', ['phone-battery-game', 'phone-battery-game-alt'], '1.7', 1, function (r) {
    var b = r.i(70, 100), rt = r.i(5, 12), t = r.i(1, 5), a = b - rt * t;
    if (t === 1) t = 2, a = b - rt * t;
    return { v: { b: b, r: rt, t: t }, q: 'A phone starts at ' + b + '% and loses ' + rt + ' percentage points each hour. How much battery is left after ' + t + ' hours?', ov: { screen: ['Battery', b + '%', '−' + rt + ' points', 'each hour'], bat: b + '%' }, a: a + '%', why: b + ' − ' + rt + ' · ' + t + ' = ' + b + ' − ' + rt * t + ' = ' + a + '.',
      w: [[(b - rt) + '%', 'That is after 1 hour. Multiply by ' + t + ' hours.'], [rt * t + '%', 'That is how much was USED, not what is left.'], [(b + rt * t) + '%', 'The battery goes down. Subtract.'], [(b - rt * (t + 1)) + '%', 'You counted one hour too many.']],
      h: 'Left = start − (rate)(hours).', sol: ['Equation: B = ' + b + ' − ' + rt + 't.', 'Plug in t = ' + t + ': ' + b + ' − ' + rt * t + ' = ' + a + '.', a + '% is left.'] };
  });
  T('b12-026', ['phone-battery-game', 'phone-battery-game-alt'], '1.3', 1, function (r) {
    var b = r.i(80, 100), rt = r.i(5, 10), t = r.i(2, 6), e = b - rt * t;
    return { v: { b: b, r: rt, t: t, e: e }, q: 'A phone went from ' + b + '% to ' + e + '%, losing ' + rt + ' percentage points an hour. How many hours went by?', ov: { screen: ['Battery', 'Start ' + b + '%', 'Now ' + e + '%', '−' + rt + ' an hour'], bat: e + '%' }, a: t + ' hours', why: b + ' − ' + rt + 't = ' + e + ', so ' + rt + 't = ' + (b - e) + ' and t = ' + t + '.',
      w: [[(b - e) + ' hours', 'That is the points lost. Divide by ' + rt + '.'], [rnd(b / rt, 2) + ' hours', 'That is how long until 0%. Use the drop to ' + e + '%.'], [rnd(e / rt, 2) + ' hours', 'Use the change, ' + b + ' − ' + e + '.'], [(t + 1) + ' hours', 'Check: ' + b + ' − ' + rt + '(' + (t + 1) + ') = ' + (b - rt * (t + 1)) + '.']],
      h: 'Write ' + b + ' − ' + rt + 't = ' + e + '.', sol: ['Equation: ' + b + ' − ' + rt + 't = ' + e + '.', 'Subtract ' + b + ': −' + rt + 't = −' + (b - e) + '.', 'Divide by −' + rt + ': t = ' + t + ' hours.'] };
  });
  T('b12-027', ['phone-battery-game', 'phone-battery-game-alt'], '2.2', 2, function (r) {
    var b = r.i(80, 100), rt = r.i(5, 10), m = r.i(15, 25), a = Math.floor((b - m) / rt);
    if ((b - m) % rt === 0) return null;
    return { v: { b: b, r: rt, m: m }, q: 'Your phone is at ' + b + '% and loses ' + rt + ' points an hour. You want at least ' + m + '% left for the ride home. How many full hours can you use it?', ov: { screen: ['Battery', b + '%', '−' + rt + ' each hour', 'Keep at least', m + '%'], bat: b + '%' }, a: a + ' hours', why: b + ' − ' + rt + 't ≥ ' + m + ' gives t ≤ ' + rnd((b - m) / rt, 2) + '. Full hours: ' + a + '.',
      w: [[(a + 1) + ' hours', 'After ' + (a + 1) + ' hours you would have ' + (b - rt * (a + 1)) + '%, below ' + m + '%.'], [Math.floor(b / rt) + ' hours', 'That runs the battery to 0. Keep ' + m + '%.'], [Math.floor((b + m) / rt) + ' hours', 'Subtract the ' + m + '% you keep.'], [rnd((b - m) / rt, 2) + ' hours', 'The question asks for full hours.']],
      h: 'Write ' + b + ' − ' + rt + 't ≥ ' + m + '. Watch the sign when you divide by a negative.', sol: ['Inequality: ' + b + ' − ' + rt + 't ≥ ' + m + '.', 'Subtract ' + b + ': −' + rt + 't ≥ −' + (b - m) + '.', 'Divide by −' + rt + ' and FLIP the sign: t ≤ ' + rnd((b - m) / rt, 2) + '.', 'Full hours: ' + a + '.'] };
  });
  T('b12-028', ['phone-battery-game', 'phone-battery-game-alt'], '3.5', 1, function (r) {
    var b = r.i(80, 100), rt = r.i(5, 10);
    return { v: { b: b, r: rt }, q: 'Hourly battery readings: ' + b + ', ' + (b - rt) + ', ' + (b - 2 * rt) + ', … Which rule gives the nth reading?', ov: { screen: ['Battery log', 'Hour 1: ' + b + '%', 'Hour 2: ' + (b - rt) + '%', 'Hour 3: ' + (b - 2 * rt) + '%'], bat: (b - 2 * rt) + '%' }, a: 'aₙ = ' + b + ' − ' + rt + '(n − 1)', why: 'a₁ = ' + b + ' and d = −' + rt + '. aₙ = a₁ + (n − 1)d = ' + b + ' − ' + rt + '(n − 1).',
      w: [['aₙ = ' + b + ' − ' + rt + 'n', 'Then the first reading would be ' + (b - rt) + '. Use n − 1.'], ['aₙ = ' + b + ' + ' + rt + '(n − 1)', 'The readings go down, so d is negative.'], ['aₙ = ' + rt + ' − ' + b + '(n − 1)', 'You switched a₁ and d.'], ['aₙ = ' + b + '(n − 1) − ' + rt, 'The common difference multiplies (n − 1), not a₁.']],
      h: 'aₙ = a₁ + (n − 1)d. What is a₁? What is d?', sol: ['First term a₁ = ' + b + '.', 'Common difference d = ' + (b - rt) + ' − ' + b + ' = −' + rt + '.', 'aₙ = ' + b + ' + (n − 1)(−' + rt + ') = ' + b + ' − ' + rt + '(n − 1).'] };
  });
  T('b12-029', ['phone-battery-game', 'phone-battery-game-alt'], '4.1', 1, function (r) {
    var b = r.i(80, 100), rt = r.i(5, 10), t = r.i(2, 5), e = b - rt * t;
    return { v: { b: b, t: t, e: e }, q: 'The phone reads ' + b + '% at hour 0 and ' + e + '% at hour ' + t + '. What is the rate of change?', ov: { screen: ['Battery', 'Hour 0: ' + b + '%', 'Hour ' + t + ': ' + e + '%'], bat: e + '%' }, a: '−' + rt + ' points per hour', why: '(' + e + ' − ' + b + ') ÷ (' + t + ' − 0) = −' + (b - e) + ' ÷ ' + t + ' = −' + rt + '.',
      w: [[rt + ' points per hour', 'The battery goes DOWN, so the rate is negative.'], ['−' + (b - e) + ' points per hour', 'That is the total drop. Divide by ' + t + ' hours.'], [rnd(-t / (b - e), 3) + ' points per hour', 'Rate = change in battery ÷ change in time, not upside down.'], ['−' + rnd(b / t, 2) + ' points per hour', 'Use the change in battery, ' + e + ' − ' + b + '.']],
      h: 'Rate = (change in battery) ÷ (change in hours).', sol: ['Change in battery: ' + e + ' − ' + b + ' = −' + (b - e) + '.', 'Change in time: ' + t + ' − 0 = ' + t + '.', 'Rate: −' + (b - e) + ' ÷ ' + t + ' = −' + rt + ' points per hour.'] };
  });
  T('b12-030', ['phone-battery-game', 'phone-battery-game-alt'], '6.5', 2, function (r) {
    var b = r.i(80, 100), rt = r.i(10, 25), t = r.i(2, 5), a = rnd(b * Math.pow(1 - rt / 100, t), 1);
    return { v: { b: b, r: rt, t: t }, q: 'In a simple model, a phone loses ' + rt + '% of its remaining charge each hour. It starts at ' + b + '%. What is the charge after ' + t + ' hours? Round to one decimal.', ov: { screen: ['Battery', b + '%', 'Loses ' + rt + '%', 'of what is left', 'each hour'], bat: b + '%' }, a: a + '%', why: b + '(1 − ' + rnd(rt / 100, 2) + ')^' + t + ' = ' + b + '(' + rnd(1 - rt / 100, 2) + ')^' + t + ' ≈ ' + a + '.',
      w: [[(b - rt * t) + '%', 'That takes away ' + rt + ' POINTS each hour. Losing ' + rt + '% of what is left is decay: multiply by ' + rnd(1 - rt / 100, 2) + ' each hour.'], [rnd(b * Math.pow(1 + rt / 100, t), 1) + '%', 'Growth uses 1 + r. A battery losing charge uses 1 − r.'], [rnd(b * (1 - rt / 100) * t, 1) + '%', 'The exponent is t: multiply by ' + rnd(1 - rt / 100, 2) + ' again for EACH hour.'], [rnd(b * Math.pow(rt / 100, t), 1) + '%', 'Use what is LEFT each hour: 1 − ' + rnd(rt / 100, 2) + ' = ' + rnd(1 - rt / 100, 2) + '.']],
      h: 'Decay: y = a(1 − r)^t with r as a decimal.', sol: ['Decay model: y = ' + b + '(1 − ' + rnd(rt / 100, 2) + ')^t.', 'Each hour keeps ' + rnd(1 - rt / 100, 2) + ' of the charge.', 'y = ' + b + '(' + rnd(1 - rt / 100, 2) + ')^' + t + ' ≈ ' + a + '%.'] };
  });
  /* ---- field trip fundraiser ---- */
  function ft(l, rr, bot) { return { title: 'Field Trip Fund', left: l, right: rr, bottom: bot }; }
  T('b12-031', ['field-trip-fundraiser'], '1.7', 1, function (r) {
    var s = r.i(50, 150), rt = r.i(2, 5), n = r.i(20, 80), G = s + rt * n;
    return { v: { s: s, r: rt, n: n, G: G }, q: 'The class has ' + M(s) + ' and earns ' + M(rt) + ' for each raffle ticket. How many tickets must they sell to reach exactly ' + M(G) + '?', ov: ft(['Raised so far', M(s)], ['Each ticket', M(rt)], ['Goal: ' + M(G)]), a: n + ' tickets', why: s + ' + ' + rt + 'x = ' + G + ', so ' + rt + 'x = ' + (G - s) + ' and x = ' + n + '.',
      w: [[rnd(G / rt, 2) + ' tickets', 'Subtract what they already have first.'], [(G - s) + ' tickets', 'That is the money still needed. Divide by ' + M(rt) + '.'], [rnd((G + s) / rt, 2) + ' tickets', 'Subtract the ' + M(s) + ', do not add it.'], [(n + 5) + ' tickets', 'Check: ' + s + ' + ' + rt + '(' + (n + 5) + ') = ' + (s + rt * (n + 5)) + '.']],
      h: 'Write ' + s + ' + ' + rt + 'x = ' + G + '.', sol: ['Equation: ' + s + ' + ' + rt + 'x = ' + G + '.', 'Subtract ' + s + ': ' + rt + 'x = ' + (G - s) + '.', 'Divide by ' + rt + ': x = ' + n + ' tickets.'] };
  });
  T('b12-032', ['field-trip-fundraiser'], '2.6', 2, function (r) {
    var s = r.i(50, 150), rt = r.i(2, 5), n = r.i(20, 80), e = r.i(1, rt - 1), G = s + rt * n + e, a = Math.ceil((G - s) / rt);
    return { v: { s: s, r: rt, G: G }, q: 'The class has ' + M(s) + ' and earns ' + M(rt) + ' a ticket. What is the fewest tickets that gets them to at least ' + M(G) + '?', ov: ft(['Raised so far', M(s)], ['Each ticket', M(rt)], ['Goal: ' + M(G)]), a: a + ' tickets', why: s + ' + ' + rt + 'x ≥ ' + G + ' gives x ≥ ' + rnd((G - s) / rt, 2) + '. Round UP: ' + a + '.',
      w: [[(a - 1) + ' tickets', 'That reaches only ' + M(s + rt * (a - 1)) + ', short of the goal.'], [Math.ceil(G / rt) + ' tickets', 'Subtract the ' + M(s) + ' they already have.'], [rnd((G - s) / rt, 2) + ' tickets', 'Tickets are whole. Round up.'], [(G - s) + ' tickets', 'Divide the money needed by ' + M(rt) + '.']],
      h: 'Write ' + s + ' + ' + rt + 'x ≥ ' + G + '. Round so you reach the goal.', sol: ['Inequality: ' + s + ' + ' + rt + 'x ≥ ' + G + '.', 'Subtract ' + s + ': ' + rt + 'x ≥ ' + (G - s) + '.', 'Divide: x ≥ ' + rnd((G - s) / rt, 2) + '.', 'Round up to reach the goal: ' + a + ' tickets.'] };
  });
  T('b12-033', ['field-trip-fundraiser'], '4.2', 1, function (r) {
    var s = r.i(50, 150), rt = r.i(2, 5);
    return { v: { s: s, r: rt }, q: 'The fund starts at ' + M(s) + ' and grows ' + M(rt) + ' for each ticket sold. Write the total y after x tickets.', ov: ft(['Raised so far', M(s)], ['Each ticket', M(rt)], ['Total = ?']), a: 'y = ' + rt + 'x + ' + s, why: 'Slope = ' + rt + ' per ticket. y-intercept = ' + s + ' (before selling any).',
      w: [['y = ' + s + 'x + ' + rt, 'You switched the start and the rate.'], ['y = ' + (s + rt) + 'x', 'The starting money is there once.'], ['y = ' + rt + 'x − ' + s, 'They already HAVE ' + M(s) + ': add it.'], ['y = ' + rt + 'x', 'You forgot the money they already have.']],
      h: 'Start = y-intercept. Per ticket = slope.', sol: ['Start: ' + M(s) + ', so b = ' + s + '.', 'Each ticket: ' + M(rt) + ', so m = ' + rt + '.', 'y = ' + rt + 'x + ' + s + '.'] };
  });
  T('b12-034', ['field-trip-fundraiser'], '4.4', 1, function (r) {
    var a = r.i(2, 4), b = r.i(5, 8), G = a * r.i(10, 20) + b * r.i(10, 20);
    return { v: { a: a, b: b, G: G }, q: 'Student tickets earn ' + M(a) + ' and adult tickets earn ' + M(b) + '. The goal is ' + M(G) + '. Let x = student tickets and y = adult tickets. Which standard-form equation fits?', ov: ft(['Student ticket', M(a)], ['Adult ticket', M(b)], ['Goal: ' + M(G)]), a: a + 'x + ' + b + 'y = ' + G, why: 'Student money ' + a + 'x plus adult money ' + b + 'y equals the goal. Standard form: Ax + By = C.',
      w: [[b + 'x + ' + a + 'y = ' + G, 'x counts student tickets, so x goes with ' + M(a) + '.'], ['x + y = ' + G, 'That counts tickets, not dollars.'], [(a + b) + 'xy = ' + G, 'Each ticket type has its own term: ' + a + 'x + ' + b + 'y.'], [a + 'x − ' + b + 'y = ' + G, 'Both kinds of tickets ADD money.']],
      h: 'Money from each kind = (price)(count). Add them.', sol: ['Student money: ' + a + 'x. Adult money: ' + b + 'y.', 'Total = goal: ' + a + 'x + ' + b + 'y = ' + G + '.'] };
  });
  T('b12-035', ['field-trip-fundraiser'], '5.2', 2, function (r) {
    var a = r.i(2, 4), b = r.i(5, 8), n = r.i(10, 20), m = r.i(10, 20), T0 = n + m, G = a * n + b * m;
    if (n === m) return null;
    return { v: { a: a, b: b, n: n, m: m }, q: 'The class sold ' + T0 + ' tickets and raised ' + M(G) + '. Student tickets are ' + M(a) + ' and adult tickets are ' + M(b) + '. How many of each did they sell?', ov: ft(['Student ticket', M(a)], ['Adult ticket', M(b)], [T0 + ' tickets sold · ' + M(G)]), a: n + ' student, ' + m + ' adult', why: 'x + y = ' + T0 + ' and ' + a + 'x + ' + b + 'y = ' + G + '. Substitute x = ' + T0 + ' − y: y = ' + m + ', so x = ' + n + '.',
      w: [[m + ' student, ' + n + ' adult', 'You switched them. Check: ' + a + '(' + m + ') + ' + b + '(' + n + ') = ' + (a * m + b * n) + ', not ' + G + '.'], [(n + 1) + ' student, ' + (m - 1) + ' adult', 'That is ' + T0 + ' tickets, but it raises ' + M(a * (n + 1) + b * (m - 1)) + '.'], [(n - 1) + ' student, ' + (m + 1) + ' adult', 'That is ' + T0 + ' tickets, but it raises ' + M(a * (n - 1) + b * (m + 1)) + '.'], [T0 % 2 ? (n + 2) + ' student, ' + (m - 2) + ' adult' : T0 / 2 + ' student, ' + T0 / 2 + ' adult', T0 % 2 ? 'That raises ' + M(a * (n + 2) + b * (m - 2)) + ', not ' + M(G) + '.' : 'Half and half raises ' + M((a + b) * T0 / 2) + ', not ' + M(G) + '.']],
      h: 'Write x + y = ' + T0 + ' and ' + a + 'x + ' + b + 'y = ' + G + '. Solve the first for x and substitute.', sol: ['System: x + y = ' + T0 + ' and ' + a + 'x + ' + b + 'y = ' + G + '.', 'Solve for x: x = ' + T0 + ' − y.', 'Substitute: ' + a + '(' + T0 + ' − y) + ' + b + 'y = ' + G + ', so ' + a * T0 + ' + ' + (b - a) + 'y = ' + G + '.', 'Solve: ' + (b - a) + 'y = ' + (G - a * T0) + ', so y = ' + m + '.', 'Then x = ' + T0 + ' − ' + m + ' = ' + n + '. ' + n + ' student, ' + m + ' adult tickets.'] };
  });
  T('b12-036', ['field-trip-fundraiser'], '5.6', 2, function (r) {
    var a = r.i(2, 4), b = r.i(5, 8), N0 = r.i(30, 60), G = a * N0;
    return { v: { a: a, b: b, N: N0, G: G }, q: 'The class can print at most ' + N0 + ' tickets and needs at least ' + M(G) + '. Student tickets earn ' + M(a) + ', adult tickets ' + M(b) + '. With x student and y adult tickets, which system fits?', ov: ft(['Student ticket', M(a)], ['Adult ticket', M(b)], ['At most ' + N0 + ' tickets · Goal ' + M(G)]), a: 'x + y ≤ ' + N0 + ' and ' + a + 'x + ' + b + 'y ≥ ' + G, why: '"At most ' + N0 + ' tickets" limits the count: x + y ≤ ' + N0 + '. "At least ' + M(G) + '" limits the money: ' + a + 'x + ' + b + 'y ≥ ' + G + '. Also x ≥ 0 and y ≥ 0.',
      w: [['x + y ≥ ' + N0 + ' and ' + a + 'x + ' + b + 'y ≤ ' + G, 'You flipped both signs. "At most" is ≤ and "at least" is ≥.'], ['x + y ≤ ' + N0 + ' and ' + a + 'x + ' + b + 'y ≤ ' + G, 'They need AT LEAST the goal: ≥.'], [a + 'x + ' + b + 'y ≤ ' + N0 + ' and x + y ≥ ' + G, 'You switched which limit is about tickets and which is about money.'], ['x + y ≤ ' + N0 + ' and ' + b + 'x + ' + a + 'y ≥ ' + G, 'x counts student tickets, so x goes with ' + M(a) + '.']],
      h: 'One inequality counts tickets; the other counts money.', sol: ['Tickets: x + y ≤ ' + N0 + '.', 'Money: ' + a + 'x + ' + b + 'y ≥ ' + G + '.', 'Counts are not negative: x ≥ 0, y ≥ 0.'] };
  });

  /* ---- grass circle (alternate track picture: the lines are the grass edge) ---- */
  T('b12s-001', ['circular-track-alt'], '1.6', 1, function (r) {
    var d = 2 * r.i(20, 60), rad = d / 2;
    return { v: { d: d }, q: 'The grass circle inside the track is ' + d + ' m across (its diameter). How far is it around the edge of the grass? Leave π in your answer.', note: 'Not to scale.', ov: { du: 'd = ' + d + ' m', ru: 'r' }, a: d + 'π m', why: 'C = πd = ' + d + 'π. (Or r = ' + rad + ' and C = 2π(' + rad + ') = ' + d + 'π.)',
      w: [[2 * d + 'π m', 'C = πd. You used 2πd: the 2 goes with the radius, not the diameter.'], [rad * rad + 'π m', 'πr² is the area of the grass, not the distance around.'], [rad + 'π m', 'That is half the way around: πr. Use πd or 2πr.'], [d + ' m', 'You left out π.']],
      h: 'C = πd, or C = 2πr with r = d ÷ 2.', sol: ['The diameter is ' + d + ' m, so the radius is ' + rad + ' m.', 'C = πd = π(' + d + ') = ' + d + 'π m.'] };
  });
  /* ---- pizza with exactly 4 toppings (alternate picture) ---- */
  T('b12s-002', ['pizza-toppings-alt'], '1.1', 1, function (r) {
    var b = r.i(10, 18), rt = r.i(1, 3), n = r.i(2, 4), a = n * (b + 4 * rt);
    return { v: { b: b, r: rt, n: n }, q: 'The pizza in the picture has 4 toppings. A pizza is ' + M(b) + ' plus ' + M(rt) + ' per topping. What do ' + n + ' pizzas just like it cost?', ov: { menu: ['Pizza', M(b), 'Toppings', M(rt) + ' each'] }, a: M(a), why: 'One pizza: ' + b + ' + 4 · ' + rt + ' = ' + (b + 4 * rt) + '. ' + n + ' pizzas: ' + n + '(' + (b + 4 * rt) + ') = ' + M(a) + '.',
      w: [[M(n * b + 4 * rt), 'You paid for the toppings on only one pizza. Use ' + n + '(' + b + ' + 4 · ' + rt + ').'], [M(b + 4 * rt), 'That is one pizza.'], [M(n * (b + rt)), 'Count the toppings in the picture: there are 4.'], [M((n * b + 4) * rt), 'Do the parentheses first: one pizza costs ' + b + ' + 4 · ' + rt + '.']],
      h: 'Count the toppings in the picture. Find one pizza, then multiply.', sol: ['Count the toppings: 4.', 'One pizza: ' + b + ' + 4 · ' + rt + ' = ' + b + ' + ' + 4 * rt + ' = ' + (b + 4 * rt) + '.', n + ' pizzas: ' + n + ' · ' + (b + 4 * rt) + ' = ' + M(a) + '.'] };
  });

  /* ================= BANK 03 (batch 13): elevator ================= */
  function elv(C, card) { return { cap: C.toLocaleString('en-US') + ' lb', per: '—', card: card }; }
  T('b13-001', ['elevator-capacity'], '2.1', 1, function (r) {
    var C = r.p([2000, 2500, 3000, 3500]), Cs = C.toLocaleString('en-US');
    return { v: { C: C }, q: 'The certificate says the elevator can carry at most ' + Cs + ' lb. Which inequality shows the total load w it can safely carry?', ov: elv(C, ['Load: w lb']), f: { alt: 'A number line from 0 to ' + Cs + ' with closed dots at both ends and the part between shaded.', nl: [0, C, C / 5], iv: [{ lo: 0, hi: C, lc: true, hc: true, c: 'a' }] },
      a: '0 ≤ w ≤ ' + Cs, why: '"At most" means w ≤ ' + Cs + '. A weight cannot be negative, so w ≥ 0 too. Both ends are allowed: closed dots.',
      w: [['w ≥ ' + Cs, '"At most" means no more than: ≤, not ≥.'], ['0 &lt; w &lt; ' + Cs, 'Exactly ' + Cs + ' lb is allowed, so use ≤.'], ['w ≤ 0 or w ≥ ' + Cs, 'That is outside the safe range.'], ['w = ' + Cs, 'Any load up to ' + Cs + ' lb is safe, not just exactly ' + Cs + '.']],
      h: '"At most" is ≤. Can a load be negative?', sol: ['"At most ' + Cs + ' lb" means w ≤ ' + Cs + '.', 'A load cannot be negative: w ≥ 0.', 'Together: 0 ≤ w ≤ ' + Cs + '. On a number line: closed dots at 0 and ' + Cs + ', shaded between.'] };
  });
  T('b13-002', ['elevator-capacity'], '2.2', 1, function (r) {
    var C = r.p([2000, 2500, 3000]), a = r.i(150, 450), m = r.i(40, 80), k = Math.floor((C - a) / m), Cs = C.toLocaleString('en-US');
    if ((C - a) % m === 0) return null;
    return { v: { C: C, a: a, m: m }, q: 'A cart weighs ' + a + ' lb, and each box on it weighs ' + m + ' lb. The elevator limit is ' + Cs + ' lb. What is the most boxes the cart can carry in one trip?', ov: elv(C, ['Cart: ' + a + ' lb', 'Each box: ' + m + ' lb']),
      a: k + ' boxes', why: a + ' + ' + m + 'x ≤ ' + C + ' gives x ≤ ' + rnd((C - a) / m, 2) + '. Whole boxes only: ' + k + '.',
      w: [[(k + 1) + ' boxes', 'You rounded up. That load is ' + (a + m * (k + 1)) + ' lb, over the limit.'], [Math.floor(C / m) + ' boxes', 'You forgot the cart\'s ' + a + ' lb.'], [Math.floor((C + a) / m) + ' boxes', 'Subtract the cart\'s weight, do not add it.'], [(C - a) + ' boxes', 'That is the weight left for boxes. Divide by ' + m + '.']],
      h: 'Write ' + a + ' + ' + m + 'x ≤ ' + C + '.', sol: ['Inequality: ' + a + ' + ' + m + 'x ≤ ' + C + '.', 'Subtract ' + a + ': ' + m + 'x ≤ ' + (C - a) + '.', 'Divide by ' + m + ': x ≤ ' + rnd((C - a) / m, 2) + '.', 'Round down to whole boxes: ' + k + '.'] };
  });
  T('b13-003', ['elevator-capacity'], '2.3', 2, function (r) {
    var C = r.p([2000, 2500, 3000]), a = r.i(150, 450), m = r.i(40, 80), n = r.i(2, 8), k = Math.floor((C - a) / m) - n, Cs = C.toLocaleString('en-US');
    if ((C - a) % m === 0 || k < 1) return null;
    return { v: { C: C, a: a, m: m, n: n }, q: 'A ' + a + '-lb cart already holds ' + n + ' boxes of ' + m + ' lb each. The elevator limit is ' + Cs + ' lb. How many MORE boxes can go on?', ov: elv(C, ['Cart: ' + a + ' lb', n + ' boxes · ' + m + ' lb each']),
      a: k + ' more boxes', why: a + ' + ' + m + '(' + n + ' + x) ≤ ' + C + ' gives x ≤ ' + rnd((C - a) / m - n, 2) + '. Whole boxes: ' + k + '.',
      w: [[(k + n) + ' more boxes', 'That is the TOTAL boxes. ' + n + ' are already on.'], [(k + 1) + ' more boxes', 'You rounded up. That would be ' + (a + m * (n + k + 1)) + ' lb.'], [Math.floor((C - n * m) / m) + ' more boxes', 'You forgot the cart\'s weight.'], [(C - a - n * m) + ' more boxes', 'That is the weight left. Divide by ' + m + '.']],
      h: 'Find the weight already on: cart + ' + n + ' boxes. Then see how many more ' + m + '-lb boxes fit.', sol: ['Weight on now: ' + a + ' + ' + n + ' · ' + m + ' = ' + (a + n * m) + ' lb.', 'Inequality: ' + (a + n * m) + ' + ' + m + 'x ≤ ' + C + '.', 'Subtract: ' + m + 'x ≤ ' + (C - a - n * m) + '.', 'Divide: x ≤ ' + rnd((C - a - n * m) / m, 2) + '. Whole boxes: ' + k + '.'] };
  });
  T('b13-004', ['elevator-capacity'], '2.6', 2, function (r) {
    var C = r.p([2000, 2500, 3000]), a = r.i(100, 300), m = r.i(50, 100), N0 = r.i(60, 120), per = Math.floor((C - a) / m), trips = Math.ceil(N0 / per), Cs = C.toLocaleString('en-US');
    if (N0 % per === 0 || trips < 2) return null;
    return { v: { C: C, a: a, m: m, N: N0 }, q: 'The custodian must move ' + N0 + ' boxes of ' + m + ' lb each on a ' + a + '-lb cart. The elevator limit is ' + Cs + ' lb. What is the fewest trips?', ov: elv(C, ['Cart: ' + a + ' lb', N0 + ' boxes · ' + m + ' lb each']),
      a: trips + ' trips', why: 'Per trip: ' + a + ' + ' + m + 'x ≤ ' + C + ' gives ' + per + ' boxes. ' + N0 + ' ÷ ' + per + ' ≈ ' + rnd(N0 / per, 2) + ', so round up to ' + trips + ' trips.',
      w: [[(trips - 1) + ' trips', 'You rounded down. ' + (trips - 1) + ' trips move only ' + (per * (trips - 1)) + ' boxes.'], [Math.ceil(N0 * m / C) + ' trips', 'You forgot that the cart rides along every trip.'], [rnd(N0 / per, 2) + ' trips', 'Trips are whole: round up.'], [per + ' trips', 'That is the boxes per trip. Divide ' + N0 + ' by it.']],
      h: 'First find how many boxes fit in one trip. Then how many trips for all ' + N0 + '?', sol: ['One trip: ' + a + ' + ' + m + 'x ≤ ' + C + ', so x ≤ ' + rnd((C - a) / m, 2) + ': ' + per + ' boxes.', 'Trips: ' + N0 + ' ÷ ' + per + ' ≈ ' + rnd(N0 / per, 2) + '.', 'A part trip is still a trip: round up to ' + trips + '.'] };
  });
  T('b13-005', ['elevator-capacity'], '5.6', 2, function (r) {
    var C = r.p([2000, 2500, 3000]), a = r.i(100, 300), m = r.i(30, 50), n = r.i(60, 90), S = r.i(10, 20), Cs = C.toLocaleString('en-US');
    return { v: { C: C, a: a, m: m, n: n, S: S }, q: 'A ' + a + '-lb cart holds at most ' + S + ' boxes. Small boxes weigh ' + m + ' lb and large boxes ' + n + ' lb. The elevator limit is ' + Cs + ' lb. With x small and y large boxes, which system fits?', ov: elv(C, ['Cart: ' + a + ' lb, holds ' + S, 'Small ' + m + ' lb · Large ' + n + ' lb']),
      a: a + ' + ' + m + 'x + ' + n + 'y ≤ ' + C + ' and x + y ≤ ' + S, why: 'Weight: cart + small + large ≤ ' + C + '. Count: x + y ≤ ' + S + '. Also x ≥ 0 and y ≥ 0, whole numbers.',
      w: [[m + 'x + ' + n + 'y ≤ ' + C + ' and x + y ≤ ' + S, 'The cart rides too: add its ' + a + ' lb.'], [a + ' + ' + m + 'x + ' + n + 'y ≥ ' + C + ' and x + y ≥ ' + S, 'Both are limits ("at most"): ≤.'], [a + ' + ' + n + 'x + ' + m + 'y ≤ ' + C + ' and x + y ≤ ' + S, 'x counts SMALL boxes, so x goes with ' + m + ' lb.'], [a + ' + ' + m + 'x + ' + n + 'y ≤ ' + C + ' and x + y ≤ ' + C, 'The cart holds ' + S + ' boxes; ' + C + ' is a weight.']],
      h: 'One inequality for weight, one for the number of boxes.', sol: ['Weight: ' + a + ' + ' + m + 'x + ' + n + 'y ≤ ' + C + '.', 'Count: x + y ≤ ' + S + '.', 'Counts cannot be negative: x ≥ 0, y ≥ 0.'] };
  });

  /* ================= BANK (batch 14): food truck, greenhouse, fair, drone ================= */
  function yn(d) { return d >= 0 ? 'Yes, with ' + M(d) + ' left' : 'No, ' + M(-d) + ' short'; }
  function cn(m, v) { return (m === 1 ? '' : m) + v; }
  T('b14-001', ['food-truck'], '2.1', 1, function (r) {
    var g = r.i(100, 250);
    return { v: { g: g }, q: 'The food truck wants to sell more than ' + g + ' tacos today. Which inequality shows the number of tacos n it needs to sell?', ov: { aframe: ['Goal', 'more than', g + ' tacos'] },
      a: 'n &gt; ' + g, why: '"More than ' + g + '" does not include ' + g + ' itself, so use &gt; (an open dot on a number line).',
      w: [['n ≥ ' + g, '≥ would count exactly ' + g + ' as meeting the goal. "More than" means ' + g + ' is not enough.'], ['n &lt; ' + g, 'That is fewer than ' + g + ' tacos.'], ['n ≤ ' + g, 'That means at most ' + g + '.']],
      h: '"More than" is strict: is exactly ' + g + ' enough?', sol: ['"More than ' + g + '" means n &gt; ' + g + '.', 'Exactly ' + g + ' tacos does not meet the goal, so the dot at ' + g + ' is open.'] };
  });
  T('b14-002', ['food-truck'], '2.2', 1, function (r) {
    var p = r.i(3, 7), g = r.i(100, 500), n = Math.ceil(g / p); if (g % p === 0) return null;
    return { v: { p: p, g: g }, q: 'Tacos are ' + M(p) + ' each. The truck wants at least ' + M(g) + ' in sales today. What is the fewest tacos it must sell?', ov: { menu: ['Tacos', M(p) + ' each'], aframe: ['Goal', M(g)] },
      a: n + ' tacos', why: p + 'n ≥ ' + g + ' gives n ≥ ' + rnd(g / p, 2) + '. ' + (n - 1) + ' tacos would bring only ' + M(p * (n - 1)) + ', so round UP to ' + n + '.',
      w: [[(n - 1) + ' tacos', 'You rounded down. ' + (n - 1) + ' tacos bring ' + M(p * (n - 1)) + ', short of ' + M(g) + '.'], [(g - p) + ' tacos', 'Divide by the price; do not subtract it.'], [(g * p) + ' tacos', 'Divide ' + g + ' by ' + p + '; do not multiply.']],
      h: 'Write ' + p + 'n ≥ ' + g + '. A part of a taco cannot be sold.', sol: ['Inequality: ' + p + 'n ≥ ' + g + '.', 'Divide by ' + p + ': n ≥ ' + rnd(g / p, 2) + '.', 'Round UP to reach the goal: ' + n + ' tacos.'] };
  });
  T('b14-003', ['food-truck'], '2.3', 2, function (r) {
    var p = r.i(5, 9), c = r.i(2, 4), f = r.i(50, 150), g = r.i(60, 250), m = p - c, n = Math.ceil((g + f) / m); if ((g + f) % m === 0) return null;
    return { v: { p: p, c: c, f: f, g: g }, q: 'Tacos sell for ' + M(p) + ' and cost ' + M(c) + ' each to make. The truck also pays ' + M(f) + ' a day to park. How many tacos must it sell to make at least ' + M(g) + ' profit?', ov: { menu: ['Tacos', M(p) + ' each'], aframe: ['Profit goal', M(g)] },
      a: n + ' tacos', why: 'Each taco earns ' + p + ' − ' + c + ' = ' + M(m) + '. ' + m + 'n − ' + f + ' ≥ ' + g + ' gives n ≥ ' + rnd((g + f) / m, 2) + ', so ' + n + '.',
      w: [[Math.ceil(g / m) + ' tacos', 'You forgot the ' + M(f) + ' parking cost.'], [Math.max(1, Math.ceil((g - f) / m)) + ' tacos', 'Add the parking cost to the goal; do not subtract it.'], [Math.ceil((g + f) / p) + ' tacos', 'Each taco costs ' + M(c) + ' to make, so it earns only ' + M(m) + '.'], [(n - 1) + ' tacos', 'You rounded down; that is short of the goal.']],
      h: 'Profit = (price − cost) × tacos − parking.', sol: ['Profit per taco: ' + p + ' − ' + c + ' = ' + m + '.', 'Inequality: ' + m + 'n − ' + f + ' ≥ ' + g + '.', 'Add ' + f + ': ' + m + 'n ≥ ' + (g + f) + '.', 'Divide by ' + m + ': n ≥ ' + rnd((g + f) / m, 2) + '. Round up: ' + n + ' tacos.'] };
  });
  T('b14-004', ['food-truck'], '2.6', 1, function (r) {
    var s = r.i(70, 150), g = r.i(s + 2, 250);
    return { v: { s: s, g: g }, q: 'The truck has sold ' + s + ' tacos. It wants to sell more than ' + g + ' today. What is the fewest MORE tacos it must sell?', ov: { aframe: ['Sold', s], menu: ['Goal', 'more than', g + ' tacos'] },
      a: (g - s + 1) + ' tacos', why: s + ' + n &gt; ' + g + ' gives n &gt; ' + (g - s) + '. The next whole number is ' + (g - s + 1) + '.',
      w: [[(g - s) + ' tacos', 'That makes exactly ' + g + ', and the goal is MORE than ' + g + '.'], [(g + 1) + ' tacos', 'The truck already sold ' + s + '. Subtract them.'], [(g - s - 1) + ' tacos', 'That leaves the truck short of ' + g + '.']],
      h: 'Write ' + s + ' + n &gt; ' + g + '.', sol: ['Inequality: ' + s + ' + n &gt; ' + g + '.', 'Subtract ' + s + ': n &gt; ' + (g - s) + '.', 'The smallest whole number more than ' + (g - s) + ' is ' + (g - s + 1) + '.'] };
  });
  T('b14-005', ['food-truck'], '4.6', 2, function (r) {
    var p = r.i(4, 8), c = r.i(1, 3), f = r.i(30, 100), m = p - c;
    return { v: { p: p, c: c, f: f }, q: 'Tacos sell for ' + M(p) + ' each and cost ' + M(c) + ' each to make. Parking costs ' + M(f) + ' a day. Which function gives the day\'s profit P for n tacos?', ov: { menu: ['Tacos', M(p) + ' each'], aframe: ['Parking', M(f) + ' a day'] },
      a: 'P(n) = ' + cn(m, 'n') + ' − ' + f, why: 'Each taco earns ' + p + ' − ' + c + ' = ' + m + '. Subtract the ' + M(f) + ' parking once: P(n) = ' + cn(m, 'n') + ' − ' + f + '.',
      w: [['P(n) = ' + cn(p, 'n') + ' − ' + f, 'You left out the ' + M(c) + ' cost of making each taco.'], ['P(n) = ' + cn(m, 'n') + ' + ' + f, 'Parking is a cost: subtract it.'], ['P(n) = ' + cn(p + c, 'n') + ' − ' + f, 'Subtract the cost per taco; do not add it.'], ['P(n) = ' + f + 'n − ' + m, 'The ' + M(f) + ' is paid once, not per taco.']],
      h: 'Profit per taco times n, minus the fixed cost.', sol: ['Profit per taco: ' + p + ' − ' + c + ' = ' + m + '.', 'For n tacos: ' + cn(m, 'n') + '.', 'Subtract parking once: P(n) = ' + cn(m, 'n') + ' − ' + f + '.'] };
  });
  T('b14-006', ['food-truck'], '5.6', 1, function (r) {
    var a = r.i(3, 5), b = r.i(6, 9), B = r.i(20, 50);
    return { v: { a: a, b: b, B: B }, q: 'Tacos are ' + M(a) + ' and burritos are ' + M(b) + '. You have at most ' + M(B) + '. Which inequality fits x tacos and y burritos?', ov: { menu: ['Tacos ' + M(a), 'Burritos ' + M(b)], aframe: ['Budget', M(B)] },
      a: a + 'x + ' + b + 'y ≤ ' + B, why: 'Cost of tacos + cost of burritos must be at most ' + M(B) + ': ' + a + 'x + ' + b + 'y ≤ ' + B + '. (x and y are whole numbers, 0 or more.)',
      w: [[a + 'x + ' + b + 'y ≥ ' + B, '"At most" means ≤.'], [b + 'x + ' + a + 'y ≤ ' + B, 'x counts tacos, so x goes with ' + M(a) + '.'], ['x + y ≤ ' + B, 'That counts items, not dollars.'], [a + 'x + ' + b + 'y &lt; ' + B, 'Spending exactly ' + M(B) + ' is allowed: ≤.']],
      h: 'Price × number for each, added, compared to the budget.', sol: ['Tacos cost ' + a + 'x. Burritos cost ' + b + 'y.', 'At most ' + M(B) + ': ' + a + 'x + ' + b + 'y ≤ ' + B + '.'] };
  });
  T('b14-007', ['tomato-plant'], '2.4', 1, function (r) {
    var L = r.i(60, 68), H = r.i(78, 88);
    return { v: { L: L, H: H }, q: 'For this greenhouse, the target temperature is ' + L + '°F to ' + H + '°F, including both ends. Which inequality shows the target range for T?', ov: { tag: ['Target', L + '–' + H + '°F'] },
      a: L + ' ≤ T ≤ ' + H, why: 'Between two numbers, including both ends, is an AND inequality: ' + L + ' ≤ T ≤ ' + H + '.',
      w: [[L + ' &lt; T &lt; ' + H, 'Both ends are included, so use ≤.'], ['T ≤ ' + L + ' or T ≥ ' + H, 'That is OUTSIDE the target range.'], ['T &lt; ' + L + ' or T &gt; ' + H, 'That is the "too cold or too hot" range.']],
      h: 'Is it between two numbers (AND) or outside them (OR)?', sol: ['The temperature must be at least ' + L + ': T ≥ ' + L + '.', 'And at most ' + H + ': T ≤ ' + H + '.', 'Together: ' + L + ' ≤ T ≤ ' + H + '.'] };
  });
  T('b14-008', ['tomato-plant'], '2.4', 2, function (r) {
    var L = r.i(60, 68), H = r.i(78, 88);
    return { v: { L: L, H: H }, q: 'The target is ' + L + '°F to ' + H + '°F, including both ends. An alarm beeps when the temperature is outside the target. When does it beep?', ov: { tag: ['Target', L + '–' + H + '°F'] },
      a: 'T &lt; ' + L + ' or T &gt; ' + H, why: 'Outside the range means too cold OR too hot. ' + L + ' and ' + H + ' are in the target, so they do not beep: use &lt; and &gt;.',
      w: [['T ≤ ' + L + ' or T ≥ ' + H, 'Exactly ' + L + '°F is on target, so it should not beep.'], [L + ' ≤ T ≤ ' + H, 'That is when it is on target.'], ['T &lt; ' + L + ' and T &gt; ' + H, 'No temperature is below ' + L + ' AND above ' + H + ' at once. Use OR.']],
      h: 'Too cold OR too hot. Are the ends on target?', sol: ['Too cold: T &lt; ' + L + '.', 'Too hot: T &gt; ' + H + '.', 'Either one: T &lt; ' + L + ' or T &gt; ' + H + '.'] };
  });
  T('b14-009', ['tomato-plant'], '2.4', 1, function (r) {
    var L = r.i(60, 68), H = r.i(78, 88), z = r.i(1, 20), t = z <= 3 ? L : z <= 6 ? H : z <= 9 ? r.i(55, L - 1) : z <= 12 ? r.i(H + 1, 95) : r.i(L + 1, H - 1);
    var A = t < L ? 'No, it is too cold' : t > H ? 'No, it is too hot' : 'Yes, it is on target';
    return { v: { L: L, H: H, T: t }, q: 'The target is ' + L + '°F to ' + H + '°F, including both ends. The thermometer reads ' + t + '°F. Is the greenhouse on target?', ov: { tag: ['Target', L + '–' + H + '°F'], disp: t + '°F' },
      a: A, why: t + (t < L ? ' is less than ' + L + ': too cold.' : t > H ? ' is more than ' + H + ': too hot.' : ' is between ' + L + ' and ' + H + (t === L || t === H ? ', and the ends count' : '') + ': on target.'),
      w: [['Yes, it is on target', 'Check: is ' + L + ' ≤ ' + t + ' ≤ ' + H + '?'], ['No, it is too cold', 'Compare ' + t + ' with ' + L + '.'], ['No, it is too hot', 'Compare ' + t + ' with ' + H + '.'], ['No, it is exactly on the edge', 'The ends are part of the target range.']].filter(function (x) { return x[0] !== A; }),
      h: 'Check both ends: ' + L + ' ≤ ' + t + '? and ' + t + ' ≤ ' + H + '?', sol: ['Is ' + t + ' ≥ ' + L + '? ' + (t >= L ? 'Yes.' : 'No.'), 'Is ' + t + ' ≤ ' + H + '? ' + (t <= H ? 'Yes.' : 'No.'), A + '.'] };
  });
  T('b14-010', ['tomato-plant'], '2.5', 2, function (r) {
    var s = r.i(68, 80), e = r.i(2, 5);
    return { v: { s: s, e: e }, q: 'The target is ' + s + '°F. The reading is exactly ' + e + '°F away from the target. What could the reading be?', ov: { tag: ['Target', s + '°F'] },
      a: (s - e) + '°F or ' + (s + e) + '°F', why: '|T − ' + s + '| = ' + e + ': T − ' + s + ' = ' + e + ' or T − ' + s + ' = −' + e + '. So T = ' + (s + e) + ' or ' + (s - e) + '.',
      w: [[(s + e) + '°F only', '"Away" can be colder too: ' + (s - e) + '°F works.'], [(s - e) + '°F only', '"Away" can be warmer too: ' + (s + e) + '°F works.'], [(s - 2 * e) + '°F or ' + (s + 2 * e) + '°F', 'Those are ' + 2 * e + '° away.'], [(s - e) + '°F to ' + (s + e) + '°F', '"Exactly ' + e + '° away" is just two readings, not everything between.']],
      h: 'Write |T − ' + s + '| = ' + e + '. Two cases.', sol: ['|T − ' + s + '| = ' + e + '.', 'T − ' + s + ' = ' + e + ' → T = ' + (s + e) + '.', 'T − ' + s + ' = −' + e + ' → T = ' + (s - e) + '.'] };
  });
  T('b14-011', ['tomato-plant'], '1.6', 1, function (r) {
    var C = r.i(15, 30), F = rnd(9 * C / 5 + 32, 1);
    return { v: { C: C }, q: 'The greenhouse thermometer reads ' + C + '°C. Use F = 9C/5 + 32 to change it to °F.', ov: { disp: C + '°C' },
      a: F + '°F', why: '9(' + C + ')/5 = ' + rnd(9 * C / 5, 1) + '. Add 32: ' + F + '°F.',
      w: [[rnd(9 * C / 5, 1) + '°F', 'You forgot to add 32.'], [rnd((C + 32) * 9 / 5, 1) + '°F', 'Multiply first, then add 32 (order of operations).'], [rnd(5 * C / 9 + 32, 1) + '°F', 'The fraction is 9/5, not 5/9.'], [(C + 32) + '°F', 'Multiply ' + C + ' by 9/5 first.']],
      h: 'Multiply by 9/5 first, then add 32.', sol: ['F = 9(' + C + ')/5 + 32.', '9 × ' + C + ' = ' + 9 * C + '. ÷ 5 = ' + rnd(9 * C / 5, 1) + '.', '+ 32 = ' + F + '°F.'] };
  });
  T('b14-012', ['tomato-plant'], '4.2', 1, function (r) {
    var s = r.i(55, 65), k = r.i(2, 4), h = r.i(2, 5);
    return { v: { s: s, k: k, h: h }, q: 'In a simple model, the greenhouse starts at ' + s + '°F and warms ' + k + '°F each hour. What is the temperature after ' + h + ' hours?', ov: { disp: s + '°F', tag: ['Warms', '+' + k + '°F an hour'] },
      a: (s + k * h) + '°F', why: 'T(h) = ' + s + ' + ' + k + 'h. T(' + h + ') = ' + s + ' + ' + k * h + ' = ' + (s + k * h) + '°F.',
      w: [[(s + k) + '°F', 'That is after 1 hour.'], [(s + k) * h + '°F', 'Only the warming is multiplied by ' + h + ', not the start.'], [k * h + '°F', 'That is how much it warmed. Add the starting ' + s + '°F.'], [(s + k * (h + 1)) + '°F', 'That is ' + (h + 1) + ' hours.']],
      h: 'Start + rate × hours.', sol: ['T(h) = ' + s + ' + ' + k + 'h.', 'T(' + h + ') = ' + s + ' + ' + k + '(' + h + ').', '= ' + s + ' + ' + k * h + ' = ' + (s + k * h) + '°F.'] };
  });
  function fairP(a, p) { return ['Admission', M(a), 'Ride ticket', M(p) + ' each']; }
  T('b14-013', ['fair-ride-tickets', 'fair-ride-tickets-alt'], '2.2', 1, function (r) {
    var a = r.i(5, 15), p = r.i(2, 5), B = r.i(25, 60), n = Math.floor((B - a) / p); if ((B - a) % p === 0 || n < 2) return null;
    return { v: { a: a, p: p, B: B }, q: 'Fair admission is ' + M(a) + ' and each ride ticket is ' + M(p) + '. You have ' + M(B) + '. What is the most ride tickets you can buy?', ov: { head: 'Ticket Booth', prices: fairP(a, p) },
      a: n + ' tickets', why: a + ' + ' + p + 'n ≤ ' + B + ' gives n ≤ ' + rnd((B - a) / p, 2) + '. Whole tickets: ' + n + '.',
      w: [[(n + 1) + ' tickets', 'You rounded up: that costs ' + M(a + p * (n + 1)) + '.'], [Math.floor(B / p) + ' tickets', 'You forgot to pay admission first.'], [Math.floor((B + a) / p) + ' tickets', 'Subtract admission; do not add it.'], [(B - a) + ' tickets', 'That is the money left. Divide by ' + M(p) + '.']],
      h: 'Pay admission, then see how many tickets the rest buys.', sol: ['Inequality: ' + a + ' + ' + p + 'n ≤ ' + B + '.', 'Subtract ' + a + ': ' + p + 'n ≤ ' + (B - a) + '.', 'Divide by ' + p + ': n ≤ ' + rnd((B - a) / p, 2) + '. Round down: ' + n + '.'] };
  });
  T('b14-014', ['fair-ride-tickets', 'fair-ride-tickets-alt'], '1.4', 1, function (r) {
    var a = r.i(5, 12), p = r.i(2, 5), n = r.i(3, 8), C = a + p * n;
    return { v: { a: a, p: p, n: n }, q: 'You paid ' + M(C) + ' in all: ' + M(a) + ' admission plus ' + M(p) + ' for each ride ticket. How many ride tickets did you buy?', ov: { head: 'Ticket Booth', prices: fairP(a, p) },
      a: n + ' tickets', why: a + ' + ' + p + 'n = ' + C + '. Subtract ' + a + ': ' + p + 'n = ' + (C - a) + '. Divide: n = ' + n + '.',
      w: [[rnd(C / p, 1) + ' tickets', 'Take out the admission first.'], [(C - a) + ' tickets', 'That is dollars. Divide by ' + M(p) + '.'], [rnd((C + a) / p, 1) + ' tickets', 'Subtract admission; do not add it.'], [(n + 1) + ' tickets', 'Check: ' + a + ' + ' + p + ' × ' + (n + 1) + ' = ' + (a + p * (n + 1)) + '.']],
      h: 'Write ' + a + ' + ' + p + 'n = ' + C + '.', sol: [a + ' + ' + p + 'n = ' + C + '.', 'Subtract ' + a + ': ' + p + 'n = ' + (C - a) + '.', 'Divide by ' + p + ': n = ' + n + '.'] };
  });
  T('b14-015', ['fair-ride-tickets', 'fair-ride-tickets-alt'], '2.6', 1, function (r) {
    var a = r.i(5, 12), p = r.i(2, 4), n = r.i(4, 10), B = r.i(20, 60), T0 = a + p * n, d = B - T0;
    var w = [[yn(B - p * n), 'You forgot the ' + M(a) + ' admission.'], [yn(B - a - p), 'That pays for only one ride ticket.'], [yn(d === 0 ? -p : -d), 'Total: ' + a + ' + ' + p + ' × ' + n + ' = ' + M(T0) + '. Compare it with ' + M(B) + '.']];
    return { v: { a: a, p: p, n: n, B: B }, q: 'Sam has ' + M(B) + '. Admission is ' + M(a) + ', and Sam wants ' + n + ' ride tickets at ' + M(p) + ' each. Can Sam afford it?', ov: { head: 'Ticket Booth', prices: fairP(a, p) },
      a: yn(d), why: 'Total: ' + a + ' + ' + p + '(' + n + ') = ' + M(T0) + '. ' + M(B) + ' − ' + M(T0) + (d >= 0 ? ' = ' + M(d) + ' left.' : ': ' + M(-d) + ' short.'), w: w,
      h: 'Find the total cost first.', sol: ['Tickets: ' + p + ' × ' + n + ' = ' + M(p * n) + '.', 'Total: ' + a + ' + ' + p * n + ' = ' + M(T0) + '.', M(B) + ' − ' + M(T0) + ' = ' + (d < 0 ? '−' : '') + M(Math.abs(d)) + ': ' + yn(d) + '.'] };
  });
  T('b14-016', ['fair-ride-tickets'], '5.1', 2, function (r) {
    var a = r.i(4, 8), p = r.i(4, 6), q = r.i(1, 3), n = r.i(4, 9), b = a + (p - q) * n;
    return { v: { a: a, p: p, q: q, n: n }, q: 'Plan A: ' + M(a) + ' admission plus ' + M(p) + ' a ticket. Plan B: ' + M(b) + ' admission plus ' + M(q) + ' a ticket. At how many tickets do they cost the same?', ov: { head: 'Ticket Plans', prices: ['Plan A', M(a) + ' +', M(p) + ' each', 'Plan B', M(b) + ' +', M(q) + ' each'] },
      a: n + ' tickets', why: a + ' + ' + p + 'n = ' + b + ' + ' + q + 'n → ' + (p - q) + 'n = ' + (b - a) + ' → n = ' + n + '. Both cost ' + M(a + p * n) + '.',
      w: [[(n + 1) + ' tickets', 'Check: A = ' + M(a + p * (n + 1)) + ', B = ' + M(b + q * (n + 1)) + '.'], [rnd((b - a) / (p + q), 1) + ' tickets', 'Subtract the per-ticket prices: ' + p + ' − ' + q + '.'], [(b - a) + ' tickets', 'That is the admission difference in dollars. Divide by ' + (p - q) + '.'], [rnd((a + b) / (p - q), 1) + ' tickets', 'Subtract the admissions: ' + b + ' − ' + a + '.']],
      h: 'Set the two costs equal.', sol: [a + ' + ' + p + 'n = ' + b + ' + ' + q + 'n.', 'Subtract ' + q + 'n and ' + a + ': ' + (p - q) + 'n = ' + (b - a) + '.', 'n = ' + n + '. Check: both cost ' + M(a + p * n) + '.'] };
  });
  T('b14-017', ['fair-ride-tickets', 'fair-ride-tickets-alt'], '2.3', 2, function (r) {
    var a = r.i(5, 10), p = r.i(2, 4), k = r.i(2, 4), B = r.i(40, 100), n = Math.floor((B - k * a) / (k * p)); if (n < 1 || (B - k * a) % (k * p) === 0) return null;
    return { v: { a: a, p: p, k: k, B: B }, q: k + ' friends share ' + M(B) + '. Each pays ' + M(a) + ' admission and buys the same number of ' + M(p) + ' ride tickets. What is the most tickets EACH friend can buy?', ov: { head: 'Ticket Booth', prices: fairP(a, p) },
      a: n + ' tickets', why: k + '(' + a + ' + ' + p + 'n) ≤ ' + B + ' → ' + a + ' + ' + p + 'n ≤ ' + rnd(B / k, 2) + ' → n ≤ ' + rnd((B - k * a) / (k * p), 2) + '. Whole tickets: ' + n + '.',
      w: [[(n + 1) + ' tickets', 'You rounded up: that costs ' + M(k * (a + p * (n + 1))) + '.'], [Math.floor((B - a) / (k * p)) + ' tickets', 'Every friend pays admission, not just one.'], [Math.floor((B - k * a) / p) + ' tickets', 'That is tickets for the whole group. Share them among ' + k + '.'], [Math.floor(B / (k * p)) + ' tickets', 'You forgot admission.']],
      h: 'One friend\'s cost is ' + a + ' + ' + p + 'n. Multiply by ' + k + '.', sol: ['Inequality: ' + k + '(' + a + ' + ' + p + 'n) ≤ ' + B + '.', 'Distribute: ' + k * a + ' + ' + k * p + 'n ≤ ' + B + '.', 'Subtract: ' + k * p + 'n ≤ ' + (B - k * a) + '.', 'Divide: n ≤ ' + rnd((B - k * a) / (k * p), 2) + '. Round down: ' + n + '.'] };
  });
  T('b14-018', ['fair-ride-tickets', 'fair-ride-tickets-alt'], '4.2', 1, function (r) {
    var a = r.i(5, 12), p = r.i(2, 5); if (a === p) return null;
    return { v: { a: a, p: p }, q: 'Admission is ' + M(a) + ' and ride tickets are ' + M(p) + ' each. Which gives the total cost C(n) for n tickets, with its slope and y-intercept?', ov: { head: 'Ticket Booth', prices: fairP(a, p) },
      a: 'C(n) = ' + p + 'n + ' + a + ': slope ' + p + ', y-intercept ' + a, why: 'The cost per ticket (' + M(p) + ') is the rate: the slope. Admission (' + M(a) + ') is paid even with 0 tickets: the y-intercept.',
      w: [['C(n) = ' + a + 'n + ' + p + ': slope ' + a + ', y-intercept ' + p, 'Admission is paid once, so it is the y-intercept.'], ['C(n) = ' + p + 'n + ' + a + ': slope ' + a + ', y-intercept ' + p, 'The equation is right, but the slope is the number with n.'], ['C(n) = ' + (a + p) + 'n: slope ' + (a + p) + ', y-intercept 0', 'Admission is not paid for every ticket.']],
      h: 'What changes with each ticket? What is paid once?', sol: ['Each ticket adds ' + M(p) + ': slope ' + p + '.', 'With 0 tickets you still pay ' + M(a) + ': y-intercept ' + a + '.', 'C(n) = ' + p + 'n + ' + a + '.'] };
  });
  T('b14-019', ['drone-battery', 'drone-battery-alt'], '2.2', 2, function (r) {
    var s = r.i(80, 100), k = r.i(2, 4), R = r.i(20, 35), t = Math.floor((s - R) / k); if ((s - R) % k === 0) return null;
    return { v: { s: s, k: k, R: R }, q: 'In a simple model, a drone starts at ' + s + '% battery and loses ' + k + ' percentage points a minute. It must land with at least ' + R + '% left. What is the most whole minutes it can fly?', ov: { bat: s + '%', read: ['−' + k + ' points/min', 'Keep ' + R + '%'] },
      a: t + ' minutes', why: s + ' − ' + k + 't ≥ ' + R + ' → −' + k + 't ≥ ' + (R - s) + ' → t ≤ ' + rnd((s - R) / k, 2) + ' (the sign flips). Whole minutes: ' + t + '.',
      w: [[(t + 1) + ' minutes', 'That leaves ' + (s - k * (t + 1)) + '%, below ' + R + '%.'], [Math.floor(s / k) + ' minutes', 'That flies the battery to 0%. Keep ' + R + '% in reserve.'], [Math.floor((s + R) / k) + ' minutes', 'Subtract the reserve; do not add it.'], [(s - R) + ' minutes', 'That is percentage points. Divide by ' + k + '.']],
      h: 'Battery left: ' + s + ' − ' + k + 't. It must be ≥ ' + R + '.', sol: ['Inequality: ' + s + ' − ' + k + 't ≥ ' + R + '.', 'Subtract ' + s + ': −' + k + 't ≥ ' + (R - s) + '.', 'Divide by −' + k + ' and FLIP: t ≤ ' + rnd((s - R) / k, 2) + '.', 'Whole minutes: ' + t + '.'] };
  });
  T('b14-020', ['drone-battery'], '2.1', 1, function (r) {
    var R = r.i(20, 35);
    return { v: { R: R }, q: 'The model says a drone must keep at least ' + R + '% battery. Which inequality shows the allowed battery levels b?', ov: { bat: '?', read: ['Keep at least ' + R + '%'] },
      a: R + ' ≤ b ≤ 100', why: '"At least ' + R + '" includes ' + R + ': b ≥ ' + R + '. A battery cannot go above 100%.',
      w: [[R + ' &lt; b ≤ 100', 'Exactly ' + R + '% is allowed: "at least" means ≥.'], ['0 ≤ b ≤ ' + R, 'That is ' + R + '% or LESS.'], ['b ≤ ' + R, '"At least" means ' + R + ' or more.']],
      h: '"At least" includes the number. What is the top?', sol: ['At least ' + R + '%: b ≥ ' + R + '.', 'At most full: b ≤ 100.', 'Together: ' + R + ' ≤ b ≤ 100.'] };
  });
  T('b14-021', ['drone-battery', 'drone-battery-alt'], '4.1', 1, function (r) {
    var s = r.i(85, 100), k = r.i(2, 4), t = r.i(3, 8), b = s - k * t;
    return { v: { s: s, k: k, t: t }, q: 'In a model, a drone battery goes from ' + s + '% to ' + b + '% in ' + t + ' minutes. What is the average rate of change?', ov: { bat: b + '%', read: ['Start ' + s + '%', 'After ' + t + ' min: ' + b + '%'] },
      a: '−' + k + ' points per minute', why: '(' + b + ' − ' + s + ') ÷ ' + t + ' = ' + N(b - s) + ' ÷ ' + t + ' = −' + k + '. Negative: the battery is going down.',
      w: [[k + ' points per minute', 'The battery is going DOWN, so the rate is negative.'], ['−' + k * t + ' points per minute', 'That is the total change. Divide by ' + t + ' minutes.'], ['−' + rnd(t / (k * t), 2) + ' points per minute', 'Change in battery ÷ change in time, not the other way.']],
      h: '(end − start) ÷ time.', sol: ['Change in battery: ' + b + ' − ' + s + ' = ' + N(b - s) + '.', 'Change in time: ' + t + ' min.', 'Rate: ' + N(b - s) + ' ÷ ' + t + ' = −' + k + ' points per minute.'] };
  });
  T('b14-022', ['drone-battery', 'drone-battery-alt'], '4.2', 1, function (r) {
    var s = r.i(85, 100), k = r.i(2, 4), t = r.i(4, 10), b = s - k * t;
    return { v: { s: s, k: k, t: t }, q: 'In a simple model, a drone starts at ' + s + '% and loses ' + k + ' percentage points a minute. What is left after ' + t + ' minutes?', ov: { bat: s + '%', read: ['−' + k + ' points/min', t + ' min'] },
      a: b + '%', why: 'b(t) = ' + s + ' − ' + k + 't. b(' + t + ') = ' + s + ' − ' + k * t + ' = ' + b + '%.',
      w: [[(s - k) + '%', 'That is after 1 minute.'], [k * t + '%', 'That is how much was used. Subtract it from ' + s + '.'], [Math.min(100, s + k * t) === s + k * t ? (s + k * t) + '%' : (s - k * (t - 1)) + '%', s + k * t <= 100 ? 'The battery goes down: subtract.' : 'That is ' + (t - 1) + ' minutes.'], [(s - k * (t + 1)) + '%', 'That is ' + (t + 1) + ' minutes.']],
      h: 'Start − rate × minutes.', sol: ['b(t) = ' + s + ' − ' + k + 't.', 'b(' + t + ') = ' + s + ' − ' + k + '(' + t + ') = ' + s + ' − ' + k * t + '.', '= ' + b + '%.'] };
  });
  T('b14-023', ['drone-battery', 'drone-battery-alt'], '6.5', 2, function (r) {
    var s = r.i(90, 100), p = r.i(5, 12), t = r.i(2, 5), f = 1 - p / 100, A = rnd(s * Math.pow(f, t), 1);
    return { v: { s: s, p: p, t: t }, q: 'In an exponential model, a drone keeps ' + (100 - p) + '% of its charge each minute (it loses ' + p + '% of what is left). It starts at ' + s + '%. What is the charge after ' + t + ' minutes, to the nearest tenth?', ov: { bat: s + '%', read: ['−' + p + '% of what is left', 'each min · ' + t + ' min'] },
      a: A + '%', why: s + '(' + rnd(f, 2) + ')^' + t + ' = ' + A + '%. Each minute multiplies by ' + rnd(f, 2) + '.',
      w: [[(s - p * t) + '%', 'That takes away ' + p + ' points each minute (linear). Here it is ' + p + '% of what is LEFT.'], [rnd(s * Math.pow(f, t - 1), 1) + '%', 'That is ' + (t - 1) + ' minutes.'], [rnd(s * Math.pow(1 + p / 100, t), 1) + '%', 'It loses charge: multiply by ' + rnd(f, 2) + ', not ' + rnd(1 + p / 100, 2) + '.'], [rnd(s * Math.pow(p / 100, t), 1) + '%', 'Multiply by what it KEEPS (' + (100 - p) + '%), not what it loses.']],
      h: 'Multiply by ' + rnd(f, 2) + ' once for each minute.', sol: ['Keeps ' + (100 - p) + '% each minute: factor ' + rnd(f, 2) + '.', 'Charge = ' + s + '(' + rnd(f, 2) + ')^' + t + '.', '= ' + A + '%.'] };
  });
  T('b14-024', ['drone-battery', 'drone-battery-alt'], '8.6', 2, function (r) {
    var k = r.i(5, 10), t = r.i(3, 6), A = 100 - k * t, B = rnd(100 * Math.pow(1 - k / 100, t), 1);
    return { v: { k: k, t: t }, q: 'Two models start a drone at 100%. Model A loses ' + k + ' percentage points each minute. Model B loses ' + k + '% of what is left each minute. Which shows more battery after ' + t + ' minutes?', ov: { bat: '100%', read: ['A: −' + k + ' points/min', 'B: −' + k + '% per min'] },
      a: 'Model B: about ' + B + '% vs. ' + A + '%', why: 'A: 100 − ' + k + '(' + t + ') = ' + A + '%. B: 100(' + rnd(1 - k / 100, 2) + ')^' + t + ' ≈ ' + B + '%. After the first minute, B loses ' + k + '% of a smaller amount, so it loses less.',
      w: [['Model A: ' + A + '% vs. about ' + B + '%', 'Work both out: B ≈ ' + B + '%, which is more than ' + A + '%.'], ['They are the same: ' + A + '%', 'They match only after 1 minute. Then B loses less each minute.'], ['Model A: about ' + rnd(100 * Math.pow(1 - k / 100, t + 1), 1) + '% for B', 'That is ' + (t + 1) + ' minutes for B.']],
      h: 'Work out each model after ' + t + ' minutes.', sol: ['Model A (linear): 100 − ' + k + ' × ' + t + ' = ' + A + '%.', 'Model B (exponential): 100 × ' + rnd(1 - k / 100, 2) + '^' + t + ' ≈ ' + B + '%.', B + ' &gt; ' + A + ': Model B.'] };
  });

  /* ================= BANK 04 (batch 15): robotics bake sale, lizard tank, ride sign, thermostat ================= */
  T('b15-r01', ['robotics-club'], '2.3', 2, function (r) {
    var f = r.i(2, 6) * 10, p = r.i(2, 4), g = r.i(10, 20) * 10, n = Math.ceil((g + f) / p); if ((g + f) % p === 0) return null;
    return { v: { f: f, p: p, g: g }, q: 'The robotics club spent ' + M(f) + ' on bake sale supplies. After the cost of each item, it earns ' + M(p) + ' per item sold. How many items must it sell to make at least ' + M(g) + ' profit?', ov: { board: ['Bake sale', 'Profit goal', M(g)] },
      a: n + ' items', why: p + 'n − ' + f + ' ≥ ' + g + ' → n ≥ ' + rnd((g + f) / p, 2) + '. Round up: ' + n + '.',
      w: [[Math.ceil(g / p) + ' items', 'The ' + M(f) + ' for supplies must be paid back too.'], [(n - 1) + ' items', 'You rounded down: that falls short of ' + M(g) + '.'], [Math.ceil((g - f) / p) + ' items', 'Add the supply cost to the goal; do not subtract it.'], [(g + f) + ' items', 'That is dollars. Divide by ' + M(p) + '.']],
      h: 'Profit = ' + p + 'n − ' + f + '.', sol: ['Inequality: ' + p + 'n − ' + f + ' ≥ ' + g + '.', 'Add ' + f + ': ' + p + 'n ≥ ' + (g + f) + '.', 'Divide: n ≥ ' + rnd((g + f) / p, 2) + '. Round up: ' + n + ' items.'] };
  });
  T('b15-r02', ['robotics-club'], '2.2', 1, function (r) {
    var f = r.i(20, 50), p = r.i(2, 4), n = Math.ceil(f / p); if (f % p === 0) return null;
    return { v: { f: f, p: p }, q: 'Bake sale supplies cost ' + M(f) + '. The club makes ' + M(p) + ' on each item it sells. What is the fewest items it must sell to cover the supplies?', ov: { board: ['Supplies', M(f)] },
      a: n + ' items', why: p + 'n ≥ ' + f + ' → n ≥ ' + rnd(f / p, 2) + '. ' + (n - 1) + ' items make only ' + M(p * (n - 1)) + ', so ' + n + '.',
      w: [[(n - 1) + ' items', 'That makes ' + M(p * (n - 1)) + ', less than ' + M(f) + '.'], [(f - p) + ' items', 'Divide by ' + M(p) + '; do not subtract.'], [(f * p) + ' items', 'Divide ' + f + ' by ' + p + '; do not multiply.']],
      h: 'Write ' + p + 'n ≥ ' + f + '.', sol: ['Inequality: ' + p + 'n ≥ ' + f + '.', 'Divide: n ≥ ' + rnd(f / p, 2) + '.', 'Round up: ' + n + ' items.'] };
  });
  T('b15-r03', ['robotics-club'], '2.2', 1, function (r) {
    var a = r.i(2, 6) * 10, p = r.p([2, 3, 5]), g = r.i(10, 20) * 10, n = Math.ceil((g - a) / p); if ((g - a) % p === 0) return null;
    return { v: { a: a, p: p, g: g }, q: 'The club has raised ' + M(a) + ' so far and makes ' + M(p) + ' on each item it sells. How many more items must it sell to reach ' + M(g) + '?', ov: { board: ['Raised ' + M(a), 'Goal ' + M(g)] },
      a: n + ' items', why: a + ' + ' + p + 'n ≥ ' + g + ' → n ≥ ' + rnd((g - a) / p, 2) + '. Round up: ' + n + '.',
      w: [[Math.ceil(g / p) + ' items', 'The club already has ' + M(a) + '.'], [(n - 1) + ' items', 'You rounded down: still short of ' + M(g) + '.'], [(g - a) + ' items', 'That is dollars. Divide by ' + M(p) + '.'], [Math.ceil((g + a) / p) + ' items', 'Subtract what is already raised.']],
      h: 'How much is still needed? Then divide.', sol: ['Still needed: ' + g + ' − ' + a + ' = ' + M(g - a) + '.', 'Divide: ' + (g - a) + ' ÷ ' + p + ' = ' + rnd((g - a) / p, 2) + '.', 'Round up: ' + n + ' items.'] };
  });
  T('b15-r04', ['robotics-club'], '5.5', 2, function (r) {
    var c = r.p([2, 3]), u = r.p([4, 5]), x = r.i(6, 20), y = r.i(4, 15), n = x + y, tot = c * x + u * y;
    return { v: { c: c, u: u, x: x, y: y }, q: 'Cookies are ' + M(c) + ' and cupcakes are ' + M(u) + '. The club sold ' + n + ' items for ' + M(tot) + '. How many cookies did it sell?', ov: { board: ['Cookies ' + M(c), 'Cupcakes ' + M(u)] },
      a: x + ' cookies', why: 'x + y = ' + n + ' and ' + c + 'x + ' + u + 'y = ' + tot + '. Substitute y = ' + n + ' − x: ' + c + 'x + ' + u + '(' + n + ' − x) = ' + tot + ' → x = ' + x + '. (' + y + ' cupcakes.)',
      w: [[y + ' cookies', 'That is the number of cupcakes.'], [rnd(tot / c, 1) + ' cookies', 'Not every item was a cookie. Use two equations.'], [Math.round(n / 2) + ' cookies', 'The items are not split evenly; solve the system.'], [(x + 1) + ' cookies', 'Check: ' + c + '(' + (x + 1) + ') + ' + u + '(' + (y - 1) + ') = ' + (c * (x + 1) + u * (y - 1)) + '.']],
      h: 'One equation counts items, one counts dollars.', sol: ['Items: x + y = ' + n + '.', 'Dollars: ' + c + 'x + ' + u + 'y = ' + tot + '.', 'y = ' + n + ' − x, so ' + c + 'x + ' + u * n + ' − ' + u + 'x = ' + tot + '.', '−' + (u - c) + 'x = ' + (tot - u * n) + ', so x = ' + x + ' cookies (and ' + y + ' cupcakes).'] };
  });
  T('b15-r05', ['robotics-club'], '1.1', 1, function (r) {
    var n = r.p([30, 40, 50, 60, 80]), p = r.p([3, 4, 5]), c = r.p([1, 2]), f = r.p([20, 30, 40]); if (p <= c) return null; var P = (p - c) * n - f; if (P <= 0) return null;
    return { v: { n: n, p: p, c: c, f: f }, q: 'The club sold ' + n + ' items at ' + M(p) + ' each. Each item cost ' + M(c) + ' to make, and the table setup cost ' + M(f) + '. Find the profit: (' + p + ' − ' + c + ')(' + n + ') − ' + f + '.', ov: { board: ['Items ' + M(p), 'Sold ' + n] },
      a: M(P), why: '(' + p + ' − ' + c + ') = ' + (p - c) + '. ' + (p - c) + ' × ' + n + ' = ' + (p - c) * n + '. − ' + f + ' = ' + M(P) + '.',
      w: [[M(p * n - f), 'You left out the ' + M(c) + ' cost of each item.'], [M((p - c) * n), 'You forgot the ' + M(f) + ' setup.'], [M(p - c * n - f), 'Parentheses first: (' + p + ' − ' + c + ') before multiplying.'], [M((p - c) * n + f), 'Setup is a cost: subtract it.']],
      h: 'Parentheses, then multiply, then subtract.', sol: ['Parentheses: ' + p + ' − ' + c + ' = ' + (p - c) + '.', 'Multiply: ' + (p - c) + ' × ' + n + ' = ' + (p - c) * n + '.', 'Subtract: ' + (p - c) * n + ' − ' + f + ' = ' + M(P) + '.'] };
  });
  T('b15-r06', ['robotics-club'], '2.2', 1, function (r) {
    var b = r.p([80, 90, 100, 110, 120]), k = r.p([40, 50]), w = r.i(3, 5), n = Math.floor((b - k) / w); if ((b - k) % w === 0) return null;
    return { v: { b: b, k: k, w: w }, q: 'The robotics team has ' + M(b) + ' for parts. A robot kit costs ' + M(k) + ', and each extra wheel costs ' + M(w) + '. What is the most extra wheels it can buy with the kit?', ov: { board: ['Parts budget', M(b)] },
      a: n + ' wheels', why: k + ' + ' + w + 'n ≤ ' + b + ' → n ≤ ' + rnd((b - k) / w, 2) + '. Round down: ' + n + '.',
      w: [[(n + 1) + ' wheels', 'You rounded up: that costs ' + M(k + w * (n + 1)) + '.'], [Math.floor(b / w) + ' wheels', 'Buy the kit first.'], [(b - k) + ' wheels', 'That is dollars. Divide by ' + M(w) + '.']],
      h: 'Kit + wheels ≤ budget.', sol: ['Inequality: ' + k + ' + ' + w + 'n ≤ ' + b + '.', 'Subtract ' + k + ': ' + w + 'n ≤ ' + (b - k) + '.', 'Divide: n ≤ ' + rnd((b - k) / w, 2) + '. Round down: ' + n + '.'] };
  });
  function lz(lo, hi) { return ['Target', lo + '–' + hi + '°F']; }
  T('b15-l01', ['lizard-tank'], '2.4', 1, function (r) {
    var lo = r.i(75, 78), hi = r.i(82, 86);
    return { v: { lo: lo, hi: hi }, q: 'In this practice exercise, a tank sensor\'s target range is ' + lo + '°F to ' + hi + '°F, including both ends. Which inequality shows the range for T?', ov: { card: lz(lo, hi) },
      a: lo + ' ≤ T ≤ ' + hi, why: 'Between two numbers with both ends included: ' + lo + ' ≤ T ≤ ' + hi + '.',
      w: [[lo + ' &lt; T &lt; ' + hi, 'Both ends are included: ≤.'], ['T &lt; ' + lo + ' or T &gt; ' + hi, 'That is outside the range.'], ['T ≥ ' + hi + ' or T ≤ ' + lo, 'That is outside the range.']],
      h: 'Between = AND.', sol: ['At least ' + lo + ': T ≥ ' + lo + '.', 'At most ' + hi + ': T ≤ ' + hi + '.', 'Together: ' + lo + ' ≤ T ≤ ' + hi + '.'] };
  });
  T('b15-l02', ['lizard-tank'], '2.4', 1, function (r) {
    var lo = r.i(75, 78), hi = r.i(82, 86), z = r.i(1, 10), t = z <= 2 ? lo : z <= 4 ? hi : z <= 6 ? r.i(70, lo - 1) : z <= 8 ? r.i(hi + 1, 92) : r.i(lo + 1, hi - 1);
    var A = t < lo ? 'No, it is too cold' : t > hi ? 'No, it is too warm' : 'Yes, it is in range';
    return { v: { lo: lo, hi: hi, T: t }, q: 'In this practice exercise, the target range is ' + lo + '°F to ' + hi + '°F, including both ends. The sensor reads ' + t + '°F. Is it in range?', ov: { card: lz(lo, hi), disp: t + '°' },
      a: A, why: t + (t < lo ? ' &lt; ' + lo + ': too cold.' : t > hi ? ' &gt; ' + hi + ': too warm.' : ' is between ' + lo + ' and ' + hi + (t === lo || t === hi ? ' (the ends count)' : '') + ': in range.'),
      w: [['Yes, it is in range', 'Check both ends.'], ['No, it is too cold', 'Compare ' + t + ' with ' + lo + '.'], ['No, it is too warm', 'Compare ' + t + ' with ' + hi + '.'], ['No, it is exactly on the edge', 'The ends are part of the range.']].filter(function (x) { return x[0] !== A; }),
      h: 'Is ' + lo + ' ≤ ' + t + ' ≤ ' + hi + '?', sol: ['Is ' + t + ' ≥ ' + lo + '? ' + (t >= lo ? 'Yes.' : 'No.'), 'Is ' + t + ' ≤ ' + hi + '? ' + (t <= hi ? 'Yes.' : 'No.'), A + '.'] };
  });
  T('b15-l03', ['lizard-tank'], '2.4', 2, function (r) {
    var lo = r.i(75, 78), hi = r.i(82, 86);
    return { v: { lo: lo, hi: hi }, q: 'In this practice exercise, an alarm sounds below ' + lo + '°F or above ' + hi + '°F. Which describes when it sounds?', ov: { card: ['Alarm', 'below ' + lo + '°F', 'above ' + hi + '°F'] },
      a: 'T &lt; ' + lo + ' or T &gt; ' + hi, why: 'Below OR above, and the ends themselves do not sound: T &lt; ' + lo + ' or T &gt; ' + hi + '.',
      w: [['T ≤ ' + lo + ' or T ≥ ' + hi, '"Below" and "above" do not include the numbers themselves.'], [lo + ' &lt; T &lt; ' + hi, 'That is when it is quiet.'], ['T &lt; ' + lo + ' and T &gt; ' + hi, 'No temperature is both. Use OR.']],
      h: 'Outside = OR.', sol: ['Too cold: T &lt; ' + lo + '.', 'Too warm: T &gt; ' + hi + '.', 'T &lt; ' + lo + ' or T &gt; ' + hi + '.'] };
  });
  T('b15-l04', ['lizard-tank'], '2.5', 2, function (r) {
    var a = r.i(78, 82), d = r.i(2, 4);
    return { v: { a: a, d: d }, q: 'In this practice exercise, the target is ' + a + '°F and a reading may be off by at most ' + d + '°F. Which inequality and range fit?', ov: { card: ['Target ' + a + '°F', '± ' + d + '°F'] },
      a: '|T − ' + a + '| ≤ ' + d + ', so ' + (a - d) + ' ≤ T ≤ ' + (a + d), why: 'Distance from ' + a + ' is at most ' + d + ': |T − ' + a + '| ≤ ' + d + '. That is ' + (a - d) + ' ≤ T ≤ ' + (a + d) + '.',
      w: [['|T − ' + a + '| ≥ ' + d + ', so T ≤ ' + (a - d) + ' or T ≥ ' + (a + d), '"At most" means ≤.'], ['|T − ' + d + '| ≤ ' + a + ', so ' + (d - a) + ' ≤ T ≤ ' + (a + d), 'The target goes inside the bars.'], ['|T − ' + a + '| ≤ ' + d + ', so ' + (a - 2 * d) + ' ≤ T ≤ ' + (a + 2 * d), 'Go ' + d + ' each way, not ' + 2 * d + '.']],
      h: 'Distance from the target ≤ ' + d + '.', sol: ['|T − ' + a + '| ≤ ' + d + '.', '−' + d + ' ≤ T − ' + a + ' ≤ ' + d + '.', 'Add ' + a + ': ' + (a - d) + ' ≤ T ≤ ' + (a + d) + '.'] };
  });
  T('b15-l05', ['lizard-tank'], '1.4', 1, function (r) {
    var a = r.i(70, 74), rt = r.i(1, 2), b = r.i(78, 82), t = rnd((b - a) / rt, 2);
    return { v: { a: a, r: rt, b: b }, q: 'In a simple model, the tank sensor starts at ' + a + '°F and rises ' + rt + '°F a minute. When does it first reach ' + b + '°F?', ov: { disp: a + '°', card: ['+' + rt + '°F a minute', 'Goal ' + b + '°F'] },
      a: t + ' minutes', why: a + ' + ' + rt + 't = ' + b + ' → ' + rt + 't = ' + (b - a) + ' → t = ' + t + '.',
      w: [[(b - a) * rt + ' minutes', 'Divide by ' + rt + '; do not multiply.'], [rnd(b / rt, 2) + ' minutes', 'Start from ' + a + '°F, not 0.'], [rnd((b + a) / rt, 2) + ' minutes', 'Subtract the starting temperature.'], [(b - a + 1) + ' minutes', 'Write ' + a + ' + ' + rt + 't = ' + b + ' and solve.']],
      h: 'Start + rate × time = goal.', sol: [a + ' + ' + rt + 't = ' + b + '.', 'Subtract ' + a + ': ' + rt + 't = ' + (b - a) + '.', 'Divide: t = ' + t + ' minutes.'] };
  });
  T('b15-l06', ['lizard-tank'], '1.6', 1, function (r) {
    var f = r.i(74, 88), C = rnd((f - 32) * 5 / 9, 1);
    return { v: { f: f }, q: 'The sensor reads ' + f + '°F. Use C = 5(F − 32)/9 to change it to °C, to the nearest tenth.', ov: { disp: f + '°' },
      a: C + '°C', why: f + ' − 32 = ' + (f - 32) + '. × 5 ÷ 9 = ' + C + '°C.',
      w: [[rnd(f * 5 / 9 - 32, 1) + '°C', 'Subtract 32 FIRST (inside the parentheses).'], [rnd((f - 32) * 9 / 5, 1) + '°C', 'Going to °C uses 5/9, not 9/5.'], [(f - 32) + '°C', 'You still need to multiply by 5/9.'], [rnd(f * 5 / 9, 1) + '°C', 'Subtract 32 first.']],
      h: 'Subtract 32, then × 5/9.', sol: ['C = 5(' + f + ' − 32)/9.', '= 5(' + (f - 32) + ')/9 = ' + 5 * (f - 32) + '/9.', '≈ ' + C + '°C.'] };
  });
  T('b15-h01', ['ride-height-sign'], '2.1', 1, function (r) {
    var a = r.p([42, 44, 46, 48, 50, 52, 54]);
    return { v: { a: a }, q: 'A made-up ride sign says riders must be at least ' + a + ' inches tall. Which inequality shows the heights h that may ride?', ov: { sign: ['You must be at least', a + ' inches to ride'] },
      a: 'h ≥ ' + a, why: '"At least ' + a + '" includes ' + a + ': h ≥ ' + a + '. Closed dot at ' + a + ', shade right.',
      w: [['h &gt; ' + a, 'Someone exactly ' + a + ' inches tall may ride: ≥.'], ['h ≤ ' + a, 'That is ' + a + ' inches or SHORTER.'], ['h &lt; ' + a, 'Those riders are too short.']],
      h: '"At least" includes the number.', sol: ['At least ' + a + ' means ' + a + ' or more.', 'h ≥ ' + a + '.'] };
  });
  T('b15-h02', ['ride-height-sign'], '2.4', 1, function (r) {
    var a = r.p([42, 44, 46, 48, 50, 52, 54]), b = r.p([72, 74, 76, 78, 80]);
    return { v: { a: a, b: b }, q: 'A made-up ride says riders must be at least ' + a + ' inches but under ' + b + ' inches. Which inequality fits?', ov: { sign: ['At least ' + a + ' inches', 'Under ' + b + ' inches'] },
      a: a + ' ≤ h &lt; ' + b, why: '"At least ' + a + '": ≤ (closed). "Under ' + b + '": &lt; (open). ' + a + ' ≤ h &lt; ' + b + '.',
      w: [[a + ' &lt; h &lt; ' + b, 'Exactly ' + a + ' inches may ride: ≤ on that end.'], [a + ' ≤ h ≤ ' + b, '"Under ' + b + '" means ' + b + ' itself is too tall.'], ['h &lt; ' + a + ' or h ≥ ' + b, 'That is who may NOT ride.']],
      h: 'Check each end: is the number itself allowed?', sol: ['Low end: at least ' + a + ' → ' + a + ' ≤ h.', 'High end: under ' + b + ' → h &lt; ' + b + '.', 'Together: ' + a + ' ≤ h &lt; ' + b + '.'] };
  });
  T('b15-h03', ['ride-height-sign'], '2.4', 1, function (r) {
    var a = r.p([42, 44, 46, 48, 50, 52, 54]), b = r.p([72, 76]), z = r.i(1, 10), h = z <= 2 ? a : z <= 4 ? b : z <= 6 ? r.i(38, a - 1) : z <= 8 ? r.i(b + 1, 80) : r.i(a + 1, b - 1);
    var A = h < a ? 'No, too short' : h > b ? 'No, too tall' : 'Yes, they can ride';
    return { v: { a: a, b: b, h: h }, q: 'A made-up ride allows riders from ' + a + ' to ' + b + ' inches tall, including both. Can a rider who is ' + h + ' inches tall ride?', ov: { sign: ['Riders ' + a + ' to ' + b + ' inches'] },
      a: A, why: h + (h < a ? ' &lt; ' + a + ': too short.' : h > b ? ' &gt; ' + b + ': too tall.' : ' is between ' + a + ' and ' + b + (h === a || h === b ? ' (the ends count)' : '') + '.'),
      w: [['Yes, they can ride', 'Check both limits.'], ['No, too short', 'Compare ' + h + ' with ' + a + '.'], ['No, too tall', 'Compare ' + h + ' with ' + b + '.'], ['No, exactly at the limit', 'Both limits are included.']].filter(function (x) { return x[0] !== A; }),
      h: 'Is ' + a + ' ≤ ' + h + ' ≤ ' + b + '?', sol: ['Is ' + h + ' ≥ ' + a + '? ' + (h >= a ? 'Yes.' : 'No.'), 'Is ' + h + ' ≤ ' + b + '? ' + (h <= b ? 'Yes.' : 'No.'), A + '.'] };
  });
  T('b15-h04', ['ride-height-sign'], '2.4', 2, function (r) {
    var a = r.p([42, 44, 46, 48, 50, 52, 54]), b = r.p([72, 74, 76]);
    return { v: { a: a, b: b }, q: 'A made-up ride allows riders from ' + a + ' through ' + b + ' inches. Which inequality shows the heights that may NOT ride?', ov: { sign: ['Riders ' + a + ' to ' + b + ' inches'] },
      a: 'h &lt; ' + a + ' or h &gt; ' + b, why: 'Not allowed: too short OR too tall. ' + a + ' and ' + b + ' may ride, so use &lt; and &gt;.',
      w: [['h ≤ ' + a + ' or h ≥ ' + b, a + ' and ' + b + ' are allowed.'], [a + ' ≤ h ≤ ' + b, 'That is who MAY ride.'], ['h &lt; ' + a + ' and h &gt; ' + b, 'No one is both. Use OR.']],
      h: 'The opposite of "between" is "outside": OR.', sol: ['Allowed: ' + a + ' ≤ h ≤ ' + b + '.', 'Not allowed: h &lt; ' + a + ' or h &gt; ' + b + '.'] };
  });
  T('b15-h05', ['ride-height-sign'], '1.6', 1, function (r) {
    var a = r.i(42, 66), ft = Math.floor(a / 12), inch = a % 12; if (inch === 0) return null;
    return { v: { a: a }, q: 'A made-up ride needs riders to be at least ' + a + ' inches tall. How many feet and inches is that? (12 inches = 1 foot)', ov: { sign: ['You must be at least', a + ' inches to ride'] },
      a: ft + ' ft ' + inch + ' in.', why: a + ' ÷ 12 = ' + ft + ' remainder ' + inch + ': ' + ft + ' ft ' + inch + ' in.',
      w: [[Math.floor(a / 10) + ' ft ' + (a % 10) + ' in.', 'A foot is 12 inches, not 10.'], [ft + ' ft ' + rnd(a / 12 - ft, 2).toString().replace('0.', '') + ' in.', 'The decimal part of ' + rnd(a / 12, 2) + ' is not inches. Use the remainder.'], [(ft + 1) + ' ft ' + (12 - inch) + ' in.', 'That is ' + ((ft + 1) * 12 + 12 - inch) + ' inches.']],
      h: 'Divide by 12. The remainder is the inches.', sol: [a + ' ÷ 12 = ' + ft + ' with ' + inch + ' left over.', ft + ' × 12 = ' + ft * 12 + '; ' + a + ' − ' + ft * 12 + ' = ' + inch + '.', ft + ' ft ' + inch + ' in.'] };
  });
  T('b15-h06', ['ride-height-sign'], '2.4', 2, function (r) {
    var a = r.p([42, 46, 48, 52, 54]), b = r.p([40, 44, 48, 50, 56]), c = r.p([72, 76]), m = Math.max(a, b); if (a === b) return null;
    return { v: { a: a, b: b, c: c }, q: 'Made-up rides: Ride A needs at least ' + a + ' inches. Ride B allows ' + b + ' to ' + c + ' inches, including both. Which heights can ride BOTH?', ov: { sign: ['Ride A: at least ' + a + ' in.', 'Ride B: ' + b + ' to ' + c + ' in.'] },
      a: m + ' ≤ h ≤ ' + c, why: 'Both rules must be true. The taller minimum wins (' + m + '), and Ride B caps it at ' + c + ': ' + m + ' ≤ h ≤ ' + c + '.',
      w: [[Math.min(a, b) + ' ≤ h ≤ ' + c, 'Someone ' + Math.min(a, b) + ' inches tall fails the other ride. Use the taller minimum.'], ['h ≥ ' + m, 'Ride B also has a maximum: ' + c + '.'], [Math.min(a, b) + ' ≤ h', 'That allows riders too short for one ride and too tall for Ride B.']],
      h: 'BOTH means AND: take the overlap.', sol: ['Ride A: h ≥ ' + a + '.', 'Ride B: ' + b + ' ≤ h ≤ ' + c + '.', 'Overlap: ' + m + ' ≤ h ≤ ' + c + '.'] };
  });
  T('b15-t01', ['thermostat-wall'], '2.5', 2, function (r) {
    var a = r.i(68, 74), d = r.i(1, 3);
    return { v: { a: a, d: d }, q: 'The thermostat is set to ' + a + '°F. The room may be off by at most ' + d + '°F. Which inequality and range fit?', ov: { num: a + '°', card: 'Within ' + d + '°F' },
      a: '|T − ' + a + '| ≤ ' + d + ', so ' + (a - d) + ' ≤ T ≤ ' + (a + d), why: 'At most ' + d + ' away from ' + a + ': |T − ' + a + '| ≤ ' + d + ' → ' + (a - d) + ' ≤ T ≤ ' + (a + d) + '.',
      w: [['|T − ' + a + '| ≥ ' + d + ', so T ≤ ' + (a - d) + ' or T ≥ ' + (a + d), '"At most" is ≤.'], ['|T + ' + a + '| ≤ ' + d + ', so ' + (-a - d) + ' ≤ T ≤ ' + (d - a), 'Distance from ' + a + ' is |T − ' + a + '|.'], ['|T − ' + a + '| ≤ ' + d + ', so ' + a + ' ≤ T ≤ ' + (a + d), 'It can be ' + d + '° colder too.']],
      h: 'Distance from ' + a + ' ≤ ' + d + '.', sol: ['|T − ' + a + '| ≤ ' + d + '.', '−' + d + ' ≤ T − ' + a + ' ≤ ' + d + '.', (a - d) + ' ≤ T ≤ ' + (a + d) + '.'] };
  });
  T('b15-t02', ['thermostat-wall'], '2.5', 2, function (r) {
    var a = r.i(68, 74), d = r.i(1, 3);
    return { v: { a: a, d: d }, q: 'The thermostat is set to ' + a + '°F. An alert comes on when the room is MORE than ' + d + '°F away from it. When does it come on?', ov: { num: a + '°', card: 'Alert: more than ' + d + '°F off' },
      a: 'T &lt; ' + (a - d) + ' or T &gt; ' + (a + d), why: '|T − ' + a + '| &gt; ' + d + ' → T − ' + a + ' &lt; −' + d + ' or T − ' + a + ' &gt; ' + d + '.',
      w: [['T ≤ ' + (a - d) + ' or T ≥ ' + (a + d), 'Exactly ' + d + '° away is not MORE than ' + d + '.'], [(a - d) + ' &lt; T &lt; ' + (a + d), 'That is when it is comfortable.'], ['T &gt; ' + (a + d), 'Too cold counts too.']],
      h: '|T − ' + a + '| &gt; ' + d + ' splits into OR.', sol: ['|T − ' + a + '| &gt; ' + d + '.', 'T − ' + a + ' &lt; −' + d + ' → T &lt; ' + (a - d) + '.', 'or T − ' + a + ' &gt; ' + d + ' → T &gt; ' + (a + d) + '.'] };
  });
  T('b15-t03', ['thermostat-wall'], '2.5', 1, function (r) {
    var a = r.i(68, 74), d = r.i(2, 4);
    return { v: { a: a, d: d }, q: 'The thermostat is set to ' + a + '°F. The room is exactly ' + d + '°F away from that. What could the room temperature be?', ov: { num: a + '°' },
      a: (a - d) + '°F or ' + (a + d) + '°F', why: '|T − ' + a + '| = ' + d + ' → T = ' + (a + d) + ' or T = ' + (a - d) + '.',
      w: [[(a + d) + '°F only', 'It could be colder too.'], [(a - d) + '°F only', 'It could be warmer too.'], [(a - d) + '°F to ' + (a + d) + '°F', 'EXACTLY ' + d + ' away gives two readings, not a range.']],
      h: 'Two cases: + and −.', sol: ['|T − ' + a + '| = ' + d + '.', 'T = ' + a + ' + ' + d + ' = ' + (a + d) + '.', 'T = ' + a + ' − ' + d + ' = ' + (a - d) + '.'] };
  });
  T('b15-t04', ['thermostat-wall'], '1.4', 1, function (r) {
    var a = r.i(78, 84), rt = r.i(1, 3), b = r.i(68, 72); if ((a - b) % rt) return null; var t = (a - b) / rt;
    return { v: { a: a, r: rt, b: b }, q: 'In a simple model, the room is ' + a + '°F and cools ' + rt + '°F an hour. The thermostat is set to ' + b + '°F. How long until the room reaches it?', ov: { num: b + '°', card: ['Room ' + a + '°F', 'Cools ' + rt + '°F an hour'] },
      a: t + ' hours', why: a + ' − ' + rt + 't = ' + b + ' → ' + rt + 't = ' + (a - b) + ' → t = ' + t + '.',
      w: [[(a - b) + ' hours', 'That is degrees. Divide by ' + rt + '.'], [rnd(b / rt, 2) + ' hours', 'Use the change: ' + a + ' − ' + b + '.'], [rnd((a + b) / rt, 2) + ' hours', 'Subtract the temperatures.'], [(t + 1) + ' hours', 'Check: ' + a + ' − ' + rt + '(' + (t + 1) + ') = ' + (a - rt * (t + 1)) + '.']],
      h: 'Start − rate × time = goal.', sol: [a + ' − ' + rt + 't = ' + b + '.', 'Subtract ' + a + ': −' + rt + 't = ' + (b - a) + '.', 'Divide by −' + rt + ': t = ' + t + ' hours.'] };
  });
  T('b15-t05', ['thermostat-wall'], '2.2', 2, function (r) {
    var a = r.i(60, 64), rt = r.i(1, 3), b = r.i(68, 72); if ((b - a) % rt) return null; var t = (b - a) / rt;
    return { v: { a: a, r: rt, b: b }, q: 'In a simple model, the room starts at ' + a + '°F and warms ' + rt + '°F an hour. The thermostat is set to ' + b + '°F. When is the room at least that warm?', ov: { num: b + '°', card: ['Room ' + a + '°F', 'Warms ' + rt + '°F an hour'] },
      a: 't ≥ ' + t + ' hours', why: a + ' + ' + rt + 't ≥ ' + b + ' → ' + rt + 't ≥ ' + (b - a) + ' → t ≥ ' + t + '.',
      w: [['t ≤ ' + t + ' hours', 'It keeps warming, so it is warm enough from ' + t + ' hours ON.'], ['t ≥ ' + (b - a) + ' hours', 'Divide by ' + rt + '.'], ['t &gt; ' + t + ' hours', 'At exactly ' + t + ' hours it is ' + b + '°F, and "at least" includes that.']],
      h: 'Write ' + a + ' + ' + rt + 't ≥ ' + b + '.', sol: [a + ' + ' + rt + 't ≥ ' + b + '.', 'Subtract ' + a + ': ' + rt + 't ≥ ' + (b - a) + '.', 'Divide: t ≥ ' + t + ' hours.'] };
  });
  T('b15-t06', ['thermostat-wall'], '4.1', 1, function (r) {
    var a = r.i(66, 72), h = r.i(2, 4), rt = r.i(1, 3), b = a + rt * h;
    return { v: { a: a, b: b, h: h }, q: 'The room was ' + a + '°F at the start and ' + b + '°F after ' + h + ' hours. If it changed at a steady rate, what was the rate?', ov: { num: b + '°', card: ['Start ' + a + '°F', 'After ' + h + ' hours'] },
      a: rt + '°F per hour', why: '(' + b + ' − ' + a + ') ÷ ' + h + ' = ' + (b - a) + ' ÷ ' + h + ' = ' + rt + '.',
      w: [[(b - a) + '°F per hour', 'That is the total change. Divide by ' + h + ' hours.'], [rnd(h / (b - a), 2) + '°F per hour', 'Degrees ÷ hours, not hours ÷ degrees.'], ['−' + rt + '°F per hour', 'It got warmer: positive.']],
      h: 'Change in temperature ÷ change in time.', sol: ['Change: ' + b + ' − ' + a + ' = ' + (b - a) + '°F.', 'Time: ' + h + ' hours.', 'Rate: ' + (b - a) + ' ÷ ' + h + ' = ' + rt + '°F per hour.'] };
  });

  /* ================= BANK 05 (batch 16): jelly beans, soccer ball scale, oven, carry-on, vans, lawn ================= */
  function pm2(a, b, u) { return a + u + ' or ' + b + u; }
  T('b16-j01', ['jelly-bean-jar'], '2.5', 1, function (r) {
    var n = r.i(15, 35) * 10, d = r.p([10, 15, 20, 25]);
    return { v: { n: n, d: d }, q: 'The jar really holds ' + n + ' jelly beans. Which two guesses are exactly ' + d + ' beans off?', ov: { card: 'Actual count: ' + n },
      a: (n - d) + ' and ' + (n + d), why: '|g − ' + n + '| = ' + d + ' → g = ' + n + ' − ' + d + ' or ' + n + ' + ' + d + '.',
      w: [[(n + d) + ' only', 'A guess can be too low, too.'], [(n - 2 * d) + ' and ' + (n + 2 * d), 'Those are ' + 2 * d + ' off.'], [(n - d) + ' through ' + (n + d), '"Exactly ' + d + ' off" is two guesses, not everything between.'], [(n - d) + ' only', 'A guess can be too high, too.']],
      h: 'Go ' + d + ' down and ' + d + ' up from ' + n + '.', sol: ['|g − ' + n + '| = ' + d + '.', 'g = ' + n + ' − ' + d + ' = ' + (n - d) + '.', 'g = ' + n + ' + ' + d + ' = ' + (n + d) + '.'] };
  });
  T('b16-j02', ['jelly-bean-jar'], '2.4', 1, function (r) {
    var n = r.i(15, 35) * 10, d = r.p([10, 15, 20, 25]);
    return { v: { n: n, d: d }, q: 'The jar holds ' + n + ' beans. Guesses within ' + d + ' beans (including exactly ' + d + ' off) win a prize. Which guesses g win?', ov: { card: ['Actual count: ' + n, 'Win: within ' + d] },
      a: (n - d) + ' ≤ g ≤ ' + (n + d), why: '|g − ' + n + '| ≤ ' + d + ' → ' + (n - d) + ' ≤ g ≤ ' + (n + d) + '.',
      w: [[(n - d) + ' &lt; g &lt; ' + (n + d), 'Exactly ' + d + ' off still wins: ≤.'], ['g &lt; ' + (n - d) + ' or g &gt; ' + (n + d), 'Those guesses lose.'], [n + ' ≤ g ≤ ' + (n + d), 'Guesses below ' + n + ' can win too.']],
      h: 'Within ' + d + ' of ' + n + ', both ends included.', sol: ['|g − ' + n + '| ≤ ' + d + '.', '−' + d + ' ≤ g − ' + n + ' ≤ ' + d + '.', (n - d) + ' ≤ g ≤ ' + (n + d) + '.'] };
  });
  T('b16-j03', ['jelly-bean-jar'], '2.4', 2, function (r) {
    var n = r.i(15, 35) * 10, d = r.p([10, 15, 20, 25]);
    return { v: { n: n, d: d }, q: 'The jar holds ' + n + ' beans. Which guesses g are MORE than ' + d + ' beans off?', ov: { card: 'Actual count: ' + n },
      a: 'g &lt; ' + (n - d) + ' or g &gt; ' + (n + d), why: '|g − ' + n + '| &gt; ' + d + ' splits into g − ' + n + ' &lt; −' + d + ' or g − ' + n + ' &gt; ' + d + '.',
      w: [['g ≤ ' + (n - d) + ' or g ≥ ' + (n + d), 'Exactly ' + d + ' off is not MORE than ' + d + '.'], [(n - d) + ' &lt; g &lt; ' + (n + d), 'Those are the close guesses.'], ['g &gt; ' + (n + d), 'Guesses that are too low count too.']],
      h: '"More than" a distance: OR, strict.', sol: ['|g − ' + n + '| &gt; ' + d + '.', 'g &lt; ' + n + ' − ' + d + ' = ' + (n - d) + '.', 'or g &gt; ' + n + ' + ' + d + ' = ' + (n + d) + '.'] };
  });
  T('b16-j04', ['jelly-bean-jar'], '2.5', 1, function (r) {
    var n = r.i(15, 35) * 10, d = r.p([10, 15, 20, 25]);
    return { v: { n: n, d: d }, q: 'A guess of ' + n + ' beans was off by exactly ' + d + '. How many beans could be in the jar?', ov: { card: ['Guess: ' + n, 'Off by ' + d] },
      a: pm2(n - d, n + d, ' beans'), why: 'The count is ' + d + ' less or ' + d + ' more than the guess: ' + (n - d) + ' or ' + (n + d) + '.',
      w: [[(n + d) + ' beans only', 'The guess could have been too high, too.'], [(n - d) + ' beans only', 'The guess could have been too low, too.'], [pm2(n - 2 * d, n + 2 * d, ' beans'), 'Off by ' + d + ', not ' + 2 * d + '.']],
      h: '|c − ' + n + '| = ' + d + '.', sol: ['|c − ' + n + '| = ' + d + '.', 'c = ' + (n + d) + ' or c = ' + (n - d) + '.'] };
  });
  T('b16-j05', ['jelly-bean-jar'], '2.5', 1, function (r) {
    var n = r.i(15, 35) * 10, e1 = r.i(5, 25), e2 = e1 + r.i(2, 12), A = r.name(), B = r.name(); if (A === B) return null;
    var g1 = n + (r.i(0, 1) ? e1 : -e1), g2 = n + (r.i(0, 1) ? e2 : -e2);
    return { v: { n: n, g1: g1, g2: g2 }, q: 'The jar holds ' + n + ' beans. ' + A + ' guessed ' + g1 + ' and ' + B + ' guessed ' + g2 + '. Who was closer?', ov: { card: 'Actual count: ' + n },
      a: A + ', off by ' + e1, why: '|' + g1 + ' − ' + n + '| = ' + e1 + ' and |' + g2 + ' − ' + n + '| = ' + e2 + '. Smaller error wins: ' + A + '.',
      w: [[B + ', off by ' + e2, e2 + ' is more than ' + e1 + '.'], ['They are equally close', A + ' is off by ' + e1 + ', ' + B + ' by ' + e2 + '.'], [B + ', off by ' + Math.abs(g2 - g1), 'Compare each guess with ' + n + ', not with each other.']],
      h: 'Find each distance from ' + n + '.', sol: [A + ': |' + g1 + ' − ' + n + '| = ' + e1 + '.', B + ': |' + g2 + ' − ' + n + '| = ' + e2 + '.', e1 + ' &lt; ' + e2 + ': ' + A + ' was closer.'] };
  });
  T('b16-j06', ['jelly-bean-jar'], '2.4', 2, function (r) {
    var n = r.i(15, 35) * 10, d = r.p([10, 15, 20, 25]);
    return { v: { n: n, d: d }, q: 'The jar holds ' + n + ' beans. Whole-number guesses within ' + d + ' (ends included) win. How many different guesses win?', ov: { card: ['Actual count: ' + n, 'Win: within ' + d] },
      a: (2 * d + 1) + ' guesses', why: (n - d) + ' through ' + (n + d) + ': ' + (n + d) + ' − ' + (n - d) + ' + 1 = ' + (2 * d + 1) + '.',
      w: [[2 * d + ' guesses', 'Count both ends: add 1.'], [(d + 1) + ' guesses', 'Guesses can be too low OR too high.'], [(2 * d - 1) + ' guesses', 'Both ends win, so include them.']],
      h: 'List the range, then count whole numbers in it.', sol: ['Winning guesses: ' + (n - d) + ' to ' + (n + d) + '.', 'Count: ' + (n + d) + ' − ' + (n - d) + ' + 1.', '= ' + (2 * d + 1) + '.'] };
  });
  T('b16-s01', ['soccer-ball-scale'], '2.5', 1, function (r) {
    var m = r.p([420, 425, 430, 435, 440]), d = r.p([5, 10, 15]);
    return { v: { m: m, d: d }, q: 'For a class check, the target mass is ' + m + ' g. A ball is exactly ' + d + ' g off. What could it weigh?', ov: { card: 'Target ' + m + ' g' },
      a: pm2(m - d, m + d, ' g'), why: '|w − ' + m + '| = ' + d + ' → w = ' + (m - d) + ' or ' + (m + d) + '.',
      w: [[(m + d) + ' g only', 'It could be lighter, too.'], [(m - d) + ' g only', 'It could be heavier, too.'], [(m - d) + ' g to ' + (m + d) + ' g', 'Exactly ' + d + ' g off is two masses, not a range.']],
      h: 'Two cases: + ' + d + ' and − ' + d + '.', sol: ['|w − ' + m + '| = ' + d + '.', 'w = ' + (m + d) + ' or w = ' + (m - d) + '.'] };
  });
  T('b16-s02', ['soccer-ball-scale'], '2.4', 1, function (r) {
    var m = r.p([420, 425, 430, 435, 440]), d = r.p([5, 10, 15]);
    return { v: { m: m, d: d }, q: 'A class check accepts balls within ' + d + ' g of ' + m + ' g, ends included. Which masses w pass?', ov: { card: ['Target ' + m + ' g', '± ' + d + ' g'] },
      a: (m - d) + ' ≤ w ≤ ' + (m + d), why: '|w − ' + m + '| ≤ ' + d + ' → ' + (m - d) + ' ≤ w ≤ ' + (m + d) + '.',
      w: [[(m - d) + ' &lt; w &lt; ' + (m + d), 'The ends pass: ≤.'], ['w ≤ ' + (m - d) + ' or w ≥ ' + (m + d), 'Those fail (except the ends).'], [m + ' ≤ w ≤ ' + (m + d), 'Lighter balls can pass too.']],
      h: 'Target minus and plus ' + d + '.', sol: [m + ' − ' + d + ' = ' + (m - d) + '.', m + ' + ' + d + ' = ' + (m + d) + '.', (m - d) + ' ≤ w ≤ ' + (m + d) + '.'] };
  });
  T('b16-s03', ['soccer-ball-scale'], '2.4', 1, function (r) {
    var m = r.p([420, 425, 430, 435, 440]), d = r.p([5, 10, 15]), z = r.i(1, 10), w = z <= 2 ? m - d : z <= 4 ? m + d : z <= 6 ? m - d - r.i(1, 12) : z <= 8 ? m + d + r.i(1, 12) : m + r.i(1 - d, d - 1);
    var A = w < m - d ? 'No, it is too light' : w > m + d ? 'No, it is too heavy' : 'Yes, it passes';
    return { v: { m: m, d: d, w: w }, q: 'The target is ' + m + ' g, give or take ' + d + ' g (ends included). The scale reads ' + w + ' g. Does the ball pass?', ov: { disp: w + ' g', card: ['Target ' + m + ' g', '± ' + d + ' g'] },
      a: A, why: '|' + w + ' − ' + m + '| = ' + Math.abs(w - m) + (Math.abs(w - m) <= d ? ' ≤ ' + d + ': it passes.' : ' &gt; ' + d + ': it fails.'),
      w: [['Yes, it passes', 'Compare |' + w + ' − ' + m + '| with ' + d + '.'], ['No, it is too light', 'Is ' + w + ' below ' + (m - d) + '?'], ['No, it is too heavy', 'Is ' + w + ' above ' + (m + d) + '?'], ['No, it is exactly at the limit', 'The limits are included.']].filter(function (x) { return x[0] !== A; }),
      h: 'How far is ' + w + ' from ' + m + '?', sol: ['Distance: |' + w + ' − ' + m + '| = ' + Math.abs(w - m) + ' g.', 'Allowed: ' + d + ' g.', A + '.'] };
  });
  T('b16-s04', ['soccer-ball-scale'], '2.5', 1, function (r) {
    var m = r.p([420, 425, 430, 435, 440]), w = m + r.i(-20, 20); if (w === m) return null; var e = Math.abs(w - m);
    return { v: { m: m, w: w }, q: 'The target is ' + m + ' g. The scale reads ' + w + ' g. What is the error (how far off it is)?', ov: { disp: w + ' g', card: 'Target ' + m + ' g' },
      a: e + ' g', why: '|' + w + ' − ' + m + '| = |' + N(w - m) + '| = ' + e + ' g. Error is a distance, so it is never negative.',
      w: [[N(-e) + ' g', 'A distance is never negative: use absolute value.'], [(w + m) + ' g', 'Subtract, do not add.'], [2 * e + ' g', 'The difference is ' + e + '.']],
      h: '|reading − target|.', sol: [w + ' − ' + m + ' = ' + N(w - m) + '.', '|' + N(w - m) + '| = ' + e + ' g.'] };
  });
  T('b16-s05', ['soccer-ball-scale'], '1.1', 1, function (r) {
    var w = r.p([420, 425, 430, 435, 440]), n = r.p([4, 5, 6, 8, 10, 12]);
    return { v: { w: w, n: n }, q: 'Each ball weighs ' + w + ' g. What is the total mass of ' + n + ' balls?', ov: { disp: w + ' g' },
      a: (w * n).toLocaleString('en-US') + ' g', why: w + ' × ' + n + ' = ' + (w * n).toLocaleString('en-US') + ' g.',
      w: [[(w + n) + ' g', 'Multiply; do not add.'], [(w * (n - 1)).toLocaleString('en-US') + ' g', 'That is ' + (n - 1) + ' balls.'], [rnd(w * n / 1000, 2) + ' g', 'That is in kilograms, not grams.']],
      h: 'Mass of one × number of balls.', sol: [w + ' × ' + n + ' = ' + (w * n).toLocaleString('en-US') + ' g.'] };
  });
  T('b16-s06', ['soccer-ball-scale'], '2.2', 1, function (r) {
    var b = r.i(25, 45) * 100, w = r.p([420, 425, 430, 435, 440]), n = Math.floor(b / w); if (b % w === 0) return null;
    return { v: { b: b, w: w }, q: 'A bag can hold at most ' + b.toLocaleString('en-US') + ' g. Each ball weighs ' + w + ' g. What is the most balls it can hold?', ov: { disp: w + ' g', card: 'Bag limit ' + b.toLocaleString('en-US') + ' g' },
      a: n + ' balls', why: w + 'n ≤ ' + b + ' → n ≤ ' + rnd(b / w, 2) + '. Round down: ' + n + '.',
      w: [[(n + 1) + ' balls', 'That is ' + (w * (n + 1)).toLocaleString('en-US') + ' g, over the limit.'], [rnd(b / w, 2) + ' balls', 'Balls are whole: round down.'], [(b - w).toLocaleString('en-US') + ' balls', 'Divide by ' + w + '; do not subtract.']],
      h: 'Write ' + w + 'n ≤ ' + b + '.', sol: [w + 'n ≤ ' + b + '.', 'n ≤ ' + rnd(b / w, 2) + '.', 'Round down: ' + n + ' balls.'] };
  });
  T('b16-o01', ['oven-dial'], '2.5', 1, function (r) {
    var t = r.p([325, 350, 375, 400, 425]), d = r.p([5, 10, 15, 20]);
    return { v: { t: t, d: d }, q: 'An oven is set to ' + t + '°F. Its real temperature is exactly ' + d + '°F away from that. What could it be?', ov: { disp: 'SET ' + t + '°F' },
      a: pm2(t - d, t + d, '°F'), why: '|x − ' + t + '| = ' + d + ' → x = ' + (t - d) + ' or ' + (t + d) + '.',
      w: [[(t + d) + '°F only', 'It could be cooler, too.'], [(t - d) + '°F only', 'It could be hotter, too.'], [(t - d) + '°F to ' + (t + d) + '°F', 'Exactly ' + d + '° away is two temperatures.']],
      h: 'Two cases.', sol: ['|x − ' + t + '| = ' + d + '.', 'x = ' + (t + d) + ' or x = ' + (t - d) + '.'] };
  });
  T('b16-o02', ['oven-dial'], '2.4', 1, function (r) {
    var t = r.p([325, 350, 375, 400, 425]), d = r.p([5, 10, 15, 20]);
    return { v: { t: t, d: d }, q: 'A test allows the oven to be within ' + d + '°F of its ' + t + '°F setting, ends included. Which temperatures x are allowed?', ov: { disp: 'SET ' + t + '°F', card: 'Allowed: ± ' + d + '°F' },
      a: (t - d) + ' ≤ x ≤ ' + (t + d), why: '|x − ' + t + '| ≤ ' + d + ' → ' + (t - d) + ' ≤ x ≤ ' + (t + d) + '.',
      w: [[(t - d) + ' &lt; x &lt; ' + (t + d), 'The ends are allowed: ≤.'], ['x &lt; ' + (t - d) + ' or x &gt; ' + (t + d), 'Those fail.'], [t + ' ≤ x ≤ ' + (t + d), 'Cooler is allowed too.']],
      h: 'Setting ± ' + d + '.', sol: [(t - d) + ' ≤ x ≤ ' + (t + d) + '.'] };
  });
  T('b16-o03', ['oven-dial'], '2.4', 2, function (r) {
    var t = r.p([325, 350, 375, 400, 425]), d = r.p([5, 10, 15, 20]);
    return { v: { t: t, d: d }, q: 'An oven FAILS a test if it is more than ' + d + '°F away from its ' + t + '°F setting. When does it fail?', ov: { disp: 'SET ' + t + '°F', card: 'Fails if more than ' + d + '°F off' },
      a: 'x &lt; ' + (t - d) + ' or x &gt; ' + (t + d), why: '|x − ' + t + '| &gt; ' + d + ': too cool OR too hot, strict.',
      w: [['x ≤ ' + (t - d) + ' or x ≥ ' + (t + d), 'Exactly ' + d + '° off is not MORE than ' + d + '.'], [(t - d) + ' &lt; x &lt; ' + (t + d), 'That is when it passes.'], ['x &gt; ' + (t + d), 'Too cool also fails.']],
      h: 'More than a distance: OR.', sol: ['|x − ' + t + '| &gt; ' + d + '.', 'x &lt; ' + (t - d) + ' or x &gt; ' + (t + d) + '.'] };
  });
  T('b16-o04', ['oven-dial'], '2.5', 1, function (r) {
    var t = r.p([325, 350, 375, 400]), a = t + r.i(-30, 30); if (a === t) return null; var e = Math.abs(a - t);
    return { v: { t: t, a: a }, q: 'The oven is set to ' + t + '°F, but a thermometer inside reads ' + a + '°F. How far off is it?', ov: { disp: 'SET ' + t + '°F', card: 'Inside: ' + a + '°F' },
      a: e + '°F', why: '|' + a + ' − ' + t + '| = ' + e + '°F.',
      w: [[N(-e) + '°F', 'A distance is never negative.'], [(a + t) + '°F', 'Subtract, do not add.'], [2 * e + '°F', 'The difference is ' + e + '.']],
      h: '|reading − setting|.', sol: [a + ' − ' + t + ' = ' + N(a - t) + '.', '|' + N(a - t) + '| = ' + e + '°F.'] };
  });
  T('b16-o05', ['oven-dial'], '1.6', 1, function (r) {
    var t = r.p([300, 325, 350, 375, 400, 425, 450]), C = rnd((t - 32) * 5 / 9, 1);
    return { v: { t: t }, q: 'The oven is set to ' + t + '°F. Use C = 5(F − 32)/9 to find the setting in °C, to the nearest tenth.', ov: { disp: 'SET ' + t + '°F' },
      a: C + '°C', why: '(' + t + ' − 32) × 5 ÷ 9 = ' + (t - 32) + ' × 5 ÷ 9 = ' + C + '°C.',
      w: [[rnd(t * 5 / 9 - 32, 1) + '°C', 'Subtract 32 first.'], [rnd((t - 32) * 9 / 5, 1) + '°C', 'Use 5/9 to get °C.'], [(t - 32) + '°C', 'Multiply by 5/9 too.']],
      h: 'Subtract 32, then × 5/9.', sol: [t + ' − 32 = ' + (t - 32) + '.', (t - 32) + ' × 5 = ' + 5 * (t - 32) + '.', '÷ 9 ≈ ' + C + '°C.'] };
  });
  T('b16-o06', ['oven-dial'], '4.6', 1, function (r) {
    var s = r.p([65, 70, 75]), rt = r.p([15, 20, 25]), t = r.p([325, 350, 375, 400]), m = rnd((t - s) / rt, 1);
    return { v: { s: s, r: rt, t: t }, q: 'In a simple model, the oven starts at ' + s + '°F and heats ' + rt + '°F a minute. About how long until it reaches ' + t + '°F? (nearest tenth)', ov: { disp: 'SET ' + t + '°F', card: ['Starts ' + s + '°F', '+' + rt + '°F a minute'] },
      a: m + ' minutes', why: s + ' + ' + rt + 'x = ' + t + ' → x = ' + (t - s) + ' ÷ ' + rt + ' ≈ ' + m + '.',
      w: [[rnd(t / rt, 1) + ' minutes', 'Start from ' + s + '°F, not 0.'], [rnd((t + s) / rt, 1) + ' minutes', 'Subtract the starting temperature.'], [(t - s) + ' minutes', 'That is degrees. Divide by ' + rt + '.']],
      h: 'Start + rate × minutes = target.', sol: [s + ' + ' + rt + 'x = ' + t + '.', rt + 'x = ' + (t - s) + '.', 'x = ' + (t - s) + ' ÷ ' + rt + ' ≈ ' + m + ' minutes.'] };
  });
  function bagSign(b) { return ['Carry-on limit', b + ' lb']; }
  T('b16-c01', ['carry-on-bag'], '2.1', 1, function (r) {
    var b = r.p([15, 18, 20, 22, 25]);
    return { v: { b: b }, q: 'A made-up airline says a carry-on can weigh at most ' + b + ' lb. Which inequality shows the allowed weights w?', ov: { sign: bagSign(b) },
      a: '0 ≤ w ≤ ' + b, why: '"At most ' + b + '" includes ' + b + ', and a weight cannot be negative: 0 ≤ w ≤ ' + b + '.',
      w: [['w ≥ ' + b, '"At most" means no more than.'], ['0 &lt; w &lt; ' + b, 'Exactly ' + b + ' lb is allowed.'], ['w = ' + b, 'Anything up to ' + b + ' lb is allowed.']],
      h: '"At most" is ≤.', sol: ['At most ' + b + ': w ≤ ' + b + '.', 'Not negative: w ≥ 0.', '0 ≤ w ≤ ' + b + '.'] };
  });
  T('b16-c02', ['carry-on-bag'], '2.6', 1, function (r) {
    var s = r.p([6, 8, 10]), w = r.p([1, 2, 3]), b = r.p([15, 18, 20, 22]), n = Math.floor((b - s) / w); if ((b - s) % w === 0 || n < 1) return null;
    return { v: { s: s, w: w, b: b }, q: 'The bag weighs ' + s + ' lb before books go in. Each book weighs ' + w + ' lb. The limit is ' + b + ' lb. What is the most books you can add?', ov: { sign: bagSign(b), plate: ['Bag: ' + s + ' lb', 'Book: ' + w + ' lb each'] },
      a: n + ' books', why: s + ' + ' + w + 'n ≤ ' + b + ' → n ≤ ' + rnd((b - s) / w, 2) + '. Round down: ' + n + '.',
      w: [[(n + 1) + ' books', 'That makes ' + (s + w * (n + 1)) + ' lb.'], [Math.floor(b / w) + ' books', 'The bag already weighs ' + s + ' lb.'], [(b - s) + ' books', 'That is pounds. Divide by ' + w + '.']],
      h: 'Bag + books ≤ limit.', sol: [s + ' + ' + w + 'n ≤ ' + b + '.', w + 'n ≤ ' + (b - s) + '.', 'n ≤ ' + rnd((b - s) / w, 2) + ': ' + n + ' books.'] };
  });
  T('b16-c03', ['carry-on-bag'], '2.2', 1, function (r) {
    var b = r.p([18, 20, 22, 25]), s = r.i(9, 16); if (s >= b) return null;
    return { v: { b: b, s: s }, q: 'The carry-on limit is ' + b + ' lb, and the bag weighs ' + s + ' lb now. How much more weight can you add?', ov: { sign: bagSign(b), plate: 'Bag: ' + s + ' lb' },
      a: 'Up to ' + (b - s) + ' lb', why: s + ' + x ≤ ' + b + ' → x ≤ ' + (b - s) + '.',
      w: [['Up to ' + (b + s) + ' lb', 'Subtract the bag\'s weight.'], ['At least ' + (b - s) + ' lb', 'The limit is a maximum.'], ['Up to ' + b + ' lb', 'The bag already weighs ' + s + ' lb.']],
      h: 'Limit − what is there.', sol: [s + ' + x ≤ ' + b + '.', 'x ≤ ' + (b - s) + ' lb.'] };
  });
  T('b16-c04', ['carry-on-bag'], '2.6', 1, function (r) {
    var b = r.p([15, 18, 20]), w = r.i(b + 1, 26);
    return { v: { b: b, w: w }, q: 'The carry-on limit is ' + b + ' lb. The bag weighs ' + w + ' lb. What is the least weight you must take out?', ov: { sign: bagSign(b), plate: 'Bag: ' + w + ' lb' },
      a: (w - b) + ' lb', why: w + ' − x ≤ ' + b + ' → x ≥ ' + (w - b) + '.',
      w: [[(w + b) + ' lb', 'Subtract the limit from the bag\'s weight.'], [(w - b + 1) + ' lb', 'Exactly ' + b + ' lb is allowed.'], [b + ' lb', 'You need to remove only the extra.']],
      h: 'How much over the limit is it?', sol: [w + ' − x ≤ ' + b + '.', 'x ≥ ' + (w - b) + ' lb.'] };
  });
  T('b16-c05', ['carry-on-bag'], '2.4', 2, function (r) {
    var H = r.p([21, 22]), Wd = r.p([14, 15]), D = r.p([8, 9]), a = r.p([20, 21, 22, 23]), c = r.p([13, 14, 15, 16]), e = r.p([8, 9, 10]);
    var bad = []; if (a > H) bad.push('too tall'); if (c > Wd) bad.push('too wide'); if (e > D) bad.push('too deep');
    var A = bad.length ? 'No: ' + bad.join(' and ') : 'Yes, it fits all three', opts = ['Yes, it fits all three', 'No: too tall', 'No: too wide', 'No: too deep', 'No: too tall and too wide', 'No: too wide and too deep', 'No: too tall and too deep', 'No: too tall and too wide and too deep'].filter(function (x) { return x !== A; });
    return { v: { H: H, W: Wd, D: D, a: a, c: c, e: e }, q: 'A made-up airline allows bags up to ' + H + ' in. tall, ' + Wd + ' in. wide, and ' + D + ' in. deep. A bag is ' + a + ' × ' + c + ' × ' + e + ' in. (tall × wide × deep). Does it fit?', ov: { sign: ['Max size', H + ' × ' + Wd + ' × ' + D + ' in.'], plate: ['Bag', a + ' × ' + c + ' × ' + e + ' in.'] },
      a: A, why: 'Tall: ' + a + (a <= H ? ' ≤ ' : ' &gt; ') + H + '. Wide: ' + c + (c <= Wd ? ' ≤ ' : ' &gt; ') + Wd + '. Deep: ' + e + (e <= D ? ' ≤ ' : ' &gt; ') + D + '. All three must be true (AND).',
      w: [r.p(opts.slice(0, 4)), r.p(opts.slice(4, 6)), opts[6]].concat([opts[0]]).map(function (x) { return [x, 'Check each one: ' + a + ' vs ' + H + ', ' + c + ' vs ' + Wd + ', ' + e + ' vs ' + D + '.']; }),
      h: 'Compare each measurement with its limit. Equal is OK.', sol: ['Tall: ' + a + ' ≤ ' + H + '? ' + (a <= H ? 'Yes.' : 'No.'), 'Wide: ' + c + ' ≤ ' + Wd + '? ' + (c <= Wd ? 'Yes.' : 'No.'), 'Deep: ' + e + ' ≤ ' + D + '? ' + (e <= D ? 'Yes.' : 'No.'), A + '.'] };
  });
  T('b16-c06', ['carry-on-bag'], '5.6', 2, function (r) {
    var s = r.p([6, 8, 10]), v = r.p([8, 10, 12]), w = r.p([1, 2]), u = r.p([1, 2, 3]), b = r.p([18, 20, 22]), A = Math.floor((b - s) / w), V = Math.floor(v / u), n = Math.min(A, V); if (A === V) return null;
    return { v: { s: s, v: v, w: w, u: u, b: b }, q: 'The bag weighs ' + s + ' lb and has ' + v + ' L of space left. Each item weighs ' + w + ' lb and takes ' + u + ' L. The limit is ' + b + ' lb. What is the most items you can add?', ov: { sign: bagSign(b), plate: ['Bag: ' + s + ' lb', 'Space: ' + v + ' L'] },
      a: n + ' items', why: 'Weight: ' + s + ' + ' + w + 'n ≤ ' + b + ' → n ≤ ' + A + '. Space: ' + u + 'n ≤ ' + v + ' → n ≤ ' + V + '. Both must hold: ' + n + '.',
      w: [[Math.max(A, V) + ' items', 'Both limits apply. Use the smaller.'], [(A + V) + ' items', 'Do not add the limits. Use the smaller one.'], [(n + 1) + ' items', 'That breaks one of the limits.']],
      h: 'Find the weight limit and the space limit. Which is smaller?', sol: ['Weight: n ≤ ' + rnd((b - s) / w, 2) + ' → ' + A + '.', 'Space: n ≤ ' + rnd(v / u, 2) + ' → ' + V + '.', 'Both: ' + n + ' items.'] };
  });
  T('b16-v01', ['school-vans'], '2.6', 1, function (r) {
    var n = r.i(25, 61), s = r.p([6, 7, 8]), k = Math.ceil(n / s); if (n % s === 0) return null;
    return { v: { n: n, s: s }, q: n + ' students are going on a field trip. Each van has ' + s + ' seats for students. How many vans are needed?', ov: { card: [n + ' students', s + ' student seats a van'] },
      a: k + ' vans', why: n + ' ÷ ' + s + ' ≈ ' + rnd(n / s, 2) + '. A part of a van still needs a whole van: ' + k + '.',
      w: [[(k - 1) + ' vans', 'That leaves ' + (n - s * (k - 1)) + ' students behind.'], [rnd(n / s, 2) + ' vans', 'Vans are whole: round up.'], [(n - s) + ' vans', 'Divide, do not subtract.']],
      h: 'Divide, then round UP.', sol: [n + ' ÷ ' + s + ' ≈ ' + rnd(n / s, 2) + '.', 'Round up: ' + k + ' vans.'] };
  });
  T('b16-v02', ['school-vans'], '1.1', 1, function (r) {
    var s = r.p([6, 7, 8, 9, 10]);
    return { v: { s: s }, q: 'Each of the 3 vans in the picture has ' + s + ' seats for students. What is the most students they can carry?', ov: { card: s + ' student seats a van' },
      a: 3 * s + ' students', why: '3 vans × ' + s + ' seats = ' + 3 * s + '.',
      w: [[(s + 3) + ' students', 'Multiply: 3 × ' + s + '.'], [s + ' students', 'That is one van.'], [4 * s + ' students', 'Count the vans: 3.']],
      h: 'Count the vans.', sol: ['3 vans.', '3 × ' + s + ' = ' + 3 * s + ' students.'] };
  });
  T('b16-v03', ['school-vans'], '2.6', 2, function (r) {
    var s = r.p([6, 7, 8]), n = r.i(26, 60), k = Math.ceil(n / s) - 3; if (k < 1 || n % s === 0) return null;
    return { v: { s: s, n: n }, q: 'The 3 vans in the picture each have ' + s + ' student seats. ' + n + ' students are going. How many MORE vans are needed?', ov: { card: [n + ' students', s + ' student seats a van'] },
      a: k + ' more vans', why: n + ' ÷ ' + s + ' ≈ ' + rnd(n / s, 2) + ' → ' + (k + 3) + ' vans in all. 3 are here, so ' + k + ' more.',
      w: [[(k + 3) + ' more vans', 'That is the total. 3 vans are already here.'], [(k - 1 > 0 ? k - 1 : k + 1) + ' more vans', 'Round up: ' + (k + 3) + ' vans in all.'], [Math.ceil((n - 3) / s) + ' more vans', 'The 3 vans hold ' + 3 * s + ' students, not 3.']],
      h: 'Total vans needed, minus the 3 you have.', sol: ['Total: ' + n + ' ÷ ' + s + ' ≈ ' + rnd(n / s, 2) + ' → ' + (k + 3) + '.', 'More: ' + (k + 3) + ' − 3 = ' + k + '.'] };
  });
  T('b16-v04', ['school-vans'], '2.3', 1, function (r) {
    var b = r.p([500, 650, 800]), f = r.p([50, 100]), rt = r.p([75, 100, 125]), n = Math.floor((b - f) / rt); if ((b - f) % rt === 0) return null;
    return { v: { b: b, f: f, r: rt }, q: 'The trip budget is ' + M(b) + '. There is a ' + M(f) + ' fixed cost, and each van costs ' + M(rt) + '. What is the most vans the trip can afford?', ov: { card: ['Budget ' + M(b), 'Van ' + M(rt) + ' each'] },
      a: n + ' vans', why: f + ' + ' + rt + 'v ≤ ' + b + ' → v ≤ ' + rnd((b - f) / rt, 2) + '. Round down: ' + n + '.',
      w: [[(n + 1) + ' vans', 'That costs ' + M(f + rt * (n + 1)) + '.'], [Math.floor(b / rt) + ' vans', 'Pay the ' + M(f) + ' fixed cost first.'], [rnd((b - f) / rt, 2) + ' vans', 'Vans are whole: round down.'], [(b - f) + ' vans', 'That is dollars left. Divide by ' + M(rt) + '.']],
      h: 'Fixed cost + vans ≤ budget.', sol: [f + ' + ' + rt + 'v ≤ ' + b + '.', rt + 'v ≤ ' + (b - f) + '.', 'v ≤ ' + rnd((b - f) / rt, 2) + ': ' + n + ' vans.'] };
  });
  T('b16-v05', ['school-vans'], '1.1', 1, function (r) {
    var s = r.p([6, 7, 8, 9]), n = r.i(10, 3 * s - 1);
    return { v: { s: s, n: n }, q: 'The 3 vans in the picture each have ' + s + ' student seats. ' + n + ' students already have seats. How many seats are left?', ov: { card: [s + ' student seats a van', n + ' seats taken'] },
      a: (3 * s - n) + ' seats', why: '3 × ' + s + ' − ' + n + ' = ' + 3 * s + ' − ' + n + ' = ' + (3 * s - n) + '.',
      w: [[(s - n > 0 ? s - n : 3 * s + n) + ' seats', s - n > 0 ? 'There are 3 vans.' : 'Subtract the taken seats.'], [(3 * (s - n) > 0 ? 3 * (s - n) : 3 + s - n + 30) + ' seats', 'Find all the seats first: 3 × ' + s + '.'], [(3 * s - n + 3) + ' seats', 'Check: 3 × ' + s + ' = ' + 3 * s + '.']],
      h: 'All seats − taken seats.', sol: ['All seats: 3 × ' + s + ' = ' + 3 * s + '.', 'Left: ' + 3 * s + ' − ' + n + ' = ' + (3 * s - n) + '.'] };
  });
  T('b16-v06', ['school-vans'], '5.6', 2, function (r) {
    var n = r.i(25, 50), s = r.p([6, 7, 8]), rt = r.p([80, 100, 120]), b = r.p([400, 500, 600, 700, 800]); if (n % s === 0) return null; var V = Math.ceil(n / s), C = V * rt, Vf = V - 1;
    function say(ok, v) { return (ok ? 'Yes: ' : 'No: ') + v + ' vans cost ' + M(v * rt); }
    return { v: { n: n, s: s, r: rt, b: b }, q: n + ' students are going, with ' + s + ' student seats per van. Each van costs ' + M(rt) + ', and the van budget is ' + M(b) + '. Can they afford enough vans?', ov: { card: [n + ' students · ' + s + ' a van', M(rt) + ' a van · budget ' + M(b)] },
      a: say(C <= b, V), why: 'Vans: ' + n + ' ÷ ' + s + ' ≈ ' + rnd(n / s, 2) + ' → ' + V + '. Cost: ' + V + ' × ' + rt + ' = ' + M(C) + (C <= b ? ' ≤ ' : ' &gt; ') + M(b) + '.',
      w: [[say(Vf * rt <= b, Vf), 'You rounded down: ' + Vf + ' vans leave students behind.'], [say(C > b, V), 'Compare ' + M(C) + ' with ' + M(b) + '.'], [say((V + 1) * rt <= b, V + 1), V + ' vans are enough.']],
      h: 'How many vans? Then what do they cost?', sol: [n + ' ÷ ' + s + ' ≈ ' + rnd(n / s, 2) + ' → ' + V + ' vans.', V + ' × ' + rt + ' = ' + M(C) + '.', M(C) + (C <= b ? ' ≤ ' : ' &gt; ') + M(b) + ': ' + (C <= b ? 'yes.' : 'no.')] };
  });
  T('b16-m01', ['lawn-mowing'], '2.6', 2, function (r) {
    var p = r.p([25, 30, 35]), c = r.p([3, 5, 7]), f = r.p([20, 40, 60]), g = r.p([100, 150, 200, 250]), m = p - c, n = Math.ceil((g + f) / m); if ((g + f) % m === 0) return null;
    return { v: { p: p, c: c, f: f, g: g }, q: 'A teen charges ' + M(p) + ' a lawn, spends ' + M(c) + ' a lawn on gas, and paid ' + M(f) + ' for supplies. How many lawns to make at least ' + M(g) + ' profit?', ov: { card: [M(p) + ' a lawn', 'Goal: ' + M(g) + ' profit'] },
      a: n + ' lawns', why: m + 'n − ' + f + ' ≥ ' + g + ' → n ≥ ' + rnd((g + f) / m, 2) + '. Round up: ' + n + '.',
      w: [[Math.ceil(g / m) + ' lawns', 'Pay back the ' + M(f) + ' supplies too.'], [Math.ceil((g + f) / p) + ' lawns', 'Each lawn costs ' + M(c) + ' in gas.'], [(n - 1) + ' lawns', 'You rounded down; that is short of the goal.']],
      h: 'Profit = (' + p + ' − ' + c + ')n − ' + f + '.', sol: ['Per lawn: ' + p + ' − ' + c + ' = ' + m + '.', m + 'n − ' + f + ' ≥ ' + g + '.', m + 'n ≥ ' + (g + f) + '.', 'n ≥ ' + rnd((g + f) / m, 2) + ': ' + n + ' lawns.'] };
  });
  T('b16-m02', ['lawn-mowing'], '2.2', 1, function (r) {
    var t = r.p([30, 40, 45]), s = r.p([15, 30, 45]), b = r.p([180, 240, 300]), n = Math.floor((b - s) / t); if ((b - s) % t === 0) return null;
    return { v: { t: t, s: s, b: b }, q: 'Each lawn takes ' + t + ' minutes. Travel and setup take ' + s + ' minutes in all. There are ' + b + ' minutes free. How many whole lawns fit?', ov: { card: [t + ' min a lawn', b + ' min free'] },
      a: n + ' lawns', why: s + ' + ' + t + 'n ≤ ' + b + ' → n ≤ ' + rnd((b - s) / t, 2) + '. Round down: ' + n + '.',
      w: [[(n + 1) + ' lawns', 'That takes ' + (s + t * (n + 1)) + ' minutes.'], [Math.floor(b / t) + ' lawns', 'Take out the ' + s + ' minutes of setup.'], [rnd((b - s) / t, 2) + ' lawns', 'Whole lawns only: round down.']],
      h: 'Setup + lawns ≤ time.', sol: [s + ' + ' + t + 'n ≤ ' + b + '.', t + 'n ≤ ' + (b - s) + '.', 'n ≤ ' + rnd((b - s) / t, 2) + ': ' + n + ' lawns.'] };
  });
  T('b16-m03', ['lawn-mowing'], '4.6', 1, function (r) {
    var p = r.p([25, 30, 35]), c = r.p([3, 5, 7]), f = r.p([20, 40, 60]), m = p - c;
    return { v: { p: p, c: c, f: f }, q: 'A teen charges ' + M(p) + ' a lawn, spends ' + M(c) + ' a lawn on gas, and paid ' + M(f) + ' for supplies. Which function gives the profit P for n lawns?', ov: { card: M(p) + ' a lawn' },
      a: 'P(n) = ' + m + 'n − ' + f, why: 'Each lawn earns ' + p + ' − ' + c + ' = ' + m + '. Supplies are paid once: − ' + f + '.',
      w: [['P(n) = ' + p + 'n − ' + f, 'Subtract the ' + M(c) + ' gas per lawn.'], ['P(n) = ' + m + 'n + ' + f, 'Supplies are a cost.'], ['P(n) = ' + f + 'n − ' + m, 'The ' + M(f) + ' is paid once.']],
      h: '(price − cost per lawn) × n − one-time cost.', sol: ['Per lawn: ' + m + '.', 'P(n) = ' + m + 'n − ' + f + '.'] };
  });
  T('b16-m04', ['lawn-mowing'], '2.3', 1, function (r) {
    var p = r.p([25, 30, 35]), c = r.p([3, 5, 7]), f = r.p([40, 60, 90, 120]), m = p - c, n = Math.ceil(f / m); if (f % m === 0) return null;
    return { v: { p: p, c: c, f: f }, q: 'A teen charges ' + M(p) + ' a lawn and spends ' + M(c) + ' a lawn on gas. Supplies cost ' + M(f) + '. What is the fewest lawns to avoid losing money?', ov: { card: M(p) + ' a lawn' },
      a: n + ' lawns', why: m + 'n − ' + f + ' ≥ 0 → n ≥ ' + rnd(f / m, 2) + '. Round up: ' + n + '.',
      w: [[(n - 1) + ' lawns', 'That still loses ' + M(f - m * (n - 1)) + '.'], [Math.ceil(f / p) + ' lawns', 'Each lawn earns only ' + M(m) + ' after gas.'], [rnd(f / m, 2) + ' lawns', 'Whole lawns: round up.'], [f + ' lawns', 'That is dollars. Divide by ' + M(m) + '.']],
      h: 'Profit ≥ 0.', sol: [m + 'n − ' + f + ' ≥ 0.', 'n ≥ ' + rnd(f / m, 2) + '.', 'Round up: ' + n + ' lawns.'] };
  });
  T('b16-m05', ['lawn-mowing'], '2.3', 1, function (r) {
    var p = r.p([25, 30, 35]), rt = r.p([12, 15, 18]), h = r.p([4, 6, 8]), n = Math.ceil(rt * h / p); if ((rt * h) % p === 0) return null;
    return { v: { p: p, r: rt, h: h }, q: 'Mowing pays ' + M(p) + ' a lawn. Another job pays ' + M(rt) + ' an hour for ' + h + ' hours. How many lawns earn at least as much?', ov: { card: M(p) + ' a lawn' },
      a: n + ' lawns', why: 'The other job: ' + rt + ' × ' + h + ' = ' + M(rt * h) + '. ' + p + 'n ≥ ' + rt * h + ' → n ≥ ' + rnd(rt * h / p, 2) + '. Round up: ' + n + '.',
      w: [[(n - 1) + ' lawns', 'That earns ' + M(p * (n - 1)) + ', less than ' + M(rt * h) + '.'], [Math.ceil(rt / p * 1) + ' lawns', 'Compare with all ' + h + ' hours: ' + M(rt * h) + '.'], [rnd(rt * h / p, 2) + ' lawns', 'Whole lawns: round up.']],
      h: 'Find what the other job pays in all.', sol: ['Other job: ' + rt + ' × ' + h + ' = ' + M(rt * h) + '.', p + 'n ≥ ' + rt * h + '.', 'n ≥ ' + rnd(rt * h / p, 2) + ': ' + n + ' lawns.'] };
  });
  T('b16-m06', ['lawn-mowing'], '5.6', 2, function (r) {
    var t = r.p([30, 40, 45]), p = r.p([20, 25, 30]), b = r.p([120, 180, 240]), g = r.p([80, 120, 160]), lo = Math.ceil(g / p), hi = Math.floor(b / t);
    var A = lo <= hi ? (lo === hi ? 'Exactly ' + lo + ' lawns' : lo + ' to ' + hi + ' lawns') : 'None: not enough time to reach ' + M(g);
    var w = [[Math.floor(g / p) + ' to ' + Math.ceil(b / t) + ' lawns', 'Round the money goal UP and the time limit DOWN.'], [hi + ' to ' + lo + ' lawns', 'The money goal gives the smallest number; time gives the largest.'], ['0 to ' + hi + ' lawns', 'You also need at least ' + M(g) + ': ' + lo + ' lawns or more.'], [lo <= hi ? 'None: not enough time to reach ' + M(g) : lo + ' to ' + (lo + 2) + ' lawns', lo <= hi ? lo + ' lawns fit in ' + b + ' minutes.' : 'Only ' + hi + ' lawns fit in ' + b + ' minutes.']];
    return { v: { t: t, p: p, b: b, g: g }, q: 'Each lawn takes ' + t + ' minutes and earns ' + M(p) + '. The teen has ' + b + ' minutes and wants at least ' + M(g) + '. How many lawns work?', ov: { card: [t + ' min · ' + M(p) + ' a lawn', b + ' min · goal ' + M(g)] },
      a: A, why: 'Money: ' + p + 'n ≥ ' + g + ' → n ≥ ' + lo + '. Time: ' + t + 'n ≤ ' + b + ' → n ≤ ' + hi + '. ' + A + '.', w: w,
      h: 'One inequality for money, one for time.', sol: ['Money: n ≥ ' + rnd(g / p, 2) + ' → ' + lo + '.', 'Time: n ≤ ' + rnd(b / t, 2) + ' → ' + hi + '.', A + '.'] };
  });

  /* ================= BANK 06 (batch 17): lockers, vending, smoothie job, function machine, car wash, movie tickets ================= */
  function fnCh(yes, rs) { return yes ? ['Yes: each input has exactly one output', rs] : ['No: one input has two outputs', rs]; }
  var FNW = { y1: ['No: one input has two outputs', 'Check: does any ONE input go to two outputs?'], y2: ['No: two inputs share an output', 'Sharing an output is allowed. Only one input with two outputs breaks a function.'], y3: ['Yes, but only if every output is different', 'Outputs may repeat in a function.'], n1: ['Yes: each input has exactly one output', 'One input goes to two outputs here.'], n2: ['Yes: two outputs are fine', 'A function gives each input only ONE output.'], n3: ['No: two inputs share an output', 'Sharing is not the problem. The problem is one input with two outputs.'] };
  T('b17-k01', ['school-lockers'], '3.1', 1, function (r) {
    var n = r.i(3, 10);
    return { v: { n: n }, q: n + ' students each get exactly one locker, and no two share. Is student → locker a function?', ov: { card: n + ' students · 1 locker each' },
      a: 'Yes: each input has exactly one output', why: 'Each student (input) has exactly one locker (output). That is a function.', w: [FNW.y1, FNW.y2, FNW.y3],
      h: 'Does any student have two lockers?', sol: ['Input: a student. Output: a locker.', 'Every student has exactly one locker.', 'So it is a function.'] };
  });
  T('b17-k02', ['school-lockers'], '3.1', 1, function (r) {
    var a = r.i(101, 104), b = r.i(106, 110);
    return { v: { a: a, b: b }, q: 'One student is assigned BOTH locker ' + a + ' and locker ' + b + '. Is student → locker a function?', ov: { card: 'One student: ' + a + ' and ' + b },
      a: 'No: one input has two outputs', why: 'One student (input) goes to two lockers (outputs). A function allows only one output per input.', w: [FNW.n1, FNW.n2, FNW.n3],
      h: 'Look for an input with two outputs.', sol: ['Input: the student.', 'Outputs: ' + a + ' and ' + b + '.', 'Two outputs for one input: not a function.'] };
  });
  T('b17-k03', ['school-lockers'], '3.1', 2, function (r) {
    var n = r.i(3, 10);
    return { v: { n: n }, q: n + ' students each have one locker, but two of them share the same locker. Is student → locker still a function?', ov: { card: n + ' students · 2 share a locker' },
      a: 'Yes: each input has exactly one output', why: 'Each student still has exactly one locker. Two inputs sharing an output is allowed.', w: [FNW.y1, FNW.y2, FNW.y3],
      h: 'Does any ONE student have two lockers?', sol: ['Every student has one locker.', 'Two students sharing a locker is two inputs with the same output: allowed.', 'It is a function.'] };
  });
  T('b17-k04', ['school-lockers'], '3.3', 1, function (r) {
    var n = r.i(3, 9);
    return { v: { n: n }, q: 'The lockers are numbered 101 to 110. The first ' + n + ' are assigned. Which locker numbers are assigned?', ov: { card: 'First ' + n + ' assigned' },
      a: '101 through ' + (100 + n), why: 'Start at 101 and count ' + n + ' lockers: 101 to ' + (100 + n) + '.',
      w: [['101 through ' + (101 + n), 'That is ' + (n + 1) + ' lockers.'], ['100 through ' + (100 + n), 'The first locker is 101.'], ['101 through 110', 'Only the first ' + n + ' are assigned.']],
      h: 'Count ' + n + ' lockers starting at 101.', sol: ['First: 101.', 'Last: 100 + ' + n + ' = ' + (100 + n) + '.', '101 through ' + (100 + n) + '.'] };
  });
  T('b17-k05', ['school-lockers'], '3.2', 1, function (r) {
    var n = r.i(3, 10);
    return { v: { n: n }, q: 'Student 1 gets locker 101, student 2 gets 102, and so on. So L(s) = 100 + s. What is L(' + n + ')?', ov: { card: 'L(s) = 100 + s' },
      a: String(100 + n), why: 'L(' + n + ') = 100 + ' + n + ' = ' + (100 + n) + '.',
      w: [[String(101 + n), 'Plug in: 100 + ' + n + '.'], [String(100 * n), 'Add ' + n + '; do not multiply.'], [String(99 + n), 'L(1) = 101, so L(' + n + ') = 100 + ' + n + '.']],
      h: 'Replace s with ' + n + '.', sol: ['L(' + n + ') = 100 + ' + n + '.', '= ' + (100 + n) + '.'] };
  });
  T('b17-k06', ['school-lockers'], '3.5', 1, function (r) {
    var n = r.i(3, 10);
    return { v: { n: n }, q: 'Start at locker 101 and count ' + n + ' lockers in a row, counting 101 as the first. What number is the last locker?', ov: { card: 'Count ' + n + ' lockers' },
      a: String(100 + n), why: 'The k-th locker is 100 + k. The ' + n + 'th is ' + (100 + n) + '.',
      w: [[String(101 + n), '101 is the first one, so stop at 100 + ' + n + '.'], [String(99 + n), 'That is ' + (n - 1) + ' lockers.'], [String(110), 'Count only ' + n + '.']],
      h: 'Locker k is 100 + k.', sol: ['1st: 101, 2nd: 102, …', n + 'th: 100 + ' + n + ' = ' + (100 + n) + '.'] };
  });
  T('b17-m01', ['vending-machine-broken'], '3.1', 1, function (r) {
    var n = r.i(3, 10);
    return { v: { n: n }, q: 'A machine has ' + n + ' buttons. Each button always gives one certain snack. Is button → snack a function?', ov: { card: n + ' buttons · 1 snack each' },
      a: 'Yes: each input has exactly one output', why: 'Every button (input) always gives the same one snack (output).', w: [FNW.y1, FNW.y2, FNW.y3],
      h: 'Can one button give two different snacks?', sol: ['Input: button. Output: snack.', 'Each button gives one snack every time.', 'Function.'] };
  });
  T('b17-m02', ['vending-machine-broken'], '3.1', 1, function (r) {
    var A = r.p(['A1', 'B2', 'C3', 'D4']);
    return { v: { A: A }, q: 'Imagine button ' + A + ' sometimes gives chips and sometimes gives cookies. Is button → snack a function?', ov: { card: 'Button ' + A + ': chips OR cookies?' },
      a: 'No: one input has two outputs', why: 'Button ' + A + ' (one input) can give two different snacks (outputs). Not a function.', w: [FNW.n1, FNW.n2, FNW.n3],
      h: 'Does one button give two different results?', sol: ['Input ' + A + ' → chips.', 'Input ' + A + ' → cookies.', 'One input, two outputs: not a function.'] };
  });
  T('b17-m03', ['vending-machine-broken'], '3.1', 2, function (r) {
    var A = r.p(['D1', 'D2', 'D3']), B = r.p(['D5', 'D6', 'D7']);
    return { v: { A: A }, q: 'Buttons ' + A + ' and ' + B + ' both give the same bottle of water. Every button gives one snack. Is button → snack a function?', ov: { card: A + ' and ' + B + ': water' },
      a: 'Yes: each input has exactly one output', why: 'Two buttons sharing an output is fine. Each button still gives one item.', w: [FNW.y1, FNW.y2, FNW.y3],
      h: 'Is the problem two INPUTS with one output, or one input with two outputs?', sol: ['Each button gives one item.', 'Two inputs with the same output is allowed.', 'Function.'] };
  });
  T('b17-m04', ['vending-machine-broken'], '3.2', 1, function (r) {
    var p = r.p([1.25, 1.5, 1.75, 2, 2.5]), n = r.i(2, 6);
    return { v: { p: p, n: n }, q: 'A snack costs ' + M(p) + '. C(n) = ' + p + 'n is the cost of n snacks. Find C(' + n + ').', ov: { card: 'Snacks ' + M(p) + ' each' },
      a: M(p * n), why: 'C(' + n + ') = ' + p + ' × ' + n + ' = ' + M(p * n) + '.',
      w: [[M(p + n), 'Multiply; do not add.'], [M(p * (n - 1)), 'That is ' + (n - 1) + ' snacks.'], [M(p * n + p), 'That is ' + (n + 1) + ' snacks.']],
      h: 'Replace n with ' + n + '.', sol: ['C(' + n + ') = ' + p + '(' + n + ').', '= ' + M(p * n) + '.'] };
  });
  T('b17-m05', ['vending-machine-broken'], '3.3', 1, function (r) {
    var n = r.i(3, 10);
    return { v: { n: n }, q: 'There are ' + n + ' bags of one snack left. What is the domain for the number of bags you could buy?', ov: { card: n + ' bags left' },
      a: 'Whole numbers 0 through ' + n, why: 'You can buy 0, 1, 2, … up to ' + n + ' bags. Never a part of a bag, never more than ' + n + '.',
      w: [['All numbers from 0 to ' + n, 'You cannot buy part of a bag: whole numbers only.'], ['Whole numbers 1 through ' + n, 'Buying 0 bags is possible.'], ['Whole numbers 0 and up', 'Only ' + n + ' are left.']],
      h: 'Smallest? Largest? Whole or parts?', sol: ['Smallest: 0. Largest: ' + n + '.', 'Only whole bags.', 'Domain: 0, 1, …, ' + n + '.'] };
  });
  T('b17-m06', ['vending-machine-broken'], '2.2', 1, function (r) {
    var b = r.p([5, 7, 10, 12]), p = r.p([1.25, 1.5, 1.75, 2.5]), n = Math.floor(b / p + 1e-9); if (Math.abs(b / p - Math.round(b / p)) < 1e-9) return null;
    return { v: { b: b, p: p }, q: 'You have ' + M(b) + '. Drinks are ' + M(p) + ' each. What is the most drinks you can buy?', ov: { card: ['You have ' + M(b), 'Drinks ' + M(p)] },
      a: n + ' drinks', why: p + 'n ≤ ' + b + ' → n ≤ ' + rnd(b / p, 2) + '. Round down: ' + n + '.',
      w: [[(n + 1) + ' drinks', 'That costs ' + M(p * (n + 1)) + '.'], [rnd(b / p, 2) + ' drinks', 'Whole drinks only.'], [Math.floor(b - p) + ' drinks', 'Divide; do not subtract.']],
      h: 'Write ' + p + 'n ≤ ' + b + '.', sol: [p + 'n ≤ ' + b + '.', 'n ≤ ' + rnd(b / p, 2) + '.', 'Round down: ' + n + '.'] };
  });
  T('b17-w01', ['smoothie-shop-job'], '3.2', 1, function (r) {
    var rt = r.p([12, 13, 14, 15, 16, 18]), h = r.p([2, 3, 4, 5, 6, 8]);
    return { v: { r: rt, h: h }, q: 'A smoothie shop job pays ' + M(rt) + ' an hour, so P(h) = ' + rt + 'h. Find P(' + h + ').', ov: { card: 'Pay: ' + M(rt) + ' an hour' },
      a: M(rt * h), why: 'P(' + h + ') = ' + rt + ' × ' + h + ' = ' + M(rt * h) + '.',
      w: [[M(rt + h), 'Multiply.'], [M(rt * (h + 1)), 'That is ' + (h + 1) + ' hours.'], [M(rt * h / 2), 'Use all ' + h + ' hours.']],
      h: 'Replace h with ' + h + '.', sol: ['P(' + h + ') = ' + rt + '(' + h + ') = ' + M(rt * h) + '.'] };
  });
  T('b17-w02', ['smoothie-shop-job'], '4.1', 1, function (r) {
    var rt = r.p([12, 13, 14, 15, 16, 18]), h = r.p([3, 4, 5, 6, 8]);
    return { v: { r: rt }, q: 'A worker earns ' + M(rt) + ' an hour. On a graph of pay (y) against hours (x), what is the slope?', ov: { card: 'Pay: ' + M(rt) + ' an hour' },
      a: rt + ' dollars per hour', why: 'Each extra hour adds ' + M(rt) + ': slope = ' + rt + '.',
      w: [[rt * h + ' dollars per hour', 'That is the pay for ' + h + ' hours, not the rate.'], [rnd(1 / rt, 3) + ' dollars per hour', 'Pay ÷ hours, not hours ÷ pay.'], ['0 dollars per hour', 'Pay goes up each hour.']],
      h: 'How much does pay go up each hour?', sol: ['Each hour adds ' + M(rt) + '.', 'Slope = ' + rt + '.'] };
  });
  T('b17-w03', ['smoothie-shop-job'], '1.3', 1, function (r) {
    var rt = r.p([12, 13, 14, 15, 16, 18]), h = r.p([2, 3, 4, 5, 6, 8]), tot = rt * h;
    return { v: { r: rt, h: h }, q: 'A worker earns ' + M(rt) + ' an hour and was paid ' + M(tot) + '. How many hours did they work?', ov: { card: ['Pay: ' + M(rt) + ' an hour', 'Paid: ' + M(tot)] },
      a: h + ' hours', why: rt + 'h = ' + tot + ' → h = ' + tot + ' ÷ ' + rt + ' = ' + h + '.',
      w: [[(tot - rt) + ' hours', 'Divide; do not subtract.'], [rt * tot + ' hours', 'Divide; do not multiply.'], [(h + 1) + ' hours', 'Check: ' + rt + ' × ' + (h + 1) + ' = ' + rt * (h + 1) + '.']],
      h: 'Solve ' + rt + 'h = ' + tot + '.', sol: [rt + 'h = ' + tot + '.', 'h = ' + tot + ' ÷ ' + rt + ' = ' + h + '.'] };
  });
  T('b17-w04', ['smoothie-shop-job'], '4.2', 1, function (r) {
    var rt = r.p([12, 13, 14, 15, 16, 18]), t = r.p([5, 10, 15, 20]);
    return { v: { r: rt, t: t }, q: 'A worker earns ' + M(rt) + ' an hour plus ' + M(t) + ' in tips for the whole shift. Which function gives earnings for h hours?', ov: { card: [M(rt) + ' an hour', '+ ' + M(t) + ' tips a shift'] },
      a: 'P(h) = ' + rt + 'h + ' + t, why: 'The hourly part grows with h: ' + rt + 'h. Tips are a one-time ' + t + '.',
      w: [['P(h) = ' + t + 'h + ' + rt, 'Tips are per shift, not per hour.'], ['P(h) = ' + (rt + t) + 'h', 'Tips are not paid every hour.'], ['P(h) = ' + rt + 'h − ' + t, 'Tips add to pay.']],
      h: 'Rate × hours + one-time amount.', sol: ['Hourly: ' + rt + 'h.', 'Tips: + ' + t + '.', 'P(h) = ' + rt + 'h + ' + t + '.'] };
  });
  T('b17-w05', ['smoothie-shop-job'], '2.2', 1, function (r) {
    var rt = r.p([12, 13, 14, 15, 16, 18]), g = r.p([50, 75, 100, 120, 150]), n = Math.ceil(g / rt); if (g % rt === 0) return null;
    return { v: { r: rt, g: g }, q: 'A worker earns ' + M(rt) + ' an hour. What is the fewest whole hours to earn at least ' + M(g) + '?', ov: { card: ['Pay: ' + M(rt) + ' an hour', 'Goal: ' + M(g)] },
      a: n + ' hours', why: rt + 'h ≥ ' + g + ' → h ≥ ' + rnd(g / rt, 2) + '. Round up: ' + n + '.',
      w: [[(n - 1) + ' hours', 'That earns only ' + M(rt * (n - 1)) + '.'], [rnd(g / rt, 2) + ' hours', 'Whole hours: round up.'], [(g - rt) + ' hours', 'Divide; do not subtract.']],
      h: 'Write ' + rt + 'h ≥ ' + g + '.', sol: [rt + 'h ≥ ' + g + '.', 'h ≥ ' + rnd(g / rt, 2) + '.', 'Round up: ' + n + ' hours.'] };
  });
  T('b17-w06', ['smoothie-shop-job'], '5.1', 2, function (r) {
    var a = r.p([12, 13, 14]), b = r.p([16, 17, 18]), bo = r.p([12, 18, 24]), x = rnd(bo / (b - a), 2);
    return { v: { a: a, b: b, bo: bo }, q: 'Job A pays ' + M(a) + ' an hour plus a ' + M(bo) + ' bonus each shift. Job B pays ' + M(b) + ' an hour. After how many hours in a shift do they pay the same?', ov: { card: ['A: ' + M(a) + '/hr + ' + M(bo), 'B: ' + M(b) + '/hr'] },
      a: x + ' hours', why: a + 'h + ' + bo + ' = ' + b + 'h → ' + bo + ' = ' + (b - a) + 'h → h = ' + x + '.',
      w: [[rnd(bo / (a + b), 2) + ' hours', 'Subtract the rates: ' + b + ' − ' + a + '.'], [rnd(bo / a, 2) + ' hours', 'Set both jobs equal first.'], [(b - a) + ' hours', 'That is the difference in rates. Divide the bonus by it.']],
      h: 'Set ' + a + 'h + ' + bo + ' = ' + b + 'h.', sol: [a + 'h + ' + bo + ' = ' + b + 'h.', 'Subtract ' + a + 'h: ' + bo + ' = ' + (b - a) + 'h.', 'h = ' + bo + ' ÷ ' + (b - a) + ' = ' + x + '.'] };
  });
  function lin2(a, b) { return a + 'x ' + (b < 0 ? '− ' + (-b) : '+ ' + b); }
  T('b17-f01', ['function-machine'], '3.2', 1, function (r) {
    var a = r.i(2, 5), b = r.p([-5, -4, -3, -2, 2, 3, 4, 5]), x = r.p([-3, -2, -1, 0, 2, 3, 4, 5]), y = a * x + b;
    return { v: { a: a, b: b, x: x }, q: 'The machine\'s rule is f(x) = ' + lin2(a, b) + '. Find f(' + N(x) + ').', ov: { inp: N(x), rule: 'f(x) = ' + lin2(a, b), out: '?' },
      a: N(y), why: 'f(' + N(x) + ') = ' + a + '(' + N(x) + ') ' + (b < 0 ? '− ' + (-b) : '+ ' + b) + ' = ' + N(a * x) + (b < 0 ? ' − ' + (-b) : ' + ' + b) + ' = ' + N(y) + '.',
      w: [[N(a * x - b), 'Watch the sign of ' + N(b) + '.'], [N(a * (x + b)), 'Multiply first, then add.'], [N(a + x + b), 'Multiply ' + a + ' by ' + N(x) + '.'], [N(-y), 'Check the signs.']],
      h: 'Put ' + N(x) + ' in for x.', sol: ['f(' + N(x) + ') = ' + a + '(' + N(x) + ') ' + (b < 0 ? '− ' + (-b) : '+ ' + b) + '.', '= ' + N(a * x) + (b < 0 ? ' − ' + (-b) : ' + ' + b) + ' = ' + N(y) + '.'] };
  });
  T('b17-f02', ['function-machine'], '1.3', 1, function (r) {
    var a = r.i(2, 5), b = r.p([-5, -4, -3, -2, 2, 3, 4, 5]), x = r.p([-3, -2, -1, 0, 2, 3, 4, 5]), y = a * x + b;
    return { v: { a: a, b: b, x: x }, q: 'The rule is f(x) = ' + lin2(a, b) + '. The machine put out ' + N(y) + '. What went in?', ov: { inp: '?', rule: 'f(x) = ' + lin2(a, b), out: N(y) },
      a: 'x = ' + N(x), why: lin2(a, b) + ' = ' + N(y) + ' → ' + a + 'x = ' + N(y - b) + ' → x = ' + N(x) + '.',
      w: [['x = ' + N(a * y + b), 'That runs the machine forward. Work backward.'], ['x = ' + N(rnd((y + b) / a, 2)), (b < 0 ? 'Add ' + (-b) : 'Subtract ' + b) + ' to undo it.'], ['x = ' + N(y - b), 'Then divide by ' + a + '.']],
      h: 'Undo the steps in reverse order.', sol: [lin2(a, b) + ' = ' + N(y) + '.', (b < 0 ? 'Add ' + (-b) : 'Subtract ' + b) + ': ' + a + 'x = ' + N(y - b) + '.', 'Divide by ' + a + ': x = ' + N(x) + '.'] };
  });
  T('b17-f03', ['function-machine'], '3.2', 1, function (r) {
    var x = r.p([-5, -4, -3, -2, -1, 2, 3, 4, 5, 6]);
    return { v: { x: x }, q: 'This machine squares its input: f(x) = x². Find f(' + N(x) + ').', ov: { inp: N(x), rule: 'f(x) = x²', out: '?' },
      a: String(x * x), why: '(' + N(x) + ')² = ' + N(x) + ' × ' + N(x) + ' = ' + x * x + '.' + (x < 0 ? ' A negative times a negative is positive.' : ''),
      w: [[N(-x * x), 'A square is never negative: (' + N(x) + ')(' + N(x) + ') is positive.'], [N(2 * x), 'Squaring is x × x, not 2 × x.'], [String(x * x + 1), 'Check: ' + N(x) + ' × ' + N(x) + '.']],
      h: 'Multiply the input by itself.', sol: ['f(' + N(x) + ') = (' + N(x) + ')².', '= ' + x * x + '.'] };
  });
  T('b17-f04', ['function-machine'], '3.1', 2, function (r) {
    var x = r.i(1, 6);
    return { v: { x: x }, q: 'The squaring machine gets ' + x + ' and then −' + x + '. Both come out as ' + x * x + '. Is it still a function?', ov: { inp: x + ', −' + x, rule: 'f(x) = x²', out: String(x * x) },
      a: 'Yes: each input has exactly one output', why: 'Two inputs share the output ' + x * x + '. That is allowed. Each input still has one output.', w: [FNW.y1, FNW.y2, FNW.y3],
      h: 'Does any ONE input give two outputs?', sol: [x + ' → ' + x * x + '.', '−' + x + ' → ' + x * x + '.', 'Two inputs, one output each: function.'] };
  });
  T('b17-f05', ['function-machine'], '3.3', 1, function (r) {
    var a = r.i(2, 5), b = r.p([-5, -4, -3, -2, 2, 3, 4, 5]), R = [b, a + b, 2 * a + b, 3 * a + b].map(N).join(', ');
    return { v: { a: a, b: b }, q: 'The rule is f(x) = ' + lin2(a, b) + '. The inputs are 0, 1, 2, and 3. What is the range?', ov: { inp: '0, 1, 2, 3', rule: 'f(x) = ' + lin2(a, b), out: '?' },
      a: '{' + R + '}', why: 'f(0) = ' + N(b) + ', f(1) = ' + N(a + b) + ', f(2) = ' + N(2 * a + b) + ', f(3) = ' + N(3 * a + b) + '. The range is the set of outputs.',
      w: [['{0, 1, 2, 3}', 'That is the domain (inputs).'], ['{' + [0, a, 2 * a, 3 * a].map(N).join(', ') + '}', 'Remember the ' + N(b) + '.'], ['{' + [a + b, 2 * a + b, 3 * a + b, 4 * a + b].map(N).join(', ') + '}', 'Start with input 0.']],
      h: 'Find each output.', sol: ['f(0) = ' + N(b) + '.', 'f(1) = ' + N(a + b) + ', f(2) = ' + N(2 * a + b) + ', f(3) = ' + N(3 * a + b) + '.', 'Range: {' + R + '}.'] };
  });
  T('b17-f06', ['function-machine'], '4.2', 1, function (r) {
    var a = r.i(2, 5), b = r.p([-5, -4, -3, -2, 2, 3, 4, 5]);
    return { v: { a: a, b: b }, q: 'The rule is f(x) = ' + lin2(a, b) + '. What comes out when 0 goes in? (This is the y-intercept.)', ov: { inp: '0', rule: 'f(x) = ' + lin2(a, b), out: '?' },
      a: N(b), why: 'f(0) = ' + a + '(0) ' + (b < 0 ? '− ' + (-b) : '+ ' + b) + ' = ' + N(b) + '.',
      w: [[String(a), 'That is the slope.'], ['0', a + '(0) is 0, but the ' + N(b) + ' is still added.'], [N(a + b), 'That is f(1).']],
      h: 'Put 0 in for x.', sol: ['f(0) = ' + a + '(0) ' + (b < 0 ? '− ' + (-b) : '+ ' + b) + '.', '= ' + N(b) + '.'] };
  });
  function cwS(p) { return ['Car Wash', M(p) + ' a car']; }
  T('b17-c01', ['car-wash-fundraiser'], '3.3', 1, function (r) {
    var n = r.p([10, 15, 20, 25, 30]), p = r.p([6, 8, 10, 12]);
    return { v: { n: n }, q: 'The club can wash at most ' + n + ' cars today. What is the domain for the number of cars washed?', ov: { sign: ['Car Wash', 'Up to ' + n + ' cars'] },
      a: 'Whole numbers 0 through ' + n, why: 'Cars washed: 0, 1, 2, … up to ' + n + '. No part-cars.',
      w: [['All numbers from 0 to ' + n, 'Only whole cars.'], ['Whole numbers 1 through ' + n, '0 cars is possible.'], ['Whole numbers 0 and up', 'At most ' + n + '.']],
      h: 'Smallest? Largest? Whole?', sol: ['Smallest: 0. Largest: ' + n + '.', 'Whole numbers.'] };
  });
  T('b17-c02', ['car-wash-fundraiser'], '3.3', 2, function (r) {
    var n = r.p([10, 15, 20, 25, 30]), p = r.p([6, 8, 10, 12]);
    return { v: { n: n, p: p }, q: 'A wash is ' + M(p) + ', and at most ' + n + ' cars can be washed. Which describes the possible money raised (the range)?', ov: { sign: cwS(p).concat(['Up to ' + n + ' cars']) },
      a: 'Multiples of ' + p + ' from $0 to ' + M(p * n), why: 'Money = ' + p + ' × cars, with 0 to ' + n + ' cars: $0, ' + M(p) + ', ' + M(2 * p) + ', … ' + M(p * n) + '.',
      w: [['Any amount from $0 to ' + M(p * n), 'Only whole cars, so only multiples of ' + p + '.'], ['Whole numbers 0 through ' + n, 'That is the domain (cars).'], ['Multiples of ' + p + ' from ' + M(p) + ' to ' + M(p * n), '0 cars → $0 is possible.']],
      h: 'Range = outputs: money for 0, 1, 2, … ' + n + ' cars.', sol: ['R(c) = ' + p + 'c.', 'c = 0 to ' + n + '.', 'Range: $0, ' + M(p) + ', …, ' + M(p * n) + '.'] };
  });
  T('b17-c03', ['car-wash-fundraiser'], '3.2', 1, function (r) {
    var n = r.p([5, 10, 15, 20, 25, 30]), p = r.p([6, 8, 10, 12]);
    return { v: { n: n, p: p }, q: 'A wash is ' + M(p) + ', so R(c) = ' + p + 'c. Find R(' + n + ').', ov: { sign: cwS(p) },
      a: M(p * n), why: 'R(' + n + ') = ' + p + ' × ' + n + ' = ' + M(p * n) + '.',
      w: [[M(p + n), 'Multiply.'], [M(p * (n - 1)), 'That is ' + (n - 1) + ' cars.'], [M(p * n * 2), 'Check: ' + p + ' × ' + n + '.']],
      h: 'Replace c with ' + n + '.', sol: ['R(' + n + ') = ' + p + '(' + n + ') = ' + M(p * n) + '.'] };
  });
  T('b17-c04', ['car-wash-fundraiser'], '4.2', 1, function (r) {
    var p = r.p([6, 8, 10, 12]), c = r.p([20, 30, 40, 50]);
    return { v: { p: p, c: c }, q: 'Supplies cost ' + M(c) + '. Each wash brings in ' + M(p) + '. Which function gives profit for x cars?', ov: { sign: cwS(p) },
      a: 'P(x) = ' + p + 'x − ' + c, why: 'Money in: ' + p + 'x. Subtract supplies once: − ' + c + '.',
      w: [['P(x) = ' + c + 'x − ' + p, 'Supplies are paid once.'], ['P(x) = ' + p + 'x + ' + c, 'Supplies are a cost: subtract.'], ['P(x) = ' + (p - c) + 'x', 'Supplies are not paid per car.']],
      h: 'Money in − cost.', sol: ['Money in: ' + p + 'x.', 'Profit: ' + p + 'x − ' + c + '.'] };
  });
  T('b17-c05', ['car-wash-fundraiser'], '2.2', 1, function (r) {
    var p = r.p([6, 8, 10, 12]), c = r.p([20, 30, 40, 50]), n = Math.ceil(c / p); if (c % p === 0) return null;
    return { v: { p: p, c: c }, q: 'Supplies cost ' + M(c) + ', and each wash brings in ' + M(p) + '. What is the fewest cars to wash to not lose money?', ov: { sign: cwS(p) },
      a: n + ' cars', why: p + 'x ≥ ' + c + ' → x ≥ ' + rnd(c / p, 2) + '. Round up: ' + n + '.',
      w: [[(n - 1) + ' cars', 'That brings in ' + M(p * (n - 1)) + ', less than ' + M(c) + '.'], [rnd(c / p, 2) + ' cars', 'Whole cars: round up.'], [(c - p) + ' cars', 'Divide; do not subtract.']],
      h: 'Write ' + p + 'x ≥ ' + c + '.', sol: [p + 'x ≥ ' + c + '.', 'x ≥ ' + rnd(c / p, 2) + '.', 'Round up: ' + n + ' cars.'] };
  });
  T('b17-c06', ['car-wash-fundraiser'], '2.3', 2, function (r) {
    var p = r.p([6, 8, 10, 12]), c = r.p([20, 30, 40, 50]), g = r.p([60, 80, 100, 150]), n = Math.ceil((g + c) / p); if ((g + c) % p === 0) return null;
    return { v: { p: p, c: c, g: g }, q: 'Supplies cost ' + M(c) + ', and each wash brings in ' + M(p) + '. How many cars for at least ' + M(g) + ' profit?', ov: { sign: cwS(p).concat(['Goal ' + M(g)]) },
      a: n + ' cars', why: p + 'x − ' + c + ' ≥ ' + g + ' → x ≥ ' + rnd((g + c) / p, 2) + '. Round up: ' + n + '.',
      w: [[Math.ceil(g / p) + ' cars', 'Pay back the ' + M(c) + ' supplies too.'], [(n - 1) + ' cars', 'You rounded down.'], [Math.ceil((g - c) / p) + ' cars', 'Add the supply cost to the goal.']],
      h: 'Profit = ' + p + 'x − ' + c + '.', sol: [p + 'x − ' + c + ' ≥ ' + g + '.', p + 'x ≥ ' + (g + c) + '.', 'x ≥ ' + rnd((g + c) / p, 2) + ': ' + n + ' cars.'] };
  });
  T('b17-t01', ['movie-tickets-four'], '3.3', 1, function (r) {
    var p = r.p([8, 10, 12, 14]);
    return { v: { p: p }, q: 'The theater sells at most 4 tickets per order. What is the domain for the number of tickets in an order?', ov: { stand: ['Movie tickets', 'Limit 4 per order'] },
      a: '{0, 1, 2, 3, 4}', why: 'Tickets are whole, from 0 up to the limit of 4.',
      w: [['{1, 2, 3, 4}', 'Ordering 0 tickets is possible (no purchase).'], ['All numbers from 0 to 4', 'No part-tickets.'], ['{0, 1, 2}', 'The picture shows 2 tickets, but the limit is 4.']],
      h: 'Whole numbers up to the limit.', sol: ['Smallest: 0. Largest: 4.', '{0, 1, 2, 3, 4}.'] };
  });
  T('b17-t02', ['movie-tickets-four'], '3.3', 1, function (r) {
    var p = r.p([8, 10, 12, 14]), R = [0, p, 2 * p, 3 * p, 4 * p].map(M).join(', ');
    return { v: { p: p }, q: 'Tickets are ' + M(p) + ' each, at most 4 per order. What totals are possible (before fees)?', ov: { stand: ['Tickets ' + M(p), 'Limit 4 per order'] },
      a: R, why: 'C(n) = ' + p + 'n for n = 0, 1, 2, 3, 4.',
      w: [[[p, 2 * p, 3 * p, 4 * p].map(M).join(', '), 'An order of 0 costs $0.'], ['0, 1, 2, 3, 4', 'Those are ticket counts (domain), not costs.'], [[0, p, 2 * p].map(M).join(', '), 'Up to 4 tickets.']],
      h: 'Find the cost for each number of tickets.', sol: ['C(0) = 0, C(1) = ' + p + ', … C(4) = ' + 4 * p + '.', 'Range: ' + R + '.'] };
  });
  T('b17-t03', ['movie-tickets-four'], '3.2', 1, function (r) {
    var p = r.p([8, 10, 12, 14]), n = r.i(1, 4);
    return { v: { p: p, n: n }, q: 'Tickets are ' + M(p) + ' each, so C(n) = ' + p + 'n. Find C(' + n + ').', ov: { stand: 'Tickets ' + M(p) },
      a: M(p * n), why: 'C(' + n + ') = ' + p + ' × ' + n + ' = ' + M(p * n) + '.',
      w: [[M(p + n), 'Multiply.'], [M(p * (n + 1)), 'That is ' + (n + 1) + ' tickets.'], [M(p * 2), n === 2 ? 'Check: ' + p + ' × 2.' : 'Use n = ' + n + ', not the 2 tickets in the picture.']],
      h: 'Replace n with ' + n + '.', sol: ['C(' + n + ') = ' + p + '(' + n + ') = ' + M(p * n) + '.'] };
  });
  T('b17-t04', ['movie-tickets-four'], '1.1', 1, function (r) {
    var p = r.p([8, 10, 12, 14]), f = r.p([1, 2, 3]);
    return { v: { p: p, f: f }, q: 'The 2 tickets in the picture each cost ' + M(p) + ' plus a ' + M(f) + ' fee. Find the total: 2(' + p + ' + ' + f + ').', ov: { stand: ['Tickets ' + M(p), M(f) + ' fee each'] },
      a: M(2 * (p + f)), why: 'Parentheses first: ' + p + ' + ' + f + ' = ' + (p + f) + '. Then 2 × ' + (p + f) + ' = ' + M(2 * (p + f)) + '.',
      w: [[M(2 * p + f), 'The fee is on EACH ticket: 2(' + p + ' + ' + f + ').'], [M(p + f), 'That is one ticket.'], [M(2 * p * f), 'Add the fee; do not multiply.']],
      h: 'Parentheses first.', sol: [p + ' + ' + f + ' = ' + (p + f) + '.', '2 × ' + (p + f) + ' = ' + M(2 * (p + f)) + '.'] };
  });
  T('b17-t05', ['movie-tickets-four'], '2.2', 2, function (r) {
    var p = r.p([8, 10, 12, 14]), b = r.p([15, 25, 35, 45, 60]), k = Math.floor(b / p), n = Math.min(4, k); if (b % p === 0 || k < 1) return null;
    return { v: { p: p, b: b }, q: 'Tickets are ' + M(p) + ' each, with a limit of 4 per order. You have ' + M(b) + '. What is the most tickets you can buy?', ov: { stand: ['Tickets ' + M(p), 'Limit 4 per order'] },
      a: n + ' tickets', why: p + 'n ≤ ' + b + ' → n ≤ ' + rnd(b / p, 2) + ', so ' + k + ' by money' + (k > 4 ? ', but the limit is 4.' : '.'),
      w: [[(k > 4 ? k : k + 1) + ' tickets', k > 4 ? 'The theater limit is 4.' : 'That costs ' + M(p * (k + 1)) + '.'], [rnd(b / p, 2) + ' tickets', 'Whole tickets.'], [(n === 2 ? 3 : 2) + ' tickets', 'Check both the money and the limit.']],
      h: 'Two limits: money and 4 per order.', sol: ['Money: n ≤ ' + rnd(b / p, 2) + ' → ' + k + '.', 'Rule: n ≤ 4.', 'Both: ' + n + ' tickets.'] };
  });
  T('b17-t06', ['movie-tickets-four'], '4.2', 1, function (r) {
    var p = r.p([8, 10, 12, 14]), f = r.p([1, 2, 3]);
    return { v: { p: p, f: f }, q: 'Tickets are ' + M(p) + ' each, plus ONE ' + M(f) + ' fee per order. Orders are 1 to 4 tickets. Which function fits?', ov: { stand: ['Tickets ' + M(p), M(f) + ' fee per order'] },
      a: 'C(n) = ' + p + 'n + ' + f + ', n = 1, 2, 3, 4', why: 'Each ticket adds ' + p + '; the fee is added once. Orders have 1 to 4 tickets.',
      w: [['C(n) = ' + (p + f) + 'n, n = 1, 2, 3, 4', 'The fee is per order, not per ticket.'], ['C(n) = ' + f + 'n + ' + p + ', n = 1, 2, 3, 4', 'The ticket price goes with n.'], ['C(n) = ' + p + 'n + ' + f + ', n ≥ 0', 'At most 4, at least 1.']],
      h: 'Per-ticket × n + one-time fee.', sol: ['Tickets: ' + p + 'n.', 'Fee: + ' + f + ' once.', 'C(n) = ' + p + 'n + ' + f + ', for n = 1 to 4.'] };
  });

  /* ================= BANK 07 (batch 18): soccer kick, used car, rabbits, theater rows, banquet tables, runner ================= */
  function kH(k) { return 'h(t) = −16t² + ' + 32 * k + 't'; }
  T('b18-s01', ['soccer-kick'], '3.2', 1, function (r) {
    var k = r.p([1, 1.5, 2, 2.5, 3]), t = r.p([0.5, 1, 1.5, 2]); if (t >= 2 * k) return null; var h = -16 * t * t + 32 * k * t;
    return { v: { k: k, t: t }, q: 'A kicked ball\'s height in feet after t seconds is ' + kH(k) + '. Find h(' + t + ').', ov: { card: kH(k) },
      a: N(h) + ' feet', why: '−16(' + t + ')² + ' + 32 * k + '(' + t + ') = ' + N(-16 * t * t) + ' + ' + N(32 * k * t) + ' = ' + N(h) + '.',
      w: [[N(16 * t * t + 32 * k * t) + ' feet', '−16t² is negative: subtract it.'], [N(-32 * t + 32 * k * t) + ' feet', 'Square t first: ' + t + '² = ' + t * t + '.'], [N(-16 * 4 * t * t + 32 * k * t) + ' feet', 'Only t is squared: ' + t + '² = ' + t * t + '.'], [N(32 * k * t) + ' feet', 'Include the −16t² part.']],
      h: 'Put ' + t + ' in for t. Square first.', sol: ['h(' + t + ') = −16(' + t + ')² + ' + 32 * k + '(' + t + ').', '= −16(' + t * t + ') + ' + N(32 * k * t) + '.', '= ' + N(h) + ' feet.'] };
  });
  T('b18-s02', ['soccer-kick'], '3.4', 2, function (r) {
    var k = r.p([1, 1.5, 2, 2.5, 3]);
    return { v: { k: k }, q: 'The ball\'s height is ' + kH(k) + '. It peaks at t = ' + k + ' and lands at t = ' + 2 * k + '. When is the height increasing?', ov: { card: kH(k) },
      a: '0 ≤ t ≤ ' + k, why: 'The ball rises from the kick (t = 0) until the peak (t = ' + k + '), then falls.',
      w: [['0 ≤ t ≤ ' + 2 * k, 'After the peak it falls.'], [k + ' ≤ t ≤ ' + 2 * k, 'That is when it falls (decreasing).'], ['t ≥ 0', 'It only rises until the peak.']],
      h: 'Rising = before the peak.', sol: ['Starts at t = 0.', 'Peak at t = ' + k + '.', 'Increasing: 0 ≤ t ≤ ' + k + '.'] };
  });
  T('b18-s03', ['soccer-kick'], '8.2', 2, function (r) {
    var k = r.p([1.5, 2, 2.5, 3]), H = 16 * k * k;
    return { v: { k: k }, q: 'The ball\'s height is ' + kH(k) + '. Use t = −b/(2a) to find the peak time, then find the maximum height.', ov: { card: kH(k) },
      a: N(H) + ' feet', why: 't = −' + 32 * k + '/(2·−16) = ' + k + '. h(' + k + ') = −16(' + k * k + ') + ' + 32 * k + '(' + k + ') = ' + N(H) + '.',
      w: [[N(32 * k * k) + ' feet', 'Include −16t²: −16(' + k * k + ').'], [N(16 * k) + ' feet', 'Square the time: ' + k + '² = ' + k * k + '.'], [N(48 * k * k) + ' feet', '−16t² is subtracted.']],
      h: 'Peak time first, then plug it in.', sol: ['t = −b/(2a) = −' + 32 * k + '/(−32) = ' + k + '.', 'h(' + k + ') = −16(' + k * k + ') + ' + N(32 * k * k) + '.', '= ' + N(H) + ' feet.'] };
  });
  T('b18-s04', ['soccer-kick'], '8.3', 1, function (r) {
    var k = r.p([1, 1.5, 2, 2.5, 3]);
    return { v: { k: k }, q: 'The ball\'s height is ' + kH(k) + '. Factor to find when it lands (h = 0, after the kick).', ov: { card: kH(k) },
      a: 't = ' + 2 * k + ' seconds', why: '−16t(t − ' + 2 * k + ') = 0 → t = 0 (the kick) or t = ' + 2 * k + ' (landing).',
      w: [['t = ' + k + ' seconds', 'That is the peak, halfway.'], ['t = 0 seconds', 'That is the kick.'], ['t = ' + 4 * k + ' seconds', 'Divide ' + 32 * k + ' by 16.']],
      h: 'Factor out −16t.', sol: ['−16t² + ' + 32 * k + 't = 0.', '−16t(t − ' + 2 * k + ') = 0.', 't = 0 or t = ' + 2 * k + '. It lands at ' + 2 * k + ' s.'] };
  });
  T('b18-s05', ['soccer-kick'], '3.3', 1, function (r) {
    var k = r.p([1, 1.5, 2, 2.5, 3]);
    return { v: { k: k }, q: 'The ball\'s height is ' + kH(k) + ', from the kick until it lands at t = ' + 2 * k + '. What is the domain that makes sense?', ov: { card: kH(k) },
      a: '0 ≤ t ≤ ' + 2 * k, why: 'Time runs from the kick (0) to landing (' + 2 * k + '). All times between count.',
      w: [['0 ≤ t ≤ ' + k, 'The ball keeps flying after the peak.'], ['All real numbers', 'Before the kick and after landing do not fit the story.'], ['t = 0, 1, 2, …, ' + 2 * k, 'Time is continuous, not just whole seconds.']],
      h: 'From start to landing.', sol: ['Start: t = 0.', 'Land: t = ' + 2 * k + '.', 'Domain: 0 ≤ t ≤ ' + 2 * k + '.'] };
  });
  T('b18-s06', ['soccer-kick'], '8.1', 2, function (r) {
    var k = r.p([2, 2.5, 3]), t = r.p([0.5, 1, 1.5]);
    return { v: { k: k, t: t }, q: 'The ball\'s height is ' + kH(k) + '. It peaks at t = ' + k + '. At what later time is it at the same height as at t = ' + t + '?', ov: { card: kH(k) },
      a: 't = ' + (2 * k - t), why: 'A parabola is symmetric about its peak. ' + t + ' is ' + (k - t) + ' before ' + k + ', so ' + (k - t) + ' after: ' + (2 * k - t) + '.',
      w: [['t = ' + (k + t), 'Use the distance from the peak: ' + (k - t) + '.'], ['t = ' + 2 * t, 'Mirror across the peak at ' + k + '.'], ['t = ' + (2 * k), 'That is landing (height 0).']],
      h: 'Same distance on the other side of the peak.', sol: [k + ' − ' + t + ' = ' + (k - t) + '.', k + ' + ' + (k - t) + ' = ' + (2 * k - t) + '.'] };
  });
  T('b18-c01', ['used-car-lot'], '3.2', 1, function (r) {
    var p = r.p([16000, 18000, 20000, 24000]), d = r.p([1000, 1500, 2000]), t = r.i(1, 6);
    return { v: { p: p, d: d, t: t }, q: 'A car costs ' + M(p) + ' and loses ' + M(d) + ' in value each year: V(t) = ' + p + ' − ' + d + 't. Find V(' + t + ').', ov: { card: ['Price ' + M(p), '−' + M(d) + ' a year'] },
      a: M(p - d * t), why: p + ' − ' + d + ' × ' + t + ' = ' + p + ' − ' + d * t + ' = ' + M(p - d * t) + '.',
      w: [[M(p - d), 'That is after 1 year.'], [M(p + d * t), 'The value goes DOWN.'], [M((p - d) * t), 'Multiply ' + d + ' by ' + t + ' first.']],
      h: 'Replace t with ' + t + '.', sol: ['V(' + t + ') = ' + p + ' − ' + d + '(' + t + ').', '= ' + p + ' − ' + d * t + ' = ' + M(p - d * t) + '.'] };
  });
  T('b18-c02', ['used-car-lot'], '4.2', 1, function (r) {
    var p = r.p([18000, 22000, 26000]), d = r.p([1000, 1500, 2000]);
    return { v: { p: p, d: d }, q: 'A car\'s value is V(t) = ' + p + ' − ' + d + 't after t years. What does the y-intercept, ' + p + ', mean?', ov: { card: 'V(t) = ' + p + ' − ' + d + 't' },
      a: 'The car is worth ' + M(p) + ' at the start', why: 'The y-intercept is the value when t = 0: the starting price.',
      w: [['The car loses ' + M(p) + ' a year', 'It loses ' + M(d) + ' a year (the slope).'], ['The car is worth ' + M(p) + ' after 1 year', 'After 1 year it is worth ' + M(p - d) + '.'], ['The car is worth $0 after ' + p + ' years', 'The intercept is where t = 0.']],
      h: 'What is V(0)?', sol: ['V(0) = ' + p + ' − 0 = ' + p + '.', 'Starting value: ' + M(p) + '.'] };
  });
  T('b18-c03', ['used-car-lot'], '6.5', 2, function (r) {
    var p = r.p([18000, 22000, 25000]), rr = r.p([10, 15, 20]), t = r.i(2, 4), v = rnd(p * Math.pow(1 - rr / 100, t), 0);
    return { v: { p: p, r: rr, t: t }, q: 'A car costs ' + M(p) + ' and loses ' + rr + '% of its value each year. What is it worth after ' + t + ' years, to the nearest dollar?', ov: { card: ['Price ' + M(p), '−' + rr + '% a year'] },
      a: M(v), why: p + '(1 − 0.' + (rr < 10 ? '0' : '') + rr + ')^' + t + ' = ' + p + '(' + (1 - rr / 100) + ')^' + t + ' ≈ ' + M(v) + '.',
      w: [[M(p - p * rr / 100 * t), 'That takes ' + rr + '% of the FIRST price each year. Decay takes it of what is left.'], [M(Math.round(p * Math.pow(rr / 100, t))), 'Keep ' + (100 - rr) + '%, not ' + rr + '%.'], [M(Math.round(p * Math.pow(1 - rr / 100, t - 1))), 'That is ' + (t - 1) + ' years.']],
      h: 'Multiply by ' + (1 - rr / 100) + ' once for each year.', sol: ['Decay factor: 1 − ' + rr / 100 + ' = ' + (1 - rr / 100) + '.', 'V = ' + p + '(' + (1 - rr / 100) + ')^' + t + '.', '≈ ' + M(v) + '.'] };
  });
  T('b18-c04', ['used-car-lot'], '4.1', 1, function (r) {
    var p = r.p([20000, 22000, 24000]), q = r.p([10000, 12000, 14000, 16000]), t = r.p([2, 4, 5]), c = (p - q) / t;
    return { v: { p: p, q: q, t: t }, q: 'A car was worth ' + M(p) + ' new and ' + M(q) + ' after ' + t + ' years. What is the average rate of change?', ov: { card: ['New: ' + M(p), t + ' years later: ' + M(q)] },
      a: '−' + M(c) + ' a year', why: '(' + q + ' − ' + p + ') ÷ ' + t + ' = ' + N(q - p) + ' ÷ ' + t + ' = ' + N(-c) + ' dollars a year.',
      w: [[M(c) + ' a year', 'The value went down: the rate is negative.'], ['−' + M(p - q) + ' a year', 'Divide by ' + t + ' years.'], ['−' + M(q / t) + ' a year', 'Use the change: ' + q + ' − ' + p + '.']],
      h: 'Change in value ÷ change in time.', sol: ['Change: ' + q + ' − ' + p + ' = ' + N(q - p) + '.', '÷ ' + t + ' = ' + N(-c) + ' dollars a year.'] };
  });
  T('b18-c05', ['used-car-lot'], '2.2', 1, function (r) {
    var p = r.p([12000, 13500, 15000]), f = r.p([200, 350, 400, 500]), b = r.p([16000, 17000, 18000]);
    return { v: { p: p, f: f, b: b }, q: 'A car costs ' + M(p) + ' plus a ' + M(f) + ' fee. The buyer has ' + M(b) + '. What is the most they can spend on extras?', ov: { card: ['Price ' + M(p), 'Fee ' + M(f)] },
      a: M(b - p - f), why: p + ' + ' + f + ' + x ≤ ' + b + ' → x ≤ ' + (b - p - f) + '.',
      w: [[M(b - p), 'Pay the ' + M(f) + ' fee too.'], [M(b - p + f), 'The fee is a cost: subtract it.'], [M(b - f), 'Subtract the car price too.']],
      h: 'Price + fee + extras ≤ budget.', sol: [p + ' + ' + f + ' + x ≤ ' + b + '.', 'x ≤ ' + b + ' − ' + (p + f) + '.', 'x ≤ ' + M(b - p - f) + '.'] };
  });
  T('b18-c06', ['used-car-lot'], '8.6', 2, function (r) {
    var p = r.p([20000, 24000]), d = r.p([2000, 3000]), rr = r.p([10, 20]), t = r.i(2, 4), L = p - d * t, E = Math.round(p * Math.pow(1 - rr / 100, t)); if (L === E) return null;
    var A = L > E ? 'Linear: ' + M(L) + ' vs ' + M(E) : 'Exponential: ' + M(E) + ' vs ' + M(L), B = L > E ? 'Exponential: ' + M(E) + ' vs ' + M(L) : 'Linear: ' + M(L) + ' vs ' + M(E);
    return { v: { p: p, d: d, r: rr, t: t }, q: 'A ' + M(p) + ' car: one model takes off ' + M(d) + ' a year (linear); another takes off ' + rr + '% a year (exponential). Which gives the higher value after ' + t + ' years?', ov: { card: ['Price ' + M(p), '−' + M(d) + ' or −' + rr + '% a year'] },
      a: A, why: 'Linear: ' + p + ' − ' + d + '(' + t + ') = ' + M(L) + '. Exponential: ' + p + '(' + (1 - rr / 100) + ')^' + t + ' ≈ ' + M(E) + '.',
      w: [[B, 'Recheck: linear = ' + M(L) + ', exponential ≈ ' + M(E) + '.'], ['They are equal: ' + M(L), 'Compute both: ' + M(L) + ' and ' + M(E) + '.'], [(L > E ? 'Exponential: ' : 'Linear: ') + M(p - p * rr / 100 * t), 'Percent decay comes off what is left each year.']],
      h: 'Find both values.', sol: ['Linear: ' + M(L) + '.', 'Exponential: ' + p + '(' + (1 - rr / 100) + ')^' + t + ' ≈ ' + M(E) + '.', A + '.'] };
  });
  T('b18-r01', ['rabbit-farm'], '3.2', 1, function (r) {
    var p = r.p([12, 15, 20, 30]), d = r.p([2, 3, 4, 6]), t = r.i(2, 8);
    return { v: { p: p, d: d, t: t }, q: 'In a made-up model, a rabbit group starts at ' + p + ' and gains ' + d + ' each month: P(t) = ' + p + ' + ' + d + 't. Find P(' + t + ').', ov: { card: ['Start: ' + p + ' rabbits', '+' + d + ' a month'] },
      a: (p + d * t) + ' rabbits', why: p + ' + ' + d + ' × ' + t + ' = ' + (p + d * t) + '.',
      w: [[(p + d) * t + ' rabbits', 'Multiply ' + d + ' by ' + t + ' first.'], [(p + d * (t - 1)) + ' rabbits', 'That is ' + (t - 1) + ' months.'], [(d * t) + ' rabbits', 'Add the starting ' + p + '.']],
      h: 'Replace t with ' + t + '.', sol: ['P(' + t + ') = ' + p + ' + ' + d + '(' + t + ').', '= ' + (p + d * t) + '.'] };
  });
  T('b18-r02', ['rabbit-farm'], '6.4', 1, function (r) {
    var p = r.p([3, 4, 5, 6, 8]), t = r.i(2, 6), A = p * Math.pow(2, t);
    return { v: { p: p, t: t }, q: 'In a made-up model, ' + p + ' rabbits double every period: P(t) = ' + p + ' · 2^t. How many after ' + t + ' periods?', ov: { card: ['Start: ' + p + ' rabbits', 'Doubles each period'] },
      a: A + ' rabbits', why: p + ' · 2^' + t + ' = ' + p + ' · ' + Math.pow(2, t) + ' = ' + A + '.',
      w: [[p * 2 * t + ' rabbits', 'Doubling is ×2 each time, not 2 × ' + t + '.'], [Math.pow(2 * p, t) + ' rabbits', 'Only the 2 is raised to the power.'], [(p * Math.pow(2, t - 1)) + ' rabbits', 'That is ' + (t - 1) + ' periods.']],
      h: '2^' + t + ' first, then × ' + p + '.', sol: ['2^' + t + ' = ' + Math.pow(2, t) + '.', p + ' × ' + Math.pow(2, t) + ' = ' + A + '.'] };
  });
  T('b18-r03', ['rabbit-farm'], '6.4', 1, function (r) {
    var p = r.p([3, 5, 6, 8]), ex = r.i(0, 1), s = ex ? [p, 2 * p, 4 * p, 8 * p] : [p, 2 * p, 3 * p, 4 * p];
    var A = ex ? 'Exponential: it doubles each month' : 'Linear: it adds ' + p + ' each month';
    return { v: { p: p, ex: ex }, q: 'A made-up model gives these rabbit counts for months 0 to 3: ' + s.join(', ') + '. Is the growth linear or exponential?', ov: { card: s.join(', ') },
      a: A, why: ex ? 'Each count is ×2 the one before. Same factor → exponential.' : 'Each count is ' + p + ' more than the one before. Same difference → linear.',
      w: [[ex ? 'Linear: it adds ' + p + ' each month' : 'Exponential: it doubles each month', ex ? 'The differences grow: ' + p + ', ' + 2 * p + ', ' + 4 * p + '.' : 'Check: ' + 2 * p + ' to ' + 3 * p + ' is not doubling.'], ['Neither: it changes by different amounts', ex ? 'It changes by the same FACTOR.' : 'It changes by the same amount.'], [ex ? 'Linear: it adds ' + 2 * p + ' each month' : 'Exponential: it triples each month', 'Look at differences AND ratios.']],
      h: 'Same difference → linear. Same ratio → exponential.', sol: ['Differences: ' + (s[1] - s[0]) + ', ' + (s[2] - s[1]) + ', ' + (s[3] - s[2]) + '.', 'Ratios: ' + s[1] / s[0] + ', ' + rnd(s[2] / s[1], 2) + ', ' + rnd(s[3] / s[2], 2) + '.', A + '.'] };
  });
  T('b18-r04', ['rabbit-farm'], '3.3', 1, function (r) {
    var t = r.i(3, 8);
    return { v: { t: t }, q: 'A class counts the rabbits at the start and then once a month for ' + t + ' months. What is the domain for the month number?', ov: { card: 'Counted monthly for ' + t + ' months' },
      a: 'Whole numbers 0 through ' + t, why: 'Counts happen at month 0 (the start), 1, 2, … ' + t + '. Nothing in between.',
      w: [['Whole numbers 1 through ' + t, 'The start (month 0) is counted too.'], ['All numbers from 0 to ' + t, 'Counts happen only once a month.'], ['Whole numbers 0 through ' + (t - 1), 'They count through month ' + t + '.']],
      h: 'When are the counts taken?', sol: ['Start: month 0.', 'Last: month ' + t + '.', 'Domain: 0, 1, …, ' + t + '.'] };
  });
  T('b18-r05', ['rabbit-farm'], '2.2', 1, function (r) {
    var c = r.p([20, 24, 30, 40]), p = r.i(6, 15);
    return { v: { c: c, p: p }, q: 'A pen holds at most ' + c + ' rabbits. There are ' + p + ' now. How many more can be added?', ov: { card: ['Pen holds up to ' + c, p + ' rabbits now'] },
      a: 'Up to ' + (c - p) + ' rabbits', why: p + ' + x ≤ ' + c + ' → x ≤ ' + (c - p) + '.',
      w: [['At least ' + (c - p) + ' rabbits', 'The pen limit is a maximum.'], ['Up to ' + (c + p) + ' rabbits', 'Subtract the rabbits already there.'], ['Up to ' + c + ' rabbits', p + ' are already in it.']],
      h: 'Limit − rabbits there now.', sol: [p + ' + x ≤ ' + c + '.', 'x ≤ ' + (c - p) + '.'] };
  });
  T('b18-r06', ['rabbit-farm'], '6.5', 2, function (r) {
    var p = r.p([10, 20, 40]), f = r.p([1.25, 1.5, 2, 2.5, 3]), q = p * f; if (q % 1) return null;
    return { v: { p: p, q: q }, q: 'In a made-up model, a rabbit group grows from ' + p + ' to ' + q + ' in one period. What is the growth factor, and what percent increase is that?', ov: { card: p + ' → ' + q + ' rabbits' },
      a: 'Factor ' + f + ', a ' + rnd((f - 1) * 100, 0) + '% increase', why: q + ' ÷ ' + p + ' = ' + f + '. ' + f + ' = 1 + ' + rnd(f - 1, 2) + ', so ' + rnd((f - 1) * 100, 0) + '% more.',
      w: [['Factor ' + f + ', a ' + rnd(f * 100, 0) + '% increase', 'Subtract 1 first: ' + f + ' − 1 = ' + rnd(f - 1, 2) + '.'], ['Factor ' + (q - p) + ', a ' + (q - p) + '% increase', 'Divide, do not subtract.'], ['Factor ' + rnd(p / q, 2) + ', a ' + rnd((1 - p / q) * 100, 0) + '% increase', 'Divide new by old: ' + q + ' ÷ ' + p + '.']],
      h: 'Factor = new ÷ old.', sol: ['Factor: ' + q + ' ÷ ' + p + ' = ' + f + '.', 'Increase: ' + f + ' − 1 = ' + rnd(f - 1, 2) + ' = ' + rnd((f - 1) * 100, 0) + '%.'] };
  });
  function seatC(a, d) { return ['Row 1: ' + a + ' seats', '+' + d + ' each row back']; }
  T('b18-t01', ['theater-seat-rows'], '3.5', 1, function (r) {
    var a = r.p([12, 14, 16, 20]), d = r.p([2, 3, 4]), n = r.i(3, 15);
    return { v: { a: a, d: d, n: n }, q: 'In a planned theater, row 1 has ' + a + ' seats and each row behind it has ' + d + ' more. How many seats are in row ' + n + '?', ov: { card: seatC(a, d) },
      a: (a + (n - 1) * d) + ' seats', why: 'a(n) = ' + a + ' + (' + n + ' − 1)(' + d + ') = ' + a + ' + ' + (n - 1) * d + ' = ' + (a + (n - 1) * d) + '.',
      w: [[(a + n * d) + ' seats', 'Row 1 has no added seats: use n − 1.'], [a * n + ' seats', 'Add ' + d + ' per row; do not multiply ' + a + ' by ' + n + '.'], [(a + (n - 2) * d) + ' seats', 'Use n − 1 = ' + (n - 1) + '.']],
      h: 'a + (n − 1)d.', sol: ['a(' + n + ') = ' + a + ' + (' + n + ' − 1)' + d + '.', '= ' + a + ' + ' + (n - 1) * d + ' = ' + (a + (n - 1) * d) + '.'] };
  });
  T('b18-t02', ['theater-seat-rows'], '3.5', 1, function (r) {
    var a = r.p([12, 15, 18, 20]), d = r.p([2, 3, 4]), k = r.i(2, 12), s = a + d * k;
    return { v: { a: a, d: d, k: k }, q: 'Row 1 has ' + a + ' seats, and each row back has ' + d + ' more. Which row has ' + s + ' seats?', ov: { card: seatC(a, d) },
      a: 'Row ' + (k + 1), why: a + ' + (n − 1)' + d + ' = ' + s + ' → n − 1 = ' + k + ' → n = ' + (k + 1) + '.',
      w: [['Row ' + k, 'Row 1 already has ' + a + '; add 1 to ' + k + '.'], ['Row ' + (k + 2), 'Check: row ' + (k + 2) + ' has ' + (s + d) + '.'], ['Row ' + Math.round(s / d), 'Subtract ' + a + ' first.']],
      h: 'Solve ' + a + ' + (n − 1)' + d + ' = ' + s + '.', sol: [s + ' − ' + a + ' = ' + d * k + '.', d * k + ' ÷ ' + d + ' = ' + k + ' = n − 1.', 'n = ' + (k + 1) + '.'] };
  });
  T('b18-t03', ['theater-seat-rows'], '3.5', 1, function (r) {
    var a = r.p([12, 15, 18, 20]), d = r.p([2, 3, 4]);
    return { v: { a: a, d: d }, q: 'Row 1 has ' + a + ' seats, and each row back has ' + d + ' more. Which rule gives the seats S(n) in row n?', ov: { card: seatC(a, d) },
      a: 'S(n) = ' + a + ' + ' + d + '(n − 1)', why: 'Start at ' + a + '. Row n has n − 1 rows of ' + d + ' added.',
      w: [['S(n) = ' + a + ' + ' + d + 'n', 'Row 1 would then have ' + (a + d) + '.'], ['S(n) = ' + d + ' + ' + a + '(n − 1)', a + ' is the start, ' + d + ' is added.'], ['S(n) = ' + a + 'n + ' + d, 'Each row adds ' + d + ', not ' + a + '.']],
      h: 'Check your rule with n = 1.', sol: ['S(1) must be ' + a + '.', 'Each row adds ' + d + '.', 'S(n) = ' + a + ' + ' + d + '(n − 1).'] };
  });
  T('b18-t04', ['theater-seat-rows'], '3.3', 2, function (r) {
    var n = r.i(4, 8), a = r.p([12, 16]), d = r.p([2, 3]), L = a + (n - 1) * d;
    return { v: { n: n, a: a, d: d }, q: 'A planned theater has ' + n + ' rows. Row 1 has ' + a + ' seats and each row back has ' + d + ' more. Seats depend on row number. What are the domain and range?', ov: { card: seatC(a, d).concat([n + ' rows']) },
      a: 'Domain {1, …, ' + n + '}; range {' + a + ', ' + (a + d) + ', …, ' + L + '}', why: 'Inputs are rows 1 to ' + n + '. Outputs go from ' + a + ' up by ' + d + ' to ' + L + '.',
      w: [['Domain {' + a + ', …, ' + L + '}; range {1, …, ' + n + '}', 'Rows are the inputs; seats are the outputs.'], ['Domain {0, …, ' + n + '}; range {' + a + ', …, ' + L + '}', 'There is no row 0.'], ['Domain {1, …, ' + n + '}; range {' + a + ', ' + (a + d) + ', …, ' + (L + d) + '}', 'Row ' + n + ' has ' + L + ' seats.']],
      h: 'Inputs: rows. Outputs: seats.', sol: ['Domain: rows 1 to ' + n + '.', 'Last row: ' + a + ' + ' + (n - 1) + '(' + d + ') = ' + L + '.', 'Range: ' + a + ', ' + (a + d) + ', …, ' + L + '.'] };
  });
  T('b18-t05', ['theater-seat-rows'], '2.2', 1, function (r) {
    var p = r.p([7, 8, 9, 12, 15]), g = r.p([150, 200, 250, 400]), n = Math.ceil(g / p); if (g % p === 0) return null;
    return { v: { p: p, g: g }, q: 'Show tickets are ' + M(p) + ' each. The show needs at least ' + M(g) + '. How many tickets must sell?', ov: { card: ['Tickets ' + M(p), 'Goal ' + M(g)] },
      a: n + ' tickets', why: p + 'x ≥ ' + g + ' → x ≥ ' + rnd(g / p, 2) + '. Round up: ' + n + '.',
      w: [[(n - 1) + ' tickets', 'That brings in only ' + M(p * (n - 1)) + '.'], [rnd(g / p, 2) + ' tickets', 'Whole tickets: round up.'], [(g - p) + ' tickets', 'Divide; do not subtract.']],
      h: 'Write ' + p + 'x ≥ ' + g + '.', sol: [p + 'x ≥ ' + g + '.', 'x ≥ ' + rnd(g / p, 2) + '.', 'Round up: ' + n + '.'] };
  });
  T('b18-t06', ['theater-seat-rows'], '3.5', 2, function (r) {
    var n = r.i(4, 10), a = r.p([12, 16, 20]), d = r.p([2, 3]), L = a + (n - 1) * d, S = n * (a + L) / 2;
    return { v: { n: n, a: a, d: d }, q: 'A planned theater has ' + n + ' rows. Row 1 has ' + a + ' seats, and each row back has ' + d + ' more. How many seats in all? (Use n(first + last) ÷ 2.)', ov: { card: seatC(a, d).concat([n + ' rows']) },
      a: S + ' seats', why: 'Last row: ' + L + '. Total: ' + n + '(' + a + ' + ' + L + ') ÷ 2 = ' + S + '.',
      w: [[n * L + ' seats', 'Not every row is as big as the last.'], [n * a + ' seats', 'The rows get bigger.'], [(n * (a + L)) + ' seats', 'Divide by 2.']],
      h: 'Find the last row first.', sol: ['Last row: ' + a + ' + ' + (n - 1) + '(' + d + ') = ' + L + '.', n + '(' + a + ' + ' + L + ') ÷ 2.', '= ' + S + ' seats.'] };
  });
  function tabC() { return ['2 seats each long side', '1 at each open end']; }
  T('b18-b01', ['banquet-tables-row'], '3.5', 1, function (r) {
    var n = r.i(2, 12);
    return { v: { n: n }, q: 'Square tables seat 2 on each long side. Pushed end to end, only the two open ends get 1 seat each. How many seats with ' + n + ' tables?', ov: { card: tabC() },
      a: (4 * n + 2) + ' seats', why: n + ' tables × 4 side seats = ' + 4 * n + ', plus 2 end seats = ' + (4 * n + 2) + '.',
      w: [[6 * n + ' seats', 'Inside ends are pushed together: no seats there.'], [4 * n + ' seats', 'Add the 2 seats at the open ends.'], [(4 * n + 1) + ' seats', 'There are 2 open ends, 1 seat each.']],
      h: 'Side seats + 2 end seats.', sol: ['Sides: 4 × ' + n + ' = ' + 4 * n + '.', 'Ends: 2.', 'Total: ' + (4 * n + 2) + '.'] };
  });
  T('b18-b02', ['banquet-tables-row'], '3.5', 1, function (r) {
    var d = r.p([2, 4, 6]);
    return { v: { d: d }, q: 'Each table in a long row adds ' + d + ' side seats, and the two open ends add 1 seat each. Which rule gives seats S(n) for n tables?', ov: { card: ['+' + d + ' side seats a table', '1 at each open end'] },
      a: 'S(n) = ' + d + 'n + 2', why: d + ' side seats per table: ' + d + 'n. Two end seats in all: + 2.',
      w: [['S(n) = ' + (d + 2) + 'n', 'The end seats are only at the two ends.'], ['S(n) = 2n + ' + d, d + ' seats come with each table.'], ['S(n) = ' + d + 'n + 1', 'There are 2 open ends.']],
      h: 'Per table × n + one-time seats.', sol: ['Per table: ' + d + '.', 'Ends: 2.', 'S(n) = ' + d + 'n + 2.'] };
  });
  T('b18-b03', ['banquet-tables-row'], '2.2', 1, function (r) {
    var g = r.i(11, 60), n = Math.ceil((g - 2) / 4); if ((g - 2) % 4 === 0) return null;
    return { v: { g: g }, q: 'A long row of tables seats 4n + 2 guests with n tables. What is the fewest tables to seat ' + g + ' guests?', ov: { card: tabC().concat([g + ' guests']) },
      a: n + ' tables', why: '4n + 2 ≥ ' + g + ' → n ≥ ' + rnd((g - 2) / 4, 2) + '. Round up: ' + n + '.',
      w: [[(n - 1) + ' tables', 'That seats only ' + (4 * (n - 1) + 2) + '.'], [Math.ceil(g / 6) + ' tables', 'Joined tables seat 4 each plus 2 ends, not 6 each.'], [rnd((g - 2) / 4, 2) + ' tables', 'Whole tables: round up.']],
      h: 'Solve 4n + 2 ≥ ' + g + '.', sol: ['4n + 2 ≥ ' + g + '.', '4n ≥ ' + (g - 2) + '.', 'n ≥ ' + rnd((g - 2) / 4, 2) + ': ' + n + ' tables.'] };
  });
  T('b18-b04', ['banquet-tables-row'], '3.3', 1, function (r) {
    var n = r.i(3, 7), R = []; for (var k = 1; k <= n; k++) R.push(4 * k + 2);
    return { v: { n: n }, q: 'A row of 1 to ' + n + ' joined tables seats 4k + 2 guests with k tables. What is the range (possible seat counts)?', ov: { card: tabC().concat(['1 to ' + n + ' tables']) },
      a: '{' + R.join(', ') + '}', why: 'k = 1 gives 6, and each table adds 4, up to k = ' + n + ': ' + (4 * n + 2) + '.',
      w: [['{' + R.map(function (x) { return x - 2; }).join(', ') + '}', 'Add the 2 end seats.'], ['{1, …, ' + n + '}', 'That is the domain (tables).'], ['{' + R.map(function (x, i) { return 6 * (i + 1); }).join(', ') + '}', 'Joined tables lose their inside end seats.']],
      h: 'Find the seats for each number of tables.', sol: ['k = 1: 6, k = 2: 10, …', 'k = ' + n + ': ' + (4 * n + 2) + '.', 'Range: {' + R.join(', ') + '}.'] };
  });
  T('b18-b05', ['banquet-tables-row'], '4.2', 1, function (r) {
    var n = r.i(2, 12);
    return { v: { n: n }, q: 'Separate tables seat 6 each: 6n. The same ' + n + ' tables in one long row seat 4n + 2. How many fewer guests does the long row seat?', ov: { card: ['Separate: 6 a table', 'Joined: 4n + 2'] },
      a: (2 * n - 2) + ' fewer', why: '6(' + n + ') − (4(' + n + ') + 2) = ' + 6 * n + ' − ' + (4 * n + 2) + ' = ' + (2 * n - 2) + '.',
      w: [[2 * n + ' fewer', 'Remember the 2 end seats.'], [(2 * n + 2) + ' fewer', 'The row gets 2 end seats back.'], ['0 fewer', 'Joined tables lose the inside end seats.']],
      h: 'Find both, then subtract.', sol: ['Separate: ' + 6 * n + '.', 'Joined: ' + (4 * n + 2) + '.', 'Difference: ' + (2 * n - 2) + '.'] };
  });
  T('b18-b06', ['banquet-tables-row'], '4.2', 1, function (r) {
    var f = r.p([25, 40, 60]), p = r.p([10, 15, 20]), n = r.i(3, 12);
    return { v: { f: f, p: p, n: n }, q: 'A hall charges ' + M(f) + ' to set up plus ' + M(p) + ' a table: C(n) = ' + f + ' + ' + p + 'n. What does ' + n + ' tables cost?', ov: { card: ['Setup ' + M(f), M(p) + ' a table'] },
      a: M(f + p * n), why: f + ' + ' + p + ' × ' + n + ' = ' + f + ' + ' + p * n + ' = ' + M(f + p * n) + '.',
      w: [[M((f + p) * n), 'Setup is paid once.'], [M(p * n), 'Add the setup fee.'], [M(f * n + p), 'The ' + M(p) + ' is per table.']],
      h: 'Replace n with ' + n + '.', sol: ['C(' + n + ') = ' + f + ' + ' + p + '(' + n + ').', '= ' + M(f + p * n) + '.'] };
  });
  T('b18-u01', ['running-shoes-calendar'], '3.5', 1, function (r) {
    var a = r.p([1, 1.5, 2]), d = r.p([0.25, 0.5]), n = r.i(2, 10), D = a + (n - 1) * d;
    return { v: { a: a, d: d, n: n }, q: 'A training plan starts at ' + a + ' miles on day 1 and adds ' + d + ' mile each day. How far on day ' + n + '?', ov: { card: ['Day 1: ' + a + ' mi', '+' + d + ' mi a day'] },
      a: D + ' miles', why: a + ' + (' + n + ' − 1)(' + d + ') = ' + a + ' + ' + (n - 1) * d + ' = ' + D + '.',
      w: [[(a + n * d) + ' miles', 'Day 1 has no added miles: use n − 1.'], [a * n + ' miles', 'Add ' + d + ' per day.'], [(a + (n - 2) * d) + ' miles', 'Use n − 1 = ' + (n - 1) + '.']],
      h: 'a + (n − 1)d.', sol: [a + ' + (' + n + ' − 1)(' + d + ').', '= ' + a + ' + ' + (n - 1) * d + ' = ' + D + ' miles.'] };
  });
  T('b18-u02', ['running-shoes-calendar'], '3.5', 1, function (r) {
    var a = r.p([1, 1.5, 2]), d = r.p([0.25, 0.5]), k = r.i(2, 9), D = a + d * k;
    return { v: { a: a, d: d, k: k }, q: 'Day 1 is ' + a + ' miles, and each day adds ' + d + ' mile. On which day is the run ' + D + ' miles?', ov: { card: ['Day 1: ' + a + ' mi', '+' + d + ' mi a day'] },
      a: 'Day ' + (k + 1), why: a + ' + (n − 1)(' + d + ') = ' + D + ' → n − 1 = ' + k + ' → n = ' + (k + 1) + '.',
      w: [['Day ' + k, 'Day 1 is the start; add 1.'], ['Day ' + (k + 2), 'Check: day ' + (k + 2) + ' is ' + (D + d) + ' miles.'], ['Day ' + Math.round(D / d), 'Subtract ' + a + ' first.']],
      h: 'Solve ' + a + ' + (n − 1)(' + d + ') = ' + D + '.', sol: [D + ' − ' + a + ' = ' + rnd(D - a, 2) + '.', rnd(D - a, 2) + ' ÷ ' + d + ' = ' + k + ' = n − 1.', 'n = ' + (k + 1) + '.'] };
  });
  T('b18-u03', ['running-shoes-calendar'], '4.1', 1, function (r) {
    var m = r.p([200, 400, 800, 1600]), s = r.p([50, 60, 80, 100, 120, 160, 200, 320, 400]), v = rnd(m / s, 2); if (m / s < 2 || m / s > 8) return null;
    return { v: { m: m, s: s }, q: 'A runner goes ' + m + ' meters in ' + s + ' seconds. What is the average speed, to the nearest hundredth?', ov: { card: [m + ' m', s + ' s'] },
      a: v + ' meters per second', why: m + ' ÷ ' + s + ' = ' + v + ' m/s.',
      w: [[rnd(s / m, 2) + ' meters per second', 'Distance ÷ time, not time ÷ distance.'], [(m - s) + ' meters per second', 'Divide.'], [rnd(m / s * 60, 2) + ' meters per second', 'That is meters per minute.']],
      h: 'Distance ÷ time.', sol: [m + ' ÷ ' + s + ' = ' + v + ' m/s.'] };
  });
  T('b18-u04', ['running-shoes-calendar'], '3.2', 1, function (r) {
    var v = r.p([2, 2.5, 3, 3.5, 4]), t = r.p([30, 45, 60, 90, 120]);
    return { v: { v: v, t: t }, q: 'A runner keeps a steady ' + v + ' meters per second: D(t) = ' + v + 't. Find D(' + t + '), the distance after ' + t + ' seconds.', ov: { card: v + ' m/s' },
      a: (v * t) + ' meters', why: v + ' × ' + t + ' = ' + v * t + ' m.',
      w: [[(v + t) + ' meters', 'Multiply.'], [rnd(t / v, 2) + ' meters', 'Distance = speed × time.'], [(v * t * 60) + ' meters', 'Time is already in seconds.']],
      h: 'Speed × time.', sol: ['D(' + t + ') = ' + v + '(' + t + ') = ' + v * t + ' m.'] };
  });
  T('b18-u05', ['running-shoes-calendar'], '3.3', 1, function (r) {
    var t = r.i(5, 15);
    return { v: { t: t }, q: 'A timed run lasts ' + t + ' minutes. Distance depends on time since the start. What domain makes sense?', ov: { card: t + '-minute run' },
      a: '0 ≤ t ≤ ' + t, why: 'Time goes from the start (0) to the end (' + t + '), including every moment between.',
      w: [['t = 1, 2, 3, …, ' + t, 'Time is continuous: parts of minutes count.'], ['0 &lt; t &lt; ' + t, 'The start and finish are part of the run.'], ['t ≥ 0', 'The run ends at ' + t + ' minutes.']],
      h: 'From start to finish, every moment.', sol: ['Start: 0. End: ' + t + '.', 'All times between: 0 ≤ t ≤ ' + t + '.'] };
  });
  T('b18-u06', ['running-shoes-calendar'], '3.5', 2, function (r) {
    var a = r.p([1, 1.5, 2]), d = r.p([0.25, 0.5]), n = r.i(3, 8), L = a + (n - 1) * d, S = n * (a + L) / 2;
    return { v: { a: a, d: d, n: n }, q: 'A plan starts at ' + a + ' miles on day 1 and adds ' + d + ' mile a day for ' + n + ' days. How many miles in all? (Use n(first + last) ÷ 2.)', ov: { card: ['Day 1: ' + a + ' mi', '+' + d + ' mi a day', n + ' days'] },
      a: S + ' miles', why: 'Last day: ' + L + '. Total: ' + n + '(' + a + ' + ' + L + ') ÷ 2 = ' + S + '.',
      w: [[n * L + ' miles', 'Not every day is as long as the last.'], [n * a + ' miles', 'The runs get longer.'], [n * (a + L) + ' miles', 'Divide by 2.']],
      h: 'Find the last day first.', sol: ['Last day: ' + a + ' + ' + (n - 1) + '(' + d + ') = ' + L + '.', n + '(' + a + ' + ' + L + ') ÷ 2.', '= ' + S + ' miles.'] };
  });

  /* ================= BANK 08 (batch 19): ramp, stairs, ski slope, dog walker, climbing gym, candle ================= */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function fr(a, b) { var s = (a < 0) !== (b < 0) ? '−' : ''; a = Math.abs(a); b = Math.abs(b); var g = gcd(a, b); a /= g; b /= g; return s + (b === 1 ? a : a + '/' + b); }
  function sg(x) { return x < 0 ? '− ' + (-x) : '+ ' + x; }
  function ps(m, x0, y0, X, Y) { return (Y || 'y') + ' ' + (y0 < 0 ? '+ ' + (-y0) : '− ' + y0) + ' = ' + m + '(' + (X || 'x') + ' ' + (x0 < 0 ? '+ ' + (-x0) : '− ' + x0) + ')'; }
  T('b19-r01', ['wheelchair-ramp'], '4.1', 1, function (r) {
    var rr = r.p([1, 1.5, 2, 2.5, 3]), d = r.p([12, 18, 24, 30, 36, 40]); if (rr / d > 0.0834 || rr / d < 0.04) return null; var a = rr * 2, b = d * 2;
    return { v: { r: rr, d: d }, q: 'A planned ramp rises ' + rr + ' ft over a horizontal run of ' + d + ' ft. What is its slope?', ov: { tri: ['up', 'run ' + d + ' ft', 'rise ' + rr + ' ft'] },
      a: fr(a, b), why: 'Slope = rise ÷ run = ' + rr + ' ÷ ' + d + ' = ' + fr(a, b) + '.',
      w: [[fr(b, a), 'Rise over run, not run over rise.'], [String(d - rr), 'Divide; do not subtract.'], [fr(-a, b), 'The ramp goes UP from left to right: positive.']],
      h: 'Slope = rise ÷ run.', sol: ['Rise: ' + rr + ' ft. Run: ' + d + ' ft.', rr + ' ÷ ' + d + ' = ' + fr(a, b) + '.'] };
  });
  T('b19-r02', ['wheelchair-ramp'], '4.1', 1, function (r) {
    var rr = r.p([1, 1.5, 2, 2.5, 3]), d = r.p([14, 18, 24, 30, 36, 40]); if (rr / d > 0.0834 || rr / d < 0.04) return null; var g = rnd(100 * rr / d, 1);
    return { v: { r: rr, d: d }, q: 'A planned ramp rises ' + rr + ' ft over a run of ' + d + ' ft. What is its percent grade, to the nearest tenth?', ov: { tri: ['up', 'run ' + d + ' ft', 'rise ' + rr + ' ft'] },
      a: g + '%', why: rr + ' ÷ ' + d + ' ≈ ' + rnd(rr / d, 4) + '. × 100 = ' + g + '%.',
      w: [[rnd(rr / d, 3) + '%', 'Multiply by 100 to get a percent.'], [rnd(100 * d / rr, 1) + '%', 'Rise ÷ run, not run ÷ rise.'], [rnd(100 * rr / (d + rr), 1) + '%', 'Divide by the run only.']],
      h: 'Slope × 100.', sol: [rr + ' ÷ ' + d + ' ≈ ' + rnd(rr / d, 4) + '.', '× 100 ≈ ' + g + '%.'] };
  });
  T('b19-r03', ['wheelchair-ramp'], '4.1', 1, function (r) {
    var m = r.p([0.05, 0.06, 0.075, 0.08]), d = r.p([12, 16, 20, 24, 30, 40]), R = rnd(m * d, 2);
    return { v: { m: m, d: d }, q: 'A planned ramp has slope ' + m + ' and a horizontal run of ' + d + ' ft. How high does it rise?', slope: m, ov: { tri: ['up', 'run ' + d + ' ft', 'rise ?'] },
      a: R + ' ft', why: 'rise = slope × run = ' + m + ' × ' + d + ' = ' + R + ' ft.',
      w: [[rnd(d / m, 1) + ' ft', 'Multiply; do not divide.'], [rnd(m + d, 3) + ' ft', 'Multiply.'], [rnd(m * d * 10, 2) + ' ft', 'Check the decimal: ' + m + ' × ' + d + '.']],
      h: 'slope = rise ÷ run, so rise = slope × run.', sol: ['rise = ' + m + ' × ' + d + '.', '= ' + R + ' ft.'] };
  });
  T('b19-r04', ['wheelchair-ramp'], '4.2', 1, function (r) {
    var b = r.p([0, 0.5, 1, 1.5, 2]), m = r.p([0.05, 0.06, 0.075, 0.08]);
    return { v: { b: b, m: m }, q: 'A ramp model starts ' + b + ' ft above the sidewalk and rises ' + m + ' ft for each horizontal foot. Which equation gives the height h(x) after x ft?', ov: { card: ['Start: ' + b + ' ft', '+' + m + ' ft per ft'] },
      a: 'h(x) = ' + m + 'x' + (b ? ' + ' + b : ''), why: 'Slope ' + m + ', starting height (y-intercept) ' + b + '.',
      w: [['h(x) = ' + b + 'x + ' + m, 'The rate goes with x.'], ['h(x) = ' + m + 'x − ' + (b || 1), 'The ramp starts ABOVE the sidewalk' + (b ? '' : ' at 0') + '.'], ['h(x) = ' + rnd(m * 100, 1) + 'x' + (b ? ' + ' + b : ''), 'Use the slope ' + m + ', not a percent.']],
      h: 'y = mx + b.', sol: ['m = ' + m + '.', 'b = ' + b + '.', 'h(x) = ' + m + 'x' + (b ? ' + ' + b : '') + '.'] };
  });
  T('b19-r05', ['wheelchair-ramp'], '4.3', 1, function (r) {
    var x = r.p([2, 4, 6, 8, 10]), m = r.p([0.05, 0.06, 0.075, 0.08]), y = r.p([1, 1.5, 2, 2.5]); if (x === y) return null;
    return { v: { x: x, y: y, m: m }, q: 'A ramp model passes through the point (' + x + ', ' + y + ') and has slope ' + m + '. Which is its point-slope form?', ov: { card: ['Point (' + x + ', ' + y + ')', 'Slope ' + m] },
      a: ps(m, x, y), why: 'y − y₁ = m(x − x₁) with (x₁, y₁) = (' + x + ', ' + y + ').',
      w: [[ps(m, y, x), 'x goes with ' + x + ' and y with ' + y + '.'], ['y + ' + y + ' = ' + m + '(x + ' + x + ')', 'Subtract the point: y − ' + y + ', x − ' + x + '.'], ['y − ' + y + ' = ' + x + '(x − ' + m + ')', 'The slope goes in front.']],
      h: 'y − y₁ = m(x − x₁).', sol: ['m = ' + m + ', point (' + x + ', ' + y + ').', ps(m, x, y) + '.'] };
  });
  T('b19-r06', ['wheelchair-ramp'], '4.5', 1, function (r) {
    var m = r.p([0.05, 0.06, 0.075, 0.08]), b = r.p([1, 2, 3]), b0 = r.p([0, 0.5]);
    return { v: { m: m, b: b }, q: 'One ramp follows y = ' + m + 'x' + (b0 ? ' + ' + b0 : '') + '. A second ramp is parallel to it and starts at height ' + b + ' ft. What is its equation?', ov: { card: ['Ramp 1: y = ' + m + 'x' + (b0 ? ' + ' + b0 : ''), 'Ramp 2 starts at ' + b + ' ft'] },
      a: 'y = ' + m + 'x + ' + b, why: 'Parallel lines have the same slope (' + m + '). The new start is the y-intercept: ' + b + '.',
      w: [['y = ' + b + 'x + ' + m, 'The slope stays ' + m + '.'], ['y = −' + m + 'x + ' + b, 'Parallel means the SAME slope.'], ['y = ' + rnd(1 / m, 2) + 'x + ' + b, 'That is a different slope. Parallel keeps ' + m + '.']],
      h: 'Same slope, new intercept.', sol: ['Slope: ' + m + '.', 'Intercept: ' + b + '.', 'y = ' + m + 'x + ' + b + '.'] };
  });
  T('b19-s01', ['stairs-side'], '4.1', 1, function (r) {
    var rr = r.p([6, 7, 8]), d = r.p([10, 11, 12]);
    return { v: { r: rr, d: d }, q: 'Each step in a planned staircase rises ' + rr + ' in. over a run of ' + d + ' in. What is the slope of the stairs?', ov: { tri: ['up', 'run ' + d + ' in.', 'rise ' + rr + ' in.'] },
      a: fr(rr, d), why: 'Slope = rise ÷ run = ' + rr + '/' + d + (gcd(rr, d) > 1 ? ' = ' + fr(rr, d) : '') + '.',
      w: [[fr(d, rr), 'Rise over run.'], [String(d - rr), 'Divide; do not subtract.'], [fr(rr, d + rr), 'Divide by the run only.']],
      h: 'Rise ÷ run.', sol: [rr + ' ÷ ' + d + ' = ' + fr(rr, d) + '.'] };
  });
  T('b19-s02', ['stairs-side'], '4.1', 1, function (r) {
    var rr = r.p([6, 7, 8]), d = r.p([10, 11, 12]), g = rnd(100 * rr / d, 1);
    return { v: { r: rr, d: d }, q: 'Each step rises ' + rr + ' in. over a run of ' + d + ' in. What is the percent grade, to the nearest tenth?', ov: { tri: ['up', 'run ' + d + ' in.', 'rise ' + rr + ' in.'] },
      a: g + '%', why: rr + ' ÷ ' + d + ' ≈ ' + rnd(rr / d, 4) + ' → ' + g + '%.',
      w: [[rnd(100 * d / rr, 1) + '%', 'Rise ÷ run.'], [rnd(rr / d, 3) + '%', 'Multiply by 100.'], [rnd(100 * rr / (rr + d), 1) + '%', 'Divide by the run only.']],
      h: 'Slope × 100.', sol: [rr + ' ÷ ' + d + ' ≈ ' + rnd(rr / d, 4) + '.', '× 100 ≈ ' + g + '%.'] };
  });
  T('b19-s03', ['stairs-side'], '4.1', 1, function (r) {
    var rr = r.p([6, 7, 7.5, 8]), d = r.p([10, 11, 12]), n = r.i(8, 16);
    return { v: { r: rr, d: d, n: n }, q: 'A planned staircase has ' + n + ' steps. Each rises ' + rr + ' in. and runs ' + d + ' in. How high does it climb in all?', ov: { tri: ['up', 'run ' + d + ' in.', 'rise ' + rr + ' in.'], card: n + ' steps' },
      a: rnd(n * rr, 1) + ' in.', why: n + ' × ' + rr + ' = ' + rnd(n * rr, 1) + ' in.',
      w: [[n * d + ' in.', 'That is the total run. Use the rise.'], [rnd(n * (rr + d), 1) + ' in.', 'Only the rise adds height.'], [rnd((n - 1) * rr, 1) + ' in.', 'Each of the ' + n + ' steps rises.']],
      h: 'Steps × rise per step.', sol: [n + ' × ' + rr + ' = ' + rnd(n * rr, 1) + ' in.'] };
  });
  T('b19-s04', ['stairs-side'], '4.2', 1, function (r) {
    var rr = r.p([6, 7, 8]), b = r.p([0, 6, 12, 18]);
    return { v: { r: rr, b: b }, q: 'A staircase starts from a landing ' + b + ' in. above the floor. Each step rises ' + rr + ' in. Which equation gives the height H(s) after s steps?', ov: { card: ['Landing: ' + b + ' in.', 'Each step: +' + rr + ' in.'] },
      a: 'H(s) = ' + rr + 's' + (b ? ' + ' + b : ''), why: 'Each step adds ' + rr + ' (slope). The landing height is the start (intercept): ' + b + '.',
      w: [['H(s) = ' + (b || 1) + 's + ' + rr, 'The ' + rr + ' in. goes with each step.'], ['H(s) = ' + (rr + b) + 's', 'The landing height is added once.'], ['H(s) = ' + rr + 's − ' + (b || 6), 'The landing is above the floor: add.']],
      h: 'Rate × steps + start.', sol: ['Slope: ' + rr + '.', 'Start: ' + b + '.', 'H(s) = ' + rr + 's' + (b ? ' + ' + b : '') + '.'] };
  });
  T('b19-s05', ['stairs-side'], '4.5', 2, function (r) {
    var rr = r.p([6, 7, 8]), d = r.p([10, 11, 12]);
    return { v: { r: rr, d: d }, q: 'Each step rises ' + rr + ' in. over a run of ' + d + ' in., so the handrail has slope ' + fr(rr, d) + '. What is the slope of a brace that is perpendicular to the handrail?', ov: { tri: ['up', 'run ' + d + ' in.', 'rise ' + rr + ' in.'] },
      a: fr(-d, rr), why: 'Perpendicular slopes are opposite reciprocals: flip ' + fr(rr, d) + ' and change the sign.',
      w: [[fr(d, rr), 'Change the sign, too.'], [fr(-rr, d), 'Flip the fraction, too.'], [fr(rr, d), 'That is parallel, not perpendicular.']],
      h: 'Flip and change the sign.', sol: ['Slope: ' + fr(rr, d) + '.', 'Opposite reciprocal: ' + fr(-d, rr) + '.'] };
  });
  T('b19-s06', ['stairs-side'], '4.3', 1, function (r) {
    var rr = r.p([6, 7, 8]), d = r.p([10, 11, 12]), k = r.i(2, 5), x = k * d, y = k * rr, m = fr(rr, d);
    return { v: { x: x, y: y, r: rr, d: d }, q: 'The handrail line has slope ' + m + ' and passes through (' + x + ', ' + y + '), in inches. Which is its point-slope form?', ov: { card: ['Point (' + x + ', ' + y + ')', 'Slope ' + m] },
      a: ps(m, x, y), why: 'y − y₁ = m(x − x₁) with (' + x + ', ' + y + ').',
      w: [[ps(m, y, x), 'x goes with ' + x + ', y with ' + y + '.'], ['y + ' + y + ' = ' + m + '(x + ' + x + ')', 'Subtract the point.'], [ps(fr(d, rr), x, y), 'Slope is rise over run: ' + m + '.']],
      h: 'y − y₁ = m(x − x₁).', sol: ['m = ' + m + '.', ps(m, x, y) + '.'] };
  });
  T('b19-k01', ['ski-slopes-four'], '4.1', 1, function (r) {
    var rr = r.p([20, 30, 40, 50, 60]), d = r.p([100, 120, 150, 200, 250]);
    return { v: { r: rr, d: d }, q: 'Going left to right, a ski trail drops ' + rr + ' m over ' + d + ' horizontal m. What is its slope?', ov: { tri: ['down', 'run ' + d + ' m', 'drop ' + rr + ' m'] },
      a: fr(-rr, d), why: 'A drop is a negative rise: −' + rr + ' ÷ ' + d + ' = ' + fr(-rr, d) + '.',
      w: [[fr(rr, d), 'Going down left to right: negative.'], [fr(-d, rr), 'Rise over run.'], [fr(d, rr), 'Rise over run, and a drop is negative.']],
      h: 'Down means a negative rise.', sol: ['Rise: −' + rr + '. Run: ' + d + '.', 'Slope: ' + fr(-rr, d) + '.'] };
  });
  T('b19-k02', ['ski-slopes-four'], '4.1', 1, function (r) {
    var rr = r.p([10, 15, 20, 30, 40]), d = r.p([100, 120, 150, 200]);
    return { v: { r: rr, d: d }, q: 'Going left to right, a trail to the lift climbs ' + rr + ' m over ' + d + ' horizontal m. What is its slope? (Drawn below the photo, not shown in it.)', ov: { tri: ['up', 'run ' + d + ' m', 'rise ' + rr + ' m'] },
      a: fr(rr, d), why: rr + ' ÷ ' + d + ' = ' + fr(rr, d) + '. Up, so positive.',
      w: [[fr(-rr, d), 'Climbing left to right: positive.'], [fr(d, rr), 'Rise over run.'], [String(d - rr), 'Divide.']],
      h: 'Rise ÷ run.', sol: [rr + ' ÷ ' + d + ' = ' + fr(rr, d) + '.'] };
  });
  T('b19-k03', ['ski-slopes-four'], '4.1', 1, function (r) {
    var d = r.p([50, 80, 100, 150]);
    return { v: { d: d }, q: 'At the bottom, the snow is flat for ' + d + ' horizontal m. What is the slope of that part?', ov: { tri: ['flat', 'run ' + d + ' m', 'rise 0'] },
      a: '0', why: 'No rise: 0 ÷ ' + d + ' = 0.',
      w: [['Undefined', 'Undefined is for a straight-up (vertical) line.'], [String(d), 'Rise ÷ run = 0 ÷ ' + d + '.'], ['1', 'A slope of 1 rises as much as it runs.']],
      h: 'How much does it rise?', sol: ['Rise: 0.', '0 ÷ ' + d + ' = 0.'] };
  });
  T('b19-k04', ['ski-slopes-four'], '4.1', 1, function (r) {
    var rr = r.p([10, 15, 20, 30]);
    return { v: { r: rr }, q: 'Imagine a straight-down cliff that drops ' + rr + ' m with no horizontal run. What is its slope? (Drawn, not in the photo.)', ov: { tri: ['cliff', 'run 0', 'drop ' + rr + ' m'] },
      a: 'Undefined', why: 'Slope = −' + rr + ' ÷ 0, and you cannot divide by 0. A vertical line\'s slope is Undefined.',
      w: [['0', '0 is for a flat (horizontal) line.'], ['−' + rr, 'Divide by the run, which is 0: Undefined.'], ['−1', 'That is a 45° drop, not a vertical one.']],
      h: 'Can you divide by 0?', sol: ['Rise: −' + rr + '. Run: 0.', 'Dividing by 0 is Undefined.'] };
  });
  T('b19-k05', ['ski-slopes-four'], '4.1', 1, function (r) {
    var a = r.p([20, 25, 30, 35]), b = r.p([40, 45, 50, 60]), d = r.p([100, 150, 200]), sw = r.i(0, 1), A = sw ? b : a, B = sw ? a : b;
    var Ans = 'Trail ' + (A > B ? 'A' : 'B') + ': its slope is ' + fr(-Math.max(A, B), d);
    return { v: { a: A, b: B, d: d }, q: 'Trail A drops ' + A + ' m and trail B drops ' + B + ' m, both over ' + d + ' horizontal m. Which trail is steeper?', slope: (A + B) / 2 / d, ov: { tri: ['down', 'run ' + d + ' m', 'drop'], card: ['A drops ' + A + ' m', 'B drops ' + B + ' m'] },
      a: Ans, why: 'A: ' + fr(-A, d) + '. B: ' + fr(-B, d) + '. Steeper = bigger size (absolute value) of the slope.',
      w: [['Trail ' + (A > B ? 'B' : 'A') + ': its slope is ' + fr(-Math.min(A, B), d), fr(-Math.min(A, B), d) + ' is closer to 0: less steep.'], ['They are equally steep', 'They have the same run but different drops.'], ['Neither: both slopes are negative', 'Compare the sizes: |' + fr(-A, d) + '| and |' + fr(-B, d) + '|.']],
      h: 'Same run: the bigger drop is steeper.', sol: ['A: ' + fr(-A, d) + '.', 'B: ' + fr(-B, d) + '.', Ans + '.'] };
  });
  T('b19-k06', ['ski-slopes-four'], '4.2', 1, function (r) {
    var b = r.p([500, 800, 1000, 1200]), rr = r.p([10, 15, 20, 30]);
    return { v: { b: b, r: rr }, q: 'A skier starts at an elevation of ' + b + ' m and drops ' + rr + ' m for every 100 horizontal m. Which equation gives the elevation h(x) after x horizontal m?', ov: { card: ['Start: ' + b + ' m', '−' + rr + ' m per 100 m'] },
      a: 'h(x) = ' + b + ' − ' + rnd(rr / 100, 2) + 'x', why: 'Slope: −' + rr + '/100 = −' + rnd(rr / 100, 2) + '. Start (intercept): ' + b + '.',
      w: [['h(x) = ' + b + ' − ' + rr + 'x', 'It drops ' + rr + ' per 100 m, not per meter.'], ['h(x) = ' + b + ' + ' + rnd(rr / 100, 2) + 'x', 'The skier goes down: negative slope.'], ['h(x) = ' + rnd(rr / 100, 2) + ' − ' + b + 'x', 'The start goes alone; the rate goes with x.']],
      h: 'Per-meter rate first: ' + rr + ' ÷ 100.', sol: ['Rate: −' + rr + ' ÷ 100 = −' + rnd(rr / 100, 2) + ' m per m.', 'h(x) = ' + b + ' − ' + rnd(rr / 100, 2) + 'x.'] };
  });
  function feeT(id, scene, U, Us, who) {
    T(id + '1', [scene], '4.2', 1, function (r) {
      var b = r.p([5, 8, 10, 12, 15]), m = r.p([8, 10, 12, 14, 15]), x = r.i(2, 9);
      return { v: { b: b, m: m, x: x }, q: who + ' charges ' + M(b) + ' once plus ' + M(m) + ' per ' + U + '. What is the total for ' + x + ' ' + Us + '?', ov: { card: [M(b) + ' once', M(m) + ' per ' + U] },
        a: M(b + m * x), why: b + ' + ' + m + ' × ' + x + ' = ' + M(b + m * x) + '.',
        w: [[M((b + m) * x), 'The ' + M(b) + ' is paid once.'], [M(m * x), 'Add the ' + M(b) + ' fee.'], [M(b * x + m), 'The ' + M(m) + ' is per ' + U + '.']],
        h: 'Fee + rate × ' + Us + '.', sol: [b + ' + ' + m + '(' + x + ').', '= ' + M(b + m * x) + '.'] };
    });
    T(id + '2', [scene], '4.2', 1, function (r) {
      var b = r.p([5, 8, 10, 12, 15]), m = r.p([8, 10, 12, 14, 15]);
      return { v: { b: b, m: m }, q: who + ' charges ' + M(b) + ' once plus ' + M(m) + ' per ' + U + '. Which equation gives the cost C(x) for x ' + Us + '?', ov: { card: [M(b) + ' once', M(m) + ' per ' + U] },
        a: 'C(x) = ' + m + 'x + ' + b, why: 'Slope = rate (' + m + '). Intercept = one-time fee (' + b + ').',
        w: [['C(x) = ' + b + 'x + ' + m, 'The rate goes with x.'], ['C(x) = ' + (b + m) + 'x', 'The fee is paid once.'], ['C(x) = ' + m + 'x − ' + b, 'The fee adds to the cost.']],
        h: 'y = mx + b.', sol: ['m = ' + m + ', b = ' + b + '.', 'C(x) = ' + m + 'x + ' + b + '.'] };
    });
    T(id + '3', [scene], '4.3', 1, function (r) {
      var b = r.p([5, 8, 10, 12, 15]), m = r.p([8, 10, 12, 14, 15]), x = r.i(2, 6), T0 = b + m * x;
      return { v: { m: m, x: x, T: T0 }, q: who + ' charges ' + M(m) + ' per ' + U + ' plus a one-time fee. ' + x + ' ' + Us + ' cost ' + M(T0) + '. Which is the point-slope form?', ov: { card: [M(m) + ' per ' + U, x + ' ' + Us + ': ' + M(T0)] },
        a: ps(m, x, T0, 'x', 'C'), why: 'Point (' + x + ', ' + T0 + '), slope ' + m + ': C − ' + T0 + ' = ' + m + '(x − ' + x + ').',
        w: [[ps(m, T0, x, 'x', 'C'), 'C goes with ' + T0 + ', x with ' + x + '.'], ['C + ' + T0 + ' = ' + m + '(x + ' + x + ')', 'Subtract the point.'], [ps(x, m, T0, 'x', 'C'), 'The slope is the rate, ' + m + '.']],
        h: 'y − y₁ = m(x − x₁).', sol: ['Point: (' + x + ', ' + T0 + '). Slope: ' + m + '.', ps(m, x, T0, 'x', 'C') + '.'] };
    });
    T(id + '4', [scene], '4.2', 1, function (r) {
      var b = r.p([5, 8, 10, 12, 15]), m = r.p([8, 10, 12, 14, 15]), x = r.i(2, 6), T0 = b + m * x;
      return { v: { m: m, x: x, T: T0 }, q: who + ' charges ' + M(m) + ' per ' + U + ' plus a one-time fee. ' + x + ' ' + Us + ' cost ' + M(T0) + '. What is the one-time fee?', ov: { card: [M(m) + ' per ' + U, x + ' ' + Us + ': ' + M(T0)] },
        a: M(b), why: T0 + ' − ' + m + ' × ' + x + ' = ' + T0 + ' − ' + m * x + ' = ' + M(b) + '.',
        w: [[M(T0 - m), 'Subtract the cost of all ' + x + ' ' + Us + '.'], [M(T0 / x), 'That divides the fee into each ' + U + '.'], [M(T0 + m * x), 'Subtract; do not add.']],
        h: 'Total − rate × ' + Us + '.', sol: [m + ' × ' + x + ' = ' + m * x + '.', T0 + ' − ' + m * x + ' = ' + M(b) + '.'] };
    });
    T(id + '5', [scene], '2.2', 1, function (r) {
      var b = r.p([5, 8, 10, 12, 15]), m = r.p([8, 10, 12, 14, 15]), B = r.p([40, 50, 60, 75, 100]), n = Math.floor((B - b) / m); if ((B - b) % m === 0 || n < 1) return null;
      return { v: { b: b, m: m, B: B }, q: who + ' charges ' + M(b) + ' once plus ' + M(m) + ' per ' + U + '. With ' + M(B) + ', how many whole ' + Us + ' can you pay for?', ov: { card: [M(b) + ' once', M(m) + ' per ' + U, 'Budget ' + M(B)] },
        a: n + ' ' + Us, why: b + ' + ' + m + 'x ≤ ' + B + ' → x ≤ ' + rnd((B - b) / m, 2) + '. Round down: ' + n + '.',
        w: [[(n + 1) + ' ' + Us, 'That costs ' + M(b + m * (n + 1)) + '.'], [Math.floor(B / m) + ' ' + Us, 'Pay the ' + M(b) + ' fee first.'], [rnd((B - b) / m, 2) + ' ' + Us, 'Whole ' + Us + ' only.']],
        h: 'Fee + rate × x ≤ budget.', sol: [b + ' + ' + m + 'x ≤ ' + B + '.', m + 'x ≤ ' + (B - b) + '.', 'x ≤ ' + rnd((B - b) / m, 2) + ': ' + n + '.'] };
    });
  }
  feeT('b19-d', 'dog-walker', 'walk', 'walks', 'A dog walker');
  T('b19-d6', ['dog-walker'], '4.2', 1, function (r) {
    var b = r.p([5, 8, 10, 12, 15]), m = r.p([8, 10, 12, 14, 15]);
    return { v: { b: b, m: m }, q: 'A dog walker\'s cost is C(x) = ' + m + 'x + ' + b + ' for x walks. What does the y-intercept, ' + b + ', mean?', ov: { card: 'C(x) = ' + m + 'x + ' + b },
      a: 'A one-time fee of ' + M(b), why: 'At x = 0 walks, C = ' + b + ': the cost before any walks.',
      w: [['Each walk costs ' + M(b), 'Each walk costs ' + M(m) + ' (the slope).'], [b + ' walks are free', 'It is dollars, not walks.'], ['The total for ' + m + ' walks', 'The intercept is where x = 0.']],
      h: 'What is C(0)?', sol: ['C(0) = ' + b + '.', 'A one-time fee of ' + M(b) + '.'] };
  });
  feeT('b19-g', 'climbing-gym', 'hour', 'hours', 'A climbing gym');
  T('b19-g6', ['climbing-gym'], '4.1', 1, function (r) {
    var b = r.p([5, 8, 10, 12, 15]), m = r.p([8, 10, 12, 14, 15]), x1 = r.i(1, 3), x2 = x1 + r.i(1, 4), y1 = b + m * x1, y2 = b + m * x2;
    return { v: { m: m, x1: x1, x2: x2, y1: y1, y2: y2 }, q: 'At a climbing gym, ' + x1 + ' hours cost ' + M(y1) + ' and ' + x2 + ' hours cost ' + M(y2) + '. What is the cost per hour (the slope)?', ov: { card: [x1 + ' hr: ' + M(y1), x2 + ' hr: ' + M(y2)] },
      a: M(m) + ' per hour', why: '(' + y2 + ' − ' + y1 + ') ÷ (' + x2 + ' − ' + x1 + ') = ' + (y2 - y1) + ' ÷ ' + (x2 - x1) + ' = ' + m + '.',
      w: [[M(rnd(y2 / x2, 2)) + ' per hour', 'That includes the one-time fee. Use the change.'], [M(y2 - y1) + ' per hour', 'Divide by the change in hours: ' + (x2 - x1) + '.'], [M(rnd((x2 - x1) / (y2 - y1), 2)) + ' per hour', 'Change in cost ÷ change in hours.']],
      h: 'Change in cost ÷ change in hours.', sol: ['Cost change: ' + (y2 - y1) + '.', 'Hours change: ' + (x2 - x1) + '.', m + ' per hour.'] };
  });
  var CNOTE = 'A math model, not candle-safety advice.';
  T('b19-c1', ['candle-ruler'], '3.2', 1, function (r) {
    var b = r.p([3, 4, 5, 6]), rr = r.p([0.1, 0.2, 0.25, 0.4, 0.5]), t = r.i(1, 6); if (b - rr * t <= 0) return null; var H = rnd(b - rr * t, 2);
    return { v: { b: b, r: rr, t: t }, q: 'In a model, a candle starts with ' + b + ' in. of wax and loses ' + rr + ' in. an hour. How much is left after ' + t + ' hours?', ov: { card: ['Start: ' + b + ' in.', '−' + rr + ' in. an hour'] }, note: CNOTE,
      a: H + ' in.', why: b + ' − ' + rr + ' × ' + t + ' = ' + b + ' − ' + rnd(rr * t, 2) + ' = ' + H + '.',
      w: [[rnd(b + rr * t, 2) + ' in.', 'The wax goes DOWN.'], [rnd(rr * t, 2) + ' in.', 'That is how much melted. Subtract from ' + b + '.'], [rnd(b - rr, 2) + ' in.', 'That is after 1 hour.']],
      h: 'Start − rate × hours.', sol: [rr + ' × ' + t + ' = ' + rnd(rr * t, 2) + '.', b + ' − ' + rnd(rr * t, 2) + ' = ' + H + ' in.'] };
  });
  T('b19-c2', ['candle-ruler'], '4.2', 1, function (r) {
    var b = r.p([3, 4, 5, 6]), rr = r.p([0.1, 0.2, 0.25, 0.4, 0.5]);
    return { v: { b: b, r: rr }, q: 'In a model, a candle starts at ' + b + ' in. and loses ' + rr + ' in. an hour. Which equation gives the height h(t) after t hours?', ov: { card: ['Start: ' + b + ' in.', '−' + rr + ' in. an hour'] }, note: CNOTE,
      a: 'h(t) = ' + b + ' − ' + rr + 't', why: 'Slope −' + rr + ' (it shrinks), intercept ' + b + '.',
      w: [['h(t) = ' + b + ' + ' + rr + 't', 'The candle gets shorter: negative slope.'], ['h(t) = ' + rr + ' − ' + b + 't', 'The ' + b + ' is the start; ' + rr + ' goes with t.'], ['h(t) = ' + rnd(b - rr, 2) + 't', 'The start is not multiplied by t.']],
      h: 'Start − rate × t.', sol: ['b = ' + b + ', m = −' + rr + '.', 'h(t) = ' + b + ' − ' + rr + 't.'] };
  });
  T('b19-c3', ['candle-ruler'], '4.2', 1, function (r) {
    var b = r.p([3, 4, 5, 6]), rr = r.p([0.1, 0.2, 0.25, 0.4, 0.5]), t = r.i(1, 6), H = rnd(b - rr * t, 2); if (H <= 0) return null;
    return { v: { r: rr, t: t, H: H }, q: 'In a model, a candle loses ' + rr + ' in. an hour. After ' + t + ' hours, ' + H + ' in. is left. How tall was it at the start?', ov: { card: ['−' + rr + ' in. an hour', 'After ' + t + ' hr: ' + H + ' in.'] }, note: CNOTE,
      a: b + ' in.', why: H + ' + ' + rr + ' × ' + t + ' = ' + H + ' + ' + rnd(rr * t, 2) + ' = ' + b + '.',
      w: [[rnd(H - rr * t, 2) + ' in.', 'Undo the loss: add it back.'], [rnd(H + rr, 2) + ' in.', 'It burned for ' + t + ' hours.'], [rnd(H * t, 2) + ' in.', 'Add back ' + rr + ' × ' + t + '.']],
      h: 'Add back what melted.', sol: ['Melted: ' + rr + ' × ' + t + ' = ' + rnd(rr * t, 2) + '.', H + ' + ' + rnd(rr * t, 2) + ' = ' + b + ' in.'] };
  });
  T('b19-c4', ['candle-ruler'], '4.6', 1, function (r) {
    var b = r.p([3, 4, 5, 6]), rr = r.p([0.2, 0.25, 0.4, 0.5]), z = rnd(b / rr, 2);
    return { v: { b: b, r: rr }, q: 'In a model, wax starts at ' + b + ' in. and drops ' + rr + ' in. an hour. When does the model reach 0 in.?', ov: { card: ['Start: ' + b + ' in.', '−' + rr + ' in. an hour'] }, note: CNOTE,
      a: 'After ' + z + ' hours', why: b + ' − ' + rr + 't = 0 → t = ' + b + ' ÷ ' + rr + ' = ' + z + '.',
      w: [['After ' + rnd(b * rr, 2) + ' hours', 'Divide; do not multiply.'], ['After ' + rnd(rr / b, 3) + ' hours', b + ' ÷ ' + rr + ', not the other way.'], ['After ' + rnd(b - rr, 2) + ' hours', 'Set the height to 0 and solve.']],
      h: 'Set h(t) = 0.', sol: [b + ' − ' + rr + 't = 0.', rr + 't = ' + b + '.', 't = ' + z + ' hours.'] };
  });
  T('b19-c5', ['candle-ruler'], '4.1', 1, function (r) {
    var b = r.p([3, 4, 5, 6]), rr = r.p([0.1, 0.2, 0.25, 0.4, 0.5]), t = r.i(2, 6), H = rnd(b - rr * t, 2); if (H <= 0) return null;
    return { v: { b: b, t: t, H: H }, q: 'A candle was ' + b + ' in. tall at the start and ' + H + ' in. after ' + t + ' hours. What is the average rate of change?', ov: { card: ['Start: ' + b + ' in.', 'After ' + t + ' hr: ' + H + ' in.'] }, note: CNOTE,
      a: '−' + rr + ' in. per hour', why: '(' + H + ' − ' + b + ') ÷ ' + t + ' = ' + N(rnd(H - b, 2)) + ' ÷ ' + t + ' = −' + rr + '.',
      w: [[rr + ' in. per hour', 'The candle got shorter: negative.'], ['−' + rnd(b - H, 2) + ' in. per hour', 'Divide by ' + t + ' hours.'], ['−' + rnd(H / t, 2) + ' in. per hour', 'Use the change: ' + H + ' − ' + b + '.']],
      h: 'Change in height ÷ change in time.', sol: ['Change: ' + H + ' − ' + b + ' = ' + N(rnd(H - b, 2)) + '.', '÷ ' + t + ' = −' + rr + '.'] };
  });
  T('b19-c6', ['candle-ruler'], '2.6', 2, function (r) {
    var b = r.p([3, 4, 5, 6]), rr = r.p([0.2, 0.25, 0.4, 0.5]), z = rnd((b - 1) / rr, 2);
    return { v: { b: b, r: rr }, q: 'In a model, wax starts at ' + b + ' in. and drops ' + rr + ' in. an hour. For which times t (in hours) is at least 1 in. left?', ov: { card: ['Start: ' + b + ' in.', '−' + rr + ' in. an hour'] }, note: CNOTE,
      a: '0 ≤ t ≤ ' + z, why: b + ' − ' + rr + 't ≥ 1 → ' + rr + 't ≤ ' + (b - 1) + ' → t ≤ ' + z + '. Time starts at 0.',
      w: [['0 ≤ t ≤ ' + rnd(b / rr, 2), 'That is when it reaches 0, not 1 in.'], ['t ≥ ' + z, 'The wax shrinks: later times have LESS.'], ['0 ≤ t ≤ ' + rnd((b + 1) / rr, 2), 'Subtract 1 from ' + b + '.']],
      h: 'Solve ' + b + ' − ' + rr + 't ≥ 1.', sol: [b + ' − ' + rr + 't ≥ 1.', rr + 't ≤ ' + (b - 1) + '.', 't ≤ ' + z + ', so 0 ≤ t ≤ ' + z + '.'] };
  });

  /* ================= BANK 09 (batch 20): play tickets (theater seats), party snacks, city grid, soccer field, cold morning, bake sale ================= */
  function tkC(A, S) { return ['Adults ' + M(A), 'Students ' + M(S)]; }
  T('b20-t1', ['theater-seat-rows'], '1.1', 1, function (r) {
    var A = r.p([10, 12, 14]), S = r.p([6, 8]), x = r.i(8, 30), y = r.i(8, 40);
    return { v: { A: A, S: S, x: x, y: y }, q: 'Play tickets are ' + M(A) + ' for adults and ' + M(S) + ' for students. How much is made from ' + x + ' adult and ' + y + ' student tickets?', ov: { card: tkC(A, S) },
      a: M(A * x + S * y), why: A + '(' + x + ') + ' + S + '(' + y + ') = ' + A * x + ' + ' + S * y + ' = ' + M(A * x + S * y) + '.',
      w: [[M(A * y + S * x), 'Adult price goes with adult tickets.'], [M((A + S) * (x + y)), 'Multiply each price by its own count.'], [M(A * x + S * y - S), 'Check: ' + S + ' × ' + y + ' = ' + S * y + '.']],
      h: 'Price × count for each, then add.', sol: [A + ' × ' + x + ' = ' + A * x + '.', S + ' × ' + y + ' = ' + S * y + '.', 'Total: ' + M(A * x + S * y) + '.'] };
  });
  T('b20-t2', ['theater-seat-rows'], '4.4', 1, function (r) {
    var A = r.p([10, 12, 14]), S = r.p([6, 8]), R = r.p([240, 360, 480, 600]);
    return { v: { A: A, S: S, R: R }, q: 'Adult tickets (x) are ' + M(A) + ' and student tickets (y) are ' + M(S) + '. Which equation shows ticket sales of exactly ' + M(R) + '?', ov: { card: tkC(A, S).concat(['Goal ' + M(R)]) },
      a: A + 'x + ' + S + 'y = ' + R, why: 'Adult money ' + A + 'x plus student money ' + S + 'y equals ' + R + '.',
      w: [[S + 'x + ' + A + 'y = ' + R, 'x is adults: ' + A + 'x.'], ['x + y = ' + R, R + ' is dollars, not tickets.'], [A + 'x + ' + S + 'y ≤ ' + R, '"Exactly" means =.']],
      h: 'Price × tickets for each kind.', sol: ['Adults: ' + A + 'x.', 'Students: ' + S + 'y.', A + 'x + ' + S + 'y = ' + R + '.'] };
  });
  T('b20-t3', ['theater-seat-rows'], '4.4', 1, function (r) {
    var A = r.p([10, 12, 15]), S = r.p([6, 8]), R = r.p([240, 360, 480, 600]); if (R % A || R % S) return null;
    return { v: { A: A, S: S, R: R }, q: 'Ticket sales follow ' + A + 'x + ' + S + 'y = ' + R + ' (x adults, y students). If ONLY adult tickets were sold, how many? (the x-intercept)', ov: { card: tkC(A, S).concat(['Sales ' + M(R)]) },
      a: R / A + ' adult tickets', why: 'Set y = 0: ' + A + 'x = ' + R + ' → x = ' + R / A + '.',
      w: [[R / S + ' adult tickets', 'That is the student-only number. Use ' + M(A) + '.'], [R / (A + S) + ' adult tickets', 'Set y = 0 first.'], [(R - A) + ' adult tickets', 'Divide by ' + A + '.']],
      h: 'Set y = 0.', sol: [A + 'x + ' + S + '(0) = ' + R + '.', 'x = ' + R + ' ÷ ' + A + ' = ' + R / A + '.'] };
  });
  T('b20-t4', ['theater-seat-rows'], '4.4', 1, function (r) {
    var A = r.p([10, 12, 15]), S = r.p([6, 8]), R = r.p([240, 360, 480, 600]); if (R % A || R % S) return null;
    return { v: { A: A, S: S, R: R }, q: 'Ticket sales follow ' + A + 'x + ' + S + 'y = ' + R + ' (x adults, y students). If ONLY student tickets were sold, how many? (the y-intercept)', ov: { card: tkC(A, S).concat(['Sales ' + M(R)]) },
      a: R / S + ' student tickets', why: 'Set x = 0: ' + S + 'y = ' + R + ' → y = ' + R / S + '.',
      w: [[R / A + ' student tickets', 'That is adult-only. Use ' + M(S) + '.'], [(R - S) + ' student tickets', 'Divide by ' + S + '.'], [R / (A + S) + ' student tickets', 'Set x = 0 first.']],
      h: 'Set x = 0.', sol: [A + '(0) + ' + S + 'y = ' + R + '.', 'y = ' + R + ' ÷ ' + S + ' = ' + R / S + '.'] };
  });
  T('b20-t5', ['theater-seat-rows'], '2.2', 1, function (r) {
    var A = r.p([10, 12, 14]), S = r.p([6, 8]), x = r.i(2, 5), B = r.p([80, 100, 120, 150]), n = Math.floor((B - A * x) / S); if ((B - A * x) % S === 0 || n < 1) return null;
    return { v: { A: A, S: S, x: x, B: B }, q: 'A family buys ' + x + ' adult tickets at ' + M(A) + ' and has ' + M(B) + ' in all. What is the most ' + M(S) + ' student tickets they can add?', ov: { card: tkC(A, S).concat(['Budget ' + M(B)]) },
      a: n + ' student tickets', why: A + '(' + x + ') + ' + S + 'y ≤ ' + B + ' → ' + S + 'y ≤ ' + (B - A * x) + ' → y ≤ ' + rnd((B - A * x) / S, 2) + '. Round down: ' + n + '.',
      w: [[(n + 1) + ' student tickets', 'That costs ' + M(A * x + S * (n + 1)) + '.'], [Math.floor(B / S) + ' student tickets', 'Pay for the adult tickets first.'], [rnd((B - A * x) / S, 2) + ' student tickets', 'Whole tickets only.']],
      h: 'Adults first, then what is left.', sol: ['Adults: ' + A * x + '.', 'Left: ' + (B - A * x) + '.', (B - A * x) + ' ÷ ' + S + ' ≈ ' + rnd((B - A * x) / S, 2) + ' → ' + n + '.'] };
  });
  T('b20-t6', ['theater-seat-rows'], '5.5', 2, function (r) {
    var A = r.p([10, 12, 14]), S = r.p([6, 8]), n = r.p([20, 25, 30, 40]), x = r.i(4, n - 4), R = A * x + S * (n - x);
    return { v: { A: A, S: S, n: n, x: x }, q: 'A group buys ' + n + ' tickets (adults at ' + M(A) + ', students at ' + M(S) + ') and pays ' + M(R) + '. How many of each?', ov: { card: tkC(A, S).concat([n + ' tickets: ' + M(R)]) },
      a: x + ' adults and ' + (n - x) + ' students', why: 'x + y = ' + n + ' and ' + A + 'x + ' + S + 'y = ' + R + '. Replace y: ' + A + 'x + ' + S + '(' + n + ' − x) = ' + R + ' → ' + (A - S) + 'x = ' + (R - S * n) + ' → x = ' + x + '.',
      w: [[(n - x) + ' adults and ' + x + ' students', 'Check: ' + A + '(' + (n - x) + ') + ' + S + '(' + x + ') = ' + (A * (n - x) + S * x) + '.'], [n / 2 + ' adults and ' + n / 2 + ' students', 'Check the money: it must be ' + M(R) + '.'], [rnd(R / A, 1) + ' adults and 0 students', 'There must be ' + n + ' tickets in all.']],
      h: 'Two equations: count and money.', sol: ['x + y = ' + n + '; ' + A + 'x + ' + S + 'y = ' + R + '.', A + 'x + ' + S * n + ' − ' + S + 'x = ' + R + '.', (A - S) + 'x = ' + (R - S * n) + ' → x = ' + x + ', y = ' + (n - x) + '.'] };
  });
  T('b20-p1', ['party-snacks'], '1.1', 1, function (r) {
    var a = r.p([2, 3, 4]), b = r.p([1, 1.5, 2]), x = r.i(3, 10), y = r.i(6, 20);
    return { v: { a: a, b: b, x: x, y: y }, q: 'For a party order, chips are ' + M(a) + ' a bag and drinks are ' + M(b) + ' each. What do ' + x + ' bags and ' + y + ' drinks cost?', ov: { card: ['Chips ' + M(a) + ' a bag', 'Drinks ' + M(b) + ' each'] },
      a: M(a * x + b * y), why: a + '(' + x + ') + ' + b + '(' + y + ') = ' + M(a * x) + ' + ' + M(b * y) + ' = ' + M(a * x + b * y) + '.',
      w: [[M(a * y + b * x), 'Chips price goes with bags.'], [M((a + b) * (x + y)), 'Multiply each price by its own count.'], [M(a * x + b), 'There are ' + y + ' drinks.']],
      h: 'Each price × its count, then add.', sol: [M(a * x) + ' + ' + M(b * y) + ' = ' + M(a * x + b * y) + '.'] };
  });
  T('b20-p2', ['party-snacks'], '4.4', 1, function (r) {
    var a = r.p([2, 3, 4]), b = r.p([1, 2, 3]), B = r.p([24, 36, 48, 60]); if (a === b) return null;
    return { v: { a: a, b: b, B: B }, q: 'Chips are ' + M(a) + ' a bag (x) and drinks ' + M(b) + ' each (y). Which equation shows spending exactly ' + M(B) + '?', ov: { card: ['Chips ' + M(a) + ' a bag', 'Drinks ' + M(b) + ' each', 'Budget ' + M(B)] },
      a: a + 'x + ' + b + 'y = ' + B, why: 'Chip money ' + a + 'x + drink money ' + b + 'y = ' + B + '.',
      w: [[b + 'x + ' + a + 'y = ' + B, 'x is bags: ' + a + 'x.'], ['x + y = ' + B, B + ' is dollars.'], [a + 'x − ' + b + 'y = ' + B, 'Both costs add.']],
      h: 'Price × amount for each.', sol: [a + 'x + ' + b + 'y = ' + B + '.'] };
  });
  T('b20-p3', ['party-snacks'], '4.4', 1, function (r) {
    var a = r.p([2, 3, 4]), b = r.p([1, 2, 3]), B = r.p([24, 36, 48, 60]); if (a === b || B % a) return null;
    return { v: { a: a, B: B }, q: 'With ' + M(B) + ', how many ' + M(a) + ' bags of chips can be bought if no drinks are bought? (' + a + 'x + ' + b + 'y = ' + B + ', y = 0)', ov: { card: ['Chips ' + M(a) + ' a bag', 'Budget ' + M(B)] },
      a: B / a + ' bags', why: a + 'x = ' + B + ' → x = ' + B / a + '.',
      w: [[B / b + ' bags', 'Use the chip price, ' + M(a) + '.'], [(B - a) + ' bags', 'Divide.'], [B * a + ' bags', 'Divide by ' + a + '.']],
      h: 'Set y = 0.', sol: [a + 'x = ' + B + '.', 'x = ' + B / a + '.'] };
  });
  T('b20-p4', ['party-snacks'], '4.4', 2, function (r) {
    var a = r.p([2, 3, 4]), b = r.p([1, 2, 3]), B = r.p([24, 36, 48]); if (a === b) return null;
    return { v: { a: a, b: b }, q: 'The budget line is ' + a + 'x + ' + b + 'y = ' + B + ' (x = bags of chips, y = drinks). What is its slope?', ov: { card: ['Chips ' + M(a) + ' a bag', 'Drinks ' + M(b) + ' each'] },
      a: fr(-a, b), why: b + 'y = −' + a + 'x + ' + B + ' → y = ' + fr(-a, b) + 'x + ' + fr(B, b) + '. Each extra bag means ' + fr(a, b) + ' fewer drinks.',
      w: [[fr(a, b), 'More chips means FEWER drinks: negative.'], [fr(-b, a), 'Solve for y: −' + a + '/' + b + '.'], [String(-a), 'Divide by ' + b + ' too.']],
      h: 'Solve for y.', sol: [b + 'y = −' + a + 'x + ' + B + '.', 'y = ' + fr(-a, b) + 'x + ' + fr(B, b) + '.', 'Slope ' + fr(-a, b) + '.'] };
  });
  T('b20-p5', ['party-snacks'], '2.2', 1, function (r) {
    var a = r.p([2, 3, 4]), b = r.p([1.5, 2, 3]), x = r.i(2, 6), B = r.p([24, 36, 48]), n = Math.floor((B - a * x) / b + 1e-9); if (Math.abs((B - a * x) / b - Math.round((B - a * x) / b)) < 1e-9 || n < 1) return null;
    return { v: { a: a, b: b, x: x, B: B }, q: 'After buying ' + x + ' bags of chips at ' + M(a) + ', how many ' + M(b) + ' drinks can be bought with ' + M(B) + ' in all?', ov: { card: ['Chips ' + M(a) + ' a bag', 'Drinks ' + M(b) + ' each', 'Budget ' + M(B)] },
      a: n + ' drinks', why: 'Chips: ' + M(a * x) + '. Left: ' + M(B - a * x) + '. ÷ ' + b + ' ≈ ' + rnd((B - a * x) / b, 2) + ' → ' + n + '.',
      w: [[(n + 1) + ' drinks', 'That costs too much.'], [Math.floor(B / b) + ' drinks', 'Pay for the chips first.'], [rnd((B - a * x) / b, 2) + ' drinks', 'Whole drinks only.']],
      h: 'Chips first, then what is left.', sol: ['Chips: ' + M(a * x) + '.', 'Left: ' + M(B - a * x) + '.', 'Drinks: ' + n + '.'] };
  });
  T('b20-p6', ['party-snacks'], '1.1', 1, function (r) {
    var a = r.p([2, 3, 4]), x = r.i(3, 9), b = r.p([1, 1.5, 2]), y = r.i(4, 16), C = a * x, D = b * y; if (C === D) return null;
    var big = C > D ? x + ' bags of chips' : y + ' drinks', A = big + ', by ' + M(Math.abs(C - D));
    return { v: { a: a, x: x, b: b, y: y }, q: 'Which costs more: ' + x + ' bags of chips at ' + M(a) + ' or ' + y + ' drinks at ' + M(b) + '? By how much?', ov: { card: ['Chips ' + M(a) + ' a bag', 'Drinks ' + M(b) + ' each'] },
      a: A, why: 'Chips: ' + M(C) + '. Drinks: ' + M(D) + '. Difference: ' + M(Math.abs(C - D)) + '.',
      w: [[(C > D ? y + ' drinks' : x + ' bags of chips') + ', by ' + M(Math.abs(C - D)), 'Compare ' + M(C) + ' with ' + M(D) + '.'], [big + ', by ' + M(C + D), 'Subtract to compare.'], ['They cost the same', M(C) + ' and ' + M(D) + ' are different.']],
      h: 'Find both totals.', sol: ['Chips: ' + M(C) + '.', 'Drinks: ' + M(D) + '.', A + '.'] };
  });
  T('b20-c1', ['city-grid-map'], '4.5', 1, function (r) {
    var a = r.i(1, 4), b = r.i(5, 9);
    return { v: { a: a, b: b }, q: 'On a map grid, two east-west streets are y = ' + a + ' and y = ' + b + '. Are they parallel?', ov: { card: ['y = ' + a, 'y = ' + b] },
      a: 'Yes: both have slope 0', why: 'y = number is a horizontal line, slope 0. Same slope, different lines: parallel.',
      w: [['No: they cross at x = 0', 'Horizontal lines never meet.'], ['No: they are perpendicular', 'Perpendicular would be one horizontal and one vertical.'], ['Yes: both have Undefined slope', 'y = number is horizontal: slope 0.']],
      h: 'What does y = ' + a + ' look like?', sol: ['y = ' + a + ': horizontal, slope 0.', 'y = ' + b + ': horizontal, slope 0.', 'Same slope: parallel.'] };
  });
  T('b20-c2', ['city-grid-map'], '4.5', 1, function (r) {
    var a = r.i(1, 6), b = r.i(1, 6); if (a === b) return null;
    return { v: { a: a, b: b }, q: 'A north-south street is x = ' + a + ' and an east-west street is y = ' + b + '. Where do they cross, and how are they related?', ov: { card: ['x = ' + a, 'y = ' + b] },
      a: '(' + a + ', ' + b + '); perpendicular', why: 'x = ' + a + ' is vertical and y = ' + b + ' is horizontal. They meet at (' + a + ', ' + b + ') at a right angle.',
      w: [['(' + b + ', ' + a + '); perpendicular', 'x comes first: (' + a + ', ' + b + ').'], ['(' + a + ', ' + b + '); parallel', 'A vertical and a horizontal line are perpendicular.'], ['They never cross', 'Vertical and horizontal lines always cross.']],
      h: 'x from one, y from the other.', sol: ['x = ' + a + ' (vertical).', 'y = ' + b + ' (horizontal).', 'Cross at (' + a + ', ' + b + '), perpendicular.'] };
  });
  T('b20-c3', ['city-grid-map'], '4.1', 1, function (r) {
    var x = r.p([2, 3, 4, 6, 8]), y = r.p([1, 3, 4, 5, 6]); if (x === y) return null;
    return { v: { x: x, y: y }, q: 'A planned straight park path goes from (0, 0) to (' + x + ', ' + y + ') on the map grid. What is its slope?', ov: { card: ['(0, 0) to (' + x + ', ' + y + ')'] }, note: 'Map grid is a model; the photo paths are not measured.',
      a: fr(y, x), why: '(' + y + ' − 0) ÷ (' + x + ' − 0) = ' + fr(y, x) + '.',
      w: [[fr(x, y), 'Rise (y) over run (x).'], [String(y - x), 'Divide.'], [fr(-y, x), 'It goes up to the right: positive.']],
      h: 'Change in y ÷ change in x.', sol: [y + ' ÷ ' + x + ' = ' + fr(y, x) + '.'] };
  });
  T('b20-c4', ['city-grid-map'], '4.5', 1, function (r) {
    var m = r.p([-3, -2, -1, 2, 3]), b = r.p([1, 3, 5, 7]), m0 = r.p([0, 4]);
    var L = function (mm, bb) { return 'y = ' + (mm === 1 ? '' : mm === -1 ? '−' : N(mm)) + 'x + ' + bb; };
    return { v: { m: m, b: b }, q: 'A path follows ' + L(m, m0 || 2).replace('+ ' + (m0 || 2), '+ ' + (m0 || 2)) + '. Write a parallel path through (0, ' + b + ').', ov: { card: ['Path: ' + L(m, m0 || 2), 'New path through (0, ' + b + ')'] },
      a: L(m, b), why: 'Parallel: same slope ' + N(m) + '. Through (0, ' + b + '): intercept ' + b + '.',
      w: [[L(-m, b), 'Parallel keeps the same sign.'], ['y = ' + b + 'x + ' + N(m), 'Slope ' + N(m) + ' goes with x.'], [L(m, m0 || 2), 'That is the same path. Use intercept ' + b + '.']],
      h: 'Same slope, new intercept.', sol: ['Slope: ' + N(m) + '.', 'Intercept: ' + b + '.', L(m, b) + '.'] };
  });
  T('b20-c5', ['city-grid-map'], '4.5', 1, function (r) {
    var m = r.p([-3, -2, 2, 3, 4]);
    return { v: { m: m }, q: 'A planned path has slope ' + N(m) + '. What is the slope of a path perpendicular to it?', ov: { card: 'Path slope ' + N(m) },
      a: fr(-1, m), why: 'Opposite reciprocal of ' + N(m) + ': flip to ' + fr(1, m) + ', change sign: ' + fr(-1, m) + '.',
      w: [[fr(1, m), 'Change the sign, too.'], [N(-m), 'Flip it, too.'], [N(m), 'That is parallel.']],
      h: 'Flip and change the sign.', sol: ['Slope ' + N(m) + '.', 'Perpendicular: ' + fr(-1, m) + '.'] };
  });
  T('b20-c6', ['city-grid-map'], '5.1', 2, function (r) {
    var a = r.p([0, 1, 2, 3, 4]), b = r.p([6, 7, 8, 9, 10]); if ((b - a) % 2) return null; var x = (b - a) / 2, y = (a + b) / 2;
    return { v: { a: a, b: b }, q: 'Two planned routes are y = x' + (a ? ' + ' + a : '') + ' and y = −x + ' + b + '. Where do they cross?', ov: { card: ['y = x' + (a ? ' + ' + a : ''), 'y = −x + ' + b] },
      a: '(' + x + ', ' + y + ')', why: 'x' + (a ? ' + ' + a : '') + ' = −x + ' + b + ' → 2x = ' + (b - a) + ' → x = ' + x + '. y = ' + x + (a ? ' + ' + a : '') + ' = ' + y + '.',
      w: [['(' + y + ', ' + x + ')', 'x first: x = ' + x + '.'], ['(' + x + ', ' + (y + 2) + ')', 'Plug x = ' + x + ' back in.'], ['(' + (b - a) + ', ' + (a + b) + ')', 'Divide by 2.']],
      h: 'Set the two right sides equal.', sol: ['x' + (a ? ' + ' + a : '') + ' = −x + ' + b + '.', '2x = ' + (b - a) + ', x = ' + x + '.', 'y = ' + y + '. Cross at (' + x + ', ' + y + ').'] };
  });
  T('b20-s1', ['soccer-field-lines'], '4.5', 1, function (r) {
    var w = r.p([50, 60, 64, 70]);
    return { v: { w: w }, q: 'In a coordinate model of the field (in meters), the sidelines are y = 0 and y = ' + w + '. What are their slopes, and how are they related?', ov: { card: ['Sidelines: y = 0 and y = ' + w] }, note: 'Coordinates are a model; not measured from the photo.',
      a: 'Both 0; parallel', why: 'y = number is horizontal: slope 0. Equal slopes, different lines: parallel.',
      w: [['Both Undefined; parallel', 'y = number is horizontal (slope 0).'], ['0 and ' + w + '; not parallel', w + ' is where the line sits, not its slope.'], ['Both 0; perpendicular', 'Two horizontal lines never meet.']],
      h: 'Picture y = ' + w + '.', sol: ['Horizontal lines: slope 0.', 'Parallel.'] };
  });
  T('b20-s2', ['soccer-field-lines'], '4.1', 1, function (r) {
    var L = r.p([90, 100, 105, 110]);
    return { v: { L: L }, q: 'In a coordinate model (meters), the goal lines are x = 0 and x = ' + L + '. What is the slope of each goal line?', ov: { card: ['Goal lines: x = 0 and x = ' + L] }, note: 'Coordinates are a model; not measured from the photo.',
      a: 'Undefined (both are vertical)', why: 'x = number is a vertical line. Run is 0, and you cannot divide by 0.',
      w: [['0 (both are horizontal)', 'x = number is vertical, not horizontal.'], ['0 and ' + L, 'The number tells where the line is, not its slope.'], ['1 (both are diagonal)', 'They go straight up and down.']],
      h: 'Picture x = ' + L + '.', sol: ['x = number: vertical.', 'Vertical: slope Undefined.'] };
  });
  T('b20-s3', ['soccer-field-lines'], '4.4', 1, function (r) {
    var L = r.p([90, 96, 100, 104, 110, 120]);
    return { v: { L: L }, q: 'A field model runs from x = 0 to x = ' + L + ' meters. What is the equation of the halfway line?', ov: { card: ['x = 0 to x = ' + L] }, note: 'Coordinates are a model; not measured from the photo.',
      a: 'x = ' + L / 2, why: 'Halfway: ' + L + ' ÷ 2 = ' + L / 2 + '. The halfway line is vertical: x = ' + L / 2 + '.',
      w: [['y = ' + L / 2, 'The halfway line is vertical: x = number.'], ['x = ' + L, 'That is the far goal line.'], ['x = ' + L * 2, 'Half of ' + L + ' is ' + L / 2 + '.']],
      h: 'Halfway between 0 and ' + L + '.', sol: [L + ' ÷ 2 = ' + L / 2 + '.', 'x = ' + L / 2 + '.'] };
  });
  T('b20-s4', ['soccer-field-lines'], '1.6', 1, function (r) {
    var L = r.p([90, 100, 105, 110]), w = r.p([50, 60, 64, 70]);
    return { v: { L: L, w: w }, q: 'A field model is ' + L + ' m long and ' + w + ' m wide. Use P = 2L + 2W to find the distance around it.', ov: { card: [L + ' m by ' + w + ' m'] }, note: 'Sizes are a model; not measured from the photo.',
      a: 2 * (L + w) + ' m', why: '2(' + L + ') + 2(' + w + ') = ' + 2 * L + ' + ' + 2 * w + ' = ' + 2 * (L + w) + '.',
      w: [[(L + w) + ' m', 'Go around: two lengths and two widths.'], [(L * w).toLocaleString('en-US') + ' m', 'That is area (m²), not distance around.'], [(2 * L + w) + ' m', 'Count both widths.']],
      h: 'Two lengths + two widths.', sol: ['2(' + L + ') = ' + 2 * L + '.', '2(' + w + ') = ' + 2 * w + '.', 'P = ' + 2 * (L + w) + ' m.'] };
  });
  T('b20-s5', ['soccer-field-lines'], '4.1', 1, function (r) {
    var x = r.p([10, 15, 20, 30]), y = r.p([5, 10, 15, 25]); if (x === y) return null;
    return { v: { x: x, y: y }, q: 'In a field model, a pass goes from (0, 0) to (' + x + ', ' + y + '). What is the slope of the pass?', ov: { card: ['(0, 0) to (' + x + ', ' + y + ')'] }, note: 'Coordinates are a model; not measured from the photo.',
      a: fr(y, x), why: y + ' ÷ ' + x + ' = ' + fr(y, x) + '.',
      w: [[fr(x, y), 'Rise over run: y over x.'], [String(y - x), 'Divide.'], [fr(-y, x), 'It goes up to the right: positive.']],
      h: 'Change in y ÷ change in x.', sol: [y + ' ÷ ' + x + ' = ' + fr(y, x) + '.'] };
  });
  T('b20-s6', ['soccer-field-lines'], '4.5', 1, function (r) {
    var p = r.p([-3, -2, -1, 1, 2, 3]), q = r.p([1, 2, 3]); if (gcd(p, q) !== 1) return null; var m = fr(p, q);
    return { v: { p: p, q: q }, q: 'A pass follows a line with slope ' + m + '. What is the slope of a run perpendicular to it?', ov: { card: 'Pass slope ' + m }, note: 'Coordinates are a model; not measured from the photo.',
      a: fr(-q, p), why: 'Flip ' + m + ' and change the sign: ' + fr(-q, p) + '.',
      w: [[fr(q, p), 'Change the sign, too.'], [fr(-p, q), 'Flip it, too.'], [m, 'That is parallel.']],
      h: 'Opposite reciprocal.', sol: ['Slope ' + m + '.', 'Perpendicular: ' + fr(-q, p) + '.'] };
  });
  T('b20-w1', ['weather-morning'], '4.2', 1, function (r) {
    var b = r.p([28, 32, 35, 38, 44]), m = r.p([2, 3, 4, 5]);
    return { v: { b: b, m: m }, q: 'A cold morning starts at ' + b + '°F and warms ' + m + '°F each hour. Which equation gives the temperature T(h) after h hours?', ov: { temp: [b + '°F', 'start'], card: '+' + m + '°F an hour' },
      a: 'T(h) = ' + b + ' + ' + m + 'h', why: 'Start (intercept) ' + b + '; rate (slope) ' + m + '.',
      w: [['T(h) = ' + m + ' + ' + b + 'h', 'The ' + m + '° goes with each hour.'], ['T(h) = ' + b + ' − ' + m + 'h', 'It is warming: add.'], ['T(h) = ' + (b + m) + 'h', 'The start is added once.']],
      h: 'Start + rate × hours.', sol: ['b = ' + b + ', m = ' + m + '.', 'T(h) = ' + b + ' + ' + m + 'h.'] };
  });
  T('b20-w2', ['weather-morning'], '3.2', 1, function (r) {
    var b = r.p([28, 32, 35, 38, 44]), m = r.p([2, 3, 4, 5]), h = r.i(2, 6);
    return { v: { b: b, m: m, h: h }, q: 'The morning starts at ' + b + '°F and warms ' + m + '°F an hour: T(h) = ' + b + ' + ' + m + 'h. Find T(' + h + ').', ov: { temp: [b + '°F', 'start'], card: '+' + m + '°F an hour' },
      a: (b + m * h) + '°F', why: b + ' + ' + m + '(' + h + ') = ' + b + ' + ' + m * h + ' = ' + (b + m * h) + '.',
      w: [[(b + m) * h + '°F', 'Multiply ' + m + ' × ' + h + ' first.'], [(b + m + h) + '°F', 'Multiply ' + m + ' by ' + h + '.'], [(b + m * (h - 1)) + '°F', 'That is ' + (h - 1) + ' hours.']],
      h: 'Replace h with ' + h + '.', sol: [m + ' × ' + h + ' = ' + m * h + '.', b + ' + ' + m * h + ' = ' + (b + m * h) + '°F.'] };
  });
  T('b20-w3', ['weather-morning'], '1.3', 1, function (r) {
    var b = r.p([28, 32, 35, 38]), m = r.p([2, 3, 4]), d = r.p([12, 18, 24]); if (d % m) return null;
    return { v: { m: m, d: d }, q: 'It starts at ' + b + '°F and warms ' + m + '°F an hour. How many hours until it is ' + d + '°F warmer (' + (b + d) + '°F)?', ov: { temp: [b + '°F', 'start'], card: '+' + m + '°F an hour' },
      a: d / m + ' hours', why: m + 'h = ' + d + ' → h = ' + d / m + '.',
      w: [[(b + d) / m + ' hours', 'Use the change (' + d + '°), not the final temperature.'], [d * m + ' hours', 'Divide.'], [(d - m) + ' hours', 'Divide by the rate.']],
      h: 'Change ÷ rate.', sol: [m + 'h = ' + d + '.', 'h = ' + d / m + '.'] };
  });
  T('b20-w4', ['weather-morning'], '4.1', 1, function (r) {
    var b = r.p([28, 32, 35]), h = r.p([2, 3, 4, 6]), d = r.p([6, 12, 18, 24]); if (d % h) return null;
    return { v: { d: d, h: h }, q: 'The temperature goes from ' + b + '°F to ' + (b + d) + '°F in ' + h + ' hours. What is the average rate of change?', ov: { temp: [b + '°F', 'start'], card: (b + d) + '°F after ' + h + ' hr' },
      a: d / h + '°F per hour', why: '(' + (b + d) + ' − ' + b + ') ÷ ' + h + ' = ' + d + ' ÷ ' + h + ' = ' + d / h + '.',
      w: [[d + '°F per hour', 'Divide by ' + h + ' hours.'], [rnd(h / d, 2) + '°F per hour', 'Change in temperature ÷ time.'], [rnd((b + d) / h, 1) + '°F per hour', 'Use the change, ' + d + '°.']],
      h: 'Change ÷ time.', sol: ['Change: ' + d + '°F.', d + ' ÷ ' + h + ' = ' + d / h + '.'] };
  });
  T('b20-w5', ['weather-morning'], '4.2', 1, function (r) {
    var b = r.p([50, 56, 62]), m = r.p([2, 3, 4]);
    return { v: { b: b, m: m }, q: 'At sunset it is ' + b + '°F, and then it cools ' + m + '°F an hour. Which equation gives T(h) after h hours?', ov: { temp: [b + '°F', 'sunset'], card: '−' + m + '°F an hour' },
      a: 'T(h) = ' + b + ' − ' + m + 'h', why: 'Cooling is a negative slope: −' + m + '. Start ' + b + '.',
      w: [['T(h) = ' + b + ' + ' + m + 'h', 'Cooling goes DOWN.'], ['T(h) = ' + m + ' − ' + b + 'h', 'Start ' + b + '; rate goes with h.'], ['T(h) = −' + b + ' + ' + m + 'h', 'It starts at positive ' + b + '.']],
      h: 'Start − rate × h.', sol: ['b = ' + b + ', m = −' + m + '.', 'T(h) = ' + b + ' − ' + m + 'h.'] };
  });
  T('b20-w6', ['weather-morning'], '2.2', 1, function (r) {
    var b = r.p([28, 32, 35, 38, 44]), m = r.p([3, 4, 5]), g = r.p([50, 55, 60]), n = Math.ceil((g - b) / m); if ((g - b) % m === 0 || g <= b) return null;
    return { v: { b: b, m: m, g: g }, q: 'It starts at ' + b + '°F and warms ' + m + '°F an hour. After how many whole hours is it at least ' + g + '°F?', ov: { temp: [b + '°F', 'start'], card: ['+' + m + '°F an hour', 'Goal ' + g + '°F'] },
      a: n + ' hours', why: b + ' + ' + m + 'h ≥ ' + g + ' → h ≥ ' + rnd((g - b) / m, 2) + '. Round up: ' + n + '.',
      w: [[(n - 1) + ' hours', 'That is only ' + (b + m * (n - 1)) + '°F.'], [Math.ceil(g / m) + ' hours', 'Start from ' + b + '°F, not 0.'], [rnd((g - b) / m, 2) + ' hours', 'Whole hours: round up.']],
      h: 'Solve ' + b + ' + ' + m + 'h ≥ ' + g + '.', sol: [m + 'h ≥ ' + (g - b) + '.', 'h ≥ ' + rnd((g - b) / m, 2) + '.', 'Round up: ' + n + '.'] };
  });
  T('b20-k1', ['bake-sale-table'], '4.2', 1, function (r) {
    var F = r.p([30, 40, 60, 90]), m = r.p([1, 1.5, 2, 3]);
    return { v: { F: F, m: m }, q: 'A club bake sale paid ' + M(F) + ' for setup, and each treat sold earns ' + M(m) + ' after its cost. Which equation gives profit P(n) for n treats?', ov: { board: ['Setup ' + M(F), M(m) + ' a treat'] },
      a: 'P(n) = ' + m + 'n − ' + F, why: 'Each treat adds ' + m + ' (slope). Setup is a one-time cost: − ' + F + '.',
      w: [['P(n) = ' + F + 'n − ' + m, 'The ' + M(m) + ' goes with each treat.'], ['P(n) = ' + m + 'n + ' + F, 'Setup is a cost: subtract.'], ['P(n) = ' + rnd(m - F, 2) + 'n', 'Setup is paid once.']],
      h: 'Earn per treat × n − one-time cost.', sol: ['m = ' + m + '.', 'b = −' + F + '.', 'P(n) = ' + m + 'n − ' + F + '.'] };
  });
  T('b20-k2', ['bake-sale-table'], '3.2', 1, function (r) {
    var F = r.p([30, 40, 60, 90]), m = r.p([1, 1.5, 2, 3]), n = r.p([20, 30, 40, 50, 80]); if (m * n <= F) return null;
    return { v: { F: F, m: m, n: n }, q: 'Profit is P(n) = ' + m + 'n − ' + F + ' (setup ' + M(F) + ', ' + M(m) + ' a treat). Find P(' + n + ').', ov: { board: ['Setup ' + M(F), M(m) + ' a treat'] },
      a: M(m * n - F), why: m + '(' + n + ') − ' + F + ' = ' + m * n + ' − ' + F + ' = ' + M(m * n - F) + '.',
      w: [[M(m * n), 'Subtract the setup cost.'], [M(m * n + F), 'Setup is a cost.'], [M(m * n - F - m), 'That is ' + (n - 1) + ' treats.']],
      h: 'Replace n with ' + n + '.', sol: [m + ' × ' + n + ' = ' + m * n + '.', m * n + ' − ' + F + ' = ' + M(m * n - F) + '.'] };
  });
  T('b20-k3', ['bake-sale-table'], '1.3', 1, function (r) {
    var F = r.p([30, 40, 60, 90]), m = r.p([1.5, 2, 3, 5]); if ((F / m) % 1) return null;
    return { v: { F: F, m: m }, q: 'Setup costs ' + M(F) + ', and each treat earns ' + M(m) + ' after its cost. How many treats must sell to break even (profit exactly $0)?', ov: { board: ['Setup ' + M(F), M(m) + ' a treat'] },
      a: F / m + ' treats', why: m + 'n − ' + F + ' = 0 → n = ' + F + ' ÷ ' + m + ' = ' + F / m + '.',
      w: [[rnd(F * m, 2) + ' treats', 'Divide; do not multiply.'], [rnd(F - m, 2) + ' treats', 'Divide by ' + m + '.'], [(F / m + 1) + ' treats', 'At ' + F / m + ' treats the profit is already $0.']],
      h: 'Set profit = 0.', sol: [m + 'n − ' + F + ' = 0.', m + 'n = ' + F + '.', 'n = ' + F / m + '.'] };
  });
  T('b20-k4', ['bake-sale-table'], '2.3', 1, function (r) {
    var F = r.p([30, 40, 60, 90]), m = r.p([1.5, 2, 3]), G = r.p([50, 75, 100]), n = Math.ceil((F + G) / m - 1e-9); if (Math.abs((F + G) / m - Math.round((F + G) / m)) < 1e-9) return null;
    return { v: { F: F, m: m, G: G }, q: 'Setup costs ' + M(F) + ', and each treat earns ' + M(m) + ' after its cost. How many treats for at least ' + M(G) + ' profit?', ov: { board: ['Setup ' + M(F), M(m) + ' a treat', 'Goal ' + M(G)] },
      a: n + ' treats', why: m + 'n − ' + F + ' ≥ ' + G + ' → n ≥ ' + rnd((F + G) / m, 2) + '. Round up: ' + n + '.',
      w: [[Math.ceil(G / m) + ' treats', 'Pay back the ' + M(F) + ' setup too.'], [(n - 1) + ' treats', 'You rounded down.'], [rnd((F + G) / m, 2) + ' treats', 'Whole treats: round up.']],
      h: 'Profit ≥ goal.', sol: [m + 'n − ' + F + ' ≥ ' + G + '.', m + 'n ≥ ' + (F + G) + '.', 'n ≥ ' + rnd((F + G) / m, 2) + ': ' + n + '.'] };
  });
  T('b20-k5', ['bake-sale-table'], '4.6', 2, function (r) {
    var n = r.p([30, 40, 60, 90]), p = r.p([2, 3, 4]), c = r.p([0.5, 1]), F = r.p([30, 40, 60]), R = p * n, P = (p - c) * n - F;
    return { v: { n: n, p: p, c: c, F: F }, q: 'The club sells ' + n + ' treats at ' + M(p) + ' each. Each treat cost ' + M(c) + ' to make, and setup cost ' + M(F) + '. Find the money taken in and the profit.', ov: { board: ['Treats ' + M(p), 'Cost ' + M(c) + ' each', 'Setup ' + M(F)] },
      a: 'Taken in ' + M(R) + ', profit ' + M(P), why: 'Taken in: ' + p + ' × ' + n + ' = ' + M(R) + '. Profit: ' + M(R) + ' − ' + M(c * n) + ' − ' + M(F) + ' = ' + M(P) + '.',
      w: [['Taken in ' + M(R) + ', profit ' + M(R - F), 'Subtract what the treats cost to make: ' + M(c * n) + '.'], ['Taken in ' + M(P) + ', profit ' + M(R), 'Taken in comes first; profit subtracts costs.'], ['Taken in ' + M(R) + ', profit ' + M(R - c * n), 'Subtract the setup, too.']],
      h: 'Money in, then subtract all costs.', sol: ['In: ' + M(R) + '.', 'Costs: ' + M(c * n) + ' + ' + M(F) + '.', 'Profit: ' + M(P) + '.'] };
  });
  T('b20-k6', ['bake-sale-table'], '5.1', 1, function (r) {
    var F = r.p([30, 40, 60, 90]), a = r.p([1, 1.5]), b = a + r.p([0.5, 1]), x = F / (b - a); if (x % 1) return null;
    return { v: { F: F, a: a, b: b }, q: 'Supplier A charges ' + M(F) + ' up front plus ' + M(a) + ' a treat. Supplier B charges no fee but ' + M(b) + ' a treat. At how many treats do they cost the same?', ov: { board: ['A: ' + M(F) + ' + ' + M(a) + ' each', 'B: ' + M(b) + ' each'] },
      a: x + ' treats', why: F + ' + ' + a + 'n = ' + b + 'n → ' + F + ' = ' + rnd(b - a, 2) + 'n → n = ' + x + '.',
      w: [[rnd(F / b, 2) + ' treats', 'Set the two costs equal first.'], [F + ' treats', 'Divide by the difference in price, ' + M(b - a) + '.'], [rnd(F / (a + b), 2) + ' treats', 'Subtract the prices, do not add.']],
      h: 'Set the costs equal.', sol: [F + ' + ' + a + 'n = ' + b + 'n.', F + ' = ' + rnd(b - a, 2) + 'n.', 'n = ' + x + '.'] };
  });

  /* ================= BANK 10 (batch 21): runners, savings jars; study/cafe/pool/movie banks on earlier pictures ================= */
  var SIM = 'Made-up (simulated) data.';
  T('b21-h1', ['school-lockers'], '4.7', 1, function (r) {
    var b = r.p([48, 52, 56, 60]), m = r.p([4, 5, 6, 7]), h = r.i(1, 6);
    return { v: { b: b, m: m, h: h }, q: 'In made-up class data, a line of fit for test score S after h hours of study is S = ' + b + ' + ' + m + 'h. Predict the score for ' + h + ' hours.', ov: { card: 'S = ' + b + ' + ' + m + 'h' }, note: SIM,
      a: String(b + m * h), why: b + ' + ' + m + '(' + h + ') = ' + (b + m * h) + '.',
      w: [[String((b + m) * h), 'Multiply ' + m + ' × ' + h + ' first.'], [String(b + m + h), 'Multiply ' + m + ' by ' + h + '.'], [String(b + m * (h - 1)), 'That is ' + (h - 1) + ' hours.']],
      h: 'Replace h with ' + h + '.', sol: [m + ' × ' + h + ' = ' + m * h + '.', b + ' + ' + m * h + ' = ' + (b + m * h) + '.'] };
  });
  T('b21-h2', ['school-lockers'], '4.7', 1, function (r) {
    var b = r.p([48, 52, 56, 60]), m = r.p([4, 5, 6, 7]);
    return { v: { b: b, m: m }, q: 'A line of fit is S = ' + b + ' + ' + m + 'h (score S, study hours h). What does the slope, ' + m + ', mean?', ov: { card: 'S = ' + b + ' + ' + m + 'h' }, note: SIM,
      a: 'Each extra hour goes with about ' + m + ' more points', why: 'Slope = change in score per hour of study.',
      w: [['A student who studies 0 hours scores ' + m, 'That would be the intercept, ' + b + '.'], ['Studying ' + m + ' hours gives ' + b + ' points', 'The slope is a rate per hour.'], ['Each extra point takes ' + m + ' more hours', 'It is points per hour, not hours per point.']],
      h: 'Slope = rate.', sol: ['Slope ' + m + ' = points per hour.', 'About ' + m + ' more points for each extra hour.'] };
  });
  T('b21-h3', ['school-lockers'], '4.7', 1, function (r) {
    var b = r.p([48, 52, 56, 60]), m = r.p([4, 5, 6]), h = r.i(2, 6), e = r.p([-4, -3, -2, 2, 3, 4]), act = b + m * h + e;
    return { v: { b: b, m: m, h: h, act: act, e: e }, q: 'The line of fit S = ' + b + ' + ' + m + 'h predicts scores. A student who studied ' + h + ' hours scored ' + act + '. What is the residual (actual − predicted)?', ov: { card: ['S = ' + b + ' + ' + m + 'h', h + ' hr: scored ' + act] }, note: SIM,
      a: N(e), why: 'Predicted: ' + (b + m * h) + '. Residual: ' + act + ' − ' + (b + m * h) + ' = ' + N(e) + '.',
      w: [[N(-e), 'Actual − predicted, in that order.'], [String(b + m * h), 'That is the prediction.'], ['0', 'The actual score is not on the line.']],
      h: 'Find the prediction first.', sol: ['Predicted: ' + b + ' + ' + m + '(' + h + ') = ' + (b + m * h) + '.', 'Residual: ' + act + ' − ' + (b + m * h) + ' = ' + N(e) + '.'] };
  });
  T('b21-h4', ['school-lockers'], '4.7', 1, function (r) {
    var b = r.p([48, 52, 56, 60]), m = r.p([4, 5, 6]), h = r.i(2, 7), t = b + m * h;
    return { v: { b: b, m: m, h: h }, q: 'Using S = ' + b + ' + ' + m + 'h, how many study hours predict a score of ' + t + '?', ov: { card: 'S = ' + b + ' + ' + m + 'h' }, note: SIM,
      a: h + ' hours', why: t + ' = ' + b + ' + ' + m + 'h → ' + m + 'h = ' + (t - b) + ' → h = ' + h + '.',
      w: [[rnd(t / m, 1) + ' hours', 'Subtract ' + b + ' first.'], [(t - b) + ' hours', 'Then divide by ' + m + '.'], [rnd((t + b) / m, 1) + ' hours', 'Subtract ' + b + '; do not add.']],
      h: 'Solve for h.', sol: [m + 'h = ' + t + ' − ' + b + ' = ' + (t - b) + '.', 'h = ' + h + '.'] };
  });
  T('b21-h5', ['school-lockers'], '4.7', 1, function (r) {
    var b = r.p([55, 60, 65]), m = r.p([4, 5, 6]), up = r.i(0, 2), s = up === 2 ? [b + 3 * m, b + 2 * m, b + m - 1, b] : up === 1 ? [b, b + m, b + 2 * m - 1, b + 3 * m] : [b + 1, b - 2, b + 2, b];
    var A = up === 1 ? 'Positive' : up === 2 ? 'Negative' : 'No clear association';
    return { v: { up: up }, q: 'Made-up data: study hours 1, 2, 3, 4 and scores ' + s.join(', ') + '. What is the association?', ov: { card: ['Hours 1, 2, 3, 4', 'Scores ' + s.join(', ')] }, note: SIM,
      a: A, why: up === 1 ? 'Scores go up as hours go up.' : up === 2 ? 'Scores go down as hours go up.' : 'Scores bounce up and down with no pattern.',
      w: ['Positive', 'Negative', 'No clear association', 'It proves studying causes the change'].filter(function (x) { return x !== A; }).map(function (x) { return [x, 'Look at how the scores move as hours go up.']; }),
      h: 'As hours go up, what do scores do?', sol: ['Scores: ' + s.join(', ') + '.', A + '.'] };
  });
  T('b21-h6', ['school-lockers'], '4.7', 2, function (r) {
    var f = r.p(['how much sleep they got', 'what they already knew', 'how well they were taught']);
    return { v: { f: f }, q: 'In a made-up class, students who study longer tend to score higher. Does that prove studying alone caused the higher scores?', ov: { card: 'More study ↔ higher scores' }, note: SIM,
      a: 'No: another factor, like ' + f + ', could matter', why: 'Correlation shows the two go together. It does not prove one causes the other.',
      w: [['Yes: the pattern proves it', 'A pattern alone does not prove cause.'], ['Yes, if the correlation is strong', 'Even a strong correlation is not proof of cause.'], ['No: there is no association at all', 'There IS an association; it just is not proof.']],
      h: 'Correlation vs. causation.', sol: ['They are associated.', 'Other factors could explain it.', 'Not proof of cause.'] };
  });
  T('b21-x1', ['weather-morning'], '4.7', 1, function (r) {
    var b = r.p([120, 140, 160]), m = r.p([1, 2, 3]), t = r.p([15, 20, 25, 30, 35]);
    return { v: { b: b, m: m, t: t }, q: 'A café near this field uses a made-up model C = ' + b + ' − ' + m + 'T for hot chocolate cups sold at T°F. Predict sales at ' + t + '°F.', ov: { temp: [t + '°F'], card: 'C = ' + b + ' − ' + m + 'T' }, note: SIM,
      a: (b - m * t) + ' cups', why: b + ' − ' + m + '(' + t + ') = ' + (b - m * t) + '.',
      w: [[(b + m * t) + ' cups', 'Subtract: warmer days sell fewer.'], [(b - m) * t + ' cups', 'Multiply ' + m + ' × ' + t + ' first.'], [(b - t) + ' cups', 'Multiply ' + t + ' by ' + m + '.']],
      h: 'Replace T with ' + t + '.', sol: [m + ' × ' + t + ' = ' + m * t + '.', b + ' − ' + m * t + ' = ' + (b - m * t) + '.'] };
  });
  T('b21-x2', ['weather-morning'], '4.7', 1, function (r) {
    var b = r.p([120, 140, 160]), m = r.p([2, 3]);
    return { v: { b: b, m: m }, q: 'The model C = ' + b + ' − ' + m + 'T predicts hot chocolate cups sold at T°F. What does the slope mean?', ov: { card: 'C = ' + b + ' − ' + m + 'T' }, note: SIM,
      a: 'About ' + m + ' fewer cups for each 1°F warmer', why: 'Slope −' + m + ': each degree up, sales go down ' + m + '.',
      w: [['About ' + m + ' more cups for each 1°F warmer', 'The slope is negative.'], ['About ' + b + ' cups at 0°F', 'That is the intercept.'], ['Each cup raises the temperature ' + m + '°F', 'Temperature is the input.']],
      h: 'Sign and size of the slope.', sol: ['Slope: −' + m + ' cups per °F.', m + ' fewer cups per degree warmer.'] };
  });
  T('b21-x3', ['weather-morning'], '4.7', 1, function (r) {
    var b = r.p([120, 140, 160]), m = r.p([2, 3]), d = r.p([5, 10, 15]);
    return { v: { m: m, d: d }, q: 'Using C = ' + b + ' − ' + m + 'T, how many fewer cups are predicted when it is ' + d + '°F warmer?', ov: { card: 'C = ' + b + ' − ' + m + 'T' }, note: SIM,
      a: m * d + ' fewer cups', why: 'Slope × change: ' + m + ' × ' + d + ' = ' + m * d + '.',
      w: [[d + ' fewer cups', 'Each degree is ' + m + ' cups.'], [(b - m * d) + ' fewer cups', 'That is a prediction, not the change.'], [m + ' fewer cups', 'That is for 1°F.']],
      h: 'Rate × change.', sol: [m + ' × ' + d + ' = ' + m * d + '.'] };
  });
  T('b21-x4', ['weather-morning'], '4.7', 1, function (r) {
    var b = r.p([120, 140, 160]), m = r.p([2, 3, 4]), t = r.p([15, 20, 25, 30]), c = b - m * t;
    return { v: { b: b, m: m, t: t }, q: 'The model C = ' + b + ' − ' + m + 'T predicts ' + c + ' cups. What temperature T does that match?', ov: { card: 'C = ' + b + ' − ' + m + 'T' }, note: SIM,
      a: t + '°F', why: c + ' = ' + b + ' − ' + m + 'T → ' + m + 'T = ' + (b - c) + ' → T = ' + t + '.',
      w: [[rnd(c / m, 1) + '°F', 'Subtract from ' + b + ' first.'], [(b - c) + '°F', 'Divide by ' + m + '.'], [rnd((b + c) / m, 1) + '°F', b + ' − ' + c + ', not plus.']],
      h: 'Solve for T.', sol: [m + 'T = ' + b + ' − ' + c + ' = ' + (b - c) + '.', 'T = ' + t + '°F.'] };
  });
  T('b21-x5', ['weather-morning'], '4.7', 1, function (r) {
    var b = r.p([120, 140, 160]), m = r.p([2, 3]), t = r.p([20, 25, 30]), e = r.p([-6, -5, -3, 3, 4, 6]), p = b - m * t, a = p + e;
    return { v: { b: b, m: m, t: t, a: a, e: e }, q: 'At ' + t + '°F the model C = ' + b + ' − ' + m + 'T predicts sales. The café actually sold ' + a + ' cups. What is the residual?', ov: { temp: [t + '°F'], card: ['C = ' + b + ' − ' + m + 'T', 'Sold ' + a] }, note: SIM,
      a: N(e), why: 'Predicted ' + p + '. Residual: ' + a + ' − ' + p + ' = ' + N(e) + '.',
      w: [[N(-e), 'Actual − predicted.'], [String(p), 'That is the prediction.'], [String(a), 'Subtract the prediction.']],
      h: 'Actual − predicted.', sol: ['Predicted: ' + p + '.', a + ' − ' + p + ' = ' + N(e) + '.'] };
  });
  T('b21-x6', ['weather-morning'], '4.7', 2, function (r) {
    var b = r.p([120, 140, 160]), m = r.p([1, 2]), hot = r.p([90, 100]);
    return { v: { hot: hot }, q: 'The model C = ' + b + ' − ' + m + 'T was made from winter days between 20°F and 40°F. Should it be trusted at ' + hot + '°F?', ov: { card: ['C = ' + b + ' − ' + m + 'T', 'Data: 20°F to 40°F'] }, note: SIM,
      a: 'No: ' + hot + '°F is far outside the data', why: 'Predicting far outside the data (extrapolating) is not reliable.',
      w: [['Yes: any line works for any input', 'Lines can fail outside the data.'], ['Yes, because the answer is positive', 'A number can come out and still be wrong.'], ['No: lines never make predictions', 'Inside the data range, predictions are reasonable.']],
      h: 'Is ' + hot + ' inside 20 to 40?', sol: ['Data: 20°F to 40°F.', hot + '°F is outside.', 'Do not trust it there.'] };
  });
  T('b21-i1', ['smoothie-shop-job'], '4.7', 2, function (r) {
    var w = r.p(['smoothie sales', 'sunscreen sales', 'fan sales']);
    return { v: { w: w }, q: 'On hotter days, both ' + w + ' and town pool visits go up. Does this prove ' + w + ' cause more swimming?', ov: { card: 'Hot days: both go up' },
      a: 'No: hot weather could cause both', why: 'A third factor (heat) can drive both. Correlation is not causation.',
      w: [['Yes: they rise together', 'Rising together is not proof of cause.'], ['Yes, if the data are real', 'Even real data do not prove cause.'], ['No: they are not related', 'They ARE related, just not as cause and effect.']],
      h: 'Is there a third factor?', sol: ['Both go up on hot days.', 'Heat could cause both.', 'Not proof of cause.'] };
  });
  T('b21-i2', ['smoothie-shop-job'], '4.7', 1, function (r) {
    var b = r.p([30, 40, 50]), m = r.p([3, 4, 5]), t = r.p([72, 75, 80, 84, 88, 90]);
    return { v: { b: b, m: m, t: t }, q: 'A made-up model for pool visitors is P = ' + b + ' + ' + m + '(T − 70), for 70°F to 90°F. Predict visitors at ' + t + '°F.', ov: { card: 'P = ' + b + ' + ' + m + '(T − 70)' }, note: SIM,
      a: (b + m * (t - 70)) + ' visitors', why: b + ' + ' + m + '(' + t + ' − 70) = ' + b + ' + ' + m + '(' + (t - 70) + ') = ' + (b + m * (t - 70)) + '.',
      w: [[(b + m * t - 70) + ' visitors', 'Multiply ' + m + ' by (' + t + ' − 70).'], [(b + m * t) + ' visitors', 'Subtract 70 first.'], [(b + m) * (t - 70) + ' visitors', 'Multiply ' + m + ' × ' + (t - 70) + ', then add ' + b + '.']],
      h: 'Parentheses first.', sol: [t + ' − 70 = ' + (t - 70) + '.', m + ' × ' + (t - 70) + ' = ' + m * (t - 70) + '.', b + ' + ' + m * (t - 70) + ' = ' + (b + m * (t - 70)) + '.'] };
  });
  T('b21-i3', ['smoothie-shop-job'], '1.1', 1, function (r) {
    var p = r.p([4, 5, 6]), n = r.p([15, 25, 40, 60]);
    return { v: { p: p, n: n }, q: 'Smoothies sell for ' + M(p) + ' each. How much money do ' + n + ' smoothies bring in?', ov: { card: 'Smoothies ' + M(p) },
      a: M(p * n), why: p + ' × ' + n + ' = ' + M(p * n) + '.',
      w: [[M(p + n), 'Multiply.'], [M(p * (n - 1)), 'That is ' + (n - 1) + '.'], [M(p * n * 2), 'Check: ' + p + ' × ' + n + '.']],
      h: 'Price × number.', sol: [p + ' × ' + n + ' = ' + M(p * n) + '.'] };
  });
  T('b21-i4', ['smoothie-shop-job'], '2.2', 1, function (r) {
    var p = r.p([4, 5, 6]), b = r.p([19, 27, 35, 50]), n = Math.floor(b / p); if (b % p === 0) return null;
    return { v: { p: p, b: b }, q: 'A group has ' + M(b) + ' for ' + M(p) + ' smoothies. What is the most they can buy?', ov: { card: ['Smoothies ' + M(p), 'Group has ' + M(b)] },
      a: n + ' smoothies', why: p + 'n ≤ ' + b + ' → n ≤ ' + rnd(b / p, 2) + '. Round down: ' + n + '.',
      w: [[(n + 1) + ' smoothies', 'That costs ' + M(p * (n + 1)) + '.'], [rnd(b / p, 2) + ' smoothies', 'Whole smoothies only.'], [(b - p) + ' smoothies', 'Divide.']],
      h: 'Divide and round down.', sol: [b + ' ÷ ' + p + ' ≈ ' + rnd(b / p, 2) + '.', 'Round down: ' + n + '.'] };
  });
  T('b21-i5', ['smoothie-shop-job'], '4.7', 2, function (r) {
    var p = r.p([4, 6, 8]), c = r.p([2, 3, 4]); if (p === c) return null;
    return { v: { p: p, c: c }, q: 'In a made-up model, each 1°F warmer adds ' + p + ' pool visitors and ' + c + ' smoothie sales. About how many extra smoothies go with each extra visitor?', ov: { card: ['+' + p + ' visitors per °F', '+' + c + ' smoothies per °F'] }, note: SIM,
      a: fr(c, p) + ' smoothie', why: c + ' ÷ ' + p + ' = ' + fr(c, p) + ' smoothie per visitor.',
      w: [[fr(p, c) + ' smoothie', 'Smoothies ÷ visitors.'], [(c + p) + ' smoothie', 'Divide the rates.'], [(p - c) + ' smoothie', 'Divide; do not subtract.']],
      h: 'Smoothies per °F ÷ visitors per °F.', sol: [c + ' ÷ ' + p + ' = ' + fr(c, p) + '.'] };
  });
  T('b21-i6', ['smoothie-shop-job'], '4.7', 1, function (r) {
    var a = r.p([15, 20, 25]), m = r.p([3, 4, 5]), dn = r.i(0, 1), s = dn ? [a + 3 * m, a + 2 * m, a + m, a] : [a, a + m, a + 2 * m, a + 3 * m], A = dn ? 'Negative' : 'Positive';
    return { v: { dn: dn }, q: 'At 70, 75, 80, and 85°F, made-up smoothie sales are ' + s.join(', ') + '. What is the association?', ov: { card: ['70, 75, 80, 85°F', 'Sales ' + s.join(', ')] }, note: SIM,
      a: A, why: dn ? 'Sales go down as temperature goes up.' : 'Sales go up as temperature goes up.',
      w: [[dn ? 'Positive' : 'Negative', 'Look at the direction as °F goes up.'], ['No clear association', 'The sales change steadily.'], ['Heat causes sales: proven', 'Correlation does not prove cause.']],
      h: 'As °F goes up, what do sales do?', sol: ['Sales: ' + s.join(', ') + '.', A + '.'] };
  });
  function runC(g, s, f) { return { gray: f ? ['Gray', f + ' m/s'] : ['Gray'], blue: ['Blue', (g ? g + ' m ahead · ' : '') + s + ' m/s'] }; }
  T('b21-r1', ['two-runners-track'], '5.1', 1, function (r) {
    var g = r.p([10, 12, 15, 20, 24]), s = r.p([3, 4, 5]), k = r.p([1, 2]), f = s + k; if (g % k) return null;
    return { v: { g: g, k: k }, q: 'Blue starts ' + g + ' m ahead and runs ' + s + ' m/s. Gray starts at the line and runs ' + f + ' m/s. After how many seconds does gray catch blue?', ov: runC(g, s, f), note: 'Not to scale.',
      a: g / k + ' seconds', why: f + 't = ' + g + ' + ' + s + 't → ' + k + 't = ' + g + ' → t = ' + g / k + '.',
      w: [[rnd(g / f, 2) + ' seconds', 'Gray only gains ' + k + ' m/s on blue.'], [rnd(g / s, 2) + ' seconds', 'Use the difference in speeds.'], [g * k + ' seconds', 'Divide ' + g + ' by ' + k + '.']],
      h: 'Gray gains ' + k + ' m each second.', sol: [f + 't = ' + g + ' + ' + s + 't.', k + 't = ' + g + '.', 't = ' + g / k + ' s.'] };
  });
  T('b21-r2', ['two-runners-track'], '5.1', 2, function (r) {
    var g = r.p([10, 12, 15, 20]), s = r.p([3, 4, 5]), k = r.p([1, 2]), f = s + k; if (g % k) return null; var t = g / k;
    return { v: { g: g, k: k, f: f }, q: 'Blue starts ' + g + ' m ahead at ' + s + ' m/s; gray starts at the line at ' + f + ' m/s. How far from the start line do they meet?', ov: runC(g, s, f), note: 'Not to scale.',
      a: f * t + ' m', why: 'They meet at t = ' + t + ' s. Gray: ' + f + ' × ' + t + ' = ' + f * t + ' m.',
      w: [[t + ' m', 'That is the time in seconds.'], [s * t + ' m', 'Blue started ' + g + ' m ahead: ' + g + ' + ' + s * t + '.'], [(f * t + g) + ' m', 'Gray started at 0.']],
      h: 'Find the time, then the distance.', sol: ['t = ' + g + ' ÷ ' + k + ' = ' + t + '.', f + ' × ' + t + ' = ' + f * t + ' m.'] };
  });
  T('b21-r3', ['two-runners-track'], '5.1', 1, function (r) {
    var g = r.p([10, 15, 20]), s = r.p([3, 4, 5]), f = s + r.p([1, 2]);
    return { v: { g: g, s: s, f: f }, q: 'Blue starts ' + g + ' m ahead at ' + s + ' m/s; gray starts at the line at ' + f + ' m/s. Which pair gives their distances d after t seconds?', ov: runC(g, s, f), note: 'Not to scale.',
      a: 'Blue: d = ' + g + ' + ' + s + 't; Gray: d = ' + f + 't', why: 'Blue starts at ' + g + '; gray starts at 0. Speed is the slope.',
      w: [['Blue: d = ' + s + 't; Gray: d = ' + g + ' + ' + f + 't', 'Blue has the head start.'], ['Blue: d = ' + g + 't + ' + s + '; Gray: d = ' + f + 't', 'Speed goes with t.'], ['Blue: d = ' + g + ' + ' + f + 't; Gray: d = ' + s + 't', 'Blue runs ' + s + ' m/s.']],
      h: 'Start + speed × t.', sol: ['Blue: ' + g + ' + ' + s + 't.', 'Gray: ' + f + 't.'] };
  });
  T('b21-r4', ['two-runners-track'], '5.1', 1, function (r) {
    var g = r.p([10, 15, 20]), s = r.p([3, 4]), k = r.p([1, 2]), f = s + k, t = r.p([2, 4, 6]), d = g - k * t; if (d <= 0) return null;
    return { v: { g: g, k: k, t: t }, q: 'Blue starts ' + g + ' m ahead at ' + s + ' m/s; gray runs ' + f + ' m/s from the line. After ' + t + ' seconds, how far ahead is blue?', ov: runC(g, s, f), note: 'Not to scale.',
      a: d + ' m', why: 'Blue: ' + g + ' + ' + s * t + ' = ' + (g + s * t) + '. Gray: ' + f * t + '. Gap: ' + d + '.',
      w: [[g + ' m', 'Gray has been gaining ' + k + ' m each second.'], [(g + k * t) + ' m', 'Gray is faster: the gap shrinks.'], [(g + s * t) + ' m', 'That is how far blue is from the start.']],
      h: 'Blue − gray.', sol: ['Blue: ' + (g + s * t) + ' m.', 'Gray: ' + f * t + ' m.', 'Gap: ' + d + ' m.'] };
  });
  T('b21-r5', ['two-runners-track'], '5.4', 1, function (r) {
    var g = r.p([10, 15, 20]), s = r.p([3, 4, 5]);
    return { v: { g: g, s: s }, q: 'Blue starts ' + g + ' m ahead. Both runners go ' + s + ' m/s. Will gray ever catch blue?', ov: runC(g, s, s), note: 'Not to scale.',
      a: 'No: same speed, so the gap stays ' + g + ' m', why: 'Same slope, different starts: parallel lines never meet. No solution.',
      w: [['Yes, after ' + rnd(g / s, 2) + ' seconds', 'Gray never gains: same speed.'], ['Yes, right away', 'Blue started ahead.'], ['They are always together', 'They start ' + g + ' m apart.']],
      h: 'Does gray gain any ground?', sol: ['Same speed: same slope.', 'Gap stays ' + g + ' m.', 'Never catches.'] };
  });
  T('b21-r6', ['two-runners-track'], '5.1', 2, function (r) {
    var g = r.p([12, 18, 24]), s = r.p([3, 4]), t = r.p([6, 8, 12]), k = g / t, f = s + k; if ((k * 4) % 1) return null;
    return { v: { g: g, s: s, t: t }, q: 'Blue starts ' + g + ' m ahead at ' + s + ' m/s. Gray starts at the line and catches blue after ' + t + ' seconds. How fast is gray?', ov: runC(g, s, 0), note: 'Not to scale.',
      a: f + ' m/s', why: 'Gray gains ' + g + ' m in ' + t + ' s: ' + k + ' m/s faster. ' + s + ' + ' + k + ' = ' + f + '.',
      w: [[k + ' m/s', 'That is how much FASTER gray is.'], [rnd(g / t + s * 2, 2) + ' m/s', 'Add the gain to ' + s + ' once.'], [rnd((g + s) / t, 2) + ' m/s', 'Gray covers ' + g + ' + ' + s * t + ' m in ' + t + ' s.']],
      h: 'Gray runs blue\'s distance in ' + t + ' s.', sol: ['Blue at t = ' + t + ': ' + g + ' + ' + s * t + ' = ' + (g + s * t) + ' m.', 'Gray: ' + (g + s * t) + ' ÷ ' + t + ' = ' + f + ' m/s.'] };
  });
  function jarC(a, s, b, rr) { return { left: ['Start ' + M(a), '+' + M(s) + ' a week'], right: ['Start ' + M(b), '+' + M(rr) + ' a week'] }; }
  function jarV(r) { var a = r.p([10, 20, 30]), gap = r.p([20, 30, 40, 60]), rr = r.p([5, 10]), k = r.p([5, 10]); return { a: a, b: a + gap, rr: rr, s: rr + k, k: k, gap: gap }; }
  T('b21-j1', ['two-savings-jars'], '5.1', 1, function (r) {
    var J = jarV(r); if (J.gap % J.k) return null;
    return { v: J, q: 'The left jar starts with ' + M(J.a) + ' and adds ' + M(J.s) + ' a week. The right jar starts with ' + M(J.b) + ' and adds ' + M(J.rr) + ' a week. After how many weeks are they equal?', ov: jarC(J.a, J.s, J.b, J.rr),
      a: J.gap / J.k + ' weeks', why: J.a + ' + ' + J.s + 'w = ' + J.b + ' + ' + J.rr + 'w → ' + J.k + 'w = ' + J.gap + ' → w = ' + J.gap / J.k + '.',
      w: [[rnd(J.gap / J.s, 2) + ' weeks', 'The left jar gains only ' + M(J.k) + ' a week on the right.'], [J.gap + ' weeks', 'Divide by ' + J.k + '.'], [rnd((J.a + J.b) / (J.s + J.rr), 2) + ' weeks', 'Set the two balances equal.']],
      h: 'Set the balances equal.', sol: [J.a + ' + ' + J.s + 'w = ' + J.b + ' + ' + J.rr + 'w.', J.k + 'w = ' + J.gap + '.', 'w = ' + J.gap / J.k + '.'] };
  });
  T('b21-j2', ['two-savings-jars'], '5.1', 2, function (r) {
    var J = jarV(r); if (J.gap % J.k) return null; var w = J.gap / J.k, E = J.a + J.s * w;
    return { v: J, q: 'Left jar: ' + M(J.a) + ' + ' + M(J.s) + ' a week. Right jar: ' + M(J.b) + ' + ' + M(J.rr) + ' a week. When they are equal, how much is in each?', ov: jarC(J.a, J.s, J.b, J.rr),
      a: M(E), why: 'Equal after ' + w + ' weeks: ' + J.a + ' + ' + J.s + '(' + w + ') = ' + M(E) + '.',
      w: [[M(w), 'That is the number of weeks.'], [M(2 * E), 'That is both jars together.'], [M(J.b + J.s * w), 'The right jar adds ' + M(J.rr) + ', not ' + M(J.s) + '.']],
      h: 'Find the week, then the balance.', sol: ['w = ' + J.gap + ' ÷ ' + J.k + ' = ' + w + '.', J.a + ' + ' + J.s + ' × ' + w + ' = ' + M(E) + '.'] };
  });
  T('b21-j3', ['two-savings-jars'], '5.1', 1, function (r) {
    var J = jarV(r);
    return { v: J, q: 'Left jar: starts ' + M(J.a) + ', adds ' + M(J.s) + ' a week. Right jar: starts ' + M(J.b) + ', adds ' + M(J.rr) + ' a week. Which pair gives the balances after w weeks?', ov: jarC(J.a, J.s, J.b, J.rr),
      a: 'L = ' + J.a + ' + ' + J.s + 'w; R = ' + J.b + ' + ' + J.rr + 'w', why: 'Start + weekly amount × weeks, for each jar.',
      w: [['L = ' + J.s + ' + ' + J.a + 'w; R = ' + J.rr + ' + ' + J.b + 'w', 'The weekly amount goes with w.'], ['L = ' + J.a + ' + ' + J.rr + 'w; R = ' + J.b + ' + ' + J.s + 'w', 'Left adds ' + M(J.s) + '.'], ['L = ' + (J.a + J.s) + 'w; R = ' + (J.b + J.rr) + 'w', 'The start is added once.']],
      h: 'Start + rate × w.', sol: ['L = ' + J.a + ' + ' + J.s + 'w.', 'R = ' + J.b + ' + ' + J.rr + 'w.'] };
  });
  T('b21-j4', ['two-savings-jars'], '2.2', 1, function (r) {
    var J = jarV(r), G = r.p([100, 150, 200]), n = Math.ceil((G - J.a) / J.s); if ((G - J.a) % J.s === 0) return null;
    return { v: { a: J.a, s: J.s, G: G }, q: 'The left jar starts with ' + M(J.a) + ' and adds ' + M(J.s) + ' a week. How many full weeks until it has at least ' + M(G) + '?', ov: { left: ['Start ' + M(J.a), '+' + M(J.s) + ' a week'], right: 'Goal ' + M(G) },
      a: n + ' weeks', why: J.a + ' + ' + J.s + 'w ≥ ' + G + ' → w ≥ ' + rnd((G - J.a) / J.s, 2) + '. Round up: ' + n + '.',
      w: [[(n - 1) + ' weeks', 'That is only ' + M(J.a + J.s * (n - 1)) + '.'], [Math.ceil(G / J.s) + ' weeks', 'It already has ' + M(J.a) + '.'], [rnd((G - J.a) / J.s, 2) + ' weeks', 'Full weeks: round up.']],
      h: 'Start + weekly × w ≥ goal.', sol: [J.s + 'w ≥ ' + (G - J.a) + '.', 'w ≥ ' + rnd((G - J.a) / J.s, 2) + '.', 'Round up: ' + n + '.'] };
  });
  T('b21-j5', ['two-savings-jars'], '5.4', 1, function (r) {
    var J = jarV(r);
    return { v: J, q: 'The left jar starts with ' + M(J.a) + ' and the right with ' + M(J.b) + '. Both add ' + M(J.rr) + ' a week. Will they ever be equal?', ov: jarC(J.a, J.rr, J.b, J.rr),
      a: 'No: the right jar stays ' + M(J.gap) + ' ahead', why: 'Same rate (parallel lines), different starts: no solution.',
      w: [['Yes, after ' + rnd(J.gap / J.rr, 2) + ' weeks', 'The gap never shrinks.'], ['Yes, they are always equal', 'They start ' + M(J.gap) + ' apart.'], ['No: the left jar pulls ahead', 'Same rate: the gap stays the same.']],
      h: 'Does the gap change?', sol: ['Same weekly amount.', 'Gap stays ' + M(J.gap) + '.', 'Never equal.'] };
  });
  T('b21-j6', ['two-savings-jars'], '1.1', 1, function (r) {
    var J = jarV(r), w = r.p([2, 4, 6, 8]), T0 = J.a + J.b + (J.s + J.rr) * w;
    return { v: { a: J.a, b: J.b, s: J.s, rr: J.rr, w: w }, q: 'Left jar: ' + M(J.a) + ' + ' + M(J.s) + ' a week. Right jar: ' + M(J.b) + ' + ' + M(J.rr) + ' a week. How much is in both jars together after ' + w + ' weeks?', ov: jarC(J.a, J.s, J.b, J.rr),
      a: M(T0), why: 'Left: ' + M(J.a + J.s * w) + '. Right: ' + M(J.b + J.rr * w) + '. Together: ' + M(T0) + '.',
      w: [[M((J.s + J.rr) * w), 'Add the starting amounts too.'], [M(J.a + J.b + (J.s + J.rr)), 'That is after 1 week.'], [M(J.a + J.s * w), 'That is just the left jar.']],
      h: 'Find each jar, then add.', sol: ['Left: ' + J.a + ' + ' + J.s + '(' + w + ') = ' + (J.a + J.s * w) + '.', 'Right: ' + J.b + ' + ' + J.rr + '(' + w + ') = ' + (J.b + J.rr * w) + '.', 'Total: ' + M(T0) + '.'] };
  });
  function mvC(A, S, C) { var o = []; if (A) o.push('Adult ' + M(A)); if (S) o.push('Student ' + M(S)); if (C) o.push('Child ' + M(C)); return o; }
  T('b21-m1', ['movie-tickets-four'], '1.1', 1, function (r) {
    var A = r.p([11, 12, 13]), S = r.p([8, 9]), C = r.p([6, 7]), a = r.i(1, 3), s = r.i(1, 3), c = r.i(1, 4);
    return { v: { A: A, S: S, C: C, a: a, s: s, c: c }, q: 'Movie tickets: adult ' + M(A) + ', student ' + M(S) + ', child ' + M(C) + '. A group buys ' + a + ' adult, ' + s + ' student, and ' + c + ' child tickets. What is the total?', ov: { stand: mvC(A, S, C) },
      a: M(A * a + S * s + C * c), why: A + '(' + a + ') + ' + S + '(' + s + ') + ' + C + '(' + c + ') = ' + M(A * a + S * s + C * c) + '.',
      w: [[M((A + S + C) * (a + s + c)), 'Multiply each price by its own count.'], [M(A * c + S * s + C * a), 'Adult price goes with adults.'], [M(A + S + C), 'That is one of each.']],
      h: 'Price × count for each, then add.', sol: [A * a + ' + ' + S * s + ' + ' + C * c + '.', '= ' + M(A * a + S * s + C * c) + '.'] };
  });
  T('b21-m2', ['movie-tickets-four'], '5.2', 2, function (r) {
    var A = r.p([11, 12, 13]), C = r.p([6, 7]), a = r.i(2, 6), c = r.i(2, 7), n = a + c, R = A * a + C * c;
    return { v: { A: A, C: C, a: a, n: n, R: R }, q: 'A group (not the one pictured) buys ' + n + ' adult and child tickets for ' + M(R) + '. Adults are ' + M(A) + ' and children ' + M(C) + '. How many adults?', ov: { stand: mvC(A, 0, C) },
      a: a + ' adults (' + c + ' children)', why: 'a + c = ' + n + ' → c = ' + n + ' − a. ' + A + 'a + ' + C + '(' + n + ' − a) = ' + R + ' → ' + (A - C) + 'a = ' + (R - C * n) + ' → a = ' + a + '.',
      w: [[c + ' adults (' + a + ' children)', 'Check: ' + A + '(' + c + ') + ' + C + '(' + a + ') = ' + (A * c + C * a) + '.'], [rnd(R / A, 1) + ' adults (0 children)', 'There are ' + n + ' tickets.'], [(a + 1) + ' adults (' + (c - 1) + ' children)', 'Check the money: ' + M(A * (a + 1) + C * (c - 1)) + '.']],
      h: 'Substitute c = ' + n + ' − a.', sol: [A + 'a + ' + C + '(' + n + ' − a) = ' + R + '.', (A - C) + 'a + ' + C * n + ' = ' + R + '.', 'a = ' + a + ', c = ' + c + '.'] };
  });
  T('b21-m3', ['movie-tickets-four'], '5.2', 2, function (r) {
    var A = r.p([11, 12, 13]), S = r.p([8, 9]), a = r.i(2, 6), s = r.i(2, 7), n = a + s, R = A * a + S * s;
    return { v: { A: A, S: S, a: a, n: n, R: R }, q: 'Another group buys ' + n + ' adult and student tickets for ' + M(R) + '. Adults are ' + M(A) + ' and students ' + M(S) + '. How many of each?', ov: { stand: mvC(A, S, 0) },
      a: a + ' adults and ' + s + ' students', why: 'a + s = ' + n + ', ' + A + 'a + ' + S + 's = ' + R + '. Substitute: ' + (A - S) + 'a = ' + (R - S * n) + ' → a = ' + a + '.',
      w: [[s + ' adults and ' + a + ' students', 'Check the money.'], [(a - 1) + ' adults and ' + (s + 1) + ' students', 'That costs ' + M(A * (a - 1) + S * (s + 1)) + '.'], [n + ' adults and 0 students', 'That costs ' + M(A * n) + '.']],
      h: 'Two equations: count and money.', sol: ['s = ' + n + ' − a.', A + 'a + ' + S + '(' + n + ' − a) = ' + R + '.', 'a = ' + a + ', s = ' + s + '.'] };
  });
  T('b21-m4', ['movie-tickets-four'], '2.2', 1, function (r) {
    var A = r.p([11, 12, 13]), C = r.p([6, 7]), a = r.i(1, 3), B = r.p([50, 60, 75]), n = Math.floor((B - A * a) / C); if ((B - A * a) % C === 0 || n < 1) return null;
    return { v: { A: A, C: C, a: a, B: B }, q: 'A family buys ' + a + ' adult ticket' + (a > 1 ? 's' : '') + ' at ' + M(A) + ' and has ' + M(B) + ' in all. How many ' + M(C) + ' child tickets can they add?', ov: { stand: mvC(A, 0, C).concat(['Budget ' + M(B)]) },
      a: n + ' child tickets', why: (B - A * a) + ' ÷ ' + C + ' ≈ ' + rnd((B - A * a) / C, 2) + '. Round down: ' + n + '.',
      w: [[(n + 1) + ' child tickets', 'That costs ' + M(A * a + C * (n + 1)) + '.'], [Math.floor(B / C) + ' child tickets', 'Pay for the adults first.'], [rnd((B - A * a) / C, 2) + ' child tickets', 'Whole tickets.']],
      h: 'Adults first.', sol: ['Left: ' + B + ' − ' + A * a + ' = ' + (B - A * a) + '.', '÷ ' + C + ' → ' + n + '.'] };
  });
  T('b21-m5', ['movie-tickets-four'], '1.1', 1, function (r) {
    var A = r.p([11, 12, 13]), S = r.p([8, 9]), n = r.p([5, 10, 15, 20]);
    return { v: { A: A, S: S, n: n }, q: 'Adults pay ' + M(A) + ' and students ' + M(S) + '. If ' + n + ' adult tickets sell instead of ' + n + ' student tickets, how much more money comes in?', ov: { stand: mvC(A, S, 0) },
      a: M((A - S) * n), why: '(' + A + ' − ' + S + ') × ' + n + ' = ' + M((A - S) * n) + '.',
      w: [[M(A * n), 'That is all the adult money. Find the extra.'], [M(A - S), 'That is for one ticket.'], [M((A + S) * n), 'Subtract the prices.']],
      h: 'Extra per ticket × tickets.', sol: [A + ' − ' + S + ' = ' + (A - S) + '.', (A - S) + ' × ' + n + ' = ' + M((A - S) * n) + '.'] };
  });
  T('b21-m6', ['movie-tickets-four'], '5.5', 2, function (r) {
    var A = r.p([11, 12, 13]), C = r.p([6, 7]), n = r.p([4, 5, 6]), a = r.i(1, n - 1), R = A * a + C * (n - a);
    return { v: { A: A, C: C, n: n, a: a }, q: 'A family buys ' + n + ' tickets (adults ' + M(A) + ', children ' + M(C) + ') and pays ' + M(R) + '. Which system fits, with x adults and y children?', ov: { stand: mvC(A, 0, C) },
      a: 'x + y = ' + n + ' and ' + A + 'x + ' + C + 'y = ' + R, why: 'One equation counts tickets, one counts money.',
      w: [['x + y = ' + R + ' and ' + A + 'x + ' + C + 'y = ' + n, 'Tickets total ' + n + '; money totals ' + R + '.'], ['x + y = ' + n + ' and ' + C + 'x + ' + A + 'y = ' + R, 'x is adults: ' + A + 'x.'], [A + 'x = ' + C + 'y and x + y = ' + n, 'The money adds to ' + R + '.']],
      h: 'Count equation + money equation.', sol: ['Tickets: x + y = ' + n + '.', 'Money: ' + A + 'x + ' + C + 'y = ' + R + '.'] };
  });

  /* ================= BANK 11 (batch 22): scoreboard, snack bar, school store, coins, pools, taxis ================= */
  T('b22-w1', ['soccer-team-scoreboard'], '5.2', 1, function (r) {
    var k = r.i(2, 4), l = r.i(2, 7);
    return { v: { k: k, l: l }, q: 'A team won ' + k + ' times as many games as it lost. It lost ' + l + ' games and had no ties. How many games did it win?', ov: { top: 'SEASON', left: ['W', '?'], right: ['L', String(l)] },
      a: k * l + ' wins', why: 'W = ' + k + 'L = ' + k + ' × ' + l + ' = ' + k * l + '.',
      w: [[(k + l) + ' wins', '"Times as many" means multiply.'], [(k + 1) * l + ' wins', 'That is all the games.'], [rnd(l / k, 2) + ' wins', 'Wins are ' + k + ' times the losses.']],
      h: 'W = ' + k + 'L.', sol: ['W = ' + k + 'L.', 'W = ' + k + '(' + l + ') = ' + k * l + '.'] };
  });
  T('b22-w2', ['soccer-team-scoreboard'], '5.2', 1, function (r) {
    var k = r.i(2, 4), l = r.i(2, 7);
    return { v: { k: k, l: l }, q: 'A team won ' + k + ' times as many games as it lost, lost ' + l + ', and had no ties. How many games did it play?', ov: { top: 'SEASON', left: ['W', '?'], right: ['L', String(l)] },
      a: (k + 1) * l + ' games', why: 'Wins: ' + k * l + '. Games: ' + k * l + ' + ' + l + ' = ' + (k + 1) * l + '.',
      w: [[k * l + ' games', 'Add the losses.'], [(k + l) + ' games', 'Wins are ' + k + ' × ' + l + '.'], [(k * l + 1) + ' games', 'Add all ' + l + ' losses.']],
      h: 'Wins + losses.', sol: ['W = ' + k * l + '.', 'W + L = ' + (k + 1) * l + '.'] };
  });
  T('b22-w3', ['soccer-team-scoreboard'], '5.2', 2, function (r) {
    var k = r.i(2, 4), l = r.i(2, 7), n = (k + 1) * l;
    return { v: { k: k, l: l, n: n }, q: 'A team played ' + n + ' games with no ties and won ' + k + ' times as many as it lost. What was its record?', ov: { top: n + ' GAMES', left: ['W', '?'], right: ['L', '?'] },
      a: k * l + ' wins, ' + l + ' losses', why: 'W = ' + k + 'L and W + L = ' + n + ' → ' + (k + 1) + 'L = ' + n + ' → L = ' + l + ', W = ' + k * l + '.',
      w: [[l + ' wins, ' + k * l + ' losses', 'It won MORE than it lost.'], [rnd(n / 2, 1) + ' wins, ' + rnd(n / 2, 1) + ' losses', 'Wins are ' + k + ' times losses.'], [rnd(n / k, 2) + ' wins, ' + rnd(n - n / k, 2) + ' losses', 'Substitute W = ' + k + 'L.']],
      h: 'Substitute W = ' + k + 'L into W + L = ' + n + '.', sol: [k + 'L + L = ' + n + '.', (k + 1) + 'L = ' + n + ', L = ' + l + '.', 'W = ' + k * l + '.'] };
  });
  T('b22-w4', ['soccer-team-scoreboard'], '5.3', 1, function (r) {
    var w = r.i(8, 14), l = r.i(1, 6), n = w + l, d = w - l; if (d <= 0) return null;
    return { v: { w: w, l: l, n: n, d: d }, q: 'A team played ' + n + ' games with no ties and had ' + d + ' more wins than losses. What was its record?', ov: { top: n + ' GAMES', left: ['W', '?'], right: ['L', '?'] },
      a: w + ' wins, ' + l + ' losses', why: 'W + L = ' + n + ', W − L = ' + d + '. Add: 2W = ' + (n + d) + ', W = ' + w + '; L = ' + l + '.',
      w: [[l + ' wins, ' + w + ' losses', 'Wins are the bigger number.'], [d + ' wins, ' + (n - d) + ' losses', d + ' is the difference, not the wins.'], [(n + d) + ' wins, ' + d + ' losses', 'Divide 2W = ' + (n + d) + ' by 2.']],
      h: 'Add the two equations.', sol: ['W + L = ' + n + '; W − L = ' + d + '.', '2W = ' + (n + d) + ', W = ' + w + '.', 'L = ' + l + '.'] };
  });
  T('b22-w5', ['soccer-team-scoreboard'], '1.3', 1, function (r) {
    var w = r.i(4, 10), g = r.i(w + 2, 20);
    return { v: { w: w, g: g }, q: 'A team has ' + w + ' wins and wants at least ' + g + '. How many more wins does it need?', ov: { top: 'GOAL ' + g, left: ['W', String(w)], right: ['L', '–'] },
      a: (g - w) + ' more wins', why: w + ' + x ≥ ' + g + ' → x ≥ ' + (g - w) + '.',
      w: [[(g + w) + ' more wins', 'Subtract.'], [(g - w + 1) + ' more wins', 'Reaching ' + g + ' exactly is enough.'], [g + ' more wins', 'It already has ' + w + '.']],
      h: 'Goal − now.', sol: [g + ' − ' + w + ' = ' + (g - w) + '.'] };
  });
  T('b22-w6', ['soccer-team-scoreboard'], '1.1', 1, function (r) {
    var n = r.p([10, 12, 16, 20, 25]), w = r.i(3, n - 2), p = rnd(100 * w / n, 1);
    return { v: { w: w, n: n }, q: 'A team won ' + w + ' of its ' + n + ' games. What percent did it win (nearest tenth)?', ov: { top: n + ' GAMES', left: ['W', String(w)], right: ['L', '–'] },
      a: p + '%', why: w + ' ÷ ' + n + ' = ' + rnd(w / n, 4) + ' → ' + p + '%.',
      w: [[rnd(100 * w / (n - w), 1) + '%', 'Divide by ALL games (' + n + '), not losses.'], [rnd(w / n, 3) + '%', 'Multiply by 100.'], [rnd(100 * (n - w) / n, 1) + '%', 'That is the loss percent.']],
      h: 'Wins ÷ games × 100.', sol: [w + ' ÷ ' + n + ' ≈ ' + rnd(w / n, 4) + '.', '× 100 = ' + p + '%.'] };
  });
  function twoItem(id, scene, A, As, Bn, Bs, regA, regB, extra) {
    function ov(p, q, more) { var o = {}; o[regA] = p == null ? [A, '?'] : [A, M(p)]; o[regB] = q == null ? [Bn, '?'] : [Bn, M(q)]; if (more) o[extra] = more; return o; }
    T(id + '1', [scene], '1.1', 1, function (r) {
      var p = r.p([3, 4, 5, 6]), q = r.p([1, 1.5, 2, 3]), x = r.i(2, 6), y = r.i(2, 8);
      return { v: { p: p, q: q, x: x, y: y }, q: As + ' are ' + M(p) + ' each and ' + Bs + ' are ' + M(q) + ' each. What do ' + x + ' ' + As + ' and ' + y + ' ' + Bs + ' cost?', ov: ov(p, q),
        a: M(p * x + q * y), why: p + '(' + x + ') + ' + q + '(' + y + ') = ' + M(p * x) + ' + ' + M(q * y) + ' = ' + M(p * x + q * y) + '.',
        w: [[M(p * y + q * x), 'Each price goes with its own item.'], [M((p + q) * (x + y)), 'Multiply each price by its own count.'], [M(p * x + q), 'There are ' + y + ' ' + Bs + '.']],
        h: 'Price × count for each.', sol: [M(p * x) + ' + ' + M(q * y) + ' = ' + M(p * x + q * y) + '.'] };
    });
    T(id + '2', [scene], '5.3', 2, function (r) {
      var p = r.p([3, 4, 5, 6]), q = r.p([1, 2, 3]), x = r.i(2, 4), y = r.i(1, 5), z = y + r.i(1, 3), c1 = p * x + q * y, c2 = p * x + q * z;
      return { v: { p: p, q: q }, q: 'Order 1: ' + x + ' ' + As + ' and ' + y + ' ' + Bs + ' cost ' + M(c1) + '. Order 2: ' + x + ' ' + As + ' and ' + z + ' ' + Bs + ' cost ' + M(c2) + '. Find each price.', ov: ov(null, null, ['Order 1: ' + M(c1), 'Order 2: ' + M(c2)]),
        a: A + ' ' + M(p) + ', ' + Bn + ' ' + M(q), why: 'Subtract: ' + (z - y) + ' more ' + Bs + ' cost ' + M(c2 - c1) + ', so ' + Bn + ' = ' + M(q) + '. Then ' + x + 'a + ' + q * y + ' = ' + c1 + ' → a = ' + p + '.',
        w: [[A + ' ' + M(q) + ', ' + Bn + ' ' + M(p), 'Check order 1 with these prices.'], [A + ' ' + M(rnd(c1 / (x + y), 2)) + ', ' + Bn + ' ' + M(rnd(c1 / (x + y), 2)), 'The two items cost different amounts.'], [A + ' ' + M(p + q) + ', ' + Bn + ' ' + M(c2 - c1), M(c2 - c1) + ' is for ' + (z - y) + ' ' + Bs + '.']],
        h: 'Subtract the orders: only the ' + Bs + ' change.', sol: [(z - y) + ' ' + Bs + ' = ' + M(c2 - c1) + ' → ' + M(q) + ' each.', x + 'a + ' + M(q * y) + ' = ' + M(c1) + '.', 'a = ' + M(p) + '.'] };
    });
    T(id + '3', [scene], '5.2', 2, function (r) {
      var p = r.p([3, 4, 5, 6]), q = r.p([1, 2]), x = r.i(2, 6), y = r.i(2, 8), n = x + y, c = p * x + q * y;
      return { v: { p: p, q: q, x: x, n: n }, q: 'You buy ' + n + ' items: ' + As + ' at ' + M(p) + ' and ' + Bs + ' at ' + M(q) + '. The total is ' + M(c) + '. How many of each?', ov: ov(p, q, n + ' items: ' + M(c)),
        a: x + ' ' + As + ', ' + y + ' ' + Bs, why: 'a + b = ' + n + ', ' + p + 'a + ' + q + 'b = ' + c + '. Substitute b = ' + n + ' − a: ' + (p - q) + 'a = ' + (c - q * n) + ' → a = ' + x + '.',
        w: [[y + ' ' + As + ', ' + x + ' ' + Bs, 'Check the money.'], [(x + 1) + ' ' + As + ', ' + (y - 1) + ' ' + Bs, 'That costs ' + M(p * (x + 1) + q * (y - 1)) + '.'], [rnd(n / 2, 1) + ' ' + As + ', ' + rnd(n / 2, 1) + ' ' + Bs, 'Use the total cost.']],
        h: 'Count equation + money equation.', sol: ['b = ' + n + ' − a.', p + 'a + ' + q + '(' + n + ' − a) = ' + c + '.', 'a = ' + x + ', b = ' + y + '.'] };
    });
    T(id + '4', [scene], '2.2', 1, function (r) {
      var p = r.p([3, 4, 5, 6]), q = r.p([1.5, 2, 3]), x = r.i(2, 4), B = r.p([30, 40, 50]), n = Math.floor((B - p * x) / q + 1e-9); if (Math.abs((B - p * x) / q - Math.round((B - p * x) / q)) < 1e-9 || n < 1) return null;
      return { v: { p: p, q: q, x: x, B: B }, q: 'You have ' + M(B) + ' and buy ' + x + ' ' + As + ' at ' + M(p) + '. How many ' + M(q) + ' ' + Bs + ' can you still buy?', ov: ov(p, q, 'Budget ' + M(B)),
        a: n + ' ' + Bs, why: 'Left: ' + M(B - p * x) + '. ÷ ' + q + ' ≈ ' + rnd((B - p * x) / q, 2) + ' → ' + n + '.',
        w: [[(n + 1) + ' ' + Bs, 'That is over budget.'], [Math.floor(B / q) + ' ' + Bs, 'Pay for the ' + As + ' first.'], [rnd((B - p * x) / q, 2) + ' ' + Bs, 'Whole items only.']],
        h: 'Subtract, then divide.', sol: [M(B) + ' − ' + M(p * x) + ' = ' + M(B - p * x) + '.', 'Round down: ' + n + '.'] };
    });
    T(id + '5', [scene], '4.4', 1, function (r) {
      var p = r.p([3, 4, 5, 6]), q = r.p([1, 2, 3]), B = r.p([30, 60]); if (B % p || B % q || p === q) return null;
      return { v: { p: p, q: q, B: B }, q: 'With ' + M(B) + ', the budget line is ' + p + 'x + ' + q + 'y = ' + B + ' (x ' + As + ', y ' + Bs + '). What are its intercepts?', ov: ov(p, q, 'Budget ' + M(B)),
        a: '(' + B / p + ', 0) and (0, ' + B / q + ')', why: 'y = 0: x = ' + B + ' ÷ ' + p + ' = ' + B / p + '. x = 0: y = ' + B + ' ÷ ' + q + ' = ' + B / q + '.',
        w: [['(' + B / q + ', 0) and (0, ' + B / p + ')', 'x goes with ' + As + ' (' + M(p) + ').'], ['(' + p + ', 0) and (0, ' + q + ')', 'Those are prices. Divide the budget.'], ['(' + B / p + ', ' + B / q + ')', 'There are two intercepts, one on each axis.']],
        h: 'Set each variable to 0.', sol: ['y = 0: x = ' + B / p + '.', 'x = 0: y = ' + B / q + '.'] };
    });
    T(id + '6', [scene], '1.2', 1, function (r) {
      var p = r.p([3, 4, 5, 6]), q = r.p([1, 2, 3]), x = r.i(2, 4), y = r.i(2, 6), u = r.i(1, 2), v = r.i(1, 3);
      return { v: { p: p, q: q, u: u, v: v }, q: 'Order A: ' + x + ' ' + As + ', ' + y + ' ' + Bs + '. Order B has ' + u + ' more ' + As + ' and ' + v + ' more ' + Bs + '. Prices: ' + M(p) + ' and ' + M(q) + '. How much more does B cost?', ov: ov(p, q),
        a: M(p * u + q * v), why: 'Only the extras matter: ' + u + ' × ' + p + ' + ' + v + ' × ' + q + ' = ' + M(p * u + q * v) + '.',
        w: [[M(p * (x + u) + q * (y + v)), 'That is order B’s whole cost.'], [M(p + q), 'Count the extras: ' + u + ' and ' + v + '.'], [M((p + q) * (u + v)), 'Each extra item has its own price.']],
        h: 'Cost of the extra items only.', sol: [u + ' × ' + p + ' = ' + p * u + '.', v + ' × ' + q + ' = ' + q * v + '.', M(p * u + q * v) + '.'] };
    });
  }
  twoItem('b22-h', 'snack-bar-hotdogs', 'Hot dog', 'hot dogs', 'Water', 'waters', 'p1', 'p3', 'p2');
  twoItem('b22-n', 'school-store', 'Notebook', 'notebooks', 'Pen', 'pens', 'nb', 'pen', 'card');
  T('b22-c1', ['dimes-quarters'], '1.1', 1, function (r) {
    var unit = r.i(0, 1);
    return { v: { unit: unit }, q: 'The picture shows 3 quarters (25¢) and 4 dimes (10¢). What are they worth' + (unit ? ' in dollars?' : ' in cents?'), ov: { card: ['3 quarters', '4 dimes'] },
      a: unit ? '$1.15' : '115¢', why: '3 × 25 + 4 × 10 = 75 + 40 = 115¢ = $1.15.',
      w: [[unit ? '$1.05' : '105¢', 'Count the dimes again: there are 4.'], [unit ? '$0.70' : '70¢', '3 × 25 = 75 for the quarters alone.'], [unit ? '$2.45' : '245¢', 'That counts the dimes as quarters. Recount.']],
      h: 'Value × count for each coin.', sol: ['Quarters: 3 × 25 = 75¢.', 'Dimes: 4 × 10 = 40¢.', '115¢ = $1.15.'] };
  });
  T('b22-c2', ['dimes-quarters'], '5.5', 2, function (r) {
    var d = r.i(3, 12), q = r.i(2, 10), n = d + q, c = 10 * d + 25 * q;
    return { v: { d: d, q: q, n: n, c: c }, q: 'A different jar (not the pictured coins) has ' + n + ' dimes and quarters worth ' + M(c / 100) + '. How many of each?', ov: { card: [n + ' coins', 'Worth ' + M(c / 100)] },
      a: d + ' dimes, ' + q + ' quarters', why: 'd + q = ' + n + ', 10d + 25q = ' + c + '. Substitute d = ' + n + ' − q: ' + (10 * n) + ' + 15q = ' + c + ' → q = ' + q + '.',
      w: [[q + ' dimes, ' + d + ' quarters', 'Check: 10(' + q + ') + 25(' + d + ') = ' + (10 * q + 25 * d) + '¢.'], [(d + 1) + ' dimes, ' + (q - 1) + ' quarters', 'That is ' + (10 * (d + 1) + 25 * (q - 1)) + '¢.'], [rnd(c / 35, 1) + ' of each', 'There are different numbers of each.']],
      h: 'Work in cents: 10d + 25q = ' + c + '.', sol: ['d = ' + n + ' − q.', '10(' + n + ' − q) + 25q = ' + c + '.', '15q = ' + (c - 10 * n) + ', q = ' + q + ', d = ' + d + '.'] };
  });
  T('b22-c3', ['dimes-quarters'], '1.1', 1, function (r) {
    var d = r.i(3, 15), q = r.i(2, 12), c = 10 * d + 25 * q;
    return { v: { d: d, q: q }, q: 'Another collection has ' + d + ' dimes and ' + q + ' quarters. What is it worth?', ov: { card: [d + ' dimes', q + ' quarters'] },
      a: M(c / 100), why: '10(' + d + ') + 25(' + q + ') = ' + 10 * d + ' + ' + 25 * q + ' = ' + c + '¢.',
      w: [[M((25 * d + 10 * q) / 100), 'Dimes are 10¢, quarters 25¢.'], [M((d + q) / 100 * 35), 'Each coin type has its own value.'], [M(c / 10), 'Divide cents by 100 for dollars.']],
      h: 'Cents first.', sol: [10 * d + '¢ + ' + 25 * q + '¢ = ' + c + '¢.', '= ' + M(c / 100) + '.'] };
  });
  T('b22-c4', ['dimes-quarters'], '5.2', 1, function (r) {
    var q = r.i(2, 8), df = r.p([2, 3, 4, 6]), n = 2 * q + df;
    return { v: { q: q, df: df, n: n }, q: 'A collection has ' + n + ' coins: dimes and quarters. There are ' + df + ' more dimes than quarters. How many of each?', ov: { card: [n + ' coins', df + ' more dimes'] },
      a: (q + df) + ' dimes, ' + q + ' quarters', why: 'd = q + ' + df + '. (q + ' + df + ') + q = ' + n + ' → 2q = ' + (n - df) + ' → q = ' + q + '.',
      w: [[q + ' dimes, ' + (q + df) + ' quarters', 'There are MORE dimes.'], [(n - df) + ' dimes, ' + df + ' quarters', df + ' is the difference.'], [rnd(n / 2, 1) + ' dimes, ' + rnd(n / 2, 1) + ' quarters', 'The counts differ by ' + df + '.']],
      h: 'Substitute d = q + ' + df + '.', sol: ['2q + ' + df + ' = ' + n + '.', 'q = ' + q + '.', 'd = ' + (q + df) + '.'] };
  });
  T('b22-c5', ['dimes-quarters'], '2.2', 1, function (r) {
    var d = r.i(3, 10), c = r.p([200, 250, 300, 350]), n = Math.ceil((c - 10 * d) / 25); if ((c - 10 * d) % 25 === 0) return null;
    return { v: { d: d, c: c }, q: 'You have ' + d + ' dimes. How many quarters must you add to have at least ' + M(c / 100) + '?', ov: { card: [d + ' dimes', 'Goal ' + M(c / 100)] },
      a: n + ' quarters', why: 10 * d + ' + 25q ≥ ' + c + ' → q ≥ ' + rnd((c - 10 * d) / 25, 2) + '. Round up: ' + n + '.',
      w: [[(n - 1) + ' quarters', 'That is only ' + (10 * d + 25 * (n - 1)) + '¢.'], [Math.ceil(c / 25) + ' quarters', 'Count the dimes you have.'], [rnd((c - 10 * d) / 25, 2) + ' quarters', 'Whole coins: round up.']],
      h: 'Work in cents.', sol: [10 * d + ' + 25q ≥ ' + c + '.', '25q ≥ ' + (c - 10 * d) + '.', 'q ≥ ' + rnd((c - 10 * d) / 25, 2) + ': ' + n + '.'] };
  });
  T('b22-c6', ['dimes-quarters'], '5.5', 2, function (r) {
    var n = r.i(6, 12), ok = r.i(0, 1), c, q;
    if (ok) { q = r.i(1, n - 1); c = 10 * (n - q) + 25 * q; } else { c = 10 * n + 5 * r.p([1, 3, 5, 7]); if ((c - 10 * n) % 15 === 0) return null; }
    var A = ok ? 'Yes: ' + (n - q) + ' dimes and ' + q + ' quarters' : 'No: no whole-number mix works';
    return { v: { n: n, c: c }, q: 'Can exactly ' + n + ' dimes and quarters be worth ' + M(c / 100) + '?', ov: { card: [n + ' coins', M(c / 100) + '?'] },
      a: A, why: 'd + q = ' + n + ' and 10d + 25q = ' + c + ' → 15q = ' + (c - 10 * n) + ' → q = ' + rnd((c - 10 * n) / 15, 2) + (ok ? '.' : ', not a whole number.'),
      w: [ok ? ['No: no whole-number mix works', 'Solve: q = ' + q + ' works.'] : ['Yes: ' + Math.floor((c - 10 * n) / 15) + ' quarters', 'Check: 15q must equal ' + (c - 10 * n) + '.'], ['Yes: any mix of ' + n + ' coins works', 'Different mixes have different values.'], ['No: coins cannot make ' + M(c / 100), 'Solve the system to check.']],
      h: 'Solve for q. Is it a whole number?', sol: ['15q = ' + c + ' − ' + 10 * n + ' = ' + (c - 10 * n) + '.', 'q = ' + rnd((c - 10 * n) / 15, 2) + '.', A + '.'] };
  });
  var PNOTE = 'A model; the hoses are shown filling.';
  T('b22-p1', ['two-pools-draining'], '5.4', 1, function (r) {
    var a = r.p([3000, 4000, 5000, 6000]), gap = r.p([500, 800, 1000]), rt = r.p([20, 30, 40]);
    return { v: { a: a, gap: gap }, q: 'Pool A has ' + a.toLocaleString('en-US') + ' gal and pool B has ' + (a - gap).toLocaleString('en-US') + ' gal. Both fill at ' + rt + ' gal a minute. Will they ever hold the same amount?', ov: { A: ['Pool A: ' + a.toLocaleString('en-US') + ' gal', '+' + rt + ' gal/min'], B: ['Pool B: ' + (a - gap).toLocaleString('en-US') + ' gal', '+' + rt + ' gal/min'] }, note: PNOTE,
      a: 'No: A stays ' + gap.toLocaleString('en-US') + ' gal ahead', why: 'Same rate, different starts: parallel lines. No solution.',
      w: [['Yes, after ' + rnd(gap / rt, 2) + ' minutes', 'B never gains: same rate.'], ['Yes: they always match', 'They start ' + gap + ' gal apart.'], ['No: B pulls ahead', 'Same rate: the gap stays.']],
      h: 'Does the gap change?', sol: ['Same rate.', 'Gap stays ' + gap + '.', 'Never equal.'] };
  });
  T('b22-p2', ['two-pools-draining'], '3.2', 1, function (r) {
    var a = r.p([3000, 4000, 5000]), rt = r.p([20, 30, 40, 50]), t = r.p([10, 20, 30, 45, 60]);
    return { v: { a: a, rt: rt, t: t }, q: 'Pool A has ' + a.toLocaleString('en-US') + ' gal and fills at ' + rt + ' gal a minute. How much is in it after ' + t + ' minutes?', ov: { A: ['Pool A: ' + a.toLocaleString('en-US') + ' gal', '+' + rt + ' gal/min'] }, note: PNOTE,
      a: (a + rt * t).toLocaleString('en-US') + ' gal', why: a + ' + ' + rt + '(' + t + ') = ' + a + ' + ' + rt * t + ' = ' + (a + rt * t) + '.',
      w: [[(a - rt * t).toLocaleString('en-US') + ' gal', 'It is filling: add.'], [(rt * t).toLocaleString('en-US') + ' gal', 'Add the starting ' + a + '.'], [(a + rt + t).toLocaleString('en-US') + ' gal', 'Multiply ' + rt + ' × ' + t + '.']],
      h: 'Start + rate × time.', sol: [rt + ' × ' + t + ' = ' + rt * t + '.', a + ' + ' + rt * t + ' = ' + (a + rt * t) + ' gal.'] };
  });
  T('b22-p3', ['two-pools-draining'], '5.4', 1, function (r) {
    var a = r.p([3000, 4000, 5000]), gap = r.p([500, 800, 1000]), rt = r.p([20, 30]), t = r.p([10, 20, 30]);
    return { v: { gap: gap }, q: 'Pool A has ' + a.toLocaleString('en-US') + ' gal, pool B has ' + (a - gap).toLocaleString('en-US') + ' gal, and both fill at ' + rt + ' gal a minute. What is the difference after ' + t + ' minutes?', ov: { A: ['Pool A: ' + a.toLocaleString('en-US') + ' gal', '+' + rt + ' gal/min'], B: ['Pool B: ' + (a - gap).toLocaleString('en-US') + ' gal', '+' + rt + ' gal/min'] }, note: PNOTE,
      a: gap.toLocaleString('en-US') + ' gal', why: 'Both add ' + rt * t + ' gal, so the gap stays ' + gap + '.',
      w: [[(gap + rt * t).toLocaleString('en-US') + ' gal', 'Both pools gain the same.'], [(gap - rt * t > 0 ? gap - rt * t : gap + 2 * rt * t).toLocaleString('en-US') + ' gal', 'Same rate: the gap does not shrink.'], ['0 gal', 'They started apart.']],
      h: 'Same rate → same gap.', sol: ['Each gains ' + rt * t + '.', 'Gap: ' + gap + ' gal.'] };
  });
  T('b22-p4', ['two-pools-draining'], '5.4', 1, function (r) {
    var a = r.p([3000, 4000, 5000]), rt = r.p([20, 30, 40]);
    return { v: { a: a }, q: 'Both pools start with ' + a.toLocaleString('en-US') + ' gal and fill at ' + rt + ' gal a minute. When do they hold the same amount?', ov: { A: ['Pool A: ' + a.toLocaleString('en-US') + ' gal', '+' + rt + ' gal/min'], B: ['Pool B: ' + a.toLocaleString('en-US') + ' gal', '+' + rt + ' gal/min'] }, note: PNOTE,
      a: 'At every time: infinitely many solutions', why: 'Same start and same rate: the same line.',
      w: [['Never: no solution', 'They start equal and stay equal.'], ['Only at t = 0', 'They stay equal after that, too.'], ['At t = ' + rnd(a / rt, 1) + ' only', 'They are equal the whole time.']],
      h: 'Same equation?', sol: ['A = ' + a + ' + ' + rt + 't.', 'B = ' + a + ' + ' + rt + 't.', 'Same line: always equal.'] };
  });
  T('b22-p5', ['two-pools-draining'], '5.1', 1, function (r) {
    var a = r.p([3000, 4000, 5000]), gap = r.p([600, 900, 1200]), rt = r.p([20, 30]), k = r.p([10, 15, 20]), s = rt + k; if (gap % k) return null;
    return { v: { gap: gap, k: k }, q: 'Pool A has ' + a.toLocaleString('en-US') + ' gal and fills at ' + rt + ' gal/min. Pool B has ' + (a - gap).toLocaleString('en-US') + ' gal and fills at ' + s + ' gal/min. When will they match?', ov: { A: ['Pool A: ' + a.toLocaleString('en-US') + ' gal', '+' + rt + ' gal/min'], B: ['Pool B: ' + (a - gap).toLocaleString('en-US') + ' gal', '+' + s + ' gal/min'] }, note: PNOTE,
      a: 'After ' + gap / k + ' minutes', why: a + ' + ' + rt + 't = ' + (a - gap) + ' + ' + s + 't → ' + gap + ' = ' + k + 't → t = ' + gap / k + '.',
      w: [['After ' + rnd(gap / s, 2) + ' minutes', 'B gains only ' + k + ' gal/min on A.'], ['After ' + gap + ' minutes', 'Divide by ' + k + '.'], ['Never', 'B is faster, so it catches up.']],
      h: 'Gap ÷ difference in rates.', sol: [gap + ' = ' + k + 't.', 't = ' + gap / k + '.'] };
  });
  T('b22-p6', ['two-pools-draining'], '4.6', 1, function (r) {
    var a = r.p([6000, 8000, 10000]), rt = r.p([40, 50, 80, 100]);
    return { v: { a: a, rt: rt }, q: 'Imagine pool A had ' + a.toLocaleString('en-US') + ' gal and was pumped out at ' + rt + ' gal a minute. When would it be empty?', ov: { A: ['Pool A: ' + a.toLocaleString('en-US') + ' gal', '−' + rt + ' gal/min'] }, note: 'Imagined draining; the photo shows filling.',
      a: a / rt + ' minutes', why: a + ' − ' + rt + 't = 0 → t = ' + a / rt + '.',
      w: [[a * rt + ' minutes', 'Divide.'], [(a - rt) + ' minutes', 'Divide by the rate.'], [rnd(rt / a, 4) + ' minutes', a + ' ÷ ' + rt + ', not the other way.']],
      h: 'Set the amount to 0.', sol: [a + ' − ' + rt + 't = 0.', 't = ' + a / rt + ' minutes.'] };
  });
  function txC(a, r1, b, r2) { return { L: ['Taxi A', M(a) + ' + ' + M(r1) + '/mi'], R: b == null ? undefined : ['Taxi B', M(b) + ' + ' + M(r2) + '/mi'] }; }
  T('b22-t1', ['two-taxis'], '5.4', 1, function (r) {
    var a = r.p([3, 4, 5]), gap = r.p([2, 3, 4]), rt = r.p([2, 2.5, 3]);
    return { v: { gap: gap }, q: 'Taxi A charges ' + M(a) + ' plus ' + M(rt) + ' a mile. Taxi B charges ' + M(a + gap) + ' plus ' + M(rt) + ' a mile. Can the fares ever be equal?', ov: txC(a, rt, a + gap, rt),
      a: 'No: B always costs ' + M(gap) + ' more', why: 'Same per-mile rate, different starting fee: parallel lines, no solution.',
      w: [['Yes, at ' + rnd(gap / rt, 2) + ' miles', 'Neither taxi gains: same rate.'], ['Yes: always equal', 'The starting fees differ.'], ['No: A costs more', 'A has the smaller fee.']],
      h: 'Compare the rates.', sol: ['Same rate.', 'Gap stays ' + M(gap) + '.', 'Never equal.'] };
  });
  T('b22-t2', ['two-taxis'], '5.4', 1, function (r) {
    var a = r.p([3, 4, 5]), gap = r.p([2, 3, 4]), rt = r.p([2, 3]), m = r.i(3, 12);
    return { v: { gap: gap }, q: 'Taxi A: ' + M(a) + ' + ' + M(rt) + ' a mile. Taxi B: ' + M(a + gap) + ' + ' + M(rt) + ' a mile. How much more is B for a ' + m + '-mile ride?', ov: txC(a, rt, a + gap, rt),
      a: M(gap), why: 'A: ' + M(a + rt * m) + '. B: ' + M(a + gap + rt * m) + '. Difference: ' + M(gap) + '.',
      w: [[M(gap * m), 'The fee is charged once, not per mile.'], [M(a + gap + rt * m), 'That is B’s whole fare.'], [M(rt * m), 'Both pay the same per mile.']],
      h: 'Only the starting fee differs.', sol: ['Both: ' + M(rt * m) + ' for miles.', 'Difference: ' + M(gap) + '.'] };
  });
  T('b22-t3', ['two-taxis'], '5.4', 1, function (r) {
    var a = r.p([3, 4, 5]), rt = r.p([2, 2.5, 3]);
    return { v: { a: a }, q: 'Both taxis charge ' + M(a) + ' plus ' + M(rt) + ' a mile. For which ride lengths are the fares equal?', ov: txC(a, rt, a, rt),
      a: 'Every length: infinitely many solutions', why: 'Same fee and same rate: the same line.',
      w: [['None: no solution', 'They charge exactly the same.'], ['Only 0 miles', 'Equal for every distance.'], ['Only ' + rnd(a / rt, 2) + ' miles', 'Equal for every distance.']],
      h: 'Same equation?', sol: ['A = ' + a + ' + ' + rt + 'm.', 'B = ' + a + ' + ' + rt + 'm.', 'Always equal.'] };
  });
  T('b22-t4', ['two-taxis'], '5.1', 1, function (r) {
    var a = r.p([3, 4, 5]), gap = r.p([2, 3, 4, 6]), rt = r.p([2, 3]), k = r.p([0.5, 1]), r2 = rt + k, m = gap / k;
    return { v: { gap: gap, k: k }, q: 'Taxi A: ' + M(a) + ' + ' + M(r2) + ' a mile. Taxi B: ' + M(a + gap) + ' + ' + M(rt) + ' a mile. At how many miles are the fares equal?', ov: txC(a, r2, a + gap, rt),
      a: m + ' miles', why: a + ' + ' + r2 + 'm = ' + (a + gap) + ' + ' + rt + 'm → ' + k + 'm = ' + gap + ' → m = ' + m + '.',
      w: [[rnd(gap / r2, 2) + ' miles', 'A gains only ' + M(k) + ' a mile.'], [gap + ' miles', 'Divide by ' + k + '.'], ['Never', 'The rates differ, so the lines cross.']],
      h: 'Set the fares equal.', sol: [a + ' + ' + r2 + 'm = ' + (a + gap) + ' + ' + rt + 'm.', k + 'm = ' + gap + '.', 'm = ' + m + '.'] };
  });
  T('b22-t5', ['two-taxis'], '3.2', 1, function (r) {
    var a = r.p([3, 4, 5]), rt = r.p([2, 2.5, 3]), m = r.i(2, 15);
    return { v: { a: a, rt: rt, m: m }, q: 'Taxi A charges ' + M(a) + ' plus ' + M(rt) + ' a mile. What is the fare for ' + m + ' miles?', ov: txC(a, rt),
      a: M(a + rt * m), why: a + ' + ' + rt + '(' + m + ') = ' + M(a + rt * m) + '.',
      w: [[M((a + rt) * m), 'The fee is charged once.'], [M(rt * m), 'Add the ' + M(a) + ' fee.'], [M(a + rt + m), 'Multiply ' + rt + ' × ' + m + '.']],
      h: 'Fee + rate × miles.', sol: [rt + ' × ' + m + ' = ' + rnd(rt * m, 2) + '.', '+ ' + a + ' = ' + M(a + rt * m) + '.'] };
  });
  T('b22-t6', ['two-taxis'], '2.2', 1, function (r) {
    var a = r.p([3, 4, 5]), rt = r.p([2, 2.5, 3]), B = r.p([20, 25, 30, 40]), n = Math.floor((B - a) / rt + 1e-9); if (Math.abs((B - a) / rt - Math.round((B - a) / rt)) < 1e-9) return null;
    return { v: { a: a, rt: rt, B: B }, q: 'Taxi A charges ' + M(a) + ' plus ' + M(rt) + ' a mile. You have ' + M(B) + '. What is the most whole miles you can ride?', ov: txC(a, rt),
      a: n + ' miles', why: a + ' + ' + rt + 'm ≤ ' + B + ' → m ≤ ' + rnd((B - a) / rt, 2) + '. Round down: ' + n + '.',
      w: [[(n + 1) + ' miles', 'That costs ' + M(a + rt * (n + 1)) + '.'], [Math.floor(B / rt) + ' miles', 'Pay the ' + M(a) + ' fee first.'], [rnd((B - a) / rt, 2) + ' miles', 'Whole miles only.']],
      h: 'Fee + rate × m ≤ budget.', sol: [rt + 'm ≤ ' + (B - a) + '.', 'm ≤ ' + rnd((B - a) / rt, 2) + '.', 'Round down: ' + n + '.'] };
  });

  /* ================= BANK 12 (batch 23): two jobs, field-trip vans, chips & smoothies, punch; all 5 batch-23 pictures held (printed words), so these use earlier pictures ================= */
  function jobT(id, scene, J1, J2, lsn) {
    function rates(r) { var a = r.p([10, 12, 15]), b = r.p([14, 18, 20, 25]); return a === b ? null : [a, b]; }
    function cd(a, b, more) { var o = [J1 + ' ' + M(a) + '/hr', J2 + ' ' + M(b) + '/hr']; return { card: more ? o.concat(more) : o }; }
    T(id + '1', [scene], lsn, 2, function (r) {
      var R = rates(r); if (!R) return null; var a = R[0], b = R[1], x = r.i(2, 9), y = r.i(2, 9); if (x === y) return null; var H = x + y, E = a * x + b * y;
      return { v: { a: a, b: b, H: H, E: E }, q: 'A teen works ' + H + ' hours in all: ' + J1.toLowerCase() + ' at ' + M(a) + '/hour and ' + J2.toLowerCase() + ' at ' + M(b) + '/hour. They earn ' + M(E) + '. How many hours at each job?', ov: cd(a, b, [H + ' hr, ' + M(E)]),
        a: x + ' hr ' + J1.toLowerCase() + ', ' + y + ' hr ' + J2.toLowerCase(), why: 'x + y = ' + H + ', ' + a + 'x + ' + b + 'y = ' + E + '. Substitute y = ' + H + ' − x: ' + (a - b) + 'x = ' + (E - b * H) + ' → x = ' + x + '.',
        w: [[y + ' hr ' + J1.toLowerCase() + ', ' + x + ' hr ' + J2.toLowerCase(), 'Check: ' + a + '(' + y + ') + ' + b + '(' + x + ') = ' + (a * y + b * x) + '.'], [(x + 1) + ' hr ' + J1.toLowerCase() + ', ' + (y - 1) + ' hr ' + J2.toLowerCase(), 'That earns ' + M(a * (x + 1) + b * (y - 1)) + '.'], [rnd(H / 2, 1) + ' hr ' + J1.toLowerCase() + ', ' + rnd(H / 2, 1) + ' hr ' + J2.toLowerCase(), 'The pay tells you it is not an even split.']],
        h: 'Hours equation + pay equation.', sol: ['y = ' + H + ' − x.', a + 'x + ' + b + '(' + H + ' − x) = ' + E + '.', 'x = ' + x + ', y = ' + y + '.'] };
    });
    T(id + '2', [scene], '1.1', 1, function (r) {
      var R = rates(r); if (!R) return null; var a = R[0], b = R[1], x = r.i(2, 9), y = r.i(2, 9); if (x === y) return null;
      return { v: { a: a, b: b, x: x, y: y }, q: 'A teen works ' + x + ' hours ' + J1.toLowerCase() + ' at ' + M(a) + '/hour and ' + y + ' hours ' + J2.toLowerCase() + ' at ' + M(b) + '/hour. What is the total pay (before taxes)?', ov: cd(a, b),
        a: M(a * x + b * y), why: a + '(' + x + ') + ' + b + '(' + y + ') = ' + M(a * x) + ' + ' + M(b * y) + ' = ' + M(a * x + b * y) + '.',
        w: [[M(a * y + b * x), 'Each job\'s rate goes with its own hours.'], [M((a + b) * (x + y)), 'Multiply each rate by its own hours.'], [M(a * x + b), 'There are ' + y + ' hours at ' + M(b) + '.']],
        h: 'Rate × hours for each job.', sol: [M(a * x) + ' + ' + M(b * y) + ' = ' + M(a * x + b * y) + '.'] };
    });
    T(id + '3', [scene], '5.6', 1, function (r) {
      var R = rates(r); if (!R) return null; var a = R[0], b = R[1], H = r.p([10, 12, 15]), G = r.p([150, 180, 200]);
      return { v: { a: a, b: b, H: H, G: G }, q: 'A teen can work at most ' + H + ' hours (u hours ' + J1.toLowerCase() + ' at ' + M(a) + ', v hours ' + J2.toLowerCase() + ' at ' + M(b) + ') and wants at least ' + M(G) + '. Which system fits?', ov: cd(a, b, ['≤ ' + H + ' hr, ≥ ' + M(G)]),
        a: 'u + v ≤ ' + H + ' and ' + a + 'u + ' + b + 'v ≥ ' + G, why: '"At most" hours → ≤. "At least" pay → ≥.',
        w: [['u + v ≥ ' + H + ' and ' + a + 'u + ' + b + 'v ≤ ' + G, 'The signs are flipped.'], ['u + v ≤ ' + G + ' and ' + a + 'u + ' + b + 'v ≥ ' + H, 'Hours go with ' + H + '; pay goes with ' + G + '.'], ['u + v ≤ ' + H + ' and ' + b + 'u + ' + a + 'v ≥ ' + G, 'u is ' + J1.toLowerCase() + ' at ' + M(a) + '.']],
        h: 'At most → ≤; at least → ≥.', sol: ['Hours: u + v ≤ ' + H + '.', 'Pay: ' + a + 'u + ' + b + 'v ≥ ' + G + '.'] };
    });
    T(id + '4', [scene], '5.6', 2, function (r) {
      var R = rates(r); if (!R) return null; var a = R[0], b = R[1], H = r.p([10, 12, 15]), G = r.p([150, 180, 200]), u = r.i(2, 10), v = r.i(2, 10), hr = u + v <= H, pay = a * u + b * v >= G;
      var A = hr && pay ? 'Yes: both goals are met' : !hr && !pay ? 'No: too many hours and too little pay' : !hr ? 'No: too many hours' : 'No: not enough pay';
      return { v: { a: a, b: b, H: H, G: G, u: u, v: v }, q: J1 + ' pays ' + M(a) + '/hour and ' + J2.toLowerCase() + ' ' + M(b) + '/hour. A teen can work at most ' + H + ' hours and wants at least ' + M(G) + '. Does ' + u + ' hours ' + J1.toLowerCase() + ' and ' + v + ' hours ' + J2.toLowerCase() + ' work?', ov: cd(a, b, ['≤ ' + H + ' hr, ≥ ' + M(G)]),
        a: A, why: 'Hours: ' + (u + v) + (hr ? ' ≤ ' : ' > ') + H + '. Pay: ' + M(a * u + b * v) + (pay ? ' ≥ ' : ' < ') + M(G) + '.',
        w: ['Yes: both goals are met', 'No: too many hours', 'No: not enough pay', 'No: too many hours and too little pay'].filter(function (s) { return s !== A; }).map(function (s) { return [s, 'Check both: ' + (u + v) + ' hours and ' + M(a * u + b * v) + '.']; }),
        h: 'Test both inequalities.', sol: [u + ' + ' + v + ' = ' + (u + v) + ' hours.', a + '(' + u + ') + ' + b + '(' + v + ') = ' + M(a * u + b * v) + '.', A + '.'] };
    });
    T(id + '5', [scene], '5.6', 2, function (r) {
      var R = rates(r); if (!R) return null; var a = R[0], b = R[1], H = r.p([10, 12, 15]), m = r.p([2, 3]), hi = Math.max(a, b), lo = Math.min(a, b), P = hi * (H - m) + lo * m;
      return { v: { a: a, b: b, H: H, m: m }, q: 'A teen has ' + H + ' hours for ' + J1.toLowerCase() + ' (' + M(a) + '/hour) and ' + J2.toLowerCase() + ' (' + M(b) + '/hour), with at least ' + m + ' hours at each. What is the most they can earn?', ov: cd(a, b, [H + ' hr, ≥ ' + m + ' hr each']),
        a: M(P), why: 'Give the minimum ' + m + ' hours to the ' + M(lo) + ' job and the other ' + (H - m) + ' to the ' + M(hi) + ' job: ' + M(P) + '.',
        w: [[M(hi * H), 'Each job needs at least ' + m + ' hours.'], [M(lo * (H - m) + hi * m), 'Put the extra hours on the better-paying job.'], [M((a + b) / 2 * H), 'An even split earns less.']],
        h: 'Most hours on the better-paying job.', sol: [M(hi) + ' × ' + (H - m) + ' = ' + M(hi * (H - m)) + '.', M(lo) + ' × ' + m + ' = ' + M(lo * m) + '.', 'Total ' + M(P) + '.'] };
    });
    T(id + '6', [scene], '1.1', 1, function (r) {
      var R = rates(r); if (!R) return null; var a = R[0], b = R[1], h = r.i(3, 10), d = Math.abs(a - b);
      return { v: { a: a, b: b, h: h }, q: J1 + ' pays ' + M(a) + '/hour and ' + J2.toLowerCase() + ' pays ' + M(b) + '/hour. For ' + h + ' hours of each, how much more does the better job earn?', ov: cd(a, b),
        a: M(d * h), why: '(' + Math.max(a, b) + ' − ' + Math.min(a, b) + ') × ' + h + ' = ' + M(d * h) + '.',
        w: [[M(d), 'That is for 1 hour.'], [M((a + b) * h), 'Subtract the rates.'], [M(Math.max(a, b) * h), 'That is the better job\'s whole pay.']],
        h: 'Difference per hour × hours.', sol: [M(d) + ' more per hour.', '× ' + h + ' = ' + M(d * h) + '.'] };
    });
  }
  jobT('b23-d', 'dog-walker', 'Babysitting', 'Dog walking', '5.5');
  jobT('b23-g', 'lawn-mowing', 'Mowing', 'Tutoring', '5.5');
  T('b23-v1', ['school-vans'], '5.2', 1, function (r) {
    var k = r.p([4, 5, 6, 7]), a = r.i(3, 8), N = (k + 1) * a;
    return { v: { k: k, N: N }, q: 'A field trip has ' + N + ' riders (not counting drivers). There are ' + k + ' times as many students as adult chaperones. How many of each?', ov: { card: [N + ' riders', k + ' students per adult'] },
      a: k * a + ' students, ' + a + ' adults', why: 's = ' + k + 'a, s + a = ' + N + ' → ' + (k + 1) + 'a = ' + N + ' → a = ' + a + '.',
      w: [[a + ' students, ' + k * a + ' adults', 'There are more students.'], [rnd(N / k, 2) + ' students, ' + rnd(N - N / k, 2) + ' adults', 'Substitute s = ' + k + 'a.'], [(N - k) + ' students, ' + k + ' adults', k + ' is the ratio, not the adults.']],
      h: 'Substitute s = ' + k + 'a.', sol: [k + 'a + a = ' + N + '.', 'a = ' + a + '.', 's = ' + k * a + '.'] };
  });
  T('b23-v2', ['school-vans'], '3.2', 1, function (r) {
    var F = r.p([150, 200, 250, 325]), s = r.p([4, 5, 6, 8]), n = r.i(20, 45);
    return { v: { F: F, s: s, n: n }, q: 'Transportation costs ' + M(F) + ' plus ' + M(s) + ' per student. What does it cost for ' + n + ' students?', ov: { card: [M(F) + ' + ' + M(s) + ' per student'] },
      a: M(F + s * n), why: F + ' + ' + s + '(' + n + ') = ' + M(F + s * n) + '.',
      w: [[M((F + s) * n), 'The ' + M(F) + ' is paid once.'], [M(s * n), 'Add the ' + M(F) + '.'], [M(F + s + n), 'Multiply ' + s + ' × ' + n + '.']],
      h: 'Fixed + rate × students.', sol: [s + ' × ' + n + ' = ' + s * n + '.', '+ ' + F + ' = ' + M(F + s * n) + '.'] };
  });
  T('b23-v3', ['school-vans'], '2.2', 1, function (r) {
    var F = r.p([150, 200, 250, 325]), s = r.p([4, 5, 6, 8]), n = r.i(20, 45), C = F + s * n;
    return { v: { F: F, s: s, C: C }, q: 'Transportation costs ' + M(F) + ' plus ' + M(s) + ' per student. The bill is ' + M(C) + '. How many students went?', ov: { card: [M(F) + ' + ' + M(s) + ' per student', 'Bill ' + M(C)] },
      a: n + ' students', why: F + ' + ' + s + 'n = ' + C + ' → ' + s + 'n = ' + (C - F) + ' → n = ' + n + '.',
      w: [[rnd(C / s, 2) + ' students', 'Subtract the ' + M(F) + ' first.'], [(C - F) + ' students', 'Then divide by ' + s + '.'], [rnd((C + F) / s, 2) + ' students', 'Subtract ' + F + '; do not add.']],
      h: 'Undo + then ×.', sol: [s + 'n = ' + C + ' − ' + F + ' = ' + (C - F) + '.', 'n = ' + n + '.'] };
  });
  T('b23-v4', ['school-vans'], '2.2', 1, function (r) {
    var c = r.p([12, 14, 15]), N = r.i(40, 100), v = Math.ceil(N / c); if (N % c === 0) return null;
    return { v: { c: c, N: N }, q: 'A bigger trip has ' + N + ' riders. Each van has ' + c + ' passenger seats. What is the fewest vans needed?', ov: { card: [N + ' riders', c + ' seats per van'] },
      a: v + ' vans', why: N + ' ÷ ' + c + ' ≈ ' + rnd(N / c, 2) + '. Round up: ' + v + '.',
      w: [[(v - 1) + ' vans', 'That leaves ' + (N - c * (v - 1)) + ' riders behind.'], [rnd(N / c, 2) + ' vans', 'Whole vans only.'], [(N - c) + ' vans', 'Divide.']],
      h: 'Divide and round UP.', sol: [N + ' ÷ ' + c + ' ≈ ' + rnd(N / c, 2) + '.', 'Round up: ' + v + '.'] };
  });
  T('b23-v5', ['school-vans'], '2.2', 1, function (r) {
    var F = r.p([150, 200, 250, 325]), s = r.p([4, 6, 8]), B = r.p([500, 600, 750]), n = Math.floor((B - F) / s); if ((B - F) % s === 0) return null;
    return { v: { F: F, s: s, B: B }, q: 'Transportation costs ' + M(F) + ' plus ' + M(s) + ' per student. The budget is ' + M(B) + '. What is the most students that can go?', ov: { card: [M(F) + ' + ' + M(s) + ' per student', 'Budget ' + M(B)] },
      a: n + ' students', why: F + ' + ' + s + 'n ≤ ' + B + ' → n ≤ ' + rnd((B - F) / s, 2) + '. Round down: ' + n + '.',
      w: [[(n + 1) + ' students', 'That costs ' + M(F + s * (n + 1)) + '.'], [Math.floor(B / s) + ' students', 'Pay the ' + M(F) + ' first.'], [rnd((B - F) / s, 2) + ' students', 'Whole students only.']],
      h: 'Fixed + rate × n ≤ budget.', sol: [s + 'n ≤ ' + (B - F) + '.', 'n ≤ ' + rnd((B - F) / s, 2) + '.', 'Round down: ' + n + '.'] };
  });
  T('b23-v6', ['school-vans'], '2.2', 2, function (r) {
    var F = r.p([100, 150, 200]), s = r.p([2, 3, 5]), c = r.p([12, 14, 15]), n = r.i(30, 80), v = Math.ceil(n / c); if (n % c === 0) return null;
    return { v: { F: F, s: s, c: c, n: n }, q: 'Each van holds ' + c + ' students and costs ' + M(F) + ', plus ' + M(s) + ' per student. What is the cheapest cost for ' + n + ' students?', ov: { card: [M(F) + ' per van + ' + M(s) + ' per student', c + ' students per van'] },
      a: M(F * v + s * n), why: 'Vans: ' + n + ' ÷ ' + c + ' → ' + v + '. ' + F + '(' + v + ') + ' + s + '(' + n + ') = ' + M(F * v + s * n) + '.',
      w: [[M(F * (v - 1) + s * n), (v - 1) + ' vans are not enough.'], [M(F + s * n), 'You need ' + v + ' vans.'], [M(F * v), 'Add ' + M(s) + ' per student.']],
      h: 'Find the vans first.', sol: ['Vans: ' + v + '.', F + ' × ' + v + ' = ' + F * v + '.', '+ ' + s * n + ' = ' + M(F * v + s * n) + '.'] };
  });
  function snP(r) { return [r.p([100, 150, 200]), r.p([350, 400, 500])]; }
  function snC(p, q, more) { var o = ['Chips ' + M(p / 100), 'Smoothie ' + M(q / 100)]; return { card: more ? o.concat(more) : o }; }
  T('b23-s1', ['smoothie-shop-job'], '5.6', 1, function (r) {
    var P = snP(r), p = P[0], q = P[1], B = r.p([20, 25, 30]);
    return { v: { p: p, q: q, B: B }, q: 'Chips are ' + M(p / 100) + ' and smoothies ' + M(q / 100) + '. Which inequality shows buying x chips and y smoothies with at most ' + M(B) + '?', ov: snC(p, q, ['At most ' + M(B)]),
      a: (p / 100) + 'x + ' + (q / 100) + 'y ≤ ' + B, why: 'Cost of chips + cost of smoothies must be at most ' + B + '.',
      w: [[(p / 100) + 'x + ' + (q / 100) + 'y ≥ ' + B, '"At most" means ≤.'], [(q / 100) + 'x + ' + (p / 100) + 'y ≤ ' + B, 'x is chips at ' + M(p / 100) + '.'], ['x + y ≤ ' + B, 'This counts items, not dollars.']],
      h: 'Price × count, at most → ≤.', sol: [(p / 100) + 'x + ' + (q / 100) + 'y ≤ ' + B + '.'] };
  });
  T('b23-s2', ['smoothie-shop-job'], '1.1', 1, function (r) {
    var P = snP(r), p = P[0], q = P[1], B = r.p([12, 20, 24, 30]), c = Math.floor(100 * B / p), s = Math.floor(100 * B / q); if (c === s) return null;
    return { v: { p: p, q: q, B: B }, q: 'With ' + M(B) + ', how many chips could you buy if you bought only chips (' + M(p / 100) + ' each)? Only smoothies (' + M(q / 100) + ')?', ov: snC(p, q, ['Budget ' + M(B)]),
      a: c + ' chips or ' + s + ' smoothies', why: B + ' ÷ ' + p / 100 + ' → ' + c + '. ' + B + ' ÷ ' + q / 100 + ' → ' + s + '.',
      w: [[s + ' chips or ' + c + ' smoothies', 'Chips are cheaper, so you get more of them.'], [Math.ceil(100 * B / p) + ' chips or ' + Math.ceil(100 * B / q) + ' smoothies', 'Round down: you cannot go over budget.'], [(c + s) + ' chips or ' + (c + s) + ' smoothies', 'Each price gives its own count.']],
      h: 'Budget ÷ price, round down.', sol: ['Chips: ' + c + '.', 'Smoothies: ' + s + '.'] };
  });
  T('b23-s3', ['smoothie-shop-job'], '5.5', 2, function (r) {
    var P = snP(r), p = P[0], q = P[1], x = r.i(2, 8), y = r.i(1, 6), N = x + y, C = p * x + q * y; if (x === y) return null;
    return { v: { p: p, q: q, N: N, C: C }, q: 'A group buys ' + N + ' items (chips at ' + M(p / 100) + ', smoothies at ' + M(q / 100) + ') for ' + M(C / 100) + '. How many of each?', ov: snC(p, q, [N + ' items, ' + M(C / 100)]),
      a: x + ' chips, ' + y + ' smoothies', why: 'x + y = ' + N + ', ' + p / 100 + 'x + ' + q / 100 + 'y = ' + C / 100 + '. Substitute y = ' + N + ' − x → x = ' + x + '.',
      w: [[y + ' chips, ' + x + ' smoothies', 'Check the money.'], [(x + 1) + ' chips, ' + (y - 1) + ' smoothies', 'That costs ' + M((p * (x + 1) + q * (y - 1)) / 100) + '.'], [rnd(N / 2, 1) + ' chips, ' + rnd(N / 2, 1) + ' smoothies', 'Use the total cost.']],
      h: 'Count equation + money equation.', sol: ['y = ' + N + ' − x.', (p / 100) + 'x + ' + (q / 100) + '(' + N + ' − x) = ' + C / 100 + '.', 'x = ' + x + ', y = ' + y + '.'] };
  });
  T('b23-s4', ['smoothie-shop-job'], '5.6', 1, function (r) {
    var P = snP(r), p = P[0], q = P[1], B = r.p([15, 20, 25]), x = r.i(2, 8), y = r.i(1, 5), c = p * x + q * y, ok = c <= 100 * B;
    return { v: { p: p, q: q, B: B, x: x, y: y }, q: 'You have ' + M(B) + '. Can you buy ' + x + ' chips (' + M(p / 100) + ') and ' + y + ' smoothies (' + M(q / 100) + ')?', ov: snC(p, q, ['Budget ' + M(B)]),
      a: ok ? 'Yes: it costs ' + M(c / 100) : 'No: it costs ' + M(c / 100),
      why: p / 100 + '(' + x + ') + ' + q / 100 + '(' + y + ') = ' + M(c / 100) + (ok ? ' ≤ ' : ' > ') + M(B) + '.',
      w: [[ok ? 'No: it costs ' + M(c / 100) : 'Yes: it costs ' + M(c / 100), 'Compare ' + M(c / 100) + ' with ' + M(B) + '.'], [(ok ? 'No' : 'Yes') + ': it costs ' + M((p * y + q * x) / 100), 'Each price goes with its own item.'], [(ok ? 'Yes' : 'No') + ': it costs ' + M((p + q) * (x + y) / 100), 'Price × its own count.']],
      h: 'Find the cost, compare with the budget.', sol: ['Cost: ' + M(c / 100) + '.', ok ? 'Within budget.' : 'Over budget.'] };
  });
  T('b23-s5', ['smoothie-shop-job'], '2.2', 1, function (r) {
    var P = snP(r), p = P[0], q = P[1], B = r.p([15, 20, 25]), y = r.i(1, 3), L = 100 * B - q * y, n = Math.floor(L / p); if (L % p === 0 || n < 1) return null;
    return { v: { p: p, q: q, B: B, y: y }, q: 'You have ' + M(B) + ' and must buy ' + y + ' smoothie' + (y > 1 ? 's' : '') + ' at ' + M(q / 100) + '. How many ' + M(p / 100) + ' chips can you also buy?', ov: snC(p, q, ['Budget ' + M(B)]),
      a: n + ' chips', why: 'Left: ' + M(L / 100) + '. ÷ ' + p / 100 + ' ≈ ' + rnd(L / p, 2) + ' → ' + n + '.',
      w: [[(n + 1) + ' chips', 'That goes over budget.'], [Math.floor(100 * B / p) + ' chips', 'Pay for the smoothies first.'], [rnd(L / p, 2) + ' chips', 'Whole bags only.']],
      h: 'Smoothies first, then divide.', sol: [M(B) + ' − ' + M(q * y / 100) + ' = ' + M(L / 100) + '.', 'Round down: ' + n + '.'] };
  });
  T('b23-s6', ['smoothie-shop-job'], '5.6', 1, function (r) {
    var P = snP(r), p = P[0], q = P[1], N = r.p([8, 10, 12]), B = r.p([25, 30, 40]);
    return { v: { p: p, q: q, N: N, B: B }, q: 'A group wants at least ' + N + ' snacks and has ' + M(B) + '. Chips are ' + M(p / 100) + ' and smoothies ' + M(q / 100) + '. Which system fits (x chips, y smoothies)?', ov: snC(p, q, ['≥ ' + N + ' snacks', '≤ ' + M(B)]),
      a: 'x + y ≥ ' + N + ' and ' + p / 100 + 'x + ' + q / 100 + 'y ≤ ' + B, why: 'At least ' + N + ' items (≥); at most ' + M(B) + ' (≤).',
      w: [['x + y ≤ ' + N + ' and ' + p / 100 + 'x + ' + q / 100 + 'y ≥ ' + B, 'The signs are flipped.'], ['x + y ≥ ' + B + ' and ' + p / 100 + 'x + ' + q / 100 + 'y ≤ ' + N, 'Items go with ' + N + '; dollars with ' + B + '.'], ['x + y ≥ ' + N + ' and ' + q / 100 + 'x + ' + p / 100 + 'y ≤ ' + B, 'x is chips at ' + M(p / 100) + '.']],
      h: 'Count inequality + money inequality.', sol: ['x + y ≥ ' + N + '.', (p / 100) + 'x + ' + (q / 100) + 'y ≤ ' + B + '.'] };
  });
  T('b23-u1', ['party-snacks'], '5.5', 2, function (r) {
    var c = r.p([20, 30, 40]), d = r.p([60, 80, 100]), T0 = r.p([4, 6, 8]), x = r.i(1, T0 - 1), y = T0 - x, Pn = c * x + d * y; if (Pn % T0 || x === y) return null; var P = Pn / T0;
    return { v: { c: c, d: d, T0: T0, P: P }, q: 'Make ' + T0 + ' quarts of punch from a ' + c + '% juice drink and a ' + d + '% juice drink. The punch should be ' + P + '% juice. How many quarts of each?', ov: { card: [c + '% + ' + d + '% → ' + P + '%', T0 + ' quarts'] }, note: 'Made-up juice percents.',
      a: x + ' qt of ' + c + '%, ' + y + ' qt of ' + d + '%', why: 'x + y = ' + T0 + ', ' + c + 'x + ' + d + 'y = ' + P + '(' + T0 + ') = ' + Pn + '. Substitute → x = ' + x + '.',
      w: [[y + ' qt of ' + c + '%, ' + x + ' qt of ' + d + '%', 'Check: ' + c + '(' + y + ') + ' + d + '(' + x + ') = ' + (c * y + d * x) + ', not ' + Pn + '.'], [rnd(T0 / 2, 1) + ' qt of each', 'An even mix makes ' + (c + d) / 2 + '%.'], [(x + 1) + ' qt of ' + c + '%, ' + (y - 1) + ' qt of ' + d + '%', 'That makes ' + rnd((c * (x + 1) + d * (y - 1)) / T0, 1) + '%.']],
      h: 'Juice equation: ' + c + 'x + ' + d + 'y = ' + P + ' × ' + T0 + '.', sol: ['y = ' + T0 + ' − x.', c + 'x + ' + d + '(' + T0 + ' − x) = ' + Pn + '.', 'x = ' + x + ', y = ' + y + '.'] };
  });
  T('b23-u2', ['party-snacks'], '1.1', 2, function (r) {
    var c = r.p([20, 25, 30]), d = r.p([60, 75, 100]), x = r.i(1, 4), y = r.i(1, 4); if (x === y) return null; var P = rnd((c * x + d * y) / (x + y), 1);
    return { v: { c: c, d: d, x: x, y: y }, q: 'Mix ' + x + ' qt of a ' + c + '% juice drink with ' + y + ' qt of a ' + d + '% juice drink. What percent of the mix is juice (nearest tenth)?', ov: { card: [x + ' qt at ' + c + '%', y + ' qt at ' + d + '%'] }, note: 'Made-up juice percents.',
      a: P + '%', why: 'Juice: ' + c / 100 + '(' + x + ') + ' + d / 100 + '(' + y + ') = ' + rnd((c * x + d * y) / 100, 2) + ' qt of ' + (x + y) + ' qt → ' + P + '%.',
      w: [[rnd((c + d) / 2, 1) + '%', 'Weight by the quarts; the amounts differ.'], [rnd((c * y + d * x) / (x + y), 1) + '%', 'Each percent goes with its own quarts.'], [(c + d) + '%', 'Percents do not add.']],
      h: 'Total juice ÷ total mix.', sol: ['Juice: ' + rnd((c * x + d * y) / 100, 2) + ' qt.', '÷ ' + (x + y) + ' = ' + P + '%.'] };
  });
  T('b23-u3', ['party-snacks'], '1.1', 1, function (r) {
    var x = r.i(1, 4), y = r.i(1, 5), k = r.p([2, 3, 4]); if (x === y) return null;
    return { v: { x: x, y: y, k: k }, q: 'A punch uses cranberry and pineapple drinks in the ratio ' + x + ':' + y + '. Each part is ' + k + ' cups. How many cups of each?', ov: { card: ['Ratio ' + x + ':' + y, k + ' cups per part'] },
      a: k * x + ' cups cranberry, ' + k * y + ' cups pineapple', why: k + ' × ' + x + ' = ' + k * x + '; ' + k + ' × ' + y + ' = ' + k * y + '.',
      w: [[k * y + ' cups cranberry, ' + k * x + ' cups pineapple', 'Cranberry is the first number.'], [(k + x) + ' cups cranberry, ' + (k + y) + ' cups pineapple', 'Multiply by ' + k + '.'], [x + ' cups cranberry, ' + y + ' cups pineapple', 'Each part is ' + k + ' cups.']],
      h: 'Parts × cups per part.', sol: [x + ' × ' + k + ' = ' + k * x + '.', y + ' × ' + k + ' = ' + k * y + '.'] };
  });
  T('b23-u4', ['party-snacks'], '1.1', 1, function (r) {
    var a = r.p([3, 4, 5]), b = r.p([2, 3, 6]), x = r.i(2, 6), y = r.i(2, 6); if (a === b || x === y) return null;
    return { v: { a: a, b: b, x: x, y: y }, q: 'Cranberry bottles are ' + M(a) + ' and pineapple bottles ' + M(b) + '. What do ' + x + ' cranberry and ' + y + ' pineapple bottles cost?', ov: { card: ['Cranberry ' + M(a), 'Pineapple ' + M(b)] },
      a: M(a * x + b * y), why: a + '(' + x + ') + ' + b + '(' + y + ') = ' + M(a * x + b * y) + '.',
      w: [[M(a * y + b * x), 'Each price goes with its own bottles.'], [M((a + b) * (x + y)), 'Price × its own count.'], [M(a * x + b), 'There are ' + y + ' pineapple bottles.']],
      h: 'Price × count for each.', sol: [M(a * x) + ' + ' + M(b * y) + ' = ' + M(a * x + b * y) + '.'] };
  });
  T('b23-u5', ['party-snacks'], '5.5', 2, function (r) {
    var a = r.p([3, 4, 5]), b = r.p([2, 6]), x = r.i(2, 8), y = r.i(2, 8), N = x + y, B = a * x + b * y; if (a === b || x === y) return null;
    return { v: { a: a, b: b, N: N, B: B }, q: 'A planner buys ' + N + ' bottles (cranberry ' + M(a) + ', pineapple ' + M(b) + ') for ' + M(B) + '. How many of each?', ov: { card: ['Cranberry ' + M(a), 'Pineapple ' + M(b), N + ' bottles, ' + M(B)] },
      a: x + ' cranberry, ' + y + ' pineapple', why: 'c + p = ' + N + ', ' + a + 'c + ' + b + 'p = ' + B + '. Substitute p = ' + N + ' − c → c = ' + x + '.',
      w: [[y + ' cranberry, ' + x + ' pineapple', 'Check the money.'], [(x + 1) + ' cranberry, ' + (y - 1) + ' pineapple', 'That costs ' + M(a * (x + 1) + b * (y - 1)) + '.'], [rnd(N / 2, 1) + ' cranberry, ' + rnd(N / 2, 1) + ' pineapple', 'Use the total cost.']],
      h: 'Count + money equations.', sol: ['p = ' + N + ' − c.', a + 'c + ' + b + '(' + N + ' − c) = ' + B + '.', 'c = ' + x + ', p = ' + y + '.'] };
  });
  T('b23-u6', ['party-snacks'], '2.2', 1, function (r) {
    var T0 = r.p([3, 4, 5]), Q = r.i(10, 30), n = Math.ceil(Q / T0); if (Q % T0 === 0) return null;
    return { v: { T0: T0, Q: Q }, q: 'One batch of punch makes ' + T0 + ' quarts. How many batches are needed for at least ' + Q + ' quarts?', ov: { card: [T0 + ' qt per batch', 'Need ' + Q + ' qt'] },
      a: n + ' batches', why: Q + ' ÷ ' + T0 + ' ≈ ' + rnd(Q / T0, 2) + '. Round up: ' + n + '.',
      w: [[(n - 1) + ' batches', 'That makes only ' + T0 * (n - 1) + ' quarts.'], [rnd(Q / T0, 2) + ' batches', 'Whole batches only.'], [Q * T0 + ' batches', 'Divide.']],
      h: 'Divide, round UP.', sol: [Q + ' ÷ ' + T0 + ' ≈ ' + rnd(Q / T0, 2) + '.', n + ' batches.'] };
  });

  /* ================= BANK 13 (batch 24): storage cube, chip, sun & Earth, blood cells (exponents, scientific notation) ================= */
  function sup(n) { return String(n).replace('-', '−').split('').map(function (ch) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(ch)] || (ch === '−' ? '⁻' : ch); }).join(''); }
  function sci(m, e) { while (m >= 10) { m /= 10; e++; } while (m < 1) { m *= 10; e--; } return rnd(m, 4) + ' × 10' + sup(e); }
  function pw(b, e) { return b + sup(e); }
  function dec(m, e) { var neg = e < 0, k = Math.abs(e), s = String(m), dp = s.indexOf('.'), dg = s.replace('.', ''), ip = dp < 0 ? s.length : dp;
    var pos = neg ? ip - k : ip + k, out; if (pos <= 0) out = '0.' + new Array(1 - pos).join('0') + dg; else if (pos >= dg.length) out = dg + new Array(pos - dg.length + 1).join('0'); else out = dg.slice(0, pos) + '.' + dg.slice(pos);
    out = out.replace(/^0+(\d)/, '$1'); if (out.indexOf('.') < 0 && out.length > 3) out = (+out).toLocaleString('en-US'); return out; }
  function cubeOv(t) { return { h: t, w: t, d: t }; }
  T('b24-k1', ['storage-cube'], '6.1', 1, function (r) {
    var k = r.i(2, 5), e = pw(2, k);
    return { v: { k: k }, q: 'A cube has edges of ' + e + ' inches. Write its volume as a single power of 2.', ov: cubeOv(e + ' in'),
      a: pw(2, 3 * k) + ' in³', why: '(' + e + ')³ = 2' + sup(k + '·3') + ' = ' + pw(2, 3 * k) + '. Power of a power: multiply exponents.',
      w: [[pw(2, k + 3) + ' in³', 'Power of a power: multiply, do not add.'], [pw(6, k) + ' in³', 'Cube the edge: (' + e + ')³.'], [pw(2, k * k * k) + ' in³', 'Multiply the exponent by 3; do not cube it.']],
      h: 'V = s³.', sol: ['V = (' + e + ')³.', 'Multiply exponents: ' + k + ' × 3 = ' + 3 * k + '.', pw(2, 3 * k) + ' in³.'] };
  });
  T('b24-k2', ['storage-cube'], '6.1', 1, function (r) {
    var s = r.i(6, 15);
    return { v: { s: s }, q: 'A cube storage bin has edges of ' + s + ' inches. What is its volume?', ov: cubeOv(s + ' in'), note: 'A model; real bins are not perfect cubes.',
      a: (s * s * s).toLocaleString('en-US') + ' in³', why: s + '³ = ' + s + ' × ' + s + ' × ' + s + ' = ' + s * s * s + '.',
      w: [[3 * s + ' in³', 's³ means s × s × s, not 3 × s.'], [s * s + ' in³', 'That is one face (area).'], [(6 * s * s).toLocaleString('en-US') + ' in³', 'That is the surface area.']],
      h: 'V = s³.', sol: [s + ' × ' + s + ' = ' + s * s + '.', '× ' + s + ' = ' + s * s * s + ' in³.'] };
  });
  T('b24-k3', ['storage-cube'], '6.1', 1, function (r) {
    var k = r.i(2, 5);
    return { v: { k: k }, q: 'Every edge of a cube is multiplied by ' + k + '. By what factor does the volume grow?', ov: { h: '× ' + k, w: '× ' + k, d: '× ' + k },
      a: '× ' + k * k * k, why: '(' + k + 's)³ = ' + k + '³s³ = ' + k * k * k + 's³.',
      w: [['× ' + k, 'Each of the 3 dimensions grows by ' + k + '.'], ['× ' + 3 * k, k + '³ means ' + k + ' × ' + k + ' × ' + k + '.'], ['× ' + k * k, 'That is the factor for area.']],
      h: '(ks)³ = k³s³.', sol: ['(' + k + 's)³ = ' + k + '³ · s³.', k + '³ = ' + k * k * k + '.'] };
  });
  T('b24-k4', ['storage-cube'], '6.1', 1, function (r) {
    var a = r.i(3, 8), b = r.i(9, 12);
    return { v: { a: a, b: b }, q: 'A warehouse has ' + pw(2, a) + ' bins, each holding ' + pw(2, b) + ' cubic inches. Write the total volume as a power of 2.', ov: { h: 's', w: 's', d: 's', card: [pw(2, a) + ' bins', pw(2, b) + ' in³ each'] },
      a: pw(2, a + b) + ' in³', why: pw(2, a) + ' · ' + pw(2, b) + ' = 2' + sup(a + '+' + b) + ' = ' + pw(2, a + b) + '. Same base: add exponents.',
      w: [[pw(2, a * b) + ' in³', 'Multiplying powers: add the exponents.'], [pw(4, a + b) + ' in³', 'The base stays 2.'], [pw(2, b - a) + ' in³', 'Multiply, so add (do not subtract).']],
      h: 'Product rule.', sol: [pw(2, a) + ' · ' + pw(2, b) + '.', 'Add: ' + a + ' + ' + b + ' = ' + (a + b) + '.', pw(2, a + b) + '.'] };
  });
  T('b24-k5', ['storage-cube'], '6.1', 1, function (r) {
    var a = r.i(8, 12), b = r.i(2, 5);
    return { v: { a: a, b: b }, q: 'A shipment of ' + pw(2, a) + ' bins is split evenly among ' + pw(2, b) + ' classrooms. How many bins per classroom (as a power of 2)?', ov: { h: 's', w: 's', d: 's', card: [pw(2, a) + ' bins', pw(2, b) + ' rooms'] },
      a: pw(2, a - b), why: pw(2, a) + ' ÷ ' + pw(2, b) + ' = 2' + sup(a + '−' + b) + ' = ' + pw(2, a - b) + '.',
      w: [[pw(2, a + b), 'Dividing powers: subtract exponents.'], [pw(1, a - b), 'The base stays 2.'], [pw(2, a * b), 'Subtract the exponents.']],
      h: 'Quotient rule.', sol: ['Subtract: ' + a + ' − ' + b + ' = ' + (a - b) + '.', pw(2, a - b) + ' bins.'] };
  });
  T('b24-k6', ['storage-cube'], '6.2', 1, function (r) {
    var k = r.i(3, 7);
    return { v: { k: k }, q: 'A stack of ' + pw(3, k) + ' bins is split into ' + pw(3, k) + ' equal groups. How many bins per group? Write ' + pw(3, k) + ' ÷ ' + pw(3, k) + ' as a power, then evaluate.', ov: { h: 's', w: 's', d: 's', card: [pw(3, k) + ' bins', pw(3, k) + ' groups'] },
      a: '3⁰ = 1', why: '3' + sup(k + '−' + k) + ' = 3⁰ = 1. Any nonzero number to the 0 power is 1.',
      w: [['3⁰ = 0', 'A zero exponent gives 1, not 0.'], ['3⁰ = 3', 'Anything (not 0) to the 0 power is 1.'], [pw(3, 2 * k) + ' = ' + Math.pow(3, 2 * k).toLocaleString('en-US'), 'Divide: subtract exponents.']],
      h: 'Subtract exponents.', sol: ['3' + sup(k + '−' + k) + ' = 3⁰.', '3⁰ = 1.'] };
  });
  T('b24-c1', ['computer-chip'], '6.2', 1, function (r) {
    var k = r.i(3, 9);
    return { v: { k: k }, q: 'A chip feature is ' + pw(10, -k) + ' meters wide. Write this as a fraction of a meter.', ov: { card: pw(10, -k) + ' m' }, note: 'Not the real size of this chip.',
      a: '1/' + Math.pow(10, k).toLocaleString('en-US') + ' m', why: pw(10, -k) + ' = 1/' + pw(10, k) + ' = 1/' + Math.pow(10, k).toLocaleString('en-US') + '.',
      w: [['−' + Math.pow(10, k).toLocaleString('en-US') + ' m', 'A negative exponent is not a negative number.'], ['1/' + Math.pow(10, k - 1).toLocaleString('en-US') + ' m', pw(10, k) + ' has ' + k + ' zeros.'], ['1/' + 10 * k + ' m', pw(10, k) + ' is not 10 × ' + k + '.']],
      h: 'a⁻ⁿ = 1/aⁿ.', sol: [pw(10, -k) + ' = 1/' + pw(10, k) + '.', '= 1/' + Math.pow(10, k).toLocaleString('en-US') + '.'] };
  });
  T('b24-c2', ['computer-chip'], '6.3', 1, function (r) {
    var c = r.p([1.5, 2.5, 3.2, 4.5, 7, 9]), k = r.i(5, 7);
    return { v: { c: c, k: k }, q: 'A chip feature measures ' + c + ' × ' + pw(10, -k) + ' meters. Write it as a decimal.', ov: { card: c + ' × ' + pw(10, -k) + ' m' }, note: 'Made-up size.',
      a: dec(c, -k) + ' m', why: 'Move the decimal point ' + k + ' places left.',
      w: [[dec(c, -(k - 1)) + ' m', 'Move ' + k + ' places, not ' + (k - 1) + '.'], [dec(c, -(k + 1)) + ' m', 'Move exactly ' + k + ' places.'], [dec(c, k) + ' m', 'A negative exponent moves LEFT (a small number).']],
      h: 'Negative exponent → small number.', sol: [c + ' → move ' + k + ' places left.', dec(c, -k) + ' m.'] };
  });
  T('b24-c3', ['computer-chip'], '6.3', 2, function (r) {
    var c = r.i(2, 9), n = r.i(2, 9);
    return { v: { c: c, n: n }, q: 'Each chip has ' + c + ' million (' + c + ' × 10⁶) parts. A factory makes ' + n + ' thousand (' + n + ' × 10³) chips. How many parts in all, in scientific notation?', ov: { card: [c + ' × 10⁶ parts each', n + ' × 10³ chips'] }, note: 'Made-up numbers.',
      a: sci(c * n, 9), why: '(' + c + ' × ' + n + ') × 10' + sup('6+3') + ' = ' + c * n + ' × 10⁹ = ' + sci(c * n, 9) + '.',
      w: [[sci(c * n, 18), 'Multiplying powers of 10: add exponents (6 + 3).'], [sci(c + n, 9), 'Multiply ' + c + ' × ' + n + '.'], [sci(c * n, 8), 'Check the exponent after moving the decimal.']],
      h: 'Multiply the numbers, add the exponents.', sol: [c + ' × ' + n + ' = ' + c * n + '.', '10⁶ × 10³ = 10⁹.', sci(c * n, 9) + '.'] };
  });
  T('b24-c4', ['computer-chip'], '6.1', 1, function (r) {
    var a = r.i(8, 10), b = r.i(2, 4);
    return { v: { a: a, b: b }, q: 'A chip has ' + pw(10, a) + ' parts split into ' + pw(10, b) + ' equal blocks. How many parts per block?', ov: { card: [pw(10, a) + ' parts', pw(10, b) + ' blocks'] }, note: 'Made-up numbers.',
      a: pw(10, a - b), why: pw(10, a) + ' ÷ ' + pw(10, b) + ' = ' + pw(10, a - b) + '.',
      w: [[pw(10, a + b), 'Dividing: subtract exponents.'], [pw(10, a * b), 'Subtract the exponents.'], [pw(1, a - b), 'The base stays 10.']],
      h: 'Quotient rule.', sol: [a + ' − ' + b + ' = ' + (a - b) + '.', pw(10, a - b) + '.'] };
  });
  T('b24-c5', ['computer-chip'], '6.2', 2, function (r) {
    var a = r.i(3, 6), b = r.i(7, 9);
    return { v: { a: a, b: b }, q: 'One feature is ' + pw(10, -a) + ' m wide and another is ' + pw(10, -b) + ' m wide. How many times wider is the first?', ov: { card: ['A: ' + pw(10, -a) + ' m', 'B: ' + pw(10, -b) + ' m'] }, note: 'Made-up sizes.',
      a: pw(10, b - a) + ' times', why: pw(10, -a) + ' ÷ ' + pw(10, -b) + ' = 10' + sup('−' + a + '+' + b) + ' = ' + pw(10, b - a) + '.',
      w: [[pw(10, a - b) + ' times', 'The first is the BIGGER one: the exponent is positive.'], [pw(10, a + b) + ' times', 'Subtract: −' + a + ' − (−' + b + ').'], [(b - a) + ' times', 'Each step in the exponent is ×10.']],
      h: 'Divide: subtract exponents.', sol: ['−' + a + ' − (−' + b + ') = ' + (b - a) + '.', pw(10, b - a) + ' times.'] };
  });
  T('b24-c6', ['computer-chip'], '6.3', 2, function (r) {
    var c = r.p([2, 3, 4, 5, 1.5, 6]);
    return { v: { c: c }, q: 'A square chip is ' + c + ' × 10⁻³ m on each side. What is its area in square meters?', ov: { card: c + ' × 10⁻³ m per side' }, note: 'Made-up size.',
      a: sci(c * c, -6) + ' m²', why: '(' + c + ' × 10⁻³)² = ' + c * c + ' × 10⁻⁶ = ' + sci(c * c, -6) + '.',
      w: [[sci(2 * c, -3) + ' m²', 'Square: multiply ' + c + ' × ' + c + ', not 2 × ' + c + '.'], [sci(c * c, -9) + ' m²', '(10⁻³)² = 10⁻⁶: multiply exponents.'], [sci(c * c, -3) + ' m²', 'Square the power of 10 too.']],
      h: 'Square both parts.', sol: [c + '² = ' + c * c + '.', '(10⁻³)² = 10⁻⁶.', sci(c * c, -6) + ' m².'] };
  });
  var SUNN = 'Not to scale.';
  T('b24-e1', ['sun-earth'], '6.3', 1, function (r) {
    return { v: {}, q: 'The average Earth–Sun distance is about 149,600,000 km. Write it in scientific notation.', ov: { card: '149,600,000 km' }, note: SUNN,
      a: '1.496 × 10⁸ km', why: 'Move the decimal 8 places left: 1.496 × 10⁸.',
      w: [['1.496 × 10⁷ km', 'Count: 8 places.'], ['14.96 × 10⁷ km', 'The first number must be from 1 to less than 10.'], ['1.496 × 10⁻⁸ km', 'A big number has a positive exponent.']],
      h: 'Number between 1 and 10, times a power of 10.', sol: ['149,600,000 → 1.496.', 'Moved 8 places: 10⁸.'] };
  });
  T('b24-e2', ['sun-earth'], '6.3', 1, function (r) {
    var n = r.i(2, 9);
    return { v: { n: n }, q: 'Using 1.5 × 10⁸ km for one Earth–Sun trip, how far are ' + n + ' one-way trips?', ov: { card: '1.5 × 10⁸ km one way' }, note: SUNN,
      a: sci(1.5 * n, 8) + ' km', why: n + ' × 1.5 = ' + 1.5 * n + ', so ' + 1.5 * n + ' × 10⁸ = ' + sci(1.5 * n, 8) + '.',
      w: [[sci(1.5, 8 * n) + ' km', 'Multiply 1.5 by ' + n + '; the power of 10 stays.'], [sci(1.5 * n, 8 + n) + ' km', 'Only 1.5 is multiplied by ' + n + '.'], [sci(1.5 + n, 8) + ' km', 'Multiply, do not add.']],
      h: 'Multiply the 1.5 part.', sol: [n + ' × 1.5 = ' + 1.5 * n + '.', sci(1.5 * n, 8) + ' km.'] };
  });
  T('b24-e3', ['sun-earth'], '6.3', 2, function (r) {
    var mn = r.i(0, 1);
    return { v: { mn: mn }, q: 'Light travels about 3 × 10⁵ km per second. The Sun is about 1.5 × 10⁸ km away. About how long does sunlight take to reach Earth' + (mn ? ', in minutes (nearest tenth)?' : ', in seconds?'), ov: { card: ['Light: 3 × 10⁵ km/s', 'Distance: 1.5 × 10⁸ km'] }, note: SUNN,
      a: mn ? '8.3 minutes' : '500 seconds', why: '1.5 × 10⁸ ÷ 3 × 10⁵ = 0.5 × 10³ = 500 s' + (mn ? ' ÷ 60 ≈ 8.3 min.' : '.'),
      w: mn ? [['500 minutes', '500 is seconds; divide by 60.'], ['50 minutes', '0.5 × 10³ = 500 seconds.'], ['0.5 minutes', '0.5 × 10³, not 0.5.']] : [['5,000 seconds', '0.5 × 10³ = 500.'], ['50 seconds', '10⁸ ÷ 10⁵ = 10³.'], ['4.5 × 10¹³ seconds', 'Time = distance ÷ speed; divide.']],
      h: 'Time = distance ÷ speed.', sol: ['1.5 ÷ 3 = 0.5.', '10⁸ ÷ 10⁵ = 10³.', '500 s' + (mn ? ' ≈ 8.3 min.' : '.')] };
  });
  T('b24-e4', ['sun-earth'], '6.3', 1, function (r) {
    return { v: {}, q: 'Write 1.5 × 10⁸ km (the Earth–Sun distance) in meters. (1 km = 10³ m)', ov: { card: '1.5 × 10⁸ km' }, note: SUNN,
      a: '1.5 × 10¹¹ m', why: '1.5 × 10⁸ × 10³ = 1.5 × 10¹¹.',
      w: [['1.5 × 10⁵ m', 'Meters are smaller, so the number gets bigger.'], ['1.5 × 10²⁴ m', 'Multiply powers: add exponents (8 + 3).'], ['4.5 × 10⁸ m', 'Multiply by 10³, not by 3.']],
      h: 'km → m: × 10³.', sol: ['1.5 × 10⁸ × 10³.', '= 1.5 × 10¹¹ m.'] };
  });
  T('b24-e5', ['sun-earth'], '6.3', 1, function (r) {
    var c = r.p([2, 3, 5, 6, 7.5]);
    return { v: { c: c }, q: 'A make-believe probe travels ' + c + ' × 10⁶ km. About how many times that is the Earth–Sun distance, 1.5 × 10⁸ km?', ov: { card: ['Probe: ' + c + ' × 10⁶ km', 'Sun: 1.5 × 10⁸ km'] }, note: SUNN,
      a: 150 / c + ' times', why: '(1.5 ÷ ' + c + ') × 10² = ' + 150 / c + '.',
      w: [[rnd(1.5 / c, 3) + ' times', 'Include 10⁸ ÷ 10⁶ = 10².'], [rnd(15000 / c, 1) + ' times', '10⁸ ÷ 10⁶ = 10², not 10⁴.'], [rnd(c / 1.5, 3) + ' times', 'Divide the Sun distance by the probe distance.']],
      h: 'Divide the numbers; subtract exponents.', sol: ['1.5 ÷ ' + c + ' = ' + rnd(1.5 / c, 3) + '.', '× 10² = ' + 150 / c + '.'] };
  });
  T('b24-e6', ['sun-earth'], '6.3', 1, function (r) {
    var t = r.p([2, 3, 4, 5, 20, 40, 60]);
    return { v: { t: t }, q: 'A signal travels 3 × 10⁵ km each second for ' + t + ' seconds. How far does it go, in scientific notation?', ov: { card: ['3 × 10⁵ km/s', t + ' s'] }, note: SUNN,
      a: sci(3 * t, 5) + ' km', why: '3 × ' + t + ' = ' + 3 * t + ' → ' + 3 * t + ' × 10⁵ = ' + sci(3 * t, 5) + '.',
      w: [[sci(3, 5 * t) + ' km', 'Multiply the 3 part by ' + t + '.'], [sci(3 * t, 4) + ' km', 'Moving the decimal left RAISES the exponent.'], [sci(3 + t, 5) + ' km', 'Multiply, do not add.']],
      h: 'd = rate × time.', sol: ['3 × ' + t + ' = ' + 3 * t + '.', sci(3 * t, 5) + ' km.'] };
  });
  var RBC = 'Illustration; not a measured slide.';
  T('b24-b1', ['red-blood-cells'], '6.3', 1, function (r) {
    var c = r.p([6, 7, 7.5, 8]);
    return { v: { c: c }, q: 'A red blood cell is about ' + c + ' micrometers across (1 micrometer = 10⁻⁶ m). Write the width in meters in scientific notation.', ov: { card: c + ' micrometers' }, note: RBC,
      a: sci(c, -6) + ' m', why: c + ' micrometers = ' + c + ' × 10⁻⁶ m.',
      w: [[sci(c, 6) + ' m', 'A cell is tiny: the exponent is negative.'], [sci(c, -3) + ' m', 'Micro = 10⁻⁶ (milli is 10⁻³).'], [sci(c, -9) + ' m', 'Micro = 10⁻⁶ (nano is 10⁻⁹).']],
      h: 'Micro = 10⁻⁶.', sol: [c + ' × 10⁻⁶ m.'] };
  });
  T('b24-b2', ['red-blood-cells'], '6.3', 1, function (r) {
    var c = r.p([6.5, 7, 7.5, 8, 8.5]);
    return { v: { c: c }, q: 'A cell is about ' + c + ' × 10⁻⁶ m across. Write this as a decimal.', ov: { card: c + ' × 10⁻⁶ m' }, note: RBC,
      a: dec(c, -6) + ' m', why: 'Move the decimal 6 places left.',
      w: [[dec(c, -5) + ' m', 'Move 6 places.'], [dec(c, -7) + ' m', 'Move exactly 6 places.'], [dec(c, 6) + ' m', 'Negative exponent → small number.']],
      h: 'Move left 6 places.', sol: [dec(c, -6) + ' m.'] };
  });
  T('b24-b3', ['red-blood-cells'], '6.3', 2, function (r) {
    var n = r.p([100, 250, 500, 1000, 2000, 5000]);
    return { v: { n: n }, q: 'In a simple model, ' + n.toLocaleString('en-US') + ' cells, each 8 × 10⁻⁶ m wide, line up edge to edge. How long is the line?', ov: { card: [n.toLocaleString('en-US') + ' cells', '8 × 10⁻⁶ m each'] }, note: RBC,
      a: sci(8 * n, -6) + ' m', why: n + ' × 8 = ' + 8 * n + ' → ' + 8 * n + ' × 10⁻⁶ = ' + sci(8 * n, -6) + '.',
      w: [[sci(8 * n, -5) + ' m', 'Recheck the exponent.'], [sci(8, -6 * n) + ' m', 'Multiply the 8, not the exponent.'], [sci(8 * n, 6) + ' m', 'The exponent stays negative.']],
      h: 'Multiply, then rewrite.', sol: [n + ' × 8 = ' + 8 * n + '.', sci(8 * n, -6) + ' m.'] };
  });
  T('b24-b4', ['red-blood-cells'], '6.3', 1, function (r) {
    var c = r.i(2, 9), k = r.i(2, 4);
    return { v: { c: c, k: k }, q: 'A made-up sample has ' + c + ' × 10⁶ cells. It is split into ' + pw(10, k) + ' equal parts. How many cells per part?', ov: { card: [c + ' × 10⁶ cells', pw(10, k) + ' parts'] }, note: RBC,
      a: c + ' × ' + pw(10, 6 - k), why: '10⁶ ÷ ' + pw(10, k) + ' = ' + pw(10, 6 - k) + '.',
      w: [[c + ' × ' + pw(10, 6 + k), 'Dividing: subtract exponents.'], [c + ' × ' + pw(10, 6 * k), 'Subtract, do not multiply.'], [rnd(c / k, 2) + ' × 10⁶', 'Divide by ' + pw(10, k) + ', not by ' + k + '.']],
      h: 'Quotient rule.', sol: ['6 − ' + k + ' = ' + (6 - k) + '.', c + ' × ' + pw(10, 6 - k) + '.'] };
  });
  T('b24-b5', ['red-blood-cells'], '6.3', 1, function (r) {
    var m = r.p([100, 400, 1000, 1500]);
    return { v: { m: m }, q: 'A cell 8 × 10⁻⁶ m wide is viewed at ' + m.toLocaleString('en-US') + ' times magnification. How wide does it look, in meters?', ov: { card: ['8 × 10⁻⁶ m', '× ' + m.toLocaleString('en-US')] }, note: RBC,
      a: sci(8 * m, -6) + ' m', why: '8 × ' + m + ' = ' + 8 * m + ' → ' + sci(8 * m, -6) + '.',
      w: [[sci(8, -6 * m) + ' m', 'Multiply the 8 part.'], [sci(8 / m, -6) + ' m', 'Magnifying makes it bigger.'], [sci(8 * m, -5) + ' m', 'Recheck the exponent.']],
      h: 'Multiply by ' + m + '.', sol: ['8 × ' + m + ' = ' + 8 * m + '.', sci(8 * m, -6) + ' m.'] };
  });
  T('b24-b6', ['red-blood-cells'], '6.2', 2, function (r) {
    var k = r.i(2, 5);
    return { v: { k: k }, q: 'An object is ' + pw(10, -k) + ' m across. A cell is about ' + pw(10, -6) + ' m. How many times larger is the object?', ov: { card: ['Object ' + pw(10, -k) + ' m', 'Cell ' + pw(10, -6) + ' m'] }, note: RBC,
      a: pw(10, 6 - k) + ' times', why: pw(10, -k) + ' ÷ 10⁻⁶ = 10' + sup('−' + k + '+6') + ' = ' + pw(10, 6 - k) + '.',
      w: [[pw(10, k - 6) + ' times', 'The object is larger: positive exponent.'], [pw(10, 6 + k) + ' times', 'Subtract: −' + k + ' − (−6).'], [(6 - k) + ' times', 'Each step is ×10.']],
      h: 'Divide: subtract exponents.', sol: ['−' + k + ' − (−6) = ' + (6 - k) + '.', pw(10, 6 - k) + '.'] };
  });

  /* ================= BANK 14 (batch 25): exponential growth & decay on earlier pictures; all 6 batch-25 infographics held ================= */
  T('b25-i1', ['two-savings-jars'], '6.5', 1, function (r) {
    var P = r.p([100, 200, 500, 1000]), rt = r.p([2, 3, 4, 5, 6]), t = r.i(2, 10), A = rnd(P * Math.pow(1 + rt / 100, t), 2);
    return { v: { P: P, rt: rt, t: t }, q: 'The right jar\'s ' + M(P) + ' goes into an account earning ' + rt + '% a year, compounded yearly. How much is there after ' + t + ' years (nearest cent)?', ov: { right: ['Start ' + M(P), rt + '% a year'] },
      a: M(A), why: P + '(1.' + (rt < 10 ? '0' : '') + rt + ')' + sup(t) + ' ≈ ' + M(A) + '.',
      w: [[M(P * (1 + rt * t / 100)), 'That is simple interest; compounding earns interest on interest.'], [M(rnd(P * Math.pow(1 + rt / 100, t - 1), 2)), 'Raise to the ' + t + ' power.'], [M(rnd(P * (1 + rt / 100) * t, 2)), 'Use an exponent, not × ' + t + '.']],
      h: 'A = P(1 + r)ᵗ.', sol: ['r = ' + rt / 100 + '.', 'A = ' + P + '(' + (1 + rt / 100) + ')' + sup(t) + '.', '≈ ' + M(A) + '.'] };
  });
  T('b25-i2', ['two-savings-jars'], '6.5', 1, function (r) {
    var P = r.p([200, 500, 1000, 2000]), rt = r.p([3, 4, 5, 6]), t = r.i(2, 8), A = rnd(P * Math.pow(1 + rt / 100, t), 2), I = rnd(A - P, 2);
    return { v: { P: P, rt: rt, t: t }, q: M(P) + ' earns ' + rt + '% a year, compounded yearly, for ' + t + ' years. How much INTEREST is earned (nearest cent)?', ov: { right: ['Start ' + M(P), rt + '% a year'] },
      a: M(I), why: 'Balance ≈ ' + M(A) + '. Interest = ' + M(A) + ' − ' + M(P) + ' = ' + M(I) + '.',
      w: [[M(A), 'That is the whole balance; subtract the ' + M(P) + '.'], [M(P * rt * t / 100), 'That is simple interest.'], [M(rnd(P * rt / 100, 2)), 'That is one year.']],
      h: 'Balance − start.', sol: ['A ≈ ' + M(A) + '.', M(A) + ' − ' + M(P) + ' = ' + M(I) + '.'] };
  });
  T('b25-i3', ['two-savings-jars'], '6.5', 2, function (r) {
    var P = r.p([500, 1000, 2000]), rt = r.p([4, 5, 6, 8]), t = r.i(3, 10), C = rnd(P * Math.pow(1 + rt / 100, t), 2), S = P * (1 + rt * t / 100), X = rnd(C - S, 2);
    return { v: { P: P, rt: rt, t: t }, q: 'Left jar: ' + M(P) + ' at ' + rt + '% SIMPLE interest. Right jar: ' + M(P) + ' at ' + rt + '% compounded yearly. After ' + t + ' years, how much more does the right jar have?', ov: { left: [M(P) + ' simple', rt + '% a year'], right: [M(P) + ' compound', rt + '% a year'] },
      a: M(X), why: 'Compound ≈ ' + M(C) + '; simple = ' + M(S) + '. Difference ' + M(X) + '.',
      w: [[M(rnd(C - P, 2)), 'That is all the compound interest.'], [M(rnd(S - P, 2)), 'That is all the simple interest.'], ['$0.00', 'Compounding earns interest on interest.']],
      h: 'Find both balances.', sol: ['Simple: ' + P + '(1 + ' + rt / 100 + ' × ' + t + ') = ' + M(S) + '.', 'Compound ≈ ' + M(C) + '.', 'Extra: ' + M(X) + '.'] };
  });
  T('b25-i4', ['two-savings-jars'], '6.4', 1, function (r) {
    var rt = r.p([2, 3, 4, 5, 6, 7, 8, 9, 12, 15]), g = rnd(1 + rt / 100, 2);
    return { v: { rt: rt }, q: 'A savings account grows ' + rt + '% a year. What is the yearly growth factor b in A = P · bᵗ?', ov: { right: rt + '% a year' },
      a: String(g), why: '1 + ' + rt + '% = 1 + ' + rt / 100 + ' = ' + g + '.',
      w: [[String(rnd(rt / 100, 2)), 'Add 1: you keep the money AND earn ' + rt + '%.'], [String(1 + rt), 'Write ' + rt + '% as ' + rt / 100 + '.'], [String(rnd(1 - rt / 100, 2)), 'Growth adds; decay subtracts.']],
      h: 'b = 1 + r.', sol: [rt + '% = ' + rt / 100 + '.', 'b = 1 + ' + rt / 100 + ' = ' + g + '.'] };
  });
  T('b25-i5', ['two-savings-jars'], '6.4', 2, function (r) {
    var a = r.p([20, 30, 40, 50]), P = r.p([400, 500, 600]), rt = r.p([6, 8, 10]), t = r.p([5, 10, 15, 20]), L = P + a * t, Rv = rnd(P * Math.pow(1 + rt / 100, t), 2); if (Math.abs(L - Rv) < 5) return null;
    var A = Rv > L ? 'The right jar (' + M(Rv) + ' vs ' + M(L) + ')' : 'The left jar (' + M(L) + ' vs ' + M(Rv) + ')';
    return { v: { a: a, P: P, rt: rt, t: t }, q: 'Both jars start with ' + M(P) + '. The left adds ' + M(a) + ' a year (linear). The right grows ' + rt + '% a year (exponential). Which has more after ' + t + ' years?', ov: { left: ['Start ' + M(P), '+' + M(a) + ' a year'], right: ['Start ' + M(P), '+' + rt + '% a year'] },
      a: A, why: 'Left: ' + P + ' + ' + a + '(' + t + ') = ' + M(L) + '. Right: ' + P + '(' + (1 + rt / 100) + ')' + sup(t) + ' ≈ ' + M(Rv) + '.',
      w: [[Rv > L ? 'The left jar (' + M(L) + ' vs ' + M(Rv) + ')' : 'The right jar (' + M(Rv) + ' vs ' + M(L) + ')', 'Compute both balances.'], ['They are equal', 'Compute both: they differ.'], ['The right jar, always from year 1', 'Early on, linear can be ahead.']],
      h: 'Compute both.', sol: ['Left: ' + M(L) + '.', 'Right ≈ ' + M(Rv) + '.'] };
  });
  T('b25-i6', ['two-savings-jars'], '6.5', 2, function (r) {
    var rt = r.p([4, 5, 6, 8, 9, 10, 12]), P = r.p([100, 500]), y = 0, v = P; while (v < 2 * P) { v *= 1 + rt / 100; y++; }
    return { v: { rt: rt, P: P }, q: M(P) + ' grows ' + rt + '% a year, compounded yearly. After how many full years has it at least doubled?', ov: { right: ['Start ' + M(P), rt + '% a year'] },
      a: y + ' years', why: P + '(' + (1 + rt / 100) + ')' + sup(y) + ' ≈ ' + M(rnd(P * Math.pow(1 + rt / 100, y), 2)) + ' ≥ ' + M(2 * P) + ', but year ' + (y - 1) + ' is ≈ ' + M(rnd(P * Math.pow(1 + rt / 100, y - 1), 2)) + '.',
      w: [[Math.ceil(100 / rt) + ' years', 'That is simple interest; compounding is faster.'], [(y - 1) + ' years', 'Not quite double yet.'], [2 * rt + ' years', 'Test powers of ' + (1 + rt / 100) + '.']],
      h: 'Try years until ≥ ' + M(2 * P) + '.', sol: ['Year ' + (y - 1) + ': ≈ ' + M(rnd(P * Math.pow(1 + rt / 100, y - 1), 2)) + '.', 'Year ' + y + ': ≈ ' + M(rnd(P * Math.pow(1 + rt / 100, y), 2)) + '.'] };
  });
  T('b25-d1', ['used-car-lot'], '6.5', 1, function (r) {
    var P = r.p([12000, 15000, 18000, 20000, 24000]), rt = r.p([10, 15, 20]), t = r.i(2, 6), V = Math.round(P * Math.pow(100 - rt, t) / Math.pow(100, t));
    return { v: { P: P, rt: rt, t: t }, q: 'A car costs ' + M(P) + ' and loses ' + rt + '% of its value each year. What is it worth after ' + t + ' years (nearest dollar)?', ov: { card: [M(P) + ' new', '−' + rt + '% a year'] }, note: 'Made-up model.',
      a: M(V), why: P + '(' + (1 - rt / 100) + ')' + sup(t) + ' ≈ ' + M(V) + '.',
      w: [[M(P * (1 - rt * t / 100)), 'It loses ' + rt + '% of the NEW value each year: multiply by ' + (1 - rt / 100) + ' each year.'], [M(Math.round(P * Math.pow(1 + rt / 100, t))), 'It is losing value: use 1 − ' + rt / 100 + '.'], [M(Math.round(P * Math.pow(rt / 100, t))), 'Multiply by what is KEPT: ' + (1 - rt / 100) + '.']],
      h: 'V = P(1 − r)ᵗ.', sol: ['b = 1 − ' + rt / 100 + ' = ' + (1 - rt / 100) + '.', 'V ≈ ' + M(V) + '.'] };
  });
  T('b25-d2', ['used-car-lot'], '6.4', 1, function (r) {
    var rt = r.p([5, 8, 10, 12, 15, 20, 25]), b = rnd(1 - rt / 100, 2);
    return { v: { rt: rt }, q: 'A car loses ' + rt + '% of its value each year. What is the decay factor b in V = P · bᵗ?', ov: { card: '−' + rt + '% a year' },
      a: String(b), why: '1 − ' + rt / 100 + ' = ' + b + '.',
      w: [[String(rnd(1 + rt / 100, 2)), 'Losing value: subtract.'], [String(rnd(rt / 100, 2)), 'That is the part lost; b is the part kept.'], [String(100 - rt), 'Write it as a decimal.']],
      h: 'b = 1 − r.', sol: [rt + '% = ' + rt / 100 + '.', 'b = ' + b + '.'] };
  });
  T('b25-d3', ['used-car-lot'], '6.4', 1, function (r) {
    var b = r.p([0.95, 0.9, 0.88, 0.85, 0.8, 0.75]), P = r.p([15000, 20000]), l = Math.round(100 - b * 100);
    return { v: { b: b }, q: 'A car\'s value is V = ' + P.toLocaleString('en-US') + '(' + b + ')ᵗ. What percent of its value does it lose each year?', ov: { card: 'V = ' + P.toLocaleString('en-US') + '(' + b + ')ᵗ' }, note: 'Made-up model.',
      a: l + '%', why: '1 − ' + b + ' = ' + rnd(1 - b, 2) + ' = ' + l + '% lost.',
      w: [[Math.round(b * 100) + '%', 'That is the percent KEPT.'], [rnd(b, 2) + '%', 'Subtract from 1, then write as a percent.'], [(100 + l) + '%', 'It loses value, so it is less than 100%.']],
      h: '1 − b.', sol: ['Kept: ' + b + '.', 'Lost: ' + l + '%.'] };
  });
  T('b25-d4', ['used-car-lot'], '6.5', 2, function (r) {
    var P = r.p([15000, 18000, 20000]), rt = r.p([10, 15, 20]), t = r.i(2, 5), V = Math.round(P * Math.pow(100 - rt, t) / Math.pow(100, t));
    return { v: { P: P, rt: rt, t: t }, q: 'A ' + M(P) + ' car loses ' + rt + '% of its value each year. How much value has it lost after ' + t + ' years (nearest dollar)?', ov: { card: [M(P) + ' new', '−' + rt + '% a year'] }, note: 'Made-up model.',
      a: M(P - V), why: 'Value ≈ ' + M(V) + '. Lost: ' + M(P) + ' − ' + M(V) + ' = ' + M(P - V) + '.',
      w: [[M(V), 'That is what it is still worth.'], [M(P * rt * t / 100), 'Each year it loses ' + rt + '% of a SMALLER value.'], [M(P * rt / 100), 'That is only year 1.']],
      h: 'New − value now.', sol: ['V ≈ ' + M(V) + '.', 'Lost: ' + M(P - V) + '.'] };
  });
  T('b25-d5', ['used-car-lot'], '6.4', 1, function (r) {
    var b = r.p([0.85, 0.9, 0.92, 1.04, 1.06, 1.1]), P = r.p([8000, 12000]), g = b > 1, pc = Math.round(Math.abs(b - 1) * 100), A = (g ? 'Growth: ' : 'Decay: ') + pc + '% a year';
    return { v: { b: b }, q: 'A model is V = ' + P.toLocaleString('en-US') + '(' + b + ')ᵗ. Is this growth or decay, and by what percent each year?', ov: { card: 'V = ' + P.toLocaleString('en-US') + '(' + b + ')ᵗ' }, note: 'Made-up model.',
      a: A, why: 'b = ' + b + (g ? ' > 1: growth of ' : ' < 1: decay of ') + pc + '%.',
      w: [[(g ? 'Decay: ' : 'Growth: ') + pc + '% a year', 'b ' + (g ? '> 1 means growth.' : '< 1 means decay.')], [(g ? 'Growth: ' : 'Decay: ') + Math.round(b * 100) + '% a year', 'Compare b with 1: ' + pc + '%.'], ['Neither: it stays the same', 'b is not 1.']],
      h: 'Compare b with 1.', sol: ['b = ' + b + '.', A + '.'] };
  });
  T('b25-d6', ['used-car-lot'], '6.5', 2, function (r) {
    var rt = r.p([10, 12, 15, 20, 25]), P = r.p([16000, 20000]), y = 0, v = P; while (v >= P / 2) { v *= 1 - rt / 100; y++; }
    return { v: { rt: rt, P: P }, q: 'A ' + M(P) + ' car loses ' + rt + '% of its value each year. After how many full years is it first worth less than half?', ov: { card: [M(P) + ' new', '−' + rt + '% a year'] }, note: 'Made-up model.',
      a: y + ' years', why: 'Year ' + (y - 1) + ': ≈ ' + M(Math.round(P * Math.pow(1 - rt / 100, y - 1))) + '. Year ' + y + ': ≈ ' + M(Math.round(P * Math.pow(1 - rt / 100, y))) + ' < ' + M(P / 2) + '.',
      w: [[Math.ceil(50 / rt) + ' years', 'It loses ' + rt + '% of a smaller value each year: slower than that.'], [(y - 1) + ' years', 'Still worth at least half.'], [(y + 2) + ' years', 'It is below half sooner.']],
      h: 'Multiply by ' + (1 - rt / 100) + ' each year.', sol: ['Year ' + (y - 1) + ' ≈ ' + M(Math.round(P * Math.pow(1 - rt / 100, y - 1))) + '.', 'Year ' + y + ' ≈ ' + M(Math.round(P * Math.pow(1 - rt / 100, y))) + '.'] };
  });
  function bnc(h, p) { return { card: ['Dropped from ' + h + ' ft', 'Rebounds to ' + p + '%'] }; }
  T('b25-b1', ['soccer-kick'], '6.5', 1, function (r) {
    var h = r.p([6, 8, 10, 12]), p = r.p([60, 70, 75, 80]), n = r.i(2, 5), H = rnd(h * Math.pow(p / 100, n), 2);
    return { v: { h: h, p: p, n: n }, q: 'A ball dropped from ' + h + ' ft rebounds to ' + p + '% of its previous height each bounce. How high is bounce ' + n + ' (nearest hundredth)?', ov: bnc(h, p), note: 'Made-up model.',
      a: H + ' ft', why: h + '(' + p / 100 + ')' + sup(n) + ' ≈ ' + H + '.',
      w: [[rnd(h - h * (1 - p / 100) * n, 2) + ' ft', 'Each bounce keeps ' + p + '% of the LAST height.'], [rnd(h * Math.pow(p / 100, n - 1), 2) + ' ft', 'That is bounce ' + (n - 1) + '.'], [rnd(h * Math.pow(1 - p / 100, n), 2) + ' ft', 'Multiply by what is KEPT: ' + p / 100 + '.']],
      h: 'h(n) = h₀ · bⁿ.', sol: ['b = ' + p / 100 + '.', h + '(' + p / 100 + ')' + sup(n) + ' ≈ ' + H + ' ft.'] };
  });
  T('b25-b2', ['soccer-kick'], '6.4', 1, function (r) {
    var p = r.p([55, 60, 65, 70, 75, 80, 85]);
    return { v: { p: p }, q: 'A ball rebounds to ' + p + '% of its previous height. What percent of the height is lost on each bounce?', ov: { card: 'Rebounds to ' + p + '%' },
      a: (100 - p) + '%', why: '100% − ' + p + '% = ' + (100 - p) + '%.',
      w: [[p + '%', 'That is what is kept.'], [(100 + p) + '%', 'Subtract from 100%.'], [rnd(p / 100, 2) + '%', 'Subtract from 100%.']],
      h: 'Kept + lost = 100%.', sol: ['100 − ' + p + ' = ' + (100 - p) + '%.'] };
  });
  T('b25-b3', ['soccer-kick'], '6.4', 1, function (r) {
    var h = r.p([6, 8, 10, 12]), p = r.p([60, 70, 75, 80]), b = p / 100;
    return { v: { h: h, p: p }, q: 'A ball dropped from ' + h + ' ft rebounds to ' + p + '% of its previous height. Which models the height after n bounces?', ov: bnc(h, p), note: 'Made-up model.',
      a: 'h(n) = ' + h + '(' + b + ')ⁿ', why: 'Start ' + h + '; multiply by ' + b + ' each bounce.',
      w: [['h(n) = ' + h + '(' + rnd(1 + b, 2) + ')ⁿ', 'The height shrinks: b < 1.'], ['h(n) = ' + h + ' − ' + b + 'n', 'It shrinks by a percent, not a fixed amount.'], ['h(n) = ' + b + '(' + h + ')ⁿ', 'The start goes in front; the factor is the base.']],
      h: 'Start · factorⁿ.', sol: ['a = ' + h + '.', 'b = ' + b + '.', 'h(n) = ' + h + '(' + b + ')ⁿ.'] };
  });
  T('b25-b4', ['soccer-kick'], '6.5', 2, function (r) {
    var h = r.p([6, 8, 10, 12]), p = r.p([50, 60, 70, 75]), n = 0, v = h; while (v >= 1) { v *= p / 100; n++; }
    return { v: { h: h, p: p }, q: 'A ball dropped from ' + h + ' ft rebounds to ' + p + '% of its previous height. On which bounce is it first under 1 ft high?', ov: bnc(h, p), note: 'Made-up model.',
      a: 'Bounce ' + n, why: 'Bounce ' + (n - 1) + ' ≈ ' + rnd(h * Math.pow(p / 100, n - 1), 2) + ' ft; bounce ' + n + ' ≈ ' + rnd(h * Math.pow(p / 100, n), 2) + ' ft.',
      w: [['Bounce ' + (n - 1), 'Still at least 1 ft.'], ['Bounce ' + (n + 1), 'It is under 1 ft one bounce sooner.'], ['Bounce ' + Math.ceil((h - 1) / (h * (1 - p / 100))), 'It loses a percent, not a fixed amount.']],
      h: 'Multiply by ' + p / 100 + ' until under 1.', sol: ['Bounce ' + (n - 1) + ' ≈ ' + rnd(h * Math.pow(p / 100, n - 1), 2) + '.', 'Bounce ' + n + ' ≈ ' + rnd(h * Math.pow(p / 100, n), 2) + '.'] };
  });
  T('b25-b5', ['soccer-kick'], '6.4', 1, function (r) {
    var p = r.p([50, 60, 70, 80, 90]), n = r.i(2, 3), pc = rnd(100 * Math.pow(p / 100, n), 1);
    return { v: { p: p, n: n }, q: 'A ball rebounds to ' + p + '% of its previous height. After ' + n + ' bounces, what percent of the starting height does it reach?', ov: { card: 'Rebounds to ' + p + '%' },
      a: pc + '%', why: '(' + p / 100 + ')' + sup(n) + ' = ' + rnd(Math.pow(p / 100, n), 4) + ' = ' + pc + '%.',
      w: [[(100 - n * (100 - p)) + '%', 'Multiply by ' + p / 100 + ' each time; do not subtract ' + (100 - p) + ' each time.'], [p + '%', 'That is after 1 bounce.'], [rnd(p * n, 1) + '%', 'Use an exponent.']],
      h: 'Multiply by ' + p / 100 + ' ' + n + ' times.', sol: ['(' + p / 100 + ')' + sup(n) + ' ≈ ' + rnd(Math.pow(p / 100, n), 4) + '.', pc + '%.'] };
  });
  T('b25-b6', ['soccer-kick'], '6.4', 1, function (r) {
    var h = r.p([5, 8, 10, 12, 16, 20]), p = r.p([50, 60, 75, 80]), h1 = rnd(h * p / 100, 2);
    return { v: { h: h, h1: h1 }, q: 'A ball dropped from ' + h + ' ft bounces back to ' + h1 + ' ft. What percent of its height does it keep each bounce?', ov: { card: [h + ' ft → ' + h1 + ' ft'] }, note: 'Made-up numbers.',
      a: p + '%', why: h1 + ' ÷ ' + h + ' = ' + p / 100 + ' = ' + p + '%.',
      w: [[(100 - p) + '%', 'That is the percent lost.'], [rnd(100 * h / h1, 1) + '%', 'Divide the bounce by the drop: ' + h1 + ' ÷ ' + h + '.'], [rnd(h - h1, 2) + '%', 'Divide, then write as a percent.']],
      h: 'New ÷ old.', sol: [h1 + ' ÷ ' + h + ' = ' + p / 100 + '.', p + '%.'] };
  });
  var JNOTE = 'A made-up doubling game.';
  T('b25-j1', ['jelly-bean-jar'], '6.4', 1, function (r) {
    var n = r.i(5, 20), v = Math.pow(2, n - 1);
    return { v: { n: n }, q: 'In a game, day 1 gives 1 bean and each day gives twice as many as the day before. How many beans on day ' + n + '?', ov: { card: ['Day 1: 1 bean', 'Doubles daily'] }, note: JNOTE,
      a: v.toLocaleString('en-US') + ' beans', why: 'Day n gives 2' + sup('n−1') + ': 2' + sup(n - 1) + ' = ' + v.toLocaleString('en-US') + '.',
      w: [[(2 * v).toLocaleString('en-US') + ' beans', 'Day 1 is 2⁰, so day ' + n + ' is 2' + sup(n - 1) + '.'], [2 * n + ' beans', 'Doubling is exponential, not 2 × ' + n + '.'], [(n * n).toLocaleString('en-US') + ' beans', 'The day is the exponent, not the base.']],
      h: 'Day n: 2ⁿ⁻¹.', sol: ['Day ' + n + ': 2' + sup(n - 1) + '.', '= ' + v.toLocaleString('en-US') + '.'] };
  });
  T('b25-j2', ['jelly-bean-jar'], '6.4', 1, function (r) {
    var g = r.p([3, 5, 10, 25]), n = r.i(4, 12), v = g * Math.pow(2, n - 1);
    return { v: { g: g, n: n }, q: 'Day 1 gives ' + g + ' beans, and the amount doubles each day. How many beans on day ' + n + '?', ov: { card: ['Day 1: ' + g + ' beans', 'Doubles daily'] }, note: JNOTE,
      a: v.toLocaleString('en-US') + ' beans', why: g + ' · 2' + sup(n - 1) + ' = ' + v.toLocaleString('en-US') + '.',
      w: [[(g * Math.pow(2, n)).toLocaleString('en-US') + ' beans', 'Day 1 is ' + g + ' · 2⁰.'], [(Math.pow(2 * g, n - 1)).toLocaleString('en-US') + ' beans', 'Only the 2 is raised to the power.'], [(g + 2 * (n - 1)) + ' beans', 'Doubling multiplies; it does not add 2.']],
      h: 'g · 2ⁿ⁻¹.', sol: ['2' + sup(n - 1) + ' = ' + Math.pow(2, n - 1) + '.', '× ' + g + ' = ' + v.toLocaleString('en-US') + '.'] };
  });
  T('b25-j3', ['jelly-bean-jar'], '6.4', 2, function (r) {
    var g = r.p([100, 200, 500, 1000]), n = r.i(6, 14), d = Math.pow(2, n - 1); if (d === g) return null;
    var A = d > g ? 'Doubling (' + d.toLocaleString('en-US') + ' vs ' + g + ')' : 'Steady (' + g + ' vs ' + d.toLocaleString('en-US') + ')';
    return { v: { g: g, n: n }, q: 'Choice A gives ' + g + ' beans every day. Choice B gives 1 bean on day 1 and doubles each day. Which gives more ON day ' + n + '?', ov: { card: ['A: ' + g + ' a day', 'B: 1, doubling'] }, note: JNOTE,
      a: A, why: 'B on day ' + n + ': 2' + sup(n - 1) + ' = ' + d.toLocaleString('en-US') + '. A: ' + g + '.',
      w: [[d > g ? 'Steady (' + g + ' vs ' + d.toLocaleString('en-US') + ')' : 'Doubling (' + d.toLocaleString('en-US') + ' vs ' + g + ')', 'Compare ' + g + ' with ' + d.toLocaleString('en-US') + '.'], ['They are equal', 'Compute 2' + sup(n - 1) + '.'], ['Doubling (' + 2 * n + ' vs ' + g + ')', 'Doubling is 2' + sup(n - 1) + ', not 2 × ' + n + '.']],
      h: 'Compute 2ⁿ⁻¹.', sol: ['B: ' + d.toLocaleString('en-US') + '.', 'A: ' + g + '.'] };
  });
  T('b25-j4', ['jelly-bean-jar'], '6.4', 2, function (r) {
    var n = r.i(4, 16), S = Math.pow(2, n) - 1;
    return { v: { n: n }, q: 'Day 1 gives 1 bean and each day doubles. How many beans in all after ' + n + ' days? (Hint: the total is always one less than the next day\'s amount.)', ov: { card: ['Day 1: 1 bean', 'Doubles daily'] }, note: JNOTE,
      a: S.toLocaleString('en-US') + ' beans', why: '1 + 2 + … + 2' + sup(n - 1) + ' = 2' + sup(n) + ' − 1 = ' + S.toLocaleString('en-US') + '.',
      w: [[Math.pow(2, n - 1).toLocaleString('en-US') + ' beans', 'That is day ' + n + ' alone.'], [Math.pow(2, n).toLocaleString('en-US') + ' beans', 'Subtract 1.'], [(2 * n).toLocaleString('en-US') + ' beans', 'Add up the doubling amounts.']],
      h: 'Total = 2ⁿ − 1.', sol: ['2' + sup(n) + ' = ' + Math.pow(2, n).toLocaleString('en-US') + '.', '− 1 = ' + S.toLocaleString('en-US') + '.'] };
  });
  T('b25-j5', ['jelly-bean-jar'], '6.4', 1, function (r) {
    var v = r.p([3, 5, 6, 10, 25]), k = r.i(3, 9), T0 = v * Math.pow(2, k);
    return { v: { v: v, k: k, T0: T0 }, q: 'A game starts with ' + v + ' beans (round 0) and doubles each round. In which round are there ' + T0.toLocaleString('en-US') + ' beans?', ov: { card: ['Round 0: ' + v, 'Doubles each round'] }, note: JNOTE,
      a: 'Round ' + k, why: T0 + ' ÷ ' + v + ' = ' + Math.pow(2, k) + ' = 2' + sup(k) + '.',
      w: [['Round ' + (k + 1), 'Round 0 is the start: ' + v + ' · 2' + sup(k) + '.'], ['Round ' + (k - 1), 'Check: ' + v + ' · 2' + sup(k - 1) + ' = ' + v * Math.pow(2, k - 1) + '.'], ['Round ' + Math.round(T0 / v / 2), 'Find the power of 2, not half.']],
      h: 'Divide by ' + v + ', find the power of 2.', sol: [T0 + ' ÷ ' + v + ' = ' + Math.pow(2, k) + '.', '2' + sup(k) + ' → round ' + k + '.'] };
  });
  T('b25-j6', ['jelly-bean-jar'], '6.4', 1, function (r) {
    var v = r.p([2, 3, 5, 10, 50]), t = r.i(3, 10);
    return { v: { v: v, t: t }, q: 'The beans in a game follow f(t) = ' + v + ' · 2ᵗ. Find f(' + t + ').', ov: { card: 'f(t) = ' + v + ' · 2ᵗ' }, note: JNOTE,
      a: (v * Math.pow(2, t)).toLocaleString('en-US'), why: v + ' · 2' + sup(t) + ' = ' + v + ' · ' + Math.pow(2, t) + ' = ' + v * Math.pow(2, t) + '.',
      w: [[Math.pow(2 * v, t).toLocaleString('en-US'), 'Only 2 is raised to the power.'], [(v * 2 * t).toLocaleString('en-US'), '2ᵗ is not 2 × t.'], [(v * Math.pow(2, t - 1)).toLocaleString('en-US'), 'Use t = ' + t + ' as the exponent.']],
      h: 'Exponent first.', sol: ['2' + sup(t) + ' = ' + Math.pow(2, t) + '.', '× ' + v + ' = ' + v * Math.pow(2, t) + '.'] };
  });

  /* ================= DRAWN CHARTS (12/13): tables, line graphs, and bar charts drawn by the site ================= */
  T('ch-j1', ['jelly-bean-jar'], '6.4', 1, function (r) {
    var g = r.p([2, 3, 5]), n = r.i(6, 9), rows = ['Day|Beans'];
    for (var d = 1; d <= 4; d++) rows.push(d + '|' + g * Math.pow(2, d - 1)); rows.push(n + '|?');
    var v = g * Math.pow(2, n - 1);
    return { v: { g: g, n: n }, q: 'The table shows a made-up bean game that doubles each day. How many beans on day ' + n + '?', ov: { chart: ['table'].concat(rows) },
      a: v.toLocaleString('en-US') + ' beans', why: 'Each day × 2. Day ' + n + ': ' + g + ' · 2' + sup(n - 1) + ' = ' + v.toLocaleString('en-US') + '.',
      w: [[(g * Math.pow(2, n)).toLocaleString('en-US') + ' beans', 'Day 1 is ' + g + ' · 2⁰.'], [(g * 8 + g * 8 * (n - 4) / 1).toLocaleString('en-US') + ' beans', 'It doubles; it does not add the same amount.'], [(g * 2 * n) + ' beans', 'Doubling is exponential.']],
      h: 'Keep doubling from day 4.', sol: ['Day 4: ' + g * 8 + '.', 'Double ' + (n - 4) + ' more times.', v.toLocaleString('en-US') + '.'] };
  });
  T('ch-j2', ['jelly-bean-jar'], '6.4', 1, function (r) {
    var v = r.p([2, 3, 4, 5]), b = r.p([2, 3]), rows = ['Round|Beans'];
    for (var t = 0; t <= 3; t++) rows.push(t + '|' + v * Math.pow(b, t));
    return { v: { v: v, b: b }, q: 'Which function fits the table for this made-up bean game?', ov: { chart: ['table'].concat(rows) },
      a: 'f(t) = ' + v + ' · ' + b + 'ᵗ', why: 'Start (round 0) = ' + v + '; each round × ' + b + '.',
      w: [['f(t) = ' + b + ' · ' + v + 'ᵗ', 'The start goes in front; the factor is the base.'], ['f(t) = ' + v + ' + ' + b + 't', 'It multiplies, it does not add.'], ['f(t) = ' + v * b + ' · ' + b + 'ᵗ', 'Round 0 is ' + v + ', so a = ' + v + '.']],
      h: 'a = round 0 value; b = ratio.', sol: ['a = ' + v + '.', 'b = ' + v * b + ' ÷ ' + v + ' = ' + b + '.'] };
  });
  T('ch-j3', ['jelly-bean-jar'], '6.4', 1, function (r) {
    var a = r.p([2, 4, 5]), d = r.p([3, 4, 6]), e = r.i(0, 1), rows = ['Day|Game A|Game B'];
    for (var t = 0; t <= 4; t++) { var L = a + d * t, X = a * Math.pow(2, t); rows.push(t + '|' + (e ? X : L) + '|' + (e ? L : X)); }
    var A = (e ? 'Game A' : 'Game B') + ': it doubles each day';
    return { v: { e: e }, q: 'The table shows two made-up bean games. Which one is exponential?', ov: { chart: ['table'].concat(rows) },
      a: A, why: 'Exponential: same RATIO each step (× 2). Linear: same DIFFERENCE (+ ' + d + ').',
      w: [[(e ? 'Game B' : 'Game A') + ': it adds ' + d + ' each day', 'Adding the same amount is linear.'], [(e ? 'Game B' : 'Game A') + ': it doubles each day', 'Check the ratios in each column.'], ['Both: they both grow', 'Linear games grow too, but by adding.']],
      h: 'Look for × or +.', sol: ['One column adds ' + d + '.', 'The other multiplies by 2.', A + '.'] };
  });
  T('ch-j4', ['jelly-bean-jar'], '6.4', 2, function (r) {
    var c = r.p([[16, 1.5], [32, 1.5], [64, 1.25], [256, 1.25], [10, 2], [100, 1.1]]), v = c[0], b = c[1], rows = ['Round|Beans'];
    for (var t = 0; t <= 3; t++) rows.push(t + '|' + rnd(v * Math.pow(b, t), 2));
    var pc = Math.round((b - 1) * 100);
    return { v: { v: v, b: b }, q: 'By what percent does the made-up bean count grow each round?', ov: { chart: ['table'].concat(rows) },
      a: pc + '%', why: (v * b) + ' ÷ ' + v + ' = ' + b + ', which is ' + pc + '% more each round.',
      w: [[Math.round(b * 100) + '%', 'The factor ' + b + ' means 100% + ' + pc + '%.'], [rnd(v * b - v, 2) + '%', 'That is the first increase in beans, not a percent.'], [rnd(b, 2) + '%', 'Change the factor to a percent increase.']],
      h: 'Ratio, then subtract 1.', sol: ['b = ' + v * b + ' ÷ ' + v + ' = ' + b + '.', b + ' − 1 = ' + rnd(b - 1, 2) + ' = ' + pc + '%.'] };
  });
  function carPts(r) { var c = r.p([[20000, 0.8], [25000, 0.8], [20000, 0.9], [30000, 0.9], [25600, 0.75], [16000, 0.75]]), P = c[0], b = c[1], pts = [];
    for (var t = 0; t <= 3; t++) pts.push(t + ':' + M(Math.round(P * Math.pow(b * 100, t) / Math.pow(100, t)))); return { P: P, b: b, pts: pts }; }
  T('ch-d1', ['used-car-lot'], '6.5', 2, function (r) {
    var C = carPts(r), y = r.i(5, 6), V = Math.round(C.P * Math.pow(C.b * 100, y) / Math.pow(100, y));
    return { v: { P: C.P, b: C.b, y: y }, q: 'The graph shows a made-up car\'s value each year. If the pattern continues, what is it worth in year ' + y + ' (nearest dollar)?', ov: { chart: ['curve', 'Value', 'Year'].concat(C.pts) },
      a: M(V), why: 'Each year × ' + C.b + '. Year ' + y + ': ' + C.P + '(' + C.b + ')' + sup(y) + ' ≈ ' + M(V) + '.',
      w: [[M(Math.round(C.P - (C.P - C.P * C.b) * y)), 'It loses ' + Math.round((1 - C.b) * 100) + '% of a SMALLER value each year, not the same dollars.'], [M(Math.round(C.P * Math.pow(C.b, y - 1))), 'That is year ' + (y - 1) + '.'], [M(Math.round(C.P * (1 - C.b) * y)), 'Multiply by ' + C.b + ' each year.']],
      h: 'Find the ratio from year 0 to year 1.', sol: ['b = ' + C.pts[1].split(':')[1] + ' ÷ ' + M(C.P) + ' = ' + C.b + '.', 'V = ' + C.P + '(' + C.b + ')' + sup(y) + ' ≈ ' + M(V) + '.'] };
  });
  T('ch-d2', ['used-car-lot'], '6.4', 1, function (r) {
    var C = carPts(r), l = Math.round((1 - C.b) * 100);
    return { v: { P: C.P, b: C.b }, q: 'The graph shows a made-up car\'s value each year. What percent of its value does it lose each year?', ov: { chart: ['curve', 'Value', 'Year'].concat(C.pts) },
      a: l + '%', why: 'Year 1 ÷ year 0 = ' + C.b + ': it keeps ' + Math.round(C.b * 100) + '% and loses ' + l + '%.',
      w: [[Math.round(C.b * 100) + '%', 'That is the percent KEPT.'], [M(Math.round(C.P * (1 - C.b))), 'That is the dollars lost in year 1, not a percent.'], [(l * 2) + '%', 'Compare one year to the next.']],
      h: 'Divide year 1 by year 0.', sol: [C.pts[1].split(':')[1] + ' ÷ ' + M(C.P) + ' = ' + C.b + '.', '1 − ' + C.b + ' = ' + l + '%.'] };
  });
  T('ch-d3', ['used-car-lot'], '6.4', 1, function (r) {
    var C = carPts(r);
    return { v: { P: C.P, b: C.b }, q: 'The graph shows a made-up car\'s value. Is this linear or exponential decay, and why?', ov: { chart: ['curve', 'Value', 'Year'].concat(C.pts) },
      a: 'Exponential: it keeps the same fraction (' + C.b + ') each year', why: 'The dollar drops shrink, but each year is ' + C.b + ' times the year before.',
      w: [['Linear: it drops by the same amount each year', 'Check the drops: they get smaller.'], ['Linear: the graph goes down', 'Both kinds can go down; check ratios.'], ['Exponential growth: it multiplies each year', 'It is going down: decay.']],
      h: 'Check differences and ratios.', sol: ['Differences change.', 'Ratios stay ' + C.b + '.', 'Exponential decay.'] };
  });
  T('ch-d4', ['used-car-lot'], '6.5', 2, function (r) {
    var C = carPts(r), y = 0, v = C.P; while (v >= C.P / 2) { v *= C.b; y++; }
    return { v: { P: C.P, b: C.b }, q: 'If the made-up car keeps losing value at the rate shown, in which year is it first worth less than half of its year-0 value?', ov: { chart: ['curve', 'Value', 'Year'].concat(C.pts) },
      a: 'Year ' + y, why: 'Multiply by ' + C.b + ' each year until below ' + M(C.P / 2) + '.',
      w: [['Year ' + (y - 1), 'Still worth at least half.'], ['Year ' + (y + 1), 'It is below half a year sooner.'], ['Year ' + (y + 3), 'Keep multiplying by ' + C.b + '.']],
      h: 'Half is ' + M(C.P / 2) + '.', sol: ['Year ' + (y - 1) + ' ≈ ' + M(Math.round(C.P * Math.pow(C.b, y - 1))) + '.', 'Year ' + y + ' ≈ ' + M(Math.round(C.P * Math.pow(C.b, y))) + '.'] };
  });
  function bncBars(r, ask) { var h = r.p([8, 10, 12, 16]), p = r.p([50, 60, 75, 80]), b = ['Drop:' + h]; for (var k = 1; k <= 3; k++) b.push('B' + k + ':' + rnd(h * Math.pow(p / 100, k), 2)); if (ask) b.push('B4:?'); return { h: h, p: p, bars: b }; }
  T('ch-b1', ['soccer-kick'], '6.5', 1, function (r) {
    var B = bncBars(r, 1), v = rnd(B.h * Math.pow(B.p / 100, 4), 2);
    return { v: { h: B.h, p: B.p }, q: 'The bar chart shows a made-up ball\'s bounce heights in feet. If the pattern continues, how high is bounce 4 (nearest hundredth)?', ov: { chart: ['bars', 'Height (ft)'].concat(B.bars) },
      a: v + ' ft', why: 'Each bounce × ' + B.p / 100 + '. Bounce 4: ' + B.h + '(' + B.p / 100 + ')⁴ ≈ ' + v + '.',
      w: [[rnd(B.h * Math.pow(B.p / 100, 3) - (B.h - B.h * B.p / 100), 2) + ' ft', 'It loses a percent, not the same feet each time.'], [rnd(B.h * Math.pow(B.p / 100, 3), 2) + ' ft', 'That is bounce 3.'], [rnd(B.h * Math.pow(B.p / 100, 5), 2) + ' ft', 'That is bounce 5.']],
      h: 'Find the ratio between bars.', sol: ['Ratio: ' + B.p / 100 + '.', 'Bounce 3 × ' + B.p / 100 + ' ≈ ' + v + '.'] };
  });
  T('ch-b2', ['soccer-kick'], '6.4', 1, function (r) {
    var B = bncBars(r, 0);
    return { v: { h: B.h, p: B.p }, q: 'The bar chart shows a made-up ball\'s bounce heights in feet. What percent of its height does the ball keep each bounce?', ov: { chart: ['bars', 'Height (ft)'].concat(B.bars) },
      a: B.p + '%', why: 'Bounce 1 ÷ drop = ' + B.p / 100 + ' = ' + B.p + '%.',
      w: [[(100 - B.p) + '%', 'That is the percent LOST.'], [rnd(B.h - B.h * B.p / 100, 2) + '%', 'That is feet lost, not a percent.'], [rnd(100 * B.h / (B.h * B.p / 100), 1) + '%', 'Divide the bounce by the drop.']],
      h: 'New ÷ old.', sol: [rnd(B.h * B.p / 100, 2) + ' ÷ ' + B.h + ' = ' + B.p / 100 + '.', B.p + '%.'] };
  });
  T('ch-b3', ['soccer-kick'], '6.4', 1, function (r) {
    var B = bncBars(r, 0), b = B.p / 100;
    return { v: { h: B.h, p: B.p }, q: 'The bar chart shows a made-up ball\'s bounce heights in feet. Which function gives the height after n bounces?', ov: { chart: ['bars', 'Height (ft)'].concat(B.bars) },
      a: 'h(n) = ' + B.h + '(' + b + ')ⁿ', why: 'Start ' + B.h + '; × ' + b + ' each bounce.',
      w: [['h(n) = ' + B.h + '(' + rnd(1 + b, 2) + ')ⁿ', 'The heights shrink: b < 1.'], ['h(n) = ' + B.h + ' − ' + rnd(B.h - B.h * b, 2) + 'n', 'It shrinks by a percent, not the same feet.'], ['h(n) = ' + b + '(' + B.h + ')ⁿ', 'The start goes in front.']],
      h: 'Start · ratioⁿ.', sol: ['a = ' + B.h + '.', 'b = ' + b + '.'] };
  });
  T('ch-b4', ['soccer-kick'], '6.5', 2, function (r) {
    var B = bncBars(r, 0), n = 0, v = B.h; while (v >= 1) { v *= B.p / 100; n++; } if (n <= 3) return null;
    return { v: { h: B.h, p: B.p }, q: 'The bar chart shows a made-up ball\'s bounce heights in feet. If the pattern continues, on which bounce is it first under 1 ft?', ov: { chart: ['bars', 'Height (ft)'].concat(B.bars) },
      a: 'Bounce ' + n, why: 'Keep multiplying by ' + B.p / 100 + ': bounce ' + n + ' ≈ ' + rnd(B.h * Math.pow(B.p / 100, n), 2) + ' ft.',
      w: [['Bounce ' + (n - 1), 'Still at least 1 ft (≈ ' + rnd(B.h * Math.pow(B.p / 100, n - 1), 2) + ').'], ['Bounce ' + (n + 1), 'It is under 1 ft a bounce sooner.'], ['Bounce ' + (n + 3), 'Keep multiplying by ' + B.p / 100 + '.']],
      h: 'Keep multiplying.', sol: ['Bounce ' + (n - 1) + ' ≈ ' + rnd(B.h * Math.pow(B.p / 100, n - 1), 2) + '.', 'Bounce ' + n + ' ≈ ' + rnd(B.h * Math.pow(B.p / 100, n), 2) + '.'] };
  });

  /* ================= BANK 15 (batch 26): polynomial diagrams (triangle, cardboard window, photo frame, poster, garden path, patio); town held ================= */
  T('b26-t1', ['triangle-garden'], '7.1', 1, function (r) {
    return { v: {}, q: 'A triangle garden has sides x + 3, x + 3, and 2x − 1 feet. Write its perimeter in simplest form.', ov: {},
      a: '4x + 5', why: '(x + 3) + (x + 3) + (2x − 1) = 4x + 5.',
      w: [['4x + 6', '3 + 3 − 1 = 5.'], ['2x + 5', 'x + x + 2x = 4x.'], ['4x + 7', 'The −1 subtracts.']],
      h: 'Add x terms, then numbers.', sol: ['x + x + 2x = 4x.', '3 + 3 − 1 = 5.', '4x + 5.'] };
  });
  T('b26-t2', ['triangle-garden'], '1.1', 1, function (r) {
    var x = r.i(3, 15);
    return { v: { x: x }, q: 'The garden\'s sides are x + 3, x + 3, and 2x − 1 feet. Find the perimeter when x = ' + x + '.', ov: { card: 'x = ' + x },
      a: (4 * x + 5) + ' ft', why: 'Sides: ' + (x + 3) + ', ' + (x + 3) + ', ' + (2 * x - 1) + '. Sum: ' + (4 * x + 5) + '.',
      w: [[(4 * x + 6) + ' ft', '2x − 1 = ' + (2 * x - 1) + '.'], [(3 * x + 5) + ' ft', 'There are 4 x\'s in all.'], [(2 * x + 5) + ' ft', 'Add all three sides.']],
      h: 'Perimeter = 4x + 5.', sol: ['4(' + x + ') + 5 = ' + (4 * x + 5) + ' ft.'] };
  });
  T('b26-t3', ['triangle-garden'], '2.2', 1, function (r) {
    var x = r.i(3, 15), P = 4 * x + 5;
    return { v: { x: x, P: P }, q: 'The garden\'s sides are x + 3, x + 3, and 2x − 1 feet, and its perimeter is ' + P + ' feet. Find x.', ov: { card: 'Perimeter ' + P + ' ft' },
      a: 'x = ' + x, why: '4x + 5 = ' + P + ' → 4x = ' + (P - 5) + ' → x = ' + x + '.',
      w: [['x = ' + rnd((P + 5) / 4, 2), 'Subtract 5.'], ['x = ' + rnd(P / 4, 2), 'Subtract 5 first.'], ['x = ' + (P - 5), 'Then divide by 4.']],
      h: '4x + 5 = ' + P + '.', sol: ['4x = ' + (P - 5) + '.', 'x = ' + x + '.'] };
  });
  T('b26-t4', ['triangle-garden'], '2.3', 2, function (r) {
    return { v: {}, q: 'The garden\'s sides are x + 3, x + 3, and 2x − 1. For what x are all three sides equal?', ov: {},
      a: 'x = 4 (every side is 7)', why: 'x + 3 = 2x − 1 → 4 = x. Each side: 7.',
      w: [['x = 2 (every side is 5)', 'Check: 2(2) − 1 = 3, not 5.'], ['x = 3 (every side is 6)', 'Check: 2(3) − 1 = 5, not 6.'], ['No value works', 'Solve x + 3 = 2x − 1.']],
      h: 'Set x + 3 = 2x − 1.', sol: ['x + 3 = 2x − 1.', '4 = x.', 'Sides: 7, 7, 7.'] };
  });
  T('b26-t5', ['triangle-garden'], '7.1', 1, function (r) {
    var x = r.i(6, 15), sym = r.i(0, 1);
    return { v: { x: x, sym: sym }, q: 'How much longer is the base (2x − 1) than a slanted side (x + 3)?' + (sym ? ' Write it in simplest form.' : ' Use x = ' + x + '.'), ov: sym ? {} : { card: 'x = ' + x },
      a: sym ? 'x − 4' : (x - 4) + ' ft', why: '(2x − 1) − (x + 3) = 2x − 1 − x − 3 = x − 4' + (sym ? '.' : ' = ' + (x - 4) + '.'),
      w: sym ? [['x + 2', 'Subtract BOTH terms of x + 3.'], ['3x + 2', 'Subtract, do not add.'], ['x − 2', '−1 − 3 = −4.']] : [[(x + 2) + ' ft', 'Subtract both terms of x + 3.'], [(3 * x + 2) + ' ft', 'Subtract the sides.'], [(x - 2) + ' ft', '−1 − 3 = −4.']],
      h: 'Distribute the minus.', sol: ['2x − 1 − x − 3.', 'x − 4' + (sym ? '.' : ' = ' + (x - 4) + '.')] };
  });
  T('b26-t6', ['triangle-garden'], '7.2', 2, function (r) {
    return { v: {}, q: 'The base is 2x − 1 and a slanted side is x + 3. Multiply them: (2x − 1)(x + 3).', ov: {},
      a: '2x² + 5x − 3', why: '2x² + 6x − x − 3 = 2x² + 5x − 3.',
      w: [['2x² − 3', 'Include the middle terms 6x and −x.'], ['2x² + 7x − 3', '6x − x = 5x.'], ['2x² + 5x + 3', '(−1)(3) = −3.']],
      h: 'FOIL.', sol: ['2x · x = 2x².', '2x · 3 + (−1)x = 5x.', '(−1)(3) = −3.'] };
  });
  T('b26-c1', ['cardboard-window'], '7.2', 1, function (r) {
    return { v: {}, q: 'The cardboard is (x + 6) by (x + 4). Expand its outer area.', ov: {},
      a: 'x² + 10x + 24', why: 'x² + 4x + 6x + 24 = x² + 10x + 24.',
      w: [['x² + 24', 'Include 4x + 6x.'], ['x² + 10x + 10', '6 × 4 = 24.'], ['2x + 10', 'Multiply, do not add.']],
      h: 'FOIL.', sol: ['x · x = x².', '4x + 6x = 10x.', '6 · 4 = 24.'] };
  });
  T('b26-c2', ['cardboard-window'], '7.2', 1, function (r) {
    return { v: {}, q: 'The window cut out of the cardboard is (x + 2) by x. Write its area.', ov: {},
      a: 'x² + 2x', why: 'x(x + 2) = x² + 2x.',
      w: [['x² + 2', 'Multiply x by 2 too.'], ['2x + 2', 'x · x = x².'], ['x² + 2x + 2', 'There is no constant term.']],
      h: 'Distribute.', sol: ['x · x + x · 2.', 'x² + 2x.'] };
  });
  T('b26-c3', ['cardboard-window'], '7.1', 2, function (r) {
    return { v: {}, q: 'Outer: (x + 6)(x + 4). Window: x(x + 2). Write the area of the cardboard that is left.', ov: {},
      a: '8x + 24', why: '(x² + 10x + 24) − (x² + 2x) = 8x + 24.',
      w: [['12x + 24', 'Subtract 2x, do not add.'], ['2x² + 12x + 24', 'Subtract the window.'], ['8x + 22', 'The window has no constant term.']],
      h: 'Outer − window.', sol: ['x² + 10x + 24 − x² − 2x.', '8x + 24.'] };
  });
  T('b26-c4', ['cardboard-window'], '1.1', 1, function (r) {
    var x = r.i(4, 20);
    return { v: { x: x }, q: 'The cardboard left around the window has area 8x + 24 square inches. Find it when x = ' + x + '.', ov: { card: 'x = ' + x },
      a: (8 * x + 24) + ' in²', why: 'Outer ' + (x + 6) + ' × ' + (x + 4) + ' = ' + (x + 6) * (x + 4) + '; window ' + (x + 2) + ' × ' + x + ' = ' + x * (x + 2) + '; left ' + (8 * x + 24) + '.',
      w: [[(x + 6) * (x + 4) + ' in²', 'Subtract the window.'], [x * (x + 2) + ' in²', 'That is the window.'], [(8 * x + 2) + ' in²', '8(' + x + ') + 24.']],
      h: 'Substitute x = ' + x + '.', sol: ['8(' + x + ') = ' + 8 * x + '.', '+ 24 = ' + (8 * x + 24) + ' in².'] };
  });
  T('b26-c5', ['cardboard-window'], '7.4', 1, function (r) {
    return { v: {}, q: 'Factor the cardboard\'s area, 8x + 24, using the GCF.', ov: {},
      a: '8(x + 3)', why: 'GCF of 8 and 24 is 8: 8x ÷ 8 = x, 24 ÷ 8 = 3.',
      w: [['4(2x + 6)', '4 is a factor, but not the GREATEST.'], ['8(x + 24)', 'Divide 24 by 8 too.'], ['8x(1 + 3)', 'Only 8 divides both terms.']],
      h: 'Greatest common factor.', sol: ['GCF = 8.', '8(x + 3).'] };
  });
  T('b26-c6', ['cardboard-window'], '2.2', 1, function (r) {
    var x = r.i(4, 20), A = 8 * x + 24;
    return { v: { x: x, A: A }, q: 'The cardboard left around the window (area 8x + 24) is ' + A + ' square inches. Find x.', ov: { card: 'Left: ' + A + ' in²' },
      a: 'x = ' + x, why: '8x + 24 = ' + A + ' → 8x = ' + (A - 24) + ' → x = ' + x + '.',
      w: [['x = ' + rnd(A / 8, 2), 'Subtract 24 first.'], ['x = ' + (A - 24), 'Then divide by 8.'], ['x = ' + rnd((A + 24) / 8, 2), 'Subtract 24, do not add.']],
      h: 'Undo + 24, then × 8.', sol: ['8x = ' + (A - 24) + '.', 'x = ' + x + '.'] };
  });
  T('b26-f1', ['photo-frame'], '7.2', 1, function (r) {
    return { v: {}, q: 'The photo is x by (x − 2). Write its area.', ov: {},
      a: 'x² − 2x', why: 'x(x − 2) = x² − 2x.',
      w: [['x² − 2', 'Multiply x by −2 too.'], ['x² + 2x', 'x · (−2) = −2x.'], ['2x − 2', 'x · x = x².']],
      h: 'Distribute.', sol: ['x² − 2x.'] };
  });
  T('b26-f2', ['photo-frame'], '7.1', 2, function (r) {
    return { v: {}, q: 'Outer: (x + 6)(x + 4). Photo: x(x − 2). Write the area of the wooden frame.', ov: {},
      a: '12x + 24', why: '(x² + 10x + 24) − (x² − 2x) = 12x + 24.',
      w: [['8x + 24', '10x − (−2x) = 12x.'], ['2x² + 8x + 24', 'Subtract the photo.'], ['12x + 22', 'The photo has no constant term.']],
      h: 'Outer − photo; watch the signs.', sol: ['x² + 10x + 24 − x² + 2x.', '12x + 24.'] };
  });
  T('b26-f3', ['photo-frame'], '7.4', 1, function (r) {
    return { v: {}, q: 'Factor the frame\'s area, 12x + 24, using the GCF.', ov: {},
      a: '12(x + 2)', why: 'GCF 12: 12x ÷ 12 = x, 24 ÷ 12 = 2.',
      w: [['6(2x + 4)', '6 is not the GREATEST common factor.'], ['12(x + 24)', 'Divide 24 by 12.'], ['3(4x + 8)', 'Use the greatest factor, 12.']],
      h: 'GCF of 12 and 24.', sol: ['GCF = 12.', '12(x + 2).'] };
  });
  T('b26-f4', ['photo-frame'], '1.1', 1, function (r) {
    var x = r.i(5, 20);
    return { v: { x: x }, q: 'The frame\'s area is 12x + 24 square inches. Find it when x = ' + x + '.', ov: { card: 'x = ' + x },
      a: (12 * x + 24) + ' in²', why: 'Outer ' + (x + 6) * (x + 4) + ' − photo ' + x * (x - 2) + ' = ' + (12 * x + 24) + '.',
      w: [[(x + 6) * (x + 4) + ' in²', 'Subtract the photo.'], [x * (x - 2) + ' in²', 'That is the photo.'], [(12 * x + 2) + ' in²', '12(' + x + ') + 24.']],
      h: 'Substitute.', sol: ['12(' + x + ') + 24 = ' + (12 * x + 24) + ' in².'] };
  });
  T('b26-f5', ['photo-frame'], '1.1', 1, function (r) {
    var x = r.i(5, 20);
    return { v: { x: x }, q: 'The photo is x by (x − 2) inches. What is its area when x = ' + x + '?', ov: { card: 'x = ' + x },
      a: x * (x - 2) + ' in²', why: x + ' × ' + (x - 2) + ' = ' + x * (x - 2) + '.',
      w: [[(x + 6) * (x + 4) + ' in²', 'That is the outer rectangle.'], [(x * x - 2) + ' in²', x + ' × ' + (x - 2) + '.'], [(4 * x - 4) + ' in²', 'That is the perimeter.']],
      h: 'Length × width.', sol: [x + ' − 2 = ' + (x - 2) + '.', x + ' × ' + (x - 2) + ' = ' + x * (x - 2) + '.'] };
  });
  T('b26-f6', ['photo-frame'], '2.2', 2, function (r) {
    var x = r.i(5, 20), A = 12 * x + 24;
    return { v: { x: x, A: A }, q: 'The wood in the frame (area 12x + 24) covers ' + A + ' square inches. How wide is the photo (x)?', ov: { card: 'Frame: ' + A + ' in²' },
      a: 'x = ' + x + ' in', why: '12x + 24 = ' + A + ' → 12x = ' + (A - 24) + ' → x = ' + x + '.',
      w: [['x = ' + rnd(A / 12, 2) + ' in', 'Subtract 24 first.'], ['x = ' + (x - 2) + ' in', 'That is the photo\'s height.'], ['x = ' + (x + 6) + ' in', 'That is the outer width.']],
      h: 'Solve 12x + 24 = ' + A + '.', sol: ['12x = ' + (A - 24) + '.', 'x = ' + x + '.'] };
  });
  T('b26-p1', ['poster-wall'], '7.2', 1, function (r) {
    return { v: {}, q: 'A poster is (x + 4) by (x + 2). Expand its area.', ov: {},
      a: 'x² + 6x + 8', why: 'x² + 2x + 4x + 8.',
      w: [['x² + 8', 'Include 2x + 4x.'], ['x² + 6x + 6', '4 × 2 = 8.'], ['2x + 6', 'Multiply, do not add.']],
      h: 'FOIL.', sol: ['x² + 2x + 4x + 8.', 'x² + 6x + 8.'] };
  });
  T('b26-p2', ['poster-wall'], '7.1', 1, function (r) {
    return { v: {}, q: 'A poster is (x + 4) by (x + 2). Write its perimeter.', ov: {},
      a: '4x + 12', why: '2(x + 4) + 2(x + 2) = 4x + 12.',
      w: [['2x + 6', 'Count all four sides.'], ['x² + 6x + 8', 'That is the area.'], ['4x + 6', '2 · 4 + 2 · 2 = 12.']],
      h: 'Add all four sides.', sol: ['2(x + 4) = 2x + 8.', '2(x + 2) = 2x + 4.', '4x + 12.'] };
  });
  T('b26-p3', ['poster-wall'], '7.5', 1, function (r) {
    return { v: {}, q: 'A poster\'s area is x² + 6x + 8. Factor it to find its sides.', ov: {},
      a: '(x + 2)(x + 4)', why: '2 · 4 = 8 and 2 + 4 = 6.',
      w: [['(x + 1)(x + 8)', '1 + 8 = 9, not 6.'], ['(x + 6)(x + 8)', 'Find numbers that multiply to 8 and add to 6.'], ['(x − 2)(x − 4)', 'The signs are +.']],
      h: 'Multiply to 8, add to 6.', sol: ['2 · 4 = 8; 2 + 4 = 6.', '(x + 2)(x + 4).'] };
  });
  T('b26-p4', ['poster-wall'], '1.1', 1, function (r) {
    var x = r.i(10, 30);
    return { v: { x: x }, q: 'The poster is (x + 4) by (x + 2) inches. What is its area when x = ' + x + '?', ov: { card: 'x = ' + x },
      a: (x + 4) * (x + 2) + ' in²', why: (x + 4) + ' × ' + (x + 2) + ' = ' + (x + 4) * (x + 2) + '.',
      w: [[(x * x + 8) + ' in²', 'Include the 6x.'], [(4 * x + 12) + ' in²', 'That is the perimeter.'], [(x * x + 6 * x) + ' in²', 'Add 8.']],
      h: 'Multiply the sides.', sol: [(x + 4) + ' × ' + (x + 2) + ' = ' + (x + 4) * (x + 2) + ' in².'] };
  });
  T('b26-p5', ['poster-wall'], '8.3', 2, function (r) {
    var x = r.i(6, 30), A = (x + 4) * (x + 2);
    return { v: { x: x, A: A }, q: 'A poster that is (x + 4) by (x + 2) inches has area ' + A + ' square inches. Find x.', ov: { card: 'Area ' + A + ' in²' },
      a: 'x = ' + x, why: x + ' + 4 = ' + (x + 4) + ' and ' + x + ' + 2 = ' + (x + 2) + '; ' + (x + 4) + ' × ' + (x + 2) + ' = ' + A + '. (The other root is negative.)',
      w: [['x = ' + (x + 2), 'Then the sides would be ' + (x + 6) + ' × ' + (x + 4) + '.'], ['x = ' + rnd(Math.sqrt(A), 2), 'That makes a square; the sides differ by 2.'], ['x = −' + (x + 6), 'A length cannot be negative.']],
      h: 'x² + 6x + 8 = ' + A + '.', sol: ['x² + 6x + ' + (8 - A) + ' = 0.', '(x − ' + x + ')(x + ' + (x + 6) + ') = 0.', 'x = ' + x + '.'] };
  });
  T('b26-p6', ['poster-wall'], '2.2', 1, function (r) {
    var x = r.i(8, 30), P = 4 * x + 12;
    return { v: { x: x, P: P }, q: 'The (x + 4) by (x + 2) poster has a perimeter of ' + P + ' inches. Find x.', ov: { card: 'Perimeter ' + P + ' in' },
      a: 'x = ' + x, why: '4x + 12 = ' + P + ' → x = ' + x + '.',
      w: [['x = ' + rnd(P / 4, 2), 'Subtract 12 first.'], ['x = ' + rnd((P - 6) / 2, 2), 'Perimeter counts all 4 sides: 4x + 12.'], ['x = ' + (x + 4), 'That is the longer side.']],
      h: '4x + 12 = ' + P + '.', sol: ['4x = ' + (P - 12) + '.', 'x = ' + x + '.'] };
  });
  T('b26-g1', ['garden-path-around'], '7.3', 1, function (r) {
    var w = r.i(1, 5);
    return { v: { w: w }, q: 'A square garden has side x feet and a path ' + w + ' ft wide all around (w = ' + w + '). Expand the total area (x + ' + 2 * w + ')².', ov: { card: 'w = ' + w + ' ft' },
      a: poly(1, 4 * w, 4 * w * w), why: '(x + ' + 2 * w + ')² = x² + 2(' + 2 * w + ')x + ' + 2 * w + '² = ' + poly(1, 4 * w, 4 * w * w) + '.',
      w: [[poly(1, 0, 4 * w * w), 'Do not forget the middle term.'], [poly(1, 2 * w, 4 * w * w), 'The middle term is 2 · ' + 2 * w + 'x.'], [poly(1, 4 * w, 2 * w), 'Square ' + 2 * w + '.']],
      h: '(a + b)² = a² + 2ab + b².', sol: ['a = x, b = ' + 2 * w + '.', poly(1, 4 * w, 4 * w * w) + '.'] };
  });
  T('b26-g2', ['garden-path-around'], '7.1', 2, function (r) {
    var w = r.i(1, 5);
    return { v: { w: w }, q: 'With w = ' + w + ', the total area is (x + ' + 2 * w + ')² and the garden is x². Write the area of the path alone.', ov: { card: 'w = ' + w + ' ft' },
      a: poly(0, 4 * w, 4 * w * w), why: poly(1, 4 * w, 4 * w * w) + ' − x² = ' + poly(0, 4 * w, 4 * w * w) + '.',
      w: [[String(4 * w * w), 'Keep the ' + 4 * w + 'x term.'], [poly(1, 4 * w, 4 * w * w), 'Subtract the garden, x².'], [poly(0, 2 * w, w * w), 'Expand (x + ' + 2 * w + ')² first.']],
      h: 'Total − garden.', sol: ['(x + ' + 2 * w + ')² = ' + poly(1, 4 * w, 4 * w * w) + '.', '− x² → ' + poly(0, 4 * w, 4 * w * w) + '.'] };
  });
  T('b26-g3', ['garden-path-around'], '7.4', 1, function (r) {
    var w = r.i(2, 5), g = 4 * w;
    return { v: { w: w }, q: 'With w = ' + w + ', the path\'s area is ' + poly(0, 4 * w, 4 * w * w) + '. Factor it using the GCF.', ov: { card: 'w = ' + w + ' ft' },
      a: g + '(x + ' + w + ')', why: 'GCF ' + g + ': ' + 4 * w + 'x ÷ ' + g + ' = x; ' + 4 * w * w + ' ÷ ' + g + ' = ' + w + '.',
      w: [[g + '(x + ' + 4 * w * w + ')', 'Divide ' + 4 * w * w + ' by ' + g + ' too.'], ['4(' + w + 'x + ' + w * w + ')', '4 is not the GREATEST common factor.'], [w + '(4x + ' + 4 * w + ')', 'Pull out the greatest factor, ' + g + '.']],
      h: 'GCF of both terms.', sol: ['GCF = ' + g + '.', g + '(x + ' + w + ').'] };
  });
  T('b26-g4', ['garden-path-around'], '8.4', 2, function (r) {
    var w = r.i(1, 4), x = r.i(5, 20), A = (x + 2 * w) * (x + 2 * w);
    return { v: { w: w, x: x, A: A }, q: 'The garden plus a ' + w + '-ft path (w = ' + w + ') covers ' + A + ' square feet. How long is the garden\'s side, x?', ov: { card: ['w = ' + w + ' ft', 'Total ' + A + ' ft²'] },
      a: x + ' ft', why: '(x + ' + 2 * w + ')² = ' + A + ' → x + ' + 2 * w + ' = ' + (x + 2 * w) + ' → x = ' + x + '.',
      w: [[(x + 2 * w) + ' ft', 'That is the whole side with the path.'], [(x + w) + ' ft', 'The path is on BOTH sides: subtract 2w.'], [rnd(A / 4, 1) + ' ft', 'Take the square root.']],
      h: 'Square root, then subtract ' + 2 * w + '.', sol: ['√' + A + ' = ' + (x + 2 * w) + '.', (x + 2 * w) + ' − ' + 2 * w + ' = ' + x + '.'] };
  });
  T('b26-g5', ['garden-path-around'], '1.1', 1, function (r) {
    var w = r.i(1, 4), x = r.i(5, 20);
    return { v: { w: w, x: x }, q: 'The garden is ' + x + ' ft on a side with a ' + w + '-ft path all around (x = ' + x + ', w = ' + w + '). What is the area of the path?', ov: { card: ['x = ' + x + ' ft', 'w = ' + w + ' ft'] },
      a: ((x + 2 * w) * (x + 2 * w) - x * x) + ' ft²', why: (x + 2 * w) + '² − ' + x + '² = ' + (x + 2 * w) * (x + 2 * w) + ' − ' + x * x + '.',
      w: [[(x + 2 * w) * (x + 2 * w) + ' ft²', 'Subtract the garden.'], [((x + w) * (x + w) - x * x) + ' ft²', 'The outer side is x + 2w.'], [(4 * x * w) + ' ft²', 'Include the corners: + 4w².']],
      h: 'Outer square − garden.', sol: ['Outer: ' + (x + 2 * w) + '² = ' + (x + 2 * w) * (x + 2 * w) + '.', '− ' + x * x + ' = ' + ((x + 2 * w) * (x + 2 * w) - x * x) + '.'] };
  });
  T('b26-g6', ['garden-path-around'], '7.3', 1, function (r) {
    var w = r.i(1, 4);
    return { v: { w: w }, q: 'A student says (x + ' + 2 * w + ')² = x² + ' + 4 * w * w + '. Is that right?', ov: { card: 'w = ' + w + ' ft' },
      a: 'No: it is missing the middle term ' + 4 * w + 'x', why: '(x + ' + 2 * w + ')² = ' + poly(1, 4 * w, 4 * w * w) + '. The ' + 4 * w + 'x is the two side strips.',
      w: [['Yes: square each term', 'Squaring a sum is not squaring each term.'], ['No: it should be x² + ' + 2 * w * 2, 'Square ' + 2 * w + ': ' + 4 * w * w + ' is right.'], ['Yes, when x is big', 'It is wrong for every positive x.']],
      h: 'Expand (x + ' + 2 * w + ')(x + ' + 2 * w + ').', sol: ['x² + ' + 2 * w + 'x + ' + 2 * w + 'x + ' + 4 * w * w + '.', poly(1, 4 * w, 4 * w * w) + '.'] };
  });
  function patOv(w, side) { return { top: 'x', left: 'x', addR: 'w = ' + w, addB: 'w = ' + w, side: side || 'x + ' + w }; }
  T('b26-q1', ['patio-bigger'], '7.3', 1, function (r) {
    var w = r.i(2, 6);
    return { v: { w: w }, q: 'A square patio (side x) is made ' + w + ' ft longer on two sides, so the new side is x + ' + w + '. Expand the new area.', ov: patOv(w),
      a: poly(1, 2 * w, w * w), why: '(x + ' + w + ')² = x² + ' + 2 * w + 'x + ' + w * w + '.',
      w: [[poly(1, 0, w * w), 'Include the two strips: ' + 2 * w + 'x.'], [poly(1, w, w * w), 'There are two strips, so 2 · ' + w + 'x.'], [poly(1, 2 * w, 2 * w), w + '² = ' + w * w + '.']],
      h: '(a + b)² = a² + 2ab + b².', sol: ['x² + 2(' + w + ')x + ' + w + '².', poly(1, 2 * w, w * w) + '.'] };
  });
  T('b26-q2', ['patio-bigger'], '7.1', 1, function (r) {
    var w = r.i(2, 6);
    return { v: { w: w }, q: 'The patio grows from x by x to (x + ' + w + ') by (x + ' + w + '). Write the area of the NEW pavers (the light L-shape).', ov: patOv(w),
      a: poly(0, 2 * w, w * w), why: poly(1, 2 * w, w * w) + ' − x² = ' + poly(0, 2 * w, w * w) + '.',
      w: [[poly(0, w, w * w), 'Two strips of ' + w + 'x.'], [poly(1, 2 * w, w * w), 'Subtract the old patio.'], [poly(0, 2 * w, 0), 'Add the corner square, ' + w * w + '.']],
      h: 'New − old.', sol: ['(x + ' + w + ')² − x².', poly(0, 2 * w, w * w) + '.'] };
  });
  T('b26-q3', ['patio-bigger'], '7.4', 1, function (r) {
    var w = r.i(2, 6);
    return { v: { w: w }, q: 'With w = ' + w + ', the new pavers have area ' + poly(0, 2 * w, w * w) + '. Factor out the GCF.', ov: patOv(w),
      a: w + '(2x + ' + w + ')', why: 'GCF ' + w + ': ' + 2 * w + 'x ÷ ' + w + ' = 2x; ' + w * w + ' ÷ ' + w + ' = ' + w + '.',
      w: [[w + '(2x + ' + w * w + ')', 'Divide ' + w * w + ' by ' + w + '.'], [2 * w + '(x + ' + w * w + ')', w * w + ' is not divisible by ' + 2 * w + ' that way.'], ['(x + ' + w + ')²', 'That is the whole patio.']],
      h: 'GCF of ' + 2 * w + ' and ' + w * w + '.', sol: ['GCF = ' + w + '.', w + '(2x + ' + w + ').'] };
  });
  T('b26-q4', ['patio-bigger'], '8.4', 2, function (r) {
    var w = r.i(2, 6), x = r.i(8, 20), A = (x + w) * (x + w);
    return { v: { w: w, x: x, A: A }, q: 'After adding ' + w + ' ft on two sides, the patio covers ' + A + ' square feet. How long was the old side x?', ov: patOv(w, A + ' ft² in all'),
      a: x + ' ft', why: '(x + ' + w + ')² = ' + A + ' → x + ' + w + ' = ' + (x + w) + ' → x = ' + x + '.',
      w: [[(x + w) + ' ft', 'That is the new side.'], [(x - w) + ' ft', 'Subtract ' + w + ' only once.'], [rnd(A / 4, 1) + ' ft', 'Take the square root.']],
      h: 'Square root, then subtract ' + w + '.', sol: ['√' + A + ' = ' + (x + w) + '.', 'x = ' + x + '.'] };
  });
  T('b26-q5', ['patio-bigger'], '1.1', 1, function (r) {
    var w = r.i(2, 6), x = r.i(8, 20), add = 2 * w * x + w * w;
    return { v: { w: w, x: x }, q: 'The old patio is ' + x + ' ft square (x = ' + x + '). It grows ' + w + ' ft on two sides. How many square feet of new pavers are needed?', ov: patOv(w, 'x = ' + x),
      a: add + ' ft²', why: '2(' + w + ')(' + x + ') + ' + w + '² = ' + 2 * w * x + ' + ' + w * w + ' = ' + add + '.',
      w: [[(2 * w * x) + ' ft²', 'Add the corner square, ' + w * w + '.'], [(x + w) * (x + w) + ' ft²', 'That is the whole new patio.'], [(w * x + w * w) + ' ft²', 'There are two strips.']],
      h: 'New − old, or 2wx + w².', sol: [(x + w) + '² − ' + x + '² = ' + (x + w) * (x + w) + ' − ' + x * x + '.', '= ' + add + ' ft².'] };
  });
  T('b26-q6', ['patio-bigger'], '1.1', 1, function (r) {
    var w = r.i(2, 6), x = r.i(8, 20);
    return { v: { w: w, x: x }, q: 'The old ' + x + '-ft square patio (x = ' + x + ') grows ' + w + ' ft on two sides. How much longer is the new perimeter than the old?', ov: patOv(w, 'x = ' + x),
      a: 4 * w + ' ft', why: 'New 4(' + (x + w) + ') = ' + 4 * (x + w) + '; old 4(' + x + ') = ' + 4 * x + '; difference ' + 4 * w + '.',
      w: [[2 * w + ' ft', 'Each of the 4 sides grows by ' + w + '.'], [4 * (x + w) + ' ft', 'That is the new perimeter.'], [(2 * w * x + w * w) + ' ft', 'That is the new area.']],
      h: 'New − old perimeter.', sol: ['4(x + ' + w + ') − 4x = ' + 4 * w + '.'] };
  });

  /* ================= BANK 16 (batch 27): drone, garden bed, lawn extension, ball toss, drone arc, shed, square picture, court ================= */
  function tq(a, b, c, v) { v = v || 't'; return poly(a, b, c).replace(/x/g, v); }
  function drV(r) { return { a: r.p([2, 4]), T: r.p([4, 6, 8, 10]) }; }
  function drCard(D) { return { card: 'h(t) = ' + D.a + 't(' + D.T + ' − t)' }; }
  function drPts(D) { var o = []; for (var t = 0; t <= D.T; t++) o.push(t + ':' + (t === D.T / 2 ? '?' : D.a * t * (D.T - t))); return o; }
  var DRN = 'A made-up flight plan; heights in feet, time in seconds.';
  T('b27-d1', ['drone-launch'], '7.4', 1, function (r) {
    var D = drV(r), aT = D.a * D.T;
    return { v: D, q: 'A drone\'s height is h(t) = −' + D.a + 't² + ' + aT + 't. Factor it completely.', ov: { card: 'h(t) = −' + D.a + 't² + ' + aT + 't' }, note: DRN,
      a: D.a + 't(' + D.T + ' − t)', why: 'GCF ' + D.a + 't: −' + D.a + 't² ÷ ' + D.a + 't = −t; ' + aT + 't ÷ ' + D.a + 't = ' + D.T + '.',
      w: [['t(' + aT + ' − ' + D.a + 't)', 'Not complete: ' + D.a + ' is still common.'], [D.a + 't(' + D.T + ' + t)', 'The t² term is negative.'], [D.a + '(' + D.T + 't − t)', 'Pull out t too.']],
      h: 'GCF of both terms.', sol: ['GCF = ' + D.a + 't.', D.a + 't(' + D.T + ' − t).'] };
  });
  T('b27-d2', ['drone-launch'], '8.3', 1, function (r) {
    var D = drV(r);
    return { v: D, q: 'A drone\'s height is h(t) = ' + D.a + 't(' + D.T + ' − t). When does it land again (after t = 0)?', ov: drCard(D), note: DRN,
      a: D.T + ' seconds', why: 'h = 0 when t = 0 or ' + D.T + ' − t = 0, so t = ' + D.T + '.',
      w: [[D.T / 2 + ' seconds', 'That is when it is highest.'], [D.a + ' seconds', D.a + ' is never 0; set each factor with t to 0.'], [D.a * D.T + ' seconds', 'Set ' + D.T + ' − t = 0.']],
      h: 'Zero-product property.', sol: ['t = 0 or t = ' + D.T + '.', 'Lands at ' + D.T + ' s.'] };
  });
  T('b27-d3', ['drone-launch'], '8.1', 1, function (r) {
    var D = drV(r);
    return { v: D, q: 'A drone\'s height is h(t) = ' + D.a + 't(' + D.T + ' − t). At what time is it highest?', ov: drCard(D), note: DRN,
      a: D.T / 2 + ' seconds', why: 'The zeros are 0 and ' + D.T + '; the top is halfway: ' + D.T / 2 + '.',
      w: [[D.T + ' seconds', 'That is when it lands.'], [D.T / 4 + ' seconds', 'Halfway between 0 and ' + D.T + '.'], [D.a * D.T / 2 + ' seconds', 'Average the zeros: (0 + ' + D.T + ') ÷ 2.']],
      h: 'Halfway between the zeros.', sol: ['Zeros 0 and ' + D.T + '.', 't = ' + D.T / 2 + '.'] };
  });
  T('b27-d4', ['drone-launch'], '8.1', 2, function (r) {
    var D = drV(r), m = D.a * D.T * D.T / 4;
    return { v: D, q: 'A drone\'s height is h(t) = ' + D.a + 't(' + D.T + ' − t). What is its greatest height?', ov: drCard(D), note: DRN,
      a: m + ' ft', why: 'At t = ' + D.T / 2 + ': ' + D.a + '(' + D.T / 2 + ')(' + D.T / 2 + ') = ' + m + '.',
      w: [[D.a * D.T * D.T + ' ft', 'Use t = ' + D.T / 2 + ', the top.'], [D.T / 2 + ' ft', 'That is the time of the top.'], [D.a * D.T / 2 + ' ft', 'Multiply all three: ' + D.a + ' · ' + D.T / 2 + ' · ' + D.T / 2 + '.']],
      h: 'Plug in the top time.', sol: ['t = ' + D.T / 2 + '.', 'h = ' + m + ' ft.'] };
  });
  T('b27-d5', ['drone-launch'], '8.1', 1, function (r) {
    var D = drV(r);
    return { v: D, q: 'The graph shows a drone\'s height each second (the top is hidden). The path is symmetric. At what time is it highest?', ov: { chart: ['curve', 'Height (ft)', 'Time (s)'].concat(drPts(D)) }, note: DRN,
      a: D.T / 2 + ' seconds', why: 'Matching heights sit the same distance from the middle; the middle is t = ' + D.T / 2 + '.',
      w: [[D.T + ' seconds', 'That is when it lands (height 0).'], [(D.T / 2 + 1) + ' seconds', 'Check: heights at ' + (D.T / 2 - 1) + ' and ' + (D.T / 2 + 1) + ' match.'], [D.T / 4 + ' seconds', 'Look for the line of symmetry.']],
      h: 'Find the line of symmetry.', sol: ['h(0) = h(' + D.T + ') = 0.', 'Middle: t = ' + D.T / 2 + '.'] };
  });
  T('b27-d6', ['drone-launch'], '8.2', 2, function (r) {
    var D = drV(r), m = D.a * D.T * D.T / 4;
    return { v: D, q: 'The graph shows h(t) = ' + D.a + 't(' + D.T + ' − t) each second, with the top hidden. How high is the top?', ov: { chart: ['curve', 'Height (ft)', 'Time (s)'].concat(drPts(D)) }, note: DRN,
      a: m + ' ft', why: 'Top at t = ' + D.T / 2 + ': ' + D.a + '(' + D.T / 2 + ')(' + D.T / 2 + ') = ' + m + '.',
      w: [[D.a * (D.T / 2 - 1) * (D.T / 2 + 1) + ' ft', 'That is t = ' + (D.T / 2 - 1) + ', not the top.'], [D.T / 2 + ' ft', 'That is the time, not the height.'], [D.a * D.T * D.T + ' ft', 'Use t = ' + D.T / 2 + '.']],
      h: 'Plug in the middle time.', sol: ['t = ' + D.T / 2 + '.', D.a + ' · ' + D.T / 2 + ' · ' + D.T / 2 + ' = ' + m + '.'] };
  });
  T('b27-d7', ['drone-launch'], '8.3', 2, function (r) {
    var D = drV(r), t1 = r.i(1, D.T / 2 - 1), H = D.a * t1 * (D.T - t1);
    return { v: { a: D.a, T: D.T, H: H }, q: 'A drone\'s height is h(t) = ' + D.a + 't(' + D.T + ' − t). At what times is it ' + H + ' ft high?', ov: drCard(D), note: DRN,
      a: 't = ' + t1 + ' and t = ' + (D.T - t1), why: D.a + 't(' + D.T + ' − t) = ' + H + ' → t² − ' + D.T + 't + ' + H / D.a + ' = 0 → (t − ' + t1 + ')(t − ' + (D.T - t1) + ') = 0.',
      w: [['t = ' + t1 + ' only', 'It passes that height going up AND coming down.'], ['t = ' + (D.T - t1) + ' only', 'It is there twice.'], ['t = ' + D.T / 2, 'That is the top.']],
      h: 'Set h(t) = ' + H + ' and factor.', sol: ['t² − ' + D.T + 't + ' + H / D.a + ' = 0.', 't = ' + t1 + ' or ' + (D.T - t1) + '.'] };
  });
  T('b27-d8', ['drone-launch'], '8.2', 1, function (r) {
    var D = drV(r), k = r.i(1, D.T - 1);
    return { v: { a: D.a, T: D.T, k: k }, q: 'A drone\'s height is h(t) = ' + D.a + 't(' + D.T + ' − t). Find h(' + k + ').', ov: drCard(D), note: DRN,
      a: D.a * k * (D.T - k) + ' ft', why: D.a + ' · ' + k + ' · ' + (D.T - k) + ' = ' + D.a * k * (D.T - k) + '.',
      w: [[D.a * k * D.T + ' ft', 'Compute ' + D.T + ' − ' + k + ' first.'], [k * (D.T - k) + ' ft', 'Multiply by ' + D.a + ' too.'], [(D.a * k - D.T + k) + ' ft', 'Multiply the factors.']],
      h: 'Substitute t = ' + k + '.', sol: [D.T + ' − ' + k + ' = ' + (D.T - k) + '.', D.a + ' · ' + k + ' · ' + (D.T - k) + ' = ' + D.a * k * (D.T - k) + '.'] };
  });
  function gdV(r) { var p = r.i(3, 9), q = r.i(1, 6); return p === q ? null : { p: p, q: q }; }
  function gdOv(G, more) { var o = { top: 'x + ' + G.p, left: 'x + ' + G.q }; if (more) o.card = more; return o; }
  T('b27-g1', ['rectangular-garden'], '7.2', 1, function (r) {
    var G = gdV(r); if (!G) return null;
    return { v: G, q: 'A garden bed is (x + ' + G.p + ') by (x + ' + G.q + ') feet. Expand its area.', ov: gdOv(G),
      a: poly(1, G.p + G.q, G.p * G.q), why: 'x² + ' + G.q + 'x + ' + G.p + 'x + ' + G.p * G.q + '.',
      w: [[poly(1, 0, G.p * G.q), 'Include the middle terms.'], [poly(1, G.p * G.q, G.p + G.q), 'The numbers ADD for the x term, MULTIPLY for the constant.'], [poly(0, 2, G.p + G.q), 'x · x = x².']],
      h: 'FOIL.', sol: ['x² + ' + (G.p + G.q) + 'x + ' + G.p * G.q + '.'] };
  });
  T('b27-g2', ['rectangular-garden'], '7.5', 1, function (r) {
    var G = gdV(r); if (!G) return null;
    return { v: G, q: 'A garden bed has area ' + poly(1, G.p + G.q, G.p * G.q) + ' square feet. Factor to find its side lengths.', ov: { card: 'Area ' + poly(1, G.p + G.q, G.p * G.q) },
      a: '(x + ' + Math.min(G.p, G.q) + ')(x + ' + Math.max(G.p, G.q) + ')', why: Math.min(G.p, G.q) + ' · ' + Math.max(G.p, G.q) + ' = ' + G.p * G.q + '; sum ' + (G.p + G.q) + '.',
      w: [['(x + 1)(x + ' + G.p * G.q + ')', '1 + ' + G.p * G.q + ' ≠ ' + (G.p + G.q) + '.'], ['(x + ' + (G.p + G.q) + ')(x + ' + G.p * G.q + ')', 'Find two numbers that multiply to ' + G.p * G.q + '.'], ['(x − ' + Math.min(G.p, G.q) + ')(x − ' + Math.max(G.p, G.q) + ')', 'Both signs are +.']],
      h: 'Multiply to ' + G.p * G.q + ', add to ' + (G.p + G.q) + '.', sol: ['(x + ' + Math.min(G.p, G.q) + ')(x + ' + Math.max(G.p, G.q) + ').'] };
  });
  T('b27-g3', ['rectangular-garden'], '1.1', 1, function (r) {
    var G = gdV(r); if (!G) return null; var x = r.i(4, 20);
    return { v: { p: G.p, q: G.q, x: x }, q: 'The bed is (x + ' + G.p + ') by (x + ' + G.q + ') feet. Find its area when x = ' + x + '.', ov: gdOv(G, 'x = ' + x),
      a: (x + G.p) * (x + G.q) + ' ft²', why: (x + G.p) + ' × ' + (x + G.q) + ' = ' + (x + G.p) * (x + G.q) + '.',
      w: [[(x * x + G.p * G.q) + ' ft²', 'Include the middle terms.'], [2 * (2 * x + G.p + G.q) + ' ft²', 'That is the perimeter.'], [(x + G.p) * x + ' ft²', 'The width is ' + (x + G.q) + '.']],
      h: 'Length × width.', sol: [(x + G.p) + ' × ' + (x + G.q) + ' = ' + (x + G.p) * (x + G.q) + '.'] };
  });
  T('b27-g4', ['rectangular-garden'], '7.1', 1, function (r) {
    var G = gdV(r); if (!G) return null;
    return { v: G, q: 'The bed is (x + ' + G.p + ') by (x + ' + G.q + ') feet. Write the length of edging needed to go all the way around.', ov: gdOv(G),
      a: poly(0, 4, 2 * (G.p + G.q)), why: '2(x + ' + G.p + ') + 2(x + ' + G.q + ') = ' + poly(0, 4, 2 * (G.p + G.q)) + '.',
      w: [[poly(0, 2, G.p + G.q), 'Count all four sides.'], [poly(1, G.p + G.q, G.p * G.q), 'That is the area.'], [poly(0, 4, G.p + G.q), 'Each number appears twice.']],
      h: 'Perimeter = 2L + 2W.', sol: ['2x + ' + 2 * G.p + ' + 2x + ' + 2 * G.q + '.', poly(0, 4, 2 * (G.p + G.q)) + '.'] };
  });
  T('b27-g5', ['rectangular-garden'], '8.3', 2, function (r) {
    var G = gdV(r); if (!G) return null; var x = r.i(3, 15), A = (x + G.p) * (x + G.q);
    return { v: { p: G.p, q: G.q, A: A }, q: 'A (x + ' + G.p + ') by (x + ' + G.q + ') bed has area ' + A + ' square feet. Find x.', ov: gdOv(G, 'Area ' + A + ' ft²'),
      a: 'x = ' + x, why: '(' + (x + G.p) + ')(' + (x + G.q) + ') = ' + A + '. The other solution is negative.',
      w: [['x = ' + (x + 1), 'Check: ' + (x + 1 + G.p) * (x + 1 + G.q) + '.'], ['x = ' + rnd(Math.sqrt(A), 2), 'The bed is not a square.'], ['x = −' + (x + G.p + G.q), 'A length cannot be negative.']],
      h: 'x² + ' + (G.p + G.q) + 'x + ' + G.p * G.q + ' = ' + A + '.', sol: ['x² + ' + (G.p + G.q) + 'x − ' + (A - G.p * G.q) + ' = 0.', '(x − ' + x + ')(x + ' + (x + G.p + G.q) + ') = 0.', 'x = ' + x + '.'] };
  });
  T('b27-g6', ['rectangular-garden'], '7.1', 2, function (r) {
    var G = gdV(r); if (!G) return null;
    return { v: G, q: 'The bed is (x + ' + G.p + ') by (x + ' + G.q + '). If x grows by 1 foot, how much does the area grow? Write it in terms of x.', ov: gdOv(G),
      a: poly(0, 2, G.p + G.q + 1), why: '(x + ' + (G.p + 1) + ')(x + ' + (G.q + 1) + ') − (x + ' + G.p + ')(x + ' + G.q + ') = ' + poly(0, 2, G.p + G.q + 1) + '.',
      w: [['1', 'Both sides grow, so the area grows more than 1.'], [poly(0, 2, G.p + G.q), 'Include the 1 × 1 corner.'], [poly(0, 1, G.p + G.q + 1), 'Each side adds a strip: 2x.']],
      h: 'New area − old area.', sol: ['New: ' + poly(1, G.p + G.q + 2, (G.p + 1) * (G.q + 1)) + '.', 'Old: ' + poly(1, G.p + G.q, G.p * G.q) + '.', 'Difference: ' + poly(0, 2, G.p + G.q + 1) + '.'] };
  });
  function lwV(r) { return { p: r.p([4, 6, 8]), a: r.i(2, 5), b: r.i(2, 4) }; }
  function lwOv(L) { return { W: 'x + ' + L.p, H: 'x', A: String(L.a), B: String(L.b) }; }
  T('b27-l1', ['lawn-extension'], '7.2', 1, function (r) {
    var L = lwV(r), w = L.p + L.a;
    return { v: L, q: 'A lawn is (x + ' + L.p + ') by x feet. It gets ' + L.a + ' ft longer and ' + L.b + ' ft deeper (the dashed strips). Expand the new area.', ov: lwOv(L),
      a: poly(1, w + L.b, w * L.b), why: '(x + ' + w + ')(x + ' + L.b + ') = ' + poly(1, w + L.b, w * L.b) + '.',
      w: [[poly(1, L.p + L.b, L.p * L.b), 'Add the ' + L.a + ' ft to the length too.'], [poly(1, w, 0), 'That is the old depth.'], [poly(1, w + L.b, w + L.b), 'Multiply ' + w + ' × ' + L.b + '.']],
      h: 'New sides: x + ' + w + ' and x + ' + L.b + '.', sol: ['(x + ' + w + ')(x + ' + L.b + ').', poly(1, w + L.b, w * L.b) + '.'] };
  });
  T('b27-l2', ['lawn-extension'], '7.1', 2, function (r) {
    var L = lwV(r), w = L.p + L.a;
    return { v: L, q: 'The lawn grows ' + L.a + ' ft longer and ' + L.b + ' ft deeper: from (x + ' + L.p + ') by x to (x + ' + w + ') by (x + ' + L.b + '). Write the area of the added strips.', ov: lwOv(L),
      a: poly(0, L.a + L.b, w * L.b), why: poly(1, w + L.b, w * L.b) + ' − (' + poly(1, L.p, 0) + ') = ' + poly(0, L.a + L.b, w * L.b) + '.',
      w: [[poly(0, L.a + L.b, L.a * L.b), 'The bottom strip is (x + ' + w + ') long.'], [poly(1, w + L.b, w * L.b), 'Subtract the old lawn.'], [poly(0, L.a + L.b, 0), 'Keep the constant ' + w * L.b + '.']],
      h: 'New − old.', sol: ['New: ' + poly(1, w + L.b, w * L.b) + '.', 'Old: ' + poly(1, L.p, 0) + '.', 'Added: ' + poly(0, L.a + L.b, w * L.b) + '.'] };
  });
  T('b27-l3', ['lawn-extension'], '1.1', 1, function (r) {
    var L = lwV(r), w = L.p + L.a, x = r.i(10, 30), add = (x + w) * (x + L.b) - x * (x + L.p);
    return { v: { p: L.p, a: L.a, b: L.b, x: x }, q: 'The lawn is (x + ' + L.p + ') by x with x = ' + x + '. It grows ' + L.a + ' ft longer and ' + L.b + ' ft deeper. How many square feet of new sod are needed?', ov: lwOv(L),
      a: add + ' ft²', why: 'New ' + (x + w) + ' × ' + (x + L.b) + ' = ' + (x + w) * (x + L.b) + '; old ' + (x + L.p) + ' × ' + x + ' = ' + x * (x + L.p) + '.',
      w: [[(x + w) * (x + L.b) + ' ft²', 'Subtract the old lawn.'], [(L.a * x + L.b * (x + L.p)) + ' ft²', 'The bottom strip includes the corner.'], [(L.a + L.b) * x + ' ft²', 'Include ' + w * L.b + '.']],
      h: 'New − old.', sol: [(x + w) * (x + L.b) + ' − ' + x * (x + L.p) + ' = ' + add + '.'] };
  });
  T('b27-l4', ['lawn-extension'], '7.1', 1, function (r) {
    var L = lwV(r), w = L.p + L.a;
    return { v: L, q: 'The (x + ' + L.p + ') by x lawn grows ' + L.a + ' ft longer and ' + L.b + ' ft deeper, to (x + ' + w + ') by (x + ' + L.b + '). Write its new perimeter.', ov: lwOv(L),
      a: poly(0, 4, 2 * (w + L.b)), why: '2(x + ' + w + ') + 2(x + ' + L.b + ').',
      w: [[poly(0, 4, 2 * (L.p + L.b)), 'Include the ' + L.a + ' ft added to the length.'], [poly(0, 2, w + L.b), 'Count all four sides.'], [poly(0, 4, 2 * L.p), 'Use the NEW sides.']],
      h: '2L + 2W.', sol: [poly(0, 4, 2 * (w + L.b)) + '.'] };
  });
  function btV(r) { return { v: r.p([24, 32, 40, 48]), h: r.p([4, 5, 6]) }; }
  function btCard(B) { return { card: 'h(t) = −16t² + ' + B.v + 't + ' + B.h }; }
  var BTN = 'A made-up model; feet and seconds.';
  T('b27-b1', ['ball-toss'], '8.2', 1, function (r) {
    var B = btV(r), t = r.p([0.5, 1]), y = -16 * t * t + B.v * t + B.h;
    return { v: { v: B.v, h: B.h, t: t }, q: 'A ball\'s height is h(t) = −16t² + ' + B.v + 't + ' + B.h + '. Find h(' + t + ').', ov: btCard(B), note: BTN,
      a: y + ' ft', why: '−16(' + t * t + ') + ' + B.v * t + ' + ' + B.h + ' = ' + y + '.',
      w: [[(16 * t * t + B.v * t + B.h) + ' ft', '−16t² is negative.'], [(-16 * t * 2 + B.v * t + B.h) + ' ft', 'Square t: t² = ' + t * t + '.'], [(B.v * t + B.h) + ' ft', 'Include −16t².']],
      h: 'Substitute.', sol: ['−16(' + t * t + ') = ' + (-16 * t * t) + '.', '+ ' + B.v * t + ' + ' + B.h + ' = ' + y + '.'] };
  });
  T('b27-b2', ['ball-toss'], '8.1', 1, function (r) {
    var B = btV(r), tm = B.v / 32;
    return { v: B, q: 'A ball\'s height is h(t) = −16t² + ' + B.v + 't + ' + B.h + '. When is it highest? (t = −b ÷ 2a)', ov: btCard(B), note: BTN,
      a: tm + ' s', why: '−' + B.v + ' ÷ (2 · −16) = ' + tm + '.',
      w: [[B.v / 16 + ' s', 'Divide by 2a = −32.'], [rnd(B.h / 32, 3) + ' s', 'Use b = ' + B.v + '.'], [-tm + ' s', 'Watch the signs: −b ÷ 2a.']],
      h: 't = −b / 2a.', sol: ['a = −16, b = ' + B.v + '.', 't = ' + tm + '.'] };
  });
  T('b27-b3', ['ball-toss'], '8.2', 2, function (r) {
    var B = btV(r), tm = B.v / 32, m = -16 * tm * tm + B.v * tm + B.h;
    return { v: B, q: 'A ball\'s height is h(t) = −16t² + ' + B.v + 't + ' + B.h + '. What is its greatest height?', ov: btCard(B), note: BTN,
      a: m + ' ft', why: 'Top at t = ' + tm + ': h = ' + m + '.',
      w: [[tm + ' ft', 'That is the time.'], [(B.v * tm + B.h) + ' ft', 'Include −16t².'], [(m - B.h) + ' ft', 'Add the starting ' + B.h + ' ft.']],
      h: 'Find t, then h(t).', sol: ['t = ' + tm + '.', 'h(' + tm + ') = ' + m + ' ft.'] };
  });
  T('b27-b4', ['ball-toss'], '8.2', 1, function (r) {
    var B = btV(r);
    return { v: B, q: 'In h(t) = −16t² + ' + B.v + 't + ' + B.h + ', what does ' + B.h + ' mean?', ov: btCard(B), note: BTN,
      a: 'The ball starts ' + B.h + ' ft above the ground', why: 'h(0) = ' + B.h + ': the height when t = 0, as it leaves her hand.',
      w: [['The ball lands after ' + B.h + ' seconds', 'That would be a zero of h.'], ['The greatest height is ' + B.h + ' ft', 'The top is higher than the start.'], ['The ball goes up ' + B.h + ' ft per second', 'Speed goes with t.']],
      h: 'What is h(0)?', sol: ['h(0) = ' + B.h + '.', 'Starting height.'] };
  });
  T('b27-b5', ['ball-toss'], '8.5', 2, function (r) {
    var B = btV(r), tl = rnd((B.v + Math.sqrt(B.v * B.v + 64 * B.h)) / 32, 2);
    return { v: B, q: 'A ball\'s height is h(t) = −16t² + ' + B.v + 't + ' + B.h + '. Use the quadratic formula: when does it hit the ground (nearest hundredth)?', ov: btCard(B), note: BTN,
      a: tl + ' s', why: 't = (−' + B.v + ' ± √(' + B.v * B.v + ' + ' + 64 * B.h + ')) ÷ (−32). The positive answer is ' + tl + '.',
      w: [[rnd(B.v / 16, 2) + ' s', 'That ignores the ' + B.h + ' ft start.'], [rnd((B.v - Math.sqrt(B.v * B.v + 64 * B.h)) / -32, 2) + ' s', 'Choose the positive time... check the sign.'], [rnd(B.v / 32, 2) + ' s', 'That is the top, not the landing.']],
      h: 'a = −16, b = ' + B.v + ', c = ' + B.h + '.', sol: ['b² − 4ac = ' + B.v * B.v + ' + ' + 64 * B.h + ' = ' + (B.v * B.v + 64 * B.h) + '.', 't = (' + B.v + ' + √' + (B.v * B.v + 64 * B.h) + ') ÷ 32 ≈ ' + tl + '.'] };
  });
  T('b27-b6', ['ball-toss'], '8.1', 1, function (r) {
    var B = btV(r);
    return { v: B, q: 'Why does the graph of h(t) = −16t² + ' + B.v + 't + ' + B.h + ' open downward?', ov: btCard(B), note: BTN,
      a: 'The t² coefficient, −16, is negative', why: 'a < 0 makes a parabola open down.',
      w: [['The constant ' + B.h + ' is positive', 'The constant moves the graph up or down.'], ['The ' + B.v + 't term is positive', 'Only a, the t² number, sets the direction.'], ['All parabolas open down', 'If a > 0 it opens up.']],
      h: 'Look at a.', sol: ['a = −16 < 0.', 'Opens down.'] };
  });
  function trV(r) { var a = r.p([1, 2, 4]), p = r.i(2, 6); return { a: a, p: p, q: a * p * p }; }
  function trCard(V) { return { card: 'h(t) = −' + (V.a === 1 ? '' : V.a) + '(t − ' + V.p + ')² + ' + V.q }; }
  T('b27-t1', ['drone-trajectory'], '8.1', 1, function (r) {
    var V = trV(r);
    return { v: V, q: 'A drone flies h(t) = −' + (V.a === 1 ? '' : V.a) + '(t − ' + V.p + ')² + ' + V.q + '. What is the vertex?', ov: trCard(V), note: DRN,
      a: '(' + V.p + ', ' + V.q + ')', why: 'Vertex form −a(t − h)² + k has vertex (h, k).',
      w: [['(−' + V.p + ', ' + V.q + ')', '(t − ' + V.p + ') means h = +' + V.p + '.'], ['(' + V.q + ', ' + V.p + ')', 'Time first, height second.'], ['(' + V.p + ', −' + V.q + ')', 'k = +' + V.q + '.']],
      h: 'Read (h, k).', sol: ['h = ' + V.p + ', k = ' + V.q + '.'] };
  });
  T('b27-t2', ['drone-trajectory'], '8.1', 1, function (r) {
    var V = trV(r);
    return { v: V, q: 'For h(t) = −' + (V.a === 1 ? '' : V.a) + '(t − ' + V.p + ')² + ' + V.q + ', what is the axis of symmetry?', ov: trCard(V), note: DRN,
      a: 't = ' + V.p, why: 'The axis passes through the vertex: t = ' + V.p + '.',
      w: [['t = −' + V.p, 'Sign of (t − ' + V.p + ').'], ['h = ' + V.q, 'That is the top height, a horizontal line.'], ['t = ' + V.q, 'Use the time of the vertex.']],
      h: 'Vertical line through the vertex.', sol: ['Vertex (' + V.p + ', ' + V.q + ').', 't = ' + V.p + '.'] };
  });
  T('b27-t3', ['drone-trajectory'], '8.4', 2, function (r) {
    var V = trV(r);
    return { v: V, q: 'The drone launches and lands on the ground. Using h(t) = −' + (V.a === 1 ? '' : V.a) + '(t − ' + V.p + ')² + ' + V.q + ', when does it land?', ov: trCard(V), note: DRN,
      a: 't = ' + 2 * V.p + ' s', why: '(t − ' + V.p + ')² = ' + V.q / V.a + ' → t − ' + V.p + ' = ±' + V.p + ' → t = 0 or ' + 2 * V.p + '.',
      w: [['t = ' + V.p + ' s', 'That is the top.'], ['t = ' + rnd(V.p + Math.sqrt(V.q), 2) + ' s', 'Divide ' + V.q + ' by ' + V.a + ' first.'], ['t = 0 s', 'That is the launch.']],
      h: 'Set h = 0, take square roots.', sol: [(V.a === 1 ? '' : V.a) + '(t − ' + V.p + ')² = ' + V.q + '.', '(t − ' + V.p + ')² = ' + V.p * V.p + '.', 't = 0 or ' + 2 * V.p + '.'] };
  });
  T('b27-t4', ['drone-trajectory'], '8.2', 2, function (r) {
    var V = trV(r);
    return { v: V, q: 'Write h(t) = −' + (V.a === 1 ? '' : V.a) + '(t − ' + V.p + ')² + ' + V.q + ' in standard form.', ov: trCard(V), note: DRN,
      a: tq(-V.a, 2 * V.a * V.p, 0), why: '−' + V.a + '(t² − ' + 2 * V.p + 't + ' + V.p * V.p + ') + ' + V.q + ' = ' + tq(-V.a, 2 * V.a * V.p, 0) + '.',
      w: [[tq(-V.a, 2 * V.a * V.p, 2 * V.q), 'Distribute the −' + V.a + ' to ' + V.p * V.p + ' too.'], [tq(-V.a, V.a * V.p, 0), '(t − ' + V.p + ')² has middle term −' + 2 * V.p + 't.'], [tq(-V.a, 0, V.q - V.a * V.p * V.p + 2 * V.q), 'Include the t term.']],
      h: 'Square, distribute, combine.', sol: ['(t − ' + V.p + ')² = t² − ' + 2 * V.p + 't + ' + V.p * V.p + '.', '× −' + V.a + ', + ' + V.q + '.', tq(-V.a, 2 * V.a * V.p, 0) + '.'] };
  });
  T('b27-t5', ['drone-trajectory'], '8.2', 1, function (r) {
    var V = trV(r), k = r.i(1, 2 * V.p - 1); if (k === V.p) return null; var y = V.q - V.a * (k - V.p) * (k - V.p);
    return { v: { a: V.a, p: V.p, q: V.q, k: k }, q: 'For h(t) = −' + (V.a === 1 ? '' : V.a) + '(t − ' + V.p + ')² + ' + V.q + ', find h(' + k + ').', ov: trCard(V), note: DRN,
      a: y + ' ft', why: '(' + k + ' − ' + V.p + ')² = ' + (k - V.p) * (k - V.p) + '; ' + V.q + ' − ' + V.a * (k - V.p) * (k - V.p) + ' = ' + y + '.',
      w: [[(V.q + V.a * (k - V.p) * (k - V.p)) + ' ft', 'The squared part is subtracted.'], [(V.q - V.a * (k - V.p)) + ' ft', 'Square (' + k + ' − ' + V.p + ').'], [V.q + ' ft', 'That is only at t = ' + V.p + '.']],
      h: 'Parentheses, square, multiply, subtract.', sol: [(k - V.p) + '² = ' + (k - V.p) * (k - V.p) + '.', y + ' ft.'] };
  });
  T('b27-t6', ['drone-trajectory'], '8.1', 1, function (r) {
    var V = trV(r), d = r.i(1, V.p - 1);
    return { v: { p: V.p, d: d }, q: 'The flight h(t) = −' + (V.a === 1 ? '' : V.a) + '(t − ' + V.p + ')² + ' + V.q + ' is symmetric. The drone is at some height at t = ' + (V.p - d) + '. At what other time is it at the same height?', ov: trCard(V), note: DRN,
      a: 't = ' + (V.p + d), why: (V.p - d) + ' is ' + d + ' before the axis t = ' + V.p + '; the match is ' + d + ' after.',
      w: [['t = ' + (V.p - d + V.p), 'Mirror across t = ' + V.p + ': ' + V.p + ' + ' + d + '.'], ['t = ' + (2 * V.p), 'That is the landing.'], ['t = ' + d, 'Mirror across the axis t = ' + V.p + '.']],
      h: 'Mirror across the axis.', sol: ['Axis t = ' + V.p + '.', V.p + ' + ' + d + ' = ' + (V.p + d) + '.'] };
  });
  function shV(r) { return { s: r.i(2, 7) }; }
  function shOv(S, more) { var o = { side: 'x', side2: 'x', shed: String(S.s) }; if (more) o.card = more; return o; }
  T('b27-s1', ['garden-shed-corner'], '7.3', 1, function (r) {
    var S = shV(r);
    return { v: S, q: 'A square garden x ft on a side has a square shed ' + S.s + ' ft on a side in one corner. Write the garden area NOT under the shed.', ov: shOv(S),
      a: poly(1, 0, -S.s * S.s), why: 'x² − ' + S.s + '² = ' + poly(1, 0, -S.s * S.s) + '.',
      w: [[poly(1, 0, -2 * S.s), S.s + '² = ' + S.s * S.s + ', not ' + 2 * S.s + '.'], [poly(1, -S.s, 0), 'Subtract the shed\'s area, ' + S.s + '².'], ['(x − ' + S.s + ')²', 'That is a different square.']],
      h: 'Garden − shed.', sol: ['x² − ' + S.s * S.s + '.'] };
  });
  T('b27-s2', ['garden-shed-corner'], '7.6', 1, function (r) {
    var S = shV(r);
    return { v: S, q: 'With a ' + S.s + '-ft shed, the open garden area is x² − ' + S.s * S.s + '. Factor it.', ov: shOv(S),
      a: '(x − ' + S.s + ')(x + ' + S.s + ')', why: 'Difference of squares: a² − b² = (a − b)(a + b).',
      w: [['(x − ' + S.s + ')²', 'That gives a middle term.'], ['(x + ' + S.s + ')²', 'That gives + ' + S.s * S.s + '.'], ['(x − ' + S.s * S.s + ')(x + 1)', S.s * S.s + ' = ' + S.s + '².']],
      h: 'a² − b².', sol: [S.s * S.s + ' = ' + S.s + '².', '(x − ' + S.s + ')(x + ' + S.s + ').'] };
  });
  T('b27-s3', ['garden-shed-corner'], '1.1', 1, function (r) {
    var S = shV(r), x = r.i(S.s + 5, 30);
    return { v: { s: S.s, x: x }, q: 'The garden is ' + x + ' ft square (x = ' + x + ') with a ' + S.s + '-ft square shed. How much open garden is left?', ov: shOv(S, 'x = ' + x),
      a: (x * x - S.s * S.s) + ' ft²', why: x + '² − ' + S.s + '² = ' + x * x + ' − ' + S.s * S.s + '.',
      w: [[x * x + ' ft²', 'Subtract the shed.'], [(x - S.s) * (x - S.s) + ' ft²', 'The shed is only in one corner.'], [(x * x - 2 * S.s) + ' ft²', S.s + '² = ' + S.s * S.s + '.']],
      h: 'x² − s².', sol: [x * x + ' − ' + S.s * S.s + ' = ' + (x * x - S.s * S.s) + '.'] };
  });
  T('b27-s4', ['garden-shed-corner'], '6.1', 1, function (r) {
    var S = shV(r), x = S.s * r.i(2, 5);
    return { v: { s: S.s, x: x }, q: 'What fraction of a ' + x + '-ft square garden (x = ' + x + ') is covered by a ' + S.s + '-ft square shed?', ov: shOv(S, 'x = ' + x),
      a: fr(S.s * S.s, x * x), why: S.s * S.s + ' ÷ ' + x * x + ' = ' + fr(S.s * S.s, x * x) + '.',
      w: [[fr(S.s, x), 'Compare AREAS: square both.'], [fr(S.s * S.s, x * x - S.s * S.s), 'Divide by the WHOLE garden.'], [fr(x * x - S.s * S.s, x * x), 'That is the part NOT covered.']],
      h: 'Shed area ÷ garden area.', sol: [S.s + '² = ' + S.s * S.s + '; ' + x + '² = ' + x * x + '.', fr(S.s * S.s, x * x) + '.'] };
  });
  T('b27-s5', ['garden-shed-corner'], '7.1', 2, function (r) {
    var S = shV(r);
    return { v: S, q: 'The open garden (not the shed) is an L-shape. Its outline follows the garden\'s edge and wraps around the ' + S.s + '-ft shed. What is its perimeter?', ov: shOv(S),
      a: '4x', why: 'The two shed sides inside replace the two garden pieces they cut off: same total, 4x.',
      w: [[poly(0, 4, -2 * S.s), 'The shed\'s two inside sides are added back.'], [poly(0, 4, -4 * S.s), 'Only two shed sides were cut, and both are added back.'], [poly(0, 4, 2 * S.s), 'Moving the corner in keeps the same length.']],
      h: 'Slide the inner corner out.', sol: ['Outer edges: 4x − 2(' + S.s + ').', 'Shed edges inside: + 2(' + S.s + ').', '4x.'] };
  });
  T('b27-s6', ['garden-shed-corner'], '8.4', 2, function (r) {
    var S = shV(r), x = r.i(S.s + 3, 25), A = x * x - S.s * S.s;
    return { v: { s: S.s, A: A }, q: 'With a ' + S.s + '-ft shed in the corner, ' + A + ' square feet of garden are open. How long is the garden\'s side?', ov: shOv(S, 'Open: ' + A + ' ft²'),
      a: x + ' ft', why: 'x² − ' + S.s * S.s + ' = ' + A + ' → x² = ' + x * x + ' → x = ' + x + '.',
      w: [[rnd(Math.sqrt(A), 2) + ' ft', 'Add the shed\'s ' + S.s * S.s + ' first.'], [(x * x) + ' ft', 'Take the square root.'], [(x + S.s) + ' ft', 'Solve x² = ' + x * x + '.']],
      h: 'Add ' + S.s * S.s + ', then √.', sol: ['x² = ' + A + ' + ' + S.s * S.s + ' = ' + x * x + '.', 'x = ' + x + '.'] };
  });
  function spV(r) { return { w: r.i(1, 4) }; }
  function spOv(P, more) { var o = { outer: 'x + ' + 2 * P.w, inner: 'x' }; if (more) o.card = more; return o; }
  T('b27-q1', ['square-picture'], '7.3', 1, function (r) {
    var P = spV(r);
    return { v: P, q: 'A square picture x in. wide has a ' + P.w + '-in frame on every side, so the outside is x + ' + 2 * P.w + '. Expand the outside area.', ov: spOv(P),
      a: poly(1, 4 * P.w, 4 * P.w * P.w), why: '(x + ' + 2 * P.w + ')² = x² + ' + 4 * P.w + 'x + ' + 4 * P.w * P.w + '.',
      w: [[poly(1, 0, 4 * P.w * P.w), 'Include the middle term.'], [poly(1, 2 * P.w, 4 * P.w * P.w), 'Middle: 2 · ' + 2 * P.w + 'x.'], [poly(1, 4 * P.w, 2 * P.w), 'Square ' + 2 * P.w + '.']],
      h: '(a + b)².', sol: [poly(1, 4 * P.w, 4 * P.w * P.w) + '.'] };
  });
  T('b27-q2', ['square-picture'], '7.6', 1, function (r) {
    var P = spV(r), k = 2 * P.w;
    return { v: P, q: 'A framed square picture has area ' + poly(1, 2 * k, k * k) + '. Factor it to find the outside side length.', ov: { inner: 'x', card: 'Area ' + poly(1, 2 * k, k * k) },
      a: '(x + ' + k + ')²', why: k * k + ' = ' + k + '² and ' + 2 * k + 'x = 2 · ' + k + ' · x: a perfect square.',
      w: [['(x + ' + k * k + ')²', 'Take √' + k * k + ' = ' + k + '.'], ['(x + ' + 2 * k + ')²', 'Halve the middle: ' + k + '.'], ['(x − ' + k + ')(x + ' + k + ')', 'That gives x² − ' + k * k + '.']],
      h: 'Perfect square trinomial.', sol: ['√' + k * k + ' = ' + k + '.', '(x + ' + k + ')².'] };
  });
  T('b27-q3', ['square-picture'], '1.1', 1, function (r) {
    var P = spV(r), x = r.i(6, 24);
    return { v: { w: P.w, x: x }, q: 'The picture is ' + x + ' in. wide (x = ' + x + ') with a ' + P.w + '-in frame, so the outside is x + ' + 2 * P.w + '. What is the area of the whole framed picture?', ov: spOv(P, 'x = ' + x),
      a: (x + 2 * P.w) * (x + 2 * P.w) + ' in²', why: (x + 2 * P.w) + '² = ' + (x + 2 * P.w) * (x + 2 * P.w) + '.',
      w: [[(x + P.w) * (x + P.w) + ' in²', 'The frame is on BOTH sides: + ' + 2 * P.w + '.'], [x * x + ' in²', 'That is just the picture.'], [(x * x + 4 * P.w * P.w) + ' in²', 'Include the middle term.']],
      h: 'Side x + ' + 2 * P.w + ', squared.', sol: [x + ' + ' + 2 * P.w + ' = ' + (x + 2 * P.w) + '.', (x + 2 * P.w) + '² = ' + (x + 2 * P.w) * (x + 2 * P.w) + '.'] };
  });
  T('b27-q4', ['square-picture'], '7.1', 1, function (r) {
    var P = spV(r);
    return { v: P, q: 'The framed picture is x + ' + 2 * P.w + ' on each side. Write its outside perimeter.', ov: spOv(P),
      a: poly(0, 4, 8 * P.w), why: '4(x + ' + 2 * P.w + ') = ' + poly(0, 4, 8 * P.w) + '.',
      w: [[poly(0, 4, 2 * P.w), 'Distribute the 4.'], [poly(0, 4, 4 * P.w), 'Each side is x + ' + 2 * P.w + '.'], [poly(1, 4 * P.w, 4 * P.w * P.w), 'That is the area.']],
      h: '4 × side.', sol: ['4(x + ' + 2 * P.w + ').', poly(0, 4, 8 * P.w) + '.'] };
  });
  T('b27-q5', ['square-picture'], '7.1', 2, function (r) {
    var P = spV(r);
    return { v: P, q: 'Write the area of the ' + P.w + '-in wooden frame alone (outside x + ' + 2 * P.w + ', picture x).', ov: spOv(P),
      a: poly(0, 4 * P.w, 4 * P.w * P.w), why: '(x + ' + 2 * P.w + ')² − x² = ' + poly(0, 4 * P.w, 4 * P.w * P.w) + '.',
      w: [[String(4 * P.w * P.w), 'Keep the ' + 4 * P.w + 'x.'], [poly(1, 4 * P.w, 4 * P.w * P.w), 'Subtract the picture.'], [poly(0, 4 * P.w, 0), 'Include the 4 corners: ' + 4 * P.w * P.w + '.']],
      h: 'Outside − picture.', sol: [poly(1, 4 * P.w, 4 * P.w * P.w) + ' − x².', poly(0, 4 * P.w, 4 * P.w * P.w) + '.'] };
  });
  T('b27-q6', ['square-picture'], '8.4', 1, function (r) {
    var P = spV(r), x = r.i(6, 24), A = (x + 2 * P.w) * (x + 2 * P.w);
    return { v: { w: P.w, A: A }, q: 'With a ' + P.w + '-in frame (outside x + ' + 2 * P.w + '), the whole piece covers ' + A + ' square inches. How wide is the picture itself (x)?', ov: spOv(P, 'Total ' + A + ' in²'),
      a: x + ' in.', why: '√' + A + ' = ' + (x + 2 * P.w) + '; − ' + 2 * P.w + ' = ' + x + '.',
      w: [[(x + 2 * P.w) + ' in.', 'That is the outside.'], [(x + P.w) + ' in.', 'Subtract the frame on BOTH sides.'], [rnd(A / 4, 1) + ' in.', 'Take the square root.']],
      h: '√, then − ' + 2 * P.w + '.', sol: ['√' + A + ' = ' + (x + 2 * P.w) + '.', 'x = ' + x + '.'] };
  });
  function ctV(r) { return { a: r.p([1, 3, 5, 7]), b: r.i(1, 6) }; }
  function ctOv(C, more) { var o = { len: '2x + ' + C.a, wid: 'x + ' + C.b }; if (more) o.card = more; return o; }
  T('b27-c1', ['basketball-court-sketch'], '7.2', 1, function (r) {
    var C = ctV(r);
    return { v: C, q: 'A court sketch is (2x + ' + C.a + ') by (x + ' + C.b + ') units. Expand its area.', ov: ctOv(C),
      a: poly(2, 2 * C.b + C.a, C.a * C.b), why: '2x² + ' + 2 * C.b + 'x + ' + C.a + 'x + ' + C.a * C.b + '.',
      w: [[poly(2, C.a + C.b, C.a * C.b), '2x · ' + C.b + ' = ' + 2 * C.b + 'x.'], [poly(1, 2 * C.b + C.a, C.a * C.b), '2x · x = 2x².'], [poly(2, 0, C.a * C.b), 'Include the middle terms.']],
      h: 'FOIL.', sol: ['2x² + ' + 2 * C.b + 'x + ' + C.a + 'x + ' + C.a * C.b + '.', poly(2, 2 * C.b + C.a, C.a * C.b) + '.'] };
  });
  T('b27-c2', ['basketball-court-sketch'], '7.6', 2, function (r) {
    var C = ctV(r), m = 2 * C.b + C.a; if (C.a === C.b) return null;
    return { v: C, q: 'A rectangle has area ' + poly(2, m, C.a * C.b) + '. Factor it.', ov: { card: 'Area ' + poly(2, m, C.a * C.b) },
      a: '(2x + ' + C.a + ')(x + ' + C.b + ')', why: 'Check: 2x · ' + C.b + ' + ' + C.a + ' · x = ' + m + 'x.',
      w: [['(2x + ' + C.b + ')(x + ' + C.a + ')', 'That middle term is ' + (2 * C.a + C.b) + 'x.'], ['(x + ' + C.a + ')(x + ' + C.b + ')', 'That gives x², not 2x².'], ['2(x + ' + C.a + ')(x + ' + C.b + ')', 'That gives ' + 2 * C.a * C.b + ' at the end.']],
      h: 'Try (2x + _)(x + _).', sol: ['(2x + ' + C.a + ')(x + ' + C.b + ').', 'Middle: ' + 2 * C.b + 'x + ' + C.a + 'x = ' + m + 'x.'] };
  });
  T('b27-c3', ['basketball-court-sketch'], '1.1', 1, function (r) {
    var C = ctV(r), x = r.i(5, 20);
    return { v: { a: C.a, b: C.b, x: x }, q: 'The court is (2x + ' + C.a + ') by (x + ' + C.b + '). Find its area when x = ' + x + '.', ov: ctOv(C, 'x = ' + x),
      a: (2 * x + C.a) * (x + C.b) + ' sq units', why: (2 * x + C.a) + ' × ' + (x + C.b) + ' = ' + (2 * x + C.a) * (x + C.b) + '.',
      w: [[(2 * x + C.a) * x + ' sq units', 'The width is ' + (x + C.b) + '.'], [2 * (3 * x + C.a + C.b) + ' sq units', 'That is the perimeter.'], [(2 * x * x + C.a * C.b) + ' sq units', 'Include the middle terms.']],
      h: 'Length × width.', sol: [(2 * x + C.a) + ' × ' + (x + C.b) + '.', '= ' + (2 * x + C.a) * (x + C.b) + '.'] };
  });
  T('b27-c4', ['basketball-court-sketch'], '7.1', 1, function (r) {
    var C = ctV(r);
    return { v: C, q: 'The court is (2x + ' + C.a + ') by (x + ' + C.b + '). Write its perimeter.', ov: ctOv(C),
      a: poly(0, 6, 2 * (C.a + C.b)), why: '2(2x + ' + C.a + ') + 2(x + ' + C.b + ') = ' + poly(0, 6, 2 * (C.a + C.b)) + '.',
      w: [[poly(0, 3, C.a + C.b), 'Count all four sides.'], [poly(0, 4, 2 * (C.a + C.b)), '2 · 2x + 2 · x = 6x.'], [poly(0, 6, C.a + C.b), 'Double each number.']],
      h: '2L + 2W.', sol: ['4x + ' + 2 * C.a + ' + 2x + ' + 2 * C.b + '.', poly(0, 6, 2 * (C.a + C.b)) + '.'] };
  });
  T('b27-c5', ['basketball-court-sketch'], '8.3', 2, function (r) {
    var C = ctV(r), x = r.i(3, 15), A = (2 * x + C.a) * (x + C.b);
    return { v: { a: C.a, b: C.b, A: A }, q: 'A (2x + ' + C.a + ') by (x + ' + C.b + ') court has area ' + A + '. Find x.', ov: ctOv(C, 'Area ' + A),
      a: 'x = ' + x, why: '(' + (2 * x + C.a) + ')(' + (x + C.b) + ') = ' + A + '. The other solution is negative.',
      w: [['x = ' + (x + 1), 'Check: ' + (2 * x + 2 + C.a) * (x + 1 + C.b) + '.'], ['x = ' + (x - 1), 'Check: ' + (2 * x - 2 + C.a) * (x - 1 + C.b) + '.'], ['x = ' + rnd(Math.sqrt(A / 2), 2), 'Solve the quadratic exactly.']],
      h: 'Set the area equal and solve.', sol: [poly(2, 2 * C.b + C.a, C.a * C.b - A) + ' = 0.', 'x = ' + x + '.'] };
  });
  T('b27-c6', ['basketball-court-sketch'], '7.1', 1, function (r) {
    var C = ctV(r);
    return { v: C, q: 'How much longer is the court (2x + ' + C.a + ') than it is wide (x + ' + C.b + ')?', ov: ctOv(C),
      a: poly(0, 1, C.a - C.b), why: '(2x + ' + C.a + ') − (x + ' + C.b + ') = ' + poly(0, 1, C.a - C.b) + '.',
      w: [[poly(0, 1, C.a + C.b), 'Subtract ' + C.b + '.'], [poly(0, 3, C.a + C.b), 'Subtract, do not add.'], [poly(0, 2, C.a - C.b), 'Subtract the x too.']],
      h: 'Distribute the minus.', sol: ['2x + ' + C.a + ' − x − ' + C.b + '.', poly(0, 1, C.a - C.b) + '.'] };
  });

  /* ================= zips 39-45 (2026-12-15): proposed-game art used in lessons; the games themselves are NOT built (Colleen has not approved them) ================= */
  (function () {
    var OWN = 'Each one is drawn at its own size. They are not to the same scale.', MADE = 'Made-up numbers for practice.';
    scene('zoom-ant', 'real/zoom-ant.jpg', 'A close-up of a black ant.', { card: ['p', 50, 90, 60, 3.8] });
    scene('zoom-hair', 'real/zoom-hair.jpg', 'A magnified piece of brown human hair, showing its scaly surface.', { card: ['p', 50, 76, 60, 3.8] });
    scene('zoom-atom-virus', 'real/zoom-atom-virus.jpg', 'A model of an atom on the left and a model of a virus, cut open, on the right.', { A: ['p', 25.8, 83, 40, 3.4], V: ['p', 74.2, 83, 40, 3.4] });
    scene('zoom-galaxy', 'real/zoom-galaxy.jpg', 'A spiral galaxy seen from above, with bright arms around a glowing center.', { card: ['p', 50, 94, 60, 3.6] });
    scene('shop-hoodie-backpack', 'real/shop-hoodie-backpack.jpg', 'A store table with a green hoodie, a backpack, a smoothie, and a bag of snacks.',
      { hood: ['p', 17, 87, 20, 3.6], pack: ['p', 45.8, 87, 20, 3.6], smoo: ['p', 68.3, 87, 18, 3.6], snack: ['p', 88, 87, 18, 3.6], sign: ['p', 50, 14, 70, 4] });
    scene('garden-plot', 'real/garden-plot.jpg', 'A backyard seen from above with a rectangle of bare soil ready for planting. The long side is at the top.', { top: ['p', 50, 17, 40, 3.6], left: ['p', 18.5, 50, 14, 3.6], mid: ['p', 58, 50, 40, 3.8] });
    scene('mall-phone-plans', 'real/mall-phone-plans.jpg', 'A teen holding a phone stands between two big plan signs in a mall.', { hA: ['b', 8.6, 16.5, 32, 8, 'w'], A: ['b', 8.6, 28, 32, 54], hB: ['b', 60.3, 16.5, 32, 8, 'w'], B: ['b', 60.3, 28, 32, 54] });
    [['dance', 'A teen dancing'], ['cooking', 'A teen in an apron with a mixing bowl'], ['skating', 'A teen with a skateboard'], ['pets', 'A teen kneeling next to a dog']].forEach(function (c) {
      scene('creator-' + c[0], 'real/creator-' + c[0] + '.jpg', c[1] + ' in a bedroom studio with a ring light and a phone on a stand.', { chart: ['ch', 62, 9, 36, 56], card: ['p', 80, 80, 36, 3.2] });
    });
    [['ice-cream-sunscreen', 'An ice cream cone next to a blank sunscreen bottle on a picnic table by a lake.'], ['shoe-size-reading', 'A child’s purple sneaker next to a stack of books.'], ['temperature-hot-chocolate', 'A mug of hot chocolate by a frosty window with a thermometer.'],
      ['video-battery', 'A teen watches a video on a tablet, with a battery pack on the table.'], ['height-armspan', 'A teen stands with both arms stretched out to the sides.']].forEach(function (c) {
      scene('clue-' + c[0], 'real/clue-' + c[0] + '.jpg', c[1] + ' A blank note card is beside the photo.', { card: ['b', 70, 12, 27, 70] });
    });
    var CR = ['creator-dance', 'creator-cooking', 'creator-skating', 'creator-pets'];

    /* --- very small and very large --- */
    T('b39-a1', ['zoom-ant'], '6.3', 1, function (r) {
      var c = r.i(2, 9);
      return { v: { c: c }, q: 'An ant’s body is ' + c + ' millimeters long. One millimeter is 10⁻³ meter. Write the ant’s length in meters in standard form.', ov: { card: 'Body: ' + c + ' mm' },
        a: '0.00' + c + ' m', why: c + ' × 10⁻³ moves the decimal 3 places left: 0.00' + c + '.',
        w: [['0.0' + c + ' m', 'That moves the decimal only 2 places.'], ['0.000' + c + ' m', 'That moves the decimal 4 places.'], [N(c * 1000) + ' m', 'A negative exponent makes the number smaller, not bigger.']],
        h: 'Move the decimal 3 places left.', sol: [c + ' mm = ' + c + ' × 10⁻³ m.', 'Start at ' + c + '. and move the decimal 3 places left.', '0.00' + c + ' m.'] };
    });
    T('b39-a2', ['zoom-ant'], '6.3', 2, function (r) {
      var c = r.p([2, 4, 5, 8]), k = r.p([2, 3, 4, 5]);
      var L = sci(c * k, 1);
      return { v: { c: c, k: k }, q: 'A line of ' + k + ' × 10⁴ ants has no gaps. Each ant is ' + c + ' × 10⁻³ meter long. How long is the line, in scientific notation?', ov: { card: 'Each ant: ' + c + ' × 10⁻³ m' },
        a: L + ' m', why: k + ' × ' + c + ' = ' + k * c + ' and 10⁴ × 10⁻³ = 10¹. So ' + (k * c >= 10 ? k * c + ' × 10¹ = ' + L : L) + ' m.',
        w: [[sci(c * k, -12) + ' m', 'Add the exponents, 4 + (−3). Do not multiply them.'], [sci(c * k, 7) + ' m', 'The exponent on the ant is −3, so 4 + (−3) = 1, not 7.'], [sci(c + k, 1) + ' m', 'Multiply ' + k + ' × ' + c + '. Do not add.'], [sci(c * k, 2) + ' m', 'Check the exponent: 4 + (−3) = 1.']],
        h: 'Multiply the front numbers, then add the exponents.', sol: ['(' + k + ' × ' + c + ') × (10⁴ × 10⁻³).', k * c + ' × 10¹.', L + ' m.'] };
    });
    T('b39-h1', ['zoom-hair'], '6.3', 2, function (r) {
      var w = r.p([50, 60, 70, 80, 90]);
      return { v: { w: w }, q: 'A hair is ' + w + ' micrometers thick. One micrometer is 10⁻⁶ meter. Write the thickness in meters in scientific notation.', ov: { card: 'Thickness: ' + w + ' µm' },
        a: w / 10 + ' × 10⁻⁵ m', why: w + ' × 10⁻⁶ = ' + w / 10 + ' × 10¹ × 10⁻⁶ = ' + w / 10 + ' × 10⁻⁵.',
        w: [[w + ' × 10⁻⁶ m', 'Right size, but the front number must be less than 10.'], [w / 10 + ' × 10⁻⁷ m', w + ' = ' + w / 10 + ' × 10¹, so add 1 to the exponent: −6 + 1 = −5.'], [w / 10 + ' × 10⁻⁶ m', 'Writing ' + w + ' as ' + w / 10 + ' changes the exponent too.']],
        h: 'First write ' + w + ' as a number from 1 to 10 times a power of 10.', sol: [w + ' = ' + w / 10 + ' × 10¹.', '10¹ × 10⁻⁶ = 10⁻⁵.', w / 10 + ' × 10⁻⁵ m.'] };
    });
    T('b39-h2', ['zoom-hair'], '6.2', 2, function (r) {
      var c = r.p([5, 6, 7, 8, 9]);
      return { v: { c: c }, q: 'A hair is ' + c + ' × 10⁻⁵ meter thick. Which is the same thickness with a positive exponent?', ov: { card: c + ' × 10⁻⁵ m' },
        a: c + '/10⁵ m', why: '10⁻⁵ = 1/10⁵, so ' + c + ' × 10⁻⁵ = ' + c + '/10⁵.',
        w: [[c + ' × 10⁵ m', 'That is a huge number. A negative exponent means 1 over the power.'], ['1/(' + c + ' × 10⁵) m', 'Only the 10 has the negative exponent, so the ' + c + ' stays on top.'], ['−' + c + ' × 10⁵ m', 'A negative exponent does not make the number negative.']],
        h: 'a⁻ⁿ = 1/aⁿ.', sol: ['10⁻⁵ = 1/10⁵.', c + ' × 1/10⁵ = ' + c + '/10⁵.'] };
    });
    T('b39-v1', ['zoom-atom-virus'], '6.3', 2, function (r) {
      var a = r.p([1, 2]), k = r.p([1, 2, 3, 4]), vv = a * k;
      return { v: { a: a, b: vv }, q: 'A model atom is ' + a + ' × 10⁻¹⁰ meter across. A model virus is ' + vv + ' × 10⁻⁷ meter across. How many times as wide as the atom is the virus?', ov: { A: 'Atom: ' + a + ' × 10⁻¹⁰ m', V: 'Virus: ' + vv + ' × 10⁻⁷ m' }, note: OWN,
        a: N(k * 1000) + ' times', why: vv + ' ÷ ' + a + ' = ' + k + ' and 10⁻⁷ ÷ 10⁻¹⁰ = 10³. So ' + k + ' × 10³ = ' + N(k * 1000) + '.',
        w: [[k * 3 + ' times', '10³ means 1,000, not 3.'], [N(k * 100) + ' times', 'Subtract the exponents: −7 − (−10) = 3.'], [N(k * 10000) + ' times', 'Subtract the exponents: −7 − (−10) = 3, not 4.'], [k + ' × 10⁻¹⁷ times', 'To divide, subtract the exponents. Do not add them.']],
        h: 'Divide the front numbers, then subtract the exponents.', sol: ['(' + vv + ' ÷ ' + a + ') × 10⁻⁷⁻⁽⁻¹⁰⁾.', k + ' × 10³.', N(k * 1000) + ' times.'] };
    });
    T('b40-g1', ['zoom-galaxy'], '6.3', 1, function (r) {
      var m = r.i(11, 99); if (m % 10 === 0) return null;
      return { v: { m: m }, q: 'A made-up galaxy is ' + N(m * 10000) + ' light-years across. Write that in scientific notation.', ov: { card: N(m * 10000) + ' light-years' }, note: MADE,
        a: m / 10 + ' × 10⁵', why: 'Move the decimal 5 places left to get ' + m / 10 + '.',
        w: [[m + ' × 10⁴', 'Same size, but the front number must be less than 10.'], [m / 10 + ' × 10⁴', 'Count the moves again: the decimal moves 5 places.'], [m / 10 + ' × 10⁻⁵', 'Big numbers have positive exponents.']],
        h: 'Put the decimal after the first digit. Count the moves.', sol: [N(m * 10000) + '.', 'Move the decimal 5 places left: ' + m / 10 + '.', m / 10 + ' × 10⁵ light-years.'] };
    });
    T('b40-g2', ['zoom-galaxy'], '6.3', 2, function (r) {
      var c = r.p([1.5, 2, 3, 4, 5, 6]), k = 5;
      return { v: { c: c }, q: 'A made-up galaxy is ' + c + ' × 10⁵ light-years across. One light-year is about 9 × 10¹² kilometers. About how many kilometers across is the galaxy?', ov: { card: c + ' × 10⁵ light-years' }, note: 'A light-year is closer to 9.5 × 10¹² km. This problem rounds it.',
        a: sci(c * 9, 17) + ' km', why: c + ' × 9 = ' + c * 9 + ' and 10⁵ × 10¹² = 10¹⁷. Then ' + c * 9 + ' × 10¹⁷ = ' + sci(c * 9, 17) + '.',
        w: [[sci(c * 9, 60) + ' km', 'Add the exponents (5 + 12 = 17). Do not multiply them.'], [c * 9 / 10 + ' × 10¹⁷ km', c * 9 + ' = ' + c * 9 / 10 + ' × 10¹, so the exponent goes up by 1.'], [sci(c + 9, 17) + ' km', 'Multiply ' + c + ' × 9. Do not add.']],
        h: 'Multiply the front numbers, then add the exponents.', sol: [c + ' × 9 = ' + c * 9 + '.', '10⁵ × 10¹² = 10¹⁷.', c * 9 + ' × 10¹⁷ = ' + sci(c * 9, 17) + ' km.'] };
    });

    /* --- going viral (made-up counts) --- */
    T('b44-c1', CR, '6.4', 2, function (r) {
      var s = r.p([50, 80, 100, 120, 200]), b = r.p([2, 3]), t = r.i(3, 5), R = s * Math.pow(b, t);
      return { v: { s: s, b: b, t: t }, q: 'A creator’s new video has ' + s + ' views. The views ' + (b === 2 ? 'double' : 'triple') + ' every hour. How many views are there after ' + t + ' hours?', ov: { card: ['Start: ' + s + ' views', (b === 2 ? 'Doubles' : 'Triples') + ' every hour'] }, note: MADE,
        a: N(R) + ' views', why: s + ' · ' + b + sup(t) + ' = ' + s + ' · ' + Math.pow(b, t) + ' = ' + N(R) + '.',
        w: [[N(s * b * t) + ' views', b + sup(t) + ' means ' + b + ' times itself ' + t + ' times, not ' + b + ' × ' + t + '.'], [N(s * Math.pow(b, t - 1)) + ' views', 'That is after ' + (t - 1) + ' hours.'], [N(s + Math.pow(b, t)) + ' views', 'Multiply the starting views by the growth. Do not add.']],
        h: 'Views = start · ' + b + 'ᵗ.', sol: ['V = ' + s + ' · ' + b + 'ᵗ.', 'V = ' + s + ' · ' + b + sup(t) + '.', b + sup(t) + ' = ' + Math.pow(b, t) + '.', s + ' · ' + Math.pow(b, t) + ' = ' + N(R) + ' views.'] };
    });
    T('b44-c2', CR, '6.5', 2, function (r) {
      var s = r.p([400, 500, 800, 1200, 2000]), p = r.p([5, 10, 15, 20, 25, 30]), b = rnd(1 + p / 100, 2);
      return { v: { s: s, p: p }, q: 'A creator has ' + N(s) + ' followers. The number grows ' + p + '% each month. Which function gives the followers after t months?', ov: { card: [N(s) + ' followers', 'Up ' + p + '% a month'] }, note: MADE,
        a: 'f(t) = ' + N(s) + '(' + b + ')ᵗ', why: 'Growing ' + p + '% means keeping 100% and adding ' + p + '%, so multiply by ' + b + ' each month.',
        w: [['f(t) = ' + N(s) + '(' + p / 100 + ')ᵗ', 'That keeps only ' + p + '% each month. The followers would drop.'], ['f(t) = ' + N(s) + ' + ' + p + 't', 'That adds ' + p + ' people a month, not ' + p + '%.'], ['f(t) = ' + N(s) + '(' + rnd(1 - p / 100, 2) + ')ᵗ', 'That is a ' + p + '% drop each month. Growth needs a number over 1.']],
        h: 'Growth factor = 1 + the percent as a decimal.', sol: [p + '% = ' + p / 100 + '.', '1 + ' + p / 100 + ' = ' + b + '.', 'f(t) = ' + N(s) + '(' + b + ')ᵗ.'] };
    });
    T('b44-c3', CR, '8.6', 2, function (r) {
      var exp = r.i(0, 1), s = r.p([20, 30, 40, 50]), d = exp ? r.p([2, 3]) : r.p([30, 40, 60, 80]), x = [0, 1, 2, 3].map(function (i) { return exp ? s * Math.pow(d, i) : s + d * i; });
      var ans = exp ? 'Exponential: it multiplies by ' + d + ' each day' : 'Linear: it adds ' + d + ' each day';
      return { v: { x: x }, q: 'A table shows a video’s views: day 0, ' + x[0] + '; day 1, ' + x[1] + '; day 2, ' + x[2] + '; day 3, ' + x[3] + '. What kind of growth is it?', ov: { chart: ['table', 'Day|Views'].concat(x.map(function (y, i) { return i + '|' + y; })) }, note: MADE,
        a: ans, why: exp ? x[1] + ' ÷ ' + x[0] + ' = ' + d + ', ' + x[2] + ' ÷ ' + x[1] + ' = ' + d + ', and ' + x[3] + ' ÷ ' + x[2] + ' = ' + d + '. Equal ratios mean exponential.' : 'Every step up is ' + d + '. Equal differences mean linear.',
        w: exp ? [['Linear: it adds ' + (x[1] - x[0]) + ' each day', 'It goes up ' + (x[1] - x[0]) + ' the first day but ' + (x[2] - x[1]) + ' the next, so the steps are not equal.'], ['Linear: it adds ' + (x[3] - x[2]) + ' each day', 'That is only the last step. The steps are not equal.'], ['Exponential: it multiplies by ' + (d + 2) + ' each day', 'Divide: ' + x[1] + ' ÷ ' + x[0] + ' = ' + d + '.']]
          : [['Exponential: it multiplies by ' + rnd(x[1] / x[0], 2) + ' each day', 'That works for the first day only. ' + x[2] + ' ÷ ' + x[1] + ' is a different number.'], ['Linear: it adds ' + s + ' each day', s + ' is the starting number. Subtract two days to find the step.'], ['Linear: it adds ' + (x[2] - x[0]) + ' each day', 'That is two days of growth.']],
        h: 'Try subtracting, then try dividing. Which one stays the same?', sol: exp ? ['Differences: ' + (x[1] - x[0]) + ', ' + (x[2] - x[1]) + ', ' + (x[3] - x[2]) + '. Not equal.', 'Ratios: ' + d + ', ' + d + ', ' + d + '. Equal.', 'Equal ratios: exponential.'] : ['Differences: ' + d + ', ' + d + ', ' + d + '. Equal.', 'Equal differences: linear.'] };
    });

    /* --- data detective --- */
    T('b44-d1', ['clue-ice-cream-sunscreen'], '4.7', 2, function (r) {
      var c = r.p([0.82, 0.85, 0.88, 0.91, 0.94]);
      return { v: { c: c }, q: 'At a made-up beach shop, days with more ice cream sales also have more sunscreen sales (r = ' + c + '). What is the best conclusion?', ov: { card: ['Ice cream and', 'sunscreen sales', 'r = ' + c] }, note: MADE,
        a: 'They rise together, likely because hot, sunny days raise both', why: 'A strong correlation shows two things move together. It does not prove that one causes the other. Here, hot weather is a likely reason for both.',
        w: [['Buying ice cream makes people buy sunscreen', 'Correlation does not prove cause. Look for a third thing that affects both.'], ['They are not related, because r is less than 1', 'r = ' + c + ' is close to 1, so the link is strong.'], ['When one goes up, the other goes down', 'r is positive, so they go up together.']],
        h: 'What else changes on a hot day?', sol: ['r = ' + c + ' is positive and close to 1: a strong link.', 'A link is not proof of a cause.', 'Hot, sunny days can raise both.'] };
    });
    T('b44-d2', ['clue-shoe-size-reading'], '4.7', 2, function (r) {
      var c = r.p([0.78, 0.81, 0.84, 0.87, 0.9]), g = r.p(['grades K to 5', 'grades 1 to 6', 'ages 5 to 11']);
      return { v: { c: c }, q: 'In a made-up study of ' + g + ', students with bigger shoes read more words per minute (r = ' + c + '). What best explains this?', ov: { card: ['Shoe size and', 'reading speed', 'r = ' + c] }, note: MADE,
        a: 'Older students have bigger feet and more reading practice', why: 'Age affects both shoe size and reading. Correlation alone does not prove that one causes the other.',
        w: [['Bigger shoes help students read faster', 'Giving a student bigger shoes would not change their reading. Look for a third thing.'], ['Reading makes feet grow', 'Correlation does not prove cause, in either direction.'], ['There is no correlation', 'r = ' + c + ' is a strong positive correlation.']],
        h: 'What else is different between the youngest and oldest students?', sol: ['r = ' + c + ' is a strong positive correlation.', 'Ask: what could affect both?', 'Age does: older students have bigger feet and more reading practice.'] };
    });
    T('b44-d3', ['clue-temperature-hot-chocolate'], '4.7', 1, function (r) {
      var m = r.p([2, 3, 4]), b = r.p([260, 280, 300]), t = r.p([20, 25, 30, 35, 40, 45]);
      return { v: { m: m, b: b, t: t }, q: 'A café’s made-up line of fit is c = −' + m + 'T + ' + b + ', where c is cups of hot chocolate sold and T is the temperature in °F. Predict the cups sold at ' + t + '°F.', ov: { card: ['c = −' + m + 'T + ' + b, 'T = ' + t + '°F'] }, note: MADE,
        a: b - m * t + ' cups', why: '−' + m + '(' + t + ') + ' + b + ' = −' + m * t + ' + ' + b + ' = ' + (b - m * t) + '.',
        w: [[b + m * t + ' cups', 'The slope is negative, so subtract ' + m * t + '.'], [b - m - t + ' cups', m + 'T means ' + m + ' times T.'], [m * t + ' cups', 'That is only ' + m + ' × ' + t + '. Subtract it from ' + b + '.']],
        h: 'Put ' + t + ' in for T.', sol: ['c = −' + m + '(' + t + ') + ' + b + '.', 'c = −' + m * t + ' + ' + b + '.', 'c = ' + (b - m * t) + ' cups.'] };
    });
    T('b44-d4', ['clue-temperature-hot-chocolate'], '4.7', 2, function (r) {
      var m = r.p([2, 3, 4, 5]), b = r.p([260, 280, 300, 320]);
      return { v: { m: m, b: b }, q: 'A café’s made-up line of fit is c = −' + m + 'T + ' + b + ', where c is cups of hot chocolate sold and T is the temperature in °F. What does the slope mean?', ov: { card: ['c = −' + m + 'T + ' + b] }, note: MADE,
        a: 'About ' + m + ' fewer cups for each degree warmer', why: 'The slope is −' + m + ': when T goes up 1, c goes down ' + m + '.',
        w: [['About ' + m + ' more cups for each degree warmer', 'The slope is negative, so sales go down.'], ['About ' + b + ' cups are sold at 0°F', 'That is the c-intercept, not the slope.'], ['About ' + m + ' degrees colder for each cup sold', 'Slope is the change in cups for each degree. This flips it.']],
        h: 'Slope = change in cups for each 1 degree.', sol: ['Slope = −' + m + '.', 'T up 1 degree: c changes by −' + m + '.', 'About ' + m + ' fewer cups for each degree warmer.'] };
    });
    T('b44-d5', ['clue-video-battery'], '4.7', 2, function (r) {
      var m = r.p([8, 10, 12]), h = r.i(2, 5), p = 100 - m * h, e = r.p([-4, -3, -2, 2, 3, 4]);
      return { v: { m: m, h: h, o: p + e }, q: 'A line of fit for a tablet’s battery is B = 100 − ' + m + 'h, where h is hours of video. After ' + h + ' hours the battery really reads ' + (p + e) + '%. What is the residual (actual − predicted)?', ov: { card: ['B = 100 − ' + m + 'h', 'h = ' + h, 'Actual: ' + (p + e) + '%'] }, note: MADE,
        a: (e < 0 ? '−' : '') + Math.abs(e), why: 'Predicted: 100 − ' + m + '(' + h + ') = ' + p + '. Residual: ' + (p + e) + ' − ' + p + ' = ' + N(e) + '.',
        w: [[(e < 0 ? '' : '−') + Math.abs(e), 'Subtract in order: actual − predicted.'], [String(p), 'That is the predicted percent.'], [String(2 * p + e), 'Subtract the two. Do not add.']],
        h: 'First use the line to predict.', sol: ['Predicted: 100 − ' + m * h + ' = ' + p + '.', 'Residual = actual − predicted.', (p + e) + ' − ' + p + ' = ' + N(e) + '.'] };
    });
    T('b44-d6', ['clue-height-armspan'], '4.7', 1, function (r) {
      var H = r.i(60, 74), k = r.p([0, 1, 2]);
      return { v: { H: H, k: k }, q: 'A class’s made-up line of fit is s = ' + (k ? 'h − ' + k : 'h') + ', where h is height in inches and s is arm span in inches. Predict the arm span of a student who is ' + H + ' inches tall.', ov: { card: ['s = ' + (k ? 'h − ' + k : 'h'), 'h = ' + H + ' in'] }, note: 'People are close to this line, not exactly on it.',
        a: (H - k) + ' inches', why: 's = ' + (k ? H + ' − ' + k + ' = ' + (H - k) : H) + '.',
        w: [[(H + (k || 2)) + ' inches', k ? 'Subtract ' + k + '. Do not add.' : 'The line says s equals h exactly.'], [2 * H + ' inches', 'Put ' + H + ' in for h. Nothing gets doubled.'], [H / 2 + ' inches', 'Arm span is the whole reach, not one arm.']],
        h: 'Put ' + H + ' in for h.', sol: ['s = ' + (k ? 'h − ' + k : 'h') + '.', 's = ' + (k ? H + ' − ' + k : H) + '.', 's = ' + (H - k) + ' inches.'] };
    });

    /* --- shopping on a budget --- */
    T('b45-s1', ['shop-hoodie-backpack'], '2.6', 2, function (r) {
      var h = r.p([28, 32, 35, 38]), s = r.p([4, 5, 6]), B = h + s * r.i(3, 7) + r.i(1, s - 1), k = Math.floor((B - h) / s), nm = r.name();
      return { v: { h: h, s: s, B: B }, q: nm + ' has $' + B + ' to spend. ' + nm + ' buys one hoodie for $' + h + ' and spends the rest on smoothies at $' + s + ' each. What is the greatest number of smoothies ' + nm + ' can buy? (Tax is included.)', ov: { hood: '$' + h, smoo: '$' + s, sign: 'Budget: $' + B }, note: MADE,
        a: k + ' smoothies', why: '$' + B + ' − $' + h + ' = $' + (B - h) + '. ' + (B - h) + ' ÷ ' + s + ' ≈ ' + rnd((B - h) / s, 2) + ', so round down to ' + k + '.',
        w: [[(k + 1) + ' smoothies', 'That costs $' + (h + s * (k + 1)) + ', which is over $' + B + '. Round down.'], [Math.floor(B / s) + ' smoothies', 'Pay for the hoodie first.'], [(k - 1) + ' smoothies', 'There is enough money for one more.']],
        h: 'Solve ' + h + ' + ' + s + 'x ≤ ' + B + '.', sol: [h + ' + ' + s + 'x ≤ ' + B + '.', s + 'x ≤ ' + (B - h) + '.', 'x ≤ ' + rnd((B - h) / s, 2) + '.', 'Whole smoothies only: ' + k + '.'] };
    });
    T('b45-s2', ['shop-hoodie-backpack'], '5.6', 2, function (r) {
      var s = r.p([4, 5, 6]), n = r.p([2, 3]), B = r.p([30, 40, 45, 50, 60]);
      return { v: { s: s, n: n, B: B }, q: 'Smoothies cost $' + s + ' and snack bags cost $' + n + '. A club can spend at most $' + B + '. Which inequality fits x smoothies and y snack bags?', ov: { smoo: '$' + s, snack: '$' + n, sign: 'Spend at most $' + B }, note: MADE,
        a: s + 'x + ' + n + 'y ≤ ' + B, why: s + 'x is the smoothie cost and ' + n + 'y is the snack cost. “At most” means ≤.',
        w: [[s + 'x + ' + n + 'y ≥ ' + B, '“At most $' + B + '” means $' + B + ' or less, so use ≤.'], [n + 'x + ' + s + 'y ≤ ' + B, 'x is smoothies, so x goes with $' + s + '.'], ['x + y ≤ ' + B, 'That counts items, not dollars. Multiply each by its price.']],
        h: 'Price times how many, for each item.', sol: ['Smoothies: ' + s + 'x dollars.', 'Snack bags: ' + n + 'y dollars.', 'Total at most ' + B + ': ' + s + 'x + ' + n + 'y ≤ ' + B + '.'] };
    });
    T('b45-s3', ['shop-hoodie-backpack'], '5.3', 2, function (r) {
      var h = r.p([24, 26, 28, 30, 32, 35]), b = r.p([36, 38, 40, 42, 45]), t1 = 2 * h + b, t2 = h + b;
      return { v: { p: t1, q: t2 }, q: 'Two hoodies and one backpack cost $' + t1 + '. One hoodie and one backpack cost $' + t2 + '. How much is one backpack?', ov: { hood: '?', pack: '?', sign: ['2 hoodies + 1 backpack = $' + t1, '1 hoodie + 1 backpack = $' + t2] }, note: MADE,
        a: '$' + b, why: 'Subtract the two totals: one hoodie is $' + h + '. Then $' + t2 + ' − $' + h + ' = $' + b + '.',
        w: [['$' + h, 'That is the hoodie. Now find the backpack.'], ['$' + (t2 / 2 % 1 ? rnd(t2 / 2, 2).toFixed(2) : t2 / 2), 'The two items do not have to cost the same.'], ['$' + (b + h), 'That is the cost of one of each.']],
        h: 'Subtract the second equation from the first.', sol: ['2h + b = ' + t1 + ' and h + b = ' + t2 + '.', 'Subtract: h = ' + h + '.', h + ' + b = ' + t2 + '.', 'b = $' + b + '.'] };
    });

    /* --- backyard plot: the soil in the picture measures 11 to 5, so every size here is 11k by 5k feet (true to scale) --- */
    T('b45-g1', ['garden-plot'], '8.3', 2, function (r) {
      var k = r.p([1, 2, 3, 4]), w = 5 * k, A = 55 * k * k;
      return { v: { k: k, A: A }, q: 'A garden plot is ' + k + ' ' + (k === 1 ? 'foot' : 'feet') + ' more than twice as long as it is wide. Its area is ' + A + ' square feet. How wide is it?', ov: { top: '2w + ' + k, left: 'w', mid: 'Area ' + A + ' ft²' },
        a: w + ' feet', why: 'w(2w + ' + k + ') = ' + A + '. When w = ' + w + ': ' + w + ' × ' + 11 * k + ' = ' + A + '.',
        w: [[11 * k + ' feet', 'That is the length.'], [(w + 1) + ' feet', 'Check: ' + (w + 1) + ' × ' + (2 * (w + 1) + k) + ' = ' + (w + 1) * (2 * (w + 1) + k) + ', which is too big.'], [rnd(Math.sqrt(A), 1) + ' feet', 'That treats the plot as a square.']],
        h: 'Write w(2w + ' + k + ') = ' + A + ' and set it equal to 0.', sol: ['2w² + ' + (k === 1 ? '' : k) + 'w − ' + A + ' = 0.', '(2w + ' + 11 * k + ')(w − ' + w + ') = 0.', 'w = ' + w + ' (a width can’t be negative).'] };
    });
    T('b45-g2', ['garden-plot'], '7.2', 1, function (r) {
      var k = r.p([1, 2, 3, 4]);
      return { v: { k: k }, q: 'A garden plot is w feet wide and 2w + ' + k + ' feet long. Which expression gives its area?', ov: { top: '2w + ' + k, left: 'w' },
        a: '2w² + ' + (k === 1 ? '' : k) + 'w', why: 'w · 2w = 2w² and w · ' + k + ' = ' + (k === 1 ? '' : k) + 'w.',
        w: [['2w² + ' + k, 'Multiply w by both terms.'], ['3w + ' + k, 'That adds the sides. Area multiplies them.'], ['6w + ' + 2 * k, 'That is the perimeter.']],
        h: 'Area = width × length.', sol: ['w(2w + ' + k + ').', 'w · 2w = 2w².', 'w · ' + k + ' = ' + (k === 1 ? '' : k) + 'w.', '2w² + ' + (k === 1 ? '' : k) + 'w square feet.'] };
    });
  })();

  /* ================= zips 28-34 and 36 (2026-12-15). Photos were measured: every size shown keeps the picture's own shape. ================= */
  (function () {
    var MOD = 'The equation is a model, used here for practice.', MADE = 'Made-up numbers for practice.', PATH = 'The formula uses time. The photo shows the path, not the measurements.';
    function c1(n) { return n === 1 ? '' : n; }
    function pic(id, alt, R) { scene(id, 'real/' + id + '.jpg', alt, R); }
    pic('fountain-arc', 'A stream of water makes a tall, even arch over a round fountain.', { top: ['p', 50, 4.5, 30, 3.4], wide: ['p', 50, 82, 30, 3.4], card: ['p', 50, 93, 80, 3.8] });
    pic('bridge-arch', 'A bridge over a river, held up by one wide arch.', { top: ['p', 50, 37, 30, 3.4], wide: ['p', 50, 77, 34, 3.4], card: ['p', 50, 91, 80, 3.8] });
    pic('arch-entrance', 'A building entrance inside a tall curved concrete arch.', { top: ['p', 50, 5, 30, 3.4], wide: ['p', 50, 82, 34, 3.4], card: ['p', 50, 93, 80, 3.8] });
    pic('half-pipe', 'A skateboarder in a helmet and pads rides a wooden half-pipe ramp.', { wide: ['p', 50, 27, 34, 3.4], card: ['p', 50, 12, 80, 3.8] });
    pic('satellite-dish', 'A large satellite dish on a stand in a field, pointing at the sky.', { card: ['p', 74, 12, 44, 3.4] });
    pic('ball-thrown', 'A teen throws a ball. A dashed arc shows it rise, peak, and land on the grass.', { card: ['p', 50, 94, 84, 3.6] });
    pic('water-balloon', 'A teen launches a water balloon that arcs across a backyard and splashes.', { card: ['p', 50, 94, 84, 3.6] });
    pic('model-rocket', 'A model rocket climbs into a blue sky, leaving a trail of smoke.', { card: ['p', 50, 94, 84, 3.6] });
    pic('firework-arc', 'A firework streaks up over a lake at night and bursts.', { card: ['p', 50, 94, 84, 3.6] });
    pic('platform-diver', 'A diver leaps from a platform, shown at several moments, and enters a pool.', { card: ['p', 50, 95, 84, 3.6] });
    pic('dolphin-jump', 'A dolphin leaps out of the ocean.', { card: ['p', 50, 94, 84, 3.6] });
    pic('free-throw', 'A basketball player shoots a free throw. The ball is shown along its arc to the hoop.', { card: ['p', 50, 94, 84, 3.6] });
    pic('hoodie-sale', 'Students sell hoodies at a student council table in a school hallway.', { card: ['p', 50, 93, 90, 3.6] });
    pic('theater-tickets', 'Students buy tickets at a theater box office.', { card: ['p', 50, 93, 90, 3.6] });
    pic('bake-sale-profit', 'Students in blue aprons sell cookies and muffins at a school bake sale.', { card: ['p', 50, 93, 90, 3.6] });
    pic('open-top-box', 'A cardboard sheet with a square marked in each corner, then the sides folding up, then a finished box with no lid.', { L: ['p', 23.5, 3, 18, 3], W: ['p', 4.5, 26, 9, 3], x: ['p', 8, 10.5, 9, 2.8], card: ['p', 82, 91, 32, 3.2] });
    pic('animal-pen', 'Two goats and a sheep in a rectangular fenced pen, seen from above.', { top: ['p', 50, 5, 40, 3.6], left: ['p', 8, 48, 15, 3.4], mid: ['p', 45, 70, 40, 3.8] });
    pic('pool-walkway', 'A rectangular pool with a stone walkway of even width all the way around, seen from above.', { top: ['p', 50, 31, 30, 3.6], left: ['p', 22, 50, 12, 3.4], x: ['p', 90, 50, 9, 3.4], card: ['p', 50, 94, 80, 3.6] });
    pic('divided-dog-run', 'A rectangular dog run seen from above. One fence down the middle splits it into two equal parts.', { top: ['p', 50, 6, 40, 3.6], left: ['p', 8, 48, 15, 3.4], card: ['p', 50, 94, 80, 3.6] });
    pic('garden-shed', 'A rectangular garden seen from above, with a square shed in one corner.', { top: ['p', 42, 12, 40, 3.6], left: ['p', 8, 48, 15, 3.4], shed: ['p', 77.5, 32, 15, 3.4], card: ['p', 50, 89, 80, 3.6] });
    pic('l-patio', 'An L-shaped stone patio seen from above.', { top: ['p', 31, 4, 24, 3.4], left: ['p', 10, 48, 16, 3.4], bot: ['p', 50, 95, 24, 3.4], right: ['p', 90, 69, 16, 3.4], card: ['p', 70, 25, 40, 3.6] });
    pic('wood-frame', 'A wooden frame of even width around a blank rectangle.', { top: ['p', 50, 21, 30, 3.6], left: ['p', 25, 48, 12, 3.4], x: ['p', 13.7, 48, 8, 3.2], card: ['p', 50, 58, 50, 3.6] });
    pic('triangle-flower-bed', 'A triangle flower bed seen from above, with its longest side along the bottom.', { base: ['p', 50, 91, 50, 3.6], card: ['p', 72, 20, 46, 3.6] });
    pic('school-banner', 'A long blank white banner hangs on a brick wall.', { top: ['p', 50, 14, 40, 3.6], left: ['p', 8, 50, 13, 3.2], mid: ['p', 50, 50, 50, 4] });
    pic('dog-run-house', 'A dog lies in a fenced yard. The house is one side, and fence makes the other three.', { card: ['p', 50, 92, 84, 3.6] });
    pic('tiled-floor', 'A square patio of 36 square tiles, 6 across and 6 down. Each side is labeled x + 4.', { card: ['p', 53, 96, 60, 3.4] });
    pic('pond-path', 'A round pond 12 feet across with a stone path x feet wide all the way around it.', { card: ['p', 86, 92, 26, 3.2] });
    pic('four-part-garden', 'A rectangular garden bed split into four equal parts. The top is labeled 2x + 6 and the side is labeled x + 4.', { card: ['p', 50, 95, 60, 3.4] });
    scene('bounce-decay', 'site/bounce-decay.svg', 'A ball bounces five times. Each peak is lower than the one before.', { card: ['p', 66, 12, 60, 3.8] });

    /* ----- arches: the vertex is at the top ----- */
    var F = [[0.1, 11, 12.1], [0.11, 10, 11], [0.2, 5.5, 6.05], [0.22, 5, 5.5]];
    T('b28-f1', ['fountain-arc'], '8.3', 1, function (r) {
      var f = r.p(F), a = f[0], z = 2 * f[1];
      return { v: { a: a, z: z }, q: 'Water from a fountain follows h = −' + a + 'x(x − ' + z + '), where x is feet from the left nozzle. How far from the left nozzle does the water land?', ov: { card: 'h = −' + a + 'x(x − ' + z + ')' }, note: MOD,
        a: z + ' feet', why: 'The height is 0 when x = 0 or x = ' + z + '. It starts at 0 and lands at ' + z + '.',
        w: [[f[1] + ' feet', 'That is halfway, where the water is highest.'], ['−' + z + ' feet', 'x − ' + z + ' = 0 gives x = ' + z + ', not −' + z + '.'], ['0 feet', 'That is where the water starts.']],
        h: 'Set each factor equal to 0.', sol: ['0 = −' + a + 'x(x − ' + z + ').', 'x = 0 or x − ' + z + ' = 0.', 'It starts at 0 and lands at x = ' + z + ' feet.'] };
    });
    T('b28-f2', ['fountain-arc'], '8.1', 2, function (r) {
      var f = r.p(F), z = 2 * f[1], d = r.i(1, Math.ceil(f[1]) - 2);
      return { v: { z: z, d: d }, q: 'A stream of water starts at x = 0 and lands at x = ' + z + ' feet. The arch is symmetric. The water at x = ' + d + ' is the same height as the water at what other x?', ov: { wide: z + ' ft wide' }, note: MOD,
        a: 'x = ' + (z - d), why: 'The middle is x = ' + f[1] + '. ' + d + ' is ' + (f[1] - d) + ' to the left, so go ' + (f[1] - d) + ' to the right: ' + (z - d) + '.',
        w: [['x = ' + f[1], 'That is the middle, where the water is highest.'], ['x = ' + (z + d), 'That is past where the water lands.'], ['x = −' + d, 'The middle is x = ' + f[1] + ', not x = 0.']],
        h: 'Find the middle first.', sol: ['Middle: ' + z + ' ÷ 2 = ' + f[1] + '.', f[1] + ' − ' + d + ' = ' + (f[1] - d) + ' feet from the middle.', f[1] + ' + ' + (f[1] - d) + ' = ' + (z - d) + '.'] };
    });
    var B = [[0.011, 50, 27.5], [0.0275, 20, 11], [0.0055, 100, 55], [0.055, 10, 5.5]];
    T('b29-b1', ['bridge-arch'], '8.4', 2, function (r) {
      var b = r.p(B);
      return { v: { a: b[0], H: b[2] }, q: 'A bridge arch follows y = −' + b[0] + 'x² + ' + b[2] + ' (in feet), with x = 0 in the middle. The arch meets its supports where y = 0. How wide is the arch?', ov: { wide: '?', card: 'y = −' + b[0] + 'x² + ' + b[2] }, note: MOD,
        a: 2 * b[1] + ' feet', why: 'x² = ' + b[2] + ' ÷ ' + b[0] + ' = ' + N(b[1] * b[1]) + ', so x = ±' + b[1] + '. From −' + b[1] + ' to ' + b[1] + ' is ' + 2 * b[1] + ' feet.',
        w: [[b[1] + ' feet', 'That is from the middle to one side. Double it.'], [N(b[1] * b[1]) + ' feet', 'That is x². Take the square root.'], [b[2] + ' feet', 'That is the height in the middle.']],
        h: 'Set y = 0 and solve for x².', sol: [b[0] + 'x² = ' + b[2] + '.', 'x² = ' + N(b[1] * b[1]) + '.', 'x = ±' + b[1] + '.', 'Width: ' + 2 * b[1] + ' feet.'] };
    });
    T('b29-b2', ['bridge-arch'], '8.1', 1, function (r) {
      var b = r.p(B);
      return { v: { H: b[2] }, q: 'A bridge arch follows y = −' + b[0] + 'x² + ' + b[2] + ' (in feet). What does the ' + b[2] + ' tell you?', ov: { card: 'y = −' + b[0] + 'x² + ' + b[2] }, note: MOD,
        a: 'The arch is ' + b[2] + ' feet tall in the middle', why: 'In the middle, x = 0, so y = ' + b[2] + '. That is the vertex.',
        w: [['The arch is ' + b[2] + ' feet wide', 'Width comes from where y = 0.'], ['The arch opens up', 'The negative in front of x² makes it open down.'], ['The arch is ' + b[2] + ' feet from the middle to one side', 'That is an x-value. ' + b[2] + ' is the y-value when x = 0.']],
        h: 'Put in x = 0.', sol: ['y = −' + b[0] + '(0)² + ' + b[2] + '.', 'y = ' + b[2] + '.', 'The top of the arch is ' + b[2] + ' feet up.'] };
    });
    var A = [[0.14, 10, 14], [0.07, 20, 28], [0.28, 5, 7]];
    T('b30-a1', ['arch-entrance'], '8.2', 2, function (r) {
      var k = r.p(A), d = r.i(1, k[1] - 1), y = rnd(k[2] - k[0] * d * d, 2);
      return { v: { a: k[0], H: k[2], d: d }, q: 'An entrance arch follows y = −' + k[0] + 'x² + ' + k[2] + ' (in feet), with x = 0 in the middle. How tall is the arch ' + d + ' ' + (d === 1 ? 'foot' : 'feet') + ' from the middle?', ov: { card: 'y = −' + k[0] + 'x² + ' + k[2] }, note: MOD,
        a: y + ' feet', why: '−' + k[0] + '(' + d * d + ') + ' + k[2] + ' = ' + y + '.',
        w: [[rnd(k[2] + k[0] * d * d, 2) + ' feet', 'The x² term is negative, so subtract.'], [k[2] + ' feet', 'That is the height in the middle.'], [rnd(k[0] * d * d, 2) + ' feet', 'That is how far it drops from the top. Subtract it from ' + k[2] + '.']],
        h: 'Square ' + d + ' first.', sol: [d + '² = ' + d * d + '.', k[0] + ' × ' + d * d + ' = ' + rnd(k[0] * d * d, 2) + '.', k[2] + ' − ' + rnd(k[0] * d * d, 2) + ' = ' + y + ' feet.'] };
    });
    T('b30-a2', ['arch-entrance'], '8.2', 2, function (r) {
      var k = r.p(A);
      return { v: { H: k[2], p: k[1] }, q: 'An entrance arch is ' + k[2] + ' feet tall in the middle and ' + 2 * k[1] + ' feet wide at the ground. With x = 0 in the middle, which equation fits?', ov: { top: k[2] + ' ft tall', wide: 2 * k[1] + ' ft wide' }, note: MOD,
        a: 'y = −' + k[0] + 'x² + ' + k[2], why: 'At x = ' + k[1] + ', y is ' + k[2] + ' − ' + k[0] + '(' + k[1] * k[1] + ') = 0, so it meets the ground there.',
        w: [['y = ' + k[0] + 'x² + ' + k[2], 'That opens up. An arch opens down.'], ['y = −' + k[0] + 'x² + ' + 2 * k[1], 'The number at the end is the height, not the width.'], ['y = −' + rnd(k[0] / 4, 4) + 'x² + ' + k[2], 'That reaches the ground at x = ' + 2 * k[1] + '. Each side is only ' + k[1] + ' feet from the middle.']],
        h: 'Each side meets the ground ' + k[1] + ' feet from the middle.', sol: ['The top is ' + k[2] + ': y = −ax² + ' + k[2] + '.', 'At x = ' + k[1] + ', y = 0: ' + k[1] * k[1] + 'a = ' + k[2] + '.', 'a = ' + k[0] + '.', 'y = −' + k[0] + 'x² + ' + k[2] + '.'] };
    });
    var P = [[0.075, 10, 7.5], [0.0625, 12, 9], [0.0375, 20, 15]];
    T('b28-p1', ['half-pipe'], '8.2', 2, function (r) {
      var k = r.p(P);
      return { v: { a: k[0], W: 2 * k[1] }, q: 'A ramp’s curve follows y = ' + k[0] + 'x² (in feet), with the bottom at x = 0. The ramp is ' + 2 * k[1] + ' feet wide from edge to edge. How tall are the edges?', ov: { wide: 2 * k[1] + ' ft wide', card: 'y = ' + k[0] + 'x²' }, note: MOD,
        a: k[2] + ' feet', why: 'Each edge is ' + k[1] + ' feet from the middle: ' + k[0] + '(' + k[1] + ')² = ' + k[2] + '.',
        w: [[k[2] * 4 + ' feet', 'Use half the width: each edge is ' + k[1] + ' feet from the middle.'], [rnd(k[0] * k[1], 3) + ' feet', 'Square the ' + k[1] + ' first.'], [rnd(k[0] * 2 * k[1], 3) + ' feet', 'Use half the width, then square it.']],
        h: 'How far is each edge from the middle?', sol: [2 * k[1] + ' ÷ 2 = ' + k[1] + ' feet from the middle.', k[1] + '² = ' + k[1] * k[1] + '.', k[0] + ' × ' + k[1] * k[1] + ' = ' + k[2] + ' feet.'] };
    });
    T('b28-p2', ['half-pipe'], '8.1', 1, function (r) {
      var k = r.p(P);
      return { v: { a: k[0] }, q: 'A ramp’s curve follows y = ' + k[0] + 'x², with the bottom at x = 0. Is its vertex a maximum or a minimum, and where?', ov: { card: 'y = ' + k[0] + 'x²' }, note: MOD,
        a: 'A minimum at (0, 0)', why: k[0] + ' is positive, so the curve opens up and the vertex is its lowest point.',
        w: [['A maximum at (0, 0)', 'A maximum is the top of a curve that opens down.'], ['A minimum at (0, ' + k[0] + ')', 'When x = 0, y = ' + k[0] + '(0) = 0.'], ['A maximum at (' + k[0] + ', 0)', 'The curve opens up, so it has a lowest point, at x = 0.']],
        h: 'Does it open up or down?', sol: [k[0] + ' is positive: opens up.', 'So the vertex is a minimum.', 'At x = 0, y = 0: (0, 0).'] };
    });
    T('b28-d1', ['satellite-dish'], '8.2', 3, function (r) {
      var k = r.p([[5, 2], [10, 4], [4, 2], [10, 3], [5, 1]]), a = rnd(k[1] / (k[0] * k[0]), 4);
      return { v: { p: k[0], d: k[1] }, q: 'A satellite dish is ' + 2 * k[0] + ' feet across and ' + k[1] + ' ' + (k[1] === 1 ? 'foot' : 'feet') + ' deep. Its curve follows y = ax² with the bottom at (0, 0). What is a?', ov: { card: [2 * k[0] + ' ft across', k[1] + ' ft deep'] }, note: 'Picture the dish turned to point straight up. The photo is not to scale.',
        a: 'a = ' + a, why: 'The rim is at (' + k[0] + ', ' + k[1] + '): ' + k[1] + ' = a(' + k[0] + ')², so a = ' + k[1] + '/' + k[0] * k[0] + ' = ' + a + '.',
        w: [['a = ' + rnd(a / 4, 5), 'Use half the distance across: the rim is ' + k[0] + ' feet from the middle.'], ['a = ' + rnd(k[1] / k[0], 4), 'Square the ' + k[0] + ' before you divide.'], ['a = ' + rnd(1 / a, 2), 'Divide the depth by x², not the other way around.']],
        h: 'The rim is ' + k[0] + ' feet from the middle and ' + k[1] + ' up.', sol: ['Rim point: (' + k[0] + ', ' + k[1] + ').', k[1] + ' = a · ' + k[0] * k[0] + '.', 'a = ' + k[1] + ' ÷ ' + k[0] * k[0] + ' = ' + a + '.'] };
    });

    /* ----- things that fly: time in the air ----- */
    T('b28-t1', ['ball-thrown', 'water-balloon'], '8.3', 3, function (r, sc) {
      var k = r.i(5, 8), v = 4 * (k - 1);
      return { v: { v: v, s: k }, q: 'Something is thrown from ' + k + ' feet up. Its height after t seconds is h = −16t² + ' + v + 't + ' + k + '. When does it hit the ground?', ov: { card: 'h = −16t² + ' + v + 't + ' + k }, note: PATH,
        a: k / 4 + ' seconds', why: 'Set h = 0: 16t² − ' + v + 't − ' + k + ' = 0, so (4t − ' + k + ')(4t + 1) = 0. Time is positive: t = ' + k / 4 + '.',
        w: [['0.25 seconds', '4t + 1 = 0 gives t = −0.25, and time can’t be negative.'], [v / 32 + ' seconds', 'That is when it is highest.'], [k + ' seconds', '4t = ' + k + ', so divide by 4.']],
        h: 'Set h = 0. Try (4t − ' + k + ')(4t + 1).', sol: ['16t² − ' + v + 't − ' + k + ' = 0.', '(4t − ' + k + ')(4t + 1) = 0.', 't = ' + k / 4 + ' or t = −0.25.', 'Keep the positive time: ' + k / 4 + ' seconds.'] };
    });
    T('b28-t2', ['water-balloon', 'model-rocket'], '8.5', 2, function (r) {
      var v = r.p([32, 40, 48, 64]), H = v * v / 64, hit = r.i(0, 1), g = hit ? H - r.p([1, 2, 4]) : H + r.p([2, 4, 6]);
      return { v: { v: v, g: g }, q: 'An object goes up with height h = −16t² + ' + v + 't. Does it ever reach ' + g + ' feet? Use the discriminant of −16t² + ' + v + 't − ' + g + ' = 0.', ov: { card: ['h = −16t² + ' + v + 't', 'Reach ' + g + ' ft?'] }, note: PATH,
        a: hit ? 'Yes, twice: the discriminant is positive' : 'No: the discriminant is negative', why: v + '² − 4(−16)(−' + g + ') = ' + N(v * v) + ' − ' + N(64 * g) + ' = ' + N(v * v - 64 * g) + '.',
        w: [[hit ? 'No: the discriminant is negative' : 'Yes, twice: the discriminant is positive', 'Find ' + N(v * v) + ' − ' + N(64 * g) + ' again and check its sign.'], ['Yes, exactly once: the discriminant is 0', 'That happens only at the top, ' + H + ' feet.'], ['There is not enough information', 'You have a, b, and c, so you can find b² − 4ac.']],
        h: 'Find b² − 4ac with a = −16, b = ' + v + ', c = −' + g + '.', sol: ['b² = ' + N(v * v) + '.', '4ac = 4(−16)(−' + g + ') = ' + N(64 * g) + '.', N(v * v) + ' − ' + N(64 * g) + ' = ' + N(v * v - 64 * g) + '.', hit ? 'Positive: two times, once going up and once coming down.' : 'Negative: it never gets that high.'] };
    });
    T('b30-r1', ['model-rocket', 'firework-arc'], '8.3', 2, function (r) {
      var t = r.i(3, 9), v = 16 * t;
      return { v: { v: v }, q: 'An object is launched from the ground. If it coasts the whole way, its height is h = −16t² + ' + v + 't. How long until it is back on the ground?', ov: { card: 'h = −16t² + ' + v + 't' }, note: PATH,
        a: t + ' seconds', why: '−16t(t − ' + t + ') = 0, so t = 0 (launch) or t = ' + t + ' (landing).',
        w: [[t / 2 + ' seconds', 'That is the time at the top, halfway through.'], ['0 seconds', 'That is the launch.'], [v + ' seconds', 'Factor out 16t: ' + v + ' ÷ 16 = ' + t + '.']],
        h: 'Factor out −16t.', sol: ['−16t² + ' + v + 't = 0.', '−16t(t − ' + t + ') = 0.', 't = 0 or t = ' + t + '.', 'It lands at ' + t + ' seconds.'] };
    });
    T('b30-v1', ['platform-diver'], '8.3', 2, function (r) {
      var k = r.p([[5, 3, 8], [6, 4, 8], [5, 4, 4], [6, 5, 4]]), s = k[0] * k[1], v = k[2], t = k[0] / 4;
      return { v: { v: v, s: s }, q: 'A diver leaves a platform ' + s + ' feet above the water. The diver’s height is h = −16t² + ' + v + 't + ' + s + '. When does the diver reach the water?', ov: { card: 'h = −16t² + ' + v + 't + ' + s }, note: PATH,
        a: t + ' seconds', why: 'Put in t = ' + t + ': −16(' + t * t + ') + ' + v * t + ' + ' + s + ' = 0.',
        w: [[k[1] / 4 + ' seconds', 'That solution is −' + k[1] / 4 + ', and time can’t be negative.'], [v / 32 + ' seconds', 'That is when the diver is highest.'], [t * 2 + ' seconds', 'Check it: the height would be below 0 by then.']],
        h: 'The water is h = 0.', sol: ['16t² − ' + v + 't − ' + s + ' = 0.', '(4t − ' + k[0] + ')(4t + ' + k[1] + ') = 0.', 't = ' + t + ' or t = −' + k[1] / 4 + '.', 'Keep the positive time: ' + t + ' seconds.'] };
    });
    T('b30-d1', ['dolphin-jump'], '8.2', 2, function (r) {
      var v = r.p([16, 20, 24, 28]), H = v * v / 64;
      return { v: { v: v }, q: 'A dolphin leaves the water at t = 0. Its height is h = −16t² + ' + v + 't feet. How high does it jump?', ov: { card: 'h = −16t² + ' + v + 't' }, note: PATH,
        a: H + ' feet', why: 'It is highest at t = ' + v + '/32 = ' + v / 32 + '. Then h = −16(' + v / 32 + ')² + ' + v + '(' + v / 32 + ') = ' + H + '.',
        w: [[v / 32 + ' feet', 'That is the time at the top, in seconds.'], [2 * H + ' feet', 'Include the −16t² part.'], [v + ' feet', 'That is the starting speed, in feet per second.']],
        h: 'Find the time at the top first: t = −b/(2a).', sol: ['t = −' + v + '/(2 · −16) = ' + v / 32 + '.', '−16(' + v / 32 + ')² = −' + H + '.', v + '(' + v / 32 + ') = ' + 2 * H + '.', 'h = ' + H + ' feet.'] };
    });
    T('b29-k1', ['free-throw'], '8.2', 2, function (r) {
      var k = r.p([8, 9, 10, 11]), y = rnd(11 - 0.04 * (15 - k) * (15 - k), 2), go = y === 10;
      return { v: { k: k }, q: 'A practice shot follows y = −0.04(x − ' + k + ')² + 11, where x is feet from the shooter. The hoop is 15 feet away and 10 feet high. How high is the ball at x = 15?', ov: { card: 'y = −0.04(x − ' + k + ')² + 11' }, note: MOD,
        a: y + ' feet' + (go ? ': it is right at the hoop' : y < 10 ? ': it is too low' : ': it is too high'), why: '−0.04(' + (15 - k) + ')² + 11 = −' + rnd(0.04 * (15 - k) * (15 - k), 2) + ' + 11 = ' + y + '.',
        w: [['11 feet: it is too high', 'That is the top of the shot, at x = ' + k + '.'], [rnd(11 + 0.04 * (15 - k) * (15 - k), 2) + ' feet: it is too high', 'The −0.04 is negative, so subtract.'], [rnd(11 - 0.04 * (15 - k), 2) + ' feet: it is too high', 'Square ' + (15 - k) + ' before you multiply.']],
        h: 'Put in x = 15. Square first.', sol: ['15 − ' + k + ' = ' + (15 - k) + '.', (15 - k) + '² = ' + (15 - k) * (15 - k) + '.', '−0.04 × ' + (15 - k) * (15 - k) + ' = −' + rnd(0.04 * (15 - k) * (15 - k), 2) + '.', '11 − ' + rnd(0.04 * (15 - k) * (15 - k), 2) + ' = ' + y + ' feet.'] };
    });

    /* ----- money ----- */
    T('b28-h1', ['hoodie-sale'], '7.2', 2, function (r) {
      var p = r.p([20, 24, 28, 30]), n = r.p([40, 60, 80]), s = r.p([2, 3]), m = n - p * s; if (m <= 0) return null;
      return { v: { p: p, n: n, s: s }, q: 'A hoodie costs $' + p + ', and ' + n + ' sell. Each $1 increase means ' + s + ' fewer sell. After x increases, the money made is (' + p + ' + x)(' + n + ' − ' + s + 'x). Multiply it out.', ov: { card: 'Price: ' + p + ' + x   ·   Sold: ' + n + ' − ' + s + 'x' }, note: MADE,
        a: '−' + s + 'x² + ' + m + 'x + ' + N(p * n), why: p + ' · ' + n + ' = ' + N(p * n) + ', the middle is ' + n + 'x − ' + p * s + 'x = ' + m + 'x, and x · (−' + s + 'x) = −' + s + 'x².',
        w: [['−' + s + 'x² + ' + (n + p * s) + 'x + ' + N(p * n), p + ' · (−' + s + 'x) is negative, so subtract ' + p * s + 'x.'], ['−' + s + 'x² + ' + N(p * n), 'Do not skip the two middle products.'], [s + 'x² + ' + m + 'x + ' + N(p * n), 'x · (−' + s + 'x) is negative.']],
        h: 'Multiply each part of the first by each part of the second.', sol: [p + ' · ' + n + ' = ' + N(p * n) + '.', p + ' · (−' + s + 'x) = −' + p * s + 'x.', 'x · ' + n + ' = ' + n + 'x.', 'x · (−' + s + 'x) = −' + s + 'x².', 'Add: −' + s + 'x² + ' + m + 'x + ' + N(p * n) + '.'] };
    });
    T('b29-t1', ['theater-tickets'], '8.2', 3, function (r) {
      var p = r.p([8, 10, 12]), g = r.i(2, 5), s = 10, n = s * (p + 2 * g), R = (p + g) * (n - s * g);
      return { v: { p: p, n: n }, q: 'Show tickets cost $' + p + ', and ' + n + ' people come. Each $1 increase means 10 fewer people. Ticket money is R = (' + p + ' + x)(' + n + ' − 10x). What ticket price brings in the most money?', ov: { card: 'R = (' + p + ' + x)(' + n + ' − 10x)' }, note: MADE,
        a: '$' + (p + g), why: 'The zeros are x = −' + p + ' and x = ' + n / s + '. Halfway between is x = ' + g + ', so the price is ' + p + ' + ' + g + ' = $' + (p + g) + '.',
        w: [['$' + g, 'That is how many $1 increases. Add it to $' + p + '.'], ['$' + (p + 2 * g), 'That is too far. The top is halfway between the zeros.'], ['$' + p, 'R grows from $' + N(p * n) + ' to $' + N(R) + ' after ' + g + ' increases.']],
        h: 'The top of a parabola is halfway between its zeros.', sol: ['Zeros: x = −' + p + ' and x = ' + n / s + '.', 'Halfway: (−' + p + ' + ' + n / s + ') ÷ 2 = ' + g + '.', 'Price: ' + p + ' + ' + g + ' = $' + (p + g) + '.'] };
    });
    T('b30-m1', ['bake-sale-profit'], '8.3', 2, function (r) {
      var a = r.i(2, 4), b = a + r.p([4, 5, 6, 7]);
      return { v: { a: a, b: b }, q: 'A bake sale’s profit is P = −10(x − ' + a + ')(x − ' + b + '), where x is the price of a box of cookies in dollars. At which prices does the sale break even (make $0)?', ov: { card: 'P = −10(x − ' + a + ')(x − ' + b + ')' }, note: MADE,
        a: '$' + a + ' and $' + b, why: 'P = 0 when either factor is 0: x = ' + a + ' or x = ' + b + '.',
        w: [['$' + (a + b) / 2 + ' only', 'That price, halfway between, makes the most profit.'], ['−$' + a + ' and −$' + b, 'x − ' + a + ' = 0 gives x = ' + a + '. A price can’t be negative.'], ['$10 only', 'The −10 stretches the curve. It is not a zero.']],
        h: 'Set each factor equal to 0.', sol: ['0 = −10(x − ' + a + ')(x − ' + b + ').', 'x − ' + a + ' = 0 or x − ' + b + ' = 0.', 'x = ' + a + ' or x = ' + b + '.'] };
    });

    /* ----- shapes seen from above ----- */
    var BX = [[17, 12, 3], [23, 16, 4], [29, 20, 5]];
    T('b29-o1', ['open-top-box'], '7.2', 2, function (r) {
      var k = r.p(BX), L = k[0], W = k[1];
      return { v: { L: L, W: W }, q: 'A cardboard sheet is ' + L + ' inches by ' + W + ' inches. A square x inches wide is cut from each corner, and the sides fold up. Which expression gives the area of the bottom of the box?', ov: { L: L + ' in', W: W + ' in', x: 'x' },
        a: '4x² − ' + 2 * (L + W) + 'x + ' + L * W, why: 'x comes off both ends of each side: (' + L + ' − 2x)(' + W + ' − 2x).',
        w: [['x² − ' + (L + W) + 'x + ' + L * W, 'That takes x off only one end. Take 2x off each side.'], ['4x² + ' + L * W, 'Do not skip the middle terms.'], [L * W + ' − 4x²', 'That is the whole sheet without its corners. The flaps are not part of the bottom.']],
        h: 'Each side loses x at both ends.', sol: ['(' + L + ' − 2x)(' + W + ' − 2x).', L * W + ' − ' + 2 * L + 'x − ' + 2 * W + 'x + 4x².', '4x² − ' + 2 * (L + W) + 'x + ' + L * W + '.'] };
    });
    T('b29-o2', ['open-top-box'], '8.3', 3, function (r) {
      var k = r.p(BX), L = k[0], W = k[1], x = k[2], S = (L - 2 * x) * (W - 2 * x);
      return { v: { L: L, W: W, S: S }, q: 'A ' + L + '-inch by ' + W + '-inch sheet has an x-inch square cut from each corner. The bottom of the box must be ' + S + ' square inches. What is x?', ov: { L: L + ' in', W: W + ' in', x: 'x', card: 'Bottom: ' + S + ' in²' },
        a: x + ' inches', why: '(' + L + ' − ' + 2 * x + ')(' + W + ' − ' + 2 * x + ') = ' + (L - 2 * x) + ' × ' + (W - 2 * x) + ' = ' + S + '.',
        w: [[2 * x + ' inches', 'That is how much each side loses in all.'], [(L + W) / 2 - x + ' inches', 'That also solves the equation, but the sheet is not big enough to cut that.'], [(x - 1) + ' inches', 'Check: ' + (L - 2 * x + 2) + ' × ' + (W - 2 * x + 2) + ' = ' + (L - 2 * x + 2) * (W - 2 * x + 2) + ', which is too big.']],
        h: 'Solve (' + L + ' − 2x)(' + W + ' − 2x) = ' + S + '.', sol: ['4x² − ' + 2 * (L + W) + 'x + ' + L * W + ' = ' + S + '.', '4x² − ' + 2 * (L + W) + 'x + ' + (L * W - S) + ' = 0.', 'x = ' + x + ' or x = ' + ((L + W) / 2 - x) + '.', 'Only ' + x + ' fits on the sheet.'] };
    });
    T('b29-e1', ['animal-pen'], '8.3', 2, function (r) {
      var k = r.p([2, 4, 5, 6, 10]), w = 4 * k, Ar = 28 * k * k;
      return { v: { d: 3 * k, A: Ar }, q: 'An animal pen is ' + 3 * k + ' feet longer than it is wide. Its area is ' + N(Ar) + ' square feet. How wide is it?', ov: { top: 'w + ' + 3 * k, left: 'w', mid: N(Ar) + ' ft²' },
        a: w + ' feet', why: w + ' × ' + (w + 3 * k) + ' = ' + N(Ar) + '.',
        w: [[7 * k + ' feet', 'That is the length.'], [(w - 1) + ' feet', 'Check: ' + (w - 1) + ' × ' + (w - 1 + 3 * k) + ' = ' + N((w - 1) * (w - 1 + 3 * k)) + ', which is too small.'], ['−' + 7 * k + ' feet', 'That solves the equation, but a width can’t be negative.']],
        h: 'Solve w(w + ' + 3 * k + ') = ' + N(Ar) + '.', sol: ['w² + ' + 3 * k + 'w − ' + N(Ar) + ' = 0.', '(w + ' + 7 * k + ')(w − ' + w + ') = 0.', 'w = ' + w + ' feet.'] };
    });
    T('b29-e2', ['animal-pen'], '2.2', 1, function (r) {
      var k = r.p([2, 4, 5, 6, 10]);
      return { v: { d: 3 * k, P: 22 * k }, q: 'An animal pen is ' + 3 * k + ' feet longer than it is wide. The fence around it is ' + 22 * k + ' feet long. How wide is the pen?', ov: { top: 'w + ' + 3 * k, left: 'w', mid: 'Fence: ' + 22 * k + ' ft' },
        a: 4 * k + ' feet', why: '4w + ' + 6 * k + ' = ' + 22 * k + ', so 4w = ' + 16 * k + ' and w = ' + 4 * k + '.',
        w: [[7 * k + ' feet', 'That is the length.'], [rnd(19 * k / 4, 2) + ' feet', 'There are two long sides, so subtract ' + 3 * k + ' twice.'], [8 * k + ' feet', 'The fence has 4 sides, so divide by 4.']],
        h: 'Add all four sides.', sol: ['w + w + (w + ' + 3 * k + ') + (w + ' + 3 * k + ') = ' + 22 * k + '.', '4w + ' + 6 * k + ' = ' + 22 * k + '.', '4w = ' + 16 * k + '.', 'w = ' + 4 * k + ' feet.'] };
    });
    T('b30-w1', ['pool-walkway'], '7.2', 2, function (r) {
      var k = r.p([1, 2]), L = 20 * k, W = 9 * k;
      return { v: { L: L, W: W }, q: 'A pool is ' + L + ' feet by ' + W + ' feet. A walkway x feet wide goes all the way around it. Which expression gives the area of the pool and walkway together?', ov: { top: L + ' ft', left: W + ' ft', x: 'x' },
        a: '4x² + ' + 2 * (L + W) + 'x + ' + L * W, why: 'The walkway adds x on both sides: (' + L + ' + 2x)(' + W + ' + 2x).',
        w: [['x² + ' + (L + W) + 'x + ' + L * W, 'That adds x on only one side. Add 2x to each length.'], ['4x² + ' + 2 * (L + W) + 'x', 'That is the walkway alone. The question asks for both.'], ['4x² + ' + L * W, 'Do not skip the middle terms.']],
        h: 'The walkway is on both ends of each side.', sol: ['(' + L + ' + 2x)(' + W + ' + 2x).', L * W + ' + ' + 2 * L + 'x + ' + 2 * W + 'x + 4x².', '4x² + ' + 2 * (L + W) + 'x + ' + L * W + '.'] };
    });
    T('b30-w2', ['pool-walkway'], '8.3', 3, function (r) {
      var k = r.p([1, 2]), L = 20 * k, W = 9 * k, x = 3 * k, S = 26 * 15 * k * k;
      return { v: { L: L, W: W, S: S }, q: 'A ' + L + '-foot by ' + W + '-foot pool has a walkway x feet wide all the way around it. The pool and walkway cover ' + N(S) + ' square feet together. How wide is the walkway?', ov: { top: L + ' ft', left: W + ' ft', x: 'x', card: 'Pool + walkway: ' + N(S) + ' ft²' },
        a: x + ' feet', why: '(' + L + ' + ' + 2 * x + ')(' + W + ' + ' + 2 * x + ') = ' + 26 * k + ' × ' + 15 * k + ' = ' + N(S) + '.',
        w: [[2 * x + ' feet', 'That is both sides together.'], [(x + 1) + ' feet', 'Check: ' + (L + 2 * x + 2) + ' × ' + (W + 2 * x + 2) + ' = ' + N((L + 2 * x + 2) * (W + 2 * x + 2)) + ', which is too big.'], [N(S - L * W) + ' feet', 'That is the area of the walkway.']],
        h: 'Solve (' + L + ' + 2x)(' + W + ' + 2x) = ' + N(S) + '.', sol: ['4x² + ' + 2 * (L + W) + 'x + ' + L * W + ' = ' + N(S) + '.', '4x² + ' + 2 * (L + W) + 'x − ' + (S - L * W) + ' = 0.', 'x = ' + x + ' or x = −' + ((L + W) / 2 + x) + '.', 'The walkway is ' + x + ' feet wide.'] };
    });
    T('b31-d1', ['divided-dog-run'], '2.2', 2, function (r) {
      var k = r.p([2, 3, 4, 5]), w = 7 * k;
      return { v: { d: 5 * k, F: 45 * k }, q: 'A dog run is ' + 5 * k + ' feet longer than it is wide. One more fence, as long as the width, splits it down the middle. It uses ' + 45 * k + ' feet of fence in all. How wide is it?', ov: { top: 'w + ' + 5 * k, left: 'w', card: 'All the fence: ' + 45 * k + ' ft' },
        a: w + ' feet', why: '3w + 2(w + ' + 5 * k + ') = 5w + ' + 10 * k + ' = ' + 45 * k + ', so w = ' + w + '.',
        w: [[rnd(35 * k / 4, 2) + ' feet', 'Count the middle fence too: there are 3 widths, not 2.'], [12 * k + ' feet', 'That is the length.'], [8 * k + ' feet', 'There are two long sides, so subtract ' + 5 * k + ' twice.']],
        h: 'Count the fences: 3 widths and 2 lengths.', sol: ['3w + 2(w + ' + 5 * k + ') = ' + 45 * k + '.', '5w + ' + 10 * k + ' = ' + 45 * k + '.', '5w = ' + 35 * k + '.', 'w = ' + w + ' feet.'] };
    });
    T('b31-d2', ['divided-dog-run'], '2.4', 2, function (r) {
      return { v: { z: r.i(1, 9) }, q: 'A dog run is L feet long and W feet wide, with one more fence W feet long down the middle. The total fence is F = 2L + 3W. Solve for L.', ov: { top: 'L', left: 'W', card: 'F = 2L + 3W' },
        a: 'L = (F − 3W)/2', why: 'Subtract 3W from both sides, then divide everything by 2.',
        w: [['L = F/2 − 3W', 'Divide the 3W by 2 as well.'], ['L = (F + 3W)/2', 'Subtract 3W to undo adding it.'], ['L = 2(F − 3W)', 'Divide by 2 to undo multiplying by 2.']],
        h: 'Get 2L alone first.', sol: ['F − 3W = 2L.', '(F − 3W)/2 = L.'] };
    });
    T('b31-s1', ['garden-shed'], '7.2', 2, function (r) {
      return { v: { z: r.i(1, 9) }, q: 'A garden is 4s feet long and s + 6 feet wide. A square shed in the corner is s feet on each side. Which expression gives the area left for plants?', ov: { top: '4s', left: 's + 6', shed: 's' }, note: 'The picture is drawn for s = 5.',
        a: '3s² + 24s', why: 'Garden: 4s(s + 6) = 4s² + 24s. Take away the shed, s².',
        w: [['4s² + 24s', 'That is the whole garden. Take away the shed.'], ['3s² + 6', 'Multiply 4s by the 6 too.'], ['5s² + 24s', 'Subtract the shed. Do not add it.']],
        h: 'Whole garden minus the shed.', sol: ['4s(s + 6) = 4s² + 24s.', 'Shed: s².', '4s² + 24s − s² = 3s² + 24s.'] };
    });
    T('b31-s2', ['garden-shed'], '1.1', 1, function (r) {
      var k = r.p([1, 2, 3, 4]);
      return { v: { L: 20 * k, W: 11 * k, s: 5 * k }, q: 'A garden is ' + 20 * k + ' feet by ' + 11 * k + ' feet. A square shed, ' + 5 * k + ' feet on each side, sits in one corner. How much area is left for plants?', ov: { top: 20 * k + ' ft', left: 11 * k + ' ft', shed: 5 * k + ' ft' },
        a: N(195 * k * k) + ' square feet', why: 20 * k + ' × ' + 11 * k + ' − ' + 5 * k + '² = ' + N(220 * k * k) + ' − ' + 25 * k * k + '.',
        w: [[N(245 * k * k) + ' square feet', 'Subtract the shed. Do not add it.'], [N(220 * k * k) + ' square feet', 'That is the whole garden, shed included.'], [N(220 * k * k - 10 * k) + ' square feet', 5 * k + '² means ' + 5 * k + ' × ' + 5 * k + ', not ' + 5 * k + ' × 2.']],
        h: 'Whole garden minus the shed.', sol: ['Garden: ' + N(220 * k * k) + '.', 'Shed: ' + 25 * k * k + '.', N(220 * k * k) + ' − ' + 25 * k * k + ' = ' + N(195 * k * k) + ' square feet.'] };
    });
    T('b31-l1', ['l-patio'], '2.2', 3, function (r) {
      var k = r.p([1, 2]), S = 310 * k * k;
      return { v: { W: 22 * k, H: 20 * k, b: 10 * k, S: S }, q: 'An L-shaped patio is ' + 22 * k + ' feet along the bottom and ' + 20 * k + ' feet tall. The bottom part is ' + 10 * k + ' feet tall, and the top part is x feet wide. The whole patio is ' + N(S) + ' square feet. What is x?', ov: { top: 'x', left: 20 * k + ' ft', bot: 22 * k + ' ft', right: 10 * k + ' ft', card: N(S) + ' ft²' },
        a: 9 * k + ' feet', why: 'Bottom: ' + 22 * k + ' × ' + 10 * k + ' = ' + N(220 * k * k) + '. Top: ' + 10 * k + 'x = ' + 90 * k * k + ', so x = ' + 9 * k + '.',
        w: [[rnd(4.5 * k, 1) + ' feet', 'The top part is ' + 20 * k + ' − ' + 10 * k + ' = ' + 10 * k + ' feet tall, not ' + 20 * k + '.'], [31 * k + ' feet', 'Take away the bottom part before you divide.'], [90 * k * k + ' feet', 'That is the area of the top part. Divide by its height.']],
        h: 'Cut the L into two rectangles.', sol: ['Bottom: ' + 22 * k + ' × ' + 10 * k + ' = ' + N(220 * k * k) + '.', 'Top is ' + 20 * k + ' − ' + 10 * k + ' = ' + 10 * k + ' feet tall: area ' + 10 * k + 'x.', N(220 * k * k) + ' + ' + 10 * k + 'x = ' + N(S) + '.', 'x = ' + 9 * k + ' feet.'] };
    });
    T('b31-r1', ['wood-frame'], '8.3', 3, function (r) {
      var x = r.p([1, 2, 3]), L = 8 * x, W = 5 * x, S = 70 * x * x;
      return { v: { L: L, W: W, S: S }, q: 'A ' + L + '-inch by ' + W + '-inch picture goes in a frame x inches wide on every side. The frame and picture cover ' + S + ' square inches together. What is x?', ov: { top: L + ' in', left: W + ' in', x: 'x', card: 'Total: ' + S + ' in²' },
        a: x + (x === 1 ? ' inch' : ' inches'), why: '(' + L + ' + ' + 2 * x + ')(' + W + ' + ' + 2 * x + ') = ' + 10 * x + ' × ' + 7 * x + ' = ' + S + '.',
        w: [[2 * x + ' inches', 'That is both sides together. x is one side.'], [(x + 3) + ' inches', 'Check: ' + (L + 2 * x + 6) + ' × ' + (W + 2 * x + 6) + ' = ' + (L + 2 * x + 6) * (W + 2 * x + 6) + ', which is too big.'], [S - L * W + ' inches', 'That is the area of the frame.']],
        h: 'Solve (' + L + ' + 2x)(' + W + ' + 2x) = ' + S + '.', sol: ['4x² + ' + 26 * x + 'x + ' + L * W + ' = ' + S + '.', '4x² + ' + 26 * x + 'x − ' + (S - L * W) + ' = 0.', 'x = ' + x + ' or x = −' + 7.5 * x + '.', 'A width can’t be negative: x = ' + x + '.'] };
    });
    T('b32-t1', ['tiled-floor'], '2.2', 1, function (r) {
      var t = r.p([1, 1.5, 2, 2.5, 3]);
      return { v: { t: t }, q: 'A square patio is 6 tiles across, and each side is x + 4 feet long. Each tile is ' + t + ' ' + (t === 1 ? 'foot' : 'feet') + ' wide. What is x?', ov: { card: 'Each tile: ' + t + ' ft wide' },
        a: 'x = ' + (6 * t - 4), why: 'The side is 6 × ' + t + ' = ' + 6 * t + ' feet. x + 4 = ' + 6 * t + ', so x = ' + (6 * t - 4) + '.',
        w: [['x = ' + 6 * t, 'That is the whole side, x + 4. Subtract 4.'], ['x = ' + (6 * t + 4), 'Subtract 4 to undo adding 4.'], ['x = ' + (36 * t - 4), 'A side is 6 tiles long. 36 is all the tiles.']],
        h: 'How long is 6 tiles?', sol: ['Side: 6 × ' + t + ' = ' + 6 * t + '.', 'x + 4 = ' + 6 * t + '.', 'x = ' + (6 * t - 4) + '.'] };
    });
    T('b32-t2', ['tiled-floor'], '7.3', 1, function (r) {
      return { v: { z: r.i(1, 9) }, q: 'A square patio is x + 4 feet on each side. Which expression gives its area?', ov: {},
        a: 'x² + 8x + 16', why: '(x + 4)² = x² + 4x + 4x + 16.',
        w: [['x² + 16', 'Do not skip the middle: 4x + 4x = 8x.'], ['x² + 4x + 16', 'There are two 4x terms, not one.'], ['4x + 16', 'That is the perimeter.']],
        h: 'Multiply (x + 4)(x + 4).', sol: ['x · x = x².', '4x + 4x = 8x.', '4 · 4 = 16.', 'x² + 8x + 16.'] };
    });
    T('b32-p1', ['pond-path'], '8.3', 3, function (r) {
      return { v: { z: r.i(1, 9) }, q: 'A round pond is 12 feet across. A path x feet wide goes all the way around it. The pond and path together cover 81π square feet. How wide is the path?', ov: { card: 'Total: 81π ft²' },
        a: '3 feet', why: 'The big circle’s radius is 6 + x. π(6 + x)² = 81π, so 6 + x = 9 and x = 3.',
        w: [['9 feet', 'That is the radius of the big circle. Subtract the pond’s radius, 6.'], ['6 feet', 'That is the radius of the pond.'], ['75 feet', 'Take the square root of 81 before you subtract 6.']],
        h: 'The pond’s radius is 6. What is the big circle’s radius?', sol: ['π(6 + x)² = 81π.', '(6 + x)² = 81.', '6 + x = 9.', 'x = 3 feet.'] };
    });
    T('b32-g1', ['four-part-garden'], '8.3', 2, function (r) {
      return { v: { z: r.i(1, 9) }, q: 'A garden bed is 2x + 6 feet long and x + 4 feet wide. Its area is 60 square feet. What is x?', ov: { card: 'Area: 60 ft²' },
        a: 'x = 2', why: 'When x = 2 the bed is 10 by 6, and 10 × 6 = 60.',
        w: [['x = −9', 'That solves the equation, but the sides would be negative.'], ['x = 6', 'That is the width. The question asks for x.'], ['x = 9', 'Check the signs: the factors are (x + 9)(x − 2).']],
        h: 'Multiply, then set it equal to 0.', sol: ['2x² + 14x + 24 = 60.', '2x² + 14x − 36 = 0.', 'x² + 7x − 18 = 0.', '(x + 9)(x − 2) = 0.', 'x = 2 makes sense for a length.'] };
    });
    T('b32-g2', ['four-part-garden'], '7.2', 2, function (r) {
      return { v: { z: r.i(1, 9) }, q: 'A garden bed is 2x + 6 feet by x + 4 feet. It is split into 4 equal parts. Which expression gives the area of ONE part?', ov: {},
        a: '½x² + 3½x + 6', why: 'The whole bed is 2x² + 14x + 24. Divide each term by 4.',
        w: [['2x² + 14x + 24', 'That is the whole bed. Divide by 4.'], ['½x² + 14x + 24', 'Divide every term by 4, not just the first.'], ['x² + 7x + 12', 'That is half of the bed. Divide by 4.']],
        h: 'Find the whole area first.', sol: ['(2x + 6)(x + 4) = 2x² + 14x + 24.', '2 ÷ 4 = ½, 14 ÷ 4 = 3½, and 24 ÷ 4 = 6.', '½x² + 3½x + 6.'] };
    });
    T('b33-g1', ['triangle-flower-bed'], '8.3', 3, function (r) {
      var h = r.i(9, 13), S = h * (h - 1);
      return { v: { S: S }, q: 'A triangle flower bed has a base 2 feet less than twice its height. Its area is ' + S + ' square feet. What is its height?', ov: { base: 'base = 2h − 2', card: 'Area: ' + S + ' ft²' },
        a: h + ' feet', why: '½(2h − 2)(h) = h² − h. ' + h + '² − ' + h + ' = ' + S + '.',
        w: [[2 * h - 2 + ' feet', 'That is the base.'], [(h - 1) + ' feet', 'The factors are (h − ' + h + ')(h + ' + (h - 1) + '), so h = ' + h + '.'], [(h + 1) + ' feet', 'Check: ' + (h + 1) + '² − ' + (h + 1) + ' = ' + h * (h + 1) + ', which is too big.']],
        h: 'Area = ½ × base × height.', sol: ['½(2h − 2)h = ' + S + '.', 'h² − h − ' + S + ' = 0.', '(h − ' + h + ')(h + ' + (h - 1) + ') = 0.', 'h = ' + h + ' feet.'] };
    });
    T('b33-b1', ['school-banner'], '2.2', 2, function (r) {
      var w = r.i(3, 5), Pm = 8 * w + 2;
      return { v: { P: Pm }, q: 'A banner is 1 foot longer than 3 times its height. Ribbon goes all the way around it and is ' + Pm + ' feet long. How tall is the banner?', ov: { top: '3h + 1', left: 'h', mid: 'Ribbon: ' + Pm + ' ft' },
        a: w + ' feet', why: '2h + 2(3h + 1) = 8h + 2 = ' + Pm + ', so h = ' + w + '.',
        w: [[3 * w + 1 + ' feet', 'That is the length.'], [2 * w + ' feet', 'Count all four sides, not just two.'], [8 * w + ' feet', 'That is 8h. Divide by 8.']],
        h: 'Add all four sides.', sol: ['2h + 2(3h + 1) = ' + Pm + '.', '8h + 2 = ' + Pm + '.', '8h = ' + 8 * w + '.', 'h = ' + w + ' feet.'] };
    });
    T('b33-b2', ['school-banner'], '8.3', 3, function (r) {
      var w = r.i(3, 5), S = w * (3 * w + 1);
      return { v: { S: S }, q: 'A banner is 1 foot longer than 3 times its height. Its area is ' + S + ' square feet. How tall is it?', ov: { top: '3h + 1', left: 'h', mid: 'Area: ' + S + ' ft²' },
        a: w + ' feet', why: w + ' × ' + (3 * w + 1) + ' = ' + S + '.',
        w: [[3 * w + 1 + ' feet', 'That is the length.'], [(w - 1) + ' feet', 'Check: ' + (w - 1) + ' × ' + (3 * w - 2) + ' = ' + (w - 1) * (3 * w - 2) + ', which is too small.'], [(w + 1) + ' feet', 'Check: ' + (w + 1) + ' × ' + (3 * w + 4) + ' = ' + (w + 1) * (3 * w + 4) + ', which is too big.']],
        h: 'Solve h(3h + 1) = ' + S + '.', sol: ['3h² + h − ' + S + ' = 0.', '(3h + ' + (3 * w + 1) + ')(h − ' + w + ') = 0.', 'h = ' + w + ' feet.'] };
    });
    T('b33-h1', ['dog-run-house'], '8.2', 3, function (r) {
      var x = r.i(5, 12), Fz = 4 * x;
      return { v: { F: Fz }, q: 'A dog run uses the house as one side, so ' + Fz + ' feet of fence makes only the other three sides. If each short side is x feet, the area is A = x(' + Fz + ' − 2x). What x gives the most area?', ov: { card: 'Fence: ' + Fz + ' ft for 3 sides' }, note: 'The photo is taken at an angle and is not to scale.',
        a: x + ' feet', why: 'The zeros are x = 0 and x = ' + 2 * x + '. The top is halfway: x = ' + x + '.',
        w: [[2 * x + ' feet', 'That leaves no fence for the long side, so the area is 0.'], [rnd(Fz / 3, 1) + ' feet', 'Three equal sides give less area than x = ' + x + '.'], [2 * x * x + ' feet', 'That is the greatest area, in square feet.']],
        h: 'The top is halfway between the zeros.', sol: ['x = 0 or ' + Fz + ' − 2x = 0.', 'Zeros: 0 and ' + 2 * x + '.', 'Halfway: x = ' + x + ' feet.', 'The long side is ' + Fz + ' − ' + 2 * x + ' = ' + 2 * x + ' feet.'] };
    });

    /* ----- bouncing ball: each peak in the drawing is exactly 60% of the one before ----- */
    T('b34-b1', ['bounce-decay'], '6.5', 2, function (r) {
      var H = r.p([50, 100, 125, 200, 250]), n = r.i(2, 3), y = rnd(H * Math.pow(0.6, n), 2);
      return { v: { H: H, n: n }, q: 'A ball is dropped from ' + H + ' centimeters. Each bounce reaches 60% of the height before it. How high is bounce ' + n + '?', ov: { card: ['Start: ' + H + ' cm', 'Each bounce: 60%'] },
        a: y + ' cm', why: H + ' · 0.6' + sup(n) + ' = ' + y + '.',
        w: [[rnd(H * Math.pow(0.6, n + 1), 3) + ' cm', 'That is one bounce too many.'], [rnd(H * Math.pow(0.4, n), 2) + ' cm', 'It keeps 60%. It loses 40%.'], [rnd(H * 0.6, 2) + ' cm', 'That is only the first bounce.']],
        h: 'Multiply by 0.6 once for each bounce.', sol: ['h = ' + H + '(0.6)ⁿ.', '0.6' + sup(n) + ' = ' + rnd(Math.pow(0.6, n), 3) + '.', H + ' × ' + rnd(Math.pow(0.6, n), 3) + ' = ' + y + ' cm.'] };
    });
    T('b34-b2', ['bounce-decay'], '6.5', 1, function (r) {
      var H = r.p([50, 80, 100, 125, 150, 200, 250]);
      return { v: { H: H }, q: 'A ball is dropped from ' + H + ' centimeters. Each bounce loses 40% of the height before it. Which equation gives the height of bounce n?', ov: { card: ['Start: ' + H + ' cm', 'Loses 40% each bounce'] },
        a: 'h = ' + H + '(0.6)ⁿ', why: 'Losing 40% means keeping 60%: 1 − 0.4 = 0.6.',
        w: [['h = ' + H + '(0.4)ⁿ', '0.4 is the part it loses. Use the part it keeps.'], ['h = ' + H + '(1.4)ⁿ', 'That grows by 40% each time.'], ['h = ' + H + ' − 0.4n', 'That takes away 0.4 cm each time, not 40%.']],
        h: 'What percent does it keep?', sol: ['100% − 40% = 60%.', '60% = 0.6.', 'h = ' + H + '(0.6)ⁿ.'] };
    });
  })();

  /* ================= ENGINE ================= */
  function sceneOk(id) { return SC[id] && !SC[id].missing; }
  function active(tp) { return tp.scenes.some(sceneOk); }
  function norm(s) { return String(s).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim(); }
  function one(t) { return String(t == null ? '' : t).replace(/(^|[^\d.,])1 (hours|months|toppings|tickets|miles|laps|shirts|popcorns|weeks)\b/g, function (m, pre, w) { return pre + '1 ' + (w === 'popcorns' ? 'popcorn' : w.slice(0, -1)); }); }      // "1 hours" → "1 hour"
  function inst(tp, seed) {
    var scs = tp.scenes.filter(sceneOk);
    for (var k = 0; k < 60; k++) {
      var r = rng((seed >>> 0) + k * 7919), o = tp.gen(r);
      if (!o) continue;
      o.a = one(o.a); o.w = (o.w || []).map(function (w) { return w ? [one(w[0]), one(w[1])] : w; });
      var onPic = [], an = norm(o.a); Object.keys(o.ov || {}).forEach(function (k) { onPic = onPic.concat(lines(o.ov[k]).map(norm)); });
      if (onPic.indexOf(an) >= 0) continue;      // the answer must never appear on the picture, even by coincidence
      var seen = {}, ch = [{ t: o.a, ok: true, why: o.why }]; seen[norm(o.a)] = 1;
      (o.w || []).forEach(function (w) { if (!w || !w[0] || /NaN|undefined|Infinity/.test(w[0])) return; var n = norm(w[0]); if (seen[n]) return; seen[n] = 1; ch.push({ t: w[0], ok: false, why: w[1] }); });
      if (ch.length < 4) continue;
      o.q = one(o.q); o.h = one(o.h); o.why = one(o.why); o.sol = (o.sol || []).map(one);
      o.ch = ch.slice(0, 4); o.scene = scs[(seed >>> 0) % scs.length]; o.id = tp.id; o.t = tp.t; o.lvl = tp.lvl; o.seed = seed;
      return o;
    }
    return null;
  }
  function lines(v) { return v == null || v === '' ? [] : (typeof v === 'string' ? [v] : v); }
  function escH(s) { return String(s).replace(/&(?!lt;|gt;|amp;)/g, '&amp;').replace(/</g, '&lt;'); }
  function fit(ls, w, h, max) {      // font size in % of the picture width (cqw)
    var n = ls.length, fh = h * (2 / 3) / (n * 1.22 + 0.15), fw = 99;
    ls.forEach(function (l) { var len = norm(l).length || 1; fw = Math.min(fw, w * 0.92 / (0.55 * len)); });
    return rnd(Math.max(1.1, Math.min(max || 4.6, fh, fw)), 2);
  }
  function chartHTML(g, ls) {
    var md = ls[0], box = '<div class="pgch" style="left:' + g[1] + '%;top:' + g[2] + '%;width:' + g[3] + '%;height:' + g[4] + '%">';
    if (md === 'table') {
      var rows = ls.slice(1).map(function (l) { return l.split('|'); }), cw = 0;
      rows[0].forEach(function (c0, j) { var m = 0; rows.forEach(function (rw) { m = Math.max(m, norm(rw[j] || '').length); }); cw += m + 1.6; });
      var fs = rnd(Math.max(1.1, Math.min(4.2, (g[4] * 2 / 3) * 0.78 / (rows.length * 1.5), g[3] * 0.9 / (cw * 0.6))), 2);
      return box + '<table style="font-size:' + fs + 'cqw">' + rows.map(function (rw, i) { return '<tr>' + rw.map(function (c) { var t = i ? 'td' : 'th'; return '<' + t + (c === '?' ? ' class="q"' : '') + '>' + escH(c) + '</' + t + '>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
    }
    var H = rnd(100 * g[4] * 2 / (g[3] * 3), 1), X0 = md === 'curve' ? 21 : 17, X1 = md === 'curve' ? 91 : 96, Y0 = 9, Y1 = H - 13, sv = '', pts, ym = 0;
    if (md === 'curve') {
      pts = ls.slice(3).map(function (l) { var a = l.split(':'); return { x: +a[0], y: a[1] === '?' ? null : parseFloat(a[1].replace(/[$,]/g, '')), lab: a[1] }; });
      var xm = 0, xn = 1e9; pts.forEach(function (q) { xm = Math.max(xm, q.x); xn = Math.min(xn, q.x); if (q.y != null) ym = Math.max(ym, q.y); });
      pts.forEach(function (q, i) { if (q.y != null || i < 2 || i > pts.length - 3) return; q.gap = (4 * (pts[i - 1].y + pts[i + 1].y) - pts[i - 2].y - pts[i + 2].y) / 6; ym = Math.max(ym, q.gap); }); // the hidden point sits on the same parabola, so the axis must reach it
      ym *= 1.18;
      var PX = function (x) { return rnd(X0 + (X1 - X0) * (x - xn) / ((xm - xn) || 1), 2); }, PY = function (y) { return rnd(Y1 - (Y1 - Y0) * y / ym, 2); };
      for (var k = 1; k <= 3; k++) sv += '<line class="gr" x1="' + X0 + '" x2="' + X1 + '" y1="' + PY(ym * k / 4) + '" y2="' + PY(ym * k / 4) + '"/>';
      sv += '<line class="ax" x1="' + X0 + '" y1="' + Y1 + '" x2="' + X1 + '" y2="' + Y1 + '"/><line class="ax" x1="' + X0 + '" y1="' + Y0 + '" x2="' + X0 + '" y2="' + Y1 + '"/>';
      var kn = pts.filter(function (q) { return q.y != null || q.gap; }).map(function (q) { return { x: q.x, y: q.gap || q.y, gap: !!q.gap }; }), d = '';
      kn.forEach(function (q, i) { var x = PX(q.x), y = PY(q.y); if (!i) { d = 'M' + x + ' ' + y; return; } var a = kn[i - 2] || kn[i - 1], b = kn[i - 1], c = kn[i + 1] || q;
        if (q.gap) return; if (b.gap) { d += ' M' + x + ' ' + y; return; } // the top is hidden: leave a gap instead of drawing a flat top
        d += ' C' + rnd(PX(b.x) + (PX(q.x) - PX(a.x)) / 6, 2) + ' ' + rnd(PY(b.y) + (PY(q.y) - PY(a.y)) / 6, 2) + ' ' + rnd(x - (PX(c.x) - PX(b.x)) / 6, 2) + ' ' + rnd(y - (PY(c.y) - PY(b.y)) / 6, 2) + ' ' + x + ' ' + y; });
      sv += '<path class="ln" d="' + d + '"/>';
      var hid = pts.some(function (q) { return q.gap; }); // symmetric path: put the numbers outside the curve
      pts.forEach(function (q) { var x = PX(q.x); sv += '<text x="' + x + '" y="' + rnd(Y1 + 7, 1) + '" text-anchor="middle">' + q.x + '</text>';
        if (q.y == null) sv += '<line class="q" x1="' + x + '" y1="' + Y1 + '" x2="' + x + '" y2="' + (Y0 + 4) + '"/><text class="qt" x="' + x + '" y="' + (Y0 + 2) + '" text-anchor="middle">?</text>';
        else sv += '<circle cx="' + x + '" cy="' + PY(q.y) + '" r="1.5"/><text x="' + (hid ? x + (q.x < (xn + xm) / 2 ? -1 : 1) * (q.y ? 5.5 : -5) : Math.max(X0 + 9, Math.min(X1 - 6, x))) + '" y="' + rnd(PY(q.y) - (hid ? 1.5 : 3.2), 2) + '" text-anchor="middle" class="vl">' + escH(q.lab) + '</text>'; });
      sv += '<text x="' + rnd((X0 + X1) / 2, 1) + '" y="' + rnd(H - 1, 1) + '" text-anchor="middle" class="tt">' + escH(ls[2]) + '</text><text transform="translate(6 ' + rnd((Y0 + Y1) / 2, 1) + ') rotate(-90)" text-anchor="middle" class="tt">' + escH(ls[1]) + '</text>';
    } else {
      pts = ls.slice(2).map(function (l) { var a = l.split(':'); return { c: a[0], y: a[1] === '?' ? null : parseFloat(a[1]), lab: a[1] }; });
      pts.forEach(function (q, i) { if (q.y != null) ym = Math.max(ym, q.y); else if (i > 1 && pts[i - 2].y) q.e = pts[i - 1].y * pts[i - 1].y / pts[i - 2].y; }); ym *= 1.2; // the next bounce keeps the same ratio, so the ? bar is drawn at its true height
      var n = pts.length, sl = (X1 - X0) / n, bw = sl * 0.62;
      sv += '<line class="ax" x1="' + X0 + '" y1="' + Y1 + '" x2="' + X1 + '" y2="' + Y1 + '"/>';
      pts.forEach(function (q, i) { var cx = X0 + sl * (i + 0.5), x = rnd(cx - bw / 2, 2);
        if (q.y == null) { var hh = rnd((Y1 - Y0) * (q.e ? q.e / ym : 0.22), 2); sv += '<rect class="q" x="' + x + '" y="' + rnd(Y1 - hh, 2) + '" width="' + rnd(bw, 2) + '" height="' + hh + '"/><text class="qt" x="' + rnd(cx, 2) + '" y="' + rnd(Y1 - hh - 2.5, 2) + '" text-anchor="middle">?</text>'; }
        else { var bh = rnd((Y1 - Y0) * q.y / ym, 2); sv += '<rect class="bar" x="' + x + '" y="' + rnd(Y1 - bh, 2) + '" width="' + rnd(bw, 2) + '" height="' + bh + '"/><text x="' + rnd(cx, 2) + '" y="' + rnd(Y1 - bh - 2, 2) + '" text-anchor="middle" class="vl">' + escH(q.lab) + '</text>'; }
        sv += '<text x="' + rnd(cx, 2) + '" y="' + rnd(Y1 + 7, 1) + '" text-anchor="middle">' + escH(q.c) + '</text>'; });
      sv += '<text transform="translate(6 ' + rnd((Y0 + Y1) / 2, 1) + ') rotate(-90)" text-anchor="middle" class="tt">' + escH(ls[1]) + '</text>';
    }
    return box + '<svg viewBox="0 0 100 ' + H + '" preserveAspectRatio="xMidYMid meet">' + sv + '</svg></div>';
  }
  function chartAlt(ls) {
    if (ls[0] === 'table') { var rows = ls.slice(1).map(function (l) { return l.split('|'); }); return 'Table (' + rows[0].join(', ') + '): ' + rows.slice(1).map(function (r0) { return r0.join(', '); }).join('; '); }
    if (ls[0] === 'curve') return 'Graph of ' + ls[1] + ' against ' + ls[2] + ': ' + ls.slice(3).map(function (l) { var a = l.split(':'); return '(' + a[0] + ', ' + a[1] + ')'; }).join(', ');
    return 'Bar chart of ' + ls[1] + ': ' + ls.slice(2).map(function (l) { return l.replace(':', ' ') ; }).join(', ');
  }
  // 2026-12-15 Colleen: diagrams true to their numbers. These four are drawn from THIS problem's x, on top of the old fixed picture (x = a middle value when the problem gives none).
  var TRUE_ART = {
    'poster-wall': function (x) { return artRect(x || 8, x ? x + 4 : 12, (x || 8) + 2, 0, 0, 0, 'x + 4', 'x + 2'); },
    'cardboard-window': function (x) { x = x || 8; return artRect(x, x + 6, x + 4, 2, x + 2, x, 'x + 6', 'x + 4', 'x + 2', 'x', '#d2a56d', '#fff'); },
    'photo-frame': function (x) { x = x || 10; return artRect(x, x + 6, x + 4, 3, x, x - 2, 'x + 6', 'x + 4', 'x', 'x − 2', '#9a5a2a', '#bfe3f7'); },
    'triangle-garden': function (x) { x = x || 8; var b = 2 * x - 1, a = x + 3, ht = Math.sqrt(a * a - b * b / 4), k = Math.min(200 / b, 118 / ht), L = 150 - b * k / 2, Rr = 150 + b * k / 2, B = 165, T0 = B - ht * k;
      return '<polygon points="' + [L, B, Rr, B, 150, T0].map(function (v) { return rnd(v, 1); }).join(' ') + '" fill="#a9d98b" stroke="#7a4a21" stroke-width="4" stroke-linejoin="round"/>' + artT(150, B + 18, '2x − 1') + artT((L + 150) / 2 - 8, (B + T0) / 2 - 4, 'x + 3', 'end') + artT((Rr + 150) / 2 + 8, (B + T0) / 2 - 4, 'x + 3', 'start'); }
  };
  function artT(x, y, t, an, fs) { return '<text x="' + rnd(x, 1) + '" y="' + rnd(y, 1) + '" text-anchor="' + (an || 'middle') + '" font-family="Times New Roman,Times,serif" font-style="italic" font-weight="700" font-size="' + (fs || 14) + '" fill="#111a33" stroke="#fff" stroke-width="3" paint-order="stroke">' + t + '</text>'; }
  function artD(x1, y1, x2, y2) { var v = x1 === x2, c = function (x, y) { return v ? 'M' + rnd(x - 3, 1) + ' ' + rnd(y, 1) + 'h6' : 'M' + rnd(x, 1) + ' ' + rnd(y - 3, 1) + 'v6'; };
    return '<path d="M' + rnd(x1, 1) + ' ' + rnd(y1, 1) + 'L' + rnd(x2, 1) + ' ' + rnd(y2, 1) + c(x1, y1) + c(x2, y2) + '" stroke="#111a33" stroke-width="1.2" fill="none"/>'; }
  function artRect(x, W, H, b, w, h, tW, tH, tw, th, col, inner) {
    var k = Math.min(215 / W, 132 / H), L = 168 - W * k / 2, T0 = 36, Rr = L + W * k, B = T0 + H * k, out = '<rect x="' + rnd(L, 1) + '" y="' + T0 + '" width="' + rnd(W * k, 1) + '" height="' + rnd(H * k, 1) + '" fill="' + (col || '#bfe1fb') + '" stroke="#12306b" stroke-width="2"/>';
    out += artD(L, T0 - 9, Rr, T0 - 9) + artT((L + Rr) / 2, T0 - 14, tW) + artD(L - 9, T0, L - 9, B) + artT(L - 15, (T0 + B) / 2 + 5, tH, 'end');
    if (b) { var l = L + b * k, t = T0 + b * k, r = l + w * k, m = t + h * k, fs = Math.min(11, b * k * 0.85), cx = (l + r) / 2, cy = (t + m) / 2;
      out += '<rect x="' + rnd(l, 1) + '" y="' + rnd(t, 1) + '" width="' + rnd(w * k, 1) + '" height="' + rnd(h * k, 1) + '" fill="' + inner + '" stroke="#12306b" stroke-width="1.5"/>';
      out += artD(l, m - 5, r, m - 5) + artT(cx, m - 9, tw, 'middle', 12) + artD(l + 5, t, l + 5, m) + artT(l + 10, Math.min(cy + 3, m - 21), th, 'start', 12);
      out += artT(cx, t - b * k / 2 + fs * 0.35, b, 'middle', fs) + artT(cx, m + b * k / 2 + fs * 0.35, b, 'middle', fs) + artT(l - b * k / 2, cy + fs * 0.35, b, 'middle', fs) + artT(r + b * k / 2, cy + fs * 0.35, b, 'middle', fs); }
    return out;
  }
  // 2026-12-15: photos of rectangles cannot match every set of numbers, so the numbers go on a diagram drawn from THIS problem, with the photo kept small beside it.
  function artVal(t, x) { var m = String(t).replace(/−/g, '-').match(/^\s*(?:(\d*)x)?\s*([+-]?\s*\d+)?/); return (m[1] != null ? (m[1] === '' ? 1 : +m[1]) * x : 0) + (m[2] ? +m[2].replace(/\s/g, '') : 0); }
  function artX(v, f, dflt) { if (v.x) return v.x; if (v.A) for (var i = 1; i < 80; i++) if (f && f(i) === v.A) return i; return dflt || 8; }
  var TRUE_DIM = {
    'table-measurement': function (v, ov) { if (!ov.len) return null; var x = 24; return { W: v.l || artVal(ov.len, x), H: v.w || artVal(ov.wid, x), top: [[1, ov.len]], left: [[1, ov.wid]], fill: '#d2a56d' }; },
    'rectangular-lawn': function (v, ov) { if (!ov.top) return null; return { W: v.l || 8 + v.a, H: v.w || 8 + v.b, top: [[1, ov.top]], left: [[1, ov.left]], card: ov.mid, fill: '#a9d98b' }; },
    'rectangular-garden': function (v, ov) { if (!ov.top) return null; var x = artX(v, function (n) { return (n + v.p) * (n + v.q); }); return { W: artVal(ov.top, x), H: artVal(ov.left, x), top: [[1, ov.top]], left: [[1, ov.left]], card: ov.card, fill: '#a9d98b' }; },
    'basketball-court-sketch': function (v, ov) { if (!ov.len) return null; var x = artX(v, function (n) { return (2 * n + v.a) * (n + v.b); }); return { W: artVal(ov.len, x), H: artVal(ov.wid, x), top: [[1, ov.len]], left: [[1, ov.wid]], card: ov.card, fill: '#e7b77a' }; },
    'patio-bigger': function (v, ov) { var x = artX(v, null, 16), T1 = x + v.w; return { W: T1, H: T1, top: [[x / T1, 'x'], [v.w / T1, v.w]], left: [[x / T1, 'x'], [v.w / T1, v.w]], right: /^x \+/.test(ov.side) ? ov.side : '', card: /^x \+/.test(ov.side) ? '' : ov.side, fill: '#e6dfd2', box: [0, 0, x, x, '#7b828c'] }; },
    'lawn-extension': function (v, ov) { var x = artX(v, null, 14), a = x + v.p, W = a + v.a, H = x + v.b; return { W: W, H: H, top: [[a / W, ov.W], [v.a / W, v.a]], left: [[x / H, 'x'], [v.b / H, v.b]], card: v.x ? 'x = ' + v.x : '', fill: '#dff0d2', box: [0, 0, a, x, '#a9d98b'] }; },
    'garden-shed-corner': function (v, ov) { var x = artX(v, function (n) { return n * n - v.s * v.s; }, 18); return { W: x, H: x, top: [[(x - v.s) / x, ''], [v.s / x, v.s]], left: [[1, 'x']], bottom: 'x', card: ov.card, fill: '#a9d98b', box: [x - v.s, 0, v.s, v.s, '#b98552'] }; },
    'square-picture': function (v, ov) { var x = artX(v, function (n) { return (n + 2 * v.w) * (n + 2 * v.w); }), W = x + 2 * v.w; return { W: W, H: W, top: ov.outer ? [[1, ov.outer]] : [], left: [], card: ov.card, fill: '#9a5a2a', box: [v.w, v.w, x, x, '#bfe3f7', 'x'] }; },
    'garden-path-around': function (v, ov) { var x = artX(v, null, 14), W = x + 2 * v.w; return { W: W, H: W, top: [[v.w / W, 'w'], [x / W, 'x'], [v.w / W, 'w']], left: [[1, 'x + 2w']], card: ov.card, fill: '#d9d3c6', box: [v.w, v.w, x, x, '#a9d98b'] }; }
  };
  function artDim(d, src) {
    var wide = d.W / d.H > 1.5, k = Math.min((wide ? 225 : 130) / d.W, (wide ? 92 : 135) / d.H), L = wide ? 168 - d.W * k / 2 : 58 + (130 - d.W * k) / 2, T0 = 36, W = d.W * k, H = d.H * k, at, px = wide ? 208 : 210, py = wide ? 142 : 100, cx = wide ? 110 : 251, cy = wide ? 172 : 60;
    var out = '<rect x="' + rnd(L, 1) + '" y="' + T0 + '" width="' + rnd(W, 1) + '" height="' + rnd(H, 1) + '" fill="' + d.fill + '" stroke="#12306b" stroke-width="2"/>';
    if (d.box) { out += '<rect x="' + rnd(L + d.box[0] * k, 1) + '" y="' + rnd(T0 + d.box[1] * k, 1) + '" width="' + rnd(d.box[2] * k, 1) + '" height="' + rnd(d.box[3] * k, 1) + '" fill="' + d.box[4] + '" stroke="#12306b" stroke-width="1.5"/>';
      if (d.box[5]) { var by = T0 + (d.box[1] + d.box[3]) * k - 7; out += artD(L + d.box[0] * k, by, L + (d.box[0] + d.box[2]) * k, by) + artT(L + (d.box[0] + d.box[2] / 2) * k, by - 5, d.box[5]); } }
    at = L; d.top.forEach(function (g) { var n = at + g[0] * W; if (g[1]) out += artD(at, T0 - 9, n, T0 - 9) + artT((at + n) / 2, T0 - 14, g[1]); at = n; });
    at = T0; d.left.forEach(function (g) { var n = at + g[0] * H; if (g[1]) out += artD(L - 9, at, L - 9, n) + artT(L - 14, (at + n) / 2 + 5, g[1], 'end'); at = n; });
    if (d.bottom) out += artD(L, T0 + H + 9, L + W, T0 + H + 9) + artT(L + W / 2, T0 + H + 22, d.bottom);
    if (d.right) out += artD(L + W + 9, T0, L + W + 9, T0 + H) + artT(L + W + 14, T0 + 16, d.right, 'start');
    lines(d.card).forEach(function (t, i) { out += '<text x="' + cx + '" y="' + (cy + i * 16) + '" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" font-size="' + Math.min(13, (wide ? 180 : 86) / (String(t).length * 0.58)).toFixed(1) + '" fill="#111a33">' + escH(t) + '</text>'; });
    return out + '<image href="img/' + src + '" x="' + px + '" y="' + py + '" width="81" height="54"/><rect x="' + px + '" y="' + py + '" width="81" height="54" fill="none" stroke="#9aa5bd"/>';
  }
  function sceneHTML(o, opt) {
    opt = opt || {};
    var s = SC[o.scene], R = s.R, by = {}, h = '', alt = s.alt, labels = [];
    if (TRUE_ART[o.scene]) h += '<svg viewBox="0 0 300 200" style="position:absolute;left:0;top:0;width:100%;height:100%;background:#fff" aria-hidden="true">' + TRUE_ART[o.scene](o.v && o.v.x) + '</svg>';
    Object.keys(o.ov || {}).forEach(function (k) { var reg = s.map[k] || k; if (!R[reg]) return; by[reg] = (by[reg] || []).concat(lines(o.ov[k])); });
    Object.keys(by).forEach(function (reg) {
      var g = R[reg], ls = by[reg]; if (!ls.length) return; labels.push(g[0] === 'ch' ? chartAlt(ls) : ls.map(norm).join(', '));
      if (g[0] === 'ch') { h += chartHTML(g, ls); return; }
      if (g[0] === 'b') { var cap = fit(ls.map(function () { return 'x'; }), g[3], g[4], 4.6), lo = 99; ls.forEach(function (l) { lo = Math.min(lo, fit([l], g[3], 99, cap)); });
        h += '<div class="pgb' + ({ w: ' pgw', c: ' pgc', k: ' pgk', l: ' pgl', o: ' pgo' }[g[5]] || '') + '" style="left:' + g[1] + '%;top:' + g[2] + '%;width:' + g[3] + '%;height:' + g[4] + '%;font-size:' + cap + 'cqw">' + ls.map(function (l) { return '<span style="font-size:' + Math.min(fit([l], g[3], 99, cap), lo * 1.35) + 'cqw">' + escH(l) + '</span>'; }).join('') + '</div>'; }
      else if (g[0] === 'bx') { var fb = Math.min(fit(ls, g[3], g[4], 9), 9); h += '<div class="pgb pgw pgbx" style="left:' + g[1] + '%;top:' + g[2] + '%;width:' + g[3] + '%;height:' + g[4] + '%;font-size:' + fb + 'cqw;background:' + g[5] + ';box-shadow:0 0 1.2cqw .6cqw ' + g[5] + '">' + ls.map(function (l) { return '<span>' + escH(l) + '</span>'; }).join('') + '</div>'; }
      else if (g[0] === 'tri') { var md = ls[0], sv = '';
        /* 2026-12-14 Colleen: diagrams true to their numbers. The triangle is built from the real rise ÷ run (a 5% ramp looks nearly flat, a steep ski run looks steep);
           o.slope gives the slope when the rise is the unknown (kept out of ov so it never shows or gets read aloud). Labels sit outside the triangle so they are never cut off. */
        if (md === 'up' || md === 'down') { var nR = parseFloat(String(ls[2] || '').replace(/[^\d.]+/, '')), nD = parseFloat(String(ls[1] || '').replace(/[^\d.]+/, '')), m3 = parseFloat(o.slope);
          var sl = !isNaN(m3) ? Math.abs(m3) : (!isNaN(nR) && !isNaN(nD) && nD > 0 ? nR / nD : 0.7), rw = 84, rh = rw * sl; if (rh > 34) { rh = 34; rw = rh / sl; } rw = Math.max(rw, 8); rh = Math.max(rh, 1.2);
          var x0 = 50 - rw / 2, x1 = x0 + rw, yb = 46, yt = yb - rh, r2 = function (v) { return Math.round(v * 10) / 10; };
          if (md === 'up') sv = '<polygon points="' + r2(x0) + ',' + yb + ' ' + r2(x1) + ',' + yb + ' ' + r2(x1) + ',' + r2(yt) + '"/><line x1="' + r2(x0) + '" y1="' + yb + '" x2="' + r2(x1) + '" y2="' + r2(yt) + '" class="hy"/><text x="' + r2(x1) + '" y="' + r2(yt - 3) + '" text-anchor="end">' + escH(ls[2] || '') + '</text><text x="' + r2((x0 + x1) / 2) + '" y="58" text-anchor="middle">' + escH(ls[1] || '') + '</text>';
          else sv = '<polygon points="' + r2(x0) + ',' + r2(yt) + ' ' + r2(x0) + ',' + yb + ' ' + r2(x1) + ',' + yb + '"/><line x1="' + r2(x0) + '" y1="' + r2(yt) + '" x2="' + r2(x1) + '" y2="' + yb + '" class="hy"/><text x="' + r2(x0) + '" y="' + r2(yt - 3) + '">' + escH(ls[2] || '') + '</text><text x="' + r2((x0 + x1) / 2) + '" y="58" text-anchor="middle">' + escH(ls[1] || '') + '</text>'; }
        else if (md === 'flat') sv = '<line x1="8" y1="38" x2="92" y2="38" class="hy"/><text x="50" y="28" text-anchor="middle">' + escH(ls[2] || '') + '</text><text x="50" y="54" text-anchor="middle">' + escH(ls[1] || '') + '</text>';
        else sv = '<line x1="34" y1="6" x2="34" y2="46" class="hy"/><text x="40" y="29">' + escH(ls[2] || '') + '</text><text x="34" y="58" text-anchor="middle">' + escH(ls[1] || '') + '</text>';
        h += '<div class="pgtri" style="left:' + g[1] + '%;top:' + g[2] + '%;width:' + g[3] + '%;height:' + g[4] + '%"><svg viewBox="0 0 100 62" preserveAspectRatio="xMidYMid meet">' + sv + '</svg></div>'; }
      else if (g[0] === 'hbat') { var hv = parseFloat(ls[0]), on = !isNaN(hv);
        h += '<div class="pghb' + (g[5] === 'd' ? ' pghd' : '') + '" style="left:' + g[1] + '%;top:' + g[2] + '%;width:' + g[3] + '%;height:' + g[4] + '%">' + (on ? '<s style="width:' + Math.max(0, Math.min(100, hv)) + '%"></s>' : '') + '<em style="font-size:' + (g[4] * 0.42) + 'cqw">' + escH(on ? ls[0] : '?') + '</em></div>'; }
      else if (g[0] === 'bat') { var lv = Math.max(0, Math.min(100, parseFloat(ls[0]) || 0)), col = lv > 50 ? '#3ecf5a' : lv > 20 ? '#f5c537' : '#ef5b5b';
        h += '<div class="pgbat" style="left:' + g[1] + '%;top:' + g[2] + '%;width:' + g[3] + '%;height:' + g[4] + '%"><i></i><b><s style="height:' + lv + '%;background:' + col + '"></s></b><em style="font-size:' + (g[3] * 0.24) + 'cqw">' + escH(ls[0]) + '</em></div>'; }
      else { var f2 = Math.min(g[4], fit(ls, g[3], 99, g[4])); h += '<div class="pgp' + (g[0] === 't' ? ' pgt' : '') + '" style="left:' + g[1] + '%;top:' + g[2] + '%;font-size:' + f2 + 'cqw">' + ls.map(function (l) { return '<span>' + escH(l) + '</span>'; }).join('') + '</div>'; }
    });
    var svg = (o.g || []).length ? '<svg class="pgg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + o.g.map(function (l) { return '<line x1="' + l[0] + '" y1="' + l[1] + '" x2="' + l[2] + '" y2="' + l[1] + '" vector-effect="non-scaling-stroke"/><circle cx="' + l[0] + '" cy="' + l[1] + '" r="0.9" />'; }).join('') + '</svg>' : '';
    alt += labels.length ? ' Labels on the picture: ' + labels.join('; ') + '.' : '';
    var td = TRUE_DIM[o.scene] && TRUE_DIM[o.scene](o.v || {}, o.ov || {});
    if (td) h = '<svg viewBox="0 0 300 200" style="position:absolute;left:0;top:0;width:100%;height:100%;background:#fff">' + artDim(td, s.src) + '</svg>';
    else if (o.v && o.v.dr && G.planSVG) h = '<svg viewBox="0 0 300 200" style="position:absolute;left:0;top:0;width:100%;height:100%;background:#fff" aria-hidden="true">' + G.planSVG(o.v.dr) + '</svg>';
    return '<figure class="pgs"><div class="pgi"><img src="img/' + s.src + '" alt="' + escH(alt).replace(/"/g, '&quot;') + '" width="1200" height="800" loading="lazy" onerror="var f=this.closest(\'.pgs\');if(f)f.style.display=\'none\'">' + svg + '<div aria-hidden="true">' + h + '</div></div>' +
      (o.note && !(td && /not to scale/i.test(o.note)) ? '<figcaption class="pgn">' + o.note + '</figcaption>' : '') + '</figure>';
  }
  /* ================= zip 47 (2026-12-16): ball-throw-up, ball-from-balcony, water-balloon-launcher. Idealized height models, a = 5 (about g/2 in m/s²). The other five zip-47 pictures duplicate scenes already here, so they were not swapped in. ================= */
  (function () {
    var IDEAL = 'Made-up numbers. The model ignores air, and the photo is not to scale.';
    function pic(id, alt, R) { scene(id, 'real/' + id + '.jpg', alt, R); }
    pic('ball-throw-up', 'A teen on a beach tosses an orange ball straight up into a clear sky.', { card: ['p', 50, 94, 84, 3.6] });
    pic('ball-from-balcony', 'A teen on an apartment balcony tosses an orange ball out over the lawn.', { card: ['p', 50, 94, 84, 3.6] });
    pic('water-balloon-launcher', 'Three students use a wooden launcher to send a blue water balloon into the air over a field.', { card: ['p', 50, 94, 84, 3.6] });
    function sec(x) { return N(x) + (x === 1 ? ' second' : ' seconds'); }
    function mt(x) { return N(x) + (x === 1 ? ' meter' : ' meters'); }
    function hq(b, c) { return 'h = −5t² + ' + b + 't' + (c ? ' + ' + c : ''); }
    function pick3(ans, pool, f) { var seen = {}, out = []; seen[f(ans)] = 1; pool.forEach(function (p) { var k = f(p[0]); if (!seen[k]) { seen[k] = 1; out.push([k, p[1]]); } }); return out.slice(0, 3); }
    var BC = [[10, 1], [20, 1], [20, 2], [30, 1], [30, 2], [10, 2]];
    function peak(b, c) { return c + b * b / 20; }
    function hAt(b, c, t) { return c + b * t - 5 * t * t; }

    T('b47-u1', ['ball-throw-up'], '8.1', 1, function (r) {
      var k = r.p(BC), b = k[0], c = k[1], t = b / 10;
      return { v: { b: b, c: c }, q: 'A ball is tossed straight up. Its height in meters after t seconds is ' + hq(b, c) + '. How many seconds until it is at its highest point?', ov: { card: hq(b, c) }, note: IDEAL,
        a: sec(t), why: 'The top is at t = b ÷ (2 × 5) = ' + b + ' ÷ 10 = ' + t + '.',
        w: pick3(t, [[b / 5, 'Divide by 2a = 10, not by 5.'], [peak(b, c), 'That is the height at the top, in meters.'], [b / 20, 'Divide by 10, not by 20.']], sec),
        h: 'The top is at t = −b ÷ (2a), and a = −5.', sol: ['a = −5 and b = ' + b + '.', 't = −' + b + ' ÷ (2 × −5) = ' + b + ' ÷ 10.', 't = ' + t + ' seconds.'] };
    });
    T('b47-u2', ['ball-throw-up'], '8.1', 2, function (r) {
      var k = r.p(BC), b = k[0], c = k[1], t = b / 10, H = peak(b, c);
      return { v: { b: b, c: c }, q: 'A ball is tossed straight up. Its height in meters after t seconds is ' + hq(b, c) + '. How high does it go?', ov: { card: hq(b, c) }, note: IDEAL,
        a: mt(H), why: 'The top is at t = ' + t + '. Then h = −5(' + N(t * t) + ') + ' + b + '(' + t + ')' + (c ? ' + ' + c : '') + ' = ' + N(H) + '.',
        w: pick3(H, [[t, 'That is the time at the top, in seconds.'], [c + b * t, 'Don’t forget the −5t² part.'], [H - c, 'Add the starting height, ' + c + '.']], mt),
        h: 'Find the time at the top first, then put it in the formula.', sol: ['Top at t = ' + b + ' ÷ 10 = ' + t + '.', 'h = −5(' + N(t * t) + ') + ' + b + '(' + t + ') + ' + c + '.', 'h = ' + N(H) + ' meters.'] };
    });
    T('b47-u3', ['ball-throw-up'], '8.2', 1, function (r) {
      var k = r.p(BC), b = k[0], c = k[1], t = r.i(1, b / 5 - 1), h = hAt(b, c, t);
      return { v: { b: b, c: c, t: t }, q: 'A ball follows ' + hq(b, c) + ' meters. How high is it after ' + t + (t === 1 ? ' second?' : ' seconds?'), ov: { card: hq(b, c) }, note: IDEAL,
        a: mt(h), why: 'h = −5(' + t * t + ') + ' + b + '(' + t + ') + ' + c + ' = ' + N(h) + '.',
        w: pick3(h, [[c + b * t - 5 * t, 'Square the ' + t + ' first: t² = ' + t * t + '.'], [25 * t * t + b * t + c, 'Square only the ' + t + '. The −5 is not squared.'], [h - c, 'Add the starting height, ' + c + '.'], [c + b * t + 5 * t * t, 'The t² term is negative.']], mt),
        h: 'Put t = ' + t + ' into the formula. Square first.', sol: ['t² = ' + t * t + '.', '−5 × ' + t * t + ' = ' + -5 * t * t + '.', b + ' × ' + t + ' = ' + b * t + '.', -5 * t * t + ' + ' + b * t + ' + ' + c + ' = ' + N(h) + '.'] };
    });
    T('b47-u4', ['ball-throw-up'], '8.1', 2, function (r) {
      var v = r.i(2, 4), d = r.i(1, v - 1), t = v - d;
      return { v: { v: v, t: t }, q: 'A tossed ball reaches its highest point at ' + v + ' seconds. At ' + t + (t === 1 ? ' second' : ' seconds') + ' it is rising past a certain height. When is it at that same height on the way down?', ov: { card: 'Top at ' + v + ' s' }, note: IDEAL,
        a: sec(2 * v - t), why: 'The path is a mirror image around the top. ' + t + ' is ' + d + ' before ' + v + ', so go ' + d + ' after: ' + (2 * v - t) + '.',
        w: pick3(2 * v - t, [[t, 'That is the time it was there on the way up.'], [v + t, 'Count the distance from the top: ' + d + ' after ' + v + '.'], [2 * v, 'That is when it lands (if it started at the ground).'], [2 * t, 'Use the mirror around ' + v + '.']], sec),
        h: 'How far before the top is ' + t + ' seconds?', sol: ['The top is at ' + v + ' seconds.', t + ' is ' + d + ' before the top.', 'The same height is ' + d + ' after it: ' + v + ' + ' + d + ' = ' + (2 * v - t) + '.'] };
    });
    T('b47-u5', ['ball-throw-up'], '8.3', 2, function (r) {
      var T2 = r.i(2, 8);
      return { v: { T: T2 }, q: 'A simplified model for a toss from the ground is h = −5t(t − ' + T2 + '). At what times is the ball at ground level?', ov: { card: 'h = −5t(t − ' + T2 + ')' }, note: IDEAL,
        a: '0 and ' + sec(T2), why: 'h = 0 when t = 0 (the toss) or t − ' + T2 + ' = 0 (the landing, t = ' + T2 + ').',
        w: [['0 and −' + sec(T2), 'Time can’t be negative. Solve t − ' + T2 + ' = 0.'], [sec(T2) + ' only', 'It is also at ground level at t = 0, the moment of the toss.'], ['0 and ' + sec(T2 / 2), 'That is the time at the top, halfway.']],
        h: 'Set each factor equal to 0.', sol: ['−5t(t − ' + T2 + ') = 0.', 't = 0 or t − ' + T2 + ' = 0.', 't = 0 or t = ' + T2 + '.'] };
    });
    var BAL = [[2, 1], [3, 1], [3, 2], [4, 1], [4, 2], [5, 2]];
    function balc(r) { var k = r.p(BAL), rr = k[0], s = k[1]; return { r: rr, s: s, b: 5 * (rr - s), c: 5 * rr * s }; }
    T('b47-b1', ['ball-from-balcony'], '8.3', 2, function (r) {
      var o = balc(r), b = o.b, c = o.c;
      return { v: { r: o.r, s: o.s }, q: 'A ball is tossed from a balcony. Its height in meters after t seconds is ' + hq(b, c) + '. The roots are t = ' + o.r + ' and t = −' + o.s + '. When does the ball reach the ground?', ov: { card: hq(b, c) }, note: IDEAL,
        a: sec(o.r), why: 'The ground is h = 0. The roots are ' + o.r + ' and −' + o.s + '. Time can’t be negative, so keep ' + o.r + '.',
        w: pick3(o.r, [[-o.s, 'Time can’t be negative.'], [o.r + o.s, 'Use the root itself, not the sum.'], [c / 5, 'That is r × s, the roots multiplied.'], [o.s, 'That root is −' + o.s + ', and it isn’t a real time.']], sec),
        h: 'Ground level means h = 0. Which root makes sense for time?', sol: ['Set h = 0: the roots are t = ' + o.r + ' and t = −' + o.s + '.', 'Negative time is before the toss.', 'The ball lands at t = ' + o.r + ' seconds.'] };
    });
    T('b47-b2', ['ball-from-balcony'], '8.4', 1, function (r) {
      var t = r.i(1, 3), H = 5 * t * t;
      return { v: { H: H }, q: 'A ball is dropped from rest at a height of ' + H + ' meters. Its height is h = ' + H + ' − 5t². When does it reach the ground?', ov: { card: 'h = ' + H + ' − 5t²' }, note: IDEAL,
        a: sec(t), why: 'Set ' + H + ' − 5t² = 0, so t² = ' + H / 5 + ' and t = ' + t + '.',
        w: pick3(t, [[H / 5, 'That is t². Take the square root.'], [H / 10, 'Divide by 5, then take the square root.'], [2 * t, 'The square root of ' + H / 5 + ' is ' + t + ', not ' + 2 * t + '.'], [H, 'That is the starting height.']], sec),
        h: 'Set h = 0 and solve for t².', sol: [H + ' − 5t² = 0.', '5t² = ' + H + ', so t² = ' + H / 5 + '.', 't = ' + t + ' seconds.'] };
    });
    T('b47-b3', ['ball-from-balcony'], '8.2', 1, function (r) {
      var o = balc(r), t = r.i(1, o.r - 1), h = hAt(o.b, o.c, t);
      return { v: { b: o.b, c: o.c, t: t }, q: 'A ball is tossed from a balcony: ' + hq(o.b, o.c) + ' meters. How high is the ball above the ground after ' + t + (t === 1 ? ' second?' : ' seconds?'), ov: { card: hq(o.b, o.c) }, note: IDEAL,
        a: mt(h), why: 'h = −5(' + t * t + ') + ' + o.b + '(' + t + ') + ' + o.c + ' = ' + N(h) + '.',
        w: pick3(h, [[o.c + o.b * t + 5 * t * t, 'The t² term is negative.'], [h - o.c, 'Add the balcony height, ' + o.c + '.'], [o.c + o.b * t - 5 * t, 'Square the ' + t + ' first.'], [o.c, 'That is the height at t = 0.']], mt),
        h: 'Put in t = ' + t + '. Square first.', sol: [-5 * t * t + ' + ' + o.b * t + ' + ' + o.c + '.', 'h = ' + N(h) + ' meters.'] };
    });
    T('b47-b4', ['ball-from-balcony'], '8.1', 3, function (r) {
      var k = r.p([[3, 1], [4, 1], [4, 2], [5, 1], [5, 2]]), b = 5 * (k[0] - k[1]), c = 5 * k[0] * k[1], up = b * b / 20;
      return { v: { b: b, c: c }, q: 'A ball is tossed up from a balcony: ' + hq(b, c) + ' meters. How many meters above the balcony does it rise?', ov: { card: hq(b, c) }, note: IDEAL,
        a: mt(up), why: 'The top is at t = ' + b + ' ÷ 10 = ' + N(b / 10) + '. The rise above the start is b² ÷ 20 = ' + N(up) + '.',
        w: pick3(up, [[c + up, 'That is the height above the ground. Subtract the balcony height, ' + c + '.'], [b / 10, 'That is the time at the top, in seconds.'], [b * b / 10, 'Divide by 20, not by 10.'], [b * b / 5, 'Divide by 20, not by 5.']], mt),
        h: 'The top is at t = b ÷ 10. Find the height there, then subtract ' + c + '.', sol: ['Top at t = ' + b + ' ÷ 10 = ' + N(b / 10) + '.', 'h = ' + N(c + up) + ' meters above the ground.', N(c + up) + ' − ' + c + ' = ' + N(up) + ' meters above the balcony.'] };
    });
    T('b47-b5', ['ball-from-balcony'], '8.3', 2, function (r) {
      var o = balc(r);
      return { v: { r: o.r, s: o.s }, q: 'A ball is released from a balcony. Its height is h = −5(t − ' + o.r + ')(t + ' + o.s + ') meters. When does it hit the ground?', ov: { card: 'h = −5(t − ' + o.r + ')(t + ' + o.s + ')' }, note: IDEAL,
        a: sec(o.r), why: 'h = 0 when t = ' + o.r + ' or t = −' + o.s + '. Keep the positive time: ' + o.r + '.',
        w: pick3(o.r, [[-o.r, 'Time can’t be negative, and t − ' + o.r + ' = 0 gives t = ' + o.r + '.'], [o.s, 'The factor t + ' + o.s + ' gives t = −' + o.s + ', which isn’t a real time.'], [o.r + o.s, 'Each factor gives its own answer. Don’t add them.'], [5 * o.r, 'The −5 in front is not a time.']], sec),
        h: 'Set each factor equal to 0.', sol: ['t − ' + o.r + ' = 0 gives t = ' + o.r + '.', 't + ' + o.s + ' = 0 gives t = −' + o.s + '.', 'Negative time is before the toss. Keep t = ' + o.r + ' seconds.'] };
    });
    T('b47-w1', ['water-balloon-launcher'], '8.1', 2, function (r) {
      var k = r.p(BC), b = k[0], c = k[1], H = peak(b, c);
      return { v: { b: b, c: c }, q: 'A water balloon follows ' + hq(b, c) + ' meters after launch. What is its greatest height?', ov: { card: hq(b, c) }, note: IDEAL,
        a: mt(H), why: 'The top is at t = ' + b + ' ÷ 10 = ' + N(b / 10) + '. There h = ' + N(H) + '.',
        w: pick3(H, [[b / 10, 'That is the time at the top, in seconds.'], [c + b * b / 10, 'The top is at t = ' + b + ' ÷ 10, not ' + b + ' ÷ 5.'], [H - c, 'Add the starting height, ' + c + '.']], mt),
        h: 'Find t = −b ÷ (2a). Put it in the formula.', sol: ['t = ' + b + ' ÷ 10 = ' + N(b / 10) + '.', 'h = −5(' + N(b * b / 100) + ') + ' + b + '(' + N(b / 10) + ') + ' + c + '.', 'h = ' + N(H) + ' meters.'] };
    });
    T('b47-w2', ['water-balloon-launcher'], '8.3', 2, function (r) {
      var T2 = r.i(2, 6);
      return { v: { T: T2 }, q: 'A balloon launched from the ground has height h = −5t² + ' + 5 * T2 + 't meters. When does it come back down?', ov: { card: 'h = −5t² + ' + 5 * T2 + 't' }, note: IDEAL,
        a: sec(T2), why: 'Factor: −5t(t − ' + T2 + ') = 0. So t = 0 (launch) or t = ' + T2 + ' (landing).',
        w: pick3(T2, [[T2 / 2, 'That is the time at the top, halfway.'], [5 * T2, 'That is the number in front of t. Factor it out.'], [0, 'That is the launch.'], [T2 * T2, 'Factor out −5t: ' + 5 * T2 + ' ÷ 5 = ' + T2 + '.']], sec),
        h: 'Factor out −5t.', sol: ['−5t² + ' + 5 * T2 + 't = 0.', '−5t(t − ' + T2 + ') = 0.', 't = 0 or t = ' + T2 + '.', 'It lands at ' + T2 + ' seconds.'] };
    });
    T('b47-w3', ['water-balloon-launcher'], '8.2', 2, function (r) {
      var k = r.p([[0.5, 4, 8], [0.5, 6, 8], [0.25, 8, 6], [0.25, 4, 4]]), a = k[0], v = k[1], H = k[2], d = a === 0.5 ? r.p([2, 4]) : r.p([2, 4]), x = v - d, y = H - a * d * d;
      if (y < 0) { d = 2; x = v - d; y = H - a * d * d; }
      return { v: { a: a, v: v, H: H, x: x }, q: 'The balloon’s path is y = −' + a + '(x − ' + v + ')² + ' + H + ', with x and y in meters. How high is it when x = ' + x + '?', ov: { card: 'y = −' + a + '(x − ' + v + ')² + ' + H }, note: IDEAL,
        a: mt(y), why: 'x − ' + v + ' = ' + (x - v) + ', and (' + (x - v) + ')² = ' + d * d + '. y = ' + H + ' − ' + a + ' × ' + d * d + ' = ' + N(y) + '.',
        w: pick3(y, [[H, 'That is the highest point, at x = ' + v + '.'], [H + a * d * d, 'The negative sign in front makes it go down.'], [H - a * d, 'Square the ' + (x - v) + ' first.'], [H - a * (x + v) * (x + v), 'Use x − ' + v + ', not x + ' + v + '.']], mt),
        h: 'Work out x − ' + v + ' first, then square it.', sol: ['x − ' + v + ' = ' + x + ' − ' + v + ' = ' + (x - v) + '.', '(' + (x - v) + ')² = ' + d * d + '.', 'y = −' + a + '(' + d * d + ') + ' + H + ' = ' + N(y) + ' meters.'] };
    });
    T('b47-w4', ['water-balloon-launcher'], '8.3', 2, function (r) {
      var s = r.p([8, 12, 16, 20]);
      return { v: { s: s }, q: 'A simplified balloon path is y = −0.25x(x − ' + s + '), with x and y in meters. How far from the launcher does it land?', ov: { card: 'y = −0.25x(x − ' + s + ')' }, note: IDEAL,
        a: mt(s), why: 'It is on the ground when y = 0: x = 0 (the launch) or x − ' + s + ' = 0 (the landing, x = ' + s + ').',
        w: pick3(s, [[s / 2, 'That is the distance to the highest point, halfway.'], [0.25 * s, 'That is the number multiplied in front. Set each factor to 0.'], [2 * s, 'The factor x − ' + s + ' gives x = ' + s + '.'], [0, 'That is the launch.']], mt),
        h: 'Set y = 0. Each factor can be 0.', sol: ['−0.25x(x − ' + s + ') = 0.', 'x = 0 or x = ' + s + '.', 'It lands ' + s + ' meters away.'] };
    });
    T('b47-w5', ['water-balloon-launcher'], '8.2', 3, function (r) {
      var k = r.p([[5, -2], [7, -2], [9, -2], [9, -4], [11, -4]]), h0 = r.i(1, 3), d1 = k[0], kk = k[1], h1 = h0 + d1, h2 = h1 + d1 + kk, h3 = h2 + d1 + 2 * kk;
      return { v: { h0: h0, d1: d1, k: kk }, q: 'Heights of a balloon, measured at equal time steps, are ' + h0 + ', ' + h1 + ', and ' + h2 + ' meters. The second differences are constant at ' + N(kk) + '. What is the next height?', ov: { card: h0 + ', ' + h1 + ', ' + h2 + ' m' }, note: IDEAL,
        a: mt(h3), why: 'First differences: ' + d1 + ', ' + (d1 + kk) + '. Each is ' + Math.abs(kk) + ' less than the one before, so the next is ' + (d1 + 2 * kk) + '. ' + h2 + ' + ' + (d1 + 2 * kk) + ' = ' + h3 + '.',
        w: pick3(h3, [[h2 + d1 + kk, 'The first differences are not constant. Subtract ' + Math.abs(kk) + ' once more.'], [h2 + d1, 'That uses the first difference from the start.'], [h2 + d1 + 2 * kk + Math.abs(kk), 'The differences go down by ' + Math.abs(kk) + ' each time, not up.'], [h2 - (d1 + 2 * kk), 'Add the next first difference, don’t subtract it.']], mt),
        h: 'Find the first differences, then continue their pattern.', sol: [h1 + ' − ' + h0 + ' = ' + d1 + '; ' + h2 + ' − ' + h1 + ' = ' + (d1 + kk) + '.', 'The next first difference is ' + (d1 + kk) + ' + (' + kk + ') = ' + (d1 + 2 * kk) + '.', h2 + ' + ' + (d1 + 2 * kk) + ' = ' + h3 + ' meters.'] };
    });
  })();

  /* ================= zip 48 (2026-12-16): keys-from-window, round-pizza, rooftop-throw, band-candle-sale, three-channels, skate-ramp-points. Photos are illustrations, never measurements. ================= */
  (function () {
    var FIC = 'Made-up numbers for practice. The photo is not to scale.';
    function pic(id, alt, R) { scene(id, 'real/' + id + '.jpg', alt, R); }
    var CARD = { card: ['p', 50, 94, 84, 3.6] };
    pic('keys-from-window', 'A person stands on the sidewalk by a brick apartment building. A set of keys falls from an open upper window.', CARD);
    pic('round-pizza', 'A round pepperoni pizza on a wooden board, seen from above.', CARD);
    pic('rooftop-throw', 'A teen on a school rooftop throws an orange ball out over a grass field.', CARD);
    pic('band-candle-sale', 'Two band students in uniforms sell jar candles at a booth. A shopper smells one. A blank white price sign stands at the left.', { plate: ['b', 6.6, 55.5, 16.8, 32, 'w'], card: ['p', 50, 94, 84, 3.6] });
    pic('three-channels', 'Three teens film videos at home: cooking, painting, and playing guitar.', CARD);
    pic('skate-ramp-points', 'A wooden half-pipe skate ramp on a park, with chalk dots along the curve.', CARD);
    function sec(x) { return N(x) + (x === 1 ? ' second' : ' seconds'); }
    function ft(x) { return N(x) + (x === 1 ? ' foot' : ' feet'); }
    function p3(ans, pool, f) { var seen = {}, out = []; seen[f(ans)] = 1; pool.forEach(function (p) { var k = f(p[0]); if (!seen[k]) { seen[k] = 1; out.push([k, p[1]]); } }); return out.slice(0, 3); }
    function sh(r, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = r.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    var L3 = ['A', 'B', 'C'];

    /* ---------- keys from a window: h = H − 16t² ---------- */
    var KT = [1.5, 2, 2.5, 3, 3.5, 4];
    T('b48-k1', ['keys-from-window'], '8.4', 1, function (r) {
      var T2 = r.p(KT), H = 16 * T2 * T2;
      return { v: { H: H }, q: 'A set of keys slips from a window ' + H + ' feet above the ground. The height model is h = ' + H + ' − 16t². How many seconds until the keys reach the ground?', ov: { card: 'h = ' + H + ' − 16t²' }, note: FIC,
        a: sec(T2), why: 'Set h = 0: 16t² = ' + H + ', so t² = ' + N(H / 16) + ' and t = ' + T2 + '.',
        w: p3(T2, [[H / 16, 'That is t². Take the square root.'], [H / 32, 'Divide by 16, then take the square root.'], [2 * T2, 'The square root of ' + N(H / 16) + ' is ' + T2 + '.'], [H, 'That is the starting height, in feet.']], sec),
        h: 'Set h = 0 and solve for t².', sol: [H + ' − 16t² = 0.', '16t² = ' + H + ', so t² = ' + N(H / 16) + '.', 't = ' + T2 + ' seconds. (Time can’t be negative.)'] };
    });
    T('b48-k2', ['keys-from-window'], '8.4', 1, function (r) {
      var T2 = r.p(KT), H = 16 * T2 * T2, t = r.i(1, Math.floor(T2) ), h = H - 16 * t * t;
      return { v: { H: H, t: t }, q: 'The height of dropped keys is h = ' + H + ' − 16t² feet. How high are the keys after ' + t + (t === 1 ? ' second?' : ' seconds?'), ov: { card: 'h = ' + H + ' − 16t²' }, note: FIC,
        a: ft(h), why: '16 × ' + t * t + ' = ' + 16 * t * t + ', and ' + H + ' − ' + 16 * t * t + ' = ' + N(h) + '.',
        w: p3(h, [[H - 16 * t, 'Square the ' + t + ' first: t² = ' + t * t + '.'], [16 * t * t, 'That is how far they have fallen. Subtract it from ' + H + '.'], [H + 16 * t * t, 'The keys fall, so subtract.'], [(H - 16) * t * t, 'Only t is squared, and 16 is multiplied by it.']], ft),
        h: 'Square t first, then multiply by 16.', sol: ['t² = ' + t * t + '.', '16 × ' + t * t + ' = ' + 16 * t * t + '.', H + ' − ' + 16 * t * t + ' = ' + N(h) + ' feet.'] };
    });
    T('b48-k3', ['keys-from-window'], '8.4', 2, function (r) {
      var T2 = r.p(KT), H = 16 * T2 * T2, t = r.i(1, Math.floor(T2 - 0.01)), y = H - 16 * t * t;
      return { v: { H: H, y: y }, q: 'Keys fall from ' + H + ' feet. Their height is h = ' + H + ' − 16t². After how many seconds are the keys ' + N(y) + ' feet above the ground?', ov: { card: 'h = ' + H + ' − 16t²' }, note: FIC,
        a: sec(t), why: 'Set ' + N(y) + ' = ' + H + ' − 16t²: 16t² = ' + N(H - y) + ', t² = ' + t * t + ', t = ' + t + '.',
        w: p3(t, [[t * t, 'That is t². Take the square root.'], [(H - y) / 32, 'Divide by 16, then take the square root.'], [2 * t, 'The square root of ' + t * t + ' is ' + t + '.'], [y / 16, 'Subtract from the starting height first: ' + H + ' − ' + N(y) + '.']], sec),
        h: 'Subtract: ' + H + ' − ' + N(y) + ' tells how far they fell.', sol: [N(y) + ' = ' + H + ' − 16t².', '16t² = ' + N(H - y) + '.', 't² = ' + t * t + ', so t = ' + t + ' seconds.'] };
    });
    T('b48-k4', ['keys-from-window'], '8.2', 2, function (r) {
      var T2 = r.p([3, 3.5, 4]), H = 16 * T2 * T2, a = r.i(0, 1), b = a + r.i(1, 2), rate = -16 * (a + b);
      return { v: { H: H, a: a, b: b }, q: 'Keys fall with h = ' + H + ' − 16t² feet. What is the average rate of change of the height from ' + a + ' to ' + b + ' seconds?', ov: { card: 'h = ' + H + ' − 16t²' }, note: FIC,
        a: N(rate) + ' feet per second', why: 'Height at ' + a + ' s: ' + N(H - 16 * a * a) + '. Height at ' + b + ' s: ' + N(H - 16 * b * b) + '. The change is ' + N(-16 * (b * b - a * a)) + ' feet in ' + (b - a) + (b - a === 1 ? ' second' : ' seconds') + '.',
        w: p3(rate, [[-rate, 'The keys are going down, so the rate is negative.'], [-16 * (b - a), 'Use the heights at ' + a + ' and ' + b + ', then divide by the time.'], [-16 * b, 'Find both heights. Don’t use only the second time.'], [-16 * (b * b - a * a), 'Divide by the number of seconds, ' + (b - a) + '.']], function (x) { return N(x) + ' feet per second'; }),
        h: 'Find the height at each time. Then change in height ÷ change in time.', sol: ['h(' + a + ') = ' + N(H - 16 * a * a) + '; h(' + b + ') = ' + N(H - 16 * b * b) + '.', 'Change in height: ' + N(-16 * (b * b - a * a)) + '.', N(-16 * (b * b - a * a)) + ' ÷ ' + (b - a) + ' = ' + N(rate) + ' feet per second.'] };
    });
    T('b48-k5', ['keys-from-window'], '8.1', 3, function (r) {
      var T2 = r.p(KT), H = 16 * T2 * T2, A = '0 to ' + N(T2) + ' seconds; 0 to ' + H + ' feet';
      return { v: { H: H }, q: 'Keys fall with h = ' + H + ' − 16t². From release until they land, what are the domain (time) and the range (height)?', ov: { card: 'h = ' + H + ' − 16t²' }, note: FIC,
        a: A, why: 'They land when h = 0: t = ' + N(T2) + '. Time runs from 0 to ' + N(T2) + ', and the height goes from ' + H + ' down to 0.',
        w: [['0 to ' + H + ' seconds; 0 to ' + N(T2) + ' feet', 'Domain is time, range is height. You swapped them.'], ['0 to ' + N(T2) + ' seconds; 0 to ' + N(T2) + ' feet', 'The height starts at ' + H + ', not ' + N(T2) + '.'], ['All real numbers; all real numbers', 'Time can’t be negative, and the keys stop at the ground.']],
        h: 'Domain: from release to landing. Range: from the ground to the window.', sol: ['Landing: ' + H + ' − 16t² = 0, so t = ' + N(T2) + '.', 'Domain (time): 0 to ' + N(T2) + ' seconds.', 'Range (height): 0 to ' + H + ' feet.'] };
    });

    /* ---------- round pizza: A = πr² ---------- */
    T('b48-z1', ['round-pizza'], '8.4', 1, function (r) {
      var s = r.i(3, 12), k = s * s;
      return { v: { k: k }, q: 'A round pizza has area ' + k + 'π square inches. Use A = πr² to find its radius and diameter.', ov: { card: 'A = ' + k + 'π in²' }, note: FIC,
        a: 'Radius ' + s + ' in; diameter ' + 2 * s + ' in', why: 'r² = ' + k + ', so r = ' + s + '. The diameter is 2 × ' + s + ' = ' + 2 * s + '.',
        w: [['Radius ' + k + ' in; diameter ' + 2 * k + ' in', 'Take the square root of ' + k + '.'], ['Radius ' + 2 * s + ' in; diameter ' + 4 * s + ' in', 'That is the diameter. The radius is half of it.'], ['Radius ' + 2 * s + ' in; diameter ' + s + ' in', 'The diameter is twice the radius.'], ['Radius ' + k / 2 + ' in; diameter ' + k + ' in', 'You have to take a square root.']],
        h: 'A = πr², so r² = ' + k + '.', sol: ['πr² = ' + k + 'π, so r² = ' + k + '.', 'r = ' + s + ' inches.', 'Diameter = 2 × ' + s + ' = ' + 2 * s + ' inches.'] };
    });
    T('b48-z2', ['round-pizza'], '8.4', 2, function (r) {
      var d = r.p([8, 10, 12, 14, 16, 18]), rr = d / 2, k = rr * rr, ap = rnd(k * Math.PI, 1);
      return { v: { d: d }, q: 'A round pizza is ' + d + ' inches across (its diameter). What is its area exactly, and to the nearest tenth of a square inch?', ov: { card: d + ' in across' }, note: FIC,
        a: k + 'π in² ≈ ' + N(ap) + ' in²', why: 'The radius is ' + d + ' ÷ 2 = ' + rr + '. A = π(' + rr + ')² = ' + k + 'π ≈ ' + N(ap) + '.',
        w: [[d * d + 'π in² ≈ ' + N(rnd(d * d * Math.PI, 1)) + ' in²', 'Use the radius, ' + rr + ', not the diameter.'], [d + 'π in² ≈ ' + N(rnd(d * Math.PI, 1)) + ' in²', 'That is the distance around the edge. Area uses r².'], [rr + 'π in² ≈ ' + N(rnd(rr * Math.PI, 1)) + ' in²', 'Square the radius.'], [2 * k + 'π in² ≈ ' + N(rnd(2 * k * Math.PI, 1)) + ' in²', 'Square the radius. Don’t double it.']],
        h: 'Find the radius first.', sol: ['r = ' + d + ' ÷ 2 = ' + rr + '.', 'A = π × ' + rr + '² = ' + k + 'π.', k + ' × 3.14159… ≈ ' + N(ap) + ' square inches.'] };
    });
    T('b48-z3', ['round-pizza'], '8.4', 2, function (r) {
      var k = r.p([[10, 15], [10, 20], [6, 9], [8, 12], [8, 24], [12, 18], [5, 10], [10, 25]]), d1 = k[0], d2 = k[1], q = d2 * d2 / (d1 * d1);
      var f = function (x) { return N(x) + ' times as much'; };
      return { v: { d1: d1, d2: d2 }, q: 'One pizza is ' + d1 + ' inches across. Another is ' + d2 + ' inches across. How many times as much pizza (area) does the larger one have?', ov: { card: d1 + ' in and ' + d2 + ' in' }, note: FIC,
        a: f(q), why: 'Area grows with the square of the size: (' + d2 + ' ÷ ' + d1 + ')² = ' + N(d2 / d1) + '² = ' + N(q) + '.',
        w: p3(q, [[d2 / d1, 'That compares the widths. Area is squared.'], [(d2 / d1) * 2, 'Square the ratio, don’t double it.'], [Math.pow(d2 / d1, 3), 'That is cubed. Area is squared.'], [(d2 - d1), 'Divide, then square: area compares by ratio.']], f),
        h: 'Divide the diameters, then square.', sol: [d2 + ' ÷ ' + d1 + ' = ' + N(d2 / d1) + '.', N(d2 / d1) + '² = ' + N(q) + '.'] };
    });
    T('b48-z4', ['round-pizza'], '8.4', 2, function (r) {
      var s = r.i(4, 12), k = s * s;
      return { v: { k: k }, q: 'A pizza board can hold a round pizza with an area of at most ' + k + 'π square inches. What is the greatest diameter the pizza can have?', ov: { card: 'A ≤ ' + k + 'π in²' }, note: FIC,
        a: N(2 * s) + ' inches', why: 'πr² = ' + k + 'π gives r = ' + s + '. The diameter is 2r = ' + 2 * s + '.',
        w: p3(2 * s, [[s, 'That is the radius. The diameter is twice as long.'], [k, 'Take the square root of ' + k + '.'], [2 * k, 'Take the square root first, then double.'], [k / 2, 'Take the square root of ' + k + ', then double.']], function (x) { return N(x) + ' inches'; }),
        h: 'Find r first. Then double it.', sol: ['πr² = ' + k + 'π, so r² = ' + k + '.', 'r = ' + s + '.', 'd = 2 × ' + s + ' = ' + 2 * s + ' inches.'] };
    });
    T('b48-z5', ['round-pizza'], '8.4', 3, function (r) {
      var d = r.p([10, 12, 14, 16, 18]), p = r.p([9, 12, 15, 18, 20]), rr = d / 2, c = rnd(p / (Math.PI * rr * rr), 2);
      var f = function (x) { return M(rnd(x, 2)) + ' per square inch'; };
      return { v: { d: d, p: p }, q: 'A ' + d + '-inch pizza costs $' + p + '. What is its price per square inch, to the nearest cent?', ov: { card: d + ' in pizza: $' + p }, note: FIC + ' Prices are made up.',
        a: f(c), why: 'Area = π(' + rr + ')² ≈ ' + N(rnd(Math.PI * rr * rr, 1)) + ' in². $' + p + ' ÷ ' + N(rnd(Math.PI * rr * rr, 1)) + ' ≈ ' + M(c) + '.',
        w: p3(c, [[p / (Math.PI * d * d), 'Use the radius, ' + rr + ', not the diameter.'], [p / (Math.PI * d), 'That is the distance around the edge. Use area, πr².'], [p / (rr * rr), 'Area has π in it: A = πr².'], [p / (2 * Math.PI * rr), 'That uses the circumference. Use area.']], f),
        h: 'Find the area with the radius, then divide the price by it.', sol: ['r = ' + d + ' ÷ 2 = ' + rr + '.', 'A = π × ' + rr * rr + ' ≈ ' + N(rnd(Math.PI * rr * rr, 1)) + ' square inches.', '$' + p + ' ÷ ' + N(rnd(Math.PI * rr * rr, 1)) + ' ≈ ' + M(c) + ' per square inch.'] };
    });

    /* ---------- rooftop throw: h = −16t² + vt + H ---------- */
    function hr(v, H) { return 'h = −16t² + ' + v + 't + ' + H; }
    T('b48-r1', ['rooftop-throw'], '8.5', 2, function (r) {
      var p = r.i(3, 5), q = r.i(1, 2), v = 16 * (p - q), H = 16 * p * q;
      return { v: { v: v, H: H, p: p, q: q }, q: 'A ball is thrown up from a rooftop. Its height in feet is ' + hr(v, H) + '. Use the quadratic formula to find when it reaches the ground.', ov: { card: hr(v, H) }, note: FIC,
        a: sec(p), why: 't = (' + v + ' ± √(' + v + '² + 64 × ' + H + ')) ÷ 32 = (' + v + ' ± ' + (16 * (p + q)) + ') ÷ 32. That gives ' + p + ' and −' + q + '. Time can’t be negative.',
        w: p3(p, [[-q, 'Time can’t be negative.'], [p - q, 'That is v ÷ 16, not a root.'], [p + q, 'Each root is its own answer. Don’t add them.'], [p * q, 'Use the root, not the roots multiplied.']], sec),
        h: 'Set h = 0. With a = −16, b = ' + v + ', c = ' + H + '.', sol: ['−16t² + ' + v + 't + ' + H + ' = 0.', 'b² − 4ac = ' + N(v * v) + ' + ' + N(64 * H) + ' = ' + N(v * v + 64 * H) + ', and its square root is ' + 16 * (p + q) + '.', 't = (−' + v + ' ± ' + 16 * (p + q) + ') ÷ (−32): ' + p + ' or −' + q + '.', 'Keep t = ' + p + ' seconds.'] };
    });
    T('b48-r2', ['rooftop-throw'], '8.5', 3, function (r) {
      var v = r.p([20, 24, 36, 40]), H = r.p([30, 45, 50, 60]), D = v * v + 64 * H, s = Math.sqrt(D);
      if (Math.abs(s - Math.round(s)) < 1e-9) return null;
      var t = rnd((v + s) / 32, 2);
      return { v: { v: v, H: H }, q: 'A ball is thrown up from a rooftop: ' + hr(v, H) + ' feet. Use the quadratic formula to find when it hits the ground. Round to the nearest hundredth of a second.', ov: { card: hr(v, H) }, note: FIC,
        a: sec(t), why: 'b² − 4ac = ' + N(D) + ', and √' + N(D) + ' ≈ ' + N(rnd(s, 3)) + '. t = (' + v + ' + ' + N(rnd(s, 3)) + ') ÷ 32 ≈ ' + N(t) + '.',
        w: p3(t, [[rnd((v + s) / 16, 2), 'Divide by 2a = 32, not by 16.'], [rnd((s - v) / 32, 2), 'Use the plus sign here: the other root is negative.'], [rnd(s / 32, 2), 'Add b = ' + v + ' first.'], [rnd((v + D) / 32, 2), 'Take the square root of ' + N(D) + ' first.']], sec),
        h: 'Quadratic formula: a = −16, b = ' + v + ', c = ' + H + '. Keep full digits until the end.', sol: ['b² − 4ac = ' + v + '² + 64 × ' + H + ' = ' + N(D) + '.', '√' + N(D) + ' ≈ ' + N(rnd(s, 3)) + '.', 't = (' + v + ' + ' + N(rnd(s, 3)) + ') ÷ 32 ≈ ' + N(t) + ' seconds (the other root is negative).'] };
    });
    T('b48-r3', ['rooftop-throw'], '8.5', 2, function (r) {
      var v = r.p([16, 32, 48, 64]), H = r.p([20, 48, 60]), top = H + v * v / 64, f = function (x) { return ft(x); };
      return { v: { v: v, H: H }, q: 'A ball is thrown up from a rooftop: ' + hr(v, H) + ' feet. What is the highest point the ball reaches?', ov: { card: hr(v, H) }, note: FIC,
        a: f(top), why: 'The top is at t = ' + v + ' ÷ 32 = ' + N(v / 32) + '. There h = ' + N(top) + '.',
        w: p3(top, [[v / 32, 'That is the time at the top, in seconds.'], [H + v * v / 32, 'The top is at t = ' + v + ' ÷ 32. Put that in the formula.'], [H + v, 'Put the top’s time into the whole formula.'], [H, 'That is the height at release.']], f),
        h: 'Find t = v ÷ 32. Then put it in the formula.', sol: ['t = ' + v + ' ÷ 32 = ' + N(v / 32) + '.', 'h = −16(' + N(v * v / 1024) + ') + ' + v + '(' + N(v / 32) + ') + ' + H + '.', 'h = ' + N(top) + ' feet.'] };
    });
    T('b48-r4', ['rooftop-throw'], '8.5', 3, function (r) {
      var v = r.p([16, 32, 48, 64]), H = r.p([20, 48, 60]), t = v / 16;
      return { v: { v: v, H: H }, q: 'A ball is thrown up from a rooftop that is ' + H + ' feet high: ' + hr(v, H) + '. Besides t = 0, when is the ball again at the height of the roof, ' + H + ' feet?', ov: { card: hr(v, H) }, note: FIC,
        a: sec(t), why: 'Set h = ' + H + ': −16t² + ' + v + 't = 0, so −16t(t − ' + t + ') = 0. Then t = 0 or t = ' + t + '.',
        w: p3(t, [[v / 32, 'That is the time at the top, halfway.'], [v / 8, 'Divide by 16, not 8.'], [v, 'Divide by 16: −16t(t − ?) = 0.'], [H / 16, 'That makes the ball land on the ground, not return to the roof.']], sec),
        h: 'Subtract ' + H + ' from both sides. Then factor out −16t.', sol: ['−16t² + ' + v + 't + ' + H + ' = ' + H + '.', '−16t² + ' + v + 't = 0.', '−16t(t − ' + t + ') = 0.', 't = 0 or t = ' + t + ' seconds.'] };
    });
    T('b48-r5', ['rooftop-throw'], '8.5', 3, function (r) {
      var v = r.p([16, 32, 48, 64]), H = r.p([20, 48, 60]), top = H + v * v / 64, hit = r.i(0, 1), tg = hit ? top - r.p([2, 4, 6]) : top + r.p([2, 4, 6]), wrongTop = H + v, f = function (yes, x) { return (yes ? 'Yes' : 'No') + ': the top is ' + N(x) + ' feet'; };
      if (tg <= 0 || wrongTop === top) return null;
      return { v: { v: v, H: H, tg: tg }, q: 'A ball is thrown up from a rooftop: ' + hr(v, H) + ' feet. Can the ball ever reach ' + tg + ' feet? Find its highest point to decide.', ov: { card: hr(v, H) }, note: FIC,
        a: f(hit, top), why: 'The top is at t = ' + v + ' ÷ 32, where h = ' + N(top) + ' feet. ' + (hit ? tg + ' is below that, so yes.' : tg + ' is above that, so no.'),
        w: [[f(!hit, top), 'Compare ' + tg + ' with ' + N(top) + ' again.'], [f(hit, wrongTop), 'Put t = ' + v + ' ÷ 32 into the formula to find the top.'], [f(!hit, wrongTop), 'Put t = ' + v + ' ÷ 32 into the formula to find the top.']],
        h: 'Find the highest point: t = v ÷ 32, then h at that time.', sol: ['t = ' + v + ' ÷ 32 = ' + N(v / 32) + '.', 'h = ' + N(top) + ' feet at the top.', tg + (hit ? ' is less than ' : ' is more than ') + N(top) + ': ' + (hit ? 'yes' : 'no') + '.'] };
    });

    /* ---------- band candle sale ---------- */
    T('b48-c1', ['band-candle-sale'], '1.1', 1, function (r) {
      var n = r.i(20, 60), p = r.p([10, 12, 14, 15]), c = r.p([4, 5, 6]), f = r.p([30, 40, 60]), P = (p - c) * n - f;
      return { v: { n: n, p: p, c: c, f: f }, q: 'The band sells ' + n + ' candles at $' + p + ' each. Each candle cost the band $' + c + ', and the booth fee is $' + f + '. What is the band’s profit?', ov: { plate: '$' + p + ' each' }, note: FIC,
        a: M(P), why: 'Each candle earns $' + p + ' − $' + c + ' = $' + (p - c) + '. ' + n + ' × $' + (p - c) + ' = ' + M((p - c) * n) + '. Subtract the fee: ' + M(P) + '.',
        w: p3(P, [[p * n - f, 'Subtract what the candles cost, too.'], [(p - c) * n, 'Subtract the booth fee, $' + f + '.'], [p * n, 'That is the money taken in. Profit subtracts the costs.'], [(p - c) * n + f, 'The fee is a cost. Subtract it.']], M),
        h: 'Profit = money in − money out.', sol: ['Money in: ' + n + ' × $' + p + ' = ' + M(n * p) + '.', 'Candle cost: ' + n + ' × $' + c + ' = ' + M(n * c) + '. Booth fee: $' + f + '.', M(n * p) + ' − ' + M(n * c) + ' − $' + f + ' = ' + M(P) + '.'] };
    });
    T('b48-c2', ['band-candle-sale'], '6.3', 2, function (r) {
      var p = r.p([10, 12, 14, 15]), c = r.p([4, 5, 6]), f = r.p([35, 50, 65, 75, 90]), m = p - c, n = Math.ceil(f / m), f2 = function (x) { return N(x) + ' candles'; };
      if (f % m === 0) return null;
      return { v: { p: p, c: c, f: f }, q: 'Candles cost the band $' + c + ' each and sell for $' + p + '. The booth costs $' + f + '. How many whole candles must the band sell to make a profit of at least $0?', ov: { plate: '$' + p + ' each' }, note: FIC,
        a: f2(n), why: 'Each candle earns $' + m + '. ' + m + 'n ≥ ' + f + ' gives n ≥ ' + N(rnd(f / m, 2)) + ', so the band needs ' + n + ' candles.',
        w: p3(n, [[n - 1, 'That is rounded down. ' + (n - 1) + ' candles still lose money.'], [n + 1, 'You can stop at the first whole number that works.'], [Math.ceil(f / p), 'Each candle earns $' + m + ', not $' + p + ', after its cost.'], [Math.ceil(f / c), 'Each candle earns $' + m + ', not its cost.']], f2),
        h: 'Each candle adds $' + m + ' after its own cost. How many cover $' + f + '?', sol: [p + ' − ' + c + ' = $' + m + ' per candle.', m + 'n ≥ ' + f + '.', 'n ≥ ' + N(rnd(f / m, 2)) + ', so round up to ' + n + '.'] };
    });
    function twoPrice(a, b) { return '$' + a + ' or $' + b; }
    T('b48-c3', ['band-candle-sale'], '8.5', 3, function (r) {
      var b = r.p([2, 4]), p1 = r.i(3, 8), p2 = p1 + r.i(1, 6), a = b * (p1 + p2), R = b * p1 * p2;
      return { v: { a: a, b: b, R: R }, q: 'A made-up model says that at a price of p dollars, the band sells q = ' + a + ' − ' + b + 'p candles. At which whole-dollar prices is the revenue exactly $' + R + '?', ov: { card: 'q = ' + a + ' − ' + b + 'p' }, note: FIC,
        a: twoPrice(p1, p2), why: 'Revenue = p × q = p(' + a + ' − ' + b + 'p) = ' + R + '. This is ' + b + 'p² − ' + a + 'p + ' + R + ' = 0, and it factors as ' + b + '(p − ' + p1 + ')(p − ' + p2 + ') = 0.',
        w: p3(twoPrice(p1, p2), [['$' + p1 + ' only', 'There are two prices. The other root is $' + p2 + '.'], ['$' + p2 + ' only', 'There are two prices. The other root is $' + p1 + '.'], [twoPrice(p1 - 1, p2 + 1), 'Check: ' + (p1 - 1) + ' × (' + a + ' − ' + b * (p1 - 1) + ') is not ' + R + '.'], ['$' + (p1 + p2) + ' only', 'That is the sum of the two prices.']], function (x) { return x; }),
        h: 'Revenue is p × q. Set it equal to ' + R + '.', sol: ['p(' + a + ' − ' + b + 'p) = ' + R + '.', b + 'p² − ' + a + 'p + ' + R + ' = 0.', b + '(p − ' + p1 + ')(p − ' + p2 + ') = 0.', 'p = $' + p1 + ' or p = $' + p2 + '.'] };
    });
    T('b48-c4', ['band-candle-sale'], '8.5', 3, function (r) {
      var b = r.p([2, 3, 4]), c = r.p([4, 5, 6]), ps = c + r.i(4, 9), a = b * (2 * ps - c), f = r.p([10, 20, 30]), P = b * (ps - c) * (ps - c) - f;
      var prof = function (p) { return (p - c) * (a - b * p) - f; };
      return { v: { a: a, b: b, c: c, f: f }, q: 'A made-up model says that at a price of p dollars, the band sells q = ' + a + ' − ' + b + 'p candles. Each costs the band $' + c + ', and the booth fee is $' + f + '. What is the greatest profit the band can make at a whole-dollar price?', ov: { card: 'q = ' + a + ' − ' + b + 'p' }, note: FIC,
        a: M(P), why: 'Profit = (p − ' + c + ')(' + a + ' − ' + b + 'p) − ' + f + '. The best price is halfway between its zeros, ' + c + ' and ' + a / b + ': $' + ps + '. Profit there: ' + M(P) + '.',
        w: p3(P, [[prof(ps + 1), 'That is the profit one dollar too high.'], [prof(ps - 1), 'That is the profit one dollar too low.'], [P + f, 'Subtract the booth fee, $' + f + '.'], [(ps - c) * (a - b * ps), 'Subtract the booth fee, $' + f + '.'], [prof(ps + 2), 'That is the profit two dollars too high.'], [prof(ps - 2), 'That is the profit two dollars too low.']], M),
        h: 'The best price is halfway between the two prices that make sales or profit zero.', sol: ['Zeros of (p − ' + c + ')(' + a + ' − ' + b + 'p): p = ' + c + ' and p = ' + a / b + '.', 'Halfway: p = $' + ps + '.', 'Candles sold: ' + a + ' − ' + b + '(' + ps + ') = ' + (a - b * ps) + '.', 'Profit: (' + ps + ' − ' + c + ') × ' + (a - b * ps) + ' − ' + f + ' = ' + M(P) + '.'] };
    });
    T('b48-c5', ['band-candle-sale'], '8.5', 3, function (r) {
      var b = r.p([2, 3]), c = r.i(3, 5), p1 = c + r.i(2, 6), p2 = p1 + r.i(2, 8), a = b * (p1 + p2 - c), f = b * (p1 - c) * (p2 - c);
      return { v: { a: a, b: b, c: c, f: f, p1: p1, p2: p2 }, q: 'A made-up model says that at a price of p dollars, the band sells q = ' + a + ' − ' + b + 'p candles. Each costs the band $' + c + ', and the booth fee is $' + f + '. At which whole-dollar prices is the profit exactly $0?', ov: { card: 'q = ' + a + ' − ' + b + 'p' }, note: FIC,
        a: twoPrice(p1, p2), why: 'Profit = (p − ' + c + ')(' + a + ' − ' + b + 'p) − ' + f + ' = −' + b + 'p² + ' + (a + b * c) + 'p − ' + (a * c + f) + '. It equals 0 at p = ' + p1 + ' and p = ' + p2 + '.',
        w: p3(twoPrice(p1, p2), [['$' + p1 + ' only', 'There are two break-even prices. The other is $' + p2 + '.'], ['$' + p2 + ' only', 'There are two break-even prices. The other is $' + p1 + '.'], [twoPrice(p1 + 1, p2 - 1), 'Put the prices into the profit formula to check.'], [twoPrice(c, a / b), 'Those prices make the sales or the margin zero, not the profit.']], function (x) { return x; }),
        h: 'Write profit as a quadratic and set it to 0.', sol: ['Profit = (p − ' + c + ')(' + a + ' − ' + b + 'p) − ' + f + '.', '= −' + b + 'p² + ' + (a + b * c) + 'p − ' + (a * c + f) + '.', 'Set it to 0 and solve: p = ' + p1 + ' or p = ' + p2 + '.'] };
    });

    /* ---------- three channels: the letters are shuffled every time ---------- */
    function chan(r) { var o = sh(r, [0, 1, 2]); return { lin: L3[o[0]], quad: L3[o[1]], exp: L3[o[2]] }; }
    T('b48-h1', ['three-channels'], '8.6', 2, function (r) {
      var a = r.p([20, 30, 40, 50, 60, 100]), b = r.p([2, 3, 5, 10]), c = r.p([2, 3]), t = r.i(3, 10), vl = a * t, vq = b * t * t, ve = Math.pow(c, t), ch = chan(r);
      var vals = [[ch.lin, vl], [ch.quad, vq], [ch.exp, ve]].sort(function (x, y) { return y[1] - x[1]; });
      if (vals[0][1] === vals[1][1]) return null;
      var L = function (x) { return 'Channel ' + x[0] + ': ' + N(x[1]); };
      return { v: { a: a, b: b, c: c, t: t, ch: ch }, q: 'Three made-up channels have these viewers after t weeks: Channel ' + ch.lin + ' has ' + a + 't, Channel ' + ch.quad + ' has ' + b + 't², and Channel ' + ch.exp + ' has ' + c + '^t. Which has the most viewers at week ' + t + '?', ov: { card: 'Week ' + t }, note: FIC + ' Real channels don’t follow a formula forever.',
        a: L(vals[0]), why: 'Week ' + t + ': ' + ch.lin + ' = ' + N(vl) + ', ' + ch.quad + ' = ' + N(vq) + ', ' + ch.exp + ' = ' + N(ve) + '. The most is ' + N(vals[0][1]) + '.',
        w: [[L(vals[1]), 'Compare all three numbers again.'], [L(vals[2]), 'Compare all three numbers again.'], ['They are all tied', 'Work out each one: they are different.']],
        h: 'Work out all three at week ' + t + ', then compare.', sol: [ch.lin + ': ' + a + ' × ' + t + ' = ' + N(vl) + '.', ch.quad + ': ' + b + ' × ' + t + '² = ' + N(vq) + '.', ch.exp + ': ' + c + '^' + t + ' = ' + N(ve) + '.', 'Greatest: Channel ' + vals[0][0] + ', ' + N(vals[0][1]) + '.'] };
    });
    T('b48-h2', ['three-channels'], '8.6', 3, function (r) {
      var ch = chan(r), s = r.i(5, 40), d = r.i(10, 40), k = r.i(2, 10), s2 = r.i(3, 10), g = r.p([2, 3]), kind = r.p(['linear', 'quadratic', 'exponential']);
      var lin = [], quad = [], ex = [];
      for (var i = 0; i < 5; i++) { lin.push(s + d * i); quad.push(k * (i + 1) * (i + 1)); ex.push(s2 * Math.pow(g, i)); }
      var rows = {}; rows[ch.lin] = lin; rows[ch.quad] = quad; rows[ch.exp] = ex;
      var who = kind === 'linear' ? ch.lin : kind === 'quadratic' ? ch.quad : ch.exp, others = L3.filter(function (x) { return x !== who; });
      return { v: { who: who, kind: kind, rows: rows }, q: 'Viewers at five equal time steps: Channel A: ' + rows.A.map(N).join(', ') + '. Channel B: ' + rows.B.map(N).join(', ') + '. Channel C: ' + rows.C.map(N).join(', ') + '. Which channel looks ' + kind + '?', ov: { card: 'Channels A, B, C' }, note: FIC,
        a: 'Channel ' + who, why: (kind === 'linear' ? 'Its first differences are all the same.' : kind === 'quadratic' ? 'Its first differences change, but its second differences are all the same.' : 'Each number is ' + g + ' times the one before.') + ' That is Channel ' + who + '.',
        w: [['Channel ' + others[0], 'Check its differences and its ratios.'], ['Channel ' + others[1], 'Check its differences and its ratios.'], ['None of them', 'One of the three is ' + kind + '.']],
        h: kind === 'linear' ? 'Find the first differences.' : kind === 'quadratic' ? 'Find the first differences, then the differences of those.' : 'Divide each number by the one before it.', sol: ['Channel A: ' + rows.A.map(N).join(', ') + '.', 'Channel B: ' + rows.B.map(N).join(', ') + '.', 'Channel C: ' + rows.C.map(N).join(', ') + '.', 'The ' + kind + ' one is Channel ' + who + '.'] };
    });
    T('b48-h3', ['three-channels'], '8.6', 2, function (r) {
      var a = r.p([50, 60, 80, 100]), b = r.p([5, 10, 20]), t1 = r.i(2, 7), t2 = t1 + 1, ch = chan(r), dl = a * (t2 - t1), dq = b * (t2 * t2 - t1 * t1);
      if (dl === dq) return null;
      var win = dq > dl ? ch.quad : ch.lin, lose = dq > dl ? ch.lin : ch.quad, dw = Math.max(dl, dq), dd = Math.min(dl, dq);
      var tl = a * t2, tq = b * t2 * t2, bigT = tq > tl ? ch.quad : ch.lin;
      var f = function (x, y, p, q) { return 'Channel ' + x + ' gains more (' + N(p) + ' to ' + N(q) + ')'; };
      return { v: { a: a, b: b, t1: t1, t2: t2, ch: ch }, q: 'Channel ' + ch.lin + ' has ' + a + 't viewers after t weeks. Channel ' + ch.quad + ' has ' + b + 't². Which channel gains more viewers between week ' + t1 + ' and week ' + t2 + '?', ov: { card: 'Week ' + t1 + ' to ' + t2 }, note: FIC,
        a: f(win, lose, dw, dd), why: ch.lin + ' gains ' + a + '(' + t2 + ') − ' + a + '(' + t1 + ') = ' + N(dl) + '. ' + ch.quad + ' gains ' + b + '(' + t2 * t2 + ') − ' + b + '(' + t1 * t1 + ') = ' + N(dq) + '.',
        w: [[f(lose, win, dd, dw), 'Subtract the week-' + t1 + ' number from the week-' + t2 + ' number for each.'], ['They gain the same amount', 'Work out the gain for each: they differ.'], [f(bigT, bigT === win ? lose : win, Math.max(tl, tq), Math.min(tl, tq)), 'That compares totals at week ' + t2 + '. The question asks for the gain.']],
        h: 'Gain = value at week ' + t2 + ' − value at week ' + t1 + ', for each channel.', sol: [ch.lin + ': ' + N(a * t2) + ' − ' + N(a * t1) + ' = ' + N(dl) + '.', ch.quad + ': ' + N(b * t2 * t2) + ' − ' + N(b * t1 * t1) + ' = ' + N(dq) + '.', 'Channel ' + win + ' gains more.'] };
    });
    T('b48-h4', ['three-channels'], '8.6', 3, function (r) {
      var n0 = r.p([10, 15, 20, 25, 40]), t = r.i(3, 8), G = n0 * Math.pow(2, t) - r.i(0, n0 * Math.pow(2, t - 1) - 1);
      var f = function (x) { return 'Week ' + N(x); };
      return { v: { N: n0, G: G }, q: 'A made-up channel starts with ' + n0 + ' viewers and doubles every week. In which week does it first have at least ' + N(G) + ' viewers?', ov: { card: 'Starts at ' + n0 + ', doubles' }, note: FIC,
        a: f(t), why: 'Week ' + (t - 1) + ': ' + N(n0 * Math.pow(2, t - 1)) + ' (not enough). Week ' + t + ': ' + N(n0 * Math.pow(2, t)) + ' (enough).',
        w: p3(t, [[t - 1, 'Week ' + (t - 1) + ' has only ' + N(n0 * Math.pow(2, t - 1)) + '.'], [t + 1, 'Week ' + t + ' already has ' + N(n0 * Math.pow(2, t)) + '. Stop at the first one.'], [Math.ceil(G / n0), 'That divides, but the viewers double each week. Count the doublings.'], [t + 2, 'Week ' + t + ' already works.']], f),
        h: 'Double ' + n0 + ' again and again until you reach ' + N(G) + '.', sol: (function () { var o = [], v = n0; for (var w = 0; w <= t; w++) { o.push('Week ' + w + ': ' + N(v) + '.'); v *= 2; } return o; })() };
    });
    T('b48-h5', ['three-channels'], '8.6', 3, function (r) {
      var a = r.p([50, 100, 200]), b = r.p([5, 10, 20]), c = r.p([2, 3]), ch = chan(r);
      return { v: { who: ch.exp, a: a, b: b, c: c, ch: ch }, q: 'Three made-up channels have these viewers after t weeks: Channel ' + ch.lin + ' has ' + a + 't, Channel ' + ch.quad + ' has ' + b + 't², and Channel ' + ch.exp + ' has ' + c + '^t. If the formulas kept going, which channel would eventually have the most viewers?', ov: { card: 'Weeks go on and on' }, note: 'Made-up formulas. Real audiences are limited, so real channels slow down.',
        a: 'Channel ' + ch.exp, why: 'The ' + c + '^t channel multiplies by ' + c + ' every week. Sooner or later that beats adding the same amount (' + ch.lin + ') or squaring the weeks (' + ch.quad + ').',
        w: [['Channel ' + ch.lin, 'It adds the same amount each week, which is slower than multiplying.'], ['Channel ' + ch.quad, 'Squaring the weeks grows fast, but repeated multiplying grows faster.'], ['They would stay equal', 'They start to differ right away.']],
        h: 'Which one multiplies by the same number every week?', sol: [ch.lin + ' is linear: it adds ' + a + ' each week.', ch.quad + ' is quadratic.', ch.exp + ' is exponential: it multiplies by ' + c + ' each week.', 'Exponential growth eventually passes the other two.'] };
    });

    /* ---------- skate ramp: model choice and finite differences ---------- */
    T('b48-s1', ['skate-ramp-points'], '8.6', 2, function (r) {
      var a = r.i(1, 3), b = r.i(0, 3), c = r.i(0, 3), h = [];
      for (var i = 0; i < 5; i++) h.push(a * i * i + b * i + c);
      return { v: { a: a, b: b, c: c }, q: 'A ramp section is measured at equal steps across. The heights are ' + h.join(', ') + ' feet. What is the constant second difference?', ov: { card: h.join(', ') + ' ft' }, note: FIC + ' The chalk dots are not exact positions.',
        a: String(2 * a), why: 'First differences: ' + [1, 2, 3, 4].map(function (i) { return h[i] - h[i - 1]; }).join(', ') + '. Second differences: ' + [2, 3, 4].map(function (i) { return (h[i] - h[i - 1]) - (h[i - 1] - h[i - 2]); }).join(', ') + '.',
        w: p3(2 * a, [[a, 'That is a. The second difference is 2a.'], [4 * a, 'Subtract the first differences, don’t double them again.'], [h[1] - h[0], 'That is the first first-difference. Subtract the first differences from each other.'], [a + b, 'Take the differences of the first differences.']], function (x) { return String(x); }),
        h: 'Subtract each height from the next. Then subtract those answers the same way.', sol: ['Heights: ' + h.join(', ') + '.', 'First differences: ' + [1, 2, 3, 4].map(function (i) { return h[i] - h[i - 1]; }).join(', ') + '.', 'Second differences: ' + [2, 3, 4].map(function (i) { return (h[i] - h[i - 1]) - (h[i - 1] - h[i - 2]); }).join(', ') + ' (constant, so quadratic).'] };
    });
    T('b48-s2', ['skate-ramp-points'], '8.6', 2, function (r) {
      var a = r.p([0.25, 0.5]), x = r.p([2, 4, 6]), y = a * x * x, q = x + r.p([2, 4]), yq = a * q * q;
      return { v: { a: a, x: x, y: y, q: q }, q: 'A ramp curve starts at the bottom (0, 0) and passes through (' + x + ', ' + N(y) + '). It fits y = ax². Find a, then predict the height at x = ' + q + '.', ov: { card: 'y = ax²' }, note: FIC,
        a: N(yq), why: N(y) + ' = a(' + x + ')², so a = ' + N(y) + ' ÷ ' + x * x + ' = ' + a + '. Then y = ' + a + '(' + q + ')² = ' + N(yq) + '.',
        w: p3(yq, [[a * q, 'Square the ' + q + ': y = a × ' + q * q + '.'], [y * q / x, 'The curve isn’t a straight line. Use y = ax².'], [y, 'That is the height at x = ' + x + ', not at x = ' + q + '.'], [y + (q - x), 'The curve is not a straight line.']], N),
        h: 'Put the point into y = ax² to find a.', sol: [N(y) + ' = a × ' + x + '² = ' + x * x + 'a.', 'a = ' + a + '.', 'y = ' + a + ' × ' + q * q + ' = ' + N(yq) + '.'] };
    });
    T('b48-s3', ['skate-ramp-points'], '8.6', 3, function (r) {
      var k = r.i(1, 3), kind = r.i(0, 2), vals = [], rules = ['y = ' + (k === 1 ? '' : k) + '(x + 1)', 'y = ' + (k === 1 ? '' : k) + '(x² + 1)', 'y = ' + (k === 1 ? '' : k + ' × ') + '2<sup>x</sup>'];
      for (var x = 0; x < 4; x++) vals.push(k * (kind === 0 ? x + 1 : kind === 1 ? x * x + 1 : Math.pow(2, x)));
      return { v: { k: k, kind: kind }, q: 'Sample heights at x = 0, 1, 2, 3 are ' + vals.join(', ') + '. Which rule fits all four?', ov: { card: vals.join(', ') }, note: FIC,
        a: rules[kind], why: 'Try each rule at x = 0, 1, 2, 3. Only ' + rules[kind].replace(/<\/?sup>/g, '') + ' gives ' + vals.join(', ') + '.',
        w: [[rules[(kind + 1) % 3], 'Check it at x = 2 and x = 3.'], [rules[(kind + 2) % 3], 'Check it at x = 2 and x = 3.'], ['None of these fit', 'One of them gives every number.']],
        h: 'Put x = 0, 1, 2, 3 into each rule.', sol: ['Heights: ' + vals.join(', ') + '.', rules.map(function (z, i) { return z.replace(/<\/?sup>/g, '') + ' gives ' + [0, 1, 2, 3].map(function (x) { return k * (i === 0 ? x + 1 : i === 1 ? x * x + 1 : Math.pow(2, x)); }).join(', '); }).join('; ') + '.', 'The match is ' + rules[kind].replace(/<\/?sup>/g, '') + '.'] };
    });
    T('b48-s4', ['skate-ramp-points'], '8.4', 2, function (r) {
      var a = r.p([0.25, 0.5, 1, 2]), rr = r.i(2, 6), H = a * rr * rr, two = function (x) { return 'x = −' + N(x) + ' or x = ' + N(x); };
      return { v: { a: a, H: H }, q: 'A ramp profile is y = ' + a + 'x² (in feet). At which x-values is the ramp ' + N(H) + ' feet high?', ov: { card: 'y = ' + a + 'x²' }, note: FIC,
        a: two(rr), why: N(H) + ' = ' + a + 'x², so x² = ' + N(rr * rr) + '. Both ' + rr + ' and −' + rr + ' work.',
        w: p3(two(rr), [['x = ' + rr + ' only', 'The ramp is symmetric: x = −' + rr + ' works too.'], [two(rr * rr), 'That is x². Take the square root.'], [two(H), 'Divide by ' + a + ', then take the square root.'], [two(rr / 2), 'Divide ' + N(H) + ' by ' + a + ', then take the square root.']], function (x) { return x; }),
        h: 'Divide by ' + a + ', then take the square root. Don’t forget the negative.', sol: [N(H) + ' = ' + a + 'x².', 'x² = ' + N(H) + ' ÷ ' + a + ' = ' + N(rr * rr) + '.', 'x = ' + rr + ' or x = −' + rr + '.'] };
    });
    T('b48-s5', ['skate-ramp-points'], '8.6', 3, function (r) {
      var a = r.p([0.25, 0.5]), xs = sh(r, [2, 4, 6]).slice(0, 2), off = r.p([0.5, 1]), bad = r.i(0, 1), ys = xs.map(function (x, i) { return a * x * x + (i === bad ? off : 0); });
      return { v: { a: a, xs: xs, ys: ys, bad: bad }, q: 'Measured points on a ramp are (0, 0), (' + xs[0] + ', ' + N(ys[0]) + '), and (' + xs[1] + ', ' + N(ys[1]) + '). The model is y = ' + a + 'x². At which x does the model not match the measurement?', ov: { card: 'y = ' + a + 'x²' }, note: FIC + ' The chalk dots are not exact positions.',
        a: 'x = ' + xs[bad], why: 'At x = ' + xs[0] + ' the model gives ' + N(a * xs[0] * xs[0]) + ' (measured ' + N(ys[0]) + '). At x = ' + xs[1] + ' it gives ' + N(a * xs[1] * xs[1]) + ' (measured ' + N(ys[1]) + ').',
        w: [['x = ' + xs[1 - bad], 'The model matches there. Compare ' + a + 'x² with the measured height.'], ['Both points', 'One of the two points matches the model exactly.'], ['Neither point', 'One of the two points is off.']],
        h: 'Work out ' + a + 'x² at each x. Compare with the measured heights.', sol: ['x = ' + xs[0] + ': ' + a + ' × ' + xs[0] * xs[0] + ' = ' + N(a * xs[0] * xs[0]) + '; measured ' + N(ys[0]) + '.', 'x = ' + xs[1] + ': ' + a + ' × ' + xs[1] * xs[1] + ' = ' + N(a * xs[1] * xs[1]) + '; measured ' + N(ys[1]) + '.', 'The mismatch is at x = ' + xs[bad] + '.'] };
    });
  })();

  /* ================= zip 49 (2026-12-16): fourteen overhead plans. The fixed-shape plan JPGs are kept in img/plans, but every picture on a problem is DRAWN IN CODE from that problem's own numbers (her rule: diagrams true to scale). Where a size is unknown (x), a sample size is drawn and the note says so. ================= */
  (function () {
    var NS = 'The plan shows a sample size, because x is unknown. Not to scale.', FIC = 'Made-up sizes for practice.';
    function plan(id, alt) { scene(id, 'plans/' + id + '.jpg', alt, {}); }
    plan('plan-photo-frame', 'An overhead plan of a photo with a frame of equal width on every side.');
    plan('plan-garden-path', 'An overhead plan of a square garden with an even path all the way around.');
    plan('plan-patio-extended', 'An overhead plan of a square patio with a strip added on the right and the bottom, plus a corner square.');
    plan('plan-lawn-to-rectangle', 'An overhead plan of a square lawn next to a rectangle made by adding a strip on one side and removing one from another.');
    plan('plan-garden-shed', 'An overhead plan of a square garden with a square shed in one corner.');
    plan('plan-dog-run', 'An overhead plan of a rectangular dog run with fence on three sides and the house wall on the fourth.');
    plan('plan-cardboard-window', 'An overhead plan of a sheet of cardboard with a rectangular window cut out.');
    plan('plan-rectangular-garden', 'An overhead plan of a rectangular garden.');
    plan('plan-triangle-garden', 'An overhead plan of a triangular garden with its height drawn from one corner to the base.');
    plan('plan-banner', 'An overhead plan of a wide, flat banner.');
    plan('plan-poster', 'A plan of a tall poster.');
    plan('plan-square-patio', 'An overhead plan of a square patio made of square tiles.');
    plan('plan-circle-track', 'An overhead plan of a round pond with a circular path around it.');
    plan('plan-fence-pen', 'An overhead plan of a rectangular pen made of equal fence sections.');

    /* ---------- the code drawer: every plan is drawn from the numbers in v.dr = { W, H, kind, a } ---------- */
    var INK = '#12306b', C1 = '#cfe3ff', C2 = '#ffd89a', C3 = '#b9e3a4', C4 = '#f3b6c8';
    function lbl(x, y, s, anc) { return '<text x="' + rnd(x, 1) + '" y="' + rnd(y, 1) + '" text-anchor="' + (anc || 'middle') + '" font-family="system-ui,sans-serif" font-weight="700" font-size="10.5" fill="#111a33">' + escH(String(s)) + '</text>'; }
    function mkDraw(W, H) {
      var k = Math.min(215 / W, 120 / H), ox = (300 - W * k) / 2, oy = (200 - H * k) / 2 + 4;
      var X = function (x) { return ox + x * k; }, Y = function (y) { return oy + y * k; };
      return { k: k, X: X, Y: Y,
        r: function (x, y, w, h, fill, dash) { return '<rect x="' + rnd(X(x), 1) + '" y="' + rnd(Y(y), 1) + '" width="' + rnd(w * k, 1) + '" height="' + rnd(h * k, 1) + '" fill="' + (fill || 'none') + '" stroke="' + INK + '" stroke-width="1.6"' + (dash ? ' stroke-dasharray="4 3"' : '') + '/>'; },
        l: function (x1, y1, x2, y2, dash) { return '<line x1="' + rnd(X(x1), 1) + '" y1="' + rnd(Y(y1), 1) + '" x2="' + rnd(X(x2), 1) + '" y2="' + rnd(Y(y2), 1) + '" stroke="' + INK + '" stroke-width="1.6"' + (dash ? ' stroke-dasharray="4 3"' : '') + '/>'; },
        c: function (cx, cy, r, fill) { return '<circle cx="' + rnd(X(cx), 1) + '" cy="' + rnd(Y(cy), 1) + '" r="' + rnd(r * k, 1) + '" fill="' + (fill || 'none') + '" stroke="' + INK + '" stroke-width="1.6"/>'; },
        p: function (pts, fill) { return '<polygon points="' + pts.map(function (q) { return rnd(X(q[0]), 1) + ',' + rnd(Y(q[1]), 1); }).join(' ') + '" fill="' + fill + '" stroke="' + INK + '" stroke-width="1.6"/>'; },
        t: function (x, y, s, dx, dy, anc) { return lbl(X(x) + (dx || 0), Y(y) + (dy || 0), s, anc); } };
    }
    var B = {
      frame: function (g, a) { var l = a[0], w = a[1], b = a[2], s = ''; s += g.r(0, 0, l + 2 * b, w + 2 * b, C2) + g.r(b, b, l, w, C1); s += g.t(b + l / 2, b + w / 2, a[3], 0, 4) + g.t(b + l / 2, 0, a[4], 0, -4) + g.t(0, b + w / 2, a[5], -4, 4, 'end') + g.t(b / 2, b + w / 2, a[6], 0, 14); return s; },
      square: function (g, a) { var s = a[0], b = a[1], o = ''; o += g.r(0, 0, s + 2 * b, s + 2 * b, C3) + g.r(b, b, s, s, '#fff'); return o + g.t(b + s / 2, b + s / 2, a[2], 0, 4) + g.t(s / 2 + b, 0, a[3], 0, -4) + g.t(b / 2, b + s / 2, a[4], -14, 4, 'end'); },
      patio: function (g, a) { var x = a[0], s = a[1], o = ''; o += g.r(0, 0, x, x, C1) + g.r(x, 0, s, x, C2) + g.r(0, x, x, s, C3) + g.r(x, x, s, s, C4); var big = s * g.k >= 22; return o + g.t(x / 2, x / 2, a[2], 0, 4) + (big ? g.t(x + s / 2, x / 2, a[3], 0, 4) + g.t(x / 2, x + s / 2, a[4], 0, 4) + g.t(x + s / 2, x + s / 2, a[5], 0, 4) : ''); },
      lawn: function (g, a) { var s = a[0], d = a[1], o = '', gap = s * 0.35; o += g.r(0, 0, s, s, C3) + g.r(0, s - d, s, d, '#fff', 1); o += g.r(s + gap, 0, s + d, s - d, C3) + g.r(s + gap + s, 0, d, s - d, C2); return o + g.t(s / 2, s / 2, a[2], 0, 4) + g.t(s + gap + (s + d) / 2, (s - d) / 2, a[3], 0, 4) + g.t(s / 2, -0.2, a[4], 0, -4); },
      shed: function (g, a) { var x = a[0], s = a[1], o = ''; o += g.r(0, 0, x, x, C3) + g.r(x - s, 0, s, s, '#d9d3c6'); return o + g.t(x / 2, x / 2 + s / 4, a[2], 0, 4) + g.t(x - s / 2, s / 2, a[3], 0, 4) + g.t(x / 2, x, a[4], 0, 13); },
      dog: function (g, a) { var L = a[0], w = a[1], o = ''; o += g.r(0, 0, L, w, C3) + g.l(0, 0, L, 0) ; o += '<line x1="' + rnd(g.X(-L * 0.08), 1) + '" y1="' + rnd(g.Y(0), 1) + '" x2="' + rnd(g.X(L * 1.08), 1) + '" y2="' + rnd(g.Y(0), 1) + '" stroke="#8a5a2a" stroke-width="5"/>'; return o + g.t(L / 2, 0, a[2], 0, -8) + g.t(L / 2, w / 2, a[3], 0, 4) + g.t(0, w / 2, a[4], -4, 4, 'end') + g.t(L, w / 2, a[4], 4, 4, 'start'); },
      window: function (g, a) { var L = a[0], W = a[1], hl = a[2], hw = a[3], o = ''; o += g.r(0, 0, L, W, '#d9c49a') + g.r((L - hl) / 2, (W - hw) / 2, hl, hw, '#fff'); return o + g.t(L / 2, 0, a[4], 0, -4) + g.t(0, W / 2, a[5], -4, 4, 'end') + g.t(L / 2, W / 2, a[6], 0, 4) + g.t(L / 2, (W - hw) / 2 + hw, a[7], 0, 12); },
      rect: function (g, a, d) { return g.r(0, 0, d.W, d.H, a[3] || C3) + g.t(d.W / 2, 0, a[0], 0, -4) + g.t(0, d.H / 2, a[1], -4, 4, 'end') + g.t(d.W / 2, d.H / 2, a[2], 0, 4); },
      tri: function (g, a) { var b = a[0], h = a[1], o = '', ax = b * 0.28; o += g.p([[0, h], [b, h], [ax, 0]], C3) + g.l(ax, 0, ax, h, 1); o += '<polyline points="' + rnd(g.X(ax), 1) + ',' + rnd(g.Y(h) - 8, 1) + ' ' + rnd(g.X(ax) + 8, 1) + ',' + rnd(g.Y(h) - 8, 1) + ' ' + rnd(g.X(ax) + 8, 1) + ',' + rnd(g.Y(h), 1) + '" fill="none" stroke="' + INK + '" stroke-width="1.2"/>'; return o + g.t(b / 2, h, a[2], 0, 13) + g.t(ax, h / 2, a[3], 5, 4, 'start') + g.t(b * 0.15, h / 2, a[4], -2, 0, 'end') + g.t((b + ax) / 2, h / 2, a[5], 6, 0, 'start'); },
      tiles: function (g, a) { var n = a[0], o = ''; for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) o += g.r(i, j, 1, 1, (i + j) % 2 ? C1 : '#e6f0ff'); return o + g.r(0, 0, n, n, 'none') + g.t(n / 2, 0, a[1], 0, -4); },
      ring: function (g, a) { var r = a[0], w = a[1], c = r + w, o = ''; o += g.c(c, c, c, C2); o += g.c(c, c, r, '#bfe3f5'); o += g.l(c, c, c + r, c) + '<circle cx="' + rnd(g.X(c), 1) + '" cy="' + rnd(g.Y(c), 1) + '" r="2.4" fill="' + INK + '"/>'; return o + g.t(c + r / 2, c, a[2], 0, -4) + g.t(c, c + c * 0.55, a[3], 0, 4); },
      pen: function (g, a) { var h = a[0], v = a[1], o = ''; o += g.r(0, 0, h, v, C3); for (var i = 1; i < h; i++) o += g.l(i, -0.08, i, 0.08) + g.l(i, v - 0.08, i, v + 0.08); for (var j = 1; j < v; j++) o += g.l(-0.08, j, 0.08, j) + g.l(h - 0.08, j, h + 0.08, j); for (var q = 0; q <= h; q++) o += '<circle cx="' + rnd(g.X(q), 1) + '" cy="' + rnd(g.Y(0), 1) + '" r="2.2" fill="' + INK + '"/><circle cx="' + rnd(g.X(q), 1) + '" cy="' + rnd(g.Y(v), 1) + '" r="2.2" fill="' + INK + '"/>'; for (var z = 1; z < v; z++) o += '<circle cx="' + rnd(g.X(0), 1) + '" cy="' + rnd(g.Y(z), 1) + '" r="2.2" fill="' + INK + '"/><circle cx="' + rnd(g.X(h), 1) + '" cy="' + rnd(g.Y(z), 1) + '" r="2.2" fill="' + INK + '"/>'; return o + g.t(h / 2, v / 2, a[2], 0, 4); }
    };
    G.planSVG = function (d) { var g = mkDraw(d.W, d.H); return B[d.kind](g, d.a, d); };
    function DR(W, H, kind, a) { return { W: W, H: H, kind: kind, a: a }; }

    /* ---------- helpers for the answers ---------- */
    function qf(a, b, c) { return term(a, 'x²', true) + term(b, 'x', !a) + term(c, '', !a && !b) || '0'; }
    function p3(ans, pool, f) { var seen = {}, out = []; seen[f(ans)] = 1; pool.forEach(function (p) { var k = f(p[0]); if (!seen[k]) { seen[k] = 1; out.push([k, p[1]]); } }); return out.slice(0, 3); }
    var ID = function (x) { return x; };
    function u(n, s) { return N(n) + ' ' + s; }
    function two(p) { return function (x) { return x; }; }
    function wq(ans, pool) { return p3(ans, pool, ID); }

    /* ===== P01 photo frame ===== */
    T('b49-f1', ['plan-photo-frame'], '7.2', 2, function (r) {
      var l = r.p([10, 12, 14, 16]), w = r.p([6, 8, 10]), A = qf(4, 2 * (l + w), l * w), xs = Math.min(l, w) / 4;
      return { v: { l: l, w: w, dr: DR(l + 2 * xs, w + 2 * xs, 'frame', [l, w, xs, 'photo', l + ' in', w + ' in', 'x']) }, q: 'A photo is ' + l + ' inches long and ' + w + ' inches wide. A frame of equal width x inches goes all the way around it. Write and expand the area of the photo and frame together.', ov: {}, note: NS,
        a: A + ' square inches', why: 'The length becomes ' + l + ' + 2x and the width ' + w + ' + 2x. (' + l + ' + 2x)(' + w + ' + 2x) = ' + A + '.',
        w: wq(A + ' square inches', [[qf(1, l + w, l * w) + ' square inches', 'The frame is on both sides, so each length grows by 2x, not x.'], [qf(4, l + w, l * w) + ' square inches', 'The middle term is 2x × (' + l + ' + ' + w + ') = ' + 2 * (l + w) + 'x.'], [qf(2, 2 * (l + w), l * w) + ' square inches', '2x × 2x = 4x², not 2x².'], [qf(4, 2 * (l + w), 0) + ' square inches', 'Multiply ' + l + ' × ' + w + ' too.']]),
        h: 'Both sides grow by 2x. Multiply (' + l + ' + 2x)(' + w + ' + 2x).', sol: ['New length: ' + l + ' + 2x. New width: ' + w + ' + 2x.', '(' + l + ' + 2x)(' + w + ' + 2x) = ' + l * w + ' + ' + 2 * l + 'x + ' + 2 * w + 'x + 4x².', '= ' + A + '.'] };
    });
    T('b49-f2', ['plan-photo-frame'], '7.2', 1, function (r) {
      var l = r.p([15, 20, 12, 18]), w = r.p([10, 8, 9]), b = r.p([1, 2, 3]), A = (l + 2 * b) * (w + 2 * b) - l * w;
      return { v: { l: l, w: w, b: b, dr: DR(l + 2 * b, w + 2 * b, 'frame', [l, w, b, 'photo', l + ' cm', w + ' cm', b + '']) }, q: 'A photo is ' + l + ' cm by ' + w + ' cm. A frame ' + b + ' cm wide goes all the way around it. What is the area of the frame alone?', ov: {}, note: FIC,
        a: u(A, 'cm²'), why: 'The outside is ' + (l + 2 * b) + ' by ' + (w + 2 * b) + ' = ' + N((l + 2 * b) * (w + 2 * b)) + ' cm². Subtract the photo, ' + l * w + ' cm²: ' + N(A) + '.',
        w: wq(u(A, 'cm²'), [[u((l + b) * (w + b) - l * w, 'cm²'), 'The frame adds ' + b + ' cm on both sides, so each side grows by ' + 2 * b + '.'], [u(2 * b * (l + w), 'cm²'), 'Add the four corner squares, ' + b + '² each.'], [u((l + 2 * b) * (w + 2 * b), 'cm²'), 'That includes the photo. Subtract it.'], [u(b * (l + w) * 4, 'cm²'), 'Find outside area minus photo area instead.']]),
        h: 'Outside area minus the photo.', sol: ['Outside: (' + l + ' + ' + 2 * b + ') × (' + w + ' + ' + 2 * b + ') = ' + N((l + 2 * b) * (w + 2 * b)) + '.', 'Photo: ' + l + ' × ' + w + ' = ' + l * w + '.', N((l + 2 * b) * (w + 2 * b)) + ' − ' + l * w + ' = ' + N(A) + ' cm².'] };
    });
    T('b49-f3', ['plan-photo-frame'], '7.6', 3, function (r) {
      var x = r.i(1, 3), l = r.p([10, 12, 14]), w = r.p([6, 8]), A = (l + 2 * x) * (w + 2 * x), xs = Math.min(l, w) / 5;
      return { v: { l: l, w: w, A: A, dr: DR(l + 2 * xs, w + 2 * xs, 'frame', [l, w, xs, 'photo', l + ' in', w + ' in', 'x']) }, q: 'A photo is ' + l + ' inches by ' + w + ' inches. It sits in a frame of equal width x on every side. The photo and frame together cover ' + A + ' square inches. Find x.', ov: {}, note: NS,
        a: u(x, x === 1 ? 'inch' : 'inches'), why: '(' + l + ' + 2x)(' + w + ' + 2x) = ' + A + ' gives 4x² + ' + 2 * (l + w) + 'x − ' + (A - l * w) + ' = 0, which factors to give x = ' + x + '. Width can’t be negative.',
        w: wq(u(x, x === 1 ? 'inch' : 'inches'), [[u(2 * x, 'inches'), 'That is how much the length grows, 2x. Find x.'], [u(x + 1, 'inches'), 'Check: (' + l + ' + ' + 2 * (x + 1) + ')(' + w + ' + ' + 2 * (x + 1) + ') is not ' + A + '.'], [u(rnd((A - l * w) / (2 * (l + w)), 2), 'inches'), 'Don’t ignore the x² term.'], [u(Math.max(1, x - 1) === x ? x + 2 : x - 1, 'inches'), 'Check by putting x back in: it doesn’t give ' + A + '.']]),
        h: 'Write (' + l + ' + 2x)(' + w + ' + 2x) = ' + A + ' and move everything to one side.', sol: ['(' + l + ' + 2x)(' + w + ' + 2x) = ' + A + '.', '4x² + ' + 2 * (l + w) + 'x + ' + l * w + ' = ' + A + '.', '4x² + ' + 2 * (l + w) + 'x − ' + (A - l * w) + ' = 0.', 'Solve: x = ' + x + ' (the other root is negative).'] };
    });
    /* ===== P02 garden path ===== */
    T('b49-g1', ['plan-garden-path'], '7.3', 1, function (r) {
      var b = r.p([1, 2, 3, 4]), xs = 3.5 * b, A = qf(1, 4 * b, 4 * b * b);
      return { v: { b: b, dr: DR(xs + 2 * b, xs + 2 * b, 'square', [xs, b, 'garden', 'x + 2b', b + '']) }, q: 'A square garden has sides of x feet. A path ' + b + ' feet wide goes around all four sides. Write and expand the area of the garden and path together.', ov: {}, note: NS,
        a: A + ' ft²', why: 'The outside side is x + ' + 2 * b + '. (x + ' + 2 * b + ')² = x² + ' + 4 * b + 'x + ' + 4 * b * b + '.',
        w: wq(A + ' ft²', [[qf(1, 2 * b, b * b) + ' ft²', 'The path is on both sides, so add 2 × ' + b + ' = ' + 2 * b + ', not ' + b + '.'], [qf(1, 0, 4 * b * b) + ' ft²', 'Don’t skip the middle term: (a + b)² = a² + 2ab + b².'], [qf(1, 2 * b, 4 * b * b) + ' ft²', 'The middle term is 2 × x × ' + 2 * b + ' = ' + 4 * b + 'x.'], [qf(1, 4 * b, 2 * b * b) + ' ft²', 'The last term is (' + 2 * b + ')² = ' + 4 * b * b + '.']]),
        h: 'The new side is x + 2b. Square it.', sol: ['Side: x + ' + b + ' + ' + b + ' = x + ' + 2 * b + '.', '(x + ' + 2 * b + ')² = x² + 2(' + 2 * b + ')x + ' + 4 * b * b + '.', '= ' + A + '.'] };
    });
    T('b49-g2', ['plan-garden-path'], '7.3', 2, function (r) {
      var s = r.p([8, 10, 12, 20]), b = r.p([1, 1.5, 2]), A = (s + 2 * b) * (s + 2 * b) - s * s;
      return { v: { s: s, b: b, dr: DR(s + 2 * b, s + 2 * b, 'square', [s, b, 'garden', (s + 2 * b) + ' m', b + '']) }, q: 'A square garden is ' + s + ' m on each side. An even path ' + b + ' m wide goes around it. What is the area of the path alone?', ov: {}, note: FIC,
        a: u(A, 'm²'), why: 'The outside is ' + N(s + 2 * b) + ' m on each side: ' + N((s + 2 * b) * (s + 2 * b)) + ' m². Subtract the garden, ' + s * s + ' m²: ' + N(A) + '.',
        w: wq(u(A, 'm²'), [[u((s + b) * (s + b) - s * s, 'm²'), 'The path is on both sides, so each side grows by ' + 2 * b + '.'], [u(4 * b * s, 'm²'), 'That leaves out the four corners, ' + b + ' × ' + b + ' each.'], [u((s + 2 * b) * (s + 2 * b), 'm²'), 'That includes the garden. Subtract it.'], [u(4 * b * b, 'm²'), 'That is only the four corners.']]),
        h: 'Outside square area minus garden area.', sol: ['Outside side: ' + s + ' + ' + 2 * b + ' = ' + N(s + 2 * b) + '.', 'Outside area: ' + N((s + 2 * b) * (s + 2 * b)) + '.', N((s + 2 * b) * (s + 2 * b)) + ' − ' + s * s + ' = ' + N(A) + ' m².'] };
    });
    T('b49-g3', ['plan-garden-path'], '7.6', 2, function (r) {
      var s = r.p([6, 8, 10, 12, 14]), b = r.p([1, 2, 3]), A = (s + 2 * b) * (s + 2 * b), xs = 3 * b;
      return { v: { A: A, b: b, dr: DR(xs + 2 * b, xs + 2 * b, 'square', [xs, b, 'garden', '', b + '']) }, q: 'A square garden and its path together cover ' + A + ' ft². The path is ' + b + ' ft wide all the way around. How long is each side of the garden?', ov: {}, note: NS,
        a: u(s, 'ft'), why: 'The outside side is √' + A + ' = ' + (s + 2 * b) + '. Take off the path on both sides, 2 × ' + b + ' = ' + 2 * b + ': ' + s + '.',
        w: wq(u(s, 'ft'), [[u(s + 2 * b, 'ft'), 'That is the outside side, with the path.'], [u(s + b, 'ft'), 'The path is on both sides: subtract ' + 2 * b + '.'], [u(A - 2 * b, 'ft'), 'Take the square root first.'], [u((s + 2 * b) - 4 * b, 'ft'), 'Subtract the path from both sides once: 2 × ' + b + '.']]),
        h: 'Find the outside side with a square root. Then subtract the path from both sides.', sol: ['Outside side = √' + A + ' = ' + (s + 2 * b) + ' ft.', 'The path takes ' + b + ' ft on each side: ' + 2 * b + ' ft.', s + 2 * b + ' − ' + 2 * b + ' = ' + s + ' ft.'] };
    });
    /* ===== P03 patio extended ===== */
    T('b49-p1', ['plan-patio-extended'], '7.3', 2, function (r) {
      var a = r.i(2, 8), xs = 2.5 * a, ans = 'x², ' + a + 'x, ' + a + 'x, ' + a * a + '; total ' + qf(1, 2 * a, a * a);
      return { v: { a: a, dr: DR(xs + a, xs + a, 'patio', [xs, a, 'x by x', a + ' by x', 'x by ' + a, a + ' by ' + a]) }, q: 'A square patio is x feet on each side. A strip ' + a + ' feet wide is added on the right, another below it, and a ' + a + '-by-' + a + ' square fills the corner. Give the area of each of the four pieces, then the total.', ov: {}, note: NS,
        a: ans + ' ft²', why: 'The old patio is x². Each strip is ' + a + ' × x. The corner is ' + a + ' × ' + a + ' = ' + a * a + '. Together: ' + qf(1, 2 * a, a * a) + '.',
        w: wq(ans + ' ft²', [['x², ' + a + 'x, ' + a + 'x, ' + 2 * a + '; total ' + qf(1, 2 * a, 2 * a) + ' ft²', 'The corner is ' + a + ' × ' + a + ' = ' + a * a + ', not ' + 2 * a + '.'], ['x², ' + a + 'x, ' + a + 'x, ' + a * a + '; total ' + qf(1, a, a * a) + ' ft²', 'There are two strips: ' + a + 'x + ' + a + 'x = ' + 2 * a + 'x.'], ['x², ' + a + 'x, ' + a + 'x, ' + a + '; total ' + qf(1, 2 * a, a) + ' ft²', 'The corner is ' + a + ' squared.'], ['x², ' + a + 'x, ' + a + 'x, ' + a * a + '; total ' + qf(1, 2 * a, 0) + ' ft²', 'Add the corner, ' + a * a + ', to the total.']]),
        h: 'Strips: ' + a + ' by x. Corner: ' + a + ' by ' + a + '.', sol: ['Old patio: x · x = x².', 'Two strips: ' + a + 'x and ' + a + 'x.', 'Corner: ' + a + ' · ' + a + ' = ' + a * a + '.', 'Total: ' + qf(1, 2 * a, a * a) + '.'] };
    });
    T('b49-p2', ['plan-patio-extended'], '7.3', 2, function (r) {
      var s = r.p([10, 12, 15, 20]), a = r.p([3, 4, 5]), A = (s + a) * (s + a) - s * s;
      return { v: { s: s, a: a, dr: DR(s + a, s + a, 'patio', [s, a, s + ' ft', '', '', a + ' ft']) }, q: 'A square patio is ' + s + ' feet on each side. It is made ' + a + ' feet longer and ' + a + ' feet wider. How many square feet of new surface are added?', ov: {}, note: FIC,
        a: u(A, 'ft²'), why: 'The new patio is ' + (s + a) + ' by ' + (s + a) + ' = ' + (s + a) * (s + a) + ' ft². Subtract the old ' + s * s + ' ft²: ' + A + '.',
        w: wq(u(A, 'ft²'), [[u(2 * s * a, 'ft²'), 'Add the corner, ' + a + ' × ' + a + ', once.'], [u((s + a) * (s + a), 'ft²'), 'That includes the old patio. Subtract it.'], [u(s * a + a * a, 'ft²'), 'There are two strips, one on each side.'], [u(2 * s * a + 2 * a * a, 'ft²'), 'Count the corner only once.']]),
        h: 'New area minus old area.', sol: ['New side: ' + s + ' + ' + a + ' = ' + (s + a) + '.', 'New area: ' + (s + a) * (s + a) + '.', (s + a) * (s + a) + ' − ' + s * s + ' = ' + A + ' ft².'] };
    });
    T('b49-p3', ['plan-patio-extended'], '7.7', 2, function (r) {
      var a = r.i(3, 9), xs = 2.2 * a, f = function (n) { return '(x + ' + n + ')²; strip ' + n + ' ft wide'; };
      return { v: { a: a, dr: DR(xs + a, xs + a, 'patio', [xs, a, 'x²', a + 'x', a + 'x', a * a + '']) }, q: 'The plan for the new patio shows an area of ' + qf(1, 2 * a, a * a) + ' square feet. Factor the area, and say how wide the added strips are.', ov: {}, note: NS,
        a: f(a), why: 'x² + ' + 2 * a + 'x + ' + a * a + ' is a perfect square: (x + ' + a + ')². The new side is x + ' + a + ', so each strip is ' + a + ' ft wide.',
        w: wq(f(a), [[f(2 * a), 'The middle term is 2 × ' + a + ' × x. The number in the factor is half of ' + 2 * a + '.'], ['(x + ' + a + ')(x − ' + a + '); strip ' + a + ' ft wide', 'That gives x² − ' + a * a + '. The last term here is +' + a * a + '.'], [f(a * a), 'The number is the square root of ' + a * a + '.']].concat([['(x + ' + (a + 1) + ')(x + ' + (a - 1) + '); strip ' + a + ' ft wide', 'Multiply it out to check: the middle term is ' + 2 * a + ' but the last term is ' + (a * a - 1) + '.']])),
        h: 'Which number squared gives ' + a * a + ' and doubled gives ' + 2 * a + '?', sol: ['The last term ' + a * a + ' = ' + a + '².', 'The middle term ' + 2 * a + 'x = 2 × ' + a + ' × x.', 'So it is (x + ' + a + ')².', 'Each strip is ' + a + ' feet wide.'] };
    });
    /* ===== P04 lawn to rectangle ===== */
    T('b49-l1', ['plan-lawn-to-rectangle'], '7.3', 2, function (r) {
      var a = r.i(2, 6), xs = 3.2 * a;
      return { v: { a: a, dr: DR(2 * xs + a + xs * 0.35, xs, 'lawn', [xs, a, 'x by x', 'new', 'x'] ) }, q: 'A square lawn is x meters on each side. Its width is increased by ' + a + ' m and its length is decreased by ' + a + ' m. Write and simplify the new area.', ov: {}, note: NS,
        a: qf(1, 0, -a * a) + ' m²', why: '(x + ' + a + ')(x − ' + a + ') = x² − ' + a + 'x + ' + a + 'x − ' + a * a + ' = x² − ' + a * a + '.',
        w: wq(qf(1, 0, -a * a) + ' m²', [[qf(1, 0, a * a) + ' m²', 'The ' + a + 'x and −' + a + 'x cancel, and ' + a + ' × −' + a + ' = −' + a * a + '.'], [qf(1, -2 * a, a * a) + ' m²', 'That is (x − ' + a + ')². One side grows and the other shrinks.'], [qf(1, -a, 0) + ' m²', 'Multiply all four pairs, then combine.'], [qf(1, 0, -2 * a) + ' m²', 'The last term is ' + a + ' × ' + a + ' = ' + a * a + '.']]),
        h: 'Multiply (x + ' + a + ')(x − ' + a + ').', sol: ['New width x + ' + a + ', new length x − ' + a + '.', '(x + ' + a + ')(x − ' + a + ') = x² − ' + a + 'x + ' + a + 'x − ' + a * a + '.', '= x² − ' + a * a + '.'] };
    });
    T('b49-l2', ['plan-lawn-to-rectangle'], '7.3', 2, function (r) {
      var s = r.p([15, 20, 12, 25]), a = r.p([3, 4, 5]), n = s * s - a * a, f = function (x, d) { return 'New area ' + N(x) + ' ft²; ' + d; };
      return { v: { s: s, a: a, dr: DR(2 * s + a + s * 0.35, s, 'lawn', [s, a, s + ' ft', (s + a) + ' by ' + (s - a), s + ' ft']) }, q: 'A square lawn is ' + s + ' feet on each side. Its width is made ' + a + ' feet more and its height ' + a + ' feet less. What is the new area, and how did the area change?', ov: {}, note: FIC,
        a: f(n, 'it went down by ' + a * a + ' ft²'), why: 'New area: ' + (s + a) + ' × ' + (s - a) + ' = ' + N(n) + '. Old area: ' + s * s + '. Change: ' + N(n) + ' − ' + s * s + ' = −' + a * a + '.',
        w: wq(f(n, 'it went down by ' + a * a + ' ft²'), [[f(s * s, 'it stayed the same'), 'Adding and taking away the same amount does not leave the area alone.'], [f((s - a) * (s - a), 'it went down by ' + (s * s - (s - a) * (s - a)) + ' ft²'), 'Only the height gets shorter. The width grows.'], [f(s * s + a * a, 'it went up by ' + a * a + ' ft²'), '(s + a)(s − a) = s² − a².'], [f(n, 'it went down by ' + 2 * a + ' ft²'), 'The change is a², not 2a.']]),
        h: 'New area = (' + s + ' + ' + a + ')(' + s + ' − ' + a + ').', sol: ['New area: ' + (s + a) + ' × ' + (s - a) + ' = ' + N(n) + ' ft².', 'Old area: ' + s + ' × ' + s + ' = ' + s * s + ' ft².', 'Change: ' + N(n) + ' − ' + s * s + ' = −' + a * a + ' ft².'] };
    });
    T('b49-l3', ['plan-lawn-to-rectangle'], '7.1', 2, function (r) {
      var s = r.p([20, 24, 30, 16]), a = r.p([3, 4, 5, 6]), f = function (t) { return t; };
      return { v: { s: s, a: a, dr: DR(2 * s + a + s * 0.35, s, 'lawn', [s, a, s + ' ft', (s + a) + ' by ' + (s - a), s + ' ft']) }, q: 'A square lawn is ' + s + ' feet on each side. It becomes a rectangle with sides ' + (s + a) + ' feet and ' + (s - a) + ' feet. Compare the two perimeters.', ov: {}, note: FIC,
        a: 'Both are ' + 4 * s + ' ft, so the perimeter does not change', why: 'Square: 4 × ' + s + ' = ' + 4 * s + '. Rectangle: 2(' + (s + a) + ' + ' + (s - a) + ') = 2 × ' + 2 * s + ' = ' + 4 * s + '.',
        w: wq('Both are ' + 4 * s + ' ft, so the perimeter does not change', [['The square is ' + 4 * s + ' ft and the rectangle is ' + (4 * s - 2 * a) + ' ft', 'Add all four sides of the rectangle: the ' + a + ' ft you add equals the ' + a + ' ft you take away.'], ['The square is ' + 4 * s + ' ft and the rectangle is ' + (4 * s + 2 * a) + ' ft', 'Add all four sides of the rectangle: ' + (s + a) + ' + ' + (s - a) + ' + ' + (s + a) + ' + ' + (s - a) + '.'], ['Both are ' + s * s + ' ft', 'That is the area of the square. Perimeter adds the sides.'], ['The rectangle is ' + 4 * s + ' ft and the square is ' + (4 * s - 2 * a) + ' ft', 'The square has four sides of ' + s + ': ' + 4 * s + '.']]),
        h: 'Add up all four sides of each shape.', sol: ['Square: 4 × ' + s + ' = ' + 4 * s + '.', 'Rectangle: ' + (s + a) + ' + ' + (s - a) + ' + ' + (s + a) + ' + ' + (s - a) + ' = ' + 4 * s + '.', 'The perimeters are equal, but the areas are not.'] };
    });
    /* ===== P05 garden with a corner shed ===== */
    T('b49-s1', ['plan-garden-shed'], '7.7', 2, function (r) {
      var s = r.i(2, 8), xs = 3.2 * s, f = function (n) { return '(x − ' + n + ')(x + ' + n + ') ft²'; };
      return { v: { s: s, dr: DR(xs, xs, 'shed', [xs, s, 'garden', s + '', 'x']) }, q: 'A square garden is x feet on each side. A square shed ' + s + ' feet on each side sits in one corner. Factor the area of the garden that is left to plant.', ov: {}, note: NS,
        a: f(s), why: 'Garden minus shed: x² − ' + s * s + '. That is a difference of squares: (x − ' + s + ')(x + ' + s + ').',
        w: wq(f(s), [['(x − ' + s + ')² ft²', 'A difference of squares has one plus and one minus.'], ['(x + ' + s + ')² ft²', 'The signs must be different: x² − ' + s * s + '.'], ['x(x − ' + s + ') ft²', 'The shed takes ' + s + '² = ' + s * s + ', not ' + s + 'x.'], [f(s * s), 'Use the square root of ' + s * s + ', which is ' + s + '.']]),
        h: 'x² − ' + s * s + ' is a difference of squares.', sol: ['Garden: x². Shed: ' + s + '² = ' + s * s + '.', 'Left: x² − ' + s * s + '.', '(x − ' + s + ')(x + ' + s + ').'] };
    });
    T('b49-s2', ['plan-garden-shed'], '7.7', 3, function (r) {
      var s = r.i(2, 6), x = s + r.i(4, 10), A = x * x - s * s, xs = 3 * s;
      return { v: { A: A, s: s, dr: DR(xs, xs, 'shed', [xs, s, 'garden', s + ' ft', 'x']) }, q: 'A square garden has a square shed, ' + s + ' feet on each side, in one corner. The ground left to plant is ' + A + ' ft². How long is each side of the whole garden?', ov: {}, note: NS,
        a: u(x, 'ft'), why: 'x² − ' + s * s + ' = ' + A + ', so x² = ' + (A + s * s) + ' and x = ' + x + '.',
        w: wq(u(x, 'ft'), [[u(Math.round(Math.sqrt(A) * 100) / 100, 'ft'), 'Add the shed back first: ' + A + ' + ' + s * s + '.'], [u(x + s, 'ft'), 'Take the square root of ' + (A + s * s) + ': it is ' + x + '.'], [u(A + s * s, 'ft'), 'That is x². Take the square root.'], [u(Math.round(Math.sqrt(A - s * s > 0 ? A - s * s : 1) * 100) / 100, 'ft'), 'The shed’s area is taken out, so add it back, don’t subtract it again.']]),
        h: 'Add the shed’s area to ' + A + '. Then take the square root.', sol: ['x² − ' + s + '² = ' + A + '.', 'x² = ' + A + ' + ' + s * s + ' = ' + (A + s * s) + '.', 'x = ' + x + ' feet.'] };
    });
    T('b49-s3', ['plan-garden-shed'], '6.3', 2, function (r) {
      var s = r.i(2, 4), x = r.i(8, 14), c = r.p([2, 3, 4, 5]), cost = (x * x - s * s) * c, yes = r.i(0, 1), B = yes ? cost + r.p([12, 20, 40]) : cost - r.p([12, 20, 40]);
      var f = function (y, v) { return (y ? 'Yes: $' : 'No: $') + N(v) + (y ? ' is within $' : ' is more than $') + B; }, off = function (v) { return v <= B; };
      return { v: { x: x, s: s, c: c, B: B, dr: DR(x, x, 'shed', [x, s, 'garden', s + ' m', x + ' m']) }, q: 'A square garden is ' + x + ' m on each side. A square shed, ' + s + ' m on each side, sits in one corner. Landscaping the rest of the ground costs $' + c + ' per square meter. Is the cost within a budget of $' + B + '?', ov: {}, note: FIC,
        a: f(yes, cost), why: 'Ground to landscape: ' + x * x + ' − ' + s * s + ' = ' + (x * x - s * s) + ' m². Cost: ' + (x * x - s * s) + ' × $' + c + ' = $' + N(cost) + '.',
        w: [[f(!yes, cost), 'Compare $' + N(cost) + ' with $' + B + ' again.'], [f(off(x * x * c), x * x * c), 'Take out the shed’s area before you multiply.'], [f(off((x - s) * (x - s) * c), (x - s) * (x - s) * c), 'The shed’s area is ' + s + '² = ' + s * s + ', not a strip.']],
        h: 'Planting area × cost per square meter, then compare.', sol: ['Area to landscape: ' + x + '² − ' + s + '² = ' + (x * x - s * s) + ' m².', 'Cost: ' + (x * x - s * s) + ' × $' + c + ' = $' + N(cost) + '.', '$' + N(cost) + (yes ? ' ≤ $' : ' > $') + B + '.'] };
    });
    /* ===== P06 dog run ===== */
    T('b49-d1', ['plan-dog-run'], '6.5', 1, function (r) {
      var w = r.i(5, 10), L = r.i(12, 24), F = 2 * w + L;
      return { v: { F: F, w: w, dr: DR(2.2 * w, w, 'dog', [2.2 * w, w, 'house wall', 'dog run', w + ' ft']) }, q: 'A rectangular dog run uses the house as one long side. The two short sides are ' + w + ' feet each. There are ' + F + ' feet of fence in all. How long is the long fenced side?', ov: {}, note: NS,
        a: u(L, 'ft'), why: 'The fence covers two short sides and one long side: 2(' + w + ') + L = ' + F + ', so L = ' + F + ' − ' + 2 * w + ' = ' + L + '.',
        w: wq(u(L, 'ft'), [[u(F - w, 'ft'), 'There are two short sides, so subtract 2 × ' + w + '.'], [u((F - 2 * w) / 2, 'ft'), 'The long side is only one side. Don’t divide.'], [u(F - 4 * w, 'ft'), 'The house side needs no fence, so there are only two short sides.'], [u(F / 2 - w, 'ft'), 'The house takes the place of the fourth side, so there is no second long side.']]),
        h: 'Fence = short + short + long.', sol: ['Short sides: 2 × ' + w + ' = ' + 2 * w + '.', 'Long side: ' + F + ' − ' + 2 * w + ' = ' + L + ' feet.'] };
    });
    T('b49-d2', ['plan-dog-run'], '8.1', 2, function (r) {
      var F = r.p([24, 32, 40, 48, 60]), f = function (a, b, d) { return 'A = ' + qf(a, b, 0) + ', 0 < x < ' + d; };
      return { v: { F: F, dr: DR(F / 3, F / 6, 'dog', [F / 3, F / 6, 'house wall', 'dog run', 'x']) }, q: 'A dog run uses the house as one side and ' + F + ' feet of fence on the other three sides. Each side next to the house is x feet. Write the run’s area in terms of x, and say what values x can have.', ov: {}, note: NS,
        a: f(-2, F, F / 2), why: 'The long side is ' + F + ' − 2x. Area = x(' + F + ' − 2x) = −2x² + ' + F + 'x. The long side must be positive, so x < ' + F / 2 + '.',
        w: wq(f(-2, F, F / 2), [[f(-1, F, F), 'The long side is ' + F + ' − 2x because there are two short sides.'], [f(-2, 2 * F, F / 2), 'Multiply x by each part: x × ' + F + ' = ' + F + 'x.'], [f(-2, F, F), 'The long side ' + F + ' − 2x must be positive, so x < ' + F / 2 + '.'], [f(2, -F, F / 2), 'The area opens downward: the x² term is negative.']]),
        h: 'Long side = fence left after two short sides.', sol: ['Short sides: x and x. Long side: ' + F + ' − 2x.', 'Area = x(' + F + ' − 2x) = −2x² + ' + F + 'x.', 'The long side must be positive: ' + F + ' − 2x > 0, so x < ' + F / 2 + '.'] };
    });
    T('b49-d3', ['plan-dog-run'], '8.1', 3, function (r) {
      var F = r.p([32, 40, 48, 56, 64]), x = F / 4, f = function (a, b) { return N(a) + ' ft by ' + N(b) + ' ft; ' + N(rnd(a * b, 2)) + ' ft²'; };
      return { v: { F: F, dr: DR(F / 3, F / 6, 'dog', [F / 3, F / 6, 'house wall', 'dog run', 'x']) }, q: 'A dog run uses the house as one side and exactly ' + F + ' feet of fence on the other three sides. What dimensions give the greatest area, and what is that area?', ov: {}, note: NS,
        a: f(x, 2 * x), why: 'A = x(' + F + ' − 2x) is greatest at x = ' + F + ' ÷ 4 = ' + x + '. The long side is ' + F + ' − ' + 2 * x + ' = ' + 2 * x + '. Area ' + x * 2 * x + '.',
        w: wq(f(x, 2 * x), [[f(rnd(F / 3, 2), rnd(F / 3, 2)), 'A square isn’t best here. The long side runs along the house and needs only one length of fence.'], [f(x, x), 'The long side is ' + F + ' − 2(' + x + ') = ' + 2 * x + ', not ' + x + '.'], [f(2 * x, 2 * x), 'Use x = ' + F + ' ÷ 4 for the short side.'], [f(F / 6, F / 3 * 1), 'The best short side is the vertex, x = ' + F + ' ÷ 4.']]),
        h: 'The top of the parabola A = −2x² + ' + F + 'x is at x = ' + F + ' ÷ 4.', sol: ['A = x(' + F + ' − 2x) = −2x² + ' + F + 'x.', 'Vertex: x = ' + F + ' ÷ (2 × 2) = ' + x + '.', 'Long side: ' + F + ' − 2(' + x + ') = ' + 2 * x + '.', 'Area: ' + x + ' × ' + 2 * x + ' = ' + x * 2 * x + ' ft².'] };
    });
    /* ===== P07 cardboard window ===== */
    T('b49-w1', ['plan-cardboard-window'], '7.3', 3, function (r) {
      var a = r.i(3, 8), b = r.i(2, 6), c = r.i(1, 4), A = qf(0, a + b + c, a * b), xs = 3 * Math.max(a, b);
      return { v: { a: a, b: b, c: c, dr: DR(xs + a, xs + b, 'window', [xs + a, xs + b, xs, xs - c, 'x + ' + a, 'x + ' + b, 'window', 'x by x − ' + c]) }, q: 'A piece of cardboard is (x + ' + a + ') inches by (x + ' + b + ') inches. A window x inches by (x − ' + c + ') inches is cut out. Expand an expression for the area of cardboard left.', ov: {}, note: NS,
        a: A + ' in²', why: '(x + ' + a + ')(x + ' + b + ') = ' + qf(1, a + b, a * b) + '. The window is x(x − ' + c + ') = x² − ' + c + 'x. Subtract: ' + A + '.',
        w: wq(A + ' in²', [[qf(0, a + b - c, a * b) + ' in²', 'Subtracting −' + c + 'x adds ' + c + 'x.'], [qf(1, a + b + c, a * b) + ' in²', 'The x² terms cancel when you subtract the window.'], [qf(0, a + b + c, 0) + ' in²', 'Don’t drop the constant ' + a * b + '.'], [qf(0, a + b, a * b) + ' in²', 'Subtract the whole window, x² − ' + c + 'x.']]),
        h: 'Big rectangle minus the window. Subtract every term of the window.', sol: ['Cardboard: (x + ' + a + ')(x + ' + b + ') = ' + qf(1, a + b, a * b) + '.', 'Window: x(x − ' + c + ') = x² − ' + c + 'x.', 'Left: ' + qf(1, a + b, a * b) + ' − (x² − ' + c + 'x) = ' + A + '.'] };
    });
    T('b49-w2', ['plan-cardboard-window'], '1.1', 1, function (r) {
      var l = r.p([30, 36, 40]), w = r.p([24, 20, 28]), hl = r.p([14, 16, 20]), hw = r.p([8, 10, 12]), A = l * w - hl * hw;
      return { v: { l: l, w: w, hl: hl, hw: hw, dr: DR(l, w, 'window', [l, w, hl, hw, l + ' cm', w + ' cm', 'hole', hl + ' by ' + hw]) }, q: 'A sheet of cardboard is ' + l + ' cm by ' + w + ' cm. A rectangular hole ' + hl + ' cm by ' + hw + ' cm is cut out of it. How much cardboard is left?', ov: {}, note: FIC,
        a: u(A, 'cm²'), why: 'Sheet: ' + l + ' × ' + w + ' = ' + l * w + '. Hole: ' + hl + ' × ' + hw + ' = ' + hl * hw + '. Left: ' + l * w + ' − ' + hl * hw + ' = ' + N(A) + '.',
        w: wq(u(A, 'cm²'), [[u((l - hl) * (w - hw), 'cm²'), 'Subtract the hole’s area from the sheet’s area. The edges aren’t simply cut by the hole’s sides.'], [u(l * w + hl * hw, 'cm²'), 'The hole takes cardboard away. Subtract.'], [u(hl * hw, 'cm²'), 'That is the hole. Subtract it from the whole sheet.'], [u(l * w, 'cm²'), 'That is the whole sheet, before the hole.']]),
        h: 'Whole sheet minus the hole.', sol: ['Sheet: ' + l + ' × ' + w + ' = ' + l * w + ' cm².', 'Hole: ' + hl + ' × ' + hw + ' = ' + hl * hw + ' cm².', l * w + ' − ' + hl * hw + ' = ' + N(A) + ' cm².'] };
    });
    T('b49-w3', ['plan-cardboard-window'], '7.3', 3, function (r) {
      var b = r.p([1, 2, 3]), d = r.p([2, 4, 6]), A = qf(0, 4 * b, 2 * b * d + 4 * b * b), xs = 3 * Math.max(b, 2);
      return { v: { b: b, d: d, dr: DR(xs + 2 * b + d, xs + 2 * b, 'window', [xs + d + 2 * b, xs + 2 * b, xs + d, xs, '', '', 'cut out', 'x by x + ' + d]) }, q: 'A rectangle x cm wide and (x + ' + d + ') cm long is cut out of a bigger sheet, leaving a border ' + b + ' cm wide on every side. Write the area of the border in terms of x.', ov: {}, note: NS,
        a: A + ' cm²', why: 'The sheet is (x + ' + 2 * b + ') by (x + ' + d + ' + ' + 2 * b + '). Its area is (x + ' + 2 * b + ')(x + ' + (d + 2 * b) + '). Subtract x(x + ' + d + '): ' + A + '.',
        w: wq(A + ' cm²', [[qf(0, 2 * b, b * d + b * b) + ' cm²', 'The border is on both sides, so the sheet is ' + 2 * b + ' bigger each way.'], [qf(0, 4 * b, 4 * b * b) + ' cm²', 'Include the ' + d + ' in the length: ' + 2 * b + ' × ' + d + '.'], [qf(1, 4 * b, 2 * b * d + 4 * b * b) + ' cm²', 'The x² terms cancel when you subtract the cut-out.'], [qf(0, 4 * b, 2 * b * d + 2 * b * b) + ' cm²', 'The last term is ' + 2 * b + ' × ' + 2 * b + ' = ' + 4 * b * b + ' plus ' + 2 * b * d + '.']]),
        h: 'Outer rectangle minus inner rectangle. Each side of the outer one is 2 × ' + b + ' bigger.', sol: ['Outer: (x + ' + 2 * b + ')(x + ' + d + ' + ' + 2 * b + ') = ' + qf(1, d + 4 * b, 2 * b * (d + 2 * b)) + '.', 'Inner: x(x + ' + d + ') = ' + qf(1, d, 0) + '.', 'Border: ' + A + '.'] };
    });
    /* ===== P08 rectangular garden ===== */
    T('b49-r1', ['plan-rectangular-garden'], '1.1', 1, function (r) {
      var w = r.i(5, 12), L = w + r.i(2, 9), A = L * w;
      return { v: { A: A, w: w, dr: DR(L, w, 'rect', ['length?', w + ' ft', A + ' ft²']) }, q: 'A rectangular garden has an area of ' + A + ' ft² and is ' + w + ' feet wide. How long is it?', ov: {}, note: NS,
        a: u(L, 'ft'), why: 'Area = length × width, so length = ' + A + ' ÷ ' + w + ' = ' + L + '.',
        w: wq(u(L, 'ft'), [[u(A - w, 'ft'), 'Divide: length = area ÷ width.'], [u(A * w, 'ft'), 'Divide, don’t multiply.'], [u(A / (2 * w), 'ft'), 'Divide the area by the width only.'], [u(A / 2 / w + w, 'ft'), 'Length = area ÷ width.']]),
        h: 'Area = length × width.', sol: ['A = L × w, so L = A ÷ w.', L * w + ' ÷ ' + w + ' = ' + L + ' feet.'] };
    });
    T('b49-r2', ['plan-rectangular-garden'], '7.5', 2, function (r) {
      var a = r.i(4, 9), b = r.i(1, a - 1), f = function (m, n, p) { return qf(1, m, p) + ' = (x + ' + n[0] + ')(x + ' + n[1] + ')'; };
      var ans = f(a + b, [a, b], a * b), x = xsOf(a, b);
      function xsOf(a, b) { return 3 * a; }
      return { v: { a: a, b: b, dr: DR(3 * a + a, 3 * a + b, 'rect', ['x + ' + a, 'x + ' + b, 'garden']) }, q: 'A rectangular garden is (x + ' + a + ') feet by (x + ' + b + ') feet. Expand its area, and write it as a product again.', ov: {}, note: NS,
        a: ans + ' ft²', why: '(x + ' + a + ')(x + ' + b + ') = x² + ' + b + 'x + ' + a + 'x + ' + a * b + ' = ' + qf(1, a + b, a * b) + '.',
        w: wq(ans + ' ft²', [[qf(1, a - b, a * b) + ' = (x + ' + a + ')(x + ' + b + ') ft²', 'The middle coefficient is ' + a + ' + ' + b + ' = ' + (a + b) + '.'], [qf(1, a + b, a + b) + ' = (x + ' + a + ')(x + ' + b + ') ft²', 'The last term is ' + a + ' × ' + b + ' = ' + a * b + '.'], [qf(1, a * b, a + b) + ' = (x + ' + a + ')(x + ' + b + ') ft²', 'Add the numbers for the x term, multiply them for the constant.'], [qf(1, a + b, a * b) + ' = (x + ' + (a + b) + ')(x + ' + a * b + ') ft²', 'The factors are the two numbers, ' + a + ' and ' + b + '.']]),
        h: 'FOIL: first, outer, inner, last.', sol: ['x · x = x². x · ' + b + ' = ' + b + 'x. ' + a + ' · x = ' + a + 'x. ' + a + ' · ' + b + ' = ' + a * b + '.', 'Total: ' + qf(1, a + b, a * b) + '.', 'Factor back: (x + ' + a + ')(x + ' + b + ').'] };
    });
    T('b49-r3', ['plan-rectangular-garden'], '6.5', 3, function (r) {
      var w = r.i(6, 14), d = r.p([4, 6, 8]), P = 4 * w + 2 * d, f = function (a, b) { return 'Width ' + N(a) + ' m; length ' + N(b) + ' m'; };
      return { v: { P: P, d: d, dr: DR(2 * w + d, w, 'rect', ['length', 'width', 'garden']) }, q: 'A rectangular garden has a perimeter of ' + P + ' m. It is ' + d + ' m longer than it is wide. Find its width and length.', ov: {}, note: NS,
        a: f(w, w + d), why: 'With width w, length w + ' + d + ': 2w + 2(w + ' + d + ') = ' + P + ', so 4w = ' + (P - 2 * d) + ' and w = ' + w + '.',
        w: wq(f(w, w + d), [[f(w + d, w), 'The length is the longer side, ' + d + ' more than the width.'], [f(rnd(P / 4, 2), rnd(P / 4 + d, 2)), 'Take the ' + 2 * d + ' extra meters off first, then divide by 4.'], [f(w - 1, w + d - 1), 'Check the perimeter: 2(' + (2 * w + d - 2) + ') is not ' + P + '.'], [f(w, w + 2 * d), 'The length is only ' + d + ' more than the width.']]),
        h: 'Perimeter = 2 widths + 2 lengths.', sol: ['2w + 2(w + ' + d + ') = ' + P + '.', '4w + ' + 2 * d + ' = ' + P + ', so 4w = ' + (P - 2 * d) + '.', 'w = ' + w + ' m, length = ' + (w + d) + ' m.'] };
    });
    /* ===== P09 triangle garden ===== */
    T('b49-t1', ['plan-triangle-garden'], '1.1', 1, function (r) {
      var a = r.i(1, 4), b = a + r.i(1, 3), c = b + r.i(1, 3), f = function (n) { return term(3, 'x', true) + ' + ' + n + ' m'; };
      return { v: { a: a, b: b, c: c, dr: DR(14, 9, 'tri', [14, 9, 'x + ' + a, '', 'x + ' + b, 'x + ' + c]) }, q: 'A triangular garden has sides of x + ' + a + ', x + ' + b + ', and x + ' + c + ' meters. Write its perimeter.', ov: {}, note: NS,
        a: f(a + b + c), why: 'Add the sides: (x + ' + a + ') + (x + ' + b + ') + (x + ' + c + ') = 3x + ' + (a + b + c) + '.',
        w: wq(f(a + b + c), [['x + ' + (a + b + c) + ' m', 'There are three x’s, one in each side.'], [term(3, 'x', true) + ' + ' + a * b * c + ' m', 'Add the numbers, don’t multiply them.'], [term(3, 'x', true) + ' + ' + (a + b + c - 1) + ' m', 'Add all three numbers: ' + a + ' + ' + b + ' + ' + c + '.'], [term(3, 'x', true) + ' m', 'Don’t forget to add the numbers, ' + (a + b + c) + '.']]),
        h: 'Add the three sides and combine like terms.', sol: ['(x + ' + a + ') + (x + ' + b + ') + (x + ' + c + ').', 'x’s: x + x + x = 3x. Numbers: ' + a + ' + ' + b + ' + ' + c + ' = ' + (a + b + c) + '.', '3x + ' + (a + b + c) + ' meters.'] };
    });
    T('b49-t2', ['plan-triangle-garden'], '1.1', 1, function (r) {
      var b = r.p([10, 12, 14, 16, 18]), h = r.p([5, 7, 9, 11]), A = b * h / 2;
      return { v: { b: b, h: h, dr: DR(b, h, 'tri', [b, h, b + ' ft', h + ' ft', '', '']) }, q: 'A triangular garden has a base of ' + b + ' feet. The height, measured straight up from the base to the top corner, is ' + h + ' feet. What is its area?', ov: {}, note: FIC,
        a: u(A, 'ft²'), why: 'Area = ½ × base × height = ½ × ' + b + ' × ' + h + ' = ' + N(A) + '.',
        w: wq(u(A, 'ft²'), [[u(b * h, 'ft²'), 'A triangle is half of the base × height rectangle.'], [u((b + h) / 2, 'ft²'), 'Multiply base and height, then halve.'], [u(b * h / 3, 'ft²'), 'It is half, not a third.'], [u(b + h, 'ft²'), 'Area multiplies. It doesn’t add.']]),
        h: 'Triangle area = ½ × base × height.', sol: ['A = ½ × b × h.', '½ × ' + b + ' × ' + h + ' = ' + N(A) + ' ft².'] };
    });
    T('b49-t3', ['plan-triangle-garden'], '6.5', 3, function (r) {
      var x = r.i(4, 12), d = r.i(1, 3), e = d + r.i(1, 3), P = 3 * x + d + e, f = function (m) { return N(m) + ' ft, ' + N(m + d) + ' ft, ' + N(m + e) + ' ft'; };
      return { v: { P: P, d: d, e: e, dr: DR(14, 9, 'tri', [14, 9, 'x', '', 'x + ' + d, 'x + ' + e]) }, q: 'A triangular garden has sides of x, x + ' + d + ', and x + ' + e + ' feet. Its perimeter is ' + P + ' feet. Find the three side lengths.', ov: {}, note: NS,
        a: f(x), why: '3x + ' + (d + e) + ' = ' + P + ', so 3x = ' + (P - d - e) + ' and x = ' + x + '. The sides are ' + x + ', ' + (x + d) + ', ' + (x + e) + '.',
        w: wq(f(x), [[f(rnd(P / 3, 2)), 'The ' + d + ' and ' + e + ' count too: take them off before dividing by 3.'], [f(x + 1), 'Check: the sides ' + f(x + 1) + ' add up to ' + (P + 3) + ', not ' + P + '.'], [f(x - 1), 'Check: they add up to ' + (P - 3) + ', not ' + P + '.'], [f(rnd((P - d - e) / 2, 2)), 'There are three x’s, so divide by 3.']]),
        h: 'Add the sides and set the sum equal to ' + P + '.', sol: ['x + (x + ' + d + ') + (x + ' + e + ') = ' + P + '.', '3x + ' + (d + e) + ' = ' + P + '.', '3x = ' + (P - d - e) + ', x = ' + x + '.', 'Sides: ' + f(x) + '.'] };
    });
    /* ===== P10 banner ===== */
    T('b49-b1', ['plan-banner'], '7.2', 1, function (r) {
      var w = r.i(2, 5), d = r.i(3, 9), f = function (a, b) { return qf(0, a, b) + ' ft²'; };
      return { v: { w: w, d: d, dr: DR(10, 3, 'rect', ['x + ' + d, w + ' ft', 'banner', '']) }, q: 'A banner is ' + w + ' feet high and (x + ' + d + ') feet wide. Write and expand its area.', ov: {}, note: NS,
        a: f(w, w * d), why: 'Area = height × width = ' + w + '(x + ' + d + ') = ' + w + 'x + ' + w * d + '.',
        w: wq(f(w, w * d), [[f(w, d), 'Multiply ' + w + ' by both terms: ' + w + ' × ' + d + ' = ' + w * d + '.'], [f(1, w * d), 'Multiply the x by ' + w + ' too.'], [f(w + d, 0), 'Distribute: ' + w + ' times x and ' + w + ' times ' + d + '.'], [f(w, w + d), 'Multiply ' + w + ' × ' + d + ', don’t add.']]),
        h: 'Distribute the ' + w + ' to both terms.', sol: [w + '(x + ' + d + ') = ' + w + ' · x + ' + w + ' · ' + d + '.', '= ' + w + 'x + ' + w * d + ' ft².'] };
    });
    T('b49-b2', ['plan-banner'], '6.3', 2, function (r) {
      var p = r.p([3, 4, 5]), h = r.p([2, 3]), f0 = r.p([10, 12, 20]), W0 = r.i(6, 15), B = p * h * W0 + f0;
      return { v: { p: p, h: h, f: f0, B: B, dr: DR(10, 3, 'rect', ['width?', h + ' ft', 'banner', '']) }, q: 'Printing a banner costs $' + p + ' per square foot plus a $' + f0 + ' setup fee. The banner is ' + h + ' feet high. What is the greatest width you can print with a budget of $' + B + '?', ov: {}, note: NS,
        a: u(W0, 'ft'), why: 'Cost = ' + p + ' × ' + h + ' × width + ' + f0 + '. ' + p * h + 'w + ' + f0 + ' ≤ ' + B + ', so w ≤ ' + (B - f0) / (p * h) + '.',
        w: wq(u(W0, 'ft'), [[u(rnd(B / (p * h), 2), 'ft'), 'Take off the setup fee first.'], [u(rnd((B - f0) / p, 2), 'ft'), 'The banner is ' + h + ' ft high: price per foot of width is ' + p + ' × ' + h + '.'], [u(rnd((B - f0) / h, 2), 'ft'), 'The price is $' + p + ' per square foot. Include it.'], [u(rnd((B + f0) / (p * h), 2), 'ft'), 'The fee is spent first. Subtract it from the budget.']]),
        h: 'Cost = (price × height × width) + fee, and it can’t go over the budget.', sol: [p + ' × ' + h + ' = ' + p * h + ' dollars per foot of width.', p * h + 'w + ' + f0 + ' ≤ ' + B + '.', p * h + 'w ≤ ' + (B - f0) + ', so w ≤ ' + W0 + ' feet.'] };
    });
    T('b49-b3', ['plan-banner'], '1.1', 2, function (r) {
      var s = r.p([0.5, 1.5, 2, 0.25]), l = r.p([16, 20, 12, 24]), h = r.p([4, 5, 6, 8]), f = function (a, b, c) { return N(a) + ' ft by ' + N(b) + ' ft; ' + N(c) + ' ft²'; };
      return { v: { s: s, l: l, h: h, dr: DR(l, h, 'rect', [l + ' cm', h + ' cm', 'design']) }, q: 'A banner design is ' + l + ' cm wide and ' + h + ' cm high. Every centimeter on the design is ' + s + ' feet on the finished banner. What are the finished banner’s size and area?', ov: {}, note: FIC,
        a: f(s * l, s * h, s * s * l * h), why: 'Width: ' + l + ' × ' + s + ' = ' + N(s * l) + ' ft. Height: ' + h + ' × ' + s + ' = ' + N(s * h) + ' ft. Area: ' + N(s * l) + ' × ' + N(s * h) + ' = ' + N(s * s * l * h) + '.',
        w: wq(f(s * l, s * h, s * s * l * h), [[f(s * l, s * h, s * l * h), 'Both sides are scaled by ' + s + ', so the area is scaled by ' + s + ' × ' + s + '.'], [f(s * l, s * h, s * (l * h)), 'Multiply the finished width by the finished height.'], [f(l / s, h / s, l * h / s / s), 'Multiply by ' + s + ', don’t divide.'], [f(l + s, h + s, (l + s) * (h + s)), 'Each centimeter is ' + s + ' feet: multiply.']]),
        h: 'Scale each side first. Then multiply.', sol: [l + ' × ' + s + ' = ' + N(s * l) + ' ft wide.', h + ' × ' + s + ' = ' + N(s * h) + ' ft high.', N(s * l) + ' × ' + N(s * h) + ' = ' + N(s * s * l * h) + ' ft².'] };
    });
    /* ===== P11 poster ===== */
    T('b49-o1', ['plan-poster'], '7.2', 2, function (r) {
      var a = r.i(2, 5), b = a + r.i(2, 6);
      return { v: { a: a, b: b, dr: DR(10, 14, 'rect', ['x + ' + a, 'x + ' + b, 'poster', '']) }, q: 'A poster is (x + ' + a + ') inches wide and (x + ' + b + ') inches tall. Expand its area.', ov: {}, note: NS,
        a: qf(1, a + b, a * b) + ' in²', why: '(x + ' + a + ')(x + ' + b + ') = x² + ' + b + 'x + ' + a + 'x + ' + a * b + ' = ' + qf(1, a + b, a * b) + '.',
        w: wq(qf(1, a + b, a * b) + ' in²', [[qf(1, a + b, a + b) + ' in²', 'The last term is ' + a + ' × ' + b + ' = ' + a * b + '.'], [qf(1, a * b, a + b) + ' in²', 'Add the numbers for x, multiply them for the constant.'], [qf(1, a + b, 0) + ' in²', 'Don’t forget ' + a + ' × ' + b + '.'], [qf(2, a + b, a * b) + ' in²', 'x · x = x², with a 1 in front.']]),
        h: 'FOIL.', sol: ['x · x = x²; x · ' + b + ' = ' + b + 'x; ' + a + ' · x = ' + a + 'x; ' + a + ' · ' + b + ' = ' + a * b + '.', qf(1, a + b, a * b) + ' in².'] };
    });
    T('b49-o2', ['plan-poster'], '7.6', 3, function (r) {
      var w = r.i(8, 14), d = r.p([2, 4, 6, 8]), A = w * (w + d), f = function (a, b) { return 'Width ' + a + ' in; height ' + b + ' in'; };
      return { v: { d: d, A: A, dr: DR(10, 10 + d * 0.6, 'rect', ['w', 'w + ' + d, 'poster', '']) }, q: 'A poster is ' + d + ' inches taller than it is wide. Its area is ' + A + ' in². Find its width and height.', ov: {}, note: NS,
        a: f(w, w + d), why: 'w(w + ' + d + ') = ' + A + ' gives w² + ' + d + 'w − ' + A + ' = 0, which factors as (w − ' + w + ')(w + ' + (w + d) + ') = 0. Width can’t be negative.',
        w: wq(f(w, w + d), [[f(w + d, w), 'The poster is taller than wide: the height is the bigger number.'], [f(w - 2, w - 2 + d), 'Check: ' + (w - 2) + ' × ' + (w - 2 + d) + ' is not ' + A + '.'], [f(w, w + 2 * d), 'The height is only ' + d + ' more than the width.'], [f(-(w + d), -w), 'A length can’t be negative.']]),
        h: 'Width w, height w + ' + d + '. Write w(w + ' + d + ') = ' + A + '.', sol: ['w(w + ' + d + ') = ' + A + '.', 'w² + ' + d + 'w − ' + A + ' = 0.', '(w − ' + w + ')(w + ' + (w + d) + ') = 0.', 'Width ' + w + ' in, height ' + (w + d) + ' in.'] };
    });
    T('b49-o3', ['plan-poster'], '7.7', 2, function (r) {
      var m = r.i(2, 6), n = m + r.i(1, 5), f = function (a, b) { return 'Width x + ' + a + '; height x + ' + b; };
      return { v: { m: m, n: n, dr: DR(10, 14, 'rect', ['width', 'height', 'poster', '']) }, q: 'A poster has an area of ' + qf(1, m + n, m * n) + ' square centimeters. Factor the area to find the width and the height. The width is the shorter side.', ov: {}, note: NS,
        a: f(m, n), why: 'Find two numbers that multiply to ' + m * n + ' and add to ' + (m + n) + ': ' + m + ' and ' + n + '. So (x + ' + m + ')(x + ' + n + '), and the shorter one is the width.',
        w: wq(f(m, n), [[f(n, m), 'The width is the shorter side, x + ' + m + '.'], [f(m + n, 1), 'The two numbers must multiply to ' + m * n + ', not just add to ' + (m + n) + '.'], [f(m * n, 1), 'The two numbers must add to ' + (m + n) + ' as well as multiply to ' + m * n + '.'], [f(m - 1, n + 1), 'Check: ' + (m - 1) + ' × ' + (n + 1) + ' = ' + (m - 1) * (n + 1) + ', not ' + m * n + '.']]),
        h: 'Two numbers: product ' + m * n + ', sum ' + (m + n) + '.', sol: ['Product ' + m * n + ', sum ' + (m + n) + ': ' + m + ' and ' + n + '.', 'x² + ' + (m + n) + 'x + ' + m * n + ' = (x + ' + m + ')(x + ' + n + ').', 'Width x + ' + m + ' (shorter), height x + ' + n + '.'] };
    });
    /* ===== P12 square patio of tiles ===== */
    T('b49-q1', ['plan-square-patio'], '8.4', 1, function (r) {
      var s = r.i(8, 20), A = s * s;
      return { v: { A: A, dr: DR(6, 6, 'tiles', [6, 'side?']) }, q: 'A square patio is covered with tiles and has an area of ' + A + ' ft². How long is one side?', ov: {}, note: 'A sample grid of tiles. Not to scale.',
        a: u(s, 'ft'), why: 'Side² = ' + A + ', so side = √' + A + ' = ' + s + '.',
        w: wq(u(s, 'ft'), [[u(A / 2, 'ft'), 'The side is the square root, not half.'], [u(A / 4, 'ft'), 'Perimeter ÷ 4 doesn’t work here. Take the square root of the area.'], [u(A * A, 'ft'), 'Take the square root.'], [u(2 * s, 'ft'), 'Take the square root: √' + A + ' = ' + s + '.']]),
        h: 'Area = side × side.', sol: ['s² = ' + A + '.', 's = √' + A + ' = ' + s + ' feet.'] };
    });
    T('b49-q2', ['plan-square-patio'], '8.4', 2, function (r) {
      var n = r.i(4, 8), t = r.i(1, 3), f = function (a, b) { return N(a) + ' tiles; ' + N(b) + ' ft²'; };
      return { v: { n: n, t: t, dr: DR(n, n, 'tiles', [n, n + ' tiles']) }, q: 'A square patio has ' + n + ' tiles along each side. Each tile is ' + t + (t === 1 ? ' foot' : ' feet') + ' on a side, with no gaps. How many tiles are there, and what is the patio’s area?', ov: {}, note: FIC,
        a: f(n * n, n * n * t * t), why: n + ' × ' + n + ' = ' + n * n + ' tiles. The side is ' + n * t + ' ft, so the area is ' + n * t + '² = ' + N(n * n * t * t) + '.',
        w: wq(f(n * n, n * n * t * t), [[f(4 * n, n * n * t * t), 'Multiply rows by columns: ' + n + ' × ' + n + '.'], [f(n * n, n * n * t), 'Square the side: each tile is ' + t + ' × ' + t + '.'], [f(n * n, n * t), 'The area is side × side, not side × number of tiles.'], [f(n, n * n * t * t), 'There are ' + n + ' tiles on each side, so ' + n + ' × ' + n + ' in all.']]),
        h: 'Tiles = rows × columns. Side = tiles per side × tile size.', sol: ['Tiles: ' + n + ' × ' + n + ' = ' + n * n + '.', 'Side: ' + n + ' × ' + t + ' = ' + n * t + ' ft.', 'Area: ' + n * t + '² = ' + N(n * n * t * t) + ' ft².'] };
    });
    T('b49-q3', ['plan-square-patio'], '7.3', 2, function (r) {
      var a = r.i(2, 7), f = function (m, e) { return 'Area ' + qf(1, 2 * m, m * m) + '; extra ' + term(2 * m, 'x', true) + (m * m ? ' + ' + m * m : ''); };
      var ans = 'Area ' + qf(1, 2 * a, a * a) + '; extra ' + qf(0, 2 * a, a * a);
      return { v: { a: a, dr: DR(6, 6, 'tiles', [6, 'x + ' + a]) }, q: 'A square patio has sides of x + ' + a + ' feet. Expand its area, and say how much more it is than x².', ov: {}, note: NS,
        a: ans + ' ft²', why: '(x + ' + a + ')² = x² + ' + 2 * a + 'x + ' + a * a + '. Take away x²: ' + qf(0, 2 * a, a * a) + '.',
        w: wq(ans + ' ft²', [['Area ' + qf(1, 0, a * a) + '; extra ' + a * a + ' ft²', '(x + ' + a + ')² has a middle term, 2 × ' + a + ' × x.'], ['Area ' + qf(1, a, a * a) + '; extra ' + qf(0, a, a * a) + ' ft²', 'The middle term is 2 × ' + a + ' × x = ' + 2 * a + 'x.'], ['Area ' + qf(1, 2 * a, a * a) + '; extra ' + qf(0, 2 * a, 0) + ' ft²', 'Include the corner square, ' + a * a + '.'], ['Area ' + qf(1, 2 * a, a) + '; extra ' + qf(0, 2 * a, a) + ' ft²', 'The last term is ' + a + ' squared.']]),
        h: 'Square the binomial. Then subtract x².', sol: ['(x + ' + a + ')² = (x + ' + a + ')(x + ' + a + ') = x² + ' + 2 * a + 'x + ' + a * a + '.', 'Extra over x²: ' + qf(0, 2 * a, a * a) + '.'] };
    });
    /* ===== P13 circular pond and path ===== */
    T('b49-c1', ['plan-circle-track'], '8.4', 2, function (r) {
      var rr = r.i(12, 30), C = rnd(2 * Math.PI * rr, 1), f = function (m, v) { return N(m) + 'π m ≈ ' + N(rnd(v, 1)) + ' m'; };
      return { v: { r: rr, dr: DR(2 * rr, 2 * rr, 'ring', [rr, 0.001, rr + ' m', '']) }, q: 'A circular path is ' + rr + ' meters from the center of a pond. How far is it once around that path? Give the exact answer and the answer to the nearest tenth.', ov: {}, note: FIC,
        a: f(2 * rr, 2 * Math.PI * rr), why: 'C = 2πr = 2π(' + rr + ') = ' + 2 * rr + 'π ≈ ' + N(C) + '.',
        w: wq(f(2 * rr, 2 * Math.PI * rr), [[f(rr, Math.PI * rr), 'C = 2πr. Don’t forget the 2.'], [f(rr * rr, Math.PI * rr * rr), 'That is the area formula, πr². Distance around is 2πr.'], [f(4 * rr, 4 * Math.PI * rr), 'C = 2πr, not 4πr.'], [f(2 * rr * rr, 2 * Math.PI * rr * rr), 'Don’t square the radius for the distance around.']]),
        h: 'Distance around = 2πr.', sol: ['C = 2πr.', 'C = 2π(' + rr + ') = ' + 2 * rr + 'π.', '≈ ' + N(C) + ' meters.'] };
    });
    T('b49-c2', ['plan-circle-track'], '8.4', 3, function (r) {
      var rr = r.p([6, 8, 10, 12]), w = r.p([2, 3, 4]), k = (rr + w) * (rr + w) - rr * rr, f = function (m) { return N(m) + 'π ft²'; };
      return { v: { r: rr, w: w, dr: DR(2 * (rr + w), 2 * (rr + w), 'ring', [rr, w, rr + ' ft', w + ' ft path']) }, q: 'A round pond has a radius of ' + rr + ' feet. An even path ' + w + ' feet wide goes around it. What is the exact area of the path alone?', ov: {}, note: FIC,
        a: f(k), why: 'The outside radius is ' + (rr + w) + '. Area of path = π(' + (rr + w) + ')² − π(' + rr + ')² = ' + (rr + w) * (rr + w) + 'π − ' + rr * rr + 'π = ' + k + 'π.',
        w: wq(f(k), [[f(w * w), 'The path is a ring, not a circle of radius ' + w + '. Subtract the pond from the outer circle.'], [f((rr + w) * (rr + w)), 'That is the pond and path together. Subtract the pond.'], [f(2 * w * rr), 'That leaves out part of the ring.'], [f((rr + w) * (rr + w) + rr * rr), 'Subtract the pond’s area. Don’t add it.']]),
        h: 'Outer circle’s area minus the pond’s area.', sol: ['Outer radius: ' + rr + ' + ' + w + ' = ' + (rr + w) + '.', 'Outer: π(' + (rr + w) + ')² = ' + (rr + w) * (rr + w) + 'π. Pond: π(' + rr + ')² = ' + rr * rr + 'π.', (rr + w) * (rr + w) + 'π − ' + rr * rr + 'π = ' + k + 'π ft².'] };
    });
    T('b49-c3', ['plan-circle-track'], '8.4', 1, function (r) {
      var rr = r.i(10, 40), k = 2 * rr;
      return { v: { k: k, dr: DR(20, 20, 'ring', [8, 2, 'r?', '']) }, q: 'The circular outer edge of a track is ' + k + 'π feet around. What is the radius of that edge?', ov: {}, note: NS,
        a: u(rr, 'ft'), why: 'C = 2πr, so ' + k + 'π = 2πr and r = ' + k + ' ÷ 2 = ' + rr + '.',
        w: wq(u(rr, 'ft'), [[u(k, 'ft'), 'That is the number in front of π. Divide by 2: C = 2πr.'], [u(k / 4, 'ft'), 'Divide by 2, not 4.'], [u(2 * k, 'ft'), 'Divide by 2. Don’t double.'], [u(k / 2 / 2, 'ft'), 'C = 2πr. Divide ' + k + 'π by 2π, once.']]),
        h: 'C = 2πr. Divide both sides by 2π.', sol: [k + 'π = 2πr.', 'r = ' + k + 'π ÷ 2π = ' + rr + ' feet.'] };
    });
    /* ===== P14 fence pen ===== */
    T('b49-n1', ['plan-fence-pen'], '1.1', 1, function (r) {
      var u0 = r.p([2, 3, 4, 5]), f = function (a, b, c) { return a + ' sections; ' + b + ' ft; ' + N(c) + ' ft²'; };
      return { v: { u: u0, dr: DR(6, 4, 'pen', [6, 4, 'pen']) }, q: 'A rectangular pen is built from equal fence sections: 6 on each long side and 4 on each short side. Each section is ' + u0 + ' feet long. How many sections are used in all, how far is it around the pen, and what is its area?', ov: {}, note: FIC,
        a: f(20, 20 * u0, 24 * u0 * u0), why: 'Sections: 6 + 4 + 6 + 4 = 20. Around: 20 × ' + u0 + ' = ' + 20 * u0 + ' ft. The pen is ' + 6 * u0 + ' by ' + 4 * u0 + ' ft: area ' + N(24 * u0 * u0) + '.',
        w: wq(f(20, 20 * u0, 24 * u0 * u0), [[f(10, 10 * u0, 24 * u0 * u0), 'Count both long sides and both short sides: 6 + 4 + 6 + 4.'], [f(20, 20 * u0, 24 * u0), 'The sides are ' + 6 * u0 + ' and ' + 4 * u0 + ' feet long. Multiply them.'], [f(24, 24 * u0, 24 * u0 * u0), 'Add 6 + 4 + 6 + 4 for the sections.'], [f(20, 20, 24 * u0 * u0), 'Each section is ' + u0 + ' feet: multiply by ' + u0 + '.']]),
        h: 'Count the sections on all four sides. Each is ' + u0 + ' ft.', sol: ['Sections: 6 + 4 + 6 + 4 = 20.', 'Around: 20 × ' + u0 + ' = ' + 20 * u0 + ' ft.', 'Pen: ' + 6 * u0 + ' ft by ' + 4 * u0 + ' ft, area ' + N(24 * u0 * u0) + ' ft².'] };
    });
    T('b49-n2', ['plan-fence-pen'], '8.1', 2, function (r) {
      var Tt = r.p([16, 20, 24, 30]), h = Tt / 2, f = function (a, b, d) { return 'A = ' + qf(a, b, 0) + '; x = 1, 2, …, ' + d; };
      return { v: { T: Tt, dr: DR(h / 2, h / 2 - 1, 'pen', [h / 2, h / 2 - 1, 'x sections']) }, q: 'Exactly ' + Tt + ' equal fence sections make a rectangle. One side uses x sections. Write the area (in square sections) in terms of x, and say which whole-number values x can have.', ov: {}, note: 'A sample pen. Not to scale.',
        a: f(-1, h, h - 1), why: 'The opposite side also has x sections, so the other two sides share ' + Tt + ' − 2x, which is ' + h + ' − x each. Area = x(' + h + ' − x) = −x² + ' + h + 'x. Both sides need at least 1 section: x = 1 to ' + (h - 1) + '.',
        w: wq(f(-1, h, h - 1), [[f(-1, Tt, h - 1), 'The other side is ' + h + ' − x, not ' + Tt + ' − x.'], [f(-2, Tt, h - 1), 'The other side has ' + h + ' − x sections.'], [f(-1, h, h), 'If x = ' + h + ', the other side has 0 sections. Stop at ' + (h - 1) + '.'], [f(1, -h, h - 1), 'The area opens downward: the x² term is negative.']]),
        h: 'The two other sides split what is left: (' + Tt + ' − 2x) ÷ 2.', sol: ['One side x, so the opposite side is x too.', 'The other two sides have ' + Tt + ' − 2x sections together, so ' + h + ' − x each.', 'A = x(' + h + ' − x) = −x² + ' + h + 'x, with x = 1 to ' + (h - 1) + '.'] };
    });
    T('b49-n3', ['plan-fence-pen'], '8.1', 3, function (r) {
      var F = r.p([14, 18, 20, 22, 26, 30]), s = F / 2, a = Math.floor(s / 2), b = Math.ceil(s / 2), f = function (m, n) { return m + ' by ' + n + '; ' + m * n + ' square units'; };
      return { v: { F: F, dr: DR(8, 5, 'pen', [8, 5, F + ' sections in all']) }, q: 'You have exactly ' + F + ' equal one-unit fence sections to make a rectangle. Which whole-number side lengths give the greatest area?', ov: {}, note: 'A sample pen. Not to scale.',
        a: f(a, b), why: 'The two sides add to ' + s + '. The area is biggest when they are as close as possible: ' + a + ' and ' + b + '. Area ' + a * b + '.',
        w: wq(f(a, b), [[f(a - 1, b + 1), 'Closer is better: ' + a + ' and ' + b + ' give more area than ' + (a - 1) + ' and ' + (b + 1) + '.'], [f(1, s - 1), 'Long and thin gives a small area.'], [f(a + 1 === b ? a - 2 : a + 1, s - (a + 1 === b ? a - 2 : a + 1)), 'Check the sides add to ' + s + ' and compare areas.'], [f(Math.max(2, a - 2), s - Math.max(2, a - 2)), 'Closer is better.']]),
        h: 'Two neighboring sides add to ' + s + '. Try pairs and compare their areas.', sol: ['Two neighbor sides add to ' + F + ' ÷ 2 = ' + s + '.', 'Pairs closest together: ' + a + ' and ' + b + '.', a + ' × ' + b + ' = ' + a * b + ' square units.'] };
    });
  })();

  G.scenes = SC;
  G.pgen = { list: TP, scenes: SC, active: active, inst: inst, html: sceneHTML, byLesson: function (t) { return TP.filter(function (tp) { return tp.t === t && active(tp); }); }, get: function (id) { return TP.filter(function (tp) { return tp.id === id; })[0]; }, _f: { M: M, N: N, lin: lin, poly: poly, rnd: rnd, rng: rng } };
})();

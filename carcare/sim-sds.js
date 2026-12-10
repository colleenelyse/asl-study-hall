/* asl.cool/carcare: Safety data sheet detective (2026-12-09).
   A shop shelf holds 3 chemicals (random from 6: brake cleaner, antifreeze, used motor oil, battery acid, parts degreaser,
   washer fluid concentrate). Pick one, tap the yellow SDS binder, and its SDS opens beside the scene (16 numbered sections,
   fictional products, no real brands). Then do the jobs the SDS explains, by dragging (or tap-then-tap, or Enter-then-Enter):
     Section 8  PPE: drag the right gear onto the worker (cloth or latex gloves soak through).
     Section 4  First aid: drag "You" to the right station (eye wash, sink, phone...), then pick how long / what next.
     Section 7  Storage (flammables): cabinet, not by the grinder or heater (flash fire, can bursts).
     Section 5  Fire: drag the right extinguisher to a Class B fire (water = flare-up).
     Section 13 Waste: drag the rag / pan / battery / bucket to the right place (trash = rag fire, drain = river,
                coolant = pet-poison dog, battery in trash = lead and acid leak).
   Then sort 6 rules into OSHA (workers) or EPA (environment). Every wrong answer says why, gives the right move, and
   names (and highlights) the SDS section that had the answer.
   Class facts: data1.js safety unit (OSHA, EPA, MSDS/SDS, fire classes, PASS, oily rags in a closed metal can,
   eye wash station, nitrile vs latex/cloth gloves, antifreeze is sweet and poisonous to people and pets). */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'sds', unit: 'safety', icon: '📄', title: 'Safety data sheet detective', sub: 'Pick a chemical, read its SDS, then gear up, give first aid, fight fire and toss the waste the right way.' });

(function () {
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var POISON = '1-800-222-1222';

  /* ======== the 16 SDS sections ======== */
  var SEC_T = { 1: 'Identification', 2: 'Hazard(s) identification', 3: 'Composition / ingredients', 4: 'First-aid measures', 5: 'Fire-fighting measures', 6: 'Accidental release (spills)', 7: 'Handling and storage', 8: 'Exposure controls / personal protection (PPE)', 9: 'Physical and chemical properties', 10: 'Stability and reactivity', 11: 'Toxicological information', 12: 'Ecological information', 13: 'Disposal considerations', 14: 'Transport information', 15: 'Regulatory information', 16: 'Other information' };
  var SEC_PLAIN = { 4: 'First aid', 5: 'Fire fighting', 7: 'Handling and storage', 8: 'PPE (what to wear)', 13: 'Disposal (getting rid of it)', 15: 'Regulatory information (the laws)' };

  /* ======== the chemicals ======== */
  var EYE4 = 'Eyes: go to the eye wash station right away. Flush with water for at least 15 minutes, holding the eyelids open. Then get medical help.';
  var FIRE_B = 'This is a Class B fire (flammable liquid). Use a dry chemical (ABC or BC), carbon dioxide (CO2) or foam extinguisher. Do NOT use a straight stream of water: it spreads the burning liquid.';
  var GLOVES8 = 'Hands: nitrile gloves (they stand up to solvents and oil). Do not use cloth gloves (they soak it up) or latex gloves (they swell and break down).';
  var CHEMS = {
    brake: {
      short: 'brake cleaner', label: ['BRAKE', 'CLEANER'], shape: 'aerosol', body: '#c63b2f', signal: 'DANGER', picts: ['flame', 'excl', 'health'],
      product: 'Ridgeline Brake Parts Cleaner (non-chlorinated aerosol)',
      s: {
        1: 'Product: Ridgeline Brake Parts Cleaner (a made-up classroom product). Use: sprays brake dust, oil and grease off brake parts. Emergency phone: 24 hours a day.',
        2: 'DANGER. Extremely flammable aerosol. Contents under pressure: the can may burst if heated. Causes serious eye irritation. Vapors may cause drowsiness or dizziness.',
        3: 'Acetone, heptane and other solvents, plus carbon dioxide gas to push the spray out.',
        4: EYE4 + ' Skin: wash with soap and water. Breathed in: move to fresh air. Swallowed: call Poison Control (' + POISON + '). Do not make the person throw up.',
        5: FIRE_B + ' Heated cans can explode.',
        6: 'Shut off all sparks and flames. Air out the area. Soak up spills with absorbent.',
        7: 'Keep away from heat, sparks, open flames and hot surfaces. No smoking. Use only with good airflow. Do not puncture or burn the can, even when empty. Store in a cool place, like a flammable-storage cabinet, below 120°F.',
        8: 'Eyes: safety glasses or goggles. ' + GLOVES8 + ' Breathing: work with good airflow.',
        9: 'Clear liquid with a strong solvent smell. Flash point: below 0°F (it catches fire very easily).',
        11: 'Irritates eyes. Vapors cause dizziness and headache. Dries and cracks skin.',
        12: 'Harmful to fish and water life.',
        13: 'Rags wet with brake cleaner: put them in a closed (lidded) metal can. Empty cans: do not puncture or burn. Leftover product is hazardous waste. Never pour it down a drain.',
        14: 'Ship as: Aerosols, flammable (UN1950).'
      },
      need: ['glasses', 'nitrile'],
      aid: { kind: 'eye', story: 'You sprayed brake cleaner and it bounced right back into your eye!' },
      handle: true,
      waste: { item: 'rag', name: 'a rag soaked with brake cleaner', right: 'metal' }
    },
    antifreeze: {
      short: 'antifreeze (coolant)', label: ['ANTI-', 'FREEZE'], shape: 'jug', body: '#7ccf3a', signal: 'WARNING', picts: ['excl', 'health'],
      product: 'Green Valley Antifreeze / Coolant (ethylene glycol)',
      s: {
        1: 'Product: Green Valley Antifreeze / Coolant (a made-up classroom product). Use: engine cooling system. Mix 50/50 with water.',
        2: 'WARNING. Harmful if swallowed. Can damage the kidneys. It tastes SWEET, so children and pets may drink it. Even a small amount can kill a dog or cat.',
        3: 'Ethylene glycol (about 95%), water, corrosion inhibitors, green dye.',
        4: EYE4 + ' Skin: wash with soap and water. Swallowed: call Poison Control (' + POISON + ') or 911 right away, even if the person feels fine.',
        5: 'Burns only when very hot (combustible liquid). Use dry chemical (ABC), CO2, foam or water fog.',
        6: 'Clean up spills RIGHT AWAY with absorbent. Keep children and pets away from puddles. Do not hose it into a drain.',
        7: 'Keep the container closed and labeled. Store away from children and pets.',
        8: 'Eyes: safety glasses or goggles. Hands: nitrile gloves.',
        9: 'Bright green liquid. Sweet taste. Mild smell.',
        11: 'Swallowing it damages the kidneys and brain. Effects may show up hours later.',
        12: 'Poisonous to animals that drink it from puddles.',
        13: 'Collect used coolant in a closed, labeled antifreeze-recycling container. Do not mix with used oil. Never pour it on the ground, in a storm drain or down a floor drain.',
        14: 'Not regulated for road shipping in normal containers.'
      },
      need: ['glasses', 'nitrile'],
      aid: { kind: 'eye', story: 'You opened the radiator drain and coolant splashed into your eye!' },
      waste: { item: 'pan', name: 'a drain pan full of old coolant', right: 'coolant', color: '#7ccf3a' }
    },
    oil: {
      short: 'used motor oil', label: ['USED', 'MOTOR OIL'], shape: 'oiljug', body: '#26262b', signal: 'WARNING', picts: ['health', 'excl'],
      product: 'Used Motor Oil (drained from engines)',
      s: {
        1: 'Product: Used motor oil, drained from car engines in this shop. Use: collected for recycling.',
        2: 'WARNING. Long or repeated skin contact may cause cancer. It holds metals and burned fuel from the engine. Causes skin irritation.',
        3: 'Base oil and additives, plus dirt, metal bits, fuel and water picked up in the engine.',
        4: 'Skin: take off oily clothes. Wash with soap and water. Do NOT clean skin with gasoline or solvents. ' + EYE4 + ' Swallowed: call Poison Control (' + POISON + ').',
        5: FIRE_B,
        6: 'Stop the leak if it is safe. Soak up with absorbent (oil-dry). Oil on the floor is a slip hazard.',
        7: 'Keep drained oil in closed containers. Wipe up drips. Oily rags go in a closed metal can.',
        8: 'Eyes: safety glasses. ' + GLOVES8,
        9: 'Dark brown to black liquid. Flash point above 300°F.',
        11: 'Repeated skin contact can cause rashes and may cause cancer.',
        12: 'One gallon of used oil can pollute a million gallons of fresh water.',
        13: 'RECYCLE IT. Pour used oil into the used-oil recycling drum. Do not mix in antifreeze, solvents or brake cleaner. Never dump it on the ground, in the trash or down a drain.',
        14: 'Not regulated for road shipping in normal containers.'
      },
      need: ['glasses', 'nitrile'],
      aid: { kind: 'skin', story: 'You drained the oil with no gloves on. Your hands are covered in used oil.' },
      fire: true,
      waste: { item: 'pan', name: 'a drain pan full of used oil', right: 'oil', color: '#2a1d10' }
    },
    acid: {
      short: 'battery acid', label: ['BATTERY', 'ACID'], shape: 'bottle', body: '#f2f1ea', signal: 'DANGER', picts: ['corr'],
      product: 'Battery Electrolyte (sulfuric acid), as in lead-acid car batteries',
      s: {
        1: 'Product: Battery electrolyte (sulfuric acid), the liquid inside a lead-acid car battery.',
        2: 'DANGER. Causes severe skin burns and eye damage. Charging batteries give off hydrogen gas, which can explode from a spark or flame.',
        3: 'Sulfuric acid (about 35%) in water. The battery also contains lead.',
        4: EYE4 + ' Skin: take off soaked clothes. Flush with lots of water for at least 15 minutes. Swallowed: call Poison Control (' + POISON + ') or 911.',
        5: 'The acid does not burn. But charging batteries give off hydrogen gas: keep sparks and flames away. For a fire nearby, use an ABC or CO2 extinguisher.',
        6: 'Neutralize small spills with baking soda, then clean up.',
        7: 'Keep batteries upright. Carry them with a battery carrier. No sparks, flames or smoking near batteries.',
        8: 'Eyes: safety glasses or splash goggles. Hands: acid-resistant gloves (nitrile or rubber). When acid could splash, such as filling or cleaning a battery or handling the liquid acid: add a face shield and an acid-resistant (rubber) apron.',
        9: 'Clear liquid. No smell. Very strong acid.',
        11: 'Burns skin and eyes on contact. Can cause blindness.',
        12: 'Acid and lead harm soil, water and wildlife.',
        13: 'Return old batteries for recycling (battery recycling or core return at the parts store). Never put a battery in the trash. The lead and acid are hazardous.',
        14: 'Ship as: Batteries, wet, filled with acid (UN2794).'
      },
      need: ['glasses', 'shield', 'nitrile', 'apron'],
      aid: { kind: 'eye', story: 'You tipped a battery and acid splashed up into your eye!' },
      waste: { item: 'battery', name: 'an old, leaking car battery', right: 'battery' }
    },
    degreaser: {
      short: 'parts degreaser', label: ['PARTS', 'DEGREASER'], shape: 'metalcan', body: '#2f6fb0', signal: 'WARNING', picts: ['flame', 'health', 'excl'],
      product: 'Benchmark Parts Washer Solvent (petroleum degreaser)',
      s: {
        1: 'Product: Benchmark Parts Washer Solvent (a made-up classroom product). Use: cleaning grease off parts in the parts washer.',
        2: 'WARNING. Flammable liquid and vapor. Harmful if swallowed: it can get into the lungs. Dries and cracks skin. Vapors can cause dizziness.',
        3: 'Petroleum solvent (mineral spirits).',
        4: 'Skin: take off soaked gloves or clothes. Wash with soap and water. ' + EYE4 + ' Swallowed: do NOT make the person throw up. Call Poison Control (' + POISON + ').',
        5: FIRE_B,
        6: 'Shut off sparks and flames. Soak up with absorbent. Keep it out of drains.',
        7: 'Keep the parts washer lid closed when not in use. Keep away from sparks and flames. Use with good airflow.',
        8: 'Eyes: safety glasses. ' + GLOVES8,
        9: 'Clear liquid with a kerosene-like smell. Flash point about 105°F.',
        11: 'Dries and cracks skin. Breathing vapors causes headache and dizziness.',
        12: 'Toxic to fish and water life.',
        13: 'Dirty solvent is HAZARDOUS WASTE: put it in the closed, labeled hazardous-waste drum for a licensed recycler. Do not mix it into the used-oil drum. Never pour it down a drain. Soaked rags go in a closed metal can.',
        14: 'Ship as: Petroleum distillates (UN1268).'
      },
      need: ['glasses', 'nitrile'],
      aid: { kind: 'skin', story: 'Degreaser soaked through a torn glove onto your hand.' },
      fire: true,
      waste: { item: 'bucket', name: 'a bucket of dirty degreaser from the parts washer', right: 'haz', color: '#6b5a3a' }
    },
    washer: {
      short: 'washer fluid concentrate', label: ['WASHER', 'FLUID'], shape: 'jug', body: '#3d8fe0', signal: 'DANGER', picts: ['flame', 'skull', 'health'],
      product: 'Clear Sky Windshield Washer Concentrate (methanol)',
      s: {
        1: 'Product: Clear Sky Windshield Washer Concentrate, -20°F (a made-up classroom product). Use: windshield washer tank.',
        2: 'DANGER. Highly flammable liquid and vapor. TOXIC if swallowed: can cause blindness or death. Harmful to the eyes and nerves.',
        3: 'Methanol (methyl alcohol), water, blue dye.',
        4: 'Swallowed: call Poison Control (' + POISON + ') or 911 RIGHT AWAY, even if the person seems fine (symptoms can start hours later). Do not make the person throw up unless they tell you to. Bring this SDS or the bottle. ' + EYE4,
        5: 'Class B fire (flammable liquid). It burns with a flame that is hard to see in daylight. Use ABC dry chemical, CO2 or alcohol-resistant foam.',
        6: 'Shut off sparks and flames. Soak up with absorbent.',
        7: 'Keep away from heat, sparks and flames. Keep the container closed and labeled. Store in a flammable-storage cabinet. Never put it in a drink bottle.',
        8: 'Eyes: safety glasses. Hands: nitrile gloves.',
        9: 'Blue liquid. Alcohol smell. Flash point about 60°F.',
        11: 'Methanol damages the nerve of the eye (blindness) and can kill.',
        12: 'Harmful to water life in large amounts.',
        13: 'Use it up in the car’s washer tank. Spilled or leftover product is hazardous waste. Never pour it on the ground or down a drain.',
        14: 'Ship as: Methanol solution (UN1230).'
      },
      need: ['glasses', 'nitrile'],
      aid: { kind: 'swallow', story: 'A classmate drank from a water bottle. Someone had filled it with washer fluid concentrate!' },
      handle: true
    }
  };
  var GEN = {
    10: 'Stable when stored the right way. Keep away from heat and strong oxidizers.',
    15: 'OSHA: this is a hazardous chemical under OSHA’s Hazard Communication rule. Your shop must keep this SDS where you can read it and train you on it. EPA: leftovers and waste must follow EPA waste rules (see Section 13).',
    16: 'Classroom example for Car Care Essentials. Not a real product. Revision date: 12/2026.'
  };

  /* ======== gear ======== */
  var GEAR = {
    glasses: { name: 'Safety glasses', slot: 'eyes' },
    shield: { name: 'Face shield', slot: 'face' },
    nitrile: { name: 'Nitrile gloves', slot: 'hands' },
    cloth: { name: 'Cloth mechanic’s gloves', slot: 'hands' },
    latex: { name: 'Latex gloves', slot: 'hands' },
    apron: { name: 'Rubber apron', slot: 'body' },
    muffs: { name: 'Ear muffs', slot: 'ears' },
    mask: { name: 'Dust mask', slot: 'mouth' }
  };
  var GEAR_ORDER = ['glasses', 'shield', 'nitrile', 'cloth', 'latex', 'apron', 'muffs', 'mask'];

  /* ======== first-aid stations ======== */
  var STATIONS = [
    { id: 'eyewash', name: 'Eye wash station', x: 200 },
    { id: 'sink', name: 'Sink with soap', x: 500 },
    { id: 'phone', name: 'Phone (Poison Control / 911)', x: 800 },
    { id: 'rag', name: 'Shop rags', x: 1100 },
    { id: 'air', name: 'Air hose', x: 1400 }
  ];
  var AID_RIGHT = { eye: 'eyewash', skin: 'sink', swallow: 'phone' };

  /* ======== waste spots ======== */
  var BINS = [
    { id: 'metal', name: ['Closed metal', 'rag can'], x: 230 },
    { id: 'oil', name: ['Used-oil', 'drum'], x: 430 },
    { id: 'coolant', name: ['Antifreeze', 'recycling'], x: 630 },
    { id: 'haz', name: ['Hazardous-', 'waste drum'], x: 830 },
    { id: 'battery', name: ['Battery', 'recycling'], x: 1030 },
    { id: 'trash', name: ['Trash', 'can'], x: 1230 },
    { id: 'drain', name: ['Floor', 'drain'], x: 1430 }
  ];
  var BIN_NAME = { metal: 'the closed metal rag can', oil: 'the used-oil drum', coolant: 'the antifreeze recycling container', haz: 'the hazardous-waste drum', battery: 'battery recycling', trash: 'the trash can', drain: 'the floor drain' };

  /* ======== extinguishers ======== */
  var EXT = [
    { id: 'water', cls: 'A', name: 'Water (Class A)', color: '#c9ced6', lbl: 'A' },
    { id: 'abc', cls: 'ABC', name: 'ABC dry chemical', color: '#d8282c', lbl: 'ABC' },
    { id: 'co2', cls: 'BC', name: 'CO2 (Class B and C)', color: '#d8282c', lbl: 'BC' },
    { id: 'd', cls: 'D', name: 'Class D (burning metals)', color: '#e6b800', lbl: 'D' },
    { id: 'k', cls: 'K', name: 'Class K (kitchen grease)', color: '#c9ced6', lbl: 'K' }
  ];

  /* ======== OSHA vs EPA cards ======== */
  var RULES = [
    ['osha', 'Every worker must be able to read the SDS for the chemicals they use.', 'Knowing the dangers of a chemical protects the WORKER. That is OSHA’s Hazard Communication rule.'],
    ['osha', 'The shop must have an eye wash station near strong chemicals.', 'An eye wash station protects the WORKER’s eyes. That is OSHA.'],
    ['osha', 'Workers must get safety glasses and gloves for the job.', 'PPE protects the WORKER on the job. That is OSHA.'],
    ['osha', 'Workers must be trained on the chemicals they use.', 'Training keeps WORKERS safe. That is OSHA.'],
    ['osha', 'The bench grinder must have its guard on.', 'Machine guards protect WORKERS from injury. That is OSHA.'],
    ['epa', 'Used oil must be recycled, never dumped.', 'Dumped oil pollutes water and soil: the ENVIRONMENT. That is the EPA.'],
    ['epa', 'Old antifreeze can’t go down the drain.', 'Drains lead to rivers and lakes: the ENVIRONMENT. That is the EPA.'],
    ['epa', 'Hazardous waste drums must be labeled and picked up by a licensed hauler.', 'Waste rules protect the ENVIRONMENT. That is the EPA.'],
    ['epa', 'Old car batteries must be recycled, not thrown in the trash.', 'Lead and acid in a landfill poison the ENVIRONMENT. That is the EPA.'],
    ['epa', 'Spray-painting booths must limit the fumes sent into the outside air.', 'Air pollution rules protect the ENVIRONMENT. That is the EPA.']
  ];

  /* ======== pictograms: drawn in a -50..50 box (original simple drawings) ======== */
  var PICT = {
    flame: [['path', { d: 'M -3,24 C -24,22 -26,2 -13,-12 C -13,-2 -7,2 -5,-4 C -7,-16 1,-26 7,-31 C 5,-18 23,-10 21,6 C 20,17 12,24 -3,24 Z', fill: '#111' }], ['rect', { x: -22, y: 27, width: 44, height: 5, fill: '#111' }]],
    excl: [['rect', { x: -5.5, y: -28, width: 11, height: 36, rx: 4, fill: '#111' }], ['circle', { cx: 0, cy: 19, r: 6.5, fill: '#111' }]],
    skull: [['path', { d: 'M -22,8 L 22,28 M 22,8 L -22,28', stroke: '#111', 'stroke-width': 7, 'stroke-linecap': 'round' }], ['circle', { cx: 0, cy: -10, r: 16, fill: '#111' }], ['rect', { x: -9, y: 0, width: 18, height: 11, rx: 3, fill: '#111' }], ['circle', { cx: -6, cy: -11, r: 4.5, fill: '#fff' }], ['circle', { cx: 6, cy: -11, r: 4.5, fill: '#fff' }]],
    corr: [['path', { d: 'M -26,-30 L -12,-16 M 26,-30 L 12,-16', stroke: '#111', 'stroke-width': 8, 'stroke-linecap': 'round' }], ['circle', { cx: -12, cy: -6, r: 3.2, fill: '#111' }], ['circle', { cx: -12, cy: 3, r: 3.2, fill: '#111' }], ['circle', { cx: 12, cy: -6, r: 3.2, fill: '#111' }], ['circle', { cx: 12, cy: 3, r: 3.2, fill: '#111' }],
      ['path', { d: 'M -30,14 H -4 V 22 H -10 L -14,18 L -18,22 H -30 Z', fill: '#111' }], ['path', { d: 'M 4,22 C 4,14 8,12 14,13 L 30,13 L 30,19 L 20,19 L 22,24 L 4,24 Z', fill: '#111' }], ['rect', { x: -34, y: 30, width: 68, height: 4, fill: '#111' }]],
    health: [['circle', { cx: 0, cy: -18, r: 9, fill: '#111' }], ['path', { d: 'M -20,28 C -20,4 -11,-6 0,-6 C 11,-6 20,4 20,28 Z', fill: '#111' }], ['path', { d: 'M 0,1 L 3,8 L 10,8 L 4.5,12.5 L 7,20 L 0,15.5 L -7,20 L -4.5,12.5 L -10,8 L -3,8 Z', fill: '#fff' }]]
  };
  var PICT_NAME = { flame: 'Flame: catches fire easily', excl: 'Exclamation mark: irritant or harmful', skull: 'Skull and crossbones: poison, can kill', corr: 'Corrosion: burns skin and eyes', health: 'Health hazard: long-term harm to the body' };
  function attrStr(a) { return Object.keys(a).map(function (k) { return k + '="' + a[k] + '"'; }).join(' '); }
  function pictoStr(kind, size) {
    return '<svg viewBox="-56 -56 112 112" width="' + size + '" height="' + size + '" role="img" aria-label="' + PICT_NAME[kind] + '"><polygon points="0,-50 50,0 0,50 -50,0" fill="#fff" stroke="#d11a1a" stroke-width="7" stroke-linejoin="round"/>' +
      PICT[kind].map(function (p) { return '<' + p[0] + ' ' + attrStr(p[1]) + '/>'; }).join('') + '</svg>';
  }

  function css() {
    if (document.getElementById('sds-css')) return;
    var s = document.createElement('style'); s.id = 'sds-css';
    s.textContent =
      '.sds-grid{display:grid;grid-template-columns:1fr;gap:12px}@media (min-width:1000px){.sds-grid.open{grid-template-columns:minmax(0,3fr) minmax(300px,2fr)}}' +
      '.sds-grid>.simwrap{align-self:start}' +
      '.sds-sheet{position:relative;background:#fbfaf4;color:#1c1d22;border-radius:12px;border:3px solid #f5c537;max-height:340px;overflow:auto;font-size:15px;line-height:1.4}' +
      '@media (min-width:1000px){.sds-grid.open .sds-sheetbox{position:relative;min-height:0}.sds-grid.open .sds-sheet{position:absolute;top:0;left:0;right:0;bottom:0;max-height:none}}' +
      '.sds-head{position:sticky;top:0;z-index:1;background:#f5c537;color:#2a1f00;padding:8px 12px}.sds-head b{font-size:17px;letter-spacing:.5px}.sds-head .sds-prod{font-weight:700;font-size:15px}' +
      '.sds-picts{display:flex;gap:4px;align-items:center;margin-top:4px;flex-wrap:wrap}.sds-sig{font-weight:900;color:#b3000c;margin-left:6px}' +
      '.sds-sec{padding:8px 12px;border-top:1px solid #d9d6c8}.sds-sec h4{margin:0 0 3px;font-size:15px;color:#7a1020}.sds-sec p{margin:0}.sds-sec .say{padding:2px 8px;font-size:13px;margin-top:4px;border-color:#2f7fe0;color:#0b3a66;background:#e3effc}.sds-sec .say:hover{background:#cfe3fa}' +
      '.sds-sec.sds-hl{background:#fff1a8;box-shadow:inset 6px 0 0 #e0a800}' +
      '.sds-secref{display:inline-block;margin-top:4px;background:#f5c537;color:#2a1f00;border-radius:8px;padding:1px 8px;font-weight:700;font-size:15px}' +
      '.sds-svg .sds-it,.sds-svg .sds-tgt,.sds-svg .sds-can{cursor:grab}.sds-svg .sds-tgt,.sds-svg .sds-can{cursor:pointer}' +
      '.sds-svg :focus{outline:none}.sds-foc{fill:none;stroke:none;pointer-events:none}.sds-svg :focus>.sds-foc,.sds-svg .sel>.sds-foc{stroke:#ffcf33;stroke-width:7;stroke-dasharray:16 10}' +
      '.sds-zone{fill:rgba(255,225,77,.12);stroke:#ffcf33;stroke-width:5;stroke-dasharray:14 10;opacity:0;transition:opacity .2s}' +
      '.sds-svg.dragging .sds-zone,.sds-svg.picking .sds-zone{opacity:.7}.sds-zone.near{opacity:1!important;fill:rgba(255,225,77,.32);stroke-width:8}' +
      '.sds-lbl{font:800 30px system-ui,sans-serif;fill:#1d2030;pointer-events:none}.sds-sm{font:700 24px system-ui,sans-serif;fill:#1d2030;pointer-events:none}' +
      '.sds-wlbl{font:800 30px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:7px;paint-order:stroke;pointer-events:none}' +
      '.sds-card{font:700 32px system-ui,sans-serif;fill:#1d2030;pointer-events:none}' +
      '.sds-flick{transform-box:fill-box;transform-origin:50% 100%;animation:sdsflick .5s ease-in-out infinite alternate}@keyframes sdsflick{to{transform:scale(1.07,.9)}}' +
      '.sds-pick{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}' +
      '.sds-end ul{margin:6px 0 0;padding-left:20px}' +
      '@media (prefers-reduced-motion:reduce){.sds-flick{animation:none}.sds-zone{transition:none}}';
    document.head.appendChild(s);
  }

  CC.sims.sds = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, sfx = F.sfx, rnd = F.rnd;
    var st = {};

    /* ---- page parts (built with createElement so refs are kept) ---- */
    box.innerHTML = '';
    function div(cls, parent) { var d = document.createElement('div'); d.className = cls; d.setAttribute('class', cls); parent.appendChild(d); return d; }
    var bar = div('simbar', box), stepEl = div('simstep', bar), stats = div('simstats', bar);
    var grid = div('sds-grid', box), wrap = div('simwrap', grid), sheetBox = div('sds-sheetbox', grid), sheet = div('sds-sheet', sheetBox);
    var svg = mk('svg', { class: 'sim sds-svg', viewBox: '0 0 1600 1000', 'aria-label': 'An auto shop scene' }, wrap);
    var fb = div('simfb', box), act = div('actions', box);
    sheetBox.style.display = 'none';

    /* ---- helpers ---- */
    function plain(h) { return String(h).replace(/<(br|li|\/li|div|\/div|ul|\/ul)[^>]*>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim(); }
    function esc(s) { return ui.esc(s); }
    function step(msg) { stepEl.innerHTML = '<b>' + esc(msg) + '</b> ' + ui.sayBtn(msg); }
    /* the yellow glow on what to touch now (st.glowEls = this step's set; picking an item glows the targets for a moment) */
    function glowSet(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e && e.classList) e.classList.add('cc-next'); });
    }
    function nextOn(els) { st.glowEls = els || []; glowSet(st.glowEls); }
    function btnStep(sel, msg) { var b = act.querySelector(sel); nextOn(b ? [b] : []); step(msg); }
    function itemEls(list) { return list.filter(function (it) { return it && !it.locked; }).map(function (it) { return it.g; }); }
    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    function showStats() {
      var n = 0; Object.keys(st.done || {}).forEach(function () { n++; });
      stats.innerHTML = '<span>' + (st.phase === 'sort' || st.phase === 'end' ? 'OSHA or EPA?' : 'Chemicals done: ' + n + ' / 3') + '</span><span>Mistakes: ' + st.mistakes + '</span>';
    }
    function chem() { return CHEMS[st.cur]; }
    function secText(c, n) { return (c.s && c.s[n]) || GEN[n] || ''; }
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function tween(ms, fn, done) {
      if (RM) ms = 1;
      var t0 = performance.now();
      (function f(now) { var k = Math.min(1, Math.max(0, (now - t0) / ms)); fn(k); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(t0);
    }
    function txt(parent, x, y, s, cls, attrs) { var a = { x: x, y: y, class: cls || 'sds-lbl', 'text-anchor': 'middle' }; for (var k in attrs || {}) a[k] = attrs[k]; var t = mk('text', a, parent); t.textContent = s; return t; }
    function wrapLines(s, n) { var w = s.split(' '), lines = [], cur = ''; w.forEach(function (x) { if ((cur + ' ' + x).trim().length > n && cur) { lines.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); }); if (cur) lines.push(cur); return lines; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function setWord(word) { var t = st.fx.querySelector('.boomtxt'); if (t) t.textContent = word; }

    /* ---- the SDS sheet ---- */
    function openSheet() {
      var c = chem();
      var h = '<div class="sds-head"><b>SAFETY DATA SHEET (SDS)</b><div class="sds-prod">' + esc(c.product) + '</div>' +
        '<div class="sds-picts">' + c.picts.map(function (p) { return pictoStr(p, 40); }).join('') + '<span class="sds-sig">' + c.signal + '</span></div></div>';
      for (var n = 1; n <= 16; n++) {
        var t = secText(c, n);
        if (n === 2) t += ' Pictograms: ' + c.picts.map(function (p) { return PICT_NAME[p]; }).join('; ') + '.';
        h += '<section class="sds-sec" id="sds-s' + n + '"><h4>Section ' + n + ': ' + esc(SEC_T[n]) + '</h4><p>' + esc(t) + '</p>' + ui.sayBtn('Section ' + n + ', ' + SEC_T[n] + '. ' + t, 'Read') + '</section>';
      }
      sheet.innerHTML = h; sheetBox.style.display = ''; grid.classList.add('open'); sheet.scrollTop = 0;
    }
    function closeSheet() { sheet.innerHTML = ''; sheetBox.style.display = 'none'; grid.classList.remove('open'); }
    function sheetTop() { [].forEach.call(sheet.querySelectorAll('.sds-sec'), function (e) { e.classList.remove('sds-hl'); }); sheet.scrollTop = 0; }
    function hl(sec) {
      [].forEach.call(sheet.querySelectorAll('.sds-sec'), function (e) { e.classList.remove('sds-hl'); });
      var el = sheet.querySelector('#sds-s' + sec); if (!el) return;
      el.classList.add('sds-hl');
      try { sheet.scrollTop = Math.max(0, el.offsetTop - 70); } catch (e) {}
    }
    function secRef(sec) { return '<span class="sds-secref">📄 SDS Section ' + sec + ': ' + esc(SEC_PLAIN[sec] || SEC_T[sec]) + '</span>'; }
    /* a wrong answer: title, why, right move, the section that had it */
    function wrong(title, why, right, sec, text) {
      st.mistakes++; showStats(); if (sec) hl(sec);
      var html = '<b>✗ ' + title + '</b> ' + why + ' <div class="rightans">' + right + (sec ? '<br>' + secRef(sec) : '') + '</div>';
      say(html, 'bad', text || (plain(title + ' ' + why + ' ' + right) + (sec ? ' The answer is in SDS Section ' + sec + ', ' + (SEC_PLAIN[sec] || SEC_T[sec]) + '.' : '')));
    }
    function good(html) { say('<b>✓</b> ' + html, 'good'); }
    /* a dramatic mistake: animation first, then the why and a Try again button */
    function disaster(anim, title, why, right, sec) {
      st.busy = true; st.mistakes++; st.disasters++; showStats(); if (sec) hl(sec);
      anim();
      setTimeout(function () {
        var html = '<b>' + title + '</b> ' + why + ' <div class="rightans">' + right + (sec ? '<br>' + secRef(sec) : '') + '</div>';
        fb.innerHTML = '<div class="msg bad boommsg">' + html + '</div>' + ui.sayBtn(plain(title + ' ' + why + ' ' + right) + (sec ? ' The answer is in SDS Section ' + sec + '.' : ''), 'Read why');
        act.innerHTML = '<button class="btn primary sds-again">Try again</button>';
        act.querySelector('.sds-again').onclick = function () { st.busy = false; act.innerHTML = ''; runTask(); };
        btnStep('.sds-again', 'Tap Try again below the picture.');
      }, RM ? 300 : 1500);
    }

    /* ---- scene setup ---- */
    function scene(label, wall, floor) {
      ui.stopTalk(); svg.innerHTML = ''; st.sel = null; st.items1 = null; st.targets = []; svg.classList.remove('dragging', 'picking');
      svg.setAttribute('aria-label', label);
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: wall || '#d7dbe2' }, svg);
      mk('rect', { x: 0, y: 820, width: 1600, height: 180, fill: floor || '#9aa0a8' }, svg);
      mk('rect', { x: 0, y: 816, width: 1600, height: 8, fill: '#7d838c' }, svg);
      st.bg = mk('g', {}, svg); st.tg = mk('g', {}, svg); st.items = mk('g', {}, svg); st.fx = mk('g', {}, svg);
    }

    /* ---- drag / tap / keyboard kit ----
       items: {g, x, y, hx, hy}  targets: {id, x, y, w, h, el} ; drop(item, target) decides what happens. */
    function place(it, x, y) { it.x = x; it.y = y; it.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
    function goHome(it) { var fx = it.x, fy = it.y; tween(320, function (k) { var e = 1 - Math.pow(1 - k, 3); place(it, fx + (it.hx - fx) * e, fy + (it.hy - fy) * e); }); }
    function unsel() { var had = !!st.sel; if (st.sel) st.sel.g.classList.remove('sel'); st.sel = null; svg.classList.remove('picking'); if (had) glowSet(st.glowEls); }
    function hitTarget(x, y) {
      var r = null; (st.targets || []).forEach(function (t) { if (x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h) r = t; }); return r;
    }
    function nearOff() { (st.targets || []).forEach(function (t) { if (t.zone) t.zone.classList.remove('near'); }); }
    function addTarget(t) {
      st.targets.push(t);
      t.el.setAttribute('class', 'sds-tgt'); t.el.setAttribute('tabindex', 0); t.el.setAttribute('role', 'button'); t.el.setAttribute('aria-label', t.label);
      t.zone = mk('rect', { x: t.x, y: t.y, width: t.w, height: t.h, rx: 18, class: 'sds-zone' }, t.el);
      mk('rect', { x: t.x - 4, y: t.y - 4, width: t.w + 8, height: t.h + 8, rx: 20, class: 'sds-foc' }, t.el);
      var hit = function () {
        if (st.busy || st.frozen) return;
        if (!st.sel) { if (st.items1) { var only = st.items1; st.drop(only, t); return; } return say('First pick up the thing to move: drag it, or tap it, then tap here.', ''); }
        var it = st.sel; unsel(); st.drop(it, t);
      };
      t.el.addEventListener('click', hit);
      t.el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
    }
    function addItem(it, label) {
      it.g.setAttribute('class', 'sds-it'); it.g.setAttribute('tabindex', 0); it.g.setAttribute('role', 'button'); it.g.setAttribute('aria-label', label + '. Drag it, or press Enter and then pick where it goes.');
      place(it, it.x, it.y); it.hx = it.hx === undefined ? it.x : it.hx; it.hy = it.hy === undefined ? it.y : it.hy;
      var grab = null;
      function pick() {
        if (st.sel === it) return unsel();
        unsel(); st.sel = it; it.g.classList.add('sel'); svg.classList.add('picking');
        glowSet((st.targets || []).map(function (t) { return t.el; }));
        say('Picked up: ' + esc(label) + '. Now tap (or press Enter on) where it goes.', '', 'Picked up ' + label + '. Now tap where it goes.');
      }
      it.g.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !st.busy && !st.frozen && !it.locked) { e.preventDefault(); pick(); } });
      it.g.addEventListener('pointerdown', function (ev) {
        if (st.busy || st.frozen || it.locked) return;
        ev.preventDefault(); F.audio();
        var p = toSvg(ev); grab = [p.x - it.x, p.y - it.y, it.x, it.y];
        st.items.appendChild(it.g);
        try { it.g.setPointerCapture(ev.pointerId); } catch (e) {}
        svg.classList.add('dragging');
      });
      it.g.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev); place(it, p.x - grab[0], p.y - grab[1]);
        var t = hitTarget(p.x, p.y); nearOff(); if (t && t.zone) t.zone.classList.add('near');
      });
      function up(ev) {
        if (!grab) return; var g0 = grab; grab = null; svg.classList.remove('dragging'); nearOff();
        if (Math.hypot(it.x - g0[2], it.y - g0[3]) < 12) { place(it, g0[2], g0[3]); return pick(); }
        var p = ev && ev.clientX !== undefined ? toSvg(ev) : { x: it.x, y: it.y };
        var t = hitTarget(p.x, p.y);
        if (!t) return goHome(it);
        unsel(); st.drop(it, t);
      }
      it.g.addEventListener('pointerup', up); it.g.addEventListener('pointercancel', function () { if (grab) { grab = null; svg.classList.remove('dragging'); goHome(it); } });
      return it;
    }

    /* ======== drawings ======== */
    function picto(kind, x, y, s, parent) {
      var g = mk('g', { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }, parent);
      mk('polygon', { points: '0,-50 50,0 0,50 -50,0', fill: '#fff', stroke: '#d11a1a', 'stroke-width': 7, 'stroke-linejoin': 'round' }, g);
      PICT[kind].forEach(function (p) { mk(p[0], p[1], g); });
      return g;
    }
    function label(c, g, x, y, w, h) {
      mk('rect', { x: x, y: y, width: w, height: h, rx: 6, fill: '#fff', stroke: '#9aa0a8', 'stroke-width': 2 }, g);
      var fs = function (t) { return Math.min(22, Math.floor((w - 12) / (t.length * 0.66))); };
      txt(g, x + w / 2, y + 28, c.label[0], 'sds-sm', { style: 'font-size:' + fs(c.label[0]) + 'px' });
      txt(g, x + w / 2, y + 52, c.label[1], 'sds-sm', { style: 'font-size:' + fs(c.label[1]) + 'px' });
      txt(g, x + w / 2, y + 74, c.signal, 'sds-sm', { style: 'font-size:15px;fill:#b3000c' });
      var n = c.picts.length, ps = Math.min(0.5, (w - 8) / (n * 104));
      c.picts.forEach(function (p, i) { picto(p, x + w / 2 + (i - (n - 1) / 2) * 104 * ps, y + 86 + 52 * ps, ps, g); });
    }
    function drawContainer(c, g) {
      switch (c.shape) {
        case 'aerosol':
          mk('rect', { x: -55, y: -270, width: 110, height: 262, rx: 10, fill: c.body }, g);
          mk('path', { d: 'M -55,-262 Q 0,-312 55,-262 Z', fill: '#b9bec6' }, g);
          mk('rect', { x: -28, y: -320, width: 56, height: 36, rx: 8, fill: '#f1f1f1', stroke: '#9aa0a8', 'stroke-width': 2 }, g);
          mk('rect', { x: -6, y: -332, width: 26, height: 14, rx: 3, fill: '#333' }, g);
          mk('rect', { x: -55, y: -14, width: 110, height: 14, rx: 4, fill: '#b9bec6' }, g);
          label(c, g, -48, -236, 96, 176); break;
        case 'jug':
          mk('path', { d: 'M -80,-250 Q -80,-290 -40,-290 L 60,-290 Q 82,-290 82,-260 L 82,0 L -80,0 Z', fill: c.body, stroke: 'rgba(0,0,0,.25)', 'stroke-width': 3 }, g);
          mk('path', { d: 'M 20,-290 Q 20,-330 52,-330 Q 82,-330 82,-290', fill: 'none', stroke: c.body, 'stroke-width': 18 }, g);
          mk('rect', { x: -60, y: -318, width: 44, height: 30, rx: 5, fill: '#222' }, g);
          label(c, g, -68, -236, 136, 180); break;
        case 'oiljug':
          mk('rect', { x: -90, y: -240, width: 180, height: 240, rx: 22, fill: c.body }, g);
          mk('rect', { x: -70, y: -270, width: 40, height: 34, rx: 6, fill: '#c8a400' }, g);
          mk('path', { d: 'M 20,-240 Q 20,-280 55,-280 Q 90,-280 90,-240', fill: 'none', stroke: c.body, 'stroke-width': 18 }, g);
          label(c, g, -72, -214, 144, 176); break;
        case 'bottle':
          mk('rect', { x: -60, y: -250, width: 120, height: 250, rx: 16, fill: c.body, stroke: '#a7aab2', 'stroke-width': 3 }, g);
          mk('rect', { x: -22, y: -290, width: 44, height: 44, rx: 6, fill: '#e3e2da', stroke: '#a7aab2', 'stroke-width': 3 }, g);
          mk('rect', { x: -26, y: -310, width: 52, height: 26, rx: 6, fill: '#1c1c22' }, g);
          label(c, g, -54, -226, 108, 180); break;
        case 'metalcan':
          mk('rect', { x: -78, y: -270, width: 156, height: 270, rx: 6, fill: c.body, stroke: '#1d4a78', 'stroke-width': 3 }, g);
          mk('rect', { x: -82, y: -278, width: 164, height: 14, rx: 4, fill: '#9aa3ad' }, g);
          mk('path', { d: 'M 40,-278 L 50,-318 L 70,-318 L 64,-278 Z', fill: '#9aa3ad' }, g);
          label(c, g, -66, -238, 132, 180); break;
      }
    }
    function drawBinder(parent, x, y) {
      var g = mk('g', {}, parent);
      mk('rect', { x: x, y: y, width: 190, height: 230, rx: 10, fill: '#f5c537', stroke: '#9a7700', 'stroke-width': 4 }, g);
      mk('rect', { x: x + 6, y: y + 10, width: 24, height: 210, rx: 6, fill: '#e0ad1c' }, g);
      txt(g, x + 108, y + 92, 'SDS', 'sds-lbl', { style: 'font-size:56px;fill:#2a1f00' });
      txt(g, x + 108, y + 132, 'Safety Data', 'sds-sm', { style: 'font-size:22px;fill:#2a1f00' });
      txt(g, x + 108, y + 158, 'Sheets', 'sds-sm', { style: 'font-size:22px;fill:#2a1f00' });
      mk('rect', { x: x + 80, y: y - 14, width: 56, height: 18, rx: 4, fill: '#555' }, g);
      return g;
    }
    function worker(parent, x, y) { /* front view; (x, y) = feet. returns slot points */
      var g = mk('g', { transform: 'translate(' + x + ',' + y + ')' }, parent);
      var SK = '#c58c62';
      mk('ellipse', { cx: 0, cy: 4, rx: 150, ry: 18, fill: '#000', opacity: 0.18 }, g);
      mk('path', { d: 'M -70,-330 L 70,-330 L 66,-20 L 12,-20 L 6,-200 L -6,-200 L -12,-20 L -66,-20 Z', fill: '#3d5a80' }, g);
      [-1, 1].forEach(function (sd) { mk('path', { d: 'M ' + sd * 12 + ',-26 h ' + sd * 60 + ' q ' + sd * 20 + ',4 ' + sd * 20 + ',24 v 4 h ' + -sd * 80 + ' z', fill: '#4a3424' }, g); });
      mk('path', { d: 'M -30,-560 L -95,-548 Q -112,-540 -112,-515 L -100,-320 L 100,-320 L 112,-515 Q 112,-540 95,-548 L 30,-560 Q 0,-540 -30,-560 Z', fill: '#8a98aa' }, g);
      [-1, 1].forEach(function (sd) { mk('path', { d: 'M ' + sd * 105 + ',-535 L ' + sd * 140 + ',-330', stroke: '#8a98aa', 'stroke-width': 40, 'stroke-linecap': 'round' }, g); mk('path', { d: 'M ' + sd * 132 + ',-400 L ' + sd * 142 + ',-325', stroke: SK, 'stroke-width': 30, 'stroke-linecap': 'round' }, g); mk('circle', { cx: sd * 143, cy: -306, r: 22, fill: SK }, g); });
      mk('rect', { x: -18, y: -585, width: 36, height: 32, fill: SK }, g);
      mk('circle', { cx: 0, cy: -650, r: 66, fill: SK }, g);
      mk('path', { d: 'M -68,-650 Q -70,-728 0,-730 Q 70,-728 68,-650 Q 52,-694 0,-696 Q -40,-696 -68,-650 Z', fill: '#2e1d12' }, g);
      mk('circle', { cx: -66, cy: -646, r: 12, fill: SK }, g); mk('circle', { cx: 66, cy: -646, r: 12, fill: SK }, g);
      mk('circle', { cx: -23, cy: -656, r: 7, fill: '#1c1c22' }, g); mk('circle', { cx: 23, cy: -656, r: 7, fill: '#1c1c22' }, g);
      mk('path', { d: 'M -18,-618 q 18,12 36,0', fill: 'none', stroke: '#6e3b24', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      return g;
    }
    function glove(g, color, x, y, s, flip) {
      var h = mk('g', { transform: 'translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')' }, g);
      mk('rect', { x: -26, y: -10, width: 52, height: 56, rx: 14, fill: color, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 2 }, h);
      [-18, -6, 6, 18].forEach(function (fx, i) { mk('rect', { x: fx - 5.5, y: -40 + (i === 0 || i === 3 ? 8 : 0), width: 11, height: 38, rx: 5.5, fill: color, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 2 }, h); });
      mk('rect', { x: -44, y: 4, width: 26, height: 11, rx: 5.5, fill: color, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 2, transform: 'rotate(-35 -26 10)' }, h);
      mk('rect', { x: -28, y: 40, width: 56, height: 22, rx: 6, fill: color, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 2 }, h);
      return h;
    }
    var GLOVE_C = { nitrile: '#3d7be0', cloth: '#c9b48a', latex: '#efe2c4' };
    function gearIcon(id, g) {
      switch (id) {
        case 'glasses': mk('rect', { x: -60, y: -22, width: 52, height: 38, rx: 12, fill: 'rgba(190,230,255,.6)', stroke: '#222', 'stroke-width': 5 }, g); mk('rect', { x: 8, y: -22, width: 52, height: 38, rx: 12, fill: 'rgba(190,230,255,.6)', stroke: '#222', 'stroke-width': 5 }, g); mk('path', { d: 'M -8,-8 h 16 M -60,-14 l -14,-6 M 60,-14 l 14,-6', stroke: '#222', 'stroke-width': 5 }, g); txt(g, 0, 42, 'Z87', 'sds-sm', { style: 'font-size:18px' }); break;
        case 'shield': mk('rect', { x: -52, y: -62, width: 104, height: 16, rx: 6, fill: '#2d3640' }, g); mk('path', { d: 'M -54,-48 L -46,40 Q 0,60 46,40 L 54,-48 Z', fill: 'rgba(190,230,255,.55)', stroke: '#6f8597', 'stroke-width': 4 }, g); break;
        case 'nitrile': case 'cloth': case 'latex':
          glove(g, GLOVE_C[id], -24, -6, 0.9, false); glove(g, GLOVE_C[id], 24, 0, 0.9, true);
          if (id === 'cloth') { mk('rect', { x: -48, y: 36, width: 96, height: 12, fill: '#a33', opacity: 0.8 }, g); }
          break;
        case 'apron': mk('path', { d: 'M -28,-70 L 28,-70 L 34,-30 L 56,-20 L 52,70 L -52,70 L -56,-20 L -34,-30 Z', fill: '#2f5d3a', stroke: '#1c3a24', 'stroke-width': 3 }, g); mk('path', { d: 'M -28,-70 Q 0,-100 28,-70', fill: 'none', stroke: '#1c3a24', 'stroke-width': 5 }, g); break;
        case 'muffs': mk('path', { d: 'M -46,10 Q -48,-60 0,-60 Q 48,-60 46,10', fill: 'none', stroke: '#333', 'stroke-width': 9 }, g); mk('rect', { x: -66, y: -14, width: 34, height: 56, rx: 14, fill: '#f2b705', stroke: '#333', 'stroke-width': 3 }, g); mk('rect', { x: 32, y: -14, width: 34, height: 56, rx: 14, fill: '#f2b705', stroke: '#333', 'stroke-width': 3 }, g); break;
        case 'mask': mk('path', { d: 'M -46,-10 Q 0,-60 46,-10 Q 40,40 0,44 Q -40,40 -46,-10 Z', fill: '#f4f4f4', stroke: '#999', 'stroke-width': 3 }, g); mk('path', { d: 'M -46,-6 L -70,-26 M 46,-6 L 70,-26', stroke: '#999', 'stroke-width': 4 }, g); break;
      }
    }
    function flames(parent, x, y, s) {
      var g = mk('g', { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }, parent);
      [[-60, 0.8, '#ff6a00'], [60, 0.85, '#ff6a00'], [0, 1.2, '#ff8a1c'], [0, 0.75, '#ffd23c']].forEach(function (f) {
        mk('path', { class: 'sds-flick', d: 'M 0,0 C -60,-10 -70,-90 -20,-160 C -10,-110 20,-120 10,-200 C 70,-140 80,-40 40,0 Z', fill: f[2], transform: 'translate(' + f[0] + ',0) scale(' + f[1] + ')' }, g);
      });
      return g;
    }

    /* ======== the shelf ======== */
    function newGame() {
      var keys = Object.keys(CHEMS), pick;
      for (var tries = 0; tries < 50; tries++) {
        pick = keys.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 3);
        var eye = pick.some(function (k) { return CHEMS[k].aid.kind === 'eye'; });
        var hot = pick.some(function (k) { return CHEMS[k].fire || CHEMS[k].handle; });
        if (eye && hot) break;
      }
      /* a Class B fire task at least once: give it to a flammable one if nobody has it */
      st = { chems: pick, done: {}, cur: null, mistakes: 0, disasters: 0, phase: 'shelf', extraFire: null, log: [] };
      if (!pick.some(function (k) { return CHEMS[k].fire; })) st.extraFire = pick.filter(function (k) { return ['brake', 'washer'].indexOf(k) >= 0; })[0] || null;
      act.innerHTML = ''; fb.innerHTML = '';
      shelf();
    }
    function shelf() {
      st.phase = 'shelf'; st.cur = null; closeSheet(); showStats();
      scene('A shop shelf with three chemicals and a yellow SDS binder on the wall', '#cfd5dd');
      st.targets = []; st.items1 = null;
      var bg = st.bg;
      /* shelf unit */
      mk('rect', { x: 120, y: 120, width: 1110, height: 380, fill: '#6b4f33' }, bg);
      mk('rect', { x: 140, y: 140, width: 1070, height: 340, fill: '#8b6a48' }, bg);
      mk('rect', { x: 110, y: 478, width: 1130, height: 30, rx: 4, fill: '#4e3722' }, bg);
      txt(bg, 675, 104, 'CHEMICAL SHELF', 'sds-lbl', { style: 'font-size:34px' });
      /* workbench */
      mk('rect', { x: 330, y: 760, width: 940, height: 34, rx: 6, fill: '#5d6b7a' }, bg);
      mk('rect', { x: 360, y: 794, width: 26, height: 140, fill: '#46525e' }, bg); mk('rect', { x: 1214, y: 794, width: 26, height: 140, fill: '#46525e' }, bg);
      txt(bg, 800, 860, 'WORKBENCH', 'sds-sm', { style: 'fill:#3a434e' });
      /* SDS binder on its hook */
      st.binderG = drawBinder(bg, 1330, 170);
      mk('rect', { x: 1318, y: 150, width: 214, height: 8, rx: 4, fill: '#555' }, bg);
      txt(bg, 1425, 450, 'SDS binder', 'sds-sm');
      var bx = mk('g', { class: 'sds-tgt', tabindex: 0, role: 'button', 'aria-label': 'The yellow SDS binder. Open the safety data sheet.' }, st.tg);
      bx.appendChild(st.binderG); st.binderBtn = bx;
      mk('rect', { x: 1316, y: 150, width: 218, height: 262, rx: 16, class: 'sds-foc' }, bx);
      bx.addEventListener('click', function () { binder(); });
      bx.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); binder(); } });
      st.drop = function () {};
      st.cans = {};
      st.chems.forEach(function (k, i) {
        var c = CHEMS[k], g = mk('g', { class: 'sds-can', tabindex: 0, role: 'button', 'aria-label': cap(c.short) + (st.done[k] ? ' (done)' : '') }, st.items);
        var x = 300 + i * 375, y = 478;
        drawContainer(c, g);
        mk('rect', { x: -110, y: -350, width: 220, height: 360, rx: 14, class: 'sds-foc' }, g);
        g.setAttribute('transform', 'translate(' + x + ',' + y + ')');
        if (st.done[k]) { g.setAttribute('opacity', 0.45); txt(st.fx, x, y - 140, '✓', 'sds-wlbl', { style: 'font-size:110px;fill:#3ecf8e' }); }
        st.cans[k] = { g: g, x: x, y: y };
        var go = function () { pickCan(k); };
        g.addEventListener('click', go);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
      var n = Object.keys(st.done).length;
      step(n ? 'Tap the next chemical on the shelf.' : 'Tap a chemical on the shelf.');
      nextOn(st.chems.filter(function (k) { return !st.done[k]; }).map(function (k) { return st.cans[k].g; }));
    }
    function pickCan(k) {
      if (st.busy || st.phase !== 'shelf' && st.phase !== 'bench') return;
      if (st.done[k]) return say('You already finished the ' + esc(CHEMS[k].short) + '. Pick one without a check mark.', '');
      if (st.cur && st.cur !== k) { var old = st.cans[st.cur]; old.g.setAttribute('transform', 'translate(' + old.x + ',' + old.y + ')'); }
      st.cur = k; st.phase = 'bench'; sfx.click();
      var cn = st.cans[k], fx = cn.x, fy = cn.y;
      tween(450, function (q) { var e = 1 - Math.pow(1 - q, 3); cn.g.setAttribute('transform', 'translate(' + (fx + (800 - fx) * e) + ',' + (fy + (760 - fy) * e - Math.sin(q * Math.PI) * 120) + ')'); });
      step('Tap the yellow SDS binder on the wall.');
      nextOn([st.binderBtn]);
      say('You took the <b>' + esc(chem().short) + '</b> to the bench. Before you use any chemical, read its <b>SDS</b> (Safety Data Sheet, also called MSDS). Every chemical in the shop has one.', '');
    }
    function binder() {
      if (st.busy || st.phase === 'tasks') return;
      if (st.phase !== 'bench') return say('Pick a chemical first. Then find its sheet in the binder.', '');
      sfx.clip(); openSheet(); hl(2);
      var c = chem();
      st.tasks = ['ppe', 'aid'];
      if (c.handle) st.tasks.push('handle');
      if (c.fire || st.extraFire === st.cur) st.tasks.push('fire');
      if (c.waste) st.tasks.push('waste');
      st.ti = 0; st.phase = 'tasks';
      say('<b>📄 The SDS is open.</b> It has 16 numbered sections. Section 2 shows the dangers: <b>' + c.signal + '</b> means ' + (c.signal === 'DANGER' ? 'the more serious hazard.' : 'a less serious (but real) hazard.') + ' The red diamonds are pictograms. Use the sheet to do each job.', 'good');
      act.innerHTML = '<button class="btn primary sds-go">Start the first job</button>';
      act.querySelector('.sds-go').onclick = function () { act.innerHTML = ''; runTask(); };
      btnStep('.sds-go', 'Read Section 2, then tap Start the first job below.');
    }
    function runTask() {
      st.busy = false; st.frozen = false; unsel();
      var t = st.tasks[st.ti];
      if (!t) return chemDone();
      sheetTop();
      ({ ppe: taskPPE, aid: taskAid, handle: taskHandle, fire: taskFire, waste: taskWaste })[t]();
      showStats();
    }
    function next(btnText) {
      st.frozen = true; unsel();
      act.innerHTML = '<button class="btn primary sds-next">' + (btnText || 'Next job') + ' →</button>';
      act.querySelector('.sds-next').onclick = function () { act.innerHTML = ''; st.ti++; runTask(); };
      btnStep('.sds-next', 'Tap ' + (btnText || 'Next job') + ' below the picture.');
    }
    function chemDone() {
      st.done[st.cur] = true; st.log.push(st.cur);
      var n = Object.keys(st.done).length;
      if (n >= 3) return sortTask();
      good('Done with the <b>' + esc(chem().short) + '</b>. ' + (3 - n) + ' to go.');
      shelf();
    }

    /* ======== Section 8: PPE ======== */
    function taskPPE() {
      var c = chem();
      scene('A worker and a tray of safety gear');
      step('Drag the gear Section 8 lists onto the worker.');
      st.on = {}; st.targets = []; st.items1 = null;
      var tray = st.bg;
      mk('rect', { x: 820, y: 110, width: 740, height: 690, rx: 20, fill: '#eef0f4', stroke: '#b5bcc6', 'stroke-width': 4 }, tray);
      txt(tray, 1190, 160, 'Safety gear', 'sds-lbl');
      st.wk = worker(st.bg, 400, 930);
      txt(st.bg, 400, 110, 'Working with: ' + c.short, 'sds-lbl', { style: 'font-size:28px' });
      st.worn = mk('g', {}, svg);
      svg.insertBefore ? svg.insertBefore(st.worn, st.items) : 0;
      addTarget({ id: 'worker', x: 190, y: 160, w: 420, h: 780, el: mk('g', {}, st.tg), label: 'The worker. Put gear here.' });
      st.gear = {};
      GEAR_ORDER.forEach(function (id, i) {
        var col = i % 4, row = Math.floor(i / 4), x = 915 + col * 183, y = 300 + row * 260;
        var cell = mk('g', {}, tray);
        mk('rect', { x: x - 82, y: y - 100, width: 164, height: 220, rx: 14, fill: '#fff', stroke: '#c9ced6', 'stroke-width': 3 }, cell);
        wrapLines(GEAR[id].name, 14).forEach(function (l, j) { txt(cell, x, y + 84 + j * 24, l, 'sds-sm', { style: 'font-size:20px' }); });
        var g = mk('g', {}, st.items);
        mk('rect', { x: -80, y: -96, width: 160, height: 166, rx: 12, fill: 'transparent' }, g);
        gearIcon(id, g);
        mk('rect', { x: -84, y: -100, width: 168, height: 174, rx: 14, class: 'sds-foc' }, g);
        st.gear[id] = addItem({ id: id, g: g, x: x, y: y - 10 }, GEAR[id].name);
      });
      st.drop = dropGear;
      act.innerHTML = '<button class="btn primary sds-ready">✓ Ready to work</button>';
      act.querySelector('.sds-ready').onclick = readyPPE;
      fb.innerHTML = '';
      say('<b>Section 8 job:</b> drag each piece of gear this chemical needs onto the worker. When the worker is ready, tap <b>Ready to work</b> below the picture.', '');
      ppeGlow();
    }
    function ppeGlow() {
      var any = Object.keys(st.on || {}).length > 0;
      step(any ? 'Add more gear, or tap Ready to work below.' : 'Drag the gear Section 8 lists onto the worker.');
      var els = GEAR_ORDER.map(function (id) { return st.gear[id]; });
      els = itemEls(els); var b = act.querySelector('.sds-ready'); if (any && b) els.push(b);
      nextOn(els);
    }
    function drawWorn() {
      st.worn.innerHTML = '';
      var x = 400, y = 930, on = st.on;
      Object.keys(on).forEach(function (slot) {
        var id = on[slot], g = mk('g', { class: 'sds-it', tabindex: 0, role: 'button', 'aria-label': GEAR[id].name + ' (worn). Press Enter to take it off.' }, st.worn);
        var off = function () { if (st.busy) return; delete st.on[slot]; st.gear[id].g.setAttribute('opacity', 1); st.gear[id].locked = false; drawWorn(); ppeGlow(); say('Took off the ' + esc(GEAR[id].name.toLowerCase()) + '.', ''); };
        g.addEventListener('click', off); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); off(); } });
        if (id === 'glasses') { mk('rect', { x: x - 54, y: y - 672, width: 46, height: 32, rx: 10, fill: 'rgba(190,230,255,.55)', stroke: '#222', 'stroke-width': 5 }, g); mk('rect', { x: x + 8, y: y - 672, width: 46, height: 32, rx: 10, fill: 'rgba(190,230,255,.55)', stroke: '#222', 'stroke-width': 5 }, g); mk('path', { d: 'M ' + (x - 8) + ',' + (y - 660) + ' h 16 M ' + (x - 54) + ',' + (y - 664) + ' l -14,-2 M ' + (x + 54) + ',' + (y - 664) + ' l 14,-2', stroke: '#222', 'stroke-width': 5 }, g); }
        if (id === 'shield') { mk('rect', { x: x - 70, y: y - 716, width: 140, height: 18, rx: 6, fill: '#2d3640' }, g); mk('path', { d: 'M ' + (x - 74) + ',' + (y - 700) + ' L ' + (x - 66) + ',' + (y - 590) + ' Q ' + x + ',' + (y - 566) + ' ' + (x + 66) + ',' + (y - 590) + ' L ' + (x + 74) + ',' + (y - 700) + ' Z', fill: 'rgba(190,230,255,.4)', stroke: '#6f8597', 'stroke-width': 4 }, g); }
        if (id === 'muffs') { mk('path', { d: 'M ' + (x - 72) + ',' + (y - 640) + ' Q ' + (x - 76) + ',' + (y - 740) + ' ' + x + ',' + (y - 740) + ' Q ' + (x + 76) + ',' + (y - 740) + ' ' + (x + 72) + ',' + (y - 640), fill: 'none', stroke: '#333', 'stroke-width': 9 }, g); mk('rect', { x: x - 90, y: y - 676, width: 30, height: 60, rx: 12, fill: '#f2b705', stroke: '#333', 'stroke-width': 3 }, g); mk('rect', { x: x + 60, y: y - 676, width: 30, height: 60, rx: 12, fill: '#f2b705', stroke: '#333', 'stroke-width': 3 }, g); }
        if (id === 'mask') { mk('path', { d: 'M ' + (x - 40) + ',' + (y - 632) + ' Q ' + x + ',' + (y - 660) + ' ' + (x + 40) + ',' + (y - 632) + ' Q ' + (x + 34) + ',' + (y - 592) + ' ' + x + ',' + (y - 588) + ' Q ' + (x - 34) + ',' + (y - 592) + ' ' + (x - 40) + ',' + (y - 632) + ' Z', fill: '#f4f4f4', stroke: '#999', 'stroke-width': 3 }, g); }
        if (id === 'apron') { mk('path', { d: 'M ' + (x - 50) + ',' + (y - 560) + ' L ' + (x + 50) + ',' + (y - 560) + ' L ' + (x + 56) + ',' + (y - 470) + ' L ' + (x + 92) + ',' + (y - 450) + ' L ' + (x + 86) + ',' + (y - 230) + ' L ' + (x - 86) + ',' + (y - 230) + ' L ' + (x - 92) + ',' + (y - 450) + ' L ' + (x - 56) + ',' + (y - 470) + ' Z', fill: '#2f5d3a', stroke: '#1c3a24', 'stroke-width': 3, opacity: 0.95 }, g); }
        if (GLOVE_C[id]) { st.hands = [glove(g, GLOVE_C[id], x - 143, y - 300, 1.05, false), glove(g, GLOVE_C[id], x + 143, y - 300, 1.05, true)]; }
      });
    }
    function dropGear(it, t) {
      var c = chem(), id = it.id, slot = GEAR[id].slot;
      if (t.id !== 'worker') return goHome(it);
      if (GLOVE_C[id] && id !== 'nitrile') { /* the dangerous gloves: wear them and watch them soak */
        st.on.hands = id; it.g.setAttribute('opacity', 0.35); it.locked = true; drawWorn(); goHome(it);
        var why = id === 'cloth' ? 'Cloth gloves soak up the ' + c.short + ' and hold it against your skin all day.' : 'Latex swells and breaks down in solvents, oil and fuel, so the chemical gets through.';
        return disaster(function () { soak(); }, '✗ It soaked through!', why, 'Wear <b>nitrile</b> gloves. They stand up to solvents and oil.', 8);
      }
      if (id === 'mask') {
        goHome(it);
        return wrong('A dust mask won’t help here.', 'A paper dust mask only catches dust. It does not stop chemical vapors.', 'Use the chemical with good airflow. Section 8 lists what to wear.', 8);
      }
      if (id === 'muffs') { goHome(it); return wrong('Not for this job.', 'Ear muffs are for loud noise (about 90 decibels or more), not chemicals.', 'Look at Section 8 for the gear this chemical needs.', 8); }
      if (c.need.indexOf(id) < 0) { goHome(it); hl(8); return say('<b>Not needed here.</b> Section 8 doesn’t list the ' + esc(GEAR[id].name.toLowerCase()) + ' for the ' + esc(c.short) + '. Extra gear isn’t wrong, but you don’t need it.', '', 'Not needed here. Section 8 does not list the ' + GEAR[id].name + ' for the ' + c.short + '.'); }
      if (st.on[slot] && st.gear[st.on[slot]]) { st.gear[st.on[slot]].g.setAttribute('opacity', 1); st.gear[st.on[slot]].locked = false; }
      st.on[slot] = id; it.g.setAttribute('opacity', 0.35); it.locked = true; place(it, it.hx, it.hy); drawWorn(); sfx.clip(); ppeGlow();
      say('<b>✓ ' + esc(GEAR[id].name) + ' on.</b>', 'good');
    }
    function soak() {
      (st.hands || []).forEach(function (h) {
        var s = mk('circle', { cx: 0, cy: 20, r: 4, fill: '#5a3d1a', opacity: 0.85 }, h);
        tween(1100, function (k) { s.setAttribute('r', 4 + 40 * k); });
      });
      var drops = mk('g', {}, st.fx);
      [257, 543].forEach(function (x) { var d = mk('path', { d: 'M ' + x + ',650 q -10,16 0,24 q 10,-8 0,-24', fill: '#5a3d1a' }, drops); d.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(0,240px)', opacity: 0 }], { duration: 900, iterations: RM ? 1 : 2 }); });
      txt(st.fx, 400, 250, 'SOAKED!', 'boomtxt', { style: 'font-size:90px' });
      sfx.spark();
    }
    function readyPPE() {
      if (st.busy) return;
      var c = chem(), miss = c.need.filter(function (id) { return st.on[GEAR[id].slot] !== id; });
      if (miss.length) {
        return wrong('Not ready yet.', 'You still need: ' + miss.map(function (i) { return GEAR[i].name.toLowerCase(); }).join(', ') + '.', 'Section 8 says: ' + esc(c.s[8]), 8);
      }
      st.busy = true; sfx.clip(); act.innerHTML = '';
      good('<b>Geared up for the ' + esc(c.short) + '.</b> ' + c.need.map(function (i) { return GEAR[i].name; }).join(' + ') + '. Section 8 told you what to wear. Safety glasses are the most important PPE.');
      st.busy = false; next();
    }

    /* ======== Section 4: first aid ======== */
    function taskAid() {
      var c = chem(), a = c.aid;
      scene('A shop wall with first-aid stations');
      step('Drag "You" to the right first-aid station.');
      st.targets = []; fb.innerHTML = ''; act.innerHTML = '';
      say('<b>⚠ ' + esc(a.story) + '</b> Section 4 job: use Section 4 of the SDS (First aid). Drag "You" to the right place, or tap a station.', 'bad');
      STATIONS.forEach(function (s) {
        var g = mk('g', {}, st.tg); station(s.id, g, s.x);
        wrapLines(s.name, 16).forEach(function (l, j) { txt(g, s.x, 640 + j * 30, l, 'sds-sm'); });
        addTarget({ id: s.id, x: s.x - 135, y: 150, w: 270, h: 560, el: g, label: s.name });
      });
      var you = mk('g', {}, st.items);
      mk('circle', { cx: 0, cy: -20, r: 50, fill: '#c58c62', stroke: '#6e3b24', 'stroke-width': 4 }, you);
      if (a.kind === 'eye') { mk('path', { d: 'M -28,-30 l 16,8 M -28,-22 l 16,-8', stroke: '#c00', 'stroke-width': 5 }, you); mk('circle', { cx: 18, cy: -26, r: 6, fill: '#1c1c22' }, you); mk('path', { d: 'M -16,-6 q 10,-8 24,0', stroke: '#6e3b24', 'stroke-width': 4, fill: 'none' }, you); }
      else { mk('circle', { cx: -16, cy: -28, r: 6, fill: '#1c1c22' }, you); mk('circle', { cx: 16, cy: -28, r: 6, fill: '#1c1c22' }, you); mk('ellipse', { cx: 0, cy: -2, rx: 10, ry: 8, fill: '#6e3b24' }, you); }
      txt(you, 0, 62, a.kind === 'swallow' ? 'You (helping)' : 'You', 'sds-wlbl');
      mk('rect', { x: -90, y: -80, width: 180, height: 160, rx: 20, class: 'sds-foc' }, you);
      st.items1 = addItem({ id: 'you', g: you, x: 800, y: 870 }, 'You');
      st.drop = dropAid;
      nextOn([you]);
    }
    function station(id, g, x) {
      switch (id) {
        case 'eyewash':
          mk('rect', { x: x - 110, y: 170, width: 220, height: 70, rx: 8, fill: '#0f8a4a' }, g); txt(g, x, 200, 'EMERGENCY', 'sds-sm', { style: 'fill:#fff;font-size:20px' }); txt(g, x, 226, 'EYE WASH', 'sds-sm', { style: 'fill:#fff;font-size:22px' });
          mk('rect', { x: x - 12, y: 340, width: 24, height: 270, fill: '#8a9099' }, g); mk('path', { d: 'M ' + (x - 90) + ',340 h 180 q 0,30 -30,34 h -120 q -30,-4 -30,-34 z', fill: '#2bb24c' }, g);
          mk('circle', { cx: x - 40, cy: 330, r: 16, fill: '#2bb24c' }, g); mk('circle', { cx: x + 40, cy: 330, r: 16, fill: '#2bb24c' }, g); break;
        case 'sink':
          mk('rect', { x: x - 110, y: 380, width: 220, height: 50, rx: 8, fill: '#c9ced6', stroke: '#8a9099', 'stroke-width': 3 }, g); mk('rect', { x: x - 90, y: 430, width: 180, height: 180, fill: '#a7adb6' }, g);
          mk('path', { d: 'M ' + (x - 10) + ',380 v -70 h 50 v 20', fill: 'none', stroke: '#8a9099', 'stroke-width': 12 }, g);
          mk('rect', { x: x + 60, y: 320, width: 34, height: 60, rx: 8, fill: '#f28cb1' }, g); txt(g, x + 77, 312, 'SOAP', 'sds-sm', { style: 'font-size:16px' }); break;
        case 'phone':
          mk('rect', { x: x - 70, y: 250, width: 140, height: 210, rx: 14, fill: '#2b2f3a' }, g); mk('rect', { x: x - 52, y: 270, width: 104, height: 50, rx: 6, fill: '#9ad0f5' }, g);
          for (var r = 0; r < 3; r++) for (var cc = 0; cc < 3; cc++) mk('rect', { x: x - 48 + cc * 34, y: 336 + r * 36, width: 26, height: 26, rx: 5, fill: '#d6dae2' }, g);
          mk('rect', { x: x - 120, y: 170, width: 240, height: 64, rx: 8, fill: '#fff', stroke: '#c00', 'stroke-width': 4 }, g);
          txt(g, x, 198, 'Poison Control', 'sds-sm', { style: 'font-size:20px;fill:#c00' }); txt(g, x, 224, POISON + ' / 911', 'sds-sm', { style: 'font-size:18px' }); break;
        case 'rag':
          mk('path', { d: 'M ' + (x - 90) + ',470 h 180 l -14,140 h -152 z', fill: '#6d7680' }, g);
          [['#c94c4c', -40], ['#e1e1e1', 10], ['#4c78c9', 50]].forEach(function (r) { mk('path', { d: 'M ' + (x + r[1] - 40) + ',475 q 30,-50 70,-10 q -10,30 -70,10 z', fill: r[0] }, g); });
          mk('path', { d: 'M ' + (x - 20) + ',470 q 20,-30 40,-6', fill: 'none', stroke: '#5a3d1a', 'stroke-width': 6 }, g); break;
        case 'air':
          mk('rect', { x: x - 40, y: 200, width: 80, height: 50, rx: 8, fill: '#e6b800' }, g);
          mk('path', { d: 'M ' + x + ',250 C ' + (x - 90) + ',330 ' + (x + 90) + ',400 ' + x + ',470 C ' + (x - 60) + ',520 ' + (x + 40) + ',560 ' + (x + 10) + ',590', fill: 'none', stroke: '#e6b800', 'stroke-width': 12 }, g);
          mk('rect', { x: x - 4, y: 580, width: 40, height: 26, rx: 5, fill: '#444' }, g); break;
      }
    }
    function dropAid(it, t) {
      var a = chem().aid, right = AID_RIGHT[a.kind];
      if (t.id !== right) goHome(it);
      if (t.id === right) {
        place(it, t.x + t.w / 2, 760); sfx.clip(); it.locked = true;
        return aidStep2();
      }
      var why = {
        eye: { sink: 'A sink can’t flush both eyes gently with a steady stream for 15 minutes.', phone: 'Every second counts. Flush first. Someone else can call for help.', rag: 'Rubbing spreads the chemical and scratches the eye. Rags can be dirty or oily too.', air: 'NEVER blow compressed air at a face or eye. It can blow the chemical deeper and hurt your eye.' },
        skin: { eyewash: 'The eye wash is for eyes. For chemicals on your hands, wash at the sink with soap.', phone: 'This isn’t a 911 emergency. Get it off your skin first.', rag: 'Wiping on a rag only smears it around, and shop rags are already full of chemicals.', air: 'NEVER blow compressed air at skin. Air can be forced through the skin into the blood.' },
        swallow: { eyewash: 'Rinsing doesn’t help. The poison is already inside the body.', sink: 'Rinsing the mouth or drinking water won’t stop the poison. This is an emergency.', rag: 'A rag can’t help someone who swallowed poison.', air: 'Compressed air never goes near a person’s face or body.' }
      }[a.kind][t.id] || 'That won’t help.';
      var right2 = { eye: 'Go to the <b>eye wash station</b>.', skin: 'Go to the <b>sink</b> and wash with <b>soap and water</b>.', swallow: 'Go to the <b>phone</b> and call <b>Poison Control (' + POISON + ') or 911</b> right away.' }[a.kind];
      if (t.id === 'air') {
        return disaster(function () { sparks2(t.x + 10, 590); }, '✗ Never!', why, right2 + ' Section 4 has the first aid.', 4);
      }
      wrong('Not there.', why, right2 + ' Section 4 says: ' + esc(firstAidLine(a.kind)), 4);
    }
    function firstAidLine(kind) { var s4 = chem().s[4]; var m = { eye: /Eyes:[^.]*\.[^.]*\./, skin: /Skin:[^.]*\.[^.]*\./, swallow: /Swallowed:[^.]*\.[^.]*\./ }[kind].exec(s4); return m ? m[0] : s4; }
    function sparks2(x, y) { /* a burst of air: puffs */
      for (var i = 0; i < 14; i++) { var p = mk('circle', { cx: x, cy: y, r: rnd(8, 20), fill: '#ffffff', opacity: 0.8 }, st.fx); p.animate([{ transform: 'translate(0,0)', opacity: 0.9 }, { transform: 'translate(' + rnd(-260, 260) + 'px,' + rnd(-200, 60) + 'px)', opacity: 0 }], { duration: rnd(500, 900), fill: 'forwards' }); }
      F.noise(0.8, 0.4, 3000);
      var wrap2 = svg.closest('.simwrap'); if (wrap2) { wrap2.classList.remove('shake'); void wrap2.offsetWidth; wrap2.classList.add('shake'); }
    }
    function aidStep2() {
      var a = chem().aid;
      var Q = {
        eye: ['How long do you flush your eye?', [['30 seconds, until it stops stinging', 'Stinging stops long before the chemical is gone. Keep flushing.'], ['5 minutes', 'Still too short. Chemicals keep burning until they are all washed out.'], ['At least 15 minutes, holding the eyelids open', null]],
          'Flush <b>at least 15 minutes</b>, eyelids open, then tell the teacher and get medical help.'],
        skin: ['How do you get it off your skin?', [['Scrub it off with gasoline or brake cleaner', 'Solvents dry out and burn skin and carry chemicals INTO it.'], ['Wipe it on a shop rag and keep working', 'That leaves it on your skin, and rags already hold chemicals.'], ['Take off soaked gloves or clothes, then wash with soap and water', null]],
          'Take off anything soaked and wash with <b>soap and water</b>. Never clean skin with gasoline or solvents.'],
        swallow: ['Poison Control answers. What do you do?', [['Make them throw up right away', 'Throwing up can do more harm. Only do it if Poison Control tells you to.'], ['Wait to see if they feel sick', 'Washer fluid (methanol) can take hours to make someone sick, and by then it may be too late.'], ['Do what Poison Control says, and have the SDS or the bottle ready', null]],
          'Call <b>Poison Control (' + POISON + ') or 911</b> right away, follow what they say, and have the SDS or bottle ready.']
      }[a.kind];
      step(Q[0] + ' Pick an answer below.');
      say('<b>✓ Right place.</b> ' + esc(Q[0]), 'good');
      var opts = Q[1].map(function (o, i) { return [o, i]; }).sort(function () { return Math.random() - 0.5; });
      act.innerHTML = '<div class="sds-pick">' + opts.map(function (o) { return '<button class="btn sds-opt" data-i="' + o[1] + '">' + esc(o[0][0]) + '</button>'; }).join('') + '</div>';
      nextOn([].slice.call(act.querySelectorAll('.sds-opt')));
      [].forEach.call(act.querySelectorAll('.sds-opt'), function (b) {
        b.onclick = function () {
          var o = Q[1][+b.getAttribute('data-i')];
          if (o[1]) { b.disabled = true; b.classList.remove('cc-next'); return wrong('No.', o[1], Q[2] + '<br>Section 4 says: ' + esc(firstAidLine(a.kind)), 4); }
          if (a.kind === 'eye') flush();
          act.innerHTML = '';
          good('<b>' + Q[2] + '</b> You found it in Section 4 (First aid).');
          next();
        };
      });
    }
    function flush() { /* water arcs from the eye wash */
      for (var i = 0; i < 18; i++) { var d = mk('circle', { cx: 160 + (i % 2) * 80, cy: 330, r: 6, fill: '#7cc8ff' }, st.fx); d.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + rnd(-30, 30) + 'px,-60px)', opacity: 0.9, offset: 0.4 }, { transform: 'translate(' + rnd(-40, 40) + 'px,40px)', opacity: 0 }], { duration: 900, delay: i * 60, iterations: RM ? 1 : 2 }); }
    }

    /* ======== Section 7: storage (flammables) ======== */
    function taskHandle() {
      var c = chem();
      scene('A shop with a bench grinder, a space heater and a yellow flammable-storage cabinet');
      step('Drag the ' + c.short + ' to where it should be stored.');
      st.targets = []; fb.innerHTML = ''; act.innerHTML = '';
      say('<b>Section 7 job:</b> class is over. Where do you store the ' + esc(c.short) + '? Check Section 7 of the SDS (Handling and storage).', '');
      /* grinder */
      var g1 = mk('g', {}, st.tg);
      mk('rect', { x: 120, y: 520, width: 360, height: 30, rx: 5, fill: '#5d6b7a' }, g1); mk('rect', { x: 150, y: 550, width: 24, height: 270, fill: '#46525e' }, g1); mk('rect', { x: 426, y: 550, width: 24, height: 270, fill: '#46525e' }, g1);
      mk('rect', { x: 240, y: 430, width: 120, height: 90, rx: 10, fill: '#2f6b3a' }, g1);
      mk('circle', { cx: 210, cy: 450, r: 60, fill: '#8f8f8f', stroke: '#555', 'stroke-width': 6 }, g1); mk('circle', { cx: 390, cy: 450, r: 60, fill: '#8f8f8f', stroke: '#555', 'stroke-width': 6 }, g1);
      st.sparkAt = [150, 470];
      wrapLines('Shelf by the bench grinder', 16).forEach(function (l, j) { txt(g1, 300, 620 + j * 30, l, 'sds-sm'); });
      addTarget({ id: 'grinder', x: 110, y: 330, w: 380, h: 480, el: g1, label: 'The shelf by the bench grinder' });
      /* heater */
      var g2 = mk('g', {}, st.tg);
      mk('rect', { x: 690, y: 520, width: 220, height: 290, rx: 16, fill: '#7a7f88' }, g2);
      for (var i = 0; i < 4; i++) mk('rect', { x: 715, y: 545 + i * 34, width: 170, height: 14, rx: 7, fill: '#ff5a1c' }, g2);
      txt(g2, 800, 740, 'HEATER', 'sds-sm', { style: 'fill:#fff' });
      wrapLines('Next to the space heater (it’s warm)', 16).forEach(function (l, j) { txt(g2, 800, 440 + j * 30, l, 'sds-sm'); });
      addTarget({ id: 'heater', x: 650, y: 400, w: 300, h: 410, el: g2, label: 'Next to the space heater' });
      /* cabinet */
      var g3 = mk('g', {}, st.tg);
      mk('rect', { x: 1130, y: 260, width: 340, height: 550, rx: 10, fill: '#f2c400', stroke: '#8a6d00', 'stroke-width': 5 }, g3);
      st.doorL = mk('rect', { x: 1140, y: 270, width: 158, height: 530, fill: '#f5cd1a', stroke: '#8a6d00', 'stroke-width': 3 }, g3);
      st.doorR = mk('rect', { x: 1302, y: 270, width: 158, height: 530, fill: '#f5cd1a', stroke: '#8a6d00', 'stroke-width': 3 }, g3);
      txt(g3, 1300, 360, 'FLAMMABLE', 'sds-lbl', { style: 'fill:#c00000;font-size:40px' }); txt(g3, 1300, 404, 'KEEP FIRE AWAY', 'sds-sm', { style: 'fill:#c00000' });
      picto('flame', 1300, 500, 0.9, g3);
      txt(g3, 1300, 860, 'Flammable cabinet', 'sds-sm');
      addTarget({ id: 'cabinet', x: 1110, y: 240, w: 380, h: 590, el: g3, label: 'The yellow flammable-storage cabinet' });
      var g = mk('g', {}, st.items); var cg = mk('g', { transform: 'scale(.55)' }, g); drawContainer(c, cg);
      mk('rect', { x: -70, y: -200, width: 140, height: 210, rx: 12, class: 'sds-foc' }, g);
      mk('ellipse', { cx: 570, cy: 985, rx: 70, ry: 12, fill: '#000', opacity: 0.18 }, st.bg);
      st.items1 = addItem({ id: 'can', g: g, x: 570, y: 980 }, 'The ' + c.short);
      st.drop = dropHandle;
      nextOn([g]);
    }
    function dropHandle(it, t) {
      var c = chem();
      if (t.id === 'cabinet') {
        it.locked = true; place(it, 1300, 760); sfx.click();
        tween(500, function (k) { st.doorL.setAttribute('opacity', 0.4 + 0.6 * k); st.doorR.setAttribute('opacity', 0.4 + 0.6 * k); });
        good('<b>Stored in the flammable-storage cabinet.</b> Section 7 says: keep it away from heat, sparks and flames, in a cool place like a flammable cabinet.');
        return next();
      }
      place(it, t.id === 'grinder' ? 300 : 800, 520);
      if (t.id === 'grinder') {
        return disaster(function () { F.sparks(st.fx, st.sparkAt[0], st.sparkAt[1], 22); setTimeout(function () { F.explode(svg, st.fx, 300, 470, true); setWord('WHOOSH!'); }, RM ? 0 : 400); }, '🔥 Flash fire!',
          'The grinder throws sparks. ' + cap(c.short) + ' vapors catch fire from one spark.', 'Store it in the yellow <b>flammable-storage cabinet</b>, away from sparks, heat and flames. Section 7 says: ' + esc(c.s[7].split('. ').slice(0, 1).join('')) + '.', 7);
      }
      return disaster(function () { F.explode(svg, st.fx, 800, 520, true); setWord(c.shape === 'aerosol' ? 'BOOM!' : 'WHOOSH!'); }, c.shape === 'aerosol' ? '💥 The can burst!' : '🔥 It caught fire!',
        c.shape === 'aerosol' ? 'Heat builds pressure inside an aerosol can until it bursts, and the spray is extremely flammable.' : 'Heat makes flammable vapors, and the heater’s hot coils light them.',
        'Store it in the yellow <b>flammable-storage cabinet</b>, in a cool place. Section 7 says: ' + esc(c.s[7].split('. ').slice(0, 1).join('')) + '.', 7);
    }

    /* ======== Section 5: fire ======== */
    function taskFire() {
      var c = chem();
      scene('A small fire on the shop floor and a rack of fire extinguishers');
      step('Drag the right extinguisher to the fire.');
      st.targets = []; fb.innerHTML = ''; act.innerHTML = '';
      say('<b>🔥 Fire!</b> Spilled ' + esc(c.short) + ' is burning. What kind of fire is it? Check Section 5 of the SDS.', 'bad');
      var fg = mk('g', {}, st.tg);
      mk('ellipse', { cx: 360, cy: 880, rx: 230, ry: 46, fill: c.waste && c.waste.color ? c.waste.color : '#6b5a3a', opacity: 0.8 }, fg);
      st.fire = flames(fg, 360, 880, 1.25);
      txt(fg, 360, 560, 'FIRE', 'sds-wlbl', { style: 'font-size:40px' });
      addTarget({ id: 'fire', x: 100, y: 540, w: 520, h: 440, el: fg, label: 'The fire' });
      mk('rect', { x: 720, y: 300, width: 840, height: 30, rx: 6, fill: '#6b737c' }, st.bg);
      txt(st.bg, 1140, 270, 'Extinguisher rack', 'sds-lbl'); var exts = [];
      EXT.forEach(function (e, i) {
        var x = 800 + i * 170, g = mk('g', {}, st.items);
        mk('rect', { x: -40, y: -170, width: 80, height: 260, rx: 30, fill: e.color, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 3 }, g);
        mk('rect', { x: -14, y: -200, width: 28, height: 34, fill: '#333' }, g); mk('path', { d: 'M -10,-196 L -46,-206', stroke: '#222', 'stroke-width': 7 }, g);
        if (e.id === 'co2') mk('path', { d: 'M 14,-190 L 52,-150 L 64,-100 L 40,-100 Z', fill: '#222' }, g);
        else mk('path', { d: 'M 14,-190 Q 60,-150 50,-40', fill: 'none', stroke: '#222', 'stroke-width': 7 }, g);
        mk('rect', { x: -34, y: -90, width: 68, height: 74, rx: 6, fill: '#fff' }, g);
        txt(g, 0, -40, e.lbl, 'sds-lbl', { style: 'font-size:' + (e.lbl.length > 2 ? 28 : 40) + 'px' });
        wrapLines(e.name, 11).forEach(function (l, j) { txt(g, 0, 130 + j * 26, l, 'sds-sm', { style: 'font-size:22px' }); });
        mk('rect', { x: -70, y: -215, width: 140, height: 400, rx: 14, class: 'sds-foc' }, g);
        exts.push(addItem({ id: e.id, g: g, x: x, y: 560 }, e.name + ' extinguisher'));
      });
      st.drop = dropFire;
      nextOn(itemEls(exts));
    }
    function dropFire(it, t) {
      var c = chem();
      if (t.id !== 'fire') return goHome(it);
      if (it.id === 'abc' || it.id === 'co2') {
        it.locked = true; place(it, 600, 640); st.busy = true; nextOn([]);
        var spray = mk('g', {}, st.fx);
        for (var i = 0; i < 26; i++) { var p = mk('circle', { cx: 560, cy: 520, r: rnd(10, 22), fill: it.id === 'co2' ? '#f4f8ff' : '#fffbe8', opacity: 0.85 }, spray); p.animate([{ transform: 'translate(0,0)', opacity: 0.9 }, { transform: 'translate(' + rnd(-300, -120) + 'px,' + rnd(240, 360) + 'px)', opacity: 0 }], { duration: rnd(500, 900), delay: i * 30, fill: 'forwards' }); }
        F.noise(1.2, 0.3, 2500);
        tween(1200, function (k) { st.fire.setAttribute('transform', 'translate(360,880) scale(' + (1.25 * (1 - k)) + ')'); }, function () {
          st.busy = false;
          good('<b>Fire’s out!</b> Spilled ' + esc(c.short) + ' is a <b>Class B</b> fire (flammable liquid: think <b>B</b>arrel). Section 5 says use dry chemical (ABC or BC) or CO2. Remember PASS: Pull the pin, Aim at the base, Squeeze, Sweep.');
          next();
        });
        return;
      }
      if (it.id === 'water') {
        goHome(it);
        return disaster(function () {
          tween(700, function (k) { st.fire.setAttribute('transform', 'translate(360,880) scale(' + (1.25 + 1.1 * k) + ')'); });
          F.explode(svg, st.fx, 360, 760, false); setWord('FLARE-UP!');
        }, '🔥 Flare-up!', 'Water spreads burning liquid around and can splash it onto you. Water is only for Class A fires (wood, paper, cloth).', 'This is a <b>Class B</b> fire (flammable liquid). Use an <b>ABC</b> or <b>CO2 (BC)</b> extinguisher. Section 5 says: no straight stream of water.', 5);
      }
      goHome(it);
      wrong('Wrong class.', it.id === 'd' ? 'Class D is only for burning metals, like magnesium.' : 'Class K is for kitchen grease fires, like a restaurant fryer.', 'Spilled ' + esc(c.short) + ' is a <b>Class B</b> fire (flammable liquid). Use an <b>ABC</b> or <b>CO2</b> extinguisher.', 5);
    }

    /* ======== Section 13: waste ======== */
    function taskWaste() {
      var c = chem(), w = c.waste;
      scene('A waste area: rag can, drums, recycling, trash can and a floor drain');
      step('Drag the ' + ({ rag: 'rag', pan: 'drain pan', battery: 'battery', bucket: 'bucket' }[w.item] || 'waste') + ' to the right place.');
      st.targets = []; fb.innerHTML = ''; act.innerHTML = '';
      say('<b>Section 13 job:</b> the job is done. Where does ' + esc(w.name) + ' go? Check Section 13 of the SDS (Disposal).', '');
      BINS.forEach(function (b) {
        var g = mk('g', {}, st.tg); bin(b.id, g, b.x);
        b.name.forEach(function (l, j) { txt(g, b.x, 880 + j * 30, l, 'sds-sm', { style: 'font-size:22px' }); });
        addTarget({ id: b.id, x: b.x - 98, y: 440, w: 196, h: 500, el: g, label: b.name.join(' ') });
      });
      mk('rect', { x: 560, y: 210, width: 480, height: 26, rx: 6, fill: '#5d6b7a' }, st.bg);
      var g = mk('g', {}, st.items); wasteItem(w, g);
      mk('rect', { x: -110, y: -110, width: 220, height: 130, rx: 14, class: 'sds-foc' }, g);
      st.items1 = addItem({ id: 'waste', g: g, x: 800, y: 200 }, cap(w.name));
      st.drop = dropWaste;
      nextOn([g]);
    }
    function wasteItem(w, g) {
      if (w.item === 'rag') { mk('path', { d: 'M -80,0 Q -90,-60 -30,-70 Q 20,-100 60,-60 Q 100,-30 80,0 Z', fill: '#d9d4c7', stroke: '#8a826e', 'stroke-width': 3 }, g); mk('path', { d: 'M -40,-30 q 30,-30 70,-6', fill: 'none', stroke: '#7a6a4a', 'stroke-width': 10, opacity: 0.6 }, g); }
      else if (w.item === 'pan') { mk('path', { d: 'M -100,-50 L 100,-50 L 84,0 L -84,0 Z', fill: '#2f2f35' }, g); mk('ellipse', { cx: 0, cy: -48, rx: 96, ry: 12, fill: w.color }, g); }
      else if (w.item === 'battery') { mk('rect', { x: -90, y: -100, width: 180, height: 100, rx: 8, fill: '#2b2b30' }, g); mk('rect', { x: -60, y: -116, width: 28, height: 18, fill: '#d33' }, g); mk('rect', { x: 32, y: -116, width: 28, height: 18, fill: '#333' }, g); txt(g, -46, -60, '+', 'sds-wlbl'); txt(g, 46, -60, '−', 'sds-wlbl'); mk('path', { d: 'M -90,-4 q 10,20 26,8', fill: '#c8d870', opacity: 0.8 }, g); }
      else { mk('path', { d: 'M -60,-100 L 60,-100 L 50,0 L -50,0 Z', fill: '#c9ced6', stroke: '#8a9099', 'stroke-width': 3 }, g); mk('ellipse', { cx: 0, cy: -98, rx: 58, ry: 10, fill: w.color }, g); mk('path', { d: 'M -60,-100 Q 0,-170 60,-100', fill: 'none', stroke: '#8a9099', 'stroke-width': 5 }, g); }
    }
    function bin(id, g, x) {
      var drum = function (fill, t1, t2, tc) {
        mk('rect', { x: x - 80, y: 560, width: 160, height: 260, rx: 10, fill: fill, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 3 }, g);
        [600, 690, 780].forEach(function (yy) { mk('rect', { x: x - 82, y: yy, width: 164, height: 8, fill: 'rgba(0,0,0,.25)' }, g); });
        mk('rect', { x: x - 66, y: 620, width: 132, height: 56, rx: 4, fill: '#fff' }, g);
        txt(g, x, 644, t1, 'sds-sm', { style: 'font-size:17px;fill:' + (tc || '#1d2030') }); txt(g, x, 666, t2, 'sds-sm', { style: 'font-size:17px;fill:' + (tc || '#1d2030') });
      };
      switch (id) {
        case 'metal':
          mk('path', { d: 'M ' + (x - 70) + ',600 h 140 l -8,220 h -124 z', fill: '#cf2a2a', stroke: '#7a1010', 'stroke-width': 3 }, g);
          st.lid = mk('rect', { x: x - 78, y: 586, width: 156, height: 20, rx: 6, fill: '#a81f1f' }, g);
          mk('rect', { x: x - 50, y: 640, width: 100, height: 50, rx: 4, fill: '#fff' }, g); txt(g, x, 662, 'OILY', 'sds-sm', { style: 'font-size:17px;fill:#a81f1f' }); txt(g, x, 682, 'WASTE', 'sds-sm', { style: 'font-size:17px;fill:#a81f1f' });
          mk('rect', { x: x - 30, y: 812, width: 60, height: 10, fill: '#555' }, g); break;
        case 'oil': drum('#26262b', 'USED', 'OIL ONLY'); break;
        case 'coolant': drum('#2f9a3a', 'USED', 'ANTIFREEZE'); break;
        case 'haz': drum('#e6b800', 'HAZARDOUS', 'WASTE', '#b3000c'); break;
        case 'battery':
          mk('rect', { x: x - 90, y: 600, width: 180, height: 220, fill: 'none', stroke: '#2b6cb0', 'stroke-width': 8 }, g);
          [0, 1].forEach(function (r) { mk('rect', { x: x - 80, y: 700 + r * 60 - 50, width: 70, height: 44, rx: 4, fill: '#2b2b30' }, g); mk('rect', { x: x + 6, y: 700 + r * 60 - 50, width: 70, height: 44, rx: 4, fill: '#2b2b30' }, g); });
          txt(g, x, 590, '♻ BATTERIES', 'sds-sm', { style: 'font-size:18px;fill:#2b6cb0' }); break;
        case 'trash':
          mk('path', { d: 'M ' + (x - 70) + ',600 h 140 l -12,220 h -116 z', fill: '#7d858e', stroke: '#4e555c', 'stroke-width': 3 }, g);
          [-35, 0, 35].forEach(function (d) { mk('path', { d: 'M ' + (x + d) + ',620 v 180', stroke: '#5f666d', 'stroke-width': 5 }, g); });
          mk('path', { d: 'M ' + (x - 40) + ',600 q 20,-30 50,-6 q 20,-24 30,6', fill: '#e8e2d0' }, g); break;
        case 'drain':
          mk('ellipse', { cx: x, cy: 900, rx: 70, ry: 20, fill: '#555b62' }, g);
          for (var i = -3; i <= 3; i++) mk('path', { d: 'M ' + (x + i * 16) + ',884 v 32', stroke: '#2b2f33', 'stroke-width': 6 }, g);
          st.drainAt = [x, 900]; break;
      }
    }
    function dropWaste(it, t) {
      var c = chem(), w = c.waste, liquid = w.item === 'pan' || w.item === 'bucket';
      if (t.id === w.right) {
        it.locked = true; place(it, t.x + t.w / 2, 620); sfx.clip();
        if (t.id === 'metal' && st.lid) tween(300, function (k) { st.lid.setAttribute('transform', 'rotate(' + (-30 * (1 - k)) + ' ' + (t.x + 20) + ' 590)'); });
        var msg = { metal: '<b>In the closed metal can.</b> The lid keeps air out and keeps fire in. Section 13 says rags wet with it go in a closed (lidded) metal can.',
          coolant: '<b>Into antifreeze recycling.</b> Used coolant is recycled, kept separate from oil. Section 13 says never pour it on the ground or down a drain.',
          oil: '<b>Into the used-oil drum.</b> Used oil gets recycled. Section 13 says don’t mix in antifreeze, solvents or brake cleaner.',
          battery: '<b>Into battery recycling.</b> Parts stores take old batteries back (the core). Section 13 says never put a battery in the trash.',
          haz: '<b>Into the hazardous-waste drum.</b> A licensed recycler picks it up. Section 13 says don’t mix it into the used-oil drum.' }[t.id];
        good(msg + ' These waste rules come from the <b>EPA</b>.');
        return next();
      }
      place(it, t.x + t.w / 2, t.id === 'drain' ? 820 : 600);
      var right = 'Put it in <b>' + BIN_NAME[w.right] + '</b>.';
      if (st.cur === 'antifreeze' && (t.id === 'drain' || t.id === 'trash')) {
        return disaster(function () { dog(t.id === 'drain' ? st.drainAt[0] : t.x + t.w / 2); }, '⚠ Poison for pets!',
          'Antifreeze tastes sweet. A dog or cat will lap up a puddle, and a few licks can kill it. ' + (t.id === 'drain' ? 'Drains also carry it to rivers and lakes.' : 'Trash leaks into the ground.'), right + ' Clean up spills right away. Section 13 says never pour it on the ground or down a drain.', 13);
      }
      if (t.id === 'trash' && w.item === 'rag') {
        return disaster(function () { ragFire(t.x + t.w / 2); }, '🔥 Trash can fire!', 'A rag wet with solvent or oil gives off vapors that catch fire, and a pile of oily rags can heat up and light by itself (spontaneous combustion). An open trash can feeds it air.', 'Rags go in the <b>closed metal rag can</b>. The lid keeps the fire from getting air. Section 13 says so.', 13);
      }
      if (t.id === 'trash' && liquid) {
        return disaster(function () { leak(t.x + t.w / 2, w.color, 'IT LEAKS!'); }, '🛢 It leaks out!', 'Liquid chemical waste in the trash leaks out of the bag and, at the landfill, into the soil and groundwater. It’s against EPA rules.', right + ' Section 13 says: ' + esc(c.s[13].split('. ')[0]) + '.', 13);
      }
      if (t.id === 'trash' && w.item === 'battery') {
        return disaster(function () { leak(t.x + t.w / 2); }, '☠ Lead and acid leak!', 'A battery in the trash ends up crushed in a landfill. The lead and sulfuric acid leak into the soil and water. It’s against EPA rules.', right + ' Stores take old batteries back for recycling. Section 13 says never put one in the trash.', 13);
      }
      if (t.id === 'drain') {
        return disaster(function () { river(w.color || '#6b5a3a'); }, '🐟 Straight to the river!', 'Floor drains and storm drains lead to the sewer or right to rivers and lakes. Dumping chemicals is against EPA rules.', right + ' Section 13 says never pour it down a drain.', 13);
      }
      goHome(it);
      var why;
      if (t.id === 'trash') why = 'This doesn’t go in the regular trash.';
      else if (t.id === 'metal') why = liquid ? 'The closed metal can is for oily and solvent RAGS, not liquids.' : 'That can is for rags.';
      else if (w.item === 'rag') why = 'Rags don’t go in liquid drums or recycling. They clog things up and ruin the recycling.';
      else if (w.item === 'battery') why = t.id === 'haz' ? 'Close: batteries are hazardous. But they have their own recycling, so they don’t go in the drum.' : 'A whole battery doesn’t go in a drum or bin for liquids.';
      else if (t.id === 'oil' && st.cur === 'degreaser') why = 'Mixing solvent into used oil turns the WHOLE drum into hazardous waste that can’t be recycled as oil.';
      else if (t.id === 'battery') why = 'Battery recycling is only for batteries.';
      else why = 'Keep each waste separate. Mixing ' + c.short + ' into ' + BIN_NAME[t.id] + ' ruins the recycling.';
      wrong('Not there.', why, right + ' Section 13 says: ' + esc(c.s[13].split('. ').slice(0, 2).join('. ')) + '.', 13);
    }
    function dog(px) {
      var pud = mk('ellipse', { cx: px, cy: 930, rx: 10, ry: 4, fill: '#7ccf3a', opacity: 0.85 }, st.fx);
      tween(600, function (k) { pud.setAttribute('rx', 10 + 110 * k); pud.setAttribute('ry', 4 + 22 * k); });
      var d = mk('g', {}, st.fx), b = mk('g', { transform: 'scale(1.3)' }, d);
      mk('ellipse', { cx: 0, cy: -60, rx: 70, ry: 32, fill: '#a0673a' }, b);
      [-45, -25, 25, 45].forEach(function (lx) { mk('rect', { x: lx - 7, y: -40, width: 14, height: 40, rx: 6, fill: '#8a5530' }, b); });
      mk('circle', { cx: -78, cy: -86, r: 28, fill: '#a0673a' }, b); mk('ellipse', { cx: -104, cy: -78, rx: 16, ry: 11, fill: '#8a5530' }, b); mk('circle', { cx: -114, cy: -80, r: 5, fill: '#222' }, b);
      mk('path', { d: 'M -70,-112 q 14,4 10,34', fill: '#6e4022', stroke: '#6e4022', 'stroke-width': 6 }, b); mk('circle', { cx: -82, cy: -92, r: 4, fill: '#222' }, b);
      mk('path', { d: 'M 66,-66 q 30,-20 30,-50', fill: 'none', stroke: '#a0673a', 'stroke-width': 10, 'stroke-linecap': 'round' }, b);
      var from = 1700, to = px + 170;
      tween(1300, function (k) { d.setAttribute('transform', 'translate(' + (from + (to - from) * k) + ',' + (935 + (RM ? 0 : Math.abs(Math.sin(k * 18)) * -6)) + ')'); }, function () {
        var s = mk('g', {}, st.fx);
        mk('rect', { x: px - 300, y: 540, width: 600, height: 120, rx: 16, fill: '#fff', stroke: '#c00', 'stroke-width': 6 }, s);
        txt(s, px, 590, '⚠ Sweet taste', 'sds-lbl', { style: 'fill:#c00' }); txt(s, px, 632, 'Deadly to pets', 'sds-lbl', { style: 'fill:#c00' });
        if (px > 1250) s.setAttribute('transform', 'translate(' + (1250 - px) + ',0)');
      });
      sfx.click();
    }
    function ragFire(x) {
      for (var i = 0; i < 6; i++) { var p = mk('circle', { cx: x + rnd(-30, 30), cy: 590, r: rnd(16, 30), fill: '#5a5a63', opacity: 0 }, st.fx); p.animate([{ opacity: 0, transform: 'translate(0,0)' }, { opacity: 0.8, offset: 0.3 }, { opacity: 0, transform: 'translate(' + rnd(-60, 60) + 'px,-260px) scale(2)' }], { duration: 1600, delay: i * 120, fill: 'forwards' }); }
      setTimeout(function () { flames(st.fx, x, 610, 0.9); F.explode(svg, st.fx, x, 600, false); setWord('FIRE!'); }, RM ? 0 : 700);
    }
    function leak(x, color, word) {
      var pud = mk('ellipse', { cx: x, cy: 840, rx: 10, ry: 4, fill: color || '#b9c860', opacity: 0.85 }, st.fx);
      tween(1200, function (k) { pud.setAttribute('rx', 10 + 160 * k); pud.setAttribute('ry', 4 + 30 * k); });
      txt(st.fx, Math.min(x, 1350), 520, word || 'LEAD + ACID', 'boomtxt', { style: 'font-size:64px' });
      sfx.spark();
    }
    function river(color) {
      var x = st.drainAt[0], g = mk('g', {}, st.fx);
      var pud = mk('ellipse', { cx: x, cy: 900, rx: 120, ry: 26, fill: color, opacity: 0.85 }, g);
      tween(900, function (k) { pud.setAttribute('rx', 120 * (1 - k) + 6); });
      setTimeout(function () {
        mk('rect', { x: 500, y: 240, width: 700, height: 220, rx: 18, fill: '#2c6fa8' }, g);
        mk('path', { d: 'M 500,350 q 60,-30 120,0 t 120,0 t 120,0 t 120,0 t 120,0 t 100,0', fill: 'none', stroke: color, 'stroke-width': 14, opacity: 0.9 }, g);
        txt(g, 850, 300, 'Drain → river', 'sds-wlbl', { style: 'font-size:40px' });
        var fish = mk('g', { transform: 'translate(850,410)' }, g);
        mk('ellipse', { cx: 0, cy: 0, rx: 40, ry: 18, fill: '#f2a33a' }, fish); mk('path', { d: 'M 38,0 l 26,-16 v 32 z', fill: '#f2a33a' }, fish);
        mk('path', { d: 'M -26,-6 l 8,8 M -18,-6 l -8,8', stroke: '#222', 'stroke-width': 3 }, fish);
        fish.animate([{ transform: 'translate(850px,410px) rotate(0deg)' }, { transform: 'translate(850px,410px) rotate(180deg)' }], { duration: 700, fill: 'forwards' });
      }, RM ? 0 : 700);
    }

    /* ======== OSHA vs EPA sort ======== */
    function sortTask() {
      st.phase = 'sort'; st.cur = null; closeSheet(); showStats();
      var osha = RULES.filter(function (r) { return r[0] === 'osha'; }).sort(function () { return Math.random() - 0.5; }).slice(0, 3);
      var epa = RULES.filter(function (r) { return r[0] === 'epa'; }).sort(function () { return Math.random() - 0.5; }).slice(0, 3);
      st.cards = osha.concat(epa).sort(function () { return Math.random() - 0.5; }); st.ci = 0; st.sorted = { osha: [], epa: [] };
      sortCard();
    }
    function sortCard() {
      scene('Two bins: OSHA and EPA, and a rule card to sort', '#d7dbe2', '#d7dbe2');
      step('OSHA (workers) or EPA (environment)? Drag the card to a bin. (' + (st.ci + 1) + ' of ' + st.cards.length + ')');
      st.targets = []; act.innerHTML = '';
      [['osha', 60, 'OSHA', 'Keeps WORKERS safe on the job', '#2b6cb0'], ['epa', 840, 'EPA', 'Protects the ENVIRONMENT: air, water, waste', '#2f9a3a']].forEach(function (b) {
        var g = mk('g', {}, st.tg);
        mk('rect', { x: b[1], y: 500, width: 700, height: 470, rx: 24, fill: '#fff', stroke: b[4], 'stroke-width': 8 }, g);
        txt(g, b[1] + 350, 570, b[2], 'sds-lbl', { style: 'font-size:56px;fill:' + b[4] });
        txt(g, b[1] + 350, 614, b[3], 'sds-sm');
        st.sorted[b[0]].forEach(function (s, j) { txt(g, b[1] + 350, 670 + j * 40, '✓ ' + (s.length > 44 ? s.slice(0, 42) + '…' : s), 'sds-sm', { style: 'font-size:21px;fill:#555' }); });
        addTarget({ id: b[0], x: b[1], y: 500, w: 700, h: 470, el: g, label: b[2] + ': ' + b[3] });
      });
      var r = st.cards[st.ci], g = mk('g', {}, st.items);
      var lines = wrapLines(r[1], 30);
      mk('rect', { x: -330, y: -40 - lines.length * 22, width: 660, height: 80 + lines.length * 44, rx: 18, fill: '#fffbe6', stroke: '#e0a800', 'stroke-width': 5 }, g);
      lines.forEach(function (l, j) { txt(g, 0, -lines.length * 22 + 12 + j * 44, l, 'sds-card'); });
      mk('rect', { x: -340, y: -50 - lines.length * 22, width: 680, height: 100 + lines.length * 44, rx: 22, class: 'sds-foc' }, g);
      st.items1 = addItem({ id: 'card', g: g, x: 800, y: 260 }, 'Rule card: ' + r[1]);
      st.drop = dropSort;
      nextOn([g]);
      if (st.ci === 0) say('<b>✓ All 3 chemicals done!</b> Last job: Section 15 of every SDS (Regulatory information) names the groups that make the rules. Sort each rule: <b>OSHA</b> (workers) or <b>EPA</b> (environment).', 'good');
    }
    function dropSort(it, t) {
      var r = st.cards[st.ci];
      if (t.id !== r[0]) {
        goHome(it);
        return wrong('Not ' + t.id.toUpperCase() + '.', r[2], 'Drag it to <b>' + r[0].toUpperCase() + '</b>. OSHA = worker safety. EPA = environment and waste. Section 15 of an SDS lists both.', 0);
      }
      it.locked = true; sfx.clip(); st.sorted[r[0]].push(r[1]); st.ci++;
      if (st.ci >= st.cards.length) return end();
      sortCard();
      good('<b>' + r[0].toUpperCase() + '.</b> ' + r[2]);
    }

    /* ======== the end ======== */
    function end() {
      st.phase = 'end'; showStats(); closeSheet();
      scene('Done', '#d7dbe2', '#d7dbe2');
      txt(st.bg, 800, 420, st.mistakes ? 'SDS detective: case closed' : 'Perfect SDS detective!', 'sds-lbl', { style: 'font-size:64px' });
      st.log.forEach(function (k, i) { var g = mk('g', { transform: 'translate(' + (500 + i * 300) + ',820) scale(.8)' }, st.bg); drawContainer(CHEMS[k], g); });
      var pct = Math.max(0, Math.round(100 - st.mistakes * 6));
      ui.setBest('sim:sds', pct); if (!st.mistakes) ui.confetti();
      step('Read your results, or tap Do it again.');
      var names = st.log.map(function (k) { return CHEMS[k].short; });
      var html = '<div class="sds-end"><b>🎉 You handled ' + esc(names.join(', ')) + ' safely, using only the SDS.</b> Mistakes: ' + st.mistakes + (st.disasters ? ' (' + st.disasters + ' disaster' + (st.disasters > 1 ? 's' : '') + ')' : '') + '. Score: ' + pct + '%.' +
        '<div class="rightans"><b>Where to look on an SDS:</b><ul>' +
        '<li><b>Section 2</b>: the dangers, the signal word (DANGER is worse than WARNING) and the pictograms.</li>' +
        '<li><b>Section 4</b>: first aid. Chemical in the eye: eye wash station, at least 15 minutes, eyelids open.</li>' +
        '<li><b>Section 5</b>: fire fighting. Burning liquids are Class B: ABC or CO2, never water.</li>' +
        '<li><b>Section 7</b>: storage. Flammables go in the flammable cabinet, away from sparks and heat.</li>' +
        '<li><b>Section 8</b>: PPE. Safety glasses always; nitrile gloves for chemicals (not cloth or latex).</li>' +
        '<li><b>Section 13</b>: disposal. Oily rags in a closed metal can; recycle oil, coolant and batteries; nothing down the drain.</li>' +
        '<li><b>Section 15</b>: the laws. OSHA protects workers. EPA protects the environment.</li></ul></div></div>';
      say(html, 'good', 'You handled ' + names.join(', ') + ' safely. Mistakes: ' + st.mistakes + '. Where to look on an SDS: Section 2, the dangers. Section 4, first aid: eye wash for at least 15 minutes. Section 5, fire fighting: burning liquids are Class B, use ABC or CO2, never water. Section 7, storage: flammables in the flammable cabinet. Section 8, PPE: safety glasses and nitrile gloves. Section 13, disposal: oily rags in a closed metal can, recycle oil, coolant and batteries, nothing down the drain. Section 15, the laws: OSHA protects workers, EPA protects the environment.');
      act.innerHTML = '<button class="btn primary sds-again2">Do it again (new chemicals)</button>';
      act.querySelector('.sds-again2').onclick = newGame;
      nextOn([act.querySelector('.sds-again2')]);
    }

    newGame();
  };
})();

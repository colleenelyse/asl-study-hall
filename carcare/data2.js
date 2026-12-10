/* asl.cool/carcare: study content, Units 6-9, plus the put-in-order and sort activities (2026-12-09). */
window.CC = window.CC || {};
CC.units = CC.units || [];

CC.units.push({
  id: 'brakes', n: 6, name: 'Brakes', color: '#a685f2', icon: '🛑', test: 'Unit 6 test (26 pts) + final',
  notes: [
    ['How brakes stop a car', [
      'A moving car has <b>kinetic energy</b> (energy of motion). Brakes change it into <b>heat energy</b> using <b>friction</b>.',
      'That’s why brakes get hot, and why heat is their enemy.',
      'Brakes are <b>hydraulic</b>: fluid can’t be squeezed, so pushing it at one end pushes it at the other.'
    ]],
    ['The path, pedal to wheel', [
      '<b>Brake pedal</b> → <b>brake booster</b> (uses engine vacuum to make pushing easier) → <b>master cylinder</b>. (On a real car: some diesels, hybrids, and electric cars have no engine vacuum, so they use a pump or an electric booster instead.)',
      'The master cylinder feeds <b>two separate circuits</b>. If one line bursts, the other circuit still gives you about half your brakes: the pedal goes low and stops take much longer.',
      'The <b>master cylinder</b> sits on the <b>firewall</b> in front of the driver. It <b>stores</b> brake fluid in its reservoir and <b>turns your foot’s push into hydraulic pressure</b>. Check the level through the see-through plastic.',
      '<b>Brake lines</b> are <b>rigid steel tubes</b> along the car body. <b>Brake hoses</b> are <b>flexible rubber</b> at each wheel so the wheel can move and steer.',
      'A <b>proportioning valve</b> sends less pressure to the rear so the back wheels don’t lock first.',
      'At the wheel: a <b>caliper</b> (disc brakes) or a <b>wheel cylinder</b> (drum brakes) turns the pressure into a squeeze.'
    ]],
    ['Disc brakes', [
      'Parts: <b>rotor</b> (disc that spins with the wheel), <b>caliper</b> (clamp with a piston), <b>pads</b> (friction material), <b>brake hose</b>.',
      'The caliper’s piston squeezes the pads against both sides of the rotor.',
      'The <b>front brakes do about 80%</b> of the stopping (weight shifts forward), so fronts are almost always disc.',
      'Rotors can be <b>solid</b> (often rear) or <b>vented</b> (cooling fins inside), and performance rotors can be <b>slotted</b> or <b>cross-drilled</b>.',
      'A square-cut <b>O-ring</b> seals the caliper piston and pulls it back a little when you let off the pedal.',
      'Pads have <b>slots</b> to let out gas and dust (prevents <b>gas fade</b>).'
    ]],
    ['Two kinds of calipers', [
      '<b>Floating / sliding caliper</b>: piston(s) on the <b>inside only</b>. The piston pushes the inner pad; the caliper <b>slides on pins</b> and pulls the outer pad in. Common on regular cars, cheaper.',
      '<b>Fixed caliper</b>: bolted solid, does not move, with <b>pistons on both sides</b> of the rotor. Stronger and more even; used on performance cars.'
    ]],
    ['Drum brakes', [
      'Parts: <b>drum</b> (spins with the wheel), <b>brake shoes</b> (curved, with lining), <b>wheel cylinder</b> (pushes the shoes out), <b>return springs</b>, <b>star adjuster</b> (self-adjuster), <b>backing plate</b>, <b>parking brake cable/lever</b>.',
      'The wheel cylinder fills with pressure and pushes the shoes outward into the drum.',
      'Drums: cheap and easy to rig for the <b>parking brake</b>, but they don’t get rid of heat well, work poorly wet, and are harder to service. Fine in the rear, which does only about 20%.'
    ]],
    ['Types of brake systems', [
      '<b>Disc brakes</b> and <b>drum brakes</b> (the two kinds at the wheel).',
      '<b>Hydraulic service brakes</b>: the regular pedal brakes.',
      '<b>Parking / emergency brake</b>: <b>For your class:</b> your teacher says it is <b>mechanical</b>, uses a cable, and works even if the hydraulics fail. <b>On a real car:</b> many newer cars have an <b>electronic parking brake</b> (a button) with a small motor at each rear brake. It doesn’t use brake fluid either. The owner’s manual tells you which kind you have.',
      '<b>ABS (anti-lock brakes)</b>: sensors watch each wheel; if one starts to lock, ABS pulses the pressure so you can still steer. The pedal may buzz or pulse; keep pressing hard.',
      '<b>Power brakes</b>: the booster makes the pedal easier to push.'
    ]],
    ['Brake fluid', [
      '<b>DOT 3</b>: glycol-based, <b>hygroscopic</b> (soaks up water from the air), the one most makers use.',
      '<b>DOT 4</b>: like DOT 3 with a higher boiling point. Can be mixed with DOT 3 (the boiling point drops).',
      '<b>DOT 5</b>: <b>silicone</b>-based, <b>not</b> hygroscopic, purple. <b>Never mix</b> it with the others.',
      '(DOT 5.1 is glycol, despite the name, and mixes with 3 and 4.)',
      'Old fluid with water in it boils under hard braking; bubbles squeeze, and the pedal goes soft. <b>Air in the lines = no brakes.</b>',
      'Two kinds of <b>brake fade</b>: <b>pad fade</b> = the pedal stays firm, but the car won’t slow down well (the pads are too hot to grip). <b>Fluid boil</b> = the pedal goes soft and sinks (the fluid boiled into bubbles).',
      'Color is only a rough clue. Fluid can look clear and still hold water. Shops check it with test strips or a moisture tester, and many owner’s manuals say to replace it every 2–3 years no matter the color.',
      'Brake fluid eats paint. Wipe spills right away.'
    ]],
    ['How thin is too thin', [
      'Your class: <b>disc pads</b> must have at least <b>1/8 inch</b> of lining. <b>Drum shoes</b> at least <b>1/16 inch</b> (a bit more than the metal they’re attached to).',
      '<b>Wear indicators</b>: a small metal <b>squealer tab</b> scrapes the rotor and squeals when pads are low. Some cars use an <b>electrical sensor</b> that turns on a dash light.',
      'Pads with squealer tabs must go on the correct side, or the tab won’t work.'
    ]],
    ['Symptoms', [
      '<b>Squeal</b>: worn pads (wear indicator), glazing, missing hardware.',
      '<b>Grinding</b>: pads worn to metal. Damage is happening.',
      '<b>Vibration/pulsing</b> in the pedal: warped (uneven) rotors.',
      '<b>Pulls to one side</b> when braking: a stuck caliper or a leaking/contaminated side.',
      '<b>Soft or sinking pedal</b>: air in the lines, low fluid, a leak, or a failing master cylinder.',
      'Pads worn unevenly: a sticking caliper or seized slide pins.'
    ]]
  ],
  cards: [
    ['What brakes do with energy', 'Change kinetic energy into heat through friction.'],
    ['Master cylinder', 'On the firewall; stores fluid and turns foot push into hydraulic pressure.'],
    ['Brake line', 'Rigid steel tube.'],
    ['Brake hose', 'Flexible rubber line at each wheel.'],
    ['Caliper', 'Disc-brake clamp with a piston that squeezes the pads.'],
    ['Rotor', 'The disc the pads squeeze.'],
    ['Floating caliper', 'Piston on one side; slides on pins.'],
    ['Fixed caliper', 'Pistons on both sides; does not move.'],
    ['Wheel cylinder', 'Drum-brake part that pushes the shoes out.'],
    ['Star adjuster', 'Keeps drum-brake shoes close to the drum as they wear.'],
    ['Front brakes do…', 'About 80% of the stopping.'],
    ['DOT 3', 'Glycol, hygroscopic, most common.'],
    ['DOT 5', 'Silicone; never mix with others.'],
    ['Hygroscopic', 'Soaks up water from the air.'],
    ['Pad minimum (class)', '1/8 inch.'],
    ['Shoe minimum (class)', '1/16 inch.'],
    ['ABS', 'Anti-lock brakes: pulses pressure so wheels don’t lock and you can steer.'],
    ['Proportioning valve', 'Sends less pressure to the rear brakes.']
  ],
  quiz: [
    ['Brakes stop a car by changing…', 'Kinetic energy into heat energy', 'Friction turns motion energy into heat.',
      [['Heat energy into kinetic energy', 'Backward. The car loses motion and makes heat.'], ['Kinetic energy into electrical energy', 'Regular friction brakes make heat. (Hybrids can make some electricity, but that isn’t how friction brakes work.)'], ['Fuel into motion', 'That’s the engine.']]],
    ['What creates the heat when you brake?', 'Friction: pads on rotors, or shoes on drums', 'Rubbing surfaces turn motion into heat.',
      [['The brake fluid burning inside the brake lines', 'Fluid carries pressure; it doesn’t burn.'], ['The engine', 'Brakes work at the wheels.'], ['The brake lights', 'Brake lights only signal; they don’t stop anything.']]],
    ['Which part turns your foot’s push into hydraulic pressure?', 'The master cylinder', 'It sits on the firewall and pressurizes the fluid.',
      [['The caliper', 'The caliper uses the pressure at the wheel.'], ['The rotor', 'The rotor is just the disc.'], ['The proportioning valve', 'It only splits the pressure front/rear.']]],
    ['Brake lines vs. brake hoses: which is flexible?', 'Brake hoses', 'Hoses are rubber so the wheel can move and steer. Lines are rigid steel.',
      [['Brake lines', 'Lines are rigid metal tubes.'], ['Both', 'Only the hoses flex.'], ['Neither', 'The rubber hoses at the wheels do flex.']]],
    ['About how much of the stopping do the front brakes do?', '80%', 'Weight shifts forward when you brake, so the fronts do most of the work.',
      [['20%', 'That’s the rear.'], ['50%', 'It isn’t even.'], ['100%', 'The rear helps too.']]],
    ['A caliper with pistons on BOTH sides that doesn’t move is a…', 'Fixed caliper', 'Fixed = bolted solid with pistons on each side of the rotor.',
      [['Floating caliper', 'A floating caliper has a piston on one side and slides.'], ['Wheel cylinder', 'That’s in drum brakes.'], ['Master cylinder', 'That’s at the pedal.']]],
    ['How does a floating (sliding) caliper squeeze both pads?', 'One piston pushes; the caliper slides to pull the outer pad in', 'One piston, and the whole caliper moves on its slide pins.',
      [['Pistons on both sides of the rotor push the pads in together', 'That’s a fixed caliper.'], ['The rotor slides sideways on its hub into the outer pad', 'The rotor stays put.'], ['A cable pulls it', 'Cables are the parking brake.']]],
    ['Which part pushes the shoes outward in a drum brake?', 'The wheel cylinder', 'Pressure fills the wheel cylinder; its pistons push the shoes into the drum.',
      [['The caliper', 'Calipers are disc brakes.'], ['The star adjuster screw', 'It adjusts the gap, it doesn’t apply the brake.'], ['The return spring', 'Return springs pull the shoes back.']]],
    ['What does "hygroscopic" mean for brake fluid?', 'It absorbs water from the air', 'That’s why brake fluid gets old and needs to be replaced.',
      [['It is silicone-based', 'That’s DOT 5, which is NOT hygroscopic.'], ['It never boils, even when hot', 'Wet fluid boils easier.'], ['It’s safe on paint', 'It eats paint.']]],
    ['Which brake fluid is silicone-based and must NOT be mixed with the others?', 'DOT 5', 'DOT 5 is silicone; DOT 3, 4 and 5.1 are glycol.',
      [['DOT 3', 'DOT 3 is glycol and the most common.'], ['DOT 4', 'DOT 4 is glycol and mixes with DOT 3.'], ['DOT 5.1', 'Despite the name, 5.1 is glycol.']]],
    ['Which brake fluid do most car makers call for?', 'DOT 3', 'DOT 3 is the most common.',
      [['DOT 5', 'Rare; mostly classic or military vehicles.'], ['Motor oil', 'Never in brakes!'], ['ATF', 'Transmission fluid ruins brake seals.']]],
    ['Can DOT 4 be mixed with DOT 3?', 'Yes, but the boiling point drops', 'They’re both glycol, so they mix, but you lose some of DOT 4’s benefit.',
      [['No, never', 'That’s DOT 5.'], ['Only in an emergency, then flush it', 'They mix any time; mixing just lowers the boiling point.'], ['Only with DOT 5', 'DOT 5 mixes with nothing.']]],
    ['In your class, the minimum thickness for disc brake pads is…', '1/8 inch', 'Replace them before they get thinner than 1/8".',
      [['1/16 inch', 'That’s the class number for drum brake shoes.'], ['1/2 inch', 'New pads are only around 3/8–1/2"; that would mean replacing new ones.'], ['No minimum', 'There is one.']]],
    ['In your class, the minimum thickness for drum brake shoes is…', '1/16 inch', '1/16", or a bit more than the metal they’re attached to.',
      [['1/8 inch', 'That’s disc pads.'], ['1 inch', 'Way too thick.'], ['Until they squeal', 'Not the rule.']]],
    ['Why do brakes squeal when pads get thin?', 'A metal wear indicator tab rubs the rotor', 'The squealer tab is built to warn you.',
      [['The brake fluid is getting low in the reservoir', 'Fluid doesn’t squeal.'], ['The rotors are new', 'New rotors don’t squeal; the wear tab does.'], ['The ABS pump is working harder', 'ABS buzzes/pulses, it doesn’t squeal.']]],
    ['The brake pedal feels soft and sinks toward the floor. What’s a likely cause?', 'Air in the lines or a fluid leak', 'Air squeezes; fluid doesn’t. Air or a leak means the pedal goes soft.',
      [['Brand new pads that need to break in', 'New pads don’t cause a soft pedal.'], ['A squealer tab', 'That makes noise, not a soft pedal.'], ['Low tire pressure', 'Not a brake-pedal cause.']]],
    ['You feel a pulsing in the brake pedal when you stop. Most likely…', 'Warped/uneven rotors', 'The pads grab and let go as the uneven rotor spins.',
      [['Low brake fluid', 'That gives a soft pedal.'], ['Worn pads', 'Worn pads squeal or grind; pulsing comes from uneven rotors.'], ['Air in the brake lines', 'Air makes the pedal soft and spongy, not pulsing.']]],
    ['The car pulls to one side when you brake. A likely cause is…', 'A stuck or leaking caliper on one side', 'One side grabs harder than the other.',
      [['Fresh brake fluid', 'New fluid affects both sides equally.'], ['Worn pads on both sides evenly', 'Even wear stops evenly. Pulling means one side is different.'], ['The proportioning valve sending less to the rear', 'That’s its normal job.']]],
    ['What does ABS do?', 'Keeps the wheels from locking so you can still steer', 'It pulses brake pressure many times a second.',
      [['Makes the car always stop in half the normal distance', 'It’s about steering control, not always shorter stops.'], ['Holds the car on a hill', 'That’s the parking brake.'], ['Makes the pedal easier to push', 'That’s the brake booster.']]],
    ['The parking (emergency) brake works by…', 'A mechanical cable', 'For your class: your teacher says a cable, so it works even if the hydraulic system fails. On a real car: many newer cars have an electronic parking brake (a button) with a small motor at each rear brake. It doesn’t use brake fluid either.',
      [['Extra brake fluid', 'It isn’t hydraulic.'], ['The ABS unit', 'ABS is part of the hydraulic system; the parking brake is mechanical.'], ['The vacuum brake booster', 'The booster helps the pedal; the parking brake uses a cable.']]],
    ['Why are drum brakes usually on the rear?', 'The rear does less braking; drums make a cheap parking brake', 'The rear does only about 20% of the braking, so their weaknesses (heat, wet) matter less there.',
      [['They stop better than discs, and they need less upkeep', 'Discs stop better.'], ['They cool better', 'They cool worse.'], ['They work better than discs in rain and deep puddles', 'They work worse wet.']]],
    ['What does the brake booster do?', 'Uses engine vacuum to make braking easier', 'Power brakes = booster. (On a real car: most gas cars use engine vacuum. Some diesels, hybrids, and electric cars use a pump or an electric booster instead.)',
      [['Stores extra brake fluid for the master cylinder', 'That’s the master cylinder reservoir.'], ['Pumps air through the rotors to cool them', 'Vents in the rotors do that.'], ['Adjusts drum shoes', 'That’s the star adjuster.']]],
    ['What are brake lines made of?', 'Rigid steel tubes along the body', 'Brake lines are rigid steel. The flexible parts are the rubber hoses at the wheels.',
      [['Flexible rubber hoses at each wheel', 'Those are brake hoses.'], ['Clear plastic tubing', 'Plastic can’t hold brake pressure.'], ['Steel cables in a sleeve', 'A cable runs the parking brake. Lines carry fluid.']]],
    ['Where are the brake hoses on a car?', 'At each wheel', 'Brake hoses are the flexible rubber lines at the wheels. Rigid steel lines run along the body.',
      [['Along the body, under the doors', 'That’s where the rigid steel lines run.'], ['Inside the master cylinder', 'The master cylinder has a reservoir, not hoses.'], ['Between the pedal and booster', 'The pedal pushes a rod, not a hose.']]],
    ['Why is a flexible hose used at each wheel instead of a steel line?', 'So the wheel can move and steer', 'The wheels go up and down and turn. A rigid line can’t bend with them.',
      [['Because hoses hold more pressure', 'Steel lines are the stronger part.'], ['Because rubber cools the fluid', 'Hoses don’t cool the fluid.'], ['Because it is cheaper than steel', 'The hose is there so the wheel can move.']]],
    ['Which kind of caliper is common on regular, everyday cars?', 'Floating (sliding) caliper', 'Floating calipers are cheaper and common on regular cars. Fixed calipers are for performance cars.',
      [['Fixed (multi-piston) caliper', 'Fixed calipers are stronger and used on performance cars.'], ['Drum caliper', 'Drum brakes use a wheel cylinder, not a caliper.'], ['Master caliper', 'There’s no such part. The master cylinder is at the pedal.']]],
    ['What lets a floating caliper move so it can squeeze both pads?', 'It slides on pins', 'The floating caliper slides on its pins and pulls the outer pad in.',
      [['A second piston outside', 'That would be a fixed caliper.'], ['The rotor pushes it', 'The rotor stays put and just spins.'], ['A star adjuster turns it', 'Star adjusters are in drum brakes.']]],
    ['In your class, a disc brake pad has 1/16 inch of lining left. What should you do?', 'Replace it: pads need at least 1/8 inch', 'For your class, disc pads must have at least 1/8 inch. 1/16 inch is too thin.',
      [['Keep it: pads need only 1/16 inch', '1/16 inch is the minimum for drum shoes, not disc pads.'], ['Keep it until it starts to squeal when you stop', 'Squealing means it’s already too thin.'], ['Flip the pad over and reuse it', 'Pads only have lining on one side.']]],
    ['In your class, a drum brake shoe has 3/32 inch of lining left. Is it OK?', 'Yes: shoes need at least 1/16 inch', 'For your class, shoes need at least 1/16 inch (2/32). 3/32 inch is a little more than that.',
      [['No: shoes need at least 1/8 inch', '1/8 inch is the minimum for disc pads, not drum shoes.'], ['No: shoes need at least 1/4 inch', 'Your class minimum for shoes is 1/16 inch.'], ['Only if the car has ABS on all four wheels', 'ABS doesn’t change the shoe minimum: 1/16 inch.']]]
  ]
});

CC.units.push({
  id: 'tires', n: 7, name: 'Tires', color: '#4ab0f5', icon: '🛞', test: 'Unit 7 test (25 pts) + lab',
  notes: [
    ['Reading the sidewall (P-metric)', [
      'Example: <b>P215/65R15 95H</b>',
      '<b>P</b> = passenger car (<b>LT</b> = light truck).',
      '<b>215</b> = tire <b>width</b> in <b>millimeters</b>.',
      '<b>65</b> = <b>aspect ratio</b>: the sidewall height is 65% of the width.',
      '<b>R</b> = <b>radial</b> construction.',
      '<b>15</b> = fits a <b>15-inch</b> wheel (rim).',
      '<b>95</b> = load index (how much weight). <b>H</b> = speed rating (H = 130 mph).',
      '<b>DOT</b> code: the last <b>4 digits</b> are the <b>week and year</b> it was made. 2324 = 23rd week of 2024. Tires get old even unused (watch out for tires over about 5–6 years). <i>On a real car: NHTSA says some carmakers recommend replacing tires at 6 years; tire makers like Michelin say have them checked every year after 5 and replace by 10.</i>'
    ]],
    ['UTQG ratings', [
      'Uniform Tire Quality Grading, for comparing tires.',
      '<b>Treadwear</b>: a number (like 400). Higher lasts longer. It’s only for comparing.',
      '<b>Traction</b>: AA, A, B, C, stopping straight on <b>wet</b> pavement. AA is best.',
      '<b>Temperature</b>: A, B, C, how well it handles heat. A is best.'
    ]],
    ['Tire pressure', [
      'Use the pressure on the <b>door jamb sticker</b> (or owner’s manual).',
      'The number on the sidewall is the tire’s <b>maximum</b>, not what to fill to.',
      'Check when the tires are <b>cold</b> (before driving).',
      '<b>TPMS</b> (tire pressure monitoring system) has been <b>required since September 2007</b>; a light comes on when a tire is low.',
      'Nitrogen (green caps) leaks out a bit slower, but regular air is fine.'
    ]],
    ['How tires are built', [
      '<b>Bias-ply</b> (old): cords cross at an angle; flexible but lots of rolling resistance.',
      '<b>Radial</b> (today): cords run straight across, with <b>steel belts</b> under the tread. Michelin, 1948; standard on US cars by 1982.',
      'Parts: <b>tread</b>, <b>sidewall</b>, <b>bead</b> (the edge that seals to the rim), <b>steel belts</b>, <b>body plies</b>, <b>inner liner</b>.',
      'Run-flat tires: self-sealing, self-supporting (stiff sidewalls), or special tire-and-wheel systems.'
    ]],
    ['Tread', [
      'More rubber on the road = more grip in the dry. But water needs room to escape, or the tire <b>hydroplanes</b> (rides up on a layer of water).',
      '<b>Siping</b> (tiny slits) helps on ice. M+S = mud and snow rated.',
      'Soft rubber grips better; hard rubber lasts longer.',
      '<b>Wear bars</b> are set at <b>2/32 inch</b>. At or below that, the tire is bald. Penny test: if you see all of Lincoln’s head, replace.'
    ]],
    ['Wear patterns', [
      'Worn in the <b>center</b>: <b>over</b>-inflated.',
      'Worn on <b>both edges</b>: <b>under</b>-inflated.',
      'Worn on <b>one edge</b>: <b>alignment</b> problem.',
      '<b>Cupping</b> (scalloped dips): worn <b>shocks/struts</b> or out of balance.',
      '<b>Feathering</b>: toe alignment.',
      'Only two new tires? They go on the <b>rear</b> (the car stays stable and is less likely to spin out in the wet).'
    ]],
    ['Rotation and repair', [
      'Rotate tires so they wear evenly. <i>Your slides say about every 10,000 miles; many owner’s manuals say 5,000–7,500.</i>',
      'Patterns: <b>front-wheel drive</b> = fronts go straight back, rears cross to the front. <b>Rear-wheel / 4WD</b> = rears go straight forward, fronts cross to the back. <b>Directional</b> tires = front to back on the same side only.',
      'Tighten lug nuts in a <b>star pattern</b>, then use a torque wrench (your shop: 100 ft-lb, but check the car).',
      'Fix a nail in the tread with a <b>plug/patch</b>. <b>Never repair the sidewall.</b> Repair limit: a hole up to 1/4 inch (6 mm), in the tread only. <i>For your class: your lab plugs it from the outside. On a real car: for a permanent repair, the Tire Industry Association says take the tire off the rim and use a plug-patch from the inside.</i>'
    ]],
    ['In the lab', [
      '<b>Tire machine</b>: valve core out to let air out → bead breaker loosens the bead → lube the bead → clamp the wheel → mount head and bar lift the bead over → reverse to mount. Seat the bead at low pressure, then fill to pressure <b>in the safety cage</b>.',
      '<b>Balancer</b>: remove old weights → center with the right cone → measure → spin → add weights where it shows → re-spin until it reads 0 and 0.',
      '<b>Plug</b>: find the hole → ream it → push in the plug → pull the tool straight out → soapy water to check for bubbles.'
    ]]
  ],
  cards: [
    ['P in P215/65R15', 'Passenger car tire.'],
    ['215', 'Width in millimeters.'],
    ['65', 'Aspect ratio: sidewall is 65% as tall as the tire is wide.'],
    ['R', 'Radial.'],
    ['15', 'Rim (wheel) diameter in inches.'],
    ['DOT 2324', 'Made the 23rd week of 2024.'],
    ['Treadwear 400', 'Higher number = longer life (for comparing).'],
    ['Traction AA', 'Best wet stopping grade.'],
    ['Correct tire pressure', 'Door jamb sticker, not the sidewall.'],
    ['Wear bars', '2/32 inch: tire is bald.'],
    ['Center wear', 'Over-inflated.'],
    ['Edge wear (both)', 'Under-inflated.'],
    ['One-edge wear', 'Alignment.'],
    ['Cupping', 'Worn shocks/struts or balance.'],
    ['Hydroplaning', 'Tire rides on a layer of water and loses grip.'],
    ['Siping', 'Tiny slits in tread for ice grip.'],
    ['TPMS', 'Tire pressure monitoring; required since Sept 2007.'],
    ['Two new tires go…', 'On the rear.']
  ],
  quiz: [
    ['In P215/65R15, what is 215?', 'The tire’s width in millimeters', 'The first number is width, in mm.',
      [['The rim size in inches', 'That’s the 15.'], ['The max pressure', 'Pressure is printed elsewhere.'], ['The weight in pounds it can carry', 'That’s the load index.']]],
    ['In P215/65R15, what is 65?', 'The aspect ratio (sidewall is 65% of width)', 'It’s a percent, not a measurement.',
      [['The sidewall height, 65 mm', 'It’s a percentage of the width, not mm.'], ['The speed rating (top safe speed)', 'Speed is the letter at the end.'], ['The load rating (how much weight it holds)', 'Load is the index number after the size (like 95).']]],
    ['In P215/65R15, what does R mean?', 'Radial construction', 'Almost all car tires today are radial.',
      [['Rear tire only', 'R is about how the tire is built, not where it goes.'], ['Rim', 'The rim size is the 15.'], ['Rating for road speed', 'The speed rating is the letter at the end. R here means radial.']]],
    ['In P215/65R15, what is 15?', 'The wheel (rim) diameter in inches', 'This tire fits a 15-inch wheel.',
      [['The width in inches', 'Width is 215 mm.'], ['The tire’s age in years', 'Age is in the DOT code.'], ['The maximum tire pressure in psi', 'Pressure isn’t in the size code; 15 is the wheel size.']]],
    ['What does the P at the start of a tire size mean?', 'Passenger car', 'LT would mean light truck.',
      [['Performance tire', 'P is for the vehicle type: passenger car.'], ['Pressure', 'Pressure isn’t in the size code.'], ['Ply', 'Ply count isn’t shown by the P.']]],
    ['A tire’s DOT code ends in 4523. When was it made?', 'The 45th week of 2023', 'Last four digits: week (45), then year (23).',
      [['April 5, 2023', 'It’s a week number, not month and day.'], ['2045', 'Years come last: 23.'], ['The 23rd week of 2045', 'Backward: the week comes first (45), then the year (23).']]],
    ['Where do you find the correct air pressure for your tires?', 'The door jamb sticker or owner’s manual', 'That’s the carmaker’s pressure for your car.',
      [['The tire sidewall', 'The sidewall shows the tire’s MAXIMUM, not what to fill to.'], ['The air machine’s chart at the gas station', 'The machine doesn’t know your car.'], ['The emissions sticker', 'The emissions sticker is about the engine.']]],
    ['When should you check tire pressure?', 'When the tires are cold', 'Driving heats the air and raises the reading.',
      [['Right after a long drive', 'Hot tires read high.'], ['Only in summer', 'Check every month.'], ['Only when the light comes on', 'Check before it gets that low.']]],
    ['At what depth are tires considered bald?', '2/32 inch', 'That’s where the wear bars are.',
      [['4/32 inch', 'Getting low, but legal and not bald yet.'], ['1/2 inch', 'That’s deeper than a new tire.'], ['0', 'By then it is dangerous.']]],
    ['A tire is worn down the CENTER. It was probably…', 'Over-inflated', 'Too much air makes the middle bulge and carry the load.',
      [['Under-inflated', 'That wears both edges.'], ['Out of alignment', 'That wears one edge.'], ['Perfect', 'Center wear is a problem.']]],
    ['A tire is worn on BOTH outside edges. It was probably…', 'Under-inflated', 'Low air lets the edges carry the weight.',
      [['Over-inflated', 'That wears the center.'], ['Out of alignment', 'That wears one edge.'], ['Rotated too often', 'Rotation helps even wear.']]],
    ['A tire is worn on just ONE edge. The likely cause is…', 'Bad alignment', 'The wheel is tilted or pointed wrong, so one side drags.',
      [['Over-inflation', 'Center wear.'], ['Under-inflation', 'Under-inflation wears BOTH edges, not just one.'], ['Not rotating the tires', 'Skipping rotations makes front and back wear differently, but wear on just one edge points to alignment.']]],
    ['Cupping (scalloped dips) on a tire usually means…', 'Worn shocks/struts or balance problems', 'The tire bounces and scuffs in spots.',
      [['Too much air in the tire', 'Too much air wears the center.'], ['Under-inflation', 'Under-inflation wears both edges evenly, not in dips.'], ['A bad wheel alignment (toe or camber angle)', 'Alignment wears one edge or feathers the tread.']]],
    ['What is hydroplaning?', 'The tire rides on water and loses grip', 'Water can’t escape through the tread fast enough.',
      [['A slow leak that lets the tire lose air', 'A leak loses air; hydroplaning is about water on the road.'], ['Skidding on ice', 'Ice is frozen; hydroplaning happens on standing water.'], ['The tire sliding sideways on black ice', 'Ice is different; hydroplaning is water.']]],
    ['What tread feature helps most on ice?', 'Siping (tiny slits)', 'Sipes add biting edges.',
      [['Smooth tread', 'Smooth slides.'], ['Raised white letters', 'Letters are just for looks.'], ['Higher pressure', 'More air shrinks the contact patch: less grip.']]],
    ['What does a UTQG traction grade of AA mean?', 'The best wet stopping grade', 'Traction grades: AA, A, B, C.',
      [['The best heat resistance at speed', 'That’s the temperature grade.'], ['The longest life', 'That’s treadwear.'], ['The best treadwear', 'Treadwear is the number grade, like 400.']]],
    ['Can a nail hole in the sidewall be repaired?', 'No, never repair the sidewall', 'The sidewall flexes too much; a repair won’t hold safely.',
      [['Yes, with a plug, the same as the tread', 'Plugs are only for the tread area.'], ['Yes, with fix-a-flat', 'Fix-a-flat is a temporary goo, never a safe sidewall repair.'], ['Yes, with duct tape', 'Definitely not.']]],
    ['You can only buy 2 new tires. Where should they go?', 'On the rear', 'Better grip in the back keeps the car from spinning out in the wet.',
      [['On the front, always', 'A common guess, but the rear is safer.'], ['One front, one rear', 'Never mix like that.'], ['It doesn’t matter', 'It matters: grip in the back keeps the car from spinning out.']]],
    ['TPMS has been required on new cars since…', 'September 2007', 'Federal law after tire-related crashes.',
      [['1981', 'That’s the 17-character VIN.'], ['2020', 'Much earlier.'], ['It isn’t required', 'It has been required since 2007.']]],
    ['How should lug nuts be tightened?', 'In a star pattern, then with a torque wrench', 'A star pattern pulls the wheel flat against the hub.',
      [['In a circle around the wheel, as tight as possible', 'A circle can tilt the wheel; too tight warps rotors.'], ['Only with an impact gun', 'Without a torque stick it over-tightens.'], ['One nut at a time all the way', 'Can seat the wheel crooked.']]],
    ['On a front-wheel-drive car, how do the front tires move in a rotation?', 'Straight back to the rear', 'FWD: fronts go straight back; rears cross to the front.',
      [['Cross to the opposite rear', 'That’s what the rears do on FWD (cross forward).'], ['Stay where they are', 'Then it isn’t a rotation.'], ['Swap left and right on the same axle', 'That doesn’t move tires between front and back, where wear is different.']]],
    ['Directional tires are rotated…', 'Front to back on the same side only', 'They must keep rolling the same direction.',
      [['In an X pattern', 'That would make them spin backward.'], ['Never', 'They do get rotated.'], ['Side to side on the same axle only', 'That reverses their direction.']]]
  ]
});

CC.units.push({
  id: 'usedcar', n: 8, name: 'Buying a Used Car', color: '#3ecf8e', icon: '🚙', test: 'On the final (no unit test)',
  notes: [
    ['Price words', [
      '<b>MSRP</b>: Manufacturer’s Suggested Retail Price, the “sticker price.” Usually the highest you’d see (a very popular new model can sometimes sell for more).',
      '<b>Invoice</b>: about what the dealer paid the maker for the car.',
      '<b>Fair purchase price</b>: what people in your area are actually paying (from sites like Kelley Blue Book or Edmunds). Aim for this.',
      'Usually: <b>Invoice &lt; fair price &lt; MSRP</b>.',
      '<b>Incentives / rebates</b>: money off from the maker, which can lower the price more.'
    ]],
    ['Titles', [
      '<b>Clean title</b>: never declared a total loss.',
      '<b>Salvage title</b>: an insurance company declared it a <b>total loss</b> (wreck, flood, fire).',
      '<b>Rebuilt title</b>: a salvage car that was repaired and passed inspection to drive again. Cheaper, but harder to insure, resell or trust.'
    ]],
    ['What to look for', [
      'Run the <b>VIN</b> through a <b>vehicle history report</b> (accidents, owners, title, mileage).',
      'Ask for <b>maintenance records</b>. A <b>one-owner</b> car with records is a gem.',
      'Have a mechanic do a <b>pre-purchase inspection</b>.',
      'Test-drive: brakes, steering pull, noises, warning lights, smoke.',
      'Check tires (uneven wear = alignment or suspension), fluids, rust, under the oil cap.'
    ]],
    ['Red flags', [
      'Seller won’t let a mechanic look at it, or won’t show the title.',
      'Title isn’t in the seller’s name. Salvage/rebuilt title not mentioned.',
      'Price way too good to be true.',
      'Flood signs: musty smell, mud or water lines under carpet, rust in odd places.',
      'Paint that doesn’t match, uneven gaps between panels (past accident).',
      'Warning lights on, smoke, milky oil (coolant in oil).',
      'Mileage doesn’t match the records or the wear.'
    ]],
    ['Where to buy, how to sell', [
      '<b>Dealer</b>: more paperwork and protection, sometimes warranties or <b>certified pre-owned</b>; usually costs more.',
      '<b>Private seller</b>: often cheaper and they usually know the car’s history better; no warranty, “as is.”',
      'Online sellers and auctions: convenient but harder to inspect.',
      'Selling: clean it, gather records, price it with a guide, take good photos, be honest, meet in a safe public place, sign over the title, write a bill of sale.'
    ]],
    ['Money and the market', [
      '<b>Supply and demand</b>: more buyers than cars = higher prices. Lots of cars, few buyers = lower prices.',
      'City prices are often higher because <b>more people want cars</b> (more demand). <i>Your slides say it’s because more people are selling, but more sellers would actually push prices down. Think demand.</i>',
      '<b>Reliable</b> brands keep their value (better resale).',
      '<b>Taxes and fees</b> (sales tax, title, registration) are added to the price.',
      '<b>Inflation</b> and <b>interest rates</b> raise what cars and car loans cost.',
      'Don’t buy on stereotypes (“that brand is always great/terrible”). Check the actual car.'
    ]]
  ],
  cards: [
    ['MSRP', 'Manufacturer’s Suggested Retail Price: the sticker price.'],
    ['Invoice', 'About what the dealer paid.'],
    ['Fair purchase price', 'What people actually pay in your area. Aim for this.'],
    ['Salvage title', 'Declared a total loss by insurance.'],
    ['Rebuilt title', 'A salvage car repaired and inspected to drive again.'],
    ['Vehicle history report', 'Runs the VIN: accidents, owners, title, mileage.'],
    ['Pre-purchase inspection', 'A mechanic checks the car before you buy.'],
    ['Supply and demand', 'More buyers than cars → higher prices.'],
    ['Private seller', 'Often cheaper, knows the history; sold "as is."'],
    ['Flood car signs', 'Musty smell, mud under carpet, odd rust.'],
    ['Getting ready to sell', 'Clean it, gather records, price it with a guide, take good photos, be honest.'],
    ['Closing the sale', 'Meet in a safe public place, sign over the title, write a bill of sale.'],
    ['Car stereotypes', 'Don’t buy on a brand’s reputation alone. Check the actual car.']
  ],
  quiz: [
    ['What does MSRP stand for?', 'Manufacturer’s Suggested Retail Price', 'It’s the sticker price the maker suggests.',
      [['Minimum Sale Retail Price', 'Not minimum. It’s usually the high number.'], ['Most Sold Retail Price', 'Close, but the M is for Manufacturer.'], ['Manufacturer’s Standard Resale Price', 'Not resale. MSRP is the maker’s Suggested Retail Price for a new car.']]],
    ['Which is usually the LOWEST: MSRP, invoice, or fair purchase price?', 'Invoice', 'Invoice is about what the dealer paid, so it’s usually the lowest (rebates and incentives can sometimes push a price lower).',
      [['MSRP', 'MSRP is usually the highest.'], ['Fair purchase price', 'It’s between invoice and MSRP.'], ['They’re always equal', 'They’re usually different: invoice < fair price < MSRP.']]],
    ['What price should you aim to pay?', 'The fair purchase price', 'It’s what others in your area actually pay.',
      [['MSRP', 'You’d likely overpay.'], ['Whatever the dealer says first', 'Always negotiate.'], ['Below invoice, always', 'Sometimes possible, but not a fair target.']]],
    ['A salvage title means…', 'An insurance company declared the car a total loss', 'Wreck, flood or fire damage cost more than it was worth.',
      [['It passed a safety inspection', 'That’s what a rebuilt title adds after repairs.'], ['It had only one owner', 'Ownership count isn’t what salvage means.'], ['The dealer checked the car and certified it as safe', 'That’s a certified used car, not salvage.']]],
    ['A rebuilt title means…', 'A salvage car was repaired and passed inspection', 'It can be driven again but is worth less and harder to insure.',
      [['Its engine was rebuilt or replaced at a repair shop', 'A new or rebuilt engine doesn’t change the title.'], ['It has never been in an accident', 'The opposite.'], ['The title paper was replaced', 'That’s a duplicate title.']]],
    ['What do you need to run a vehicle history report?', 'The VIN', 'The VIN connects to the car’s records.',
      [['The license plate number', 'Plates can change. The VIN is the car’s permanent ID that its records are tied to.'], ['The owner’s name', 'Reports follow the car, not the person.'], ['The paint code', 'Lots of cars share a paint code; it doesn’t identify one car.']]],
    ['Which is a red flag when buying a used car?', 'The seller won’t let a mechanic inspect it', 'An honest seller has nothing to hide.',
      [['The car has a full set of maintenance records', 'That’s a good sign.'], ['It had one owner', 'One owner is a good sign, not a red flag.'], ['It has new tires', 'Fine (check alignment, though).']]],
    ['Musty smell and mud under the carpet are signs of…', 'Flood damage', 'Flood cars rust and have electrical problems later.',
      [['A car that was detailed', 'A detail removes mud and smells.'], ['A recent detail', 'A detail removes mud.'], ['A leaky sunroof only', 'Possible, but mud under carpet points to flood water.']]],
    ['Paint that doesn’t quite match and uneven gaps between panels suggest…', 'The car was in an accident and repaired', 'Body shops rarely match perfectly.',
      [['Normal sun fading', 'Fading changes the whole car evenly; gaps don’t change.'], ['Normal factory finish', 'Factory gaps are even.'], ['The car was in a flood and then dried out', 'Floods show up as mud, rust, and a musty smell, not paint gaps.']]],
    ['Why are one-owner cars good buys?', 'Its full history is known, and it was often well kept', 'Fewer unknowns.',
      [['They are always cheaper, and they come with a warranty', 'Price depends on the car, and there is no automatic warranty. The value is the known history.'], ['They never need repairs', 'All cars need repairs.'], ['They skip sales tax', 'You still pay tax.']]],
    ['More buyers want a car than there are cars for sale. Prices will…', 'Go up', 'High demand + low supply = higher price.',
      [['Go down', 'That happens with lots of supply.'], ['Stay exactly the same', 'Demand changes prices.'], ['Drop by half', 'Prices go up, not down, when buyers outnumber cars.']]],
    ['Why are used cars often pricier in a big city?', 'More people want to buy (more demand)', 'Demand pushes prices up. (More sellers would push them down.)',
      [['More people are selling them (more supply)', 'More sellers = more supply = lower prices. A common mix-up.'], ['Cars are built in cities', 'Where cars are built doesn’t set used prices.'], ['City sales tax is lower', 'Taxes don’t explain it; demand does.']]],
    ['A plus of buying from a private seller is…', 'It’s often cheaper and they know the car’s history', 'No dealer markup.',
      [['A full warranty is included, just like at a dealer', 'Private sales are usually as-is, with no warranty.'], ['They handle all paperwork for you', 'You usually do.'], ['No inspection needed', 'Always inspect.']]],
    ['Which adds to what you pay at the end?', 'Sales tax, title, and registration fees', 'The price on the car isn’t the full cost.',
      [['The MSRP discount the dealer gives you', 'Discounts lower it.'], ['A trade-in', 'A trade-in lowers what you pay.'], ['Rebates, coupons, and loyalty discounts', 'These all lower what you pay.']]],
    ['Which car usually keeps its value best?', 'A model known for reliability', 'Buyers pay more for cars that last.',
      [['One with a salvage title and new paint', 'Worth much less.'], ['The rarest color', 'Color matters a little; reliability matters most.'], ['One with no records', 'Unknown history lowers value.']]],
    ['You sold your car. What do you write up for the buyer?', 'A bill of sale', 'A bill of sale is the written record of the sale. You also sign over the title.',
      [['A pre-purchase inspection', 'The buyer may get one before buying. It isn’t a record of the sale.'], ['A vehicle history report', 'That’s a report on the VIN, not a record of your sale.'], ['A new door sticker', 'The door sticker comes from the maker and stays on the car.']]],
    ['Where should you meet someone who wants to buy your car?', 'In a safe public place', 'Meet in a safe public place when you sell a car.',
      [['At your home, after dark', 'A safe public place is better than your home.'], ['Wherever the buyer picks', 'Pick a safe public place yourself.'], ['In an empty parking lot', 'Empty means no one is around. Choose a safe public place.']]],
    ['When you sell your car, what do you do with the title?', 'Sign it over to the buyer', 'Signing over the title moves ownership to the buyer. Then write a bill of sale.',
      [['Keep it until next year', 'The title goes to the buyer when you sell.'], ['Throw it away; it’s not needed', 'The title proves who owns the car.'], ['Mail it back to the maker', 'The maker doesn’t take titles back.']]],
    ['A friend says, “That brand is always terrible. Never buy one.” What should you do?', 'Check the actual car', 'Don’t buy on stereotypes. Look at this car’s history, inspection, and test drive.',
      [['Skip every car of that brand', 'That’s buying on a stereotype. Check the actual car.'], ['Offer less because of the brand', 'Price comes from the actual car and the market, not a stereotype.'], ['Buy it only from a dealer', 'Where you buy doesn’t replace checking the car.']]],
    ['A car is from a brand known for being great. What should you still do?', 'Check its history and get an inspection', 'Even a good brand can have a bad car. Check the actual car.',
      [['Nothing: the brand name is enough', 'That’s buying on a stereotype.'], ['Pay the full MSRP for it', 'Aim for the fair purchase price, whatever the brand.'], ['Skip the test drive, since the brand is known', 'Always test-drive. Every car is different.']]]
  ]
});

CC.units.push({
  id: 'detail', n: 9, name: 'Detailing', color: '#f2668b', icon: '✨', test: 'On the final (portfolio unit)',
  notes: [
    ['The order', [
      '<b>Wash → Clay → Polish (buff) → Wax</b>. Clean first, remove what’s stuck, fix the paint, then protect it.',
      'Wheels and tires: often first (they’re the dirtiest; you don’t splash grime onto a clean car).',
      'Interior and engine bay are separate jobs.'
    ]],
    ['Washing', [
      'In the shade, on a cool surface.',
      '<b>Two-bucket method</b>: one bucket of soapy water, one of plain rinse water for the mitt, so dirt doesn’t go back on the paint.',
      'Use car soap (not dish soap; it strips wax). Wash <b>top to bottom</b>.',
      'Dry with clean <b>microfiber</b> towels.',
      'Microfiber care: wash them separately, <b>no fabric softener</b> (it clogs the fibers), and toss any towel you dropped on the ground.'
    ]],
    ['Clay bar', [
      'Clay pulls out <b>bonded contaminants</b> that washing leaves (tree sap, rail dust, overspray). The paint should feel smooth as glass after.',
      'Always use a <b>clay lubricant</b> (spray). Glide; don’t press hard.',
      'Fold the clay to a clean side when it gets dirty. <b>If you drop it, throw it away</b>; it picks up grit that scratches.'
    ]],
    ['Polish (buffing) vs. wax', [
      '<b>Compound</b> and <b>polish</b> are abrasive: they <b>remove</b> a tiny bit of clear coat to take out swirls, scratches and dull, oxidized paint. Compound cuts more; polish is finer.',
      'Done with a <b>buffer</b>: a <b>dual-action (DA)</b> polisher is safer for beginners; a <b>rotary</b> cuts fast but can burn paint.',
      '<b>Wax</b> (or sealant) <b>protects</b>: it adds a layer that shines and repels water. No cutting.',
      'Apply wax thin, let it haze, buff it off with microfiber.',
      'Easy way to remember: polish <b>corrects</b>, wax <b>protects</b>.'
    ]],
    ['Headlight restoration', [
      'Cloudy yellow headlights are oxidized plastic.',
      '<b>Tape off</b> the paint around the light.',
      '<b>Wet-sand</b> from <b>coarse to fine</b> grit (for example 800 → 1500 → 3000). Higher number = finer.',
      '<b>Polish</b> until clear.',
      'Finish with a <b>UV sealant / clear coat</b>, or it will yellow again quickly.'
    ]],
    ['Interior', [
      'Remove trash and floor mats first.',
      'Work <b>top to bottom</b>: headliner and dash before seats and carpet.',
      'Vacuum, then clean surfaces. A <b>Tornador</b> is an air-powered cleaning gun that whips cleaner into seats and carpet.',
      'An <b>extractor</b> shampoos carpets and pulls the dirty water out.',
      'Glass last, with microfiber.'
    ]],
    ['Engine bay', [
      'Engine <b>cool</b>, not hot.',
      '<b>Cover</b> electrical parts (alternator, fuse box, air intake) with plastic.',
      'Spray degreaser, agitate with brushes, rinse with <b>low pressure</b> (no pressure washer blasting).',
      'Dry, then dress the plastic and rubber.'
    ]]
  ],
  cards: [
    ['Detail order', 'Wash → Clay → Polish → Wax.'],
    ['Two-bucket method', 'Soap bucket + rinse bucket so dirt doesn’t go back on the paint.'],
    ['Clay bar', 'Removes bonded contaminants; use lube; toss if dropped.'],
    ['Polish', 'Abrasive: removes swirls and oxidation (corrects).'],
    ['Wax', 'Protects and shines (no cutting).'],
    ['Compound vs polish', 'Compound cuts more; polish is finer.'],
    ['DA polisher', 'Dual-action buffer, safer for beginners.'],
    ['Microfiber care', 'Wash separately, no fabric softener.'],
    ['Headlight restoration', 'Tape, wet-sand coarse to fine, polish, UV sealant.'],
    ['Sandpaper grit', 'Higher number = finer.'],
    ['Tornador', 'Air-powered interior cleaning gun.'],
    ['Engine bay', 'Cool engine, cover electrical, degreaser, low-pressure rinse.']
  ],
  quiz: [
    ['What is the right order for paint care?', 'Wash, clay, polish, wax', 'Clean, remove stuck contamination, correct, then protect.',
      [['Wax, polish, clay, wash', 'Backward: you’d wax over dirt.'], ['Wash, wax, clay, polish', 'Clay and polish would strip the fresh wax.'], ['Polish, wash, wax, clay', 'Polishing a dirty car grinds dirt into the paint.']]],
    ['What does a clay bar remove?', 'Bonded contaminants washing leaves behind', 'Sap, rail dust and overspray that stick to the paint.',
      [['Deep scratches that go through the clear coat', 'Clay doesn’t cut paint; deep scratches need polishing or more.'], ['Old wax only', 'That’s not its purpose.'], ['Swirl marks left by the car wash', 'Swirls need polishing; clay only lifts contamination.']]],
    ['You drop your clay bar on the ground. What should you do?', 'Throw it away', 'It picked up grit that will scratch the paint.',
      [['Rinse it and keep going', 'Grit stays embedded.'], ['Fold it once', 'Grit is still inside.'], ['Use more lube', 'Lube won’t remove the grit.']]],
    ['What do you use with a clay bar so it glides?', 'Clay lubricant spray', 'Without lube it drags and marks the paint.',
      [['Wax', 'Wax is the last step; clay needs a slippery lube.'], ['Dry paint', 'It would drag and scratch.'], ['Dish soap and warm water', 'Dish soap strips protection; use clay lube.']]],
    ['What is the main difference between polish and wax?', 'Polish removes defects; wax protects', 'Polish corrects, wax protects.',
      [['They are the same', 'They do opposite jobs.'], ['Wax is the abrasive one; polish isn’t', 'Backward: polish is the abrasive one.'], ['Wax removes swirl marks', 'Wax only fills and protects; polish removes swirls.']]],
    ['Which buffer is safer for a beginner?', 'Dual-action (DA) polisher', 'It moves in an orbit and is less likely to burn the paint.',
      [['High-speed rotary buffer', 'Rotaries cut fast and can burn paint.'], ['Angle grinder', 'Never on paint!'], ['Drill with a sponge', 'Not safe or even.']]],
    ['Why use two buckets when washing?', 'So the mitt’s dirt doesn’t go back on the paint', 'Rinse bucket catches the grit.',
      [['One for wheels, one for windows', 'Not the method.'], ['One for soap, one for wax', 'Wax isn’t part of washing.'], ['So you never have to rinse the car off afterward', 'You still rinse; the second bucket rinses the mitt.']]],
    ['Why not use fabric softener on microfiber towels?', 'It coats the fibers so they can’t grab dirt', 'Softener coats the microfibers.',
      [['It leaves a strong smell on the car’s paint', 'Smell isn’t the problem; clogged fibers are.'], ['It makes them too soft', 'Soft is fine. The coating stops them from grabbing dirt.'], ['It’s fine to use', 'Softener clogs microfiber, so skip it.']]],
    ['Why not wash a car with dish soap?', 'It strips off the wax protection', 'Dish soap is a strong degreaser.',
      [['It doesn’t make enough suds to lift dirt', 'Suds aren’t the issue; it strips wax.'], ['It’s too gentle', 'The opposite.'], ['It scratches the paint', 'The problem is chemistry (stripping wax), not scratching.']]],
    ['In headlight restoration, which sandpaper do you use FIRST?', 'The coarsest (lowest number), like 800', 'Go coarse to fine, low number to high.',
      [['The finest (highest number), like 3000', 'Fine paper last.'], ['Any order', 'Order matters.'], ['None; just wax it', 'Wax won’t remove oxidation.']]],
    ['What is the last step of headlight restoration?', 'Put on a UV sealant / clear coat', 'Without it the plastic yellows again fast.',
      [['Wet-sand with 800', 'That’s the start.'], ['Tape off the paint', 'That’s the very first step.'], ['Polish it until it is fully clear', 'Polishing comes right before the sealant.']]],
    ['In the interior, which order is right?', 'Top to bottom', 'Dust falls, so do the top first.',
      [['Bottom to top', 'You’d dirty the floor again.'], ['Glass first', 'Glass is last.'], ['Any order', 'Top to bottom saves work.']]],
    ['What is a Tornador?', 'An air-powered interior cleaning gun', 'It whips cleaner and air into fabric.',
      [['A tire machine part', 'The tire machine has a mount head ("duck"); a Tornador is for interiors.'], ['A clay bar brand', 'Clay is for paint outside; a Tornador cleans inside.'], ['A foam buffer pad for polishing paint', 'Buffer pads polish paint; a Tornador blows cleaner into fabric.']]],
    ['Before washing an engine bay you should…', 'Let it cool and cover electrical parts', 'Cold water on hot parts can crack them; water in electrical parts causes problems.',
      [['Pressure-wash it right away while it’s warm', 'High pressure forces water into electrical parts, and hot parts can crack.'], ['Drain the oil', 'Not needed for cleaning.'], ['Start the engine so it warms up', 'It should be off and cool.']]],
    ['What do you do FIRST when you detail a car’s interior?', 'Remove the trash and floor mats', 'Trash and mats come out first. Then you work top to bottom.',
      [['Clean the inside windows', 'Glass is last.'], ['Shampoo the carpet', 'Carpet comes later, after vacuuming.'], ['Wipe down the dashboard and console', 'Trash and mats come out before you clean surfaces.']]],
    ['What do you clean LAST in the interior, and with what?', 'The glass, with microfiber', 'Glass goes last, with a microfiber towel.',
      [['The headliner, with a Tornador', 'The headliner is near the start (top to bottom).'], ['The carpet, with a vacuum', 'Carpet comes before the glass.'], ['The dash, with degreaser', 'The dash comes early, and degreaser is for the engine bay.']]],
    ['Before you clean the engine bay, which part should you cover with plastic?', 'The fuse box', 'Cover electrical parts like the alternator, fuse box, and air intake.',
      [['The oil fill cap', 'Keep caps closed, but the parts to cover are the electrical ones.'], ['The radiator fins', 'The parts to cover are electrical: alternator, fuse box, air intake.'], ['The washer fluid tank', 'The parts to cover are electrical: alternator, fuse box, air intake.']]],
    ['How should you rinse an engine bay after degreasing?', 'With low pressure, not a pressure washer', 'Rinse gently with low pressure. No pressure washer blasting.',
      [['With a pressure washer, held up close', 'Too strong. It can force water into electrical parts.'], ['With hot water while it runs', 'The engine should be cool and off.'], ['Don’t rinse; let it dry on', 'Rinse the degreaser off with low pressure.']]]
  ]
});

/* ---------- Put it in order ---------- */
CC.orders = [
  { id: 'pass', unit: 'safety', title: 'Use a fire extinguisher (PASS)', steps: [
    ['Pull the pin', 'The pin keeps the handle from being squeezed by accident.'],
    ['Aim at the base of the fire', 'The fuel is at the bottom.'],
    ['Squeeze the handle', 'This releases the agent.'],
    ['Sweep side to side', 'Covers the whole base of the fire.']] },
  { id: 'jump', unit: 'road', title: 'Jump-start a car', steps: [
    ['Both cars off, cables untangled', 'Safe start: no sparks, no tangles.'],
    ['Red clamp on the DEAD battery’s +', 'Positive first, dead car first.'],
    ['Red clamp on the GOOD battery’s +', 'Now both positives are connected.'],
    ['Black clamp on the GOOD battery’s −', 'Negative on the good battery.'],
    ['Black clamp on bare metal of the DEAD car, away from the battery', 'This last clamp may spark, so keep it away from battery gas.'],
    ['Start the good car and let it run a few minutes', 'It charges the dead battery a little.'],
    ['Start the dead car', 'Now it should crank.'],
    ['Remove the clamps in reverse order', 'Black off the metal first, red off the dead battery last.']] },
  { id: 'flat', unit: 'road', title: 'Change a flat tire', steps: [
    ['Pull far off the road onto flat ground; hazards on', 'Safety first.'],
    ['Parking brake on and block a wheel', 'Keeps the car from rolling.'],
    ['Loosen the lug nuts a little while the tire is on the ground', 'On the ground, the wheel can’t spin.'],
    ['Jack the car at its lift point', 'Lift points are strong.'],
    ['Remove the lug nuts and the flat', 'Set the nuts somewhere safe.'],
    ['Put on the spare and start the nuts by hand', 'Hand-starting prevents cross-threading.'],
    ['Lower the car', 'Weight on the tire stops it from spinning.'],
    ['Tighten the nuts in a star pattern', 'Pulls the wheel on evenly.']] },
  { id: 'checkoil', unit: 'oil', title: 'Check the oil level', steps: [
    ['Park on level ground and shut the engine off', 'Tilted car = wrong reading.'],
    ['Wait a few minutes', 'Oil drains back to the pan.'],
    ['Pull out the dipstick and wipe it clean', 'The first pull is smeared.'],
    ['Push it all the way back in', 'Must be fully seated for a true reading.'],
    ['Pull it out and read the level between the marks', 'Add-to-full is about 1 quart.']] },
  { id: 'oilchange', unit: 'oil', title: 'Change the oil', steps: [
    ['Warm the engine briefly, shut it off, lift the car safely', 'Warm oil drains better; lift points and locks for safety.'],
    ['Put the drain pan under the plug and remove the drain plug', 'Let it drain completely.'],
    ['Reinstall the drain plug with a new washer', 'Snug to spec; don’t strip it.'],
    ['Remove the old oil filter with a filter wrench', 'Oil will drip, so keep the pan under it.'],
    ['Oil the new filter’s gasket and screw it on by hand', 'Helps it seal and come off next time.'],
    ['Lower the car and add new oil through the fill cap', 'The right type and amount from the manual.'],
    ['Start the engine and check for leaks', 'Check at the plug and filter.'],
    ['Shut off, check the dipstick, reset the reminder, recycle the old oil', 'EPA: old oil gets recycled, never dumped.']] },
  { id: 'oilpath', unit: 'oil', title: 'The path oil takes', steps: [
    ['Oil pan', 'Oil sits at the bottom of the engine.'],
    ['Pickup tube', 'Sucks oil up from the pan.'],
    ['Oil pump', 'Pushes oil under pressure.'],
    ['Oil filter', 'Cleans the oil.'],
    ['Passages to the moving parts', 'Oil coats bearings, cam and more.'],
    ['Drains back to the oil pan', 'And the loop starts again.']] },
  { id: 'brakepath', unit: 'brakes', title: 'Brake pedal to wheel', steps: [
    ['Driver presses the brake pedal', 'The start.'],
    ['Brake booster adds force', 'Uses engine vacuum.'],
    ['Master cylinder makes hydraulic pressure', 'Fluid is pushed out.'],
    ['Steel brake lines carry the fluid', 'Rigid lines along the body.'],
    ['Rubber brake hose at the wheel', 'Flexible so the wheel can move.'],
    ['Caliper piston squeezes the pads on the rotor', 'Friction turns motion into heat.']] },
  { id: 'rotate', unit: 'tires', title: 'Rotate tires on the lift', steps: [
    ['Find the right socket size for the lug nuts', 'Most are 19 or 21 mm.'],
    ['Raise the car and set it on the lift locks', 'Never work under an unlocked lift.'],
    ['Remove the lug nuts with the impact gun', 'Keep the nuts together.'],
    ['Move each tire to its new spot using the rotation chart', 'Right pattern for the drivetrain.'],
    ['Thread all lug nuts by hand', 'All the way down, no cross-threading.'],
    ['Snug them with the impact and a torque stick in a star pattern', 'The stick prevents over-tightening.'],
    ['Lower the car until the tires just touch the ground', 'So the wheel can’t spin.'],
    ['Torque every lug nut with a torque wrench (star pattern)', 'Final, exact tightness.']] },
  { id: 'plug', unit: 'tires', title: 'Plug a tire', steps: [
    ['Inflate the tire (in the cage) and find the hole', 'You need air to find and test the leak.'],
    ['Drill/clear the hole', 'Opens a clean path.'],
    ['Ream the hole in and out several times', 'Cleans and roughs it up for the plug.'],
    ['Push the plug in about 3/4 of the way, straight down', 'Use your body weight.'],
    ['Pull the tool straight up and out quickly', 'The plug stays in.'],
    ['Check for bubbles with soapy water', 'No bubbles = sealed.']] },
  { id: 'detailorder', unit: 'detail', title: 'Detail the paint', steps: [
    ['Wash (two buckets, top to bottom)', 'Remove loose dirt first.'],
    ['Dry with microfiber', 'No water spots.'],
    ['Clay bar with lubricant', 'Pulls out bonded contaminants.'],
    ['Polish with a buffer', 'Removes swirls and oxidation.'],
    ['Apply wax thin, let it haze', 'Protection layer.'],
    ['Buff the wax off with microfiber', 'Shine.']] },
  { id: 'headlight', unit: 'detail', title: 'Restore a headlight', pic: 'wiper-headlight', picCap: 'Before (left): yellow and cloudy from sun damage. After (right): clear again.', steps: [
    ['Clean the headlight', 'Start clean.'],
    ['Tape off the paint around it', 'Protects the paint from sandpaper.'],
    ['Wet-sand with coarse grit (about 800)', 'Removes the yellow oxidation.'],
    ['Wet-sand with medium grit (about 1500)', 'Removes the coarse scratches.'],
    ['Wet-sand with fine grit (about 3000)', 'Almost clear now.'],
    ['Polish until clear', 'Brings back the shine.'],
    ['Apply UV sealant / clear coat', 'Keeps it from yellowing again.']] },
  { id: 'lift', unit: 'safety', title: 'Use the shop lift', steps: [
    ['Drive the car in centered; engine off, parking brake on', 'Balanced over the lift.'],
    ['Place the lift arms/pads under the lift points', 'Pinch welds or frame points.'],
    ['Raise it a few inches and shake-test it', 'Make sure it’s stable before going up.'],
    ['Raise it to working height', 'Watch the whole car as it goes up.'],
    ['Lower it onto the locks', 'Locks hold it, not the hydraulics.'],
    ['When done: raise off the locks, release the lock, lower slowly', 'Clear the area first.']] }
];

/* ---------- Sort it ---------- */
CC.sorts = [
  { id: 'fireclass', unit: 'safety', title: 'Fire classes', bins: ['Class A', 'Class B', 'Class C', 'Class D'], items: [
    ['Burning shop rags (dry)', 0, 'Cloth leaves ash: Class A.'], ['Cardboard boxes', 0, 'Paper/cardboard: Class A.'], ['A wooden pallet', 0, 'Wood: Class A.'],
    ['Spilled gasoline', 1, 'Flammable liquid: Class B.'], ['Motor oil', 1, 'Flammable liquid: Class B.'], ['Paint thinner', 1, 'Flammable liquid: Class B.'],
    ['An extension cord', 2, 'Electrical: Class C.'], ['A battery charger', 2, 'Electrical: Class C.'], ['A shop light that shorted', 2, 'Electrical: Class C.'],
    ['Magnesium wheel shavings', 3, 'Burning metal: Class D.']] },
  { id: 'agencies', unit: 'safety', title: 'OSHA, EPA or MSDS?', bins: ['OSHA', 'EPA', 'MSDS / SDS'], items: [
    ['Rules that keep workers safe on the job', 0, 'OSHA = worker safety.'], ['Requires eye protection in the shop', 0, 'Worker safety: OSHA.'], ['Inspects a workplace for hazards', 0, 'OSHA inspects workplaces.'],
    ['Rules for getting rid of used oil', 1, 'Environment: EPA.'], ['Keeps antifreeze out of storm drains', 1, 'Environment: EPA.'], ['Air pollution limits for cars', 1, 'The EPA sets emissions rules.'],
    ['First aid for a chemical splash', 2, 'Each chemical’s sheet lists first aid.'], ['How flammable brake cleaner is', 2, 'The sheet lists the dangers.'], ['How to store a chemical safely', 2, 'Handling and storage are on the sheet.']] },
  { id: 'smoke', unit: 'road', title: 'Tailpipe smoke', bins: ['Burning oil', 'Burning coolant', 'Too much fuel', 'Normal'], items: [
    ['Blue-gray smoke', 0, 'Blue = oil.'], ['Smoke that smells like burnt oil', 0, 'Oil burning in the cylinders.'],
    ['Thick white smoke, sweet smell', 1, 'Coolant smells sweet and makes white smoke.'], ['White smoke and the coolant level keeps dropping', 1, 'Coolant is going somewhere: being burned.'],
    ['Black, sooty smoke', 2, 'Unburned fuel.'], ['Black smoke and bad gas mileage', 2, 'Running rich wastes fuel.'],
    ['Thin white wisps on a cold morning that go away', 3, 'Just water vapor.'], ['No visible smoke at all', 3, 'That’s how it should be.']] },
  { id: 'dashcolor', unit: 'road', title: 'What should you do?', bins: ['Stop soon and safely', 'Check soon', 'Just information'], items: [
    ['Oil pressure light (red)', 0, 'Low oil pressure ruins engines fast.'], ['Temperature light (red)', 0, 'Overheating: stop before damage.'], ['Brake warning light (red)', 0, 'Brakes are safety-critical.'], ['Flashing check engine light', 0, 'Serious misfire.'],
    ['Steady check engine light', 1, 'Get it scanned soon.'], ['Tire pressure light', 1, 'Check and fill the tires.'], ['Low fuel light', 1, 'Get gas soon.'],
    ['Headlights-on indicator (green)', 2, 'Just tells you they’re on.'], ['Cruise control on (green)', 2, 'Information only.'], ['High beams on (blue)', 2, 'Information only.']] },
  { id: 'leaks', unit: 'vin', title: 'What’s leaking?', bins: ['Engine oil', 'Coolant', 'Transmission fluid', 'Washer fluid', 'Water (normal)'], items: [
    ['Brown or black, slippery', 0, 'Used oil is dark.'], ['Amber and slippery, near the oil pan', 0, 'New oil is amber.'],
    ['Bright green, smells sweet', 1, 'Standard coolant.'], ['Orange or pink, smells sweet', 1, 'Extended-life coolant (Dex-Cool). For your class: your teacher says green = older standard, orange/pink = extended life. On a real car: coolant comes in many colors now, so go by the owner’s manual and the label on the jug.'],
    ['Red, oily, near the middle of the car', 2, 'ATF is dyed red.'],
    ['Bright blue, thin like water', 3, 'Washer fluid.'],
    ['Clear water dripping under the front on a hot day', 4, 'A/C condensation, normal.']] },
  { id: 'wear', unit: 'tires', title: 'Tire wear patterns', bins: ['Over-inflated', 'Under-inflated', 'Alignment', 'Shocks / balance'], items: [
    ['Worn down the center', 0, 'Too much air bulges the center.'], ['Middle bald, edges fine', 0, 'Over-inflation.'],
    ['Both outside edges worn', 1, 'Low air: edges carry the load.'], ['Edges bald, middle fine', 1, 'Under-inflation.'],
    ['Only the inside edge worn', 2, 'The wheel is tilted.'], ['Feathered tread (sharp on one side of each block)', 2, 'Toe alignment.'],
    ['Cupped / scalloped dips around the tire', 3, 'The tire bounces: worn shocks or out of balance.']] },
  { id: 'brakefluid', unit: 'brakes', title: 'Brake fluids', bins: ['DOT 3', 'DOT 4', 'DOT 5'], items: [
    ['Most common; most makers call for it', 0, 'DOT 3 is the standard.'], ['Glycol, soaks up water, lowest boiling point of the three', 0, 'DOT 3.'],
    ['Glycol with a higher boiling point', 1, 'DOT 4 adds boiling resistance.'], ['Can mix with DOT 3 but the boiling point drops', 1, 'DOT 4.'],
    ['Silicone-based', 2, 'DOT 5 = silicone.'], ['Does NOT absorb water', 2, 'DOT 5 is not hygroscopic.'], ['Never mix with the others', 2, 'DOT 5 doesn’t mix.']] },
  { id: 'calipers', unit: 'brakes', title: 'Fixed or floating caliper?', bins: ['Fixed caliper', 'Floating / sliding caliper'], items: [
    ['Pistons on both sides of the rotor', 0, 'Fixed.'], ['Bolted solid; doesn’t move', 0, 'Fixed.'], ['Common on performance cars', 0, 'Fixed is stronger and more even.'],
    ['Piston on the inside only', 1, 'Floating.'], ['Slides on pins', 1, 'Floating.'], ['Most common on everyday cars; cheaper', 1, 'Floating.']] },
  { id: 'polishwax', unit: 'detail', title: 'Polish or wax?', bins: ['Polish / compound', 'Wax / sealant'], items: [
    ['Removes swirl marks', 0, 'Polish is abrasive.'], ['Takes off a tiny layer of clear coat', 0, 'That’s how it corrects.'], ['Brings dull, oxidized paint back', 0, 'Cuts off the oxidation.'],
    ['Adds a protective layer', 1, 'Wax protects.'], ['Makes water bead up', 1, 'Wax repels water.'], ['Last step of a paint detail', 1, 'Protect after correcting.']] },
  { id: 'title', unit: 'usedcar', title: 'Good sign or red flag?', bins: ['Good sign', 'Red flag'], items: [
    ['Full maintenance records', 0, 'Shows care.'], ['One owner', 0, 'Known history.'], ['Seller welcomes a mechanic’s inspection', 0, 'Nothing to hide.'], ['Clean title in the seller’s name', 0, 'As it should be.'],
    ['Musty smell and damp carpet', 1, 'Flood damage.'], ['Price far below every other one like it', 1, 'Too good to be true.'], ['Seller won’t show the title', 1, 'Could be stolen or salvage.'], ['Panel gaps uneven, paint slightly off', 1, 'Past accident.'], ['Milky, light-brown oil on the dipstick', 1, 'Coolant in the oil.']] },
  { id: 'sticker', unit: 'vin', title: 'Which sticker?', bins: ['Door jamb sticker', 'Emissions (VECI) sticker'], items: [
    ['Correct tire pressure', 0, 'On the door.'], ['Tire size', 0, 'On the door.'], ['GVWR', 0, 'On the door.'], ['Month and year built', 0, 'On the door.'], ['Paint code', 0, 'On the door.'],
    ['Engine size and engine family', 1, 'Under the hood.'], ['Emissions standard it meets', 1, 'Under the hood.'], ['Vacuum hose diagram', 1, 'Under the hood.']] }
];

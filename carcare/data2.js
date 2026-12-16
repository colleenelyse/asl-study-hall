/* asl.cool/carcare: study content, Units 6-9, plus the put-in-order and sort activities (2026-12-09). */
window.CC = window.CC || {};
CC.units = CC.units || [];

CC.units.push({
  id: 'brakes', n: 6, name: 'Brakes', color: '#a685f2', icon: '🛑', test: 'Unit 6 test (26 pts) + final',
  notes: [
    ['How brakes stop a car', [
      'A moving car has <b>kinetic energy</b> (energy of motion). Brakes change it into <b>heat energy</b> using <b>friction</b>.',
      'That’s why brakes get hot, and why heat is their enemy.',
      'Brakes are <b>hydraulic</b>: fluid can’t be squeezed, so pushing it at one end pushes it at the other.',
      'The <b>first brakes</b> worked with rods and levers. They had all kinds of problems: the parts rusted and stuck, they bent, flexed, and stretched, and it was hard to make the push change direction. Hydraulics fixed all of that.',
      'Cars use <b>hydraulics</b> (brake fluid). Big <b>semi trucks</b> use <b>air brakes</b> (<b>pneumatics</b>: compressed air).',
      '<b>Fastest stop:</b> a tire braking hard, right up to the point <b>just before</b> it starts to skid. A locked, skidding tire stops slower and can’t steer. ABS keeps the tires near that point for you.'
    ]],
    ['The path, pedal to wheel', [
      '<b>Brake pedal</b> → <b>brake booster</b> (uses engine vacuum to make pushing easier) → <b>master cylinder</b>. (On a real car: some diesels, hybrids, and electric cars have no engine vacuum, so they use a pump or an electric booster instead.)',
      'The master cylinder feeds <b>two separate circuits</b>. If one line bursts, the other circuit still gives you about half your brakes: the pedal goes low and stops take much longer.',
      'The <b>master cylinder</b> sits on the <b>firewall</b> in front of the driver. It <b>stores</b> brake fluid in its reservoir and <b>turns your foot’s push into hydraulic pressure</b>. Check the level through the see-through plastic.',
      '<b>Brake lines</b> are <b>rigid steel tubes</b> along the car body. <b>Brake hoses</b> are <b>flexible rubber</b> at each wheel so the wheel can move and steer. The steel lines themselves don’t move: they connect to the rubber hoses, and the hoses do the bending.',
      '<b>Why the fluid level drops:</b> as the pads wear, the caliper pistons sit farther out and hold more fluid, so the reservoir level slowly goes down. A fast drop means a <b>leak</b>. Heat, evaporation, or water in the fluid don’t make the level drop.',
      'A <b>proportioning valve</b> sends less pressure to the rear so the back wheels don’t lock first.',
      'At the wheel: a <b>caliper</b> (disc brakes) or a <b>wheel cylinder</b> (drum brakes) turns the pressure into a squeeze.'
    ]],
    ['Disc brakes', [
      'Parts: <b>rotor</b> (disc that spins with the wheel), <b>caliper</b> (clamp with a piston), <b>pads</b> (friction material), <b>brake hose</b>.',
      'Remember: disc brakes use <b>pads</b>; drum brakes use <b>shoes</b>.',
      'The caliper’s piston squeezes the pads against both sides of the rotor.',
      'The <b>front brakes do about 80%</b> of the stopping (weight shifts forward), so fronts are almost always disc.',
      'Rotors can be <b>solid</b> (often rear) or <b>vented</b> (cooling fins inside), and performance rotors can be <b>slotted</b> or <b>cross-drilled</b>.',
      'A square-cut <b>O-ring</b> seals the caliper piston and pulls it back a little when you let off the pedal.',
      'Pads have <b>slots</b> to let out gas and dust (prevents <b>gas fade</b>).'
    ]],
    ['Two kinds of calipers', [
      '<b>Floating / sliding caliper</b>: piston(s) on the <b>inside only</b>. The piston pushes the inner pad; the caliper <b>slides on pins</b> and pulls the outer pad in. Common on regular cars, cheaper.',
      '<b>Fixed caliper</b>: bolted solid, does not move, with <b>pistons on both sides</b> of the rotor. Stronger and more even; used on performance cars.',
      '<b>How to tell:</b> look at <b>where</b> the pistons are, not how many. Pistons on both sides = fixed. Piston(s) on the inside only = sliding/floating. Some sliding calipers have two pistons, both on the inside, and they are still sliding.'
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
      '<b>DOT 3</b>: glycol-based, <b>hygroscopic</b> (soaks up water from the air). <b>For your class:</b> your teacher says DOT 3 is what most brake systems use. <b>On a real car:</b> many newer cars call for DOT 4, so check the reservoir cap or the owner’s manual.',
      '<b>DOT 4</b>: like DOT 3 with a higher boiling point. Can be mixed with DOT 3, but the mix boils at a lower temperature than pure DOT 4.',
      '<b>DOT 5</b>: <b>silicone</b>-based, <b>not</b> hygroscopic, purple. <b>Never mix</b> it with the others.',
      '(DOT 5.1 is glycol, despite the name, and mixes with 3 and 4.)',
      'Quick check: <b>DOT 3 + DOT 4 = OK</b>. <b>DOT 5 + anything else = no.</b> If someone says DOT 4 mixes with DOT 5, or DOT 3 doesn’t mix with DOT 4, they’re wrong.',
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
      '<b>Squeal</b>: worn pads (wear indicator), brake dust build-up, contaminated (oily or greasy) pads, glazing, missing hardware.',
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
    ['Proportioning valve', 'Sends less pressure to the rear brakes.'],
    ['Semi truck brakes', 'Air brakes (pneumatics).'],
    ['Pads or shoes?', 'Pads on disc brakes, shoes on drum brakes.'],
    ['Low brake fluid', 'Worn pads (slow drop) or a leak (fast drop).'],
    ['Fixed or sliding?', 'Look WHERE the pistons are: both sides = fixed; inside only = sliding.']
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
    ['For your class, which brake fluid do most brake systems use?', 'DOT 3', 'For your class: your teacher says DOT 3 is what most brake systems use. On a real car: many newer cars call for DOT 4, so check the reservoir cap or the owner’s manual.',
      [['DOT 5', 'Rare; mostly classic or military vehicles.'], ['Motor oil', 'Never in brakes!'], ['ATF', 'Transmission fluid ruins brake seals.']]],
    ['Can DOT 4 be mixed with DOT 3?', 'Yes; the mix boils lower than DOT 4', 'They’re both glycol, so they mix, but the mix boils at a lower temperature than pure DOT 4.',
      [['No; they react and turn to gel', 'They are both glycol, so they mix fine. DOT 5 is the one that doesn’t.'], ['Only in an emergency, then flush it', 'They mix any time; mixing just lowers the boiling point.'], ['Only with DOT 5 added too', 'DOT 5 mixes with nothing.']]],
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
      [['No: shoes need at least 1/8 inch', '1/8 inch is the minimum for disc pads, not drum shoes.'], ['No: shoes need at least 1/4 inch', 'Your class minimum for shoes is 1/16 inch.'], ['Only if the car has ABS on all four wheels', 'ABS doesn’t change the shoe minimum: 1/16 inch.']]],
    ['The steel brake lines can’t bend, but the wheels bounce and steer. How does fluid still reach the wheel?', 'Through a flexible rubber brake hose', 'The rigid steel line ends at a rubber hose, and the hose bends as the wheel moves.',
      [['The steel line has coiled springs in it', 'Steel brake lines don’t have springs. The hose does the bending.'], ['Through clear plastic tubing that stretches', 'Plastic can’t hold brake pressure.'], ['A cable carries the push instead', 'A cable runs the parking brake, not the service brakes.']]],
    ['A rubber brake hose at the front wheel is cracked. What job does that hose do?', 'Carries fluid to a wheel that moves and steers', 'The hose links the fixed steel line to the moving wheel.',
      [['It cools the brake fluid', 'Hoses don’t cool the fluid.'], ['It stores extra brake fluid for long, hard stops', 'The master cylinder reservoir stores fluid.'], ['It carries air to cool the rotor', 'Brake hoses carry fluid, not air.']]],
    ['On a disc brake, what is the friction material that squeezes the rotor?', 'The brake pads', 'The caliper pushes the pads against both sides of the rotor.',
      [['The brake shoes', 'Shoes are in drum brakes.'], ['The wheel cylinder', 'That is a drum-brake part that pushes shoes.'], ['The rotor’s own coating', 'The rotor is what gets squeezed.']]],
    ['Pads or shoes: which goes with which brake?', 'Pads with discs, shoes with drums', 'Disc brakes squeeze a rotor with pads. Drum brakes push shoes out into a drum.',
      [['Shoes with discs, pads with drums', 'That is backward. Pads squeeze a disc; shoes press out against the inside of a drum.'], ['Both kinds of brakes use shoes', 'Disc brakes use pads.'], ['Both kinds of brakes use pads', 'Drum brakes use shoes.']]],
    ['Over a year the brake fluid level slowly dropped, with no leaks. Why?', 'The pads wore, so the calipers hold more fluid', 'As pads wear, the pistons move out and more fluid sits in the calipers.',
      [['It boiled off on hot days', 'Brake fluid stays sealed inside the system.'], ['It dried up over the winter', 'Brake fluid doesn’t dry up in a closed system.'], ['Water mixed into the old fluid and used it all up', 'Water makes fluid worse but doesn’t lower the level.']]],
    ['Which is a real cause of low fluid in the brake reservoir?', 'Worn-out pads or a leak', 'Worn pads make the level drop slowly; a leak makes it drop fast.',
      [['A hot summer week', 'Heat doesn’t make the fluid disappear.'], ['Leaving the car parked a long time', 'Parking doesn’t lower the level.'], ['Fresh fluid at the last service', 'New fluid doesn’t lower the level.']]],
    ['A caliper has two pistons, both on the inner side of the rotor. Fixed or sliding?', 'Sliding: all its pistons are on one side', 'Where the pistons are matters, not how many. All on the inside = sliding (floating).',
      [['Fixed: it has two pistons', 'Counting pistons doesn’t tell you. Both are on one side.'], ['Fixed: pistons on the inside mean it’s fixed', 'Inside-only pistons mean sliding.'], ['You can’t tell by looking', 'You can: check where the pistons are.']]],
    ['How can you tell a fixed caliper by looking?', 'It has pistons on both sides of the rotor', 'A fixed caliper is bolted solid and pushes from both sides.',
      [['It has exactly two pistons', 'Some sliding calipers have two pistons too, both on the inside.'], ['It has just one piston, on the outside of the rotor', 'Fixed calipers have pistons on both sides.'], ['It slides on two pins', 'Sliding on pins means a sliding caliper.']]],
    ['Why did hydraulics replace old rod-and-lever brakes?', 'Rods rusted, stuck, bent, and stretched', 'Rods also made it hard to turn the push around corners. Fluid fixes all of that.',
      [['Rods were too quiet to hear', 'Noise wasn’t the problem.'], ['Rods needed brake fluid to work, and it kept leaking', 'Rods are mechanical; no fluid.'], ['Hydraulics made cars faster', 'Brakes are about stopping.']]],
    ['What do big semi trucks use to apply their brakes?', 'Compressed air (air brakes)', 'Semis use pneumatics: air pressure applies the brakes.',
      [['Brake fluid, just like cars', 'Cars use hydraulics; semis use air.'], ['Engine vacuum only', 'Vacuum helps car brakes; semis use air.'], ['Electric motors at each wheel', 'Not on a regular semi.']]],
    ['Which tire stops the car fastest?', 'One braking hard, just short of skidding', 'Grip is greatest right before the tire starts to slide.',
      [['One that is locked up and skidding on the road', 'A skidding tire stops slower and can’t steer.'], ['One braking very gently', 'Gentle braking takes much longer.'], ['One that is still spinning freely', 'A free-spinning tire isn’t braking.']]],
    ['Besides worn pads, what else can make brakes squeal?', 'Brake dust or oily, contaminated pads', 'Dust build-up and contaminated linings both squeal, and so do worn pads.',
      [['A brake fluid reservoir filled right to the top', 'Fluid level doesn’t make noise.'], ['Brand new tires', 'Tires don’t make brakes squeal.'], ['Fresh, clean rotors', 'Clean rotors don’t cause squeal.']]],
    ['A classmate says DOT 5 is fine to add to DOT 4. Is that right?', 'No: DOT 5 mixes with neither 3 nor 4', 'DOT 5 is silicone. DOT 3 and 4 are glycol and mix with each other, but never with DOT 5.',
      [['Yes: higher numbers always mix', 'DOT 5 is a different chemical. It mixes with nothing.'], ['Yes, but only in winter', 'Season doesn’t matter.'], ['Only if both bottles are brand new and sealed', 'New or old, DOT 5 doesn’t mix.']]]
  ]
});

CC.units.push({
  id: 'tires', n: 7, name: 'Tires', color: '#4ab0f5', icon: '🛞', test: 'Unit 7 test (25 pts) + lab',
  notes: [
    ['Why tires and tread', [
      'Tires do two jobs: they give <b>grip (friction)</b> with the road, and they <b>soak up</b> bumps.',
      'Tread does three jobs: the grooves <b>channel water away</b> from under the tire, the edges <b>bite</b> into snow and ice, and the open spaces (<b>voids</b>) let mud and snow clear out so the tread doesn’t pack full.',
      '<b>The single most important thing for tire life:</b> keep them at the carmaker’s recommended pressure (door sticker). Rotating them and driving smoothly help too.'
    ]],
    ['Reading the sidewall (P-metric)', [
      'Example: <b>P215/65R15 95H</b>',
      '<b>P</b> = passenger car (<b>LT</b> = light truck).',
      '<b>215</b> = the <b>section width</b> (how wide the tire is) in <b>millimeters</b>.',
      '<b>65</b> = <b>aspect ratio</b>: the sidewall height is 65% of the width.',
      '<b>R</b> = <b>radial</b> construction.',
      '<b>15</b> = fits a <b>15-inch</b> wheel (rim).',
      '<b>95</b> = load index (how much weight). <b>H</b> = speed rating (H = 130 mph).',
      'Tires print it like 95H (a test might show it as H95): the number is the <b>load index</b>, and the letter is the <b>speed rating</b>.',
      'Speed rating letters (top speed): S 112, T 118, H 130, V 149, <b>W 168</b>, <b>Y 186</b> mph. <b>Z</b> (often written ZR in the size) means over 149 mph. Z, W, and Y are the fastest ratings. If you don’t know a letter, look it up on a speed rating chart.',
      'The sidewall’s <b>MAX PRESS</b> number (like 51 psi) is the most air to put in it, checked cold, and the tire carries its <b>maximum load</b> at that pressure. Fill to the door sticker, not this number.',
      '<b>DOT</b> code: the last <b>4 digits</b> are the <b>week and year</b> it was made. 2324 = 23rd week of 2024. Tires get old even unused (watch out for tires over about 5–6 years). <i>On a real car: NHTSA says some carmakers recommend replacing tires at 6 years; tire makers like Michelin say have them checked every year after 5 and replace by 10.</i>'
    ]],
    ['UTQG ratings', [
      'Uniform Tire Quality Grading, for comparing tires.',
      '<b>Treadwear</b>: a number (like 400). Higher lasts longer. It’s only for comparing. It is <b>not</b> miles or months. A low number like <b>60</b> means the tread wears out <b>fast</b> compared with other tires. (NHTSA: on the government test course, a 200 tire lasts about twice as long as a 100.)',
      '<b>Traction</b>: AA, A, B, C, stopping straight on <b>wet</b> pavement. AA is best; <b>A</b> is very good wet stopping. NHTSA says the grade comes from straight-ahead braking on wet pavement. It does not measure cornering, acceleration, or hydroplaning. (Mud and snow are a different mark: M+S.)',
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
      '<b>Never mix bias-ply and radial tires on the same car.</b> They grip and steer differently, so the car can handle badly.',
      'Wheels (rims): <b>steel wheels</b> are made of <b>stamped</b> steel pieces <b>welded</b> together. Alloy wheels are cast or forged.',
      'The <b>safety bead</b> (safety humps) on a rim keeps the tire’s bead on its seat, so it doesn’t fall into the dropped center of the rim if the tire goes flat.',
      'Parts: <b>tread</b>, <b>sidewall</b>, <b>bead</b> (the edge that seals to the rim), <b>steel belts</b>, <b>body plies</b>, <b>inner liner</b>.',
      'Run-flat tires: self-sealing, self-supporting (stiff sidewalls), or special tire-and-wheel systems.'
    ]],
    ['Tread', [
      'More rubber on the road = more grip in the dry. But water needs room to escape, or the tire <b>hydroplanes</b> (rides up on a layer of water).',
      '<b>Siping</b>: many tiny slits molded into the tread blocks. They add biting edges for grip on <b>ice</b>. (They are not the wide main grooves that carry rain away.) M+S = mud and snow rated.',
      'Soft rubber grips better; hard rubber lasts longer.',
      '<b>Wear bars</b> are set at <b>2/32 inch</b>. At or below that, the tire is bald. Penny test: put a penny in the tread upside down; if you see all of Lincoln’s head, replace.',
      'The <b>legal minimum</b> tread depth in most states is <b>2/32 inch</b>. Careful: 2/32 inch is the <b>same as 1/16 inch</b>.'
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
      'A <b>torque stick</b> <b>limits</b> how tight the impact gun can make the nut (to about its rated number). It does not measure or promise the exact torque. A torque wrench does that.',
      '<b>Putting wheels back on:</b> <b>For your class:</b> run the nuts on with the impact gun on a low setting (level 2), then use the torque stick. <b>On a real car:</b> the Tire Industry Association teaches finishing every lug nut with a torque wrench, in a star pattern.',
      'Fix a nail in the tread with a <b>plug/patch</b>. <b>Never repair the sidewall.</b> Repair limit: a hole up to 1/4 inch (6 mm), in the tread only. <b>For your class:</b> your lab plugs it from the outside. <b>On a real car:</b> for a permanent repair, the Tire Industry Association says take the tire off the rim and use a plug-patch from the inside.'
    ]],
    ['In the lab', [
      '<b>Tire machine</b>: valve core out to let air out → bead breaker loosens the bead → lube the bead → clamp the wheel → mount head and bar lift the bead over → reverse to mount. Seat the bead at low pressure, then fill to pressure <b>in the safety cage</b>.',
      '<b>Balancer</b>: remove old weights → center with the right cone → measure → spin → add weights where it shows → re-spin until it reads 0 and 0.',
      'Measuring on the balancer: the <b>pull-out arm</b> measures how far the rim sits from the machine (and on many machines, the rim size). The rim <b>width</b> is measured with the balancer’s <b>width calipers</b> (the jaw-shaped gauge with numbers), then typed in. Some newer machines measure width by themselves.',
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
    ['Two new tires go…', 'On the rear.'],
    ['Legal tread minimum', '2/32 inch (the same as 1/16 inch) in most states.'],
    ['Treadwear 60', 'A low number: wears out fast compared with other tires.'],
    ['Traction A', 'Very good wet stopping (AA is best). Straight-ahead wet braking only.'],
    ['Speed ratings', 'H 130, V 149, W 168, Y 186 mph; Z = over 149. Z, W, Y are the fastest.'],
    ['Torque stick', 'LIMITS how tight the impact gun makes the nut. A torque wrench sets the exact spec.'],
    ['Safety bead', 'Rim hump that keeps a flat tire’s bead from falling into the drop center.'],
    ['Steel wheels', 'Stamped steel pieces welded together.']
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
      [['In an X pattern', 'That would make them spin backward.'], ['Never', 'They do get rotated.'], ['Side to side on the same axle only', 'That reverses their direction.']]],
    ['In most states, the legal minimum tread depth is…', '2/32 inch', 'That is where the wear bars sit. At or below it, the tire is bald and illegal in most states.',
      [['6/32 inch', 'A good time to shop for winter tires, but not the legal limit.'], ['10/32 inch', 'That is close to brand-new tread.'], ['No state has a limit', 'Most states set it at 2/32 inch.']]],
    ['2/32 inch is the same as…', '1/16 inch', '2/32 reduces to 1/16. Watch for a test that lists both.',
      [['1/8 inch', '1/8 inch is 4/32.'], ['1/4 inch', '1/4 inch is 8/32.'], ['1/32 inch', 'That is half of 2/32.']]],
    ['On P265/70R17 112T, which part is the load index?', '112', 'The number after the size is the load index: how much weight each tire can carry.',
      [['T', 'The letter is the speed rating.'], ['70', 'That is the aspect ratio.'], ['17', 'That is the rim size in inches.']]],
    ['In the code 91H, what does the 91 tell you?', 'How much weight each tire can carry', 'It is the load index. You look up 91 on a chart to get the pounds.',
      [['Its top speed in miles per hour', 'Speed is the letter (H).'], ['How many miles the tread should last', 'That is closer to treadwear, and it is not miles.'], ['The tire’s width in millimeters', 'Width is the first number in the size.']]],
    ['In 245/40R19, which number is the section width?', '245', 'The first number is the section width: how wide the tire is, in millimeters.',
      [['40', 'That is the aspect ratio, a percent.'], ['19', 'That is the rim size in inches.'], ['There is no width in the code', 'There is: it’s the first number.']]],
    ['A section width of 225 is measured in…', 'Millimeters', 'Tire width in a P-metric size is in millimeters. Only the rim size is in inches.',
      [['Inches', 'The rim size is inches; the width is millimeters.'], ['Centimeters', '225 cm would be over 7 feet wide.'], ['Percent of the rim', 'The aspect ratio is the percent.']]],
    ['One tire has a treadwear grade of 80; another has 600. Which is true?', 'The 80 will wear out much faster', 'Treadwear is only for comparing: a low number wears out fast.',
      [['The 80 is rated for 80 mph', 'Speed is the letter, not the treadwear number.'], ['The 600 has a 600-day warranty', 'Treadwear isn’t a warranty.'], ['They will last about the same number of miles', 'A higher number lasts much longer.']]],
    ['What does a treadwear grade like 300 really tell you?', 'How it lasts compared with other tires', 'NHTSA: on the government test course, a 200 tire lasts about twice as long as a 100. It is a comparison, not miles.',
      [['The number of miles it will last, in hundreds', 'It is not a mile count.'], ['How many times it can be patched', 'Treadwear has nothing to do with repairs.'], ['How deep the new tread is', 'Tread depth is in 32nds of an inch.']]],
    ['A torque stick is on the impact gun. What can you count on it to do?', 'Stop the gun near a set torque', 'A torque stick flexes and limits how tight the gun can make the nut. It does not measure.',
      [['Loosen stuck lug nuts faster', 'It limits tightening. It doesn’t help loosen.'], ['Show the torque on a dial', 'A torque stick has no dial.'], ['Make the gun hit harder', 'It does the opposite: it holds the gun back.']]],
    ['After a torque stick, why do many shops still use a torque wrench?', 'The stick limits; the wrench sets the exact spec', 'A torque stick gets close. A torque wrench checks each nut to the number.',
      [['Because the torque stick loosens each nut a little', 'It doesn’t loosen them.'], ['The torque wrench is faster', 'It is slower; it is used for accuracy.'], ['To check the tire pressure', 'A tire gauge does that.']]],
    ['A tire’s UTQG traction grade is A. What does that tell you?', 'Very good stopping on wet pavement', 'Traction grades go AA, A, B, C. A is the second-best wet stopping grade.',
      [['It lasts longer than a B tire', 'That is the treadwear number.'], ['It runs cooler at high speed', 'That is the temperature grade.'], ['It is rated to carry a heavier load', 'Load is the index number.']]],
    ['The UTQG traction test measures…', 'Stopping straight ahead on wet pavement', 'NHTSA: the grade comes from straight-ahead braking on wet pavement. It doesn’t measure cornering.',
      [['Grip while cornering hard', 'Cornering isn’t tested.'], ['Grip in deep snow', 'Snow isn’t part of the test. Winter tires show the mountain-snowflake symbol.'], ['How hot the tire gets at highway speed over time', 'That is the temperature grade.']]],
    ['What are sipes?', 'Tiny slits that add biting edges', 'Sipes add lots of small biting edges for grip on ice.',
      [['The wide channels that carry rain out', 'Those are the main grooves.'], ['Steel belts under the tread', 'Belts are inside the tire.'], ['Raised bars in the grooves that show tread wear', 'Those are wear bars.']]],
    ['Why would a winter tire have lots of siping?', 'More biting edges for grip on ice', 'Each slit is an edge that grabs icy roads.',
      [['To let the tire hold more air', 'Sipes don’t change air.'], ['To make the tread last longer', 'More cuts don’t add life.'], ['So it rolls more quietly on dry summer roads', 'That isn’t why sipes are there.']]],
    ['On the tire balancer, how is the rim WIDTH usually measured?', 'With the balancer’s width calipers', 'The jaw-shaped width gauge reads the rim width, and you type it in. Some newer machines measure it by themselves.',
      [['With the pull-out arm', 'The arm measures how far out the rim sits (and often the rim size).'], ['By counting the lug nuts on it', 'The lug count has nothing to do with rim width.'], ['By reading the tire’s sidewall', 'The sidewall gives the tire size, not the rim’s width.']]],
    ['What does the balancer’s pull-out arm measure?', 'How far the rim sits from the machine', 'That distance (and on many machines the rim size) goes into the balancer. Width uses the calipers.',
      [['The rim’s width', 'Width is measured with the width calipers.'], ['The tire’s air pressure', 'A tire gauge does that.'], ['How much balance weight to add, and where', 'The balancer figures that out after the spin.']]],
    ['For your class, how do lug nuts go back on in the lab?', 'Impact gun on low, then the torque stick', 'For your class: impact gun on a low setting (level 2), then the torque stick. On a real car: the Tire Industry Association teaches finishing with a torque wrench.',
      [['Impact gun on full power, nothing else', 'Full power over-tightens: stretched studs and warped rotors.'], ['A torque stick by itself, by hand', 'A torque stick only works on an impact gun.'], ['Hand-tight only, and then you’re all done', 'Hand-tight can let the wheel come loose.']]],
    ['Why not run lug nuts tight with the impact gun on full power?', 'It can stretch studs and warp rotors', 'Too much torque damages the studs and can warp the brake rotor. That is why you use a torque stick.',
      [['It is too slow', 'An impact gun is fast.'], ['It loosens the nuts instead', 'It tightens them, too much.'], ['The gun can’t reach the lug nuts on the wheel', 'It reaches fine.']]],
    ['What two jobs do tires do?', 'Grip the road and soak up bumps', 'Tires make friction with the road and soak up bumps.',
      [['Steer the car and charge the battery', 'The steering wheel steers; the alternator charges.'], ['Cool the brakes and hold brake fluid', 'Tires don’t do either.'], ['Make the engine run quieter', 'Tires don’t quiet the engine.']]],
    ['What do the open spaces (voids) in snow tire tread do?', 'Let packed snow and mud clear out', 'If the tread packs full, it is like a smooth tire. Voids let it clean out.',
      [['Hold extra air for a softer ride', 'Air is inside the tire, not in the tread.'], ['Make the tire lighter so it can go faster', 'That isn’t their job.'], ['Show you when the tire is bald', 'Wear bars do that.']]],
    ['What helps tires last the longest?', 'Keeping them at the door-sticker pressure', 'The right pressure matters more than anything else for tire life. Rotation and smooth driving help too.',
      [['Putting in new valve stems every year', 'Valve stems rarely need changing. Pressure matters most.'], ['Running them a little low for a softer, comfier ride', 'Low air wears both edges and heats the tire.'], ['Checking them once a year', 'Check every month.']]],
    ['Which speed rating is higher: H or W?', 'W (168 mph)', 'H is 130 mph. W is 168 mph.',
      [['H (130 mph)', 'H is lower than W.'], ['They are the same', 'Each letter is a different speed.'], ['Letters aren’t speeds', 'The letter is the speed rating.']]],
    ['A tire’s speed rating is Z. What does that tell you?', 'It is rated for very high speed', 'Z means over 149 mph. Z, W, and Y are the fastest ratings.',
      [['It is rated for zero-degree weather', 'Speed letters aren’t about temperature.'], ['It is made for driving in deep snow and ice', 'Snow tires have a snowflake symbol.'], ['It is a load rating', 'Load is the number. The letter is speed.']]],
    ['What is the rule for bias-ply and radial tires?', 'Don’t mix them on the same car', 'They grip and steer differently, so a mix can make the car handle badly.',
      [['Radials go only on the front', 'The rule is don’t mix them at all.'], ['Bias-ply tires can’t be rotated', 'Rotation isn’t the rule here.'], ['Mix them for better grip', 'Mixing them is unsafe.']]],
    ['How are most steel wheels made?', 'Stamped steel pieces welded together', 'Steel wheels are pressed (stamped) into shape and welded.',
      [['Cast from melted aluminum', 'That is how many alloy wheels are made.'], ['Molded from carbon fiber', 'Only rare, very expensive wheels.'], ['Printed in one piece on a 3D printer', 'Not how regular car wheels are made.']]],
    ['A sidewall says MAX PRESS 51 PSI. What does that mean?', 'The most air to put in it, checked cold', 'It is the maximum cold pressure, and the tire can carry its maximum load there. Fill to the door sticker instead.',
      [['The pressure to fill it to on every drive', 'Fill to the door sticker, not the sidewall.'], ['The tire itself weighs about 51 pounds', 'PSI is pressure, not weight.'], ['It was made in week 51 of the year', 'The week and year are in the DOT code.']]],
    ['What does the safety bead (safety hump) on a rim do?', 'Keeps a flat tire’s bead from slipping off', 'It holds the bead on its seat so it doesn’t fall into the dropped center when the tire goes flat.',
      [['Holds the wheel on the car if the lug nuts loosen', 'Lug nuts hold the wheel on.'], ['Balances the wheel', 'Wheel weights do that.'], ['Lets air out when the tire gets too hot', 'Tires have no vent like that. It holds the bead in place.']]]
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
    ['Glycol with a higher boiling point', 1, 'DOT 4 adds boiling resistance.'], ['Mixes with DOT 3 (the mix boils lower than pure DOT 4)', 1, 'DOT 4.'],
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

/* True/false and mark-all-that-apply questions, Units 6-9 (2026-12-10). Same format as the end of data1.js. */
CC.more = CC.more || {};
CC.more.brakes = [
  { tf: 'Brakes stop a car by turning kinetic energy into heat energy through friction.', a: true, why: 'That is why brakes get hot, and why heat is their enemy.' },
  { tf: 'Brakes stop a car by turning heat energy into kinetic energy.', a: false, fix: 'Backward: brakes turn kinetic energy (motion) INTO heat.', why: 'Friction changes the energy of motion into heat.' },
  { tf: 'Disc brakes use shoes, and drum brakes use pads.', a: false, fix: 'Swapped: disc brakes use PADS, and drum brakes use SHOES.', why: 'Pads squeeze a rotor. Curved shoes push out against a drum.' },
  { tf: 'The rear brakes do about 80% of the stopping, so the rear brakes are almost always disc brakes.', a: false, fix: 'Wrong end: the FRONT brakes do about 80% of the stopping.', why: 'Weight shifts forward when you stop, so the fronts are almost always disc. The rears do about 20%.' },
  { tf: 'DOT 3 and DOT 4 brake fluid can be mixed, but the mix boils at a lower temperature than pure DOT 4.', a: true, why: 'Both are glycol, so they mix. DOT 5 (silicone) is the one that never mixes with the others.' },
  { tf: 'DOT 5 brake fluid is glycol-based, soaks up water, and mixes fine with DOT 3.', a: false, fix: 'Three wrong parts: DOT 5 is SILICONE, does NOT soak up water, and must NEVER be mixed with the others.', why: 'DOT 3 and DOT 4 are the glycol fluids that soak up water.' },
  { tf: 'Brake lines are flexible rubber, and brake hoses are rigid steel tubes.', a: false, fix: 'Swapped: brake LINES are rigid steel tubes, and brake HOSES are flexible rubber.', why: 'The hoses are at each wheel so the wheel can move and steer.' },
  { tf: 'A fixed caliper has pistons on both sides of the rotor and does not move.', a: true, why: 'A floating (sliding) caliper has piston(s) on the inside only and slides on pins.' },
  { tf: 'For your class, disc pads need at least 1/8 inch of lining, and drum shoes need at least 1/16 inch.', a: true, why: 'Those are your class’s minimums. Thinner than that means replace them.' },
  { tf: 'Grinding when you brake is normal break-in, so there is nothing to worry about.', a: false, fix: 'Wrong meaning: grinding means the pads are worn down to metal.', why: 'Damage is happening. Get the brakes fixed now.' },
  { tf: 'The master cylinder is mounted at each wheel, where it squeezes the brake pads.', a: false, fix: 'Wrong place and wrong job: the master cylinder sits on the firewall, stores the fluid, and turns your push into pressure.', why: 'At each wheel, a caliper (disc) or wheel cylinder (drum) does the squeezing.' },
  { multi: 'Which are parts of a disc brake? Mark all that apply.', opts: [
    ['The rotor', 1, 'The disc that spins with the wheel.'],
    ['The caliper', 1, 'The clamp with a piston.'],
    ['The pads', 1, 'The friction material.'],
    ['The wheel cylinder', 0, 'A wheel cylinder is part of a drum brake.'],
    ['The star adjuster', 0, 'The star adjuster is part of a drum brake.']],
    why: 'Disc brake: rotor, caliper, pads, and brake hose. Drum brake: drum, shoes, wheel cylinder, springs, and star adjuster.' },
  { multi: 'Which can cause a soft or sinking brake pedal? Mark all that apply.', opts: [
    ['Air in the brake lines', 1, 'Air squeezes, so the pedal goes soft.'],
    ['Low fluid or a leak', 1, 'Less fluid, less pressure.'],
    ['A failing master cylinder', 1, 'It can’t build pressure.'],
    ['Warped rotors', 0, 'Warped rotors make the pedal pulse or vibrate.'],
    ['A squealer tab on the rotor', 0, 'That makes a squeal. The pedal stays firm.']],
    why: 'A soft pedal points to the hydraulics: air, low fluid, a leak, or the master cylinder.' },
  { multi: 'Which are true about DOT 3 brake fluid? Mark all that apply.', opts: [
    ['It is glycol-based', 1, 'DOT 3, 4, and 5.1 are glycol.'],
    ['It soaks up water from the air', 1, 'That is called hygroscopic.'],
    ['It must never be mixed with DOT 5', 1, 'DOT 5 is silicone and mixes with nothing else.'],
    ['It is silicone-based', 0, 'DOT 5 is the silicone one.'],
    ['It is safe to spill on paint', 0, 'Brake fluid eats paint. Wipe spills right away.']],
    why: 'DOT 3: glycol and hygroscopic. It mixes with DOT 4, never with DOT 5.' }
];
CC.more.tires = [
  { tf: 'In the tire size P215/65R15, the 215 is the tire’s width in millimeters.', a: true, why: 'P = passenger, 65 = aspect ratio, R = radial, 15 = fits a 15-inch wheel.' },
  { tf: 'In the tire size P215/65R15, R stands for rim, and the 15 is the sidewall height.', a: false, fix: 'Two wrong parts: R = RADIAL, and 15 = it fits a 15-INCH WHEEL.', why: 'The sidewall height is the 65: it is 65% of the width.' },
  { tf: 'Fill your tires to the MAX PRESS number printed on the sidewall.', a: false, fix: 'Wrong number: fill to the pressure on the door jamb sticker.', why: 'MAX PRESS is the most cold air pressure the tire is built for, not what to fill it to.' },
  { tf: 'Check tire pressure when the tires are cold, before you drive.', a: true, why: 'Use the number on the door jamb sticker, checked cold.' },
  { tf: 'A tire worn down the center is under-inflated, and a tire worn on both edges is over-inflated.', a: false, fix: 'Swapped: center wear = OVER-inflated. Both edges worn = UNDER-inflated.', why: 'Too much air bulges the center. Too little lets the edges carry the load.' },
  { tf: 'A nail in the sidewall can be fixed with a plug.', a: false, fix: 'Wrong spot: never repair the sidewall.', why: 'Repairs are for the tread only, for a hole up to 1/4 inch.' },
  { tf: 'Wear bars show up at 2/32 inch of tread, which is the same as 1/16 inch.', a: true, why: 'At or below that, the tire is bald. Penny test: if you see all of Lincoln’s head, replace it.' },
  { tf: 'The last 4 digits of the DOT code show the month and the year the tire was sold.', a: false, fix: 'Two wrong parts: they show the WEEK and the year the tire was MADE.', why: '2324 = the 23rd week of 2024. Tires get old even when they sit unused.' },
  { tf: 'If you buy only two new tires, they go on the front of the car.', a: false, fix: 'Wrong end: two new tires go on the REAR.', why: 'New tires in back keep the car stable and less likely to spin out in the wet.' },
  { tf: 'In the UTQG traction grade, AA is the best for stopping straight on wet pavement.', a: true, why: 'Then A, B, and C. NHTSA says this test is straight-ahead wet braking only.' },
  { tf: 'For your class, lug nuts go on with the impact gun on a low setting, then the torque stick.', a: true, why: 'For your class: impact gun on level 2, then the torque stick. On a real car: the Tire Industry Association teaches finishing every lug nut with a torque wrench, in a star pattern.' },
  { multi: 'Which tire wear patterns are matched right? Mark all that apply.', opts: [
    ['Center worn: over-inflated', 1, 'Too much air bulges the center.'],
    ['Both edges worn: under-inflated', 1, 'Too little air: the edges carry the load.'],
    ['One edge worn: alignment', 1, 'The wheel is tilted.'],
    ['Cupping: over-inflated', 0, 'Cupping = worn shocks or struts, or out of balance.'],
    ['Center worn: alignment', 0, 'Center wear means too much air.']],
    why: 'Center = over, both edges = under, one edge = alignment, cupping = shocks or balance.' },
  { multi: 'Which are jobs that tread does? Mark all that apply.', opts: [
    ['Channels water away from under the tire', 1, 'So the tire doesn’t hydroplane.'],
    ['Bites into snow and ice with its edges', 1, 'Siping adds more biting edges.'],
    ['Lets mud and snow clear out of the voids', 1, 'So the tread doesn’t pack full.'],
    ['Tells you the right tire pressure to use', 0, 'The door jamb sticker tells you that.'],
    ['Keeps the tire’s bead seated on the rim', 0, 'That is the safety bead on the rim.']],
    why: 'Tread: a path for water, biting edges, and voids that clear out mud and snow.' },
  { multi: 'Which can you read on a tire’s sidewall? Mark all that apply.', opts: [
    ['Its size, like P215/65R15', 1, 'The size code is on the sidewall.'],
    ['When it was made (the DOT code)', 1, 'The last 4 digits = week and year.'],
    ['Its speed rating letter', 1, 'Like H = 130 mph.'],
    ['The pressure to fill it to', 0, 'That is on the door jamb sticker. The sidewall only shows the maximum.'],
    ['How many miles it has gone', 0, 'Nothing on a tire counts its miles. Treadwear is only for comparing.']],
    why: 'Sidewall: size, load index, speed rating, DOT date, UTQG, and the maximum pressure.' }
];
CC.more.usedcar = [
  { tf: 'MSRP is the sticker price, and it is usually the highest price you’d see.', a: true, why: 'MSRP = Manufacturer’s Suggested Retail Price.' },
  { tf: 'The invoice price is usually higher than the MSRP.', a: false, fix: 'Wrong order: usually invoice is the LOWEST, then the fair purchase price, then MSRP.', why: 'The invoice is about what the dealer paid the maker. Aim for the fair purchase price.' },
  { tf: 'A salvage title means the car was repaired and passed an inspection to drive again.', a: false, fix: 'Swapped: that is a REBUILT title. Salvage means an insurer declared it a total loss.', why: 'A rebuilt car can be driven, but it is harder to insure, resell, or trust.' },
  { tf: 'A musty smell and mud under the carpet are signs of flood damage.', a: true, why: 'Also watch for water lines and rust in odd places.' },
  { tf: 'When there are more cars for sale than people who want them, prices go up.', a: false, fix: 'Wrong direction: more cars than buyers means prices go DOWN.', why: 'More buyers than cars means prices go up. That is supply and demand.' },
  { tf: 'A private seller usually gives you a warranty, and a dealer sells everything as is.', a: false, fix: 'Swapped: a dealer sometimes offers a warranty or certified pre-owned. A private seller usually sells as is.', why: 'Private sellers are often cheaper and know the car’s history better.' },
  { tf: 'A vehicle history report run on the VIN can show reported accidents, past owners, title problems, and mileage readings.', a: true, why: 'It only shows what was reported, so also get a mechanic’s pre-purchase inspection.' },
  { tf: 'A seller who won’t let a mechanic look at the car is a good sign.', a: false, fix: 'Wrong meaning: that is a red flag.', why: 'A seller with nothing to hide welcomes an inspection.' },
  { multi: 'Which are red flags when you buy a used car? Mark all that apply.', opts: [
    ['The title isn’t in the seller’s name', 1, 'Ask why before you go on.'],
    ['Paint that doesn’t quite match', 1, 'A sign of a past accident.'],
    ['Milky, light-brown oil on the dipstick', 1, 'Coolant may be getting into the oil.'],
    ['A full set of maintenance records', 0, 'That is a good sign.'],
    ['The seller welcomes an inspection', 0, 'That is a good sign.']],
    why: 'Red flags: title problems, accident signs, flood signs, warning lights, smoke, milky oil, and mileage that doesn’t add up.' },
  { multi: 'Which get added on top of a car’s price? Mark all that apply.', opts: [
    ['Sales tax', 1, 'Added to the price.'],
    ['The title fee', 1, 'Added to the price.'],
    ['The registration fee', 1, 'Added to the price.'],
    ['A rebate from the maker', 0, 'A rebate is money OFF the price.'],
    ['The dealer’s invoice price', 0, 'Invoice is about what the dealer paid, not a fee.']],
    why: 'Taxes and fees (sales tax, title, and registration) are added to the price.' },
  { multi: 'You are selling your car. Which are good steps? Mark all that apply.', opts: [
    ['Clean it and take good photos', 1, 'It sells faster.'],
    ['Gather the maintenance records', 1, 'Buyers trust records.'],
    ['Meet buyers in a safe public place', 1, 'Stay safe.'],
    ['Write a bill of sale', 1, 'It is proof of the sale.'],
    ['Don’t mention a warning light', 0, 'Be honest about problems.']],
    why: 'Clean it, gather records, price it with a guide, take good photos, be honest, meet in a safe place, sign over the title, and write a bill of sale.' }
];
CC.more.detail = [
  { tf: 'The detail order is wash, polish, clay, then wax.', a: false, fix: 'Wrong order: wash, then CLAY, then POLISH, then wax.', why: 'Clean it, remove what is stuck, fix the paint, then protect it.' },
  { tf: 'Polish corrects the paint, and wax protects it.', a: true, why: 'Polish is abrasive. Wax adds a protective layer.' },
  { tf: 'Wax is abrasive and removes a tiny bit of clear coat.', a: false, fix: 'Swapped: polish and compound are abrasive. Wax adds a layer and doesn’t cut.', why: 'Wax shines and makes water bead up.' },
  { tf: 'If you drop a clay bar on the ground, throw it away.', a: true, why: 'It picks up grit that would scratch the paint.' },
  { tf: 'To restore a headlight, wet-sand from fine to coarse grit, and a lower grit number is finer.', a: false, fix: 'Two things backward: sand COARSE to FINE, and a HIGHER number is finer.', why: 'For example 800, then 1500, then 3000. Then polish, then seal it.' },
  { tf: 'Dish soap is the best soap for washing a car.', a: false, fix: 'Wrong soap: use car soap. Dish soap strips the wax.', why: 'Wash top to bottom, in the shade.' },
  { tf: 'A dual-action (DA) polisher is safer for beginners than a rotary polisher.', a: true, why: 'A rotary cuts fast but can burn the paint.' },
  { tf: 'Clean the engine bay while it is hot, and blast it with a pressure washer.', a: false, fix: 'Two wrong parts: the engine should be COOL, and rinse with LOW pressure.', why: 'Cover electrical parts with plastic first.' },
  { tf: 'Wash microfiber towels with fabric softener to keep them soft.', a: false, fix: 'Wrong step: never use fabric softener on microfiber.', why: 'Fabric softener clogs the fibers. Wash them separately.' },
  { multi: 'Which are steps in headlight restoration? Mark all that apply.', opts: [
    ['Tape off the paint around it', 1, 'Protects the paint.'],
    ['Wet-sand from coarse to fine', 1, 'Removes the yellow, cloudy layer.'],
    ['Polish it until it is clear', 1, 'Brings back the shine.'],
    ['Seal it with a UV clear coat', 1, 'Or it yellows again fast.'],
    ['Scrub it with dish soap only', 0, 'Soap can’t remove oxidized plastic.']],
    why: 'Tape, wet-sand coarse to fine, polish, then a UV sealant or clear coat.' },
  { multi: 'Which are right when you wash a car? Mark all that apply.', opts: [
    ['Wash in the shade, on a cool surface', 1, 'Shade and a cool surface are the rule.'],
    ['Wash from the top to the bottom', 1, 'Dirt runs down, not back up.'],
    ['Use a soap bucket and a rinse bucket', 1, 'That is the two-bucket method.'],
    ['Use dish soap to cut the grease', 0, 'Dish soap strips wax. Use car soap.'],
    ['Wash in full sun so it dries faster', 0, 'Wash in the shade on a cool surface.']],
    why: 'Shade, two buckets, car soap, top to bottom, and dry with clean microfiber.' },
  { multi: 'Which take something off the paint, instead of adding a layer? Mark all that apply.', opts: [
    ['A clay bar', 1, 'Pulls out bonded contaminants like sap and overspray.'],
    ['Polish', 1, 'Removes a tiny bit of clear coat.'],
    ['Compound', 1, 'Like polish, but it cuts more.'],
    ['Wax', 0, 'Wax adds a protective layer.'],
    ['Sealant', 0, 'Sealant adds a protective layer.']],
    why: 'Clay, compound, and polish take things off. Wax and sealant add protection.' }
];

/* ---------- More practice questions for thin topics, Units 6-9 (2026-12-15). Our own wording; every fact is in the notes above. ---------- */
(function () {
  function unit(id) { return CC.units.filter(function (u) { return u.id === id; })[0]; }
  function add(id, rows) { rows.forEach(function (r) { unit(id).quiz.push(r); }); }
  function more(id, rows) { CC.more[id] = (CC.more[id] || []).concat(rows); }

  add('brakes', [
    ['What does the square-cut O-ring in a caliper do?', 'It seals the piston and pulls it back a little when you let off the pedal',
      'The square-cut O-ring seals around the caliper piston, and it pulls the piston back a little when you let off the pedal.',
      [['It holds the brake pad in place', 'The pad is held by the caliper hardware. The O-ring seals the piston.'],
       ['It tells you when the pads are worn out', 'Wear indicators, like the squealer tab, do that.'],
       ['It stores extra brake fluid', 'The master cylinder reservoir stores the fluid.']]],
    ['Why do brake pads have slots?', 'To let gas and dust out, which prevents gas fade',
      'Slots give gas and dust a way out so it does not build up between the pad and the rotor.',
      [['To make a squealing sound when they wear out', 'The squeal comes from a small metal squealer tab, not from the slots.'],
       ['To hold extra brake fluid', 'Pads are dry friction material. They do not hold fluid.'],
       ['To make the pad lighter', 'The slots are there to let gas and dust out.']]],
    ['After hard braking the pedal stays firm, but the car will not slow down well. What is going on?', 'Pad fade: the pads are too hot to grip',
      'With pad fade the pedal stays firm, but the hot pads cannot grip well. Fluid boil is different: the pedal goes soft and sinks.',
      [['Fluid boil', 'Fluid boil makes the pedal go soft and sink. Here the pedal is firm.'],
       ['Air in the lines', 'Air in the lines also makes the pedal soft.'],
       ['Low fluid in the reservoir', 'Low fluid also makes the pedal soft or sink.']]],
    ['What does the proportioning valve do?', 'Sends less pressure to the rear so the back wheels do not lock first',
      'The front brakes do most of the stopping, so the proportioning valve limits the pressure to the rear.',
      [['Sends more pressure to the rear brakes', 'It is the other way around: the rear gets less.'],
       ['Stores the brake fluid', 'The master cylinder reservoir stores the fluid.'],
       ['Makes the pedal easier to push', 'The brake booster does that, using engine vacuum.']]],
    ['Why is heat the enemy of brakes?', 'Brakes turn motion into heat, and too much heat makes the pads grip worse and can boil the fluid',
      'Brakes change kinetic energy into heat. Too much heat causes pad fade, and old fluid with water in it can boil, so the pedal goes soft.',
      [['It is not: the hotter the brakes get, the better they stop', 'Some heat comes with braking, but too much causes pad fade and fluid boil.'],
       ['Heat only matters for drum brakes', 'Both kinds get hot. Drums just get rid of heat poorly.'],
       ['Heat makes the pads grow thicker', 'Heat does not thicken pads. It makes them grip worse.']]],
    ['Which rotor has cooling fins inside?', 'A vented rotor',
      'Vented rotors have cooling fins inside. Solid rotors are one piece and are often used in the rear.',
      [['A solid rotor', 'A solid rotor is one piece with no fins inside.'],
       ['A drum', 'A drum is part of a drum brake, not a rotor.'],
       ['A caliper', 'A caliper is the clamp that squeezes the pads against the rotor.']]]
  ]);
  more('brakes', [
    { multi: 'Which are true about rotors and drums? Mark all that apply.', opts: [
      ['Vented rotors have cooling fins inside', 1, 'The fins help get rid of heat.'],
      ['Solid rotors are often used in the rear', 1, 'The rear does only about 20% of the stopping.'],
      ['Performance rotors can be slotted or cross-drilled', 1, 'That is a performance feature.'],
      ['Drums are very good at getting rid of heat', 0, 'Drums do not get rid of heat well, and they work poorly when wet.']],
      why: 'Vented rotors have fins, solid rotors are often in the rear, performance rotors can be slotted or drilled, and drums shed heat poorly.' }
  ]);

  add('tires', [
    ['What does the UTQG temperature grade tell you?', 'How well the tire handles heat (A is best)',
      'The temperature grade is A, B, or C. A is best at handling heat.',
      [['How long the tread lasts', 'That is the treadwear grade.'],
       ['How well it stops on wet pavement', 'That is the traction grade (AA, A, B, C).'],
       ['How cold it can get before it cracks', 'The temperature grade is about heat, A to C.']]],
    ['What does M+S on a tire mean?', 'Mud and snow rated',
      'M+S = mud and snow rated. It is a different mark from the UTQG traction grade, which is only about wet pavement.',
      [['Maximum speed', 'Speed is the letter after the load index, like the H in 95H.'],
       ['Made in the USA', 'M+S says nothing about where it was made.'],
       ['Medium size', 'Size is in the P-metric code, like P215/65R15.']]],
    ['A nail is in the tread, and the hole is under 1/4 inch. What is true?', 'It can be repaired, because it is in the tread and is no bigger than 1/4 inch',
      'A hole up to 1/4 inch (6 mm) in the tread can be repaired. Never repair the sidewall.',
      [['It cannot be repaired, because every nail hole means a new tire', 'A small hole in the tread can be repaired.'],
       ['It can be repaired only if it is in the sidewall', 'Never repair the sidewall.'],
       ['The right fix is fix-a-flat spray', 'Your class says not to use fix-a-flat on tires with TPMS sensors. It can ruin them.']]],
    ['What is the very first step when you take a tire off a rim on the tire machine?', 'Take the valve core out to let the air out',
      'Valve core out, then the bead breaker, then lube the bead, then clamp the wheel, then the mount head and bar lift the bead over.',
      [['Lube the bead', 'Lubing comes after the bead breaker loosens the bead.'],
       ['Clamp the wheel to the machine', 'You clamp after the air is out and the bead is loose.'],
       ['Use the bead breaker', 'Let the air out first, then use the bead breaker.']]]
  ]);
  more('tires', [
    { tf: 'For your class, you plug a nail hole from the outside. On a real car, the Tire Industry Association says a permanent repair means taking the tire off the rim and using a plug-patch from the inside.', a: true, why: 'Both repairs are for the tread only, with a hole up to 1/4 inch. Never the sidewall.' },
    { tf: 'On the tire machine, you clamp the wheel first, and then the bead breaker loosens the bead.', a: false, fix: 'Wrong order: the bead breaker loosens the bead before you lube it and clamp the wheel.', why: 'The order is valve core out, bead breaker, lube the bead, clamp the wheel, then the mount head and bar lift the bead over.' }
  ]);

  add('usedcar', [
    ['What is a rebate or incentive on a new car?', 'Money off from the maker that can lower the price more',
      'Incentives and rebates come off the price. Taxes and fees are added.',
      [['A fee the dealer adds on top of the price', 'Taxes and fees are added. A rebate takes money off.'],
       ['What the dealer paid the maker for the car', 'That is closer to the invoice price.'],
       ['A tax you pay at the end', 'A rebate is money off, not a tax.']]],
    ['Which is a good reason to buy from a dealer?', 'More paperwork and protection, and sometimes a warranty',
      'Dealers give more paperwork and protection, and sometimes a warranty or certified pre-owned. They usually cost more.',
      [['Dealers always charge less than private sellers', 'Dealers usually cost more.'],
       ['Dealers know the car’s history better than a private seller', 'Private sellers often know the car’s history better.'],
       ['You never need paperwork', 'A dealer sale has more paperwork, not less.']]],
    ['On a test drive, what should you check?', 'Brakes, steering pull, noises, warning lights, and smoke',
      'Test-drive for brakes, steering pull, noises, warning lights, and smoke. A history report and a mechanic’s inspection help too.',
      [['Only how the stereo sounds', 'The stereo will not tell you if the car is safe to buy.'],
       ['Nothing, because the history report covers everything', 'A history report is only part of it. Drive the car and listen.'],
       ['Only the paint color', 'Color says nothing about how it runs. Check brakes, steering, noises, lights, and smoke.']]],
    ['What do inflation and higher interest rates do to cars?', 'Raise what cars and car loans cost',
      'Inflation and interest rates raise what cars and car loans cost.',
      [['Lower what cars cost', 'They push costs up, not down.'],
       ['Only change the price of new cars, never loans', 'They raise what car loans cost too.'],
       ['Nothing, because car prices never change', 'Prices change with the economy, inflation, and interest rates.']]]
  ]);
  more('usedcar', [
    { tf: 'An incentive or rebate is a fee that gets added to a car’s price, just like sales tax.', a: false, fix: 'Backward: a rebate is money OFF from the maker. Sales tax, title, and registration are what get added.', why: 'Incentives and rebates can lower the price more.' },
    { tf: 'Buying from an online seller or an auction is easy to inspect, because the car is right in front of you.', a: false, fix: 'Wrong: it is convenient, but harder to inspect.', why: 'A history report on the VIN and a mechanic’s inspection are still a good idea.' }
  ]);

  add('detail', [
    ['Why do headlights turn cloudy and yellow?', 'The plastic gets oxidized',
      'Cloudy yellow headlights are oxidized plastic. Restoring them takes sanding, polishing, and a UV sealant.',
      [['Dirt builds up inside the bulb', 'The cloudiness is in the plastic lens, which is oxidized.'],
       ['Wax builds up on the lens', 'It is oxidized plastic, not wax.'],
       ['The bulb is too bright', 'Bulb brightness does not cloud the lens.']]],
    ['Why tape off the paint around a headlight before you sand it?', 'The sandpaper could scratch the paint',
      'Tape off the paint around the light first. Then wet-sand from coarse to fine, polish until clear, and finish with a UV sealant.',
      [['Tape makes the sandpaper last longer', 'The tape protects the paint, not the sandpaper.'],
       ['Tape keeps the headlight from yellowing', 'Only a UV sealant on the finished lens helps with that.'],
       ['Tape is only for looks', 'It protects the paint from the sandpaper.']]]
  ]);
  more('detail', [
    { tf: 'Once a headlight is polished clear, you are done. The UV sealant is optional.', a: false, fix: 'Wrong: finish with a UV sealant or clear coat, or it will yellow again quickly.', why: 'The steps are tape off the paint, wet-sand coarse to fine, polish until clear, and seal with UV protection.' }
  ]);
})();

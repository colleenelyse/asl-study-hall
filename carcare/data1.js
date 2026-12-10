/* asl.cool/carcare: study content, Units 1-5 (2026-12-09).
   Written for Colleen's student in Car Care Essentials (LTHS). Topics follow the class's unit slides and the
   teacher's Final Exam Review list; the wording is our own (nothing copied from the slides, labs or tests).
   Question format: [question, right answer, why it is right, [[wrong answer, why that one is wrong], ...]]
   "slide" notes: where the class slides say something different or confusing, we say so plainly. */
window.CC = window.CC || {};
CC.units = CC.units || [];

CC.units.push({
  id: 'safety', n: 1, name: 'Shop Safety', color: '#f2668b', icon: '🦺', test: 'Unit 1 test (30 pts) + final',
  notes: [
    ['The safety groups', [
      '<b>OSHA</b> (Occupational Safety and Health Administration) makes the rules that keep <b>workers</b> safe at work.',
      '<b>EPA</b> (Environmental Protection Agency) protects the <b>environment</b>: how shops store and get rid of oil, coolant, batteries and other waste.',
      '<b>MSDS</b> (Material Safety Data Sheet, now often called <b>SDS</b>) is the sheet that comes with every chemical. It tells you the dangers, how to handle it, and first aid if something goes wrong.',
      '<b>ANSI Z87.1</b> is the safety-glasses standard. Real safety glasses have <b>Z87</b> stamped on the frame.'
    ]],
    ['Protect yourself (PPE)', [
      '<b>PPE</b> = personal protective equipment.',
      '<b>Safety glasses are the most important PPE.</b> Wear them the whole time you are in the shop.',
      'A <b>face shield</b> goes over safety glasses when you grind.',
      'Steel-toed shoes protect your feet. A <b>bump cap</b> protects your head under a car.',
      'Gloves: <b>nitrile</b> and vinyl hold up to gas, oil and solvents. Latex swells and weakens in gas or oil. Mechanic’s gloves protect from heat, cuts and grime.',
      'Take off jewelry. It can catch on moving parts, and metal carries electricity.',
      'Hearing protection when it is so loud you have to raise your voice. <b>For your class:</b> your teacher says about <b>90 decibels</b> or more. <b>In real shops:</b> NIOSH (the U.S. job-safety research agency) recommends protection starting at <b>85 decibels</b>.',
      'No headphones in the shop.'
    ]],
    ['Fire', [
      '<b>Class A</b>: ordinary things that leave <b>A</b>sh (wood, paper, cloth, trash).',
      '<b>Class B</b>: flammable liquids (gas, oil, paint). Think <b>B</b>arrel.',
      '<b>Class C</b>: electrical fires. Think <b>C</b>urrent.',
      '<b>Class D</b>: burning metals (like magnesium). Think <b>D</b>ynamite metal.',
      'An <b>ABC</b> extinguisher works on A, B and C fires: the most common one in a shop.',
      '<b>PASS</b>: <b>P</b>ull the pin, <b>A</b>im at the <b>base</b> of the fire, <b>S</b>queeze the handle, <b>S</b>weep side to side.',
      'Before you fight a fire: yell to warn others and pull the alarm. Only fight a <b>small</b> fire (about trash-can size) with a clear exit behind you. Too big? Get out and call 911.',
      'A <b>fire blanket</b> smothers a fire on a person.',
      'Oily rags go in a <b>closed metal can</b>. Piled-up oily rags can catch fire by themselves (<b>spontaneous combustion</b>).'
    ]],
    ['Toxic gases and chemicals', [
      '<b>Carbon monoxide (CO)</b> comes from engine exhaust. You can’t see it or smell it, and it can kill. Always hook an <b>exhaust hose</b> to the tailpipe when a car runs indoors.',
      'Batteries give off <b>hydrogen gas</b>, which can explode from a spark. Battery acid is <b>sulfuric acid</b>.',
      'Antifreeze tastes sweet but is poisonous to people and pets.',
      'If a chemical gets in your eyes, use the <b>eye wash station</b> and keep flushing for <b>at least 15 minutes</b>, eyelids open. Someone else tells the teacher.',
      'Compressed air for cleaning must be turned down below <b>30 psi</b>, with safety glasses on, and never point it at anyone or at your own skin.'
    ]],
    ['Lifting a car safely', [
      'Lift only at the car’s <b>lift points</b> (often the <b>pinch welds</b> under the doors).',
      'On a shop lift: raise the car a little, check that it is steady, then go up. Lower it onto the <b>locks</b> before you work under it.',
      'A <b>floor jack</b> only lifts. <b>Jack stands</b> hold the car. Never get under a car held up only by a jack.',
      'Prop the hood with its real prop rod or strut, not a stick or a friend.',
      'Lug nuts: start by hand, snug in a <b>star pattern</b>, then torque with a torque wrench.'
    ]],
    ['Shop rules', [
      'Tell the teacher before you drive a car in or out. Honk going in or out. Pump the brake pedal before you move a car.',
      'One person in a car at a time. No horseplay.',
      'Electrical cords: grounded three-prong plugs; tape down cords in walkways; replace cut cords.',
      'Lift with your legs, keep the load close, don’t twist. Push heavy things instead of pulling.'
    ]]
  ],
  cards: [
    ['OSHA', 'Sets the rules for worker safety on the job.'],
    ['EPA', 'Protects the environment; controls how shop waste is stored and thrown away.'],
    ['MSDS / SDS', 'The safety sheet for a chemical: dangers, safe handling, first aid.'],
    ['Z87', 'The stamp on real safety glasses (ANSI Z87.1 standard).'],
    ['PPE', 'Personal protective equipment: glasses, gloves, shoes, ear protection.'],
    ['PASS', 'Pull, Aim at the base, Squeeze, Sweep.'],
    ['Class A fire', 'Wood, paper, cloth, trash (things that leave ash).'],
    ['Class B fire', 'Flammable liquids: gas, oil, paint.'],
    ['Class C fire', 'Electrical.'],
    ['Class D fire', 'Burning metals like magnesium.'],
    ['Carbon monoxide', 'Invisible, odorless, deadly gas from exhaust. Use an exhaust hose indoors.'],
    ['Spontaneous combustion', 'Oily rags catching fire by themselves. Keep them in a closed metal can.'],
    ['Jack stand', 'Holds the car up after a floor jack lifts it.'],
    ['Pinch weld', 'The strong seam under the doors; a common lift point.'],
    ['Bump cap', 'A padded cap that protects your head under a car.']
  ],
  quiz: [
    ['Which group makes the safety rules for workers at their job?', 'OSHA', 'OSHA = Occupational Safety and Health Administration. "Occupational" means job.',
      [['EPA', 'The EPA protects the environment (air, water, waste), not workers.'], ['MSDS', 'An MSDS is a sheet about one chemical, not a group that makes rules.'], ['ANSI', 'ANSI writes product standards (like Z87 for glasses), not job-safety laws.']]],
    ['A shop has to get rid of used oil and old coolant the right way. Which group sets those rules?', 'EPA', 'The EPA (Environmental Protection Agency) protects the environment, so it controls hazardous waste.',
      [['OSHA', 'OSHA protects workers on the job, not the environment.'], ['SAE', 'SAE sets engineering standards like oil thickness, not waste rules.'], ['DOT', 'DOT handles roads and transportation (and brake-fluid ratings), not shop waste.']]],
    ['Where do you find the dangers and first aid for a chemical like brake cleaner?', 'Its MSDS (SDS) sheet', 'Every chemical has a Material Safety Data Sheet with its dangers, handling and first aid.',
      [['The car’s owner’s manual', 'The owner’s manual is about the car, not shop chemicals.'], ['The door sticker', 'The door sticker lists tire pressure and car info, not chemical safety.'], ['The VIN', 'The VIN identifies a car. It has nothing to do with chemicals.']]],
    ['What is the most important piece of PPE in the shop?', 'Safety glasses', 'Eye injuries happen fast and can’t be undone, so safety glasses are worn the entire time.',
      [['Gloves', 'Gloves matter, but eyes are the top priority.'], ['A bump cap', 'A bump cap is only for working under a car.'], ['Foam ear plugs', 'Ear protection is only needed when it is very loud.']]],
    ['How can you tell safety glasses meet the standard?', 'They have Z87 stamped on them', 'ANSI Z87.1 is the safety standard; approved glasses are marked Z87.',
      [['They have UV400 printed on the lens', 'UV400 is a sun-protection label. It says nothing about impact safety. Z87 is the mark.'], ['They have a strap', 'A strap doesn’t make glasses safety-rated.'], ['They say OSHA on them', 'OSHA requires eye protection but doesn’t stamp glasses. Z87 is the mark.']]],
    ['A fire starts in a pan of spilled gasoline. What class of fire is it?', 'Class B', 'Class B = flammable liquids like gas, oil and paint.',
      [['Class A', 'Class A is wood, paper and cloth.'], ['Class C', 'Class C is electrical.'], ['Class D', 'Class D is burning metal.']]],
    ['A frayed extension cord catches fire. What class of fire is it?', 'Class C', 'Class C = electrical (think C for current). Never use water on it.',
      [['Class A', 'Class A is ordinary things like paper and wood.'], ['Class B', 'Class B is flammable liquids.'], ['Class D', 'Class D is burning metal.']]],
    ['In PASS, where do you aim the extinguisher?', 'At the base of the fire', 'The fuel is at the bottom. Hitting the base puts out what is actually burning.',
      [['At the top of the flames', 'The flames are just burning gas; spraying them doesn’t stop the fuel.'], ['At the smoke', 'Smoke isn’t burning. It does nothing.'], ['Straight up in the air', 'That wastes the extinguisher.']]],
    ['What does the first S in PASS stand for?', 'Squeeze', 'Pull the pin, Aim at the base, Squeeze the handle, Sweep side to side.',
      [['Spray', 'Close, but the word is Squeeze (the handle).'], ['Stand back', 'Not part of PASS.'], ['Sweep', 'Sweep is the second S, the last step.']]],
    ['Why do oily rags go in a closed metal can?', 'Piled oily rags can catch fire by themselves', 'This is spontaneous combustion: the oil heats as it reacts with air until it ignites.',
      [['To keep them clean so they can be reused', 'The can is about fire, not keeping rags clean.'], ['So they don’t smell', 'Smell isn’t the reason; fire is.'], ['The EPA wants every used rag weighed and logged', 'No. The reason is fire danger.']]],
    ['Why must you hook an exhaust hose to a car running in the shop?', 'To get carbon monoxide out of the building', 'CO is invisible, has no smell, and can kill. The hose carries exhaust outside.',
      [['To keep engine noise down in the shop', 'The hose isn’t a muffler.'], ['So the engine runs cooler while it idles inside', 'It doesn’t cool anything.'], ['To catch oil drips', 'Exhaust is gas, not oil.']]],
    ['What gas from a battery can explode from a spark?', 'Hydrogen', 'Charging batteries give off hydrogen gas. That’s why the last jumper clamp goes away from the battery.',
      [['Carbon monoxide', 'CO comes from exhaust, not batteries.'], ['Oxygen', 'Oxygen helps fires but isn’t what batteries vent.'], ['Freon', 'Freon is A/C refrigerant.']]],
    ['A car is up on a floor jack. What must you do before you go under it?', 'Put jack stands under it', 'A jack only lifts. Jacks can slip or leak down; stands are built to hold the weight.',
      [['Nothing; the jack holds it', 'Jacks can fail. Never trust one alone.'], ['Put the car in neutral', 'That could let the car roll. Park it and block the wheels.'], ['Turn the engine on', 'A running engine under you is a hazard.']]],
    ['Where should a car be lifted?', 'At its lift points, like the pinch welds', 'Lift points are built to hold the car’s weight without bending anything.',
      [['Under the oil pan, the lowest flat part', 'The oil pan is thin and can crack.'], ['Under the bumper', 'Bumpers are plastic covers and can break.'], ['Anywhere under the floor', 'The floor pan can dent and the car can slip.']]],
    ['On the shop lift, what do you do before you work under the car?', 'Lower it onto the locks', 'The locks hold the car mechanically even if the lift loses pressure.',
      [['Keep holding the up button', 'Holding the button doesn’t lock the lift.'], ['Raise it as high as it goes', 'Height doesn’t make it safe. Locks do.'], ['Have a friend hold the lever', 'People aren’t a safety device.']]],
    ['How loud does it need to be before you wear hearing protection?', 'When you must raise your voice (about 90 dB)', 'The class rule: around 90 decibels or more, protect your ears.',
      [['Only when using a grinder or an air hammer', 'Many tools and engines get that loud, not just those two.'], ['Never in a car shop', 'Shops get very loud.'], ['Only above 150 dB', 'Damage starts long before that.']]],
    ['Compressed air for cleaning parts should be set below…', '30 psi', 'Higher pressure can push air or dirt into skin or eyes.',
      [['100 psi', 'That’s shop-line pressure, far too high to blow parts off.'], ['60 psi', 'Still too high for cleaning.'], ['There is no limit', 'There is: 30 psi.']]],
    ['Why take off rings and watches in the shop?', 'They can catch on moving parts and carry electricity', 'Metal jewelry can get caught or short out a battery and burn you badly.',
      [['They can scratch the paint and trim on customers’ cars', 'Possible, but the real reason is injury.'], ['They can scratch your skin', 'A scrape is minor. The danger is getting caught in moving parts or shorting a battery.'], ['OSHA bans all jewelry everywhere', 'It’s about safety around cars, not a blanket ban.']]],
    ['What do you do if a chemical splashes in your eyes?', 'Go to the eye wash station and keep flushing', 'Flush with lots of clean water right away and get help.',
      [['Rub your eyes', 'Rubbing spreads the chemical and scratches the eye.'], ['Wait a minute or two to see if it starts to hurt', 'Every second counts.'], ['Wipe them gently with a clean shop rag', 'Rags can be oily or dirty, and wiping rubs the chemical in.']]],
    ['Which gloves stand up to gas, oil and solvents?', 'Nitrile gloves', 'Nitrile resists fuel and solvents, which is why shops use them.',
      [['Latex gloves', 'Latex swells and weakens in gas, oil and solvents.'], ['Cotton work gloves', 'Cotton soaks chemicals right onto your skin.'], ['No gloves', 'Your skin absorbs chemicals.']]]
  ]
});

CC.units.push({
  id: 'tools', n: 2, name: 'Tools', color: '#f5c537', icon: '🔧', test: 'Tools test (picture + word bank) + Tool Box ID',
  notes: [
    ['Wrenches', [
      '<b>Open-end</b>: U-shaped opening. Slides onto a nut from the side.',
      '<b>Box-end</b>: closed ring. Grips all the way around, less likely to slip.',
      '<b>Combination wrench</b>: open-end on one side, box-end on the other, same size.',
      '<b>Line (flare-nut) wrench</b>: a box with a slot cut in it so it fits over a <b>brake line</b> and grips the soft fitting without rounding it.',
      '<b>Adjustable wrench</b>: a jaw you open and close with a little thumb wheel. Handy, but more likely to slip.',
      '<b>Pull</b> a wrench toward you; don’t push it (your knuckles will thank you).'
    ]],
    ['Sockets', [
      'A <b>socket</b> snaps onto a <b>ratchet</b>. The ratchet clicks, so you can turn a bolt without taking the tool off.',
      '<b>6-point</b> sockets grip better and round off fewer bolts than <b>12-point</b>.',
      'An <b>extension</b> makes the socket reach farther. A <b>universal joint</b> (swivel) lets you turn at an angle.',
      'A <b>breaker bar</b> is a long handle with no ratchet, for breaking very tight bolts loose.',
      '<b>Impact gun</b> (air): fast and strong for lug nuts. Use <b>impact sockets</b> (black, with thicker walls, and marked “impact”). A <b>torque stick</b> keeps it from over-tightening.',
      'A <b>torque wrench</b> tightens to an exact amount (foot-pounds). It is the last step on lug nuts.',
      '<b>SAE</b> sizes are fractions of an inch (1/2", 9/16"). <b>Metric</b> sizes are millimeters (10 mm, 19 mm, 21 mm).'
    ]],
    ['Screwdrivers, pliers, hammers', [
      'Screwdrivers: <b>flat (slotted)</b>, <b>Phillips</b> (cross), <b>Torx</b> (six-point star).',
      '<b>Slip-joint pliers</b>: two jaw sizes. <b>Needle-nose</b>: long thin jaws for small parts. <b>Locking pliers (Vise-Grips)</b>: clamp and stay locked.',
      '<b>Diagonal cutters (dikes)</b> cut wire and zip ties.',
      '<b>Ball-peen hammer</b>: a flat face and a round ball end; the shop’s metal hammer. <b>Dead-blow hammer</b>: filled with shot so it doesn’t bounce.',
      '<b>Pry bar</b>: leverage to move or separate parts.'
    ]],
    ['Shop equipment', [
      '<b>Floor jack</b> lifts; <b>jack stands</b> hold. <b>Creeper</b>: rolling board to lie on under a car.',
      '<b>Oil filter wrench</b> removes filters. <b>Drain pan</b> catches oil.',
      '<b>Tire pressure gauge</b> and <b>tread depth gauge</b> check tires.',
      '<b>Multimeter</b> measures volts, ohms and amps.',
      'Keep tools clean and back in their spot. A broken or greasy tool is a safety problem.'
    ]]
  ],
  cards: [
    ['Combination wrench', 'Open-end on one side, box-end on the other.'],
    ['Line (flare-nut) wrench', 'Box wrench with a slot, for brake line fittings.'],
    ['Ratchet', 'Handle that clicks so you can turn a socket without lifting it off.'],
    ['Breaker bar', 'Long handle with no ratchet for very tight bolts.'],
    ['Torque wrench', 'Tightens to an exact amount (foot-pounds).'],
    ['Torque stick', 'Goes on an impact gun so it doesn’t over-tighten lug nuts.'],
    ['Universal joint', 'Swivel that lets a socket turn at an angle.'],
    ['6-point vs 12-point', '6-point grips better and rounds off fewer bolts.'],
    ['SAE vs metric', 'SAE = inches (fractions). Metric = millimeters.'],
    ['Torx', 'Six-point star screwdriver bit.'],
    ['Locking pliers', 'Vise-Grips: clamp down and stay locked.'],
    ['Dead-blow hammer', 'Filled with shot so it doesn’t bounce back.'],
    ['Creeper', 'Rolling board to lie on under a car.']
  ],
  quiz: [
    ['Which wrench fits over a brake line and grips the soft fitting without rounding it?', 'Line (flare-nut) wrench', 'It’s a box wrench with a slot, so it slides over the line and grips on almost all sides.',
      [['Open-end wrench', 'It grips on only two sides and can round the soft fitting.'], ['Adjustable (crescent) wrench', 'Adjustables slip easily. Bad choice on brake fittings.'], ['Pipe wrench', 'A pipe wrench has teeth that would chew up the fitting.']]],
    ['What tool tightens a bolt to an exact spec, like 100 ft-lb?', 'Torque wrench', 'A torque wrench is set to a number and clicks when you reach it.',
      [['Long breaker bar', 'A breaker bar gives leverage but no measurement.'], ['Impact gun', 'An impact gun is fast but not exact.'], ['Ratchet', 'A ratchet turns bolts but doesn’t measure tightness.']]],
    ['What does a ratchet let you do?', 'Turn a bolt without taking the tool off each time', 'The click mechanism lets the handle swing back freely.',
      [['Measure exactly how tight a bolt is as you turn it', 'That’s a torque wrench.'], ['Cut bolts', 'Ratchets don’t cut.'], ['Reach a bolt at an angle around a corner', 'That’s a universal joint.']]],
    ['Which socket is less likely to round off a bolt?', '6-point', 'Six points press on the flat sides of the bolt, not the corners.',
      [['12-point', '12-point sockets grip closer to the corners and round off more easily.'], ['They are the same', '6-point grips better.'], ['8-point', 'Not a normal bolt socket.']]],
    ['A 19 mm socket is…', 'Metric', 'mm = millimeters = metric.',
      [['SAE', 'SAE sizes are fractions of an inch, like 3/4".'], ['Torx', 'Torx is a star shape, not a size system.'], ['Standard Phillips', 'Phillips is a screwdriver.']]],
    ['What is a breaker bar for?', 'Breaking very tight bolts loose', 'Its long handle gives lots of leverage.',
      [['Prying parts apart', 'That’s a pry bar.'], ['Tightening bolts to an exact spec', 'That’s a torque wrench.'], ['Cutting wire', 'That’s diagonal cutters.']]],
    ['Why put a torque stick on an impact gun?', 'So it doesn’t over-tighten lug nuts', 'The stick flexes at a set torque, limiting how tight the gun makes them.',
      [['To spin the socket faster on lug nuts', 'It doesn’t add speed; it limits how tight the gun makes the nut.'], ['To reach farther', 'An extension does that.'], ['So it loosens faster', 'It’s for tightening safely.']]],
    ['What does a universal joint do?', 'Lets a socket turn at an angle', 'The swivel bends so you can reach bolts that aren’t straight in front of you.',
      [['Makes the socket reach farther in', 'That’s an extension.'], ['Measures torque', 'That’s a torque wrench.'], ['Holds a nut', 'It doesn’t hold anything.']]],
    ['Which screwdriver has a six-point star tip?', 'Torx', 'Torx = star. Lots of newer cars use it.',
      [['Phillips', 'Phillips is a plus sign / cross.'], ['Flat (slotted)', 'Flat is one straight blade.'], ['Allen', 'Allen (hex) is a six-sided hexagon, not a star.']]],
    ['Which pliers clamp down and stay locked?', 'Locking pliers (Vise-Grips)', 'A screw and lever lock the jaws in place.',
      [['Needle-nose pliers', 'Needle-nose are for small parts and don’t lock.'], ['Slip-joint (adjustable) pliers', 'Slip-joint adjust but don’t lock.'], ['Diagonal cutters', 'Those cut wire; they don’t lock.']]],
    ['Which hammer is filled with shot so it doesn’t bounce?', 'Dead-blow hammer', 'The shot inside soaks up the bounce.',
      [['Ball-peen hammer', 'A ball-peen is solid steel and bounces.'], ['Claw hammer', 'Claw hammers are for nails, not cars.'], ['Rubber mallet', 'Close, but a plain mallet bounces.']]],
    ['Which way should you move a wrench?', 'Pull it toward you', 'If it slips while you pull, your hand moves away from sharp parts.',
      [['Push it away from you', 'If it slips your knuckles hit metal.'], ['Hit it with a hammer', 'That damages the tool and the bolt.'], ['It doesn’t matter', 'It matters for safety.']]],
    ['A combination wrench has…', 'An open end and a box end, the same size', 'That’s what "combination" means.',
      [['Two box ends, each a different size', 'That’s a double box-end wrench.'], ['A ratchet on both ends', 'That’s a ratcheting wrench.'], ['A jaw you adjust', 'That’s an adjustable wrench.']]]
  ]
});

CC.units.push({
  id: 'vin', n: 3, name: 'VIN & Under the Hood', color: '#4ab0f5', icon: '🔍', test: 'Unit 3 test (25 pts) + final',
  notes: [
    ['The VIN', [
      'The <b>VIN</b> (Vehicle Identification Number) is the car’s fingerprint. Every car since <b>1981</b> has <b>17</b> characters.',
      'Where to find it: on the dash at the bottom of the windshield (driver’s side), the driver’s door jamb sticker, the title and registration, and often stamped into the frame or engine (sometimes only part of the VIN).',
      'The VIN never uses the letters <b>I, O or Q</b> (they look like 1 and 0).',
      '<b>Left and right</b> on a car always mean as if you are sitting in the driver’s seat. Left = driver’s side.'
    ]],
    ['What each VIN character means', [
      '<b>1–3 (WMI, World Manufacturer Identifier)</b>: 1 = region/country where it was built (1, 4, 5 = USA; 2 = Canada; 3 = Mexico; J = Japan; K = Korea; W = Germany; S = UK). 2 = manufacturer. 3 = vehicle type or division.',
      '<b>4–7</b>: the maker’s own codes for model, body style, engine, restraints, trim.',
      '<b>8</b>: very often the <b>engine code</b>. Important when you order parts.',
      '<b>9</b>: the <b>check digit</b>. A number 0–9 or the letter X, worked out from the other 16 characters by a math formula. It catches fake or mistyped VINs.',
      '<b>10</b>: the <b>model year</b>. Letters A–Y were 1980–2000, then 1–9 for 2001–2009, then letters again starting with A = 2010. (No I, O, Q, U, Z or 0.) The pattern repeats every 30 years.',
      '<b>11</b>: the <b>assembly plant</b>.',
      '<b>12–17</b>: the <b>serial number</b>, the order it came off the line.'
    ]],
    ['Stickers', [
      '<b>Door sticker</b> (driver’s door jamb, the B-pillar): date built, <b>tire size and correct tire pressure</b>, <b>GVWR</b> (gross vehicle weight rating: the most the car may weigh loaded), and codes for paint, axle and transmission.',
      '<b>Emissions sticker</b> (VECI label, <b>under the hood</b>, often on the hood or radiator support): engine size, engine family, which emissions rules it meets, sometimes a vacuum diagram.',
      'Emission ratings: LEV (low emission), ULEV (ultra-low), SULEV (super ultra-low).'
    ]],
    ['Under-hood checks', [
      'Parts to find: <b>battery</b>, <b>oil fill cap</b>, <b>oil dipstick</b> (often yellow), <b>radiator</b> and <b>radiator cap</b>, <b>coolant overflow tank</b>, <b>brake fluid reservoir</b> (on the master cylinder, near the firewall, driver’s side), <b>power steering reservoir</b>, <b>windshield washer reservoir</b> (blue cap/fluid), <b>transmission dipstick</b> (often red or orange handle).',
      'Check oil on level ground with the engine off. <i>Your slides say both “lukewarm” and “cold.” What matters: engine off, wait a few minutes so the oil drains back, level ground.</i>',
      '<b>Never open a hot radiator cap.</b> The coolant is under pressure and can spray and burn you.',
      'Coolant is mixed <b>50/50</b> water and antifreeze.'
    ]],
    ['Fluid colors', [
      'Engine oil: amber when new, dark brown/black when used.',
      'Coolant smells sweet. <b>For your class:</b> your teacher says coolant is <b>green</b> (older standard type) or <b>orange/pink</b> (extended life, like Dex-Cool). <b>On a real car:</b> coolant now comes in many colors (yellow, blue, purple, and more), so color alone can’t tell you the type. The owner’s manual and the label on the jug tell you which type to use.',
      'Transmission fluid (ATF): <b>red</b>. Power steering fluid: often red or clear.',
      'Brake fluid: clear to light yellow; turns dark as it ages. Most cars use <b>DOT 3</b>.',
      'Washer fluid: <b>blue</b>. Never put antifreeze in the washer tank.',
      'Clear water dripping under the front of the car on a hot day is usually just A/C water. Normal.'
    ]]
  ],
  cards: [
    ['VIN', '17-character ID number for a car (since 1981).'],
    ['VIN 1–3', 'WMI: country, manufacturer, type.'],
    ['VIN 8', 'Usually the engine code.'],
    ['VIN 9', 'Check digit: 0–9 or X.'],
    ['VIN 10', 'Model year.'],
    ['VIN 11', 'Assembly plant.'],
    ['VIN 12–17', 'Serial (production) number.'],
    ['Letters never in a VIN', 'I, O, Q.'],
    ['Door sticker', 'Tire size and pressure, GVWR, build date, paint code.'],
    ['GVWR', 'Gross vehicle weight rating: most the car may weigh fully loaded.'],
    ['Emissions (VECI) sticker', 'Under the hood: engine size/family, emissions rules met.'],
    ['Left side of a car', 'Driver’s side (as if you sit in the driver’s seat).'],
    ['Coolant mix', '50% antifreeze, 50% water.'],
    ['Red fluid', 'Usually transmission fluid (or power steering).'],
    ['Blue fluid', 'Windshield washer fluid.']
  ],
  quiz: [
    ['How many characters are in a modern VIN?', '17', 'Since 1981 every VIN has 17 characters.',
      [['16', 'One short. It’s 17.'], ['12', 'Too few: VINs have 17.'], ['20', 'Too many: VINs have 17.']]],
    ['Which VIN character tells the model year?', 'The 10th', 'Position 10 is the year code.',
      [['The 1st', 'The 1st is the country/region.'], ['The 8th', 'The 8th is usually the engine.'], ['The 17th', 'The 17th is the last digit of the serial number.']]],
    ['Which VIN characters are the World Manufacturer Identifier?', '1 through 3', 'Positions 1–3: country, maker, type.',
      [['4 through 8', 'Those are the vehicle description codes.'], ['10 and 11', 'Those are year and plant.'], ['12 through 17', 'Those are the serial number.']]],
    ['What does the 9th VIN character do?', 'A check digit that catches fake or wrong VINs', 'It’s calculated from the other 16 characters. If it doesn’t match, the VIN is wrong.',
      [['It tells the engine type and size', 'That’s usually the 8th.'], ['It tells the color', 'Color isn’t in the VIN; it’s on the door sticker.'], ['It tells which assembly plant built the car', 'The plant is the 11th.']]],
    ['The check digit can only be…', 'A number 0–9 or the letter X', 'X stands for 10 when the math comes out to 10.',
      [['Any number, letter, or symbol', 'Only X is allowed as a letter there, and no symbols.'], ['Only the letter A to Z', 'It’s mostly numbers.'], ['Only a number 1–9', 'It can also be 0 or the letter X.']]],
    ['Which character is very often the engine code?', 'The 8th', 'Many makers put the engine code in position 8. You need it to buy the right parts.',
      [['The 3rd', 'The 3rd is part of the manufacturer code.'], ['The 10th', 'The 10th is the year.'], ['The 11th', 'The 11th is the plant.']]],
    ['A VIN starts with 1. Where was the car built?', 'The USA', 'The first character is the country. 1, 4 and 5 = USA.',
      [['Canada', 'Canada starts with 2.'], ['Mexico', 'Mexico starts with 3.'], ['Japan', 'Japan starts with J, a letter, not a number.']]],
    ['A VIN starts with J. Where was the car built?', 'Japan', 'The first character is the country. J = Japan.',
      [['Germany', 'Germany starts with W.'], ['Korea', 'Korea starts with K.'], ['USA', 'The USA starts with a number: 1, 4 or 5.']]],
    ['Which letters are never used in a VIN?', 'I, O and Q', 'They look too much like 1 and 0.',
      [['A, B and C', 'Those are used.'], ['X, Y and Z', 'X and Y are used.'], ['V, W and X', 'Those are used.']]],
    ['What does character 11 tell you?', 'The assembly plant', 'Position 11 is where the car was built.',
      [['The model year it was built', 'The year is character 10.'], ['The engine', 'The engine is usually character 8.'], ['The owner', 'A VIN never shows the owner.']]],
    ['Where is the correct tire pressure for the car?', 'The door jamb sticker', 'The door (B-pillar) sticker lists the tire size and the pressure the maker wants.',
      [['The number on the tire sidewall', 'That’s the tire’s MAXIMUM, not the right pressure.'], ['The emissions sticker', 'That’s about engine and emissions.'], ['The VIN', 'The VIN doesn’t list pressure.']]],
    ['Where is the emissions (VECI) sticker?', 'Under the hood', 'It’s on the hood, radiator support or engine area.',
      [['In the glove box', 'That’s where the owner’s manual is.'], ['On the driver’s door jamb', 'That’s the tire/weight sticker.'], ['On the windshield', 'The VIN plate shows through the windshield, not emissions.']]],
    ['What does GVWR mean on the door sticker?', 'The most the vehicle may weigh fully loaded', 'Gross Vehicle Weight Rating = car + people + cargo limit.',
      [['How much the car weighs empty', 'That’s curb weight.'], ['How much weight it can safely tow behind it', 'That’s the tow rating.'], ['Gas mileage', 'Not on the door sticker.']]],
    ['The "left side" of a car is…', 'The driver’s side', 'Always as if you sit in the driver’s seat.',
      [['Your left when you face the front bumper', 'Facing the car, your left is the passenger side. That’s the trap.'], ['The passenger side', 'That’s the right side.'], ['Whatever side is closer to you', 'No, it’s fixed.']]],
    ['Why must you never open a hot radiator cap?', 'Hot coolant under pressure can spray out and burn you', 'Pressure keeps the coolant from boiling. Open it and it can blow out boiling.',
      [['Dirt and outside air get sucked into the cooling system', 'That’s not the danger. The danger is burns.'], ['It drains the oil', 'The radiator holds coolant, not oil.'], ['It lets the coolant cool too fast', 'The danger isn’t cooling; it’s boiling coolant spraying out under pressure.']]],
    ['Coolant should be mixed…', '50% antifreeze, 50% water', 'A 50/50 mix protects from freezing and boiling.',
      [['100% antifreeze', 'Straight antifreeze actually freezes at a higher temperature and cools worse.'], ['100% water', 'Water alone freezes and rusts the engine.'], ['75% water, 25% antifreeze', 'Too weak for winter.']]],
    ['A puddle of red fluid under a car is most likely…', 'Transmission fluid', 'ATF is dyed red. (Power steering fluid can be red too.)',
      [['Engine oil', 'Oil is brown/black.'], ['Coolant (antifreeze)', 'Coolant is usually green or orange and smells sweet.'], ['Washer fluid', 'Washer fluid is blue.']]],
    ['What color is windshield washer fluid usually?', 'Blue', 'Most washer fluid is blue.',
      [['Green', 'Green is usually coolant.'], ['Red', 'Red is usually ATF.'], ['Brown', 'Brown is oil.']]],
    ['Where is the brake fluid reservoir usually?', 'On the master cylinder, by the driver’s side firewall', 'It sits on the master cylinder, right in front of the driver.',
      [['Next to the radiator, near the front of the engine bay', 'That’s the coolant reservoir area.'], ['Under the car', 'It’s under the hood.'], ['Under the driver’s seat', 'Brake fluid lives under the hood, on top of the master cylinder.']]],
    ['Which sticker would tell you the paint color code?', 'The door jamb sticker', 'The door sticker has paint, trim, axle and transmission codes.',
      [['The emissions sticker', 'That’s engine/emissions info.'], ['The VIN', 'The VIN doesn’t hold color.'], ['The oil change sticker', 'That only shows the next oil change.']]],
    ['What engine facts are on the emissions (VECI) sticker?', 'The engine size and engine family', 'The VECI label under the hood lists the engine size, the engine family, and the emissions rules it meets.',
      [['The tire size and tire pressure', 'Those are on the door jamb sticker.'], ['The paint code and build date', 'Those are on the door jamb sticker too.'], ['The last oil change date and mileage', 'That goes on an oil change reminder sticker.']]],
    ['Some emissions (VECI) stickers have a drawing. What does it show?', 'How the vacuum hoses are routed', 'It’s a vacuum diagram: a map of the engine’s vacuum hoses.',
      [['Where to put the floor jack', 'Lift points are in the owner’s manual, not on the VECI sticker.'], ['How to jump-start the car', 'Jump-start steps are in the owner’s manual.'], ['Which way to rotate the four tires', 'Rotation patterns aren’t on any sticker under the hood.']]],
    ['An emissions sticker says ULEV. What does that mean?', 'Ultra-low emission vehicle', 'LEV = low emission, ULEV = ultra-low, SULEV = super ultra-low.',
      [['Unleaded-fuel engine vehicle', 'Close guess, but the U is for ultra-low emissions.'], ['Used light engine vehicle', 'Not a real rating. ULEV is about emissions.'], ['Upper load engine value', 'Load is on the door sticker (GVWR). ULEV is an emissions rating.']]],
    ['Which would you find on the emissions sticker, NOT on the door sticker?', 'The emissions rules the car meets', 'The VECI label under the hood shows the emissions rules. The door sticker shows tires, weight, paint, and build date.',
      [['The correct tire pressure', 'That’s on the door jamb sticker.'], ['The GVWR (weight rating)', 'That’s on the door jamb sticker.'], ['The month and the year it was built', 'That’s on the door jamb sticker.']]]
  ]
});

CC.units.push({
  id: 'oil', n: 4, name: 'Oil & Lubrication', color: '#e0a21a', icon: '🛢️', test: 'Unit 4 test (30 pts) + final',
  notes: [
    ['What oil does', [
      '<b>Lubricates</b>: a thin film keeps metal parts from touching.',
      '<b>Reduces friction</b>, which causes wear and heat.',
      '<b>Cools</b> parts the coolant can’t reach.',
      '<b>Cleans</b>: carries dirt to the filter.',
      '<b>Seals</b> the gap between the piston rings and the cylinder.',
      '<b>Protects</b> against rust and corrosion inside the engine.',
      'Oil changes are the single most important maintenance job, and they give you a chance to look over everything else.'
    ]],
    ['The oiling system (the path)', [
      '<b>Oil pan</b>: bottom of the engine, holds the oil. The <b>drain plug</b> is at the bottom of the pan.',
      '<b>Pickup tube</b>: sucks oil up from the pan.',
      '<b>Oil pump</b>: pushes the oil through the engine under pressure.',
      '<b>Oil filter</b>: traps dirt. If it clogs, a bypass valve lets oil through anyway so the engine never starves. Change it with every oil change.',
      '<b>Passages (galleries)</b>: carry oil to the moving parts, then it drains back to the pan.',
      'Path: <b>pan → pickup → pump → filter → passages → back to the pan</b>.',
      '<b>Dipstick</b>: to check the level. <b>Fill cap</b>: on top of the engine, where you add oil.'
    ]],
    ['Checking the oil', [
      'Park on level ground. Engine off; wait a few minutes.',
      'Pull the dipstick, wipe it, push it all the way back in, pull it out and read it.',
      'The space between the two marks (add and full) is about <b>1 quart</b>.'
    ]],
    ['SAE and viscosity (10W-30)', [
      '<b>SAE</b> = Society of Automotive Engineers. It rates oil for <b>viscosity</b>.',
      '<b>Viscosity = resistance to flow</b> (how thick). <b>Higher number = thicker</b> = flows slower.',
      'Thin oil flows fast when cold but protects less when hot. Thick oil protects when hot but barely flows when cold.',
      '<b>Multigrade</b> oil does both. In <b>10W-30</b>: <b>W = winter</b>. It flows like a 10 when cold and protects like a 30 when the engine is hot.',
      '<i>Your slides say 0W-20 “flows like a 5 cold and a 30 hot.” Those numbers are mixed up: 0W-20 acts like a 0 cold and a 20 hot. Just read the two numbers.</i>',
      'Use what the <b>owner’s manual</b> says (it’s also often printed on the oil fill cap).'
    ]],
    ['API and the donut', [
      '<b>API</b> = American Petroleum Institute. Its rating tells what engines the oil meets.',
      '<b>S</b> = <b>S</b>park (gasoline engines). <b>C</b> = <b>C</b>ompression (diesel).',
      'The second letter is the version; later letters are newer and usually work in older engines too. <i>(Your slides say current is SP and CG. Gasoline is now SP/SQ; CG is very old. Diesel is now <b>CK-4</b>. <b>FA-4</b> is also current, but it is NOT a drop-in for CK-4: use it only if the owner’s manual allows it.)</i>',
      'The <b>donut</b> is the API service symbol on the back of the bottle: <b>top</b> = API rating (like SP), <b>center</b> = SAE viscosity (like 5W-30), <b>bottom</b> = “Resource Conserving” if it saves fuel.',
      'No donut = it hasn’t been certified. Don’t buy it.'
    ]],
    ['Additives, synthetic, sludge', [
      'Additives in oil: <b>viscosity index improvers</b> (they make it multigrade), <b>detergents</b> and <b>dispersants</b> (keep dirt suspended), anti-wear, anti-foam, rust and corrosion inhibitors.',
      'Additives wear out, and oil gets dirty. That is why you change it.',
      'If you don’t: <b>sludge</b>, a thick tar that clogs passages and kills engines.',
      '<b>Synthetic</b> oil is made in a lab, lasts longer and handles heat and cold better. Most new cars come with it.',
      'Bottled “miracle” additives (snake oil) rarely help and can hurt.'
    ]],
    ['How often', [
      'Old carbureted cars: about every 3,000 miles.',
      'Fuel-injected: makers say around 5,000–7,500; your teacher recommends about <b>4,000</b>.',
      '<b>Severe driving</b> means change it sooner: short trips, lots of idling, dusty roads, towing.'
    ]],
    ['Changing the oil (the order)', [
      'Warm the engine a little, then shut it off. Lift the car safely.',
      'Drain pan under the plug, remove the <b>drain plug</b>, let it drain.',
      'Put the plug back (new washer), snug it to spec.',
      'Remove the old <b>filter</b> with a filter wrench. Rub clean oil on the new filter’s rubber gasket, screw it on by hand.',
      'Lower the car, add the right amount and type of oil through the <b>fill cap</b>.',
      'Start it, check for leaks, shut it off, check the dipstick. Reset the oil light / put on the reminder sticker. Recycle the old oil.'
    ]]
  ],
  cards: [
    ['Viscosity', 'Resistance to flow (thickness).'],
    ['Higher viscosity number', 'Thicker oil, flows slower.'],
    ['W in 10W-30', 'Winter (cold-flow rating).'],
    ['10W-30', 'Flows like a 10 when cold, protects like a 30 when hot.'],
    ['SAE', 'Society of Automotive Engineers: rates viscosity.'],
    ['API', 'American Petroleum Institute: service rating (S = gas, C = diesel).'],
    ['The donut', 'API symbol: rating on top, SAE grade in the middle.'],
    ['Viscosity index improver', 'The additive that makes oil multigrade.'],
    ['Detergents / dispersants', 'Additives that keep dirt suspended so it drains out.'],
    ['Sludge', 'Thick tar from old oil; clogs and kills engines.'],
    ['Oil path', 'Pan → pickup → pump → filter → passages → pan.'],
    ['Dipstick add-to-full', 'About 1 quart.'],
    ['Severe driving', 'Short trips, idling, dust, towing: change oil sooner.'],
    ['Oil job 1: Lubricate', 'A thin film keeps metal parts from touching.'],
    ['Oil job 2: Reduce friction', 'Less friction means less wear and less heat.'],
    ['Oil job 3: Cool', 'Carries heat away from parts the coolant can’t reach.'],
    ['Oil job 4: Clean', 'Carries dirt to the filter.'],
    ['Oil job 5: Seal', 'Fills the gap between the piston rings and the cylinder.'],
    ['Oil job 6: Protect', 'Guards against rust and corrosion inside the engine.']
  ],
  quiz: [
    ['What does viscosity mean?', 'Resistance to flow', 'Viscosity is how thick a liquid is, how hard it is for it to flow.',
      [['How clean the oil is', 'Cleanliness isn’t viscosity.'], ['How hot the oil gets', 'Temperature changes viscosity, but isn’t viscosity.'], ['How much oil the engine holds', 'That’s capacity.']]],
    ['In 10W-30, what does the W stand for?', 'Winter', 'The W number is the cold (winter) rating.',
      [['Weight', 'A very common mix-up! It means Winter.'], ['Weight (thickness)', 'A very common mix-up, but W means winter: the cold rating.'], ['Warm', 'It’s the opposite: W is the cold (winter) rating.']]],
    ['What does 10W-30 mean?', 'It flows like a 10 when cold and protects like a 30 when hot', 'Multigrade oil acts thin on a cold start and thicker at running temperature.',
      [['It flows like a 30 when cold and protects like a 10 when hot', 'Backward. The W (first) number is cold.'], ['It is 10% water', 'There’s no water in oil.'], ['Change it every 10 to 30 days', 'It’s a viscosity rating, not a schedule.']]],
    ['Which oil is thicker when hot: 5W-20 or 5W-30?', '5W-30', 'The second number is the hot rating. Higher = thicker.',
      [['5W-20', '20 is lower, so it’s thinner when hot.'], ['They’re the same', 'The first numbers match, but the second (hot) numbers differ.'], ['Can’t tell', 'You can: compare the second numbers.']]],
    ['Higher viscosity number means the oil…', 'Is thicker and flows slower', 'Bigger number = thicker.',
      [['Is thinner and flows faster', 'That’s a lower number.'], ['Is newer', 'Numbers aren’t versions.'], ['Has more additives', 'Not what the number means.']]],
    ['What does SAE rate oil for?', 'Viscosity (thickness)', 'SAE numbers like 5W-30 are viscosity grades.',
      [['Quality (how good the oil is)', 'Quality is the API rating (like SP). SAE is only thickness.'], ['Gas vs. diesel use', 'That’s the API letter (S or C).'], ['How often to change it', 'SAE doesn’t set change intervals; your owner’s manual does.']]],
    ['In an API rating like SP, what does the S mean?', 'Spark: for gasoline engines', 'S = Spark ignition (gas). C = Compression ignition (diesel).',
      [['Super: a premium-grade oil', 'It isn’t a quality label. S means spark: gasoline engines.'], ['Synthetic: for full-synthetic oils', 'A common guess, but S is for spark (gas engines), not synthetic.'], ['Severe service', 'Severe driving is about how you drive, not the API letter.']]],
    ['What does the C in an API rating stand for?', 'Compression: diesel engines', 'Diesels ignite fuel by compression, so C oils are for diesels.',
      [['Conventional (not synthetic)', 'C is about the engine type (diesel), not the kind of oil.'], ['Cold', 'No; cold is the W number.'], ['Clean-burning', 'C is the engine type (diesel), not a cleanliness rating.']]],
    ['What is "the donut" on an oil bottle?', 'The API symbol with the oil’s rating and grade', 'Top = API rating, center = viscosity, bottom = Resource Conserving.',
      [['A chart of how many miles to go between oil changes', 'The donut shows ratings, not how often to change the oil.'], ['The size and part number of the filter to use', 'Filters aren’t on the donut.'], ['The recycling symbol', 'Different symbol.']]],
    ['Which additive makes oil multigrade?', 'Viscosity index improver', 'It keeps the oil from thinning out too much as it heats.',
      [['Detergent and dispersant additive', 'Detergents and dispersants keep things clean.'], ['Anti-foam agent', 'Stops bubbles.'], ['Rust inhibitor', 'Prevents rust.']]],
    ['Put the oil’s path in order: what comes right after the oil pump?', 'The oil filter', 'Pan → pickup → pump → filter → passages → back to pan.',
      [['The oil pan', 'The pan is the start (and the end).'], ['The pickup tube', 'The pickup comes before the pump.'], ['The dipstick', 'The dipstick only measures.']]],
    ['What part sucks oil up from the pan?', 'The pickup tube', 'The pickup has a screen and feeds the pump.',
      [['The oil filter housing', 'The filter cleans; it comes after the pump.'], ['The dipstick', 'Only measures.'], ['The drain plug', 'Lets oil out during a change.']]],
    ['What happens if the oil filter clogs?', 'A bypass valve sends oil around the filter', 'Dirty oil is better than no oil.',
      [['The engine stops right away', 'The bypass prevents that.'], ['The oil light flashes right away', 'The bypass keeps oil moving, so pressure stays up.'], ['Oil stops flowing, and the engine runs dry', 'The bypass valve exists exactly so that never happens.']]],
    ['On the dipstick, the space between add and full is about…', '1 quart', 'From add to full is roughly one quart.',
      [['1 gallon', 'Way too much.'], ['1 cup', 'Too little: add to full is about a quart.'], ['5 quarts', 'That’s close to a whole oil change.']]],
    ['Which is NOT a job of motor oil?', 'Making the car go faster', 'Oil lubricates, cools, cleans, seals and protects. It doesn’t add power.',
      [['Cooling parts', 'Oil does cool.'], ['Cleaning the engine', 'Oil does clean.'], ['Sealing the piston rings', 'Oil does seal.']]],
    ['What is sludge?', 'Thick tar from old, broken-down oil', 'It clogs passages and can destroy an engine.',
      [['A thick racing oil', 'Sludge isn’t something you buy. It forms when oil is left in too long.'], ['What dispersant additives are made of', 'Dispersants actually help prevent sludge.'], ['Dirt from the air filter', 'Sludge is broken-down oil, not dust.']]],
    ['Which counts as "severe driving"?', 'Lots of short trips and idling', 'The engine never fully warms up, so moisture and fuel build up in the oil.',
      [['Long highway trips', 'Highway driving is actually easy on oil.'], ['Driving on a smooth, dry, sunny day', 'Easy weather and roads aren’t severe.'], ['Using synthetic oil', 'Synthetic oil is a kind of oil, not a driving condition.']]],
    ['When you put on a new oil filter, you should…', 'Oil its rubber gasket and tighten it by hand', 'The oil helps the gasket seal; hand-tight keeps it from being stuck next time.',
      [['Tighten it as hard as you can with a filter wrench', 'Too tight and you crush the gasket.'], ['Leave the old gasket stuck on', 'A double gasket leaks badly.'], ['Put grease on the threads only', 'The gasket is what needs oil.']]],
    ['Where do you pour new oil in?', 'The oil fill cap on top of the engine', 'The fill cap is marked with an oil can and often the grade.',
      [['Down the dipstick tube on the side of the engine', 'On most cars, use the fill cap. The tube is for checking.'], ['The radiator', 'That’s coolant!'], ['The drain plug hole', 'That’s at the bottom; it’s for draining.']]],
    ['Which oil should you use?', 'What the owner’s manual says', 'The maker picks the grade the engine was designed for.',
      [['The thickest oil you can find on the shelf', 'Too thick won’t flow on cold starts.'], ['Whatever is cheapest', 'Wrong grade can hurt the engine.'], ['Any oil without a donut', 'No donut = not certified.']]],
    ['How does oil keep metal engine parts from touching?', 'It makes a thin film between them', 'That’s lubrication: a thin layer of oil keeps metal off metal.',
      [['It cools them so they shrink apart', 'Oil does cool, but the film is what keeps parts apart.'], ['It carries dirt away from them', 'That’s the cleaning job, not what keeps parts apart.'], ['It fills the gaps with sludge', 'Sludge is bad: it clogs passages.']]],
    ['Oil cools the engine too. Which parts does it cool?', 'Parts the coolant can’t reach', 'Oil carries heat away from moving parts inside the engine that the coolant can’t reach.',
      [['Only the radiator', 'The radiator cools the coolant. Oil cools parts inside the engine.'], ['Only the oil filter', 'The filter cleans the oil. Oil cools many moving parts.'], ['None: only the coolant cools the engine', 'Oil does cool. It is one of its jobs.']]],
    ['How does oil help keep the engine clean?', 'It carries dirt to the oil filter', 'Oil picks up dirt and carries it to the filter, which traps it.',
      [['It burns the dirt away', 'Oil doesn’t burn dirt. It carries it to the filter.'], ['It pushes dirt out through the tailpipe', 'Dirt in the oil is trapped by the filter, not sent to the exhaust.'], ['It melts dirt into the oil pan', 'Dirt is carried to the filter and trapped there.']]],
    ['Oil helps seal the engine. Which gap does it seal?', 'Between the piston rings and cylinder', 'Oil fills the tiny gap between the rings and the cylinder wall.',
      [['Between the oil pan and the ground', 'There’s no seal there. The pan just holds the oil.'], ['Between the radiator cap and radiator', 'The radiator cap has its own rubber seal.'], ['Between the tire and the rim', 'The tire’s bead seals that, not oil.']]],
    ['Which additives keep dirt suspended so it drains out with the old oil?', 'Detergents and dispersants', 'They hold dirt in the oil so it comes out at the oil change instead of sticking inside.',
      [['Viscosity index improvers', 'Those make oil multigrade.'], ['Anti-foam additives', 'Those stop bubbles.'], ['Rust and corrosion inhibitors', 'Those stop rust inside the engine.']]],
    ['What does an anti-foam additive do?', 'Stops bubbles from forming in the oil', 'Spinning parts whip the oil. Anti-foam keeps it from turning into bubbles.',
      [['Keeps dirt and soot suspended in the oil', 'That’s detergents and dispersants.'], ['Makes the oil multigrade', 'That’s the viscosity index improver.'], ['Stops rust inside the engine', 'That’s rust and corrosion inhibitors.']]],
    ['Which additive protects the inside of the engine from rust?', 'Rust and corrosion inhibitors', 'They guard metal parts inside the engine against rust and corrosion.',
      [['Anti-foam additives', 'Those stop bubbles.'], ['Viscosity index improvers', 'Those make oil multigrade.'], ['Anti-wear additives, like zinc', 'Those help stop parts from wearing. Rust is a different job.']]],
    ['Oil gets dirty. What else happens to old oil that means you must change it?', 'Its additives wear out', 'Additives wear out, and oil gets dirty. That is why you change it.',
      [['It turns into water', 'Oil doesn’t turn into water.'], ['It gets too thin to see', 'Oil is changed because additives wear out and dirt builds up.'], ['It makes the filter grow', 'Filters don’t grow. They fill with dirt.']]],
    ['A bottle of “miracle” engine additive promises more power. What do your notes say?', 'These rarely help and can hurt', 'Bottled “snake oil” additives rarely help. Good oil already has the additives it needs.',
      [['Add one at every oil change', 'Good oil already has its additives. Extra bottles rarely help.'], ['They work if the oil is synthetic', 'Synthetic or not, bottled miracle additives rarely help.'], ['One can replace an oil change', 'Nothing replaces an oil change.']]],
    ['On the API donut, what goes in the TOP part?', 'The API service rating, like SP', 'Top = API rating. Center = SAE viscosity. Bottom = Resource Conserving.',
      [['The SAE grade, like 5W-30', 'That’s in the center.'], ['The words “Resource Conserving”', 'That’s at the bottom, if the oil saves fuel.'], ['The bottle size in quarts', 'Size isn’t part of the donut.']]],
    ['On the API donut, what goes in the CENTER?', 'The SAE viscosity grade, like 5W-30', 'The center of the donut shows how thick the oil is (its SAE grade).',
      [['The API service rating, like SP', 'That’s on top.'], ['The change interval, like 5,000 miles', 'The donut doesn’t say how often to change the oil.'], ['The words “Resource Conserving”', 'That’s at the bottom.']]],
    ['A bottle of oil has no donut on it. What does that tell you?', 'It isn’t certified, so don’t buy it', 'The donut shows the oil meets API standards. No donut = not certified.',
      [['It’s a synthetic oil', 'Synthetic oils have the donut too.'], ['It’s for diesel engines only', 'Diesel oils can carry the donut too. No donut means not certified.'], ['It’s a thicker, high-performance racing grade', 'Thickness is the SAE number, not the donut.']]],
    ['In an API rating like SP, what does the second letter tell you?', 'The version of the standard', 'The second letter is the version. Later letters are newer.',
      [['How thick the oil is', 'Thickness is the SAE number, like 5W-30.'], ['Whether it’s synthetic or regular oil', 'API letters don’t say synthetic or not.'], ['Which brand made it', 'Brands aren’t shown in the API rating.']]],
    ['Which API gasoline rating is newer: SN or SP?', 'SP, because P comes later', 'Later second letters are newer, and they usually work in older engines too.',
      [['SN, because N comes first', 'Earlier letters are older versions.'], ['They are the same rating', 'The second letter is the version, so they differ.'], ['Neither; both are for diesel', 'S means spark: gasoline engines. C is diesel.']]]
  ]
});

CC.units.push({
  id: 'road', n: 5, name: 'Roadside Safety', color: '#3ecf8e', icon: '🚨', test: 'Unit 5 test (21 pts) + final',
  notes: [
    ['Dashboard lights', [
      'Light colors: <b>red</b> = stop soon and safely, serious; <b>yellow/amber</b> = check soon; <b>green/blue</b> = just information (headlights on, cruise control).',
      '<b>Check engine</b> (engine outline): the computer (PCM) found an engine or emissions problem. Flashing = serious misfire; stop driving.',
      '<b>Oil pressure</b> (oil can): low oil pressure. Pull over and shut off right away, or the engine can be ruined.',
      '<b>Battery / charging</b> (battery shape): the battery isn’t being recharged (often the alternator).',
      '<b>Coolant temperature</b> (thermometer in liquid): engine overheating.',
      '<b>Low fuel</b> (gas pump): almost out of gas.',
      '<b>Brake</b> (circle with !): parking brake on or brake fluid low. <b>ABS</b>: problem with the anti-lock system.',
      '<b>Tire pressure (TPMS)</b> (horseshoe with !): a tire is low.'
    ]],
    ['Tailpipe smoke', [
      '<b>Blue/gray</b>: burning <b>oil</b> (worn rings or valve seals).',
      '<b>Thick white, sweet smell</b>: burning <b>coolant</b> (often a blown head gasket).',
      '<b>Black</b>: too much <b>fuel</b> (running rich).',
      'Thin white wisps on a cold morning that go away = normal water vapor.'
    ]],
    ['Sounds and smells', [
      '<b>Squeal</b> when starting or turning: a loose or worn <b>belt</b>.',
      '<b>Squeal/grind</b> when braking: worn brake pads.',
      '<b>Sweet</b> smell: coolant leak. <b>Burning</b> smell near wheels: brakes. <b>Rotten eggs</b>: catalytic converter / fuel. <b>Burning plastic</b>: electrical. <b>Gas</b> smell: fuel leak (dangerous).'
    ]],
    ['Won’t start', [
      '<b>No crank</b> (clicks or nothing): dead battery, loose/corroded battery cables, or a bad starter.',
      '<b>Cranks but won’t start</b>: usually no fuel or no spark (sometimes air, compression, or the anti-theft system).',
      'Battery trouble is often bad connections, corrosion, or age.',
      'A bad starter can sometimes be tapped with something hard to get one more start. <i>(Your slides say to hit the relay; the usual trick is tapping the starter.)</i>'
    ]],
    ['Jump-starting', [
      'Check the owner’s manual first. Many cars have special jump-start posts under the hood (the battery may be in the trunk or under a seat). Hybrids and EVs: never touch orange high-voltage cables, and jump only where the manual shows.',
      'Both cars off. Make sure the cables don’t touch each other.',
      '<b>1</b> Red (+) on the <b>dead</b> battery’s +. <b>2</b> Red (+) on the <b>good</b> battery’s +. <b>3</b> Black (−) on the <b>good</b> battery’s −. <b>4</b> Black on <b>bare metal / the engine block</b> of the dead car, away from the battery.',
      'The last clamp sparks. Keeping it away from the battery keeps the spark away from hydrogen gas.',
      'Start the good car, let it run a few minutes, then start the dead car. Remove the clamps in the <b>reverse</b> order.',
      'Never jump a battery that is cracked, leaking or frozen.'
    ]],
    ['Flat tire and lifting', [
      'Get far off the road on flat ground. Hazards on. Parking brake on. Block a wheel.',
      'Loosen the lug nuts a little <b>while the tire is still on the ground</b>.',
      'Jack at the car’s <b>lift point</b>. A jack stand (or slide the spare under the frame as a backup) in case the jack slips.',
      'Swap the tire, start the nuts by hand, lower it, then tighten in a <b>star pattern</b>.',
      'Don’t use “fix-a-flat” spray in tires with TPMS sensors; it can ruin them.',
      'Stuck in snow: kitty litter, sand or salt under the drive wheels for traction.'
    ]],
    ['Other roadside problems', [
      '<b>Overheating</b>: pull over, A/C off, heat on full to pull heat from the engine, don’t open the radiator cap. Causes: burst hose, bad water pump, head gasket, leaky radiator.',
      'Locked out: call for help; don’t break a window.',
      '<b>Shaking</b>: tires out of balance, broken belts inside a tire, worn suspension, engine misfire.',
      '<b>Pulling</b> to one side: tire pressure or alignment.',
      'Wipers dry out and get stiff; replace them.',
      'Bulbs are cheap and easy; LED replacements last longer.'
    ]],
    ['Emergency kit', [
      'Jumper cables or jump box, flashlight, reflective triangles, first-aid kit, gloves, tire gauge, water, blanket, phone charger, ice scraper, kitty litter/sand, basic tools.'
    ]],
    ['Leak colors', [
      'Brown/black: oil. Red: transmission or power steering. Green/orange, sweet: coolant. Blue: washer fluid. Clear and slick: brake fluid (serious). Clear water: A/C (normal).'
    ]]
  ],
  cards: [
    ['Red dash light', 'Serious: stop soon and safely.'],
    ['Yellow dash light', 'Check soon.'],
    ['Oil can light', 'Low oil pressure: stop and shut off now.'],
    ['Battery light', 'Battery isn’t charging (often the alternator).'],
    ['Thermometer light', 'Engine overheating.'],
    ['Flashing check engine', 'Serious misfire; stop driving.'],
    ['Blue smoke', 'Burning oil.'],
    ['Thick white sweet smoke', 'Burning coolant (head gasket).'],
    ['Black smoke', 'Too much fuel.'],
    ['Belt squeal', 'Loose or worn belt.'],
    ['No crank', 'Battery, cables or starter.'],
    ['Cranks, no start', 'Usually a fuel or spark problem (sometimes air, compression, or the anti-theft system).'],
    ['Last jumper clamp', 'Black, on bare metal of the dead car, away from the battery.'],
    ['When to loosen lug nuts', 'Before jacking, while the tire is on the ground.']
  ],
  quiz: [
    ['The oil can light comes on while you drive. What should you do?', 'Pull over safely and shut the engine off', 'Low oil pressure can wreck an engine in minutes.',
      [['Keep driving gently and check it next week', 'The engine could be ruined by then.'], ['Add washer fluid', 'Wrong fluid.'], ['Add coolant', 'The oil light is about oil pressure, not coolant.']]],
    ['What does the battery-shaped light mean?', 'The battery isn’t being charged', 'Usually the alternator or a belt. The car will die when the battery runs out.',
      [['The battery is fully charged and ready', 'The light means it’s NOT being charged.'], ['The brake fluid is low', 'That’s the brake (!) light.'], ['Low oil', 'That’s the oil can.']]],
    ['A red dashboard light means…', 'Something serious; stop soon and safely', 'Red = danger. Yellow = check soon. Green/blue = info.',
      [['Just information', 'That’s green or blue.'], ['Nothing urgent; check at your next oil change', 'That’s more like yellow.'], ['Nothing; ignore it', 'Never ignore red.']]],
    ['The check engine light is flashing. What does that mean?', 'A serious misfire; stop driving soon', 'A flashing light means unburned fuel could overheat the catalytic converter.',
      [['The gas cap is loose', 'A loose cap gives a steady light, not flashing.'], ['Time for an oil change', 'That’s a different reminder.'], ['The oil is old and needs changing soon', 'The oil reminder is a different light or message.']]],
    ['Blue-gray smoke from the tailpipe means the engine is…', 'Burning oil', 'Oil gets past worn rings or valve seals and burns.',
      [['Burning coolant', 'That’s thick white, sweet-smelling smoke.'], ['Running rich (too much fuel)', 'That’s black smoke.'], ['Totally normal', 'Blue smoke is not normal.']]],
    ['Thick white smoke that smells sweet means…', 'Coolant is burning (often a head gasket)', 'Coolant smells sweet and makes white smoke when it burns.',
      [['Oil is burning (often worn piston rings)', 'Burning oil makes blue smoke.'], ['Too much fuel', 'That’s black.'], ['Normal on a cold morning', 'Thin wisps that disappear are normal, not thick sweet smoke.']]],
    ['Black smoke from the exhaust means…', 'Too much fuel (running rich)', 'Unburned fuel makes black smoke.',
      [['Burning oil', 'Burning oil makes blue-gray smoke, not black.'], ['Burning coolant (head gasket)', 'Burning coolant makes thick white, sweet-smelling smoke.'], ['Normal exhaust', 'Normal exhaust is almost invisible. Black smoke means unburned fuel.']]],
    ['A squeal when you start the car or turn the wheel is usually…', 'A loose or worn belt', 'The belt slips on its pulleys and squeals.',
      [['Worn brakes', 'Brakes squeal when you brake.'], ['Low tire pressure', 'Tires don’t squeal from this.'], ['Low windshield washer fluid', 'Low washer fluid makes no noise; a slipping belt squeals.']]],
    ['You turn the key and only hear clicking; the engine doesn’t turn. What’s most likely?', 'Dead battery or bad battery connection', 'That’s a no-crank: not enough power reaches the starter.',
      [['The tank is out of gas', 'Out of gas, the engine still cranks; it just won’t start.'], ['Worn-out or fouled spark plugs and wires', 'Same: it would still crank.'], ['Low oil', 'Not a no-crank cause.']]],
    ['Where does the LAST jumper cable clamp go?', 'Bare metal on the dead car, away from the battery', 'The last connection sparks. Away from the battery = away from hydrogen gas.',
      [['Right on the negative (−) post of the dead car’s battery', 'A spark there could ignite battery gas.'], ['The good battery’s positive', 'That’s the second clamp.'], ['The dead battery’s positive', 'That’s the first clamp.']]],
    ['Which clamp goes on FIRST when jump-starting?', 'Red on the dead battery’s positive (+)', 'Order: red dead +, red good +, black good −, black on dead car’s metal.',
      [['Black on the good battery', 'That’s third.'], ['Red on the good battery’s positive (+)', 'That’s second.'], ['Black on the engine block', 'That’s last.']]],
    ['When do you loosen the lug nuts on a flat?', 'Before jacking, while the tire is on the ground', 'On the ground the wheel can’t spin while you push.',
      [['After jacking, once the tire is up off the ground', 'In the air, the wheel just spins.'], ['After you take the tire off', 'You can’t take it off with nuts on.'], ['Never; just pull', 'They must come off.']]],
    ['Why not use fix-a-flat spray in many newer cars?', 'It can ruin the tire pressure (TPMS) sensors', 'The goo coats the sensor inside the wheel.',
      [['It’s illegal', 'Not illegal.'], ['It hardens the tire’s rubber so it wears out fast', 'It’s about the sensor inside, not the tire’s rubber.'], ['It only works on bike tires', 'It’s made for cars; the problem is the TPMS sensor.']]],
    ['Your engine is overheating. Which helps?', 'Turn the A/C off and the heater on full', 'The heater core acts like a second radiator and pulls heat from the engine.',
      [['Open the radiator cap right away to let heat out', 'Hot coolant can spray and burn you.'], ['Turn the A/C on max', 'That makes the engine work harder.'], ['Rev the engine', 'Revving makes even more heat.']]],
    ['The car cranks normally but won’t start. The problem is most likely…', 'No fuel or no spark', 'Cranking means the battery and starter work. Most often it is missing fuel or spark (sometimes air, compression, or the anti-theft system).',
      [['A weak or dead battery', 'A dead battery wouldn’t crank well.'], ['A bad starter', 'The starter is working: it cranks.'], ['A bad alternator', 'The alternator charges while running; the car cranked fine, so power isn’t the issue.']]],
    ['A sweet smell from the engine usually means…', 'A coolant leak', 'Antifreeze smells sweet.',
      [['Brakes overheating', 'That’s a burning smell at the wheels.'], ['Electrical short', 'That smells like burning plastic.'], ['A fuel leak', 'That smells like gas.']]],
    ['Which is a common reason a car shakes while driving?', 'A tire is out of balance', 'An unbalanced tire wobbles more as speed goes up.',
      [['Low washer fluid', 'Washer fluid doesn’t affect how the car drives.'], ['A full gas tank', 'Fuel level doesn’t make a car shake.'], ['Brand-new brake pads on the front', 'New pads don’t shake; warped rotors make the pedal pulse.']]],
    ['A floor jack should go…', 'Under the car’s lift point', 'Lift points are built to hold the weight.',
      [['Under the bumper', 'Bumpers can break.'], ['Under the oil pan', 'You could crack it.'], ['Anywhere flat under the car', 'Not every flat spot is strong.']]],
    ['The car is stuck on ice. What can help the tires grip?', 'Kitty litter or sand under the drive wheels', 'It gives the tires something to bite.',
      [['Spinning the tires faster to melt the ice away', 'That polishes the ice and digs you in deeper.'], ['Letting all the air out', 'Too much; you’ll damage the tire.'], ['Pouring warm water around the tires', 'The water just freezes into more ice.']]]
  ]
});

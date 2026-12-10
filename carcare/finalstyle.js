/* asl.cool/carcare: final-exam-style question bank (2026-12-10).
   Written the way her teacher writes his own tests: casual wording, 4 or 5 choices, "all of the above", "A or C should work",
   a joke choice now and then, "your teacher says" lead-ins, story questions, long true/false sentences with one wrong detail,
   a shared tire size for several questions, "Mark ALL that apply", and "The image below is?" pictures.
   Used by the Final Exam Review (test mode and practice mode) and by Unit test practice (app.js: styleQs).
   Unit quizzes, Study, Quick review, and the Safety challenge keep using the banks in data1.js / data2.js.

   Row kinds:
     { mc: question, a: index of the right choice, ch: [[choice, why it is wrong], ...], why: why the right one is right }
        Choices stay in the order written (so "A or C" and "all of the above" stay true). The right choice's own why is ''.
        Optional: pic (a CC.pics id from pics.js), topic, grp (questions that share one stem stay together, in order).
     { tf: sentence, a: true or false, fix: (false only) the exact wrong part, why, pic }
     { multi: question, opts: [[choice, 1 or 0, why], ...], why, pic }
   His expected answer is the keyed answer. Where the real world differs, the why says:
   "For your class: your teacher says X. On a real car: (a source already named in the site's notes) says Y." */
window.CC = window.CC || {};
(function () {
  function mc(q, a, ch, why, x) { var r = { mc: q, a: a, ch: ch, why: why }; if (x) for (var k in x) r[k] = x[k]; return r; }
  function tf(s, a, why, fix, x) { var r = { tf: s, a: a, why: why }; if (fix) r.fix = fix; if (x) for (var k in x) r[k] = x[k]; return r; }
  function all(q, opts, why, x) { var r = { multi: q, opts: opts, why: why }; if (x) for (var k in x) r[k] = x[k]; return r; }
  var F = CC.finalStyle = {};

  /* ================= Unit 1: Shop Safety (30) ================= */
  F.safety = [
    mc("Who makes the rules that keep workers safe on the job?", 1, [
      ["EPA", "The EPA protects the environment, like where used oil and coolant go."],
      ["", ""],
      ["MSDS", "An MSDS (SDS) is a sheet about one chemical. It is not a group that makes rules."],
      ["NASCAR", "NASCAR runs car races. It does not make rules for your shop."]],
      "OSHA (Occupational Safety and Health Administration) makes the rules that keep workers safe at work."),
    mc("The EPA is mostly worried about what?", 0, [
      ["", ""],
      ["Workers getting hurt in the shop", "That is OSHA's job."],
      ["Crash test safety ratings", "Crash ratings are not the EPA's job. The EPA protects the environment."],
      ["How much gas costs this week", "The EPA does not set gas prices."]],
      "The EPA (Environmental Protection Agency) protects the environment: how shops store and get rid of oil, coolant, batteries, and other waste."),
    mc("You spilled a chemical on your hands and need the first aid steps for it. Where do you look?", 2, [
      ["The owner's manual for the car", "The owner's manual is about the car, not the chemicals in the shop."],
      ["The bottom of the bottle", "The bottle may have a short warning, but the full first aid steps are on the MSDS (SDS)."],
      ["", ""],
      ["Ask your lab partner what he thinks", "Guessing is not safe. The MSDS (SDS) has the real first aid steps."]],
      "Every chemical comes with an MSDS (now often called an SDS). It tells you the dangers, how to handle it, and the first aid if something goes wrong."),
    mc("According to your teacher, what is the most important PPE in the shop?", 2, [
      ["Steel-toed shoes", "They protect your feet and you should wear them, but your teacher ranks safety glasses first."],
      ["Gloves", "Gloves matter, but safety glasses are the most important PPE."],
      ["", ""],
      ["A really cool hat", "A hat is not PPE. Under a car, you'd want a bump cap."]],
      "Safety glasses are the most important PPE. Wear them the whole time you are in the shop."),
    mc("How can you tell your safety glasses are the real deal?", 0, [
      ["", ""],
      ["They are tinted dark", "Tint has nothing to do with it. Sunglasses are not safety glasses."],
      ["They cost more than 20 dollars", "Price doesn't prove anything. The stamp does."],
      ["The box says “safety” on it", "Anyone can print a word on a box. Look for Z87 on the frame."]],
      "Real safety glasses meet the ANSI Z87.1 standard and have Z87 stamped on the frame."),
    mc("You're about to use a grinder. What do you wear on your face?", 1, [
      ["A face shield instead of safety glasses", "A face shield goes OVER safety glasses, not instead of them."],
      ["", ""],
      ["Sunglasses, because sparks are bright", "Sunglasses are not safety glasses and will not stop flying pieces."],
      ["Nothing; the sparks are tiny", "Tiny sparks and metal bits can still hurt your eyes and face."]],
      "When you grind, a face shield goes over your safety glasses."),
    mc("Which gloves hold up best when you're working with gas and oil?", 1, [
      ["Latex", "Latex swells and gets weak in gas or oil."],
      ["", ""],
      ["Cotton garden gloves", "Cotton soaks the oil and gas right through to your skin."],
      ["Oven mitts from the cafeteria", "Oven mitts are for hot pans, and you can't hold a tool with them."]],
      "Nitrile gloves hold up to gas, oil, and solvents. That's why shops use them."),
    mc("Why should you take off your jewelry before working on a car?", 2, [
      ["It can catch on moving parts", "True, but that is only one of the reasons."],
      ["Metal carries electricity", "True, but that is only one of the reasons."],
      ["", ""],
      ["Your bling might get greasy", "Grease is the least of it. Jewelry can catch on moving parts and carry electricity."]],
      "Both reasons are right: jewelry can catch on moving parts, and metal carries electricity."),
    mc("Your teacher says you need hearing protection at about how many decibels?", 2, [
      ["50 decibels", "That is about as loud as a quiet talk."],
      ["70 decibels", "That is about as loud as a vacuum cleaner. Still under the class number."],
      ["", ""],
      ["150 decibels", "That is way past the point where hearing gets hurt."]],
      "For your class: your teacher says about 90 decibels or more (so loud you have to raise your voice). On a real car: NIOSH (the U.S. job-safety research agency) recommends hearing protection starting at 85 decibels, so wear it any time it's loud."),
    mc("A Class A fire is burning what?", 0, [
      ["", ""],
      ["Flammable liquids like gas and oil", "That is Class B (think barrel)."],
      ["Electrical stuff", "That is Class C (think current)."],
      ["Burning metals like magnesium", "That is Class D."]],
      "Class A is ordinary things that leave ash: wood, paper, cloth, and trash."),
    mc("Gas, oil, or paint on fire is what class of fire?", 1, [
      ["Class A", "Class A is ordinary things that leave ash, like paper and wood."],
      ["", ""],
      ["Class C", "Class C is electrical."],
      ["Class D", "Class D is burning metals."]],
      "Class B is flammable liquids like gas, oil, and paint. Think B for barrel."),
    mc("A frayed cord on the bench grinder catches fire. What class of fire is it?", 2, [
      ["Class A", "Class A is ordinary things like paper and wood."],
      ["Class B", "Class B is flammable liquids."],
      ["", ""],
      ["Class D", "Class D is burning metals like magnesium."]],
      "Class C is electrical. Think C for current."),
    mc("What does PASS stand for when you use a fire extinguisher?", 0, [
      ["", ""],
      ["Push, Aim at the top, Spray, Stop", "You pull the pin and aim at the base, not the top."],
      ["Pull, Aim at the flames, Squeeze, Shake", "Aim at the base of the fire, and sweep side to side. Shaking it does not help."],
      ["Panic And Scream Somewhere", "Funny, but no. Warn others, then Pull, Aim, Squeeze, Sweep."]],
      "PASS: Pull the pin, Aim at the base of the fire, Squeeze the handle, Sweep side to side."),
    mc("Where do oily rags go at the end of class?", 2, [
      ["In a pile in the corner so they can dry", "Piled-up oily rags can catch fire by themselves."],
      ["In the regular trash can with the paper towels", "Paper and oily rags together are a fire waiting to happen."],
      ["", ""],
      ["In your back pocket for tomorrow", "They can still heat up and catch fire. They go in the metal can."]],
      "Oily rags go in a closed metal can, because piled-up oily rags can catch fire by themselves (spontaneous combustion)."),
    mc("A car needs to run inside the shop. What do you hook up first?", 1, [
      ["A fan pointing at the hood", "A fan doesn't get the exhaust out of the building."],
      ["", ""],
      ["The battery charger", "That has nothing to do with the exhaust."],
      ["Nothing; open the big door a crack", "A crack in the door is not enough. Carbon monoxide builds up fast."]],
      "Hook an exhaust hose to the tailpipe. Exhaust has carbon monoxide (CO), which you can't see or smell, and it can kill."),
    mc("Your lab partner gets brake cleaner in his eye. What do you do?", 3, [
      ["Tell him to rub it out", "Rubbing grinds the chemical into the eye."],
      ["Rinse it for about 30 seconds", "30 seconds is not nearly enough."],
      ["Wait and see if it starts to hurt", "Every second counts with a chemical in the eye."],
      ["", ""]],
      "Use the eye wash station and keep flushing for at least 15 minutes with the eyelids open. Someone else tells the teacher."),
    mc("Compressed air for cleaning has to be turned down below what?", 0, [
      ["", ""],
      ["100 psi", "Much too high for cleaning. It can push air or dirt through your skin."],
      ["150 psi", "That's about what shop air lines can run. Way too high for cleaning."],
      ["It doesn't matter as long as you wear glasses", "Glasses are a must, but the pressure still has to be under 30 psi."]],
      "Compressed air for cleaning must be under 30 psi, with safety glasses on. Never point it at anyone or at your own skin."),
    mc("Where do you put the lift arms or jack when lifting a car?", 1, [
      ["Under the bumper", "Bumpers can crack or bend. They aren't built to hold the car."],
      ["", ""],
      ["Under the oil pan", "You could crack the pan and lose all the oil."],
      ["Anywhere flat", "Not every flat spot is strong enough to hold the car."]],
      "Lift only at the car's lift points, often the pinch welds under the doors."),
    mc("The car is up on the lift. What do you do before you walk under it?", 2, [
      ["Nothing; the lift will hold it", "Never trust the lift alone. Lower it onto the locks."],
      ["Shake the car to make sure it's on there", "Check it's steady a little way up, but before you go under, it goes on the locks."],
      ["", ""],
      ["Get a friend to keep an eye on the lift button", "A friend is not a safety lock."]],
      "Raise it a little, check that it's steady, go up, then lower it onto the locks before anyone goes under it."),
    mc("What should you use to hold the hood open?", 0, [
      ["", ""],
      ["A stick you found outside", "A stick can snap or slip, and the hood comes down on you."],
      ["Your lab partner's head", "Funny, but no. That's how people get hurt."],
      ["A broom handle", "It can slip. Use the hood's own prop rod or strut."]],
      "Prop the hood with its real prop rod or strut."),
    mc("Putting lug nuts back on, what's the right order?", 3, [
      ["Zip them all on with the impact gun as tight as it goes", "That can over-tighten them and warp the rotor."],
      ["Tighten them one at a time all the way around in a circle", "Going around in a circle pulls the wheel on crooked. Use a star pattern."],
      ["Hand tight is good enough", "Hand tight can let the wheel come loose."],
      ["", ""]],
      "Start them by hand, snug them in a star pattern, then finish with a torque wrench."),
    mc("Before you drive a car into or out of the shop, you should:", 3, [
      ["tell the teacher", "Right, but it's not the only thing."],
      ["honk going in or out", "Right, but it's not the only thing."],
      ["pump the brake pedal before you move it", "Right, but it's not the only thing."],
      ["", ""]],
      "All of them: tell the teacher, honk going in or out, and pump the brakes before you move a car."),
    tf("A floor jack is made to lift the car, so it's fine to get under a car held up only by the jack as long as you're quick.", false,
      "A floor jack only lifts. Jack stands hold the car. A jack can slip or leak down at any time.",
      "Never get under a car held up only by a jack, even for a second. Put jack stands under it first."),
    tf("Batteries give off hydrogen gas, which can explode from a spark, and battery acid is sulfuric acid.", true,
      "Both parts are right. That is why you keep sparks and flames away from batteries."),
    tf("Antifreeze tastes sweet, but it is poisonous to people and pets.", true,
      "Both parts are right. Clean up spills right away."),
    tf("Carbon monoxide from exhaust has a strong smell, so you will know right away if there's a problem in the shop.", false,
      "Carbon monoxide has no color and no smell, and it can kill. Always use the exhaust hose.",
      "Carbon monoxide has NO smell. You can't see it or smell it."),
    tf("Electrical cords in the shop should have grounded three-prong plugs, be taped down in walkways, and be replaced if they get cut.", true,
      "All three parts are right."),
    tf("You can use any fire extinguisher on any fire, and you should always fight a fire yourself before you warn anybody.", false,
      "Yell to warn others and pull the alarm first. Only fight a small fire (about trash-can size) with a clear exit behind you, using the right kind of extinguisher (an ABC one works on A, B, and C fires).",
      "Warn others first, and the extinguisher has to match the fire class."),
    tf("When you lift something heavy, lift with your legs, keep the load close, don't twist, and push heavy things instead of pulling them.", true,
      "All four are right. That's how you keep from hurting your back."),
    all("Which of these are PPE? Mark ALL that apply.", [
      ["Safety glasses", 1, "The most important PPE."],
      ["Steel-toed shoes", 1, "They protect your feet."],
      ["Nitrile gloves", 1, "They protect your hands from oil, gas, and solvents."],
      ["A bump cap", 1, "It protects your head when you're under a car."],
      ["Headphones", 0, "No headphones in the shop. You need to hear what's going on."],
      ["A necklace", 0, "Jewelry comes off in the shop. It is not PPE."]],
      "PPE is personal protective equipment: safety glasses, steel-toed shoes, the right gloves, a bump cap, a face shield, and hearing protection."),
    all("A small fire starts in the shop. Before you grab the extinguisher, what should you do? Mark ALL that apply.", [
      ["Yell to warn everyone", 1, "Warn people first."],
      ["Pull the fire alarm", 1, "Get help coming."],
      ["Make sure you have a clear exit behind you", 1, "Never let the fire get between you and the door."],
      ["Fight it even if it's bigger than a trash can", 0, "Too big? Get out and call 911."]],
      "Warn others, pull the alarm, and only fight a small fire with a clear way out behind you.")
  ];

  /* ================= Unit 2: Tools (18) ================= */
  F.tools = [
    mc("The image below is a?", 1, [
      ["Breaker bar", "A breaker bar is a long plain handle with no ratchet and no setting."],
      ["", ""],
      ["Ratchet", "A ratchet is shorter and has no torque setting on the handle."],
      ["Fred Flintstone's back scratcher", "Ha. It's a real tool, for tightening bolts to an exact number."]],
      "A torque wrench. Set the number, pull smoothly until it clicks, and stop. It is the last step on lug nuts.", { pic: 'tool-torque' }),
    mc("The tool in the image below is used for?", 0, [
      ["", ""],
      ["Putting the new oil filter on extra tight", "The new filter goes on by hand only."],
      ["Taking out the drain plug", "Use a socket or a wrench on the drain plug."],
      ["Roping tiny cows", "Funny, but no. The band grips a round oil filter."]],
      "An oil filter wrench. The band tightens around a stuck oil filter so you can turn it off.", { pic: 'tool-filterwrench' }),
    mc("The image below is a?", 2, [
      ["Floor jack", "A floor jack has wheels and a long handle. It lifts the car."],
      ["Bottle jack", "A bottle jack is a short, round jack that lifts."],
      ["", ""],
      ["Creeper", "A creeper is the rolling board you lie on."]],
      "A jack stand. The jack lifts; the jack stand holds the car up while you work.", { pic: 'tool-jackstand' }),
    mc("What does an open-end wrench look like?", 0, [
      ["", ""],
      ["A closed ring that grips all the way around", "That is a box-end wrench."],
      ["A jaw you open and close with a little thumb wheel", "That is an adjustable wrench."],
      ["A box with a slot cut in it", "That is a line (flare-nut) wrench."]],
      "An open-end wrench has a U-shaped opening, so it slides onto a nut from the side."),
    mc("A combination wrench is?", 2, [
      ["Two open ends that are different sizes", "That is a double open-end wrench."],
      ["A wrench that also works as a hammer", "Never hammer with a wrench."],
      ["", ""],
      ["A wrench with a lock combination on it", "Ha. No lock. Open-end one side, box-end the other."]],
      "Open-end on one side, box-end on the other, and both ends are the same size."),
    mc("What is a line (flare-nut) wrench made for?", 1, [
      ["Waiting in line at the parts store", "Funny, but no. It's for brake lines."],
      ["", ""],
      ["Big lug nuts", "Lug nuts get a socket and a torque wrench."],
      ["Spark plugs", "Spark plugs use a spark plug socket."]],
      "It's a box wrench with a slot, so it fits over a brake line and grips the soft fitting without rounding it off."),
    mc("Your teacher says you should do what with a wrench?", 3, [
      ["Push it away from you", "If it slips, your knuckles hit whatever is in front of them."],
      ["Hit it with a hammer when it's stuck", "That can break the wrench or the bolt and hurt you."],
      ["Add a pipe on the end for more power", "Cheater pipes can break wrenches. Use a breaker bar."],
      ["", ""]],
      "Pull a wrench toward you; don't push it. Your knuckles will thank you."),
    mc("Which socket grips better and rounds off fewer bolts?", 0, [
      ["", ""],
      ["12-point", "12-point sockets slip and round off bolts more easily."],
      ["8-point", "Not the answer. 6-point is the one that grips best."],
      ["They're all the same", "They're not. Fewer points means more grip on the flats."]],
      "6-point sockets grip the flat sides of the bolt and round off fewer bolts than 12-point."),
    mc("What is a breaker bar for?", 2, [
      ["The final tightening to an exact number", "That's the torque wrench."],
      ["Breaking the speed limit", "Ha. No."],
      ["", ""],
      ["Prying parts apart", "That's a pry bar."]],
      "A breaker bar is a long handle with no ratchet, for breaking very tight bolts loose."),
    mc("What sockets go on an impact gun?", 1, [
      ["Any shiny chrome socket", "Regular chrome sockets can crack or shatter on an impact gun."],
      ["", ""],
      ["Whatever is closest", "The wrong socket can break and fly off."],
      ["Plastic sockets so you don't scratch the wheel", "Plastic can't handle an impact gun."]],
      "Impact sockets: black, with thicker walls, and marked “impact.”"),
    mc("What lets you turn a socket at an angle?", 3, [
      ["An extension", "An extension makes the socket reach farther in a straight line."],
      ["A breaker bar", "A breaker bar is for very tight bolts."],
      ["Diagonal cutters", "Dikes cut wire and zip ties."],
      ["", ""]],
      "A universal joint (swivel) lets you turn the socket at an angle."),
    mc("What is the difference between SAE and metric sockets?", 0, [
      ["", ""],
      ["SAE is millimeters and metric is fractions of an inch", "That's backward."],
      ["There isn't one; they're the same sizes", "They are not. A 1/2 inch and a 13 mm are close, but not the same."],
      ["SAE sockets only fit Fords", "SAE is about the size system, not the brand."]],
      "SAE sizes are fractions of an inch (1/2 inch, 9/16 inch). Metric sizes are millimeters (10 mm, 19 mm, 21 mm)."),
    mc("A Torx screwdriver has a tip shaped like?", 1, [
      ["A cross", "That's a Phillips."],
      ["", ""],
      ["A flat blade", "That's a flat (slotted) screwdriver."],
      ["A happy face", "Ha. It's a six-point star."]],
      "A Torx tip is a six-point star."),
    mc("Which pliers clamp down and stay locked?", 2, [
      ["Slip-joint pliers", "Slip-joint pliers have two jaw sizes, but they don't lock."],
      ["Needle-nose pliers", "Needle-nose pliers have long thin jaws for small parts."],
      ["", ""],
      ["Diagonal cutters", "Dikes cut wire and zip ties."]],
      "Locking pliers (Vise-Grips) clamp down and stay locked."),
    mc("Why would you grab a dead-blow hammer?", 1, [
      ["It has a round ball on one end", "That's a ball-peen hammer."],
      ["", ""],
      ["It's the lightest hammer in the box", "It's filled with shot, so it's not about being light."],
      ["It scares the bolts loose", "Ha. No."]],
      "A dead-blow hammer is filled with shot so it doesn't bounce back."),
    mc("A multimeter measures?", 3, [
      ["Tire pressure", "That's a tire pressure gauge."],
      ["Tread depth", "That's a tread depth gauge."],
      ["How many miles are on the car", "That's the odometer."],
      ["", ""]],
      "A multimeter measures volts, ohms, and amps."),
    tf("A torque wrench is the best tool for breaking loose a really tight lug nut, because it's long and strong.", false,
      "Use a breaker bar to loosen. A torque wrench is only for the final tightening to a set number.",
      "Use a breaker bar for loosening. Loosening with a torque wrench can knock it out of adjustment."),
    all("Which tools check the tires? Mark ALL that apply.", [
      ["Tire pressure gauge", 1, "It reads the air pressure."],
      ["Tread depth gauge", 1, "It measures how much tread is left."],
      ["Multimeter", 0, "A multimeter measures volts, ohms, and amps."],
      ["Creeper", 0, "A creeper is the board you lie on under the car."]],
      "A tire pressure gauge and a tread depth gauge both check tires.")
  ];

  /* ================= Unit 3: VIN & Under the Hood (25) ================= */
  var COLORS = ["Blue", "Red", "Green", "Orange"];
  function colorQ(q, a, why, whys) { return mc(q, a, COLORS.map(function (c, k) { return k === a ? [c, ""] : [c, whys[k]]; }), why); }
  var HOODCH = ["Battery", "Drive/accessory belts", "Coolant hoses", "Windshield washer tank"];
  var HOODWHY = ["The battery is a black box with two posts on top.", "A belt is a flat rubber band wrapped around grooved wheels (pulleys).", "A coolant hose is a thick, black, bendy rubber tube.", "The washer tank is see-through plastic with a blue cap."];
  function hoodQ(k, pic, why) { return mc("The image is?", k, HOODCH.map(function (c, j) { return j === k ? [c, ""] : [c, "Not this one. " + HOODWHY[j]]; }), why, { pic: pic }); }
  var WHERE = ["model year", "production date", "the engine type", "where the car was built"];
  var WHEREWHY = ["The model year is the 10th character.", "The production date is on the door sticker, not in the VIN.", "The engine type is usually the 8th character.", "The plant where it was built is the 11th character."];
  function vinPlace(q, k, why) { return mc(q, k, WHERE.map(function (c, j) { return j === k ? [c, ""] : [c, WHEREWHY[j]]; }), why); }
  F.vin = [
    mc("What does it stand for if the first digit of the VIN is a 1?", 3, [
      ["Mexico", "Mexico is a 3."],
      ["Ford", "The first character is the country, not the company."],
      ["General Motors", "The first character is the country, not the company."],
      ["", ""]],
      "1, 4, and 5 in the first spot mean the car was built in the United States."),
    vinPlace("The 8th character of the VIN is important because it tells you about what?", 2, "The 8th character is usually the engine code."),
    vinPlace("The 10th character of the VIN?", 0, "The 10th character is the model year."),
    vinPlace("The 11th character of the VIN?", 3, "The 11th character is the assembly plant: where the car was built."),
    mc("In 1994, all these parts had to be marked with the VIN or an ID stamp EXCEPT?", 3, [
      ["Body panels", "Body panels do get marked, so thieves can't sell them as spare parts."],
      ["Engines", "Engines do get marked."],
      ["Transmissions", "Transmissions do get marked."],
      ["", ""]],
      "Engines, transmissions, and body panels get marked; rims never do. For your class: your teacher says this rule started in 1994. On a real car: NHTSA's parts-marking rule (the Theft Prevention Standard) began with some 1987 models, the car lines stolen most often, and grew over the years."),
    mc("GVWR is what?", 1, [
      ["Where the vehicle was built", "That's the 11th character of the VIN."],
      ["", ""],
      ["The production date", "The production date is on the door sticker, but it's not the GVWR."],
      ["The axle ratio and transmission type", "Those are other codes on the door sticker."]],
      "GVWR is the Gross Vehicle Weight Rating: the most the vehicle may weigh, fully loaded."),
    mc("The VIN tells you the country of origin in what digits?", 0, [
      ["", ""],
      ["The last three", "The last six are the serial number."],
      ["The final six", "The final six are the car's own serial number."],
      ["The 5th and 6th", "Characters 4 to 7 describe the model, body, engine, and trim."]],
      "The first three (the World Manufacturer Identifier) tell you the country and the maker. Strictly, the 1st character is the country."),
    mc("Why would you care about the emissions sticker?", 3, [
      ["It tells you the production date", "The production date is on the door sticker."],
      ["It has all the paint codes on it", "Paint codes are on the door sticker."],
      ["You need it to find tire pressures", "Tire pressures are on the door sticker."],
      ["", ""],
      ["You need to peel it off and hand it to the testers at your emissions test", "Never peel it off. It stays under the hood."]],
      "The emissions (VECI) sticker under the hood lists the engine size and engine family, plus the emission rules the car meets."),
    mc("Where can you find the door sticker?", 0, [
      ["", ""],
      ["On the dash behind the windshield", "That's the VIN plate."],
      ["Under the hood", "That's the emissions sticker."],
      ["Under the spare tire", "Nope. Open the driver's door and look at the frame."],
      ["On the back of the driver's visor", "Some visors have airbag warnings, but the door sticker is on the B pillar."]],
      "The door sticker is on the B pillar (the door frame you see when the driver's door is open)."),
    mc("What important info is on the door sticker?", 1, [
      ["Where the doors are", "Ha. You can already see where the doors are."],
      ["", ""],
      ["Engine size and engine family", "Those are on the emissions sticker."],
      ["Model year and how many were made", "The model year is in the VIN. The count made is not on any sticker."],
      ["Where the lift points are", "Lift points are in the owner's manual."]],
      "The door sticker shows the tire pressure and the production date (plus the tire size, GVWR, paint, axle, and transmission codes)."),
    mc("______ required all cars to have a 17-character VIN in 1981?", 1, [
      ["OSHA", "OSHA makes rules for worker safety."],
      ["", ""],
      ["MSDS", "An MSDS is a chemical safety sheet, not a government agency."],
      ["DOT", "Close: NHTSA is part of the DOT, but NHTSA is the one that made the VIN rule."]],
      "NHTSA, the federal car-safety agency, required the 17-character VIN starting in 1981."),
    mc("A 7 in the 10th place of the VIN tells you what?", 3, [
      ["It was the 7th car off the line", "The serial number is the last six characters."],
      ["What accessories are on the car", "The VIN does not list accessories."],
      ["Its production date was 2007", "The 10th spot is the MODEL year, not the date it was built."],
      ["", ""]],
      "1 to 9 in the 10th spot mean 2001 to 2009, so a 7 is a 2007 model year."),
    mc("SULEV, ULEV, and LEV are all types of ratings found on a?", 0, [
      ["", ""],
      ["Door sticker", "The door sticker has tire pressures and the build date."],
      ["The vehicle's VIN", "The VIN has 17 letters and numbers, no emission ratings."],
      ["The vacuum diagram", "The vacuum diagram is a drawing of hoses, though it's on the same label."]],
      "They are emission ratings, and they're on the emissions (VECI) sticker under the hood."),
    mc("Ethylene glycol and Dex-Cool are 2 different types of ____?", 3, [
      ["Fluid for stopping the car safely", "That's brake fluid (DOT 3 or DOT 4)."],
      ["Engine description products", "That's not a thing."],
      ["Engine oil", "Engine oil is SAE grades like 5W-30."],
      ["", ""]],
      "They are both engine coolant (antifreeze)."),
    mc("How much oil needs to be added if the oil level is where it is in this picture?", 0, [
      ["", ""],
      ["1 quart exactly", "That's for when the line is right at the ADD mark."],
      ["2 quarts", "That would overfill it. ADD to FULL is about 1 quart."],
      ["A little bit less than 1 quart", "It's halfway up, so it's closer to half a quart."]],
      "The line is halfway between ADD and FULL. ADD to FULL is about 1 quart, so add about half a quart and check again.", { pic: 'dip-half' }),
    colorQ("Windshield washer fluid is usually what color?", 0, "Washer fluid is usually blue.",
      [0, "Red is transmission fluid.", "Green is standard coolant.", "Orange is long-life coolant like Dex-Cool."]),
    colorQ("Ethylene glycol is usually what color?", 2, "For your class: your teacher says standard ethylene glycol coolant is green. On a real car: coolant now comes in many colors, so go by the owner's manual and the label on the jug.",
      ["Blue is washer fluid.", "Red is transmission fluid.", 0, "Orange is long-life coolant like Dex-Cool."]),
    colorQ("Transmission fluid is usually what color?", 1, "Automatic transmission fluid (ATF) is dyed red.",
      ["Blue is washer fluid.", 0, "Green is standard coolant.", "Orange is long-life coolant."]),
    mc("The image below is?", 1, [
      ["What you take off to top off the oil", "Oil goes in through the oil fill cap on top of the engine."],
      ["", ""],
      ["What you use to drain the oil", "Old oil drains out of the drain plug under the car."],
      ["What you take off to top off brake fluid", "Brake fluid goes in the small tank on the master cylinder."]],
      "That's the oil dipstick: pull it, wipe it, push it back in, and pull it again to read the level.", { pic: 'hood-dipstick' }),
    all("Mark ALL that can be seen in the image.", [
      ["Brake fluid level over-filled", 1, "The fluid is above the MAX line."],
      ["Brake fluid reservoir", 1, "That's the see-through tank on the master cylinder."],
      ["Oil fill cap", 0, "The oil fill cap is on top of the engine. It isn't in this picture."],
      ["Brake fluid level low", 0, "Low would be under the MIN line. This one is above MAX."]],
      "You can see the brake fluid reservoir, and the fluid is over the MAX line, so it's over-filled.", { pic: 'brake-over' }),
    hoodQ(0, 'hood-battery', "That's the battery: it stores electricity to start the car, with a + post and a − post."),
    hoodQ(1, 'hood-belt', "That's a drive (accessory) belt: it spins the alternator and other parts from the engine."),
    hoodQ(2, 'hood-hose', "That's a coolant hose: it carries coolant between the engine and the radiator."),
    mc("The image below is a?", 3, [
      ["Door sticker", "The door sticker is on the door frame and lists tire pressures."],
      ["The answer is not a valid choice", "It is one of the choices. Look for the words about emissions and the engine family."],
      ["Vehicle Identification Number", "A VIN is just 17 letters and numbers in a row."],
      ["", ""]],
      "It's the emissions (VECI) sticker: engine family, engine size, the ULEV rating, and the vacuum hose drawing.", { pic: 'stk-veci' }),
    mc("The image below is a?", 0, [
      ["", ""],
      ["Emissions sticker", "The emissions sticker is under the hood and lists the engine size."],
      ["Vehicle Identification Number", "The VIN plate is on the dash, 17 characters only."],
      ["None of the above", "It's one of them: the door sticker."]],
      "It's the door sticker on the door frame: seating, the most weight to carry, tire sizes, and cold tire pressures.", { pic: 'stk-door' })
  ];

  /* ================= Unit 4: Oil (30) ================= */
  F.oil = [
    mc("Why do you need to change your oil?", 1, [
      ["The oil forgets how to lube the parts", "Oil doesn't stop being slippery by itself. It's the dirt and worn-out additives."],
      ["", ""],
      ["Oil companies need more money", "Ha. There's a real reason."],
      ["You actually never need to change your oil", "Old oil sludges up and wears out the engine."]],
      "The oil gets dirty and the additives break down."),
    mc("Today, according to your teacher, how often do you need to change your oil?", 2, [
      ["12,000 to 15,000 miles, just like the owner's manual says", "That's longer than your teacher or most owner's manuals say."],
      ["15,000 to 25,000 miles, whether it needs it or not", "Way too long. The oil would be worn out."],
      ["", ""],
      ["3,000 miles or 3 months with full synthetic oil", "3,000 is the old rule for carbureted engines, not synthetic."]],
      "For your class: your teacher says about 3,000 to 5,000 miles on a modern fuel-injected engine (he goes about 4,000). On a real car: many owner's manuals say 5,000 to 7,500 miles, or to follow the car's oil-life monitor."),
    mc("Why should YOU change your own oil?", 3, [
      ["The guy at the quick-lube place doesn't need a mechanic's license to work on your car", "True, but there's more."],
      ["They pay those guys to work fast, not well", "True, but there's more."],
      ["It gives you a chance to look at things under your car every few months", "True, but there's more."],
      ["", ""]],
      "All of the above: no license needed at the quick lube, they work fast, and you get to look at your car's underside."),
    mc("When you pull the drain plug, what do you need to keep in mind?", 0, [
      ["", ""],
      ["No oil comes out for a couple of seconds, then it pours out fast", "It comes out right away."],
      ["The oil comes out slowly, but it might glug a little", "It comes out with a push, not slowly."],
      ["There's a bleeder valve you have to open too", "Bleeder valves are on brakes, not the oil pan."]],
      "As the plug clears the last threads, the weight of the oil shoves it out and can spray you."),
    mc("What do you need to check on the new oil filter before you put it on?", 3, [
      ["That the new seal is lubed with oil", "Right, but there's more."],
      ["That the old gasket came off with the old filter", "Right, but there's more. Two gaskets stacked will leak."],
      ["That the threads match", "Right, but there's more."],
      ["", ""]],
      "All of the above: lube the new seal, make sure the old gasket didn't stay stuck on the engine, and check the threads match."),
    mc("What do you use when the oil filter is too tight to take off by hand?", 3, [
      ["A rubber glove, a towel, or something to get better grip", "That works, but so does C."],
      ["A screwdriver pounded through the filter", "That's a messy last resort that can tear the filter and spray oil."],
      ["A strap wrench or a big pair of channel locks", "That works, but so does A."],
      ["", ""]],
      "A or C should work: better grip with a glove or towel, or a strap wrench or channel locks."),
    mc("How tight should you put on the oil filter?", 3, [
      ["As tight as you can with your bare hand", "Too tight. It'll be a fight next time."],
      ["As tight as you can with a strap wrench", "Way too tight. The filter wrench is for taking it OFF."],
      ["Put it on tight, then back it off 3/4 of a turn", "Backing it off would let it leak."],
      ["", ""]],
      "Turn it on until the gasket just touches, then 1/2 to 3/4 turn more by hand. Filter boxes usually say about 3/4 turn."),
    mc("How tight do you put the drain bolt back in?", 2, [
      ["As tight as you can with a wrench", "That can strip the oil pan threads."],
      ["Until it bottoms out, then back it off a little", "Backing it off lets it leak or fall out."],
      ["", ""],
      ["Finger tight", "Finger tight can vibrate loose and dump all your oil."]],
      "For your class: your teacher says good and snug, about half a grunt. On a real car: the service manual gives a torque number, and too tight strips the oil pan threads."),
    mc("How do you keep the oil from gushing down your arm when you take the drain bolt out?", 0, [
      ["", ""],
      ["Zip it out fast with an impact wrench", "You'd lose the plug in the oil, and oil still sprays."],
      ["Have your lab partner take it out with you", "Two sets of hands doesn't stop the oil."],
      ["Take the oil filter off first, then the plug", "The plug still sprays. Order isn't the fix."]],
      "Push the plug in while you turn it until it's all the way loose, then pull it away quickly with a J-swipe."),
    mc("What's the best temperature for the oil during an oil change?", 1, [
      ["Overnight cold", "Cold oil is thick and drains slowly."],
      ["", ""],
      ["Full operating temperature", "Hot oil can burn you."],
      ["Get it up to operating temperature, then let it sit 10 minutes", "Still hot enough to burn you."]],
      "Start with a cold engine and let it run a few minutes so the oil is barely warm. Warm oil drains better; hot oil burns."),
    all("We're talking about 5W-30 oil. Which statements are true? Mark ALL that apply.", [
      ["The oil is thicker at 32° than it is at 150°", 1, "All oil gets thinner as it heats up."],
      ["The oil is thinner at 32° than it is at 150°", 0, "Backward. Cold oil is thicker."],
      ["The hotter the oil gets, the thicker it gets", 0, "The 30 doesn't mean it thickens. It means it thins less."],
      ["The hotter the oil gets, the thinner it gets", 1, "All oil thins as it heats. Multi-grade oil just thins less."]],
      "All oil thins when it gets hot. A multi-grade like 5W-30 just thins less, so it flows like a 5 when cold and protects like a 30 when hot."),
    mc("Who are the SAE?", 1, [
      ["Standard American Engineering", "Close, but no."],
      ["", ""],
      ["Standards for Automobile Engines", "Close, but no."],
      ["Super Awesome Engines", "Ha. No."]],
      "The Society of Automotive Engineers. Their number on the bottle is the oil's viscosity (thickness)."),
    mc("How about the API? Who are they?", 1, [
      ["Association of Petroleum Investors", "Close, but no."],
      ["", ""],
      ["Assembly of Petroleum Investors", "Close, but no."],
      ["Automotive Petroleum Institute", "Close, but it's American."]],
      "The American Petroleum Institute. They give the service rating on the bottle."),
    mc("Where can you find the SAE and API info on an oil bottle?", 2, [
      ["Under the cap", "Nothing important under the cap."],
      ["On the bottom of the bottle", "Not on the bottom."],
      ["", ""],
      ["In the fine print", "It's in the big round symbol, not the fine print."]],
      "On the “donut”: the API service rating around the top and the SAE grade in the middle."),
    mc("Where does it tell you what kind of oil your car needs?", 0, [
      ["", ""],
      ["It's stamped into the side of the engine", "Not on the side of the engine (though it's often on the fill cap)."],
      ["Any kind of multi-grade oil will work", "No. The engine was built for a certain grade."],
      ["511, the automotive hotline", "Ha. In many states 511 is a road and traffic info line, not an oil expert."]],
      "The owner's manual. It's often printed on the oil fill cap too."),
    mc("Which is NOT a job of motor oil?", 2, [
      ["Cleans", "Oil does clean. It carries dirt to the filter."],
      ["Keeps moving parts from touching", "Oil does this: the oil film keeps metal off metal."],
      ["", ""],
      ["Cools", "Oil does carry heat away."],
      ["Prevents rust and corrosion inside", "Oil does this too."]],
      "Oil does NOT raise combustion temperatures. It cleans, separates parts, cools, prevents corrosion, and helps seal."),
    mc("What should you do with used motor oil?", 1, [
      ["Dump it in your yard; it makes great fertilizer", "Ha. It poisons the ground and the water."],
      ["", ""],
      ["Strain it through a strainer and reuse it", "Straining doesn't fix worn-out additives."],
      ["Use it as bio fuel in a diesel", "Used motor oil is not diesel fuel and can wreck the engine. Recycle it."]],
      "Recycle it at an auto parts store, a shop, or a gas station."),
    mc("In your LTHS lab, what do you do with the old oil filter during an oil change?", 2, [
      ["Take it off and throw it in the garbage", "It's full of oil. It needs to drain first."],
      ["Put it in the drain pan", "Close, but the lab routine has you clear out the old ones first."],
      ["", ""],
      ["Recycle the oil filter's metal", "Not the lab routine your teacher uses. (It is still a good idea: the EPA says drained used oil filters can be recycled for their steel.)"]],
      "For your class: the lab routine is to take any old, drained filters out of the drain pan, throw them away, and set yours in the pan to drain. On a real car: the EPA says drained used oil filters can be recycled for their steel, and that is how real shops do it."),
    mc("Why is all this oil change stuff a big deal anyway?", 3, [
      ["They're easy to do and save you money in the long run", "True, but there's more."],
      ["It gives you a chance to check out the rest of the car on a regular basis", "True, but there's more."],
      ["It's the single most important thing you can do for your car", "True, but there's more."],
      ["", ""]],
      "All of the above. Your teacher calls it the single most important maintenance job."),
    mc("Which is NOT a part of the lubrication system?", 2, [
      ["The oil pan", "The oil pan holds the oil at the bottom of the engine."],
      ["The oil pump", "The pump pushes oil through the engine."],
      ["", ""],
      ["The distribution system", "That's all the oil passages."],
      ["The dipstick", "The dipstick is how you check the level."]],
      "The oil funnel is a tool you use, not a part of the engine."),
    mc("All the passageways that send the oil under pressure to the moving parts, and then let it drain back to the bottom of the engine, describe what?", 3, [
      ["The oil pan", "The pan holds the oil at the bottom."],
      ["The oil pump", "The pump pushes the oil, but it isn't the passages."],
      ["The oil funnel", "The funnel is a tool, not part of the engine."],
      ["", ""],
      ["The dipstick", "The dipstick only checks the level."]],
      "The distribution system: the oil passages (galleries) that carry oil to the parts and back."),
    mc("On a dipstick, how much oil is between full and low (from one mark to the other)?", 1, [
      ["2 quarts", "Too much. It's about 1."],
      ["", ""],
      ["1/2 quart", "That's half the distance."],
      ["It depends on the car; check the owner's manual", "True for a few cars, but the class answer is 1 quart."]],
      "For your class: your teacher says ADD to FULL is 1 quart. On a real car: that's right on most cars, but a few engines differ, so the owner's manual has the final word."),
    tf("A viscosity of 20 will flow faster than a 40 at the same temperature.", true,
      "Lower number = thinner, so a 20 flows faster than a 40."),
    tf("The W in 5W-30 stands for weather.", false,
      "W is for winter: the 5 is how the oil flows when it's cold.",
      "W stands for winter, not weather."),
    tf("10W-30 is considered a multi-grade oil.", true,
      "Two numbers = multi-grade. It acts like a 10 when cold and a 30 when hot."),
    tf("Thicker oils protect better at high temps, help seal old engines, and give better oil pressure in worn-out engines.", true,
      "All three are right. That's why some older, worn engines get a heavier oil."),
    tf("Thinner oils give you harder starts, worse protection on a cold start-up, but worse fuel mileage.", false,
      "Thin oil gives easier starts, better cold-start protection, and better fuel mileage.",
      "Every part is backward: thin oil gives EASIER starts, BETTER cold-start protection, and BETTER mileage."),
    tf("An anti-foaming agent is one example of an oil additive.", true,
      "Right. Additives also include detergents, rust fighters, and more."),
    tf("Oil starts in the oil pan, where it gets filtered by the oil filter, then it goes to the oil pump, through the oil pickup, and into the distribution system, and finally drains back to the pan to do it all again.", false,
      "The real order: pan, pickup, pump, filter, passages (the distribution system), and back to the pan.",
      "The order is scrambled. It's pan, then pickup, then pump, then filter."),
    tf("The bigger the second number (like the 30 in 10W-30), the thinner the oil is when it's hot.", false,
      "Higher number = thicker. A 30 is thicker when hot than a 20.",
      "A bigger number means THICKER, not thinner.")
  ];

  /* ================= Unit 5: Roadside Safety (21) ================= */
  var LIGHTCH = ["Gas Level Indicator", "Oil Pressure Light", "Coolant Temperature Light", "Charging System Light", "Check Engine Light"];
  var LIGHTWHY = ["The low fuel light is an amber gas pump.", "The oil pressure light is a red oil can with a drip.", "The coolant temperature light is a red thermometer in wavy water.", "The charging system light is a red battery with + and −.", "The check engine light is an amber engine outline."];
  var LIGHTPIC = ['dash-fuel', 'dash-oil', 'dash-temp', 'dash-battery', 'dash-checkengine'];
  var LIGHTSAY = [
    "Gas pump: the tank is almost empty. Fill up soon.",
    "Oil can with a drip: low oil pressure. Pull over safely and shut the engine off.",
    "Thermometer in water: the engine is overheating. Pull over safely and let it cool. Never open a hot radiator cap.",
    "Battery shape: the battery isn't being charged, often the alternator or its belt.",
    "Engine outline: the car's computer found an engine or emissions problem. Get it checked soon (flashing = stop driving soon)."];
  function lightQ(k) { return mc("What does this light represent?", k, LIGHTCH.map(function (c, j) { return j === k ? [c, ""] : [c, "Not this one. " + LIGHTWHY[j]]; }), LIGHTSAY[k], { pic: LIGHTPIC[k], topic: 'name:dash:' + ['fuel', 'oil', 'temp', 'battery', 'checkengine'][k] }); }
  F.road = [
    mc("A safety stand is also called a ___", 1, [
      ["Jack", "A jack lifts the car. The stand holds it."],
      ["", ""],
      ["Bottle jack", "A bottle jack is a kind of jack: it lifts."],
      ["Safety stool", "Ha. Not a stool."]],
      "A safety stand is a jack stand: it holds the car up after the jack lifts it."),
    mc("Parts of a car that commonly get damaged during hoisting include ___", 3, [
      ["Rocker panels", "True, but there's more."],
      ["Exhaust systems", "True, but there's more."],
      ["Tires or body panels", "True, but there's more."],
      ["", ""]],
      "All of the above. Lifting at the wrong spot damages the rocker panels, the exhaust, and tires or body panels."),
    mc("According to your teacher, the three most common roadside problems are?", 0, [
      ["", ""],
      ["Overheated engine, bad accessory belt, electrical issues", "Two of these aren't on the class list."],
      ["Out of gas, bad accessory belt, tire blowout", "The belt isn't on the class list."],
      ["Dirty wiper blades, overheated engine, tire blowout", "Dirty wipers won't strand you."]],
      "For your class: your teacher says a tire blowout, an overheated engine, and running out of gas. On a real car: AAA says its most common roadside calls are dead batteries, flat tires, and lockouts."),
    mc("The oil pressure light comes on while you're driving. What should you do?", 1, [
      ["Bring it to a shop when it's convenient", "Too late by then. The engine can be ruined in minutes."],
      ["", ""],
      ["Wait a minute to see if the light goes off, then pull over", "Every minute without oil pressure hurts the engine."],
      ["Nothing to worry about; it's emissions only", "That's not this light. Red oil can = stop."]],
      "Pull over as soon as it's safe and shut the engine off. Low oil pressure can wreck an engine in minutes."),
    mc("According to your LTHS lab practice, what's the right way to jump-start a car?", 2, [
      ["Red on the Good car to red on the Dead car, then black from a chassis ground on the Good car to the black battery terminal on the Dead car", "The last clamp would land on the dead battery's post, which can spark right next to the battery's hydrogen gas."],
      ["Red Dead to red Good, then black Dead battery terminal to black Good battery terminal", "Battery post to battery post puts the last spark right at a battery."],
      ["", ""],
      ["Black first on the Dead battery, then red on both, in any order", "Order matters. Red goes first, and the last black clamp goes on bare metal of the dead car."]],
      "Red on the dead battery's +, red on the good battery's +, black on the good battery's −, and last, black on bare metal (a chassis ground at least 18 inches from the battery) of the dead car. The last clamp sparks, so it goes away from the battery's hydrogen gas. Owner's manuals say the same thing. If your class key ever shows a different order, the safe rule still holds: the last clamp never goes on the dead battery's post."),
    mc("On the side of the road in the real world, what can you use as a backup jack stand?", 3, [
      ["A block of wood", "Right, but so is B."],
      ["A tire (like your spare)", "Right, but so is A."],
      ["Another scissor jack from somebody's trunk", "A second jack can slip just like the first one."],
      ["", ""]],
      "A or B: a solid block of wood or the spare tire slid under the frame can catch the car if the jack slips. They are backups only: never put any part of your body under a car held up by a jack."),
    mc("You smell spoiled pancakes and syrup coming from outside the car. What's the cause?", 1, [
      ["Burning transmission fluid", "That has a sharp, burnt smell."],
      ["", ""],
      ["Burning oil", "Burning oil smells burnt and makes blue smoke."],
      ["It depends on if white or black smoke is visible", "The sweet smell already tells you."]],
      "Burning coolant. Antifreeze smells sweet, like syrup."),
    mc("Your car won't start because the lead battery terminals are loose. Your teacher says the most useful items to have in your emergency kit are?", 0, [
      ["", ""],
      ["A small bolt and a 3/8 ratchet", "That can work too, but your teacher's roadside trick is the wood screw and screwdriver."],
      ["A complete tool set", "Nice to have, but too much to carry for this one problem."],
      ["None of the above", "One of these is your teacher's roadside trick."]],
      "For your class: your teacher's roadside trick is a wood screw and a screwdriver to snug up a soft lead clamp so you can get home. Later, clean the post and the clamp, and tighten the clamp with its own bolt or put on a new clamp."),
    mc("Changing a brake light bulb often requires you to?", 1, [
      ["Replace the bulbs in a certain order", "Bulbs don't have an order."],
      ["", ""],
      ["Disconnect the negative battery terminal first", "Not needed for a bulb."],
      ["Cut the wire first", "Never. Bulbs plug in."]],
      "For your class: your teacher says rotate the bulb housing about a half turn. On a real car: owner's manuals show most bulb sockets unlocking with about a quarter turn."),
    tf("Black smoke from the tailpipe means the car is running rich.", true,
      "Black smoke = too much fuel (running rich)."),
    tf("Blue smoke from the tailpipe means the car is burning coolant.", false,
      "Blue (blue-gray) smoke means burning oil. Thick white, sweet-smelling smoke is coolant.",
      "Blue smoke means burning OIL, not coolant."),
    tf("White smoke from the tailpipe means the car is burning oil.", false,
      "Thick white, sweet-smelling smoke means burning coolant (often a head gasket). Blue smoke is oil.",
      "Thick white smoke means burning COOLANT, not oil."),
    tf("Battery failure is often caused by poor connections, corrosion, improper maintenance, and age.", true,
      "All four are common reasons batteries fail."),
    tf("During one type of no-start, the engine cranks but you can hear a clicking noise.", false,
      "Clicking with the engine NOT turning is a no-crank (dead battery, loose cables, or the starter). If the engine cranks, you hear it turning over, not just clicking. Your class splits no-starts into no-crank and crank-no-start, and clicking goes with no-crank.",
      "With clicking, the engine does NOT crank. That's a no-crank."),
    tf("If this light comes on, you should pull the vehicle over immediately!", true,
      "That's the red oil pressure light. Pull over as soon as it's safe and shut the engine off.", "", { pic: 'dash-oil' }),
    tf("If this light comes on, it's more than likely caused by a faulty alternator.", true,
      "That's the charging system (battery) light. Most often the alternator or its belt. Loose or corroded battery cables can cause it too.", "", { pic: 'dash-battery' }),
    lightQ(0), lightQ(1), lightQ(2), lightQ(3), lightQ(4)
  ];

  /* ================= Unit 6: Brakes (26) ================= */
  F.brakes = [
    mc("How do traditional car brakes work?", 1, [
      ["They reverse the engine's rotation", "That would wreck the engine."],
      ["", ""],
      ["Regenerative braking", "That's what hybrids and EVs add, not traditional brakes."],
      ["A strong magnetic field", "Some trains use magnets. Car brakes use friction."]],
      "They create friction and turn the car's kinetic energy (motion) into heat energy."),
    mc("Early brakes used rods and levers. What caused problems?", 3, [
      ["It was hard to make the parts change direction", "True, but there's more."],
      ["Parts would rust and not move", "True, but there's more."],
      ["Parts would bend, flex, and stretch", "True, but there's more."],
      ["", ""]],
      "All of the above: hard to change direction, rust, and bending and stretching."),
    mc("What do modern cars use to apply the brakes?", 1, [
      ["Engine vacuum", "Vacuum helps you push (the booster), but fluid does the work."],
      ["", ""],
      ["Electric motors", "Not on most cars' main brakes."],
      ["Pneumatics (air)", "Air brakes are for big trucks."]],
      "Hydraulics: brake fluid carries the push from the pedal to each wheel."),
    mc("What do modern semi trucks use to apply the brakes?", 2, [
      ["Hydraulics", "That's cars."],
      ["Electric motors", "Semis don't use electric motors to apply their brakes."],
      ["", ""],
      ["Engine vacuum", "Vacuum can't give the huge force a loaded semi needs. They use compressed air."]],
      "Pneumatics: semis use air brakes."),
    mc("What does the master cylinder do?", 1, [
      ["Pulls the pads back", "A square-cut seal in the caliper does that."],
      ["", ""],
      ["Squeezes the fluid to store energy", "Fluid isn't stored under pressure."],
      ["Controls the brakes to keep them from overheating", "Nothing does that. Too much braking still overheats them."]],
      "It turns the movement of your foot into hydraulic pressure."),
    mc("Where is the brake fluid reservoir on most cars?", 3, [
      ["Next to the radiator", "That's the coolant overflow tank."],
      ["In front of the passenger", "That's the glove box."],
      ["It varies between makes and models", "The spot changes a little, but on most cars it sits right on the master cylinder."],
      ["", ""]],
      "On top of the master cylinder, usually near the firewall on the driver's side."),
    mc("How should you check the level in the brake fluid reservoir?", 3, [
      ["Open the top and take a quick look", "Opening it lets in moist air. Brake fluid soaks up water."],
      ["Use the dipstick", "There's no dipstick on a brake reservoir."],
      ["Read the gauge on the dash", "There's no brake fluid gauge."],
      ["", ""]],
      "Look through the clear plastic at the MIN and MAX lines, without opening it."),
    mc("What type of brakes use shoes?", 3, [
      ["Disc", "Disc brakes use pads."],
      ["Regenerative", "Regenerative braking uses the motor, not shoes."],
      ["Fred Flintstone", "Ha. He used his feet. Car shoes are in drum brakes."],
      ["", ""]],
      "Drum brakes use shoes that push out against the inside of the drum."),
    mc("How much of the braking is usually done by the rear wheels when the car is moving forward?", 3, [
      ["100%", "The front does most of the work."],
      ["40%", "Too much for the rear."],
      ["50%", "The weight shifts forward when you brake, so it isn't even."],
      ["", ""]],
      "About 20%. Weight shifts to the front when you brake, so the front does about 80%."),
    mc("What controls how much braking goes to the front and the rear?", 1, [
      ["Pressure relief valve", "That's not the part that splits braking between the front and the rear."],
      ["", ""],
      ["Combination valve", "It can hold a proportioning valve inside, but the job is the proportioning valve's."],
      ["High pressure valve", "That's not the part that splits braking between the front and the rear."]],
      "The proportioning valve."),
    mc("When you inspect brake shoes, how much friction material is OK?", 0, [
      ["", ""],
      ["As long as it covers the metal backing plate", "Way too thin."],
      ["More than 1/8 inch", "1/8 inch is the class minimum for disc PADS. For shoes, the class minimum is 1/16 inch."],
      ["As long as the rivets touch the drum", "Rivets touching the drum means the shoes are worn out and wrecking the drum."]],
      "For your class: your teacher says more than 1/16 inch on shoes. On a real car: shops follow the maker's limit in the service manual."),
    mc("What type of fluid should be used in most brake systems?", 2, [
      ["Power steering fluid", "Wrong fluid. It ruins the brake seals."],
      ["Water-resistant brake fluid", "No brake fluid is sold by that name. (DOT 5 silicone doesn't soak up water, but most cars don't use it.)"],
      ["", ""],
      ["DOT 5 brake fluid", "DOT 5 is silicone, used in only a few special cars."]],
      "For your class: DOT 3. On a real car: many newer cars call for DOT 4, so check the reservoir cap or the owner's manual."),
    mc("How do the hard steel brake lines move with the suspension and steering?", 3, [
      ["They don't move", "The lines don't, but the wheels do. Something has to bend."],
      ["They are made to flex", "Steel lines would crack."],
      ["They are on swivel mounts", "No swivels."],
      ["", ""]],
      "The steel lines hook to flexible rubber brake hoses near each wheel. The hoses bend; the lines stay put."),
    mc("Why aren't drum brakes used on all four wheels anymore?", 1, [
      ["Too expensive", "Drums are actually cheap."],
      ["", ""],
      ["They don't work with bigger rims", "That's not the reason."],
      ["Too heavy", "That's not the reason."]],
      "They don't shed heat very well, so they fade when they get hot."),
    mc("Disc brakes have a disc called a?", 2, [
      ["Caliper", "The caliper squeezes the pads."],
      ["Disc", "Ha. It's a disc, but its name is the rotor."],
      ["", ""],
      ["Drum", "Drums are a different brake."]],
      "A rotor."),
    mc("What is the friction material called on disc brakes?", 0, [
      ["", ""],
      ["Calipers", "The caliper holds the pads."],
      ["Liners", "Not the name. Disc brake friction material is called pads."],
      ["Shoes", "Shoes are drum brakes."]],
      "Pads."),
    mc("How thin can the brake pads get before they need to be replaced?", 1, [
      ["1/4 inch", "Still plenty left."],
      ["", ""],
      ["1/2 inch", "New pads are about that thick."],
      ["1 inch", "No pad is that thick."]],
      "For your class: 1/8 inch, which is about 3 mm. On a real car: the maker's service manual gives the exact limit."),
    mc("What might cause a pulsation when you brake?", 0, [
      ["", ""],
      ["Thin pads", "Thin pads squeal or grind."],
      ["Stuck calipers", "A stuck caliper pulls to one side."],
      ["Low fluid", "Low fluid makes a soft pedal."]],
      "Warped rotors make the pedal pulse."),
    mc("What can cause a low fluid level in the reservoir?", 1, [
      ["Heat", "Heat doesn't lower the level in a closed system."],
      ["", ""],
      ["All the above", "Only one of these really lowers the level."],
      ["Evaporation", "The system is sealed. It doesn't evaporate away."],
      ["Water contamination", "Water in the fluid is bad, but it doesn't make the level drop."]],
      "As the pads wear, the caliper pistons sit farther out and hold more fluid, so the level slowly drops. A fast drop means a leak. Heat, evaporation, and water don't lower the level in a sealed system."),
    mc("What stops the fastest?", 2, [
      ["A tire braking hard enough to lose grip with the road", "Once it skids, you have less grip."],
      ["Very light braking", "Too gentle to stop fast."],
      ["", ""],
      ["A tire braking just past the point of absorbing more heat", "Not a real thing."]],
      "A tire braking just before it breaks friction with the road. Peak grip is right before a skid."),
    mc("What does an ABS system do when it's working?", 1, [
      ["The tires squeal", "ABS keeps them from locking up and squealing."],
      ["", ""],
      ["The ABS light comes on", "The light is for an ABS problem, not normal use."],
      ["There's no way to know", "You can feel it."]],
      "The pedal vibrates (pulses) fast. Keep your foot down."),
    mc("What can cause the brakes to squeal?", 3, [
      ["Pads worn until the wear indicator touches the rotor", "True, but there's more."],
      ["Brake dust build-up", "True, but there's more."],
      ["Contaminated linings (oil or grease on them)", "True, but there's more."],
      ["", ""]],
      "All of the above: the squealer tab, brake dust, and contaminated linings can all squeal."),
    mc("What are the two types of calipers?", 0, [
      ["", ""],
      ["Single or double piston", "Piston count doesn't decide it."],
      ["Round or square piston", "Pistons are round."],
      ["Digital or mechanical", "Calipers aren't sorted that way. The two types are fixed and sliding."]],
      "Fixed or sliding (floating)."),
    mc("Your buddy says you CAN mix DOT 4 with DOT 5 but can NOT mix DOT 3 and DOT 4. His cousin says you can only mix DOT 5 with DOT 3. Who's right?", 1, [
      ["Both", "They can't both be right. They're both wrong."],
      ["", ""],
      ["Your buddy", "DOT 4 and DOT 5 should never mix, and DOT 3 and 4 do mix."],
      ["His cousin", "DOT 5 is silicone. It mixes with neither."]],
      "Neither. DOT 3 and DOT 4 mix; DOT 5 (silicone) mixes with neither."),
    mc("You just bought a brand new car with front discs, rear drums, and ABS. It's raining, you take a corner too fast, and you start to lose control. What should you do?", 3, [
      ["Pump the pedal", "Pumping fights the ABS."],
      ["Pull the hand brake and push the pedal", "The hand brake can lock the rear wheels and spin you."],
      ["Pump your brakes fast", "That's for cars WITHOUT ABS."],
      ["", ""]],
      "Let the ABS help: a steady, firm foot on the pedal, and steer where you want to go."),
    mc("Your mechanic asks on the telephone if your car has fixed or sliding calipers. How do you know?", 4, [
      ["Pistons on both sides, so it's sliding", "Pistons on both sides = fixed."],
      ["2 pistons, so it's fixed", "Some sliding calipers have 2 pistons, both on the inside."],
      ["One piston on the outside, so it's fixed", "Not how they're built."],
      ["One piston on the inside, so it's fixed", "One piston on the inside = sliding."],
      ["", ""]],
      "Pistons on both sides means it's fixed. A sliding caliper has its piston(s) on the inside only.")
  ];

  /* ================= Unit 7: Tires (25) ================= */
  var SZ = "Tire size: P305/30R24 W88. ";
  F.tires = [
    mc("Why are tires on a car?", 2, [
      ["To give more friction (grip) with the road", "True, but so is B."],
      ["To cushion the bumps", "True, but so is A."],
      ["", ""],
      ["To make cool smoke when you spin them", "Ha. Burnouts just wear them out."]],
      "Both of the above: tires grip the road and soak up the bumps."),
    mc("Why is there tread on a tire?", 3, [
      ["To give water a path to get out from under the tire", "True, but there's more."],
      ["To give sharp edges that grip ice", "True, but there's more."],
      ["To leave open spaces so mud and snow don't pack in", "True, but there's more."],
      ["", ""]],
      "All of the above: grooves move water, edges bite ice, and voids keep mud and snow from packing."),
    mc("What is the minimum tread depth allowed by law (in most states)?", 1, [
      ["4/32 inch", "That's when you should start shopping for tires, not the legal limit."],
      ["", ""],
      ["1/8 inch", "That's 4/32 inch."],
      ["1/64 inch", "Way too thin."],
      ["1/32 inch", "Too thin. The wear bars are at 2/32 inch."]],
      "2/32 inch (the same as 1/16 inch). That's where the wear bars sit."),
    mc("What's the single most important thing you can do to make your tires last as long as possible?", 3, [
      ["Over-inflate them", "Too much air wears the middle out."],
      ["Brake hard to get braking over with fast", "Hard braking wears tires faster."],
      ["Keep them on the same corner of the car as long as possible", "That's the opposite of rotating them."],
      ["", ""]],
      "Keep them at the manufacturer's recommended pressure (on the door sticker)."),
    mc("Your tire has a speed rating of Z. Is that good or bad?", 0, [
      ["", ""],
      ["It's the minimum speed rating required by law", "Z is one of the top ratings, not the minimum."],
      ["Speed ratings are numbers, not letters", "Speed ratings ARE letters."],
      ["It sounds fast, so I'm buying it!", "Ha. Check the chart, not the vibe."]],
      "Z means over 149 mph: one of the highest ratings (with W and Y)."),
    mc("What's the most important thing about radial and bias-ply tires?", 1, [
      ["Never rotate radials", "Radials get rotated all the time."],
      ["", ""],
      ["Always put radials on the front", "The rule is to never mix them."],
      ["Never drive on radials when they're over-inflated", "That's true of every tire, not the big rule."]],
      "Never mix bias and radial tires on the same car. They grip and steer differently."),
    mc("Your tire says LT before the size. What kind of vehicle is it for?", 2, [
      ["A passenger car", "That's P."],
      ["A “long track” car", "Ha. Not a thing."],
      ["", ""],
      ["It has nothing to do with the vehicle type", "It does. P = passenger, LT = light truck."]],
      "A light truck."),
    mc("What causes wear along both outside edges of the tire?", 3, [
      ["Bad alignment", "Alignment wears ONE edge."],
      ["Worn steering parts", "That usually wears one edge or makes uneven spots."],
      ["Bad shocks", "Bad shocks make cupping (scalloped spots)."],
      ["", ""]],
      "Under-inflation: with too little air, the edges carry the load."),
    mc(SZ + "What is the load rating?", 2, [
      ["24", "24 is the rim size."],
      ["P", "P means passenger car."],
      ["", ""],
      ["30", "30 is the aspect ratio."]],
      "88. The number by itself next to the speed letter is the load index. (The test prints W88; real tires usually print 88W.)", { grp: 'tiresize', gi: 1 }),
    mc(SZ + "What is the section width of the tire?", 1, [
      ["30", "30 is the aspect ratio (sidewall height as a percent of width)."],
      ["", ""],
      ["W", "W is the speed rating."],
      ["P", "P means passenger car."]],
      "305: the first number is the width in millimeters.", { grp: 'tiresize', gi: 2 }),
    mc(SZ + "What is the rim diameter?", 0, [
      ["", ""],
      ["305 mm", "305 is the tire's width."],
      ["30 inches", "30 is the aspect ratio."],
      ["88 cm", "88 is the load index."]],
      "24 inches: the number after the R.", { grp: 'tiresize', gi: 3 }),
    mc(SZ + "How fast is this tire rated for?", 2, [
      ["88 mph", "88 is the load index, not speed."],
      ["305 km/h", "305 is the width."],
      ["", ""],
      ["There's no way to tell from what's given", "There is: W is a speed letter."]],
      "I don't know, but I could look up W and find out. A speed chart says W is 168 mph.", { grp: 'tiresize', gi: 4 }),
    mc("How are steel rims made?", 0, [
      ["", ""],
      ["Casting", "Casting is for alloy wheels."],
      ["Forging", "Forging is for fancy alloy wheels."],
      ["Machined from a solid block (billet)", "Rare and expensive."]],
      "Stamped pieces welded together."),
    mc("A tire has a treadwear rating of 60. What does that tell you?", 2, [
      ["The tread will last 60,000 miles", "Treadwear is a comparison number, not miles."],
      ["The tread is warranted for 60 months", "It's not months either."],
      ["", ""],
      ["It's a longer-lasting tire than most", "Backward: a low number means it wears fast."]],
      "The tread will wear out very quickly compared to other tires. NHTSA says treadwear is only a comparison number, and 60 is very low."),
    mc("What do torque sticks do?", 1, [
      ["They make sure each lug nut is torqued exactly right", "Only a torque wrench does that."],
      ["", ""],
      ["They go on a torque wrench to set the torque", "They go on an impact gun."],
      ["They're tasty new treats in the vending machine", "Ha. Not a snack."]],
      "They LIMIT the torque to a set amount (pretty close to it) when you use an impact gun."),
    mc("What does a traction rating of A mean?", 2, [
      ["The tire has poor dry-weather traction", "A is one of the top grades."],
      ["The tire has average mud and snow traction", "Traction grades aren't about mud and snow."],
      ["", ""],
      ["The tire has excellent cornering traction", "NHTSA says the traction test does not include cornering."]],
      "Great traction in the wet. The traction grade is from straight-ahead braking on wet pavement (NHTSA), and A is second only to AA."),
    mc("The side of a normal tire (not a spare) reads 51 psi. What does that mean?", 1, [
      ["The tire will wear right at 51 psi", "Fill to the door sticker, not the sidewall."],
      ["", ""],
      ["The tire is under-inflated at anything below 51 psi", "51 is a MAXIMUM. The right pressure is on the door sticker."],
      ["The tire has a top speed of 51", "Speed is a letter, not psi."]],
      "The tire carries its maximum load at 51 psi, the highest cold pressure it is built for. Fill to the door sticker number."),
    mc("What does a safety bead on a rim do?", 1, [
      ["It keeps the rim from flying off the car in a crash", "Lug nuts hold the wheel on."],
      ["", ""],
      ["It soaks up hits that would crack the rim", "Not its job."],
      ["It makes the tire easier to get off the rim", "It does the opposite: it holds the bead on."]],
      "It keeps the tire's bead from falling into the drop center when you get a flat."),
    mc("What is siping?", 2, [
      ["It makes any tire perform better above 35 degrees", "Not a real thing."],
      ["Grooves cut around the tire to let rain out", "That's tread grooves, not sipes."],
      ["", ""],
      ["A trick to make the tire last longer", "Sipes are for grip, not tire life."]],
      "Thin slits cut across the face of the tread to help grip on ice."),
    mc("Your tire is worn just down the middle. What does that mean?", 0, [
      ["", ""],
      ["Misalignment", "Alignment wears one edge."],
      ["Under-inflation", "That wears both edges."],
      ["Bad shocks", "That makes cupping."]],
      "Over-inflation: too much air makes the middle bulge and wear."),
    mc("How can you measure tread depth without a depth gauge?", 3, [
      ["Stick your finger in the tread; if your fingernail shows, it's worn out", "Fingers aren't a measuring tool."],
      ["Measure it with a ruler", "A ruler is too rough to read 2/32 inch."],
      ["Roll the tire through mud and look at the tread pattern", "That shows the pattern, not the depth."],
      ["", ""]],
      "Stick a penny in upside down. If you can see all of Lincoln's head, it's worn out."),
    mc("In your LTHS lab, how do you set the tire balancer for rim width?", 3, [
      ["Measure it with a tape measure and type in the number", "A tape measure isn't the tool for this."],
      ["It measures it automatically", "Some newer machines do, but in your lab you measure the width with the calipers."],
      ["Use the little arm that pulls out and type in the number", "The pull-out arm measures distance (and often diameter), not width."],
      ["", ""]],
      "For your class: grab the black alligator-mouth calipers, measure the rim, and type in the number. Some newer balancers measure the width by themselves, but this is how your class lab does it."),
    mc("What can you do to make your tires last longer?", 3, [
      ["Don't drive like a race car driver", "True, but there's more."],
      ["Rotate the tires every other oil change", "True, but there's more."],
      ["Keep the tires at the right pressure", "True, but there's more."],
      ["", ""]],
      "All of the above. For your class: rotate about every other oil change. On a real car: many owner's manuals say every 5,000 to 7,500 miles."),
    mc("When putting the wheels back on a car in your teacher's lab, it's important to?", 3, [
      ["Use the impact gun and an impact socket at level 2, and that's it", "You still need the torque stick to bring them up right."],
      ["Use a torque stick and the impact gun at full blast", "Full blast can still over-tighten them."],
      ["Use the torque stick, then a torque bar", "Not the lab order. In your lab, the impact gun at level 2 runs them on, then the torque stick brings them up."],
      ["", ""]],
      "For your class: impact gun at level 2 to run them on, then the torque stick. On a real car: the Tire Industry Association teaches finishing every lug nut with a torque wrench, in a star pattern."),
    mc("Where can you find the manufacturer's recommended tire pressure?", 1, [
      ["On the tire", "The tire shows the MAXIMUM, not the right pressure."],
      ["", ""],
      ["On the emissions sticker under the hood", "That's about engine and emissions."],
      ["You have to call your dealer for your temperature and altitude", "No call needed."]],
      "On the door sticker on the B pillar (door jamb), or in the owner's manual.")
  ];

  /* ================= Unit 8: Buying a Used Car (12) ================= */
  F.usedcar = [
    mc("What does MSRP stand for?", 0, [
      ["", ""],
      ["Most Sales Reach the Price", "Not a thing."],
      ["Minimum Sale and Resale Price", "Close-sounding, but no."],
      ["Mighty Sweet Ride, Pretty cheap", "Ha. No."]],
      "Manufacturer's Suggested Retail Price: the sticker price."),
    mc("The invoice price is?", 2, [
      ["The sticker price on the window", "That's MSRP."],
      ["What people in your area are really paying", "That's the fair purchase price."],
      ["", ""],
      ["The price after you add tax and fees", "That's the out-the-door price."]],
      "About what the dealer paid the maker for the car."),
    mc("What is the fair purchase price?", 1, [
      ["Whatever the dealer says it is", "The dealer wants the most money."],
      ["", ""],
      ["The price at the county fair", "Ha. No."],
      ["The same thing as MSRP", "MSRP is usually higher."]],
      "What people in your area are actually paying, from sites like Kelley Blue Book or Edmunds. Aim for this."),
    mc("Usually, how do the prices line up from lowest to highest?", 3, [
      ["MSRP, fair price, invoice", "Backward."],
      ["Fair price, invoice, MSRP", "The dealer usually paid less than the fair price."],
      ["They're all the same", "They're not."],
      ["", ""]],
      "Invoice is lowest, then the fair purchase price, then MSRP."),
    mc("A salvage title means?", 2, [
      ["The car has only had one owner", "That's a one-owner car."],
      ["The car came from a junkyard and can never drive", "A salvage car can be rebuilt. Salvage is about insurance."],
      ["", ""],
      ["The car got a great deal at the dealer", "Not about the price."]],
      "An insurance company declared it a total loss (wreck, flood, or fire)."),
    mc("A rebuilt title means?", 0, [
      ["", ""],
      ["The engine was rebuilt last year", "It's about the title, not the engine."],
      ["Brand new car, rebuilt paperwork", "A new car never has a rebuilt title. It means the car was once salvage."],
      ["It's the best kind of title you can get", "A clean title is best. Rebuilt is harder to insure and resell."]],
      "A salvage car that was repaired and passed inspection to drive again. Cheaper, but harder to insure, resell, or trust."),
    mc("You find a car online priced way below every other one. The seller won't let your mechanic look at it, and the title isn't in his name. What do you do?", 3, [
      ["Buy it fast before somebody else does", "That's what a scammer is hoping for."],
      ["Pay cash so it's easier", "Cash makes it harder to get your money back."],
      ["Trust him; he seems nice", "Nice doesn't fix a missing title."],
      ["", ""]],
      "Walk away. A too-good price, no inspection, and a title not in the seller's name are all red flags."),
    mc("Before you buy, you should run the VIN through a?", 1, [
      ["Car wash", "Ha. No."],
      ["", ""],
      ["Tire balancer", "That's for wheels."],
      ["Car horoscope", "Ha. Not a thing."]],
      "A vehicle history report: accidents, owners, title, and mileage."),
    mc("What's the difference between buying from a dealer and a private seller?", 0, [
      ["", ""],
      ["A private seller always gives you a warranty", "Private sales are usually “as is,” no warranty."],
      ["There's no difference", "There are real differences in price and protection."],
      ["Dealers are always cheaper", "Dealers usually cost more."]],
      "A dealer has more paperwork and protection, sometimes a warranty or certified pre-owned, and usually costs more. A private seller is often cheaper and knows the car's history, but it's “as is.”"),
    tf("Supply and demand: when there are more buyers than cars for sale, prices go down.", false,
      "More buyers than cars = higher prices. Lots of cars and few buyers = lower prices.",
      "More buyers than cars pushes prices UP, not down."),
    tf("Taxes and fees like sales tax, title, and registration get added on top of the price of the car.", true,
      "Right. Plan for them in your budget."),
    all("Which are signs of a flood car? Mark ALL that apply.", [
      ["A musty smell", 1, "Water soaked in somewhere."],
      ["Mud or water lines under the carpet", 1, "Classic flood sign."],
      ["Rust in odd places", 1, "Like under the dash or seat rails."],
      ["A full tank of gas", 0, "That has nothing to do with water damage."]],
      "Flood signs: a musty smell, mud or water lines under the carpet, and rust in odd places.")
  ];

  /* ================= Unit 9: Detailing (12) ================= */
  F.detail = [
    mc("What's the right order to detail the paint?", 1, [
      ["Wax, wash, clay, polish", "Wax goes last, to protect the finished paint."],
      ["", ""],
      ["Polish, wash, wax, clay", "You wash first."],
      ["Just wax it; that's all you need", "Wax on dirty paint grinds the dirt in."]],
      "Wash, clay, polish (buff), then wax. Clean it, remove what's stuck, fix the paint, then protect it."),
    mc("What is the two-bucket method?", 2, [
      ["One bucket for the car and one for the wheels", "Close, but not the method."],
      ["Two buckets of soap so you never run out", "One is plain rinse water."],
      ["", ""],
      ["One bucket to sit on and one for soap", "Ha. No."]],
      "One bucket of soapy water and one of plain rinse water for the mitt, so dirt doesn't go back on the paint."),
    mc("Why not wash a car with dish soap?", 0, [
      ["", ""],
      ["It makes too many bubbles", "Bubbles aren't the problem."],
      ["It smells like lemons", "Ha. Not the problem."],
      ["It's too gentle", "It's actually too harsh on wax."]],
      "Dish soap strips the wax off. Use car soap."),
    mc("What does a clay bar take off the paint?", 3, [
      ["Swirl marks and scratches", "That's polish or compound."],
      ["Old wax only", "Not the main job."],
      ["Loose dust", "Washing takes that off."],
      ["", ""]],
      "Bonded contaminants that washing leaves behind: tree sap, rail dust, and overspray."),
    mc("You drop the clay bar on the ground. Now what?", 2, [
      ["Rinse it and keep going", "Grit gets stuck inside it."],
      ["Fold it over once and keep going", "The grit is still in there."],
      ["", ""],
      ["Use it on the wheels only", "It will still scratch."]],
      "Throw it away. It picks up grit that scratches the paint."),
    mc("What's the difference between polish and wax?", 1, [
      ["They're the same thing", "They do opposite jobs."],
      ["", ""],
      ["Wax removes scratches, polish protects", "Backward."],
      ["Polish is for the inside of the car", "Both go on paint."]],
      "Polish corrects (it removes a tiny bit of clear coat to take out swirls and scratches); wax protects."),
    mc("Which buffer is safer for a beginner?", 0, [
      ["", ""],
      ["A rotary buffer", "A rotary cuts fast but can burn the paint."],
      ["A drill with a sponge taped on", "Ha. That would swirl or burn the paint."],
      ["A sander", "A sander would wreck the paint."]],
      "A dual-action (DA) polisher is safer for beginners."),
    mc("Restoring a cloudy headlight, how do you go through the sandpaper?", 2, [
      ["Fine to coarse, like 3000, 1500, 800", "Backward."],
      ["Just use the roughest one", "That leaves deep scratches."],
      ["", ""],
      ["Any order; it doesn't matter", "Order matters."]],
      "Wet-sand from coarse to fine (like 800, then 1500, then 3000). Higher number = finer."),
    mc("What's the last step of a headlight restoration?", 3, [
      ["Wash it with dish soap", "That doesn't protect it."],
      ["Sand it one more time", "Sanding last would leave it cloudy."],
      ["Nothing; you're done after polishing", "It will yellow again fast."],
      ["", ""]],
      "A UV sealant or clear coat, or it will yellow again quickly."),
    tf("When you detail the interior, work from the bottom to the top: carpet first, then the dash and the headliner.", false,
      "Work top to bottom (headliner and dash before seats and carpet), so dirt falls onto what you haven't cleaned yet.",
      "Work TOP to BOTTOM, not bottom to top."),
    tf("For the engine bay, the engine should be cool, electrical parts get covered, and you rinse with low pressure, not a pressure washer.", true,
      "All three are right."),
    all("Taking care of microfiber towels: mark ALL that apply.", [
      ["Wash them separately", 1, "Keeps lint and grit out of them."],
      ["No fabric softener", 1, "It clogs the fibers."],
      ["Keep a towel that hit the ground off the paint until it's washed", 1, "It picked up grit that scratches."],
      ["Use extra fabric softener so they're fluffy", 0, "Fabric softener clogs the fibers."]],
      "Wash them separately, skip the fabric softener, and keep any towel that hit the ground off the paint.")
  ];

  /* the right choice's text: written as ["", ""] above, filled in here from a short list so each row reads like his test */
  var RIGHT = {
    safety: ["OSHA", "Protecting the environment: how shops store and get rid of oil, coolant, batteries, and other waste", "The MSDS (SDS) for that chemical", "Safety glasses", "Z87 is stamped on the frame", "A face shield over your safety glasses", "Nitrile", "Both of the above", "90 decibels", "Ordinary stuff that leaves ash, like wood, paper, and cloth", "Class B", "Class C", "Pull the pin, Aim at the base, Squeeze, Sweep", "In a closed metal can", "An exhaust hose on the tailpipe", "Get him to the eye wash station and flush for at least 15 minutes, eyelids open, while someone tells the teacher", "30 psi", "The car's lift points (often the pinch welds)", "Lower it onto the locks", "The hood's own prop rod or strut", "Start them by hand, snug them in a star pattern, then use a torque wrench", "All of the above"],
    tools: ["Torque wrench", "Taking off a tight oil filter", "Jack stand", "A U-shaped opening that slides onto a nut from the side", "Open-end on one side, box-end on the other, same size", "Brake line fittings, without rounding them off", "Pull it toward you", "6-point", "Breaking really tight bolts loose", "Impact sockets: black, thick walls", "A universal joint (swivel)", "SAE is fractions of an inch; metric is millimeters", "A six-point star", "Locking pliers (Vise-Grips)", "It's filled with shot so it doesn't bounce", "Volts, ohms, and amps"],
    vin: ["United States", "Rims", "The vehicle's gross weight", "The first three", "It has the engine size", "The B pillar", "Tire pressure and production date", "NHTSA", "It's a 2007 model year vehicle", "Emissions sticker", "Engine coolant", "1/2 quart", "Where you check the oil level", "Emissions sticker", "Door sticker"],
    oil: ["The oil gets dirty and the additives break down", "3,000 to 5,000 miles on a modern, fuel-injected engine", "All of the above", "When it clears the last threads, it'll want to push out and spray you with oil", "All of the above", "A or C should work", "Until it just touches, then 1/2 to 3/4 turn more", "Good and snug, about half a grunt", "Push the bolt in until it's all the way loose, then J-swipe", "Start with a cold engine and let it run a few minutes (barely warm)", "Society of Automotive Engineers", "American Petroleum Institute", "On the “donut”", "In the owner's manual", "Increases combustion temps", "Recycle it at your nearest auto shop or gas station", "Take any old, drained filters out of the drain pan, throw them away, and set yours in the pan", "All of the above", "The oil funnel", "The distribution system", "1 quart"],
    road: ["Jack stand", "All of the above", "Tire blowout, overheated engine, out of gas", "Immediately pull over (as soon as it's safe) and shut off the car", "Red Dead to red Good, then black on the Good battery to a chassis ground (at least 18 inches from the battery) on the Dead car", "A or B", "Burning coolant", "A wood screw and a screwdriver", "Rotate the bulb housing a half a turn"],
    brakes: ["Create friction and turn the kinetic energy of the car into heat energy", "All of the above", "Hydraulics", "Pneumatics", "Converts the movement of your foot to hydraulic pressure", "On top of the master cylinder", "Look through the clear plastic", "Drum", "20%", "Proportioning valve", "More than 1/16 inch", "DOT 3 brake fluid", "They're attached to flexible rubber lines", "They don't shed heat very well", "Rotor", "Pads", "1/8 inch", "Warped rotors", "Worn-out brakes", "A tire braking just before it breaks friction with the road", "The pedal vibrates rapidly", "All of the above", "Fixed or sliding", "Neither", "Let the ABS help with a steady foot on the pedal", "Pistons on both sides, so it's fixed"],
    tires: ["Both of the above", "All of the above", "2/32 inch", "Keep them at the manufacturer's recommended pressure", "It's a very fast speed rating, one of the highest", "Never mix bias and radials on the same car", "A light truck", "Under-inflation", "88", "305", "24 inches", "I don't know, but I could look up W and find out", "Stamped pieces welded together", "The tread will wear out very quickly compared to other tires", "They limit the torque to a set amount (pretty close to it)", "The tire has great traction in the wet", "The tire carries its maximum load at 51 psi", "It keeps the bead of the tire from falling into the drop center if you get a flat", "Slits cut across the face of the tire to help traction on ice", "Over-inflation", "Stick a penny in upside down; if Lincoln's whole head shows, it's worn out", "Grab the black alligator-mouth thingie with numbers on it, measure the rim, and type in the number", "All of the above", "Impact gun at level 2, then the torque stick", "On the door sticker on the B pillar (door jamb)"],
    usedcar: ["Manufacturer's Suggested Retail Price", "About what the dealer paid for the car", "What people in your area are actually paying", "Invoice, fair purchase price, MSRP", "An insurance company declared it a total loss", "A salvage car that was fixed and passed inspection", "Walk away: those are red flags", "Vehicle history report", "A dealer usually costs more but gives more protection; a private seller is often cheaper but sells “as is”"],
    detail: ["Wash, clay, polish, wax", "One bucket of soapy water and one of plain rinse water for the mitt", "It strips the wax off", "Stuck-on stuff like tree sap, rail dust, and overspray", "Throw it away", "Polish corrects; wax protects", "A dual-action (DA) polisher", "Coarse to fine, like 800, then 1500, then 3000", "A UV sealant or clear coat"]
  };
  /* fill in, in order: each mc row with an empty right choice takes the next text from its unit's RIGHT list */
  Object.keys(F).forEach(function (u) {
    var L = RIGHT[u] || [], n = 0;
    F[u].forEach(function (r) {
      if (!r.mc) return;
      if (r.ch[r.a][0] === '') r.ch[r.a] = [L[n++] || '', ''];
    });
  });
})();

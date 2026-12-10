/* asl.cool/chem: lab help text (2026-12-10), used by labhelp.js. Per lab: breaks (one line), predict {q, right, wrongs[{h, fb}], why}, hints [{match, nudge, rule}] (first match wins; match "" = default). */
window.Chem.LABHELP = {
"bakelab": {
"breaks": "Real product is weighed, not counted, and some “lost” product is still in the flask as leftover reactant or a different product.",
"predict": {
"q": "The recipe says how many cookies you should get. If the only things that happen are losses (burned, stuck, dropped), what will the percent yield be?",
"right": "Less than 100%",
"wrongs": [
{
"h": "Exactly 100%",
"fb": "Each loss takes some product away, so you end with less than the math says."
},
{
"h": "More than 100%",
"fb": "Losses only take product away; going over 100% needs a mistake, like weighing wet product."
}
],
"why": "Actual yield is the theoretical yield minus the losses, so actual ÷ theoretical is less than 1. Only a mistake, like water still in the product, pushes it over 100%."
},
"hints": [
{
"match": "theoretical yield",
"nudge": "Read the yellow number at the top: what the recipe or the calculation says.",
"rule": "Theoretical yield is what the math says you should get if nothing goes wrong."
},
{
"match": "actual yield",
"nudge": "Read the last green line: what is really left on the tray or the balance.",
"rule": "Actual yield is what you really got, after the losses."
},
{
"match": "percent yield",
"nudge": "Use the two yields you just found.",
"rule": "Percent yield = actual ÷ theoretical × 100. Actual goes on top."
},
{
"match": "",
"nudge": "Look at the recipe line and the list of losses.",
"rule": "Theoretical = what the math says; actual = what you got; percent = actual ÷ theoretical × 100."
}
]
},
"benchlab": {
"breaks": "Plastic, chalk, and crayons are compounds, not elements, so they only act like nonmetals; the real sorting is for pure elements.",
"predict": {
"q": "A sample is shiny, but it shatters when you tap it with the hammer. What kind is it most likely to be?",
"right": "A metalloid (in between)",
"wrongs": [
{
"h": "A metal",
"fb": "Metals bend and flatten when you hit them; they do not shatter."
},
{
"h": "A nonmetal",
"fb": "Nonmetals in this lab are dull, not shiny."
}
],
"why": "Metalloids have some properties of each: shiny like a metal, but brittle, and they conduct only a little (the bulb is dim)."
},
"hints": [
{
"match": "Step 2:",
"nudge": "Look at your results table: the shine, hammer, and bulb results.",
"rule": "Metal: shiny, flattens, bright bulb. Nonmetal: dull, shatters, no light. A mix of both: metalloid."
},
{
"match": "on the periodic table?",
"nudge": "Use the kind you just found: metal, nonmetal, or metalloid.",
"rule": "Metals are left of the zigzag staircase, nonmetals are right of it, and metalloids sit on it."
},
{
"match": "",
"nudge": "Run all three tests and read the results table.",
"rule": "Shine, hammer, and bulb together tell metal, nonmetal, or metalloid."
}
]
},
"bikelab": {
"breaks": "Bike parts stay whole inside the bike, but in a reaction the atoms rearrange to form brand-new substances.",
"predict": {
"q": "You know how many pounds of wheels you have. To find how many pounds of frames go with them, what must you do first?",
"right": "Count how many wheels you have (in chemistry: find moles)",
"wrongs": [
{
"h": "Multiply the pounds by the recipe ratio",
"fb": "The recipe compares how many parts, not how many pounds, so count first."
},
{
"h": "Use the same number of pounds",
"fb": "Different parts weigh different amounts, so equal counts do not mean equal pounds."
}
],
"why": "The recipe (the coefficients) compares counts, not weights. So you go pounds → parts → parts → pounds, just like grams → moles → moles → grams."
},
"hints": [
{
"match": "Look at the list",
"nudge": "Read the recipe at the top (in chemistry, the coefficients in the equation).",
"rule": "The ratio comes straight from the recipe numbers, not from the totals you built."
},
{
"match": "Stair 1:",
"nudge": "Find the weight of one part (or the molar mass) on the screen.",
"rule": "Total mass ÷ mass of one = how many (parts or moles)."
},
{
"match": "Stair 2:",
"nudge": "Use your count from Stair 1 and the two recipe numbers.",
"rule": "Multiply by (recipe number of the new one ÷ recipe number of the one you have)."
},
{
"match": "Stair 3:",
"nudge": "Find the weight of one of the new part (or its molar mass).",
"rule": "How many × mass of one = total mass."
},
{
"match": "",
"nudge": "Look at the recipe and the stairs on the screen.",
"rule": "Mass → count → count → mass: ÷ mass of one, × recipe ratio, × mass of one."
}
]
},
"billlab": {
"breaks": "A bill can be worth any amount, but each metal can only have a few real charges, like 2+ or 3+ for iron.",
"predict": {
"q": "You add more blue coupons (anions) but keep the same number of red bills (metal ions). What happens to the value each bill must have?",
"right": "It goes up",
"wrongs": [
{
"h": "It goes down",
"fb": "More minus needs more plus to get back to zero."
},
{
"h": "It stays the same",
"fb": "The total must still be zero, so the bills must cancel the extra minus."
}
],
"why": "The plus side must equal the minus side. More negative charge spread over the same number of metal ions means a bigger charge on each one, like FeCl₂ (iron(II)) vs. FeCl₃ (iron(III))."
},
"hints": [
{
"match": "Step 1:",
"nudge": "Count the blue coupons (anions) and read the minus value on each one.",
"rule": "Total minus = number × value of each. The red side must cancel it, split evenly."
},
{
"match": "Which one?",
"nudge": "Look at the bill value you just found.",
"rule": "I = 1, II = 2, III = 3, IV = 4, V = 5, VI = 6."
},
{
"match": "What is the name of",
"nudge": "Look at the charge you set on the metal.",
"rule": "Name = metal, its charge as a Roman numeral in parentheses, then the anion name. No prefixes."
},
{
"match": "",
"nudge": "Look at the red and blue pieces and the total.",
"rule": "All the charges must add up to zero."
}
]
},
"bricklab": {
"predict": {
"q": "In a chemical change, what happens to the number of bricks (atoms) of each color?",
"right": "It stays the same",
"wrongs": [
{
"h": "There are more",
"fb": "Atoms are not made in a change; they only rearrange."
},
{
"h": "There are fewer",
"fb": "Atoms are not destroyed; the same ones rebuild into new molecules."
}
],
"why": "In both kinds of change the count of each color stays the same. Only a chemical change takes the models apart and builds new ones."
},
"hints": [
{
"match": "Look at the before and after",
"nudge": "Compare the Before and After lists above and below the picture.",
"rule": "Same shapes in both lists = same models. Different shapes = new models."
},
{
"match": "what kind of change",
"nudge": "Use your answer from Step 1.",
"rule": "New molecules (a new substance) = chemical. Same molecules, just moved = physical."
},
{
"match": "Count the bricks",
"nudge": "Count each color in the Before list, then in the After list.",
"rule": "Atoms are rearranged, never lost or made."
},
{
"match": "what would you see",
"nudge": "Think back: was this physical or chemical?",
"rule": "Chemical clues: a flame, bubbles of a new gas, a color change, a new smell. Physical: a change of state or mixing."
},
{
"match": "",
"nudge": "Watch the animation and read the Before and After lists.",
"rule": "Same molecules = physical change; new molecules = chemical change."
}
]
},
"bucketlab": {
"hints": [
{
"match": "Step 1: Predict",
"nudge": "Read the label under each bucket: cups per inch, or c.",
"rule": "The same amount goes into each. The narrowest bucket (smallest number) rises the most."
},
{
"match": "cups → how many inches",
"nudge": "Find this bucket’s cups per inch in the question.",
"rule": "Rise = cups poured ÷ cups per inch."
},
{
"match": "ΔT = q ÷",
"nudge": "Find q, the mass, and this material’s c in the question.",
"rule": "Multiply m × c first (the bucket width), then divide q by it."
},
{
"match": "sand burns your feet",
"nudge": "Compare c for water and for sand.",
"rule": "Same heat: high c gives a small temperature rise; low c gives a big rise."
},
{
"match": "",
"nudge": "Look at the bucket labels and the amount poured in.",
"rule": "Rise = amount ÷ width; ΔT = q ÷ (m × c)."
}
]
},
"cabbagelab": {
"predict": {
"q": "Red cabbage juice changes color with pH. In which kind of liquid does it turn pink or red?",
"right": "An acid (pH below 7)",
"wrongs": [
{
"h": "A base (pH above 7)",
"fb": "Bases turn it blue, green, or yellow."
},
{
"h": "A neutral liquid (pH 7)",
"fb": "Near neutral, it stays purple."
}
],
"why": "Cabbage juice is an indicator: pink-red in acids, purple near 7, and blue to green to yellow in bases."
},
"hints": [
{
"match": "acid, neutral, or a base",
"nudge": "Look at the pH number you matched on the chart.",
"rule": "Below 7 = acid, exactly 7 = neutral, above 7 = base."
},
{
"match": "What is the pOH",
"nudge": "Use the pH you found.",
"rule": "pH + pOH = 14, so pOH = 14 − pH."
},
{
"match": "",
"nudge": "Look at the pH you matched on the chart.",
"rule": "pH below 7 is acid, 7 is neutral, above 7 is base; pH + pOH = 14."
}
]
},
"calmlab": {
"breaks": "Real protons also hold on to their neighbors with the strong force; they push on everyone and help glue at the same time.",
"predict": {
"q": "A small class needs about 1 calm buddy per troublemaker. What about a much bigger class, like 50 troublemakers?",
"right": "It needs more than 1 buddy per troublemaker",
"wrongs": [
{
"h": "Still about 1 per troublemaker",
"fb": "Each new troublemaker pushes on everyone, so the pushing grows faster than the class."
},
{
"h": "Fewer than 1 per troublemaker",
"fb": "Buddies only calm their neighbors, so a big class needs more help, not less."
}
],
"why": "Troublemakers (protons) push on everyone in the room, but buddies (neutrons, the strong force) only calm their neighbors. Big nuclei need about 1.5 neutrons per proton."
},
"hints": [
{
"match": "Step 1:",
"nudge": "Watch the label under the picture and the green zone on the bar.",
"rule": "Too few: add more. Too many: take some away. Stop inside the green zone."
},
{
"match": "more than 1",
"nudge": "Think about who each troublemaker (proton) pushes on, and who each buddy (neutron) helps.",
"rule": "The push reaches everyone in the room; the calming (strong force) only reaches neighbors."
},
{
"match": "way too many",
"nudge": "Read the cheat sheet line about too many neutrons.",
"rule": "Too many neutrons is unstable too: in beta decay, one particle changes into the other kind."
},
{
"match": "",
"nudge": "Watch the label and the green zone.",
"rule": "Protons push on all; neutrons add strong force only to neighbors."
}
]
},
"calorlab": {
"predict": {
"q": "You run the lab with no lid on the cup. How will your specific heat answer compare to the metal’s real value?",
"right": "Too small",
"wrongs": [
{
"h": "Too big",
"fb": "Heat escaping means the water warms less, not more."
},
{
"h": "Exactly the same",
"fb": "Some heat leaves into the air, so the water does not get all of it."
}
],
"why": "Without a lid, some heat escapes, so the water warms less. Less heat gained by the water makes c come out too small."
}
},
"chainlab": {
"predict": {
"q": "On the chart, which way does the dot move after a beta decay?",
"right": "Down and to the right (one less neutron, one more proton)",
"wrongs": [
{
"h": "Down and to the left",
"fb": "That is alpha decay: it loses 2 protons and 2 neutrons."
},
{
"h": "Up and to the right",
"fb": "Beta does not add a neutron; a neutron turns into a proton, so neutrons go down."
},
{
"h": "It does not move",
"fb": "The numbers of protons and neutrons both change, so the dot moves."
}
],
"why": "In beta decay a neutron turns into a proton: one less neutron (down) and one more proton (right). The mass number stays the same."
}
},
"coinlab": {
"breaks": "Atoms of one element can have slightly different masses (isotopes), so molar mass is an average, not an exact roll weight.",
"predict": {
"q": "Pile A of pennies weighs twice as much as pile B. What can you say about the number of pennies?",
"right": "Pile A has twice as many pennies.",
"wrongs": [
{
"h": "They have the same number of pennies.",
"fb": "Every penny adds the same mass, so a heavier pile must have more pennies."
},
{
"h": "Pile A has half as many pennies.",
"fb": "More mass means more pennies, not fewer."
},
{
"h": "You can't tell without counting them.",
"fb": "Every penny weighs the same, so the mass tells you how many there are."
}
],
"why": "Each coin of one kind has the same mass, so mass grows in step with the count. That is why banks, and chemists, can count by weighing."
},
"hints": [
{
"match": "The scale reads",
"nudge": "Look at the yellow line: how many grams is ONE roll (or ONE mole)?",
"rule": "Number of groups = total grams ÷ grams in one group (g ÷ g per roll, or g ÷ g/mol)."
},
{
"match": "atoms",
"nudge": "You already know the number of moles. How many atoms are in ONE mole?",
"rule": "Atoms = moles × 6.02 × 10²³."
},
{
"match": "",
"nudge": "Look at the yellow line: how many fit in ONE group, and how many grams ONE group weighs.",
"rule": "Grams ÷ grams per group = number of groups. Groups × how many in one group = number of things."
}
]
},
"dancelab": {
"breaks": "Atoms do not choose partners. They react by chemical rules, and every atom before the arrow is still there after it.",
"predict": {
"q": "In the Dancers mode, what happens to the dancers during a move?",
"right": "The same dancers are there before and after. Only who holds hands changes.",
"wrongs": [
{
"h": "Some dancers leave the floor.",
"fb": "Watch again: every dancer is still on the floor at the end."
},
{
"h": "New dancers come onto the floor.",
"fb": "Count them before and after: the number stays the same."
},
{
"h": "The dancers turn into different people.",
"fb": "The names stay the same; only the partners change."
}
],
"why": "Reactions work the same way: atoms are not made or destroyed, they just change partners. That is why equations must balance."
},
"hints": [
{
"match": "What move was that?",
"nudge": "Press Watch again. Count the groups before the move and after the move.",
"rule": "2 singles → 1 group is joining. 1 group → 2 is splitting. One alone takes a place: single. Two pairs trade: double. Fuel + O₂ with fire: combustion."
},
{
"match": "is which reaction type in chemistry",
"nudge": "Look at the move you just named. Is it joining, splitting, one taking a place, or two pairs trading?",
"rule": "Pair up = joining (synthesis). Break up = splitting (decomposition). Cut in and swap match the two kinds of replacement."
},
{
"match": "Which letter pattern matches",
"nudge": "Count the things on the left of the arrow and on the right. Is any one of them an element alone?",
"rule": "A + B → AB joins. AB → A + B splits. A + BC → AC + B: one element trades in. AB + CD → AD + CB: two compounds trade."
},
{
"match": "",
"nudge": "Watch the move again and compare before and after.",
"rule": "Join, split, one trades in, two trade, or a fuel burns in O₂."
}
]
},
"garagelab": {
"breaks": "The 2, 8, 8, 2 pattern works only for the first 20 elements. After calcium, electrons start filling an inner shell.",
"predict": {
"q": "Level 1 is full. Where does the next car park?",
"right": "Level 2, the lowest level with an open spot.",
"wrongs": [
{
"h": "On the top level.",
"fb": "Cars always take the lowest level that still has a free spot."
},
{
"h": "It waits until a car on level 1 leaves.",
"fb": "Level 1 is full, so the car just moves up one level."
},
{
"h": "Anywhere it wants.",
"fb": "The rule is lowest open level first, every time."
}
],
"why": "Electrons follow the same rule: they fill the lowest shell first (2, then 8, then 8). The shell they stop on tells you the row."
},
"hints": [
{
"match": "is the top car on?",
"nudge": "Look at the garage. Find the highest level that has at least one car.",
"rule": "Fill 2, then 8, then 8, then 2. The last level you needed is the top level."
},
{
"match": "does it use?",
"nudge": "Look at the Bohr model. Count the rings that have electrons on them.",
"rule": "Shells fill 2, 8, 8, 2. The number of shells used = the period (row)."
},
{
"match": "cars are on the",
"nudge": "Look only at the top level with cars. Ignore the levels below it.",
"rule": "Count only the cars on the highest level used."
},
{
"match": "electrons are on the",
"nudge": "Look only at the outside ring that has electrons.",
"rule": "Valence electrons = electrons on the outer shell. That number is the column."
},
{
"match": "",
"nudge": "Look at the picture after everything is added.",
"rule": "Fill the lowest shell first: 2, 8, 8, 2."
}
]
},
"gaslab": {
"predict": {
"q": "In Boyle's law mode, you push the piston down so the gas has half the space. What happens to the pressure?",
"right": "It goes up to about twice as much.",
"wrongs": [
{
"h": "It goes down to about half.",
"fb": "Less space means the particles hit the walls more often, not less."
},
{
"h": "It stays the same.",
"fb": "Same particles in less space means more hits, so the pressure changes."
},
{
"h": "It goes up a little, but not much.",
"fb": "Try it: with half the volume, the walls get hit about twice as often."
}
],
"why": "Pressure and volume are inverse: half the volume gives twice the pressure (P₁V₁ = P₂V₂) when the temperature stays the same."
}
},
"gradelab": {
"breaks": "A teacher chooses how much tests count, but nature sets isotope percents, and isotope masses are not exact whole numbers.",
"hints": [
{
"match": "Guess first",
"nudge": "Look at the two cards. Which one has the bigger percent?",
"rule": "A weighted average lands closer to the part that counts more."
},
{
"match": "Change the percents to decimals",
"nudge": "Percent means out of 100.",
"rule": "Divide each percent by 100: move the decimal point two places to the left."
},
{
"match": "Multiply each ",
"nudge": "Look at each card: its number and its own percent go together.",
"rule": "Multiply each value by its own decimal. Do not mix the pairs."
},
{
"match": "Add them:",
"nudge": "Use the two answers from Step 3.",
"rule": "Weighted average = (value × decimal) + (value × decimal)."
},
{
"match": "",
"nudge": "Look at the two cards: each value and how much it counts.",
"rule": "Percent → decimal, multiply each value by its decimal, then add."
}
]
},
"halflab": {
"breaks": "Real atoms decay on their own over time; nobody shakes them, and a decayed atom usually becomes a different element."
},
"halllab": {
"breaks": "Gas particles never get tired or choose to hurry. Their speed depends only on temperature, and most of a gas is empty space."
},
"hammerlab": {
"breaks": "Ions push apart because of electric charge, not magnetism, and a metal's electron sea carries electricity; slime does not.",
"hints": [
{
"match": "hit both with a hammer",
"nudge": "Look at the colors. In which one does every red piece touch a blue piece?",
"rule": "Opposites pull together; matching poles or charges push apart."
},
{
"match": "Why did the",
"nudge": "Look at the crack line. What was touching what after the top rows slid over?",
"rule": "After a slide of one spot, matching poles or charges face each other and push apart."
},
{
"match": "Battery test",
"nudge": "Look for something charged that is free to move in each sample.",
"rule": "Electricity flows only when charged things can move: free electrons, or ions that are melted or dissolved."
},
{
"match": "",
"nudge": "Look at how the pieces are arranged before and after the hit.",
"rule": "Ionic: + and − alternate, brittle. Metallic: + ions in a sea of electrons, bends."
}
]
},
"heatlab": {
"predict": {
"q": "You heat 10 g of ice at −30 °C until it is steam at 130 °C. Which part takes the most energy?",
"right": "Boiling: turning the water into steam at 100 °C.",
"wrongs": [
{
"h": "Melting the ice at 0 °C.",
"fb": "Melting takes energy, but pulling the particles all the way apart takes much more."
},
{
"h": "Warming the water from 0 °C to 100 °C.",
"fb": "That is a big temperature change, but no phase change happens there."
},
{
"h": "Warming the ice from −30 °C to 0 °C.",
"fb": "This is the shortest part of the curve."
}
],
"why": "Boiling (10 g × 540 cal/g = 5,400 cal) takes more than all the other parts together (2,100 cal), because the particles must pull all the way apart."
}
},
"holdlab": {
"breaks": "Molecules have no hands: the pull between them comes from + and − charges, and it is much weaker than the bonds inside a molecule.",
"hints": [
{
"match": "Predict.",
"nudge": "Look at the lines between them. Which group has the thinnest, weakest-looking hold?",
"rule": "The weakest pull between molecules breaks first. London dispersion is weakest, then dipole-dipole, then hydrogen bonds."
},
{
"match": "Put them in order",
"nudge": "Look at the yellow note on each panel: when did each one let go or boil?",
"rule": "Weaker pull → lets go sooner → lower boiling point."
},
{
"match": "boil last",
"nudge": "Look at its formula. Which atom is the H attached to?",
"rule": "H attached to N, O, or F makes hydrogen bonds, the strongest pull between molecules."
},
{
"match": "",
"nudge": "Compare how strongly each group holds on.",
"rule": "Stronger pull between molecules → more energy needed → higher boiling point."
}
]
},
"ionlab": {
"predict": {
"q": "You take electrons away from a neutral atom. What happens to its charge?",
"right": "It becomes positive (+).",
"wrongs": [
{
"h": "It becomes negative (−).",
"fb": "Electrons are negative, so losing them leaves more + protons than − electrons."
},
{
"h": "It stays 0.",
"fb": "The protons stay, but the electrons change, so the numbers no longer match."
}
],
"why": "Charge = protons − electrons. Protons never move, so taking electrons away makes the charge positive, and adding them makes it negative."
}
},
"lemonlab": {
"breaks": "Real solute particles are far too small to see, and molarity counts moles per liter of solution, not spoons per cup.",
"predict": {
"q": "The strength meter says your lemonade is too strong. What should you change?",
"right": "Use less syrup.",
"wrongs": [
{
"h": "Use more syrup.",
"fb": "More syrup puts in more sugar, so it gets even stronger."
},
{
"h": "Nothing: water fixes it.",
"fb": "The pitcher always fills to the same line, so the syrup amount is what changes the strength."
}
],
"why": "Water always fills the pitcher to the same line. Less syrup means less sugar in the same volume, so it is weaker. That is S₁V₁ = S₂V₂."
},
"hints": [
{
"match": "goes in",
"nudge": "Watch the meter and its yellow goal line as you add or take away syrup (or stock).",
"rule": "Too strong means less; too weak means more. The exact amount is goal strength × final volume ÷ starting strength."
},
{
"match": "(V₁)",
"nudge": "Find the starting strength, the goal strength, and the final volume. V₁ is the one you don't know.",
"rule": "S₁ × V₁ = S₂ × V₂ (or M₁V₁ = M₂V₂), so V₁ = S₂ × V₂ ÷ S₁."
},
{
"match": "do you add",
"nudge": "Look at how much syrup (or stock) is already in and where the fill line is.",
"rule": "Water to add = final volume − starting volume: V₂ − V₁."
},
{
"match": "",
"nudge": "Look at the strengths and volumes in the question.",
"rule": "Adding water does not change how much solute there is: S₁V₁ = S₂V₂."
}
]
},
"letgolab": {
"hints": [
{
"match": "Which room will have more",
"nudge": "Count the kids (or molecules) in each room. Which room lets go of every one?",
"rule": "Strong: all let go. Weak: about 1 in 5 here, so divide that room's count by 5. Then compare."
},
{
"match": "Does that make it the",
"nudge": "Is the question about how many there are, or how many let go?",
"rule": "Strong or weak = what share let go. Concentrated or dilute = how many are in the water."
},
{
"match": "Which word fits",
"nudge": "Look at this room after the release: did every one let go, or only a few?",
"rule": "Strong = all let go (100%). Weak = only a few let go."
},
{
"match": "is like…",
"nudge": "Each balloon on the ceiling stands for one free H⁺ ion.",
"rule": "More free H⁺ means more acidic, and more acidic means a lower pH."
},
{
"match": "Which equation fits",
"nudge": "This is the weak acid. Look closely at the arrows in the choices.",
"rule": "Weak acids use the double arrow ⇌. Strong acids use one arrow →."
},
{
"match": "Which room has the",
"nudge": "Read the number of H⁺ ions shown at the top of each room.",
"rule": "pH depends on free H⁺: more H⁺ means a lower pH."
},
{
"match": "",
"nudge": "Look at how many let go in each room.",
"rule": "Strong acids let go of every H⁺; weak acids let go of only a few."
}
]
},
"mixlab": {
"predict": {
"q": "You pour out half of a solution. What happens to its molarity?",
"right": "It stays the same.",
"wrongs": [
{
"h": "It drops by half.",
"fb": "You take away half the moles, but you also take away half the liters."
},
{
"h": "It doubles.",
"fb": "Nothing new was added, so it cannot get stronger."
}
],
"why": "Molarity = moles ÷ liters. Pouring out takes the same share of both, so the answer does not change. Adding water is different: it only adds liters."
},
"hints": [
{
"match": "Close enough",
"nudge": "Set the water to the target volume first. After one scoop, the molar mass shows in the math row.",
"rule": "Moles = molarity × liters. Grams = moles × molar mass."
},
{
"match": "",
"nudge": "Look at the volume and the target molarity.",
"rule": "Molarity = moles of solute ÷ liters of solution."
}
]
},
"mollab": {
"predict": {
"q": "You put carbon in the center and the same atom on all 4 sides (like CH₄). Will it be polar or nonpolar?",
"right": "Nonpolar.",
"wrongs": [
{
"h": "Polar.",
"fb": "The same atom pulls the same way on every side, so the pulls cancel."
},
{
"h": "It depends on which way you turn the model.",
"fb": "Turning the model does not change the molecule; polarity comes from its shape and atoms."
}
],
"why": "Same atoms all around and no lone pairs on the center means a balanced shape, so the pulls cancel. Lone pairs or mixed outer atoms make it polar."
}
},
"movielab": {
"breaks": "Real water has no seats: dissolved particles spread all through it, and the limit is set by the solute and the temperature.",
"predict": {
"q": "A saturated solution of a solid like KNO₃ is cooled. What happens?",
"right": "Some solid comes back out as crystals.",
"wrongs": [
{
"h": "More solid dissolves.",
"fb": "For these solids, colder water holds less, not more."
},
{
"h": "Nothing changes.",
"fb": "The curve drops as it cools, so the water can no longer hold all of it."
}
],
"why": "Colder water can hold less of these solids. The extra comes out as crystals, like people who must stand when the movie moves to a smaller room."
},
"hints": [
{
"match": "Let people in until",
"nudge": "Watch the empty seats and the people standing in the back.",
"rule": "Saturated = every seat full and nobody standing, so people = seats."
},
{
"match": "Read the curve",
"nudge": "Find the starting temperature on the bottom of the graph.",
"rule": "Go straight up to this solid's curve, then read across to the grams. On the curve = saturated."
},
{
"match": "smaller room",
"nudge": "Compare the number of people with the seats in the new room.",
"rule": "People who must stand = people − seats."
},
{
"match": "How many grams will crystallize",
"nudge": "Read the curve two times: at the start temperature and at the new temperature.",
"rule": "Grams that crystallize = solubility at the start − solubility at the end."
},
{
"match": "called",
"nudge": "Compare how much is dissolved with how much the curve (or the seats) allows.",
"rule": "Below = unsaturated. On = saturated. Above, and unstable = supersaturated."
},
{
"match": "What happens?",
"nudge": "Think about how steady a squeezed-in, too-full state is.",
"rule": "Supersaturated is unstable. One bump or seed crystal and the extra comes out, back to saturated."
},
{
"match": "",
"nudge": "Look at the seats (or the curve) and how many there are.",
"rule": "Unsaturated is below the limit, saturated is at it, supersaturated is above it."
}
]
},
"prefixlab": {
"breaks": "Real chemistry uses these prefixes only for compounds of two nonmetals. Ionic compounds like NaCl never use them.",
"predict": {
"q": "In a name like “carbon dioxide,” the first word has no prefix. What does that mean?",
"right": "There is exactly one of that atom.",
"wrongs": [
{
"h": "There are none of that atom.",
"fb": "The word is in the name, so the atom is there."
},
{
"h": "You can't tell how many.",
"fb": "The rule is set: no prefix on the first word always means one."
}
],
"why": "The first word never uses mono; no prefix means one. The second word always gets a prefix, even mono."
},
"hints": [
{
"match": "Build it",
"nudge": "Read the start of each word in the name and find its prefix.",
"rule": "mono 1, di 2, tri 3, tetra 4, penta 5, hexa 6, hepta 7, octa 8. No prefix on the first word means 1."
},
{
"match": "Name it",
"nudge": "Count each kind of topping (or atom) in the picture.",
"rule": "First word: a prefix only if more than one, never mono. Second word: always a prefix. Drop the a or o before a word that starts with o."
},
{
"match": "",
"nudge": "Count each kind in the picture.",
"rule": "Prefixes tell how many: mono 1, di 2, tri 3, tetra 4, penta 5."
}
]
},
"reactlab": {
"predict": {
"q": "You press React. What happens to the number of each kind of atom?",
"right": "It stays the same: the atoms just rearrange.",
"wrongs": [
{
"h": "Some atoms disappear.",
"fb": "Atoms are never destroyed; extra atoms show up as leftovers."
},
{
"h": "New atoms are made.",
"fb": "Atoms are never created; products are built only from the atoms you put in."
}
],
"why": "Bonds break and atoms regroup, but every atom that goes in comes out. Balanced means every atom is used, with nothing left over."
}
},
"scalelab": {
"hints": [
{
"match": "Higher",
"nudge": "Look at the top of the picture: is it sealed or open to the air?",
"rule": "Sealed: the same. Open: a gas that is made can escape (lower), or oxygen from the air can join in (higher)."
},
{
"match": "How many grams of",
"nudge": "Read the Before and After numbers under the scale.",
"rule": "Change = after − before. The answer is the size of that change in grams."
},
{
"match": "Was mass",
"nudge": "Think about where that gas went, or where it came from.",
"rule": "Atoms are never destroyed or created. In an open container, a gas moves into or out of the air."
},
{
"match": "reading stay the same",
"nudge": "Did any gas get in or out of the container?",
"rule": "If nothing gets in or out, every atom stays on the scale, so the mass stays the same."
},
{
"match": "",
"nudge": "Look at whether it is sealed or open.",
"rule": "Mass is conserved; only gas moving in or out of an open container changes the reading."
}
]
},
"seatlab": {
"breaks": "Real metals don't choose seats: the more active metal gives up electrons more easily, so it ends up as the ion in the compound.",
"hints": [
{
"match": "wants that seat",
"nudge": "Find both kids on the energy ladder. Yellow is walking up; red is sitting now.",
"rule": "The one higher on the ladder gets the seat. Lower walks away."
},
{
"match": "goes into",
"nudge": "Find both on the activity series. Yellow is the lone metal; red is the one in the compound.",
"rule": "A more active (higher) element replaces a less active one. Lower means no reaction."
},
{
"match": "→ ?",
"nudge": "The partner (Cl, NO₃, or SO₄) stays at the table. Who sits with it now?",
"rule": "Write the new compound from the charges so they cancel. The metal pushed out leaves alone; hydrogen leaves as H₂."
},
{
"match": "",
"nudge": "Find both on the ladder.",
"rule": "A + BC → AC + B only if A is higher than B."
}
]
},
"seplab": {
"predict": {
"q": "Sand and salt are stirred into water. Can a filter catch the salt?",
"right": "No. The dissolved salt goes right through the filter paper.",
"wrongs": [
{
"h": "Yes. The filter catches the salt and the sand.",
"fb": "The filter catches only pieces that did not dissolve, like sand."
},
{
"h": "Yes, if you pour it through the filter two times.",
"fb": "Dissolved salt pieces are too tiny for filter paper, no matter how many times you pour."
},
{
"h": "Yes, but only the salt, not the sand.",
"fb": "Sand does not dissolve, so the filter catches the sand, not the salt."
}
],
"why": "Dissolved salt breaks into pieces too small to see, so it passes through the filter with the water. You get it back by evaporating or distilling."
}
},
"shoplab": {
"breaks": "Real chemists cannot count molecules one by one like bread; they weigh grams and change them to moles first.",
"predict": {
"q": "Is the ingredient that runs out first always the one with the smallest pile?",
"right": "No. It is the one that can make the fewest products.",
"wrongs": [
{
"h": "Yes. The smallest pile always runs out first.",
"fb": "A recipe can need 3 of one thing, so a bigger pile can still run out first."
},
{
"h": "No. The biggest pile runs out first.",
"fb": "A big pile lasts longer unless the recipe uses a lot of it each time."
},
{
"h": "Nothing runs out first. Everything is used up together.",
"fb": "In this shop one ingredient always runs out first, and the others have leftovers."
}
],
"why": "Divide each pile by how many one product needs. The smallest answer is the limiting reactant, even if its pile is bigger, like bread when a club sandwich needs 3."
},
"hints": [
{
"match": "only had to worry",
"nudge": "Look at the recipe at the top. Find the number in front of this ingredient. Then look at its pile on the counter.",
"rule": "Pile ÷ how many one product needs = how many it could make alone. If the recipe makes more than 1 product, multiply by that number."
},
{
"match": "runs out first",
"nudge": "Look back at your answers from the steps before: how many each ingredient could make alone.",
"rule": "The limiting reactant is the one that could make the FEWEST products. It is not always the smallest pile."
},
{
"match": "actually",
"nudge": "Find the ingredient you picked as the one that runs out first.",
"rule": "You can only make as many as the limiting reactant allows. The other ingredients have leftovers."
},
{
"match": "",
"nudge": "Look at the recipe at the top and the piles on the counter.",
"rule": "Amount ÷ how many the recipe needs tells how many each ingredient could make."
}
]
},
"sinklab": {
"hints": [
{
"match": "What is the volume of the",
"nudge": "Read the water level on the cylinder before and after the drop.",
"rule": "Volume of the object = water level after − water level before."
},
{
"match": "Density = mass",
"nudge": "Find the mass on the scale (g) and the volume you just found (mL).",
"rule": "Density = mass ÷ volume. Mass goes on top."
},
{
"match": "sink or float in water",
"nudge": "Compare your density to the number on the tank: water is 1.00 g/mL.",
"rule": "Less dense than the liquid → floats. More dense → sinks."
},
{
"match": "density column",
"nudge": "Read the density of each layer on the side of the column: 0.92, 1.00, and 1.38.",
"rule": "It sinks through every liquid less dense than it and floats on the first liquid that is more dense."
},
{
"match": "",
"nudge": "Look at the scale and the cylinder.",
"rule": "Density = mass ÷ volume."
}
]
},
"skatelab": {
"breaks": "One skater rides one track, but a real reaction has many particles colliding; only the ones with enough energy react.",
"predict": {
"q": "The crew digs a tunnel through the hump. What do you think changes?",
"right": "Only the push she needs gets smaller.",
"wrongs": [
{
"h": "She finishes lower than before.",
"fb": "The tunnel goes through the hump; it does not move the finish ledge."
},
{
"h": "She needs a bigger push.",
"fb": "A tunnel makes the top of the path lower, so less push is needed."
},
{
"h": "Nothing changes.",
"fb": "The top of the path is lower now, so the push changes."
}
],
"why": "A tunnel (a catalyst) lowers only the hump, so the push (activation energy) gets smaller. The start and finish do not move, so ΔH stays the same."
},
"hints": [
{
"match": "then tap Go",
"nudge": "On the scale at the left, read the height of the start and the height of the top of the hump (or the tunnel).",
"rule": "Smallest push = top of the hump − start height. With a tunnel or catalyst, use the top of the green dashed path."
},
{
"match": "where does she finish",
"nudge": "Compare the finish ledge with the start ledge on the scale.",
"rule": "Change = finish − start. A negative answer means she ends lower; positive means higher."
},
{
"match": "Find ΔH",
"nudge": "Read the energy of the reactants (left flat part) and the products (right flat part).",
"rule": "ΔH = products − reactants. Negative = exothermic (gives off energy). Positive = endothermic (takes in energy)."
},
{
"match": "what happened to",
"nudge": "Compare the start and finish of the solid path and the green dashed path.",
"rule": "A catalyst (tunnel) only lowers the hump. It does not move the start or the finish."
},
{
"match": "",
"nudge": "Read the levels on the scale at the left.",
"rule": "Activation energy = top of the hump − start. ΔH = finish − start."
}
]
},
"sweeplab": {
"predict": {
"q": "You slide across a row from left to right. What happens to atom size?",
"right": "Atoms mostly get smaller.",
"wrongs": [
{
"h": "Atoms get bigger.",
"fb": "Atoms get bigger going DOWN a column, not across a row."
},
{
"h": "Atoms stay about the same size.",
"fb": "Every step across adds a proton, and that changes the size."
},
{
"h": "Atoms get bigger, then smaller.",
"fb": "There are a few small bumps, but the big pattern goes one way."
}
],
"why": "Across a row the atoms have the same number of rings but more protons. The stronger pull brings the electrons in, so atoms get smaller."
}
},
"tenlab": {
"breaks": "Money counts whole zeros, but real pH values can be decimals, like pH 3.5, which falls between the ×10 steps.",
"predict": {
"q": "Two liquids are 2 pH steps apart. How much more H⁺ does the lower-pH liquid have?",
"right": "100 times more",
"wrongs": [
{
"h": "2 times more",
"fb": "Each pH step multiplies by 10; it does not just add 1."
},
{
"h": "20 times more",
"fb": "10 + 10 is adding. Steps multiply: 10 × 10."
},
{
"h": "Less H⁺, not more",
"fb": "A lower pH means MORE H⁺ (more acidic)."
}
],
"why": "Each pH step is ×10, like each zero in money. Two steps is 10 × 10 = 100 times the H⁺."
},
"hints": [
{
"match": "Count the zeros",
"nudge": "The question shows how many zeros each amount has, in bold.",
"rule": "Steps apart = bigger zero count − smaller zero count. Each extra zero is one ×10 step."
},
{
"match": "times more did",
"nudge": "Look at the block staircase. Count the ×10 arrows.",
"rule": "Multiply by 10 once for each step. The answer is a 1 followed by that many zeros."
},
{
"match": "times more H⁺ does",
"nudge": "Look at the block staircase. Count the ×10 arrows.",
"rule": "Each pH step is ×10. Multiply by 10 once per step: a 1 followed by that many zeros."
},
{
"match": "Which has",
"nudge": "Find both liquids on the colored pH strip.",
"rule": "Lower pH = more H⁺ (more acidic, or less basic)."
},
{
"match": "pH steps apart",
"nudge": "Look at the two pH numbers in the question.",
"rule": "Steps apart = bigger pH − smaller pH."
},
{
"match": "",
"nudge": "Look at the two numbers at the top.",
"rule": "Each step (one zero or one pH unit) is ×10."
}
]
},
"titlab": {
"breaks": "Paid-off money just disappears, but H⁺ and OH⁻ do not vanish: they join together to make water (H₂O).",
"predict": {
"q": "In the real titration, how does the pH change when you are very close to the endpoint?",
"right": "It jumps fast: one or two drops change the pH a lot.",
"wrongs": [
{
"h": "It goes up slowly and evenly the whole time.",
"fb": "Watch the pH curve near the end: it shoots straight up."
},
{
"h": "It goes down.",
"fb": "Adding base (OH⁻) makes the pH go up, not down."
},
{
"h": "It stops at 7 and never goes higher.",
"fb": "Extra base after the endpoint makes the flask basic, above 7."
}
],
"why": "Near the end almost no H⁺ is left, so each drop of OH⁻ makes a big change. That is why you slow down to one drop at a time."
},
"hints": [
{
"match": "moles of NaOH you added",
"nudge": "Find your endpoint volume in the 'base added' box (mL).",
"rule": "Moles = molarity × liters. Change mL to L first: divide by 1000."
},
{
"match": "moles of HCl were in the flask",
"nudge": "Look at your answer from Step 1.",
"rule": "HCl and NaOH react 1 to 1: each OH⁻ cancels one H⁺. At the endpoint, moles of acid = moles of base."
},
{
"match": "molarity of the HCl",
"nudge": "You need the moles of HCl from Step 2 and the acid volume: 25.0 mL = 0.0250 L.",
"rule": "Molarity = moles ÷ liters. Check with Ma × Va = Mb × Vb."
},
{
"match": "",
"nudge": "Look at your endpoint volume and the 0.100 M NaOH.",
"rule": "Moles = M × L, and moles of acid = moles of base (1 to 1)."
}
]
},
"tuglab": {
"breaks": "A friend who snatches the chips walks away, but after an electron is taken, the + and − ions still attract and stay together.",
"hints": [
{
"match": "What is the difference",
"nudge": "Find the two numbers under the friends or atoms (pull or EN).",
"rule": "Difference = big number − small number. It is never negative."
},
{
"match": "What will happen when they pull",
"nudge": "Look at the rule box at the top and your difference from Step 1.",
"rule": "Under 0.5: shared evenly (nonpolar). 0.5 to 1.7: shared unevenly (polar). Over 1.7: snatched (ionic)."
},
{
"match": "Who ends up with more",
"nudge": "Look at where the bag of chips ended up.",
"rule": "The stronger puller (the bigger number) gets more of the chips."
},
{
"match": "Which atom gets",
"nudge": "Look at which side the shared electrons (blue dots) moved toward.",
"rule": "The atom with the higher electronegativity pulls the electrons closer. Electrons are negative, so it gets the negative charge."
},
{
"match": "",
"nudge": "Look at the two pull numbers.",
"rule": "Compare the difference to 0.5 and 1.7."
}
]
},
"xtallab": {
"breaks": "A real seesaw weighs mass, but this one weighs charge: a big ion and a small ion with the same charge count the same.",
"predict": {
"q": "When does the charge seesaw level out?",
"right": "When the total + charge equals the total − charge.",
"wrongs": [
{
"h": "When there are the same number of + ions and − ions.",
"fb": "Mg²⁺ and Cl⁻ need 1 Mg and 2 Cl, so the counts can be different."
},
{
"h": "When both pans hold the same weight.",
"fb": "This seesaw counts charge, not size or weight."
},
{
"h": "When there is exactly one of each ion.",
"fb": "That works only when the two charges are the same size, like Na⁺ and Cl⁻."
}
],
"why": "An ionic compound has zero total charge. Each ion adds its charge to its pan, so it levels when + and − charges are equal."
}
},
"zoomlab": {
"predict": {
"q": "You zoom in and see only ONE kind of particle. What must the sample be?",
"right": "A pure substance (an element or a compound).",
"wrongs": [
{
"h": "A mixture.",
"fb": "A mixture has two or more kinds of particles."
},
{
"h": "Always an element.",
"fb": "One kind of particle can be a compound, like water made of H and O."
},
{
"h": "A homogeneous mixture.",
"fb": "Even a mixture that looks the same everywhere has two or more kinds of particles."
}
],
"why": "One kind of particle means a pure substance. Then count the kinds of atoms in it: one kind = element, two or more = compound."
},
"hints": [
{
"match": "How many different",
"nudge": "Look inside the lens. Are all the pieces the same?",
"rule": "One kind of particle = pure substance. Two or more kinds = mixture."
},
{
"match": "Look at one",
"nudge": "Pick one particle or piece and count its colors.",
"rule": "One kind of atom = element. Two or more kinds bonded together = compound."
},
{
"match": "would every scoop",
"nudge": "Look at where each kind of piece sits: all over the bin, or in clumps?",
"rule": "Mixed evenly everywhere = homogeneous. In separate clumps = heterogeneous."
},
{
"match": "Zoomed back out",
"nudge": "Look at the sample with just your eyes. Can you see different parts?",
"rule": "Same everywhere = homogeneous. Parts you can see = heterogeneous."
},
{
"match": "Step 4:",
"nudge": "Look back at your answers to Steps 2 and 3.",
"rule": "One kind of particle → pure (element or compound). Two or more kinds → mixture (homogeneous or heterogeneous)."
},
{
"match": "",
"nudge": "Zoom in and look at the particles.",
"rule": "Follow the flow chart: pure or mixture first, then the next question."
}
]
}
};

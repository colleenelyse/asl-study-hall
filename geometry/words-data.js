/* Real-world word problems, batch 1 (2026-12-12), from questions.json. Data only; words.js draws the page. */
GEO.wordProblems = [
{
"id": "G1-01",
"title": "Sidewalk segments",
"skill": "Segment addition",
"bu": "1",
"but": "Tools of Geometry",
"les": "1.2",
"q": "Three points A, B, and C lie in that order along one straight sidewalk. AB is 12 m and BC is 18 m. How far is A from C?",
"type": "numeric",
"ans": "30 m",
"why": "Add adjacent segments: 12 + 18 = 30 m.",
"hint": "Combine the two adjacent segments.",
"ctx": "img/cartoon/intersecting-sidewalks.jpg",
"alt": "Two cartoon sidewalks crossing at a right angle, each made of square slabs.",
"diag": "img/word/d/G1-01.svg",
"hpic": "img/word/h/G1-01.svg",
"acc": [
30
],
"unit": "m"
},
{
"id": "G1-02",
"title": "Clock hands",
"skill": "Angle measurement",
"bu": "1",
"but": "Tools of Geometry",
"les": "1.5",
"q": "Imagine the clock is set to exactly 3:00. What is the smaller angle between the hour and minute hands?",
"type": "numeric",
"ans": "90°",
"why": "A clock has 12 equal intervals of 30°. The hands are three intervals apart: 3 × 30° = 90°.",
"hint": "The hour hand points to 3 and the minute hand to 12. The diagram shows the stated time, not the decorative clock image.",
"ctx": "img/cartoon/clock-face.jpg",
"alt": "A cartoon wall clock with the hands showing 10:10.",
"diag": "img/word/d/G1-02.svg",
"hpic": "img/word/h/G1-02.svg",
"acc": [
90
],
"unit": "degrees"
},
{
"id": "G2-01",
"title": "Scissors crossing",
"skill": "Vertical angles and reasoning",
"bu": "2",
"but": "Proofs & Reasoning",
"les": "1.6",
"q": "Two straight blades cross at their pivot. One of the acute angles is 68°. Find the opposite angle and name the relationship that justifies your answer.",
"type": "short_text",
"ans": "68°; vertical angles are congruent.",
"why": "Opposite angles formed by two intersecting lines are vertical angles, so their measures are equal.",
"hint": "Look at the angles across from one another, not the adjacent pair.",
"ctx": "img/cartoon/open-scissors.jpg",
"alt": "A cartoon pair of open scissors with red handles on a wooden table.",
"diag": "img/word/d/G2-01.svg",
"hpic": "img/word/h/G2-01.svg",
"acc": null,
"unit": ""
},
{
"id": "G2-02",
"title": "Intersecting paths",
"skill": "Linear pair reasoning",
"bu": "2",
"but": "Proofs & Reasoning",
"les": "1.6",
"q": "A straight sidewalk meets another path at a junction. Two adjacent angles form a linear pair. One angle is 125°. Find the other and explain why.",
"type": "short_text",
"ans": "55°; linear pairs are supplementary.",
"why": "A linear pair sums to 180°. Subtract 125° from 180° to get 55°.",
"hint": "The two angles form a straight angle.",
"ctx": "img/cartoon/intersecting-sidewalks.jpg",
"alt": "Two cartoon sidewalks crossing at a right angle, each made of square slabs.",
"diag": "img/word/d/G2-02.svg",
"hpic": "img/word/h/G2-02.svg",
"acc": null,
"unit": ""
},
{
"id": "G3-01",
"title": "Choosing roof beams",
"skill": "Triangle inequality",
"bu": "3",
"but": "Relationships with Triangles",
"les": "6.5",
"q": "A student proposes three beams of lengths 5 ft, 5 ft, and 12 ft for a triangular frame. Can these three beams form a triangle? Explain.",
"type": "short_text",
"ans": "No.",
"why": "The sum of any two side lengths must exceed the third. Here 5 + 5 = 10, which is less than 12.",
"hint": "Compare the sum of the two shortest sides with the longest. The three proposed beams are shown separately because they cannot form a triangle.",
"ctx": "img/cartoon/roof-pitch.jpg",
"alt": "A cartoon peaked roof with a window centered under the peak.",
"diag": "img/word/d/G3-01.svg",
"hpic": null,
"acc": null,
"unit": ""
},
{
"id": "G3-02",
"title": "Equal sail angles",
"skill": "Isosceles triangle theorem",
"bu": "3",
"but": "Relationships with Triangles",
"les": "5.4",
"q": "A triangular decorative sail has two equal sides meeting at a 40° vertex angle. Find each base angle.",
"type": "numeric",
"ans": "70°",
"why": "The base angles are equal. Subtract 40° from 180°, then divide by 2: 70°.",
"hint": "The two equal base angles share the remaining 140°.",
"ctx": "img/cartoon/triangular-sail.jpg",
"alt": "A cartoon sailboat with two triangle-shaped sails.",
"diag": "img/word/d/G3-02.svg",
"hpic": "img/word/h/G3-02.svg",
"acc": [
70
],
"unit": "degrees"
},
{
"id": "G4-01",
"title": "Matching bridge frames",
"skill": "SSS congruence",
"bu": "4",
"but": "Congruent Triangles",
"les": "5.5",
"q": "Two triangular bridge frames each have sides measuring 5 m, 7 m, and 8 m. Which triangle congruence shortcut proves the frames are congruent?",
"type": "short_text",
"ans": "SSS",
"why": "All three corresponding side lengths match, so side-side-side establishes congruence.",
"hint": "Compare the three corresponding sides.",
"ctx": "img/cartoon/truss-bridge.jpg",
"alt": "A cartoon red truss bridge over a river, with diagonal beams between a top beam and the road.",
"diag": "img/word/d/G4-01.svg",
"hpic": null,
"acc": null,
"unit": ""
},
{
"id": "G4-02",
"title": "Symmetric roof framing",
"skill": "HL congruence and CPCTC",
"bu": "4",
"but": "Congruent Triangles",
"les": "5.5",
"q": "A symmetric triangular roof has equal sloping rafters. A vertical support from the peak meets the horizontal base at a right angle. The right half of the base is 9 ft. Using triangle congruence, find the left half and explain.",
"type": "short_text",
"ans": "9 ft; HL, then corresponding sides.",
"why": "The two right triangles share a leg and have equal hypotenuses, so HL proves congruence. Corresponding base segments are equal.",
"hint": "The center support is a shared leg of two right triangles.",
"ctx": "img/cartoon/roof-pitch.jpg",
"alt": "A cartoon peaked roof with a window centered under the peak.",
"diag": "img/word/d/G4-02.svg",
"hpic": "img/word/h/G4-02.svg",
"acc": null,
"unit": ""
},
{
"id": "G5-01",
"title": "Crossing parallel roads",
"skill": "Corresponding angles",
"bu": "5",
"but": "Parallel & Perpendicular Lines",
"les": "3.2",
"q": "Two parallel streets are crossed by a diagonal road. At the upper intersection, the obtuse angle above the street and to the left of the diagonal is 118°. Find the corresponding angle at the lower intersection.",
"type": "numeric",
"ans": "118°",
"why": "Corresponding angles of parallel lines cut by a transversal have equal measure.",
"hint": "Find the angle in the same relative position.",
"ctx": "img/cartoon/diagonal-intersection.jpg",
"alt": "A cartoon view from above of two straight roads side by side and a diagonal road crossing both.",
"diag": "img/word/d/G5-01.svg",
"hpic": null,
"acc": [
118
],
"unit": "degrees"
},
{
"id": "G5-02",
"title": "Perpendicular streets",
"skill": "Perpendicular line angles",
"bu": "5",
"but": "Parallel & Perpendicular Lines",
"les": "3.4",
"q": "Two straight streets meet at a perpendicular intersection. What is the measure of each of the four angles formed?",
"type": "numeric",
"ans": "90°",
"why": "Perpendicular lines intersect to form four right angles.",
"hint": "Perpendicular means meeting at a right angle.",
"ctx": "img/cartoon/street-intersection.jpg",
"alt": "Two streets crossing, seen from straight above.",
"diag": "img/word/d/G5-02.svg",
"hpic": null,
"acc": [
90
],
"unit": "degrees"
},
{
"id": "G6-01",
"title": "Rhombus decoration",
"skill": "Rhombus diagonals",
"bu": "6",
"but": "Special Quadrilaterals",
"les": null,
"q": "A rhombus-shaped decoration has a horizontal diagonal that is bisected by its vertical diagonal. The right half of the horizontal diagonal is 11 cm. Find its full length.",
"type": "numeric",
"ans": "22 cm",
"why": "Diagonals of a rhombus bisect each other. The full diagonal is 11 + 11 = 22 cm.",
"hint": "The two halves of a diagonal have equal lengths.",
"ctx": "img/cartoon/diamond-tile-pattern.jpg",
"alt": "A cartoon patio with blue and tan square tiles set in a diamond pattern.",
"diag": "img/word/d/G6-01.svg",
"hpic": null,
"acc": [
22
],
"unit": "cm"
},
{
"id": "G6-02",
"title": "Trapezoidal tabletop",
"skill": "Trapezoid midsegment",
"bu": "6",
"but": "Special Quadrilaterals",
"les": null,
"q": "A trapezoid-shaped tabletop has parallel sides 10 ft and 18 ft long. A support connects the midpoints of its nonparallel sides. How long is the support?",
"type": "numeric",
"ans": "14 ft",
"why": "The trapezoid midsegment is the average of the bases: (10 + 18) ÷ 2 = 14 ft.",
"hint": "Average the two parallel sides.",
"ctx": "img/cartoon/trapezoid-table.jpg",
"alt": "A wooden table seen from the front at an angle, so the far edge looks shorter.",
"diag": "img/word/d/G6-02.svg",
"hpic": null,
"acc": [
14
],
"unit": "ft"
},
{
"id": "G8-01",
"title": "Flagpole shadow",
"skill": "AA similarity and proportions",
"bu": "8",
"but": "Similarity",
"les": "4.6",
"q": "At the same time on level ground, a 6-ft person casts an 8-ft shadow and a flagpole casts a 20-ft shadow. How tall is the flagpole?",
"type": "numeric",
"ans": "15 ft",
"why": "The shadow triangles are similar because the vertical objects and ground form right angles and the sun angle is the same. 6/8 = h/20, so h = 15 ft.",
"hint": "Match height to height and shadow to shadow.",
"ctx": "img/cartoon/flagpole-person-shadow.jpg",
"alt": "A person standing in a field near a flagpole. Both cast shadows on the grass.",
"diag": "img/word/d/G8-01.svg",
"hpic": "img/word/h/G8-01.svg",
"acc": [
15
],
"unit": "ft"
},
{
"id": "G8-02",
"title": "Enlarging a photograph",
"skill": "Scale factors",
"bu": "8",
"but": "Similarity",
"les": "4.6",
"q": "A small photo is 6 cm tall. An enlargement is 15 cm wide and 12.5 cm tall. What is the width of the small photo?",
"type": "numeric",
"ans": "7.2 cm",
"why": "The scale factor from large to small is 6/12.5 = 0.48. Multiply 15 by 0.48 to get 7.2 cm.",
"hint": "Use corresponding widths and heights.",
"ctx": "img/cartoon/scaled-photographs.jpg",
"alt": "Two cartoon copies of the same mountain photo, one big and one small, on a wooden table.",
"diag": "img/word/d/G8-02.svg",
"hpic": null,
"acc": [
7.2
],
"unit": "cm"
},
{
"id": "G9A-01",
"title": "Ladder reach",
"skill": "Pythagorean theorem",
"bu": "9A",
"but": "Right Triangles",
"les": null,
"q": "A 10-ft ladder rests against a vertical wall with its foot 6 ft from the wall. How high does it reach? Assume level ground.",
"type": "numeric",
"ans": "8 ft",
"why": "The ladder is the hypotenuse: h² + 6² = 10². Thus h² = 64 and h = 8 ft.",
"hint": "The longest side is the ladder, not the wall.",
"ctx": "img/cartoon/ladder-wall.jpg",
"alt": "A ladder leaning against the side of a house on a lawn.",
"diag": "img/word/d/G9A-01.svg",
"hpic": null,
"acc": [
8
],
"unit": "ft"
},
{
"id": "G9A-02",
"title": "Baseball throw",
"skill": "45-45-90 triangles",
"bu": "9A",
"but": "Right Triangles",
"les": null,
"q": "The four bases of a baseball diamond form a square with 90-ft sides. How far is a straight throw from home plate to second base? Give an exact answer in radical form.",
"type": "expression",
"ans": "90√2 ft",
"why": "The diagonal splits the square into two 45-45-90 triangles. Its length is 90√2 ft.",
"hint": "The throw is the diagonal of a square.",
"ctx": "img/cartoon/baseball-diamond.jpg",
"alt": "A cartoon baseball field seen from above, with home plate, three bases, and the pitcher’s mound.",
"diag": "img/word/d/G9A-02.svg",
"hpic": null,
"acc": [
"90sqrt(2)",
"90√2"
],
"unit": "ft",
"val": 127.2792
},
{
"id": "G9B-01",
"title": "Building height",
"skill": "Tangent ratio",
"bu": "9B",
"but": "Right Triangle Trigonometry",
"les": null,
"q": "From a point 40 m horizontally from a building, the angle of elevation to its roof is 30° measured from a point on the ground. Find the building height to the nearest tenth of a meter.",
"type": "numeric",
"ans": "23.1 m",
"why": "tan(30°) = h/40. Therefore h = 40 tan(30°) ≈ 23.1 m.",
"hint": "The known distance is adjacent to the angle; the unknown is opposite.",
"ctx": "img/cartoon/building-observer.jpg",
"alt": "A cartoon person standing on the ground, looking up at the top of a tall building.",
"diag": "img/word/d/G9B-01.svg",
"hpic": null,
"acc": [
23.1
],
"unit": "m"
},
{
"id": "G9B-02",
"title": "Kite string",
"skill": "Sine ratio",
"bu": "9B",
"but": "Right Triangle Trigonometry",
"les": null,
"q": "A taut 50-m kite string forms a 35° angle with the horizontal. How high is the kite above the point where the string is held? Round to the nearest tenth.",
"type": "numeric",
"ans": "28.7 m",
"why": "sin(35°) = h/50. Multiply: 50 sin(35°) ≈ 28.7 m.",
"hint": "The string is the hypotenuse. Height is opposite the angle.",
"ctx": "img/cartoon/flying-kite.jpg",
"alt": "A cartoon kid flying a kite on a long string.",
"diag": "img/word/d/G9B-02.svg",
"hpic": null,
"acc": [
28.7
],
"unit": "m"
},
{
"id": "G10-01",
"title": "Pizza sector",
"skill": "Sector area",
"bu": "10",
"but": "Circles",
"les": null,
"q": "A circular pizza has a radius of 12 in. A slice represents a 90° sector. What is the exact area of the slice?",
"type": "expression",
"ans": "36π in²",
"why": "The slice is 90/360 = 1/4 of the circle. Its area is (1/4)π(12²) = 36π in².",
"hint": "A 90° sector is one-quarter of the circle.",
"ctx": "img/cartoon/pizza-slice.jpg",
"alt": "A pizza cut into 8 equal slices with one slice pulled out.",
"diag": "img/word/d/G10-01.svg",
"hpic": "img/word/h/G10-01.svg",
"acc": [
"36pi",
"36π"
],
"unit": "in²",
"val": 113.0973
},
{
"id": "G10-02",
"title": "Wheel and pavement",
"skill": "Radius perpendicular to tangent",
"bu": "10",
"but": "Circles",
"les": null,
"q": "Model a bicycle wheel as a perfect circle touching a straight, level pavement line at one point. What angle does the radius to the contact point form with the pavement?",
"type": "numeric",
"ans": "90°",
"why": "A tangent to a circle is perpendicular to the radius drawn to its point of tangency.",
"hint": "The pavement is tangent to the idealized wheel.",
"ctx": "img/cartoon/bicycle-wheel.jpg",
"alt": "A bicycle wheel with thin spokes going out from the hub in the middle.",
"diag": "img/word/d/G10-02.svg",
"hpic": "img/word/h/G10-02.svg",
"acc": [
90
],
"unit": "degrees"
},
{
"id": "G11-01",
"title": "L-shaped pool",
"skill": "Composite area",
"bu": "11",
"but": "Area",
"les": "1.4",
"q": "An L-shaped pool has an overall width of 12 m and an overall height of 10 m. The missing upper-right rectangle is 5 m wide and 5 m tall. Find the area of the water surface.",
"type": "numeric",
"ans": "95 m²",
"why": "Subtract the missing 25 m² rectangle from 12 × 10 = 120 m². Or add 7 × 5 and 12 × 5. Both give 95 m².",
"hint": "Split the pool into two rectangles, or subtract the missing corner from the outer rectangle.",
"ctx": "img/word/l-shaped-pool.jpg",
"alt": "A cartoon L-shaped swimming pool seen from above.",
"diag": "img/word/d/G11-01.svg",
"hpic": "img/word/h/G11-01.svg",
"acc": [
95
],
"unit": "m²",
"pre": {
"q": "Which simpler shapes can you use to find the pool area?",
"o": [
"Two rectangles",
"One circle and one triangle",
"Two circles"
],
"c": 0
}
},
{
"id": "G11-02",
"title": "Garden walkway",
"skill": "Area by subtraction",
"bu": "11",
"but": "Area",
"les": "1.4",
"q": "A rectangular garden and its surrounding path together measure 16 m by 10 m. The path is 2 m wide on every side. Find the area of just the path.",
"type": "numeric",
"ans": "88 m²",
"why": "The inner garden is (16−4) by (10−4) = 12 by 6. Subtract 72 from 160 to get 88 m².",
"hint": "Subtract twice the path width from each outside dimension.",
"ctx": "img/cartoon/garden-walkway.jpg",
"alt": "A cartoon rectangular flower bed with a stone walkway all the way around it, seen from above.",
"diag": "img/word/d/G11-02.svg",
"hpic": "img/word/h/G11-02.svg",
"acc": [
88
],
"unit": "m²",
"pre": {
"q": "Which region must be subtracted from the whole rectangle?",
"o": [
"The inner garden",
"The outer rectangle",
"A semicircle"
],
"c": 0
}
},
{
"id": "G11-03",
"title": "Arched window",
"skill": "Composite area",
"bu": "11",
"but": "Area",
"les": "1.4",
"q": "An arched window consists of a rectangle 6 ft wide and 4 ft high, topped by a semicircle whose diameter is 6 ft. Find the total area to the nearest tenth.",
"type": "numeric",
"ans": "38.1 ft²",
"why": "Rectangle: 24 ft². Semicircle: ½π(3²) = 4.5π ft². Total ≈ 38.1 ft².",
"hint": "The semicircle radius is half the rectangle width.",
"ctx": "img/cartoon/arched-window.jpg",
"alt": "A cartoon window shaped like a rectangle with a half circle on top.",
"diag": "img/word/d/G11-03.svg",
"hpic": "img/word/h/G11-03.svg",
"acc": [
38.1
],
"unit": "ft²",
"pre": {
"q": "What two shapes form the window?",
"o": [
"Rectangle and semicircle",
"Rectangle and triangle",
"Two semicircles"
],
"c": 0
}
},
{
"id": "G11-04",
"title": "Running track infield",
"skill": "Rectangle and semicircles",
"bu": "11",
"but": "Area",
"les": "1.4",
"q": "A stadium-shaped infield has two straight sides each 80 m long, joined by two semicircular ends of diameter 50 m. Find the total enclosed area to the nearest square meter.",
"type": "numeric",
"ans": "5,963 m²",
"why": "Rectangle: 80×50=4,000. Two semicircles form one circle of radius 25: 625π. Total ≈ 5,963 m².",
"hint": "Combine the two semicircles into one full circle.",
"ctx": "img/cartoon/running-track.jpg",
"alt": "A cartoon running track seen from above: two straight sides joined by two curved ends, with several lanes.",
"diag": "img/word/d/G11-04.svg",
"hpic": "img/word/h/G11-04.svg",
"acc": [
5963
],
"unit": "m²",
"pre": {
"q": "The two semicircular ends together have the area of what shape?",
"o": [
"One circle",
"Two circles",
"One triangle"
],
"c": 0
}
},
{
"id": "G12-01",
"title": "Wrapping a box",
"skill": "Surface area and nets",
"bu": "12",
"but": "Surface Area & Volume",
"les": null,
"q": "A closed rectangular shipping box measures 12 in long, 8 in wide, and 5 in high. Ignoring overlap, how much wrapping paper is needed to cover all six faces?",
"type": "numeric",
"ans": "392 in²",
"why": "Surface area = 2(12×8 + 12×5 + 8×5) = 2(96 + 60 + 40) = 392 in².",
"hint": "Unfold the box into six faces. The net groups matching pairs by color.",
"ctx": "img/cartoon/cardboard-box.jpg",
"alt": "A closed cardboard box on a gray floor.",
"diag": "img/word/d/G12-01.svg",
"hpic": "img/word/h/G12-01.svg",
"acc": [
392
],
"unit": "in²",
"pre": {
"q": "How many pairs of opposite congruent faces does the box have?",
"o": [
"Three",
"Two",
"Six"
],
"c": 0
}
},
{
"id": "G12-02",
"title": "Round water tank",
"skill": "Cylinder volume",
"bu": "12",
"but": "Surface Area & Volume",
"les": null,
"q": "An ideal cylindrical above-ground pool has radius 4 m and a constant water depth of 1.5 m. Find its water volume to the nearest tenth of a cubic meter.",
"type": "numeric",
"ans": "75.4 m³",
"why": "Volume = πr²h = π(4²)(1.5) = 24π ≈ 75.4 m³.",
"hint": "Multiply the circular base area by the water depth.",
"ctx": "img/cartoon/above-ground-pool.jpg",
"alt": "A cartoon round above-ground swimming pool in a backyard.",
"diag": "img/word/d/G12-02.svg",
"hpic": null,
"acc": [
75.4
],
"unit": "m³"
},
{
"id": "G12-03",
"title": "Grain silo",
"skill": "Composite volume",
"bu": "12",
"but": "Surface Area & Volume",
"les": null,
"q": "A grain silo is modeled as a cylinder of radius 3 m and height 10 m, topped by a cone with the same radius and a height of 6 m. If both parts can be filled, find its total volume to the nearest tenth.",
"type": "numeric",
"ans": "339.3 m³",
"why": "Cylinder: π(3²)(10) = 90π. Cone: (1/3)π(3²)(6) = 18π. Total = 108π ≈ 339.3 m³.",
"hint": "Separate the silo into a cylinder and a cone; both have the same radius.",
"ctx": "img/cartoon/grain-silo.jpg",
"alt": "A cartoon metal grain silo with ring bands around it and a ladder, next to a red barn and a cornfield.",
"diag": "img/word/d/G12-03.svg",
"hpic": "img/word/h/G12-03.svg",
"acc": [
339.3
],
"unit": "m³",
"pre": {
"q": "Which two solids make up this model of the silo?",
"o": [
"Cylinder and cone",
"Sphere and cube",
"Two cones"
],
"c": 0
}
},
{
"id": "G12-04",
"title": "Ice cream cone",
"skill": "Cone and hemisphere volume",
"bu": "12",
"but": "Surface Area & Volume",
"les": null,
"q": "Model an ice cream treat as a filled cone of radius 3 cm and height 8 cm plus exactly one hemisphere of radius 3 cm above it. Find the total volume to the nearest tenth.",
"type": "numeric",
"ans": "131.9 cm³",
"why": "Cone: (1/3)π(3²)(8) = 24π. Hemisphere: (2/3)π(3³) = 18π. Total = 42π ≈ 131.9 cm³.",
"hint": "The scoop in this mathematical model is half a sphere, not a full sphere.",
"ctx": "img/cartoon/ice-cream-cone.jpg",
"alt": "A cartoon ice cream cone with a round scoop on top.",
"diag": "img/word/d/G12-04.svg",
"hpic": "img/word/h/G12-04.svg",
"acc": [
131.9
],
"unit": "cm³",
"pre": {
"q": "Which solid models the scoop in this problem?",
"o": [
"Hemisphere",
"Cylinder",
"Full sphere"
],
"c": 0
}
}
];

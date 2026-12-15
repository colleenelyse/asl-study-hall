/* Real-World Word Problems for lesson 3.7 (crook problems) and Unit 7 (quadrilaterals), 2026-12-14. Data only; words.js draws the page.
   Load after words-data.js and before words.js. Diagrams: img/word/d/ID.svg, hints: img/word/h/ID.svg. Photos: img/real (stop sign and honeycomb: img/cartoon).
   Also lessons 2.1, 2.2, and 5.9 (teacher batch geometry-confirmed-course-gaps-01: those diagrams and hints come from the batch; 2.2 has no photo, so its diagram is the picture too). */
GEO.wordProblems = (GEO.wordProblems || []).concat([
 {
  "id": "G3-7-01",
  "title": "Bent brick path",
  "skill": "Crook problems",
  "bu": "3",
  "but": "Parallel and Perpendicular Lines",
  "les": "3.7",
  "q": "Two straight paths across a park are parallel. A brick path connects them and makes one sharp bend between them. The top piece of the brick path makes a 30° angle with the top path, and the bottom piece makes a 50° angle with the bottom path (both angles open toward the bend). What is the angle at the bend?",
  "type": "numeric",
  "ans": "80°",
  "why": "Draw a helper line through the bend, parallel to the two paths. Each piece of the bend copies one of the outer angles. Reason: If lines are ∥, then alternate interior angles are ≅. Then add the pieces (Angle Addition Postulate): 30 + 50 = 80°.",
  "hint": "Crook rule: the bend = the top angle + the bottom angle. The hint picture shows the helper line that makes it work.",
  "ctx": "img/real/crook-bike-path.jpg",
  "alt": "Seen from above: two straight gray paths across a lawn, joined by a red brick path that bends to a sharp point between them.",
  "diag": "img/word/d/G3-7-01.svg",
  "hpic": "img/word/h/G3-7-01.svg",
  "acc": [
   80
  ],
  "unit": "degrees",
  "pre": {
   "q": "What line should you draw first?",
   "o": [
    "A line through the bend, parallel to the two paths",
    "A line from the bend straight down to the bottom path",
    "A line that connects the two ends of the brick path"
   ],
   "c": 0
  }
 },
 {
  "id": "G3-7-02",
  "title": "Wall rack rail",
  "skill": "Crook problems with x",
  "bu": "3",
  "but": "Parallel and Perpendicular Lines",
  "les": "3.7",
  "q": "A metal rail with one bend is attached between two parallel shelves. The rail makes a (2x + 6)° angle with the top shelf and a 39° angle with the bottom shelf, and the angle at the bend is (5x)°. Solve for x. What is the angle at the bend?",
  "type": "numeric",
  "ans": "75° (x = 15)",
  "why": "Crook rule: top + bottom = bend, because if lines are ∥, then alternate interior angles are ≅. So (2x + 6) + 39 = 5x. That gives 2x + 45 = 5x, so 45 = 3x and x = 15. The bend is 5(15) = 75°. Check: the top angle is 2(15) + 6 = 36°, and 36 + 39 = 75. ✓",
  "hint": "Write top + bottom = bend as an equation, solve for x, then put x back into (5x)°.",
  "ctx": "img/real/bent-handrail.jpg",
  "alt": "A metal rail bent into a sharp point, attached between two parallel wooden shelves on a white wall.",
  "diag": "img/word/d/G3-7-02.svg",
  "hpic": "img/word/h/G3-7-02.svg",
  "acc": [
   75
  ],
  "unit": "degrees",
  "pre": {
   "q": "Which equation matches the crook rule?",
   "o": [
    "(2x + 6) + 39 = 5x",
    "(2x + 6) + 39 + 5x = 180",
    "(2x + 6) = 39"
   ],
   "c": 0
  }
 },
 {
  "id": "G3-7-03",
  "title": "Rail with a wide angle",
  "skill": "Crook problems and linear pairs",
  "bu": "3",
  "but": "Parallel and Perpendicular Lines",
  "les": "3.7",
  "q": "Another rail with one bend sits between two parallel shelves. At the top shelf, the angle on the OUTSIDE of the rail (the side away from the bend) is 135°. At the bottom shelf, the angle that opens toward the bend is 38°. What is the angle at the bend?",
  "type": "numeric",
  "ans": "83°",
  "why": "The 135° angle is on the wrong side of the rail, so find its partner first. If two angles form a linear pair, then they are supplementary: 180 − 135 = 45°. Now use the crook rule (if lines are ∥, then alternate interior angles are ≅): 45 + 38 = 83°.",
  "hint": "A given angle that looks big is on the other side. Find its supplement (180 − 135) before you add.",
  "ctx": "img/real/bent-handrail.jpg",
  "alt": "A metal rail bent into a sharp point, attached between two parallel wooden shelves on a white wall.",
  "diag": "img/word/d/G3-7-03.svg",
  "hpic": "img/word/h/G3-7-03.svg",
  "acc": [
   83
  ],
  "unit": "degrees",
  "pre": {
   "q": "What should you do with the 135° angle first?",
   "o": [
    "Subtract it from 180°",
    "Add it to 38°",
    "Divide it by 2"
   ],
   "c": 0
  }
 },
 {
  "id": "G3-7-04",
  "title": "Copper pipe elbow",
  "skill": "Crook problems, working backward",
  "bu": "3",
  "but": "Parallel and Perpendicular Lines",
  "les": "3.7",
  "q": "Two straight pipes on a wall are parallel. A copper pipe connects them with one elbow. The angle at the elbow is 92°, and the upper piece makes a 37° angle with the upper pipe. What angle does the lower piece make with the lower pipe?",
  "type": "numeric",
  "ans": "55°",
  "why": "Crook rule: top + bottom = bend, because if lines are ∥, then alternate interior angles are ≅. So 37 + x = 92, and x = 92 − 37 = 55°.",
  "hint": "You know the whole bend and one piece. Subtract to find the other piece.",
  "ctx": "img/real/crook-pipe.jpg",
  "alt": "Two straight black pipes run left to right on a gray wall; a copper pipe with one elbow connects them.",
  "diag": "img/word/d/G3-7-04.svg",
  "hpic": "img/word/h/G3-7-04.svg",
  "acc": [
   55
  ],
  "unit": "degrees",
  "pre": {
   "q": "The 92° elbow is made of which two pieces?",
   "o": [
    "The top angle and the bottom angle",
    "The top angle and 90°",
    "Two equal halves of 46°"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-01",
  "title": "Green panel edges",
  "skill": "Opposite sides of a parallelogram",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.1",
  "q": "A flat panel is shaped like a parallelogram. Its top edge measures (3x + 5) cm and its bottom edge measures (5x − 9) cm. Solve for x. How long is the top edge?",
  "type": "numeric",
  "ans": "26 cm (x = 7)",
  "why": "If parallelogram, then opposite sides are ≅. So 3x + 5 = 5x − 9. Subtract 3x: 5 = 2x − 9. Add 9: 14 = 2x, so x = 7. Top edge: 3(7) + 5 = 26 cm. Check: 5(7) − 9 = 26. ✓",
  "hint": "The top and bottom edges are opposite sides. Set them equal and solve.",
  "ctx": "img/real/parallelogram-panel.jpg",
  "alt": "A flat green panel shaped like a slanted parallelogram, lying on light wood.",
  "diag": "img/word/d/G7-01.svg",
  "hpic": "img/word/h/G7-01.svg",
  "acc": [
   26
  ],
  "unit": "cm",
  "pre": {
   "q": "Which sides of a parallelogram are always ≅?",
   "o": [
    "Opposite sides",
    "Sides that share a corner",
    "All four sides"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-02",
  "title": "Panel corners",
  "skill": "Consecutive angles of a parallelogram",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.1",
  "q": "The same panel has a sharp corner at the bottom left that measures (2x + 8)°. The corner next to it at the bottom right measures (4x − 2)°. Solve for x. What is the measure of the bottom-right corner?",
  "type": "numeric",
  "ans": "114° (x = 29)",
  "why": "If parallelogram, then consecutive angles are supplementary. So (2x + 8) + (4x − 2) = 180. That gives 6x + 6 = 180, so 6x = 174 and x = 29. Bottom right: 4(29) − 2 = 114°. Check: 2(29) + 8 = 66, and 66 + 114 = 180. ✓",
  "hint": "The two corners share the bottom side, so they are consecutive angles. Add them and set the sum equal to 180.",
  "ctx": "img/real/parallelogram-panel.jpg",
  "alt": "A flat green panel shaped like a slanted parallelogram, lying on light wood.",
  "diag": "img/word/d/G7-02.svg",
  "hpic": "img/word/h/G7-02.svg",
  "acc": [
   114
  ],
  "unit": "degrees",
  "pre": {
   "q": "These two corners share a side. What do they add to?",
   "o": [
    "180°",
    "360°",
    "90°"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-03",
  "title": "Painting a parking space",
  "skill": "Diagonals of a parallelogram",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.1",
  "q": "One slanted parking space is a parallelogram ABCD. A painter snaps chalk lines along both diagonals, which cross at E. AE = (x + 1.2) m and EC = (2x − 0.8) m. How long is the whole diagonal AC?",
  "type": "numeric",
  "ans": "6.4 m (x = 2)",
  "why": "If parallelogram, then the diagonals bisect each other, so AE = EC. x + 1.2 = 2x − 0.8 gives 2 = x. AE = 2 + 1.2 = 3.2 m, so AC = 2 × 3.2 = 6.4 m.",
  "hint": "E is the midpoint of AC. Set AE equal to EC, then double one half.",
  "ctx": "img/real/slanted-parking.jpg",
  "alt": "Seen from above: a row of slanted parking spaces painted with white lines on dark pavement.",
  "diag": "img/word/d/G7-03.svg",
  "hpic": "img/word/h/G7-03.svg",
  "acc": [
   6.4
  ],
  "unit": "m",
  "pre": {
   "q": "What do the diagonals of a parallelogram always do?",
   "o": [
    "Bisect each other",
    "Make right angles",
    "Have the same length"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-04",
  "title": "Squaring a picture frame",
  "skill": "Diagonals of a rectangle",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.2",
  "q": "A framer checks a rectangular frame ABCD by measuring both diagonals. AC = (4x − 6) in and BD = (2x + 14) in. The diagonals cross at E. How far is E from corner A?",
  "type": "numeric",
  "ans": "17 in (x = 10, AC = 34 in)",
  "why": "If rectangle, then diagonals are ≅: 4x − 6 = 2x + 14, so 2x = 20 and x = 10. AC = 4(10) − 6 = 34 in. If parallelogram, then the diagonals bisect each other, so AE = 34 ÷ 2 = 17 in.",
  "hint": "Two steps: set the diagonals equal to find x, then take half of a diagonal.",
  "ctx": "img/real/rectangle-picture-frame.jpg",
  "alt": "An empty rectangular wooden picture frame hanging on a white wall.",
  "diag": "img/word/d/G7-04.svg",
  "hpic": "img/word/h/G7-04.svg",
  "acc": [
   17
  ],
  "unit": "in",
  "pre": {
   "q": "Which two rectangle facts do you need?",
   "o": [
    "The diagonals are ≅, and they bisect each other",
    "The diagonals are ⊥, and the sides are ≅",
    "All four sides are ≅"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-05",
  "title": "Barn door brace",
  "skill": "Right angles of a rectangle",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.2",
  "q": "A rectangular barn door has a wooden brace from the bottom-left corner to the top-right corner. At the bottom-left corner, the brace makes a (2x + 3)° angle with the bottom of the door and a (x + 12)° angle with the left side. Solve for x. What angle does the brace make with the left side?",
  "type": "numeric",
  "ans": "37° (x = 25)",
  "why": "If rectangle, then all angles are right angles, so the two pieces of the corner add to 90°. (2x + 3) + (x + 12) = 90 gives 3x + 15 = 90, so 3x = 75 and x = 25. With the side: 25 + 12 = 37°. Check: 2(25) + 3 = 53, and 53 + 37 = 90. ✓",
  "hint": "The brace splits one corner of a rectangle. What does every rectangle corner measure?",
  "ctx": "img/real/barn-door-brace.jpg",
  "alt": "A green rectangular sliding barn door on a black track, with one wooden brace running corner to corner.",
  "diag": "img/word/d/G7-05.svg",
  "hpic": "img/word/h/G7-05.svg",
  "acc": [
   37
  ],
  "unit": "degrees",
  "pre": {
   "q": "What do the two pieces of the corner add to?",
   "o": [
    "90°",
    "180°",
    "360°"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-06",
  "title": "Brace at the top corner",
  "skill": "Rectangles and alternate interior angles",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.2",
  "q": "On another rectangular barn door, the brace makes a 54° angle with the bottom edge at the bottom-left corner. What angle does the same brace make with the top edge at the top-right corner?",
  "type": "numeric",
  "ans": "54°",
  "why": "If parallelogram (a rectangle is one), then opposite sides are ∥, so the top and bottom edges are parallel. The brace crosses both. If lines are ∥, then alternate interior angles are ≅, so the angle is 54°.",
  "hint": "The top and bottom edges are parallel, and the brace is a transversal. Look for the Z shape.",
  "ctx": "img/real/barn-door-brace.jpg",
  "alt": "A green rectangular sliding barn door on a black track, with one wooden brace running corner to corner.",
  "diag": "img/word/d/G7-06.svg",
  "hpic": "img/word/h/G7-06.svg",
  "acc": [
   54
  ],
  "unit": "degrees",
  "pre": {
   "q": "How are the two angles related?",
   "o": [
    "Alternate interior angles",
    "A linear pair",
    "Vertical angles"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-07",
  "title": "What size TV?",
  "skill": "Rectangle diagonal (Pythagorean theorem)",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.2",
  "q": "TV sizes are measured along the diagonal of the screen. A rectangular screen is 48 inches wide and 27 inches tall. To the nearest inch, what size is the TV?",
  "type": "numeric",
  "ans": "55 in",
  "why": "If rectangle, then all angles are right angles, so a diagonal makes a right triangle with the width and height. d² = 48² + 27² = 2304 + 729 = 3033, so d = √3033 ≈ 55.1. It is a 55-inch TV.",
  "hint": "The diagonal is the hypotenuse of a right triangle with legs 48 and 27.",
  "ctx": "img/real/tv-screen.jpg",
  "alt": "A flat black TV screen on a light wall, seen straight on.",
  "diag": "img/word/d/G7-07.svg",
  "hpic": "img/word/h/G7-07.svg",
  "acc": [
   55,
   55.1
  ],
  "unit": "in",
  "pre": {
   "q": "Which tool finds the diagonal?",
   "o": [
    "The Pythagorean theorem",
    "The crook rule",
    "Adding the width and height"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-08",
  "title": "Blue tile edge",
  "skill": "Diagonals of a rhombus",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.3",
  "q": "A glazed tile is a rhombus. Its diagonals are 16 cm and 12 cm long. How long is each side of the tile?",
  "type": "numeric",
  "ans": "10 cm",
  "why": "If parallelogram, then the diagonals bisect each other, so the halves are 8 cm and 6 cm. If rhombus, then the diagonals are ⊥, so the halves are the legs of a right triangle. Side = √(8² + 6²) = √100 = 10 cm.",
  "hint": "Cut both diagonals in half. The halves meet at a right angle and make a right triangle with one side of the tile.",
  "ctx": "img/real/rhombus-mosaic.jpg",
  "alt": "One blue glazed tile shaped like a tall rhombus on a cream stone wall.",
  "diag": "img/word/d/G7-08.svg",
  "hpic": "img/word/h/G7-08.svg",
  "acc": [
   10
  ],
  "unit": "cm",
  "pre": {
   "q": "Where the diagonals cross, what angle do they make?",
   "o": [
    "90°",
    "45°",
    "It depends on the tile"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-09",
  "title": "Top point of the tile",
  "skill": "Rhombus diagonals bisect the angles",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.3",
  "q": "Another tall rhombus tile has its long diagonal drawn from the top corner to the bottom corner. At the top corner, the diagonal makes a (3x + 2)° angle with one side and a (5x − 14)° angle with the other side. Solve for x. What does the whole top corner measure?",
  "type": "numeric",
  "ans": "52° (x = 8)",
  "why": "If rhombus, then the diagonals bisect the angles, so the two pieces are ≅. 3x + 2 = 5x − 14 gives 16 = 2x, so x = 8. Each piece is 3(8) + 2 = 26°, and the whole corner is 2 × 26 = 52°.",
  "hint": "The diagonal cuts the top corner into two equal pieces. Set them equal, then double one piece.",
  "ctx": "img/real/rhombus-mosaic.jpg",
  "alt": "One blue glazed tile shaped like a tall rhombus on a cream stone wall.",
  "diag": "img/word/d/G7-09.svg",
  "hpic": "img/word/h/G7-09.svg",
  "acc": [
   52
  ],
  "unit": "degrees",
  "pre": {
   "q": "How are the two pieces of the top corner related?",
   "o": [
    "They are ≅",
    "They add to 90°",
    "They add to 180°"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-10",
  "title": "Diamond road sign",
  "skill": "Diagonals of a square",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.3",
  "q": "A diamond road sign is a square turned on its corner. Its vertical diagonal is (5x − 6) inches and its horizontal diagonal is (3x + 18) inches. Solve for x. How long is the horizontal diagonal?",
  "type": "numeric",
  "ans": "54 in (x = 12)",
  "why": "A square is a rectangle. If square, then the diagonals are ≅: 5x − 6 = 3x + 18, so 2x = 24 and x = 12. Horizontal diagonal: 3(12) + 18 = 54 in. Check: 5(12) − 6 = 54. ✓",
  "hint": "A square has every rectangle property. What is true about the diagonals of a rectangle?",
  "ctx": "img/real/diamond-sign.jpg",
  "alt": "A blank yellow diamond-shaped road sign on a metal post against a blue sky.",
  "diag": "img/word/d/G7-10.svg",
  "hpic": "img/word/h/G7-10.svg",
  "acc": [
   54
  ],
  "unit": "in",
  "pre": {
   "q": "Why are the two diagonals of the sign equal?",
   "o": [
    "A square is a rectangle, and rectangle diagonals are ≅",
    "A square is a kite",
    "Any rhombus has ≅ diagonals"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-11",
  "title": "Corner to corner on a mat",
  "skill": "Square diagonal (exact answer)",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.3",
  "q": "A square floor mat is 36 inches on each side. How long is the diagonal from one corner to the opposite corner? Give the exact answer.",
  "type": "expression",
  "ans": "36√2 in (about 50.9 in)",
  "why": "If square, then all angles are right angles, so the diagonal is the hypotenuse of a right triangle with legs 36 and 36. d² = 36² + 36² = 2 · 36², so d = 36√2 ≈ 50.9 in. (It is a 45°-45°-90° triangle: hypotenuse = leg · √2.)",
  "hint": "The diagonal cuts the square into two 45°-45°-90° triangles. The hypotenuse is leg × √2.",
  "ctx": "img/real/square-floor-mat.jpg",
  "alt": "A dark green square mat on a light wood floor, seen from above.",
  "diag": "img/word/d/G7-11.svg",
  "hpic": "img/word/h/G7-11.svg",
  "acc": [
   "36√2"
  ],
  "unit": "in",
  "val": 50.91,
  "pre": {
   "q": "What kind of triangle does the diagonal make?",
   "o": [
    "45°-45°-90°",
    "30°-60°-90°",
    "Equilateral"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-12",
  "title": "Square garden bed",
  "skill": "Sides of a square",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.3",
  "q": "A raised garden bed is a square. One side measures (2x + 1) ft and the side next to it measures (3x − 2) ft. Solve for x. How many feet of edging go all the way around the bed?",
  "type": "numeric",
  "ans": "28 ft (x = 3, each side 7 ft)",
  "why": "If square, then all four sides are ≅. 2x + 1 = 3x − 2 gives 3 = x. Each side is 2(3) + 1 = 7 ft, so the perimeter is 4 × 7 = 28 ft.",
  "hint": "Set the two side labels equal to find x. Then multiply one side by 4.",
  "ctx": "img/real/square-garden-bed.jpg",
  "alt": "A square wooden raised garden bed with a few small plants, on green grass, seen from above.",
  "diag": "img/word/d/G7-12.svg",
  "hpic": "img/word/h/G7-12.svg",
  "acc": [
   28
  ],
  "unit": "ft",
  "pre": {
   "q": "Which sides of a square are ≅?",
   "o": [
    "All four sides",
    "Only opposite sides",
    "Only sides that share a corner"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-13",
  "title": "Kite corners",
  "skill": "Angles of a kite",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.4",
  "q": "A toy kite has two short top sides that are ≅ and two long bottom sides that are ≅. The top corner is 96° and the bottom corner is 46°. What does each of the two side corners measure?",
  "type": "numeric",
  "ans": "109°",
  "why": "If kite, then one pair of opposite angles is ≅: the two side corners, where a short side meets a long side. The angles of any quadrilateral add to 360°. 360 − 96 − 46 = 218, and 218 ÷ 2 = 109°. Check: 96 + 46 + 109 + 109 = 360. ✓",
  "hint": "Subtract the two known corners from 360°, then split what is left equally between the two side corners.",
  "ctx": "img/real/toy-kite-frame.jpg",
  "alt": "A blue diamond kite lying on a wood floor, seen from above, with a long stick and a shorter cross stick.",
  "diag": "img/word/d/G7-13.svg",
  "hpic": "img/word/h/G7-13.svg",
  "acc": [
   109
  ],
  "unit": "degrees",
  "pre": {
   "q": "Which two corners of the kite are ≅?",
   "o": [
    "The two side corners",
    "The top and bottom corners",
    "None of them"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-14",
  "title": "Tape around the kite",
  "skill": "Kite diagonals and side lengths",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.4",
  "q": "A toy kite has a long stick and a cross stick that meet at right angles. The cross stick is 24 inches long, and the long stick cuts it in half. The long stick is split into 9 inches above the cross stick and 35 inches below it. How much tape is needed to go once around the edge of the kite?",
  "type": "numeric",
  "ans": "104 in",
  "why": "If kite, then the diagonals are ⊥, and the long diagonal cuts the cross stick into 12 in and 12 in. Top sides: √(9² + 12²) = √225 = 15 in. Bottom sides: √(35² + 12²) = √1369 = 37 in. Perimeter: 15 + 15 + 37 + 37 = 104 in.",
  "hint": "Each side of the kite is the hypotenuse of a right triangle. Use 12 (half of 24) as one leg every time.",
  "ctx": "img/real/toy-kite-frame.jpg",
  "alt": "A blue diamond kite lying on a wood floor, seen from above, with a long stick and a shorter cross stick.",
  "diag": "img/word/d/G7-14.svg",
  "hpic": "img/word/h/G7-14.svg",
  "acc": [
   104
  ],
  "unit": "in",
  "pre": {
   "q": "How long is each half of the cross stick?",
   "o": [
    "12 inches",
    "24 inches",
    "9 inches"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-15",
  "title": "Gold kite ornament",
  "skill": "Kite angles with x",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.4",
  "q": "A kite-shaped ornament has a top corner of 112°. Its left side corner is (6x + 7)° and its right side corner is (4x + 39)°. Solve for x. What does the bottom corner measure?",
  "type": "numeric",
  "ans": "42° (x = 16)",
  "why": "If kite, then one pair of opposite angles is ≅, so the side corners are equal: 6x + 7 = 4x + 39, so 2x = 32 and x = 16. Each side corner is 6(16) + 7 = 103°. The angles of a quadrilateral add to 360°: 360 − 112 − 103 − 103 = 42°.",
  "hint": "First set the two side corners equal to find x. Then use the 360° total.",
  "ctx": "img/real/kite-pendant.jpg",
  "alt": "A gold kite-shaped ornament with a flower design, on cream fabric.",
  "diag": "img/word/d/G7-15.svg",
  "hpic": "img/word/h/G7-15.svg",
  "acc": [
   42
  ],
  "unit": "degrees",
  "pre": {
   "q": "What should you do first?",
   "o": [
    "Set the two side corners equal",
    "Set the top corner equal to the bottom corner",
    "Add all three labels and set them equal to 180"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-16",
  "title": "Classroom table corners",
  "skill": "Base angles of an isosceles trapezoid",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.5",
  "q": "A classroom table top is an isosceles trapezoid. The bottom-left corner is (2x + 7)° and the bottom-right corner is (3x − 20)°. Solve for x. What does the top-left corner measure?",
  "type": "numeric",
  "ans": "119° (x = 27)",
  "why": "If isosceles trapezoid, then lower base angles are ≅: 2x + 7 = 3x − 20, so x = 27 and each lower angle is 2(27) + 7 = 61°. If trapezoid, then upper and lower base angles are supplementary (along the same leg): 180 − 61 = 119°.",
  "hint": "Two steps: the bottom corners are ≅, then the top-left and bottom-left corners add to 180°.",
  "ctx": "img/real/trapezoid-classroom-table.jpg",
  "alt": "A wooden classroom table top shaped like a trapezoid, seen from above on a gray tile floor.",
  "diag": "img/word/d/G7-16.svg",
  "hpic": "img/word/h/G7-16.svg",
  "acc": [
   119
  ],
  "unit": "degrees",
  "pre": {
   "q": "How are the two bottom corners related?",
   "o": [
    "They are ≅",
    "They add to 180°",
    "They add to 90°"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-17",
  "title": "Flower pot ribbon",
  "skill": "Diagonals of an isosceles trapezoid",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.5",
  "q": "From the side, a flower pot is an isosceles trapezoid. A florist wraps ribbon along both diagonals of that side. One diagonal is (3x − 4) inches and the other is (x + 10) inches. Solve for x. How long is each diagonal?",
  "type": "numeric",
  "ans": "17 in (x = 7)",
  "why": "If isosceles trapezoid, then the diagonals are ≅. 3x − 4 = x + 10 gives 2x = 14, so x = 7. Each diagonal is 7 + 10 = 17 in. Check: 3(7) − 4 = 17. ✓",
  "hint": "The legs of the pot are ≅, so its two diagonals are ≅ too. Set them equal.",
  "ctx": "img/real/trapezoid-flower-pot.jpg",
  "alt": "A terracotta flower pot with a green plant, seen from the side: wide at the top and narrower at the bottom.",
  "diag": "img/word/d/G7-17.svg",
  "hpic": "img/word/h/G7-17.svg",
  "acc": [
   17
  ],
  "unit": "in",
  "pre": {
   "q": "What is true about the diagonals of an isosceles trapezoid?",
   "o": [
    "They are ≅",
    "They are ⊥",
    "They bisect each other"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-18",
  "title": "Garden frame rail",
  "skill": "Trapezoid angles and parallel rails",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.5",
  "q": "A wooden frame against a wall is a trapezoid with the top and bottom rails parallel. A middle rail is parallel to both. Along the left side, the bottom corner is (2x + 4)° and the top corner is (4x − 4)°. What angle does the left side make with the middle rail, measured above the middle rail on the inside of the frame?",
  "type": "numeric",
  "ans": "64° (x = 30)",
  "why": "If trapezoid, then upper and lower base angles are supplementary: (2x + 4) + (4x − 4) = 180, so 6x = 180 and x = 30. The bottom corner is 2(30) + 4 = 64°. The middle rail is ∥ to the bottom rail, and the left side crosses both. If lines are ∥, then corresponding angles are ≅, so the angle above the middle rail is 64°.",
  "hint": "Find x from the two corners on the left side (they add to 180°). Then the angle above the middle rail is in the same position as the bottom corner.",
  "ctx": "img/real/trapezoid-fence-midsegment.jpg",
  "alt": "A wooden trapezoid-shaped frame against a white wall, with a middle rail halfway up.",
  "diag": "img/word/d/G7-18.svg",
  "hpic": "img/word/h/G7-18.svg",
  "acc": [
   64
  ],
  "unit": "degrees",
  "pre": {
   "q": "The two corners on the left side add to what?",
   "o": [
    "180°",
    "360°",
    "90°"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-19",
  "title": "School stage floor",
  "skill": "Angles of an isosceles trapezoid",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.5",
  "q": "A stage floor is an isosceles trapezoid: the back edge (by the curtain) and the front edge are parallel, and the two slanted sides are ≅. The back-left corner is (3x + 10)° and the front-left corner is (x + 30)°. Solve for x. What does the front-right corner measure?",
  "type": "numeric",
  "ans": "65° (x = 35)",
  "why": "If trapezoid, then upper and lower base angles are supplementary: (3x + 10) + (x + 30) = 180, so 4x = 140 and x = 35. Front-left: 35 + 30 = 65°. If isosceles trapezoid, then lower base angles are ≅, so the front-right corner is also 65°.",
  "hint": "The two left corners share a leg, so they add to 180°. Then the two front corners are ≅.",
  "ctx": "img/real/stage-apron.jpg",
  "alt": "An empty wooden stage floor shaped like a trapezoid, with red curtains behind it.",
  "diag": "img/word/d/G7-19.svg",
  "hpic": "img/word/h/G7-19.svg",
  "acc": [
   65
  ],
  "unit": "degrees",
  "pre": {
   "q": "Which two corners add to 180°?",
   "o": [
    "The back-left and front-left corners",
    "The front-left and front-right corners",
    "The back-left and front-right corners"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-20",
  "title": "Footbridge end beam",
  "skill": "Isosceles trapezoid legs (Pythagorean theorem)",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.5",
  "q": "From the side, the outline of a footbridge is an isosceles trapezoid. The bottom beam is 120 ft, the top beam is 84 ft, and the bridge is 24 ft tall. How long is each slanted end beam?",
  "type": "numeric",
  "ans": "30 ft",
  "why": "If isosceles trapezoid, then legs are ≅, so the extra 120 − 84 = 36 ft is shared equally: 18 ft at each end. Each end beam is the hypotenuse of a right triangle with legs 18 and 24: √(18² + 24²) = √900 = 30 ft.",
  "hint": "Drop a height from the top corner. The bottom piece outside the height is half of (120 − 84).",
  "ctx": "img/real/bridge-truss.jpg",
  "alt": "A steel truss footbridge over a creek, seen from the side: a long bottom beam, a shorter top beam, and slanted ends.",
  "diag": "img/word/d/G7-20.svg",
  "hpic": "img/word/h/G7-20.svg",
  "acc": [
   30
  ],
  "unit": "ft",
  "pre": {
   "q": "How long is the short piece at each end of the bottom beam?",
   "o": [
    "18 ft",
    "36 ft",
    "24 ft"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-21",
  "title": "Every name for the mat",
  "skill": "Classifying quadrilaterals",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.6",
  "q": "The floor mat has four ≅ sides and four right angles. Which of these names fit it: parallelogram, rectangle, rhombus, square, kite, trapezoid? Explain.",
  "type": "short_text",
  "ans": "Parallelogram, rectangle, rhombus, and square. Not a kite or a trapezoid.",
  "why": "Both pairs of opposite sides are ∥, so it is a parallelogram. Four right angles make it a rectangle. Four ≅ sides make it a rhombus. Both together make it a square. In this class a trapezoid has EXACTLY one pair of ∥ sides, and a kite's opposite sides are not ≅, so neither name fits.",
  "hint": "Follow the family tree up from the square. Kites and trapezoids are on their own branches.",
  "ctx": "img/real/square-floor-mat.jpg",
  "alt": "A dark green square mat on a light wood floor, seen from above.",
  "diag": "img/word/d/G7-21.svg",
  "hpic": "img/word/h/G7-21.svg",
  "acc": null,
  "unit": ""
 },
 {
  "id": "G7-22",
  "title": "An X or a plus sign?",
  "skill": "Always, sometimes, or never",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.6",
  "q": "A TV screen is a rectangle 48 inches wide and 27 inches tall. A student says, \"Its diagonals cross at right angles.\" True or false? Explain.",
  "type": "short_text",
  "ans": "False.",
  "why": "If rectangle, then the diagonals are ≅, but they are only ⊥ when the rectangle is a square. This screen is not a square (48 ≠ 27), so its diagonals make an X (about 59° and 121°), not a plus sign.",
  "hint": "Which family member has diagonals that are both ≅ and ⊥? Is this screen that shape?",
  "ctx": "img/real/tv-screen.jpg",
  "alt": "A flat black TV screen on a light wall, seen straight on.",
  "diag": "img/word/d/G7-22.svg",
  "hpic": "img/word/h/G7-22.svg",
  "acc": null,
  "unit": ""
 },
 {
  "id": "G7-23",
  "title": "Checking a parking space",
  "skill": "Proving a parallelogram with sides",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.7",
  "q": "A painter measures one slanted parking space. Both slanted lines are 5.5 m, and the front and back lines are both 2.8 m. Is the space a parallelogram? Give the reason.",
  "type": "short_text",
  "ans": "Yes. If both pairs of opposite sides are ≅, then parallelogram.",
  "why": "The two slanted lines are opposite each other, and so are the front and back lines. Both pairs of opposite sides are ≅, so the space must be a parallelogram.",
  "hint": "Check which sides are opposite each other, then match the facts to a parallelogram test.",
  "ctx": "img/real/slanted-parking.jpg",
  "alt": "Seen from above: a row of slanted parking spaces painted with white lines on dark pavement.",
  "diag": "img/word/d/G7-23.svg",
  "hpic": "img/word/h/G7-23.svg",
  "acc": null,
  "unit": ""
 },
 {
  "id": "G7-24",
  "title": "Making the panel a parallelogram",
  "skill": "Proving a parallelogram with diagonals",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.7",
  "q": "A worker cuts a four-sided panel ABCD. Its diagonals cross at E, and BE = ED has already been measured. AE = (2x + 3) cm and EC = (4x − 9) cm. What value of x makes the panel a parallelogram?",
  "type": "numeric",
  "ans": "x = 6 (AE = EC = 15 cm)",
  "why": "If the diagonals bisect each other, then parallelogram. BE = ED already, so we need AE = EC: 2x + 3 = 4x − 9 gives 12 = 2x, so x = 6. Then AE = EC = 15 cm.",
  "hint": "For the diagonals to bisect each other, E must be the midpoint of AC too.",
  "ctx": "img/real/parallelogram-panel.jpg",
  "alt": "A flat green panel shaped like a slanted parallelogram, lying on light wood.",
  "diag": "img/word/d/G7-24.svg",
  "hpic": "img/word/h/G7-24.svg",
  "acc": [
   6
  ],
  "unit": "",
  "pre": {
   "q": "Which parallelogram test does this use?",
   "o": [
    "The diagonals bisect each other",
    "Both pairs of opposite angles are ≅",
    "One pair of opposite sides is ≅ and ∥"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-25",
  "title": "Is the frame a parallelogram?",
  "skill": "Not enough to prove a parallelogram",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.7",
  "q": "A builder knows two facts about a wooden frame: the top and bottom rails are parallel, and the two slanted sides are ≅. Is that enough to prove the frame is a parallelogram? Explain.",
  "type": "short_text",
  "ans": "No. It could be an isosceles trapezoid.",
  "why": "One pair of ∥ sides with the OTHER pair ≅ is not a parallelogram test. An isosceles trapezoid (like this frame) fits both facts. The one-pair test needs the SAME pair to be both ≅ and ∥.",
  "hint": "Try to draw a shape that fits both facts but is not a parallelogram. The photo is one.",
  "ctx": "img/real/trapezoid-fence-midsegment.jpg",
  "alt": "A wooden trapezoid-shaped frame against a white wall, with a middle rail halfway up.",
  "diag": "img/word/d/G7-25.svg",
  "hpic": "img/word/h/G7-25.svg",
  "acc": null,
  "unit": ""
 },
 {
  "id": "G7-26",
  "title": "Robot around a stop sign",
  "skill": "Exterior angles of a regular polygon",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.8",
  "q": "A tiny robot drives along the edge of a stop sign, a regular octagon. At each corner it turns the same amount, and after 8 turns it faces the way it started. How many degrees does it turn at each corner (one exterior angle)?",
  "type": "numeric",
  "ans": "45°",
  "why": "If a polygon is convex, then its exterior angles, one at each corner, add to 360°. A regular octagon has 8 ≅ exterior angles: 360 ÷ 8 = 45°. (Check: each interior angle is 180 − 45 = 135°.)",
  "hint": "The 8 turns make one full turn. Share 360° equally among them.",
  "ctx": "img/cartoon/stop-sign.jpg",
  "alt": "A cartoon red stop sign shaped like an octagon, on a metal post.",
  "diag": "img/word/d/G7-26.svg",
  "hpic": "img/word/h/G7-26.svg",
  "acc": [
   45
  ],
  "unit": "degrees",
  "pre": {
   "q": "What do the exterior angles of any convex polygon add to?",
   "o": [
    "360°",
    "180°",
    "1080°"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-27",
  "title": "One uneven honeycomb cell",
  "skill": "Interior angle sum of a polygon",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.8",
  "q": "One honeycomb cell is a hexagon that is not quite regular. Five of its angles measure 116°, 124°, 119°, 121°, and 118°. What does the sixth angle measure?",
  "type": "numeric",
  "ans": "122°",
  "why": "If a convex polygon has n sides, then its interior angles add to (n − 2) · 180°. For a hexagon: (6 − 2) · 180 = 720°. The five known angles add to 598°, so the sixth is 720 − 598 = 122°.",
  "hint": "Find the angle sum for 6 sides first, then subtract the five angles you know.",
  "ctx": "img/cartoon/honeycomb.jpg",
  "alt": "A cartoon honeycomb of six-sided wax cells, with a bee on top.",
  "diag": "img/word/d/G7-27.svg",
  "hpic": "img/word/h/G7-27.svg",
  "acc": [
   122
  ],
  "unit": "degrees",
  "pre": {
   "q": "What is the sum of the interior angles of a hexagon?",
   "o": [
    "720°",
    "360°",
    "540°"
   ],
   "c": 0
  }
 },
 {
  "id": "G2-1-01",
  "title": "Flipping a shape rule",
  "skill": "Converse and counterexample",
  "bu": "2",
  "but": "Reasoning and Proof",
  "les": "2.1",
  "q": "Three flat shapes sit on a table: A is a square, B is a rectangle that is not a square, and C is a rhombus that is not a square. This conditional is true: \"If a quadrilateral is a square, then it is a rectangle.\" Write its converse. Is the converse true? If not, which shape is a counterexample?",
  "type": "short_text",
  "ans": "Converse: If a quadrilateral is a rectangle, then it is a square. False; shape B is a counterexample.",
  "why": "The converse swaps the hypothesis and the conclusion. Shape B is a rectangle (the hypothesis is true), but it is not a square (the conclusion is false). One counterexample is enough to show the converse is false.",
  "hint": "Swap the \"if\" part and the \"then\" part. Then look for a shape that fits the new \"if\" part but not the new \"then\" part.",
  "ctx": "img/real/logic-counterexample-shapes.jpg",
  "alt": "Three flat wooden shapes on a tan table: a blue square, a long teal rectangle, and a yellow rhombus.",
  "diag": "img/word/d/G2-1-01.svg",
  "hpic": "img/word/h/G2-1-01.svg",
  "acc": null,
  "unit": ""
 },
 {
  "id": "G2-1-02",
  "title": "Four equal sides",
  "skill": "Testing a conditional with a counterexample",
  "bu": "2",
  "but": "Reasoning and Proof",
  "les": "2.1",
  "q": "Look at the same three shapes. Is this conditional true: \"If a quadrilateral has four congruent sides, then it is a square\"? If it is false, which shape is a counterexample?",
  "type": "short_text",
  "ans": "False; shape C is a counterexample.",
  "why": "Shape C is a rhombus: it has four congruent sides (the hypothesis is true), but its corners are not right angles, so it is not a square (the conclusion is false). That makes the conditional false.",
  "hint": "A counterexample makes the \"if\" part true and the \"then\" part false. Which shape has four equal sides but is not a square?",
  "ctx": "img/real/logic-counterexample-shapes.jpg",
  "alt": "Three flat wooden shapes on a tan table: a blue square, a long teal rectangle, and a yellow rhombus.",
  "diag": "img/word/d/G2-1-02.svg",
  "hpic": "img/word/h/G2-1-02.svg",
  "acc": null,
  "unit": ""
 },
 {
  "id": "G2-2-01",
  "title": "Growing tile pattern",
  "skill": "Inductive reasoning and conjectures",
  "bu": "2",
  "but": "Reasoning and Proof",
  "les": "2.2",
  "q": "A tile pattern has 1 tile in Stage 1, 2 tiles in Stage 2, and 3 tiles in Stage 3. Predict the number of tiles in Stage 4. Does the pattern PROVE that Stage 4 has that many tiles? Explain.",
  "type": "short_text",
  "ans": "4 tiles; no, it does not prove it.",
  "why": "Inductive reasoning looks at a pattern and makes a conjecture: adding one tile each time gives 4 tiles in Stage 4. But a few examples are not a proof. A different rule could match Stages 1 to 3 and then change, so the prediction is a conjecture, not a deductive conclusion.",
  "hint": "What changes from one stage to the next? Then ask: is seeing a pattern the same as proving it?",
  "ctx": "img/word/d/G2-2-01.svg",
  "alt": "A drawing of a tile pattern: Stage 1 has one square tile, Stage 2 has two, and Stage 3 has three in a row.",
  "diag": "img/word/d/G2-2-01.svg",
  "hpic": "img/word/h/G2-2-01.svg",
  "acc": null,
  "unit": ""
 },
 {
  "id": "G5-9-01",
  "title": "Overlapping plastic triangles",
  "skill": "Overlapping triangles and SSS",
  "bu": "5",
  "but": "Congruent Triangles",
  "les": "5.9",
  "q": "Two triangle plates overlap on a table. Points B, E, C, and F lie on one line in that order. AB ≅ DE, AC ≅ DF, and BE ≅ CF. Explain why BC = EF, then name the shortcut that proves triangle ABC ≅ triangle DEF.",
  "type": "short_text",
  "ans": "BC = EF because BC = BE + EC and EF = EC + CF (and BE = CF); SSS.",
  "why": "Segment Addition: BC = BE + EC and EF = EC + CF. BE = CF is given and EC = EC (Reflexive Property), so BC = EF. Now all three pairs of sides match: AB ≅ DE, AC ≅ DF, and BC ≅ EF, so the triangles are congruent by SSS.",
  "hint": "The piece EC belongs to both bottom sides. Add the equal end pieces BE and CF to it.",
  "ctx": "img/real/overlapping-acrylic-triangles.jpg",
  "alt": "Two see-through plastic triangles, one blue and one yellow, overlapping on a gray table so their bottom edges lie on one line.",
  "diag": "img/word/d/G5-9-01.svg",
  "hpic": "img/word/h/G5-9-01.svg",
  "acc": null,
  "unit": ""
 },
 {
  "id": "G5-9-02",
  "title": "Matching corner on the plates",
  "skill": "CPCTC with overlapping triangles",
  "bu": "5",
  "but": "Congruent Triangles",
  "les": "5.9",
  "q": "Using the same overlapping plates, triangle ABC ≅ triangle DEF has been proved by SSS. If m∠ABC = 76°, what is m∠DEF?",
  "type": "numeric",
  "ans": "76°",
  "why": "Match the letters in order: A ↔ D, B ↔ E, C ↔ F, so ∠ABC corresponds to ∠DEF. Corresponding parts of congruent triangles are congruent (CPCTC), so m∠DEF = 76°.",
  "hint": "Line up the names ABC and DEF letter by letter. B matches E.",
  "ctx": "img/real/overlapping-acrylic-triangles.jpg",
  "alt": "Two see-through plastic triangles, one blue and one yellow, overlapping on a gray table so their bottom edges lie on one line.",
  "diag": "img/word/d/G5-9-02.svg",
  "hpic": "img/word/h/G5-9-02.svg",
  "acc": [
   76
  ],
  "unit": "degrees",
  "pre": {
   "q": "Which angle corresponds to ∠ABC?",
   "o": [
    "∠DEF",
    "∠EDF",
    "∠DFE"
   ],
   "c": 0
  }
 },
 {
  "id": "G5-9-03",
  "title": "Wheel frame triangles",
  "skill": "Circles in proofs and SSS",
  "bu": "5",
  "but": "Congruent Triangles",
  "les": "5.9",
  "q": "A round metal frame has center O. Rods go from O to points A, B, and C on the circle, and braces AB and AC are the same length. Which shortcut proves triangle AOB ≅ triangle AOC? List the three pairs of sides.",
  "type": "short_text",
  "ans": "SSS: OB ≅ OC (radii), AO ≅ AO (shared side), and AB ≅ AC (given).",
  "why": "All radii of a circle are congruent, so OB ≅ OC. AO is a side of both triangles, so AO ≅ AO by the Reflexive Property. AB ≅ AC is given. Three pairs of sides make SSS.",
  "hint": "Two of the sides are radii of the same circle, and one side is shared by both triangles.",
  "ctx": "img/real/circle-radial-braces.jpg",
  "alt": "A round black metal frame with three rods from the center to the rim and two braces from the top point down to the rim.",
  "diag": "img/word/d/G5-9-03.svg",
  "hpic": "img/word/h/G5-9-03.svg",
  "acc": null,
  "unit": ""
 },
 {
  "id": "G5-9-04",
  "title": "Brace angle at the top",
  "skill": "CPCTC in a circle",
  "bu": "5",
  "but": "Congruent Triangles",
  "les": "5.9",
  "q": "In the same round frame, triangle AOB ≅ triangle AOC has been proved. The brace AB makes a 32° angle with the rod AO (∠BAO = 32°). What is m∠CAO?",
  "type": "numeric",
  "ans": "32°",
  "why": "In triangle AOB ≅ triangle AOC, A ↔ A, O ↔ O, and B ↔ C, so ∠BAO corresponds to ∠CAO. By CPCTC, m∠CAO = 32°.",
  "hint": "The two triangles are congruent, and ∠BAO and ∠CAO are in matching positions.",
  "ctx": "img/real/circle-radial-braces.jpg",
  "alt": "A round black metal frame with three rods from the center to the rim and two braces from the top point down to the rim.",
  "diag": "img/word/d/G5-9-04.svg",
  "hpic": "img/word/h/G5-9-04.svg",
  "acc": [
   32
  ],
  "unit": "degrees",
  "pre": {
   "q": "Which reason finishes the problem after the triangles are congruent?",
   "o": [
    "CPCTC",
    "Vertical angles are congruent",
    "The angles of a triangle add to 180°"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-28",
  "title": "Four-bar linkage",
  "skill": "Proving a parallelogram with one pair of sides",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.7",
  "q": "Four metal bars are bolted into a quadrilateral ABCD. The only facts given are AB ∥ DC and AB ≅ DC. Do these two facts prove that ABCD is a parallelogram? Name the test.",
  "type": "short_text",
  "ans": "Yes. If one pair of opposite sides is both ≅ and ∥, then parallelogram.",
  "why": "AB and DC are the SAME pair of opposite sides, and that pair is both parallel and congruent. That is one of the parallelogram tests, so ABCD must be a parallelogram.",
  "hint": "Check that both facts are about the same pair of opposite sides.",
  "ctx": "img/real/four-bar-linkage.jpg",
  "alt": "Four flat aluminum bars bolted at the corners into a slanted four-sided frame on a gray surface.",
  "diag": "img/word/d/G7-28.svg",
  "hpic": "img/word/h/G7-28.svg",
  "acc": null,
  "unit": ""
 },
 {
  "id": "G7-29",
  "title": "Linkage with one fact",
  "skill": "Not enough to prove a parallelogram",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.7",
  "q": "Now suppose the only fact given about linkage ABCD is AB ∥ DC (nothing about lengths). Is ABCD forced to be a parallelogram? Explain.",
  "type": "short_text",
  "ans": "No. It could be a trapezoid.",
  "why": "One pair of parallel sides is not a parallelogram test. A trapezoid has one pair of parallel sides and is not a parallelogram, so it is a counterexample.",
  "hint": "Can you draw a four-sided shape with one pair of parallel sides that is not a parallelogram?",
  "ctx": "img/real/four-bar-linkage.jpg",
  "alt": "Four flat aluminum bars bolted at the corners into a slanted four-sided frame on a gray surface.",
  "diag": "img/word/d/G7-29.svg",
  "hpic": "img/word/h/G7-29.svg",
  "acc": null,
  "unit": ""
 },
 {
  "id": "G7-30",
  "title": "Crossing copper braces",
  "skill": "Proving a parallelogram with diagonals",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.7",
  "q": "A wooden frame ABCD has two copper braces along its diagonals, crossing at E. A builder measures AE ≅ EC and BE ≅ ED. Which test proves that ABCD is a parallelogram? (Do not assume the corners are right angles.)",
  "type": "short_text",
  "ans": "If the diagonals bisect each other, then parallelogram.",
  "why": "AE ≅ EC means E is the midpoint of AC, and BE ≅ ED means E is the midpoint of BD. So the diagonals bisect each other, which proves a parallelogram.",
  "hint": "What does it mean when E cuts each brace into two equal pieces?",
  "ctx": "img/real/parallelogram-diagonal-braces.jpg",
  "alt": "A long wooden frame on a white wall with two thin copper braces crossing from corner to corner.",
  "diag": "img/word/d/G7-30.svg",
  "hpic": "img/word/h/G7-30.svg",
  "acc": null,
  "unit": ""
 },
 {
  "id": "G7-31",
  "title": "Equal braces only",
  "skill": "Not enough to prove a parallelogram",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.7",
  "q": "Suppose the builder only knows that the two whole braces are the same length (AC ≅ BD), not where they cross. Can the builder conclude the frame is a parallelogram? Explain.",
  "type": "short_text",
  "ans": "No. It could be an isosceles trapezoid.",
  "why": "Congruent diagonals alone are not a parallelogram test. An isosceles trapezoid has congruent diagonals and is not a parallelogram, so it is a counterexample. The diagonals must bisect each other.",
  "hint": "Which other quadrilateral in Unit 7 has congruent diagonals?",
  "ctx": "img/real/parallelogram-diagonal-braces.jpg",
  "alt": "A long wooden frame on a white wall with two thin copper braces crossing from corner to corner.",
  "diag": "img/word/d/G7-31.svg",
  "hpic": "img/word/h/G7-31.svg",
  "acc": null,
  "unit": ""
 },
 {
  "id": "G7-32",
  "title": "Blank octagon sign",
  "skill": "Interior angles of a regular polygon",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.8",
  "q": "A blank sign is a regular octagon. Find the sum of its interior angles, then find the measure of each interior angle.",
  "type": "numeric",
  "ans": "135° each (the sum is 1080°)",
  "why": "If a convex polygon has n sides, then its interior angles add to (n − 2) · 180°: (8 − 2) · 180 = 1080°. A regular octagon has 8 ≅ angles: 1080 ÷ 8 = 135°.",
  "hint": "Draw every diagonal from one corner: 6 triangles. Then share the total among 8 equal angles.",
  "ctx": "img/real/octagonal-blank-sign.jpg",
  "alt": "A blank red octagon sign with a white border on a metal post against a blue sky.",
  "diag": "img/word/d/G7-32.svg",
  "hpic": "img/word/h/G7-32.svg",
  "acc": [
   135
  ],
  "unit": "degrees",
  "pre": {
   "q": "How many triangles does a fan from one corner of an octagon make?",
   "o": [
    "6",
    "8",
    "7"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-33",
  "title": "Hexagon tray corners",
  "skill": "Interior and exterior angles of a regular hexagon",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.8",
  "q": "A wooden tray is a regular hexagon. What does each interior angle of the rim measure?",
  "type": "numeric",
  "ans": "120°",
  "why": "If a convex polygon has n sides, then its interior angles add to (n − 2) · 180°: (6 − 2) · 180 = 720°. Regular means the 6 angles are ≅: 720 ÷ 6 = 120°. (Check: each exterior angle is 360 ÷ 6 = 60°, and 180 − 60 = 120.)",
  "hint": "A fan from one corner makes 4 triangles. Find the total, then divide by 6.",
  "ctx": "img/real/hexagonal-wooden-tray.jpg",
  "alt": "A six-sided wooden tray with raised edges, seen from above on a light table.",
  "diag": "img/word/d/G7-33.svg",
  "hpic": "img/word/h/G7-33.svg",
  "acc": [
   120
  ],
  "unit": "degrees",
  "pre": {
   "q": "What is the interior angle sum of a hexagon?",
   "o": [
    "720°",
    "360°",
    "1080°"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-34",
  "title": "Pentagon paver",
  "skill": "Interior angle sum",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.8",
  "q": "A stone paver is a regular pentagon. What is the sum of its five interior angles?",
  "type": "numeric",
  "ans": "540°",
  "why": "If a convex polygon has n sides, then its interior angles add to (n − 2) · 180°: (5 − 2) · 180 = 540°. (A fan from one corner makes 3 triangles.)",
  "hint": "Count the triangles in a fan from one corner, then multiply by 180°.",
  "ctx": "img/real/pentagonal-paver.jpg",
  "alt": "A gray five-sided stone paver, seen from above on a tan surface.",
  "diag": "img/word/d/G7-34.svg",
  "hpic": "img/word/h/G7-34.svg",
  "acc": [
   540
  ],
  "unit": "degrees",
  "pre": {
   "q": "How many triangles does a fan from one corner of a pentagon make?",
   "o": [
    "3",
    "5",
    "4"
   ],
   "c": 0
  }
 },
 {
  "id": "G7-35",
  "title": "Which paver shape?",
  "skill": "Finding the number of sides",
  "bu": "7",
  "but": "Quadrilaterals",
  "les": "7.8",
  "q": "A garden store sells regular-polygon pavers. One paver has exterior angles of 72° each. How many sides does it have?",
  "type": "numeric",
  "ans": "5 sides (a pentagon)",
  "why": "If a polygon is convex, then its exterior angles, one at each corner, add to 360°. For a regular polygon, n = 360 ÷ exterior angle = 360 ÷ 72 = 5. It is a pentagon, like the paver in the photo.",
  "hint": "All the exterior angles together make 360°. How many 72° turns fit in 360°?",
  "ctx": "img/real/pentagonal-paver.jpg",
  "alt": "A gray five-sided stone paver, seen from above on a tan surface.",
  "diag": "img/word/d/G7-35.svg",
  "hpic": "img/word/h/G7-35.svg",
  "acc": [
   5
  ],
  "unit": "sides",
  "pre": {
   "q": "What do the exterior angles add to?",
   "o": [
    "360°",
    "540°",
    "180°"
   ],
   "c": 0
  }
 }
]);

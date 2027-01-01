/* Calc: every button there is, and the calculators that come with the app. */
(function (root) {
'use strict';
const fr = '<span class="kf"><i></i><i></i></span>', bx = '<i class="kb"></i>';
const sup = s => [{ t: 'sup', a: [s.split('')] }];
/* l: the face, n: its name, g: the group in the customizer, put: tokens to type, open: a box to open (k = which slot first), op: continues from the last answer */
const K = {
  sq: { l: 'x²', n: 'squared', g: 'Powers and roots', put: sup('2'), op: 1 }, cube: { l: 'x³', n: 'cubed', g: 'Powers and roots', put: sup('3'), op: 1 }, pow: { l: 'x<sup>□</sup>', n: 'exponent', g: 'Powers and roots', open: { t: 'sup', a: [[]] }, op: 1 }, inv: { l: 'x⁻¹', n: 'one over, or to the power negative 1', g: 'Powers and roots', put: sup('-1'), op: 1 },
  sqrt: { l: '√', n: 'square root', g: 'Powers and roots', open: { t: 'sqrt', a: [[]] } }, cbrt: { l: '<sup>3</sup>√', n: 'cube root', g: 'Powers and roots', open: { t: 'root', a: [['3'], []] }, k: 1 }, nroot: { l: '<sup>□</sup>√', n: 'any root', g: 'Powers and roots', open: { t: 'root', a: [[], []] } },
  frac: { l: fr, n: 'fraction', g: 'Fractions and numbers' }, mixed: { l: bx + fr, n: 'mixed number', g: 'Fractions and numbers', open: { t: 'mixed', a: [[], [], []] } }, pct: { l: '%', n: 'percent', g: 'Fractions and numbers', put: ['%'], op: 1 }, neg: { l: '(−)', n: 'negative', g: 'Fractions and numbers', put: ['-'] }, ee: { l: 'EE', n: 'times 10 to a power (scientific notation)', g: 'Fractions and numbers', put: ['E'], op: 0 }, abs: { l: '|x|', n: 'absolute value', g: 'Fractions and numbers', open: { t: 'abs', a: [[]] } }, gcf: { l: 'GCF', n: 'greatest common factor', g: 'Fractions and numbers', put: ['gcf', '('] }, lcm: { l: 'LCM', n: 'least common multiple', g: 'Fractions and numbers', put: ['lcm', '('] }, comma: { l: ',', n: 'comma', g: 'Fractions and numbers', put: [','] },
  lp: { l: '(', n: 'open parenthesis', g: 'Parentheses', put: ['('] }, rp: { l: ')', n: 'close parenthesis', g: 'Parentheses', put: [')'] },
  pi: { l: 'π', n: 'pi', g: 'Special numbers', put: ['π'] }, e: { l: '<em>e</em>', n: 'e', g: 'Special numbers', put: ['e'] }, i: { l: '<em>i</em>', n: 'imaginary i', g: 'Special numbers', put: ['i'] },
  sin: { l: 'sin', n: 'sine', g: 'Trig', put: ['sin', '('] }, cos: { l: 'cos', n: 'cosine', g: 'Trig', put: ['cos', '('] }, tan: { l: 'tan', n: 'tangent', g: 'Trig', put: ['tan', '('] }, asin: { l: 'sin⁻¹', n: 'inverse sine', g: 'Trig', put: ['asin', '('] }, acos: { l: 'cos⁻¹', n: 'inverse cosine', g: 'Trig', put: ['acos', '('] }, atan: { l: 'tan⁻¹', n: 'inverse tangent', g: 'Trig', put: ['atan', '('] }, csc: { l: 'csc', n: 'cosecant', g: 'Trig', put: ['csc', '('] }, sec: { l: 'sec', n: 'secant', g: 'Trig', put: ['sec', '('] }, cot: { l: 'cot', n: 'cotangent', g: 'Trig', put: ['cot', '('] },
  log: { l: 'log', n: 'log', g: 'Logs', put: ['log', '('] }, ln: { l: 'ln', n: 'natural log', g: 'Logs', put: ['ln', '('] }, logb: { l: 'log<sub>□</sub>', n: 'log with any base', g: 'Logs', open: { t: 'logb', a: [[]] }, after: ['('] }, exp: { l: '<em>e</em><sup>□</sup>', n: 'e to a power', g: 'Logs', put: ['e'], open: { t: 'sup', a: [[]] } }, ten: { l: '10<sup>□</sup>', n: '10 to a power', g: 'Logs', put: ['1', '0'], open: { t: 'sup', a: [[]] } },
  fact: { l: 'n!', n: 'factorial', g: 'Counting and sequences', put: ['!'], op: 1 }, ncr: { l: 'nCr', n: 'combinations', g: 'Counting and sequences', put: ['nCr'], op: 1 }, npr: { l: 'nPr', n: 'permutations', g: 'Counting and sequences', put: ['nPr'], op: 1 }, sum: { l: 'Σ', n: 'add up a sequence', g: 'Counting and sequences', open: { t: 'sum', a: [['1'], [], []] }, k: 1 }, n: { l: '<em>n</em>', n: 'n, for sums', g: 'Counting and sequences', put: ['n'] },
  f: { l: '<em>f</em>(', n: 'f of', g: 'Functions', put: ['f', '('] }, g: { l: '<em>g</em>(', n: 'g of', g: 'Functions', put: ['g', '('] }, ans: { l: 'Ans', n: 'last answer', g: 'Memory', put: ['Ans'] }, mplus: { l: 'M+', n: 'add to memory', g: 'Memory' }, mminus: { l: 'M−', n: 'subtract from memory', g: 'Memory' }, mr: { l: 'MR', n: 'recall memory', g: 'Memory', put: ['M'] }, mc: { l: 'MC', n: 'clear memory', g: 'Memory' },
  x: { l: '<em>x</em>', n: 'x', put: ['x'] }, y: { l: '<em>y</em>', n: 'y', put: ['y'] }, eq: { l: '=', n: 'equals sign', put: ['='] }, lt: { l: '&lt;', n: 'less than', put: ['<'] }, gt: { l: '&gt;', n: 'greater than', put: ['>'] }, le: { l: '≤', n: 'less than or equal to', put: ['≤'] }, ge: { l: '≥', n: 'greater than or equal to', put: ['≥'] }, brace: { l: '{ }', n: 'only where a rule is true', put: ['{', '}'], in: 1 }
};
'abchkm'.split('').forEach(c => { K['v' + c] = { l: '<em>' + c + '</em>', n: 'slider ' + c, put: [c] }; });
'0123456789'.split('').forEach(d => { K[d] = { l: d, n: d, put: [d], num: 1 }; });
Object.assign(K, { dot: { l: '.', n: 'decimal point', put: ['.'], num: 1 }, plus: { l: '+', n: 'plus', put: ['+'], op: 1, o: 1 }, minus: { l: '−', n: 'minus', put: ['-'], op: 1, o: 1 }, times: { l: '×', n: 'times', put: ['*'], op: 1, o: 1 }, div: { l: '÷', n: 'divided by', put: ['/'], op: 1, o: 1 }, back: { l: '⌫', n: 'delete', c: 1 }, ac: { l: 'AC', n: 'clear all', c: 1 }, enter: { l: '=', n: 'equals', go: 1 } });
/* The card you get when you hold a button: [what it does, an example, where it is on a TI-84] */
const HELP = {
  sq: ['Multiplies a number by itself.', '5² is 25.', 'Press the x² key.'],
  cube: ['Uses a number as a factor three times.', '2³ is 8.', 'Press MATH, then 3.'],
  pow: ['Raises a number to any power. Press ▶ to get out of the exponent.', '2⁵ is 32.', 'Press the ^ key.'],
  inv: ['One divided by the number.', '4⁻¹ is 1/4.', 'Press the x⁻¹ key.'],
  sqrt: ['Finds the number that, times itself, makes this one.', '√49 is 7.', 'Press 2nd, then x².'],
  cbrt: ['Finds the number that, used three times as a factor, makes this one.', '∛27 is 3.', 'Press MATH, then 4.'],
  nroot: ['Any root. The small box says which root.', 'The 4th root of 16 is 2.', 'Type the small number, press MATH, then 5.'],
  frac: ['Makes a fraction with a top and a bottom. Type the top number first.', '3, then this button, then 4 makes 3/4.', 'Press ALPHA, then Y=, then choose n/d.'],
  mixed: ['A whole number and a fraction together.', '2 1/2 is two and a half.', 'Press ALPHA, then Y=, then choose Un/d.'],
  pct: ['Percent means out of 100.', '20% × 50 is 10. 50 + 10% is 55.', 'There is no % key to use. Type 20% as .20.'],
  neg: ['Makes a number negative. It never means subtract.', '(−)3 × 2 is −6.', 'Press the (−) key under the 3.'],
  ee: ['Times 10 to a power, for scientific notation.', '3 EE 4 is 30,000.', 'Press 2nd, then the comma key.'],
  abs: ['Absolute value: how far a number is from 0.', '|−6| is 6.', 'Press MATH, arrow to NUM, then 1.'],
  gcf: ['The biggest number that divides into both.', 'GCF(12, 18) is 6.', 'Press MATH, arrow to NUM, then 9. It says gcd.'],
  lcm: ['The smallest number that both go into.', 'LCM(4, 6) is 12.', 'Press MATH, arrow to NUM, then 8.'],
  comma: ['Separates numbers, such as inside GCF or LCM.', 'GCF(12, 18)', 'Press the comma key above the 7.'],
  lp: ['Opens a group. The group is worked out first.', '(2 + 3) × 4 is 20.', 'Press the ( key above the 8.'],
  rp: ['Closes a group.', '(2 + 3) × 4 is 20.', 'Press the ) key above the 9.'],
  pi: ['The distance around a circle divided by the distance across. About 3.14159.', 'A circle 2 across is 2π around.', 'Press 2nd, then ^.'],
  e: ['A special number, about 2.718, used for growth and decay.', 'e² is about 7.389.', 'Press 2nd, then ÷.'],
  i: ['The imaginary unit. i times i is −1.', '√−16 is 4i.', 'Press 2nd, then the decimal point.'],
  sin: ['In a right triangle: the opposite side divided by the hypotenuse.', 'sin(30°) is 1/2. Check that it says Degrees.', 'Press the SIN key. Check MODE for DEGREE.'],
  cos: ['In a right triangle: the adjacent side divided by the hypotenuse.', 'cos(60°) is 1/2. Check that it says Degrees.', 'Press the COS key. Check MODE for DEGREE.'],
  tan: ['In a right triangle: the opposite side divided by the adjacent side.', 'tan(45°) is 1. Check that it says Degrees.', 'Press the TAN key. Check MODE for DEGREE.'],
  asin: ['Finds the angle when you know its sine.', 'sin⁻¹(1/2) is 30°.', 'Press 2nd, then SIN.'],
  acos: ['Finds the angle when you know its cosine.', 'cos⁻¹(1/2) is 60°.', 'Press 2nd, then COS.'],
  atan: ['Finds the angle when you know its tangent.', 'tan⁻¹(1) is 45°.', 'Press 2nd, then TAN.'],
  csc: ['One divided by sine.', 'csc(30°) is 2.', 'No csc key. Type 1 ÷ sin( ).'],
  sec: ['One divided by cosine.', 'sec(60°) is 2.', 'No sec key. Type 1 ÷ cos( ).'],
  cot: ['One divided by tangent.', 'cot(45°) is 1.', 'No cot key. Type 1 ÷ tan( ).'],
  log: ['The power you put on 10 to get this number.', 'log(1000) is 3.', 'Press the LOG key.'],
  ln: ['The power you put on e to get this number.', 'ln(e) is 1.', 'Press the LN key.'],
  logb: ['The power you put on the base to get this number. The small box is the base.', 'Log base 2 of 8 is 3.', 'Press MATH, then choose logBASE.'],
  exp: ['e raised to a power.', 'e to the 0 is 1.', 'Press 2nd, then LN.'],
  ten: ['10 raised to a power.', '10³ is 1,000.', 'Press 2nd, then LOG.'],
  fact: ['Multiplies every whole number from this one down to 1.', '5! is 120.', 'Press MATH, arrow to PRB, then 4.'],
  ncr: ['How many groups you can choose when order does not matter.', '5 nCr 2 is 10.', 'Type the first number, press MATH, arrow to PRB, then 3.'],
  npr: ['How many ways you can choose when order matters.', '5 nPr 2 is 20.', 'Type the first number, press MATH, arrow to PRB, then 2.'],
  sum: ['Adds up a rule for each n, from the bottom number to the top one.', 'n from 1 to 4 adds to 10.', 'Press MATH, then 0.'],
  n: ['The counting letter inside a sum.', 'Use it with Σ.', 'Press ALPHA, then LOG.'],
  f: ['Uses the function you named f on the Graph tab.', 'If f(x) = 2x + 1, then f(3) is 7.', 'Use Y1: press ALPHA, then TRACE.'],
  g: ['Uses the function you named g on the Graph tab.', 'If g(x) = x², then g(4) is 16.', 'Use Y2: press ALPHA, then TRACE.'],
  ans: ['The last answer you got.', 'After 6 × 7, Ans + 1 is 43.', 'Press 2nd, then (−).'],
  mplus: ['Adds this number to the number in memory.', 'Good for a running total.', 'Store with the STO▶ key instead.'],
  mminus: ['Takes this number away from memory.', 'Good for spending from a total.', 'Store with the STO▶ key instead.'],
  mr: ['Puts the number in memory on the screen.', 'Save a number, then bring it back.', 'Press ALPHA, then ÷ for the letter M.'],
  mc: ['Empties the memory.', 'Start a new total.', 'Store 0 in the letter.'],
  minus: ['Subtracts. At the start of a number it also means negative.', 'Right after an answer, − takes away from that answer.', 'The TI-84 has two keys: − subtracts and (−) means negative.'],
  ac: ['Clears what you are typing. Your old problems stay.', 'Use ⌫ to erase just one thing.', 'Press the CLEAR key.'],
  x: ['The unknown, or the input of a function.', 'y = 2x + 1', 'Press the X,T,θ,n key.'],
  y: ['The output on a graph.', 'y = 2x + 1', 'The Y= screen writes y for you.'],
  eq: ['Says two sides are equal.', 'y = 3x', 'Press 2nd, then MATH, then 1.'],
  lt: ['Less than. On a graph it shades.', 'y < 2x + 1', 'Press 2nd, then MATH, then 5.'],
  gt: ['Greater than. On a graph it shades.', 'y > 2x + 1', 'Press 2nd, then MATH, then 3.'],
  le: ['Less than or equal to.', 'y ≤ 2x + 1', 'Press 2nd, then MATH, then 6.'],
  ge: ['Greater than or equal to.', 'y ≥ 2x + 1', 'Press 2nd, then MATH, then 4.'],
  brace: ['Draws only where a rule is true.', 'x² { x < 2 }', 'In Y=, divide by the rule: X²/(X<2).']
};
'abchkm'.split('').forEach(c => { HELP['v' + c] = ['A letter you can change with a slider on the graph.', 'y = ' + c + 'x shows a slider for ' + c + '.', 'Store a number in the letter with STO▶.']; });
const PADS = { four: ['ac', 'back', 'div', '7', '8', '9', 'times', '4', '5', '6', 'minus', '1', '2', '3', 'plus', '0', 'dot', 'enter'], sci: ['7', '8', '9', 'div', 'back', '4', '5', '6', 'times', 'ac', '1', '2', '3', 'minus', 'enter', '0', 'dot', 'ans', 'plus'] };
const COLORS = { coral: ['Coral', '#BF3B2B'], green: ['Green', '#1B7552'], blue: ['Blue', '#1F61B2'], purple: ['Purple', '#6843AE'], berry: ['Berry', '#A52E68'], slate: ['Slate', '#465569'], navy: ['Navy', '#011B5C'], gold: ['Gold', '#855800'], teal: ['Teal', '#0C6B76'] };
const TOOLS = { calc: 'Calculate', graph: 'Graph', table: 'Table', solve: 'Solve', stats: 'Data', forms: 'Formulas' };
const SOLVE = { eq: 'Equation', quad: 'Quadratic', sys: 'System', pts: 'Two points', tri: 'Right triangle', poly: 'Polygon angles' };
const FEAT = { frac: ['Fraction answers', 'Shows 3/4 as well as 0.75'], rad: ['Simplified radicals and π', 'Shows 5√2 and 6π, not only decimals'], cx: ['Imaginary numbers', '√−16 is 4i. When this is off, it says there is no real answer.'], round: ['Round it for me', 'Rounds an answer and explains why'], prev: ['Show the answer while typing', 'When this is off, the answer waits for ='], chain: ['Work left to right', '2 + 3 × 4 is 20, like an old 4-function calculator. When this is off, it is 14.'] };
const P = (name, about, color, pad, fn, tools, solve, feat) => ({ name, about, color, pad, fn: fn.split(' ').filter(Boolean), tools: tools.split(' '), solve: solve.split(' ').filter(Boolean), feat: Object.fromEntries(Object.keys(FEAT).map(k => [k, feat.split(' ').includes(k)])) });
const PRESETS = {
  four: P('Four Function', 'Only + − × ÷', 'coral', 'four', '', 'calc', '', 'prev'),
  geometry: P('Geometry', 'Roots, π, fractions, trig in degrees, triangles', 'green', 'sci', 'sq pow sqrt frac pi lp rp neg sin cos tan abs mixed asin acos atan', 'calc graph solve forms', 'pts tri poly eq', 'frac rad round prev'),
  algebra1: P('Algebra 1', 'Fractions, exponents, lines, systems, data', 'blue', 'sci', 'sq pow sqrt frac abs lp rp neg pct ee pi gcf lcm comma mixed', 'calc graph table solve stats forms', 'eq quad sys pts', 'frac rad round prev'),
  algebra2: P('Algebra 2', 'All roots, i, f(x) and g(x), zeros', 'purple', 'sci', 'sq pow sqrt cbrt nroot frac lp rp neg abs i f g pi ee pct gcf lcm comma mixed', 'calc graph table solve stats forms', 'eq quad sys pts', 'frac rad cx round prev'),
  algebra3: P('Algebra 3', 'Trig, logs, counting, sequences', 'berry', 'sci', 'sq pow sqrt nroot frac lp rp neg pi e i sin cos tan ln log asin acos atan logb exp fact ncr npr sum n f g abs ee ten csc sec cot', 'calc graph table solve stats forms', 'eq quad sys pts tri', 'frac rad cx round prev'),
  scientific: P('Scientific', 'Roots, powers, trig, logs. No graphs.', 'slate', 'sci', 'sq pow sqrt frac pct lp rp neg pi ee fact sin cos tan log ln asin acos atan exp ten', 'calc', '', 'frac rad round prev'),
  everything: P('Everything', 'Every button and every tool', 'navy', 'sci', 'sq pow sqrt frac abs lp rp neg pi e i sin cos tan ln log asin acos atan logb exp cbrt nroot cube inv ten fact ncr npr sum n f g ee pct mixed gcf lcm comma csc sec cot mplus mminus mr mc', 'calc graph table solve stats forms', 'eq quad sys pts tri poly', 'frac rad cx round prev')
};
root.KEYS = { K, HELP, PADS, COLORS, TOOLS, SOLVE, FEAT, PRESETS };
})(this);

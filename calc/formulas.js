/* Calc: the formula cards. Each one puts the numbers you type into its formula, so the math engine can keep exact answers like 45π. */
(function (root) {
'use strict';
const P = r => ['(', ...r, ')'], F = (a, b) => [{ t: 'frac', a: [a, b] }], up = r => ({ t: 'sup', a: [r] }), sq = up(['2']), rt = r => [{ t: 'sqrt', a: [r] }], fn = (n, r) => [n, '(', ...r, ')'], N = s => s.split('');

/* ---------- pictures. L holds what to write on each side: the letter, or the number typed ---------- */
const T = (x, y, s, c) => `<text x="${x}" y="${y}"${c ? ` class="${c}"` : ''}>${s}</text>`, path = (d, c) => `<path d="${d}" class="${c || 'tr'}"/>`, dash = d => path(d, 'da'), oval = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" class="${c || 'tr'}"/>`;
const PIC = {
  rect: L => path('M80 30 H240 V120 H80 Z') + T(160, 142, L.l || L.b) + T(250, 80, L.w || L.h, 'l'),
  tri: L => path('M60 125 L260 125 L190 25 Z') + dash('M190 25 V125') + T(160, 147, L.b) + T(183, 100, L.h, 'r'),
  para: L => path('M60 125 L220 125 L260 35 L100 35 Z') + dash('M100 35 V125') + T(140, 147, L.b) + T(108, 85, L.h, 'l'),
  trap: L => path('M50 125 H270 L220 35 H110 Z') + dash('M110 35 V125') + T(165, 27, L.b1) + T(160, 147, L.b2) + T(118, 85, L.h, 'l'),
  circle: L => oval(160, 80, 65, 65) + path('M160 80 H225', 'ln') + '<circle cx="160" cy="80" r="3" class="pt"/>' + T(192, 73, L.r),
  sector: L => oval(160, 80, 65, 65, 'da') + path('M160 80 H225 A65 65 0 0 0 192.5 23.7 Z') + T(196, 98, L.r) + T(184, 68, L.t),
  poly: L => path('M120 20 H200 L240 82 L200 144 H120 L80 82 Z') + dash('M160 82 V144') + T(168, 118, L.a, 'l') + T(160, 159, 'side'),
  box: L => path('M70 55 H210 V135 H70 Z') + path('M70 55 L110 25 H250 L210 55 Z') + path('M210 55 L250 25 V105 L210 135 Z') + T(140, 154, L.l) + T(62, 100, L.h, 'r') + T(240, 130, L.w, 'l'),
  cyl: L => path('M90 35 V125 A70 18 0 0 0 230 125 V35') + oval(160, 35, 70, 18) + path('M160 35 H230', 'ln') + T(195, 49, L.r) + T(240, 85, L.h, 'l'),
  cone: L => path('M90 120 L160 18 L230 120 A70 18 0 0 1 90 120') + dash('M160 18 V120') + path('M160 120 H230', 'ln') + T(195, 114, L.r) + (L.s ? T(206, 62, L.s, 'l') : T(153, 92, L.h, 'r')),
  pyr: L => path('M70 115 L160 150 L250 115 L160 20 Z') + path('M160 20 V150', 'ln') + dash('M70 115 L160 85 L250 115 M160 20 V115') + T(152, 75, L.h, 'r') + T(228, 142, L.B, 'l'),
  sphere: L => oval(160, 80, 68, 68) + oval(160, 80, 68, 20, 'da') + path('M160 80 H228', 'ln') + '<circle cx="160" cy="80" r="3" class="pt"/>' + T(194, 54, L.r),
  abc: L => path('M50 130 H270 L190 30 Z') + T(160, 151, L.c) + T(108, 74, L.b, 'r') + T(240, 74, L.a, 'l') + T(91, 125, L.A) + T(236, 125, L.B) + T(189, 60, L.C)
};

/* ---------- formulas. i: [key, what it is, kind]. kinds: len (more than 0), num (any), pos0 (0 or more), count (1, 2, 3…), turn (up to 360°), ang (under 180°) ---------- */
const r = ['r', 'radius r', 'len'], h = ['h', 'height h', 'len'], b = ['b', 'base b', 'len'], l = ['l', 'length l', 'len'], w = ['w', 'width w', 'len'], deg = ['t', 'angle in degrees', 'turn'];
const Pr = ['P', 'starting amount P', 'pos0'], rate = ['r', 'rate (percent per year)', 'pos0'], yrs = ['t', 'time in years t', 'pos0'], a1 = ['a', 'first term', 'num'], dif = ['d', 'common difference d', 'num'], rat = ['r', 'common ratio r', 'num'], nn = ['n', 'which term n', 'count'];
const f = (id, group, name, text, i, row, o = {}) => Object.assign({ id, group, name, text, i, row }, o);
const LIST = [
  f('rectA', 'Flat shapes', 'Rectangle area', 'A = l · w', [l, w], v => [...P(v.l), ...P(v.w)], { pic: 'rect', unit: 'square units' }),
  f('rectP', 'Flat shapes', 'Rectangle perimeter', 'P = 2l + 2w', [l, w], v => ['2', ...P(v.l), '+', '2', ...P(v.w)], { pic: 'rect', unit: 'units' }),
  f('triA', 'Flat shapes', 'Triangle area', 'A = ½ · b · h', [b, h], v => [...F(N('1'), N('2')), ...P(v.b), ...P(v.h)], { pic: 'tri', unit: 'square units' }),
  f('paraA', 'Flat shapes', 'Parallelogram area', 'A = b · h', [b, h], v => [...P(v.b), ...P(v.h)], { pic: 'para', unit: 'square units' }),
  f('trapA', 'Flat shapes', 'Trapezoid area', 'A = ½ · (b₁ + b₂) · h', [['b1', 'top base b₁', 'len'], ['b2', 'bottom base b₂', 'len'], h], v => [...F(N('1'), N('2')), '(', ...P(v.b1), '+', ...P(v.b2), ')', ...P(v.h)], { pic: 'trap', unit: 'square units' }),
  f('polyA', 'Flat shapes', 'Regular polygon area', 'A = ½ · a · P', [['a', 'apothem a', 'len'], ['P', 'perimeter P', 'len']], v => [...F(N('1'), N('2')), ...P(v.a), ...P(v.P)], { pic: 'poly', unit: 'square units' }),
  f('cirA', 'Circles', 'Circle area', 'A = π r²', [r], v => ['π', ...P(v.r), sq], { pic: 'circle', unit: 'square units' }),
  f('cirC', 'Circles', 'Circumference', 'C = 2 π r', [r], v => ['2', 'π', ...P(v.r)], { pic: 'circle', unit: 'units' }),
  f('arc', 'Circles', 'Arc length', 'L = (angle ÷ 360) · 2 π r', [r, deg], v => [...F(v.t, N('360')), '2', 'π', ...P(v.r)], { pic: 'sector', unit: 'units' }),
  f('sector', 'Circles', 'Sector area', 'A = (angle ÷ 360) · π r²', [r, deg], v => [...F(v.t, N('360')), 'π', ...P(v.r), sq], { pic: 'sector', unit: 'square units' }),
  f('boxV', 'Volume', 'Rectangular prism volume', 'V = l · w · h', [l, w, h], v => [...P(v.l), ...P(v.w), ...P(v.h)], { pic: 'box', unit: 'cubic units' }),
  f('cylV', 'Volume', 'Cylinder volume', 'V = π r² h', [r, h], v => ['π', ...P(v.r), sq, ...P(v.h)], { pic: 'cyl', unit: 'cubic units' }),
  f('coneV', 'Volume', 'Cone volume', 'V = ⅓ π r² h', [r, h], v => [...F(N('1'), N('3')), 'π', ...P(v.r), sq, ...P(v.h)], { pic: 'cone', unit: 'cubic units' }),
  f('pyrV', 'Volume', 'Pyramid volume', 'V = ⅓ · B · h', [['B', 'area of the base B', 'len'], h], v => [...F(N('1'), N('3')), ...P(v.B), ...P(v.h)], { pic: 'pyr', unit: 'cubic units' }),
  f('sphV', 'Volume', 'Sphere volume', 'V = ⁴⁄₃ π r³', [r], v => [...F(N('4'), N('3')), 'π', ...P(v.r), up(N('3'))], { pic: 'sphere', unit: 'cubic units' }),
  f('boxS', 'Surface area', 'Rectangular prism surface area', 'S = 2lw + 2lh + 2wh', [l, w, h], v => ['2', ...P(v.l), ...P(v.w), '+', '2', ...P(v.l), ...P(v.h), '+', '2', ...P(v.w), ...P(v.h)], { pic: 'box', unit: 'square units' }),
  f('cylS', 'Surface area', 'Cylinder surface area', 'S = 2 π r² + 2 π r h', [r, h], v => ['2', 'π', ...P(v.r), sq, '+', '2', 'π', ...P(v.r), ...P(v.h)], { pic: 'cyl', unit: 'square units' }),
  f('coneS', 'Surface area', 'Cone surface area', 'S = π r² + π r s', [r, ['s', 'slant height s', 'len']], v => ['π', ...P(v.r), sq, '+', 'π', ...P(v.r), ...P(v.s)], { pic: 'cone', unit: 'square units', check: n => n.s <= n.r ? 'The slant height has to be longer than the radius.' : '' }),
  f('sphS', 'Surface area', 'Sphere surface area', 'S = 4 π r²', [r], v => ['4', 'π', ...P(v.r), sq], { pic: 'sphere', unit: 'square units' }),
  f('dist', 'Motion', 'Distance', 'd = rate · time', [['r', 'rate', 'pos0'], ['t', 'time', 'pos0']], v => [...P(v.r), ...P(v.t)]),
  f('simple', 'Money and growth', 'Simple interest', 'I = P · r · t', [Pr, rate, yrs], v => [...P(v.P), ...F(v.r, N('100')), ...P(v.t)], { money: 1, unit: 'of interest' }),
  f('compound', 'Money and growth', 'Compound interest', 'A = P (1 + r ÷ n)ⁿᵗ', [Pr, rate, ['n', 'times per year n', 'count'], yrs], v => [...P(v.P), '(', '1', '+', ...F(F(v.r, N('100')), v.n), ')', up([...P(v.n), ...P(v.t)])], { money: 1, unit: 'in all' }),
  f('cont', 'Money and growth', 'Interest compounded continuously', 'A = P eʳᵗ', [Pr, rate, yrs], v => [...P(v.P), 'e', up([...F(v.r, N('100')), ...P(v.t)])], { money: 1, unit: 'in all' }),
  f('grow', 'Money and growth', 'Exponential growth', 'y = a (1 + r)ᵗ', [['a', 'starting amount a', 'pos0'], ['r', 'growth (percent)', 'pos0'], ['t', 'number of time periods t', 'pos0']], v => [...P(v.a), '(', '1', '+', ...F(v.r, N('100')), ')', up(v.t)]),
  f('decay', 'Money and growth', 'Exponential decay', 'y = a (1 − r)ᵗ', [['a', 'starting amount a', 'pos0'], ['r', 'decay (percent)', 'pos0'], ['t', 'number of time periods t', 'pos0']], v => [...P(v.a), '(', '1', '-', ...F(v.r, N('100')), ')', up(v.t)], { check: n => n.r > 100 ? 'Decay can’t be more than 100 percent.' : '' }),
  f('arN', 'Sequences', 'Arithmetic: find a term', 'aₙ = a₁ + (n − 1) d', [a1, dif, nn], v => [...P(v.a), '+', '(', ...v.n, '-', '1', ')', ...P(v.d)]),
  f('arS', 'Sequences', 'Arithmetic: add up the terms', 'Sₙ = n ÷ 2 · (2a₁ + (n − 1) d)', [a1, dif, ['n', 'how many terms n', 'count']], v => [...F(v.n, N('2')), '(', '2', ...P(v.a), '+', '(', ...v.n, '-', '1', ')', ...P(v.d), ')']),
  f('geoN', 'Sequences', 'Geometric: find a term', 'aₙ = a₁ · rⁿ⁻¹', [a1, rat, nn], v => [...P(v.a), ...P(v.r), up([...v.n, '-', '1'])]),
  f('geoS', 'Sequences', 'Geometric: add up the terms', 'Sₙ = a₁ (1 − rⁿ) ÷ (1 − r)', [a1, rat, ['n', 'how many terms n', 'count']], v => [...P(v.a), ...F(['1', '-', ...P(v.r), up(v.n)], ['1', '-', ...P(v.r)])], { check: n => n.r === 1 ? 'When r is 1, every term is the same. Multiply the first term by n.' : '' }),
  f('cosLaw', 'Any triangle', 'Law of cosines: find side c', 'c² = a² + b² − 2ab · cos C', [['a', 'side a', 'len'], ['b', 'side b', 'len'], ['C', 'angle C (between a and b)', 'ang']], v => rt([...P(v.a), sq, '+', ...P(v.b), sq, '-', '2', ...P(v.a), ...P(v.b), ...fn('cos', v.C)]), { pic: 'abc', unit: 'units' }),
  f('sinLaw', 'Any triangle', 'Law of sines: find side b', 'b = a · sin B ÷ sin A', [['a', 'side a', 'len'], ['A', 'angle A', 'ang'], ['B', 'angle B', 'ang']], v => F([...P(v.a), ...fn('sin', v.B)], fn('sin', v.A)), { pic: 'abc', unit: 'units', check: n => n.A + n.B >= 180 ? 'Angles A and B have to add to less than 180°.' : '' }),
  f('sasA', 'Any triangle', 'Area from two sides and an angle', 'Area = ½ · a · b · sin C', [['a', 'side a', 'len'], ['b', 'side b', 'len'], ['C', 'angle C (between a and b)', 'ang']], v => [...F(N('1'), N('2')), ...P(v.a), ...P(v.b), ...fn('sin', v.C)], { pic: 'abc', unit: 'square units' })
];

/* which cards each course starts with. Any other calculator gets all of them. */
const COURSE = {
  geometry: 'rectA rectP triA paraA trapA polyA cirA cirC arc sector boxV cylV coneV pyrV sphV boxS cylS coneS sphS',
  algebra1: 'rectA rectP triA cirA cirC dist simple compound grow decay arN geoN',
  algebra2: 'compound cont grow decay arN arS geoN geoS',
  algebra3: 'cosLaw sinLaw sasA arc sector arN arS geoN geoS compound cont'
};
const forCourse = k => COURSE[k] ? COURSE[k].split(' ').map(id => LIST.find(x => x.id === id)) : LIST;

/* what is wrong with a typed number, if anything */
function problem(kind, n, name) {
  const N = name[0].toUpperCase() + name.slice(1);
  if (kind === 'len' && !(n > 0)) return N + ' has to be more than 0.';
  if (kind === 'pos0' && n < 0) return N + ' can’t be less than 0.';
  if (kind === 'count' && !(Number.isInteger(n) && n >= 1)) return N + ' has to be a whole number, 1 or more.';
  if (kind === 'turn' && !(n > 0 && n <= 360)) return 'The angle has to be more than 0° and no more than 360°.';
  if (kind === 'ang' && !(n > 0 && n < 180)) return 'A triangle’s angle has to be more than 0° and less than 180°.';
  return '';
}
const api = { LIST, COURSE, PIC, forCourse, problem };
if (typeof module !== 'undefined') module.exports = api; else root.FORMS = api;
})(this);

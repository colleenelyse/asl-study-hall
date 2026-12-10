/* asl.cool/chem: Glossary. Every term and equation from Units 1-11 (renumbered 2026-12-09 to this year's Chem Prep order) (and the ⚡ Accel extras), A to Z, searchable,
   opened from the 📖 button in the header on every page. Each entry: term, plain definition, units, optional equation,
   a (Accel only), also (extra words that should find it in a search). */
(function () {
  'use strict';
  var C = window.Chem;
  var G = [];
  function g(t, d, u, o) { o = o || {}; G.push({ t: t, d: d, u: String(u).split(',').map(Number), eq: o.eq || '', a: !!o.a, also: o.also || '' }); }
  /* ---------- Unit 1: Atoms & Matter ---------- */
  g('Atom', 'The smallest piece of an element that is still that element. Made of protons, neutrons and electrons.', 5);
  g('Element', 'A pure substance made of only one kind of atom. Every element is on the periodic table (like O, Fe, Na).', 5);
  g('Compound', 'A pure substance made of two or more elements chemically bonded in a fixed ratio (like H₂O or NaCl).', 5);
  g('Pure substance', 'Matter with a fixed makeup: either an element or a compound.', 5);
  g('Mixture', 'Two or more substances mixed together but not bonded. They can be separated by physical means.', 5);
  g('Homogeneous mixture', 'A mixture that looks the same all the way through, like salt water or air. Also called a solution.', '5,9', { also: 'uniform' });
  g('Heterogeneous mixture', 'A mixture where you can see the different parts, like trail mix or sand in water.', '5,9');
  g('Physical change', 'A change in size, shape or state. No new substance is made (melting, cutting, dissolving).', 5);
  g('Chemical change', 'A change that makes a new substance. Clues: gas bubbles, color change, light or heat, a solid forming, a new smell.', 5, { also: 'chemical reaction clues' });
  g('Physical property', 'Something you can observe or measure without making a new substance: color, density, melting point, magnetic.', 5);
  g('Chemical property', 'How a substance reacts to make new substances: flammable, reacts with acid, rusts.', 5);
  g('Mass', 'How much matter is in something. Measured in grams (g) on a balance.', '1,5');
  g('Volume', 'How much space something takes up. Measured in mL, L or cm³.', 1);
  g('Density', 'How much mass is packed into a volume. Something less dense than water floats.', '1,5', { eq: 'D = m ÷ V', also: 'density triangle float sink' });
  g('Meniscus', 'The curve at the top of a liquid in a graduated cylinder. Read the bottom of it, at eye level.', 1);
  g('Water displacement', 'Finding the volume of an object by how much the water level rises when you drop it in.', 1, { eq: 'V = final water level − starting water level' });
  g('Proton', 'A positive (+) particle in the nucleus. The number of protons = the atomic number and decides the element.', 3);
  g('Neutron', 'A particle with no charge in the nucleus.', 3, { eq: 'neutrons = mass number − atomic number' });
  g('Electron', 'A tiny negative (−) particle that moves around the nucleus. A neutral atom has as many electrons as protons.', '3,4');
  g('Nucleus', 'The tiny center of an atom, where the protons and neutrons are. Almost all of the atom’s mass.', 3);
  g('Atomic number', 'The number of protons in an atom. Each element has its own (carbon is always 6).', '3,4');
  g('Mass number', 'The number of protons plus neutrons in one atom.', '3,4', { eq: 'mass number = protons + neutrons' });
  g('Isotope', 'Atoms of the same element with different numbers of neutrons, so different mass numbers (carbon-12, carbon-14).', 3);
  g('Isotope symbol', 'Shows the mass number on top and the atomic number on the bottom, left of the symbol. Also written as a name, like chlorine-35.', '3,4', { also: 'nuclear symbol notation' });
  g('Average atomic mass', 'The weighted average of all of an element’s isotopes. The mass on the periodic table.', 3, { a: 1, eq: 'average = (mass₁ × decimal₁) + (mass₂ × decimal₂) + …' });
  g('Percent abundance', 'How common an isotope is, out of all the atoms of that element. Change it to a decimal before you multiply.', 3, { a: 1 });
  g('Filtration', 'Separating a solid that doesn’t dissolve from a liquid by pouring it through filter paper.', 5);
  g('Evaporation', 'Heating a solution so the liquid turns to gas and leaves the dissolved solid behind.', '5,2,6');
  g('Distillation', 'Separating liquids by boiling point: boil it, then cool the gas back into a liquid somewhere else.', 5);
  g('Magnetic separation', 'Pulling out a magnetic material (like iron) with a magnet.', 5);
  g('States of matter', 'Solid (fixed shape and volume), liquid (fixed volume, takes the container’s shape), gas (fills the whole container).', '2,5,8,1', { also: 'solid liquid gas' });
  /* ---------- Unit 2: Periodic Table & Ions ---------- */
  g('Periodic table', 'All the elements in order of atomic number, arranged in rows (periods) and columns (groups).', 4);
  g('Period', 'A row across the periodic table. Atoms in the same period have the same number of electron rings (shells).', 4, { also: 'row' });
  g('Group', 'A column down the periodic table. Elements in a group have the same valence electrons, so they act alike. Also called a family.', 4, { also: 'family column' });
  g('Metal', 'Left of the staircase. Shiny, conducts heat and electricity, malleable. Loses electrons to make + ions.', '4,7');
  g('Nonmetal', 'Right of the staircase (plus H). Dull, brittle, usually does not conduct. Gains electrons to make − ions.', '4,7');
  g('Metalloid', 'Along the staircase (B, Si, Ge, As, Sb, Te). Has some properties of metals and some of nonmetals.', 4, { also: 'semimetal staircase' });
  g('Alkali metals', 'Group 1 (not H). 1 valence electron, form 1+ ions, very reactive.', 4);
  g('Alkaline earth metals', 'Group 2. 2 valence electrons, form 2+ ions.', 4);
  g('Transition metals', 'Groups 3–12 in the middle. Many can make more than one charge, so their names use Roman numerals.', '4,7');
  g('Halogens', 'Group 17. 7 valence electrons, form 1− ions, very reactive nonmetals. All are diatomic (F₂, Cl₂, Br₂, I₂).', '4,8');
  g('Noble gases', 'Group 18. Full outer shell (8 valence electrons, He has 2), so they almost never react.', 4);
  g('Valence electrons', 'The electrons in the outer ring (shell). They decide how an atom bonds. Main groups: the last digit of the group number.', '4,6', { also: 'outer shell' });
  g('Octet rule', 'Atoms gain, lose or share electrons to get 8 in their outer shell (H and He want 2).', '4,6');
  g('Ion', 'An atom (or group of atoms) with a charge because it gained or lost electrons.', '4,7');
  g('Cation', 'A positive ion. Made when an atom LOSES electrons. Metals make cations (Na⁺, Ca²⁺).', '4,7', { also: 'positive ion' });
  g('Anion', 'A negative ion. Made when an atom GAINS electrons. Nonmetals make anions (Cl⁻, O²⁻). Names end in -ide.', '4,7', { also: 'negative ion' });
  g('Ion charge', 'Protons minus electrons. Lose electrons → positive. Gain electrons → negative.', 4, { eq: 'charge = protons − electrons' });
  g('Bohr model', 'A drawing of an atom with the nucleus in the middle and electrons on rings: 2 on the first, then 8, then 8.', '3,4', { also: 'rings shells' });
  g('Atomic radius', 'The size of an atom. Gets smaller across a period (more protons pull harder) and bigger down a group (more rings).', 4, { also: 'trend size' });
  g('Electronegativity', 'How strongly an atom pulls on shared electrons. Goes up across a period and up a group. Fluorine is the highest.', '4,6', { also: 'trend' });
  g('Ionization energy', 'The energy needed to remove an electron. Goes up across a period and up a group.', 4, { also: 'trend' });
  g('Reactivity', 'How easily an element reacts. Metals: more reactive going down a group. Nonmetals: more reactive going up.', '4,8');
  g('Nuclear charge', 'The pull of the protons in the nucleus. More protons = a stronger pull on the electrons.', 4, { a: 1 });
  g('Shielding', 'Inner electrons block some of the nucleus’s pull on the outer electrons. More rings = more shielding.', 4, { a: 1 });
  g('Coulomb’s law', 'Opposite charges attract. Bigger charges pull harder; more distance makes the pull weaker.', '4,7', { a: 1, eq: 'F = k · q₁ · q₂ ÷ d²', also: 'coulombs law force' });
  g('Electron configuration', 'Where all of an atom’s electrons are, sublevel by sublevel, like 1s² 2s² 2p⁶ 3s¹.', 4, { a: 1, also: 'config' });
  g('Sublevel', 'A part of an energy level: s holds 2 electrons, p holds 6, d holds 10, f holds 14.', 4, { a: 1, also: 's p d f' });
  g('Orbital', 'A space that holds up to 2 electrons. Drawn as a box with arrows.', 4, { a: 1 });
  g('Aufbau principle', 'Electrons fill the lowest-energy sublevels first: 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p …', 4, { a: 1, also: 'filling order ladder diagonal' });
  g('Noble gas shorthand', 'Write the noble gas before the element in brackets, then the rest: Na = [Ne] 3s¹.', 4, { a: 1, also: 'abbreviated configuration' });
  g('Ground state', 'An atom with all its electrons in the lowest energy levels they can be in.', 4, { a: 1 });
  g('Excited state', 'An atom with an electron bumped up to a higher energy level (by heat or electricity).', 4, { a: 1 });
  g('Flame test', 'Heating a metal in a flame makes electrons jump up and fall back, giving off light. Each metal glows its own color.', 4, { a: 1 });
  /* ---------- Unit 3: Covalent Compounds ---------- */
  g('Covalent bond', 'Two nonmetal atoms SHARE a pair of electrons.', 6, { also: 'molecular' });
  g('Molecule', 'A group of atoms held together by covalent bonds (H₂O, CO₂).', 6);
  g('Molecular formula', 'The real number of each atom in one molecule (C₆H₁₂O₆).', '6,9', { a: 1 });
  g('Covalent prefixes', 'Used to name covalent compounds: mono-1, di-2, tri-3, tetra-4, penta-5, hexa-6, hepta-7, octa-8, nona-9, deca-10. Skip mono- on the first element.', 6, { also: 'mono di tri tetra penta hexa naming' });
  g('Lewis structure', 'A drawing of a molecule with every valence electron shown as dots (lone pairs) or lines (bonds).', 6, { also: 'dot structure electron dot' });
  g('Lone pair', 'A pair of valence electrons that is not shared in a bond.', 6, { also: 'unshared pair' });
  g('Bonding pair', 'A pair of electrons shared between two atoms. Drawn as a line.', 6);
  g('Single, double and triple bonds', 'Sharing 1, 2 or 3 pairs of electrons. Use a double or triple bond when there aren’t enough electrons to give every atom an octet.', 6);
  g('Central atom', 'The atom in the middle of a Lewis structure. Usually the one that can make the most bonds (never H).', 6);
  g('VSEPR theory', 'Electron groups around the central atom push as far apart as they can. This decides the shape.', 6, { also: 'shape' });
  g('Linear', 'Atoms in a straight line, 180°. Two groups around the center (CO₂).', 6, { also: 'shape' });
  g('Bent', 'A V shape, about 105°. Two bonds and two lone pairs on the center (H₂O).', 6, { also: 'shape' });
  g('Trigonal planar', 'A flat triangle, 120°. Three groups and no lone pairs on the center (BF₃).', 6, { also: 'shape' });
  g('Trigonal pyramidal', 'A short pyramid, about 107°. Three bonds and one lone pair on the center (NH₃).', 6, { also: 'shape' });
  g('Tetrahedral', 'Four bonds pointing to the corners of a triangle-based pyramid, 109.5° (CH₄).', 6, { also: 'shape' });
  g('Expanded octet', 'A central atom from period 3 or below with more than 8 electrons around it (PCl₅, SF₆).', 6, { a: 1 });
  g('Trigonal bipyramidal', 'Five groups around the center: three around the middle (120°) and one above and below (90°) (PCl₅).', 6, { a: 1, also: 'shape' });
  g('Octahedral', 'Six groups around the center, all at 90° (SF₆).', 6, { a: 1, also: 'shape' });
  g('Nonpolar covalent bond', 'Electrons are shared equally. Electronegativity difference less than 0.5.', 6);
  g('Polar covalent bond', 'Electrons are shared unequally. Difference 0.5 to 1.7. The more electronegative atom is δ−.', 6);
  g('Electronegativity difference', 'Bigger minus smaller. It tells the bond type.', '6,7', { eq: 'difference = bigger EN − smaller EN', also: 'polarity bond type 0.5 1.7' });
  g('Partial charge (δ+ and δ−)', 'The slightly negative end (δ−) of a polar bond is the atom that pulls harder; the other end is δ+.', 6, { also: 'delta' });
  g('Dipole', 'A molecule or bond with a + end and a − end. The arrow points toward the δ− end.', 6);
  g('Polar molecule', 'One side of the molecule is slightly negative and the other side slightly positive. Lone pairs on the center or different outer atoms make it polar.', 6, { a: 0 });
  g('Intermolecular forces (IMF)', 'Attractions BETWEEN molecules. Stronger IMF = higher boiling point and slower evaporation.', 6, { also: 'imf' });
  g('London dispersion forces', 'The weakest IMF. Every molecule has them. The only IMF in nonpolar molecules. Bigger molecules have more.', 6, { also: 'imf' });
  g('Dipole-dipole forces', 'The δ+ end of one polar molecule attracts the δ− end of another.', 6, { also: 'imf' });
  g('Hydrogen bonding', 'The strongest IMF: H bonded to N, O or F attracts a lone pair on another molecule (water).', 6, { also: 'imf' });
  g('Boiling point', 'The temperature where a liquid turns to gas. Stronger IMF = higher boiling point.', '6,7');
  g('Vapor pressure', 'How much a liquid evaporates into the space above it. Weaker IMF = higher vapor pressure.', 6, { a: 1 });
  g('Surface tension', 'How strongly the top layer of a liquid holds together (water beads up). Stronger IMF = more surface tension.', 6, { a: 1 });
  g('Viscosity', 'How thick a liquid is, how slowly it pours (honey). Stronger IMF = more viscous.', 6, { a: 1 });
  g('Cohesion', 'Molecules of the SAME liquid sticking to each other.', 6, { a: 1 });
  g('Adhesion', 'Molecules of a liquid sticking to a DIFFERENT surface (water on glass).', 6, { a: 1 });
  g('Capillary action', 'A liquid climbing up a thin tube because adhesion pulls it up the walls.', 6, { a: 1 });
  /* ---------- Unit 4: Ionic & Metallic Bonding ---------- */
  g('Ionic bond', 'A metal GIVES electrons to a nonmetal. The + and − ions attract. Electronegativity difference over 1.7.', 7);
  g('Formula unit', 'The smallest ratio of ions in an ionic compound (NaCl is 1 Na⁺ for every 1 Cl⁻).', 7);
  g('Crystal lattice', 'The repeating pattern of + and − ions in an ionic solid.', 7);
  g('Criss-cross method', 'To write an ionic formula, the size of each ion’s charge becomes the other ion’s subscript. Reduce if you can. The charges must add to zero.', 7, { also: 'ionic formula crisscross cancel charges' });
  g('Polyatomic ion', 'A group of atoms that act as one ion: NO₃⁻ nitrate, SO₄²⁻ sulfate, OH⁻ hydroxide, NH₄⁺ ammonium… Keep it in ( ) if you need more than one.', '7,9');
  g('-ide, -ate and -ite', 'A one-element anion ends in -ide (chloride). Polyatomic ions with oxygen end in -ate (nitrate, NO₃⁻) or -ite with one less O (nitrite, NO₂⁻).', 7, { also: 'ide ate ite naming' });
  g('Roman numerals in names', 'Show the charge of a transition metal: iron(III) = Fe³⁺, copper(II) = Cu²⁺.', 7, { also: 'stock system' });
  g('Metallic bond', 'Metal atoms share a “sea” of electrons that move freely around + metal ions.', 7);
  g('Sea of electrons', 'The free-moving electrons in a metal. They let metals conduct and bend without breaking.', 7);
  g('Malleable', 'Can be hammered into thin sheets without breaking. Metals are malleable.', 7);
  g('Ductile', 'Can be pulled into a wire. Metals are ductile.', 7);
  g('Brittle', 'Shatters when hit. Ionic solids are brittle: shifting a layer puts like charges next to each other.', 7);
  g('Conductivity', 'Letting electricity flow. Metals conduct as solids. Ionic compounds conduct only when melted or dissolved (ions free to move).', '7,9');
  g('Melting point', 'The temperature where a solid turns liquid. Ionic compounds: very high. Molecular: low.', 7);
  g('Alloy', 'A metal mixed with other elements, usually other metals (brass = copper + zinc; steel = iron + a little carbon).', 7);
  /* ---------- Unit 5: Chemical Reactions ---------- */
  g('Chemical equation', 'Shows a reaction with formulas: reactants → products.', 8);
  g('Reactant', 'A substance you start with. On the LEFT of the arrow.', 8);
  g('Product', 'A substance that is made. On the RIGHT of the arrow.', 8);
  g('Yields', 'The arrow (→). It means “makes” or “produces.”', 8, { also: 'arrow' });
  g('Coefficient', 'The big number in front of a formula. It tells how many molecules or units. It multiplies every atom in the formula.', '8,10');
  g('Subscript', 'The small number after a symbol. It tells how many atoms of that element are in one formula. Never change it to balance.', '7,8');
  g('Law of Conservation of Mass', 'Atoms are not made or destroyed in a reaction, so mass before = mass after. Every element has the same count on both sides.', 8, { also: 'conservation of matter' });
  g('Balanced equation', 'An equation with the same number of each kind of atom on both sides. Balance by changing coefficients only.', 8);
  g('Diatomic elements', 'Elements that exist as two-atom molecules by themselves: H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂.', '6,8', { also: 'honclbrif brinclhof' });
  g('States in equations', '(s) solid, (l) liquid, (g) gas, (aq) aqueous = dissolved in water.', 8, { also: 'state symbols s l g aq' });
  g('Aqueous (aq)', 'Dissolved in water.', '8,9');
  g('Precipitate', 'A solid that forms when two solutions are mixed. Written with (s).', '8,9');
  g('Spectator ion', 'An ion that is in the solution before and after a reaction but does not change. It just watches.', '8,9', { also: 'spectator' });
  g('Word equation', 'A reaction written in words (“sodium plus chlorine yields sodium chloride”). Turn it into formulas, then balance.', 8);
  g('Synthesis', 'Two or more things combine into one product.', 8, { eq: 'A + B → AB', also: 'combination' });
  g('Decomposition', 'One compound breaks apart into simpler substances.', 8, { eq: 'AB → A + B' });
  g('Single replacement', 'An element swaps places with one part of a compound.', 8, { eq: 'A + BC → AC + B', also: 'single displacement' });
  g('Double replacement', 'Two compounds swap partners. Often makes a precipitate, a gas or water.', 8, { eq: 'AB + CD → AD + CB', also: 'double displacement' });
  g('Combustion', 'A fuel burns in oxygen. Hydrocarbons make carbon dioxide and water.', 8, { eq: 'CₓHᵧ + O₂ → CO₂ + H₂O', also: 'burning' });
  g('Activity series', 'A list of metals (and halogens) from most to least reactive. An element can replace only one BELOW it in the list.', 8);
  g('Solubility rules', 'Tell which ionic compounds dissolve in water. Nitrates and Group 1 compounds always dissolve. The one that doesn’t dissolve is the precipitate.', '8,9');
  g('No reaction (NR)', 'What you write when a single replacement can’t happen (the element is less active).', 8);
  /* ---------- Unit 6: Solutions & Moles ---------- */
  g('Solution', 'A homogeneous mixture: one substance dissolved evenly in another.', 9);
  g('Solute', 'The substance that gets dissolved (usually the smaller amount).', 9);
  g('Solvent', 'The substance that does the dissolving (usually the bigger amount). Water is the “universal solvent.”', 9);
  g('Like dissolves like', 'Polar and ionic substances dissolve in polar solvents (water). Nonpolar dissolves in nonpolar (oil).', 9);
  g('Electrolyte', 'A substance that makes ions in water, so the solution conducts electricity. Strong: lots of ions. Weak: a few. Nonelectrolyte: none (sugar).', 9, { also: 'strong weak nonelectrolyte' });
  g('Dissolving equation', 'Shows an ionic compound splitting into its ions in water. Polyatomic ions stay together.', 9, { eq: 'CaCl₂(s) → Ca²⁺(aq) + 2 Cl⁻(aq)', also: 'dissociation' });
  g('Solubility', 'The most solute that can dissolve in an amount of solvent at a given temperature (often g per 100 g water).', 9);
  g('Solubility curve', 'A graph of solubility vs. temperature. Most solids dissolve more when hotter; gases dissolve less.', 9);
  g('Saturated', 'Holding the most solute it can at that temperature. A point ON the solubility curve.', 9);
  g('Unsaturated', 'Holding less than it could: more solute can still dissolve. BELOW the curve.', 9);
  g('Supersaturated', 'Holding more than it normally could (made by cooling slowly). ABOVE the curve. Unstable.', 9);
  g('Concentrated', 'Lots of solute in the solution.', '9,11');
  g('Dilute', 'A little solute in the solution. To dilute = add more solvent.', '9,11');
  g('Dilution', 'Adding water to make a solution less concentrated. The moles of solute stay the same.', 9, { eq: 'M₁V₁ = M₂V₂' });
  g('Mole (mol)', 'A counting number for particles, like a dozen: 1 mole = 6.02 × 10²³ particles.', '9,10');
  g('Avogadro’s number', 'The number of particles in one mole.', 9, { eq: '6.02 × 10²³ particles = 1 mol', also: 'avogadros' });
  g('Molar mass', 'The mass of one mole of a substance, in g/mol. Add the atomic masses of every atom in the formula.', '9,10', { also: 'formula mass gram formula mass' });
  g('Grams ⇄ moles', 'Grams to moles: divide by the molar mass. Moles to grams: multiply.', '9,10', { eq: 'mol = g ÷ molar mass', also: 'grams to moles conversion' });
  g('Moles ⇄ particles', 'Moles to particles: multiply by 6.02 × 10²³. Particles to moles: divide.', 9, { eq: 'particles = mol × 6.02 × 10²³' });
  g('Molarity (M)', 'Concentration: moles of solute per liter of SOLUTION. Change mL to L first.', '9,11', { eq: 'M = mol ÷ L', also: 'molar concentration' });
  g('Volumetric flask', 'A flask with one line that marks an exact volume. Put the solute in, then add water up to the line.', 9);
  g('Percent composition', 'The percent of a compound’s mass that comes from each element.', 9, { a: 1, eq: '% = mass of element in 1 mol ÷ molar mass × 100' });
  g('Empirical formula', 'The simplest whole-number ratio of atoms (CH₂O). Percent → grams → moles → ÷ smallest → × to whole numbers.', 9, { a: 1 });
  /* ---------- Unit 7: Stoichiometry ---------- */
  g('Stoichiometry', 'Using a balanced equation to find how much of one substance goes with another.', 10, { also: 'stoich' });
  g('Mole ratio', 'The ratio of coefficients in the balanced equation. Put what you WANT on top.', 10, { eq: 'mol B = mol A × (coef B ÷ coef A)' });
  g('Mole bridge', 'To go from grams of A to grams of B, change to moles first.', 10, { eq: 'g A → ÷ molar mass → mol A → × ratio → mol B → × molar mass → g B', also: 'grams to grams' });
  g('Theoretical yield', 'The amount of product the math says you should make.', 10);
  g('Actual yield', 'The amount of product you really collect in the lab (usually less).', 10);
  g('Percent yield', 'How close you got to the theoretical yield.', 10, { eq: '% yield = actual ÷ theoretical × 100' });
  g('Limiting reactant', 'The reactant that runs out first and stops the reaction. Find it with moles ÷ coefficient: the smallest number runs out first.', 10, { a: 1 });
  g('Excess reactant', 'The reactant that is left over when the reaction stops.', 10, { a: 1 });
  g('Endothermic', 'Takes IN heat. The surroundings feel cold. ΔH is positive. Products higher on the energy diagram.', '2,10', { also: 'endo' });
  g('Exothermic', 'Gives OFF heat. The surroundings feel warm. ΔH is negative. Products lower on the energy diagram.', '2,10', { also: 'exo' });
  g('Enthalpy change (ΔH)', 'The heat taken in (+) or given off (−) by a reaction, in kJ, for the amounts in the balanced equation.', 10, { eq: 'heat = mol × (ΔH ÷ coefficient)', also: 'delta h kj' });
  g('Energy diagram', 'A graph of energy during a reaction: reactants, a hill (activation energy), then products.', 10);
  g('Activation energy (Ea)', 'The energy needed to get a reaction started: the hill on an energy diagram.', 10, { eq: 'Ea = top of the hill − reactants', also: 'ea hill' });
  g('Catalyst', 'Speeds up a reaction by lowering the activation energy. It is not used up, and ΔH stays the same.', 10);
  g('Heat', 'Energy that moves from a hotter thing to a colder thing. It always flows hot → cold.', '2,10', { also: 'heat flow' });
  g('System', 'The part you are studying (the reaction, the ice cube). Everything else is the surroundings.', '2,10');
  g('Surroundings', 'Everything around the system. In an endothermic change the surroundings feel cold; in an exothermic change they feel warm.', '2,10');
  g('Specific heat (c)', 'The heat needed to warm 1 g of a substance by 1 °C. Water: 4.18 J/g·°C. Small c heats up fast.', '2,10', { also: 'specific heat capacity' });
  g('q = m·c·ΔT', 'Heat taken in or given off when a substance changes temperature.', '2,10', { eq: 'q = m × c × ΔT', also: 'mcat calorimetry heat equation' });
  g('ΔT (change in temperature)', 'How many degrees the temperature changed.', '2,10', { eq: 'ΔT = final − initial (for the size, ignore the minus sign)', also: 'delta t' });
  g('Heating curve', 'A graph of temperature as heat is added. Sloped parts: one phase warming up. Flat parts: a phase change, where the temperature stays the same.', '2,10');
  g('Phase change', 'Changing between solid, liquid and gas. The temperature stays the same while it happens. Melting and boiling take in heat; freezing and condensing give it off.', '2,10', { also: 'melting freezing boiling condensing' });
  /* ---------- Unit 8: Acids & Bases ---------- */
  g('Acid', 'Makes H⁺ (H₃O⁺) ions in water. Sour, pH below 7, turns blue litmus red. Formula usually starts with H.', 11);
  g('Base', 'Makes OH⁻ ions in water. Bitter, slippery, pH above 7, turns red litmus blue. Often a metal + OH, like NaOH (CH₃COOH ends in OH but is an acid).', 11);
  g('Neutral', 'pH 7: [H⁺] and [OH⁻] are equal (pure water).', 11);
  g('pH', 'How acidic a solution is, from 0 to 14. Each step is 10 times. Below 7 acid, 7 neutral, above 7 base.', 11, { eq: 'pH = −log[H⁺]', also: 'ph scale' });
  g('pOH', 'A number for how much OH⁻ is in a solution. Lower pOH = more basic.', 11, { eq: 'pOH = −log[OH⁻]' });
  g('pH + pOH', 'They add to 14 (at room temperature, 25 °C).', 11, { eq: 'pH + pOH = 14' });
  g('[H⁺] from pH', 'Go backward from pH to the concentration of H⁺.', 11, { eq: '[H⁺] = 10⁻ᵖᴴ', also: 'antilog concentration' });
  g('Hydronium ion (H₃O⁺)', 'What H⁺ really is in water: H⁺ attached to a water molecule.', 11);
  g('Strong acid or base', 'Breaks apart completely into ions in water. The six strong acids: HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄. Strong bases: NaOH, KOH (group 1 and 2 hydroxides).', 11);
  g('Weak acid or base', 'Only a little of it breaks into ions (acetic acid in vinegar, ammonia).', 11);
  g('Neutralization', 'An acid and a base react to make a salt and water.', 11, { eq: 'acid + base → salt + water' });
  g('Salt', 'An ionic compound made from the + ion of a base and the − ion of an acid (NaCl).', 11);
  g('Titration', 'Adding a base of known molarity to an acid (or the reverse) until it is just neutralized, to find an unknown concentration.', 11, { eq: 'MₐVₐ = M_bV_b (only when acid and base react 1 to 1)' });
  g('Indicator', 'A dye that changes color with pH: litmus, phenolphthalein (colorless in acid, pink above about pH 8), universal indicator.', 11, { also: 'litmus phenolphthalein' });
  g('Arrhenius acid and base', 'An acid makes H⁺ ions in water. A base makes OH⁻ ions in water.', 11, { also: 'arrhenius' });
  g('Equivalence point', 'The moment in a titration when the acid and base have exactly used each other up.', 11, { also: 'equivalence' });
  g('Endpoint', 'The moment in a titration when the indicator changes color (for phenolphthalein, the first faint pink that stays). It is just past the equivalence point.', 11, { also: 'end point' });
  g('Amphoteric', 'Can act as an acid or a base. Water is amphoteric: it can give away an H⁺ or take one.', 11, { a: 1 });
  g('Brønsted-Lowry acid and base', 'An acid GIVES AWAY an H⁺. A base TAKES an H⁺.', 11, { a: 1, also: 'bronsted lowry proton donor acceptor' });
  g('Conjugate base', 'What an acid becomes after it gives away H⁺: one less H, charge 1 lower (HCl → Cl⁻).', 11, { a: 1 });
  g('Conjugate acid', 'What a base becomes after it takes H⁺: one more H, charge 1 higher (NH₃ → NH₄⁺).', 11, { a: 1 });
  g('Conjugate acid–base pair', 'The same substance with and without one H⁺ (HCl and Cl⁻). One is on each side of the equation.', 11, { a: 1 });
  /* ---------- Unit 9: Gas Laws ---------- */
  g('Kinetic molecular theory', 'Gas particles are always moving, far apart, and barely attract. Hotter = faster. Their hits on the walls make pressure.', '1,2', { also: 'kmt gas particles' });
  g('Pressure', 'The push of gas particles hitting the walls of their container. More hits = more pressure.', 1);
  g('Pressure units', 'atm, kPa or mmHg.', 1, { eq: '1 atm = 101.3 kPa = 760 mmHg', also: 'atm kpa mmhg torr' });
  g('Temperature', 'A measure of the particles’ average kinetic energy: how fast they move, on average. Gas laws need kelvin.', '1,2');
  g('Kelvin', 'The temperature scale for gas laws. 0 K is absolute zero.', '1,2', { eq: 'K = °C + 273', also: 'celsius convert' });
  g('Absolute zero', '0 K (−273 °C): the coldest possible temperature, where particles would stop moving.', 1);
  g('Compressible', 'Can be squeezed into a smaller space. Gases are, because there is lots of empty space between particles.', 1);
  g('Direct relationship', 'Both go up together (or down together). Graph: a straight line going up. The ratio stays the same.', 1, { eq: 'y ÷ x stays the same' });
  g('Inverse relationship', 'One goes up while the other goes down. Graph: a curve going down. The product stays the same.', 1, { eq: 'x × y stays the same', also: 'indirect' });
  g('Boyle’s law', 'Pressure and volume are inverse (same temperature).', 1, { eq: 'P₁V₁ = P₂V₂', also: 'boyles pv' });
  g('Charles’s law', 'Volume and temperature (K) are direct (same pressure).', 1, { eq: 'V₁ ÷ T₁ = V₂ ÷ T₂', also: 'charles v/t vt' });
  g('Gay-Lussac’s law', 'Pressure and temperature (K) are direct (same volume).', 1, { eq: 'P₁ ÷ T₁ = P₂ ÷ T₂', also: 'gay lussac p/t pt' });
  g('Combined gas law', 'Pressure, volume and temperature all change.', 1, { eq: 'P₁V₁ ÷ T₁ = P₂V₂ ÷ T₂', also: 'pv/t pvt' });
  g('Ideal gas law', 'Connects pressure, volume, moles and temperature. Use L, atm, mol and K.', 1, { a: 1, eq: 'PV = nRT  (R = 0.0821 L·atm/mol·K)' });
  g('STP', 'Standard temperature and pressure: 0 °C (273 K) and 1 atm.', 1, { a: 1, also: 'standard temperature pressure' });
  g('Molar volume', 'At STP, one mole of ANY gas takes up 22.4 L.', 1, { a: 1, eq: '1 mol = 22.4 L at STP' });
  g('Dalton’s law', 'In a mixture, each gas adds its own pressure.', 1, { a: 1, eq: 'P_total = P₁ + P₂ + P₃ + …', also: 'daltons' });
  g('Partial pressure', 'The pressure one gas in a mixture pushes on its own.', 1, { a: 1 });

  var UN = { 1: 'Gases', 2: 'Heat & States of Matter', 3: 'Atom & Nuclear', 4: 'Periodic Table & Ions', 5: 'Matter & Changes', 6: 'Covalent Compounds', 7: 'Ionic & Metallic', 8: 'Chemical Reactions', 9: 'Solutions & Moles', 10: 'Stoichiometry', 11: 'Acids & Bases' };
  function norm(s) {
    return String(s).replace(/<[^>]+>/g, '').replace(/[₀-₉]/g, function (c) { return String(c.charCodeAt(0) - 8320); }).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, function (c) { return String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)); })
      .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '').toLowerCase();
  }
  function key(t) { return norm(t).replace(/^[^a-z]+/, ''); }
  G.sort(function (a, b) { return key(a.t) < key(b.t) ? -1 : key(a.t) > key(b.t) ? 1 : 0; });
  G.forEach(function (e) { e.k = key(e.t); e.s = norm(e.t + ' ' + e.d + ' ' + e.eq + ' ' + e.also); });
  var box, q = '', unit = 0, onlyEq = false;
  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function hi(text, words) {
    if (!words.length) return text;
    var out = text;
    words.forEach(function (w) { if (w.length < 2) return; var re = new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'); out = out.replace(re, '<mark>$1</mark>'); });
    return out;
  }
  function list() {
    var words = norm(q).split(/\s+/).filter(Boolean);
    var rows = G.filter(function (e) { return (!unit || e.u.indexOf(unit) >= 0) && (!onlyEq || e.eq) && words.every(function (w) { return e.s.indexOf(w) >= 0; }); });
    if (words.length) rows.sort(function (a, b) { var ta = words.some(function (w) { return a.k.indexOf(w) === 0; }) ? 0 : norm(a.t).indexOf(words[0]) >= 0 ? 1 : 2, tb = words.some(function (w) { return b.k.indexOf(w) === 0; }) ? 0 : norm(b.t).indexOf(words[0]) >= 0 ? 1 : 2; return ta - tb || (a.k < b.k ? -1 : 1); });
    var h = '', last = '';
    /* one unit and no search: visual term cards in the unit's color, plus a quick check (2026-12-10 redesign) */
    var cards = unit && !words.length && !onlyEq;
    box.querySelector('.gl-list').classList.toggle('gl-cardmode', !!cards);
    if (cards) {
      var col = C.unitColor ? C.unitColor(unit) : '#a685f2';
      h = '<div class="gl-uhead" style="--uc:' + col + '"><b>Unit ' + unit + ': ' + UN[unit] + '</b><span>' + rows.length + ' words' + (rows.some(function (e) { return e.eq; }) ? ' · 🟰 ' + rows.filter(function (e) { return e.eq; }).length + ' equations' : '') + '</span></div>' +
        (C.wordQuiz && C.wordQuiz(unit) ? '<div class="gl-check"><button class="btn primary" data-chk>🧠 Check yourself: one quick question</button></div>' : '') +
        '<div class="gl-cards">' + rows.map(function (e) {
          return '<div class="gl-card" style="--uc:' + col + '"><div class="gl-ct">' + e.t + (e.a ? ' <span class="acc">⚡ Accel</span>' : '') + (C.sayBtn ? C.sayBtn('card') : '') + '</div><div class="gl-cd">' + e.d + '</div>' +
            (e.eq ? '<div class="gl-eq">' + e.eq.replace(/_([a-z]+)/g, '<sub>$1</sub>') + '</div>' : '') + '</div>';
        }).join('') + '</div>';
      rows = rows.length ? rows : [];
    }
    if (!cards) rows.forEach(function (e) {
      var L = e.k.charAt(0).toUpperCase();
      if (!words.length && L !== last) { h += '<div class="gl-letter" id="gl-' + L + '">' + L + '</div>'; last = L; }
      h += '<div class="gl-item"><div class="gl-term">' + hi(e.t, words) + (e.a ? ' <span class="acc">⚡ Accel</span>' : '') + '</div><div class="gl-def">' + hi(e.d, words) + '</div>' +
        (e.eq ? '<div class="gl-eq">' + e.eq.replace(/_([a-z]+)/g, '<sub>$1</sub>') + '</div>' : '') +
        '<div class="gl-units">' + e.u.map(function (u) { return '<a href="#/unit/' + u + '" data-go>Unit ' + u + ': ' + UN[u] + '</a>'; }).join('') + '</div></div>';
    });
    if (!rows.length) h = '<p class="gl-none">No match for “' + esc(q) + '”. Try a shorter word, or a different spelling.</p>';
    box.querySelector('.gl-list').innerHTML = h;
    box.querySelector('.gl-count').textContent = rows.length + (rows.length === 1 ? ' entry' : ' entries');
    var have = {}; rows.forEach(function (e) { have[e.k.charAt(0).toUpperCase()] = 1; });
    box.querySelectorAll('[data-l]').forEach(function (b) { b.disabled = !!words.length || !have[b.dataset.l]; });
  }
  function check(el) {
    var wq = C.wordQuiz && C.wordQuiz(unit); if (!wq || !C.flow) return;
    el.innerHTML = '<div class="card gl-qcard"><div class="probbox"></div></div>';
    C.flow(el.querySelector('.probbox'), wq.make(), { nextLabel: '🧠 Another one', onNext: function () { check(el); } });
  }
  function chips() {
    return '<div class="chips gl-chips"><button class="chipbtn' + (!unit && !onlyEq ? ' on' : '') + '" data-u="0">All units</button>' +
      Object.keys(UN).map(function (u) { return '<button class="chipbtn' + (unit === +u ? ' on' : '') + '" data-u="' + u + '">Unit ' + u + '</button>'; }).join('') +
      '<button class="chipbtn' + (onlyEq ? ' on' : '') + '" data-eqonly>🟰 Equations only</button></div>';
  }
  function open(start) {
    if (!box) {
      box = document.createElement('div');
      box.className = 'pt-modal gl-modal';
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Glossary');
      box.innerHTML = '<div class="pt-panel gl-panel"><div class="gl-top"><div class="pt-head"><h2>📖 Glossary</h2><span class="gl-count"></span><button class="pt-x" aria-label="Close">✕</button></div>' +
        '<input class="gl-search" type="search" placeholder="Search: molarity, ΔH, PV…" aria-label="Search the glossary" autocomplete="off">' +
        '<div class="gl-chipwrap"></div><div class="gl-az">' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function (L) { return '<button data-l="' + L + '">' + L + '</button>'; }).join('') + '</div></div><div class="gl-list"></div></div>';
      document.body.appendChild(box);
      var inp = box.querySelector('.gl-search');
      inp.addEventListener('input', function () { q = inp.value; list(); box.querySelector('.gl-list').scrollTop = 0; });
      box.addEventListener('click', function (ev) {
        var t = ev.target;
        if (t === box || t.closest('.pt-x')) return close();
        if (t.closest('[data-go]')) return close();
        var u = t.closest('[data-u]');
        if (u) { unit = +u.dataset.u; onlyEq = false; box.querySelector('.gl-chipwrap').innerHTML = chips(); return list(); }
        if (t.closest('[data-eqonly]')) { onlyEq = !onlyEq; unit = 0; box.querySelector('.gl-chipwrap').innerHTML = chips(); return list(); }
        if (t.closest('[data-chk]')) return check(t.closest('.gl-check'));
        var l = t.closest('[data-l]');
        if (l) { var tgt = box.querySelector('#gl-' + l.dataset.l); if (tgt) tgt.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
      });
    }
    if (start && start.unit != null) { unit = start.unit; onlyEq = false; }
    box.querySelector('.gl-chipwrap').innerHTML = chips();
    list();
    box.classList.add('show');
    document.body.style.overflow = 'hidden';
    var i = box.querySelector('.gl-search'); if (i && !/Mobi|Android/i.test(navigator.userAgent)) i.focus();
  }
  function close() { if (box) box.classList.remove('show'); document.body.style.overflow = ''; }
  addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && box && box.classList.contains('show')) close(); });
  C.glOpen = open;
  C.GLOSSARY = G;
})();

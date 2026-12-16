/* Biology Study Lab: Concept Link Lab (batch 14). Concept maps written for practice. Each link: from, right phrase, to, two wrong phrases, a short reason. */
window.CLM14_DATA = { topics: [
  { id: 'protein', title: 'From gene to protein', nodes: ['DNA', 'mRNA', 'ribosome', 'tRNA', 'amino acids', 'protein', 'nucleus'], links: [
    ['DNA', 'is transcribed into', 'mRNA', ['is translated into', 'is made of'], 'Transcription copies a gene from DNA into mRNA. Translation is the step that reads mRNA to build a protein.'],
    ['mRNA', 'is read by the', 'ribosome', ['is built by the', 'copies the'], 'The ribosome reads the mRNA codons, three bases at a time.'],
    ['tRNA', 'delivers', 'amino acids', ['is made of', 'is copied from'], 'Each tRNA carries one amino acid to the ribosome.'],
    ['tRNA', 'matches its anticodon to a codon on', 'mRNA', ['is transcribed from', 'is the same molecule as'], 'The anticodon pairs with the matching codon, so the right amino acid is added.'],
    ['amino acids', 'are joined together to make a', 'protein', ['are copied from a', 'are broken down from a'], 'A protein is a chain of amino acids that folds into a shape.'],
    ['nucleus', 'contains the', 'DNA', ['is made of the', 'is read by the'], 'In eukaryotic cells the DNA stays in the nucleus.'] ] },
  { id: 'division', title: 'Cell division', nodes: ['interphase', 'S phase', 'sister chromatids', 'mitosis', 'daughter cells', 'cell cycle'], links: [
    ['interphase', 'includes', 'S phase', ['comes after', 'is another name for'], 'Interphase is G1, S, and G2. S phase is where DNA is copied.'],
    ['S phase', 'makes', 'sister chromatids', ['separates', 'is made of'], 'DNA replication makes a second, identical copy of each chromosome.'],
    ['sister chromatids', 'separate during anaphase of', 'mitosis', ['join together during', 'are destroyed in'], 'In anaphase the sister chromatids are pulled apart.'],
    ['mitosis', 'produces two identical', 'daughter cells', ['produces four different', 'begins with two'], 'Mitosis makes two cells with the same DNA as the parent cell.'],
    ['mitosis', 'is one stage of the', 'cell cycle', ['is the same thing as the', 'is longer than the'], 'The cell cycle is the whole life of a dividing cell. Mitosis is only the part where the nucleus divides.'] ] },
  { id: 'meiosis', title: 'Meiosis and variation', nodes: ['meiosis', 'homologous chromosomes', 'crossing over', 'genetic variation', 'gametes', 'fertilization', 'body cells'], links: [
    ['meiosis', 'produces four different', 'gametes', ['produces two identical', 'is another name for'], 'Meiosis makes four cells, each with half the chromosomes, and they are not identical.'],
    ['homologous chromosomes', 'swap segments in', 'crossing over', ['are copied during', 'are made by'], 'In prophase I, the matching chromosomes exchange pieces.'],
    ['crossing over', 'increases', 'genetic variation', ['decreases', 'has no effect on'], 'The swapped pieces make new combinations of alleles.'],
    ['fertilization', 'joins two', 'gametes', ['splits', 'is the same as one of the'], 'An egg and a sperm join to form a zygote.'],
    ['gametes', 'have half as many chromosomes as', 'body cells', ['have twice as many chromosomes as', 'have the same number of chromosomes as'], 'Halving the number means fertilization restores the full number.'] ] },
  { id: 'transport', title: 'Moving across the membrane', nodes: ['diffusion', 'concentration gradient', 'osmosis', 'water', 'selectively permeable membrane', 'active transport', 'ATP'], links: [
    ['diffusion', 'moves particles down a', 'concentration gradient', ['moves particles up a', 'needs ATP to climb a'], 'Diffusion goes from high concentration to low concentration, with no energy needed.'],
    ['osmosis', 'is the diffusion of', 'water', ['is the active transport of', 'is the movement of solutes through'], 'Osmosis is the diffusion of water across a membrane.'],
    ['water', 'moves across a', 'selectively permeable membrane', ['is blocked by every', 'is made by a'], 'The membrane lets some things through, such as water, and blocks others.'],
    ['active transport', 'requires', 'ATP', ['releases', 'never uses'], 'Cells use energy to move particles against their gradient.'],
    ['active transport', 'can move particles against a', 'concentration gradient', ['only moves particles down a', 'cannot cross a'], 'Moving from low to high concentration takes energy, so only active transport can do it.'] ] },
  { id: 'enzymes', title: 'Enzymes', nodes: ['enzyme', 'active site', 'substrate', 'product', 'high temperature', 'denaturation'], links: [
    ['enzyme', 'has an', 'active site', ['is a type of', 'is used up by an'], 'The active site is the part of the enzyme where the substrate binds.'],
    ['substrate', 'binds to the', 'active site', ['is made by the', 'is the same as the'], 'The substrate fits the active site, like a key in a lock.'],
    ['enzyme', 'speeds up the change of substrate into', 'product', ['is turned into', 'is used up making'], 'Enzymes are catalysts. They are not used up.'],
    ['high temperature', 'can cause', 'denaturation', ['prevents', 'repairs'], 'Too much heat breaks the bonds that hold the enzyme in shape.'],
    ['denaturation', 'changes the shape of the', 'active site', ['makes bigger copies of the', 'has no effect on the'], 'Once the shape changes, the substrate no longer fits.'] ] },
  { id: 'genetics', title: 'Genetics', nodes: ['gene', 'alleles', 'genotype', 'phenotype', 'dominant allele', 'Punnett square'], links: [
    ['gene', 'comes in different versions called', 'alleles', ['is a smaller part of one of the', 'is the same thing as'], 'For example, a flower color gene might have a purple allele and a white allele.'],
    ['genotype', 'is the combination of', 'alleles', ['is the visible result of', 'is a prediction made by'], 'The genotype is the alleles an organism has, such as Aa.'],
    ['alleles', 'work together to produce the', 'phenotype', ['are produced by the', 'are a picture of the'], 'The phenotype is the trait that can be seen or measured.'],
    ['dominant allele', 'shows up in the phenotype of a', 'heterozygous genotype', ['is hidden in every', 'is always missing from a'], 'A dominant allele is expressed even when only one copy is present.'],
    ['Punnett square', 'predicts the possible', 'genotype', ['records the actual', 'changes the'], 'A Punnett square shows possible outcomes and their chances, not a guarantee.'] ] },
  { id: 'evolution', title: 'Evolution', nodes: ['mutation', 'genetic variation', 'natural selection', 'population', 'adaptation', 'survival and reproduction'], links: [
    ['mutation', 'is a source of new', 'genetic variation', ['is caused by', 'removes'], 'Mutations make new alleles that were not in the population before.'],
    ['natural selection', 'acts on', 'genetic variation', ['creates', 'prevents'], 'Selection can only favor traits that already vary in a population.'],
    ['natural selection', 'changes the traits of a', 'population', ['changes the traits of one individual in a', 'is another name for a'], 'Populations change over generations. Individuals do not evolve.'],
    ['adaptation', 'improves the chances of', 'survival and reproduction', ['is caused by a lack of', 'prevents'], 'An adaptation is an inherited trait that helps organisms in their environment.'],
    ['population', 'inherits an', 'adaptation', ['learns an', 'loses every'], 'Traits are passed on through genes, not learned during life.'] ] },
  { id: 'ecology', title: 'Energy and matter in ecosystems', nodes: ['sunlight', 'photosynthesis', 'producers', 'consumers', 'decomposers', 'nutrients', 'food web'], links: [
    ['producers', 'use sunlight for', 'photosynthesis', ['are made by', 'eat'], 'Photosynthesis turns light energy into chemical energy stored in sugars.'],
    ['photosynthesis', 'captures energy from', 'sunlight', ['releases energy to', 'is made by'], 'The energy in nearly every food web started as sunlight.'],
    ['consumers', 'get energy by eating', 'producers', ['make food for', 'break down'], 'Consumers cannot make their own food, so they eat producers or other consumers.'],
    ['decomposers', 'break down dead organisms and return', 'nutrients', ['use sunlight to make', 'eat only living'], 'Decomposers recycle matter back to the soil and water.'],
    ['energy', 'flows in one direction through a', 'food web', ['is recycled in a', 'is made by a'], 'Energy enters as light and leaves as heat. Matter is recycled, energy is not.'] ] }
] };
(function () {
  // 'energy' is used as a node in the last link, so add it to that topic's node list
  var t = window.CLM14_DATA.topics[6]; if (t.nodes.indexOf('energy') < 0) t.nodes.push('energy');
  // 'interphase' and 'population' etc. are used as repeated ends: make sure every end is a node
  window.CLM14_DATA.topics.forEach(function (tp) { tp.links.forEach(function (l) { [l[0], l[2]].forEach(function (n) { if (tp.nodes.indexOf(n) < 0) tp.nodes.push(n); }); }); });
})();

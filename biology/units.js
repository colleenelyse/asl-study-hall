/* Biology Study Lab: Units 1 to 3 review (DNA and protein synthesis; karyotypes, the cell cycle, mitosis and meiosis).
   Self-contained: its own questions, short lessons and its own saved progress (localStorage key aslcool.biology.units.v1).
   Original practice written from the Biology Prep course map and unit review topics, not copied from any class document. */
(function () {
  'use strict';
  var KEY = 'aslcool.biology.units.v1';
    var TOPICS = {
    cer: ['u1', 'Claims, evidence and reasoning'], qual: ['u1', 'Qualitative and quantitative data'], vars: ['u1', 'Experiments and variables'], scope: ['u1', 'Using a microscope'], img: ['u1', 'Scientific images and scale'],
        dna: ['u2', 'DNA structure'], rep: ['u2', 'DNA replication'], rna: ['u2', 'DNA and RNA'], prot: ['u2', 'Making proteins'], mut: ['u2', 'Mutations'],
    kary: ['u3', 'Karyotypes and chromosomes'], gene: ['u3', 'Genes, alleles and traits'], cycle: ['u3', 'The cell cycle'], mito: ['u3', 'Mitosis'], meio: ['u3', 'Meiosis and fertilization']
  };
  var LESSONS = [
    { t: 'cer', h: 'Claims, evidence and reasoning (CER)', p: ['A claim answers the question. Evidence is the specific data or observations that support it. Reasoning explains WHY the evidence supports the claim, using a science idea.', 'Strong evidence is specific (numbers or exact observations), relevant to the claim, and enough to convince someone. Opinions and "it just seems like it" are not evidence.'] },
    { t: 'qual', h: 'Qualitative and quantitative', p: ['Qualitative observations describe with words (color, shape, texture, smell). Quantitative observations are measurements or counts with numbers and units (12 cm, 36.8 \u00B0C, 5 cells).'] },
    { t: 'vars', h: 'Experiments and variables', p: ['The independent variable is what you change on purpose. The dependent variable is what you measure to see the effect. Controlled variables are kept the same so the test is fair. A control group is the comparison group that does not get the change.', 'A good hypothesis can be tested with data.'] },
    { t: 'scope', h: 'Using a microscope', p: ['Total magnification = ocular (eyepiece) lens power \u00D7 objective lens power. A 10\u00D7 eyepiece with a 40\u00D7 objective gives 400\u00D7.', 'Start on the lowest power objective and focus with the coarse knob. Use only the fine focus knob on high power. Higher magnification shows a smaller field of view. The diaphragm controls the amount of light. Carry a microscope with two hands.'] },
    { t: 'img', h: 'Scientific images and scale', p: ['Use a scale bar or the magnification to find real size. Actual size = size in the image \u00F7 magnification. Make sure the units match (1 mm = 1000 \u00B5m).', 'When you analyze an image, describe what you observe first (qualitative, then measurements), then explain what it could mean.'] },
    { t: 'dna', h: 'DNA structure', p: ['DNA is made of building blocks called nucleotides. Each nucleotide has a phosphate, a deoxyribose sugar and a nitrogen base.', 'The sides of the ladder (the backbone) are alternating phosphates and sugars. The rungs are pairs of nitrogen bases: A pairs with T, and C pairs with G.', 'If one strand reads A T G C C A, the complementary strand reads T A C G G T.'] },
    { t: 'rep', h: 'DNA replication', p: ['Replication copies DNA before a cell divides. It happens in the nucleus.', 'Helicase unzips the double helix by breaking the hydrogen bonds between bases. DNA polymerase adds new nucleotides to each separated strand.', 'The result is two identical DNA molecules. Each has one parent (old) strand and one daughter (new) strand.'] },
    { t: 'rna', h: 'DNA compared with RNA', p: ['DNA: deoxyribonucleic acid, deoxyribose sugar, bases A, T, C, G, two strands, stays in the nucleus, stores genetic information.', 'RNA: ribonucleic acid, ribose sugar, bases A, U, C, G, one strand, travels from the nucleus to the cytoplasm, helps make proteins.'] },
    { t: 'prot', h: 'Protein synthesis', p: ['Step 1, transcription: in the nucleus, DNA is copied into messenger RNA (mRNA). Step 2, translation: at a ribosome in the cytoplasm, the mRNA is read three bases at a time (a codon), and each codon calls for one amino acid.', 'Transfer RNA (tRNA) brings the amino acids. The chain of amino acids folds into a protein. The order of amino acids sets the protein’s shape, and the shape sets its function.', 'AUG is the start codon. UAA, UAG and UGA are stop codons.'] },
    { t: 'mut', h: 'Mutations', p: ['A mutation is a change in the DNA sequence. In a substitution, one nucleotide is changed. A silent mutation does not change the amino acid. A missense mutation changes one amino acid. A nonsense mutation creates an early stop.', 'A frameshift happens when a nucleotide is added (insertion) or deleted (deletion), so every codon after it is read differently.', 'If an amino acid changes, the protein may fold differently, and then it may not work as well.'] },
    { t: 'kary', h: 'Karyotypes and chromosomes', p: ['Chromosomes are tightly coiled DNA. A karyotype is a picture of all of a person’s chromosomes, matched into pairs by size, banding pattern and centromere position.', 'Humans have 23 pairs (46 chromosomes). Pairs 1 to 22 are autosomes. The last pair is the sex chromosomes: XX for a female, XY for a male.', 'Each pair has one chromosome from each parent. These are homologous chromosomes. An extra or missing chromosome shows up when you count each numbered group and one has three (or one) instead of two.'] },
    { t: 'gene', h: 'Genes, alleles and traits', p: ['A gene is a section of DNA with instructions for a trait. An allele is one version of that gene. You get one allele from each parent.', 'Genotype is the allele combination (DD, Dd, dd). Phenotype is the trait you can observe. With D (dimples) dominant and d (no dimples) recessive, DD and Dd have dimples and dd does not. DD and dd are homozygous; Dd is heterozygous.'] },
    { t: 'cycle', h: 'The cell cycle', p: ['The cycle has interphase (the longest stage: growth, then S phase when DNA is copied, then more growth) and M phase (mitosis and cytokinesis).'] },
    { t: 'mito', h: 'Mitosis', p: ['Order: interphase, prophase, metaphase, anaphase, telophase, cytokinesis.', 'Prophase: chromosomes condense and the nuclear membrane breaks down. Metaphase: chromosomes line up in the middle. Anaphase: sister chromatids are pulled apart. Telophase: nuclear membranes re-form. Cytokinesis: the cytoplasm divides.', 'Mitosis makes two genetically identical diploid body cells. It is used for growth and repair.'] },
    { t: 'meio', h: 'Meiosis and fertilization', p: ['Meiosis makes egg and sperm cells (gametes). Gametes are haploid: 23 chromosomes in a human, half of the body-cell number of 46.', 'Crossing over swaps pieces between homologous chromosomes, so the four cells that result are genetically different from each other.', 'Fertilization joins an egg and a sperm to make a zygote, which is diploid (46) again.'] }
  ];
  /* [topic, question, correct answer, [three wrong answers], explanation] */
  var Q = [
    ['cer', 'In a CER response, what is the claim?', 'A statement that answers the question', ['The data that supports the answer', 'The science idea that explains the data', 'A list of materials'], 'Claim = answer. Evidence = data. Reasoning = the science that connects them.'],
    ['cer', 'In a CER response, what does the reasoning do?', 'Explains why the evidence supports the claim using a science idea', ['Restates the question', 'Lists more data without explaining it', 'States an opinion'], 'Reasoning is the link between evidence and claim.'],
    ['cer', 'Which is the strongest piece of evidence for the claim \u201CThe plant grew more in sunlight\u201D?', 'The plant in sunlight grew 8 cm in two weeks and the plant in shade grew 3 cm', ['The plant in sunlight looked happier', 'Most people think sunlight is good for plants', 'Plants usually grow in sunlight'], 'Strong evidence is specific, measured and directly relevant to the claim.'],
    ['cer', 'Which statement is NOT evidence?', 'I think the experiment worked because it seems right', ['The solution turned blue after 30 seconds', 'The mass increased from 12 g to 15 g', 'Eight of ten seeds sprouted'], 'Evidence is an observation or measurement, not a feeling or opinion.'],
    ['cer', 'A student has data but the claim is not supported by it. What should the student do?', 'Revise the claim to match what the evidence shows', ['Ignore the data that does not fit', 'Keep the claim and add more opinions', 'Delete the question'], 'Scientists follow the evidence and change claims when the data does not support them.'],
    ['qual', 'Which is a quantitative observation?', 'The leaf is 6.5 cm long', ['The leaf is bright green', 'The leaf feels waxy', 'The leaf looks healthy'], 'Quantitative means a number with a unit.'],
    ['qual', 'Which is a qualitative observation?', 'The liquid is cloudy and yellow', ['The liquid has a volume of 25 mL', 'The liquid is 22 \u00B0C', 'There are 14 bubbles'], 'Qualitative observations describe with words and the senses.'],
    ['qual', 'A scientist counts 43 cells in a field of view. This is', 'Quantitative data', ['Qualitative data', 'A hypothesis', 'A claim without evidence'], 'A count is a number, so it is quantitative.'],
    ['vars', 'In an experiment, the variable the scientist changes on purpose is the', 'Independent variable', ['Dependent variable', 'Controlled variable', 'Hypothesis'], 'Independent = changed. Dependent = measured result.'],
    ['vars', 'A student tests how the amount of light affects how tall bean plants grow. What is the dependent variable?', 'The height of the plants', ['The amount of light', 'The type of bean', 'The size of the pot'], 'The dependent variable is the measured outcome, here plant height.'],
    ['vars', 'Why do scientists keep controlled variables the same?', 'So the only difference is the variable being tested', ['So the data will be qualitative', 'So the experiment is faster', 'So the hypothesis is always right'], 'If other things change too, you cannot tell what caused the result.'],
    ['vars', 'What is the purpose of a control group?', 'To provide a comparison that does not receive the change', ['To receive the biggest change', 'To make the experiment longer', 'To replace the hypothesis'], 'Without a comparison group, you cannot tell whether the change had an effect.'],
    ['scope', 'A microscope has a 10\u00D7 eyepiece and a 40\u00D7 objective lens. What is the total magnification?', '400\u00D7', ['50\u00D7', '40\u00D7', '4000\u00D7'], 'Multiply the two lens powers: 10 \u00D7 40 = 400.'],
    ['scope', 'Which objective lens should you start with when you first put a slide on the stage?', 'The lowest power objective', ['The highest power objective', 'Whichever is closest', 'It does not matter'], 'Low power is easiest to focus and protects the slide and the lens.'],
    ['scope', 'Which focus knob should you use on high power?', 'The fine focus knob only', ['The coarse focus knob only', 'Both knobs at once', 'Neither knob'], 'The coarse knob moves the stage a lot and can crack a slide on high power.'],
    ['scope', 'When you switch to a higher magnification, the field of view', 'Gets smaller', ['Gets larger', 'Stays the same', 'Disappears'], 'You see more detail but a smaller area of the slide.'],
    ['scope', 'What does the diaphragm on a microscope control?', 'How much light reaches the specimen', ['The magnification', 'The focus', 'The slide position'], 'Too much or too little light can hide details.'],
    ['img', 'A cell in a photo is 20 mm long and the photo is magnified 400\u00D7. What is the cell\u2019s actual length?', '0.05 mm (50 \u00B5m)', ['8000 mm', '0.5 mm', '5 mm'], 'Actual size = image size \u00F7 magnification = 20 mm \u00F7 400 = 0.05 mm, and 0.05 mm = 50 \u00B5m.'],
    ['img', 'When you first look at a scientific image, what should you do before you decide what it means?', 'Describe what you observe, including any measurements', ['State the conclusion immediately', 'Look only for what you expect', 'Ignore labels and the scale bar'], 'Observations come first, then interpretation based on that evidence.'],
    ['img', 'A scale bar in a micrograph is labeled 10 \u00B5m and is 2 cm long in the picture. A cell in the picture is 6 cm long. About how long is the cell?', '30 \u00B5m', ['6 \u00B5m', '12 \u00B5m', '60 \u00B5m'], 'The cell is 3 times as long as the scale bar (6 \u00F7 2), so 3 \u00D7 10 \u00B5m = 30 \u00B5m.'],
    ['dna', 'What are the building blocks of DNA called?', 'Nucleotides', ['Amino acids', 'Codons', 'Chromosomes'], 'DNA is a long chain of nucleotides. Amino acids are the building blocks of proteins.'],
    ['dna', 'Which three parts make up one DNA nucleotide?', 'A phosphate, a deoxyribose sugar and a nitrogen base', ['A phosphate, a ribose sugar and an amino acid', 'A nitrogen base, an amino acid and a sugar', 'Two sugars and a phosphate'], 'Every nucleotide has a phosphate, a sugar (deoxyribose in DNA) and one of four nitrogen bases.'],
    ['dna', 'Which two parts alternate to form the sides (backbone) of the DNA ladder?', 'Phosphate and deoxyribose sugar', ['Adenine and thymine', 'Cytosine and guanine', 'Phosphate and nitrogen base'], 'The backbone is phosphate, sugar, phosphate, sugar. The bases make the rungs.'],
    ['dna', 'What makes up the rungs of the DNA ladder?', 'Pairs of nitrogen bases', ['Pairs of phosphates', 'Pairs of sugars', 'Pairs of amino acids'], 'Each rung is two nitrogen bases joined by hydrogen bonds.'],
    ['dna', 'In DNA, adenine (A) always pairs with which base?', 'Thymine (T)', ['Cytosine (C)', 'Guanine (G)', 'Uracil (U)'], 'A pairs with T, and C pairs with G. Uracil is only in RNA.'],
    ['dna', 'One strand of DNA reads A T G C C A. What is the matching strand?', 'T A C G G T', ['A T G C C A', 'U A C G G U', 'T A G C C T'], 'Pair each base: A with T, T with A, G with C, C with G, C with G, A with T.'],
    ['rep', 'Where in a eukaryotic cell does DNA replication take place?', 'In the nucleus', ['At the ribosome', 'In the cell membrane', 'In the vacuole'], 'DNA stays in the nucleus, so it is copied there.'],
    ['rep', 'What does helicase do during replication?', 'Unzips the double helix by breaking hydrogen bonds', ['Adds new nucleotides to the strands', 'Joins amino acids into a chain', 'Carries mRNA to the ribosome'], 'Helicase unwinds and separates the two strands. DNA polymerase is the enzyme that adds new nucleotides.'],
    ['rep', 'What does DNA polymerase do?', 'Adds new nucleotides to each separated strand', ['Breaks the hydrogen bonds between bases', 'Builds proteins at the ribosome', 'Turns DNA into RNA sugar'], 'Polymerase builds the new (daughter) strand by matching nucleotides to the old strand.'],
    ['rep', 'After replication, each new DNA molecule contains', 'One old (parent) strand and one new (daughter) strand', ['Two brand-new strands', 'Two old strands only', 'One strand of DNA and one of RNA'], 'That is why the two copies are identical to the original and to each other.'],
    ['rna', 'Which sugar is found in RNA?', 'Ribose', ['Deoxyribose', 'Glucose', 'Sucrose'], 'RNA is ribonucleic acid, so its sugar is ribose. DNA has deoxyribose.'],
    ['rna', 'Which base is found in RNA but NOT in DNA?', 'Uracil (U)', ['Thymine (T)', 'Adenine (A)', 'Guanine (G)'], 'RNA uses U where DNA uses T.'],
    ['rna', 'Which statement correctly compares DNA and RNA?', 'DNA is double-stranded and stays in the nucleus; RNA is single-stranded and can travel to the cytoplasm', ['DNA is single-stranded; RNA is double-stranded', 'Both stay in the nucleus and both contain thymine', 'RNA stores the genetic information and DNA builds proteins'], 'DNA is the long-term storage; RNA is a working copy that helps make proteins.'],
    ['prot', 'What is the FIRST process of protein synthesis?', 'Transcription', ['Translation', 'Replication', 'Mutation'], 'Transcription copies a gene from DNA into mRNA. Translation then uses the mRNA to build the protein.'],
    ['prot', 'What happens during transcription?', 'DNA is copied into messenger RNA (mRNA)', ['mRNA is read to build a chain of amino acids', 'DNA makes an exact DNA copy of itself', 'A protein is folded into its shape'], 'Transcription is DNA to mRNA, in the nucleus.'],
    ['prot', 'Where does translation take place?', 'At a ribosome in the cytoplasm', ['In the nucleus on the DNA', 'In the cell membrane', 'Inside the vacuole'], 'Ribosomes read the mRNA and assemble amino acids into a protein.'],
    ['prot', 'A codon is', 'Three mRNA bases that call for one amino acid', ['One DNA base that makes a protein', 'A type of amino acid', 'A section of a chromosome'], 'The ribosome reads mRNA three bases at a time.'],
    ['prot', 'What is the job of transfer RNA (tRNA)?', 'To bring the correct amino acid to the ribosome', ['To copy DNA in the nucleus', 'To unzip the DNA strands', 'To store the genetic code'], 'Each tRNA matches a codon and carries the amino acid that codon calls for.'],
    ['prot', 'The DNA template strand reads T A C. What does the mRNA read?', 'A U G', ['A T G', 'T A C', 'U A C'], 'mRNA pairs with the template: T with A, A with U, C with G. AUG is also the start codon.'],
    ['prot', 'The DNA template reads C T T. Using the pairing rules, what are the mRNA codon and its amino acid (GAA = glutamic acid)?', 'G A A, glutamic acid', ['G A A, leucine', 'C U U, glutamic acid', 'G A T, glutamic acid'], 'C pairs with G, T with A, T with A, so the codon is GAA, which calls for glutamic acid.'],
    ['mut', 'A mutation in which one nucleotide is changed to another is a', 'Substitution', ['Insertion', 'Deletion', 'Replication'], 'Insertions add a nucleotide and deletions remove one. A substitution swaps one for another.'],
    ['mut', 'A change in DNA that does NOT change the amino acid sequence is a', 'Silent mutation', ['Missense mutation', 'Nonsense mutation', 'Frameshift mutation'], 'Several codons call for the same amino acid, so some changes make no difference to the protein.'],
    ['mut', 'A change in DNA that changes one amino acid in the protein is a', 'Missense mutation', ['Silent mutation', 'Nonsense mutation', 'Insertion'], 'Missense means the codon now calls for a different amino acid.'],
    ['mut', 'A change in DNA that causes a protein to stop being made too early is a', 'Nonsense mutation', ['Silent mutation', 'Missense mutation', 'Replication error only'], 'The mutation turns a codon into a stop codon (UAA, UAG or UGA).'],
    ['mut', 'Adding or deleting one nucleotide causes a', 'Frameshift mutation', ['Silent mutation', 'Missense substitution only', 'Change in chromosome number'], 'Because codons are read in threes, adding or deleting one base changes every codon after it.'],
    ['mut', 'Why can changing one amino acid change how a protein works?', 'The amino acid sequence sets the protein’s shape, and shape determines function', ['Amino acids are the same in every protein', 'The protein is no longer made in the ribosome', 'Proteins have no shape'], 'A different amino acid can make the chain fold differently, so the protein may not do its job.'],
    ['mut', 'An mRNA codon changes from G A A to G A G because of a DNA substitution. Both codons call for glutamic acid. What kind of mutation is this?', 'Silent', ['Missense', 'Nonsense', 'Frameshift'], 'A substitution happened, but the amino acid stayed the same, so it is silent.'],
    ['mut', 'In sickle cell disease, one DNA base in the hemoglobin gene is substituted. What is the best explanation of how that can change the red blood cell?', 'One amino acid in hemoglobin changes, the protein folds differently, and the cell becomes sickle-shaped', ['Extra chromosomes make red blood cells bigger', 'The cell stops copying its DNA', 'Hemoglobin is no longer transcribed into DNA'], 'DNA change, then amino acid change, then protein shape change, then a change in the trait.'],
    ['prot', 'The DNA template triplet is T G G. What are the mRNA codon and the amino acid (ACC = threonine)?', 'A C C, threonine (Thr)', ['U G G, tryptophan (Trp)', 'A C C, arginine (Arg)', 'T G G, threonine (Thr)'], 'Pair each base with the template: T with A, G with C, G with C. That gives ACC, which calls for threonine.'],
    ['prot', 'The DNA template triplet is G C T. What are the mRNA codon and the amino acid (CGA = arginine)?', 'C G A, arginine (Arg)', ['C G U, arginine (Arg)', 'G C U, alanine (Ala)', 'C G A, methionine (Met)'], 'G pairs with C, C with G, and T with A, so the mRNA is C G A. The codon CGA calls for arginine.'],
    ['mut', 'In a model of sickle cell disease, the DNA triplet G A G changes to G T G, and the amino acid changes from Leu to His. What type of mutation is this?', 'Missense substitution', ['Silent substitution', 'Nonsense substitution', 'Frameshift deletion'], 'One base was changed (a substitution) and one amino acid changed, so it is a missense mutation.'],
    ['mut', 'One A is deleted from the second DNA triplet, and the second, third and fourth amino acids all change. Which type of mutation is this, and how do you know?', 'Frameshift deletion: a base was removed and every amino acid after it changed', ['Silent substitution: the protein stays the same', 'Missense substitution: only one amino acid changed', 'Insertion: a base was added to the second triplet'], 'Removing a base shifts the reading frame, so the amino acids from that point on can all change.'],
    ['mut', 'In the third DNA triplet a T changes to a C, but the third amino acid (Glu) stays the same. Which type of mutation is this?', 'Silent mutation', ['Missense mutation', 'Nonsense mutation', 'Frameshift mutation'], 'The base changed, but the amino acid did not, so the protein is the same. That is a silent mutation.'],
    ['kary', 'What tightly coiled structures of DNA are lined up in a karyotype?', 'Chromosomes', ['Genes only', 'Codons', 'Ribosomes'], 'A karyotype is a picture of the chromosomes arranged in pairs.'],
    ['kary', 'How many chromosomes are in a typical human body cell?', '46', ['23', '44', '48'], '23 pairs, so 46 in total. Egg and sperm cells have 23.'],
    ['kary', 'A karyotype shows one X and one Y chromosome. This person is', 'Male (XY)', ['Female (XX)', 'Impossible to tell', 'Male with an abnormality'], 'XX is female and XY is male.'],
    ['kary', 'How do scientists decide which chromosomes pair up?', 'By size, banding pattern and centromere position', ['By color only', 'By the order they were found in the cell', 'By the number of genes they have'], 'Matching pairs look alike in length, banding and where the centromere sits.'],
    ['kary', 'How can you spot an abnormality such as trisomy in a karyotype?', 'Count the chromosomes in each numbered group; one group has three instead of two', ['Look for a missing sex chromosome only', 'Check whether the chromosomes are different colors', 'Measure the longest chromosome'], 'Every numbered group should have two. An extra copy (three) or a missing one is the abnormality.'],
    ['kary', 'One chromosome in each pair comes from the mother and one from the father. What are these matching pairs called?', 'Homologous chromosomes', ['Sister chromatids', 'Sex chromosomes', 'Gametes'], 'Homologous chromosomes carry the same genes, but they may carry different alleles.'],
    ['kary', 'Chromosomes 1 to 22 are called ____ and the final pair is called ____.', 'autosomes; sex chromosomes', ['sex chromosomes; autosomes', 'alleles; genes', 'gametes; zygotes'], 'Autosomes are the non-sex chromosomes. Pair 23 decides sex.'],
    ['gene', 'A specific version of a gene is called a(n)', 'Allele', ['Chromosome', 'Genotype', 'Gamete'], 'A gene is the section of DNA for a trait. An allele is one version of it.'],
    ['gene', 'A person has the alleles Dd for cheek dimples (D = dimples, dominant). What is their genotype and phenotype?', 'Heterozygous genotype; dimples phenotype', ['Homozygous recessive genotype; no dimples', 'Homozygous dominant genotype; no dimples', 'Heterozygous genotype; no dimples'], 'Dd has two different alleles (heterozygous). The dominant allele D shows, so dimples.'],
    ['gene', 'Which genotype gives NO dimples (D = dimples, d = no dimples)?', 'dd', ['DD', 'Dd', 'Dd or DD'], 'The recessive trait shows only when both alleles are recessive.'],
    ['gene', 'The observable trait, such as having dimples, is called the', 'Phenotype', ['Genotype', 'Allele', 'Karyotype'], 'Phenotype is what you can see. Genotype is the allele combination.'],
    ['gene', 'In a model, an extra copy of chromosome 16 means an extra copy of the MC1R gene, and cells make more of the dark pigment eumelanin. Which explanation fits this model?', 'More gene copies can mean more pigment made, which may lead to darker hair', ['Extra chromosomes always make hair lighter', 'Pigment is made only from the mother’s chromosomes', 'Gene copies have no effect on pigment'], 'The reasoning links chromosome, gene copies, protein/pigment amount and the trait.'],
    ['cycle', 'Which is the longest stage of the cell cycle?', 'Interphase', ['Prophase', 'Metaphase', 'Cytokinesis'], 'Cells spend most of their time in interphase growing, copying DNA and preparing to divide.'],
    ['cycle', 'During which phase is DNA copied?', 'S phase (part of interphase)', ['Metaphase', 'Telophase', 'Cytokinesis'], 'S stands for synthesis: the DNA is replicated before mitosis begins.'],
    ['cycle', 'Which two events make up the M phase?', 'Mitosis and cytokinesis', ['Replication and transcription', 'G1 and G2', 'Fertilization and meiosis'], 'M phase is the division part of the cycle.'],
    ['mito', 'Which is the correct order of the stages of the cell cycle?', 'Interphase, prophase, metaphase, anaphase, telophase, cytokinesis', ['Interphase, metaphase, prophase, anaphase, cytokinesis, telophase', 'Prophase, interphase, metaphase, telophase, anaphase, cytokinesis', 'Interphase, prophase, anaphase, metaphase, telophase, cytokinesis'], 'A memory aid: I, P, M, A, T, then C for the cytoplasm splitting.'],
    ['mito', 'In which phase do chromosomes line up in the middle of the cell?', 'Metaphase', ['Prophase', 'Anaphase', 'Telophase'], 'Metaphase: lined up in the middle. Anaphase: pulled apart.'],
    ['mito', 'In which phase are sister chromatids pulled apart to opposite ends of the cell?', 'Anaphase', ['Prophase', 'Metaphase', 'Telophase'], 'Spindle fibers shorten and pull each chromatid toward a pole.'],
    ['mito', 'What happens in prophase?', 'Chromosomes condense and the nuclear membrane breaks down', ['Nuclear membranes re-form', 'The cytoplasm divides', 'DNA is copied'], 'Re-forming nuclear membranes happen in telophase, and the cytoplasm divides in cytokinesis.'],
    ['mito', 'What happens in telophase?', 'The nuclear membranes re-form around two new sets of chromosomes', ['Chromosomes line up in the middle', 'The chromosomes condense for the first time', 'The cell grows and copies its DNA'], 'Telophase reverses prophase. Cytokinesis then splits the cytoplasm.'],
    ['mito', 'Mitosis and cytokinesis produce', 'Two genetically identical diploid body cells', ['Four genetically different haploid cells', 'Two haploid sex cells', 'One cell with double the chromosomes'], 'Mitosis is for growth and repair, so the new cells match the original.'],
    ['mito', 'Two body processes that rely on mitosis are', 'Growth and repair of damaged tissue', ['Making eggs and sperm', 'Fertilization and crossing over', 'Transcription and translation'], 'Eggs and sperm come from meiosis.'],
    ['mito', 'A cat’s body cell has 38 chromosomes. After mitosis and cytokinesis, how many chromosomes does each daughter cell have?', '38', ['19', '76', '2'], 'Mitosis makes identical diploid cells, so the number stays the same.'],
    ['meio', 'Which process makes egg and sperm cells?', 'Meiosis', ['Mitosis', 'Replication', 'Transcription'], 'Meiosis makes gametes with half the chromosome number.'],
    ['meio', 'How many chromosomes are in a human egg or sperm cell?', '23', ['46', '44', '92'], 'Gametes are haploid (n = 23). A body cell is diploid (2n = 46).'],
    ['meio', 'What is the cell called when an egg and sperm join?', 'A zygote', ['A gamete', 'A karyotype', 'A chromatid'], 'Fertilization makes a zygote with 46 chromosomes: 23 from each parent.'],
    ['meio', 'A zygote is diploid. Why?', 'It gets 23 chromosomes from the egg and 23 from the sperm', ['It copies its DNA twice', 'It gets all 46 from the mother', 'Mitosis doubles the egg’s chromosomes'], '23 + 23 = 46, which restores the diploid number.'],
    ['meio', 'What is crossing over?', 'Homologous chromosomes swap pieces during meiosis', ['Sister chromatids are pulled apart in mitosis', 'An egg and a sperm join', 'DNA is copied in S phase'], 'Crossing over is one reason the cells made by meiosis are genetically different.'],
    ['meio', 'Compare the cells made by meiosis with the cells made by mitosis.', 'Meiosis makes four genetically different haploid cells; mitosis makes two identical diploid cells', ['Meiosis makes two identical diploid cells; mitosis makes four haploid cells', 'Both make four identical haploid cells', 'Both make two genetically different diploid cells'], 'Meiosis: gametes, half the chromosomes, variety. Mitosis: body cells, same number, identical.']
  ];

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return 'q' + (h >>> 0).toString(36); }
  Q.forEach(function (q) { q.id = hash(q[1] + q[2]); });

  var st = { unit: 'all', n: 10, round: null };

  function render(ctx) {
    if (window.UnitsReview && window.UnitsReview.preset) { st.unit = window.UnitsReview.preset; window.UnitsReview.preset = null; st.round = null; }
    var esc = ctx.esc, setMain = ctx.setMain, shuffled = ctx.shuffled, head = ctx.pageHead;
    var p = load(); p.m = p.m || {}; p.best = p.best || {};
    var U4 = ctx.unit4 ? ctx.unit4() : [];
    U4.forEach(function (q) { q.id = hash(q[1] + q[2]); });
    var ALL = Q.concat(U4);
    function unitOf(q) { return TOPICS[q[0]] ? TOPICS[q[0]][0] : 'u4'; }
    function topicOf(q) { return TOPICS[q[0]] ? TOPICS[q[0]][1] : q[5]; }
    function missedCount() { return ALL.filter(function (q) { return p.m[q.id] === 0; }).length; }
    function pool(unit) { return unit === 'final' ? ALL : unit === 'all' ? Q : ALL.filter(function (q) { return unitOf(q) === unit; }); }

    function home() {
      var done = Object.keys(p.m).length, right = Object.keys(p.m).filter(function (k) { return p.m[k] === 1; }).length;
      var lessonHtml = LESSONS.map(function (l) {
        return '<details class="card lesson"><summary><span>' + esc('Unit ' + TOPICS[l.t][0].slice(1)) + ' · ' + esc(l.h) + '</span></summary><ul class="teach">' + l.p.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>';
      }).join('');
      setMain(head('Earlier units', 'Units 1 to 3 review', 'Practice for Unit 1 (claims, evidence and the microscope), Unit 2 (DNA and protein synthesis) and Unit 3 (karyotypes, the cell cycle, mitosis and meiosis). Original questions, untimed, with an explanation for every answer. Unit 1 questions cover general science skills, so check them against your own study guide. Pick \u201CFinal mix\u201D to practice all four units together.') +
        '<div class="statline"><div class="stat"><strong>' + done + ' / ' + ALL.length + '</strong><span>Questions tried</span></div><div class="stat"><strong>' + (done ? Math.round(100 * right / done) + '%' : '—') + '</strong><span>Currently right</span></div><div class="stat"><strong>' + missedCount() + '</strong><span>To revisit</span></div></div>' +
        '<section class="section card"><h2>Start a practice round</h2><div class="toolbar"><label for="u-unit">Unit</label><select id="u-unit"><option value="final">Final mix: Units 1 to 4</option><option value="all">Units 1 to 3</option><option value="u1">Unit 1: Claims, evidence, microscope</option><option value="u2">Unit 2: DNA and protein synthesis</option><option value="u3">Unit 3: Karyotypes, cell cycle, mitosis, meiosis</option><option value="u4">Unit 4: Cells and homeostasis (from the main practice bank)</option></select><label for="u-n">Questions</label><select id="u-n"><option>10</option><option>20</option><option>30</option></select></div><div class="row"><button id="u-go" class="primary">Start practice</button><button id="u-miss"' + (missedCount() ? '' : ' disabled') + '>Practice my missed questions (' + missedCount() + ')</button></div></section>' +
        '<section class="section"><div class="section-heading"><h2>Quick review</h2><span class="muted small">Tap a topic to open it</span></div>' + lessonHtml + '</section>' +
        '<p class="footer-note">Progress stays on this device. These are practice questions for review, not the real exam. Use your teacher’s study guide for what is on the test. <button id="u-reset" class="ghost danger smallbtn">Reset Units 1 to 3 progress</button></p>');
      document.getElementById('u-unit').value = st.unit; document.getElementById('u-n').value = String(st.n);
      document.getElementById('u-go').onclick = function () { st.unit = document.getElementById('u-unit').value; st.n = +document.getElementById('u-n').value; start(shuffled(pool(st.unit)).slice(0, st.n)); };
      document.getElementById('u-miss').onclick = function () { start(shuffled(ALL.filter(function (q) { return p.m[q.id] === 0; }))); };
      document.getElementById('u-reset').onclick = function () { if (confirm('Reset your Units 1 to 3 progress on this device?')) { localStorage.removeItem(KEY); render(ctx); } };
    }

    function start(list) {
      if (!list.length) { home(); return; }
      st.round = { list: list, i: 0, score: 0, missed: [] };
      ask();
    }

    function ask() {
      var r = st.round, q = r.list[r.i], opts = shuffled([q[2]].concat(q[3]));
      setMain('<p class="subheading">' + esc(topicOf(q)) + '</p><div class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · ' + r.score + ' right so far</div><div class="progressbar" aria-hidden="true"><i style="width:' + (100 * r.i / r.list.length) + '%"></i></div>' +
        '<div class="card"><h2 id="u-q">' + esc(q[1]) + '</h2><div class="quiz-options" role="group" aria-labelledby="u-q">' + opts.map(function (o, k) { return '<button class="option" data-o="' + k + '"><span class="letter">' + 'ABCD'[k] + '</span>' + esc(o) + '</button>'; }).join('') + '</div><div id="u-fb" aria-live="polite"></div></div><p><a class="btn ghost smallbtn" href="#units" id="u-quit">Stop and go back</a></p>');
      document.getElementById('u-quit').onclick = function (e) { e.preventDefault(); home(); };
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b, k) {
        b.onclick = function () {
          var ok = opts[k] === q[2];
          btns.forEach(function (x, j) { x.disabled = true; if (opts[j] === q[2]) x.classList.add('correct'); else if (j === k) x.classList.add('wrong'); });
          p.m[q.id] = ok ? 1 : 0; save(p);
          if (ok) r.score++; else r.missed.push(q);
          var last = r.i + 1 >= r.list.length;
          document.getElementById('u-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(q[2])) + '</strong>' + esc(q[4]) + '</div><button id="u-next" class="primary">' + (last ? 'See my results' : 'Next question') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect. The correct answer is ' + q[2];
          var nb = document.getElementById('u-next'); nb.focus();
          nb.onclick = function () { r.i++; if (r.i >= r.list.length) done(); else ask(); };
        };
      });
    }

    function done() {
      var r = st.round, pct = Math.round(100 * r.score / r.list.length), key = st.unit;
      p.best[key] = Math.max(p.best[key] || 0, pct); save(p);
      setMain(head('Round complete', r.score + ' of ' + r.list.length + ' right (' + pct + '%)', r.missed.length ? 'Review the ones you missed below, then try them again.' : 'No misses this round. Try a longer round or the other unit.') +
        (r.missed.length ? '<section class="card"><h2>To review</h2><ul class="result-list">' + r.missed.map(function (q) { return '<li><strong>' + esc(q[1]) + '</strong><br>' + esc(q[2]) + '. <span class="muted">' + esc(q[4]) + '</span></li>'; }).join('') + '</ul></section>' : '') +
        '<div class="row" style="margin-top:16px">' + (r.missed.length ? '<button id="u-again" class="primary">Try my missed ones again</button>' : '') + '<button id="u-new"' + (r.missed.length ? '' : ' class="primary"') + '>New round</button></div>');
      var a = document.getElementById('u-again'); if (a) a.onclick = function () { start(shuffled(r.missed)); };
      document.getElementById('u-new').onclick = home;
    }
    home();
  }
  window.UnitsReview = { render: render, count: Q.length, bank: function (unit) { return Q.filter(function (q) { return unit === 'all' || TOPICS[q[0]][0] === unit; }).map(function (q) { return { p: q[1], a: q[2], w: q[3], e: q[4], t: TOPICS[q[0]][1], k: q[0] }; }); }, lessons: function () { return LESSONS.map(function (l) { return { k: l.t, h: l.h, p: l.p, u: TOPICS[l.t][0] }; }); } };
})();

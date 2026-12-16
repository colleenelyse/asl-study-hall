/* asl.cool/anatomy — Unit 1: Introduction to A&P. Written 2026-12-12 from the class slides (class-notes/u11.txt, u12.txt, u1arena.txt). */
AN.addUnit({
  id: 'u1',
  num: '1',
  name: 'Introduction to A&P',
  color: '#4dabf7', emoji: '🧭',
  tile: 'img/c/tile-intro.jpg',
  blurb: 'The words, directions, maps, and systems you need for the rest of the course.',
  sections: [

  /* ================= 1. What A&P is ================= */
  {
    id: 'apintro',
    name: 'What A&P is and what life needs',
    emoji: '🔬', color: '#4dabf7',
    blurb: 'Anatomy vs physiology, levels of study, signs of life, and survival needs.',
    notes: [
      { h: 'How medicine began', b: [
        'People were curious about <b>injuries and illnesses</b>. Early ideas were mixed with <b>superstition and magic</b>.',
        'Medicine grew by helping the sick, watching how the body <b>heals</b>, seeing what injuries do, and studying <b>cadavers</b> (dead bodies) to find the <b>C.O.D.</b> (cause of death).',
        'People found <b>herbs and potions</b> for coughs, fevers, and headaches. Later, <b>new technology</b> (equipment, synthetic medicine) helped too.'
      ] },
      { h: 'Anatomy vs physiology', b: [
        '<b>Anatomy</b> = the study of <b>structure</b> (morphology): the shape and organization of body parts. <i>What is it? What does it look like?</i>',
        '<b>Physiology</b> = the study of <b>function</b>: how body parts <b>work</b>. <i>What does it do?</i>',
        '<b>Structure fits function.</b> Each part works the way it does because of how it is built: the hand is built for <b>grasping</b>; hollow heart chambers <b>pump blood</b>; teeth <b>chew</b>.',
        'Teeth: <b>incisors</b> cut, <b>canines</b> rip and tear, <b>bicuspids</b> chew, grind, and pierce, <b>molars</b> chew, crush, and grind.'
      ] },
      { h: 'Levels of study (anatomy)', b: [
        '<b>Gross anatomy</b>: large structures you can see with the unaided eye (brain, heart, tongue, skin).',
        '<b>Microscopic anatomy</b>: structures too small to see without a microscope (like gastric glands in the stomach). <b>Cytology</b> = study of <b>cells</b>. <b>Histology</b> = study of <b>tissues</b>.',
        '<b>Developmental anatomy</b>: how body parts <b>change over time</b>.',
        '<b>Pathological anatomy</b>: changes caused by <b>illness, injury, or disease</b> (like decay or atrophy).'
      ] },
      { h: 'Levels of study (physiology)', b: [
        '<b>Gross physiology</b>: large, easy-to-see body functions. Neurophysiology = how the brain works; cardiophysiology = how the heart works.',
        '<b>Microscopic physiology</b>: cell activity, often measured indirectly (like stomach acid).',
        '<b>Developmental physiology</b>: function changing as structures develop (like how eyes come to see color).',
        '<b>Pathological physiology</b>: function changing because of illness (like <b>decreased insulin production</b>).'
      ] },
      { h: 'Characteristics of life', b: [
        'These life processes separate <b>living</b> from <b>non-living</b> things:',
        '<b>Maintain boundaries</b> (skin, the cell membrane) · <b>Movement</b> · <b>Responsiveness</b> (sense and react to change) · <b>Growth</b> (more and bigger cells)',
        '<b>Reproduction</b> (offspring) · <b>Respiration</b> (get O<sub>2</sub>, remove CO<sub>2</sub>, release energy from food) · <b>Digestion</b> (break food into simpler forms)',
        '<b>Absorption</b> (substances pass through membranes into body fluids) · <b>Circulation</b> (substances move in body fluids) · <b>Metabolism / assimilation</b> (all chemical reactions that build up or break down) · <b>Excretion</b> (getting rid of metabolic waste)'
      ] },
      { h: 'Survival needs', b: [
        '<b>Water</b>: 50–75% of body weight, the <b>most abundant chemical</b> in the body. Needed for most reactions, transports substances, helps control temperature.',
        '<b>Food</b>: gives nutrients (carbohydrates, proteins, lipids, vitamins, minerals) for energy, building, and controlling reactions.',
        '<b>Oxygen</b>: needed to <b>release energy from food</b>.',
        '<b>Heat</b>: a by-product of metabolism. Body temperature must stay stable near the set point of <b>98.6°F (37°C)</b>.',
        '<b>Pressure</b>: air pressure keeps the lungs from collapsing during breathing; the heart makes <b>blood pressure</b>.',
        'Both the <b>quantity and quality</b> of these needs matter.'
      ] },
      { h: 'Vital signs', b: [
        '<b>Vital signs</b> are body functions you can observe that show the body is doing what it needs to stay alive.',
        'They are: <b>body temperature</b>, <b>blood pressure</b>, <b>pulse</b> (heart rate), <b>respiratory rate</b>, and <b>breathing movements</b>.'
      ] }
    ],
    q: [
      { q: 'Anatomy is the study of…', c: ['the structure of body parts', 'how body parts work', 'how the body keeps conditions steady', 'diseases and their causes'],
        w: ['Yes. Anatomy is about structure (morphology): the shape and organization of body parts.', 'That is physiology, the study of function.', 'That is homeostasis, a topic inside physiology.', 'That is closer to pathology. Anatomy is the study of structure.'] },
      { q: 'Physiology is the study of…', c: ['how body parts work (function)', 'the shape of body parts', 'cells only', 'tissues only'],
        w: ['Yes. Physiology asks "what does it do and how does it work?"', 'Shape and structure are anatomy.', 'The study of cells is cytology, one kind of microscopic anatomy.', 'The study of tissues is histology, one kind of microscopic anatomy.'] },
      { q: 'A student describes the four chambers of the heart and the size of each one. Which branch is this?', c: ['anatomy', 'physiology', 'histology', 'cytology'],
        w: ['Right. Describing parts and their sizes is structure, so it is anatomy.', 'Physiology would explain how the chambers pump blood (function).', 'Histology is the study of tissues under a microscope.', 'Cytology is the study of cells.'] },
      { q: 'A student explains how the heart pumps blood to the lungs. Which branch is this?', c: ['physiology', 'anatomy', 'pathological anatomy', 'developmental anatomy'],
        w: ['Right. How something works is function, which is physiology.', 'Anatomy would describe what the heart looks like, not how it works.', 'Pathological anatomy looks at changes caused by disease or injury.', 'Developmental anatomy looks at changes in body parts over time.'] },
      { q: 'Which example best shows that structure fits function?', c: ['Molars are wide and flat for crushing and grinding food.', 'The heart is in the chest.', 'Skin can be many colors.', 'People have two ears.'],
        w: ['Yes. The flat shape of molars matches their job of crushing and grinding.', 'This tells location, not how shape matches a job.', 'This is a fact about skin, but it does not link a shape to a job.', 'This is a count, not a shape matched to a job.'] },
      { q: 'Which teeth are built to rip and tear food?', c: ['canines', 'incisors', 'molars'],
        w: ['Yes. Canines are pointed for ripping and tearing.', 'Incisors are flat front teeth for cutting.', 'Molars are wide back teeth for crushing and grinding.'] },
      { q: 'Studying the brain and heart with the unaided eye is which level of study?', c: ['gross anatomy', 'microscopic anatomy', 'cytology', 'histology'],
        w: ['Yes. Gross anatomy covers large structures you can see without a microscope.', 'Microscopic anatomy needs a microscope or magnifying lens.', 'Cytology is the study of cells, which needs a microscope.', 'Histology is the study of tissues, which needs a microscope.'] },
      { q: 'Histology is the study of…', c: ['tissues', 'cells and organelles', 'changes over time', 'changes caused by disease'],
        w: ['Yes. Histology = tissues.', 'That is cytology.', 'That is developmental anatomy.', 'That is pathological anatomy.'] },
      { q: 'Cytology is the study of…', c: ['cells and organelles', 'tissues', 'large structures like the heart', 'how the brain works'],
        w: ['Yes. Cytology = cells (cyto- means cell).', 'Tissues are histology.', 'Large structures are gross anatomy.', 'How the brain works is neurophysiology, a kind of gross physiology.'] },
      { q: 'A doctor studies how a lung looks after years of smoking damage. Which level of study is this?', c: ['pathological anatomy', 'developmental anatomy', 'gross physiology', 'microscopic physiology'],
        w: ['Yes. Pathological anatomy looks at structure changes from illness, injury, or disease.', 'Developmental anatomy is about normal changes over time, like growing up.', 'Gross physiology is about large body functions, not damaged structure.', 'Microscopic physiology is about cell activity.'] },
      { q: 'Decreased insulin production is an example of…', c: ['pathological physiology', 'developmental physiology', 'gross anatomy', 'cytology'],
        w: ['Yes. A function changing because of illness is pathological physiology.', 'Developmental physiology is about function changing as the body develops normally.', 'Gross anatomy is about large structures, not a change in function.', 'Cytology is the study of cells.'] },
      { q: 'Studying cadavers to find the C.O.D. helped medicine grow. What does C.O.D. stand for?', c: ['cause of death', 'center of digestion', 'color of disease', 'chain of diagnosis'],
        w: ['Yes. Doctors examined cadavers to learn the cause of death.', 'Not a term from class. C.O.D. means cause of death.', 'Not a term from class. C.O.D. means cause of death.', 'Not a term from class. C.O.D. means cause of death.'] },
      { q: 'Which characteristic of life is the ability to sense changes and react to them?', c: ['responsiveness', 'growth', 'excretion', 'absorption'],
        w: ['Yes. Responsiveness = sensing and reacting to your surroundings.', 'Growth is an increase in cell size and number.', 'Excretion is getting rid of metabolic waste.', 'Absorption is substances passing through membranes into body fluids.'] },
      { q: 'Getting oxygen, removing carbon dioxide, and releasing energy from food is called…', c: ['respiration', 'digestion', 'circulation', 'reproduction'],
        w: ['Yes. That is respiration.', 'Digestion breaks food down into simpler forms.', 'Circulation moves substances in body fluids.', 'Reproduction makes offspring.'] },
      { q: 'The sum of all chemical reactions in the body that build up or break down substances is…', c: ['metabolism', 'digestion', 'absorption', 'excretion'],
        w: ['Yes. Metabolism (also called assimilation in class) is every build-up and break-down reaction.', 'Digestion is only breaking food down; metabolism is all reactions.', 'Absorption is substances passing into body fluids.', 'Excretion removes the waste that metabolism makes.'] },
      { q: 'Your skin and your cell membranes keep the inside separate from the outside. Which characteristic of life is this?', c: ['maintaining boundaries', 'movement', 'growth', 'circulation'],
        w: ['Yes. Skin and the semi-permeable cell membrane maintain boundaries.', 'Movement is locomotion or moving substances around.', 'Growth is more and bigger cells.', 'Circulation is movement of substances in body fluids.'] },
      { q: 'What is the most abundant chemical in the body?', c: ['water', 'oxygen gas', 'protein', 'fat'],
        w: ['Yes. Water is 50–75% of body weight.', 'Oxygen is a survival need, but water is the most abundant chemical.', 'Proteins are important nutrients, but there is far more water.', 'Lipids (fats) are nutrients, but water is the most abundant.'] },
      { q: 'Why does the body need oxygen?', c: ['to release energy from food', 'to keep the lungs from collapsing', 'to make up most of body weight', 'to cool the body'],
        w: ['Yes. Oxygen is needed to release energy from food, which drives metabolism.', 'That is the job of air pressure.', 'That describes water.', 'Water helps control temperature; oxygen releases energy.'] },
      { q: 'What is the normal body temperature set point?', c: ['98.6°F (37°C)', '100.4°F (38°C)', '96.8°F (36°C)', '212°F (100°C)'],
        w: ['Yes. The set point is 98.6°F, which is 37°C.', 'That is above the set point.', 'That is below the set point.', 'That is the boiling point of water.'] },
      { q: 'A nurse counts how many times a minute your heart beats. Which vital sign is that?', c: ['pulse', 'blood pressure', 'respiratory rate', 'body temperature'],
        w: ['Yes. Pulse = heart rate.', 'Blood pressure is the force of blood on the vessel walls, measured with a cuff.', 'Respiratory rate counts breaths, not heartbeats.', 'Body temperature is measured with a thermometer.'] }
    ],
    vocab: [
      ['anatomy', 'the study of the structure (shape and organization) of body parts'],
      ['physiology', 'the study of how body parts work (function)'],
      ['morphology', 'structure or form; another word for what anatomy studies'],
      ['gross anatomy', 'large structures you can see with the unaided eye'],
      ['microscopic anatomy', 'structures so small you need a microscope'],
      ['cytology', 'the study of cells and organelles'],
      ['histology', 'the study of tissues'],
      ['developmental anatomy', 'changes in body parts over time'],
      ['pathological anatomy', 'changes in body parts caused by illness, injury, or disease'],
      ['cadaver', 'a dead body used for study'],
      ['responsiveness', 'sensing changes and reacting to them'],
      ['respiration', 'getting oxygen, removing carbon dioxide, and releasing energy from food'],
      ['absorption', 'substances passing through membranes into body fluids'],
      ['metabolism', 'all the chemical reactions that build up or break down substances in the body'],
      ['excretion', 'getting rid of waste from metabolic reactions'],
      ['vital signs', 'temperature, blood pressure, pulse, respiratory rate, and breathing movements']
    ],
    life: []
  },

  /* ================= 2. Levels of organization and organ systems ================= */
  {
    id: 'levels',
    name: 'Levels of organization and organ systems',
    emoji: '🧱', color: '#69db7c',
    blurb: 'From atoms to a whole person, and the 11 organ systems.',
    notes: [
      { h: 'Levels of structural organization', b: [
        'From <b>least</b> to <b>most</b> complex: <b>chemical → cellular → tissue → organ → organ system → organism</b>.',
        '<b>Chemical</b>: atoms, molecules, macromolecules, and organelles.',
        '<b>Cellular</b>: the <b>cell</b> is the basic unit of structure. It has a nucleus, organelles, and a cell membrane.',
        '<b>Tissue</b>: similar cells working together with a common function.',
        '<b>Organ</b>: different tissues working together for a special function (like the heart or the stomach).',
        '<b>Organ system</b>: a group of organs working closely together (like the cardiovascular system or the digestive system).',
        '<b>Organism</b>: all the organ systems working together = one living thing.'
      ] },
      { h: 'Covering, support, and movement', b: [
        '<b>Integumentary</b>: skin, hair, nails, sweat glands, sebaceous (oil) glands. Covers and protects the body, makes <b>vitamin D</b>, holds skin nerve receptors, helps control temperature.',
        '<b>Skeletal</b>: bones, ligaments, cartilage, joints. Supports and protects organs, gives muscles a place to attach, makes <b>blood cells</b>, stores minerals like <b>calcium</b>.',
        '<b>Muscular</b>: skeletal, cardiac, and smooth muscle. Allows <b>movement</b>, keeps <b>posture</b>, makes <b>heat</b>.'
      ] },
      { h: 'Control systems', b: [
        '<b>Nervous</b>: brain, spinal cord, nerves, sense organs. The <b>fast</b> control system. Uses electrical <b>nerve impulses</b>.',
        '<b>Endocrine</b>: hypothalamus, pineal, pituitary, thyroid, parathyroid, thymus, adrenal glands, pancreas, ovaries, testes. Sends chemical messengers called <b>hormones</b> through body fluids. Controls growth, reproduction, and metabolism.',
        'Both systems help keep <b>homeostasis</b>.'
      ] },
      { h: 'Transport and defense', b: [
        '<b>Cardiovascular</b>: heart, blood vessels (arteries, veins, capillaries), blood. Moves oxygen, carbon dioxide, nutrients, hormones, and wastes.',
        '<b>Lymphatic</b> (the immune system): lymphatic vessels, lymph, lymph nodes, thymus, spleen. Its cells are <b>lymphocytes</b>. Defends against infection, returns extra tissue fluid to the blood, and carries fats away from the digestive organs.'
      ] },
      { h: 'Exchange with the outside', b: [
        '<b>Respiratory</b>: nasal cavity, pharynx, larynx, trachea, bronchi, lungs. Moves air in and out and <b>exchanges gases</b> (gets oxygen in, takes carbon dioxide out).',
        '<b>Digestive</b>: mouth, esophagus, stomach, small and large intestine, anus, plus <b>accessory (helper) organs</b>: liver, gallbladder, pancreas. Breaks food into nutrients, absorbs them, and gets rid of what cannot be digested.',
        '<b>Urinary</b>: kidneys, ureters, urinary bladder, urethra. Removes <b>nitrogenous wastes</b> from the blood and balances water, electrolytes (salts), and acid–base (pH).'
      ] },
      { h: 'Reproductive', b: [
        '<b>Female</b>: ovaries, uterine tubes, uterus, vagina. Makes <b>egg cells</b> and receives sperm.',
        '<b>Male</b>: testes, scrotum, and tubes and glands that carry sperm. Makes <b>sperm cells</b>.',
        'Job of the system: <b>production of offspring</b>.'
      ] }
    ],
    pics: {
      levels: {
        img: 'img/c/levels.jpg', w: 1400, h: 525,
        name: 'Levels of organization',
        spots: [
          ['chem', 'M178,278 L172,308 L155,333 L130,349 L101,355 L71,349 L46,333 L29,308 L24,278 L29,249 L46,224 L71,207 L101,201 L130,207 L155,224 L172,249 Z'],
          ['cell', 'M373,276 L366,312 L345,342 L314,363 L278,370 L242,363 L211,342 L191,312 L184,276 L191,239 L211,209 L242,188 L278,181 L314,188 L345,209 L366,239 Z'],
          ['tissue', 'M572,262 L564,302 L542,336 L509,358 L469,366 L429,358 L396,336 L374,302 L366,262 L374,223 L396,189 L429,167 L469,159 L509,167 L542,189 L564,223 Z'],
          ['organ', 'M781,261 L773,304 L749,340 L712,364 L669,373 L627,364 L590,340 L566,304 L557,261 L566,218 L590,182 L627,157 L669,149 L712,157 L749,182 L773,218 Z'],
          ['system', 'M1040,236 L1029,289 L999,334 L954,364 L901,374 L848,364 L803,334 L774,289 L763,236 L774,183 L803,138 L848,109 L901,98 L954,109 L999,138 L1029,183 Z'],
          ['organism', 'M1094,9 L1129,9 L1138,96 L1172,122 L1186,289 L1164,298 L1155,499 L1041,499 L1041,298 L1037,289 L1050,122 L1085,96 Z']
        ],
        parts: {
          chem: ['chemical level', 'atoms and molecules; the simplest level'],
          cell: ['cellular level', 'the cell, the basic unit of structure'],
          tissue: ['tissue level', 'similar cells working together'],
          organ: ['organ level', 'different tissues working together, like the heart'],
          system: ['organ system level', 'organs working together, like the cardiovascular system (heart, blood vessels, and blood)'],
          organism: ['organism level', 'all organ systems together; one living person']
        }
      },
      organs: {
        img: 'img/c/torso-organs.jpg', w: 1199, h: 1400,
        name: 'Organs of the abdomen',
        spots: [
          ['smint', 'M350,570 L450,610 L600,640 L720,625 L815,600 L820,750 L825,932 L780,936 L720,940 L660,937 L615,940 L579,958 L558,994 L546,1030 L547,1066 L500,1055 L430,1040 L400,980 L395,940 L360,940 L350,850 Z'],
          ['lgint', 'M255,830 L245,700 L240,600 L255,540 L290,495 L350,455 L425,465 L500,505 L600,515 L700,510 L800,470 L865,425 L915,440 L935,500 L935,600 L930,750 L930,880 L912,910 L897,955 L873,979 L846,1012 L810,1027 L780,1039 L735,1048 L690,1036 L648,1021 L630,1042 L624,1072 L567,1087 L547,1066 L546,1030 L558,994 L579,958 L615,940 L660,937 L720,940 L780,936 L825,932 L825,880 L818,750 L812,620 L825,580 L725,610 L600,628 L500,620 L410,590 L360,560 L345,600 L345,700 L345,790 L340,815 Z'],
          ['liver', 'M210,150 L300,110 L420,100 L520,115 L600,145 L664,163 L719,178 L732,203 L716,232 L684,262 L645,300 L606,330 L560,347 L520,358 L470,362 L440,368 L400,380 L370,400 L330,460 L270,490 L225,470 L205,380 L200,260 Z'],
          ['stomach', 'M758,175 L863,198 L916,280 L922,385 L887,455 L817,490 L700,502 L583,496 L502,467 L467,420 L490,373 L560,362 L606,336 L645,304 L684,266 L716,236 L735,205 Z'],
          ['spleen', 'M895,235 L935,225 L962,270 L968,340 L950,400 L925,425 L895,410 L890,340 L900,290 Z'],
          ['gall', 'M372,420 L380,395 L405,378 L440,368 L450,380 L440,410 L425,440 L405,455 L385,455 L372,440 Z'],
          ['bladder', 'M495,1120 L520,1090 L590,1080 L660,1088 L688,1120 L680,1170 L640,1205 L590,1213 L530,1200 L500,1170 Z'],
          ['cecum', 'M262,830 L290,815 L340,812 L380,830 L392,870 L385,910 L370,935 L330,945 L290,935 L268,905 L258,865 Z'],
          ['appendix', 'M370,890 L395,900 L417,925 L421,960 L423,983 L435,998 L427,1014 L408,1008 L397,987 L393,957 L389,932 L376,917 L364,905 Z']
        ],
        parts: {
          smint: ['small intestine', 'long coiled tube where nutrients are absorbed; mostly in the lower quadrants'],
          lgint: ['large intestine', 'wide tube that frames the small intestine; part of the digestive system'],
          liver: ['liver', 'large accessory digestive organ in the right upper quadrant'],
          stomach: ['stomach', 'J-shaped digestive organ in the left upper quadrant'],
          spleen: ['spleen', 'lymphatic organ in the left upper quadrant'],
          gall: ['gallbladder', 'small accessory digestive organ under the liver; right upper quadrant'],
          bladder: ['urinary bladder', 'urinary organ that stores urine; hypogastric region'],
          cecum: ['cecum', 'pouch where the large intestine begins; right lower quadrant'],
          appendix: ['appendix', 'small tube hanging from the cecum; right lower quadrant']
        }
      }
    },
    q: [
      { q: 'Which list puts the levels of organization in order from least to most complex?', c: ['chemical, cellular, tissue, organ, organ system, organism', 'cellular, chemical, tissue, organ, organism, organ system', 'chemical, tissue, cellular, organ, organ system, organism', 'organism, organ system, organ, tissue, cellular, chemical'],
        w: ['Yes. Atoms build cells, cells build tissues, tissues build organs, organs build systems, systems build the organism.', 'Chemical comes before cellular (cells are made of molecules), and organ system comes before organism.', 'Cells come before tissues, because a tissue is a group of similar cells.', 'This is the right list but backwards: most to least complex.'] },
      { q: 'What is the basic unit of structure in the human body?', c: ['the cell', 'the atom', 'the tissue', 'the organ'],
        w: ['Yes. The cell is the basic unit of structure (and of life).', 'Atoms are at the chemical level, but they are not alive. The cell is the basic unit.', 'A tissue is a group of cells.', 'An organ is made of several tissues.'] },
      { q: 'Which level is a group of similar cells working together?', c: ['tissue level', 'cellular level', 'organ level', 'chemical level'],
        w: ['Yes. A tissue is similar cells with a common function.', 'The cellular level is one cell, not a group.', 'An organ is made of different tissues.', 'The chemical level is atoms and molecules.'], pic: 'levels' },
      { q: 'The heart is made of several different tissues working together. Which level is it?', c: ['organ level', 'tissue level', 'organ system level', 'organism level'],
        w: ['Yes. Different tissues working together for one job = an organ.', 'A tissue is only one kind of cell group. The heart has several kinds of tissue, not just one.', 'The organ system would be the whole cardiovascular system: heart, blood vessels, and blood.', 'The organism is the whole person.'], pic: 'levels', hl: 'organ' },
      { q: 'Organelles belong to which level of organization in class?', c: ['chemical level', 'tissue level', 'organ level', 'organism level'],
        w: ['Yes. Class listed atoms, molecules, macromolecules, and organelles at the chemical level.', 'Tissues are groups of whole cells.', 'Organs are made of tissues.', 'The organism is the whole person.'] },
      { q: 'Which system includes the skin, hair, and nails?', c: ['integumentary', 'skeletal', 'muscular', 'lymphatic'],
        w: ['Yes. The integumentary system is the body covering.', 'The skeletal system is bones, ligaments, cartilage, and joints.', 'The muscular system is the three muscle types.', 'The lymphatic system is lymph vessels, nodes, thymus, and spleen.'], top: 'life-sysinteg' },
      { q: 'Which system makes vitamin D?', c: ['integumentary', 'digestive', 'endocrine', 'urinary'],
        w: ['Yes. The skin (integumentary system) makes vitamin D.', 'The digestive system absorbs nutrients but does not make vitamin D in class notes.', 'The endocrine system makes hormones.', 'The urinary system removes nitrogenous wastes.'] },
      { q: 'Which system is a site of blood cell formation and stores calcium?', c: ['skeletal', 'cardiovascular', 'muscular', 'integumentary'],
        w: ['Yes. Bones make blood cells and store minerals like calcium.', 'The cardiovascular system carries blood, but bones make the blood cells.', 'Muscles move the body, keep posture, and make heat.', 'Skin covers the body and makes vitamin D.'], top: 'life-sysskel' },
      { q: 'Which system has cardiac, smooth, and skeletal types and produces body heat?', c: ['muscular', 'cardiovascular', 'nervous', 'skeletal'],
        w: ['Yes. The muscular system has three muscle types and makes heat.', 'The cardiovascular system is the heart, blood vessels, and blood. The heart is cardiac muscle, but the three muscle types together are the muscular system.', 'The nervous system sends nerve impulses.', 'The skeletal system is bones, not muscle.'], top: 'life-sysmusc' },
      { q: 'Which system is the fast-acting control system that uses electrical signals?', c: ['nervous', 'endocrine', 'lymphatic', 'respiratory'],
        w: ['Yes. The nervous system uses quick electrochemical nerve impulses.', 'The endocrine system uses hormones, which work more slowly through body fluids.', 'The lymphatic system defends against infection.', 'The respiratory system exchanges gases.'], top: 'life-sysnerv' },
      { q: 'Which system includes the pituitary gland and the thyroid gland?', c: ['endocrine', 'nervous', 'lymphatic', 'digestive'],
        w: ['Yes. These glands release hormones, so they are endocrine.', 'The nervous system is the brain, spinal cord, and nerves.', 'The lymphatic system includes the thymus and spleen, not the pituitary.', 'The digestive system breaks down food.'], top: 'life-sysendo' },
      { q: 'Which system transports oxygen, nutrients, hormones, and wastes throughout the body?', c: ['cardiovascular', 'respiratory', 'digestive', 'urinary'],
        w: ['Yes. The heart pumps blood through vessels to carry all of these.', 'The respiratory system gets oxygen into the blood, but the blood carries it around.', 'The digestive system breaks down and absorbs food.', 'The urinary system filters wastes out of the blood.'], top: 'life-syscardio' },
      { q: 'Which system is also called the immune system and returns extra tissue fluid to the blood?', c: ['lymphatic', 'cardiovascular', 'integumentary', 'endocrine'],
        w: ['Yes. The lymphatic system fights germs and returns tissue fluid.', 'The cardiovascular system carries blood, but returning tissue fluid is the lymphatic system’s job.', 'Skin is a barrier, but the immune system in class is the lymphatic system.', 'The endocrine system makes hormones.'], top: 'life-syslymph' },
      { q: 'Which system includes the trachea, bronchi, and lungs?', c: ['respiratory', 'digestive', 'cardiovascular', 'lymphatic'],
        w: ['Yes. These carry air and exchange gases.', 'The digestive tube is the esophagus, not the trachea.', 'The cardiovascular system is the heart and blood vessels.', 'The lymphatic system is lymph vessels and nodes.'], top: 'life-sysresp' },
      { q: 'The pancreas, gallbladder, and liver are helper (accessory) organs of which system?', c: ['digestive', 'urinary', 'endocrine', 'lymphatic'],
        w: ['Yes. They make or store substances that help digestion.', 'The urinary system is the kidneys, ureters, bladder, and urethra.', 'The pancreas is also endocrine, but the liver and gallbladder are not. As a group they are digestive helpers.', 'The lymphatic system includes the spleen, not the liver.'], top: 'life-sysdig' },
      { q: 'Which system removes nitrogenous wastes and balances water and electrolytes?', c: ['urinary', 'digestive', 'respiratory', 'integumentary'],
        w: ['Yes. The kidneys filter the blood and make urine.', 'The digestive system gets rid of undigested food, not nitrogenous wastes from the blood.', 'The respiratory system removes carbon dioxide.', 'Skin sweats, but the main waste-filtering system is urinary.'], top: 'life-sysurin' },
      { q: 'Which system contains the ovaries and the uterus?', c: ['reproductive', 'urinary', 'digestive', 'endocrine'],
        w: ['Yes. These organs make egg cells and support offspring.', 'The urinary bladder is nearby, but it is a urinary organ.', 'The digestive system breaks down food.', 'Ovaries also make hormones, but the uterus is reproductive. The best answer is reproductive.'], top: 'life-sysrepro' },
      { q: 'Which system is this?', c: ['skeletal', 'muscular', 'nervous', 'integumentary'],
        w: ['Yes. Bones and joints = the skeletal system.', 'The muscular system shows red muscles, not bones.', 'The nervous system shows the brain, spinal cord, and nerves.', 'The integumentary system is skin.'], top: 'life-sysskel' },
      { q: 'Which system is this?', c: ['nervous', 'cardiovascular', 'lymphatic', 'skeletal'],
        w: ['Yes. Brain, spinal cord, and branching nerves = the nervous system.', 'The cardiovascular system shows the heart and red and blue vessels.', 'The lymphatic system shows lymph nodes and vessels.', 'The skeletal system shows bones.'], top: 'life-sysnerv' },
      { q: 'Which organ in the right upper quadrant is the biggest digestive helper organ?', c: ['liver', 'stomach', 'spleen', 'gallbladder'],
        w: ['Yes. The liver is the large organ in the right upper quadrant.', 'The stomach is in the left upper quadrant.', 'The spleen is in the left upper quadrant and is lymphatic.', 'The gallbladder is in the right upper quadrant too, but it is small and tucked under the liver.'], pic: 'organs' },
      { q: 'The spleen belongs to which organ system?', c: ['lymphatic', 'digestive', 'urinary', 'cardiovascular'],
        w: ['Yes. Class listed the spleen in the lymphatic system.', 'It sits near the stomach, but it is not a digestive organ.', 'The urinary system is the kidneys, ureters, bladder, and urethra.', 'The spleen works with blood, but class placed it in the lymphatic system.'], pic: 'organs', hl: 'spleen' }
    ],
    vocab: [
      ['chemical level', 'atoms, molecules, macromolecules, and organelles'],
      ['cell', 'the basic unit of structure in the body'],
      ['tissue', 'similar cells working together with a common function'],
      ['organ', 'different tissues working together for a special job'],
      ['organ system', 'a group of organs working closely together'],
      ['organism', 'all organ systems working together as one living thing'],
      ['integumentary system', 'skin, hair, nails, and glands; covers the body and makes vitamin D'],
      ['skeletal system', 'bones, ligaments, cartilage, and joints; support, blood cells, calcium storage'],
      ['muscular system', 'skeletal, cardiac, and smooth muscle; movement, posture, heat'],
      ['nervous system', 'brain, spinal cord, and nerves; fast control with nerve impulses'],
      ['endocrine system', 'glands that release hormones into body fluids'],
      ['cardiovascular system', 'heart, blood vessels, and blood; transports materials'],
      ['lymphatic system', 'the immune system; lymph, nodes, thymus, and spleen'],
      ['respiratory system', 'airways and lungs; exchanges oxygen and carbon dioxide'],
      ['digestive system', 'breaks food into nutrients, absorbs them, removes waste'],
      ['urinary system', 'kidneys, ureters, bladder, urethra; removes nitrogenous waste'],
      ['reproductive system', 'makes egg or sperm cells; production of offspring'],
      ['hormone', 'a chemical messenger carried in body fluids'],
      ['lymphocyte', 'a lymphatic (immune) cell'],
      ['accessory digestive organs', 'helper organs like the liver, gallbladder, and pancreas']
    ],
    life: [
      ['levelsfive', 'img/c/levels-five.jpg', 1000, 375, 'Another view of the levels: <b>cell → tissue → organ → organ system → organism</b>. The <b>chemical</b> level (atoms and molecules) comes before the cell.'],
      ['sysinteg', 'img/c/sys-integumentary.jpg', 1000, 1000, '<b>Integumentary system</b> (shown here): skin, hair, and glands. Covers and protects the body, makes <b>vitamin D</b>, helps control temperature.'],
      ['sysskel', 'img/c/sys-skeletal.jpg', 1000, 1000, '<b>Skeletal system</b>: bones, ligaments, cartilage, joints. Support, protection, <b>blood cell formation</b>, calcium storage.'],
      ['sysmusc', 'img/c/sys-muscular.jpg', 1000, 1000, '<b>Muscular system</b>: skeletal, cardiac, and smooth muscle. <b>Movement</b>, posture, and <b>heat</b>.'],
      ['sysnerv', 'img/c/sys-nervous.jpg', 1000, 1000, '<b>Nervous system</b>: brain, spinal cord, nerves. The <b>fast</b> control system; uses <b>nerve impulses</b>.'],
      ['sysendo', 'img/c/sys-endocrine.jpg', 1000, 1000, '<b>Endocrine system</b>: glands like the pituitary, thyroid, and adrenals. Sends <b>hormones</b> through the blood.'],
      ['syscardio', 'img/c/sys-cardiovascular.jpg', 1000, 1000, '<b>Cardiovascular system</b>: heart, arteries, veins, capillaries, blood. <b>Transports</b> oxygen, nutrients, hormones, and wastes.'],
      ['syslymph', 'img/c/sys-lymphatic.jpg', 1000, 1000, '<b>Lymphatic system</b> (immune system): lymph vessels, lymph nodes, thymus, spleen. <b>Fights infection</b> and returns tissue fluid to the blood.'],
      ['sysresp', 'img/c/sys-respiratory.jpg', 1000, 1000, '<b>Respiratory system</b>: nasal cavity, pharynx, larynx, trachea, bronchi, lungs. <b>Gas exchange</b>.'],
      ['sysdig', 'img/c/sys-digestive.jpg', 1000, 1000, '<b>Digestive system</b> (shown here): esophagus, stomach, liver, and the small and large intestines. <b>Breaks down and absorbs</b> food.'],
      ['sysurin', 'img/c/sys-urinary.jpg', 1000, 1000, '<b>Urinary system</b>: kidneys, ureters, bladder, urethra. Removes <b>nitrogenous waste</b>; balances water and salts.'],
      ['sysrepro', 'img/c/sys-reproductive.jpg', 1000, 566, '<b>Reproductive system</b> (female organs shown): ovaries, uterine tubes, uterus, vagina. <b>Production of offspring</b>.']
    ]
  },

  /* ================= 3. Language of anatomy ================= */
  {
    id: 'orient',
    name: 'Directions, planes, and sections',
    emoji: '🧭', color: '#ffa94d',
    blurb: 'Anatomical position, direction words, and the ways to cut the body.',
    notes: [
      { h: 'Why a special language?', b: [
        'Anatomy words describe <b>where body parts are compared to each other</b>.',
        'Health care workers use them so there are no misunderstandings, mishaps, or misdiagnoses.'
      ] },
      { h: 'Anatomical position', b: [
        'Standing up straight, <b>face forward</b>, <b>palms forward</b>, feet forward.',
        'Every direction word assumes the body is in this position. "Right" and "left" mean the <b>person’s</b> right and left, not yours.'
      ] },
      { h: 'Direction words (pairs)', b: [
        '<b>Superior</b> = above, toward the head. <b>Inferior</b> = below, toward the feet. <i>The head is superior to the neck.</i>',
        '<b>Anterior</b> (ventral) = front. <b>Posterior</b> (dorsal) = back. <i>The sternum is anterior to the heart.</i>',
        '<b>Medial</b> = toward the midline. <b>Lateral</b> = away from the midline, toward the side. <i>The nose is medial to the ears.</i>',
        '<b>Proximal</b> = closer to where a limb attaches to the trunk. <b>Distal</b> = farther from that point. <i>The elbow is proximal to the wrist.</i>',
        '<b>Superficial</b> = toward the body surface. <b>Deep</b> = away from the surface. <i>The skin is superficial to the muscles.</i>'
      ] },
      { h: 'Planes (cuts through the body)', b: [
        '<b>Sagittal plane</b>: divides the body into <b>right and left</b> parts. Often used to view the brain from the side.',
        '<b>Midsagittal plane</b>: a sagittal cut right down the middle, making <b>equal</b> right and left halves.',
        '<b>Frontal (coronal) plane</b>: divides the body into <b>anterior and posterior</b> (front and back) parts.',
        '<b>Transverse plane</b>: divides the body into <b>superior and inferior</b> (top and bottom) parts. Makes a <b>cross-section</b>.'
      ] },
      { h: 'Sections of tube-shaped organs', b: [
        '<b>Cross-section</b>: cut straight across the tube.',
        '<b>Oblique section</b>: cut on an angle.',
        '<b>Longitudinal section</b>: cut the long way (lengthwise).'
      ] }
    ],
    pics: {
      planes: {
        img: 'img/c/planes.jpg', w: 1400, h: 875,
        name: 'Body planes',
        spots: [
          ['sag', 'M112,165 L325,68 L325,690 L300,780 L200,790 L112,800 Z'],
          ['front', 'M512,165 L866,68 L866,683 L780,760 L512,779 Z'],
          ['trans', 'M1120,100 L1200,100 L1250,250 L1290,420 L1387,424 L1280,470 L1280,782 L1060,782 L1065,480 L920,440 L1065,400 L1080,250 Z']
        ],
        parts: {
          sag: ['sagittal plane', 'divides the body into right and left parts'],
          front: ['frontal plane (coronal plane)', 'divides the body into front (anterior) and back (posterior) parts'],
          trans: ['transverse plane', 'divides the body into top (superior) and bottom (inferior) parts']
        }
      },
      sections: {
        img: 'img/c/sections.jpg', w: 1400, h: 612,
        name: 'Sections of a tube',
        spots: [
          ['cross', 'M100,0 L360,0 L425,200 L430,300 L400,480 L330,555 L200,560 L80,520 L50,400 L110,250 L100,120 Z'],
          ['oblique', 'M545,0 L800,0 L895,170 L890,300 L820,420 L700,540 L560,565 L455,530 L470,420 L560,260 L540,120 Z'],
          ['long', 'M1000,0 L1250,0 L1340,150 L1340,300 L1270,440 L1180,540 L1070,580 L935,560 L950,450 L1050,260 L1000,120 Z']
        ],
        parts: {
          cross: ['cross-section', 'a cut straight across a tube'],
          oblique: ['oblique section', 'a cut across a tube on an angle'],
          long: ['longitudinal section', 'a cut along the length of a tube']
        }
      }
    },
    q: [
      { q: 'Which describes anatomical position?', c: ['standing straight, face forward, palms and feet forward', 'standing straight, palms facing the thighs', 'lying face down with arms at the sides', 'sitting up with hands in the lap'],
        w: ['Yes. Face, palms, and feet all point forward.', 'Close, but in anatomical position the palms face forward, not toward the body.', 'Lying face down is not anatomical position; the body stands upright.', 'Sitting is not anatomical position; the body stands upright.'] },
      { q: 'The head is ______ to the neck.', c: ['superior', 'inferior', 'distal', 'deep'],
        w: ['Yes. The head is above the neck.', 'Inferior means below. The neck is inferior to the head.', 'Distal is for limbs: farther from the trunk.', 'Deep means away from the surface.'] },
      { q: 'The sternum (breastbone) is ______ to the heart.', c: ['anterior', 'posterior', 'lateral', 'inferior'],
        w: ['Yes. The sternum is in front of the heart.', 'Posterior means behind. The heart is posterior to the sternum.', 'Lateral means toward the side. The sternum is on the midline.', 'Inferior means below. The sternum is in front, not below.'] },
      { q: 'The vertebral column is ______ to the sternum.', c: ['posterior', 'anterior', 'superior', 'superficial'],
        w: ['Yes. The backbone is behind the breastbone.', 'Anterior means in front. The sternum is anterior to the vertebral column.', 'Superior means above. These two are front and back, not top and bottom.', 'Superficial means near the skin surface.'] },
      { q: 'The nose is ______ to the ears.', c: ['medial', 'lateral', 'proximal', 'posterior'],
        w: ['Yes. The nose is on the midline; the ears are out to the sides.', 'Lateral means farther from the midline. The ears are lateral to the nose.', 'Proximal is for limbs.', 'The nose is in front of the ears, so it is anterior, not posterior.'] },
      { q: 'The lungs are ______ to the heart.', c: ['lateral', 'medial', 'superior', 'deep'],
        w: ['Yes. The lungs are out to the sides of the heart.', 'Medial means toward the midline. The heart is medial to the lungs.', 'The lungs are beside the heart, not above it.', 'Deep means farther from the body surface.'] },
      { q: 'In anatomical position, the thumb is ______ to the little finger.', c: ['lateral', 'medial', 'proximal', 'superior'],
        w: ['Yes. With palms forward, the thumb is on the outside, away from the midline.', 'The little finger is medial (closer to the body midline) in anatomical position.', 'Proximal and distal compare closeness to the trunk along a limb.', 'Both are at the same height.'] },
      { q: 'The elbow is ______ to the wrist.', c: ['proximal', 'distal', 'lateral', 'inferior'],
        w: ['Yes. The elbow is closer to where the arm attaches to the trunk.', 'Distal means farther from the trunk. The wrist is distal to the elbow.', 'Lateral means toward the side.', 'Use proximal and distal for limbs.'] },
      { q: 'The feet are ______ to the knees.', c: ['distal', 'proximal', 'superior', 'superficial'],
        w: ['Yes. The feet are farther from where the leg attaches to the hip.', 'Proximal means closer to the trunk. The knee is proximal to the foot.', 'Superior means above. The feet are below the knees.', 'Superficial means near the surface.'] },
      { q: 'The shoulder is ______ to the elbow.', c: ['proximal', 'distal', 'deep', 'medial'],
        w: ['Yes. The shoulder is closer to the trunk.', 'Distal means farther from the trunk. The elbow is distal to the shoulder.', 'Deep means away from the surface.', 'For a limb, use proximal and distal.'] },
      { q: 'The skin is ______ to the muscles.', c: ['superficial', 'deep', 'distal', 'posterior'],
        w: ['Yes. The skin is closer to the body surface.', 'Deep means farther from the surface. The muscles are deep to the skin.', 'Distal is for limbs.', 'Posterior means behind.'] },
      { q: 'The heart is ______ to the diaphragm.', c: ['superior', 'inferior', 'lateral', 'distal'],
        w: ['Yes. The heart sits above the diaphragm.', 'Inferior means below. The stomach is inferior to the diaphragm.', 'Lateral means toward the side.', 'Distal is for limbs.'] },
      { q: 'Which plane divides the body into right and left parts?', c: ['sagittal', 'frontal (coronal)', 'transverse', 'oblique'],
        w: ['Yes. A sagittal plane splits right from left.', 'The frontal plane splits front from back.', 'The transverse plane splits top from bottom.', 'Oblique is an angled cut through a tube, not one of the main body planes.'], pic: 'planes', hl: 'sag' },
      { q: 'A cut that makes EQUAL right and left halves is a ______ plane.', c: ['midsagittal', 'frontal', 'transverse', 'oblique'],
        w: ['Yes. Midsagittal = right down the middle.', 'A frontal plane makes front and back parts.', 'A transverse plane makes top and bottom parts.', 'Oblique is an angled cut.'] },
      { q: 'Which plane separates the front of the body from the back?', c: ['frontal (coronal)', 'sagittal', 'transverse', 'midsagittal'],
        w: ['Yes. The frontal (coronal) plane divides anterior from posterior.', 'Sagittal divides right from left.', 'Transverse divides top from bottom.', 'Midsagittal divides into equal right and left halves.'], pic: 'planes', hl: 'front' },
      { q: 'A cut that separates the head end from the feet end and makes a cross-section is a ______ plane.', c: ['transverse', 'sagittal', 'frontal', 'midsagittal'],
        w: ['Yes. Transverse = top and bottom; it shows a cross-section.', 'Sagittal makes right and left parts.', 'Frontal makes front and back parts.', 'Midsagittal makes equal right and left halves.'], pic: 'planes', hl: 'trans' },
      { q: 'Which plane is commonly used to view the brain from the side?', c: ['sagittal', 'frontal', 'transverse', 'oblique'],
        w: ['Yes. A sagittal cut shows a side view.', 'A frontal cut shows the brain from the front.', 'A transverse cut shows it from above, like slices.', 'Oblique is an angled cut of a tube.'] },
      { q: 'A tube-shaped organ is cut at an angle. What kind of section is this?', c: ['oblique section', 'cross-section', 'longitudinal section', 'midsagittal section'],
        w: ['Yes. Oblique = on an angle.', 'A cross-section cuts straight across.', 'A longitudinal section cuts the long way.', 'Midsagittal is a body plane, not a cut of a tube.'], pic: 'sections', hl: 'oblique' },
      { q: 'Which section is cut lengthwise along the tube?', c: ['longitudinal section', 'cross-section', 'oblique section', 'transverse plane'],
        w: ['Yes. Longitudinal = along the length.', 'A cross-section cuts straight across the tube.', 'An oblique section cuts at an angle.', 'A transverse plane cuts the body into top and bottom.'], pic: 'sections' },
      { q: 'Why do health care workers use special direction words?', c: ['to prevent misunderstandings and misdiagnoses', 'to make notes harder to read', 'because everyday words are not allowed', 'to describe how organs work'],
        w: ['Yes. Exact words mean everyone knows exactly where a body part is.', 'The goal is to be clearer, not harder.', 'Everyday words are fine, but they can be unclear.', 'How organs work is physiology. Direction words describe position.'] }
    ],
    vocab: [
      ['anatomical position', 'standing straight, face, palms, and feet forward'],
      ['superior', 'above; toward the head'],
      ['inferior', 'below; toward the feet'],
      ['anterior (ventral)', 'toward the front'],
      ['posterior (dorsal)', 'toward the back'],
      ['medial', 'toward the midline'],
      ['lateral', 'away from the midline; toward the side'],
      ['proximal', 'closer to where a limb attaches to the trunk'],
      ['distal', 'farther from where a limb attaches to the trunk'],
      ['superficial', 'toward the body surface'],
      ['deep', 'away from the body surface'],
      ['sagittal plane', 'divides the body into right and left parts'],
      ['midsagittal plane', 'divides the body into equal right and left halves'],
      ['frontal plane (coronal plane)', 'divides the body into front and back parts'],
      ['transverse plane', 'divides the body into top and bottom parts; a cross-section'],
      ['cross-section', 'a cut straight across a tube'],
      ['oblique section', 'a cut on an angle'],
      ['longitudinal section', 'a cut along the length']
    ],
    life: []
  },

  /* ================= 4. Body regions ================= */
  {
    id: 'regions',
    name: 'Body regions (landmarks)',
    emoji: '🗺️', color: '#da77f2',
    blurb: 'The names for each area of the body, front and back.',
    notes: [
      { h: 'Axial and appendicular', b: [
        '<b>Axial region</b> = head, neck, and trunk.',
        '<b>Appendicular region</b> = the upper and lower limbs (arms and legs).'
      ] },
      { h: 'Head and neck', b: [
        '<b>Cephalic</b> = head. <b>Cranial</b> = the part of the head around the brain.',
        '<b>Frontal</b> = forehead. <b>Optic</b> = eye. <b>Otic</b> = ear. <b>Mental</b> = chin.',
        '<b>Cervical</b> = neck.'
      ] },
      { h: 'Trunk (front)', b: [
        '<b>Thoracic</b> = chest. <b>Pectoral</b> = chest muscle area. <b>Mammary</b> = breast.',
        '<b>Axillary</b> = armpit.',
        '<b>Abdominal</b> = the area between the chest and the pelvis.',
        '<b>Genital</b> = the reproductive organ area. <b>Perineal</b> (back) = the area between the legs.'
      ] },
      { h: 'Arm', b: [
        '<b>Brachial</b> = upper arm. <b>Antebrachial</b> = forearm (<i>ante</i> = before; it comes after the brachial area going down the arm).',
        '<b>Antecubital</b> = front of the elbow. <b>Cubital / olecranal</b> = back of the elbow.',
        '<b>Palmar</b> = palm. <b>Metacarpal</b> = the hand (the back of the hand on the posterior view).'
      ] },
      { h: 'Leg', b: [
        '<b>Femoral</b> = thigh.',
        '<b>Patellar</b> = front of the knee. <b>Popliteal</b> = back of the knee.',
        '<b>Sural</b> = calf (back of the lower leg).',
        '<b>Tarsal</b> = ankle. <b>Pedal</b> = foot. <b>Calcaneal</b> = heel. <b>Plantar</b> = sole of the foot.'
      ] },
      { h: 'Back', b: [
        '<b>Dorsal</b> (dorsum) = the back.',
        'Front-and-back pairs to remember: <b>antecubital / olecranal</b> (elbow), <b>patellar / popliteal</b> (knee), <b>palmar / metacarpal</b> (hand), <b>pedal / plantar</b> (foot top / sole).'
      ] }
    ],
    pics: {
      bodyfront: {
        img: 'img/c/body-front.jpg', w: 662, h: 1400,
        name: 'Body regions: front',
        spots: [
          ['ceph', 'M274,76 L260,117 L260,175 L274,210 L292,245 L327,260 L356,245 L376,210 L388,175 L391,117 L373,70 L344,50 L303,50 Z'],
          ['cerv', 'M292,245 L327,261 L356,245 L365,292 L397,297 L327,315 L251,297 L289,292 Z'],
          ['thor', 'M251,297 L327,315 L397,297 L420,320 L428,370 L430,440 L422,492 L327,497 L232,492 L222,440 L220,370 L230,320 Z'],
          ['abd', 'M232,492 L422,492 L420,540 L426,575 L436,610 L442,640 L327,646 L208,640 L214,610 L224,575 L226,540 Z'],
          ['brach', 'M189,320 L171,356 L162,415 L153,482 L140,522 L190,522 L195,500 L202,460 L211,392 L214,350 Z M450,318 L470,335 L479,370 L484,437 L497,496 L510,522 L450,522 L439,460 L434,392 L436,350 Z'],
          ['antecub', 'M140,522 L190,522 L185,565 L124,565 Z M450,522 L510,522 L525,560 L468,562 Z'],
          ['antebrach', 'M124,565 L185,565 L171,580 L148,631 L124,682 L90,678 L103,631 L117,590 Z M468,562 L525,560 L533,572 L547,640 L560,676 L529,680 L502,604 L475,575 Z'],
          ['palm', 'M85,680 L124,685 L112,725 L99,752 L67,757 L49,748 L27,734 L45,721 L67,694 Z M527,685 L565,678 L592,703 L620,728 L600,738 L578,755 L548,758 L532,725 Z'],
          ['fem', 'M194,722 L285,754 L306,770 L318,860 L318,905 L237,905 L225,870 L200,800 Z M326,770 L372,754 L453,722 L452,780 L432,860 L412,905 L331,905 L325,840 Z'],
          ['pat', 'M240,905 L318,905 L322,950 L316,995 L240,995 L232,950 Z M331,905 L412,905 L418,950 L410,995 L335,995 L330,950 Z'],
          ['tars', 'M262,1250 L314,1250 L318,1296 L258,1296 Z M336,1246 L385,1246 L388,1296 L333,1296 Z'],
          ['ped', 'M258,1296 L318,1296 L316,1335 L310,1366 L260,1366 L232,1352 L240,1320 Z M333,1296 L388,1296 L405,1320 L416,1345 L405,1362 L345,1366 L332,1335 Z'],
          ['axil', 'M203,352 L222,348 L230,372 L226,400 L208,398 Z M424,348 L444,352 L450,398 L432,400 L428,372 Z'],
          ['cranial', 'M262,175 L258,150 L263,120 L274,96 L272,72 L285,53 L310,45 L340,45 L362,55 L375,75 L373,97 L384,118 L390,148 L388,175 L374,166 L350,158 L327,161 L302,158 L278,166 Z']
        ],
        parts: {
          ceph: ['cephalic region', 'the head'],
          cerv: ['cervical region', 'the neck'],
          thor: ['thoracic region', 'the chest'],
          abd: ['abdominal region', 'the area between the chest and the pelvis'],
          brach: ['brachial region', 'the upper arm'],
          antecub: ['antecubital region', 'the front of the elbow'],
          antebrach: ['antebrachial region', 'the forearm'],
          palm: ['palmar region', 'the palm of the hand'],
          fem: ['femoral region', 'the thigh'],
          pat: ['patellar region', 'the front of the knee'],
          tars: ['tarsal region', 'the ankle'],
          ped: ['pedal region', 'the foot'],
          axil: ['axillary region', 'the armpit'],
          cranial: ['cranial region', 'the part of the head around the brain (the braincase)']
        }
      },
      bodyback: {
        img: 'img/c/body-back.jpg', w: 662, h: 1400,
        name: 'Body regions: back',
        spots: [
          ['ceph', 'M262,90 L285,50 L320,45 L355,60 L380,110 L385,180 L375,220 L345,235 L300,235 L270,220 L255,180 L255,130 Z'],
          ['cerv', 'M270,220 L300,235 L345,235 L375,220 L372,270 L380,295 L330,300 L270,295 L280,270 Z'],
          ['dors', 'M270,295 L330,300 L380,295 L420,315 L440,345 L435,400 L420,460 L415,530 L425,575 L330,580 L225,575 L238,530 L225,460 L212,400 L205,345 L225,315 Z'],
          ['brach', 'M193,313 L167,333 L157,400 L145,470 L135,512 L200,512 L205,470 L210,400 L205,340 Z M447,313 L470,333 L480,400 L493,470 L505,512 L440,512 L440,470 L437,400 L440,340 Z'],
          ['olec', 'M135,512 L200,512 L195,540 L178,568 L118,565 L126,540 Z M440,512 L505,512 L520,545 L527,565 L467,568 L450,540 Z'],
          ['antebrach', 'M118,565 L178,568 L160,600 L133,633 L113,693 L80,693 L95,650 L107,610 Z M467,568 L527,565 L533,600 L540,633 L560,693 L527,695 L507,633 L485,600 Z'],
          ['metacarp', 'M80,693 L117,693 L120,733 L100,760 L67,763 L47,740 Z M527,693 L567,693 L590,720 L600,740 L580,760 L545,765 L530,730 Z'],
          ['fem', 'M192,762 L298,762 L300,860 L298,955 L230,955 L212,880 Z M322,762 L447,762 L428,900 L410,955 L326,955 L323,860 Z'],
          ['popl', 'M228,955 L300,955 L305,1005 L225,1005 Z M326,955 L410,955 L415,1005 L330,1005 Z'],
          ['sural', 'M225,1005 L305,1005 L311,1050 L305,1120 L295,1190 L240,1190 L225,1100 L220,1050 Z M330,1005 L415,1005 L417,1050 L405,1120 L392,1190 L335,1190 L330,1100 L328,1050 Z'],
          ['calc', 'M263,1270 L311,1270 L317,1313 L306,1357 L273,1360 L263,1319 Z M328,1270 L376,1270 L382,1313 L371,1357 L338,1360 L328,1319 Z']
        ],
        parts: {
          ceph: ['cephalic region', 'the head'],
          cerv: ['cervical region', 'the neck'],
          dors: ['dorsal region', 'the back'],
          brach: ['brachial region', 'the upper arm'],
          olec: ['olecranal region (cubital region)', 'the back of the elbow'],
          antebrach: ['antebrachial region', 'the forearm'],
          metacarp: ['metacarpal region', 'the back of the hand'],
          fem: ['femoral region', 'the thigh'],
          popl: ['popliteal region', 'the back of the knee'],
          sural: ['sural region', 'the calf'],
          calc: ['calcaneal region', 'the heel']
        }
      },
      head: {
        img: 'img/c/head-regions.jpg', w: 1400, h: 910,
        name: 'Head and neck regions',
        spots: [
          ['ceph', 'M862,262 L866,157 L910,70 L989,26 L1063,16 L1137,26 L1216,70 L1260,157 L1264,262 L1225,420 L1199,490 L1137,560 L1063,577 L989,560 L927,490 L901,420 Z M105,219 L149,105 L227,44 L350,17 L490,35 L569,87 L595,175 L612,245 L665,367 L630,437 L612,542 L560,569 L490,560 L394,516 L289,472 L201,490 L131,385 L105,289 Z'],
          ['cerv', 'M927,490 L989,560 L1063,579 L1137,560 L1199,490 L1207,612 L1251,674 L875,674 L919,612 Z M201,490 L289,472 L394,516 L490,560 L455,630 L437,700 L219,700 L175,612 Z'],
          ['frontal', 'M912,208 L914,162 L935,128 L975,110 L1030,113 L1060,122 L1095,113 L1150,109 L1190,119 L1212,150 L1216,215 L1137,232 L1063,243 L989,232 Z'],
          ['optic', 'M941,291 L955,270 L983,262 L1012,270 L1024,291 L1012,312 L983,320 L955,312 Z M1094,291 L1106,270 L1135,262 L1164,270 L1177,291 L1164,312 L1135,320 L1106,312 Z M529,286 L540,272 L560,270 L582,280 L578,298 L555,303 L535,298 Z'],
          ['otic', 'M844,289 L875,285 L901,300 L901,433 L870,433 L850,400 L842,340 Z M1225,300 L1250,285 L1277,289 L1280,340 L1272,400 L1255,433 L1225,433 Z M267,300 L290,272 L330,267 L360,285 L367,350 L355,410 L330,424 L295,415 L275,370 Z'],
          ['mental', 'M989,495 L1063,490 L1137,495 L1137,540 L1100,570 L1063,577 L1025,570 L989,540 Z M520,500 L580,490 L612,520 L605,560 L560,569 L520,550 Z']
        ],
        parts: {
          ceph: ['cephalic region', 'the head'],
          cerv: ['cervical region', 'the neck'],
          frontal: ['frontal region', 'the forehead'],
          optic: ['optic region', 'the eye'],
          otic: ['otic region', 'the ear'],
          mental: ['mental region', 'the chin']
        }
      },
      limbs: {
        img: 'img/c/limb-regions.jpg', w: 1400, h: 920,
        name: 'Arm and knee regions',
        spots: [
          ['brach', 'M179,0 L398,0 L380,90 L200,95 Z'],
          ['antecub', 'M200,95 L380,90 L372,155 L370,205 L150,205 L160,150 Z'],
          ['antebrach', 'M150,205 L370,205 L372,260 L365,350 L320,500 L290,595 L140,595 L132,450 L135,300 Z'],
          ['palm', 'M105,604 L267,604 L278,691 L267,788 L83,788 L87,700 L70,665 Z'],
          ['femfront', 'M529,0 L831,0 L809,201 L779,262 L577,262 L542,175 Z'],
          ['pat', 'M604,289 L674,262 L752,280 L779,367 L761,464 L674,490 L595,455 L577,367 Z'],
          ['femback', 'M1002,0 L1291,0 L1260,175 L1251,228 L1032,228 L1024,175 Z'],
          ['popl', 'M1032,228 L1251,228 L1260,332 L1032,341 Z'],
          ['sural', 'M1032,341 L1260,332 L1295,481 L1286,612 L1251,770 L1072,770 L1024,612 L1019,437 Z']
        ],
        parts: {
          brach: ['brachial region', 'the upper arm'],
          antecub: ['antecubital region', 'the front of the elbow'],
          antebrach: ['antebrachial region', 'the forearm'],
          palm: ['palmar region', 'the palm of the hand'],
          femfront: ['femoral region', 'the thigh (front)'],
          pat: ['patellar region', 'the front of the knee'],
          femback: ['femoral region', 'the thigh (back)'],
          popl: ['popliteal region', 'the back of the knee'],
          sural: ['sural region', 'the calf']
        }
      }
    },
    q: [
      { q: 'The region of the head containing the brain is the ______ region.', c: ['cranial', 'cervical', 'mental', 'otic'],
        w: ['Yes. Cranial (or cephalic for the whole head).', 'Cervical is the neck.', 'Mental is the chin.', 'Otic is the ear.'], pic: 'bodyfront', hl: 'cranial' },
      { q: 'The neck region is called the ______ region.', c: ['cervical', 'cephalic', 'thoracic', 'axillary'],
        w: ['Yes. Cervical = neck.', 'Cephalic is the head.', 'Thoracic is the chest.', 'Axillary is the armpit.'], pic: 'bodyfront', hl: 'cerv' },
      { q: 'The chest region is the ______ region.', c: ['thoracic', 'abdominal', 'dorsal', 'cervical'],
        w: ['Yes. Thoracic = chest.', 'Abdominal is between the chest and the pelvis.', 'Dorsal is the back.', 'Cervical is the neck.'], pic: 'bodyfront', hl: 'thor' },
      { q: 'The armpit is the ______ region.', c: ['axillary', 'brachial', 'antecubital', 'pectoral'],
        w: ['Yes. Axillary = armpit.', 'Brachial is the upper arm.', 'Antecubital is the front of the elbow.', 'Pectoral is the chest muscle area.'], pic: 'bodyfront', hl: 'axil' },
      { q: 'The region between the chest and the pelvis is the ______ region.', c: ['abdominal', 'thoracic', 'femoral', 'dorsal'],
        w: ['Yes. Abdominal.', 'Thoracic is the chest, above it.', 'Femoral is the thigh.', 'Dorsal is the back.'], pic: 'bodyfront', hl: 'abd' },
      { q: 'The region of the back is the ______ region.', c: ['dorsal', 'sural', 'popliteal', 'calcaneal'],
        w: ['Yes. Dorsal (dorsum) = back.', 'Sural is the calf.', 'Popliteal is the back of the knee.', 'Calcaneal is the heel.'], pic: 'bodyback', hl: 'dors' },
      { q: 'The region of the upper arm is the ______ region.', c: ['brachial', 'antebrachial', 'antecubital', 'axillary'],
        w: ['Yes. Brachial = upper arm.', 'Antebrachial is the forearm.', 'Antecubital is the front of the elbow.', 'Axillary is the armpit.'], pic: 'bodyfront', hl: 'brach' },
      { q: 'The region of the forearm is the ______ region.', c: ['antebrachial', 'brachial', 'axillary', 'palmar'],
        w: ['Yes. Antebrachial = forearm.', 'Brachial is the upper arm.', 'Axillary is the armpit.', 'Palmar is the palm.'], pic: 'limbs', hl: 'antebrach' },
      { q: 'The front of the elbow is the ______ region.', c: ['antecubital', 'olecranal', 'popliteal', 'patellar'],
        w: ['Yes. Antecubital = front of the elbow (where blood is often drawn).', 'Olecranal (cubital) is the BACK of the elbow.', 'Popliteal is the back of the knee.', 'Patellar is the front of the knee.'], pic: 'limbs', hl: 'antecub' },
      { q: 'The back of the elbow is the ______ region.', c: ['olecranal (cubital)', 'antecubital', 'brachial', 'popliteal'],
        w: ['Yes. Olecranal (cubital) = back of the elbow.', 'Antecubital is the front of the elbow.', 'Brachial is the upper arm.', 'Popliteal is the back of the knee.'], pic: 'bodyback', hl: 'olec' },
      { q: 'The region of the thigh is the ______ region.', c: ['femoral', 'sural', 'patellar', 'tarsal'],
        w: ['Yes. Femoral = thigh.', 'Sural is the calf.', 'Patellar is the front of the knee.', 'Tarsal is the ankle.'], pic: 'bodyfront', hl: 'fem' },
      { q: 'The front of the knee is the ______ region.', c: ['patellar', 'popliteal', 'femoral', 'tarsal'],
        w: ['Yes. Patellar = front of the knee (the kneecap is the patella).', 'Popliteal is the BACK of the knee.', 'Femoral is the thigh.', 'Tarsal is the ankle.'], pic: 'limbs', hl: 'pat' },
      { q: 'The back of the knee is the ______ region.', c: ['popliteal', 'patellar', 'sural', 'olecranal'],
        w: ['Yes. Popliteal = back of the knee.', 'Patellar is the front of the knee.', 'Sural is the calf, just below it.', 'Olecranal is the back of the elbow.'], pic: 'limbs', hl: 'popl' },
      { q: 'The calf (back of the lower leg) is the ______ region.', c: ['sural', 'femoral', 'calcaneal', 'popliteal'],
        w: ['Yes. Sural = calf.', 'Femoral is the thigh.', 'Calcaneal is the heel.', 'Popliteal is the back of the knee.'], pic: 'bodyback', hl: 'sural' },
      { q: 'The ankle is the ______ region.', c: ['tarsal', 'pedal', 'carpal', 'plantar'],
        w: ['Yes. Tarsal = ankle.', 'Pedal is the whole foot.', 'Carpal is the wrist.', 'Plantar is the sole of the foot.'], pic: 'bodyfront', hl: 'tars' },
      { q: 'The foot is the ______ region.', c: ['pedal', 'tarsal', 'palmar', 'calcaneal'],
        w: ['Yes. Pedal = foot.', 'Tarsal is the ankle.', 'Palmar is the palm of the hand.', 'Calcaneal is just the heel.'], pic: 'bodyfront', hl: 'ped' },
      { q: 'The heel is the ______ region.', c: ['calcaneal', 'plantar', 'sural', 'tarsal'],
        w: ['Yes. Calcaneal = heel.', 'Plantar is the whole sole.', 'Sural is the calf.', 'Tarsal is the ankle.'], pic: 'bodyback', hl: 'calc' },
      { q: 'The sole of the foot is the ______ region.', c: ['plantar', 'palmar', 'pedal', 'calcaneal'],
        w: ['Yes. Plantar = sole.', 'Palmar is the palm of the hand.', 'Pedal is the whole foot; the sole is plantar.', 'Calcaneal is just the heel.'], top: 'life-sole' },
      { q: 'The ear is the ______ region.', c: ['otic', 'optic', 'mental', 'frontal'],
        w: ['Yes. Otic = ear.', 'Optic is the eye.', 'Mental is the chin.', 'Frontal is the forehead.'], pic: 'head', hl: 'otic' },
      { q: 'The chin is the ______ region.', c: ['mental', 'otic', 'cervical', 'optic'],
        w: ['Yes. Mental = chin.', 'Otic is the ear.', 'Cervical is the neck.', 'Optic is the eye.'], pic: 'head', hl: 'mental' },
      { q: 'The forehead is the ______ region.', c: ['frontal', 'cephalic', 'optic', 'mental'],
        w: ['Yes. Frontal = forehead.', 'Cephalic is the whole head.', 'Optic is the eye.', 'Mental is the chin.'], pic: 'head', hl: 'frontal' },
      { q: 'The eye is the ______ region.', c: ['optic', 'otic', 'frontal', 'mental'],
        w: ['Yes. Optic = eye.', 'Otic is the ear (think "oto" like an ear doctor).', 'Frontal is the forehead.', 'Mental is the chin.'], pic: 'head', hl: 'optic' },
      { q: 'A nurse draws blood from the inside of a patient’s elbow. Which region is that?', c: ['antecubital', 'olecranal', 'antebrachial', 'axillary'],
        w: ['Yes. The front (inside) of the elbow is antecubital.', 'Olecranal is the back of the elbow, the pointy part.', 'Antebrachial is the forearm.', 'Axillary is the armpit.'], pic: 'bodyfront', hl: 'antecub' },
      { q: 'The breast region is the ______ region.', c: ['mammary', 'pectoral', 'axillary', 'abdominal'],
        w: ['Yes. Mammary = breast.', 'Pectoral is the chest muscle area.', 'Axillary is the armpit.', 'Abdominal is below the chest.'] },
      { q: 'Which region is part of the APPENDICULAR region?', c: ['femoral', 'thoracic', 'cervical', 'cephalic'],
        w: ['Yes. The thigh is part of a limb, so it is appendicular.', 'The chest is part of the trunk, which is axial.', 'The neck is axial.', 'The head is axial.'] }
    ],
    vocab: [
      ['axial region', 'the head, neck, and trunk'],
      ['appendicular region', 'the upper and lower limbs'],
      ['cephalic', 'head'], ['cranial', 'the part of the head around the brain'], ['frontal', 'forehead'], ['optic', 'eye'], ['otic', 'ear'], ['mental', 'chin'], ['cervical', 'neck'],
      ['thoracic', 'chest'], ['pectoral', 'chest muscle area'], ['mammary', 'breast'], ['axillary', 'armpit'], ['abdominal', 'between the chest and the pelvis'],
      ['brachial', 'upper arm'], ['antebrachial', 'forearm'], ['antecubital', 'front of the elbow'], ['olecranal (cubital)', 'back of the elbow'], ['palmar', 'palm'], ['metacarpal', 'hand (back of the hand)'],
      ['femoral', 'thigh'], ['patellar', 'front of the knee'], ['popliteal', 'back of the knee'], ['sural', 'calf'], ['tarsal', 'ankle'], ['pedal', 'foot'], ['calcaneal', 'heel'], ['plantar', 'sole of the foot'], ['dorsal', 'back']
    ],
    life: [
      ['sole', 'img/c/foot-sole.jpg', 570, 1000, 'The sole of the foot is the <b>plantar</b> region. The heel is the <b>calcaneal</b> region.']
    ]
  },

  /* ================= 5. Cavities, membranes, abdomen map ================= */
  {
    id: 'cavity',
    name: 'Cavities, membranes, and the abdomen map',
    emoji: '🫁', color: '#ff8787',
    blurb: 'Where the organs sit, the membranes around them, and quadrants and regions.',
    notes: [
      { h: 'Body cavities', b: [
        '<b>Dorsal cavity</b> (back): the <b>cranial cavity</b> holds the brain; the <b>spinal cavity</b> holds the spinal cord.',
        '<b>Ventral cavity</b> (front): the <b>thoracic cavity</b> and the <b>abdominopelvic cavity</b>.',
        'The <b>diaphragm</b>, a thin, broad skeletal muscle, separates the thoracic cavity from the abdominopelvic cavity.',
        'Smaller head cavities: <b>oral</b> (mouth), <b>nasal</b> (nose), <b>orbital</b> (eyes), and <b>middle ear</b> cavities.'
      ] },
      { h: 'Thoracic cavity', b: [
        'Holds the <b>lungs</b>, heart, great blood vessels, esophagus, trachea, and thymus.',
        'The <b>mediastinum</b> is the middle of the thoracic cavity between the lungs. It holds the heart, great vessels, esophagus, trachea, and thymus, but <b>not the lungs</b>.'
      ] },
      { h: 'Abdominopelvic cavity', b: [
        'Goes from the diaphragm to the floor of the pelvis. Two parts: the <b>abdominal cavity</b> (top) and the <b>pelvic cavity</b> (bottom, inside the hip bones).',
        'Holds the liver, gallbladder, stomach, pancreas, spleen, kidneys, small and large intestines, urinary bladder, and internal reproductive organs.',
        'Organs inside the thoracic and abdominopelvic cavities are called <b>viscera</b>.'
      ] },
      { h: 'Serous membranes: parietal vs visceral', b: [
        'Thin, two-layer membranes line the ventral cavity and cover its organs. Their fluid <b>reduces friction</b> so organs can move smoothly.',
        '<b>Parietal</b> layer = lines the <b>wall</b> of the cavity. <b>Visceral</b> layer = covers the <b>organ</b> itself.',
        'Think of a fist pushed into a balloon: the balloon wall touching the fist is <b>visceral</b>, the outer wall is <b>parietal</b>, and the space between is the cavity.'
      ] },
      { h: 'The three serous membranes', b: [
        '<b>Pericardium</b> (heart): parietal pericardium lines the sac around the heart; visceral pericardium covers the heart.',
        '<b>Pleura</b> (lungs): parietal pleura lines the walls of the right and left chest spaces; visceral pleura covers the lungs.',
        '<b>Peritoneum</b> (abdomen): parietal peritoneum lines the abdominopelvic wall; visceral peritoneum covers the abdominal organs.',
        '<b>Pleural effusion</b>: extra fluid builds up between the pleura layers.'
      ] },
      { h: 'Four abdominopelvic quadrants', b: [
        'Two lines cross at the navel. Use the <b>patient’s</b> right and left.',
        '<b>RUQ</b> (right upper): liver, gallbladder. <b>LUQ</b> (left upper): stomach, spleen.',
        '<b>RLQ</b> (right lower): appendix, cecum. <b>LLQ</b> (left lower). Most of the small intestine fills <b>both lower quadrants</b>.'
      ] },
      { h: 'Nine abdominopelvic regions', b: [
        'Top row: <b>right hypochondriac</b>, <b>epigastric</b>, <b>left hypochondriac</b>.',
        'Middle row: <b>right lumbar</b>, <b>umbilical</b> (around the navel, in the center), <b>left lumbar</b>.',
        'Bottom row: <b>right iliac</b>, <b>hypogastric</b> (holds the urinary bladder), <b>left iliac</b>. Iliac is also called <b>inguinal</b>.',
        'The epigastric region is <b>superior</b> to the umbilical region.'
      ] }
    ],
    pics: {
      cavfront: {
        img: 'img/c/cavities-front.jpg', w: 1050, h: 1400,
        name: 'Ventral cavities: front view',
        spots: [
          ['thor', 'M395,190 L330,210 L260,280 L215,370 L200,470 L200,620 L208,700 L240,655 L300,615 L400,590 L500,582 L600,585 L700,605 L760,645 L785,700 L795,600 L795,470 L780,370 L740,280 L680,215 L600,190 Z'],
          ['abd', 'M225,745 L250,690 L300,645 L400,618 L500,612 L600,615 L690,638 L740,665 L765,700 L775,750 L760,800 L745,880 L752,950 L760,1010 L745,1060 L715,1120 L670,1170 L640,1140 L590,1115 L502,1107 L420,1115 L360,1140 L338,1180 L320,1160 L270,1110 L240,1050 L240,980 L245,900 L232,820 Z'],
          ['pelv', 'M338,1180 L360,1140 L420,1115 L502,1107 L590,1115 L640,1140 L658,1178 L630,1220 L595,1260 L565,1340 L552,1398 L452,1398 L430,1320 L400,1265 L365,1220 Z'],
          ['medi', 'M455,190 L560,190 L565,300 L620,350 L680,430 L705,520 L690,600 L600,588 L500,584 L450,580 L420,520 L420,440 L450,380 L450,300 Z'],
          ['diaph', 'M210,705 L240,655 L300,615 L400,590 L500,582 L600,585 L700,605 L760,645 L785,700 L790,740 L775,745 L760,690 L735,660 L690,635 L600,612 L500,608 L400,615 L300,640 L250,680 L225,740 L208,760 Z']
        ],
        parts: {
          thor: ['thoracic cavity', 'chest cavity holding the lungs and heart'],
          abd: ['abdominal cavity', 'upper part of the abdominopelvic cavity; stomach, liver, intestines'],
          pelv: ['pelvic cavity', 'lower part of the abdominopelvic cavity, inside the hip bones'],
          medi: ['mediastinum', 'middle of the chest between the lungs; holds the heart but not the lungs'],
          diaph: ['diaphragm', 'muscle that separates the thoracic and abdominopelvic cavities']
        }
      },
      cavside: {
        img: 'img/c/cavities-side-r2.jpg', w: 1024, h: 1536,
        name: 'Body cavities: side view',
        spots: [
          ['cran', 'M503,84 L553,90 L594,109 L618,134 L628,170 L623,185 L611,198 L591,206 L563,205 L549,216 L539,236 L527,242 L514,241 L496,253 L490,266 L489,287 L478,308 L478,385 L478,333 L472,310 L460,298 L452,305 L455,368 L452,342 L440,308 L431,299 L395,291 L375,279 L359,262 L350,234 L353,206 L364,174 L381,146 L403,122 L449,94 Z'],
          ['thor', 'M468,478 L520,452 L575,490 L625,550 L690,605 L728,655 L731,725 L706,765 L640,758 L560,748 L500,760 L470,788 L446,700 L448,560 Z'],
          ['diaph', 'M475,805 L500,768 L560,753 L640,762 L700,782 L695,812 L640,802 L570,797 L515,818 L485,842 Z'],
          ['abd', 'M485,845 L540,822 L640,815 L690,832 L695,900 L690,1050 L665,1170 L600,1215 L530,1232 L470,1238 L430,1218 L408,1180 L432,1100 L466,1000 L486,900 Z'],
          ['pelv', 'M432,1226 L470,1246 L560,1240 L615,1218 L602,1282 L582,1332 L535,1372 L450,1362 L392,1320 L382,1262 Z'],
          ['spinal', 'M445,330 L444,338 L446,346 L446,354 L447,362 L446,370 L446,378 L445,386 L444,394 L443,402 L441,410 L438,418 L437,426 L434,434 L429,442 L426,450 L422,458 L416,466 L413,474 L408,482 L403,490 L399,498 L394,506 L390,514 L387,522 L383,530 L380,538 L377,546 L374,554 L371,562 L369,570 L366,578 L364,586 L362,594 L361,602 L360,610 L357,618 L356,626 L354,634 L354,642 L353,650 L353,658 L352,666 L352,674 L352,682 L352,690 L354,698 L353,706 L354,714 L355,722 L356,730 L357,738 L359,746 L360,754 L362,762 L364,770 L366,778 L369,786 L370,794 L372,802 L375,810 L378,818 L380,826 L383,834 L385,842 L386,850 L389,858 L391,866 L394,874 L395,882 L396,890 L398,898 L399,906 L400,914 L401,922 L401,930 L401,938 L401,946 L400,954 L399,962 L399,970 L401,978 L402,986 L393,1040 L379,1090 L361,1140 L346,1190 L328,1240 L316,1290 L311,1335 L349,1335 L354,1290 L366,1240 L384,1190 L399,1140 L417,1090 L431,1040 L440,986 L439,978 L437,970 L437,962 L438,954 L439,946 L439,938 L439,930 L439,922 L438,914 L437,906 L436,898 L434,890 L433,882 L432,874 L429,866 L427,858 L424,850 L423,842 L421,834 L418,826 L416,818 L413,810 L410,802 L408,794 L407,786 L404,778 L402,770 L400,762 L398,754 L397,746 L395,738 L394,730 L393,722 L392,714 L391,706 L392,698 L390,690 L390,682 L390,674 L390,666 L391,658 L391,650 L392,642 L392,634 L394,626 L395,618 L398,610 L399,602 L400,594 L402,586 L404,578 L407,570 L409,562 L412,554 L415,546 L418,538 L421,530 L425,522 L428,514 L432,506 L437,498 L441,490 L446,482 L451,474 L454,466 L460,458 L464,450 L467,442 L472,434 L475,426 L476,418 L479,410 L481,402 L482,394 L483,386 L484,378 L484,370 L485,362 L484,354 L484,346 L482,338 L483,330 Z']
        ],
        parts: {
          cran: ['cranial cavity', 'dorsal cavity that holds the brain'],
          thor: ['thoracic cavity', 'ventral cavity in the chest; lungs and heart'],
          diaph: ['diaphragm', 'muscle between the thoracic and abdominopelvic cavities'],
          abd: ['abdominal cavity', 'upper part of the abdominopelvic cavity'],
          pelv: ['pelvic cavity', 'lower part of the abdominopelvic cavity; holds the urinary bladder'],
          spinal: ['spinal cavity', 'dorsal cavity that holds the spinal cord']
        }
      },
      quads: {
        img: 'img/c/quadrants.jpg', w: 1400, h: 730,
        name: 'Abdominopelvic quadrants',
        spots: [
          ['ruq', 'M297,0 L712,0 L712,388 L340,388 L355,320 L363,202 L341,45 Z'],
          ['luq', 'M724,0 L1137,0 L1098,71 L1076,202 L1079,320 L1097,388 L724,388 Z'],
          ['rlq', 'M337,400 L712,400 L712,730 L262,730 L289,640 L346,509 L333,421 Z'],
          ['llq', 'M724,400 L1099,400 L1105,430 L1105,509 L1146,640 L1190,730 L724,730 Z']
        ],
        parts: {
          ruq: ['right upper quadrant (RUQ)', 'liver and gallbladder'],
          luq: ['left upper quadrant (LUQ)', 'stomach and spleen'],
          rlq: ['right lower quadrant (RLQ)', 'appendix and cecum'],
          llq: ['left lower quadrant (LLQ)', 'part of the small and large intestine']
        }
      },
      nine: {
        img: 'img/c/nine-regions.jpg', w: 1400, h: 740,
        name: 'Nine abdominopelvic regions',
        spots: [
          ['rhypo', 'M289,0 L548,0 L548,216 L337,216 L324,115 Z'],
          ['epi', 'M558,0 L844,0 L844,216 L558,216 Z'],
          ['lhypo', 'M854,0 L1102,0 L1081,115 L1063,216 L854,216 Z'],
          ['rlum', 'M337,225 L548,225 L548,485 L302,485 L315,377 Z'],
          ['umb', 'M558,225 L844,225 L844,485 L558,485 Z'],
          ['llum', 'M854,225 L1063,225 L1085,377 L1098,485 L854,485 Z'],
          ['ril', 'M302,494 L548,494 L548,740 L236,740 L262,596 Z'],
          ['hypog', 'M558,494 L844,494 L844,740 L558,740 Z'],
          ['lil', 'M854,494 L1098,494 L1137,596 L1172,740 L854,740 Z']
        ],
        parts: {
          rhypo: ['right hypochondriac region', 'upper right, under the ribs'],
          epi: ['epigastric region', 'upper middle, above the umbilical region'],
          lhypo: ['left hypochondriac region', 'upper left, under the ribs'],
          rlum: ['right lumbar region', 'middle right, beside the navel'],
          umb: ['umbilical region', 'the center, around the navel'],
          llum: ['left lumbar region', 'middle left, beside the navel'],
          ril: ['right iliac region (right inguinal region)', 'lower right, near the hip'],
          hypog: ['hypogastric region', 'lower middle; holds the urinary bladder'],
          lil: ['left iliac region (left inguinal region)', 'lower left, near the hip']
        }
      }
    },
    q: [
      { q: 'Which cavity holds the brain?', c: ['cranial cavity', 'spinal cavity', 'thoracic cavity', 'oral cavity'],
        w: ['Yes. The cranial cavity is part of the dorsal cavity.', 'The spinal cavity holds the spinal cord.', 'The thoracic cavity holds the lungs and heart.', 'The oral cavity is the mouth.'], pic: 'cavside', hl: 'cran' },
      { q: 'Which cavity holds the spinal cord?', c: ['spinal cavity', 'cranial cavity', 'abdominal cavity', 'pelvic cavity'],
        w: ['Yes. The spinal cavity runs down the backbone.', 'The cranial cavity holds the brain.', 'The abdominal cavity holds digestive organs.', 'The pelvic cavity holds the urinary bladder and internal reproductive organs.'], pic: 'cavside', hl: 'spinal' },
      { q: 'The dorsal cavity is made of which two cavities?', c: ['cranial and spinal', 'thoracic and abdominopelvic', 'abdominal and pelvic', 'oral and nasal'],
        w: ['Yes. Dorsal = cranial + spinal.', 'Those two make up the ventral cavity.', 'Those two make up the abdominopelvic cavity.', 'Those are small head cavities, not the dorsal cavity.'] },
      { q: 'What separates the thoracic cavity from the abdominopelvic cavity?', c: ['the diaphragm', 'the mediastinum', 'the pericardium', 'the hip bones'],
        w: ['Yes. The diaphragm is a thin, broad skeletal muscle.', 'The mediastinum is the middle of the chest, not a divider between cavities.', 'The pericardium is the membrane around the heart.', 'The hip bones enclose the pelvis.'], pic: 'cavfront', hl: 'diaph' },
      { q: 'The mediastinum is the middle of the chest. Which organs sit on either side of it, outside it?', c: ['the lungs', 'the heart', 'the trachea', 'the esophagus'],
        w: ['Right. The mediastinum is between the lungs; the lungs are not in it.', 'The heart is inside the mediastinum.', 'The trachea passes through the mediastinum.', 'The esophagus passes through the mediastinum.'], pic: 'cavfront', hl: 'medi' },
      { q: 'Which cavity holds the lungs?', c: ['thoracic cavity', 'abdominal cavity', 'mediastinum', 'pelvic cavity'],
        w: ['Yes. The lungs are in the thoracic cavity.', 'The abdominal cavity is below the diaphragm.', 'The mediastinum is the middle part of the chest and does not hold the lungs.', 'The pelvic cavity is inside the hip bones.'], pic: 'cavfront' },
      { q: 'The urinary bladder sits in which cavity?', c: ['pelvic cavity', 'thoracic cavity', 'cranial cavity', 'spinal cavity'],
        w: ['Yes. The bladder is low in the pelvic cavity.', 'The thoracic cavity holds the lungs and heart.', 'The cranial cavity holds the brain.', 'The spinal cavity holds the spinal cord.'], pic: 'cavside', hl: 'pelv' },
      { q: 'Organs inside the thoracic and abdominopelvic cavities are called…', c: ['viscera', 'parietal organs', 'appendicular organs', 'dorsal organs'],
        w: ['Yes. Viscera = organs in the ventral cavity.', 'Parietal describes a membrane lining the wall, not the organs.', 'Appendicular means the limbs.', 'Dorsal organs would be the brain and spinal cord, and they are not called viscera.'] },
      { q: 'What is the main job of serous membranes?', c: ['reduce friction so organs move smoothly', 'make hormones', 'hold the bones together', 'carry blood to the organs'],
        w: ['Yes. Their slippery fluid lets organs slide as they move.', 'Hormones come from endocrine glands.', 'Ligaments hold bones together.', 'Blood vessels carry blood.'], top: 'life-serous' },
      { q: 'Which membrane directly covers the lungs?', c: ['visceral pleura', 'parietal pleura', 'visceral pericardium', 'visceral peritoneum'],
        w: ['Yes. Visceral = on the organ; pleura = lungs.', 'Parietal pleura lines the chest wall, not the lung itself.', 'The pericardium is around the heart.', 'The peritoneum is in the abdomen.'], top: 'life-serous' },
      { q: 'Which membrane lines the cavity wall surrounding the lungs?', c: ['parietal pleura', 'visceral pleura', 'parietal peritoneum', 'parietal pericardium'],
        w: ['Yes. Parietal = wall; pleura = lungs.', 'Visceral pleura is stuck to the lung surface.', 'Parietal peritoneum lines the abdominopelvic wall.', 'Parietal pericardium lines the sac around the heart.'] },
      { q: 'Which membrane directly covers the heart?', c: ['visceral pericardium', 'parietal pericardium', 'visceral pleura', 'peritoneum'],
        w: ['Yes. Visceral = on the organ; pericardium = heart.', 'Parietal pericardium lines the sac around the heart.', 'Visceral pleura covers the lungs.', 'The peritoneum is in the abdomen.'] },
      { q: 'Which membrane directly covers abdominal organs?', c: ['visceral peritoneum', 'parietal peritoneum', 'visceral pleura', 'visceral pericardium'],
        w: ['Yes. Visceral peritoneum is on the organs.', 'Parietal peritoneum lines the abdominopelvic wall.', 'Visceral pleura covers the lungs.', 'Visceral pericardium covers the heart.'] },
      { q: 'In which quadrant does the liver mostly sit?', c: ['right upper quadrant (RUQ)', 'left upper quadrant (LUQ)', 'right lower quadrant (RLQ)', 'left lower quadrant (LLQ)'],
        w: ['Yes. The liver is mostly in the RUQ (the patient’s right).', 'The LUQ holds the stomach and spleen.', 'The RLQ holds the appendix and cecum.', 'The LLQ holds part of the intestines.'], pic: 'quads' },
      { q: 'The appendix is most commonly in which quadrant?', c: ['right lower quadrant (RLQ)', 'left lower quadrant (LLQ)', 'right upper quadrant (RUQ)', 'left upper quadrant (LUQ)'],
        w: ['Yes. Appendix pain is usually in the RLQ.', 'The LLQ is on the other side.', 'The RUQ holds the liver and gallbladder.', 'The LUQ holds the stomach and spleen.'], pic: 'organs', hl: 'appendix' },
      { q: 'The stomach and the spleen are mostly in which quadrant?', c: ['left upper quadrant (LUQ)', 'right upper quadrant (RUQ)', 'left lower quadrant (LLQ)', 'right lower quadrant (RLQ)'],
        w: ['Yes. Both are in the LUQ.', 'The RUQ holds the liver and gallbladder.', 'The LLQ is below them.', 'The RLQ holds the appendix and cecum.'], pic: 'organs', hl: 'stomach' },
      { q: 'The gallbladder is in which quadrant?', c: ['right upper quadrant (RUQ)', 'left upper quadrant (LUQ)', 'right lower quadrant (RLQ)', 'left lower quadrant (LLQ)'],
        w: ['Yes. It tucks under the liver in the RUQ.', 'The LUQ holds the stomach and spleen.', 'The RLQ holds the appendix and cecum.', 'The LLQ holds part of the intestines.'], pic: 'organs', hl: 'gall' },
      { q: 'Most of the small intestine is in which quadrants?', c: ['both lower quadrants', 'both upper quadrants', 'only the right upper quadrant', 'only the left upper quadrant'],
        w: ['Yes. It fills the RLQ and LLQ.', 'The upper quadrants hold the liver, gallbladder, stomach, and spleen.', 'The RUQ holds the liver and gallbladder.', 'The LUQ holds the stomach and spleen.'], pic: 'organs', hl: 'smint' },
      { q: 'The cecum is in which quadrant?', c: ['right lower quadrant (RLQ)', 'left lower quadrant (LLQ)', 'right upper quadrant (RUQ)', 'left upper quadrant (LUQ)'],
        w: ['Yes. The cecum is where the large intestine starts, in the RLQ, with the appendix hanging from it.', 'The LLQ is on the other side.', 'The RUQ holds the liver and gallbladder.', 'The LUQ holds the stomach and spleen.'], pic: 'organs', hl: 'cecum' },
      { q: 'The urinary bladder is in which of the nine regions?', c: ['hypogastric', 'umbilical', 'epigastric', 'right iliac'],
        w: ['Yes. The bladder is low and in the middle: hypogastric.', 'The umbilical region is the center, around the navel.', 'The epigastric region is upper middle.', 'The right iliac region is lower right, beside the bladder.'], pic: 'nine', hl: 'hypog' },
      { q: 'Which region is in the center, around the navel?', c: ['umbilical region', 'epigastric region', 'hypogastric region', 'right lumbar region'],
        w: ['Yes. Umbilical = navel area, the center of the nine regions.', 'Epigastric is just above it.', 'Hypogastric is just below it.', 'The right lumbar region is beside it on the patient’s right.'], pic: 'nine' },
      { q: 'The epigastric region is superior to which region?', c: ['umbilical', 'hypogastric', 'right hypochondriac', 'left iliac'],
        w: ['Yes. Epigastric is right above umbilical.', 'Hypogastric is two rows down, below umbilical.', 'Right hypochondriac is beside the epigastric region, not below it.', 'Left iliac is lower left.'], pic: 'nine', hl: 'epi' },
      { q: 'Another name for the iliac regions is…', c: ['inguinal', 'lumbar', 'hypochondriac', 'umbilical'],
        w: ['Yes. Iliac is also called inguinal.', 'Lumbar regions are the middle row sides.', 'Hypochondriac regions are the top row sides.', 'Umbilical is the center.'] }
    ],
    vocab: [
      ['dorsal cavity', 'the back cavity: cranial and spinal'],
      ['cranial cavity', 'holds the brain'],
      ['spinal cavity', 'holds the spinal cord'],
      ['ventral cavity', 'the front cavity: thoracic and abdominopelvic'],
      ['thoracic cavity', 'chest cavity; lungs, heart, and great vessels'],
      ['mediastinum', 'middle of the thoracic cavity; holds the heart but not the lungs'],
      ['diaphragm', 'muscle that separates the thoracic and abdominopelvic cavities'],
      ['abdominopelvic cavity', 'from the diaphragm to the pelvic floor; abdominal + pelvic'],
      ['viscera', 'organs in the thoracic and abdominopelvic cavities'],
      ['serous membrane', 'two-layer membrane whose fluid reduces friction'],
      ['parietal', 'the membrane layer that lines a cavity wall'],
      ['visceral', 'the membrane layer that covers an organ'],
      ['pericardium', 'serous membrane around the heart'],
      ['pleura', 'serous membrane around the lungs'],
      ['peritoneum', 'serous membrane of the abdominopelvic cavity'],
      ['pleural effusion', 'extra fluid built up between the pleura layers'],
      ['RUQ', 'right upper quadrant; liver and gallbladder'],
      ['LUQ', 'left upper quadrant; stomach and spleen'],
      ['RLQ', 'right lower quadrant; appendix and cecum'],
      ['hypogastric region', 'lower middle region; urinary bladder'],
      ['umbilical region', 'center region around the navel'],
      ['epigastric region', 'upper middle region, above the umbilical region']
    ],
    life: [
      ['serous', 'img/c/serous.jpg', 1400, 875, 'Serous membranes. <b>Top left</b>: a fist in a balloon. The balloon wall on the fist is like the <b>visceral</b> layer, the outer wall is the <b>parietal</b> layer. <b>Top right</b>: the <b>pleura</b> around the lungs. <b>Bottom</b>: two layers with <b>serous fluid</b> between them, the <b>pericardium</b> around the heart, and the <b>peritoneum</b> over the abdominal organs.'],
      ['ventalt', 'img/c/ventral-alt.jpg', 1000, 616, 'The <b>ventral cavity</b>: the thoracic cavity above the <b>diaphragm</b> and the abdominopelvic cavity below it.']
    ]
  },

  /* ================= 6. Homeostasis ================= */
  {
    id: 'homeo',
    name: 'Homeostasis and feedback',
    emoji: '🌡️', color: '#20c997',
    blurb: 'How the body keeps things steady, and the two kinds of feedback.',
    notes: [
      { h: 'Homeostasis', b: [
        '<b>Homeostasis</b> = the body’s tendency to keep a <b>stable internal environment</b>.',
        'The outside world keeps changing, so the inside must adjust to stay steady.',
        'The body uses self-regulating control systems. Control can be <b>neural</b> (nerves) or <b>hormonal</b> (hormones).'
      ] },
      { h: 'The three parts of a control system', b: [
        '<b>Receptor</b>: <b>detects a change</b> (stimulus) and sends the information to the control center.',
        '<b>Control center</b>: receives the information, <b>compares it to the set point</b>, and decides the response.',
        '<b>Effector</b>: <b>carries out the response</b> that changes conditions.',
        '<b>Set point</b> = the "normal" value or range, like a body temperature of 98.6°F (37°C).'
      ] },
      { h: 'Pathways', b: [
        '<b>Afferent pathway</b>: information travels from the receptor <b>to</b> the control center (<b>A</b>fferent <b>A</b>rrives).',
        '<b>Efferent pathway</b>: the order travels from the control center to the effector (<b>E</b>fferent <b>E</b>xits to the <b>E</b>ffector).'
      ] },
      { h: 'Negative feedback', b: [
        'Most homeostasis uses <b>negative feedback</b>.',
        'It <b>reverses</b> a change and brings the value back toward the set point. Then the correction slows down so it does not go too far.',
        'It works like a <b>household thermostat</b>.',
        'Example: too hot → sweat; too cold → shiver.'
      ] },
      { h: 'Positive feedback', b: [
        '<b>Positive feedback</b> <b>increases (amplifies)</b> the change, pushing the value farther from normal.',
        'It makes unstable conditions, so there are only a few, they have specific jobs, and they do not last long.',
        'Examples: <b>blood clotting</b>, <b>childbirth</b> (oxytocin makes contractions stronger), and <b>milk production</b>.'
      ] }
    ],
    q: [
      { q: 'Homeostasis is…', c: ['keeping a stable internal environment', 'the study of body structure', 'the breakdown of food', 'growth of new cells'],
        w: ['Yes. The body keeps conditions inside steady even when the outside changes.', 'That is anatomy.', 'That is digestion.', 'That is growth.'] },
      { q: 'What is the role of a receptor in a feedback loop?', c: ['it detects a change (stimulus)', 'it carries out the response', 'it compares information to the set point', 'it is the normal value'],
        w: ['Yes. Receptors sense changes and send the information on.', 'That is the effector.', 'That is the control center.', 'That is the set point.'] },
      { q: 'What is the role of the control center?', c: ['it receives information from receptors and decides the response', 'it detects the stimulus', 'it performs the action', 'it carries messages to the receptor'],
        w: ['Yes. It compares data to the set point and decides what to do.', 'That is the receptor.', 'That is the effector.', 'Messages go from the receptor to the control center, not the other way.'] },
      { q: 'What is the role of an effector?', c: ['it performs the action that makes the response', 'it detects the change', 'it sets the normal value', 'it compares data to the set point'],
        w: ['Yes. Effectors (like sweat glands or muscles) carry out the response.', 'That is the receptor.', 'The set point is the normal value, not a body part.', 'That is the control center.'] },
      { q: 'The "normal" value the body tries to keep is called the…', c: ['set point', 'stimulus', 'effector', 'afferent pathway'],
        w: ['Yes. The set point, like 98.6°F for body temperature.', 'A stimulus is a change that the receptor detects.', 'The effector carries out the response.', 'The afferent pathway carries information to the control center.'] },
      { q: 'Which type of feedback reverses a change and brings a value back toward the set point?', c: ['negative feedback', 'positive feedback', 'afferent feedback', 'efferent feedback'],
        w: ['Yes. Negative feedback undoes the change.', 'Positive feedback makes the change bigger.', 'Afferent is a pathway, not a type of feedback.', 'Efferent is a pathway, not a type of feedback.'] },
      { q: 'Which type of feedback amplifies (increases) a change?', c: ['positive feedback', 'negative feedback', 'homeostatic balance', 'set point'],
        w: ['Yes. Positive feedback pushes the change farther.', 'Negative feedback reverses the change.', 'Balance is the goal of negative feedback.', 'The set point is the normal value.'] },
      { q: 'During childbirth, oxytocin makes contractions stronger and stronger. What type of feedback is this?', c: ['positive feedback', 'negative feedback', 'neither, it is a reflex only', 'set point feedback'],
        w: ['Yes. Each contraction leads to stronger ones until the baby is born.', 'Negative feedback would make contractions weaker.', 'Class used childbirth as a positive feedback example.', 'That is not a type of feedback.'] },
      { q: 'You get too hot while running, and you start to sweat. Your body cools down. What type of feedback is this?', c: ['negative feedback', 'positive feedback', 'afferent feedback', 'there is no feedback'],
        w: ['Yes. Sweating reverses the rise in temperature.', 'Positive feedback would make you even hotter.', 'Afferent is a pathway, not a type of feedback.', 'This is a classic feedback loop.'], top: 'life-temp' },
      { q: 'A household thermostat works most like…', c: ['negative feedback', 'positive feedback', 'blood clotting', 'childbirth'],
        w: ['Yes. When the room drifts from the setting, the thermostat turns the heat on or off to bring it back.', 'Positive feedback would keep pushing the temperature farther away.', 'Blood clotting is positive feedback.', 'Childbirth is positive feedback.'] },
      { q: 'Which is an example of positive feedback?', c: ['blood clotting', 'shivering when cold', 'sweating when hot', 'a thermostat'],
        w: ['Yes. Platelets that stick call more platelets, so the clot grows quickly.', 'Shivering warms you back up, so it is negative feedback.', 'Sweating cools you back down, so it is negative feedback.', 'A thermostat is the model for negative feedback.'], top: 'life-clot' },
      { q: 'Why are there so few positive feedback loops in a healthy body?', c: ['they make unstable conditions, so they are short and have special jobs', 'they are too slow to help', 'they only work in the brain', 'they keep everything exactly the same'],
        w: ['Yes. Pushing values away from normal is risky, so these loops are rare and brief.', 'Speed is not the reason; the problem is that they make things unstable.', 'They happen in the blood, uterus, and breasts, not only the brain.', 'Keeping things the same is what negative feedback does.'] },
      { q: 'Information traveling from the receptor TO the control center travels on the…', c: ['afferent pathway', 'efferent pathway', 'effector', 'set point'],
        w: ['Yes. Afferent arrives at the control center.', 'The efferent pathway goes from the control center to the effector.', 'The effector is the part that responds.', 'The set point is the normal value.'] },
      { q: 'The order from the control center to the effector travels on the…', c: ['efferent pathway', 'afferent pathway', 'receptor', 'stimulus'],
        w: ['Yes. Efferent exits to the effector.', 'Afferent carries information from the receptor to the control center.', 'The receptor detects changes.', 'The stimulus is the change itself.'] },
      { q: 'In body temperature control, which part acts as the control center?', c: ['the brain (hypothalamus)', 'sweat glands', 'skin temperature receptors', 'skeletal muscles'],
        w: ['Yes. The brain compares body temperature to the set point and decides what to do.', 'Sweat glands are effectors.', 'Skin receptors detect the change.', 'Muscles are effectors (they shiver).'], top: 'life-temp' },
      { q: 'Homeostasis can be controlled in two ways. What are they?', c: ['neural and hormonal', 'skeletal and muscular', 'parietal and visceral', 'proximal and distal'],
        w: ['Yes. Nerves (fast) and hormones (slower) both help control homeostasis.', 'These are organ systems for support and movement.', 'These are membrane layers.', 'These are direction words.'] }
    ],
    vocab: [
      ['homeostasis', 'keeping a stable internal environment'],
      ['receptor', 'detects a change (stimulus) and sends information to the control center'],
      ['control center', 'compares information to the set point and decides the response'],
      ['effector', 'carries out the response'],
      ['set point', 'the normal value or range the body tries to keep'],
      ['stimulus', 'a change that a receptor detects'],
      ['afferent pathway', 'carries information from the receptor to the control center'],
      ['efferent pathway', 'carries the order from the control center to the effector'],
      ['negative feedback', 'reverses a change back toward the set point'],
      ['positive feedback', 'amplifies a change, pushing it farther from normal']
    ],
    life: [
      ['temp', 'img/c/feedback-temp.jpg', 1000, 625, '<b>Negative feedback</b> keeps body temperature near the set point. The brain (control center) gets the message. Too hot → <b>sweat glands</b> make sweat. Too cold → <b>muscles shiver</b>.'],
      ['clot', 'img/c/feedback-clot.jpg', 738, 1000, '<b>Positive feedback</b>: platelets (purple) stick together and call more platelets, and a net of fibers traps red blood cells. The clot grows faster and faster until the leak is sealed.']
    ]
  }
  ],

  mixups: [
    { id: 'proxdist', sec: 'orient', title: 'Proximal vs distal',
      a: ['proximal', 'closer to where a limb attaches to the trunk'],
      b: ['distal', 'farther from where a limb attaches to the trunk'],
      trick: '<b>P</b>roximal = <b>P</b>roximity (close by). <b>D</b>istal = <b>D</b>istance (far away). Only use them on arms and legs.',
      q: [
        { q: 'The wrist is ______ to the elbow.', c: ['distal', 'proximal'], w: ['Yes. The wrist is farther from the shoulder.', 'Proximal means closer to the trunk. The elbow is proximal to the wrist.'] },
        { q: 'The knee is ______ to the hip.', c: ['distal', 'proximal'], w: ['Yes. The knee is farther from where the leg attaches.', 'The hip is where the leg attaches, so the hip is proximal to the knee.'] },
        { q: 'The shoulder is ______ to the elbow.', c: ['proximal', 'distal'], w: ['Yes. The shoulder is closer to the trunk.', 'Distal means farther. The elbow is distal to the shoulder.'] },
        { q: 'The fingers are ______ to the wrist.', c: ['distal', 'proximal'], w: ['Yes. The fingers are the farthest part of the arm.', 'The wrist is closer to the trunk, so the wrist is proximal to the fingers.'] },
        { q: 'The thigh is ______ to the ankle.', c: ['proximal', 'distal'], w: ['Yes. The thigh is closer to the hip.', 'The ankle is the farther one, so the ankle is distal.'] }
      ] },
    { id: 'medlat', sec: 'orient', title: 'Medial vs lateral',
      a: ['medial', 'toward the midline of the body'],
      b: ['lateral', 'away from the midline, toward the side'],
      trick: '<b>Medial</b> sounds like <b>middle</b>. <b>Lateral</b> = toward the side (a <i>lateral</i> pass in football goes sideways).',
      q: [
        { q: 'The nose is ______ to the ears.', c: ['medial', 'lateral'], w: ['Yes. The nose is on the midline.', 'The ears are lateral (out to the sides); the nose is medial.'] },
        { q: 'The lungs are ______ to the heart.', c: ['lateral', 'medial'], w: ['Yes. The lungs are out to the sides.', 'The heart is the medial one, closer to the midline.'] },
        { q: 'The heart is ______ to the lungs.', c: ['medial', 'lateral'], w: ['Yes. The heart is between the lungs, near the midline.', 'The lungs are lateral to the heart.'] },
        { q: 'In anatomical position, the thumb is ______ to the little finger.', c: ['lateral', 'medial'], w: ['Yes. Palms forward puts the thumb on the outside.', 'The little finger is the medial one in anatomical position.'] },
        { q: 'The eyes are ______ to the ears.', c: ['medial', 'lateral'], w: ['Yes. The eyes are closer to the midline than the ears.', 'The ears are farther out, so the ears are lateral.'] }
      ] },
    { id: 'sagfront', sec: 'orient', title: 'Sagittal vs frontal plane',
      a: ['sagittal plane', 'splits the body into right and left'],
      b: ['frontal (coronal) plane', 'splits the body into front and back'],
      trick: 'An arrow shot at you (<i>sagitta</i> = arrow) flies straight through front to back, cutting you into <b>left and right</b>: sagittal. A <b>frontal</b> cut peels off your <b>front</b>, like a mask.',
      q: [
        { q: 'A plane that divides the body into right and left portions is a ______ plane.', c: ['sagittal', 'frontal'], w: ['Yes. Sagittal = right and left.', 'Frontal divides front from back.'], pic: 'planes', hl: 'sag' },
        { q: 'A plane that divides the body into anterior and posterior portions is a ______ plane.', c: ['frontal', 'sagittal'], w: ['Yes. Frontal (coronal) = front and back.', 'Sagittal divides right from left.'], pic: 'planes', hl: 'front' },
        { q: 'Which plane is commonly used to view the body from the front?', c: ['frontal', 'sagittal'], w: ['Yes. A frontal cut lets you look at the body from the front.', 'A sagittal cut gives a side view.'] },
        { q: 'Which plane is commonly used to view the brain from the side?', c: ['sagittal', 'frontal'], w: ['Yes. A sagittal cut gives a side view.', 'A frontal cut gives a front view.'] },
        { q: 'A cut that separates the face from the back of the head is a ______ cut.', c: ['frontal', 'sagittal'], w: ['Yes. Front from back = frontal.', 'A sagittal cut would separate the right side of the head from the left.'] }
      ] },
    { id: 'parvis', sec: 'cavity', title: 'Parietal vs visceral',
      a: ['parietal', 'the membrane layer that lines the cavity wall'],
      b: ['visceral', 'the membrane layer that covers the organ'],
      trick: '<b>P</b>arietal = <b>P</b>artition (wall). <b>V</b>isceral = on the <b>V</b>iscera (organs). Fist in a balloon: the part on the fist is visceral.',
      q: [
        { q: 'Which membrane directly covers the lungs?', c: ['visceral pleura', 'parietal pleura'], w: ['Yes. Visceral = on the organ.', 'Parietal pleura lines the chest wall.'], top: 'life-serous' },
        { q: 'Which membrane lines the cavity wall around the lungs?', c: ['parietal pleura', 'visceral pleura'], w: ['Yes. Parietal = wall.', 'Visceral pleura is on the lung itself.'] },
        { q: 'Which membrane directly covers the heart?', c: ['visceral pericardium', 'parietal pericardium'], w: ['Yes. It sits right on the heart.', 'Parietal pericardium lines the sac around the heart.'] },
        { q: 'Which membrane lines the pericardial cavity (the sac around the heart)?', c: ['parietal pericardium', 'visceral pericardium'], w: ['Yes. It lines the outer sac.', 'Visceral pericardium is on the heart itself.'] },
        { q: 'Which membrane lines the walls of the abdominopelvic cavity?', c: ['parietal peritoneum', 'visceral peritoneum'], w: ['Yes. Parietal = wall.', 'Visceral peritoneum covers the organs.'] }
      ] },
    { id: 'negpos', sec: 'homeo', title: 'Negative vs positive feedback',
      a: ['negative feedback', 'reverses a change; brings things back to normal'],
      b: ['positive feedback', 'amplifies a change; pushes it farther from normal'],
      trick: '<b>Negative</b> = <b>No</b>, go back! <b>Positive</b> = <b>Plus</b>, more more more! Positive examples are the <b>3 Bs</b>: <b>B</b>lood clotting, <b>B</b>irth, <b>B</b>reast milk.',
      q: [
        { q: 'You shiver when you are cold, and you warm back up.', c: ['negative feedback', 'positive feedback'], w: ['Yes. Shivering reverses the drop in temperature.', 'Positive feedback would make you colder and colder.'], top: 'life-temp' },
        { q: 'Platelets stick to a cut and call more platelets until the clot seals it.', c: ['positive feedback', 'negative feedback'], w: ['Yes. Each step makes the change bigger.', 'Negative feedback would slow the clotting down.'], top: 'life-clot' },
        { q: 'During labor, contractions get stronger and stronger.', c: ['positive feedback', 'negative feedback'], w: ['Yes. Oxytocin amplifies the contractions.', 'Negative feedback would make contractions weaker.'] },
        { q: 'A thermostat turns the heat off when the room gets warm enough.', c: ['negative feedback', 'positive feedback'], w: ['Yes. It reverses the change to stay at the setting.', 'Positive feedback would keep the heat running hotter and hotter.'] },
        { q: 'Which kind keeps most of the body steady day to day?', c: ['negative feedback', 'positive feedback'], w: ['Yes. Most homeostasis is negative feedback.', 'Positive feedback loops are few and short.'] }
      ] }
  ],

  write: [
    { id: 'u1w1', sec: 'homeo', q: 'Explain how your body brings its temperature back to normal when you get too hot. Name the type of feedback and the three parts of the control system.',
      pts: [
        { t: 'Names negative feedback', k: ['negative'] },
        { t: 'Receptor detects the change', k: ['receptor'] },
        { t: 'Control center (brain) compares to the set point', k: ['control center|brain|hypothalamus'] },
        { t: 'Effector (sweat glands) makes sweat to cool down', k: ['sweat'] }
      ],
      model: 'This is negative feedback. Receptors detect that body temperature is above the set point and send the message to the control center in the brain. The brain sends orders to the effectors, the sweat glands, which make sweat to cool the body. When the temperature is back to normal, the sweating slows down.' },
    { id: 'u1w2', sec: 'homeo', q: 'What is positive feedback? Give one example from class and explain why there are only a few positive feedback loops.',
      pts: [
        { t: 'It amplifies or increases the change', k: ['amplif|increas|stronger|bigger|more|farther'] },
        { t: 'Gives an example (clotting, birth, milk)', k: ['clot|birth|labor|contraction|milk'] },
        { t: 'Explains that it is unstable or short', k: ['unstable|short|not last|brief|dangerous|risky'] }
      ],
      model: 'Positive feedback makes a change bigger instead of reversing it. In childbirth, oxytocin makes contractions stronger and stronger until the baby is born. There are only a few positive feedback loops because they push the body away from normal, which is unstable, so they have special jobs and do not last long.' },
    { id: 'u1w3', sec: 'apintro', q: 'What is the difference between anatomy and physiology? Use one example to show how structure fits function.',
      pts: [
        { t: 'Anatomy is structure', k: ['anatomy', 'structure|shape|form'] },
        { t: 'Physiology is function', k: ['physiology', 'function|work'] },
        { t: 'Gives a structure-fits-function example', k: ['hand|grasp|heart|pump|teeth|tooth|molar|incisor|canine'] }
      ],
      model: 'Anatomy is the study of the structure of body parts, and physiology is the study of how they work. Structure fits function: molars are wide and flat, so they are good at crushing and grinding food.' },
    { id: 'u1w4', sec: 'cavity', q: 'Describe the pleura. Which layer is parietal, which is visceral, and what does the fluid between them do?',
      pts: [
        { t: 'Parietal pleura lines the chest (cavity) wall', k: ['parietal', 'wall|lines'] },
        { t: 'Visceral pleura covers the lungs', k: ['visceral', 'lung'] },
        { t: 'Fluid reduces friction', k: ['friction|smooth|slide|glide'] }
      ],
      model: 'The pleura is the serous membrane around the lungs. The parietal pleura lines the wall of the chest cavity, and the visceral pleura covers the lungs. The serous fluid between them reduces friction so the lungs can move smoothly when you breathe.' },
    { id: 'u1w5', sec: 'orient', q: 'Describe anatomical position and explain why health care workers use it with direction words.',
      pts: [
        { t: 'Standing straight, face forward', k: ['stand|erect|upright'] },
        { t: 'Palms forward', k: ['palm'] },
        { t: 'Prevents confusion or mistakes', k: ['confus|misunderstand|mistake|misdiagnos|clear|same'] }
      ],
      model: 'In anatomical position a person stands up straight with the face, palms, and feet facing forward. Health care workers describe locations as if the body were in this position, so everyone means the same thing and there are no misunderstandings or misdiagnoses.' }
  ]
});

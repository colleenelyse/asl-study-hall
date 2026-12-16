/* asl.cool/anatomy — Unit 2: Integumentary System. Written 2026-12-12 from the class slides (class-notes/u2.txt, u2path.txt, u2rev.txt). */
AN.addUnit({
  id: 'u2',
  num: '2',
  name: 'Integumentary System',
  color: '#e9a06b', emoji: '🖐️',
  tile: 'img/c/tile-skin.jpg',
  blurb: 'Your skin, hair, nails, and glands: the layers, what they do, and what can go wrong.',
  sections: [
    {
      id: 'skinfunc',
      name: 'Skin layers and functions',
      emoji: '🛡️', color: '#f4a261',
      blurb: 'The three layers, and the many jobs your skin does to keep you alive.',
      notes: [
        { h: 'The layers', b: [
          '<b>Epidermis</b>: thin, superficial (top) region. Job: <b>protection</b>.',
          '<b>Basement membrane</b>: thin layer between the epidermis and dermis. Job: <b>anchor</b>.',
          '<b>Dermis</b>: thick, deep region. Job: <b>nourishment</b> (it has the blood vessels).',
          '<b>Subcutaneous layer</b> (also called the <b>hypodermis</b> or <b>"Sub-Q"</b>): fatty region. Job: <b>insulation</b>.',
          'The subcutaneous layer is <b>NOT skin</b>. It sits under the skin, anchors the skin to the organs below, and helps keep body temperature steady.',
          'The "true" skin = <b>epidermis + dermis</b>.'
        ] },
        { h: 'Protection (keeping homeostasis)', b: [
          'The skin protects deeper tissues from damage:',
          '<b>Mechanical</b> (bumps, pressure): <b>keratin</b> toughens cells; pressure receptors warn the nervous system.',
          '<b>Chemical</b>: keratin makes cells nearly impermeable (things can\'t soak in); pain receptors warn you.',
          '<b>Bacterial</b>: an unbroken surface keeps germs out, plus the <b>acid mantle</b> and <b>macrophages</b> (germ-eating cells). Example of a skin infection: <b>impetigo</b>, from <i>Staphylococcus aureus</i>.',
          '<b>Thermal</b> (heat and cold): heat, cold, and pain receptors.',
          '<b>Ultraviolet (UV) radiation</b>: <b>melanin</b> shields the DNA in skin cells so it doesn\'t mutate. (A trucker had much more sun damage on the left side of his face after 28 years of driving.)',
          '<b>Desiccation</b> (extreme drying out): keratin and glycoproteins waterproof the skin. The review calls this the skin\'s <b>most vital function</b>.'
        ] },
        { h: 'More jobs of the skin', b: [
          '<b>Excretion</b>: gets rid of wastes like urea and uric acid in sweat.',
          '<b>Heat regulation</b>: the nervous system controls the skin\'s capillaries and sweat glands.',
          'To <b>lose heat</b>: blood floods the skin\'s capillaries, so you look <b>flushed red</b>.',
          'To <b>keep heat</b>: blood is shunted away from the skin\'s capillaries, so you look <b>pale or blue</b>.',
          '<b>Vitamin D</b>: UV in sunlight turns cholesterol in skin cell membranes into vitamin D. You need vitamin D to absorb <b>calcium</b>. Without it you can get <b>rickets</b>.',
          '<b>Blood reserve</b>: about <b>10%</b> of the body\'s blood vessels are in the dermis.',
          '<b>Immune response</b>: skin cells work with immune cells.'
        ] },
        { h: 'Sensory receptors', b: [
          'Purpose: they <b>connect the outside world to your inside world</b>.',
          '<b>Meissner\'s corpuscles</b>: <b>light touch</b>. Found in the dermal papillae (<b>papillary layer</b>).',
          '<b>Pacinian corpuscles</b>: <b>deep pressure</b>. Found deeper, in the <b>reticular layer</b>.',
          '<b>Nociceptors</b>: <b>pain</b> (from strong pressure, chemicals, or extreme intensity). In the papillary and reticular layers.',
          '<b>Thermoreceptors</b>: a type of nociceptor that senses <b>heat or cold</b>; reticular layer.',
          'Memory trick: <b>P</b>acinian = <b>P</b>ressure (and deeP).'
        ] },
        { h: 'Aging skin', b: [
          'Wrinkling and sagging.',
          'Age spots (liver spots).',
          'Poorer control of body temperature: fewer sweat glands and shrinking capillary beds.',
          'Less vitamin D is made.'
        ] }
      ],
      pics: { 
        skinblock: {
          img: 'img/c/skin-block.jpg', w: 1400, h: 1050, name: 'Skin block (cross-section)',
          spots: [
            ['dermis', 'M152,250 L1245,180 L1245,720 L1160,790 L1150,850 L152,790 Z'],
            ['hypo', 'M152,790 L250,800 L330,825 L400,866 L500,858 L600,846 L700,838 L800,838 L900,846 L1000,866 L1100,862 L1150,850 L1160,790 L1245,720 L1248,950 L1200,990 L1150,1015 L1000,1025 L700,1024 L400,1024 L200,1022 L155,1010 Z'],
            ['epi', 'M152,162 L260,105 L330,80 L700,75 L1245,72 L1248,120 L1245,240 L1225,262 L1200,248 L1180,275 L1155,312 L1130,290 L1100,251 L1075,270 L1055,300 L1030,310 L1005,260 L990,222 L960,240 L935,290 L910,314 L880,268 L860,247 L840,258 L815,290 L790,305 L750,319 L710,295 L690,275 L660,260 L600,260 L575,268 L562,275 L540,267 L521,280 L495,305 L478,309 L461,305 L442,265 L410,241 L380,250 L352,290 L319,327 L262,327 L247,290 L223,271 L199,280 L170,305 L152,309 Z'],
            ['vessels', 'M152,862 L250,872 L300,880 L400,868 L500,875 L600,890 L700,890 L800,868 L900,856 L1000,876 L1110,862 L1115,880 L1000,898 L900,882 L860,895 L860,925 L800,930 L700,935 L600,940 L500,925 L400,928 L300,935 L250,925 L152,940 Z'],
            ['shaft', 'M620,185 L652,185 L675,140 L702,100 L736,50 L772,2 L750,2 L699,50 L665,100 L640,140 Z M540,108 L562,108 L578,60 L600,8 L590,8 L560,55 Z M322,120 L345,120 L360,80 L388,12 L378,12 L345,65 Z M845,104 L866,104 L878,60 L905,10 L895,10 L862,55 Z M1025,108 L1046,108 L1058,60 L1085,12 L1075,12 L1042,58 Z'],
            ['follicle', 'M600,185 L650,190 L635,250 L624,300 L620,400 L628,460 L630,560 L636,700 L620,760 L590,785 L540,795 L490,785 L455,750 L444,700 L452,620 L480,540 L510,470 L545,420 L560,350 L580,270 Z'],
            ['seb', 'M420,450 L450,415 L490,405 L540,400 L548,420 L525,450 L525,500 L505,530 L470,537 L430,525 L412,495 L412,465 Z'],
            ['arrector', 'M635,470 L660,450 L705,420 L760,370 L815,310 L850,262 L870,268 L860,320 L835,375 L800,415 L740,450 L690,475 L645,485 Z'],
            ['apocrine', 'M600,470 L630,450 L690,445 L715,465 L725,520 L735,570 L800,565 L840,580 L870,640 L875,720 L860,780 L800,805 L720,800 L680,780 L655,720 L660,640 L690,590 L685,540 L680,495 L640,492 L612,500 Z'],
            ['eccrine', 'M288,165 L322,165 L318,250 L314,320 L314,420 L316,520 L330,548 L365,560 L372,620 L365,680 L340,698 L280,698 L225,685 L214,630 L235,575 L288,548 L292,520 L288,420 L289,320 L293,250 Z'],
            ['meissner', 'M985,232 L1005,240 L1015,270 L1008,300 L990,318 L965,312 L955,285 L958,255 Z'],
            ['pacinian', 'M1040,595 L1110,610 L1144,660 L1140,740 L1100,800 L1030,825 L960,810 L925,760 L920,690 L950,625 Z'],
            ['noci', 'M248,342 L278,342 L272,400 L258,442 L242,462 L220,456 L236,410 L248,372 Z']
          ],
          parts: {
            dermis: ['dermis', 'thick, deep layer of skin; blood vessels, glands, and receptors'],
            hypo: ['subcutaneous layer (hypodermis)', 'fatty layer under the skin (adipose); insulates and anchors skin; not part of the skin'],
            epi: ['epidermis', 'thin, superficial layer; protection; no blood vessels'],
            vessels: ['blood vessels', 'bring nourishment to the dermis; help control body heat'],
            shaft: ['hair shaft', 'the part of the hair above the skin; dead, keratinized cells'],
            follicle: ['hair follicle', 'tube that holds the hair root; dermal and epidermal sheaths'],
            seb: ['sebaceous gland', 'oil gland; makes sebum and empties into the hair follicle'],
            arrector: ['arrector pili', 'tiny muscle that pulls the hair up (goosebumps)'],
            apocrine: ['apocrine sweat gland', 'sweat gland whose duct empties into a hair follicle; armpit and groin'],
            eccrine: ['eccrine sweat gland', 'most common sweat gland; duct opens at a pore; cools the body'],
            meissner: ["Meissner's corpuscle", 'light touch receptor in a dermal papilla (papillary layer)'],
            pacinian: ['Pacinian corpuscle', 'deep pressure receptor in the reticular layer'],
            noci: ['nociceptor', 'free nerve ending that senses pain']
          }
        } },
      q: [
        { q: 'Which layer is the thin, superficial region of the skin whose main job is protection?', c: ['epidermis', 'dermis', 'subcutaneous layer', 'basement membrane'],
          w: ['Right. The epidermis is the thin top layer, and its job is protection.', 'The dermis is the thick, deep layer. Its job is nourishment.', 'The subcutaneous layer is the fatty layer under the skin. Its job is insulation.', 'The basement membrane is a thin anchoring layer between the epidermis and dermis, not a main region.'] },
        { q: 'Which layer is the thick, deep region of the skin whose job is nourishment?', c: ['dermis', 'epidermis', 'subcutaneous layer', 'stratum corneum'],
          w: ['Right. The dermis is thick and deep, and its blood vessels nourish the skin.', 'The epidermis is the thin top layer. It has no blood vessels, so it can\'t nourish anything.', 'The subcutaneous layer is fat under the skin. Its job is insulation.', 'The stratum corneum is the top layer of the epidermis: dead cells that flake off.'] },
        { q: 'What does the basement membrane do?', c: ['anchors the epidermis to the dermis', 'insulates the body with fat', 'makes melanin', 'senses deep pressure'],
          w: ['Right. The basement membrane is the anchor between the epidermis and dermis.', 'Insulating with fat is the job of the subcutaneous layer (hypodermis).', 'Melanin is made by melanocytes in the stratum basale.', 'Deep pressure is sensed by Pacinian corpuscles in the dermis.'] },
        { q: 'Why is the subcutaneous layer (hypodermis) NOT counted as part of the skin?', c: ['it is a separate layer beneath the skin that anchors skin to the organs below', 'it is part of the epidermis', 'it has no cells', 'it is made only of dead keratin'],
          w: ['Right. The "true" skin is the epidermis and dermis. The subcutaneous layer is a distinct layer under the skin.', 'It is not part of the epidermis. It is the deepest of the three, under the dermis.', 'It is full of cells: mostly fat (adipose) cells.', 'Dead keratin-filled cells make up the stratum corneum at the very top.'] },
        { q: 'What makes up the "true" skin?', c: ['epidermis and dermis', 'dermis and hypodermis', 'epidermis and hypodermis', 'epidermis only'],
          w: ['Right. The true skin is the epidermis plus the dermis.', 'The hypodermis (subcutaneous layer) is not skin, so this pair is wrong.', 'The hypodermis is not skin, and this leaves out the dermis.', 'The dermis is skin too. True skin = epidermis + dermis.'] },
        { q: 'The class review calls this the skin\'s most vital function. What is it?', c: ['protecting us from drying out (desiccation)', 'making vitamin D', 'storing a blood reserve', 'sensing light touch'],
          w: ['Right. Keratin and glycoproteins waterproof the skin so we don\'t dry out.', 'Making vitamin D is a real job of the skin, but it is not the one the review calls most vital.', 'The dermis does hold about 10% of the blood vessels, but this is not the most vital function.', 'Light touch is sensed by Meissner\'s corpuscles. Useful, but not the most vital function.'] },
        { q: 'Which protein toughens skin cells and helps waterproof them?', c: ['keratin', 'melanin', 'hemoglobin', 'carotene'],
          w: ['Right. Keratin is the tough, waterproofing protein.', 'Melanin is a pigment that absorbs UV light.', 'Hemoglobin is the red protein in blood cells that carries oxygen.', 'Carotene is an orange-yellow pigment from some vegetables.'] },
        { q: 'How does the skin protect you from ultraviolet (UV) radiation?', c: ['melanin shields skin cells\' DNA from UV', 'keratin reflects all sunlight', 'sweat blocks UV rays', 'the acid mantle absorbs UV'],
          w: ['Right. Melanin absorbs UV so the DNA in skin cells doesn\'t mutate.', 'Keratin toughens and waterproofs cells. Melanin is the UV shield.', 'Sweat cools the body. It does not block UV.', 'The acid mantle helps stop bacteria, not UV.'] },
        { q: 'Which of these helps the skin protect you from bacteria?', c: ['the acid mantle', 'melanin', 'Pacinian corpuscles', 'the stratum lucidum'],
          w: ['Right. An unbroken surface, the acid mantle, and macrophages all help keep germs out.', 'Melanin protects against UV, not bacteria.', 'Pacinian corpuscles sense deep pressure.', 'The stratum lucidum is a clear layer in thick skin. It is not the bacteria defense the notes list.'] },
        { q: 'You are running on a hot day and your face turns red. What is your skin doing?', c: ['flooding the skin\'s capillaries with blood to lose heat', 'shunting blood away from the skin to keep heat', 'making extra melanin', 'showing cyanosis'],
          w: ['Right. To lose heat, blood floods the cutaneous capillaries, so you look flushed red.', 'Shunting blood away keeps heat in, and makes you look pale or blue, not red.', 'Melanin is a pigment for UV protection. It doesn\'t change in minutes when you run.', 'Cyanosis is a blue color from poorly oxygenated blood.'] },
        { q: 'You are outside in the cold and your skin looks pale and a little blue. Why?', c: ['blood is shunted away from the skin\'s capillaries to keep heat in', 'blood floods the skin\'s capillaries to lose heat', 'your melanocytes stopped working', 'too much bilirubin built up'],
          w: ['Right. To keep heat, the body sends blood away from the skin, so it looks pale or blue.', 'Flooding the capillaries is how you lose heat, and it makes you look red.', 'Melanocytes not working causes conditions like albinism or vitiligo, not cold-weather paleness.', 'Too much bilirubin causes jaundice, a yellow color.'] },
        { q: 'Sunlight on the skin helps make which vitamin?', c: ['vitamin D', 'vitamin C', 'vitamin A', 'vitamin K'],
          w: ['Right. UV light changes cholesterol in skin cell membranes into vitamin D.', 'Vitamin C comes from food like fruit. The skin does not make it from sunlight.', 'The notes do not say the skin makes vitamin A. Sunlight makes vitamin D.', 'The notes do not say the skin makes vitamin K. Sunlight makes vitamin D.'] },
        { q: 'Why does the body need vitamin D?', c: ['to absorb calcium', 'to make keratin', 'to make sweat', 'to color the skin'],
          w: ['Right. Vitamin D is needed to absorb calcium. Without it, a person can get rickets.', 'Keratin is a protein made by keratinocytes. That is not vitamin D\'s job.', 'Sweat glands make sweat. Vitamin D is for calcium.', 'Skin color comes from pigments like melanin, not vitamin D.'] },
        { q: 'A child who gets almost no vitamin D could develop which condition?', c: ['rickets', 'jaundice', 'vitiligo', 'impetigo'],
          w: ['Right. Without vitamin D the body can\'t absorb calcium well, which can cause rickets.', 'Jaundice is a yellow color from too much bilirubin.', 'Vitiligo is patchy loss of color when melanocytes don\'t work properly.', 'Impetigo is a bacterial skin infection.'] },
        { q: 'About what percent of the body\'s blood vessels are in the dermis (the skin\'s blood reserve)?', c: ['10%', '50%', '1%', '75%'],
          w: ['Right. About 10% of the blood vessels are found in the dermis.', '50% is far too high. The notes say about 10%.', '1% is too low. The notes say about 10%.', '75% is far too high. The notes say about 10%.'] },
        { q: 'What is the purpose of the sensory receptors in the skin?', c: ['to connect the outside world to the internal world', 'to make sweat and oil', 'to store fat', 'to make new skin cells'],
          w: ['Right. Receptors tell your nervous system about touch, pressure, pain, and temperature outside you.', 'Sweat and oil come from glands, not receptors.', 'Fat is stored in the subcutaneous layer.', 'New skin cells are made by mitosis in the stratum basale.'] },
        { q: 'Which receptor senses light touch?', c: ['Meissner\'s corpuscle', 'Pacinian corpuscle', 'nociceptor', 'thermoreceptor'],
          w: ['Right. Meissner\'s corpuscles sense light touch and sit in the dermal papillae.', 'Pacinian corpuscles sense deep pressure.', 'Nociceptors sense pain.', 'Thermoreceptors sense heat or cold.'] },
        { q: 'Which receptor senses deep pressure and sits deep in the reticular layer?', c: ['Pacinian corpuscle', 'Meissner\'s corpuscle', 'melanocyte', 'arrector pili'],
          w: ['Right. Pacinian = Pressure, and it sits deep in the reticular layer.', 'Meissner\'s corpuscles sense light touch, higher up in the papillary layer.', 'A melanocyte is a pigment cell, not a receptor.', 'The arrector pili is a tiny muscle that moves a hair.'] },
        { q: 'You step on a sharp tack. Which receptors send the pain message?', c: ['nociceptors', 'Meissner\'s corpuscles', 'Pacinian corpuscles', 'melanocytes'],
          w: ['Right. Nociceptors sense pain from mechanical, chemical, or extreme-intensity stimuli.', 'Meissner\'s corpuscles sense light touch, not pain.', 'Pacinian corpuscles sense deep pressure, not pain.', 'Melanocytes make pigment. They are not receptors.'] },
        { q: 'Thermoreceptors are a type of nociceptor. What do they sense?', c: ['heat or cold', 'light touch', 'deep pressure', 'UV light'],
          w: ['Right. Thermoreceptors sense heat or cold.', 'Light touch is sensed by Meissner\'s corpuscles.', 'Deep pressure is sensed by Pacinian corpuscles.', 'No receptor in the notes senses UV. Melanin absorbs it.'] },
        { q: 'Which is a change seen in aging skin?', c: ['fewer sweat glands', 'more vitamin D is made', 'capillary beds grow larger', 'better control of body temperature'],
          w: ['Right. Aging skin loses sweat glands, so it controls temperature less well.', 'Aging skin makes less vitamin D, not more.', 'Capillary beds shrink with age.', 'Aging skin controls body temperature worse, not better.'] },
        { q: 'What is the glowing layer?', c: ['epidermis', 'dermis', 'subcutaneous layer (hypodermis)', 'basement membrane'], pic: 'skinblock', hl: 'epi',
          w: ['Right. The glowing top layer is the epidermis.', 'The dermis is the thick pink layer under the epidermis.', 'The subcutaneous layer is the yellow fat at the bottom.', 'The basement membrane is a thin line between epidermis and dermis, not a whole layer.'] },
        { q: 'What is the glowing yellow fatty layer, which insulates the body?', c: ['subcutaneous layer (hypodermis)', 'dermis', 'epidermis', 'sebaceous gland'], pic: 'skinblock', hl: 'hypo',
          w: ['Right. The subcutaneous layer (hypodermis, "Sub-Q") is mostly fat.', 'The dermis is the thick pink layer above the fat.', 'The epidermis is the thin top layer.', 'A sebaceous gland is a small oil gland next to a hair, not a whole layer.'] },
        { q: 'What is the glowing receptor?', c: ['Pacinian corpuscle', 'Meissner\'s corpuscle', 'nociceptor', 'eccrine sweat gland'], pic: 'skinblock', hl: 'pacinian',
          w: ['Right. The big onion-layered receptor deep in the dermis is a Pacinian corpuscle (deep pressure).', 'A Meissner\'s corpuscle is small and sits up in a dermal papilla.', 'A nociceptor is a bare nerve ending, not a layered capsule.', 'An eccrine sweat gland is a coiled tube, not a layered capsule.'] },
        { q: 'What is the glowing receptor up in the dermal papilla?', c: ['Meissner\'s corpuscle', 'Pacinian corpuscle', 'melanocyte', 'hair bulb'], pic: 'skinblock', hl: 'meissner',
          w: ['Right. The small oval receptor in a dermal papilla is a Meissner\'s corpuscle (light touch).', 'A Pacinian corpuscle is much bigger and deeper, in the reticular layer.', 'A melanocyte is a pigment cell in the stratum basale.', 'The hair bulb is at the base of a hair follicle.'] }
      ],
      vocab: [
        ['epidermis', 'thin, superficial layer of skin; protection'],
        ['basement membrane', 'thin layer that anchors the epidermis to the dermis'],
        ['dermis', 'thick, deep layer of skin; nourishment'],
        ['subcutaneous layer', 'fatty layer under the skin (hypodermis, Sub-Q); insulation; not skin'],
        ['true skin', 'the epidermis and dermis'],
        ['keratin', 'tough protein that toughens and waterproofs skin cells'],
        ['acid mantle', 'slightly acidic skin surface that helps stop bacteria'],
        ['desiccation', 'extreme drying out'],
        ['melanin', 'pigment that absorbs UV and protects skin cell DNA'],
        ['vitamin D', 'made in skin with sunlight; needed to absorb calcium'],
        ['rickets', 'condition from not enough vitamin D'],
        ["Meissner's corpuscle", 'light touch receptor in the papillary layer'],
        ['Pacinian corpuscle', 'deep pressure receptor in the reticular layer'],
        ['nociceptor', 'pain receptor'],
        ['thermoreceptor', 'receptor for heat or cold; a type of nociceptor'],
        ['impetigo', 'contagious bacterial skin infection (Staphylococcus aureus)']
      ],
      life: []
    },
    {
      id: 'strata',
      name: 'Epidermis, dermis, and hypodermis',
      emoji: '🧱', color: '#e76f51',
      blurb: 'The five strata of the epidermis, the two layers of the dermis, and the fat below.',
      notes: [
        { h: 'The epidermis', b: [
          'Tissue type: <b>stratified squamous (keratinized) epithelial tissue</b>.',
          '<b>Avascular</b>: no blood vessels. It is fed by blood vessels in the dermis.',
          'New cells are made at the bottom. Older cells get pushed up, away from the dermis. As their food supply gets worse, they <b>die</b>.',
          'Dying cells are called <b>keratinocytes</b> because they start making keratin. This is called <b>keratinization</b>: the cells fill with tough, waterproof keratin.',
          'Skin doesn\'t wear away: making new cells is balanced with losing old ones.',
          '<b>Calluses</b>: cells divide faster because of regular rubbing or pressing. <b>Corns</b>: cone-shaped masses of keratinized cells on the toes.'
        ] },
        { h: 'The 5 strata (superficial to deep)', b: [
          '(1) <b>Stratum corneum</b>: keratinized, shingle-like <b>dead</b> cells that flake off. About <b>¾</b> of the epidermis\'s thickness. Replaced every 25-45 days.',
          '(2) <b>Stratum lucidum</b>: clear (<b>translucent</b>) layer of dead cells. Only in <b>thick skin</b>: <b>palms and soles</b>. Makes water-repelling glycoproteins.',
          '(3) <b>Stratum granulosum</b>: 3-5 layers of <b>dying</b>, flattened cells filling with <b>granules</b> of keratin.',
          '(4) <b>Stratum spinosum</b>: many layers of <b>living</b>, rounded cells with large nuclei. When dried out (desiccated) they look <b>spiny</b>.',
          '(5) <b>Stratum basale</b> (also called <b>stratum germinativum</b>): <b>living</b> cube-shaped cells doing <b>mitosis</b>. Sits on the basement membrane. Has the <b>melanocytes</b>.',
          'Most areas have only <b>4</b> strata. The lucidum may be missing where skin is thin.'
        ] },
        { h: 'Remember the order', b: [
          'Top to bottom: <b>C</b>orneum, <b>L</b>ucidum, <b>G</b>ranulosum, <b>S</b>pinosum, <b>B</b>asale.',
          '<b>C</b>razy <b>L</b>ittle <b>G</b>reen <b>S</b>pace <b>B</b>easts, or <b>C</b>hristmas <b>L</b>ights <b>G</b>low <b>S</b>uper <b>B</b>right.',
          'Clues in the names: <b>corn</b>eum = tough like a corn; <b>luc</b>idum = light shines through; <b>gran</b>ulosum = granules; <b>spin</b>osum = spiny; <b>bas</b>ale = base.',
          'Speed round: most mitotically active = <b>basale</b>. Palms and soles only = <b>lucidum</b>. Fully dead and keratin-filled = <b>corneum</b>. Dried-out, spiny cells = <b>spinosum</b>. Dying, filling with keratin granules = <b>granulosum</b>.'
        ] },
        { h: 'The dermis', b: [
          'Binds the epidermis to the subcutaneous tissue below.',
          '<b>Blister</b>: fluid (interstitial fluid) collects in a space between the dermis and epidermis.',
          'The boundary is wavy: <b>dermal papillae</b> are cone-shaped bumps of dermis that push up into the epidermis. They make your <b>fingerprints</b>.',
          'Most accessory organs (hair follicles, glands) start in the dermis.',
          'Review clue: the layer that is <b>vascular</b>, has sense receptors, has <b>2 layers</b>, and gets strength from collagen and elastin = the <b>dermis</b>.'
        ] },
        { h: 'Two layers of the dermis', b: [
          '(6) <b>Papillary layer</b> (20%, superficial to the reticular layer): areolar connective tissue, dermal papillae, <b>Meissner\'s corpuscles</b>, pain receptors, capillary loops.',
          '(7) <b>Reticular layer</b> (80%, deeper): dense white fibrous connective tissue with collagen, elastic, and reticular fibers. Gives skin <b>strength and resiliency</b>. Has the glands (sweat and oil), nerve receptors, and <b>Pacinian corpuscles</b>.'
        ] },
        { h: 'Subcutaneous layer (hypodermis)', b: [
          'Mostly <b>adipose</b> (fat) connective tissue, with some areolar and elastic tissue.',
          'Not part of the skin. It is deep to the dermis.',
          'Anchors skin to underlying organs, has blood vessels, is a <b>shock absorber</b> and an <b>insulator</b>.',
          'Its capillary beds help with <b>thermoregulation</b> (controlling body temperature).',
          '<b>Subcutaneous injections</b> go with a needle into the hypodermis. Other kinds: intradermal, intramuscular, transdermal.',
          '<b>Decubitus ulcer</b> (bed sore): tissue breakdown (<b>necrosis</b>) because blood flow to the skin is blocked. Happens over bony spots: hips, heels, elbows, shoulders.'
        ] }
      ],
      pics: { 
        epidermis: {
          img: 'img/c/epidermis.jpg', w: 1400, h: 875, name: 'The 5 layers of the epidermis (thick skin)',
          spots: [
            ['corneum', 'M72,95 L130,60 L400,40 L700,35 L900,26 L1000,40 L1338,50 L1338,258 L1000,275 L700,272 L400,258 L72,262 Z'],
            ['lucidum', 'M72,262 L400,258 L700,272 L1000,275 L1338,258 L1338,326 L1200,321 L1100,318 L1000,340 L900,362 L800,354 L760,351 L650,337 L500,321 L300,324 L72,348 Z'],
            ['granulosum', 'M72,348 L300,324 L500,321 L650,337 L760,351 L800,354 L900,362 L1000,340 L1100,318 L1200,321 L1338,326 L1338,392 L1200,395 L1100,395 L1000,408 L900,438 L800,433 L700,422 L600,416 L500,395 L300,384 L72,392 Z'],
            ['spinosum', 'M72,392 L300,384 L500,395 L600,416 L700,422 L800,433 L900,438 L1000,408 L1100,395 L1200,395 L1338,392 L1338,587 L1250,573 L1200,549 L1150,543 L1100,557 L1000,633 L900,680 L800,633 L750,617 L700,606 L600,644 L500,693 L398,666 L300,617 L196,600 L115,650 L72,682 Z'],
            ['basale', 'M72,682 L115,650 L196,600 L300,617 L398,666 L500,693 L600,644 L700,606 L750,617 L800,633 L900,680 L1000,633 L1100,557 L1150,543 L1200,549 L1250,573 L1338,587 L1338,665 L1250,651 L1200,627 L1150,621 L1100,635 L1000,711 L900,758 L800,711 L750,695 L700,684 L600,722 L500,771 L398,744 L300,695 L196,678 L115,728 L72,760 Z'],
            ['bm', 'M72,760 L115,728 L196,678 L300,695 L398,744 L500,771 L600,722 L700,684 L750,695 L800,711 L900,758 L1000,711 L1100,635 L1150,621 L1200,627 L1250,651 L1338,665 L1338,683 L1250,669 L1200,645 L1150,639 L1100,653 L1000,729 L900,776 L800,729 L750,713 L700,702 L600,740 L500,789 L398,762 L300,713 L196,696 L115,746 L72,778 Z'],
            ['dermis', 'M72,778 L115,746 L196,696 L300,713 L398,762 L500,789 L600,740 L700,702 L750,713 L800,729 L900,776 L1000,729 L1100,653 L1150,639 L1200,645 L1250,669 L1338,683 L1338,856 L72,856 Z'],
            ['melano', 'M458,735 L462,700 L420,600 L415,555 L450,560 L500,640 L540,540 L565,545 L600,580 L540,700 L540,745 L510,775 L470,768 Z']
          ],
          parts: {
            corneum: ['stratum corneum', 'top layer; flat, dead, keratin-filled cells that flake off'],
            lucidum: ['stratum lucidum', 'clear (translucent) layer of dead cells; only in thick skin (palms and soles)'],
            granulosum: ['stratum granulosum', 'dying, flattened cells filling with granules of keratin'],
            spinosum: ['stratum spinosum', 'many layers of living, rounded cells; look spiny when dried out'],
            basale: ['stratum basale (stratum germinativum)', 'deepest layer; living cells doing mitosis; has melanocytes'],
            bm: ['basement membrane', 'thin layer that anchors the epidermis to the dermis'],
            dermis: ['dermis', 'thick layer under the epidermis; feeds it with blood vessels'],
            melano: ['melanocyte', 'cell in the stratum basale that makes melanin (pigment)']
          }
        } },
      q: [
        { q: 'What kind of tissue is the epidermis?', c: ['stratified squamous (keratinized) epithelial tissue', 'dense white fibrous connective tissue', 'adipose connective tissue', 'areolar connective tissue'],
          w: ['Right. The epidermis is keratinized stratified squamous epithelium.', 'Dense white fibrous connective tissue makes up the reticular layer of the dermis.', 'Adipose (fat) tissue makes up most of the subcutaneous layer.', 'Areolar connective tissue is found in the papillary layer of the dermis.'] },
        { q: 'The epidermis is avascular. How do its cells get food?', c: ['from blood vessels in the dermis', 'from its own capillaries', 'from sweat', 'from the stratum corneum'],
          w: ['Right. Avascular means no blood vessels, so the epidermis is fed by dermal blood vessels below it.', 'The epidermis has no capillaries of its own. That is what avascular means.', 'Sweat carries wastes out. It does not feed cells.', 'The stratum corneum is dead cells at the top. It can\'t feed anything.'] },
        { q: 'What is keratinization?', c: ['cells filling with tough, waterproof keratin as they die', 'cells making melanin', 'cells dividing by mitosis', 'skin making vitamin D'],
          w: ['Right. Dying cells (keratinocytes) fill with keratin. That process is keratinization.', 'Making melanin is done by melanocytes. That is pigmentation.', 'Mitosis is cell division, mostly in the stratum basale.', 'Making vitamin D uses sunlight and cholesterol. That is not keratinization.'] },
        { q: 'List the strata of the epidermis from superficial (top) to deep. Which order is right?', c: ['corneum, lucidum, granulosum, spinosum, basale', 'basale, spinosum, granulosum, lucidum, corneum', 'corneum, granulosum, lucidum, spinosum, basale', 'lucidum, corneum, granulosum, basale, spinosum'],
          w: ['Right. Crazy Little Green Space Beasts: corneum, lucidum, granulosum, spinosum, basale.', 'This is the right list, but deep to superficial (backwards).', 'Lucidum and granulosum are swapped. Lucidum comes right under the corneum.', 'This mixes up the top two and the bottom two. Corneum is on top, basale on the bottom.'] },
        { q: 'Which stratum is the most mitotically active (makes new cells)?', c: ['stratum basale', 'stratum corneum', 'stratum lucidum', 'stratum granulosum'],
          w: ['Right. The stratum basale (germinativum) is living cells doing mitosis.', 'The stratum corneum is dead cells that flake off. Dead cells can\'t divide.', 'The stratum lucidum is dead, clear cells.', 'The stratum granulosum is dying cells filling with keratin.'] },
        { q: 'Which stratum is found only in thick skin, like the palms and soles?', c: ['stratum lucidum', 'stratum spinosum', 'stratum basale', 'stratum granulosum'],
          w: ['Right. The clear stratum lucidum is only in thick skin: palms and soles.', 'The stratum spinosum is in all skin.', 'The stratum basale is in all skin. It makes the new cells.', 'The stratum granulosum is in all skin.'] },
        { q: 'Which stratum is fully dead and keratin-filled, and flakes off?', c: ['stratum corneum', 'stratum spinosum', 'stratum basale', 'stratum lucidum'],
          w: ['Right. The stratum corneum is shingle-like dead cells that flake off.', 'The stratum spinosum is living cells.', 'The stratum basale is living cells doing mitosis.', 'The stratum lucidum is dead too, but it is the thin clear layer in thick skin, under the corneum. The corneum is the one that flakes off.'] },
        { q: 'Which stratum has cells that look spiny when they are dried out?', c: ['stratum spinosum', 'stratum granulosum', 'stratum corneum', 'stratum lucidum'],
          w: ['Right. Spinosum = spiny. Living, rounded cells look spiky when desiccated.', 'The stratum granulosum has flattened cells with granules, not spines.', 'The stratum corneum is flat dead cells like shingles.', 'The stratum lucidum is a clear, translucent band.'] },
        { q: 'Which layer is dying and filling with granules of keratin?', c: ['stratum granulosum', 'stratum basale', 'stratum spinosum', 'stratum corneum'],
          w: ['Right. Granulosum = granules. 3-5 layers of dying cells filling with keratin.', 'The stratum basale is living, dividing cells.', 'The stratum spinosum is living, rounded cells.', 'The stratum corneum cells are already fully dead.'] },
        { q: 'Where do the melanocytes live?', c: ['stratum basale', 'stratum corneum', 'stratum lucidum', 'reticular layer'],
          w: ['Right. Melanocytes are mostly in the stratum basale.', 'The stratum corneum is dead cells. Melanocytes are living cells at the bottom.', 'The stratum lucidum is dead, clear cells in thick skin.', 'The reticular layer is in the dermis. Melanocytes are in the epidermis.'] },
        { q: 'What is another name for the stratum basale?', c: ['stratum germinativum', 'stratum lucidum', 'papillary layer', 'hypodermis'],
          w: ['Right. Germinativum, because it "germinates" (makes) new cells.', 'The stratum lucidum is a different stratum: the clear layer in thick skin.', 'The papillary layer is the top layer of the dermis.', 'The hypodermis is the subcutaneous layer under the skin.'] },
        { q: 'A guitar player gets thick, hard skin on the fingertips. What is it, and why?', c: ['a callus: cells divide faster because of regular rubbing or pressing', 'a corn: a fungus on the fingers', 'a blister: fluid between dermis and epidermis', 'a wart: a viral infection'],
          w: ['Right. Calluses form when regular rubbing or pressing makes cells divide faster.', 'A corn is a cone-shaped mass of keratinized cells on the toes, not a fungus.', 'A blister is a fluid bubble. Calluses are thick, hard skin.', 'A wart is caused by a virus, not by rubbing.'] },
        { q: 'What causes a blister?', c: ['fluid collecting between the dermis and epidermis', 'fat collecting in the dermis', 'too much melanin', 'a blocked sweat duct'],
          w: ['Right. A blister is interstitial fluid in a pocket between the dermis and epidermis.', 'Fat is stored in the subcutaneous layer. A blister is fluid, not fat.', 'Melanin is pigment. It doesn\'t form bubbles.', 'The notes describe a blister as fluid between the dermis and epidermis, not a blocked duct.'] },
        { q: 'What makes your fingerprints?', c: ['dermal papillae pushing up into the epidermis', 'the stratum lucidum', 'the arrector pili muscles', 'sweat pores'],
          w: ['Right. Dermal papillae are cone-shaped bumps of dermis; their pattern makes fingerprints.', 'The stratum lucidum is a clear layer of dead cells. It doesn\'t make the ridges.', 'Arrector pili muscles move hairs.', 'Sweat pores open on the ridges, but the ridges come from dermal papillae.'] },
        { q: 'Which layer is vascular, has sense receptors, has 2 layers, and gets strength from collagen and elastin fibers?', c: ['dermis', 'epidermis', 'hypodermis', 'stratum spinosum'],
          w: ['Right. That is the dermis (papillary + reticular layers).', 'The epidermis is avascular (no blood vessels) and has 4-5 strata.', 'The hypodermis is mostly fat and is not skin.', 'The stratum spinosum is a stratum of the epidermis, which has no blood vessels.'] },
        { q: 'What are the two layers of the dermis, from superficial to deep?', c: ['papillary layer, then reticular layer', 'reticular layer, then papillary layer', 'stratum basale, then stratum spinosum', 'epidermis, then hypodermis'],
          w: ['Right. The papillary layer is superficial to the reticular layer.', 'This is backwards. The papillary layer is on top.', 'Those are strata of the epidermis, not the dermis.', 'Those are whole layers around the dermis, not layers of it.'] },
        { q: 'Which dermis layer is about 80% of the dermis and gives skin strength and resiliency?', c: ['reticular layer', 'papillary layer', 'stratum corneum', 'basement membrane'],
          w: ['Right. The reticular layer (80%) is dense fibrous tissue full of collagen and elastic fibers.', 'The papillary layer is only about 20%, made of areolar tissue.', 'The stratum corneum is in the epidermis.', 'The basement membrane is a thin anchor between epidermis and dermis.'] },
        { q: 'Which dermis layer has the dermal papillae, capillary loops, and Meissner\'s corpuscles?', c: ['papillary layer', 'reticular layer', 'hypodermis', 'stratum granulosum'],
          w: ['Right. The papillary layer is named for its papillae.', 'The reticular layer is deeper. It has the glands and Pacinian corpuscles.', 'The hypodermis is under the skin and mostly fat.', 'The stratum granulosum is in the epidermis.'] },
        { q: 'Which layer is made of fat, has blood vessels, insulates, and connects the skin to the organs below?', c: ['hypodermis', 'dermis', 'epidermis', 'papillary layer'],
          w: ['Right. The hypodermis (subcutaneous layer) is mostly adipose tissue.', 'The dermis is skin made of connective tissue, not mainly fat.', 'The epidermis is the thin outer layer.', 'The papillary layer is the top of the dermis.'] },
        { q: 'What is the job of the capillary beds in the hypodermis?', c: ['thermoregulation (controlling body temperature)', 'making sweat', 'making new skin cells', 'sensing light touch'],
          w: ['Right. The review says they help control body temperature.', 'Sweat is made by sweat glands in the dermis.', 'New skin cells are made in the stratum basale.', 'Light touch is sensed by Meissner\'s corpuscles.'] },
        { q: 'A nurse gives a "Sub-Q" shot. Where does the needle go?', c: ['into the hypodermis, under the skin', 'into the stratum corneum', 'into a muscle', 'into the stratum lucidum'],
          w: ['Right. Subcutaneous injections go into the hypodermis.', 'The stratum corneum is dead surface cells. A shot there would do nothing.', 'A shot into muscle is an intramuscular injection, a different kind.', 'The stratum lucidum is a thin clear layer of the epidermis.'] },
        { q: 'A patient who stays in bed for weeks gets an open sore on the heel. What is it?', c: ['a decubitus ulcer', 'a callus', 'a carbuncle', 'a corn'],
          w: ['Right. A decubitus ulcer is necrosis from blocked blood flow over a bony spot like the heel.', 'A callus is thick skin from rubbing. It is not an open sore.', 'A carbuncle is a bacterial infection that spreads into the subcutaneous tissue.', 'A corn is a cone of keratinized cells on the toes.'] },
        { q: 'What is the glowing stratum?', c: ['stratum lucidum', 'stratum corneum', 'stratum granulosum', 'stratum spinosum'], pic: 'epidermis', hl: 'lucidum',
          w: ['Right. The clear band just under the corneum is the stratum lucidum.', 'The stratum corneum is the thick layer of flat dead cells on top.', 'The stratum granulosum is the purple layer with granules, under the lucidum.', 'The stratum spinosum is the thick layer of rounded living cells.'] },
        { q: 'What is the glowing stratum?', c: ['stratum basale', 'stratum spinosum', 'basement membrane', 'dermis'], pic: 'epidermis', hl: 'basale',
          w: ['Right. The single bottom row of cube-shaped cells is the stratum basale.', 'The stratum spinosum is the thicker layer of rounded cells above it.', 'The basement membrane is the thin line under the basale.', 'The dermis is below the basement membrane.'] },
        { q: 'What is the glowing cell?', c: ['melanocyte', 'keratinocyte', 'Meissner\'s corpuscle', 'macrophage'], pic: 'epidermis', hl: 'melano',
          w: ['Right. The spidery cell passing pigment to its neighbors is a melanocyte.', 'Keratinocytes are the regular skin cells that fill with keratin.', 'A Meissner\'s corpuscle is a touch receptor in the dermis.', 'A macrophage is a germ-eating immune cell. This one is passing out pigment.'] }
      ],
      vocab: [
        ['avascular', 'has no blood vessels'],
        ['keratinocyte', 'skin cell that makes keratin as it dies'],
        ['keratinization', 'cells filling with tough, waterproof keratin'],
        ['stratum corneum', 'top stratum; dead, keratin-filled cells that flake off; ¾ of the epidermis'],
        ['stratum lucidum', 'clear layer of dead cells; only in thick skin (palms and soles)'],
        ['stratum granulosum', '3-5 layers of dying cells filling with keratin granules'],
        ['stratum spinosum', 'many layers of living cells that look spiny when dried'],
        ['stratum basale', 'deepest stratum; living cells doing mitosis; has melanocytes (stratum germinativum)'],
        ['callus', 'thick skin from faster cell division due to rubbing or pressing'],
        ['corn', 'cone-shaped mass of keratinized cells on the toes'],
        ['blister', 'fluid collecting between the dermis and epidermis'],
        ['dermal papillae', 'cone-shaped bumps of dermis into the epidermis; make fingerprints'],
        ['papillary layer', 'top 20% of the dermis; papillae, capillary loops, Meissner\'s corpuscles'],
        ['reticular layer', 'deep 80% of the dermis; collagen and elastic fibers, glands, Pacinian corpuscles'],
        ['hypodermis', 'subcutaneous layer; fat that insulates, cushions, and anchors skin'],
        ['decubitus ulcer', 'bed sore; tissue death from blocked blood flow over a bony spot'],
        ['necrosis', 'death of tissue']
      ],
      life: [
        ['callus', 'img/c/callus.jpg', 1000, 1000, 'A <b>callus</b>: thick, hard skin where cells divided faster because of regular <b>rubbing or pressing</b>.']
      ]
    },
    {
      id: 'skincolor',
      name: 'Skin color',
      emoji: '🎨', color: '#c77d4a',
      blurb: 'Melanin, the four skin pigments, and what color changes tell a doctor.',
      notes: [
        { h: 'Melanin and melanocytes', b: [
          '<b>Melanin</b> is made by <b>melanocytes</b>, which are mostly in the <b>stratum basale</b>.',
          'Melanin gives skin its color: <b>yellow, brown, or black</b>.',
          'Its purpose: it <b>blocks or absorbs UV light</b>, so the DNA in skin cells doesn\'t mutate.',
          'Melanocytes have long arms (extensions) that pass melanin granules up into nearby skin cells.',
          'How much melanin you make depends on <b>genetics</b> (size and spread of the pigment granules) and <b>environment</b> (sunlight, chemicals, drugs).'
        ] },
        { h: 'When melanocytes don\'t work properly', b: [
          '<b>Albinism</b>: little or no melanin made (like Snowflake, the white gorilla).',
          '<b>Vitiligo</b>: patches of skin lose their color.',
          '<b>Melanoma</b>: cancer of the melanocytes (see Burns and skin cancer).'
        ] },
        { h: 'The four skin color pigments', b: [
          '<b>Melanin</b>: yellow, brown, or black. More is made with sunlight, sunlamps, or x-rays.',
          '<b>Carotene</b>: orange-yellow pigment from some vegetables. Stored in the hypodermis and stratum corneum.',
          '<b>Bilirubin</b>: causes <b>jaundice</b>, a yellow color, in newborns or in people with liver disease.',
          '<b>Hemoglobin</b>: the red color from blood cells in the dermis capillaries. How much oxygen it carries changes how red the skin looks.'
        ] },
        { h: 'Skin color changes', b: [
          '<b>Cyanosis</b>: <b>blue</b> skin, lips, and nails from poorly oxygenated blood (lack of oxygen). Common in heart failure and breathing problems.',
          '<b>Pallor</b>: <b>pale</b> color, less oxygenated hemoglobin in the skin. Causes: illness, emotional <b>shock</b> or stress, little sun, anemia, or genetics.',
          '<b>Jaundice</b>: <b>yellow</b> color from too much <b>bilirubin</b>.',
          '<b>Erythema</b>: <b>redness</b> from capillaries widening (dilating). Causes: infection, allergies, exercise, sunburn, acne medicine, waxing or plucking hair.',
          'Speed round: loss of color due to shock = <b>pallor</b>. Bilirubin build-up = <b>jaundice</b>. Lack of oxygen = <b>cyanosis</b>.'
        ] },
        { h: 'Looking at different skin tones', b: [
          'These color changes look different on deep skin. Check places with less melanin: <b>nail beds, lips, palms</b>, and the inside of the eyelids.',
          'On deep skin, cyanosis can look gray-blue or ashy; pallor can look ashy gray; erythema can look darker or purplish instead of bright red.'
        ] }
      ],
      pics: { 
        colorslight: {
          img: 'img/c/skin-colors.jpg', w: 1000, h: 437, name: 'Skin color changes (light skin)',
          spots: [
            ['normal', 'M12,44 L190,44 L190,406 L12,406 Z'],
            ['cyan', 'M209,44 L387,44 L387,406 L209,406 Z'],
            ['jaund', 'M409,44 L587,44 L587,406 L409,406 Z'],
            ['pallor', 'M609,44 L787,44 L787,406 L609,406 Z'],
            ['ery', 'M806,44 L984,44 L984,406 L806,406 Z']
          ],
          parts: {
            normal: ['normal color', 'healthy skin, nail beds pink from blood'],
            cyan: ['cyanosis', 'blue color from poorly oxygenated blood'],
            jaund: ['jaundice', 'yellow color from too much bilirubin'],
            pallor: ['pallor', 'pale color: less oxygenated hemoglobin (shock, illness, anemia)'],
            ery: ['erythema', 'redness from widened capillaries']
          }
        }, 
        colorsdeep: {
          img: 'img/c/skin-colors-deep.jpg', w: 1000, h: 437, name: 'Skin color changes (deep skin)',
          spots: [
            ['normal', 'M25,69 L206,69 L206,375 L25,375 Z'],
            ['cyan', 'M222,69 L406,69 L406,375 L222,375 Z'],
            ['jaund', 'M419,69 L600,69 L600,375 L419,375 Z'],
            ['pallor', 'M616,69 L800,69 L800,375 L616,375 Z'],
            ['ery', 'M816,69 L994,69 L994,375 L816,375 Z']
          ],
          parts: {
            normal: ['normal color', 'healthy palm and fingertips with their usual color'],
            cyan: ['cyanosis', 'blue color from poorly oxygenated blood'],
            jaund: ['jaundice', 'yellow color from too much bilirubin'],
            pallor: ['pallor', 'pale color: less oxygenated hemoglobin (shock, illness, anemia)'],
            ery: ['erythema', 'redness from widened capillaries']
          }
        } },
      q: [
        { q: 'What is the purpose of melanin?', c: ['to block or absorb UV light', 'to waterproof the skin', 'to carry oxygen', 'to kill bacteria'],
          w: ['Right. Melanin absorbs UV radiation so skin cell DNA doesn\'t mutate.', 'Waterproofing is done by keratin and glycoproteins.', 'Carrying oxygen is the job of hemoglobin in red blood cells.', 'Killing bacteria is helped by sebum, the acid mantle, and macrophages, not melanin.'] },
        { q: 'Which cells make melanin?', c: ['melanocytes', 'keratinocytes', 'macrophages', 'red blood cells'],
          w: ['Right. Melanocytes make melanin and pass it to nearby cells.', 'Keratinocytes make keratin, not melanin. They receive melanin from melanocytes.', 'Macrophages eat germs.', 'Red blood cells carry hemoglobin, not melanin.'] },
        { q: 'What colors can melanin be?', c: ['yellow, brown, or black', 'red or pink', 'orange-yellow only', 'blue or gray'],
          w: ['Right. Melanin pigments are yellow, brown, or black.', 'Red and pink come from hemoglobin in the blood.', 'Orange-yellow is carotene.', 'A blue color comes from poorly oxygenated blood (cyanosis), not melanin.'] },
        { q: 'Two things decide how much melanin a person makes. What are they?', c: ['genetics and environment (like sunlight)', 'age and height', 'diet and sleep', 'blood type and weight'],
          w: ['Right. Genetics (pigment granule size and spread) and environment (sun, chemicals, drugs).', 'The notes do not list age or height.', 'The notes do not list diet or sleep for melanin. (Diet affects carotene.)', 'The notes do not list blood type or weight.'] },
        { q: 'A person has patches of skin that have lost their color because the melanocytes stopped working there. What is it?', c: ['vitiligo', 'albinism', 'jaundice', 'erythema'],
          w: ['Right. Vitiligo is patches of lost color.', 'Albinism is little or no melanin all over the body, from birth.', 'Jaundice is a yellow color from bilirubin.', 'Erythema is redness from widened capillaries.'] },
        { q: 'Which condition means the body makes little or no melanin anywhere?', c: ['albinism', 'vitiligo', 'cyanosis', 'melanoma'],
          w: ['Right. In albinism, melanocytes make little or no melanin.', 'Vitiligo is patches of lost color, not the whole body.', 'Cyanosis is blue color from low oxygen.', 'Melanoma is cancer of melanocytes.'] },
        { q: 'Eating lots of carrots can turn skin slightly orange-yellow. Which pigment is this?', c: ['carotene', 'melanin', 'bilirubin', 'hemoglobin'],
          w: ['Right. Carotene is an orange-yellow pigment from some vegetables.', 'Melanin is yellow-brown-black and made by melanocytes, not eaten.', 'Bilirubin is yellow too, but it builds up from liver problems, not from food.', 'Hemoglobin is the red pigment in blood.'] },
        { q: 'Where is carotene stored in the skin?', c: ['the hypodermis and stratum corneum', 'the stratum basale only', 'the sweat glands', 'the nail matrix'],
          w: ['Right. Carotene is deposited in the hypodermis and stratum corneum.', 'The stratum basale holds the melanocytes, not the carotene.', 'Sweat glands make sweat. They don\'t store carotene.', 'The nail matrix makes nail cells.'] },
        { q: 'Which pigment gives skin its pink or red color?', c: ['hemoglobin', 'melanin', 'carotene', 'keratin'],
          w: ['Right. Hemoglobin in the dermis capillaries gives red color. More oxygen = redder.', 'Melanin is yellow, brown, or black.', 'Carotene is orange-yellow.', 'Keratin is a protein, not a color pigment.'] },
        { q: 'What color change happens with a lack of oxygen?', c: ['cyanosis', 'jaundice', 'erythema', 'pallor'],
          w: ['Right. Cyanosis is a blue color from poorly oxygenated blood.', 'Jaundice is yellow, from bilirubin.', 'Erythema is redness.', 'Pallor is paleness from less oxygenated hemoglobin. The review word for "lack of oxygen" is cyanosis.'] },
        { q: 'A person in a car accident goes into shock and their face loses its color. What is this called?', c: ['pallor', 'cyanosis', 'jaundice', 'erythema'],
          w: ['Right. The review says loss of color due to shock = pallor.', 'Cyanosis is a blue color from poorly oxygenated blood, like in heart failure.', 'Jaundice is a yellow color from bilirubin.', 'Erythema is redness, the opposite of losing color.'] },
        { q: 'A newborn baby\'s skin and eyes look yellow. Which pigment has built up?', c: ['bilirubin', 'carotene', 'melanin', 'hemoglobin'],
          w: ['Right. Too much bilirubin causes jaundice, common in newborns and in liver disease.', 'Carotene comes from vegetables, which newborns don\'t eat.', 'Melanin gives yellow-brown-black skin color all the time. It doesn\'t cause sudden yellowing.', 'Hemoglobin gives a red color.'] },
        { q: 'Bilirubin builds up because of liver disease. What is the yellow color called?', c: ['jaundice', 'pallor', 'cyanosis', 'vitiligo'],
          w: ['Right. Bilirubin accumulation = jaundice.', 'Pallor is paleness, from less oxygenated hemoglobin.', 'Cyanosis is a blue color from low oxygen.', 'Vitiligo is patches of lost color.'] },
        { q: 'After a hard workout, a student\'s skin turns red because the capillaries widen. What is this?', c: ['erythema', 'cyanosis', 'pallor', 'jaundice'],
          w: ['Right. Erythema is redness from dilated capillaries (exercise, sunburn, allergies, and more).', 'Cyanosis is a blue color from low oxygen.', 'Pallor is paleness.', 'Jaundice is a yellow color.'] },
        { q: 'A patient with heart failure has blue lips and nail beds. What is this?', c: ['cyanosis', 'erythema', 'jaundice', 'albinism'],
          w: ['Right. Cyanosis: poorly oxygenated blood makes skin, lips, and nails look blue.', 'Erythema is redness.', 'Jaundice is yellow.', 'Albinism is little or no melanin.'] },
        { q: 'On a person with deep skin, where is a good place to check for cyanosis or pallor?', c: ['the nail beds, lips, or palms', 'the top of the head', 'the elbow', 'the back of the neck'],
          w: ['Right. These spots have less melanin, so color changes show up better.', 'Hair covers the head, so color changes are hard to see there.', 'The elbow is not a spot with less melanin.', 'The back of the neck has as much melanin as other skin.'] },
        { q: 'Which hand shows cyanosis?', c: ['cyanosis', 'jaundice', 'pallor', 'erythema'], pic: 'colorslight', hl: 'cyan',
          w: ['Right. The blue fingertips and nail beds show cyanosis.', 'Jaundice would make the hand yellow.', 'Pallor would make the hand pale.', 'Erythema would make the hand red.'] },
        { q: 'What color change does the glowing hand show?', c: ['jaundice', 'erythema', 'cyanosis', 'normal color'], pic: 'colorsdeep', hl: 'jaund',
          w: ['Right. The yellow tint, strongest in the palm and fingertips, is jaundice.', 'Erythema is a red or purplish tone.', 'Cyanosis shows as gray-blue fingertips.', 'This hand has a clear yellow tint, so it is not normal color.'] },
        { q: 'What color change does the glowing hand show?', c: ['pallor', 'jaundice', 'erythema', 'cyanosis'], pic: 'colorsdeep', hl: 'pallor',
          w: ['Right. On deep skin, pallor looks ashy gray, with pale palms and fingertips.', 'Jaundice would look yellow.', 'Erythema would look darker red or purplish.', 'Cyanosis shows mostly as gray-blue fingertips.'] },
        { q: 'What color change does the glowing hand show?', c: ['erythema', 'cyanosis', 'pallor', 'jaundice'], pic: 'colorslight', hl: 'ery',
          w: ['Right. The flushed red hand shows erythema.', 'Cyanosis would show blue fingertips and nail beds.', 'Pallor would look pale and washed out.', 'Jaundice would look yellow.'] }
      ],
      vocab: [
        ['melanin', 'yellow, brown, or black pigment that absorbs UV'],
        ['melanocyte', 'cell in the stratum basale that makes melanin'],
        ['albinism', 'little or no melanin made'],
        ['vitiligo', 'patches of skin lose their color'],
        ['carotene', 'orange-yellow pigment from some vegetables'],
        ['bilirubin', 'yellow pigment that causes jaundice when it builds up'],
        ['hemoglobin', 'red protein in blood; gives skin pink or red color'],
        ['cyanosis', 'blue color from poorly oxygenated blood'],
        ['pallor', 'pale color; less oxygenated hemoglobin (shock, illness, anemia)'],
        ['jaundice', 'yellow color from too much bilirubin'],
        ['erythema', 'redness from widened capillaries']
      ],
      life: [
        ['skin-colors', 'img/c/skin-colors.jpg', 1000, 437, 'On light skin, left to right: normal, <b>cyanosis</b> (blue nail beds), <b>jaundice</b> (yellow), <b>pallor</b> (pale), <b>erythema</b> (red).'],
        ['skin-colors-deep', 'img/c/skin-colors-deep.jpg', 1000, 437, 'The same changes on deep skin: normal, <b>cyanosis</b> (gray-blue fingertips), <b>jaundice</b> (yellow palm), <b>pallor</b> (ashy), <b>erythema</b> (darker, purplish red). Check the <b>palms and fingertips</b>.']
      ]
    },
    {
      id: 'hairnail',
      name: 'Hair, nails, and glands',
      emoji: '💇', color: '#8d5524',
      blurb: 'The accessory organs of the skin: hair, nails, sweat glands, and oil glands.',
      notes: [
        { h: 'Hair', b: [
          'A flexible structure made of epithelial cells.',
          'Made by the <b>hair bulb</b>, the base of the hair follicle. The <b>matrix</b> in the bulb (the growth zone, made of stratum basale cells) divides to make the hair.',
          '<b>Hair follicle</b>: the tube that holds the hair root. It runs from the dermis to the skin surface and has two walls: the outer <b>dermal sheath</b> and the inner <b>epidermal sheath</b>.',
          '<b>Hair root</b>: the part inside the follicle. <b>Hair shaft</b>: the part above the skin, made of hard keratinized cells.',
          'Hair color comes from melanocytes (and trichosiderocytes).',
          'Each hair has a <b>sebaceous gland</b> (oil) and an <b>arrector pili</b> muscle that pulls the hair upright (goosebumps).',
          'Review labels for the hair diagram: <b>hair shaft, sebaceous gland, epidermal sheath, dermal sheath, follicle, arrector pili</b>.'
        ] },
        { h: 'Inside a hair', b: [
          '<b>Cuticle</b>: outer layer; heavily keratinized cells that overlap like <b>shingles</b>.',
          '<b>Cortex</b>: middle region; holds the <b>pigment</b>.',
          '<b>Medulla</b>: the center core.',
          'Outside to inside: <b>C</b>uticle, <b>C</b>ortex, <b>M</b>edulla ("Cut, Cut, Middle").'
        ] },
        { h: 'Hair conditions', b: [
          '<b>Alopecia</b>: baldness.',
          '<b>Dandruff</b>: too much shedding of the stratum corneum.',
          '<b>Hypertrichosis</b> vs <b>hirsutism</b>: both mean extra hair. The class lists hypertrichosis as <b>genetic</b> and hirsutism as <b>hormonal</b>.'
        ] },
        { h: 'Nails', b: [
          'Scale-like changes of the epidermis; <b>heavily keratinized</b>; mostly <b>nonliving</b> protein. Like a hoof or talon.',
          'The <b>stratum basale</b> extends under the nail. The <b>nail matrix</b> is the stratum basale tissue that makes new nail cells (growth).',
          'Nails have no pigment, so they are clear. The <b>pink</b> color comes from blood vessels in the <b>nail bed</b> under them.',
          '<b>Cyanosis</b> shows up in the nail beds (they look blue).',
          'Nail diagram labels: <b>perionychium, lunula, free edge, nail plate, nail bed, cuticle (eponychium), proximal nail fold, nail root, nail matrix, hyponychium, phalanx (finger bone)</b>.',
          'Nail problems: melanoma under the nail, fungal infection of the nail bed, <b>leukonychia</b> (white spots: calcium? injury? or nothing), hangnail, ingrown nail.'
        ] },
        { h: 'Sweat glands (sudoriferous glands)', b: [
          'About 2.5 million per person. Two types:',
          '<b>Eccrine</b> (merocrine) glands: the <b>most numerous</b>; all over the body, working from birth. Coil deep in the dermis; the duct opens at a <b>pore</b> on the surface. They <b>cool the body</b> and get rid of water and wastes (salt, ammonia, lactic acid, urea). Acidic sweat slows bacteria.',
          '<b>Apocrine</b> glands: only in the <b>armpit (axillary) and groin (genital)</b> areas; become active at <b>puberty</b>. Ducts empty into <b>hair follicles</b>. Make oil, fatty acids, and proteins along with sweat. Bacteria feeding on it cause <b>odor</b>.'
        ] },
        { h: 'Oil glands (sebaceous glands)', b: [
          'Sit mostly in the dermis. One type: <b>holocrine</b> glands.',
          'Make <b>sebum</b> (oil): a mix of grease and cell pieces.',
          'Sebum keeps skin and hair <b>soft and flexible</b> so they won\'t crack or break, waterproofs the skin, and <b>kills bacteria</b>.',
          'Most ducts empty into <b>hair follicles</b>.',
          'Turned on by <b>hormones at puberty</b>.'
        ] }
      ],
      pics: { 
        hairfollicle: {
          img: 'img/c/hair-follicle.jpg', w: 875, h: 1400, name: 'Hair follicle',
          spots: [
            ['dermis', 'M17,585 L860,550 L860,895 L700,890 L500,905 L300,890 L100,885 L17,900 Z'],
            ['hypo', 'M17,900 L100,885 L300,890 L500,905 L700,890 L860,895 L860,1078 L17,1078 Z'],
            ['epi', 'M17,490 L40,420 L200,408 L400,410 L600,405 L860,405 L860,560 L800,575 L700,548 L650,545 L600,575 L560,560 L520,580 L480,590 L440,560 L400,590 L360,560 L320,555 L260,580 L200,585 L120,580 L60,590 L17,590 Z'],
            ['root', 'M404,495 L431,495 L437,555 L430,600 L410,650 L406,700 L398,800 L390,880 L375,930 L340,935 L300,925 L283,880 L285,850 L299,800 L328,750 L352,700 L364,650 L384,600 L397,560 Z'],
            ['dsheath', 'M362,560 L345,600 L324,650 L309,700 L285,750 L258,800 L252,850 L253,880 L272,880 L271,850 L278,800 L300,750 L326,700 L340,650 L361,600 L375,560 Z M440,560 L428,600 L428,800 L413,880 L430,880 L448,800 L448,650 L465,600 L470,560 Z'],
            ['esheath', 'M375,560 L361,600 L340,650 L326,700 L300,750 L278,800 L271,850 L272,880 L287,880 L285,850 L299,800 L328,750 L352,700 L364,650 L384,600 L396,560 Z M437,560 L400,600 L400,800 L387,880 L413,880 L428,800 L428,600 L440,560 Z'],
            ['follicle', 'M253,880 L257,917 L280,950 L310,967 L357,967 L387,950 L413,920 L430,880 L413,880 L387,880 L375,930 L340,940 L300,930 L287,880 L272,880 Z'],
            ['bulb', 'M300,860 L335,850 L370,862 L372,905 L360,935 L320,940 L300,920 Z'],
            ['shaft', 'M404,495 L434,444 L469,397 L517,349 L564,317 L610,299 L590,317 L548,349 L498,397 L463,444 L431,495 Z M316,425 L338,425 L355,380 L392,316 L382,318 L340,370 Z M150,450 L175,450 L195,410 L252,337 L240,340 L170,405 Z M580,456 L600,456 L612,415 L645,367 L635,370 L598,410 Z M655,430 L678,430 L690,395 L742,326 L730,330 L675,390 Z'],
            ['seb', 'M465,640 L490,605 L530,592 L570,598 L592,630 L593,680 L575,710 L545,733 L515,725 L500,700 L470,690 L462,665 Z'],
            ['arrector', 'M440,850 L470,800 L500,767 L553,700 L593,650 L640,600 L665,560 L690,535 L720,545 L712,600 L690,630 L673,650 L633,700 L560,767 L500,820 L455,855 Z']
          ],
          parts: {
            dermis: ['dermis', 'thick, deep layer of skin where the follicle sits'],
            hypo: ['subcutaneous layer (hypodermis)', 'fatty layer under the skin'],
            epi: ['epidermis', 'thin outer layer of skin'],
            root: ['hair root', 'the part of the hair inside the follicle'],
            dsheath: ['dermal sheath', 'outer wall of the hair follicle, made by the dermis'],
            esheath: ['epidermal sheath', 'inner wall of the hair follicle, made by the epidermis'],
            follicle: ['hair follicle', 'the tube the hair grows in; dermal sheath + epidermal sheath'],
            bulb: ['hair bulb', 'base of the follicle; its matrix divides to make the hair'],
            shaft: ['hair shaft', 'the part of the hair above the skin; hard, keratinized cells'],
            seb: ['sebaceous gland', 'oil gland that empties sebum into the follicle'],
            arrector: ['arrector pili', 'tiny muscle that pulls the hair upright (goosebumps)']
          }
        }, 
        haircross: {
          img: 'img/c/hair-cross.jpg', w: 1000, h: 1000, name: 'Inside a hair (opened and cut across)',
          spots: [
            ['cuticle', 'M12,183 L233,238 L379,331 L445,395 L251,412 L230,477 L245,512 L397,745 L327,818 L193,658 L12,436 Z M980,496 L976,539 L963,579 L943,617 L916,650 L883,677 L845,697 L805,710 L762,714 L719,710 L679,697 L641,677 L608,650 L581,617 L561,579 L548,539 L544,496 L548,453 L561,413 L581,375 L608,342 L641,315 L679,295 L719,282 L762,278 L805,282 L845,295 L883,315 L916,342 L943,375 L963,413 L976,453 Z M958,496 L954,534 L943,571 L925,605 L901,635 L871,659 L837,677 L800,688 L762,692 L724,688 L687,677 L653,659 L623,635 L599,605 L581,571 L570,534 L566,496 L570,458 L581,421 L599,387 L623,357 L653,333 L687,315 L724,304 L762,300 L800,304 L837,315 L871,333 L901,357 L925,387 L943,421 L954,458 Z'],
            ['cortex', 'M257,477 L274,389 L327,378 L443,424 L589,693 L583,733 L467,803 L397,739 Z M958,496 L954,534 L943,571 L925,605 L901,635 L871,659 L837,677 L800,688 L762,692 L724,688 L687,677 L653,659 L623,635 L599,605 L581,571 L570,534 L566,496 L570,458 L581,421 L599,387 L623,357 L653,333 L687,315 L724,304 L762,300 L800,304 L837,315 L871,333 L901,357 L925,387 L943,421 L954,458 Z M821,497 L818,515 L810,531 L798,543 L782,551 L764,554 L746,551 L730,543 L718,531 L710,515 L707,497 L710,479 L718,463 L730,451 L746,443 L764,440 L782,443 L798,451 L810,463 L818,479 Z'],
            ['medulla', 'M303,424 L350,410 L379,442 L455,558 L513,675 L525,705 L505,745 L470,758 L450,740 L443,675 L379,558 L315,442 Z M821,497 L818,515 L810,531 L798,543 L782,551 L764,554 L746,551 L730,543 L718,531 L710,515 L707,497 L710,479 L718,463 L730,451 L746,443 L764,440 L782,443 L798,451 L810,463 L818,479 Z']
          ],
          parts: {
            cuticle: ['cuticle', 'outer layer of overlapping, heavily keratinized cells like shingles'],
            cortex: ['cortex', 'middle region of the hair; holds the pigment'],
            medulla: ['medulla', 'soft central core of the hair']
          }
        }, 
        nail: {
          img: 'img/c/nail.jpg', w: 1400, h: 875, name: 'The nail (top view and cut lengthwise)',
          spots: [
            ['plate', 'M162,150 L176,105 L220,75 L298,58 L380,62 L445,80 L482,110 L495,160 L496,300 L492,380 L480,440 L455,462 L400,470 L300,470 L215,468 L180,450 L165,420 L160,300 Z M579,416 L600,376 L650,310 L700,282 L760,255 L830,232 L900,216 L1000,200 L1087,196 L1087,287 L1000,300 L900,305 L807,318 L750,335 L700,345 L650,355 L620,375 L600,400 Z'],
            ['phalanx', 'M736,492 L760,462 L800,452 L900,452 L1000,440 L1100,420 L1200,392 L1335,380 L1335,660 L1250,650 L1150,620 L1050,605 L950,606 L850,602 L780,580 L745,540 Z'],
            ['free', 'M162,175 L176,105 L220,75 L298,58 L380,62 L445,80 L482,110 L495,175 L478,150 L455,118 L400,98 L330,92 L255,96 L205,115 L178,145 Z M579,416 L600,378 L625,345 L650,310 L680,293 L690,293 L690,345 L650,355 L620,375 L600,400 Z'],
            ['lunula', 'M190,455 L200,420 L240,392 L320,379 L400,388 L445,412 L458,450 L440,460 L215,460 Z'],
            ['cuticle', 'M175,455 L200,470 L260,476 L330,478 L400,476 L455,468 L480,452 L488,462 L465,482 L400,492 L320,494 L240,492 L190,482 L168,465 Z M1072,186 L1095,180 L1118,185 L1122,200 L1095,205 L1072,203 Z'],
            ['fold', 'M168,470 L190,487 L240,497 L320,499 L400,497 L465,487 L490,468 L510,480 L500,505 L460,525 L400,535 L320,537 L240,535 L180,522 L150,500 L150,475 Z M1100,188 L1150,165 L1200,152 L1260,146 L1335,145 L1335,213 L1250,218 L1200,228 L1160,245 L1140,250 L1128,212 L1115,195 Z'],
            ['perio', 'M130,160 L158,150 L162,300 L165,420 L168,455 L148,470 L135,420 L128,300 Z M497,150 L520,170 L525,300 L518,420 L500,460 L488,450 L494,380 L497,300 Z'],
            ['root', 'M1087,198 L1115,198 L1128,212 L1130,240 L1120,265 L1105,282 L1087,287 Z'],
            ['matrix', 'M1130,265 L1150,250 L1200,228 L1250,217 L1335,214 L1335,280 L1270,282 L1240,300 L1220,330 L1200,340 L1150,345 L1110,345 L1110,300 Z'],
            ['bed', 'M720,340 L807,320 L900,307 L1000,301 L1087,297 L1110,300 L1110,345 L1060,370 L1000,385 L900,390 L800,400 L745,405 L720,380 Z'],
            ['hypon', 'M600,420 L630,398 L660,384 L700,372 L705,392 L675,405 L645,418 L615,432 Z']
          ],
          parts: {
            plate: ['nail plate', 'the hard, clear nail itself (nail body); heavily keratinized, not living'],
            phalanx: ['phalanx (finger bone)', 'the fingertip bone under the nail'],
            free: ['free edge', 'the end of the nail that grows past the fingertip'],
            lunula: ['lunula', 'pale half-moon at the base of the nail'],
            cuticle: ['cuticle (eponychium)', 'thin skin edge that seals the base of the nail'],
            fold: ['proximal nail fold', 'fold of skin over the base (root) of the nail'],
            perio: ['perionychium', 'skin along the sides of the nail'],
            root: ['nail root', 'base of the nail, tucked under the skin fold'],
            matrix: ['nail matrix', 'stratum basale tissue that makes new nail cells (growth)'],
            bed: ['nail bed', 'skin the nail plate rests on; its blood vessels make the nail look pink'],
            hypon: ['hyponychium', 'thick skin under the free edge']
          }
        }, 
        sweatgland: {
          img: 'img/c/sweat-gland.jpg', w: 1000, h: 1000, name: 'Eccrine sweat gland',
          spots: [
            ['dermis', 'M22,405 L975,395 L975,930 L22,930 Z'],
            ['epi', 'M22,210 L100,190 L300,180 L500,172 L600,176 L800,172 L975,200 L975,400 L900,400 L800,380 L750,365 L700,370 L650,405 L600,395 L520,385 L450,400 L400,405 L350,385 L300,388 L230,430 L150,415 L100,400 L22,412 Z'],
            ['coil', 'M308,642 L350,575 L417,550 L467,558 L517,542 L583,583 L650,633 L672,710 L662,790 L640,840 L590,878 L500,886 L410,880 L355,850 L310,800 L293,700 Z'],
            ['duct', 'M500,262 L546,262 L544,300 L538,400 L519,450 L500,500 L502,548 L455,552 L456,500 L475,450 L494,400 L500,300 Z'],
            ['pore', 'M500,262 L548,262 L546,240 L553,220 L573,195 L596,172 L602,166 L551,166 L547,172 L532,195 L518,220 L506,240 Z']
          ],
          parts: {
            dermis: ['dermis', 'deep layer of skin where the sweat gland coils'],
            epi: ['epidermis', 'outer layer of skin the duct passes through'],
            coil: ['eccrine sweat gland', 'coiled gland deep in the dermis that makes watery sweat'],
            duct: ['sweat duct', 'tube that carries sweat up to the skin surface'],
            pore: ['pore', 'opening at the skin surface where sweat comes out']
          }
        } },
      q: [
        { q: 'Which part of the hair makes the new hair cells?', c: ['the matrix in the hair bulb', 'the hair shaft', 'the arrector pili', 'the medulla'],
          w: ['Right. The matrix (growth zone) in the hair bulb divides to make the hair.', 'The shaft is dead, hard keratinized cells above the skin.', 'The arrector pili is a muscle that moves the hair.', 'The medulla is the center core of the hair, not where it grows from.'] },
        { q: 'What two sheaths make up the wall of the hair follicle?', c: ['dermal sheath and epidermal sheath', 'cuticle and cortex', 'papillary and reticular layers', 'nail bed and nail matrix'],
          w: ['Right. The follicle has an outer dermal sheath and an inner epidermal sheath.', 'The cuticle and cortex are layers of the hair itself, not the follicle.', 'Those are the two layers of the dermis.', 'Those are parts of a nail.'] },
        { q: 'You get goosebumps when you are cold. Which structure pulls the hairs up?', c: ['arrector pili', 'sebaceous gland', 'hair bulb', 'Pacinian corpuscle'],
          w: ['Right. The arrector pili muscle pulls the hair upright.', 'The sebaceous gland makes oil. It doesn\'t move hair.', 'The hair bulb makes the hair. It doesn\'t move it.', 'The Pacinian corpuscle senses deep pressure.'] },
        { q: 'Which layer of a hair holds most of the pigment?', c: ['cortex', 'cuticle', 'medulla', 'hair bulb'],
          w: ['Right. The cortex is the middle, pigmented region.', 'The cuticle is the outer layer of overlapping scales.', 'The medulla is the center core.', 'The hair bulb is at the base of the follicle, not a layer inside the hair.'] },
        { q: 'Which layer of a hair is made of heavily keratinized cells that overlap like shingles?', c: ['cuticle', 'cortex', 'medulla', 'dermal sheath'],
          w: ['Right. The cuticle is the outer, shingle-like layer.', 'The cortex is the middle, pigmented layer.', 'The medulla is the center.', 'The dermal sheath is part of the follicle wall, not the hair.'] },
        { q: 'What is the medical word for baldness?', c: ['alopecia', 'hirsutism', 'seborrhea', 'leukonychia'],
          w: ['Right. Alopecia means baldness.', 'Hirsutism is extra hair growth (hormonal), the opposite of baldness.', 'Seborrhea is overactive oil glands causing greasy skin and dandruff.', 'Leukonychia is white spots on the nails.'] },
        { q: 'What is dandruff?', c: ['too much shedding of the stratum corneum', 'an infection of the hair bulb', 'a lice infestation', 'a blocked sweat gland'],
          w: ['Right. Dandruff is excessive shedding of the stratum corneum.', 'The notes don\'t call dandruff an infection of the bulb.', 'Lice infestation is pediculosis.', 'A blocked sweat gland is not dandruff.'] },
        { q: 'Extra hair growth caused by hormones is called what?', c: ['hirsutism', 'hypertrichosis', 'alopecia', 'vitiligo'],
          w: ['Right. In the class notes, hirsutism is the hormonal one.', 'Hypertrichosis is the one the class lists as genetic.', 'Alopecia is baldness.', 'Vitiligo is patchy loss of skin color.'] },
        { q: 'What gives nails their pink color?', c: ['blood vessels in the nail bed under them', 'melanin in the nail plate', 'carotene in the nail', 'keratin'],
          w: ['Right. Nails have no pigment. The pink comes from blood vessels underneath.', 'Nails lack pigment, so there is no melanin giving them color.', 'Carotene is orange-yellow and is stored in the hypodermis and stratum corneum.', 'Keratin makes nails hard, not pink.'] },
        { q: 'Which part of the nail makes new nail cells?', c: ['nail matrix', 'free edge', 'lunula', 'hyponychium'],
          w: ['Right. The nail matrix is stratum basale tissue that makes nail cells.', 'The free edge is the dead end of the nail past the fingertip.', 'The lunula is the pale half-moon you can see. The growth tissue (matrix) is under the skin fold.', 'The hyponychium is skin under the free edge.'] },
        { q: 'What is the pale half-moon at the base of the nail?', c: ['lunula', 'cuticle', 'free edge', 'perionychium'],
          w: ['Right. Lunula means "little moon."', 'The cuticle (eponychium) is the thin skin sealing the base of the nail.', 'The free edge is the tip of the nail.', 'The perionychium is the skin along the sides of the nail.'] },
        { q: 'Which sweat glands are the most numerous and found all over the body?', c: ['eccrine glands', 'apocrine glands', 'sebaceous glands', 'holocrine glands'],
          w: ['Right. Eccrine (merocrine) glands are the most numerous and work from birth.', 'Apocrine glands are only in the armpit and groin.', 'Sebaceous glands make oil, not sweat.', 'Holocrine is the type of the sebaceous (oil) glands, not sweat glands.'] },
        { q: 'Why does armpit sweat smell, but sweat on your arm usually doesn\'t?', c: ['bacteria feed on the oils and proteins from apocrine glands there', 'eccrine sweat contains odor', 'sebaceous glands only live in the armpit', 'melanin breaks down in sweat'],
          w: ['Right. Apocrine secretions have oil and proteins, and bacteria on them release odor.', 'Eccrine sweat is mostly water and wastes, and it is acidic, which slows bacteria.', 'Sebaceous glands are all over the skin, not just in the armpit.', 'Melanin has nothing to do with odor.'] },
        { q: 'What is the difference between eccrine and apocrine sweat glands?', c: ['eccrine are all over the body from birth; apocrine are in the armpit and groin and turn on at puberty', 'eccrine are only in the armpit; apocrine are all over the body', 'eccrine make oil; apocrine make watery sweat', 'eccrine empty into hair follicles; apocrine open at pores'],
          w: ['Right. That is exactly the review answer.', 'This is backwards. Eccrine glands are the ones all over the body.', 'Neither makes mainly oil. Eccrine sweat is watery; apocrine adds oil and proteins. Sebaceous glands make oil.', 'This is backwards. Apocrine ducts empty into hair follicles; eccrine open at pores.'] },
        { q: 'What makes sebaceous (oil) glands turn on?', c: ['hormones at puberty', 'cold weather', 'UV light', 'exercise'],
          w: ['Right. Sebaceous glands are activated by hormones at puberty.', 'Cold weather makes arrector pili muscles give goosebumps. It doesn\'t turn on oil glands.', 'UV light makes the skin make vitamin D and melanin.', 'Exercise turns on eccrine sweating to cool you.'] },
        { q: 'Why do we need sebum (oil)?', c: ['it keeps skin and hair soft and flexible so they won\'t crack', 'it carries oxygen to skin cells', 'it makes skin cells divide', 'it gives skin its color'],
          w: ['Right. Sebum lubricates, waterproofs, and also kills bacteria.', 'Oxygen is carried by hemoglobin in the blood.', 'Cell division happens in the stratum basale. Sebum doesn\'t cause it.', 'Skin color comes from pigments like melanin.'] },
        { q: 'What is the glowing part of the hair follicle?', c: ['sebaceous gland', 'arrector pili', 'hair bulb', 'eccrine sweat gland'], pic: 'hairfollicle', hl: 'seb',
          w: ['Right. The yellow cluster beside the follicle is the sebaceous (oil) gland.', 'The arrector pili is the slanted red muscle.', 'The hair bulb is the round base at the bottom of the follicle.', 'An eccrine sweat gland is a coiled tube with its own duct to a pore.'] },
        { q: 'What is the glowing part?', c: ['arrector pili', 'sebaceous gland', 'dermal sheath', 'hair shaft'], pic: 'hairfollicle', hl: 'arrector',
          w: ['Right. The small slanted muscle from the follicle up toward the epidermis is the arrector pili.', 'The sebaceous gland is the yellow oil gland.', 'The dermal sheath is the outer wall of the follicle.', 'The hair shaft is the hair above the skin.'] },
        { q: 'What is the glowing part of the follicle wall?', c: ['dermal sheath', 'epidermal sheath', 'hair root', 'cuticle'], pic: 'hairfollicle', hl: 'dsheath',
          w: ['Right. The outer wall of the follicle is the dermal sheath.', 'The epidermal sheath is the inner wall, next to the hair root.', 'The hair root is the hair itself inside the follicle.', 'The cuticle is the outer layer of the hair, not the follicle wall.'] },
        { q: 'What is the glowing part of the follicle wall?', c: ['epidermal sheath', 'dermal sheath', 'hair bulb', 'sebaceous gland'], pic: 'hairfollicle', hl: 'esheath',
          w: ['Right. The inner wall of the follicle, next to the hair, is the epidermal sheath.', 'The dermal sheath is the outer wall.', 'The hair bulb is the round base at the bottom.', 'The sebaceous gland is the yellow oil gland on the side.'] },
        { q: 'What is the glowing layer of the hair?', c: ['medulla', 'cortex', 'cuticle', 'hair bulb'], pic: 'haircross', hl: 'medulla',
          w: ['Right. The soft center core is the medulla.', 'The cortex is the pigmented middle region around the medulla.', 'The cuticle is the outer shingle layer.', 'The hair bulb is at the bottom of the follicle, not inside the hair shaft.'] },
        { q: 'What is the glowing part of the nail?', c: ['nail matrix', 'nail bed', 'nail root', 'hyponychium'], pic: 'nail', hl: 'matrix',
          w: ['Right. The nail matrix, under the root, makes new nail cells.', 'The nail bed is the skin under the nail plate, closer to the tip.', 'The nail root is the base of the nail plate itself, tucked under the fold.', 'The hyponychium is under the free edge, at the tip.'] },
        { q: 'What is the glowing part of the nail?', c: ['hyponychium', 'free edge', 'nail bed', 'cuticle (eponychium)'], pic: 'nail', hl: 'hypon',
          w: ['Right. The thick skin under the free edge is the hyponychium.', 'The free edge is the nail tip itself, above the hyponychium.', 'The nail bed is under the main part of the nail plate.', 'The cuticle is at the base of the nail, not the tip.'] },
        { q: 'What is the glowing part of the nail?', c: ['perionychium', 'lunula', 'proximal nail fold', 'free edge'], pic: 'nail', hl: 'perio',
          w: ['Right. The skin along the sides of the nail is the perionychium.', 'The lunula is the pale half-moon at the base.', 'The proximal nail fold is the skin fold at the base of the nail.', 'The free edge is the tip of the nail.'] },
        { q: 'What is the glowing tube?', c: ['sweat duct', 'hair follicle', 'arrector pili', 'blood vessel'], pic: 'sweatgland', hl: 'duct',
          w: ['Right. The duct carries sweat from the eccrine gland up to a pore.', 'A hair follicle holds a hair. This tube carries sweat.', 'The arrector pili is a muscle attached to a hair.', 'Blood vessels are red and blue. This purple tube comes from the sweat gland.'] }
      ],
      vocab: [
        ['hair bulb', 'base of the hair follicle; its matrix divides to make the hair'],
        ['hair follicle', 'tube that holds the hair root; dermal and epidermal sheaths'],
        ['dermal sheath', 'outer wall of the hair follicle'],
        ['epidermal sheath', 'inner wall of the hair follicle'],
        ['hair shaft', 'part of the hair above the skin; hard and keratinized'],
        ['arrector pili', 'tiny muscle that pulls a hair upright'],
        ['cuticle (of hair)', 'outer layer of a hair; overlapping keratinized cells like shingles'],
        ['cortex', 'middle, pigmented region of a hair'],
        ['medulla', 'center core of a hair'],
        ['alopecia', 'baldness'],
        ['dandruff', 'too much shedding of the stratum corneum'],
        ['nail matrix', 'stratum basale tissue that makes new nail cells'],
        ['lunula', 'pale half-moon at the base of the nail'],
        ['hyponychium', 'thick skin under the free edge of the nail'],
        ['eccrine gland', 'most common sweat gland; opens at a pore; cools the body'],
        ['apocrine gland', 'sweat gland in armpit and groin; empties into hair follicles; active at puberty'],
        ['sebaceous gland', 'oil gland; holocrine; empties sebum into hair follicles'],
        ['sebum', 'oil that softens and waterproofs skin and hair and kills bacteria']
      ],
      life: []
    },
    {
      id: 'skinpath',
      name: 'Skin conditions',
      emoji: '🩹', color: '#d62828',
      blurb: 'Skin problems grouped by cause: allergens, bacteria, viruses, fungi, parasites, and others.',
      notes: [
        { h: 'Allergens', b: [
          '<b>Dermatitis</b>: inflammation of the skin, usually from contact with a chemical toxin ("contact dermatitis").',
          '<b>Eczema</b>: a <b>noncontagious</b> rash that itches, blisters, and scales.',
          '<b>Urticaria</b> (<b>hives</b>): an allergic reaction with reddish, raised patches.'
        ] },
        { h: 'Bacteria', b: [
          '<b>Boil</b> (<b>furuncle</b>): infection that starts when bacteria get into a <b>hair follicle</b>.',
          '<b>Carbuncle</b>: like a boil, but the infection has <b>spread into the subcutaneous tissue</b>.',
          '<b>Impetigo</b>: <b>contagious</b> infection with pustules that break open and get covered with loose crusts.'
        ] },
        { h: 'Viruses', b: [
          '<b>Herpes</b>: usually the herpes simplex virus; small clusters of blisters (vesicles) that <b>keep coming back</b>, like a cold sore.',
          '<b>Wart</b>: a flesh-colored, raised bump caused by a virus.'
        ] },
        { h: 'Fungi and parasites', b: [
          '<b>Athlete\'s foot</b> (<b>tinea pedis</b>): a <b>fungus</b> infection, usually on the toes and soles.',
          '<b>Pediculosis</b>: an infestation of <b>lice</b>.',
          '<b>Scabies</b>: an infestation of <b>mites</b>.'
        ] },
        { h: 'Other', b: [
          '<b>Acne</b>: a disease of the <b>sebaceous glands</b> with blackheads and pimples.',
          '<b>Seborrhea</b>: <b>overactive</b> sebaceous glands, causing greasy skin and dandruff.',
          '<b>Psoriasis</b>: a <b>chronic</b> (long-lasting) disease with red patches covered by <b>silvery scales</b>.'
        ] },
        { h: 'Memory tricks', b: [
          '<b>Pedi</b>culosis = lice (think "lice on the head"); <b>scab</b>ies = mites that tunnel under the skin.',
          'A <b>car</b>buncle is a boil that "drove" deeper, into the subcutaneous tissue.',
          '<b>Ped</b>is = foot (like a <b>ped</b>al): tinea pedis is athlete\'s foot.',
          '<b>Seb</b>orrhea and acne are both <b>seb</b>aceous gland problems.'
        ] }
      ],
      pics: { 
        conditions: {
          img: 'img/c/conditions.jpg', w: 1400, h: 875, name: 'Skin conditions',
          spots: [
            ['acne', 'M303,144 L299,177 L286,208 L266,235 L239,255 L208,268 L175,272 L142,268 L111,255 L84,235 L64,208 L51,177 L47,144 L51,111 L64,80 L84,53 L111,33 L142,20 L175,16 L208,20 L239,33 L266,53 L286,80 L299,111 Z'],
            ['wart', 'M653,144 L649,177 L636,208 L616,235 L589,255 L558,268 L525,272 L492,268 L461,255 L434,235 L414,208 L401,177 L397,144 L401,111 L414,80 L434,53 L461,33 L492,20 L525,16 L558,20 L589,33 L616,53 L636,80 L649,111 Z'],
            ['hives', 'M1003,144 L999,177 L986,208 L966,235 L939,255 L908,268 L875,272 L842,268 L811,255 L784,235 L764,208 L751,177 L747,144 L751,111 L764,80 L784,53 L811,33 L842,20 L875,16 L908,20 L939,33 L966,53 L986,80 L999,111 Z'],
            ['eczema', 'M1353,144 L1349,177 L1336,208 L1316,235 L1289,255 L1258,268 L1225,272 L1192,268 L1161,255 L1134,235 L1114,208 L1101,177 L1097,144 L1101,111 L1114,80 L1134,53 L1161,33 L1192,20 L1225,16 L1258,20 L1289,33 L1316,53 L1336,80 L1349,111 Z'],
            ['psoriasis', 'M303,435 L299,468 L286,499 L266,526 L239,546 L208,559 L175,563 L142,559 L111,546 L84,526 L64,499 L51,468 L47,435 L51,402 L64,371 L84,344 L111,324 L142,311 L175,307 L208,311 L239,324 L266,344 L286,371 L299,402 Z'],
            ['impetigo', 'M653,435 L649,468 L636,499 L616,526 L589,546 L558,559 L525,563 L492,559 L461,546 L434,526 L414,499 L401,468 L397,435 L401,402 L414,371 L434,344 L461,324 L492,311 L525,307 L558,311 L589,324 L616,344 L636,371 L649,402 Z'],
            ['herpes', 'M1003,435 L999,468 L986,499 L966,526 L939,546 L908,559 L875,563 L842,559 L811,546 L784,526 L764,499 L751,468 L747,435 L751,402 L764,371 L784,344 L811,324 L842,311 L875,307 L908,311 L939,324 L966,344 L986,371 L999,402 Z'],
            ['boil', 'M1353,435 L1349,468 L1336,499 L1316,526 L1289,546 L1258,559 L1225,563 L1192,559 L1161,546 L1134,526 L1114,499 L1101,468 L1097,435 L1101,402 L1114,371 L1134,344 L1161,324 L1192,311 L1225,307 L1258,311 L1289,324 L1316,344 L1336,371 L1349,402 Z'],
            ['athlete', 'M303,726 L299,759 L286,790 L266,817 L239,837 L208,850 L175,854 L142,850 L111,837 L84,817 L64,790 L51,759 L47,726 L51,693 L64,662 L84,635 L111,615 L142,602 L175,598 L208,602 L239,615 L266,635 L286,662 L299,693 Z'],
            ['lice', 'M653,726 L649,759 L636,790 L616,817 L589,837 L558,850 L525,854 L492,850 L461,837 L434,817 L414,790 L401,759 L397,726 L401,693 L414,662 L434,635 L461,615 L492,602 L525,598 L558,602 L589,615 L616,635 L636,662 L649,693 Z'],
            ['scabies', 'M1003,726 L999,759 L986,790 L966,817 L939,837 L908,850 L875,854 L842,850 L811,837 L784,817 L764,790 L751,759 L747,726 L751,693 L764,662 L784,635 L811,615 L842,602 L875,598 L908,602 L939,615 L966,635 L986,662 L999,693 Z'],
            ['callus', 'M1353,726 L1349,759 L1336,790 L1316,817 L1289,837 L1258,850 L1225,854 L1192,850 L1161,837 L1134,817 L1114,790 L1101,759 L1097,726 L1101,693 L1114,662 L1134,635 L1161,615 L1192,602 L1225,598 L1258,602 L1289,615 L1316,635 L1336,662 L1349,693 Z']
          ],
          parts: {
            acne: ['acne','disease of the sebaceous glands; blackheads and pimples'],
            wart: ['wart','flesh-colored, raised bump caused by a virus'],
            hives: ['urticaria (hives)','allergic reaction; reddish, raised patches'],
            eczema: ['eczema','noncontagious itchy rash with blistering and scaling'],
            psoriasis: ['psoriasis','chronic disease; red patches with silvery scales'],
            impetigo: ['impetigo','contagious bacterial infection; pustules that crust over'],
            herpes: ['herpes (cold sore)','viral infection; clusters of small blisters that come back'],
            boil: ['boil (furuncle)','bacterial infection of a hair follicle'],
            athlete: ['athlete\'s foot (tinea pedis)','fungus infection of the toes and soles'],
            lice: ['pediculosis (lice)','infestation of lice'],
            scabies: ['scabies','infestation of mites'],
            callus: ['callus','thick skin from regular rubbing or pressing']
          }
        } },
      q: [
        { q: 'Which skin condition is a noncontagious rash that itches, blisters, and scales?', c: ['eczema', 'impetigo', 'scabies', 'herpes'],
          w: ['Right. Eczema is noncontagious, itchy, blistering, and scaly.', 'Impetigo is contagious and bacterial, with crusted pustules.', 'Scabies is an infestation of mites, and it spreads.', 'Herpes is a contagious virus with recurring blisters.'] },
        { q: 'After eating a food she\'s allergic to, a student gets reddish, raised patches. What is this?', c: ['urticaria (hives)', 'psoriasis', 'impetigo', 'athlete\'s foot'],
          w: ['Right. Urticaria (hives) is an allergic reaction with red, raised patches.', 'Psoriasis is chronic, with silvery scales. It isn\'t caused by eating something.', 'Impetigo is a bacterial infection.', 'Athlete\'s foot is a fungus on the feet.'] },
        { q: 'A worker\'s hands get red and inflamed after touching a strong cleaning chemical. What is it?', c: ['dermatitis', 'carbuncle', 'wart', 'pediculosis'],
          w: ['Right. Dermatitis is skin inflammation, usually from contact with a chemical toxin.', 'A carbuncle is a deep bacterial infection.', 'A wart is a raised bump caused by a virus.', 'Pediculosis is a lice infestation.'] },
        { q: 'Which three conditions are caused by allergens?', c: ['dermatitis, eczema, and urticaria', 'boil, carbuncle, and impetigo', 'herpes and warts', 'pediculosis and scabies'],
          w: ['Right. The notes group dermatitis, eczema, and urticaria under allergens.', 'These are the bacterial conditions.', 'These are the viral conditions.', 'These are the parasite conditions.'] },
        { q: 'What causes a boil (furuncle)?', c: ['bacteria getting into a hair follicle', 'a virus', 'a fungus', 'mites'],
          w: ['Right. A boil is a bacterial infection that starts in a hair follicle.', 'Viruses cause herpes and warts, not boils.', 'A fungus causes athlete\'s foot.', 'Mites cause scabies.'] },
        { q: 'How is a carbuncle different from a boil?', c: ['the infection has spread into the subcutaneous tissue', 'it is caused by a virus', 'it is caused by lice', 'it is not an infection'],
          w: ['Right. A carbuncle is like a boil but goes deeper, into the subcutaneous tissue.', 'Both boils and carbuncles are bacterial, not viral.', 'Lice cause pediculosis.', 'A carbuncle is a bacterial infection.'] },
        { q: 'A child has pustules that break open and get honey-colored crusts, and it spreads to his brother. What is it?', c: ['impetigo', 'eczema', 'psoriasis', 'acne'],
          w: ['Right. Impetigo is contagious and bacterial, with pustules that crust over.', 'Eczema is not contagious.', 'Psoriasis has silvery scales and is not contagious.', 'Acne is a sebaceous gland problem with blackheads and pimples.'] },
        { q: 'Which bacterium causes impetigo?', c: ['Staphylococcus aureus', 'herpes simplex', 'tinea pedis', 'lice'],
          w: ['Right. The class slide shows impetigo from Staphylococcus aureus.', 'Herpes simplex is a virus that causes herpes.', 'Tinea pedis is athlete\'s foot, a fungus.', 'Lice are insects that cause pediculosis.'] },
        { q: 'A person keeps getting small clusters of blisters on the lip that go away and come back. What is it?', c: ['herpes (cold sore)', 'wart', 'boil', 'urticaria'],
          w: ['Right. Herpes, usually the herpes simplex virus, causes recurring clusters of vesicles.', 'A wart is a single flesh-colored, raised bump.', 'A boil is a bacterial infection of a hair follicle.', 'Urticaria is an allergic reaction with red, raised patches.'] },
        { q: 'What causes a wart?', c: ['a virus', 'bacteria', 'a fungus', 'an allergen'],
          w: ['Right. A wart is a flesh-colored, raised area caused by a viral infection.', 'Bacteria cause boils, carbuncles, and impetigo.', 'A fungus causes athlete\'s foot.', 'Allergens cause dermatitis, eczema, and hives.'] },
        { q: 'A swimmer has itchy, cracked skin between the toes. It is caused by a fungus. What is it?', c: ['athlete\'s foot (tinea pedis)', 'scabies', 'psoriasis', 'impetigo'],
          w: ['Right. Athlete\'s foot (tinea pedis) is a fungus infection of the toes and soles.', 'Scabies is caused by mites.', 'Psoriasis is a chronic disease, not a fungus.', 'Impetigo is caused by bacteria.'] },
        { q: 'What is pediculosis?', c: ['an infestation of lice', 'an infestation of mites', 'a fungus on the feet', 'a viral rash'],
          w: ['Right. Pediculosis is a lice infestation.', 'Mites cause scabies.', 'A fungus on the feet is athlete\'s foot.', 'Viral skin problems in the notes are herpes and warts.'] },
        { q: 'What causes scabies?', c: ['mites', 'lice', 'bacteria', 'a fungus'],
          w: ['Right. Scabies is an infestation of mites.', 'Lice cause pediculosis.', 'Bacteria cause boils, carbuncles, and impetigo.', 'A fungus causes athlete\'s foot.'] },
        { q: 'Acne is a disease of which glands?', c: ['sebaceous glands', 'eccrine sweat glands', 'apocrine sweat glands', 'melanocytes'],
          w: ['Right. Acne is a sebaceous (oil) gland disease with blackheads and pimples.', 'Eccrine glands make watery sweat. Acne is an oil gland problem.', 'Apocrine glands cause odor, not acne.', 'Melanocytes are pigment cells, not glands.'] },
        { q: 'Overactive sebaceous glands cause greasy skin and dandruff. What is this called?', c: ['seborrhea', 'psoriasis', 'eczema', 'alopecia'],
          w: ['Right. Seborrhea is hyperactivity of the sebaceous glands.', 'Psoriasis is red patches with silvery scales.', 'Eczema is an itchy, blistering, scaly rash.', 'Alopecia is baldness.'] },
        { q: 'Which chronic skin disease has red patches covered with silvery scales?', c: ['psoriasis', 'eczema', 'impetigo', 'urticaria'],
          w: ['Right. Psoriasis: chronic, red patches, silvery scales.', 'Eczema itches, blisters, and scales, but the notes don\'t describe silvery scales.', 'Impetigo has honey-colored crusts and is contagious.', 'Urticaria (hives) is red, raised patches from an allergy.'] },
        { q: 'Which pair are both caused by parasites?', c: ['pediculosis and scabies', 'warts and herpes', 'boils and carbuncles', 'acne and seborrhea'],
          w: ['Right. Lice (pediculosis) and mites (scabies) are parasites.', 'Warts and herpes are caused by viruses.', 'Boils and carbuncles are caused by bacteria.', 'Acne and seborrhea are sebaceous gland problems.'] },
        { q: 'Which condition is shown?', c: ['acne', 'herpes (cold sore)', 'boil (furuncle)', 'urticaria (hives)'], pic: 'conditions', hl: 'acne',
          w: ['Right. Blackheads and pimples are acne.', 'A cold sore is a cluster of small blisters on the lip.', 'A boil is one large, deep, pus-filled bump.', 'Hives are smooth, raised red patches.'] },
        { q: 'Which condition is shown?', c: ['psoriasis', 'eczema', 'impetigo', 'athlete\'s foot (tinea pedis)'], pic: 'conditions', hl: 'psoriasis',
          w: ['Right. Red patches covered with silvery scales are psoriasis.', 'Eczema is an itchy, cracked, scaly rash, without the thick silvery scales.', 'Impetigo has honey-colored crusts.', 'Athlete\'s foot is between the toes.'] },
        { q: 'Which condition is shown?', c: ['impetigo', 'psoriasis', 'wart', 'acne'], pic: 'conditions', hl: 'impetigo',
          w: ['Right. Honey-colored crusts over broken pustules are impetigo.', 'Psoriasis has silvery scales, not honey-colored crusts.', 'A wart is a single raised, bumpy growth.', 'Acne is blackheads and pimples.'] },
        { q: 'Which condition is shown?', c: ['wart', 'boil (furuncle)', 'callus', 'urticaria (hives)'], pic: 'conditions', hl: 'wart',
          w: ['Right. A flesh-colored, raised, bumpy growth is a wart (viral).', 'A boil is a red, swollen bump with pus.', 'A callus is a flat area of thick, hard skin.', 'Hives are smooth, red, raised patches.'] },
        { q: 'Which condition is shown?', c: ['scabies', 'pediculosis (lice)', 'acne', 'herpes (cold sore)'], pic: 'conditions', hl: 'scabies',
          w: ['Right. Tiny mites and their trails in the skin are scabies.', 'Lice live on hair, not in tunnels in the skin.', 'Acne is blackheads and pimples.', 'A cold sore is a cluster of blisters on the lip.'] }
      ],
      vocab: [
        ['dermatitis', 'inflammation of the skin, usually from a chemical toxin'],
        ['eczema', 'noncontagious rash that itches, blisters, and scales'],
        ['urticaria', 'hives; allergic reaction with reddish, raised patches'],
        ['boil', 'furuncle; bacterial infection starting in a hair follicle'],
        ['carbuncle', 'bacterial infection like a boil that spread into subcutaneous tissue'],
        ['impetigo', 'contagious bacterial infection; pustules that crust over'],
        ['herpes', 'viral infection; clusters of blisters that keep coming back'],
        ['wart', 'flesh-colored, raised bump caused by a virus'],
        ["athlete's foot", 'tinea pedis; fungus infection of the toes and soles'],
        ['pediculosis', 'infestation of lice'],
        ['scabies', 'infestation of mites'],
        ['acne', 'sebaceous gland disease; blackheads and pimples'],
        ['seborrhea', 'overactive sebaceous glands; greasy skin and dandruff'],
        ['psoriasis', 'chronic disease; red patches with silvery scales']
      ],
      life: [
        ['boil', 'img/c/boil.jpg', 1000, 1000, 'A <b>boil</b> (furuncle): bacteria got into a <b>hair follicle</b>. If it spreads into the subcutaneous tissue, it is a <b>carbuncle</b>.'],
        ['head-lice', 'img/c/head-lice.jpg', 1000, 1000, '<b>Pediculosis</b>: an infestation of <b>lice</b>, a parasite.'],
        ['scabies', 'img/c/scabies.jpg', 1000, 1000, '<b>Scabies</b>: an infestation of <b>mites</b>, a parasite.']
      ]
    },
    {
      id: 'burncancer',
      name: 'Burns and skin cancer',
      emoji: '🔥', color: '#9d0208',
      blurb: 'Burn degrees, the rule of nines, critical burns, the 3 skin cancers, and ABCDE.',
      notes: [
        { h: 'Burns', b: [
          'A burn is tissue damage and cell death caused by <b>heat</b> (fire), <b>electricity</b>, <b>UV radiation</b> (sunburn), or <b>chemicals</b> (acids).',
          'Dangers: <b>dehydration</b> (fluid seeps out of the burned area), <b>electrolyte imbalance</b> (can lead to kidney shutdown), and <b>circulatory shock</b> (low blood volume).',
          'Treatment, in order: <b>first</b> replace lost fluids, <b>second</b> protect from infection (bacteria and fungi invade dead tissue, and the immune system is weakened).'
        ] },
        { h: 'Burn degrees', b: [
          '<b>First-degree</b>: only the <b>epidermis</b> is damaged. Red and swollen. Short-term pain. Heals (regenerates) in 2-3 days.',
          '<b>Second-degree</b>: epidermis and <b>upper dermis</b>. Red with <b>blisters</b>. <b>Very painful</b>. Can regenerate; no scar if it doesn\'t get infected.',
          '<b>Third-degree</b>: the <b>entire skin</b> is destroyed. Gray-white or black. <b>Not painful</b>, because the nerve tissue is destroyed. Can\'t regenerate: needs <b>skin grafts</b>.',
          'Can fix itself: 1st and 2nd degree. Can\'t: 3rd degree.'
        ] },
        { h: 'Rule of nines', b: [
          'A quick way to estimate how much of the body is burned.',
          'The body is split into <b>11 areas</b>, each about <b>9%</b>.',
          'Whole arm (front and back) = <b>9%</b>. Whole leg (front and back) = <b>18%</b>.',
          'Front of the torso = <b>18%</b>. Back of the torso = <b>18%</b>.',
          'Example: both arms = 9% + 9% = <b>18%</b>.'
        ] },
        { h: 'When is a burn critical?', b: [
          'Over <b>25%</b> of the body has <b>2nd-degree</b> burns.',
          'Over <b>10%</b> of the body has <b>3rd-degree</b> burns.',
          '<b>3rd-degree burns on the face, hands, or feet</b>.',
          'Face burns are dangerous because the <b>airway</b> may be burned. Burns over <b>joints</b> can limit movement because of scar tissue.',
          'Example: 2nd-degree burns on both arms = 18%. That is under 25%, so <b>not critical</b>.'
        ] },
        { h: 'Skin cancer', b: [
          'Cancer is an abnormal mass of cells. <b>Benign</b> = does not spread. <b>Malignant</b> = <b>metastasizes</b> (moves) to other parts of the body.',
          '<b>Basal cell carcinoma</b>: <b>most common</b> and <b>least malignant</b>. Starts in the <b>stratum basale</b> (the deepest layer of the epidermis). Its cells stop making keratin and invade the dermis and hypodermis. Highest survival rate; early removal gives a good chance of cure.',
          '<b>Squamous cell carcinoma</b>: starts in the <b>stratum spinosum</b>. Spreads to <b>lymph nodes</b>. Early removal gives a good chance of cure.',
          '<b>Malignant melanoma</b>: <b>most deadly</b>. Cancer of the <b>melanocytes</b> (pigment-making cells). Spreads fast through lymph and blood vessels. About 50% survival; early detection helps. Checked with the <b>ABCDE rule</b>.'
        ] },
        { h: 'The ABCDE rule (melanoma warning signs)', b: [
          '<b>A = Asymmetry</b>: normal moles are symmetrical. A warning mole\'s halves don\'t match.',
          '<b>B = Border</b>: blurry or jagged edges.',
          '<b>C = Color</b>: more than one color or shade (or it gets lighter or darker).',
          '<b>D = Diameter</b>: bigger than a pencil eraser (about ¼ inch or 6 mm).',
          '<b>E = Evolving</b>: the mole changes over time. It may change in size, shape, or color, or start to itch or bleed.',
          'Heads up: your class slides say E stands for <b>Elevation</b> (a raised spot). Most doctors now use E for <b>Evolving</b>, and a mole that becomes raised is one kind of change.',
          'So a mole that is smooth-bordered, one color, round, and smaller than a pencil eraser is <b>not</b> a warning sign.'
        ] }
      ],
      pics: { 
        burns: {
          img: 'img/c/burns-r2.jpg', w: 1536, h: 730, name: 'Burns: first, second, and third degree',
          spots: [
            ['first', 'M130,162 L143,162 L149,168 L230,162 L352,167 L357,162 L371,162 L387,171 L451,174 L499,186 L497,485 L501,553 L497,566 L501,585 L497,605 L483,627 L421,698 L69,692 L18,686 L13,657 L18,638 L13,627 L17,556 L11,275 L22,253 L53,217 L99,179 L122,171 Z'],
            ['second', 'M641,162 L882,162 L896,169 L961,173 L1011,187 L1009,536 L1013,551 L1008,566 L1012,590 L1007,609 L983,643 L931,699 L588,693 L541,690 L527,684 L524,647 L528,638 L523,627 L528,558 L523,481 L523,270 L542,239 L588,194 L608,178 Z'],
            ['third', 'M1157,162 L1336,162 L1345,166 L1372,163 L1413,171 L1435,168 L1450,175 L1473,173 L1515,181 L1525,187 L1521,442 L1525,512 L1525,556 L1521,566 L1525,588 L1522,604 L1511,623 L1446,698 L1102,693 L1043,686 L1038,659 L1042,637 L1037,625 L1042,603 L1039,593 L1043,556 L1036,275 L1046,252 L1081,213 L1111,186 Z'],
            ['blister', 'M678,277 L686,286 L697,285 L703,277 L710,285 L721,283 L725,286 L763,284 L771,277 L777,284 L785,280 L791,285 L812,282 L827,290 L853,287 L858,294 L887,302 L896,308 L851,311 L807,333 L785,339 L734,340 L665,318 L629,312 L620,314 L605,309 L650,279 L647,286 L656,292 L673,287 L679,281 Z']
          ],
          parts: {
            first: ['first-degree burn', 'only the epidermis is damaged; red and swollen; heals in 2-3 days'],
            second: ['second-degree burn', 'epidermis and upper dermis damaged; red, blisters, painful'],
            third: ['third-degree burn', 'whole skin destroyed; gray-white or black; not painful; needs skin grafts'],
            blister: ['blister', 'fluid collects between the epidermis and dermis']
          }
        }, 
        cancerblock: {
          img: 'img/c/skin-cancers.jpg', w: 1400, h: 612, name: 'The 3 skin cancers (cut view)',
          spots: [
            ['basal', 'M250,258 L330,165 L420,122 L500,140 L538,185 L538,556 L250,556 Z'],
            ['squam', 'M540,258 L600,175 L680,128 L780,140 L822,185 L822,556 L540,556 Z'],
            ['melan', 'M824,258 L890,150 L960,118 L1060,125 L1146,170 L1146,556 L824,556 Z']
          ],
          parts: {
            basal: ['basal cell carcinoma', 'most common, least malignant; starts in the stratum basale'],
            squam: ['squamous cell carcinoma', 'starts in the stratum spinosum; can spread to lymph nodes'],
            melan: ['malignant melanoma', 'cancer of melanocytes; most deadly; spreads fast']
          }
        }, 
        cancersurface: {
          img: 'img/c/skin-cancers-surface.jpg', w: 1400, h: 612, name: 'The 3 skin cancers (on the skin)',
          spots: [
            ['basal', 'M18,105 L464,105 L464,512 L18,512 Z'],
            ['squam', 'M494,105 L927,105 L927,512 L494,512 Z'],
            ['melan', 'M952,105 L1378,105 L1378,512 L952,512 Z']
          ],
          parts: {
            basal: ['basal cell carcinoma', 'shiny, pearly bump; most common, least malignant'],
            squam: ['squamous cell carcinoma', 'rough, scaly, crusty patch; can spread to lymph nodes'],
            melan: ['malignant melanoma', 'dark spot, uneven shape and color; most deadly']
          }
        }, 
        abcde: {
          img: 'img/c/abcde.jpg', w: 1400, h: 875, name: 'ABCDE warning signs of melanoma',
          spots: [
            ['asym', 'M70,31 L1343,31 L1343,192 L70,192 Z'],
            ['border', 'M70,210 L1343,210 L1343,363 L70,363 Z'],
            ['color', 'M70,385 L1343,385 L1343,525 L70,525 Z'],
            ['diam', 'M70,547 L1343,547 L1343,696 L70,696 Z'],
            ['evolve', 'M70,713 L1343,713 L1343,853 L70,853 Z']
          ],
          parts: {
            asym: ['A: asymmetry', 'the two halves of the mole do not match'],
            border: ['B: border', 'blurry or jagged edges'],
            color: ['C: color', 'more than one color or shade'],
            diam: ['D: diameter', 'bigger than a pencil eraser (about 6 mm)'],
            evolve: ['E: evolving', 'the mole changes over time in size, shape, or color, or starts to itch or bleed']
          }
        },
        molecheck: {
          img: 'img/c/mole-check.jpg', w: 1400, h: 875, name: 'Normal moles and warning-sign moles on five skin tones',
          spots: [
            ['normal', 'M9,57 L1391,57 L1391,416 L9,416 Z'],
            ['warn', 'M9,459 L1391,459 L1391,818 L9,818 Z']
          ],
          parts: {
            normal: ['normal moles', 'round, one even color, smooth edges, small, and not changing'],
            warn: ['moles with melanoma warning signs', 'uneven shape, jagged border, more than one color, bigger, or changing over time (evolving): see a doctor (ABCDE)']
          }
        } },
      q: [
        { q: 'The glowing row shows moles with uneven shapes, jagged edges, several colors, and large sizes. What are they?', c: ['moles with melanoma warning signs (ABCDE)', 'normal, harmless moles', 'basal cell carcinoma', 'second-degree burns'], pic: 'molecheck', hl: 'warn',
          w: ['Right. Asymmetry, border, color, and diameter are the ABCDE warning signs of melanoma, on every skin tone.', 'Normal moles are round, one even color, with smooth edges.', 'Basal cell carcinoma is a shiny, pearly bump, not a dark, uneven mole.', 'A burn is damage from heat, chemicals, electricity, or radiation, not a mole.'] },
        { q: 'The glowing row shows round, small moles that are one even color with smooth edges. What are they?', c: ['normal moles', 'moles with melanoma warning signs', 'malignant melanoma', 'squamous cell carcinoma'], pic: 'molecheck', hl: 'normal',
          w: ['Right. Round, even color, smooth border, and small: none of the ABCDE warning signs.', 'Warning-sign moles are uneven, jagged, multicolored, or large.', 'Melanoma shows the ABCDE warning signs; these moles show none.', 'Squamous cell carcinoma is a rough, scaly, crusty patch.'] },
        { q: 'A worker spills acid on his arm, and the skin is damaged. What caused this burn?', c: ['a chemical', 'heat', 'electricity', 'UV radiation'],
          w: ['Right. Acids are chemicals, one of the four causes of burns.', 'Heat (fire) is a cause of burns, but this burn came from acid.', 'Electricity is a cause of burns, but this burn came from acid.', 'UV radiation causes sunburn, not acid burns.'] },
        { q: 'A burn patient loses lots of fluid through the burned skin. What is the FIRST treatment?', c: ['replace the lost fluids', 'skin grafts', 'protect from infection', 'apply ice'],
          w: ['Right. First replace lost fluids; second protect from infection.', 'Skin grafts are for third-degree burns, but fluid comes first.', 'Protecting from infection is the second step.', 'The notes don\'t list ice as a burn treatment step.'] },
        { q: 'Which burn damages only the epidermis and is red and swollen?', c: ['first-degree', 'second-degree', 'third-degree', 'critical burn'],
          w: ['Right. First-degree burns damage only the epidermis.', 'Second-degree burns go into the upper dermis and blister.', 'Third-degree burns destroy the whole skin.', 'A critical burn depends on how much of the body is burned, not just this description.'] },
        { q: 'Which burn results in blisters and is extremely painful?', c: ['second-degree', 'first-degree', 'third-degree', 'a sunburn that heals in 2 days'],
          w: ['Right. Second-degree burns damage the epidermis and upper dermis, cause blisters, and are very painful.', 'First-degree burns are red and swollen, without blisters.', 'Third-degree burns are not painful because the nerves are destroyed.', 'A sunburn that heals in 2-3 days is first-degree.'] },
        { q: 'Why is a third-degree burn NOT painful?', c: ['the nerve tissue is destroyed', 'the blisters numb it', 'melanin blocks pain', 'it only affects the epidermis'],
          w: ['Right. The whole skin is destroyed, including the nerve endings, so there is no pain there.', 'Third-degree burns don\'t blister. Second-degree burns do.', 'Melanin blocks UV, not pain.', 'A burn of only the epidermis is first-degree.'] },
        { q: 'A firefighter\'s burn is gray-white and charred, through the full thickness of the skin. What will it need?', c: ['skin grafts', 'nothing; it heals in 2-3 days', 'only a bandage for the blister', 'sunscreen'],
          w: ['Right. Third-degree burns can\'t regenerate, so skin grafts are needed.', 'Only first-degree burns heal in 2-3 days.', 'Blisters go with second-degree burns. This is third-degree.', 'Sunscreen prevents sunburn. It can\'t fix a third-degree burn.'] },
        { q: 'Using the rule of nines, how much of the body is one whole arm?', c: ['9%', '18%', '1%', '27%'],
          w: ['Right. One whole arm (front and back) is 9%.', '18% is one whole leg, or the front or back of the torso.', '1% is too small for an arm.', '27% is three times too much.'] },
        { q: 'Using the rule of nines, how much of the body is one whole leg?', c: ['18%', '9%', '36%', '4.5%'],
          w: ['Right. One whole leg (front and back) is 18%.', '9% is one whole arm.', '36% is both legs.', '4.5% is too small for a whole leg.'] },
        { q: 'A person has 2nd-degree burns on both arms. What percent is burned, and is it critical?', c: ['18%; not critical', '9%; not critical', '18%; critical', '36%; critical'],
          w: ['Right. 9% + 9% = 18%. Critical needs over 25% with 2nd-degree burns, so no.', 'Each arm is 9%, so both arms are 18%.', '18% is right, but 2nd-degree burns must cover over 25% to be critical.', 'Both arms are 18%, not 36%.'] },
        { q: 'A person has 2nd-degree burns on both arms and the front of the torso. Is this critical?', c: ['yes: 9 + 9 + 18 = 36%, which is over 25%', 'no: it is only 18%', 'no: only 3rd-degree burns can be critical', 'yes: but only because arms are joints'],
          w: ['Right. 36% of the body with 2nd-degree burns is over 25%, so it is critical.', 'The front of the torso adds 18% more, so the total is 36%.', '2nd-degree burns over 25% of the body are critical too.', 'Joint burns can limit movement, but the reason here is the 36% total.'] },
        { q: 'Which of these burns is critical?', c: ['a 3rd-degree burn on the hand', 'a 1st-degree sunburn on the back', 'a 2nd-degree burn on one arm (9%)', 'a 3rd-degree burn on 5% of the leg'],
          w: ['Right. 3rd-degree burns of the face, hands, or feet are always critical.', 'First-degree burns aren\'t in the critical list, even if large.', '2nd-degree burns must cover over 25% to be critical.', '3rd-degree burns must cover over 10%, unless they are on the face, hands, or feet.'] },
        { q: 'Why are burns on the face especially dangerous?', c: ['the airway may be burned', 'the face has no epidermis', 'the face has no blood vessels', 'face burns always become melanoma'],
          w: ['Right. Facial burns can mean burned airways, which makes breathing hard.', 'The face has an epidermis like all skin.', 'The face has plenty of blood vessels.', 'Burns do not always become melanoma.'] },
        { q: 'What is the difference between a benign and a malignant tumor?', c: ['malignant tumors metastasize (spread); benign ones don\'t', 'benign tumors spread; malignant ones don\'t', 'benign tumors are always skin cancer', 'malignant tumors are never dangerous'],
          w: ['Right. Malignant = moves to other parts of the body. Benign = does not spread.', 'This is backwards.', 'Benign means it does not spread. It is not a type of skin cancer.', 'Malignant tumors are the dangerous ones because they spread.'] },
        { q: 'Which skin cancer is the most common and least malignant?', c: ['basal cell carcinoma', 'squamous cell carcinoma', 'malignant melanoma', 'impetigo'],
          w: ['Right. Basal cell carcinoma is the most common and least malignant.', 'Squamous cell carcinoma is more dangerous; it spreads to lymph nodes.', 'Malignant melanoma is the most deadly.', 'Impetigo is a bacterial infection, not cancer.'] },
        { q: 'Which cancer starts in the deepest layer of the epidermis?', c: ['basal cell carcinoma', 'squamous cell carcinoma', 'malignant melanoma', 'decubitus ulcer'],
          w: ['Right. Basal cell carcinoma arises from the stratum basale.', 'Squamous cell carcinoma arises from the stratum spinosum.', 'Melanoma is cancer of the melanocytes. The review answer for "deepest layer" is basal cell.', 'A decubitus ulcer is a bed sore, not cancer.'] },
        { q: 'Which cancer is formed from the pigment-producing cells?', c: ['malignant melanoma', 'basal cell carcinoma', 'squamous cell carcinoma', 'vitiligo'],
          w: ['Right. Melanoma is cancer of the melanocytes, the pigment cells.', 'Basal cell carcinoma comes from stratum basale cells, not the pigment cells.', 'Squamous cell carcinoma comes from the stratum spinosum.', 'Vitiligo is loss of color, not cancer.'] },
        { q: 'Which type of skin cancer has the highest survival rate?', c: ['basal cell carcinoma', 'malignant melanoma', 'squamous cell carcinoma', 'they are all the same'],
          w: ['Right. Basal cell carcinoma is the least malignant, so it has the highest survival rate.', 'Melanoma is the most deadly, with about 50% survival.', 'Squamous cell carcinoma can spread to lymph nodes, so it is more dangerous than basal cell.', 'They are very different. Basal cell is the least dangerous; melanoma the most.'] },
        { q: 'A mole is bigger than a pencil eraser. Which ABCDE warning sign is this?', c: ['D: diameter', 'A: asymmetry', 'B: border', 'C: color'],
          w: ['Right. D = diameter: larger than a pencil eraser (about 6 mm).', 'Asymmetry means the two halves don\'t match.', 'Border means blurry or jagged edges.', 'Color means more than one color.'] },
        { q: 'A mole has varied colors all through it. Is this a warning sign?', c: ['yes: C, more than one color', 'no: color doesn\'t matter', 'no: only size matters', 'yes: but only if it is round'],
          w: ['Right. The review says varied color throughout a mole = yes, a warning sign.', 'Color does matter; it is the C in ABCDE.', 'Size is only one of five signs.', 'Being round (symmetrical) is actually normal. Varied color alone is a warning sign.'] },
        { q: 'Which mole is normal (no warning signs)?', c: ['round, one color, smooth border, smaller than a pencil eraser', 'two halves that don\'t match', 'jagged, blurry edges', 'several shades of brown and black'],
          w: ['Right. Symmetrical, one color, smooth border, and small are all normal.', 'Halves that don\'t match = A, asymmetry, a warning sign.', 'Jagged, blurry edges = B, border, a warning sign.', 'Several colors = C, color, a warning sign.'] },
        { q: 'What does E stand for in ABCDE?', c: ['evolving: the mole changes over time', 'eraser', 'epidermis', 'eczema'],
          w: ['Right. E = evolving: the mole changes in size, shape, or color, or starts to itch or bleed. (Your class slides say elevation, a raised spot. Becoming raised is one kind of change.)', 'The pencil eraser is used to judge D, diameter.', 'The epidermis is a skin layer, not an ABCDE letter.', 'Eczema is a rash, not an ABCDE letter.'] },
        { q: 'Which burn is shown glowing?', c: ['second-degree burn', 'first-degree burn', 'third-degree burn', 'blister only'], pic: 'burns', hl: 'second',
          w: ['Right. Damage into the upper dermis with a fluid blister = second-degree.', 'A first-degree burn is red in the epidermis only, without a blister.', 'A third-degree burn is charred black or gray-white through the whole skin.', 'The blister is part of it, but the whole block shows a second-degree burn.'] },
        { q: 'Which skin cancer is glowing?', c: ['basal cell carcinoma', 'squamous cell carcinoma', 'malignant melanoma', 'wart'], pic: 'cancersurface', hl: 'basal',
          w: ['Right. A shiny, pearly pink bump with tiny blood vessels is basal cell carcinoma.', 'Squamous cell carcinoma is a rough, scaly, crusty red patch.', 'Melanoma is a dark spot with uneven shape and colors.', 'A wart is a flesh-colored bump from a virus, not shiny and pearly.'] },
        { q: 'Which skin cancer is glowing?', c: ['squamous cell carcinoma', 'basal cell carcinoma', 'malignant melanoma', 'psoriasis'], pic: 'cancerblock', hl: 'squam',
          w: ['Right. The rough, scaly, crusty red patch is squamous cell carcinoma.', 'Basal cell carcinoma is a smooth, pearly bump.', 'Melanoma is dark brown and black.', 'Psoriasis is a chronic disease with silvery scales, not a cancer.'] },
        { q: 'Which ABCDE row is glowing?', c: ['A: asymmetry', 'B: border', 'C: color', 'D: diameter'], pic: 'abcde', hl: 'asym',
          w: ['Right. These moles are lopsided: the two halves don\'t match.', 'Border shows blurry, ragged edges.', 'Color shows several shades in one mole.', 'Diameter shows moles bigger than a pencil eraser.'] }
      ],
      vocab: [
        ['first-degree burn', 'only the epidermis; red, swollen; heals in 2-3 days'],
        ['second-degree burn', 'epidermis and upper dermis; blisters; very painful; can regenerate'],
        ['third-degree burn', 'whole skin destroyed; gray-white or black; not painful; needs skin grafts'],
        ['rule of nines', 'estimates burn size: 11 areas of about 9% each'],
        ['circulatory shock', 'not enough blood circulating because of low blood volume'],
        ['skin graft', 'healthy skin moved to cover a third-degree burn'],
        ['benign', 'does not spread'],
        ['malignant', 'spreads (metastasizes) to other parts of the body'],
        ['metastasize', 'to spread to other parts of the body'],
        ['basal cell carcinoma', 'most common, least malignant skin cancer; from the stratum basale'],
        ['squamous cell carcinoma', 'skin cancer from the stratum spinosum; spreads to lymph nodes'],
        ['malignant melanoma', 'most deadly skin cancer; cancer of melanocytes'],
        ['ABCDE rule', 'asymmetry, border, color, diameter, evolving: melanoma warning signs']
      ],
      life: [
        ['molecheck', 'img/c/mole-check.jpg', 1400, 875, '<b>Normal or a warning sign?</b> Top row: normal moles (round, one even color, smooth edges, small). Bottom row: moles with the <b>ABCDE</b> warning signs. Melanoma can happen on any skin tone, so check every skin tone the same way.'],
        ['abcde', 'img/c/abcde.jpg', 1400, 875, 'The <b>ABCDE</b> warning signs on five skin tones: <b>A</b>symmetry, <b>B</b>order, <b>C</b>olor, <b>D</b>iameter (bigger than a pencil eraser), and <b>E</b>volving (the mole grows and changes over time). Your class slides say E = elevation; a mole that becomes raised is one kind of change.']
      ]
    }
  ],
  mixups: [
    { id: 'strataorder', sec: 'strata',
      title: 'The 5 strata: top to bottom',
      a: ['stratum corneum', 'the TOP stratum: fully dead, keratin-filled cells that flake off'],
      b: ['stratum basale', 'the BOTTOM stratum: living cells doing mitosis; has melanocytes'],
      trick: 'Top to bottom: <b>C</b>razy <b>L</b>ittle <b>G</b>reen <b>S</b>pace <b>B</b>easts = <b>C</b>orneum, <b>L</b>ucidum, <b>G</b>ranulosum, <b>S</b>pinosum, <b>B</b>asale. Name clues: <b>corn</b>eum is tough like a corn, <b>luc</b>idum lets light through (palms and soles only), <b>gran</b>ulosum has granules, <b>spin</b>osum is spiny, <b>bas</b>ale is the base that makes new cells.',
      q: [
        { q: 'Which stratum is on the very top of the epidermis?', c: ['stratum corneum', 'stratum basale', 'stratum lucidum', 'stratum spinosum'],
          w: ['Right. Crazy is first: corneum is on top.', 'The stratum basale is the bottom (Beasts is last).', 'The stratum lucidum is second, just under the corneum.', 'The stratum spinosum is fourth, just above the basale.'] },
        { q: 'Which stratum is the deepest, sitting on the basement membrane?', c: ['stratum basale', 'stratum corneum', 'stratum granulosum', 'stratum lucidum'],
          w: ['Right. Basale = base. It sits on the basement membrane.', 'The stratum corneum is the top layer.', 'The stratum granulosum is in the middle (third).', 'The stratum lucidum is second from the top.'] },
        { q: 'Which stratum comes right after the stratum lucidum, going down?', c: ['stratum granulosum', 'stratum spinosum', 'stratum basale', 'stratum corneum'],
          w: ['Right. Crazy Little Green: corneum, lucidum, granulosum.', 'Spinosum comes after granulosum (Space comes after Green).', 'Basale is the last one.', 'Corneum is above the lucidum, not below.'] },
        { q: 'Which stratum is most mitotically active?', c: ['stratum basale', 'stratum corneum', 'stratum lucidum', 'stratum granulosum'],
          w: ['Right. The base makes the new cells by mitosis.', 'The corneum is dead. Dead cells can\'t divide.', 'The lucidum is dead, clear cells.', 'The granulosum is dying cells.'] },
        { q: 'Which stratum is found only in the palms and soles?', c: ['stratum lucidum', 'stratum corneum', 'stratum basale', 'stratum spinosum'],
          w: ['Right. The clear lucidum is only in thick skin.', 'The corneum is in all skin.', 'The basale is in all skin.', 'The spinosum is in all skin.'] },
        { q: 'A cell is born in one stratum and dies as it moves up. Which order does it travel?', c: ['basale, spinosum, granulosum, lucidum, corneum', 'corneum, lucidum, granulosum, spinosum, basale', 'spinosum, basale, granulosum, corneum, lucidum', 'basale, granulosum, spinosum, corneum, lucidum'],
          w: ['Right. Cells start at the base and get pushed up to the top: Crazy Little Green Space Beasts read backwards.', 'This is the order from top to bottom, but cells move from bottom to top.', 'Cells are made in the basale, so it must come first.', 'Spinosum comes before granulosum, and lucidum comes before corneum.'] }
      ] },
    { id: 'spingran', sec: 'strata',
      title: 'Stratum spinosum vs stratum granulosum',
      a: ['stratum spinosum', 'many layers of LIVING, rounded cells; look spiny when dried out'],
      b: ['stratum granulosum', '3-5 layers of DYING, flattened cells filling with keratin granules'],
      trick: '<b>Spin</b>osum = <b>spin</b>y (still alive). <b>Gran</b>ulosum = <b>gran</b>ules (dying). Granulosum is higher up, closer to the dead corneum.',
      q: [
        { q: 'Which stratum has dying cells filling with granules of keratin?', c: ['stratum granulosum', 'stratum spinosum', 'stratum basale', 'stratum corneum'],
          w: ['Right. Granulosum = granules.', 'The spinosum cells are still living. The granule-filled dying cells are the granulosum.', 'The stratum basale is the single deepest row of living cells doing mitosis.', 'The stratum corneum is the top layer of fully dead, flat cells.'] },
        { q: 'Which stratum has living cells that look spiny when desiccated?', c: ['stratum spinosum', 'stratum granulosum', 'stratum basale', 'stratum corneum'],
          w: ['Right. Spinosum = spiny.', 'The granulosum has flattened, dying cells with granules, not spines.', 'The stratum basale is the single deepest row of living cells doing mitosis.', 'The stratum corneum is the top layer of fully dead, flat cells.'] },
        { q: 'Which of these two is closer to the surface?', c: ['stratum granulosum', 'stratum spinosum', 'stratum basale', 'stratum corneum'],
          w: ['Right. Green (granulosum) comes before Space (spinosum), so granulosum is higher.', 'The spinosum is deeper, just above the basale.', 'The stratum basale is the single deepest row of living cells doing mitosis.', 'The stratum corneum is the top layer of fully dead, flat cells.'] },
        { q: 'Which stratum has many layers of rounded cells with large nuclei?', c: ['stratum spinosum', 'stratum granulosum', 'stratum basale', 'stratum corneum'],
          w: ['Right. The spinosum is many layers of living, rounded cells with large nuclei.', 'The granulosum is only 3-5 layers of flattened, dying cells.', 'The stratum basale is the single deepest row of living cells doing mitosis.', 'The stratum corneum is the top layer of fully dead, flat cells.'] }
      ] },
    { id: 'epider', sec: 'skinfunc',
      title: 'Epidermis vs dermis',
      a: ['epidermis', 'thin, superficial layer; protection; avascular (no blood vessels)'],
      b: ['dermis', 'thick, deep layer; nourishment; vascular, with receptors and glands'],
      trick: '<b>Epi</b> means "on top of": the <b>epi</b>dermis sits on top of the dermis. The epidermis is "thin skin on top"; the dermis is the thick "engine room" underneath with the blood vessels, nerves, and glands.',
      q: [
        { q: 'Which layer has no blood vessels?', c: ['epidermis', 'dermis', 'hypodermis', 'stratum corneum'],
          w: ['Right. The epidermis is avascular. It is fed by the dermis.', 'The dermis is vascular. It feeds the epidermis.', 'The hypodermis is the fatty layer under the skin; it is not skin at all.', 'The stratum corneum is only the top stratum of the epidermis, made of dead cells.'] },
        { q: 'Which layer has two layers: papillary and reticular?', c: ['dermis', 'epidermis', 'hypodermis', 'stratum corneum'],
          w: ['Right. The dermis has the papillary and reticular layers.', 'The epidermis has strata (corneum through basale), not papillary and reticular layers.', 'The hypodermis is the fatty layer under the skin; it is not skin at all.', 'The stratum corneum is only the top stratum of the epidermis, made of dead cells.'] },
        { q: 'Which layer is made of stratified squamous keratinized epithelium?', c: ['epidermis', 'dermis', 'hypodermis', 'stratum corneum'],
          w: ['Right. The epidermis is keratinized stratified squamous epithelium.', 'The dermis is connective tissue (areolar and dense fibrous).', 'The hypodermis is the fatty layer under the skin; it is not skin at all.', 'The stratum corneum is only the top stratum of the epidermis, made of dead cells.'] },
        { q: 'Where are the sweat glands, oil glands, and Pacinian corpuscles?', c: ['dermis', 'epidermis', 'hypodermis', 'stratum corneum'],
          w: ['Right. Most accessory organs and receptors sit in the dermis.', 'The epidermis is thin epithelium. The glands and receptors are below, in the dermis.', 'The hypodermis is the fatty layer under the skin; it is not skin at all.', 'The stratum corneum is only the top stratum of the epidermis, made of dead cells.'] },
        { q: 'Which layer contains the melanocytes?', c: ['epidermis', 'dermis', 'hypodermis', 'stratum corneum'],
          w: ['Right. Melanocytes live in the stratum basale of the epidermis.', 'Melanocytes are in the epidermis, in the stratum basale, not the dermis.', 'The hypodermis is the fatty layer under the skin; it is not skin at all.', 'The stratum corneum is only the top stratum of the epidermis, made of dead cells.'] }
      ] },
    { id: 'meispac', sec: 'skinfunc',
      title: "Meissner's vs Pacinian corpuscles",
      a: ["Meissner's corpuscle", 'light touch; up high in the dermal papillae (papillary layer)'],
      b: ['Pacinian corpuscle', 'deep pressure; deep in the reticular layer'],
      trick: '<b>P</b>acinian = <b>P</b>ressure, and it sits dee<b>P</b>. <b>M</b>eissner\'s = a <b>M</b>ild touch, up near the top.',
      q: [
        { q: 'Which receptor senses deep pressure?', c: ['Pacinian corpuscle', "Meissner's corpuscle", 'nociceptor', 'thermoreceptor'],
          w: ['Right. Pacinian = Pressure.', "Meissner's corpuscles sense light touch, not deep pressure.", 'Nociceptors are bare nerve endings that sense pain.', 'Thermoreceptors sense heat or cold.'] },
        { q: 'Which receptor sits in the dermal papillae of the papillary layer?', c: ["Meissner's corpuscle", 'Pacinian corpuscle', 'nociceptor', 'thermoreceptor'],
          w: ["Right. Meissner's corpuscles sit high, in the papillae.", 'Pacinian corpuscles are deep, in the reticular layer.', 'Nociceptors are bare nerve endings that sense pain.', 'Thermoreceptors sense heat or cold.'] },
        { q: 'A feather brushes your arm and you feel it. Which receptor did that?', c: ["Meissner's corpuscle", 'Pacinian corpuscle', 'nociceptor', 'thermoreceptor'],
          w: ["Right. A feather is light touch: Meissner's.", 'Pacinian corpuscles need deep, firm pressure.', 'Nociceptors are bare nerve endings that sense pain.', 'Thermoreceptors sense heat or cold.'] },
        { q: 'Someone presses hard on your shoulder. Which receptor senses it?', c: ['Pacinian corpuscle', "Meissner's corpuscle", 'nociceptor', 'thermoreceptor'],
          w: ['Right. Firm, deep pressure is sensed by Pacinian corpuscles.', "Meissner's corpuscles sense light touch, near the surface.", 'Nociceptors are bare nerve endings that sense pain.', 'Thermoreceptors sense heat or cold.'] },
        { q: 'Which receptor is the large, onion-layered one deep in the skin?', c: ['Pacinian corpuscle', "Meissner's corpuscle", 'nociceptor', 'thermoreceptor'], pic: 'skinblock', hl: 'pacinian',
          w: ['Right. The big onion-layered capsule deep in the dermis is a Pacinian corpuscle.', "Meissner's corpuscles are small ovals up in the papillae.", 'Nociceptors are bare nerve endings that sense pain.', 'Thermoreceptors sense heat or cold.'] }
      ] },
    { id: 'eccapo', sec: 'hairnail',
      title: 'Eccrine vs apocrine sweat glands',
      a: ['eccrine sweat gland', 'all over the body from birth; duct opens at a pore; watery sweat that cools you'],
      b: ['apocrine sweat gland', 'armpit and groin only; active at puberty; empties into hair follicles; bacteria cause odor'],
      trick: '<b>E</b>ccrine = <b>E</b>verywhere (and from birth). <b>A</b>pocrine = <b>A</b>rmpits (and adolescence), and it is the one that smells.',
      q: [
        { q: 'Which sweat gland is found all over the body and works from birth?', c: ['eccrine', 'apocrine', 'sebaceous gland'],
          w: ['Right. Eccrine = Everywhere.', 'Apocrine glands are only in the armpit and groin, and turn on at puberty.', 'Sebaceous glands are oil glands, not sweat glands. They make sebum.'] },
        { q: 'Which sweat gland\'s duct empties into a hair follicle?', c: ['apocrine', 'eccrine', 'sebaceous gland'],
          w: ['Right. Apocrine ducts empty into hair follicles.', 'Eccrine ducts open straight onto the skin at a pore.', 'Sebaceous glands are oil glands, not sweat glands. They make sebum.'] },
        { q: 'Which sweat gland\'s main job is cooling the body?', c: ['eccrine', 'apocrine', 'sebaceous gland'],
          w: ['Right. Eccrine sweat lets heat escape and cools you.', 'Apocrine glands add oils and proteins; they are known for odor, not cooling.', 'Sebaceous glands are oil glands, not sweat glands. They make sebum.'] },
        { q: 'A 7th grader starts having body odor for the first time. Which glands just turned on?', c: ['apocrine', 'eccrine', 'sebaceous gland'],
          w: ['Right. Apocrine glands become active at puberty, and bacteria on their secretions cause odor.', 'Eccrine glands have worked since birth. They are not the new change at puberty.', 'Sebaceous glands are oil glands, not sweat glands. They make sebum.'] },
        { q: 'Which sweat gland makes mostly water plus wastes like salt and urea?', c: ['eccrine', 'apocrine', 'sebaceous gland'],
          w: ['Right. Eccrine sweat is mostly water and metabolic wastes.', 'Apocrine glands add oil, fatty acids, and proteins to their sweat.', 'Sebaceous glands are oil glands, not sweat glands. They make sebum.'] },
        { q: 'What is the glowing gland?', c: ['apocrine sweat gland', 'eccrine sweat gland', 'sebaceous gland'], pic: 'skinblock', hl: 'apocrine',
          w: ['Right. Its duct empties into the hair follicle, so it is an apocrine gland.', 'The eccrine gland\'s duct goes straight up to a pore on the surface (the blue one).', 'Sebaceous glands are oil glands, not sweat glands. They make sebum.'] }
      ] },
    { id: 'burndeg', sec: 'burncancer',
      title: 'Second-degree vs third-degree burns',
      a: ['second-degree burn', 'epidermis + upper dermis; red with blisters; very painful; can regenerate'],
      b: ['third-degree burn', 'whole skin destroyed; gray-white or black; NOT painful; needs skin grafts'],
      trick: 'Count the layers: <b>1st</b> = 1 layer (epidermis), <b>2nd</b> = into the 2nd layer (upper dermis) with blisters, <b>3rd</b> = all the way through. The worst one doesn\'t hurt, because the nerves are gone.',
      q: [
        { q: 'Which burn has blisters?', c: ['second-degree', 'third-degree', 'first-degree'],
          w: ['Right. Second-degree burns blister.', 'Third-degree burns are charred or gray-white, without blisters.', 'First-degree burns are red and swollen, without blisters.'] },
        { q: 'Which burn is not painful?', c: ['third-degree', 'second-degree', 'first-degree'],
          w: ['Right. The nerve tissue is destroyed, so there is no pain.', 'Second-degree burns are extremely painful.', 'First-degree burns cause temporary pain.'] },
        { q: 'Which burn needs skin grafts?', c: ['third-degree', 'second-degree', 'first-degree'],
          w: ['Right. Third-degree burns can\'t regenerate.', 'Second-degree burns can regenerate on their own.', 'First-degree burns heal in 2-3 days.'] },
        { q: 'Which burn damages the epidermis and upper dermis?', c: ['second-degree', 'third-degree', 'first-degree'],
          w: ['Right. Second-degree burns reach the upper dermis.', 'Third-degree burns destroy the entire skin.', 'First-degree burns damage only the epidermis.'] },
        { q: 'Which burn is gray-white or black?', c: ['third-degree', 'second-degree', 'first-degree'],
          w: ['Right. Third-degree burns look gray-white or charred black.', 'Second-degree burns are red with blisters.', 'First-degree burns are red and swollen.'] }
      ] },
    { id: 'boilcarb', sec: 'skinpath',
      title: 'Boil vs carbuncle',
      a: ['boil (furuncle)', 'bacterial infection that starts in a hair follicle'],
      b: ['carbuncle', 'like a boil, but the infection spread into the subcutaneous tissue'],
      trick: 'A <b>car</b>buncle is a boil that "drove" deeper, down into the subcutaneous tissue. Both are caused by <b>bacteria</b>.',
      q: [
        { q: 'Which infection starts when bacteria enter a hair follicle?', c: ['boil (furuncle)', 'carbuncle', 'impetigo', 'wart'],
          w: ['Right. A boil starts in a hair follicle.', 'A carbuncle is what happens when it spreads deeper, into the subcutaneous tissue.', 'Impetigo is a contagious bacterial infection with crusted pustules, not tied to one hair follicle.', 'A wart is a raised bump caused by a virus.'] },
        { q: 'Which infection has spread into the subcutaneous tissue?', c: ['carbuncle', 'boil (furuncle)', 'impetigo', 'wart'],
          w: ['Right. A carbuncle reaches the subcutaneous tissue.', 'A boil stays around the hair follicle.', 'Impetigo is a contagious bacterial infection with crusted pustules, not tied to one hair follicle.', 'A wart is a raised bump caused by a virus.'] },
        { q: 'What causes both boils and carbuncles?', c: ['bacteria', 'a virus', 'mites', 'a fungus'],
          w: ['Right. Both are bacterial infections.', 'Viruses cause herpes and warts.', 'Mites cause scabies.', 'A fungus causes athlete\'s foot.'] },
        { q: 'Which is another name for a boil?', c: ['furuncle', 'carbuncle', 'urticaria', 'tinea pedis'],
          w: ['Right. A boil is also called a furuncle.', 'A carbuncle is the deeper, spread-out version, not another name for a boil.', 'Urticaria is hives.', 'Tinea pedis is athlete\'s foot.'] }
      ] },
    { id: 'cancers', sec: 'burncancer',
      title: 'Basal cell carcinoma vs malignant melanoma',
      a: ['basal cell carcinoma', 'most common, least malignant; from the stratum basale; highest survival'],
      b: ['malignant melanoma', 'most deadly; cancer of melanocytes; spreads fast; check with ABCDE'],
      trick: '<b>B</b>asal = <b>B</b>ottom layer and <b>B</b>est chance (most common, least malignant). <b>M</b>elanoma = <b>M</b>elanocytes and <b>M</b>ost deadly. In between: <b>S</b>quamous = <b>S</b>pinosum, spreads to lymph nodes.',
      q: [
        { q: 'Which skin cancer is the most deadly?', c: ['malignant melanoma', 'basal cell carcinoma', 'squamous cell carcinoma'],
          w: ['Right. Melanoma spreads fast through lymph and blood vessels.', 'Basal cell carcinoma is the least malignant.', 'Squamous cell carcinoma can spread to lymph nodes, but melanoma is the most deadly.'] },
        { q: 'Which skin cancer is the most common?', c: ['basal cell carcinoma', 'malignant melanoma', 'squamous cell carcinoma'],
          w: ['Right. Basal cell carcinoma is the most common type.', 'Melanoma is the most deadly, not the most common.', 'Squamous cell carcinoma is not the most common in the notes. Basal cell is.'] },
        { q: 'Which skin cancer comes from melanocytes?', c: ['malignant melanoma', 'basal cell carcinoma', 'squamous cell carcinoma'],
          w: ['Right. Melanoma is cancer of the pigment-making melanocytes.', 'Basal cell carcinoma comes from stratum basale cells that stop making keratin.', 'Squamous cell carcinoma comes from the stratum spinosum.'] },
        { q: 'Which skin cancer starts in the stratum spinosum?', c: ['squamous cell carcinoma', 'basal cell carcinoma', 'malignant melanoma'],
          w: ['Right. Squamous = spinosum.', 'Basal cell carcinoma starts in the stratum basale.', 'Melanoma starts in the melanocytes.'] },
        { q: 'Doctors use the ABCDE rule to look for which cancer?', c: ['malignant melanoma', 'basal cell carcinoma', 'squamous cell carcinoma'],
          w: ['Right. ABCDE is the melanoma detection rule.', 'Basal cell carcinoma is not what ABCDE checks for in the notes.', 'Squamous cell carcinoma is not what ABCDE checks for in the notes.'] },
        { q: 'Which skin cancer is glowing?', c: ['malignant melanoma', 'basal cell carcinoma', 'squamous cell carcinoma'], pic: 'cancersurface', hl: 'melan',
          w: ['Right. A dark spot with an uneven shape and several shades is melanoma.', 'Basal cell carcinoma is a shiny, pearly pink bump.', 'Squamous cell carcinoma is a rough, scaly, crusty red patch.'] }
      ] }
  ],
  write: [
    { id: 'u2w1', sec: 'skinfunc', q: 'Name the three layers from the skin surface down, and give the main job of each. Which ones make up the "true" skin?',
      pts: [ { t: 'Epidermis: protection', k: ['epidermis', 'protect'] }, { t: 'Dermis: nourishment', k: ['dermis', 'nourish|blood|feed'] }, { t: 'Subcutaneous layer (hypodermis): insulation / fat', k: ['subcutaneous|hypodermis|sub-?q', 'insulat|fat|adipose'] }, { t: 'True skin = epidermis + dermis', k: ['true'] } ],
      model: 'The epidermis is the thin top layer that protects. The dermis is the thick layer under it that nourishes the skin with its blood vessels. The subcutaneous layer (hypodermis) is fat that insulates and anchors the skin. The true skin is only the epidermis and dermis; the subcutaneous layer is not skin.' },
    { id: 'u2w2', sec: 'strata', q: 'Name the five strata of the epidermis from superficial to deep, and tell one fact about the top layer and the bottom layer.',
      pts: [ { t: 'Correct order: corneum, lucidum, granulosum, spinosum, basale', k: ['corneum[\\s\\S]*lucidum[\\s\\S]*granulosum[\\s\\S]*spinosum[\\s\\S]*basale'] }, { t: 'Corneum: dead, keratin-filled, flakes off', k: ['dead|flake|kerat'] }, { t: 'Basale: living, mitosis, or melanocytes', k: ['mitosis|divid|melanocyte|living|new cells'] } ],
      model: 'From top to bottom: stratum corneum, stratum lucidum, stratum granulosum, stratum spinosum, and stratum basale (Crazy Little Green Space Beasts). The corneum is dead, keratin-filled cells that flake off. The basale is living cells that divide by mitosis, and it holds the melanocytes.' },
    { id: 'u2w3', sec: 'hairnail', q: 'Explain the difference between eccrine and apocrine sweat glands.',
      pts: [ { t: 'Eccrine: all over the body (from birth)', k: ['eccrine', 'all over|everywhere|whole body|most|birth'] }, { t: 'Apocrine: armpit/groin, turn on at puberty', k: ['apocrine', 'armpit|axilla|groin|genital|pubic|puberty'] }, { t: 'Eccrine opens at a pore and cools; apocrine empties into hair follicles', k: ['pore|cool|temperature|follicle'] } ],
      model: 'Eccrine sweat glands are all over the body and work from birth. Their ducts open at pores, and their watery sweat cools the body. Apocrine glands are only in the armpit and groin, turn on at puberty, and empty into hair follicles; bacteria feeding on their oily sweat cause odor.' },
    { id: 'u2w4', sec: 'burncancer', q: 'A person has 2nd-degree burns on both arms and the front of the torso. Use the rule of nines to find the percent burned, and explain whether the burn is critical.',
      pts: [ { t: 'Arms 9% each, front torso 18%', k: ['9', '18'] }, { t: 'Total 36%', k: ['36'] }, { t: 'Critical because over 25% with 2nd-degree burns', k: ['critical', '25'] } ],
      model: 'Each arm is 9% and the front of the torso is 18%, so 9 + 9 + 18 = 36% of the body is burned. A burn is critical when over 25% of the body has 2nd-degree burns, so this burn is critical.' },
    { id: 'u2w5', sec: 'burncancer', q: 'What does the ABCDE rule check for? Name what each letter stands for.',
      pts: [ { t: 'It checks for melanoma', k: ['melanoma'] }, { t: 'Asymmetry and border', k: ['asymmetr', 'border'] }, { t: 'Color and diameter', k: ['colou?r', 'diameter'] }, { t: 'Evolving (your slides: elevation)', k: ['evolv|elevat'] } ],
      model: 'The ABCDE rule checks moles for signs of malignant melanoma. A is asymmetry, B is border (blurry or jagged), C is color (more than one), D is diameter (bigger than a pencil eraser), and E is evolving (the mole changes in size, shape, or color over time). Our class slides say elevation; a mole that becomes raised is one kind of change.' }
  ]
});

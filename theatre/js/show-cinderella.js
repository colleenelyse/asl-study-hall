/* Rodgers + Hammerstein's Cinderella (Concord Theatricals acting edition, 2014 book by Douglas Carter Beane) — the show's outline for asl.cool/cinderella
   (Colleen 2026-12-01: "running a new script through this builder for use with general education students").
   Structure only: scenes, songs, characters and who is on stage when, worked out from the licensed script. The script's words are never stored here:
   they arrive when the teacher imports the PDF, and are saved encrypted. Page numbers are the script's printed page numbers. Story text is our own
   plain-language summary. Minutes are estimates; Teacher mode changes them, and loading the performance tracks fills in song lengths. */
window.DEFAULT_SHOW = {
  v: 1,
  id: 'cinderella',
  title: 'Cinderella',
  subtitle: 'Rodgers + Hammerstein’s Cinderella · Concord Theatricals',
  licenseNote: 'Performed under license from Concord Theatricals. Script lines and lyrics are for this cast only.',
  links: {},
  /* an open show (Colleen 2026-12-01: "none of this needs passwords. this is for general education students and a show i'm not directing…
     anyone to be able to access things, even without a @d204.lths.net email address"): this built-in cast password opens the show by itself,
     so nobody is asked for one; the teacher password is the only password, shared with anyone who will use the teacher tools */
  openCast: 'cinderella-open-to-all',
  afterSchool: true,      // an after-school club show: rehearsal days and times instead of a bell schedule, no class supports (2026-12-02)
  lowVoices: ['topher', 'sebastian', 'jeanmichel', 'pinkleton', 'knights', 'duke', 'earl', 'sam'],
  groups: [
    { id: 'leads', name: 'Leads' }, { id: 'family', name: 'Ella’s house' }, { id: 'palace', name: 'The palace' },
    { id: 'featured', name: 'Featured' }, { id: 'ensemble', name: 'Groups' }
  ],
  characters: [
    { id: 'ella', name: 'Ella', short: 'Ella', group: 'leads', color: '#4aa3df', aliases: ['ELLA', 'CINDERELLA'], desc: 'A kind young woman who lives with her stepmother and stepsisters and does all the work. She is clever and brave, and she cares about the people of the kingdom.' },
    { id: 'topher', name: 'Prince Topher', short: 'Topher', group: 'leads', color: '#c9302c', aliases: ['TOPHER', 'PRINCE TOPHER', 'PRINCE'], desc: 'The young prince. He is good-hearted but unsure of himself, and he does not yet know what is really happening in his own kingdom.' },
    { id: 'madame', name: 'Madame', short: 'Madame', group: 'family', color: '#6a1b9a', aliases: ['MADAME'], desc: 'Ella’s stepmother. Bossy, proud and funny. She wants one of her daughters to marry the prince.' },
    { id: 'gabrielle', name: 'Gabrielle', short: 'Gabrielle', group: 'family', color: '#e67e22', aliases: ['GABRIELLE'], desc: 'One of Ella’s stepsisters. Secretly kinder than she looks, and in love with Jean-Michel.' },
    { id: 'charlotte', name: 'Charlotte', short: 'Charlotte', group: 'family', color: '#e84393', aliases: ['CHARLOTTE'], desc: 'Ella’s other stepsister. Loud, silly and dramatic. A great comedy part.' },
    { id: 'marie', name: 'Marie', short: 'Marie', group: 'leads', color: '#d4ac0d', aliases: ['MARIE', 'FAIRY GODMOTHER'], desc: 'A woman everyone thinks is just a beggar. She is really Ella’s Fairy Godmother.' },
    { id: 'sebastian', name: 'Sebastian', short: 'Sebastian', group: 'palace', color: '#1e8449', aliases: ['SEBASTIAN'], desc: 'The Lord Protector. He runs the kingdom behind the prince’s back and is not fair to the people.' },
    { id: 'jeanmichel', name: 'Jean-Michel', short: 'Jean-Michel', group: 'featured', color: '#2e86c1', aliases: ['JEAN-MICHEL', 'JEAN MICHEL', 'MICHEL'], desc: 'A young man who wants the kingdom to be fair. He loves Gabrielle.' },
    { id: 'pinkleton', name: 'Lord Pinkleton', short: 'Pinkleton', group: 'palace', aliases: ['LORD PINKLETON', 'PINKLETON'], desc: 'Sebastian’s helper. He announces the balls, the banquets and even the weather.' },
    { id: 'giant', name: 'Giant', short: 'Giant', group: 'featured', small: true, aliases: ['GIANT'], desc: 'The giant the prince fights at the start of the show.' },
    { id: 'fox', name: 'Fox (puppet)', short: 'Fox', group: 'featured', small: true, aliases: ['FOX'], desc: 'A puppet. Marie turns the fox into a coachman.' },
    { id: 'raccoon', name: 'Raccoon (puppet)', short: 'Raccoon', group: 'featured', small: true, aliases: ['RACCOON'], desc: 'A puppet. Marie turns the raccoon into a footman.' },
    { id: 'footman', name: 'Footman', short: 'Footman', group: 'featured', small: true, aliases: ['FOOTMAN'], desc: 'Drives Ella to the ball (he was the raccoon).' },
    { id: 'coachman', name: 'Coachman', short: 'Coachman', group: 'featured', small: true, aliases: ['COACHMAN', 'DRIVER'], desc: 'Drives Ella to the ball (he was the fox).' },
    { id: 'duke', name: 'Duke of Cheshire', short: 'Duke', group: 'featured', small: true, aliases: ['DUKE OF CHESHIRE', 'DUKE'], desc: 'A knight who helps search for the mystery princess.' },
    { id: 'earl', name: 'Earl of Cavendish', short: 'Earl', group: 'featured', small: true, aliases: ['EARL OF CAVENDISH', 'EARL'], desc: 'A knight who helps search for the mystery princess.' },
    { id: 'sam', name: 'Sam', short: 'Sam', group: 'featured', small: true, aliases: ['SAM'], desc: 'A villager who meets the prince at the banquet.' },
    { id: 'knights', name: 'Knights', short: 'Knights', group: 'ensemble', aliases: ['KNIGHTS', 'KNIGHT', 'PAGEBOYS', 'HERALDS', 'LORDS'], desc: 'The prince’s knights, pageboys and heralds.' },
    { id: 'ladies', name: 'Ladies of the Court', short: 'Ladies', group: 'ensemble', aliases: ['LADIES', 'A LADY', 'A DUCHESS', 'ANOTHER DUCHESS', 'YET ANOTHER DUCHESS', 'GUESTS', 'ANOTHER GUEST', 'A GUEST', 'A LORD', 'A DIGNITARY', 'PARTNER'], desc: 'Guests at the ball who are all hoping to dance with the prince.' },
    { id: 'townspeople', name: 'Townspeople', short: 'Townspeople', group: 'ensemble', aliases: ['TOWNSPEOPLE', 'CROWD', 'PEASANTS', 'WOMEN', 'WOMAN', 'TALL WOMAN', 'STRONG WOMAN', 'SMALL WOMAN', 'SHY WOMAN', 'OLDER WOMAN', 'YOUNGER WOMAN', 'WOMAN IN WINDOW', 'OFFICIAL', 'CLAUDE (A TOWNSPERSON)', 'CLAUDE'], desc: 'The people of the kingdom.' },
    { id: 'chorus', name: 'Chorus', short: 'Chorus', group: 'ensemble', aliases: ['CHORUS', 'ENSEMBLE', 'SOPRANO', 'ALTO', 'TENOR', 'BASS', 'MEN'], desc: 'Everyone who sings in the big numbers, including the forest creatures.' }
  ],
  say: { 'Topher': 'Toh fer', 'Pinkleton': 'Pink ul tun', 'Gabrielle': 'Gabby elle', 'Jean-Michel': 'Zhahn Mee shell', 'Madame': 'Muh dahm' },
  labelGroups: { ALL: '*', 'FULL COMPANY': '*', COMPANY: '*', 'FULL CHORUS': ['chorus', 'townspeople', 'ladies', 'knights'] },

  scenes: [
    { id: 's1', num: 1, place: 'A Forest', when: 'Act I', page: 1, icon: 'tree', story: 'Ella is in the forest, talking to the animals, when her stepmother calls her home.', sensory: ['Music starts the show'] },
    { id: 's2', num: 2, place: 'A Rocky Glen', when: 'Act I', page: 3, icon: 'castle', story: 'Prince Topher fights a giant and other monsters with his knights. Sebastian and Lord Pinkleton tell him it is time to come home.', sensory: ['A big stage fight', 'A giant'] },
    { id: 's3', num: 3, place: 'Outside Madame’s Cottage', when: 'Act I', page: 7, icon: 'house', story: 'Ella meets Marie and Jean-Michel. The prince rides by and Ella gives him water. Madame and the stepsisters come home with their shopping, and Ella dreams in her own little corner.', sensory: [] },
    { id: 's4', num: 4, place: 'The Throne Room', when: 'Act I', page: 15, icon: 'crown', story: 'Topher wonders what kind of king he will be. Sebastian decides the prince should throw a ball to find a bride.', sensory: [] },
    { id: 's5', num: 5, place: 'The Town Square', when: 'Act I', page: 19, icon: 'town', story: 'Sebastian plans the ball (this song starts at the end of the Throne Room). Lord Pinkleton announces it to the whole town, and Jean-Michel speaks up about how unfair things are. Most of this scene is one long song.', sensory: ['A busy, crowded stage'] },
    { id: 's6', num: 6, place: 'Inside Madame’s Cottage', when: 'Act I', page: 26, icon: 'house', story: 'Madame gets her daughters ready for the ball. Jean-Michel visits Gabrielle. They all leave Ella behind.', sensory: [] },
    { id: 's7', num: 7, place: 'Outside Madame’s Cottage', when: 'Act I', page: 31, icon: 'magic', story: 'Ella is alone and sad. Marie shows she is her Fairy Godmother and turns a pumpkin, a fox and a raccoon into a coach, a driver and a footman. Ella’s rags turn into a gown.', sensory: ['Quick costume change on stage', 'Magic lighting'] },
    { id: 's8', num: 8, place: 'Flight to the Castle', when: 'Act I', page: 38, icon: 'coach', story: 'Ella rides to the castle.', sensory: [] },
    { id: 's9', num: 9, place: 'The Castle Ballroom', when: 'Act I', page: 40, icon: 'dance', story: 'Ella arrives at the ball. She talks with Topher about the kingdom, and they dance. At midnight she has to run.', sensory: ['Clock strikes midnight', 'Lots of dancing'] },
    { id: 's10', num: 10, place: 'The Palace Steps', when: 'Act I', page: 49, icon: 'shoe', story: 'Ella runs down the steps and leaves a glass slipper behind. End of Act I.', sensory: [] },
    { id: 's11', num: 11, place: 'The Palace Steps', when: 'Act II', page: 51, icon: 'crown', story: 'Charlotte complains that the prince did not like her. Topher wants to find the mystery girl.', sensory: [] },
    { id: 's12', num: 12, place: 'The Forest', when: 'Act II', page: 56, icon: 'tree', story: 'The prince and the knights search the forest for the mystery girl.', sensory: [] },
    { id: 's13', num: 13, place: 'Outside, then Inside, Madame’s Cottage', when: 'Act II', page: 58, icon: 'house', story: 'Ella and her stepsisters talk about the ball. Gabrielle finds out Ella was the mystery girl and keeps the secret.', sensory: [] },
    { id: 's14', num: 14, place: 'Another Part of the Forest', when: 'Act II', page: 68, icon: 'tree', story: 'Topher announces a banquet for everyone. Ella meets him again in the forest.', sensory: [] },
    { id: 's15', num: 15, place: 'Inside Madame’s Cottage', when: 'Act II', page: 73, icon: 'house', story: 'Madame tears up Ella’s dress. Marie tells Ella there is music in her, and helps her go.', sensory: ['Madame rips a dress'] },
    { id: 's16', num: 16, place: 'The Palace Steps', when: 'Act II', page: 81, icon: 'crown', story: 'The banquet. Topher listens to his people and decides to hold an election. He and Ella sing together, and again she runs at midnight.', sensory: ['Clock strikes midnight'] },
    { id: 's17', num: 17, place: 'The Palace', when: 'Act II', page: 88, icon: 'shoe', story: 'Ella comes back on her own. The slipper fits, and Topher proposes. Madame and the stepsisters say sorry.', sensory: [] },
    { id: 's18', num: 18, place: 'The Royal Gardens, One Month Later', when: 'Act II', page: 93, icon: 'party', story: 'The wedding. Everyone celebrates, and the show ends with bows.', sensory: ['Bows at the end', 'Loud applause'] }
  ],

  /* the whole-cast numbers the first two weeks teach (the audition weeks, Teacher › Casting › Plan the first two weeks) */
  starterSongs: { finale: '28', second: '05', opener: '01' },

  theme: { id: 'storybook', color: '#3a5fa8', presents: 'Our company presents', cheer: 'Happily ever after!' },
  groupMembers: {},
  micPlot: { n: 10, pin: {} },

  /* the numbers with singing (instrumental scene changes and dances are not listed); num is the script's music number */
  songs: [
    { id: 'm01', num: '01', title: 'Prologue', scene: 's1', page: 1, minutes: 2 },
    { id: 'm02', num: '02', title: 'Me, Who Am I?', scene: 's2', page: 4, minutes: 3 },
    { id: 'm03', num: '03', title: 'Cinderella March (Parade of Purchases)', scene: 's3', page: 10, minutes: 1.5 },
    { id: 'm04', num: '04', title: 'In My Own Little Corner', scene: 's3', page: 12, minutes: 3 },
    { id: 'm04a', num: '04A', title: 'In My Own Little Corner (Tag)', scene: 's3', page: 14, minutes: 0.5 },
    { id: 'm04b', num: '04B', title: 'Your Majesty', scene: 's4', page: 15, minutes: 1.5 },
    { id: 'm05', num: '05', title: 'The Prince Is Giving a Ball / Now Is the Time', scene: 's5', page: 17, minutes: 4 },
    { id: 'm07', num: '07', title: 'In My Own Little Corner (Reprise)', scene: 's7', page: 32, minutes: 1.5 },
    { id: 'm08', num: '08', title: 'Impossible', scene: 's7', page: 34, minutes: 3 },
    { id: 'm08b', num: '08B', title: 'It’s Possible', scene: 's8', page: 38, minutes: 2 },
    { id: 'm11', num: '11', title: 'Ten Minutes Ago', scene: 's9', page: 44, minutes: 3 },
    { id: 'm13', num: '13', title: 'Ten Minutes Ago (Reprise)', scene: 's9', page: 46, minutes: 2 },
    { id: 'm15', num: '15', title: 'Stepsister’s Lament', scene: 's11', page: 51, minutes: 3 },
    { id: 'm15a', num: '15A', title: 'A Call to Arms', scene: 's12', page: 56, minutes: 1.5 },
    { id: 'm16a', num: '16A', title: 'He Was Tall', scene: 's13', page: 58, minutes: 1.5 },
    { id: 'm17', num: '17', title: 'When You’re Driving Through the Moonlight', scene: 's13', page: 60, minutes: 2.5 },
    { id: 'm18', num: '18', title: 'A Lovely Night', scene: 's13', page: 62, minutes: 3 },
    { id: 'm19', num: '19', title: 'A Lovely Night (Reprise)', scene: 's13', page: 66, minutes: 1.5 },
    { id: 'm20', num: '20', title: 'Loneliness of Evening', scene: 's14', page: 68, minutes: 2 },
    { id: 'm21', num: '21', title: 'The Prince Is Giving a Ball (Reprise)', scene: 's14', page: 70, minutes: 1.5 },
    { id: 'm22', num: '22', title: 'There’s Music in You', scene: 's15', page: 77, minutes: 3 },
    { id: 'm24', num: '24', title: 'Now Is the Time (Reprise)', scene: 's16', page: 83, minutes: 2 },
    { id: 'm26', num: '26', title: 'Do I Love You Because You’re Beautiful?', scene: 's16', page: 86, minutes: 3 },
    { id: 'm26b', num: '26B', title: 'Eight O’Clock and All Is Well', scene: 's17', page: 88, minutes: 0.5 },
    { id: 'm26c', num: '26C', title: 'Ella in Rags', scene: 's17', page: 90, minutes: 1 },
    { id: 'm27', num: '27', title: 'The Proposal', scene: 's17', page: 91, minutes: 2 },
    { id: 'm28', num: '28', title: 'The Wedding (Finale)', scene: 's18', page: 93, minutes: 3 },
    { id: 'm29', num: '29', title: 'Bows', scene: 's18', page: 95, minutes: 3 }
  ],

  /* who is on stage, from the script's speakers (a first pass: Teacher mode › Cast and scenes changes any of it). big: everyone in the ensemble joins */
  moments: [
    { id: 'k1', scene: 's1', song: 'm01', big: true, on: ['ella', 'madame', 'chorus'] },
    { id: 'k2', scene: 's2', minutes: 2, on: ['topher', 'sebastian', 'pinkleton', 'knights', 'giant'] },
    { id: 'k3', scene: 's2', song: 'm02', on: ['topher', 'sebastian', 'pinkleton', 'knights'] },
    { id: 'k4', scene: 's3', minutes: 5, on: ['ella', 'marie', 'jeanmichel', 'topher', 'sebastian', 'pinkleton', 'madame', 'gabrielle', 'charlotte'] },
    { id: 'k12', scene: 's3', song: 'm03', on: ['madame', 'gabrielle', 'charlotte', 'ella', 'marie', 'jeanmichel'] },
    { id: 'k5', scene: 's3', song: 'm04', on: ['ella'] },
    { id: 'k6', scene: 's3', song: 'm04a', on: ['ella', 'topher'] },
    { id: 'k7', scene: 's4', minutes: 2, on: ['topher', 'sebastian', 'pinkleton', 'jeanmichel'] },
    { id: 'k8', scene: 's4', song: 'm04b', on: ['topher', 'pinkleton'] },
    { id: 'k9', scene: 's5', song: 'm05', big: true, on: ['sebastian', 'topher', 'jeanmichel', 'pinkleton', 'marie', 'madame', 'ella', 'townspeople'] },
    { id: 'k10', scene: 's5', minutes: 1, on: ['marie', 'ella', 'jeanmichel'] },
    { id: 'k11', scene: 's6', minutes: 4, on: ['madame', 'gabrielle', 'charlotte', 'sebastian', 'jeanmichel', 'ella'] },
    { id: 'k13', scene: 's7', song: 'm07', on: ['ella', 'marie'] },
    { id: 'k14', scene: 's7', minutes: 2, on: ['ella', 'marie', 'jeanmichel', 'gabrielle', 'charlotte', 'madame'] },
    { id: 'k15', scene: 's7', song: 'm08', on: ['ella', 'marie', 'fox', 'raccoon'] },
    { id: 'k16', scene: 's8', song: 'm08b', big: true, on: ['ella', 'marie', 'footman', 'coachman', 'chorus'] },
    { id: 'k17', scene: 's8', minutes: 1, on: ['ella', 'marie', 'footman', 'coachman', 'chorus'] },
    { id: 'k18', scene: 's9', minutes: 5, on: ['topher', 'ella', 'sebastian', 'pinkleton', 'madame', 'gabrielle', 'charlotte', 'ladies', 'knights'] },
    { id: 'k19', scene: 's9', song: 'm11', on: ['topher', 'ella'] },
    { id: 'k20', scene: 's9', song: 'm13', big: true, on: ['ella', 'topher', 'pinkleton', 'ladies'] },
    { id: 'k21', scene: 's10', minutes: 1, on: ['topher', 'ella'] },
    { id: 'k22', scene: 's11', song: 'm15', on: ['charlotte', 'ladies'] },
    { id: 'k23', scene: 's11', minutes: 2, on: ['topher', 'sebastian', 'madame', 'charlotte'] },
    { id: 'k24', scene: 's12', song: 'm15a', on: ['topher', 'pinkleton', 'duke', 'earl', 'knights'] },
    { id: 'k25', scene: 's13', song: 'm16a', on: ['ella'] },
    { id: 'k26', scene: 's13', minutes: 2, on: ['ella', 'gabrielle', 'charlotte', 'madame'] },
    { id: 'k27', scene: 's13', song: 'm17', on: ['ella', 'charlotte', 'gabrielle', 'madame'] },
    { id: 'k28', scene: 's13', song: 'm18', on: ['ella', 'charlotte', 'gabrielle', 'madame'] },
    { id: 'k29', scene: 's13', song: 'm19', on: ['gabrielle', 'ella'] },
    { id: 'k30', scene: 's14', song: 'm20', on: ['topher', 'ella'] },
    { id: 'k31', scene: 's14', minutes: 2, on: ['sebastian', 'topher', 'pinkleton', 'madame', 'ella', 'knights'] },
    { id: 'k32', scene: 's14', song: 'm21', on: ['sebastian', 'pinkleton', 'knights', 'madame'] },
    { id: 'k33', scene: 's15', minutes: 4, on: ['gabrielle', 'jeanmichel', 'ella', 'madame', 'marie', 'charlotte'] },
    { id: 'k34', scene: 's15', song: 'm22', on: ['marie', 'ella'] },
    { id: 'k35', scene: 's16', song: 'm24', on: ['jeanmichel', 'gabrielle', 'marie', 'townspeople'] },
    { id: 'k36', scene: 's16', minutes: 4, on: ['topher', 'ella', 'sebastian', 'jeanmichel', 'sam', 'pinkleton', 'charlotte', 'gabrielle', 'marie', 'madame', 'townspeople'] },
    { id: 'k37', scene: 's16', song: 'm26', on: ['topher', 'ella'] },
    { id: 'k38', scene: 's17', song: 'm26b', on: ['pinkleton'] },
    { id: 'k39', scene: 's17', song: 'm26c', on: ['marie', 'ella'] },
    { id: 'k40', scene: 's17', minutes: 4, on: ['topher', 'ella', 'madame', 'pinkleton', 'charlotte', 'sebastian', 'jeanmichel', 'gabrielle', 'marie', 'townspeople'] },
    { id: 'k41', scene: 's17', song: 'm27', big: true, on: ['ella', 'topher', 'chorus'] },
    { id: 'k42', scene: 's18', song: 'm28', big: true, on: '*' },
    { id: 'k43', scene: 's18', song: 'm29', on: '*' }
  ],

  /* our own starting lists stay empty: Teacher mode › Production fills them in */
  bits: [], props: [], cutIdeas: [], cutNotes: [], costumes: []
};

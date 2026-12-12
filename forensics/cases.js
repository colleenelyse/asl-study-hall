/* asl.cool/forensics: real case pages (short, evidence-focused). Facts checked by web search on 2026-12-11. Plain ES5. */
FS.cases = [

  { id: 'schiavo', name: 'Terri Schiavo', short: 'Manner, cause, and mechanism of death', year: '1990–2005', place: 'Florida',
    u: 1, lessons: ['1.1'],
    sum: 'In 1990, Terri Schiavo collapsed and her heart stopped. Her brain was badly damaged, and she lived for 15 years with a feeding tube. After a long court fight between her husband and her parents, the tube was removed in 2005, and she died 13 days later.',
    what: [
      'In 1990, Terri Schiavo suddenly collapsed at home. Her heart stopped.',
      'Her brain went without enough oxygen. The damage could not be undone.',
      'For 15 years, she was kept alive with a <b>feeding tube</b> (a tube that gives food and water).',
      'Her husband and her parents disagreed about the tube. The case went through many courts.',
      'A court allowed the tube to be removed in March 2005. She died on March 31, 2005.',
      'The medical examiner did an <b>autopsy</b> (an exam of the body after death) and released the report in June 2005.'
    ],
    ev: [
      ['Autopsy: the brain', 'Her brain weighed 615 grams, about half of a normal adult brain. The medical examiner said the damage was permanent and no treatment could have fixed it.'],
      ['Autopsy: vision', 'The parts of her brain used for seeing had died, so she was blind.'],
      ['Autopsy: signs of injury', 'The medical examiner found no evidence of strangling or abuse before her collapse.'],
      ['The 1990 collapse', 'No one could prove why her heart stopped in 1990. That missing answer shaped how the death was labeled.'],
      ['Cause written by the medical examiner', 'He wrote that she died of <b>dehydration</b> (the body running out of water) after the feeding tube was removed.', { d: 'photo', p: 'cases-schiavo-feeding-tube' }]
    ],
    ph: [{ d: 'photo', p: 'cases-schiavo-pinellas-courthouse' }, { d: 'photo', p: 'cases-schiavo-florida-supreme-court' }],
    sci: [
      '<b>Manner</b> = which of the 5 boxes (natural, accidental, suicidal, homicidal, undetermined).',
      '<b>Cause</b> = the action or disease that led to death (here, no food or water after the tube was removed).',
      '<b>Mechanism</b> = what stopped working INSIDE the body (here, organ failure).',
      'A medical examiner may choose <b>undetermined</b> when the real starting point of the death is unknown.',
      '📚 Your teacher’s key: manner = natural, cause = starvation, mechanism = organ failure. The real medical examiner (2005) wrote that the cause was dehydration and listed the manner as undetermined, because he could not tell what caused her 1990 collapse. Use your teacher’s key on her tests.'
    ],
    lesson: 'Manner, cause, and mechanism answer three different questions, and a medical examiner must have evidence for each one.',
    status: 'This was a medical and legal case, not a crime. The medical examiner found no evidence of abuse, and no one was charged.',
    cls: 'In class you used this case to open Unit 1 and sorted its manner, cause, and mechanism of death.',
    src: [
      ['NBC News: Schiavo autopsy shows irreversible brain damage (2005)', 'https:' + '/' + '/www.nbcnews.com/id/8225637/ns/us_news/t/schiavo-autopsyshows-irreversiblebrain-damage/'],
      ['CBS News: Schiavo’s state was irreversible (2005)', 'https:' + '/' + '/www.cbsnews.com/news/schiavo-state-was-irreversible'],
      ['WTSP Tampa Bay: Terri Schiavo’s autopsy report released', 'https:' + '/' + '/www.wtsp.com/article/news/local/terri-schiavos-autopsy-report-released/67-396201323']
    ],
    q: [
      { t: '1.1', q: 'In your teacher’s key for the Schiavo case, <b>organ failure</b> is which part?', c: ['The mechanism of death', 'The cause of death', 'The manner of death', 'The time of death'],
        w: ['Right. Organ failure is what stopped working inside the body, so it is the mechanism.', 'The cause is the action that started it (starvation in her key), not what failed inside.', 'Manner is one of the 5 boxes, like natural or homicidal. Organ failure is not a box.', 'Time of death is when someone died, not how the body failed.'],
        h: 'Which part is the “micro level, inside the body” answer?', sol: ['Mechanism = what stopped working inside the body.', 'Organs stopping is inside the body, so organ failure is the mechanism.'], lvl: 1 },
      { t: '1.1', q: 'In your teacher’s key, <b>starvation</b> is listed for the Schiavo case. Which part of the death does it describe?', c: ['The cause', 'The mechanism', 'The manner', 'The stage of decomposition'],
        w: ['Right. Starvation is the action that led to death, so it is the cause.', 'The mechanism is the inside-the-body response, like organ failure. Starvation is what led to that.', 'Manner is a box like natural or accidental. Starvation is not one of the 5 boxes.', 'Decomposition stages describe a body after death, not how the death happened.'],
        h: 'Cause = what happened. Mechanism = what stopped inside.', sol: ['Starvation is what happened to her body over time.', 'What happened = cause.'], lvl: 1 },
      { t: '1.1', q: 'The real medical examiner listed the manner of Terri Schiavo’s death as <b>undetermined</b>. What best explains why?', c: ['He could not tell what caused her heart to stop in 1990, so he could not pick a box with confidence', 'He could not find any brain damage', 'Undetermined is used for every death in a hospital', 'Undetermined means the death was a homicide that was not solved'],
        w: ['Right. The starting point of her death (the 1990 collapse) was never explained, so he could not place it in a box.', 'He found severe brain damage. Her brain was about half the normal weight.', 'Most hospital deaths are natural. Undetermined is only used when the evidence cannot decide.', 'Undetermined does not mean homicide. It means the evidence does not show which box is right.'],
        h: 'Manner looks at the whole story of the death, back to where it began.', sol: ['Manner asks how the death came about.', 'The story began with the 1990 collapse, and its cause was unknown.', 'So the medical examiner chose undetermined.'], lvl: 2 },
      { t: '1.1', q: 'Your teacher’s key lists the manner as <b>natural</b>, but the medical examiner chose <b>undetermined</b>. What does this show?', c: ['Two careful people can disagree about manner when the evidence is incomplete', 'Manner of death is always a guess with no evidence', 'The cause and the mechanism must also be different', 'The medical examiner made a math error'],
        w: ['Right. Manner is a judgment based on evidence. When a key fact is missing, experts can land in different boxes.', 'Manner is based on evidence, like the autopsy and medical records. It is not a blind guess.', 'Cause and mechanism are separate questions. A disagreement about manner does not change them.', 'There is no math in choosing a manner of death.'],
        h: 'Think about what was missing from the evidence.', sol: ['Manner depends on the full story of the death.', 'Part of the story (the 1990 collapse) was unknown.', 'So reasonable experts can choose different boxes.'], lvl: 2 },
      { t: '1.1', q: 'The autopsy found that Terri Schiavo’s brain weighed about half of a normal adult brain. Which question did this evidence help answer?', c: ['Whether her brain damage was permanent', 'What time she died', 'Which suspect was at the scene', 'Whether insects had arrived'],
        w: ['Right. The shrunken brain showed massive loss of brain cells that could not grow back.', 'Brain weight does not tell time of death. Time of death uses clues like livor, rigor, and algor mortis.', 'This was not a crime with suspects. The brain showed her medical condition.', 'Insects are used to estimate time since death outdoors, not brain damage.'],
        h: 'A brain that lost half its weight lost many cells.', sol: ['Lost weight = lost brain cells.', 'Brain cells do not grow back, so the damage was permanent.'], lvl: 1 }
    ]
  },

  { id: 'cotton', name: 'Ronald Cotton', short: 'Eyewitness memory and DNA', year: '1984–1995', place: 'Burlington, North Carolina',
    u: 2, lessons: ['2.2'],
    sum: 'In 1984, a woman named Jennifer Thompson was attacked in her apartment. She was sure Ronald Cotton was the attacker, and he was sent to prison. In 1995, DNA testing proved he was innocent and pointed to the real attacker.',
    what: [
      'In July 1984, a man broke into Jennifer Thompson’s apartment in Burlington, North Carolina, and attacked her. Another woman was attacked nearby the same night.',
      'Thompson studied a <b>photo lineup</b> (a set of photos shown to a witness). At first she said it was between number 4 and number 5.',
      'She then chose number 5: Ronald Cotton. She chose him again in a <b>live lineup</b> (real people standing in a row).',
      'Cotton was convicted in 1985. After an appeal, he was convicted again at a second trial in 1987.',
      'Another prisoner, Bobby Poole, had told other inmates that he committed the crimes.',
      'In 1995, DNA testing of the evidence showed Cotton was not the source. The DNA matched Poole.',
      'Cotton was freed in June 1995 after more than 10 years in prison and was pardoned by the governor.'
    ],
    ev: [
      ['Eyewitness identification', 'Thompson’s choice was the main evidence against Cotton. She was honest and sure, but she was wrong.'],
      ['Lineup procedure', 'She hesitated between two photos before choosing. Her certainty grew later. Today, police are told to write down how sure a witness is right away.'],
      ['Blood type at the second scene', 'Blood type is <b>class evidence</b> (it fits many people). It could not point to one person.'],
      ['DNA from the evidence kits (1995)', 'DNA is <b>individual evidence</b>. It excluded Cotton and matched Poole in the state DNA database.', { d: 'photo', p: 'cases-cotton-dna-lab' }]
    ],
    ph: [{ d: 'photo', p: 'cases-cotton-dna-gel' }],
    sci: [
      '<b>Estimator variables</b> are things about the event that police cannot control, like stress, darkness, and a stranger of a different race. Thompson is white and Cotton is Black; people are less accurate at recognizing faces of another race.',
      '<b>System variables</b> are things police CAN control, like how a lineup is run and what is said to the witness.',
      'Memory is not a video. Seeing a face again can make it feel more familiar and make a wrong memory feel stronger.',
      'The Innocence Project pushes reforms like <b>double-blind lineups</b> (the officer running it does not know who the suspect is) and recording the witness’s confidence right away.'
    ],
    lesson: 'A confident eyewitness can still be wrong, so physical evidence like DNA must be tested whenever it exists.',
    status: 'Ronald Cotton was cleared by DNA in 1995 and pardoned. Bobby Poole pleaded guilty to both attacks in 1995.',
    cls: 'In class you studied this case in the eyewitness testimony lesson, with estimator and system variables and Innocence Project reforms.',
    src: [
      ['Innocence Project: Ronald Cotton', 'https:' + '/' + '/innocenceproject.org/cases/ronald-cotton/']
    ],
    q: [
      { t: '2.2', q: 'Jennifer Thompson was very stressed during the attack, and it was dark. What kind of variables are these?', c: ['Estimator variables', 'System variables', 'Class variables', 'Control variables'],
        w: ['Right. Stress and lighting are part of the event. Police cannot control them, so they are estimator variables.', 'System variables are things police control, like how a lineup is run. Police could not control the darkness.', '“Class” describes evidence that fits a group, not things that affect memory.', 'Control variables belong to lab experiments, not eyewitness memory.'],
        h: 'Could the police have changed these things?', sol: ['Police could not change the stress or the lighting.', 'Things police cannot control = estimator variables.'], lvl: 1 },
      { t: '2.2', q: 'Which change would most directly reduce a <b>system variable</b> problem like the one in the Cotton case?', c: ['The officer running the lineup does not know which person is the suspect', 'Holding the lineup in a brighter room', 'Asking the witness to stay calm during the crime', 'Showing the witness the suspect’s photo many times first'],
        w: ['Right. A double-blind lineup stops the officer from giving hints, which is something police control.', 'The lineup room does not change what the witness saw during the crime.', 'No one can control the witness’s stress during the crime. That is an estimator variable.', 'Showing the suspect many times makes the face feel familiar and makes mistakes MORE likely.'],
        h: 'System variables are the parts of the process the police control.', sol: ['Find the choice that changes how police run the lineup.', 'A double-blind lineup removes accidental hints.'], lvl: 2 },
      { t: '2.2', q: 'Thompson first said the attacker was “between number 4 and number 5.” Later she was completely sure. What does this show about memory?', c: ['A witness’s confidence can grow over time even when the memory is wrong', 'A witness who hesitates is always lying', 'Confidence at trial is the best sign of accuracy', 'Memory works like a video recording'],
        w: ['Right. Her certainty grew after the first choice. That is why her first, less sure answer mattered most.', 'Thompson was honest. Hesitating is normal and is not lying.', 'Confidence at trial often grows after the first lineup, so it is not a good sign of accuracy.', 'Memory can change. It is rebuilt each time we remember, unlike a video.'],
        h: 'Compare how sure she was at the start and at the end.', sol: ['At first she was not sure.', 'Later she was certain, but she was wrong.', 'So confidence can grow without becoming more accurate.'], lvl: 1 },
      { t: '2.6', q: 'At the second trial, blood type at one scene matched Bobby Poole, but it did not clear Cotton. Why not?', c: ['Blood type is class evidence that many people share', 'Blood type is individual evidence', 'Blood type can only be tested at a crime scene', 'Blood type is direct evidence'],
        w: ['Right. Many people share each blood type, so it can narrow a group but cannot point to one person.', 'Blood TYPE is class evidence. Blood DNA is individual evidence.', 'Blood type can be tested in a lab long after the crime.', 'Direct evidence proves a fact by itself, like an eyewitness. Blood type is circumstantial.'],
        h: 'Your class chart: blood type = ?, blood DNA = ?', sol: ['Blood type fits many people = class evidence.', 'Class evidence cannot point to one person.'], lvl: 1 },
      { t: '2.2', q: 'Which evidence finally freed Ronald Cotton?', c: ['DNA from the evidence kits, which did not match him and did match another man', 'A second eyewitness who picked a different person', 'Cotton’s blood type', 'A new photo lineup'],
        w: ['Right. DNA is individual evidence. It excluded Cotton and matched Bobby Poole.', 'His release came from DNA, not from another eyewitness.', 'Blood type is class evidence. It cannot clear one person by itself.', 'Another lineup would have the same memory problems. DNA solved it.'],
        h: 'Which kind of evidence can point to just one person?', sol: ['DNA is individual evidence.', 'In 1995, DNA excluded Cotton and matched Poole.'], lvl: 1 }
    ]
  },

  { id: 'ramsey', name: 'JonBenét Ramsey', short: 'Securing a scene, handwriting, and DNA', year: '1996–today', place: 'Boulder, Colorado',
    u: 2, lessons: ['2.4', '2.5', '2.6'],
    sum: 'On December 26, 1996, 6-year-old JonBenét Ramsey was reported missing from her family’s home, and a long ransom note was found. She was later found dead inside the house. Mistakes at the scene made the case harder, and it is still unsolved.',
    what: [
      'Early on December 26, 1996, her mother called 911 to report her missing. A ransom note was found on the stairs.',
      'The note was about two and a half pages long and asked for $118,000.',
      'Police did not secure the whole house right away. Family friends came into the home.',
      'The parents were not separated and interviewed right away.',
      'Hours later, her father found her in the basement during a search of the house and moved her.',
      'In 2008, new “touch DNA” testing found DNA from an unknown man. The district attorney said it cleared the family.',
      'No one has ever been charged. Boulder police say the case is still active.'
    ],
    ev: [
      ['The crime scene', 'Because the house was not secured, people walked through it before evidence was collected. A former police chief later said evidence was compromised.', { d: 'photo', p: 'cases-ramsey-scene-tape' }],
      ['Moving the body', 'When the body was moved, investigators lost information about how and where it was found.'],
      ['The ransom note', 'Reports say it was written on paper from inside the house. Handwriting experts compared it with samples, but none could prove who wrote it.'],
      ['Touch DNA (2008)', '<b>Touch DNA</b> is skin cells left behind by touching. It showed DNA from an unknown man on her clothing. It has not matched anyone in the national DNA database.'],
      ['New testing', 'Police say they have collected new evidence and retested old evidence as DNA methods improve.']
    ],
    ph: [{ d: 'photo', p: 'cases-ramsey-boulder-courthouse' }],
    sci: [
      'The first two of the 7 S’s are <b>Secure the scene</b> and <b>Separate the witnesses</b>. Both were missed at the start.',
      'Every person who walks into a scene can add or remove trace evidence (Locard’s Exchange Principle).',
      'Handwriting comparison can show similarities, but it often cannot point to one writer for certain.',
      'DNA is only useful as an ID tool if it matches a known person or a database profile.'
    ],
    lesson: 'Evidence lost in the first hours at a scene can never be fully recovered, so securing the scene comes first.',
    status: 'The case is unsolved. No one has been charged, and Boulder police say it remains an active investigation as of December 2026.',
    cls: 'In class you read about this case and looked at handwriting analysis of the ransom note.',
    f: { d: 'sevens', hi: 1, alt: 'The 7 S’s of crime scene investigation, with step 1, Secure the scene, highlighted.' },
    src: [
      ['City of Boulder: JonBenét Ramsey homicide investigation', 'https:' + '/' + '/bouldercolorado.gov/jonbenet-ramsey-homicide'],
      ['CBS News 48 Hours: The ransom note and other evidence', 'https:' + '/' + '/www.cbsnews.com/news/jonbenet-ramsey-case-colorado-ransom-note-evidence-48-hours'],
      ['ABC7: Former Boulder police chief says the crime scene was mishandled', 'https:' + '/' + '/abc7.com/534631'],
      ['NBC News: Family cleared in JonBenét Ramsey’s death (2008)', 'https:' + '/' + '/www.nbcnews.com/id/wbna25608543']
    ],
    q: [
      { t: '2.4', q: 'Family friends walked through the Ramsey house before evidence was collected. Which of the 7 S’s was missed?', c: ['Secure the scene', 'Sketch the scene', 'See the scene', 'Search the scene'],
        w: ['Right. Securing the scene means keeping everyone out who does not need to be there.', 'Sketching records where things are. It comes later and does not keep people out.', 'Seeing the scene means taking photos. It does not stop people from walking in.', 'Searching is how investigators look for evidence. The problem was people entering first.'],
        h: 'It is the very first S.', sol: ['Extra people in a scene can add or remove evidence.', 'Keeping people out = Secure the scene, step 1.'], lvl: 1 },
      { t: '2.4', q: 'Investigators later said the parents should have been interviewed apart right away. Which S does that match?', c: ['Separate the witnesses', 'Secure the evidence', 'Scan the scene', 'Sketch the scene'],
        w: ['Right. Separating witnesses keeps their stories from mixing.', 'Securing the evidence is about packaging and chain of custody, not interviews.', 'Scanning is looking over the scene to plan the work, not interviewing people.', 'Sketching is drawing the scene, not talking to witnesses.'],
        h: 'Which S is about people, not objects?', sol: ['Witnesses who talk together can blend their memories.', 'So the step is Separate the witnesses.'], lvl: 1 },
      { t: '2.7', q: 'Why does it matter that many people walked through the house before evidence was collected?', c: ['Every person can leave traces and pick up traces, which changes the evidence', 'People in the house would make the DNA disappear completely', 'It only matters if they touched the ransom note', 'It does not matter if police take photos later'],
        w: ['Right. Locard’s Exchange Principle: every contact leaves a trace, so extra people can add or remove evidence.', 'Walking through a house does not erase all DNA. It mixes and adds traces.', 'Traces can be left on any surface, not only the note.', 'Photos taken later show the scene AFTER it was changed.'],
        h: 'Think of Locard: every contact leaves a trace.', sol: ['Each visitor can drop hair, fibers, and prints.', 'Each visitor can also carry evidence away.', 'So the scene is no longer as the crime left it.'], lvl: 2 },
      { t: '2.6', q: 'Handwriting experts compared the ransom note with writing samples but could not prove who wrote it. What kind of result is this?', c: ['Inconclusive: the evidence cannot point to one person', 'A positive match to one writer', 'Direct evidence of the crime', 'Proof that no one in the house wrote it'],
        w: ['Right. When experts cannot prove who wrote it, the result is inconclusive.', 'No expert has proven who the writer is.', 'Direct evidence proves a fact by itself, like an eyewitness. A note with no proven writer is not.', 'An inconclusive result does not rule anyone in or out.'],
        h: 'Did the experts prove or rule out anyone?', sol: ['They could not prove the writer.', 'They could not rule people out either.', 'That is an inconclusive result.'], lvl: 2 },
      { t: '2.6', q: 'In 2008, touch DNA from an unknown man was found on her clothing. Why hasn’t this solved the case?', c: ['DNA can only identify someone if it matches a known person or a database profile', 'Touch DNA is class evidence', 'DNA cannot be found on clothing', 'DNA is circumstantial, so courts ignore it'],
        w: ['Right. The profile has not matched anyone, so it cannot name a person yet.', 'DNA is individual evidence. The problem is that there is nothing to match it to.', 'DNA can be found on clothing. That is where this sample came from.', 'Courts use circumstantial evidence all the time. DNA is very strong when it matches someone.'],
        h: 'A fingerprint with no one to compare it to has the same problem.', sol: ['DNA identifies a person by comparison.', 'No match has been found, so no one has been identified.'], lvl: 2 }
    ]
  },

  { id: 'anthony', name: 'Casey Anthony', short: 'Circumstantial evidence on trial', year: '2008–2011', place: 'Orlando, Florida',
    u: 2, lessons: ['2.6', '2.7'],
    sum: 'In 2008, Casey Anthony’s 2-year-old daughter, Caylee, went missing near Orlando, Florida, and her remains were later found in nearby woods. Casey Anthony was charged with murder. Almost all of the evidence was circumstantial, and in 2011 a jury found her not guilty of murder.',
    what: [
      'Caylee was last seen in June 2008. She was not reported missing until about a month later, in July 2008.',
      'Witnesses said the trunk of Casey Anthony’s car smelled like decomposition.',
      'In December 2008, Caylee’s remains were found in a wooded area near the family home.',
      'The medical examiner ruled the death a homicide but could not find the cause. Her words: “homicide by undetermined means.”',
      'At the 2011 trial, prosecutors used scientific evidence from the car and from a computer. The defense challenged almost every piece.',
      'On July 5, 2011, the jury found Casey Anthony not guilty of murder, child abuse, and manslaughter. She was convicted of lying to police.'
    ],
    ev: [
      ['Air from the car trunk', 'A scientist from Oak Ridge National Laboratory tested the air and said it fit human decomposition. The defense said this new method was not ready for a courtroom.', { d: 'photo', p: 'cases-anthony-ornl' }],
      ['A hair from the trunk', 'An FBI hair examiner said a hair similar to Caylee’s had a dark band near the root that can form after death. She said she could not be certain where it came from.', { d: 'photo', p: 'cases-anthony-fbi-lab' }],
      ['Chloroform', 'Chloroform was found in the car. Experts disagreed about whether the amount was unusual.', { d: 'photo', p: 'cases-anthony-chloroform' }],
      ['Computer searches', 'Prosecutors first said there were 84 searches for chloroform. A second test showed only one. Casey’s mother testified that she made the search.'],
      ['No cause of death', 'With no cause, no murder weapon, no DNA match, and no confession, the case rested on circumstantial evidence.']
    ],
    ph: [{ d: 'photo', p: 'cases-anthony-orange-courthouse' }],
    sci: [
      '<b>Direct evidence</b> proves a fact by itself (like an eyewitness). <b>Circumstantial evidence</b> only suggests a fact, and the jury must connect the dots.',
      'Circumstantial evidence can convict someone, but each piece must be solid. Here, the defense raised doubt about many pieces.',
      'New science must be shown to be reliable before or during trial (the Frye and Daubert ideas from class).',
      'A forensic expert should state limits honestly, like “similar to,” not “matches.”'
    ],
    lesson: 'Circumstantial evidence is only as strong as each link, and a jury needs proof beyond a reasonable doubt.',
    status: 'Casey Anthony was found not guilty of murder in 2011. She was convicted only of giving false information to police.',
    cls: 'In class you used this case to study circumstantial evidence and how a jury weighs it.',
    f: { d: 'evtree', alt: 'Evidence types: direct versus circumstantial; circumstantial splits into physical and biological; each can be class or individual.' },
    src: [
      ['PBS Frontline: Casey Anthony trial lawyers on the case’s forensics', 'https:' + '/' + '/www.pbs.org/wgbh/frontline/article/casey-anthony-trial-lawyers-speak-out-about-the-cases-controversial-forensics'],
      ['ProPublica: The Casey Anthony trial shows the limits of forensic science', 'https:' + '/' + '/www.propublica.org/article/casey-anthony-trial-shows-the-limits-of-forensic-science-in-proving-how-a-c'],
      ['Fox News: FBI expert says hair had apparent decomposition (2011)', 'https:' + '/' + '/www.foxnews.com/us/fbi-expert-caylee-anthonys-believed-hair-sample-had-apparent-decomposition']
    ],
    q: [
      { t: '2.6', q: 'Witnesses said Casey Anthony’s car trunk smelled like decomposition. What type of evidence is this?', c: ['Circumstantial evidence', 'Direct evidence', 'Individual evidence', 'A confession'],
        w: ['Right. A smell only suggests something happened. The jury must connect it to the crime.', 'Direct evidence proves the fact by itself, like seeing the crime. A smell does not.', 'Individual evidence points to one person or source, like DNA. A smell cannot.', 'A confession is a statement from the accused. There was no confession.'],
        h: 'Does the smell prove the crime by itself, or only suggest it?', sol: ['A smell suggests a body may have been in the trunk.', 'It does not prove who or how.', 'So it is circumstantial.'], lvl: 1 },
      { t: '2.6', q: 'The FBI hair examiner said the trunk hair was “similar to” Caylee’s hair but she could not be certain. Why couldn’t she be certain?', c: ['A hair compared under a microscope is class evidence unless DNA links it to one person', 'Hair can never be seen under a microscope', 'Hair is always individual evidence', 'The hair was too long to test'],
        w: ['Right. Without a DNA match, a hair can only be called similar, which is class evidence.', 'Hair is often studied under a microscope. That is how the band near the root was seen.', 'Hair without DNA from the follicle is class evidence, not individual.', 'Length does not stop testing. The limit was that it could not be tied to one person.'],
        h: 'Your chart: hair without a follicle is ___ evidence.', sol: ['Microscope comparison shows a hair is similar.', 'Without a DNA match, it is class evidence.', 'So she could not say it came from one person.'], lvl: 2 },
      { t: '2.6', q: 'Prosecutors first said there were 84 searches for chloroform. A second test found one. What does this teach about forensic evidence?', c: ['Results must be checked, because one error can weaken the whole case', 'Computer evidence is direct evidence', 'The first result should always be trusted', 'Searches prove who typed them'],
        w: ['Right. When a number changes from 84 to 1, the jury may doubt the rest of the evidence too.', 'A search history only suggests what someone was thinking. It is circumstantial.', 'Science checks results again. A first result can be wrong.', 'A search shows what was typed on a computer, not who typed it. Her mother said she made the search.'],
        h: 'What happens to trust when a big number turns out to be wrong?', sol: ['The first count was wrong.', 'Errors give the defense a reason to question other evidence.', 'So results must be checked before trial.'], lvl: 2 },
      { t: '2.7', q: 'The air from the trunk was tested with a new method. Why did the defense argue it should not be used?', c: ['New science must be shown to be reliable and accepted before a jury relies on it', 'Air can never hold any evidence', 'Only eyewitnesses are allowed in court', 'Scientists cannot testify in murder trials'],
        w: ['Right. This is the Frye and Daubert idea: courts check that a method is reliable before using it.', 'Air can carry chemicals from decomposition. The question was whether the method was reliable.', 'Courts allow many kinds of evidence, including science.', 'Expert witnesses, including scientists, testify in many trials.'],
        h: 'Think of the Frye and Daubert standards from class.', sol: ['New methods must be tested and accepted.', 'The defense said this method was not ready.', 'The judge still let the jury hear it.'], lvl: 1 },
      { t: '2.7', q: 'The jury found Casey Anthony not guilty of murder. Based on the evidence, what is the best explanation?', c: ['The circumstantial evidence did not prove the charges beyond a reasonable doubt', 'Circumstantial evidence is not allowed in court', 'Juries can only convict with a confession', 'The medical examiner said no crime happened'],
        w: ['Right. The jury must be convinced beyond a reasonable doubt, and the defense raised doubt about many pieces.', 'Circumstantial evidence is allowed and can lead to a conviction.', 'Many people are convicted without a confession.', 'The medical examiner ruled the death a homicide, but the cause was undetermined.'],
        h: 'What standard does a jury use in a criminal trial?', sol: ['The standard is beyond a reasonable doubt.', 'No cause of death, no DNA match, and challenged evidence left doubt.', 'So the jury found her not guilty of murder.'], lvl: 2 }
    ]
  },

  { id: 'gacy', name: 'John Wayne Gacy', short: 'Forensic anthropology and naming the victims', year: '1978–today', place: 'Near Chicago, Illinois',
    u: 3, lessons: ['3.1', '3.6'],
    sum: 'In December 1978, police found human remains under the home of John Wayne Gacy near Chicago. He was convicted of 33 murders of teenage boys and young men. Forensic scientists have spent decades identifying the victims, and some still have no names.',
    what: [
      'In December 1978, a search of Gacy’s house in Norwood Park Township, near Chicago, found remains in the <b>crawl space</b> (a low space under the floor).',
      'Investigators recovered the remains of 29 victims on his property. Four more were found in a nearby river.',
      'In March 1980, a jury convicted Gacy of all 33 murders. He was executed on May 10, 1994.',
      'In 1979, investigators named most victims using <b>dental records</b> and X-rays. Some families had no dental records to compare.',
      'In 2011, the Cook County Sheriff reopened the effort to name eight unidentified victims, using DNA from their families.',
      'Three more victims have been named since 2011. The 2021 identification used <b>genetic genealogy</b> (comparing DNA to family trees on genealogy websites).',
      'As of the sheriff’s latest update, five victims still have not been identified.'
    ],
    ev: [
      ['Skeletal remains', 'Most remains were skeletons. Forensic anthropologists sorted the bones and estimated sex, age, and height for each person.'],
      ['Teeth and dental records', 'Teeth are very durable. Dentists compared fillings and X-rays to records from missing young men.', { d: 'photo', p: 'cases-gacy-dental-xray' }],
      ['DNA from relatives (2011 and later)', 'DNA from bones and teeth was compared to DNA from families of missing men. A match to a mother or brother can name a victim.', { d: 'photo', p: 'cases-gacy-dna-analyzer' }],
      ['Genetic genealogy (2021)', 'The DNA Doe Project matched a victim’s DNA to distant relatives online. Then DNA from his mother and half-brother confirmed it.']
    ],
    ph: [{ d: 'photo', p: 'cases-gacy-cook-courthouse' }],
    sci: [
      'A <b>biological profile</b> (sex, age, height, ancestry) narrows the list of who a person could be.',
      'Teeth survive longer than most body parts, and dental records can give a positive ID.',
      '<b>mtDNA</b> is passed from mother to child and lasts a long time in old bones, so a mother or maternal relative is a strong comparison.',
      'An identification is only possible when there is something to compare to: a record, an X-ray, or a relative’s DNA.'
    ],
    lesson: 'Bones and teeth can give a person back their name, even decades later, if investigators have records or relatives to compare.',
    status: 'Gacy was convicted of 33 murders in 1980 and executed in 1994. The work to identify the last five victims continues.',
    cls: 'In class you studied this case in the forensic anthropology unit.',
    f: { d: 'skeleton', hi: 'mandible', alt: 'A front view of the human skeleton with the lower jaw (mandible) highlighted.' },
    src: [
      ['Cook County Sheriff: John Wayne Gacy victim identified (2021)', 'https:' + '/' + '/www.cookcountysheriff.org/john-wayne-gacy-victim-identified/'],
      ['National Institute of Justice: Identifying Gacy’s victims (podcast)', 'https:' + '/' + '/nij.ojp.gov/media/audio/just-identifying-gacys-victims-part2'],
      ['Britannica: John Wayne Gacy', 'https:' + '/' + '/www.britannica.com/biography/John-Wayne-Gacy']
    ],
    q: [
      { t: '3.6', q: 'In 1979, why were dental records so useful for naming the victims?', c: ['Teeth are very durable, and fillings and X-rays can be matched to records', 'Teeth show the exact day a person died', 'Every tooth contains a person’s name', 'Teeth tell the person’s ancestry for certain'],
        w: ['Right. Teeth survive when much else is gone, and dental work is unique enough to match records.', 'Teeth do not show the date of death.', 'Teeth have no name, but fillings and X-rays can be compared to a dentist’s records.', 'Skull and teeth traits only ESTIMATE ancestry. They cannot prove it.'],
        h: 'What survives fire and time better than almost any other body part?', sol: ['Teeth last a very long time.', 'Fillings and X-rays can be compared to a dentist’s records.', 'A match gives a positive ID.'], lvl: 1 },
      { t: '3.6', q: 'Some families had no dental records. What did investigators use starting in 2011?', c: ['DNA from the remains compared with DNA from relatives', 'The length of the femur alone', 'Hair color from the remains', 'Fingerprints from the bones'],
        w: ['Right. DNA from bones and teeth can be compared to a mother, father, or sibling.', 'Femur length estimates height, which narrows the list but cannot name one person.', 'Hair color is class evidence and changes after death.', 'Bones do not have fingerprints. Fingerprints are on skin.'],
        h: 'What can link a person to their family?', sol: ['DNA is shared with relatives.', 'A strong match to a relative can name a victim.'], lvl: 1 },
      { t: '3.6', q: 'In 2021, DNA from a victim’s mother and half-brother confirmed his identity. Why is a mother a strong match for old remains?', c: ['mtDNA comes from the mother and lasts a long time in bones', 'Children get all their DNA from their father', 'Only mothers have DNA in their bones', 'mtDNA comes from the father'],
        w: ['Right. Everyone gets mtDNA from their mother, and it survives well in old bones because there are many copies.', 'Children get DNA from both parents. mtDNA comes only from the mother.', 'Everyone has DNA in their bones.', 'This mixes it up: mtDNA is inherited from the MOTHER.'],
        h: 'Which kind of DNA is inherited only from the mother?', sol: ['mtDNA = from the mother.', 'It has many copies and lasts a long time.', 'So a mother is a strong comparison.'], lvl: 2 },
      { t: '3.6', q: 'A forensic anthropologist estimates that one set of remains is a male, 16 to 20 years old, about 5 feet 8 inches tall. What is this called?', c: ['A biological profile', 'A positive identification', 'A chain of custody', 'A cause of death'],
        w: ['Right. Sex, age, height, and ancestry together make a biological profile.', 'A profile narrows the list. A positive ID needs a match, like dental records or DNA.', 'Chain of custody is the record of who handled the evidence.', 'Cause of death is what led to death, not who the person was.'],
        h: 'It is a list of traits that narrows down who a person could be.', sol: ['Sex + age + height + ancestry = biological profile.', 'It narrows the search but does not name the person.'], lvl: 1 },
      { t: '3.6', q: 'Why are five victims still unidentified after so many years?', c: ['Investigators still need a record or a relative’s DNA to compare with the remains', 'Their bones were too small to measure', 'Bones lose all DNA after 10 years', 'Forensic anthropology cannot estimate sex or age'],
        w: ['Right. A profile narrows the search, but naming someone needs a match to records or family DNA.', 'Investigators can measure the bones. The problem is finding a match.', 'DNA can survive in bones for decades. That is how victims were named in 2011 and 2021.', 'Anthropologists can estimate sex and age. That still does not give a name.'],
        h: 'An ID always needs something to compare to.', sol: ['DNA or dental records must match something known.', 'Without a family sample or record, there is no match yet.'], lvl: 2 }
    ]
  },

  { id: 'gilgo', name: 'Gilgo Beach', short: 'Hair evidence and new DNA science', year: '1993–2026', place: 'Long Island, New York',
    u: 4, lessons: ['4.2', '2.7'],
    sum: 'In 2010 and 2011, police searching for a missing woman found the remains of several victims along a beach highway on Long Island. For years the case was unsolved. Hairs found with the victims, tested with new DNA methods, helped lead to an arrest in 2023 and a guilty plea in 2026.',
    what: [
      'In December 2010, police searching for a missing woman found remains along Ocean Parkway near Gilgo Beach. More were found in 2011.',
      'In 2022, investigators linked a pickup truck seen by a witness to Rex Heuermann, an architect from Massapequa.',
      'Investigators followed him and took a pizza crust he threw away. Its DNA was compared with hairs found with the victims.',
      'Heuermann was arrested in July 2023.',
      'In September 2025, a judge ruled that DNA results from <b>rootless hair</b> (hair with no follicle) could be used at trial.',
      'On April 8, 2026, Heuermann pleaded guilty to seven murders and admitted an eighth. There was no trial.',
      'On June 17, 2026, he was sentenced to life in prison without parole.'
    ],
    ev: [
      ['Hairs found with the victims', 'Tiny, damaged hair pieces were found with several victims. Most had no root, which is where your class says nuclear DNA is found.', { d: 'photo', p: 'cases-gilgo-hair-root' }],
      ['Discarded pizza crust', 'Investigators collected DNA from food he threw away in a public trash can. They compared it to the hair DNA without alerting him.'],
      ['mtDNA and whole genome sequencing', 'Early tests used mtDNA. Later, a lab used <b>whole genome sequencing</b>, a newer method, to read DNA from rootless hair pieces.', { d: 'photo', p: 'cases-gilgo-sequencer' }],
      ['Hairs from family members', 'Prosecutors said some hairs matched members of his family, who were never accused of any crime. Hairs can travel on clothing from one person to another.'],
      ['Other evidence', 'A witness’s description of a truck and phone records also helped investigators focus on him.']
    ],
    ph: [{ d: 'photo', p: 'cases-gilgo-ocean-parkway' }],
    sci: [
      'Hair without a follicle is usually <b>class evidence</b>. Newer DNA methods can sometimes get more from a rootless hair.',
      'mtDNA is shared by everyone on the mother’s side of a family, so it narrows the list but cannot name one person.',
      'A family member’s hair on a victim is an example of <b>secondary transfer</b> (a trace carried by a middle person or object).',
      'Before a new method can be used in court, a judge decides if it is reliable. New York uses the <b>Frye standard</b> (the method must be generally accepted by scientists).'
    ],
    lesson: 'Even tiny hair fragments can be saved for years, and new science may later get answers from them.',
    status: 'Rex Heuermann pleaded guilty on April 8, 2026, to seven murders and admitted an eighth. On June 17, 2026, he was sentenced to life in prison without parole.',
    cls: 'In class you studied this case in the hair evidence lesson.',
    f: { d: 'hair', hi: 'follicle', alt: 'A hair strand with the root (follicle) highlighted and a cut-away of the cuticle, cortex, and medulla.' },
    src: [
      ['PBS NewsHour (AP): Rex Heuermann pleads guilty (April 2026)', 'https:' + '/' + '/www.pbs.org/newshour/nation/rex-heuermann-pleads-guilty-to-murdering-7-women-and-admits-he-killed-another'],
      ['PBS NewsHour (AP): 3 things to know after the guilty plea', 'https:' + '/' + '/www.pbs.org/newshour/nation/3-things-to-know-about-the-gilgo-beach-killings-case-after-rex-heuermann-pleads-guilty'],
      ['PBS NewsHour (AP): Heuermann sentenced to life in prison (June 2026)', 'https:' + '/' + '/www.pbs.org/newshour/nation/rex-heuermann-sentenced-to-life-in-prison-for-new-yorks-gilgo-beach-serial-killings'],
      ['The Daily Record: Judge allows advanced DNA evidence (September 2025)', 'https:' + '/' + '/thedailyrecord.com/2025/09/03/ny-judge-advanced-dna-gilgo-beach-trial/']
    ],
    q: [
      { t: '4.2', q: 'Most hairs in this case had no root. Why was that a problem for DNA testing in the past?', c: ['Nuclear DNA is mainly found in the follicle (root), not the shaft', 'The shaft has more DNA than the root', 'Hair never contains any DNA', 'Rootless hairs are always animal hairs'],
        w: ['Right. Your class rule: DNA comes from the follicle. A rootless shaft has very little usable DNA.', 'This is backward. The root (follicle) is where nuclear DNA is found.', 'Hair does contain DNA, mostly in the follicle, and some mtDNA in the shaft.', 'Human hairs can be rootless too. A missing root does not make a hair an animal’s.'],
        h: 'Which part of the hair does your class say has DNA?', sol: ['DNA = follicle.', 'No follicle = very little nuclear DNA.', 'That is why rootless hairs were hard to test.'], lvl: 1 },
      { t: '4.2', q: 'Early tests used mtDNA from the hairs. Why can mtDNA narrow the list but not name one person?', c: ['Everyone on the mother’s side of a family shares the same mtDNA', 'mtDNA comes from the father', 'mtDNA is different in every cell', 'mtDNA is only found in animals'],
        w: ['Right. Siblings, mothers, and maternal relatives share mtDNA, so it points to a family line, not one person.', 'This mixes it up: mtDNA comes from the MOTHER.', 'mtDNA is the same throughout one person’s body.', 'Humans have mtDNA in almost every cell.'],
        h: 'Who do you share mtDNA with?', sol: ['mtDNA is inherited from the mother.', 'Her other children and relatives share it.', 'So it cannot point to just one person.'], lvl: 2 },
      { t: '4.2', q: 'Some hairs in this case matched members of the suspect’s family, who were never accused of any crime. If a family member’s hair rode on someone else’s clothing and then fell on a victim, what is this called?', c: ['Secondary transfer', 'Direct transfer', 'A latent print', 'Decomposition'],
        w: ['Right. A trace that moves from one person to another through a middle person or object is secondary transfer.', 'Direct transfer is straight from the source to the victim, like a person’s own hair falling on someone.', 'A latent print is a hidden fingerprint, not a hair.', 'Decomposition is the breakdown of a body after death.'],
        h: 'The hair took two steps to get there.', sol: ['Family member → his clothing → the victim.', 'Two steps through a middle carrier = secondary transfer.'], lvl: 2 },
      { t: '2.7', q: 'Before trial, a judge had to decide if whole genome sequencing of rootless hair could be used. What was the judge checking?', c: ['Whether the method is reliable and generally accepted by scientists', 'Whether the jury liked the scientist', 'Whether the hair was long enough to see', 'Whether the suspect agreed to the test'],
        w: ['Right. Under the Frye standard, a new method must be generally accepted by scientists in that field.', 'Admissibility is about the science, not whether the jury likes a witness.', 'The question was whether the DNA method worked, not the hair’s length.', 'Courts decide this. A suspect does not have to agree.'],
        h: 'Think of the Frye standard from class.', sol: ['New methods face a test before trial.', 'Frye asks: is it generally accepted by scientists?', 'The judge said yes in 2025.'], lvl: 1 },
      { t: '4.2', q: 'Investigators took DNA from a pizza crust the suspect threw away. Why compare it to the hairs?', c: ['To see if the DNA from his saliva matched the DNA from the hairs', 'To measure the medullary index of the crust', 'To find out his blood type only', 'To test the crust for insects'],
        w: ['Right. Saliva on the crust carried his DNA, which could be compared to the hair DNA.', 'The medullary index is for hairs, not food.', 'DNA is far more specific than blood type, which is class evidence.', 'Insects are used for time of death, not for linking a suspect.'],
        h: 'What does a person leave on food they bite?', sol: ['Saliva contains DNA.', 'Compare that DNA to the hair DNA.', 'A match links the suspect to the hairs.'], lvl: 1 },
      { t: '4.2', q: 'A hair with no follicle is found at a scene, and no DNA test is done. How should it be classified?', c: ['Class evidence', 'Individual evidence', 'Direct evidence', 'A patent print'],
        w: ['Right. Your class chart: hair without the follicle = class evidence.', 'Without DNA, a hair cannot point to just one person.', 'Hair only suggests contact. It is circumstantial, not direct.', 'A patent print is a visible fingerprint, not a hair.'],
        h: 'Your class chart: hair without a follicle = ?', sol: ['No follicle and no DNA test.', 'It can only show a group of possible sources.', 'So it is class evidence.'], lvl: 1 }
    ]
  },

  { id: 'williams', name: 'Wayne Williams', short: 'Fiber evidence', year: '1979–1982', place: 'Atlanta, Georgia',
    u: 4, lessons: ['4.3', '4.4', '4.2'],
    sum: 'From 1979 to 1981, many children and young adults went missing or were killed in Atlanta. In 1981, Wayne Williams was arrested, and in 1982 he was convicted of murdering two adult men. Fiber evidence was the heart of the case.',
    what: [
      'Between 1979 and 1981, a long series of killings of mostly Black children, teens, and young adults frightened Atlanta.',
      'Investigators collected fibers and dog hairs from many of the victims.',
      'On May 22, 1981, police watching a bridge over the Chattahoochee River heard a loud splash. Wayne Williams’s car was the first to leave the bridge.',
      'Williams was arrested on June 21, 1981.',
      'On February 27, 1982, a jury convicted him of murdering two adult men. He received two life sentences.',
      'Williams says he is innocent. In 2019, Atlanta officials reopened the investigation to retest old evidence.'
    ],
    ev: [
      ['Carpet fibers', 'An unusual <b>trilobal</b> (three-lobed) carpet fiber found on victims matched carpet in his home. Rare fibers make a match more meaningful.', { d: 'photo', p: 'cases-williams-nylon' }],
      ['Many fiber sources together', 'Prosecutors matched fibers from 19 sources in his home and car, including carpet, a bedspread, and gloves. Many matches together are stronger than one.'],
      ['Dog hair', 'Dog hairs on victims looked like hairs from his family’s dog. In 2007, mtDNA testing found the same sequence in his dog, but that sequence is also in about 1 in 100 dogs.', { d: 'photo', p: 'cases-williams-dog-hair' }],
      ['The bridge stakeout', 'Officers placed his car on the bridge right after the splash. That is circumstantial, not direct, evidence.']
    ],
    ph: [{ d: 'photo', p: 'cases-williams-fulton-courthouse' }],
    sci: [
      'Fibers are <b>class evidence</b>: many items can have the same kind of fiber.',
      'A rare fiber, or many different matching fibers, can make class evidence much stronger.',
      'The microscope keeps the fiber safe. A <b>burn test</b> destroys the sample, so it is done last, if at all.',
      'Fibers cannot tell WHEN contact happened, only that contact may have happened.'
    ],
    lesson: 'One fiber proves little, but many matching fibers from different sources can build a strong circumstantial case.',
    status: 'Wayne Williams was convicted of two murders in 1982 and is serving life in prison. He says he is innocent; Atlanta reopened the case for retesting in 2019.',
    cls: 'In class you studied this case in the fiber evidence lesson.',
    f: { d: 'fiberx', p: 'synthetic', alt: 'A synthetic fiber under the microscope: a smooth, even rod.' },
    src: [
      ['ABA Journal: Dog DNA inconclusive in Atlanta murders (2007)', 'https:' + '/' + '/abajournal.com/news/article/dog_dna_inconclusive_in_atlanta_murders'],
      ['FOX 5 Atlanta: New DNA being tested, fibers being retested', 'https:' + '/' + '/www.fox5atlanta.com/news/mayor-new-dna-from-atlanta-child-murders-being-tested-fibers-being-retested'],
      ['Rolling Stone: Atlanta child murders case reopened (2019)', 'https:' + '/' + '/www.rollingstone.com/culture/culture-news/atlanta-child-murders-case-reopened-mindhunter-874051/']
    ],
    q: [
      { t: '4.4', q: 'Carpet fibers from Williams’s home matched fibers on victims. What type of evidence is a fiber match?', c: ['Class evidence', 'Individual evidence', 'Direct evidence', 'Biological evidence'],
        w: ['Right. Many carpets can share the same fiber, so a fiber match is class evidence.', 'A fiber cannot point to only one source the way DNA or fingerprints can.', 'A fiber only suggests contact. It is circumstantial, not direct.', 'Carpet fibers are made by people or machines, so they are physical, not biological.'],
        h: 'Could another carpet have the same fiber?', sol: ['Yes, many items can share a fiber type.', 'That makes it class evidence.'], lvl: 1 },
      { t: '4.4', q: 'Why did it matter that the carpet fiber was an unusual, three-lobed type?', c: ['A rare fiber makes a match much less likely to be chance', 'A rare fiber turns class evidence into DNA evidence', 'Rare fibers can show the time of contact', 'Rare fibers do not need a microscope'],
        w: ['Right. If very few carpets have that fiber, a match is more meaningful.', 'A fiber never becomes DNA evidence. It stays class evidence, just stronger.', 'Fibers cannot tell time of contact, rare or not.', 'A microscope is how its shape is seen and compared.'],
        h: 'Think about how many homes would have that same carpet.', sol: ['Common fiber = many possible sources.', 'Rare fiber = few possible sources.', 'So a rare match is stronger.'], lvl: 2 },
      { t: '4.4', q: 'A lab has only one tiny fiber from a victim. Which test should be done FIRST?', c: ['Look at it under a microscope', 'Burn it to see if it melts', 'Throw it out because one fiber is not enough', 'Dissolve it in water'],
        w: ['Right. The microscope does not destroy the fiber, so it can be studied again later.', 'A burn test destroys the sample. With only one fiber, that would end all other testing.', 'One fiber can still be compared and can be important.', 'Dissolving would ruin the sample and is not a standard first test.'],
        h: 'Which test keeps the evidence safe?', sol: ['Burning destroys the fiber.', 'The microscope does not.', 'So use the microscope first.'], lvl: 1 },
      { t: '4.2', q: 'In 2007, mtDNA from dog hairs on victims matched his dog’s sequence, but that sequence is in about 1 in 100 dogs. What does this mean?', c: ['The dog could not be excluded, but the result does not prove it was his dog', 'It proves the hairs came from his dog', 'It proves the hairs came from a human', 'It proves the hairs did not come from his dog'],
        w: ['Right. Many dogs share that mtDNA, so it narrows the list without pointing to just one dog.', 'About 1 in 100 dogs share it, so it cannot prove which dog.', 'The hairs were dog hairs, tested against a dog.', 'A shared sequence means his dog could NOT be ruled out.'],
        h: 'If 1 in 100 dogs share it, how many dogs in a big city might match?', sol: ['mtDNA is shared by many related animals.', 'A 1-in-100 sequence fits many dogs.', 'So it cannot exclude his dog, and it cannot prove it.'], lvl: 2 },
      { t: '4.3', q: 'Fibers from 19 different sources in his home and car matched fibers on victims. Why is this stronger than a single match?', c: ['Many separate class matches together are very unlikely to happen by chance', '19 fibers become individual evidence', 'More fibers show the exact date of contact', 'Fibers from cars are always individual evidence'],
        w: ['Right. Each match alone is weak, but many separate matches together are much harder to explain by chance.', 'Fibers stay class evidence. Together they are stronger, but each one is still class.', 'Fibers cannot tell when contact happened.', 'Car fibers are class evidence too.'],
        h: 'One match could be chance. What about many?', sol: ['One fiber match could be chance.', 'Many separate matches are much less likely to be chance.', 'So together they make a stronger case.'], lvl: 2 }
    ]
  },

  { id: 'klaas', name: 'Polly Klaas', short: 'A palm print solves a kidnapping', year: '1993–1996', place: 'Petaluma, California',
    u: 4, lessons: ['4.6', '4.7'],
    sum: 'In October 1993, 12-year-old Polly Klaas was kidnapped from her home in Petaluma, California. Two months later, a palm print from her bedroom was matched to Richard Allen Davis. He was convicted in 1996.',
    what: [
      'On October 1, 1993, Polly Klaas was taken from her home during a sleepover.',
      'Investigators lifted a partial <b>palm print</b> in her bedroom. At first, they could not match it to anyone.',
      'That same night, sheriff’s deputies had stopped to help a man whose car was stuck in a ditch on a rural road. They filled out a card about the stop and let him go.',
      'Weeks later, that card helped point investigators to Richard Allen Davis.',
      'Davis was arrested on November 30, 1993. On December 2, the palm print was matched to him.',
      'On December 4, 1993, he confessed and led investigators to where Polly was.',
      'On June 18, 1996, a jury found him guilty of first-degree murder. He was sentenced to death.'
    ],
    ev: [
      ['The palm print', 'Palms have friction ridges and minutiae, just like fingers. Once examiners had Davis’s prints to compare, the partial palm print matched him.', { d: 'photo', p: 'cases-klaas-palm-print' }],
      ['The deputies’ field card', 'A simple written record from the night of the crime became a key lead. Good notes matter.'],
      ['Partial print', 'Even part of a print can be matched if it has enough clear minutiae.'],
      ['His confession', 'After the print match, Davis confessed and led investigators to Polly.']
    ],
    ph: [{ d: 'photo', p: 'cases-klaas-fingerprint-kit' }, { d: 'photo', p: 'cases-klaas-petaluma' }],
    sci: [
      'Fingerprints and palm prints are <b>individual evidence</b>: no two people share them, not even identical twins.',
      'A print cannot be matched until there is a known print to compare it to.',
      '<b>Minutiae</b> (ridge endings, forks, dots, and islands) are the details examiners compare.',
      'A hidden print on a surface is a <b>latent print</b> and must be developed (by powder, superglue, ninhydrin, and so on) to be seen.'
    ],
    lesson: 'A print found at the scene can sit unmatched for weeks, but once a suspect’s prints are known, it can give a positive ID.',
    status: 'Davis was convicted in 1996 and sentenced to death. In November 2026, California’s governor moved to change all death sentences to life without parole; because Davis has earlier felonies, his change needs California Supreme Court approval, which was still pending in early December 2026.',
    cls: 'In class you studied this case in the fingerprint unit.',
    f: { d: 'minutiae', hi: 'bifurcation', alt: 'A close-up patch of friction ridges with one ridge fork (bifurcation) circled.' },
    src: [
      ['Cold Case Index: Polly Klaas (1993)', 'https:' + '/' + '/coldcaseindex.com/cases/polly-klaas/'],
      ['Washington Post: Jury returns guilty verdict in Polly Klaas murder case (1996)', 'https:' + '/' + '/www.washingtonpost.com/archive/politics/1996/06/19/jury-returns-guilty-verdict-in-polly-klaas-murder-case/0197091d-b057-484d-a373-cb66780d461d/'],
      ['CalMatters: Newsom’s death penalty commutations (November 2026)', 'https:' + '/' + '/calmatters.org/justice/2026/11/gavin-newsom-death-penalty-commutation/'],
      ['Polly Klaas Foundation', 'https:' + '/' + '/www.pollyklaas.org/about']
    ],
    q: [
      { t: '4.6', q: 'Why could a palm print, and not only a fingerprint, identify Richard Allen Davis?', c: ['Palms have friction ridges and minutiae just like fingers', 'Palm prints show a person’s blood type', 'Palm prints are class evidence', 'Palms have no ridges, so the print shows the shape of the hand'],
        w: ['Right. Palm skin has unique ridge patterns and minutiae, so palm prints are individual evidence too.', 'Prints show ridge patterns, not blood type.', 'Palm prints are individual evidence, like fingerprints.', 'Palms DO have friction ridges. That is why they leave useful prints.'],
        h: 'Look at the skin on your palm closely.', sol: ['Palms have friction ridges.', 'Ridges have minutiae that are unique.', 'So a palm print can identify one person.'], lvl: 1 },
      { t: '4.6', q: 'The palm print was found in October, but it was not matched until December. What was missing?', c: ['A known print from the right person to compare it to', 'A microscope', 'The suspect’s DNA', 'A photo of the bedroom'],
        w: ['Right. A print can only be matched against known prints. Once investigators had Davis’s prints, it matched.', 'Print examiners use magnifiers, but that was not the problem.', 'The print was matched by comparing ridges, not DNA.', 'Photos record the scene, but they cannot match a print to a person.'],
        h: 'A match always needs two things to compare.', sol: ['Crime scene print + known print = comparison.', 'Without his known print, no match was possible.'], lvl: 2 },
      { t: '4.6', q: 'The print from Polly’s bedroom was only a <b>partial</b> print. Could it still be matched?', c: ['Yes, if it has enough clear minutiae to compare', 'No, only full prints can ever be matched', 'Yes, but only if the person has a whorl pattern', 'No, partial prints are class evidence'],
        w: ['Right. Your class says partial prints can match when enough ridge details line up.', 'Partial prints are matched all the time if enough detail is clear.', 'Any pattern can be matched. Whorls are not required.', 'A partial print is still individual evidence if it has enough detail.'],
        h: 'What do examiners compare: the whole print or the details?', sol: ['Examiners compare minutiae.', 'If enough minutiae are clear, a partial print can match.'], lvl: 1 },
      { t: '4.7', q: 'A print on a surface in a bedroom cannot be seen until it is dusted with powder. What kind of print is it?', c: ['Latent', 'Patent', 'Plastic', 'Ulnar'],
        w: ['Right. A latent print is hidden and must be developed to be seen.', 'A patent print is visible without help, like one made in paint or blood.', 'A plastic print is pressed into a soft surface, like wax or putty.', 'Ulnar describes a loop pattern direction, not how the print was left.'],
        h: 'Hidden = ?', sol: ['It could not be seen at first.', 'Hidden prints are latent prints.'], lvl: 1 },
      { t: '4.6', q: 'Two people, A and B, are identical twins. One of them left a print at a scene. Can prints tell which twin it was?', c: ['Yes, identical twins have different fingerprints and palm prints', 'No, identical twins have the same prints', 'Only DNA can tell twins apart', 'Only if one twin has an arch pattern'],
        w: ['Right. Even identical twins have different ridge details.', 'Twins share DNA, not fingerprints.', 'This is backward: identical twins share nearly the same DNA, but their prints differ.', 'Twins can share a pattern type, but the minutiae are still different.'],
        h: 'What does your class say about twins and prints?', sol: ['Identical twins have the same DNA.', 'Their prints are still different.', 'So prints can tell them apart.'], lvl: 2 }
    ]
  }

];

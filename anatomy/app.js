/* asl.cool/anatomy — engine */
(function () {
  var app = document.getElementById('app');
  var KEY = 'aslcool-anatomy-v1';
  var store = { best: {}, bank: {} };
  try { var sv = JSON.parse(localStorage.getItem(KEY)); if (sv) { store.best = sv.best || {}; store.bank = sv.bank || {}; store.warm = sv.warm || null; store.answered = sv.answered || 0; store.wrote = sv.wrote || {}; store.last = sv.last || null; store.plan = sv.plan || null; store.finalSet = sv.finalSet || null; store.pracSet = sv.pracSet || null; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  function best(k) { return store.best[k]; }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var CLUE = {}; AN.clues.forEach(function (c) { CLUE[c.id] = c; });
  var MUS = {}; AN.muscles.forEach(function (m) { MUS[m.id] = m; });

  /* ---------- read aloud ---------- */
  var voice = null, speakingBtn = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices().filter(function (v) { return /^en[-_]US/i.test(v.lang); });
    voice = vs.filter(function (v) { return /Samantha|Google US English|Aria|Jenny|Natural/i.test(v.name); })[0] || vs[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function plain(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).replace(/<br\s*\/?>/gi, '. ').replace(/<\/(li|div|p|tr|h3)>/gi, '. ');
    return d.textContent.replace(/→/g, ', then ').replace(/Ca²⁺/g, 'calcium').replace(/Na⁺/g, 'sodium').replace(/\bACh\b/g, 'A C H').replace(/\bSR\b/g, 'S R').replace(/\s+/g, ' ').trim();
  }
  function say(text, btn) {
    if (!window.speechSynthesis) { alert('Read aloud isn’t available in this browser.'); return; }
    if (speechSynthesis.speaking && speakingBtn === btn) { speechSynthesis.cancel(); mark(null); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.rate = 0.92;
    u.onend = u.onerror = function () { if (speakingBtn === btn) mark(null); };
    mark(btn); speechSynthesis.speak(u);
  }
  function mark(b) { if (speakingBtn) speakingBtn.classList.remove('on'); speakingBtn = b; if (b) b.classList.add('on'); }
  function sayBtn(html, label) { return '<button class="say" type="button" data-say="' + esc(plain(html)) + '" aria-label="Read aloud">🔊' + (label ? ' <span>' + label + '</span>' : '') + '</button>'; }
  document.addEventListener('click', function (e) { var b = e.target.closest('.say'); if (b) { e.preventDefault(); e.stopPropagation(); say(b.getAttribute('data-say'), b); } }, true);
  function stopTalk() { if (window.speechSynthesis) speechSynthesis.cancel(); mark(null); }

  function page(back, body) {
    app.innerHTML = (back ? '<div class="crumbs"><a class="back" href="' + back[0] + '">← ' + esc(back[1]) + '</a></div>' : '') + body;
    window.scrollTo(0, 0);
  }

  /* ---------- diagrams ---------- */
  function diagram(id, opts) {
    if (id === 'sarc') return AN.art.sarc(0, opts);
    if (id === 'sarcslide') return '<div class="small" style="text-align:center">Relaxed</div>' + AN.art.sarc(0, opts) + '<div class="small" style="text-align:center;margin-top:6px">Contracted</div>' + AN.art.sarc(1, opts);
    if (id === 'body-f') return AN.art.body('f', opts);
    if (id === 'body-b') return AN.art.body('b', opts);
    if (id === 'body-d') return AN.art.body('d', opts);
    if (id.indexOf('cu-') === 0) return AN.art.cu(id.slice(3));
    if (id.indexOf('tis-') === 0) return AN.art.tissue(id.slice(4));
    if (id.indexOf('life-') === 0) return AN.art.life(id.slice(5));
    if (id.indexOf('move-') === 0) return AN.art.move(AN.moves[+id.slice(5)][0]);
    if (id.indexOf('myo-') === 0) return AN.art.myo(id.slice(4), 4, false);
    return AN.art[id](opts);
  }
  function hlParts(root, p, cls) {
    root.querySelectorAll('.hot[data-p="' + p + '"]').forEach(function (g) { g.classList.add(cls || 'hl'); });
  }
  function bodyView(id) { var v = MUS[id].view; return v.indexOf('f') >= 0 ? 'f' : v.indexOf('b') >= 0 ? 'b' : 'd'; }
  var LIFECARDS = [
    ['energy', 'isotonic-isometric', '<b>Left:</b> a biceps curl is <b>isotonic</b>: the muscle shortens and the arm moves. <b>Right:</b> a plank is <b>isometric</b>: lots of tension, but the muscle does not change length.'],
    ['energy', 'slow-fast-twitch', '<b>Left:</b> long, steady running uses <b>slow-twitch (red)</b> fibers, which resist fatigue. <b>Right:</b> a sprint start uses <b>fast-twitch (white)</b> fibers: fast and powerful, but they tire quickly.'],
    ['energy', 'oxygen-debt', 'After a sprint you keep breathing hard to repay the <b>oxygen debt</b>: the extra oxygen needed to turn lactic acid back into glucose.'],
    ['energy', 'hypertrophy-atrophy', '<b>Left:</b> forceful exercise makes muscle fibers bigger (<b>hypertrophy</b>). <b>Right:</b> a cast keeps the arm still, so its muscles shrink (<b>atrophy</b>).'],
    ['major', 'antagonists', '<b>Left:</b> lifting bends the elbow. The <b>biceps brachii</b> is the prime mover, and its <b>antagonist</b>, the triceps brachii, relaxes. <b>Right:</b> the arm is straight (extended). To straighten the elbow, the <b>triceps brachii</b> is the prime mover, and the biceps brachii relaxes.']
,
    ['major', 'muscle-origin-insertion', 'The biceps brachii has two heads that start on the <b>scapula</b> (its <b>origin</b>, yellow: the end that stays still). Its tendon crosses the elbow joint and attaches to the <b>radius</b> in the forearm (its <b>insertion</b>, blue: the end that moves). When it contracts, the insertion is pulled toward the origin.'],
    ['major', 'agonist-antagonist', '<b>Red</b> = biceps brachii, <b>blue</b> = triceps brachii. <b>Left:</b> bending the elbow, the biceps is the prime mover and the triceps is the antagonist. <b>Right:</b> straightening the elbow, the jobs switch.'],
    ['layers', 'muscle-bone-attachment', 'The muscle fibers end in a white <b>tendon</b>, and the tendon is anchored into the bone. Muscles pull on bones through their tendons.'],
    ['layers', 'tendon-vs-ligament', '<b>Left:</b> a <b>tendon</b> connects muscle to bone. <b>Right:</b> <b>ligaments</b> connect bone to bone, like these crossing straps that hold the knee together.'],
    ['energy', 'motor-unit-recruitment', '<b>Recruitment:</b> <b>left</b>, only one motor neuron fires, so only its fibers contract (a light lift). <b>Right</b>, all three fire, so many more fibers contract and the force is much stronger.'],
    ['energy', 'muscle-fatigue-recovery', '<b>Left:</b> <b>muscle fatigue</b>: not enough ATP and lactic acid building up. <b>Right:</b> after rest and extra breathing (repaying the oxygen debt), the muscles recover.']
,
    ['energy', 'atp', '<b>ATP</b> (adenosine triphosphate): an adenine (blue), a sugar (red), and <b>three phosphates</b> (gold). Snapping off the last phosphate releases the energy muscles use. Stored ATP lasts only about <b>6 seconds</b>.'],
    ['energy', 'creatine-phosphate', '<b>Creatine phosphate</b> (left) hands its phosphate to <b>ADP</b> (right, only two phosphates), which turns it back into ATP. Fast, but it runs out in about <b>10 to 20 seconds</b>.'],
    ['energy', 'aerobic-respiration', '<b>Aerobic respiration</b> needs a <b>mitochondrion</b>, <b>oxygen</b> (blue), and <b>glucose</b>. It makes lots of ATP, plus carbon dioxide and water. Slow, but it can last for hours.'],
    ['energy', 'mitochondrion', 'A <b>mitochondrion</b>: the folded inner membrane gives lots of room to make ATP. Slow-twitch (red) fibers are packed with them.'],
    ['energy', 'anaerobic-glycolysis', '<b>Anaerobic respiration</b> (no oxygen) starts with <b>glycolysis</b>: one <b>glucose</b> (left, 6 carbons) is split into two <b>pyruvic acid</b> molecules (middle, 3 carbons each). That makes only a little ATP: a net of 2 (right). Without oxygen, the pyruvic acid then becomes <b>lactic acid</b> (not shown).'],
    ['slide', 'calcium-release', 'The <b>sarcoplasmic reticulum</b> (purple) releases <b>calcium</b> (gold) around the filaments. Calcium binds troponin, tropomyosin moves, and the myosin heads can grab actin.']
  ];
  var LIFEQ = [
    ['isotonic-isometric', 'On the left, he is doing a biceps curl. What kind of contraction is it?', ['isotonic', 'isometric', 'complete tetanus', 'muscle tone'], 'A curl is <b>isotonic</b>: the muscle shortens and the arm moves.'],
    ['isotonic-isometric', 'On the right, he is holding a plank. What kind of contraction is it?', ['isometric', 'isotonic', 'a single twitch', 'summation'], 'A plank is <b>isometric</b>: tension rises but the muscles do not change length.'],
    ['slow-fast-twitch', 'On the left, she is on a long, steady run. Which fibers does she mostly use?', ['slow-twitch (red) fibers', 'fast-twitch (white) fibers', 'smooth muscle fibers', 'cardiac muscle fibers'], '<b>Slow-twitch (red)</b> fibers have lots of myoglobin and mitochondria, so they resist fatigue: perfect for endurance.'],
    ['slow-fast-twitch', 'On the right, he explodes out of the starting blocks. Which fibers does he mostly use?', ['fast-twitch (white) fibers', 'slow-twitch (red) fibers', 'smooth muscle fibers', 'cardiac muscle fibers'], '<b>Fast-twitch (white)</b> fibers contract fast and powerfully, but they tire quickly.'],
    ['oxygen-debt', 'She just finished a sprint and cannot stop breathing hard. Why?', ['She is repaying an oxygen debt: extra oxygen to turn lactic acid back into glucose.', 'Her muscles are rebuilding creatine phosphate without any oxygen.', 'Her muscles are stuck in complete tetanus.', 'Her muscle tone has dropped to zero.'], 'After hard exercise, the body needs extra oxygen (the <b>oxygen debt</b>) to turn the lactic acid back into glucose.'],
    ['antagonists', 'On the left, lifting the backpack bends his elbow. Which muscle is the prime mover?', ['biceps brachii', 'triceps brachii', 'deltoid', 'pectoralis major'], 'The <b>biceps brachii</b> is the prime mover for bending (flexing) the elbow.'],
    ['antagonists', 'While his elbow bends, which muscle is the antagonist that relaxes?', ['triceps brachii', 'biceps brachii', 'brachialis', 'latissimus dorsi'], 'The <b>triceps brachii</b> does the opposite movement (extends the elbow), so it is the antagonist and relaxes.'],
    ['hypertrophy-atrophy', 'On the left, she lifts weights week after week. What happens to her muscle fibers?', ['They get bigger (hypertrophy).', 'They shrink (atrophy).', 'They turn into smooth muscle.', 'They stay in tetanus.'], 'Forceful exercise makes muscle fibers bigger: <b>hypertrophy</b>.'],
    ['hypertrophy-atrophy', 'On the right, her arm has been in a cast for weeks. What happens to those muscles?', ['They shrink (atrophy).', 'They get bigger (hypertrophy).', 'They gain more nuclei.', 'They build up an oxygen debt.'], 'Muscles that are not used shrink: <b>atrophy</b>.']
,
    ['muscle-origin-insertion', 'The biceps brachii is attached at the scapula and on the forearm. Which end is the origin?', ['the scapula end, which stays still', 'the forearm end, which moves', 'the middle of the muscle', 'whichever end is bigger'], 'The <b>origin</b> is the attachment on the bone that stays still: here, the scapula. The <b>insertion</b> is on the forearm, which moves.'],
    ['muscle-origin-insertion', 'When the biceps brachii contracts, what happens?', ['The insertion is pulled toward the origin.', 'The origin is pulled toward the insertion.', 'The muscle pushes the forearm away.', 'Both bones stay still.'], 'Muscles only pull: the <b>insertion</b> (on the bone that moves) is pulled toward the <b>origin</b>.'],
    ['agonist-antagonist', 'On the right, the arm straightens. Which muscle is the prime mover now?', ['triceps brachii (blue)', 'biceps brachii (red)', 'deltoid', 'brachioradialis'], 'Straightening (extending) the elbow is the <b>triceps brachii</b>\'s job, so now the biceps is the antagonist.'],
    ['muscle-bone-attachment', 'What is the white band that ties the muscle to the bone?', ['a tendon', 'a ligament', 'the sarcolemma', 'the endomysium'], 'A <b>tendon</b> connects muscle to bone.'],
    ['tendon-vs-ligament', 'On the right, the straps inside the knee connect bone to bone. What are they?', ['ligaments', 'tendons', 'fascicles', 'myofibrils'], '<b>Ligaments</b> connect bone to bone. Tendons connect muscle to bone.'],
    ['motor-unit-recruitment', 'On the right, all three motor neurons fire. What is this called, and why do it?', ['recruitment: more motor units make more force', 'tetanus: the muscle never relaxes', 'muscle tone: a few fibers stay ready', 'fatigue: the muscle runs out of ATP'], '<b>Recruitment</b> is turning on more motor units for more force.'],
    ['muscle-fatigue-recovery', 'On the left, his muscles cannot keep contracting. What is this?', ['muscle fatigue', 'muscle tone', 'hypertrophy', 'complete tetanus'], '<b>Muscle fatigue</b>: not enough ATP, and lactic acid builds up.']
,
    ['atp', 'How many phosphates does ATP have?', ['three', 'two', 'one', 'four'], '<b>Tri</b>phosphate = three phosphates. ADP (<b>di</b>phosphate) has two.'],
    ['creatine-phosphate', 'Creatine phosphate gives its phosphate to ADP. What does that make?', ['ATP', 'lactic acid', 'glucose', 'acetylcholine'], 'Adding a phosphate to ADP remakes <b>ATP</b>. This is the fastest way to remake ATP, but it lasts only 10 to 20 seconds.'],
    ['aerobic-respiration', 'Which way of making ATP needs a mitochondrion and oxygen?', ['aerobic respiration', 'anaerobic respiration', 'creatine phosphate', 'stored ATP'], '<b>Aerobic</b> respiration happens in the mitochondria and needs oxygen. It makes the most ATP.'],
    ['anaerobic-glycolysis', 'Without oxygen, glucose is split and the leftovers become what?', ['lactic acid', 'carbon dioxide and water', 'creatine phosphate', 'acetylcholine'], 'In <b>anaerobic</b> respiration, glucose becomes pyruvic acid, then <b>lactic acid</b>.'],
    ['calcium-release', 'What releases the calcium (gold) onto the filaments?', ['the sarcoplasmic reticulum', 'the mitochondrion', 'the motor neuron', 'the T-tubule'], 'The <b>sarcoplasmic reticulum</b> stores calcium and releases it when the impulse arrives.']
  ];
  var TIS = [
    ['skeletal', 'skeletal muscle', 'long, straight, unbranched fibers with stripes (striations) and many nuclei pushed to the edges.', 'It moves the bones and is voluntary.', 'Long parallel fibers, stripes, many nuclei at the edges'],
    ['cardiac', 'cardiac muscle', 'branched, striped cells with one or two nuclei in the middle, joined by dark wavy lines (intercalated discs).', 'Found only in the heart; involuntary.', 'Branching cells joined by dark wavy intercalated discs'],
    ['smooth', 'smooth muscle', 'spindle-shaped cells (thick in the middle, pointed ends), no stripes, one nucleus in the center.', 'In the walls of hollow organs and blood vessels; involuntary.', 'Spindle-shaped cells, no stripes, one central nucleus']
  ];
  function tissuesPage() {
    stopTalk();
    page(['#s/layers', 'Muscle structure'], '<div class="card"><h2>🧫 The 3 kinds of muscle tissue</h2><p class="lead">What each looks like under a microscope.</p><div class="tisgrid">' +
      TIS.map(function (t) { return '<div class="tiscard"><div class="diawrap">' + AN.art.tissue(t[0]) + '</div><h3>' + esc(cap(t[1])) + ' ' + sayBtn(cap(t[1]) + ': ' + t[2] + ' ' + t[3]) + '</h3><div>' + esc(cap(t[2])) + '</div><div class="small">' + esc(t[3]) + '</div></div>'; }).join('') +
      '</div><div class="actions"><a class="btn primary" href="#a/layers/tissue">🧫 Quiz me: name the tissue</a></div></div>');
  }
  function picFor(id) { var c = AN.art.cuOf[id]; return c && Math.random() < 0.5 ? 'cu-' + c[Math.floor(Math.random() * c.length)] : 'body-' + bodyView(id); }
  function isBodyPic(p) { return p.indexOf('body') === 0 || p.indexOf('cu-') === 0 || AN.art.photoKeys.indexOf(p) >= 0; }
  function onPic(m) { return !m.deep || m.view.indexOf('d') >= 0; }
  var VIEWNAME = { f: 'Front', b: 'Back', d: 'Deep front' };

  /* ---------- order steps ---------- */
  AN.steps = {
    contract: { name: 'Contraction, step by step', items: [
      'A nerve impulse reaches the synaptic knob, and calcium enters the knob.',
      'The synaptic knob releases acetylcholine (ACh) into the synaptic cleft.',
      'ACh binds to receptors on the motor end plate.',
      'Sodium rushes into the muscle fiber; an action potential spreads along the sarcolemma.',
      'The impulse travels down the T-tubules, deep into the fiber.',
      'The sarcoplasmic reticulum releases calcium.',
      'Calcium binds to troponin.',
      'Troponin pulls tropomyosin off the binding sites on actin.',
      'Myosin heads (crossbridges) attach to actin.',
      'Powerstroke: myosin pulls actin toward the center, and the Z lines move closer.',
      'ATP makes myosin let go, and ATP is used to cock the head back for the next pull.'] },
    cycle: { name: 'The crossbridge cycle', items: [
      'ATP is broken down into ADP + P, which "cocks" the myosin head.',
      'Calcium has uncovered actin, so the cocked myosin head attaches to a binding site on actin.',
      'Powerstroke: the head springs forward and pulls the actin; ADP and P are released.',
      'A new ATP binds to the myosin head (it is not broken down yet).',
      'The myosin head lets go of actin.',
      'The new ATP is broken down, cocking the head again, ready to grab the next spot.'] },
    relax: { name: 'Relaxing, step by step', items: [
      'The nerve impulse stops.',
      'Acetylcholinesterase breaks down the ACh in the synaptic cleft.',
      'Calcium is pumped back into the sarcoplasmic reticulum (this uses ATP).',
      'With no calcium on troponin, tropomyosin covers actin\'s binding sites again.',
      'Myosin can\'t grab actin, so the filaments slide back and the muscle relaxes.'] }
  };

  /* ---------- sections & activities ---------- */
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function ids(prefix, list) { return list.map(function (x) { return prefix + x; }); }
  var FRONTISH = AN.muscles.filter(onPic);
  var OIM = AN.muscles.filter(function (m) { return m.o; });
  function vocIds(sec) { var out = []; AN.vocab.forEach(function (v, i) { if (!sec || v[2] === sec) out.push('voc:' + i); }); return out; }

  var SECTIONS = [
    { id: 'name', num: 1, name: 'Naming muscles', color: '#f2668b', emoji: '🏷️', blurb: 'Every muscle name is a clue. Crack the code.',
      acts: [
        { id: 'clue', icon: '🧩', name: 'Which clue is it?', p: 'Sort each word part into one of the 7 clues', n: 12, gen: function () { return ids('clue:', range(AN.parts.length)); } },
        { id: 'mean', icon: '🔤', name: 'What does it mean?', p: 'Word part → its meaning', n: 12, gen: function () { return ids('mean:', range(AN.parts.length)); } },
        { id: 'decode', icon: '🔍', name: 'Decode the name', p: 'Full muscle name → what it tells you', n: 10, gen: function () { return ids('decode:', range(AN.names.length)); } },
        { id: 'build', icon: '🏗️', name: 'Name that muscle', p: 'Description → the muscle name', n: 10, gen: function () { return ids('build:', range(AN.names.length)); } }
      ],
      links: [['#sheet', '📄', 'Word-part decoder sheet', 'All the word parts on one page (printable)']] },
    { id: 'major', num: 2, name: 'Major muscles', color: '#f5c537', emoji: '💪', blurb: 'Where they are, what they do, who works against whom.',
      acts: [
        { id: 'find', icon: '👆', name: 'Find it on the body', p: 'Tap the muscle we name', n: 12, gen: function () { return ids('find:', FRONTISH.map(function (m) { return m.id; })); } },
        { id: 'nameit', icon: '🟨', name: 'Name the yellow muscle', p: 'One muscle lights up: what is it?', n: 12, gen: function () { return ids('nameit:', FRONTISH.map(function (m) { return m.id; })); } },
        { id: 'spell', icon: '⌨️', name: 'Type the name', p: 'Spell the yellow muscle, like a labeling test', n: 12, gen: function () { return ids('spell:', FRONTISH.map(function (m) { return m.id; })); } },
        { id: 'does', icon: '⚙️', name: 'What does it do?', p: 'Muscle → its action', n: 12, gen: function () { return ids('does:', FRONTISH.map(function (m) { return m.id; })); } },
        { id: 'oi', icon: '📌', name: 'Origin and insertion', p: 'The 10 starred (*) muscles from your packet', n: 12, gen: function () { var o = []; OIM.forEach(function (m) { o.push('oi:' + m.id + ':o', 'oi:' + m.id + ':i', 'oiw:' + m.id); }); return o; } },
        { id: 'anti', icon: '↔️', name: 'Opposite muscles', p: 'Which muscle works against it? (antagonists)', n: 10, gen: function () { return AN.muscles.filter(function (m) { return m.anti; }).map(function (m) { return 'anti:' + m.id; }); } },
        { id: 'teams', icon: '🤝', name: 'Teams and movements', p: 'Prime mover, antagonist, synergist, fixator, movement words, muscle jobs', n: 12, gen: function () { return ids('q:major:', range(AN.q.major.length)); } },
        { id: 'moves', icon: '🏃', name: 'Name the movement', p: 'Watch it move: flexion, abduction, dorsiflexion…', n: 12, gen: function () { var o = []; AN.moves.forEach(function (m, i) { o.push('mv:' + i); }); return o.concat(shuffle(ids('mvn:', range(AN.moves.length))).slice(0, 6)); } },
        { id: 'match', icon: '🔗', name: 'Match it', p: 'Match words to meanings, like the class quiz', match: 'major' }
      ],
      links: [['#regions', '🗺️', 'Muscles by body region', 'Study one group at a time, the way the slides do'], ['#moves', '🏃', 'See every movement', 'Moving pictures of all 14 movement words'], ['#x/body', '🧍', 'Explore the body', 'Tap any muscle to see its name and job'], ['#cards/muscles', '🃏', 'Muscle flashcards', 'Name ↔ where it is and what it does'], ['#cards/oi', '🃏', 'Origin and insertion flashcards', 'The 10 starred muscles']] },
    { id: 'layers', num: 3, name: 'Muscle structure', color: '#3ecf8e', emoji: '🧵', blurb: 'Muscle → fascicle → fiber → myofibril, and the wrappers.',
      acts: [
        { id: 'label', icon: '👆', name: 'Label the layers', p: 'Tap the part we name', n: 10, gen: function () { return ids('lab:layers:', Object.keys(AN.art.parts.layers)); } },
        { id: 'spell', icon: '⌨️', name: 'Type the layer names', p: 'Spell the yellow part', n: 10, gen: function () { return ids('spl:layers:', Object.keys(AN.art.parts.layers)); } },
        { id: 'labfib', icon: '🔬', name: 'Label inside a fiber', p: 'Sarcolemma, SR, T-tubules, triads, mitochondria', n: 10, gen: function () { return ids('lab:fiber:', Object.keys(AN.art.parts.fiber)).concat(ids('spl:fiber:', Object.keys(AN.art.parts.fiber))); } },
        { id: 'tissue', icon: '🧫', name: 'Name the tissue', p: 'Skeletal, cardiac or smooth, under the microscope', n: 6, gen: function () { return ids('tis:', TIS.map(function (t) { return t[0]; })).concat(ids('tisc:', TIS.map(function (t) { return t[0]; }))); } },
        { id: 'quiz', icon: '❓', name: 'Structure quiz', p: 'Wrappers, sarco- words, 3 tissue types', n: 12, gen: function () { return ids('q:layers:', range(AN.q.layers.length)); } },
        { id: 'match', icon: '🔗', name: 'Match it', p: 'Match words to meanings, like the class quiz', match: 'layers' }
      ],
      links: [['#x/layers', '🔎', 'Explore the layers', 'Tap any part to see what it is'], ['#x/fiber', '🔬', 'Explore inside a fiber', 'Sarcolemma, SR, T-tubules, triads, mitochondria'], ['#tissues', '🧫', 'The 3 kinds of muscle tissue', 'What each looks like under the microscope']] },
    { id: 'sarc', num: 4, name: 'The sarcomere', color: '#a685f2', emoji: '📏', blurb: 'Z, M, A, I, H, and what shrinks when you flex.',
      acts: [
        { id: 'label', icon: '👆', name: 'Label the sarcomere', p: 'Tap the part we name', n: 8, gen: function () { return ids('lab:sarc:', Object.keys(AN.art.parts.sarc)); } },
        { id: 'labp', icon: '🔬', name: 'Label the sarcomere picture', p: 'Z disc, M line, filaments, and the bands', n: 8, gen: function () { return ids('lab:sarcp:', Object.keys(AN.art.parts.sarcp)); } },
        { id: 'spell', icon: '⌨️', name: 'Type the sarcomere parts', p: 'Spell the yellow part', n: 8, gen: function () { return ids('spl:sarc:', Object.keys(AN.art.parts.sarc)); } },
        { id: 'quiz', icon: '❓', name: 'Sarcomere quiz', p: 'Bands, filaments, what changes', n: 12, gen: function () { return ids('q:sarc:', range(AN.q.sarc.length)); } },
        { id: 'match', icon: '🔗', name: 'Match it', p: 'Match words to meanings, like the class quiz', match: 'sarc' }
      ],
      links: [['#x/sarc', '🎚️', 'Squeeze the sarcomere', 'Drag the slider and watch what shrinks'], ['#x/sarcp', '🔬', 'Explore the sarcomere picture', 'Tap the filaments and the bands']] },
    { id: 'slide', num: 5, name: 'Sliding filament', color: '#4ab0f5', emoji: '⚡', blurb: 'From nerve signal to powerstroke, in order.',
      acts: [
        { id: 'contract', icon: '🔢', name: 'Put contraction in order', p: 'Tap the steps in order', order: 'contract' },
        { id: 'cycle', icon: '🔁', name: 'Put the crossbridge cycle in order', p: 'ATP, cock, attach, powerstroke, let go', order: 'cycle' },
        { id: 'relax', icon: '🔢', name: 'Put relaxing in order', p: 'Tap the steps in order', order: 'relax' },
        { id: 'labnmj', icon: '👆', name: 'Label the nerve–muscle meeting', p: 'Neuromuscular junction parts', n: 10, gen: function () { return ids('lab:nmj:', Object.keys(AN.art.parts.nmj)); } },
        { id: 'labmu', icon: '🌳', name: 'Label the motor unit', p: 'One neuron and all the fibers it controls', n: 4, gen: function () { return ids('lab:mu:', Object.keys(AN.art.parts.mu)); } },
        { id: 'labxb', icon: '👆', name: 'Label the crossbridge close-up', p: 'Actin, tropomyosin, troponin, myosin', n: 7, gen: function () { return ids('lab:xb:', Object.keys(AN.art.parts.xb)); } },
        { id: 'spell', icon: '⌨️', name: 'Type the part names', p: 'Nerve–muscle meeting and crossbridge parts', n: 10, gen: function () { return ids('spl:nmj:', Object.keys(AN.art.parts.nmj)).concat(ids('spl:xb:', Object.keys(AN.art.parts.xb))); } },
        { id: 'quiz', icon: '❓', name: 'Sliding filament quiz', p: 'ACh, sodium, calcium, troponin, ATP', n: 14, gen: function () { return ids('q:slide:', range(AN.q.slide.length)); } },
        { id: 'match', icon: '🔗', name: 'Match it', p: 'Match words to meanings, like the class quiz', match: 'slide' }
      ],
      links: [['#x/nmj', '🔎', 'Explore the nerve–muscle meeting', 'Neuromuscular junction, ACh, end plate, T-tubule'], ['#x/mu', '🌳', 'Explore a motor unit', 'One neuron and all the fibers it controls'], ['#x/xb', '🔎', 'Explore the crossbridge', 'Why calcium unlocks actin']] },
    { id: 'energy', num: 6, name: 'Energy and muscle responses', color: '#ff9f43', emoji: '🔋', blurb: 'ATP sources, twitch and tetanus, tone, fast and slow fibers.',
      acts: [
        { id: 'quiz', icon: '❓', name: 'Energy and responses quiz', p: 'CP, aerobic, anaerobic, twitch, tetanus, fiber types', n: 14, gen: function () { return ids('q:energy:', range(AN.q.energy.length)); } },
        { id: 'match', icon: '🔗', name: 'Match it', p: 'Match words to meanings', match: 'energy' },
        { id: 'life', icon: '🏋️', name: 'Picture it', p: 'Questions about the pictures from every section', n: 10, gen: function () { return ids('life:', range(LIFEQ.length)); } }
      ],
      links: [['#myo', '📈', 'Myogram lab', 'Twitch, summation, tetanus and recruitment on a live graph']] }
  ];

  /* ---------- 2026-12-12 the whole course ----------
     Colleen: "now that we're building the whole class, it should just be the course name." Units 1, 2, 3, and 3.2 come from course-u*.js
     (AN.addUnit); Unit 4 Muscular System is the six sections above. Each new section gets: Learn notes, a Label activity for every picture,
     Type the names, a quiz, Key words, Match it, flashcards, Explore pictures, See-it cards, and its "Don't mix these up" pairs.
     Teacher Portal ids for new sections are 'c.<section id>' (features.json); the six muscle sections keep u1-u6. */
  var UNITS = [], UNIT = {}, MIX = [], MIXI = {}, PICSEC = {};
  var NEWSECS = [];
  (function () {
    SECTIONS.forEach(function (s) {
      s.unit = 'u4';
      Object.keys(AN.labs || {}).filter(function (id) { return AN.labs[id].sec === s.id; }).forEach(function (id) { var lb = AN.labs[id]; s.links.push(['#lab/' + id, lb.emoji, lb.name, lb.sub]); });   // 2026-12-15: Unit 4 pages were missing their labs
    });
    var order = { u1: 1, u2: 2, u3: 3, u32: 4 };
    (AN.units || []).slice().sort(function (a, b) { return (order[a.id] || 9) - (order[b.id] || 9); }).forEach(function (u) {
      var U = { id: u.id, num: u.num, name: u.name, color: u.color, emoji: u.emoji, tile: u.tile, blurb: u.blurb, secs: [] };
      (u.sections || []).forEach(function (s, i) {
        AN.notes[s.id] = s.notes || [];
        AN.q[s.id] = (s.q || []).map(function (q) { var c = {}; for (var k in q) c[k] = q[k]; if (c.pic) c.before = true; return c; });      /* unit pictures show BEFORE the answer, with the part lit */
        (s.vocab || []).forEach(function (v) { AN.vocab.push([v[0], v[1], s.id]); });
        var pk = Object.keys(s.pics || {});
        pk.forEach(function (k) { AN.art.addPhoto(k, s.pics[k]); PICSEC[k] = s.id; });
        (s.life || []).forEach(function (l) { AN.art.addLife(l[0], l[1], l[2], l[3]); LIFECARDS.push([s.id, l[0], l[4]]); });
        var acts = [];
        pk.forEach(function (k) { var parts = Object.keys(s.pics[k].parts); acts.push({ id: 'l-' + k, icon: '👆', name: 'Label: ' + s.pics[k].name, p: 'Tap the part we name', n: Math.min(10, parts.length), gen: function () { return ids('lab:' + k + ':', parts); } }); });
        if (pk.length) acts.push({ id: 'type', icon: '⌨️', name: 'Type the names', p: 'Spell the glowing part, like a lab practical', n: 10, gen: function () { var o = []; pk.forEach(function (k) { o = o.concat(ids('spl:' + k + ':', Object.keys(s.pics[k].parts))); }); return o; } });
        if (AN.q[s.id].length) acts.push({ id: 'quiz', icon: '❓', name: 'Quiz: ' + s.name, p: AN.q[s.id].length + ' questions. Every wrong answer tells you why', n: 10, gen: function () { return ids('q:' + s.id + ':', range(AN.q[s.id].length)); } });
        var nv = (s.vocab || []).length;
        if (nv >= 4) acts.push({ id: 'words', icon: '🔤', name: 'Key words', p: 'Word → what it means', n: 10, gen: function () { return vocIds(s.id); } });
        if (nv >= 6) acts.push({ id: 'match', icon: '🔗', name: 'Match it', p: 'Match words to their meanings', match: s.id });
        var sec = { id: s.id, num: i + 1, unit: u.id, fid: 'c.' + s.id, name: s.name, color: s.color || u.color, emoji: s.emoji || u.emoji, blurb: s.blurb || '', acts: acts,
          links: pk.map(function (k) { return ['#x/' + k, '🔎', 'Explore: ' + s.pics[k].name, 'Tap any part to see what it is']; }).concat(Object.keys(AN.labs || {}).filter(function (id) { return AN.labs[id].sec === s.id; }).map(function (id) { var lb = AN.labs[id]; return ['#lab/' + id, lb.emoji, lb.name, lb.sub]; })) };
        NEWSECS.push(sec); U.secs.push(sec);
      });
      (u.mixups || []).forEach(function (m) { m.unit = u.id; MIX.push(m); });
      (u.write || []).forEach(function (w) { AN.write.push(w); });
      UNITS.push(U);
    });
    (AN.mixups4 || []).forEach(function (m) { m.unit = 'u4'; MIX.push(m); });
    UNITS.push({ id: 'u4', num: '4', name: 'Muscular System', color: '#f2668b', emoji: '💪', tile: 'img/tile-major.jpg', blurb: 'Naming muscles, the major muscles, muscle structure, the sarcomere, sliding filament, and energy.', secs: SECTIONS.slice() });
    SECTIONS = NEWSECS.concat(SECTIONS);
    UNITS.forEach(function (u) { UNIT[u.id] = u; });
    MIX.forEach(function (m) { MIXI[m.id] = m; });
    SECTIONS.forEach(function (s) {      /* each section's mix-up pairs become one more activity */
      var mine = MIX.filter(function (m) { return m.sec === s.id; }); if (!mine.length) return;
      var mi = -1; s.acts.forEach(function (a, k) { if (a.match) mi = k; });
      var act = { id: 'mix', icon: '⚖️', name: 'Don’t mix these up', p: mine.map(function (m) { return m.title; }).join(' · '), n: 10, gen: function () { var o = []; mine.forEach(function (m) { m.q.forEach(function (q, j) { o.push('mx:' + m.id + ':' + j); }); }); return o; } };
      if (mi >= 0) s.acts.splice(mi, 0, act); else s.acts.push(act);
    });
  })();
  function unitOf(sc) { return sc ? UNIT[sc.unit] : null; }
  function uName(u) { return 'Unit ' + u.num + ': ' + u.name; }
  var SEC = {}; SECTIONS.forEach(function (s) { SEC[s.id] = s; });
  function unitOpen(id) { return !window.ASLF || window.ASLF.show(id); }      // 2026-12-11 Teacher Portal: closed units stay out of mixed practice
  function secOpen(sc) { return !sc || unitOpen(sc.fid || 'u' + sc.num); }      /* muscle section num 1-6 = features.json u1-u6; new sections c.<id> */
  function unitIsOpen(u) { return u && u.secs.some(secOpen); }
  function openUnits() { return UNITS.filter(unitIsOpen); }
  function openSecs() { return SECTIONS.filter(secOpen); }
  function idKey(id) { var b = String(id).split(':'); return /^(q|lab|spl|mx)$/.test(b[0]) ? b[0] + ':' + b[1] : b[0]; }
  var KEYSEC = {}; SECTIONS.forEach(function (sc) { sc.acts.forEach(function (a) { if (a.gen) a.gen().forEach(function (id) { if (!KEYSEC[idKey(id)]) KEYSEC[idKey(id)] = sc.id; }); }); });
  function itemOpen(id) {      /* which section a question id comes from (saved mistakes, warm-up); unknown ids stay open */
    var b = String(id).split(':'), sid = b[0] === 'voc' ? (AN.vocab[+b[1]] || [])[2] : KEYSEC[idKey(id)];
    return !sid || secOpen(SEC[sid]);
  }
  function qo(t) { return !!(t && window.ASLF && window.ASLF.qOff && window.ASLF.qOff(t)); }      // per-question switch (2026-12-11): a teacher hid this question
  function qb(t, u) { return t && window.ASLF && window.ASLF.qBtn ? window.ASLF.qBtn(t, u) : ''; }
  var QCOUNT = null;
  function qText(id) {      /* a question's original prompt, or '' when it can't be hidden (prompts shared by many questions, like "Name the muscle in yellow") */
    if (!window.ASLF || !(window.ASLF.qOff || window.ASLF.qBtn)) return '';
    function txt(x) { var it = null; try { it = makeItem0(x); } catch (e) {} return it ? String(it.q || it.ask || '') : ''; }
    if (!QCOUNT) { QCOUNT = {}; SECTIONS.forEach(function (sc) { sc.acts.forEach(function (a) { if (a.gen) a.gen().forEach(function (x) { var t = txt(x); QCOUNT[t] = (QCOUNT[t] || 0) + 1; }); }); }); }
    var t = txt(id); return QCOUNT[t] === 1 || /^(q|life|mx):/.test(id) ? t : '';      /* written bank questions: same words = same question */
  }
  function qOK(id) { return !qo(qText(id)); }
  function qUnit(id) { var sc = SEC[KEYSEC[idKey(id)]]; return sc ? 'Unit ' + unitOf(sc).num + ' · ' + sc.name : ''; }

  /* ---------- item factory ---------- */
  function others(list, notIdx, n, filter) {
    var pool = []; list.forEach(function (x, i) { if (i !== notIdx && (!filter || filter(x, i))) pool.push(i); });
    return shuffle(pool).slice(0, n);
  }
  function piecesHtml(p) {
    return '<div class="pieces">' + p.map(function (pc) {
      var c = CLUE[pc[1]];
      var part = AN.parts.filter(function (x) { return x[0] === pc[0]; })[0];
      var mean = part ? part[2] : ({ sterno: 'sternum (breastbone)', cleido: 'clavicle (collarbone)', mastoid: 'mastoid process (bump behind the ear)', brachio: 'arm (humerus)' })[pc[0]] || '';
      return '<span class="piece" style="--pc:' + c.color + '"><small>' + c.emoji + ' ' + c.name + '</small><b>' + esc(pc[0]) + '</b>' + esc(mean) + '</span>';
    }).join('') + '</div>';
  }

  var LOOK = [['maximus', 'major', 'magnus', 'vastus', 'latissimus'], ['dorsi', 'posterior'], ['medialis', 'internal'], ['lateralis', 'external'], ['trapezius', 'rhomboid'], ['minimus', 'minor'], ['longus', 'longissimus'], ['brevis', 'minimus', 'minor']];
  function look(a, b) { return LOOK.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; }); }
  /* ---------- typed answers ---------- */
  var EXTRA = { 'cross-bridge head (myosin head)': ['crossbridge', 'cross bridge', 'crossbridge head', 'myosin head'], 'acetylcholine (ACh) in vesicles': ['acetylcholine', 'ACh', 'synaptic vesicles', 'vesicles'] };
  var KNOWN = null;
  function known() {
    if (KNOWN) return KNOWN; KNOWN = {};
    var names = AN.muscles.map(function (m) { return m.name; });
    Object.keys(AN.art.parts).forEach(function (d) { Object.keys(AN.art.parts[d]).forEach(function (k) { names.push(AN.art.parts[d][k][0]); }); });
    names.forEach(function (n) { alts(n).forEach(function (a) { KNOWN[a] = 1; }); });
    return KNOWN;
  }
  function norm(t) { var n = String(t).toLowerCase().replace(/disk/g, 'disc').replace(/fibre/g, 'fiber').replace(/[^a-z]/g, ''); var m = n.replace(/^the/, '').replace(/muscle$/, ''); return m.length >= 3 ? m : n; }
  function alts(name) {
    var out = [name], m = /^(.*?)\s*\(([^)]*)\)\s*(.*)$/.exec(name);
    if (m) { var a = m[1], b = m[2], c = m[3]; out.push((a + ' ' + c).trim(), (b + ' ' + c).trim()); if (!c) { out.push(a); if (b.length > 1) out.push(b); } }
    (EXTRA[name] || []).forEach(function (x) { out.push(x); });
    return out.map(norm).filter(function (x, i, arr) { return x && arr.indexOf(x) === i; });
  }
  function lev(a, b) {
    var d = [], i, j; for (i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (j = 1; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    for (i = 2; i <= a.length; i++) for (j = 2; j <= b.length; j++) if (a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    return d[a.length][b.length];
  }
  function checkTyped(typed, name) {
    var t = norm(typed); if (!t) return 'empty';
    var as = alts(name);
    if (as.indexOf(t) >= 0) return 'exact';
    if (known()[t]) return 'wrong';
    var dA = Math.min.apply(null, as.map(function (a) { return lev(t, a); }));
    if (Object.keys(known()).some(function (k) { return as.indexOf(k) < 0 && lev(t, k) <= dA; })) return 'wrong';
    for (var i = 0; i < as.length; i++) if (as[i].length >= 6 && lev(t, as[i]) <= Math.max(1, Math.floor(as[i].length / 6))) return 'close';
    return 'wrong';
  }
  function plainName(name) { return name.replace(/\s*\([^)]*\)/, '').replace(/ in vesicles$/, ''); }

  function makeItem(id) {
    var it = makeItem0(id); if (!it || it.trickDone) return it;
    var isc = SEC[KEYSEC[idKey(id)]]; if (isc && isc.unit !== 'u4') { it.trickDone = true; return it; }      /* muscle memory tricks only on Unit 4 items */
    var mid = null;
    if (it.target && MUS[it.target]) mid = it.target; else if (it.hl && MUS[it.hl]) mid = it.hl;
    else id.split(':').slice(1).forEach(function (b) { if (!mid && MUS[b]) mid = b; });
    var tr = mid && AN.tricks[mid];
    if (tr) {
      var th = '<div class="trick">💡 ' + esc(tr) + '</div>';
      if (it.whyRight) it.whyRight += th;
      if (it.ch) it.ch.forEach(function (c) { if (c.ok) c.why = (c.why || '') + th; });
    }
    it.trickDone = true;
    return it;
  }
  function makeItem0(id) {
    var bits = id.split(':'), kind = bits[0];
    if (kind === 'clue') {
      var p = AN.parts[+bits[1]]; var c = CLUE[p[1]];
      return { id: id, type: 'bins', part: p, right: p[1], q: 'Which clue does <b>' + p[0] + '</b> give?',
        ans: c.emoji + ' ' + c.name,
        whyRight: '<b>' + p[0] + '</b> means <b>' + p[2] + '</b>, so it tells ' + c.tell + '.' + (p[4] ? ' ' + p[4] : ''),
        whyWrong: function (cid) { var w = CLUE[cid]; return w.name + ' words tell ' + w.tell + '. <b>' + p[0] + '</b> means "' + p[2] + '," which is not that.'; },
        hint: 'Think about what "' + p[0] + '" sounds like. ' };
    }
    if (kind === 'mean') {
      var i = +bits[1], p2 = AN.parts[i];
      var same = others(AN.parts, i, 3, function (x) { return x[1] === p2[1] && x[2] !== p2[2] && !look(x[0], p2[0]); });
      if (same.length < 3) same = same.concat(others(AN.parts, i, 3 - same.length, function (x, k) { return same.indexOf(k) < 0 && x[2] !== p2[2] && !look(x[0], p2[0]); }));
      return { id: id, type: 'mc', q: 'What does <b>' + p2[0] + '</b> mean?', sub: 'It is a ' + CLUE[p2[1]].name.toLowerCase() + ' clue. Example: ' + p2[3],
        ch: [{ t: p2[2], ok: true, why: '<b>' + p2[0] + '</b> = ' + p2[2] + '.' + (p2[4] ? ' ' + p2[4] : '') }].concat(same.map(function (k) {
          var o = AN.parts[k]; return { t: o[2], why: '"' + o[2] + '" is what <b>' + o[0] + '</b> means, not ' + p2[0] + '.' };
        })) };
    }
    if (kind === 'decode') {
      var n = AN.names[+bits[1]];
      var why = 'Break it apart:' + piecesHtml(n.p);
      return { id: id, type: 'mc', q: 'What does the name <b>' + n.n + '</b> tell you?',
        ch: [{ t: n.m, ok: true, why: why + 'Put together: ' + n.m + '.' }].concat(n.w.map(function (w) {
          return { t: w, why: 'That doesn\'t match every piece of the name. ' + why };
        })) };
    }
    if (kind === 'build') {
      var k = +bits[1], n2 = AN.names[k];
      var oth = others(AN.names, k, 3);
      return { id: id, type: 'mc', q: 'Which muscle name means: <b>' + n2.m + '</b>?',
        ch: [{ t: n2.n, ok: true, why: piecesHtml(n2.p) }].concat(oth.map(function (j) {
          var o = AN.names[j]; return { t: o.n, why: '<b>' + o.n + '</b> means ' + o.m + '.' };
        })) };
    }
    if (kind === 'find') {
      var m = MUS[bits[1]];
      return { id: id, type: 'tap', dia: picFor(m.id), target: m.id, partsOf: 'body', ask: 'Tap the <b>' + m.name + '</b>.', label: m.name,
        hint: 'Look at the ' + m.where.split(/[,(]/)[0] + '.', whyRight: '<b>' + cap(m.name) + '</b>: ' + m.where + '. It ' + m.does + '.' };
    }
    if (kind === 'nameit') {
      var m2 = MUS[bits[1]]; var v = bodyView(m2.id), pic2 = picFor(m2.id);
      var pool = AN.muscles.filter(function (x) { return x.id !== m2.id && onPic(x) && (x.view.indexOf(v) >= 0 || v === 'd' && x.view.indexOf('f') >= 0); });
      var wr = shuffle(pool).slice(0, 3);
      if (pic2.indexOf('cu-') === 0) { var near = shuffle(AN.muscles.filter(function (x) { return x.id !== m2.id && AN.art.cuHas(pic2.slice(3), x.id); })); wr = near.concat(shuffle(pool).filter(function (x) { return near.indexOf(x) < 0; })).slice(0, 3); }
      return { id: id, type: 'mc', q: 'What is the muscle shown in yellow?', pic: pic2, picBefore: true, hl: m2.id,
        ch: [{ t: m2.name, ok: true, why: '<b>' + cap(m2.name) + '</b>: ' + m2.where + '. It ' + m2.does + '.' }].concat(wr.map(function (o) {
          return { t: o.name, why: 'The ' + o.name + ' is on the ' + o.where + '. Look again at where the yellow muscle sits.' };
        })) };
    }
    if (kind === 'does') {
      var m3 = MUS[bits[1]];
      var pool2 = AN.muscles.filter(function (x) { return x.id !== m3.id && x.does !== m3.does && !(m3.g && x.g === m3.g) && !(m3.id === 'sartorius' && x.g === 'ham') && !(m3.g === 'ham' && x.id === 'sartorius'); });
      var seenD = {}; seenD[m3.does] = 1;
      var wr2 = shuffle(pool2).filter(function (x) { if (seenD[x.does]) return false; seenD[x.does] = 1; return true; }).slice(0, 3);
      return { id: id, type: 'mc', q: 'What does the <b>' + m3.name + '</b> do?', pic: 'body-' + bodyView(m3.id), hl: m3.id,
        ch: [{ t: m3.does, ok: true, why: 'The ' + m3.name + ' (' + m3.where + ') ' + m3.does + '.' + (m3.anti ? ' Its antagonist is the ' + m3.anti + '.' : '') }].concat(wr2.map(function (o) {
          return { t: o.does, why: 'That is what the <b>' + o.name + '</b> does. The ' + m3.name + ' is on the ' + m3.where + '.' };
        })) };
    }
    if (kind === 'life') {
      var lq = LIFEQ[+bits[1]]; if (!lq) return null;
      return { id: id, type: 'mc', q: lq[1], pic: 'life-' + lq[0], picBefore: true,
        ch: lq[2].map(function (c, k) { return { t: c, ok: k === 0, why: k === 0 ? lq[3] : 'Not quite. ' + lq[3] }; }) };
    }
    if (kind === 'tis') {
      var tt = TIS.filter(function (x) { return x[0] === bits[1]; })[0];
      return { id: id, type: 'mc', q: 'What kind of muscle tissue is this?', pic: 'tis-' + tt[0], picBefore: true,
        ch: TIS.map(function (x) { return { t: x[1], ok: x === tt, why: '<b>' + cap(x[1]) + '</b>: ' + x[2] + ' ' + x[3] }; }) };
    }
    if (kind === 'tisc') {
      var tc = TIS.filter(function (x) { return x[0] === bits[1]; })[0];
      return { id: id, type: 'mc', q: 'This is <b>' + tc[1] + '</b>. Which clue in the picture gives it away?', pic: 'tis-' + tc[0], picBefore: true,
        ch: TIS.map(function (x) { return { t: x[4], ok: x === tc, why: x[4] + ': that is how you spot <b>' + x[1] + '</b>.' }; }) };
    }
    if (kind === 'q') {
      var qq = AN.q[bits[1]][+bits[2]];
      return { id: id, type: 'mc', q: qq.q, pic: qq.pic, hl: qq.hl, picTop: qq.top, picBefore: !!(qq.before && qq.pic),
        ch: qq.c.map(function (t, j) { return { t: t, ok: j === 0, why: qq.w[j] }; }) };
    }
    if (kind === 'mx') {      /* "Don't mix these up" (2026-12-12): the pair's memory trick comes with every answer */
      var mxp = MIXI[bits[1]], mq = mxp && mxp.q[+bits[2]]; if (!mq) return null;
      var tk = '<div class="trick">💡 ' + mxp.trick + '</div>';
      return { id: id, type: 'mc', q: mq.q, pic: mq.pic, hl: mq.hl, picTop: mq.top, picBefore: !!mq.pic, trickDone: true, sub: mxp.title,
        ch: mq.c.map(function (t, j) { return { t: t, ok: j === 0, why: (mq.w[j] || '') + (j === 0 ? tk : '') }; }) };
    }
    if (kind === 'oi') {
      var mo = MUS[bits[1]], which = bits[2], wname = which === 'o' ? 'origin' : 'insertion', right = mo[which];
      var pool3 = [];
      OIM.forEach(function (x) { ['o', 'i'].forEach(function (k2) { if (x[k2] !== right && !(x.id === mo.id)) pool3.push({ t: x[k2], who: x.name, k: k2 === 'o' ? 'origin' : 'insertion' }); }); });
      var seenT = {}; seenT[mo[which === 'o' ? 'i' : 'o']] = 1; pool3 = shuffle(pool3).filter(function (x) { if (seenT[x.t]) return false; seenT[x.t] = 1; return true; }).slice(0, 2);
      var other = { t: mo[which === 'o' ? 'i' : 'o'], why: 'That is the ' + (which === 'o' ? 'insertion' : 'origin') + ' of the ' + mo.name + ', its other end. ' + (which === 'o' ? 'The origin is on the bone that stays still.' : 'The insertion is on the bone that moves.') };
      return { id: id, type: 'mc', q: 'What is the <b>' + wname + '</b> of the <b>' + mo.name + '</b>?', sub: mo.name + ': ' + mo.where,
        ch: [{ t: right, ok: true, why: 'The ' + mo.name + ' goes from the ' + mo.o + ' (origin) to the ' + mo.i + ' (insertion). It ' + mo.does + '.' }, other].concat(pool3.map(function (x) {
          return { t: x.t, why: 'That is the ' + x.k + ' of the ' + x.who + '.' };
        })) };
    }
    if (kind === 'oiw') {
      var mw = MUS[bits[1]];
      var oth2 = shuffle(OIM.filter(function (x) { return x.id !== mw.id; })).slice(0, 3);
      return { id: id, type: 'mc', q: 'Which muscle has its origin at the <b>' + mw.o + '</b> and its insertion at the <b>' + mw.i + '</b>?',
        ch: [{ t: mw.name, ok: true, why: 'The ' + mw.name + ' (' + mw.where + ') ' + mw.does + '.' }].concat(oth2.map(function (x) {
          return { t: x.name, why: 'The ' + x.name + ' goes from the ' + x.o + ' to the ' + x.i + '.' };
        })) };
    }
    if (kind === 'voc') {
      var vi = +bits[1], v0 = AN.vocab[vi];
      var vo = shuffle(AN.vocab.map(function (x, k) { return k; }).filter(function (k) { return k !== vi && AN.vocab[k][2] === v0[2]; })).slice(0, 3);
      return { id: id, type: 'mc', q: 'What is <b>' + v0[0] + '</b>?',
        ch: [{ t: v0[1], ok: true, why: '<b>' + cap(v0[0]) + '</b>: ' + v0[1] + '.' }].concat(vo.map(function (k) {
          return { t: AN.vocab[k][1], why: 'That describes <b>' + AN.vocab[k][0] + '</b>.' };
        })) };
    }
    if (kind === 'mv') {
      var mi = +bits[1], mvx = AN.moves[mi], partner = mi ^ 1;
      var mo2 = [partner].concat(shuffle(AN.moves.map(function (x, k) { return k; }).filter(function (k) { return k !== mi && k !== partner; })).slice(0, 2));
      return { id: id, type: 'mc', q: 'What movement is this?', picTop: 'move-' + mi,
        ch: [{ t: mvx[0], ok: true, why: '<b>' + cap(mvx[0]) + '</b>: ' + mvx[1] + '.' }].concat(mo2.map(function (k) {
          return { t: AN.moves[k][0], why: '<b>' + cap(AN.moves[k][0]) + '</b> is ' + AN.moves[k][1] + '.' + (k === partner && mi !== 6 && mi !== 7 ? ' It is the opposite of what you see.' : '') };
        })) };
    }
    if (kind === 'mvn') {
      var mn = +bits[1], mvy = AN.moves[mn];
      var mo3 = [mn ^ 1].concat(shuffle(AN.moves.map(function (x, k) { return k; }).filter(function (k) { return k !== mn && k !== (mn ^ 1); })).slice(0, 2));
      return { id: id, type: 'mc', q: 'What is <b>' + mvy[0] + '</b>?',
        ch: [{ t: mvy[1], ok: true, why: '<b>' + cap(mvy[0]) + '</b>: ' + mvy[1] + '.' }].concat(mo3.map(function (k) {
          return { t: AN.moves[k][1], why: 'That is <b>' + AN.moves[k][0] + '</b>.' };
        })) };
    }
    if (kind === 'anti') {
      var ma = MUS[bits[1]];
      var antiIds = AN.muscles.filter(function (x) { return ma.anti.indexOf(x.name) >= 0 || (ma.anti === 'hamstrings' && x.g === 'ham') || (ma.anti === 'quadriceps' && x.g === 'quad'); }).map(function (x) { return x.id; });
      var helpers = AN.muscles.filter(function (x) { return x.id !== ma.id && ma.g && x.g === ma.g; });
      var antiG = antiIds.map(function (k) { return MUS[k].g; }).filter(Boolean);
      var rest = shuffle(AN.muscles.filter(function (x) { return x.id !== ma.id && antiIds.indexOf(x.id) < 0 && !(ma.g && x.g === ma.g) && !(x.g && antiG.indexOf(x.g) >= 0) && !(ma.g === 'quad' && x.id === 'sartorius') && !(ma.id === 'delt' && x.id === 'pec') && !x.deep; }));
      var wrongs = shuffle(helpers).slice(0, 1).concat(rest).slice(0, 3);
      var opp = ma.anti.indexOf(' and ') > 0 ? 'Their' : 'Its';
      return { id: id, type: 'mc', q: 'Which works <b>against</b> (is the antagonist of) the <b>' + ma.name + '</b>?', sub: 'The ' + ma.name + ' ' + ma.does + '.',
        ch: [{ t: ma.anti, ok: true, why: 'The ' + ma.name + ' ' + ma.does + '. The ' + ma.anti + ' do' + (/ and |hamstrings|quadriceps/.test(ma.anti) ? '' : 'es') + ' the opposite, so ' + (/ and |hamstrings|quadriceps/.test(ma.anti) ? 'they are' : 'it is') + ' the antagonist.' }].concat(wrongs.map(function (x) {
          return { t: x.name, why: ma.g && x.g === ma.g ? 'The ' + x.name + ' <b>helps</b> the ' + ma.name + ' (' + x.does + '). A helper is a synergist, not an antagonist.' : '<b>' + cap(x.name) + '</b>: ' + x.does + '. That is not the opposite of what the ' + ma.name + ' does.' };
        })) };
    }
    if (kind === 'spell') {
      var ms = MUS[bits[1]];
      return { id: id, type: 'type', pic: picFor(ms.id), hl: ms.id, ask: 'Type the name of the muscle in yellow.', name: ms.name,
        whyRight: '<b>' + cap(ms.name) + '</b>: ' + ms.where + '. It ' + ms.does + '.' };
    }
    if (kind === 'spl') {
      var sd = bits[1], sp = bits[2], si = AN.art.parts[sd][sp];
      return { id: id, type: 'type', pic: sd, hl: sp, ask: 'Type the name of the glowing part.', name: si[0],
        whyRight: '<b>' + cap(si[0]) + '</b>: ' + si[1] + '.' };
    }
    if (kind === 'lab') {
      var dia = bits[1], part = bits[2], info = AN.art.parts[dia][part];
      return { id: id, type: 'tap', dia: dia, target: part, partsOf: dia, ask: 'Tap the <b>' + info[0] + '</b>.', label: info[0],
        whyRight: '<b>' + cap(info[0]) + '</b>: ' + info[1] + '.' };
    }
    return null;
  }

  /* ---------- runner ---------- */
  var R = null;
  function startRun(list, key, title, back, strict) {
    list = list.filter(qOK);      /* per-question switches (2026-12-11) */
    if (!list.length) { R = { list: [] }; page(back, '<div class="card"><h2>Nothing here yet</h2><p class="lead">Your teacher hasn\'t opened any units for this yet.</p></div>'); return; }      /* 2026-12-11: every unit closed */
    R = { list: list, key: key, title: title, back: back, i: 0, score: 0, results: [], strict: !!strict };
    renderItem();
  }
  function bankAdd(id) { store.bank[id] = Date.now(); save(); }
  function bankDel(id) { if (store.bank[id]) { delete store.bank[id]; save(); } }

  function renderItem() {
    stopTalk(); stopTimer(); zoomNow = 'all';
    var it = makeItem(R.list[R.i]); R.item = it; R.tries = 0; R.done = false; R.wrongTaps = {};
    var qbt = qb(qText(R.list[R.i]), qUnit(R.list[R.i]));      /* teacher's Hide button (2026-12-11) */
    var pct = Math.round(R.i / R.list.length * 100);
    var h = '<div class="card"><div class="qtop"><span>' + esc(R.title) + '</span><span>' + (R.station ? 'Station ' : '') + (R.i + 1) + ' of ' + R.list.length + '</span></div><div class="bar"><i style="width:' + pct + '%"></i></div>';
    if (it.type === 'mc') {
      R.order = shuffle(it.ch);
      h += '<div class="qq">' + it.q + ' ' + sayBtn(it.q + '. ' + R.order.map(function (c, k) { return 'ABCD'[k] + '. ' + c.t; }).join('. ')) + '</div>' + qbt;
      if (it.sub) h += '<div class="small">' + esc(it.sub) + '</div>';
      var chs = '<div class="choices">' + R.order.map(function (c, k) { return '<button class="choice" data-k="' + k + '"><b>' + 'ABCD'[k] + '</b><span>' + esc(c.t) + '</span></button>'; }).join('') + '</div>';
      if (it.picBefore) h += '<div class="qsplit"><div><div class="diawrap bodyw" id="qpic">' + diagram(it.pic) + '</div></div><div>' + chs.replace('class="choices"', 'class="choices one"') + '<div id="fb"></div><div class="actions" id="nx"></div></div></div>';
      else if (it.picTop) h += '<div class="diawrap toppic' + (it.picTop.indexOf('move') === 0 ? ' movew' : '') + '">' + diagram(it.picTop) + '</div>' + chs;
      else h += chs;
    } else if (it.type === 'bins') {
      h += '<div class="qq">' + it.q + ' ' + sayBtn(it.q) + '</div>' + qbt + '<div class="bigpart">' + esc(it.part[0]) + '</div>';
      h += '<div class="bins">' + AN.clues.map(function (c) { return '<button class="choice" data-c="' + c.id + '" style="border-color:' + c.color + '55"><span class="be">' + c.emoji + '</span>' + esc(c.name) + '</button>'; }).join('') + '</div>';
    } else if (it.type === 'type') {
      var isBody = isBodyPic(it.pic);
      var box = '<div class="tapask">' + it.ask + ' ' + sayBtn(it.ask) + '</div>' + qbt + '<form id="tform" class="typeform" autocomplete="off"><input id="tin" class="typein" type="text" spellcheck="false" autocapitalize="off" aria-label="Your answer" placeholder="Type it here"><button class="btn primary" type="submit">Check</button></form><button class="btn ghost small" id="idk" type="button">' + (R.strict ? 'Skip' : 'Show me') + '</button>';
      if (isBody) h += '<div class="qsplit"><div><div class="diawrap bodyw" id="qpic">' + diagram(it.pic, { labels: false }) + '</div></div><div>' + box + '<div id="fb"></div><div class="actions" id="nx"></div></div></div>';
      else h += '<div class="diawrap" id="qpic">' + diagram(it.pic, { labels: false }) + '</div>' + box;
    } else if (it.type === 'tap') {
      h += '<div class="tapask">' + it.ask + ' ' + sayBtn(it.ask) + '</div>' + qbt;
      h += '<div class="diawrap' + (isBodyPic(it.dia) ? ' bodyw' : '') + '" id="tapd">' + diagram(it.dia, { labels: false }) + '</div>';
    }
    if (!(it.type === 'mc' && it.picBefore) && !(it.type === 'type' && isBodyPic(it.pic))) h += '<div id="fb"></div><div class="actions" id="nx"></div>';
    if (R.i === 0 && (it.type === 'mc' || it.type === 'bins')) h += '<div class="small kbhint">⌨️ On a keyboard: press ' + (it.type === 'mc' ? 'A, B, C or D' : '1 to 7') + ' to answer, then Enter for the next question.</div>';
    h += '</div>';
    page([R.back[0], R.back[1]], h);
    if (it.hl) { var qp = document.getElementById('qpic'); if (qp) {
      if (it.type === 'type' && !isBodyPic(it.pic)) { hlParts(qp, it.hl, 'ask'); qp.classList.add('asking'); } else hlParts(qp, it.hl); } }
    if (it.type === 'mc') app.querySelectorAll('.choice').forEach(function (b) { b.onclick = function () { answerMC(+b.getAttribute('data-k'), b); }; });
    if (it.type === 'bins') app.querySelectorAll('.choice').forEach(function (b) { b.onclick = function () { answerBin(b.getAttribute('data-c'), b); }; });
    if (it.type === 'type') {
      var tin = document.getElementById('tin'); tin.focus({ preventScroll: true });
      document.getElementById('tform').onsubmit = function (e) { e.preventDefault(); answerType(tin.value); };
      document.getElementById('idk').onclick = function () { answerType(null); };
    }
    if (it.type === 'tap') document.getElementById('tapd').addEventListener('click', function (e) { var g = e.target.closest('.hot'); if (g) answerTap(g.getAttribute('data-p')); });
  }

  function feedback(ok, html, extra) {
    var fb = document.getElementById('fb');
    fb.innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + html + ' ' + sayBtn(html) + (extra || '') + '</div>';
  }
  function finishItem(scored) {
    R.done = true;
    store.answered = (store.answered || 0) + 1;
    if (scored) { R.score++; bankDel(R.item.id); } else bankAdd(R.item.id);
    save();
    R.results.push({ item: R.item, ok: scored });
    var last = R.i === R.list.length - 1;
    document.getElementById('nx').innerHTML = '<button class="btn primary" id="nextb">' + (last ? 'See my score' : 'Next →') + '</button>';
    var nb = document.getElementById('nextb'); nb.focus({ preventScroll: true });
    nb.onclick = function () { if (last) scorePage(); else { R.i++; renderItem(); if (R.timer) startTimer(); } };
    if (R.timer) { stopTimer(); setTimeout(function () { if (R && R.done && document.getElementById('nextb') === nb) nb.click(); }, 900); }      /* timed practical: move on by itself */
  }
  function picHtml(it) {
    if (!it.pic || it.picBefore) return '';
    return '<div class="feedpic' + (isBodyPic(it.pic) ? ' diawrap bodyw' : '') + '" id="fpic">' + diagram(it.pic) + '</div>';
  }
  function afterPic(it) { var fp = document.getElementById('fpic'); if (fp && it.hl) hlParts(fp, it.hl); var mp = document.getElementById('mpic'); if (mp) { hlParts(mp, mp.getAttribute('data-mine'), 'wrong'); if (it.hl) hlParts(mp, it.hl); } }
  /* 2026-12-12 mistake replay (same idea as Algebra 2 and Geometry): on a wrong muscle pick, the same body view with the muscle YOU picked
     glowing pink next to the yellow one the question is about. It never names the right answer, so the second try still counts. */
  function minePic(it, c) {
    if (!it.hl || !MUS[it.hl] || !c) return '';
    var mm = AN.muscles.filter(function (x) { return x.name === c.t || x.does === c.t; })[0];
    if (!mm || mm.id === it.hl || !onPic(mm)) return '';
    var pic = it.pic && it.pic.indexOf('body') === 0 && MUS[it.hl].view.indexOf(it.pic.slice(-1)) >= 0 && mm.view.indexOf(it.pic.slice(-1)) >= 0 ? it.pic : null;
    if (!pic && it.pic && it.pic.indexOf('cu-') === 0 && AN.art.cuHas(it.pic.slice(3), mm.id)) pic = it.pic;
    if (!pic) { var v = bodyView(it.hl); if (mm.view.indexOf(v) >= 0) pic = 'body-' + v; }
    if (!pic) return '';
    if (window.KMIST) KMIST.css();
    return '<div class="kmx" role="region" aria-label="Where your pick is"><h4>📍 Where Your Pick Is</h4><p class="kmx-sub"><b style="color:#ff8fb1">Pink</b> is the ' + esc(mm.name) + ', the muscle you picked. <b style="color:#ffe14d">Yellow</b> is the muscle this question is about. Compare where they sit.</p>' +
      '<div class="feedpic diawrap bodyw" id="mpic" data-mine="' + mm.id + '">' + diagram(pic) + '</div></div>';
  }

  function strictAnswer(ok, given, btn) {
    R.tries = 1;
    if (btn) btn.classList.add('picked');
    app.querySelectorAll('.choice, #tin, #tform button, #idk').forEach(function (b) { b.disabled = true; });
    var tapd = document.getElementById('tapd'); if (tapd) tapd.style.pointerEvents = 'none';
    document.getElementById('fb').innerHTML = '<div class="msg saved">📝 Answer saved. You will see how you did at the end.</div>';
    finishItem(ok);
    R.results[R.results.length - 1].given = given;
  }
  function answerMC(k, btn) {
    if (R.done) return;
    if (R.strict) return strictAnswer(R.order[k].ok, R.order[k].t, btn);
    var it = R.item, c = R.order[k]; R.tries++;
    if (c.ok) {
      btn.classList.add('right');
      app.querySelectorAll('.choice').forEach(function (b) { b.disabled = true; });
      feedback(true, (R.tries === 1 ? '✅ Right! ' : '✅ Got it on the second try. ') + c.why, picHtml(it));
      afterPic(it); finishItem(R.tries === 1);
    } else {
      btn.classList.add('wrong'); btn.disabled = true;
      if (R.tries === 1) {
        feedback(false, '❌ Not quite. ' + c.why + '<div class="rightans">Try again: one more chance.</div>', minePic(it, c)); afterPic(it);
      } else {
        var rk = R.order.indexOf(R.order.filter(function (x) { return x.ok; })[0]);
        app.querySelectorAll('.choice').forEach(function (b, j) { b.disabled = true; if (j === rk) b.classList.add('right'); else if (!b.classList.contains('wrong')) b.classList.add('dim'); });
        var r = R.order[rk];
        feedback(false, '❌ ' + c.why + '<div class="rightans">✅ The answer is <b>' + esc(r.t) + '</b>. ' + r.why + '</div>', minePic(it, c) + picHtml(it));
        afterPic(it); finishItem(false);
      }
    }
  }
  function answerBin(cid, btn) {
    if (R.done) return;
    if (R.strict) return strictAnswer(cid === R.item.right, CLUE[cid].emoji + ' ' + CLUE[cid].name, btn);
    var it = R.item; R.tries++;
    if (cid === it.right) {
      btn.classList.add('right'); app.querySelectorAll('.choice').forEach(function (b) { b.disabled = true; });
      feedback(true, (R.tries === 1 ? '✅ Right! ' : '✅ Got it on the second try. ') + it.whyRight);
      finishItem(R.tries === 1);
    } else {
      btn.classList.add('wrong'); btn.disabled = true;
      if (R.tries === 1) feedback(false, '❌ ' + it.whyWrong(cid) + '<div class="rightans">Try again. Tip: ' + esc(CLUE[it.right].tip.split(':')[0]) + '…</div>');
      else {
        app.querySelectorAll('.choice').forEach(function (b) { b.disabled = true; if (b.getAttribute('data-c') === it.right) b.classList.add('right'); });
        feedback(false, '❌ ' + it.whyWrong(cid) + '<div class="rightans">✅ It\'s <b>' + it.ans + '</b>. ' + it.whyRight + '</div>');
        finishItem(false);
      }
    }
  }
  function answerType(val) {
    if (R.done) return;
    var it = R.item, res = val === null ? 'giveup' : checkTyped(val, it.name), show = plainName(it.name);
    if (res === 'empty') { var fbE = document.getElementById('fb'); if (!fbE.querySelector('.emptynote')) fbE.insertAdjacentHTML('beforeend', '<div class="small emptynote">Type your answer first, or tap "' + (R.strict ? 'Skip' : 'Show me') + '."</div>'); return; }
    if (R.strict) return strictAnswer(res === 'exact' || res === 'close', val === null ? '(skipped)' : val, null);
    R.tries++;
    function lock() { document.getElementById('tin').disabled = true; app.querySelectorAll('#tform button, #idk').forEach(function (b) { b.disabled = true; }); }
    if (res === 'exact') { lock(); feedback(true, (R.tries === 1 ? '✅ Right! ' : '✅ Got it on the second try. ') + it.whyRight); finishItem(R.tries === 1); return; }
    if (res === 'close') { lock(); feedback(true, '✅ Right, but check the spelling: <b>' + esc(show) + '</b>. ' + it.whyRight); finishItem(R.tries === 1); bankAdd(it.id); return; }
    if (res === 'wrong' && R.tries === 1) {
      var first = show.split(' ').map(function (w) { return w.slice(0, 2); }).join(' … ');
      feedback(false, '❌ Not quite. Hint: it starts with <b>' + esc(first) + '</b>. One more try.');
      var tin = document.getElementById('tin'); tin.select(); document.getElementById('fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return;
    }
    lock(); setTimeout(function () { var f = document.getElementById('fb'); if (f) f.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30); feedback(false, '📝 The answer is <b>' + esc(show) + '</b>. ' + it.whyRight + (val ? '<div class="small">You typed: ' + esc(val) + '</div>' : ''));
    finishItem(false);
  }
  function answerTap(p) {
    if (R.done) return;
    var it = R.item, d = document.getElementById('tapd');
    d.querySelectorAll('.wrong').forEach(function (g) { g.classList.remove('wrong'); });
    var nameOf = function (x) { var e = AN.art.parts[it.partsOf][x]; return e ? e : [x, '']; };
    if (R.strict) { hlParts(d, p, 'picked'); return strictAnswer(p === it.target, 'you tapped the ' + nameOf(p)[0], null); }
    if (p === it.target) {
      R.tries++;
      hlParts(d, p, 'right');
      feedback(true, (R.tries === 1 ? '✅ Right! ' : '✅ Got it on the second try. ') + it.whyRight);
      finishItem(R.tries === 1);
      return;
    }
    if (R.wrongTaps[p]) return; R.wrongTaps[p] = 1;
    R.tries++;
    hlParts(d, p, 'wrong');
    var w = nameOf(p);
    if (R.tries === 1) {
      feedback(false, '❌ That is the <b>' + esc(w[0]) + '</b>: ' + esc(w[1]) + '.<div class="rightans">Try again: find the ' + esc(it.label) + '.' + (it.hint ? ' Hint: ' + esc(it.hint) : '') + '</div>');
    } else {
      zoomNow = 'all'; applyZoom(); hlParts(d, it.target, 'right');
      feedback(false, '❌ That is the <b>' + esc(w[0]) + '</b>.<div class="rightans">✅ The <b>' + esc(it.label) + '</b> is glowing green. ' + it.whyRight + '</div>');
      finishItem(false);
    }
  }

  function scorePage() {
    stopTalk(); stopTimer();
    var pct = Math.round(R.score / R.list.length * 100);
    if (R.key) { if (best(R.key) === undefined || pct > best(R.key)) store.best[R.key] = pct; save(); }
    var warmNote = '';
    if (R.warm) { var firstToday = warmFinish(); warmNote = '<div class="warmnote">☀️ Warm-up ' + (firstToday ? 'done for today' : 'done again') + ' · 🔥 ' + store.warm.streak + '-day streak' + (store.warm.days > 1 ? ' · ' + store.warm.days + ' days in all' : '') + '</div>'; }
    var msg = pct === 100 ? 'Perfect! 🎉' : pct >= 90 ? 'Awesome work!' : pct >= 70 ? 'Getting there!' : 'Keep practicing. Every miss is saved for review.';
    var missed = R.results.filter(function (r) { return !r.ok; });
    var h = '<div class="card score">' + (R.strict ? '<div class="small">⏱️ Test conditions</div>' : '') + '<div class="big">' + pct + '%</div><div>' + R.score + ' of ' + R.list.length + ' right' + (R.strict ? '' : ' on the first try') + '</div><h2 style="margin-top:8px">' + msg + '</h2>' + warmNote +
      '<div class="actions" style="justify-content:center">' + (missed.length ? '<button class="btn primary" id="pm">Practice the ' + missed.length + ' I missed</button><button class="btn" id="again">Try again</button>' : '<button class="btn primary" id="again">Try again</button>') + '<a class="btn ghost" href="' + R.back[0] + '">' + (/^#s\//.test(R.back[0]) ? 'Return to topic' : /^#u\//.test(R.back[0]) ? 'Return to unit' : 'Back') + '</a></div></div>';
    if (R.byUnit) h += byUnitHtml();
    if (missed.length) {
      h += '<div class="card missed"><h3 class="ch">What to remember</h3>' + missed.map(function (r) {
        var it = r.item, ans, why;
        if (it.type === 'mc') { var rc = it.ch.filter(function (c) { return c.ok; })[0]; ans = rc.t; why = rc.why; }
        else if (it.type === 'bins') { ans = it.ans; why = it.whyRight; }
        else if (it.type === 'type') { ans = plainName(it.name); why = it.whyRight; }
        else { ans = it.label; why = it.whyRight; }
        return '<div class="mrow"><div class="mq">' + (it.type === 'bins' ? it.q : it.type === 'tap' || it.type === 'type' ? it.ask : it.q) + '</div>' + (r.given ? '<div class="mg">❌ Your answer: ' + esc(r.given) + '</div>' : '') + '<div class="ma">✅ ' + esc(ans) + '</div><div class="mw">' + why + '</div></div>';
      }).join('') + '</div>';
    }
    page([R.back[0], R.back[1]], h);
    if (pct >= 90) confetti();
    var again = R.again;
    document.getElementById('again').onclick = function () { again ? again() : startRun(shuffle(R.list), R.key, R.title, R.back); };
    var pm = document.getElementById('pm'); if (pm) pm.onclick = function () { var b = R.back; startRun(shuffle(missed.map(function (r) { return r.item.id; })), null, 'Practice my misses', b); };
  }
  function confetti() {
    var d = document.createElement('div'); d.className = 'confetti';
    var cols = ['#f2668b', '#f5c537', '#3ecf8e', '#a685f2', '#4ab0f5'];
    for (var i = 0; i < 60; i++) { var e = document.createElement('i'); e.style.left = Math.random() * 100 + 'vw'; e.style.background = cols[i % 5]; e.style.animationDelay = Math.random() * .8 + 's'; d.appendChild(e); }
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3500);
  }

  function runAct(sec, act) {
    store.last = { h: '#a/' + sec.id + '/' + act.id, t: act.name, s: 'Unit ' + unitOf(sec).num + ' · ' + sec.name }; save();      /* Continue learning (home) */
    var list = shuffle(act.gen()).filter(qOK).slice(0, act.n);
    var back = ['#s/' + sec.id, sec.name];
    startRun(list, sec.id + ':' + act.id, act.name, back);
    R.again = function () { runAct(sec, act); };
  }

  /* ---------- order activity ---------- */
  function orderAct(sec, act) {
    stopTalk();
    var set = AN.steps[act.order], items = set.items;
    var st = { next: 0, misses: 0, missedAt: {}, wrongTry: 0 };
    var pool = shuffle(items.map(function (t, i) { return i; }));
    var key = sec.id + ':' + act.id;
    function draw(msg) {
      var h = '<div class="card"><div class="qtop"><span>' + esc(set.name) + '</span><span>' + st.next + ' of ' + items.length + ' placed</span></div><div class="bar"><i style="width:' + Math.round(st.next / items.length * 100) + '%"></i></div>' +
        '<div class="qq">Tap the step that comes ' + (st.next === 0 ? '<b>first</b>' : '<b>next</b>') + '. ' + sayBtn('Tap the step that comes ' + (st.next === 0 ? 'first' : 'next')) + '</div>';
      h += '<ol class="done">' + items.slice(0, st.next).map(function (t, i) { return '<li class="' + (st.missedAt[i] ? 'miss' : '') + '">' + esc(t) + '</li>'; }).join('') + '</ol>';
      h += '<div id="fb">' + (msg || '') + '</div>';
      if (st.next < items.length) {
        h += '<div class="ostack">' + pool.filter(function (i) { return i >= st.next; }).map(function (i) { return '<button class="ostep" data-i="' + i + '">' + esc(items[i]) + '</button>'; }).join('') + '</div>';
        h += '<div class="actions">' + sayBtn('The steps left are: ' + pool.filter(function (i) { return i >= st.next; }).map(function (i) { return items[i]; }).join(' '), 'Read all the steps') + '</div>';
      } else {
        var pct = Math.round((items.length - st.misses) / items.length * 100);
        if (best(key) === undefined || pct > best(key)) store.best[key] = pct; save();
        h += '<div class="score"><div class="big">' + pct + '%</div><div>' + (items.length - st.misses) + ' of ' + items.length + ' steps placed on the first try</div>' +
          '<div class="actions" style="justify-content:center"><button class="btn primary" id="again">Go again</button><a class="btn ghost" href="#s/' + sec.id + '">Back</a></div></div>';
        if (pct >= 90) confetti();
      }
      h += '</div>';
      page(['#s/' + sec.id, sec.name], h);
      app.querySelectorAll('.ostep').forEach(function (b) { b.onclick = function () { tap(+b.getAttribute('data-i'), b); }; });
      var ag = document.getElementById('again'); if (ag) ag.onclick = function () { orderAct(sec, act); };
    }
    function tap(i, b) {
      if (i === st.next) {
        st.next++; st.wrongTry = 0;
        draw('<div class="msg good">✅ Yes! ' + (st.next < items.length ? 'Now what happens next?' : 'All in order.') + '</div>');
      } else {
        st.wrongTry++;
        if (!st.missedAt[st.next]) { st.missedAt[st.next] = 1; st.misses++; }
        b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
        var prev = st.next > 0 ? items[st.next - 1] : null;
        var txt = i > st.next ? 'Not yet. That happens later.' + (prev ? ' Right now we have: "' + prev + '" What does that cause?' : ' Start at the very beginning.') : '';
        if (st.wrongTry >= 2) {
          txt += '<div class="rightans">Hint: the next step is <b>' + esc(items[st.next]) + '</b></div>';
          app.querySelectorAll('.ostep').forEach(function (x) { if (+x.getAttribute('data-i') === st.next) x.style.borderColor = 'var(--good)'; });
        }
        document.getElementById('fb').innerHTML = '<div class="msg bad">❌ ' + txt + ' ' + sayBtn(txt) + '</div>';
      }
    }
    draw();
  }

  /* ---------- pages ---------- */
  function bestTag(k) { var b = best(k); return b === undefined ? '' : '<span class="lt">Best ' + b + '%</span>'; }

  function nextUp() {
    var all = [];
    openSecs().forEach(function (sc) { sc.acts.forEach(function (a) { all.push({ s: sc, a: a, b: best(sc.id + ':' + a.id) }); }); });
    var fresh = all.filter(function (x) { return x.b === undefined; })[0];
    if (fresh) return { href: '#a/' + fresh.s.id + '/' + fresh.a.id, icon: fresh.a.icon, t: fresh.a.name, why: 'Next new activity in ' + fresh.s.name + ' (' + (all.length - all.filter(function (x) { return x.b === undefined; }).length) + ' of ' + all.length + ' tried so far).' };
    var low = all.filter(function (x) { return x.b < 80; }).sort(function (x, y) { return x.b - y.b; })[0];
    if (low) return { href: '#a/' + low.s.id + '/' + low.a.id, icon: low.a.icon, t: low.a.name, why: 'Your lowest score (' + low.b + '%) in ' + low.s.name + '. Get it to 80%.' };
    if (best('test') !== undefined && best('test') >= 80 && (best('exam') === undefined || best('exam') < 85)) return { href: '#exam', icon: '⏱️', t: 'Test conditions', why: 'Your practice test is strong. Now try it like the real test: one try, no hints' + (best('exam') !== undefined ? ' (best so far ' + best('exam') + '%)' : '') + '.' };
    if (best('test') === undefined || best('test') < 90) return { href: '#test', icon: '📝', t: 'Practice test', why: 'Every activity is at 80% or more. Now try the mixed test' + (best('test') !== undefined ? ' (best so far ' + best('test') + '%)' : '') + '.' };
    return { href: '#review', icon: '🔁', t: 'Review my mistakes', why: 'You are in great shape. Keep it fresh by reviewing what you missed.' };
  }
  function nextCard() {
    var n = nextUp();
    return '<a class="nextup" href="' + n.href + '"><span class="big">' + n.icon + '</span><span><small>👉 Do this next</small><b>' + esc(n.t) + '</b><span class="small">' + esc(n.why) + '</span></span></a>';
  }

  /* 2026-12-12 home chooser (kit/path.js): one question at a time; the old full home page is #all ("View everything on this site").
     Course facts (Canvas 39373, Unit 4 Muscular): 4.2 Macro (naming, major muscles; no quiz posted) and 4.1 Micro, whose Canvas quizzes are
     "Layers of muscle and sarcomere" (43 pts) and "Sliding filament theory" (21 pts). */
  function home(path) {
    /* 2026-12-14 (Colleen: "the whole course should be there for everything"): the full course is the home page again; the chooser is optional, only at #go */
    if (!/^#\/?go(\/|$)/.test(location.hash)) return courseHome();
    if (!window.KPATH) return courseHome();
    stopTalk();
    var nBank = Object.keys(store.bank).length, wd = warmDone(), ws = warmStreak();
    function L(href, icon, name, sub, b) { return { href: href, icon: icon, name: name, sub: sub, best: b }; }
    function A(sid, aid, name, sub) {      /* one activity tile; gone when the teacher closed its section */
      var sc = SEC[sid]; if (!sc || !secOpen(sc)) return null;
      var a = sc.acts.filter(function (x) { return x.id === aid; })[0]; if (!a) return null;
      return { href: '#a/' + sid + '/' + aid, icon: a.icon, name: esc(name || a.name), sub: esc(sub || a.p), best: best(sid + ':' + aid) };
    }
    function S(sid, href, icon, name, sub) { return secOpen(SEC[sid]) ? L(href, icon, name, sub) : null; }
    var MACRO = { name: 1, major: 1 };
    var secs = openSecs().filter(function (s) { return s.unit === 'u4'; }).map(function (s) {
      var bs = s.acts.map(function (a) { return best(s.id + ':' + a.id); }).filter(function (v) { return v !== undefined; });
      return { key: s.id, href: '#s/' + s.id, icon: '<b style="display:inline-grid;place-items:center;width:40px;height:40px;border-radius:12px;background:' + s.color + ';color:#0d0f20;font-size:22px">' + s.num + '</b>', label: esc(s.name),
        sub: (MACRO[s.id] ? '4.2 Macro' : '4.1 Micro') + ' · ' + esc(s.blurb) + (bs.length ? ' · ' + bs.length + ' of ' + s.acts.length + ' tried' : '') };
    });
    var solo = [L('#solo', '🎮', 'Play solo', 'Quiz games at your own pace')].concat(arcadeTiles(''));
    var decks = Object.keys(DECKS).filter(function (k) { return secOpen(SEC[DECKSEC[k]]); });
    function unitBranch(u) {      /* the same four ways to study, for any of Units 1-3.2 */
      var ss = u.secs.filter(secOpen), acts = [], pics = [], quizzes = [];
      ss.forEach(function (sc) { sc.acts.forEach(function (a) { var t = { href: '#a/' + sc.id + '/' + a.id, icon: a.icon, name: esc(a.name), sub: esc(sc.name), best: best(sc.id + ':' + a.id) }; if (a.id === 'quiz') quizzes.push(t); else acts.push(t); }); (sc.links || []).forEach(function (l) { pics.push(L(l[0], l[1], l[2].replace(/^Explore: /, ''), sc.name)); }); });
      return { q: 'How do you want to study Unit ' + u.num + '?', opts: [
        { key: 'learn', icon: '📖', label: 'Go over what I need to know', sub: 'Notes, study guide, and flashcards', title: 'Go over Unit ' + u.num, items: ss.map(function (sc) { return L('#s/' + sc.id + '/learn', sc.emoji, sc.name, 'Notes with pictures'); }).concat([L('#guide/' + u.id, '📘', 'Study guide', 'The whole unit on one page'), L('#packet/' + u.id, '🖨️', 'Printable packet', 'Blank diagrams to label, with a key')]) },
        { key: 'practice', icon: '✏️', label: 'Practice', sub: 'Label it, type the names, key words, mix-ups', title: 'Practice Unit ' + u.num, items: acts },
        { key: 'check', icon: '📝', label: 'Test myself', sub: 'Quizzes, the unit test, and a lab practical', title: 'Test yourself on Unit ' + u.num, items: quizzes.concat([L('#test/' + u.id, '📝', 'Unit ' + u.num + ' practice test', '20 mixed questions', best('test:' + u.id)), L('#exam/' + u.id, '⏱️', 'Test conditions', 'One try, no hints'), pics.length ? L('#practical/' + u.id, '🔬', 'Lab practical', 'Stations with a timer') : null]) },
        pics.length ? { key: 'hands', icon: '🔎', label: 'Explore the pictures', sub: 'Tap any part to see what it is', title: 'Unit ' + u.num + ' pictures', items: pics } : null
      ] };
    }
    var unitOpts = openUnits().filter(function (u) { return u.id !== 'u4'; }).map(function (u) { return { key: u.id, icon: u.emoji, label: 'Unit ' + u.num + ': ' + u.name, sub: u.blurb, next: unitBranch(u) }; });
    var finalItems = [L('#final', '🎓', 'Practice final', 'Every unit mixed, with a score for each unit', best('final')), L('#practical', '🔬', 'Lab practical', 'Picture stations, timed or untimed', best('practical')), L('#mix', '⚖️', 'Don’t mix these up', 'Look-alike pairs, with memory tricks'), L('#plan', '📅', 'My study plan', 'Days to the test, weakest unit first'), L('#review', '🔁', 'Practice missed questions', nBank ? nBank + ' saved' : 'Questions you miss come here'), L('#progress', '📊', 'My progress', 'Unit by unit')];
    var tree = { q: 'What are you getting ready for?', opts: [
      { key: 'final', icon: '🎓', label: 'The final exam', sub: 'Every unit: practice final, lab practical, study plan', title: 'Get ready for the final', items: finalItems },
      unitOpts.length ? { key: 'unit', icon: '📚', label: 'A unit test', sub: 'Pick the unit', next: { q: 'Which unit?', opts: unitOpts.concat(secs.length ? [{ key: 'test', icon: '💪', label: 'Unit 4: Muscular System', sub: 'Macro (naming and major muscles) and Micro (structure to energy)', next: null }] : []) } } : null,
      secs.length ? { key: 'test', icon: '💪', label: 'The Unit 4 muscle test', sub: 'Macro (naming and major muscles) and Micro (structure to energy)', next: { q: 'How do you want to study for the test?', opts: [
        { key: 'learn', icon: '📖', label: 'Go over what I need to know', sub: 'Study guide, flashcards, and memory tricks', title: 'Go over what you need to know', items: [
          L('#guide', '📘', 'Study guide', 'Everything in Unit 4, short, and printable'),
          S('major', '#regions', '🗺️', 'Muscles by body region', 'One group at a time, the way the slides do'),
          L('#cards', '🃏', 'Flashcards', 'Muscles, origin and insertion, word parts, and more'),
          S('name', '#sheet', '📄', 'Word-part decoder sheet', 'Every muscle-name clue on one page'),
          L('#tricks', '💡', 'Memory tricks', 'Ways to remember the hard ones'),
          S('layers', '#tissues', '🧫', 'The 3 kinds of muscle tissue', 'Skeletal, cardiac, and smooth')] },
        { key: 'practice', icon: '✏️', label: 'Practice questions', sub: 'Every wrong answer tells you why', title: 'Practice questions', items: [
          L('#warm', wd ? '✅' : '☀️', 'Daily warm-up', (wd ? 'Done for today' : '10 questions, about 5 minutes') + (ws ? ' · 🔥 ' + ws + '-day streak' : '')),
          L('#review', '🔁', 'Review my mistakes', nBank ? nBank + ' saved to practice again' : 'Questions you miss come here'),
          L('#write', '✍️', 'Short answers', 'Explain it in your own words'),
          A('major', 'spell', 'Type the muscle name', 'Spell the yellow muscle, like a labeling test'),
          A('major', 'oi', null, null),
          A('energy', 'life', null, null)] },
        { key: 'check', icon: '📝', label: 'Test myself', sub: 'Mixed questions, your score at the end', title: 'Test yourself', items: [
          L('#test', '📝', 'Practice test', '20 mixed questions from every part', best('test')),
          L('#exam', '⏱️', 'Test conditions', 'Like the real test: one try, no hints', best('exam')),
          L('#print', '🖨️', 'Paper test', 'Print it, with an answer key'),
          L('#progress', '📊', 'My progress', 'What is strong and what needs work')] },
        { key: 'hands', icon: '🔎', label: 'See it and try it', sub: 'Tap the body, squeeze a sarcomere, watch a myogram', title: 'See it and try it', items: [
          S('major', '#x/body', '🧍', 'Explore the body', 'Tap any muscle to see what it is'),
          S('major', '#moves', '🏃', 'See every movement', 'Moving pictures of all 14 movement words'),
          S('layers', '#x/layers', '🔎', 'Explore the layers', 'Muscle to fascicle to fiber'),
          S('sarc', '#x/sarc', '🎚️', 'Squeeze the sarcomere', 'Drag the slider and watch what shrinks'),
          S('slide', '#x/nmj', '🔎', 'Explore the nerve–muscle meeting', 'ACh, end plate, T-tubule'),
          S('energy', '#myo', '📈', 'Myogram lab', 'Twitch, summation, and tetanus on a live graph')] }
      ] } } : null,
      { key: 'quiz', icon: '❓', label: 'A class quiz', sub: 'The 4.1 Micro quizzes on Canvas', next: { q: 'Which quiz?', opts: [
        { key: 'layers', icon: '🧵', label: 'Layers of muscle and sarcomere', sub: 'Matching and labeling (43 points)', title: 'Layers of muscle and sarcomere', items: [
          A('layers', 'label'), A('layers', 'labfib'), A('sarc', 'label'), A('sarc', 'labp'),
          A('layers', 'match', 'Match it: muscle structure'), A('sarc', 'match', 'Match it: the sarcomere'), A('layers', 'quiz'), A('sarc', 'quiz')] },
        { key: 'slide', icon: '⚡', label: 'Sliding filament theory', sub: 'From nerve signal to powerstroke (21 points)', title: 'Sliding filament theory', items: [
          A('slide', 'contract'), A('slide', 'cycle'), A('slide', 'relax'), A('slide', 'labnmj'), A('slide', 'labxb'), A('slide', 'match'), A('slide', 'quiz')] }
      ] } },
      { key: 'today', icon: '📅', label: 'Today’s lesson', sub: 'Pick the unit and the part you are on', next: { q: 'Which unit are you on?', opts: openUnits().map(function (u) { return { key: u.id, icon: u.emoji, label: esc(uName(u)), sub: esc(u.blurb), next: { q: 'Which part of Unit ' + u.num + '?', opts: u.id === 'u4' ? secs : u.secs.filter(secOpen).map(function (sc) { return { key: sc.id, href: '#s/' + sc.id, icon: sc.emoji, label: esc(sc.name), sub: esc(sc.blurb) }; }) } }; }) } },
      { key: 'play', icon: '🎮', label: 'I just want to play a game', sub: 'With your class, or on your own', next: { q: 'Who is playing?', opts: [
        { key: 'join', href: '#join', icon: '🙋', label: 'My class', sub: 'Type the code on the board' },
        { key: 'solo', icon: '🎮', label: 'Just me', sub: 'Quiz games at your own pace', title: 'Games to play on your own', items: solo }
      ] } },
      { key: 'teach', icon: '👩‍🏫', label: 'I’m a teacher', sub: 'Things to put on the board or print', next: { q: 'What do you need?', opts: [
        { key: 'class', href: '#classgames', icon: '📽️', label: 'Run a class game', sub: 'Students join on their own devices' },
        { key: 'show', icon: '🔎', label: 'Show a diagram or lab', sub: 'Tap any part on the board', title: 'Diagrams and labs to show', items: [
          S('major', '#x/body', '🧍', 'The body', 'Tap any muscle'), S('major', '#moves', '🏃', 'Movements', 'All 14 movement words, moving'),
          S('layers', '#x/layers', '🔎', 'Muscle layers', 'Muscle to myofibril'), S('layers', '#x/fiber', '🔬', 'Inside a fiber', 'SR, T-tubules, triads'),
          S('sarc', '#x/sarc', '🎚️', 'Squeeze the sarcomere', 'Drag the slider'), S('slide', '#x/nmj', '🔎', 'Nerve–muscle meeting', 'Neuromuscular junction'),
          S('slide', '#x/xb', '🔎', 'The crossbridge', 'Actin, troponin, myosin'), S('energy', '#myo', '📈', 'Myogram lab', 'Twitch to tetanus')].concat(NEWSECS.filter(secOpen).reduce(function (o, sc) { return o.concat((sc.links || []).map(function (l) { return L(l[0], l[1], l[2].replace(/^Explore: /, ''), 'Unit ' + unitOf(sc).num + ' · ' + sc.name); })); }, [])) },
        { key: 'packets', href: '#packet', icon: '🖨️', label: 'Print unit packets', sub: 'Blank diagrams, notes, and a key' },
        window.KPRES && decks.length ? { key: 'present', icon: '🖥️', label: 'Present the flashcards', sub: 'One big card at a time', next: { q: 'Which deck?', opts: decks.map(function (k) { return { key: k, href: '#present/' + k, icon: '🃏', label: esc(DECKS[k][0]), sub: DECKS[k][1]().length + ' cards' }; }) } } : null,
        { key: 'print', href: '#print', icon: '🖨️', label: 'Print a paper test', sub: 'With an answer key' },
        { key: 'guide', href: 'teachers.html', icon: '📄', label: 'Teacher guide', sub: 'One page: what is on this site' }
      ] } }
    ] };
    var mt = tree.opts.filter(function (o) { return o && o.key === 'test'; })[0], uo = tree.opts.filter(function (o) { return o && o.key === 'unit'; })[0];
    if (uo) uo.next.opts = uo.next.opts.filter(function (o) { if (o.key === 'test') o.next = mt ? mt.next : null; return o.next; });
    var p = path || [];
    page(null, KPATH.render({ base: '#go', all: '#all', key: 'anatomy', path: p, tree: tree, top: nextCard() }) +
      (p.length ? '' : '<div class="quick" style="justify-content:center"><a class="qk" href="#warm">' + (wd ? '✅' : '☀️') + ' Daily warm-up' + (ws ? ' · 🔥 ' + ws : '') + '</a>' + (nBank ? '<a class="qk" href="#review">🔁 Practice missed questions (' + nBank + ')</a>' : '') + planChip() + '<a class="qk" href="#progress">📊 My progress</a></div><div class="sem">Course units</div>' + unitTiles()));
  }
  /* ---------- 2026-12-12 whole-course pages: unit page, course home, practice final, lab practical, mix-ups, study plan, unit packets ---------- */
  function secStats(sc) { var bs = sc.acts.map(function (a) { return best(sc.id + ':' + a.id); }).filter(function (v) { return v !== undefined; }); return { tried: bs.length, total: sc.acts.length, avg: bs.length ? Math.round(bs.reduce(function (a, b) { return a + b; }, 0) / bs.length) : null }; }
  function unitStats(u) {
    var tried = 0, total = 0, sum = 0;
    u.secs.filter(secOpen).forEach(function (sc) { sc.acts.forEach(function (a) { var b = best(sc.id + ':' + a.id); total++; if (b !== undefined) { tried++; sum += b; } }); });
    return { tried: tried, total: total, avg: tried ? Math.round(sum / tried) : null, score: total ? Math.round(sum / total) : 0 };      /* score: untried count as 0 (for "weakest unit") */
  }
  function pbar(p) { return '<div class="pbar"><i style="width:' + (p || 0) + '%;background:' + (p >= 80 ? 'var(--good)' : p >= 60 ? 'var(--yellow)' : 'var(--bad)') + '"></i></div>'; }
  function unitNext(u) {
    var all = []; u.secs.filter(secOpen).forEach(function (sc) { sc.acts.forEach(function (a) { all.push({ s: sc, a: a, b: best(sc.id + ':' + a.id) }); }); });
    var fresh = all.filter(function (x) { return x.b === undefined; })[0];
    if (fresh) return { href: '#a/' + fresh.s.id + '/' + fresh.a.id, icon: fresh.a.icon, t: fresh.a.name, why: 'Next new activity in ' + fresh.s.name + '.' };
    var low = all.filter(function (x) { return x.b < 80; }).sort(function (x, y) { return x.b - y.b; })[0];
    if (low) return { href: '#a/' + low.s.id + '/' + low.a.id, icon: low.a.icon, t: low.a.name, why: 'Your lowest score in this unit (' + low.b + '%). Get it to 80%.' };
    return { href: '#test/' + u.id, icon: '📝', t: 'Unit ' + u.num + ' practice test', why: 'Every activity is at 80% or more. Now mix it all together.' };
  }
  function unitPage(uid) {
    stopTalk();
    var u = UNIT[uid]; if (!u || !unitIsOpen(u)) return home();
    var st = unitStats(u), n = unitNext(u), secs = u.secs.filter(secOpen);
    var pics = []; secs.forEach(function (sc) { (sc.links || []).forEach(function (l) { if (/^#(x|lab)\//.test(l[0]) && !kOff(l[0])) pics.push(l); }); });
    if (u.id === 'u4') pics = [['#x/body', '🧍', 'Explore the body', ''], ['#moves', '🏃', 'See every movement', ''], ['#regions', '🗺️', 'Muscles by body region', ''], ['#x/layers', '🔎', 'Explore the layers', ''], ['#x/sarc', '🎚️', 'Squeeze the sarcomere', ''], ['#myo', '📈', 'Myogram lab', '']].filter(function (l) { return !kOff(l[0]); });
    var nMix = MIX.filter(function (m) { return m.unit === u.id && secOpen(SEC[m.sec]); }).length;
    var h = '<div class="card ptitle uhead" style="border-color:' + u.color + '">' + (u.tile ? '<img class="uhimg" src="' + u.tile + '" alt="">' : '') + '<div><h2>' + u.emoji + ' Unit ' + esc(u.num) + ': ' + esc(u.name) + '</h2><div class="lead" style="margin-bottom:6px">' + esc(u.blurb) + '</div>' +
      '<div class="small">' + st.tried + ' of ' + st.total + ' activities tried' + (st.avg !== null ? ' · average ' + st.avg + '%' : '') + '</div>' + pbar(st.total ? Math.round(st.tried / st.total * 100) : 0) + '</div></div>';
    h += '<a class="nextup" href="' + n.href + '"><span class="big">' + n.icon + '</span><span><small>👉 Do this next</small><b>' + esc(n.t) + '</b><span class="small">' + esc(n.why) + '</span></span></a>';
    h += '<div class="sem">Topics</div><div class="utiles">' + secs.map(function (sc) {
      var ss = secStats(sc);
      return '<a class="utile" style="--uc:' + sc.color + '" href="#s/' + sc.id + '"><div class="uicon">' + (u.id === 'u4' ? '<img class="uimg" src="img/tile-' + sc.id + '.jpg" alt="">' : '<span style="font-size:34px">' + sc.emoji + '</span>') + '<span class="un">' + sc.num + '</span></div><h3>' + esc(sc.name) + '</h3><div class="ut">' + esc(sc.blurb) + '</div>' +
        (ss.tried ? '<div class="best">' + (ss.tried >= ss.total ? '✅ ' : '') + ss.tried + ' of ' + ss.total + ' tried · best avg ' + ss.avg + '%</div>' : '') + '</a>';
    }).join('') + '</div>';
    h += '<div class="sem">Check yourself</div><div class="card"><div class="quick" style="margin:0">' +
      '<a class="qk" href="#test/' + u.id + '">📝 Unit ' + u.num + ' practice test' + (best('test:' + u.id) !== undefined ? ' (best ' + best('test:' + u.id) + '%)' : '') + '</a>' +
      '<a class="qk" href="#exam/' + u.id + '">⏱️ Test conditions</a>' +
      (pics.length && u.id !== 'u4' ? '<a class="qk" href="#practical/' + u.id + '">🔬 Lab practical</a>' : '') +
      (nMix ? '<a class="qk" href="#mix/u/' + u.id + '">⚖️ Don’t mix these up (' + nMix + ')</a>' : '') + '</div></div>';
    h += '<div class="sem">Study</div><div class="card"><div class="quick" style="margin:0"><a class="qk" href="#guide/' + u.id + '">📘 Study guide</a><a class="qk" href="#packet/' + u.id + '">🖨️ Printable packet</a>' +
      Object.keys(DECKS).filter(function (k) { return SEC[DECKSEC[k]] && SEC[DECKSEC[k]].unit === u.id && secOpen(SEC[DECKSEC[k]]) && !kOff('#cards/' + k); }).map(function (k) { return '<a class="qk" href="#cards/' + k + '">🃏 ' + esc(DECKS[k][0].replace(/ \(Unit [^)]*\)$/, '')) + '</a>'; }).join('') +
      (u.id === 'u4' ? '<a class="qk" href="#sheet">📄 Word-part decoder sheet</a><a class="qk" href="#tricks">💡 Memory tricks</a>' : '') + '</div></div>';
    if (pics.length) h += '<div class="sem">Explore the pictures</div><div class="card"><div class="quick" style="margin:0">' + pics.map(function (l) { return '<a class="qk" href="' + l[0] + '">' + l[1] + ' ' + esc(l[2].replace(/^Explore: /, '')) + '</a>'; }).join('') + '</div></div>';
    page(['#', 'All units'], h);
  }
  function unitTiles() {
    return '<div class="utiles">' + openUnits().map(function (u) {
      var st = unitStats(u);
      return '<a class="utile" style="--uc:' + u.color + '" href="#u/' + u.id + '"><div class="uicon">' + (u.tile ? '<img class="uimg" src="' + u.tile + '" alt="">' : u.emoji) + '<span class="un">' + esc(u.num) + '</span></div><h3>' + esc(u.name) + '</h3><div class="ut">' + esc(u.blurb) + '</div>' +
        (st.tried ? '<div class="best">' + st.tried + ' of ' + st.total + ' tried · avg ' + st.avg + '%</div>' : '<div class="best">' + u.secs.filter(secOpen).length + ' topics</div>') + '</a>';
    }).join('') + '</div>';
  }
  function planChip() { var d = planDays(); return d === null ? '' : '<a class="qk" href="#plan">📅 ' + (d > 1 ? d + ' days to your test' : d === 1 ? 'Test tomorrow!' : d === 0 ? 'Test today. You’ve got this!' : 'Set your next test date') + '</a>'; }
  function courseHome() {
    stopTalk();
    var nBank = Object.keys(store.bank).filter(itemOpen).length, wd = warmDone(), ws = warmStreak();
    var h = (window.KPATH ? '<p style="margin:0 0 10px"><a class="btn" href="#go">🧭 Not sure where to start? Help me choose</a></p>' : '');
    if (store.last && store.last.h) h += '<a class="nextup" href="' + store.last.h + '"><span class="big">▶️</span><span><small>Continue learning</small><b>' + esc(store.last.t) + '</b><span class="small">' + esc(store.last.s || '') + '</span></span></a>';
    h += nextCard();
    h += '<div class="quick" style="justify-content:center"><a class="qk" href="#warm">' + (wd ? '✅' : '☀️') + ' Daily warm-up' + (ws ? ' · 🔥 ' + ws : '') + '</a>' + (nBank ? '<a class="qk" href="#review">🔁 Practice missed questions (' + nBank + ')</a>' : '') + (planChip() || '<a class="qk" href="#plan">📅 Make a study plan</a>') + '<a class="qk" href="#progress">📊 My progress</a></div>';
    h += KG.home();
    h += '<div class="sem">Course units</div>' + unitTiles();
    page(null, h);
  }

  /* practice final: cumulative, the student picks the length and the units; the score comes back broken down by unit */
  function finalPage() {
    stopTalk();
    var us = openUnits(), pf = store.finalSet || {};
    var h = '<div class="card"><h2>🎓 Practice final</h2><p class="lead">Questions from every unit you pick, mixed together like a cumulative final. At the end you see your score for each unit, so you know what to study.</p>' +
      '<div class="gsub">Units</div><div class="fchecks">' + us.map(function (u) { return '<label class="wpt on"><input type="checkbox" class="fu" value="' + u.id + '"' + (pf.u && pf.u.indexOf(u.id) < 0 ? '' : ' checked') + '> <span>' + u.emoji + ' ' + esc(uName(u)) + '</span></label>'; }).join('') + '</div>' +
      '<div class="gsub">How many questions?</div><div class="tabs wrap" id="fn">' + [25, 50, 75, 100].map(function (n) { return '<button class="mode' + ((pf.n || 50) === n ? ' on' : '') + '" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div>' +
      '<label class="small" style="display:block;margin-top:10px"><input type="checkbox" id="fstrict"' + (pf.strict === false ? '' : ' checked') + '> Test conditions: one try per question, no hints, see how you did at the end</label>' +
      '<label class="small" style="display:block;margin-top:6px"><input type="checkbox" id="fpics"' + (pf.pics === false ? '' : ' checked') + '> Include picture questions (label it, type the name)</label>' +
      '<div class="actions"><button class="btn primary" id="go">Start</button></div><div id="fmsg"></div></div>';
    page(['#', 'Home'], h);
    var n = pf.n || 50;
    app.querySelectorAll('#fn [data-n]').forEach(function (b) { b.onclick = function () { n = +b.getAttribute('data-n'); app.querySelectorAll('#fn [data-n]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    document.getElementById('go').onclick = function () {
      var pick = [].slice.call(app.querySelectorAll('.fu')).filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
      if (!pick.length) { document.getElementById('fmsg').innerHTML = '<div class="msg bad">Pick at least one unit.</div>'; return; }
      var strict = document.getElementById('fstrict').checked, pics = document.getElementById('fpics').checked;
      store.finalSet = { u: pick, n: n, strict: strict, pics: pics }; save();
      var list = finalList(pick, n, pics);
      startRun(list, 'final', 'Practice final', ['#final', 'Practice final'], strict); R.byUnit = true; R.again = finalPage;
    };
  }
  function finalList(uids, n, pics) {
    var per = {}, list = [], seen = {};
    uids.forEach(function (id, i) { per[id] = Math.floor(n / uids.length) + (i < n % uids.length ? 1 : 0); });
    uids.forEach(function (uid) {
      var groups = allIds().filter(function (g) { return SEC[g.s].unit === uid; }).map(function (g) { return { s: g.s, list: g.list.filter(function (id) { return pics || !/^(lab|spl|find|nameit|spell):/.test(id); }) }; }).filter(function (g) { return g.list.length; });
      groups = shuffle(groups); var k = 0, got = 0;
      while (got < per[uid] && k < 4000 && groups.length) { var g = groups[k % groups.length], id = g.list.pop(); k++; if (id && !seen[id]) { var ok = false; try { ok = !!makeItem(id); } catch (e) {} if (ok) { seen[id] = 1; list.push(id); got++; } } if (groups.every(function (x) { return !x.list.length; })) break; }
    });
    return shuffle(list);
  }
  function unitOfItem(id) { var sc = SEC[String(id).indexOf('voc:') === 0 ? (AN.vocab[+String(id).split(':')[1]] || [])[2] : KEYSEC[idKey(id)]]; return sc ? UNIT[sc.unit] : null; }
  function byUnitHtml() {
    var t = {}; R.results.forEach(function (r) { var u = unitOfItem(r.item.id); if (!u) return; t[u.id] = t[u.id] || { u: u, n: 0, ok: 0 }; t[u.id].n++; if (r.ok) t[u.id].ok++; });
    var rows = UNITS.filter(function (u) { return t[u.id]; }).map(function (u) { var x = t[u.id], p = Math.round(x.ok / x.n * 100); x.p = p; return x; });
    if (!rows.length) return '';
    var low = rows.slice().sort(function (a, b) { return a.p - b.p; })[0];
    return '<div class="card"><h3 class="ch">Your score by unit</h3><table class="prog">' + rows.map(function (x) { return '<tr><td><a href="#u/' + x.u.id + '">' + x.u.emoji + ' ' + esc(uName(x.u)) + '</a></td><td class="pcell">' + pbar(x.p) + '<b>' + x.p + '%</b> <span class="small">(' + x.ok + ' of ' + x.n + ')</span></td></tr>'; }).join('') + '</table>' +
      (rows.length > 1 && low.p < 80 ? '<div class="actions"><a class="btn primary" href="#u/' + low.u.id + '">Study Unit ' + esc(low.u.num) + ' next (your lowest)</a></div>' : '') + '</div>';
  }

  /* lab practical: stations with one part glowing on each picture; type its name. Timed (like a real practical) or untimed */
  function practicalPage(uid) {
    stopTalk();
    var us = openUnits().filter(function (u) { return u.id !== 'u4' && u.secs.some(function (sc) { return secOpen(sc) && sc.acts.some(function (a) { return a.id === 'type'; }); }); });
    var musOk = secOpen(SEC.major) || secOpen(SEC.layers) || secOpen(SEC.sarc) || secOpen(SEC.slide);
    var pp = store.pracSet || {};
    var h = '<div class="card"><h2>🔬 Lab practical</h2><p class="lead">Like a real lab practical: you move from station to station. Each station shows a picture with one part glowing. Type its name. Spelling close counts as close; you see how you did at the end.</p>' +
      '<div class="gsub">Which pictures?</div><div class="fchecks">' + us.map(function (u) { return '<label class="wpt on"><input type="checkbox" class="pu" value="' + u.id + '"' + ((uid ? uid === u.id : !(pp.u && pp.u.indexOf(u.id) < 0)) ? ' checked' : '') + '> <span>' + u.emoji + ' ' + esc(uName(u)) + '</span></label>'; }).join('') +
      (musOk ? '<label class="wpt on"><input type="checkbox" class="pu" value="u4"' + ((uid ? uid === 'u4' : !(pp.u && pp.u.indexOf('u4') < 0)) ? ' checked' : '') + '> <span>💪 Unit 4: Muscular System</span></label>' : '') + '</div>' +
      '<div class="gsub">Stations</div><div class="tabs wrap" id="pn">' + [10, 20, 30].map(function (n) { return '<button class="mode' + ((pp.n || 20) === n ? ' on' : '') + '" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div>' +
      '<div class="gsub">Time at each station</div><div class="tabs wrap" id="pt">' + [[0, 'No timer'], [60, '60 seconds'], [45, '45 seconds'], [30, '30 seconds']].map(function (t) { return '<button class="mode' + ((pp.t === undefined ? 60 : pp.t) === t[0] ? ' on' : '') + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<p class="small">With a timer, your answer is saved when time runs out and you move to the next station, like in class.</p><div class="actions"><button class="btn primary" id="go">Start</button></div><div id="fmsg"></div></div>';
    page(uid ? ['#u/' + uid, uName(UNIT[uid])] : ['#', 'Home'], h);
    var n = pp.n || 20, t = pp.t === undefined ? 60 : pp.t;
    app.querySelectorAll('#pn [data-n]').forEach(function (b) { b.onclick = function () { n = +b.getAttribute('data-n'); app.querySelectorAll('#pn [data-n]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    app.querySelectorAll('#pt [data-t]').forEach(function (b) { b.onclick = function () { t = +b.getAttribute('data-t'); app.querySelectorAll('#pt [data-t]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    document.getElementById('go').onclick = function () {
      var pick = [].slice.call(app.querySelectorAll('.pu')).filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
      if (!pick.length) { document.getElementById('fmsg').innerHTML = '<div class="msg bad">Pick at least one unit.</div>'; return; }
      store.pracSet = { u: pick, n: n, t: t }; save();
      var pool = [];
      SECTIONS.filter(function (sc) { return secOpen(sc) && pick.indexOf(sc.unit) >= 0; }).forEach(function (sc) { sc.acts.forEach(function (a) { if (a.gen && (a.id === 'type' || a.id === 'spell')) pool = pool.concat(a.gen()); }); });
      var byPic = {}; pool.filter(qOK).forEach(function (id) { var b = id.split(':'), k = b[0] === 'spell' ? 'body' : b[1]; (byPic[k] = byPic[k] || []).push(id); });
      var keys = shuffle(Object.keys(byPic)), list = [];
      keys.forEach(function (k) { byPic[k] = shuffle(byPic[k]); });
      for (var i = 0; list.length < n && i < 500; i++) { var arr = byPic[keys[i % keys.length]]; if (arr && arr.length) list.push(arr.pop()); if (keys.every(function (k) { return !byPic[k].length; })) break; }      /* spread over the pictures */
      if (!list.length) { document.getElementById('fmsg').innerHTML = '<div class="msg bad">No pictures are open for these units yet.</div>'; return; }
      startRun(shuffle(list), 'practical', 'Lab practical', ['#practical', 'Lab practical'], true); R.timer = t; R.station = true; R.byUnit = pick.length > 1; R.again = function () { practicalPage(uid); };
      renderItem(); if (t) startTimer();
    };
  }
  var TIMER = null;
  function stopTimer() { if (TIMER) { clearInterval(TIMER); TIMER = null; } }
  function startTimer() {
    stopTimer(); if (!R || !R.timer || R.done) return;
    var left = R.timer, el = document.querySelector('.qtop span:last-child'); if (!el) return;
    var tb = document.createElement('span'); tb.className = 'ptimer'; tb.setAttribute('role', 'timer'); el.parentNode.insertBefore(tb, el);
    function tick() { tb.textContent = '⏱️ ' + left + 's'; tb.classList.toggle('low', left <= 10); if (left <= 0) { stopTimer(); if (!R.done) { var tin = document.getElementById('tin'); answerType(tin && tin.value.trim() ? tin.value : null); } } left--; }
    tick(); TIMER = setInterval(tick, 1000);
  }

  /* don't mix these up: every pair side by side with its memory trick, and a drill */
  function mixPage(p) {
    stopTalk();
    var uf = p[1] === 'u' ? UNIT[p[2]] : null, one = p[1] && p[1] !== 'u' ? MIXI[p[1]] : null;
    var open = MIX.filter(function (m) { return secOpen(SEC[m.sec]) && (!uf || m.unit === uf.id); });
    function drillIds(ms) { var o = []; ms.forEach(function (m) { m.q.forEach(function (q, j) { o.push('mx:' + m.id + ':' + j); }); }); return o; }
    if (one) { if (!secOpen(SEC[one.sec])) return mixPage([]); startRun(shuffle(drillIds([one])), 'mix:' + one.id, one.title, ['#mix', 'Don’t mix these up']); R.again = function () { mixPage(p); }; return; }
    var h = '<div class="card"><h2>⚖️ Don’t mix these up' + (uf ? ': Unit ' + esc(uf.num) : '') + '</h2><p class="lead">Pairs that look or sound alike, side by side, each with a memory trick. Then drill them until you never mix them up.</p>' +
      (open.length ? '<div class="actions" style="margin-top:0"><button class="btn primary" id="all">Drill ' + (uf ? 'this unit’s pairs' : 'all of them') + ', mixed</button></div>' : '<p>Nothing open yet.</p>') + '</div>';
    openUnits().forEach(function (u) {
      var ms = open.filter(function (m) { return m.unit === u.id; }); if (!ms.length) return;
      h += '<div class="sem">' + u.emoji + ' ' + esc(uName(u)) + '</div>' + ms.map(function (m) {
        var b = best('mix:' + m.id);
        return '<div class="card mixcard"><h3 class="ch">' + esc(m.title) + (b !== undefined ? ' <span class="lt">Best ' + b + '%</span>' : '') + '</h3><div class="mixrow"><div><b>' + esc(m.a[0]) + '</b><div class="small">' + esc(m.a[1]) + '</div></div><div class="vs">vs</div><div><b>' + esc(m.b[0]) + '</b><div class="small">' + esc(m.b[1]) + '</div></div></div>' +
          '<div class="trick">💡 ' + m.trick + ' ' + sayBtn(m.title + '. ' + m.a[0] + ': ' + m.a[1] + '. ' + m.b[0] + ': ' + m.b[1] + '. Trick: ' + m.trick) + '</div><div class="actions"><a class="btn" href="#mix/' + m.id + '">Drill this pair (' + m.q.length + ')</a></div></div>';
      }).join('');
    });
    page(uf ? ['#u/' + uf.id, uName(uf)] : ['#', 'Home'], h);
    var al = document.getElementById('all'); if (al) al.onclick = function () { startRun(shuffle(drillIds(open)).slice(0, 12), uf ? 'mix:u:' + uf.id : 'mix', 'Don’t mix these up', ['#mix' + (uf ? '/u/' + uf.id : ''), 'Don’t mix these up']); R.byUnit = !uf; R.again = function () { mixPage(p); }; };
  }

  /* study plan to test day: the student types the test date; the plan spreads the units over the days left, weakest first, and ends with the final */
  function planDays() { if (!store.plan || !store.plan.date) return null; var a = store.plan.date.split('-'), t = new Date(+a[0], +a[1] - 1, +a[2]), n = new Date(); n = new Date(n.getFullYear(), n.getMonth(), n.getDate()); return Math.round((t - n) / 864e5); }
  function planPage() {
    stopTalk();
    var pl = store.plan || {}, d = planDays();
    var h = '<div class="card"><h2>📅 My study plan</h2><p class="lead">Type the date of your test. The plan spreads your units over the days you have left, starting with your weakest, and saves a final review for the end. Saved on this device only.</p>' +
      '<form id="pf" class="typeform" style="flex-wrap:wrap"><label class="small" for="pd" style="width:100%">Test date</label><input type="date" id="pd" class="typein" style="max-width:220px" value="' + esc(pl.date || '') + '"><button class="btn primary" type="submit">Make my plan</button></form>' +
      '<div class="gsub">What is on the test?</div><div class="fchecks">' + openUnits().map(function (u) { return '<label class="wpt on"><input type="checkbox" class="plu" value="' + u.id + '"' + (pl.u && pl.u.indexOf(u.id) < 0 ? '' : ' checked') + '> <span>' + u.emoji + ' ' + esc(uName(u)) + '</span></label>'; }).join('') + '</div></div><div id="plan"></div>';
    page(['#', 'Home'], h);
    function draw() {
      var box = document.getElementById('plan'); d = planDays(); pl = store.plan || {};
      if (d === null) { box.innerHTML = ''; return; }
      if (d < 0) { box.innerHTML = '<div class="card"><p class="lead">That date has passed. Type the date of your next test.</p></div>'; return; }
      var us = openUnits().filter(function (u) { return !pl.u || pl.u.indexOf(u.id) >= 0; }).map(function (u) { return { u: u, s: unitStats(u).score }; }).sort(function (a, b) { return a.s - b.s; });
      if (!us.length) { box.innerHTML = '<div class="card"><p>Pick at least one unit.</p></div>'; return; }
      var days = [], n = Math.min(d, 30), studyDays = Math.max(0, n - (n >= 3 ? 2 : n >= 1 ? 1 : 0));
      for (var i = 0; i < studyDays; i++) days.push({ type: 'unit', u: us[i % us.length].u });
      if (n >= 3) days.push({ type: 'mix' });
      if (n >= 1) days.push({ type: 'final' });
      days.push({ type: 'test' });
      var start = new Date(); start = new Date(start.getFullYear(), start.getMonth(), start.getDate() + (d > 30 ? d - 30 : 0));
      function day(k) { var x = new Date(start.getFullYear(), start.getMonth(), start.getDate() + k); return x.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
      var out = '<div class="card"><h3 class="ch">' + (d === 0 ? 'Your test is today. Quick review below. You’ve got this!' : d + ' day' + (d === 1 ? '' : 's') + ' to go') + '</h3>' + (d > 30 ? '<p class="small">Your test is more than a month away. Here are the last 30 days; until then, a daily warm-up keeps it fresh.</p>' : '') +
        '<p class="small">Weakest first: ' + us.map(function (x) { return 'Unit ' + esc(x.u.num); }).join(', ') + '. Do the ☀️ daily warm-up every day too (5 minutes).</p><ol class="plan">';
      days.forEach(function (x, k) {
        var t = '';
        if (x.type === 'unit') { var nu = unitNext(x.u); t = '<b>' + x.u.emoji + ' ' + esc(uName(x.u)) + '</b><div class="small"><a href="#guide/' + x.u.id + '">Read the study guide</a> · <a href="' + nu.href + '">' + esc(nu.t) + '</a> · <a href="#test/' + x.u.id + '">Unit practice test</a></div>'; }
        else if (x.type === 'mix') t = '<b>⚖️ Mix-ups and mistakes</b><div class="small"><a href="#mix">Don’t mix these up</a> · <a href="#review">Practice missed questions</a> · <a href="#practical">Lab practical</a></div>';
        else if (x.type === 'final') t = '<b>🎓 Practice final</b><div class="small"><a href="#final">Take the practice final</a>, then study your lowest unit</div>';
        else t = '<b>📝 Test day</b><div class="small">Quick warm-up, then go show what you know.</div>';
        out += '<li><span class="pday">' + day(k) + '</span><div>' + t + '</div></li>';
      });
      box.innerHTML = out + '</ol></div>';
    }
    document.getElementById('pf').onsubmit = function (e) { e.preventDefault(); var v = document.getElementById('pd').value; store.plan = { date: v, u: [].slice.call(app.querySelectorAll('.plu')).filter(function (c) { return c.checked; }).map(function (c) { return c.value; }) }; save(); draw(); };
    app.querySelectorAll('.plu').forEach(function (c) { c.onchange = function () { if (store.plan) { store.plan.u = [].slice.call(app.querySelectorAll('.plu')).filter(function (x) { return x.checked; }).map(function (x) { return x.value; }); save(); draw(); } }; });
    draw();
  }

  /* printable unit packet: blank diagrams (numbered, with answer lines), then the study guide, then the answer key */
  function packetPage(uid) {
    stopTalk();
    var U = UNIT[uid];
    if (!U) { page(['#', 'Home'], '<div class="card"><h2>🖨️ Printable unit packets</h2><p class="lead">Blank diagrams to label, the unit notes, the key words, and an answer key. Print one per unit.</p>' + openUnits().map(function (u) { return '<a class="act" href="#packet/' + u.id + '"><span class="ai">' + u.emoji + '</span><span><div class="an">' + esc(uName(u)) + '</div><div class="ap">' + esc(u.blurb) + '</div></span></a>'; }).join('') + '</div>'); return; }
    var pics = []; U.secs.filter(secOpen).forEach(function (sc) { (sc.links || []).forEach(function (l) { var m = /^#x\/(.+)$/.exec(l[0]); if (m && AN.art.photoKeys.indexOf(m[1]) >= 0) pics.push(m[1]); }); });
    var key = [];
    var dia = pics.map(function (k, pi) {
      var parts = AN.art.parts[k], ks = Object.keys(parts);
      key.push({ name: AN.art.photoName(k), list: ks.map(function (pk) { return parts[pk][0]; }) });
      return '<div class="pkpage"><h3 class="gh">' + (pi + 1) + '. ' + esc(AN.art.photoName(k)) + '</h3><div class="pkpic" data-k="' + k + '">' + diagram(k, { labels: false }) + '</div><ol class="pklines">' + ks.map(function () { return '<li>______________________</li>'; }).join('') + '</ol>' +
        '<div class="small">Word bank: ' + shuffle(ks.map(function (pk) { return esc(plainName(parts[pk][0])); })).join(' · ') + '</div></div>';
    }).join('');
    var h = '<div class="card noprint"><h2>🖨️ ' + esc(uName(U)) + ': unit packet</h2><p class="lead">' + (pics.length ? pics.length + ' blank diagrams to label, then ' : '') + 'the study guide and an answer key.</p><label class="small"><input type="checkbox" id="pkw" checked> Include the word banks</label> <label class="small"><input type="checkbox" id="pkk" checked> Include the answer key</label><div class="actions"><button class="btn primary" onclick="window.print()">🖨️ Print</button></div></div>' +
      '<div class="paper"><div class="phead"><b>' + esc(uName(U)) + '</b><span>Name ______________________ &nbsp; Date __________</span></div>' + dia + '<div class="guide pkguide"><h3 class="gh">Study guide</h3>' + guideBody(U) + '</div></div>' +
      (pics.length ? '<div class="paper pkey" id="pkey"><div class="phead"><b>Answer key</b><span>' + esc(uName(U)) + '</span></div>' + key.map(function (x, i) { return '<div class="gsub">' + (i + 1) + '. ' + esc(x.name) + '</div><ol>' + x.list.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ol>'; }).join('') + '</div>' : '');
    page(['#u/' + U.id, uName(U)], h);
    app.querySelectorAll('.pkpic').forEach(function (d) {      /* numbered pins on each part */
      var svg = d.querySelector('svg'); if (!svg) return; var vb = svg.viewBox.baseVal, r = Math.max(vb.width, vb.height) / 55;
      d.querySelectorAll('.hot').forEach(function (g, i) {
        try { var b = g.getBBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
          var ns = 'http:' + '//www.w3.org/2000/svg', c = document.createElementNS(ns, 'circle'), t = document.createElementNS(ns, 'text');
          c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', r); c.setAttribute('class', 'pkpin');
          t.setAttribute('x', cx); t.setAttribute('y', cy + r * 0.38); t.setAttribute('font-size', r * 1.1); t.setAttribute('text-anchor', 'middle'); t.setAttribute('class', 'pknum'); t.textContent = i + 1;
          svg.appendChild(c); svg.appendChild(t); } catch (e) {}
      });
    });
    document.getElementById('pkw').onchange = function () { app.querySelectorAll('.pkpage .small').forEach(function (x) { x.style.display = this.checked ? '' : 'none'; }, this); };
    var kk = document.getElementById('pkk'); kk.onchange = function () { var k = document.getElementById('pkey'); if (k) k.classList.toggle('nokey', !kk.checked); };
  }

  function secPage(id, sec) {
    stopTalk();
    var s = SEC[id]; if (!s) return home();
    var notesKey = id;
    var notes = AN.notes[notesKey] || [];
    var h = '';
    if (id === 'name') {
      h += '<div class="nbody" style="padding:0 0 8px">' + AN.clues.map(function (c) {
        var ex = AN.parts.filter(function (p) { return p[1] === c.id; }).slice(0, 6).map(function (p) { return '<b>' + p[0] + '</b> = ' + p[2]; }).join(' · ');
        return '<details class="nsec"><summary><span style="color:' + c.color + '">' + c.emoji + ' ' + c.name + '</span> <span class="small">tells ' + esc(c.tell) + '</span></summary><div class="nbody">' + sayBtn(c.name + ' clue. It tells ' + c.tell + '. ' + c.tip + ' Examples: ' + plain(ex)) + '<p>' + esc(c.tip) + '</p><p>' + ex + '</p></div></details>';
      }).join('') + '</div>';
    }
    h += notes.map(function (n, i) {
      return '<details class="nsec"' + (i === 0 && id !== 'name' ? ' open' : '') + '><summary>' + esc(n.h) + '</summary><div class="nbody">' + sayBtn(n.h + '. ' + n.b.join(' ')) + '<ul>' + n.b.map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul></div></details>';
    }).join('');
    var lc = LIFECARDS.filter(function (c) { return c[0] === id; });
    if (lc.length) h += '<h3 class="ch" style="margin-top:14px">🖼️ See it</h3><div class="lifegrid">' + lc.map(function (c) { return '<figure class="lifecard"><div class="diawrap cuw">' + AN.art.life(c[1]) + '</div><figcaption>' + c[2] + ' ' + sayBtn(c[2]) + '</figcaption></figure>'; }).join('') + '</div>';
    /* 2026-12-11 unit hub (kit/hub.js): Simulators first (the interactive pictures and labs a teacher can put on the board), then Learn · Practice · Quiz,
       each on its own page (#s/major/learn). Every old link keeps its href, so the Teacher Portal switches (features.json "match") still hide them. */
    function linkTile(l) { return { href: l[0], icon: l[1], name: esc(l[2]), sub: esc(l[3]) }; }
    function actTile(a) { return { href: '#a/' + s.id + '/' + a.id, icon: a.icon, name: esc(a.name), sub: esc(a.p), best: best(s.id + ':' + a.id) }; }
    var SIMLINK = /^#(x\/|lab\/|myo$|moves$)/, links = s.links || [];
    var quizActs = s.acts.filter(function (a) { return a.id === 'quiz' || a.id === 'life'; }), pracActs = s.acts.filter(function (a) { return quizActs.indexOf(a) < 0; });
    var tried = s.acts.filter(function (a) { return best(s.id + ':' + a.id) !== undefined; }).length;
    var have = links.map(function (l) { return l[0]; });
    var decks = Object.keys(DECKSEC).filter(function (k) { return DECKSEC[k] === id && have.indexOf('#cards/' + k) < 0; }).map(function (k) { return ['#cards/' + k, '🃏', DECKS[k][0] + ' flashcards', 'Tap the card to flip it']; });
    var pracLinks = links.filter(function (l) { return /^#cards\//.test(l[0]); }).concat(decks);
    var nDone = function (list) { return list.filter(function (a) { return best(s.id + ':' + a.id) !== undefined; }).length; };
    var hub = { base: '#s/' + s.id, sections: [
      { key: 'sim', title: 'For class', blurb: 'Put it on the board: class games, and diagrams where you tap any part to see what it is.', items: [{ href: '#classgames', icon: '👥', name: 'Class games', sub: 'Everyone plays on their own device; the board shows the game' }].concat(links.filter(function (l) { return /^#lab\//.test(l[0]); }).concat(links.filter(function (l) { return SIMLINK.test(l[0]) && !/^#lab\//.test(l[0]); })).map(linkTile)) },      // labs first: the page shows only the first few tiles
      { key: 'learn', blurb: 'Notes with pictures. Tap 🔊 to hear any part.', note: (notes.length + (id === 'name' ? AN.clues.length : 0)) + ' topics', done: tried > 0,
        items: links.filter(function (l) { return !SIMLINK.test(l[0]) && !/^#cards\//.test(l[0]); }).map(linkTile),
        html: '<div class="card">' + h + '</div>' },
      { key: 'practice', blurb: 'Labeling, sorting, matching, and flashcards. Every wrong answer tells you why.', note: pracActs.length + pracLinks.length + ' activities · ' + nDone(pracActs) + ' of ' + pracActs.length + ' tried',
        done: nDone(pracActs) >= pracActs.length, items: pracActs.map(actTile).concat(pracLinks.map(linkTile), window.KPRES ? pracLinks.filter(function (l) { return DECKS[l[0].split('/')[1]] && !kOff(l[0]); }).map(function (l) { var k = l[0].split('/')[1]; return { href: '#present/' + k, icon: '🖥️', name: 'Present the cards: ' + esc(DECKS[k][0]), sub: 'For class: one big card at a time on the board' }; }) : []) },
      { key: 'quiz', note: quizActs.length === 1 ? (best(s.id + ':' + quizActs[0].id) !== undefined ? 'Best ' + best(s.id + ':' + quizActs[0].id) + '%' : '1 quiz') : quizActs.length + ' quizzes',
        done: quizActs.length > 0 && nDone(quizActs) >= quizActs.length, items: quizActs.map(actTile) },
      { key: 'games', items: arcadeTiles('/' + s.id).filter(function (x) { return !kOff(x.href); }) }      // 2026-12-11 shared Arcade (kit/arcade.js)
    ] };
    if (sec && !KHUB.has(hub, sec)) sec = '';
    var su = unitOf(s);
    page(sec ? ['#s/' + s.id, s.name] : ['#u/' + su.id, 'Unit ' + su.num + ': ' + su.name],
      '<div class="card ptitle" style="border-color:' + s.color + (sec ? ';padding:10px 16px' : '') + '"><h2>' + s.emoji + ' ' + esc(s.name) + '</h2>' + (sec ? '' : '<div class="lead" style="margin-bottom:0">' + esc(s.blurb) + '</div>') + '</div>' +
      '<div class="kh" style="--uc:' + s.color + '">' + (sec ? KHUB.section(hub, sec) : KHUB.chooser(hub)) + '</div>');
  }

  function explore(dia) {
    stopTalk();
    var parts = AN.art.parts[dia === 'body' ? 'body' : dia]; if (!parts) return home();
    var psec = SEC[PICSEC[dia]];
    var back = psec ? ['#s/' + psec.id, psec.name] : { body: ['#s/major', 'Major muscles'], layers: ['#s/layers', 'Muscle structure'], fiber: ['#s/layers', 'Muscle structure'], mu: ['#s/slide', 'Sliding filament'], sarcp: ['#s/sarc', 'The sarcomere'], sarc: ['#s/sarc', 'The sarcomere'], nmj: ['#s/slide', 'Sliding filament'], xb: ['#s/slide', 'Sliding filament'] }[dia] || ['#', 'Home'];
    var title = psec ? 'Explore: ' + AN.art.photoName(dia) : { body: 'Explore the body', layers: 'Explore the layers', fiber: 'Inside one muscle fiber', mu: 'Explore a motor unit', sarcp: 'The sarcomere, up close', sarc: 'Squeeze the sarcomere', nmj: 'Explore the nerve–muscle meeting', xb: 'Explore the crossbridge' }[dia];
    var h = '<div class="card"><h2>' + title + '</h2><p class="lead">Tap any part to see what it is.' + (dia === 'sarc' ? ' Drag the slider to contract the sarcomere.' : '') + '</p>';
    var view = 'f';
    if (dia === 'body') {
      h += '<div class="bodyrow"><div><div class="tabs"><button class="mode on" data-v="f">Front</button><button class="mode" data-v="b">Back</button><button class="mode" data-v="d">Deep</button></div><div class="tabs cutabs"><span class="small">Close-ups:</span><button class="mode" data-v="head">Head</button><button class="mode" data-v="ff">Forearm (palm)</button><button class="mode" data-v="fb">Forearm (back)</button></div><div class="diawrap bodyw" id="exd"></div></div><div><div class="infobox" id="info">Tap a muscle, or a name below.</div><div class="mlist" id="ml"></div></div></div>';
    } else {
      h += '<div class="diawrap" id="exd"></div>';
      if (dia === 'sarc') h += '<input type="range" class="slider" id="sl" min="0" max="100" value="0" aria-label="Contract the sarcomere"><div class="small" style="display:flex;justify-content:space-between"><span>Relaxed</span><span>Contracted</span></div><div class="meas" id="meas"></div>';
      h += '<div class="infobox" id="info">Tap a part of the picture.</div>';
    }
    h += '</div>';
    page(back, h);
    var exd = document.getElementById('exd'), info = document.getElementById('info'), sel = null;
    function draw(t) {
      exd.innerHTML = dia === 'body' ? (AN.art.cuKeys.indexOf(view) >= 0 ? AN.art.cu(view) : AN.art.body(view)) : dia === 'sarc' ? AN.art.sarc(t || 0) : AN.art[dia]();
      if (sel) hlParts(exd, sel);
      if (dia === 'body') {
        var isCu = AN.art.cuKeys.indexOf(view) >= 0;
        var list = AN.muscles.filter(function (m) { return isCu ? AN.art.cuHas(view, m.id) : m.view.indexOf(view) >= 0 && onPic(m); });
        var deep = isCu ? [] : AN.muscles.filter(function (m) { return m.deep && list.indexOf(m) < 0; });
        document.getElementById('ml').innerHTML = list.map(function (m) { return '<button class="chipbtn' + (sel === m.id ? ' on' : '') + '" data-p="' + m.id + '">' + esc(m.name) + '</button>'; }).join('') +
          (deep.length ? '<div class="small" style="width:100%;margin-top:8px">' : '<div hidden>') + (view === 'd' ? 'Not on this picture:' : 'Deep muscles (hidden under others; most are on the Deep tab):') + '</div>' + deep.map(function (m) { return '<button class="chipbtn' + (sel === m.id ? ' on' : '') + '" data-p="' + m.id + '">' + esc(m.name) + '</button>'; }).join('');
        document.getElementById('ml').querySelectorAll('button').forEach(function (b) { b.onclick = function () { pick(b.getAttribute('data-p')); }; });
      }
    }
    function pick(p) {
      sel = p; var e = parts[p];
      info.innerHTML = '<b>' + esc(cap(e[0])) + '</b> ' + sayBtn(e[0] + '. ' + e[1]) + '<div>' + esc(cap(e[1])) + '.</div>' +
        (dia === 'body' && MUS[p].slides ? '<div class="small">📎 Labeled on the class slides (not on the main muscle list).</div>' : '') +
        (dia === 'body' && MUS[p].o ? '<div class="small">📌 Origin: ' + esc(MUS[p].o) + ' · Insertion: ' + esc(MUS[p].i) + '</div>' : '') +
        (dia === 'body' && MUS[p].anti ? '<div class="small">Antagonist: ' + esc(MUS[p].anti) + '</div>' : '');
      draw(curT);
    }
    var curT = 0;
    exd.addEventListener('click', function (e) { var g = e.target.closest('.hot'); if (g) pick(g.getAttribute('data-p')); });
    if (dia === 'body') app.querySelectorAll('.tabs .mode').forEach(function (b) {
      b.onclick = function () { view = b.getAttribute('data-v'); app.querySelectorAll('.tabs .mode').forEach(function (x) { x.classList.toggle('on', x === b); }); if (sel && !MUS[sel].deep && (AN.art.cuKeys.indexOf(view) >= 0 ? !AN.art.cuHas(view, sel) : MUS[sel].view.indexOf(view) < 0)) sel = null; draw(); };
    });
    if (dia === 'sarc') {
      var sl = document.getElementById('sl'), meas = document.getElementById('meas');
      var upd = function () {
        curT = sl.value / 100; draw(curT);
        var L = 220 - 62 * curT, H = Math.max(0, 2 * (L - 150)), I = Math.max(0, 2 * (L - 150));
        var f = function (v) { return (v / 200).toFixed(2) + ' µm'; };
        meas.innerHTML = '<div><span>Sarcomere</span><b class="' + (curT ? 'shr' : '') + '">' + f(2 * L) + '</b>' + (curT ? 'shorter ⬇' : '') + '</div><div><span>A band</span><b class="same">' + f(300) + '</b>same ✔</div><div><span>I band</span><b class="' + (curT ? 'shr' : '') + '">' + f(I) + '</b>' + (curT ? 'shrinks ⬇' : '') + '</div><div><span>H zone</span><b class="' + (curT ? 'shr' : '') + '">' + f(H) + '</b>' + (curT ? (H < 20 ? 'almost gone!' : 'shrinks ⬇') : '') + '</div>';
      };
      sl.oninput = upd; upd();
    } else draw();
  }

  function sheet() {
    stopTalk();
    var h = '<div class="card"><div class="actions noprint" style="margin-top:0"><button class="btn primary" onclick="window.print()">🖨️ Print</button></div><h2>Muscle name decoder sheet</h2><p class="lead">Split the name into pieces. Each piece is one of 7 clues.</p>';
    AN.clues.forEach(function (c) {
      var rows = AN.parts.filter(function (p) { return p[1] === c.id; });
      h += '<div class="sheeth"><span>' + c.emoji + '</span><b>' + esc(c.name) + '</b> <span class="small">tells ' + esc(c.tell) + '</span> ' + sayBtn(c.name + ': ' + rows.map(function (r) { return r[0] + ' means ' + r[2]; }).join('. ')) + '</div>';
      h += '<table class="sheet"><tr><th>Word part</th><th>Means</th><th>Example</th></tr>' + rows.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[2]) + (r[4] ? '<div class="small">' + esc(r[4]) + '</div>' : '') + '</td><td>' + esc(r[3]) + '</td></tr>'; }).join('') + '</table>';
    });
    h += '</div>';
    page(['#s/name', 'Naming muscles'], h);
  }

  function guide(uid) {
    stopTalk();
    var U = UNIT[uid];
    if (!U) { page(['#', 'Home'], '<div class="card"><h2>📘 Study guides</h2><p class="lead">One printable page per unit: the notes, the key words, and the memory tricks.</p>' + openUnits().map(function (u) { return '<a class="act" href="#guide/' + u.id + '"><span class="ai">' + u.emoji + '</span><span><div class="an">' + esc(uName(u)) + '</div><div class="ap">' + esc(u.blurb) + '</div></span></a>'; }).join('') + '</div>'); return; }
    var h = '<div class="card guide"><div class="actions noprint" style="margin-top:0"><button class="btn primary" onclick="window.print()">🖨️ Print</button>' + (U.id === 'u4' ? '<a class="btn ghost" href="#sheet">📄 Word-part decoder sheet</a>' : '') + '<a class="btn ghost" href="#packet/' + U.id + '">🖨️ Unit packet with blank diagrams</a></div>' +
      '<h2>' + esc(uName(U)) + ': study guide</h2><p class="lead">The whole unit on one page. Read it, then practice what feels shaky.</p>';
    h += guideBody(U);
    page(['#u/' + U.id, uName(U)], h + '</div>');
  }
  function guideBody(U) {
    var h = '';
    U.secs.filter(secOpen).forEach(function (s) {
      h += '<h3 class="gh" style="color:' + s.color + '">' + s.emoji + ' ' + esc(s.name) + '</h3>';
      if (s.id === 'name') h += '<ul>' + AN.clues.map(function (c) { return '<li><b>' + esc(c.name) + '</b> tells ' + esc(c.tell) + '. ' + AN.parts.filter(function (p) { return p[1] === c.id; }).slice(0, 5).map(function (p) { return '<i>' + esc(p[0]) + '</i> = ' + esc(p[2]); }).join('; ') + '</li>'; }).join('') + '</ul>';
      (AN.notes[s.id] || []).forEach(function (n) { h += '<div class="gsub">' + esc(n.h) + '</div><ul>' + n.b.map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul>'; });
      if (s.id === 'major') {
        h += '<div class="gsub">The muscles, by body region (★ = know the origin and insertion)</div>';
        AN.regions.forEach(function (r) {
          h += '<table class="sheet gtab"><tr><th colspan="3">' + r[2] + ' ' + esc(r[1]) + '</th></tr>' + r[3].map(function (id) {
            var m = MUS[id];
            return '<tr><td><b>' + esc(m.name) + '</b>' + (m.o ? ' ★' : '') + (m.deep ? ' <span class="small">(deep)</span>' : '') + (m.slides ? ' <span class="small">(on the slides)</span>' : '') + '</td><td>' + esc(m.where) + '</td><td>' + esc(cap(m.does)) + '.' + (m.o ? '<div class="small">Origin: ' + esc(m.o) + ' · Insertion: ' + esc(m.i) + '</div>' : '') + (m.anti ? '<div class="small">Antagonist: ' + esc(m.anti) + '</div>' : '') + (AN.tricks[id] ? '<div class="small">💡 ' + esc(AN.tricks[id]) + '</div>' : '') + '</td></tr>';
          }).join('') + '</table>';
        });
        h += '<div class="gsub">Movement words</div><table class="sheet gtab">' + AN.moves.map(function (m) { return '<tr><td><b>' + esc(m[0]) + '</b></td><td>' + esc(m[1]) + '</td></tr>'; }).join('') + '</table>';
      }
      if (AN.steps && s.id === 'slide') ['contract', 'cycle', 'relax'].forEach(function (k) { h += '<div class="gsub">' + esc(AN.steps[k].name) + '</div><ol>' + AN.steps[k].items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>'; });
      var voc = AN.vocab.filter(function (v) { return v[2] === s.id; });
      if (voc.length) h += '<div class="gsub">Key words</div><table class="sheet gtab">' + voc.map(function (v) { return '<tr><td><b>' + esc(v[0]) + '</b></td><td>' + esc(v[1]) + '</td></tr>'; }).join('') + '</table>';
    });
    var mx = MIX.filter(function (m) { return m.unit === U.id && secOpen(SEC[m.sec]); });
    var tricks = (U.id === 'u4' ? AN.conceptTricks : []).map(function (t) { return [esc(t[0]), t[1]]; }).concat(mx.map(function (m) { return [esc(m.title), m.trick]; }));
    if (tricks.length) h += '<h3 class="gh" style="color:#f5c537">💡 Memory tricks</h3><table class="sheet gtab">' + tricks.map(function (t) { return '<tr><td><b>' + t[0] + '</b></td><td>' + t[1] + '</td></tr>'; }).join('') + '</table>';
    return h;
  }

  function allIds() {
    var out = [];
    openSecs().forEach(function (s) { s.acts.forEach(function (a) { if (a.gen) out.push({ s: s.id, list: shuffle(a.gen().filter(qOK)) }); }); });
    return out;
  }
  function exam(uid) {
    stopTalk(); var U = UNIT[uid];
    page(U ? ['#u/' + U.id, uName(U)] : ['#', 'Home'], '<div class="card"><h2>⏱️ Test conditions' + (U ? ': Unit ' + U.num : '') + '</h2><p class="lead">Practice like it is the real test.</p><ul><li><b>20 questions</b> from ' + (U ? esc(uName(U)) : 'every open unit') + '.</li><li><b>One try</b> per question, no hints.</li><li>You will <b>not</b> see if you are right until the end.</li><li>At the end, every miss shows your answer, the right answer and why.</li></ul><p class="small">🔊 Read-aloud still works.</p><div class="actions"><button class="btn primary" id="go">Start</button><a class="btn ghost" href="#test' + (U ? '/' + U.id : '') + '">Use the regular practice test instead</a></div></div>');
    document.getElementById('go').onclick = function () { startRun(testList(uid), U ? 'exam:' + U.id : 'exam', 'Test conditions', U ? ['#u/' + U.id, uName(U)] : ['#', 'Home'], true); R.again = function () { exam(uid); }; };
  }
  function test(uid) { var U = UNIT[uid]; startRun(testList(uid), U ? 'test:' + U.id : 'test', U ? 'Unit ' + U.num + ' practice test' : 'Practice test', U ? ['#u/' + U.id, uName(U)] : ['#', 'Home']); R.again = function () { test(uid); }; }

  /* ---------- short-answer practice ---------- */
  if (!store.wrote) store.wrote = {};
  function secOf(id) { return SECTIONS.filter(function (s) { return s.id === id; })[0]; }
  function writeList() {
    stopTalk();
    var h = '<div class="card"><h2>✍️ Short answers</h2><p class="lead">Practice explaining in your own words, like a written test question. Write your answer, then check it against the key points.</p>' +
      '<ol class="wlist">' + openWrites().map(function (w) { var sc = secOf(w.sec), b = store.wrote[w.id]; return '<li><a href="#write/' + w.id + '"><span class="small" style="color:' + sc.color + '">' + sc.emoji + ' ' + esc(sc.name) + '</span><span>' + esc(w.q) + '</span></a>' + (b !== undefined ? '<b class="wbest" style="color:' + (b >= 80 ? 'var(--good)' : b >= 50 ? 'var(--yellow)' : 'var(--bad)') + '">' + b + '%</b>' : '') + '</li>'; }).join('') + '</ol></div>';
    page(['#', 'Home'], h);
  }
  function openWrites() { return AN.write.filter(function (w) { return secOpen(secOf(w.sec)) && !qo(w.q); }); }
  function writeOne(id) {
    stopTalk();
    var WR = openWrites(), idx = -1; WR.forEach(function (w, i) { if (w.id === id) idx = i; }); if (idx < 0) return writeList();
    var w = WR[idx], sc = secOf(w.sec), next = WR[(idx + 1) % WR.length];
    var h = '<div class="card"><div class="qtop"><span>✍️ Short answer</span><span>' + (idx + 1) + ' of ' + WR.length + '</span></div>' +
      '<div class="small" style="color:' + sc.color + '">' + sc.emoji + ' ' + esc(sc.name) + '</div><div class="qq">' + esc(w.q) + ' ' + sayBtn(w.q) + '</div>' + qb(w.q, 'Unit ' + unitOf(sc).num + ' short answer') +
      '<textarea id="wtxt" class="wtxt" rows="7" placeholder="Write your answer here, in full sentences."></textarea>' +
      '<div class="actions"><button class="btn primary" id="wchk">Check my answer</button><button class="btn ghost" id="wskip">I\'m stuck: show the key points</button></div><div id="wres"></div></div>';
    page(['#write', 'Short answers'], h);
    var ta = document.getElementById('wtxt');
    try { var draft = sessionStorage.getItem('anat-w-' + id); if (draft) ta.value = draft; } catch (e) {}
    ta.addEventListener('input', function () { try { sessionStorage.setItem('anat-w-' + id, ta.value); } catch (e) {} });
    function check(stuck) {
      var txt = ta.value.trim();
      if (!stuck && txt.split(/\s+/).length < 5) { document.getElementById('wres').innerHTML = '<div class="msg bad">Write at least a sentence or two first. If you are stuck, tap "I\'m stuck."</div>'; return; }
      var found = w.pts.map(function (pt) { return !stuck && pt.k.every(function (r) { return new RegExp(r, 'i').test(txt); }); });
      var r = '<div class="wcheck"><h3 class="ch">' + (stuck ? 'Key points a full answer needs' : 'Check your answer') + '</h3>' +
        (stuck ? '' : '<p class="small">Tick each point your answer really says. ✨ marks points it looks like you mentioned, but you decide: untick it if you didn\'t really say it.</p>') +
        '<div class="wpts">' + w.pts.map(function (pt, i) { return '<label class="wpt' + (found[i] ? ' on' : '') + '"><input type="checkbox" data-i="' + i + '"' + (found[i] ? ' checked' : '') + (stuck ? ' disabled' : '') + '><span>' + (found[i] ? '✨ ' : '') + esc(pt.t) + '</span></label>'; }).join('') + '</div>' +
        (stuck ? '' : '<div class="wscore" id="wsc"></div>') +
        '<details class="wmodel"' + (stuck ? ' open' : '') + '><summary>See a model answer</summary><p>' + esc(w.model) + ' ' + sayBtn(w.model) + '</p></details>' +
        '<div class="actions">' + (stuck ? '<button class="btn primary" id="wtry">Now try writing it</button>' : '<button class="btn" id="wagain">Rewrite and check again</button>') + '<a class="btn primary" href="#write/' + next.id + '">Next question →</a></div></div>';
      document.getElementById('wres').innerHTML = r;
      function score() {
        var boxes = app.querySelectorAll('.wpts input'), n = 0; boxes.forEach(function (b) { if (b.checked) n++; b.parentNode.classList.toggle('on', b.checked); });
        var pct = Math.round(n / boxes.length * 100);
        if (store.wrote[w.id] === undefined || pct > store.wrote[w.id]) { store.wrote[w.id] = pct; save(); }
        var miss = boxes.length - n;
        document.getElementById('wsc').innerHTML = '<b>' + n + ' of ' + boxes.length + ' key points</b> · ' + (miss === 0 ? 'Complete answer! 🎉' : 'Add the ' + (miss === 1 ? 'missing point' : miss + ' missing points') + ' and you have a full-credit answer.');
      }
      if (!stuck) { app.querySelectorAll('.wpts input').forEach(function (b) { b.onchange = score; }); score(); }
      var ag = document.getElementById('wagain'); if (ag) ag.onclick = function () { document.getElementById('wres').innerHTML = ''; ta.focus(); };
      var tr = document.getElementById('wtry'); if (tr) tr.onclick = function () { document.getElementById('wres').innerHTML = ''; ta.focus(); };
      document.getElementById('wres').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    document.getElementById('wchk').onclick = function () { check(false); };
    document.getElementById('wskip').onclick = function () { check(true); };
  }

  /* ---------- memory tricks page ---------- */
  function tricksPage() {
    stopTalk();
    var h = '<div class="card"><h2>💡 Memory tricks</h2><p class="lead">Quick hooks for the hard parts. The same tricks pop up when you miss a question.</p><h3 class="ch">Big ideas</h3><table class="sheet gtab">' +
      AN.conceptTricks.map(function (t) { return '<tr><td><b>' + esc(t[0]) + '</b></td><td>' + t[1] + '</td></tr>'; }).join('') + '</table>';
    openUnits().forEach(function (u) { var mx = MIX.filter(function (m) { return m.unit === u.id && secOpen(SEC[m.sec]); }); if (mx.length) h += '<h3 class="ch">' + u.emoji + ' ' + esc(uName(u)) + ': don\u2019t mix these up</h3><table class="sheet gtab">' + mx.map(function (m) { return '<tr><td><b>' + esc(m.title) + '</b></td><td>' + m.trick + '</td></tr>'; }).join('') + '</table>'; });
    if (secOpen(SEC.major)) AN.regions.forEach(function (r) {
      h += '<h3 class="ch">' + r[2] + ' ' + esc(r[1]) + '</h3><table class="sheet gtab">' + r[3].map(function (id) { return '<tr><td><b>' + esc(MUS[id].name) + '</b></td><td>' + esc(AN.tricks[id] || '') + '</td></tr>'; }).join('') + '</table>';
    });
    page(['#', 'Home'], h + '</div>');
  }

  /* ---------- printable paper test + answer key ---------- */
  function paperOk(id) {
    var it; try { it = makeItem(id); } catch (e) { return null; }
    if (!it || it.type === 'tap') return null;
    if (it.type === 'type' && !isBodyPic(it.pic)) return null;
    if (it.type === 'mc' && it.picTop && it.picTop.indexOf('move') === 0) return null;
    return it;
  }
  function printTest() {
    stopTalk();
    var items = [], seen = {}, tries = 0;
    while (items.length < 20 && tries < 12) { testList().forEach(function (id) { if (items.length < 20 && !seen[id]) { var it = paperOk(id); if (it) { seen[id] = 1; items.push(it); } } }); tries++; }
    var key = [], qs = items.map(function (it, n) {
      var h = '<div class="pq"><div class="pqn">' + (n + 1) + '.</div><div class="pqb">';
      if (it.type === 'mc') {
        var order = shuffle(it.ch), r = 0; order.forEach(function (c, k) { if (c.ok) r = k; });
        h += '<div class="pqq">' + it.q + '</div>';
        if (it.picBefore) h += '<div class="ppic body" data-hl="' + (it.hl || '') + '">' + diagram(it.pic) + '</div>';
        else if (it.picTop) h += '<div class="ppic">' + diagram(it.picTop) + '</div>';
        h += '<ol class="pch" type="A">' + order.map(function (c) { return '<li>' + esc(c.t) + '</li>'; }).join('') + '</ol>';
        key.push({ a: 'ABCD'[r] + '. ' + esc(order[r].t), w: order[r].why });
      } else if (it.type === 'bins') {
        h += '<div class="pqq">' + it.q.replace(/<span class="say[^]*$/, '') + '</div><div class="pbig">' + esc(it.part[0]) + '</div>';
        var bi = 0; AN.clues.forEach(function (c, k) { if (c.id === it.right) bi = k; });
        h += '<ol class="pch two" type="A">' + AN.clues.map(function (c) { return '<li>' + esc(c.name) + '</li>'; }).join('') + '</ol>';
        key.push({ a: 'ABCDEFG'[bi] + '. ' + esc(AN.clues[bi].name), w: it.whyRight });
      } else {
        var isBody = isBodyPic(it.pic), isPhoto = isBody && it.pic.indexOf('body') !== 0 && it.pic.indexOf('cu-') !== 0;
        h += '<div class="pqq">' + (isBody ? 'Write the name of the ' + (isPhoto ? 'part' : 'muscle') + ' in yellow.' : 'Write the name of the bright part (everything else is faded).') + '</div><div class="ppic' + (isPhoto ? ' photo' : isBody ? ' body' : ' asking') + '" data-hl="' + (it.hl || '') + '" data-cls="' + (isBody ? 'hl' : 'ask') + '">' + diagram(it.pic, { labels: false }) + '</div><div class="pline">Answer: </div>';
        key.push({ a: esc(plainName(it.name)), w: it.whyRight });
      }
      return h + '</div></div>';
    });
    var h = '<div class="card noprint"><h2>🖨️ Paper practice test</h2><p class="lead">20 new questions from every open unit, ready to print. The answer key prints on its own page at the end, so you can check your work after.</p>' +
      '<label class="small"><input type="checkbox" id="pk" checked> Include the answer key</label><div class="actions"><button class="btn primary" id="pp">🖨️ Print</button><button class="btn" id="pn">🔄 New questions</button></div><p class="small">Tip: pictures use color (the asked part is yellow), so a color printer works best. Questions where you tap a picture stay online only.</p></div>' +
      '<div class="paper"><div class="phead"><b>Human Anatomy &amp; Physiology: Practice Test</b><span>Name ______________________ &nbsp; Date __________</span></div>' + qs.join('') + '</div>' +
      '<div class="paper pkey" id="pkey"><div class="phead"><b>Answer key</b><span>Human Anatomy &amp; Physiology: Practice Test</span></div><ol class="klist">' + key.map(function (k) { return '<li><b>' + k.a + '</b><div class="kw">' + (k.w || '') + '</div></li>'; }).join('') + '</ol></div>';
    page(['#', 'Home'], h);
    app.querySelectorAll('.ppic[data-hl]').forEach(function (d) {
      var p = d.getAttribute('data-hl'); if (!p) return; hlParts(d, p, d.getAttribute('data-cls') || 'hl');
      var svg = d.querySelector('svg.body:not(.cu)'), hs = d.querySelectorAll('.hl'); if (!svg || !hs.length) return;
      try {
        var x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
        hs.forEach(function (g) { var b = g.getBBox(); x1 = Math.min(x1, b.x); y1 = Math.min(y1, b.y); x2 = Math.max(x2, b.x + b.width); y2 = Math.max(y2, b.y + b.height); });
        var cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, w = Math.max(150, (x2 - x1) + 90), hh = w * 1.15;
        if (hh < (y2 - y1) + 90) { hh = (y2 - y1) + 90; w = hh / 1.15; }
        var vx = Math.max(0, Math.min(300 - w, cx - w / 2)), vy = Math.max(0, Math.min(630 - hh, cy - hh / 2));
        svg.setAttribute('viewBox', vx.toFixed(0) + ' ' + vy.toFixed(0) + ' ' + w.toFixed(0) + ' ' + hh.toFixed(0)); d.classList.add('zoomed');
      } catch (e) {}
    });
    document.getElementById('pp').onclick = function () { window.print(); };
    document.getElementById('pn').onclick = function () { printTest(); window.scrollTo(0, 0); };
    document.getElementById('pk').onchange = function () { document.getElementById('pkey').classList.toggle('nokey', !this.checked); };
  }

  /* ---------- daily warm-up: 10 questions, about 5 minutes ---------- */
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dayBefore(ds) { var p = ds.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] - 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function warmStreak() { var w = store.warm; if (!w) return 0; return (w.last === today() || w.last === dayBefore(today())) ? w.streak : 0; }
  function warmDone() { return !!(store.warm && store.warm.last === today()); }
  function weakSections() {
    return openSecs().map(function (sc) {
      var bs = sc.acts.map(function (a) { return best(sc.id + ':' + a.id); });
      var avg = bs.reduce(function (t, b) { return t + (b === undefined ? 50 : b); }, 0) / bs.length;
      return { id: sc.id, name: sc.name, avg: avg };
    }).sort(function (a, b) { return a.avg - b.avg; });
  }
  function warmList() {
    var list = [], seen = {};
    function add(id) { if (id && !seen[id] && list.length < 10) { var ok = false; try { ok = !!makeItem(id); } catch (e) {} if (ok) { seen[id] = 1; list.push(id); } } }
    // 1) up to 4 saved misses, oldest first
    Object.keys(store.bank).filter(itemOpen).sort(function (a, b) { return store.bank[a] - store.bank[b]; }).slice(0, 8).forEach(function (id) { if (list.length < 4) add(id); });
    // 2) the two weakest sections, 2-3 each
    var groups = allIds(), weak = weakSections().slice(0, 2);
    weak.forEach(function (w, wi) { var g = shuffle(groups.filter(function (x) { return x.s === w.id; })), n = 0, k = 0, want = wi === 0 ? 3 : 2; while (n < want && k < 100) { var before = list.length; add(g[k % g.length].list.pop()); if (list.length > before) n++; k++; } });
    // 3) fill with a mix of the whole unit
    testList().forEach(add);
    return { list: shuffle(list), weak: weak.map(function (w) { return w.name; }), misses: Math.min(4, Object.keys(store.bank).filter(itemOpen).length) };
  }
  function warmup() {
    stopTalk();
    var w = warmList();
    var st = warmStreak();
    page(['#', 'Home'], '<div class="card"><h2>☀️ Daily warm-up</h2><p class="lead">10 quick questions, about 5 minutes. A little every day sticks better than a lot the night before.</p><ul>' +
      (w.misses ? '<li><b>' + w.misses + '</b> question' + (w.misses === 1 ? '' : 's') + ' you missed before</li>' : '') +
      '<li>Extra practice in <b>' + esc(w.weak.join(' and ')) + '</b> (your lowest or least-practiced areas)</li><li>The rest mixed from every open unit</li></ul>' +
      (warmDone() ? '<p class="small">✅ You already did today\'s warm-up. Another round is fine too.</p>' : '') +
      (st ? '<p class="small">🔥 ' + st + '-day streak' + (warmDone() ? '' : '. Keep it going!') + '</p>' : '') +
      '<div class="actions"><button class="btn primary" id="go">Start</button></div></div>');
    document.getElementById('go').onclick = function () { startRun(w.list, null, 'Daily warm-up', ['#', 'Home']); R.warm = true; R.again = warmup; };
  }
  function warmFinish() {
    var t = today(), w = store.warm;
    if (!w || w.last !== t) { var streak = (w && w.last === dayBefore(t)) ? w.streak + 1 : 1; store.warm = { last: t, streak: streak, days: ((w && w.days) || 0) + 1 }; save(); return true; }
    return false;
  }
  function testList(uid, n) {
    n = n || 20;
    var U = UNIT[uid], groups = allIds().filter(function (g) { return !U || SEC[g.s].unit === U.id; }), list = [], seen = {};
    // Unit 4: lean on naming muscles, then the rest. Other units (and the whole course): spread evenly over the sections
    var want = { name: 6, major: 5, layers: 2, sarc: 3, slide: 2, energy: 2 };
    if (uid !== 'u4') { want = {}; var ss = {}; groups.forEach(function (g) { ss[g.s] = 1; }); var sk = shuffle(Object.keys(ss)); sk.forEach(function (k, i) { want[k] = Math.floor(n / sk.length) + (i < n % sk.length ? 1 : 0); }); }
    Object.keys(want).forEach(function (sid) {
      var g = shuffle(groups.filter(function (x) { return x.s === sid; }));
      if (!g.length) return;      /* closed unit (2026-12-11) */
      var n = 0, k = 0;
      while (n < want[sid] && k < 200) { var grp = g[k % g.length]; var id = grp.list.pop(); k++; if (id && !seen[id]) { seen[id] = 1; list.push(id); n++; } }
    });
    for (var f = 0; list.length < n && groups.length && f < 400; f++) { var fid = groups[f % groups.length].list.pop(); if (fid && !seen[fid]) { seen[fid] = 1; list.push(fid); } }      /* units closed: fill to 20 from the open ones */
    return shuffle(list);
  }
  function review() {
    var list = Object.keys(store.bank).filter(itemOpen).filter(function (id) { try { return !!makeItem(id); } catch (e) { return false; } });      /* closed units: kept, just skipped */
    if (!list.length) { page(['#', 'Home'], '<div class="card"><h2>Nothing to review 🎉</h2><p class="lead">Questions you miss are saved here. Right now the list is empty.</p></div>'); return; }
    startRun(shuffle(list).slice(0, 10), null, 'Review my mistakes', ['#', 'Home']);
    R.again = review;
  }

  /* ---------- match it ---------- */
  function matchAct(sec, act) {
    stopTalk();
    var all = vocIds(act.match).map(function (x) { return +x.split(':')[1]; });
    var pick = shuffle(all).slice(0, 6);
    var defs = shuffle(pick.slice());
    var key = sec.id + ':' + act.id, st = { sel: null, done: {}, miss: {}, n: 0 };
    var h = '<div class="card"><div class="qtop"><span>Match it</span><span id="mc">0 of ' + pick.length + '</span></div>' +
      '<div class="qq">Tap a word, then tap its meaning. ' + sayBtn('Tap a word, then tap its meaning.') + '</div>' +
      '<div class="matchgrid"><div id="ml">' + pick.map(function (i) { return '<button class="choice mterm" data-i="' + i + '">' + esc(AN.vocab[i][0]) + '</button>'; }).join('') + '</div>' +
      '<div id="mr">' + defs.map(function (i) { return '<button class="choice mdef" data-i="' + i + '">' + esc(AN.vocab[i][1]) + '</button>'; }).join('') + '</div></div>' +
      '<div id="fb"></div><div class="actions" id="nx"></div></div>';
    page(['#s/' + sec.id, sec.name], h);
    app.querySelectorAll('.mterm').forEach(function (b) { b.onclick = function () { app.querySelectorAll('.mterm').forEach(function (x) { x.classList.remove('picked'); }); b.classList.add('picked'); st.sel = +b.getAttribute('data-i'); }; });
    app.querySelectorAll('.mdef').forEach(function (b) {
      b.onclick = function () {
        if (st.sel === null) { document.getElementById('fb').innerHTML = '<div class="msg bad">Tap a word on the left first.</div>'; return; }
        var d = +b.getAttribute('data-i'), t = st.sel, tb = app.querySelector('.mterm[data-i="' + t + '"]');
        if (d === t) {
          tb.classList.remove('picked'); tb.classList.add('right'); b.classList.add('right'); tb.disabled = b.disabled = true; st.n++; st.sel = null;
          if (!st.miss[t]) bankDel('voc:' + t);
          document.getElementById('mc').textContent = st.n + ' of ' + pick.length;
          document.getElementById('fb').innerHTML = '<div class="msg good">✅ <b>' + esc(AN.vocab[t][0]) + '</b>: ' + esc(AN.vocab[t][1]) + '.</div>';
          if (st.n === pick.length) {
            var right = pick.filter(function (i) { return !st.miss[i]; }).length, pct = Math.round(right / pick.length * 100);
            if (best(key) === undefined || pct > best(key)) store.best[key] = pct; save();
            document.getElementById('fb').innerHTML = '<div class="score"><div class="big">' + pct + '%</div><div>' + right + ' of ' + pick.length + ' matched on the first try</div></div>';
            document.getElementById('nx').innerHTML = '<button class="btn primary" id="again">New set</button><a class="btn ghost" href="#s/' + sec.id + '">Back</a>';
            document.getElementById('again').onclick = function () { matchAct(sec, act); };
            if (pct >= 90) confetti();
          }
        } else {
          st.miss[t] = 1; bankAdd('voc:' + t);
          b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); setTimeout(function () { b.classList.remove('wrong'); }, 700);
          var msg = '❌ That meaning goes with <b>' + esc(AN.vocab[d][0]) + '</b>, not ' + esc(AN.vocab[t][0]) + '. Try another.';
          document.getElementById('fb').innerHTML = '<div class="msg bad">' + msg + ' ' + sayBtn(msg) + '</div>';
        }
      };
    });
  }

  /* ---------- flashcards ---------- */
  var DECKS = {
    parts: ['Word parts', function () { return AN.parts.map(function (p) { return [p[0], p[2] + ' (' + CLUE[p[1]].name.toLowerCase() + ' clue). Example: ' + p[3]]; }); }],
    muscles: ['Muscles', function () { return AN.muscles.map(function (m) { return [m.name, m.where + '. ' + cap(m.does) + '.' + (AN.tricks[m.id] ? ' 💡 ' + AN.tricks[m.id] : '')]; }); }],
    oi: ['Origin and insertion', function () { return OIM.map(function (m) { return [m.name, 'Origin: ' + m.o + '. Insertion: ' + m.i + '.']; }); }],
    layers: ['Muscle structure words', function () { return vocDeck('layers'); }],
    sarc: ['Sarcomere words', function () { return vocDeck('sarc'); }],
    slide: ['Sliding filament words', function () { return vocDeck('slide'); }],
    major: ['Movements and teams', function () { return vocDeck('major'); }],
    energy: ['Energy and responses words', function () { return vocDeck('energy'); }]
  };
  var DECKSEC = { parts: 'name', muscles: 'major', oi: 'major', major: 'major', layers: 'layers', sarc: 'sarc', slide: 'slide', energy: 'energy' };
  NEWSECS.forEach(function (sc) { if (AN.vocab.filter(function (v) { return v[2] === sc.id; }).length >= 4) { DECKS[sc.id] = [sc.name + ' (Unit ' + unitOf(sc).num + ')', function () { return vocDeck(sc.id); }]; DECKSEC[sc.id] = sc.id; } });
  function vocDeck(sec) { return AN.vocab.filter(function (v) { return v[2] === sec; }).map(function (v) { return [v[0], cap(v[1]) + '.']; }); }
  function cards(deck) {
    stopTalk();
    if (!DECKS[deck]) {
      page(['#', 'Home'], '<div class="card"><h2>🃏 Flashcards</h2><p class="lead">Pick a deck. Tap the card to flip it.</p>' + Object.keys(DECKS).filter(function (k) { return secOpen(SEC[DECKSEC[k]]); }).map(function (k) {
        return '<a class="act" href="#cards/' + k + '"><span class="ai">🃏</span><span><div class="an">' + esc(DECKS[k][0]) + '</div><div class="ap">' + DECKS[k][1]().length + ' cards</div></span></a>';
      }).join('') + (openSecs().length ? '' : '<p>Your teacher hasn\'t opened any units for this yet.</p>') + '</div>');
      return;
    }
    var all = DECKS[deck][1]().filter(function (c) { return !qo(c[0]); }), queue = shuffle(all.map(function (c, i) { return i; })), known = 0, flip = false, backFirst = false;
    if (!all.length) { page(['#cards', 'Flashcards'], '<div class="card"><h2>Nothing here yet</h2><p class="lead">Your teacher has hidden every card in this deck.</p><a class="btn ghost" href="#cards">Other decks</a></div>'); return; }
    function draw() {
      if (!queue.length) {
        page(['#cards', 'Flashcards'], '<div class="card score"><div class="big">🎉</div><h2>You know all ' + all.length + ' cards!</h2><div class="actions" style="justify-content:center"><button class="btn primary" id="again">Go again</button><a class="btn ghost" href="#cards">Other decks</a></div></div>');
        document.getElementById('again').onclick = function () { cards(deck); }; confetti(); return;
      }
      var c = all[queue[0]], front = backFirst ? c[1] : c[0], back = backFirst ? c[0] : c[1];
      var h = '<div class="card"><div class="qtop"><span>' + esc(DECKS[deck][0]) + '</span><span>' + known + ' known · ' + queue.length + ' left</span></div><div class="bar"><i style="width:' + Math.round(known / all.length * 100) + '%"></i></div>' +
        '<div class="modebar"><button class="mode' + (backFirst ? '' : ' on') + '" id="mf">Show the word first</button><button class="mode' + (backFirst ? ' on' : '') + '" id="mb">Show the meaning first</button></div>' +
        '<button class="flash' + (flip ? ' flipped' : '') + '" id="fc"><span class="ftxt">' + esc(flip ? back : front) + '</span><span class="small">' + (flip ? '' : 'Tap to flip') + '</span></button>' +
        '<div class="actions" style="justify-content:center">' + sayBtn(flip ? front + '. ' + back : front) + qb(c[0], DECKS[deck][0] + ' flashcard') +
        (flip ? '<button class="btn" id="still">🔁 Still learning</button><button class="btn primary" id="got">✅ Got it</button>' : '') + '</div></div>';
      page(['#cards', 'Flashcards'], h);
      document.getElementById('fc').onclick = function () { flip = !flip; draw(); };
      document.getElementById('mf').onclick = function () { backFirst = false; flip = false; draw(); };
      document.getElementById('mb').onclick = function () { backFirst = true; flip = false; draw(); };
      var g = document.getElementById('got'); if (g) g.onclick = function () { queue.shift(); known++; flip = false; draw(); };
      var sl = document.getElementById('still'); if (sl) sl.onclick = function () { var x = queue.shift(); queue.splice(Math.min(3, queue.length), 0, x); flip = false; draw(); };
    }
    draw();
  }

  /* ---------- body regions ---------- */
  function regionsPage() {
    stopTalk();
    page(['#s/major', 'Major muscles'], '<div class="card"><h2>🗺️ Muscles by body region</h2><p class="lead">Learn one group at a time, in the same order as the class slides. Each group has a study card and its own practice.</p>' +
      AN.regions.map(function (r) {
        return '<a class="act" href="#reg/' + r[0] + '"><span class="ai">' + r[2] + '</span><span><div class="an">' + esc(r[1]) + '</div><div class="ap">' + r[3].map(function (id) { return MUS[id].name; }).join(', ') + '</div></span>' + bestTag('reg:' + r[0]) + '</a>';
      }).join('') + '</div>');
  }
  function regionPage(rid) {
    stopTalk();
    var r = AN.regions.filter(function (x) { return x[0] === rid; })[0]; if (!r) return regionsPage();
    var ms = r[3].map(function (id) { return MUS[id]; });
    var vs = ['f', 'b', 'd'].filter(function (v) { return ms.some(function (m) { return onPic(m) && m.view.indexOf(v) >= 0; }); });
    var cus = AN.art.cuKeys.filter(function (k) { return ms.filter(function (m) { return AN.art.cuHas(k, m.id); }).length >= 2; });
    var h = '<div class="card"><h2>' + r[2] + ' ' + esc(r[1]) + '</h2><div class="regrow"><div class="regpics">' + vs.map(function (v) { return '<div><div class="small" style="text-align:center">' + VIEWNAME[v] + '</div><div class="diawrap bodyw" data-v="' + v + '">' + diagram('body-' + v, { labels: false }) + '</div></div>'; }).join('') + cus.map(function (k) { return '<div><div class="small" style="text-align:center">' + AN.art.cuName(k) + '</div><div class="diawrap bodyw cuw">' + diagram('cu-' + k) + '</div></div>'; }).join('') + '</div><div>' +
      ms.map(function (m) {
        var t = cap(m.name) + '. ' + m.where + '. It ' + m.does + '.' + (m.o ? ' Origin: ' + m.o + '. Insertion: ' + m.i + '.' : '');
        return '<div class="mcard" data-p="' + m.id + '"><div class="mname">' + esc(m.name) + (m.deep ? ' <span class="lt">deep</span>' : '') + (m.slides ? ' <span class="lt">on the slides</span>' : '') + (m.o ? ' <span class="lt">★</span>' : '') + ' ' + sayBtn(t) + '</div><div class="small">' + esc(m.where) + '</div><div>It ' + esc(m.does) + '.</div>' + (AN.tricks[m.id] ? '<div class="small">💡 ' + esc(AN.tricks[m.id]) + '</div>' : '') +
          (m.o ? '<div class="small">📌 Origin: ' + esc(m.o) + ' · Insertion: ' + esc(m.i) + '</div>' : '') + (m.anti ? '<div class="small">Antagonist: ' + esc(m.anti) + '</div>' : '') + '</div>';
      }).join('') + '</div></div><div class="actions"><button class="btn primary" id="go">🎯 Practice this group</button><a class="btn ghost" href="#regions">All regions</a></div></div>';
    page(['#regions', 'Body regions'], h);
    app.querySelectorAll('.regpics .diawrap').forEach(function (d) { ms.forEach(function (m) { if (onPic(m)) hlParts(d, m.id, 'hl'); }); });
    app.querySelectorAll('.mcard').forEach(function (c) {
      c.onmouseenter = c.onclick = function () { var id = c.getAttribute('data-p'); app.querySelectorAll('.regpics .hot').forEach(function (g) { g.classList.toggle('pick', g.getAttribute('data-p') === id); }); };
    });
    document.getElementById('go').onclick = function () {
      var list = [];
      ms.forEach(function (m) { if (onPic(m)) list.push('find:' + m.id); list.push('does:' + m.id); if (m.o) list.push('oi:' + m.id + ':o', 'oi:' + m.id + ':i'); });
      startRun(shuffle(list.filter(qOK)).slice(0, 12), 'reg:' + rid, r[1], ['#reg/' + rid, r[1]]);
      R.again = function () { regionPage(rid); document.getElementById('go').click(); };
    };
  }

  /* ---------- movements gallery ---------- */
  function movesPage() {
    stopTalk();
    page(['#s/major', 'Major muscles'], '<div class="card"><h2>🏃 Movement words</h2><p class="lead">Each picture loops. The yellow part is what moves; the dashed line is where it started. Opposites sit side by side.</p><div class="movegrid">' +
      AN.moves.map(function (m, i) { return '<div class="movecell">' + AN.art.move(m[0]) + '<div class="mname">' + esc(cap(m[0])) + ' ' + sayBtn(m[0] + ': ' + m[1]) + '</div><div class="small">' + esc(m[1]) + '</div></div>'; }).join('') +
      '</div><div class="actions"><a class="btn primary" href="#a/major/moves">🎯 Quiz me on movements</a></div></div>');
  }

  /* ---------- 2026-12-12 hands-on labs for the new units (labs.js) ---------- */
  function labPage(id) {
    stopTalk();
    var lb = AN.labs && AN.labs[id], sc = lb && SEC[lb.sec];
    if (!lb || !sc || !secOpen(sc) || kOff('#lab/' + id)) return home();
    page(['#s/' + sc.id, sc.name], '<div class="card lab"><h2>' + lb.emoji + ' ' + esc(lb.name) + '</h2><p class="lead">' + lb.lead + '</p><div id="labhost"></div>' +
      '<div class="actions"><a class="btn primary" href="#a/' + sc.id + '/quiz">🎯 Quiz: ' + esc(sc.name) + '</a><a class="btn" href="#s/' + sc.id + '">Return to topic</a></div></div>');
    lb.run(document.getElementById('labhost'), { say: sayBtn, esc: esc });
  }

  /* ---------- myogram lab ---------- */
  var MYO = {
    below: ['Below threshold', 'The stimulus is too weak (below the <b>threshold stimulus</b>), so the fiber does not contract at all. Remember "all or nothing."'],
    single: ['Single twitch', 'One stimulus at threshold gives one <b>twitch</b>. First the <b>latent period</b> (a short delay while calcium is released), then <b>contraction</b>, then <b>relaxation</b>.'],
    summation: ['Summation', 'A second stimulus arrives before the muscle has relaxed, so the two twitches add up (<b>summation</b>) and the second peak is higher.'],
    incomplete: ['Incomplete (unfused) tetanus', 'Stimuli keep coming quickly. Force builds up, but the muscle relaxes <b>a little</b> between stimuli, so the line is wavy.'],
    complete: ['Complete (fused) tetanus', 'Stimuli come so fast there is <b>no relaxation</b> at all: a smooth, strong, steady contraction. This is how your muscles normally hold a pull.']
  };
  function myoLab() {
    stopTalk();
    var mode = 'single', units = 4, labels = true;
    var h = '<div class="card"><h2>📈 Myogram lab</h2><p class="lead">A <b>myogram</b> is a graph of a muscle\'s force over time. Pick how the nerve stimulates the muscle and watch the graph change.</p>' +
      '<div class="tabs wrap">' + Object.keys(MYO).map(function (k) { return '<button class="mode' + (k === mode ? ' on' : '') + '" data-m="' + k + '">' + MYO[k][0] + '</button>'; }).join('') + '</div>' +
      '<div class="diawrap" id="myd"></div>' +
      '<label class="small" for="mu">Motor units turned on (<b>recruitment</b>): <b id="mun">4</b> of 4</label><input type="range" class="slider" id="mu" min="1" max="4" value="4">' +
      '<div class="infobox" id="info"></div><div class="actions"><a class="btn primary" href="#a/energy/quiz">🎯 Energy and responses quiz</a></div></div>';
    page(['#s/energy', 'Energy and muscle responses'], h);
    function draw() {
      document.getElementById('myd').innerHTML = AN.art.myo(mode, units, labels);
      var t = '<b>' + MYO[mode][0] + '.</b> ' + MYO[mode][1] + (units < 4 ? ' <br>With fewer motor units turned on, the same pattern makes <b>less force</b>. Turning on more motor units is <b>recruitment</b>.' : '');
      document.getElementById('info').innerHTML = t + ' ' + sayBtn(t);
    }
    app.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { mode = b.getAttribute('data-m'); app.querySelectorAll('[data-m]').forEach(function (x) { x.classList.toggle('on', x === b); }); draw(); }; });
    document.getElementById('mu').oninput = function () { units = +this.value; document.getElementById('mun').textContent = units; draw(); };
    draw();
  }

  /* ---------- progress ---------- */
  function progressPage() {
    stopTalk();
    var rows = '', weak = [];
    openUnits().forEach(function (u) { var us = unitStats(u); rows += '<tr class="unithead"><td><a href="#u/' + u.id + '">' + u.emoji + ' ' + esc(uName(u)) + '</a><div class="small">' + us.tried + ' of ' + us.total + ' tried</div></td><td class="pcell">' + (us.avg === null ? '<span class="small">not started</span>' : pbar(us.avg) + '<b>' + us.avg + '%</b>') + '</td></tr>';
    u.secs.filter(secOpen).forEach(function (s) {
      rows += '<tr class="sechead"><td colspan="2" style="color:' + s.color + '">' + s.emoji + ' ' + esc(s.name) + '</td></tr>';
      s.acts.forEach(function (a) {
        var b = best(s.id + ':' + a.id);
        if (a.gen && secOpen(s) && (b === undefined || b < 80)) weak.push({ s: s, a: a, b: b === undefined ? -1 : b });
        rows += '<tr><td><a href="#a/' + s.id + '/' + a.id + '">' + a.icon + ' ' + esc(a.name) + '</a></td><td class="pcell">' + (b === undefined ? '<span class="small">not tried</span>' : '<div class="pbar"><i style="width:' + b + '%;background:' + (b >= 80 ? 'var(--good)' : b >= 60 ? 'var(--yellow)' : 'var(--bad)') + '"></i></div><b>' + b + '%</b>') + '</td></tr>';
      });
    });
    if (u.id === 'u4' && secOpen(SEC.major)) { rows += '<tr class="sechead"><td colspan="2" style="color:#f5c537">🗺️ Body regions</td></tr>';
    AN.regions.forEach(function (r) {
      var b = best('reg:' + r[0]);
      rows += '<tr><td><a href="#reg/' + r[0] + '">' + r[2] + ' ' + esc(r[1]) + '</a></td><td class="pcell">' + (b === undefined ? '<span class="small">not tried</span>' : '<div class="pbar"><i style="width:' + b + '%;background:' + (b >= 80 ? 'var(--good)' : b >= 60 ? 'var(--yellow)' : 'var(--bad)') + '"></i></div><b>' + b + '%</b>') + '</td></tr>';
    }); }
    });
    var nBank = Object.keys(store.bank).length;
    var h = '<div class="card"><h2>📊 My progress</h2><p class="lead">Your best first-try score on each activity, unit by unit. Green is 80% or more. Saved on this device only.</p>' +
      '<div class="quick"><button class="qk" id="weak">💪 Practice my weak spots</button>' + (nBank ? '<a class="qk" href="#review">🔁 Review ' + nBank + (nBank === 1 ? ' mistake' : ' mistakes') + '</a>' : '') + '<a class="qk" href="#final">🎓 Practice final' + (best('final') !== undefined ? ' (best ' + best('final') + '%)' : '') + '</a><button class="qk" id="share">📋 Send my progress</button></div><div id="sharebox"></div>' +
      nextCard() + '<table class="prog">' + rows + '</table></div>';
    page(['#', 'Home'], h);
    document.getElementById('weak').onclick = function () {
      var list = shuffle(Object.keys(store.bank).filter(itemOpen).filter(function (id) { try { return !!makeItem(id); } catch (e) { return false; } })).slice(0, 6);
      weak.sort(function (x, y) { return x.b - y.b; });
      var src = weak.length ? weak : openSecs().reduce(function (o, s) { return o.concat(s.acts.filter(function (a) { return a.gen; }).map(function (a) { return { s: s, a: a }; })); }, []);
      var k = 0; while (src.length && list.length < 12 && k < 60) { var w = src[k % src.length]; var g = shuffle(w.a.gen()); for (var j = 0; j < g.length; j++) if (list.indexOf(g[j]) < 0) { list.push(g[j]); break; } k++; }
      startRun(list, null, 'My weak spots', ['#progress', 'My progress']);
      R.again = progressPage;
    };
    document.getElementById('share').onclick = function () {
      var txt = progressText();
      var box = document.getElementById('sharebox');
      box.innerHTML = '<div class="sharebox"><p class="small" id="shmsg">Copy this and paste it into a Canvas message or an email to your teacher. It has no name in it.</p><textarea id="shtxt" readonly rows="12"></textarea><div class="actions"><button class="btn primary" id="shcopy">Copy</button></div></div>';
      var ta = document.getElementById('shtxt'); ta.value = txt;
      function handCopy() { ta.select(); document.getElementById('shmsg').textContent = 'Select all the text in the box below and copy it (Ctrl+C), then paste it into a Canvas message or an email to your teacher.'; }
      function copied() { document.getElementById('shmsg').innerHTML = '✅ Copied! Now paste it into a Canvas message or an email to your teacher.'; }
      document.getElementById('shcopy').onclick = function () {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(copied, function () { ta.select(); try { if (document.execCommand('copy')) copied(); else handCopy(); } catch (e) { handCopy(); } });
        else { ta.select(); try { if (document.execCommand('copy')) copied(); else handCopy(); } catch (e) { handCopy(); } }
      };
      document.getElementById('shcopy').click();
      box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
  }
  function progressText() {
    var d = new Date(), L = [];
    L.push('Human Anatomy & Physiology progress (asl.cool/anatomy), ' + d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }));
    L.push('');
    L.push('Practice final best: ' + (best('final') === undefined ? 'not tried' : best('final') + '%'));
    L.push('Lab practical best: ' + (best('practical') === undefined ? 'not tried' : best('practical') + '%'));
    L.push('Practice test (all units) best: ' + (best('test') === undefined ? 'not tried' : best('test') + '%'));
    L.push('Test conditions best: ' + (best('exam') === undefined ? 'not tried' : best('exam') + '%'));
    var st = warmStreak(); L.push('Daily warm-up: ' + (store.warm ? (st ? st + '-day streak, ' : 'no streak right now, ') + store.warm.days + ' day' + (store.warm.days === 1 ? '' : 's') + ' in all' : 'not tried'));
    L.push('Questions answered: ' + (store.answered || 0));
    var wk = Object.keys(store.wrote || {}); L.push('Short answers: ' + (wk.length ? wk.length + ' of ' + AN.write.length + ' tried, average ' + Math.round(wk.reduce(function (t, k) { return t + store.wrote[k]; }, 0) / wk.length) + '% of key points' : 'not tried'));
    L.push('Saved mistakes to review: ' + Object.keys(store.bank).length);
    if (store.plan && store.plan.date && planDays() !== null && planDays() >= 0) L.push('Next test: ' + store.plan.date + ' (' + planDays() + ' days away)');
    L.push('');
    L.push('By unit (average of the activities tried):');
    openUnits().forEach(function (u) { var us = unitStats(u), t = best('test:' + u.id); L.push('  ' + uName(u) + ': ' + (us.avg === null ? 'not started' : us.avg + '%, ' + us.tried + ' of ' + us.total + ' activities tried') + (t !== undefined ? '; unit practice test best ' + t + '%' : '')); });
    var strong = [], work = [], none = 0;
    SECTIONS.filter(secOpen).forEach(function (sc) { sc.acts.forEach(function (a) { var b = best(sc.id + ':' + a.id); var nm = 'Unit ' + unitOf(sc).num + ' > ' + sc.name + ' > ' + a.name; if (b === undefined) none++; else if (b >= 80) strong.push(nm + ' ' + b + '%'); else work.push({ t: nm + ' ' + b + '%', b: b }); }); });
    if (secOpen(SEC.major)) AN.regions.forEach(function (r) { var b = best('reg:' + r[0]); var nm = 'Unit 4 > Body region > ' + r[1]; if (b === undefined) none++; else if (b >= 80) strong.push(nm + ' ' + b + '%'); else work.push({ t: nm + ' ' + b + '%', b: b }); });
    work.sort(function (x, y) { return x.b - y.b; });
    L.push('');
    L.push('Needs work (under 80%):' + (work.length ? '' : ' none'));
    work.forEach(function (w) { L.push('  - ' + w.t); });
    L.push('Strong (80% or more): ' + (strong.length ? strong.length + (strong.length === 1 ? ' activity' : ' activities') : 'none yet'));
    L.push('Not tried yet: ' + none + (none === 1 ? ' activity' : ' activities'));
    return L.join('\n');
  }

  var bankCleaned = false;
  function cleanBank() {
    if (bankCleaned) return; bankCleaned = true; var ch = false;
    Object.keys(store.bank).forEach(function (id) { var ok = false; try { ok = !!makeItem(id); } catch (e) {} if (!ok) { delete store.bank[id]; ch = true; } });
    if (ch) save();
  }
  /* ---------- 2026-12-11 shared study tools (kit/arcade.js, kit/present.js): this site's multiple-choice questions and flashcard decks in the kit's common format ---------- */
  function kOff(h) { var F = window.ASLF; return !!(F && F.hit && !(F.teacher && !F.preview) && F.hit(h)); }
  function kItems(sc) {      // every multiple-choice question in the section's activities (hidden ones stay out); skip ones that need a highlighted part on a picture
    var out = [], seen = {};
    sc.acts.forEach(function (a) { if (a.gen) a.gen().filter(qOK).forEach(function (id) { if (seen[id]) return; seen[id] = 1; var it; try { it = makeItem(id); } catch (e) { return; }
      if (!it || it.type !== 'mc' || !it.ch || it.ch.length < 2) return; var pid = it.picBefore ? it.pic : it.picTop;
      if (pid && it.hl) return; if (it.picTop && it.picTop.indexOf('move') === 0) return;
      var r = 0; it.ch.forEach(function (c, k) { if (c.ok) r = k; });
      out.push({ q: it.q + (it.sub ? '<div style="font-size:.8em;font-weight:500;opacity:.85;margin-top:4px">' + it.sub + '</div>' : ''), c: it.ch.map(function (c) { return c.t; }), a: r, whys: it.ch.map(function (c) { return c.why || ''; }), pic: pid ? diagram(pid) : '' }); }); });
    return out;
  }
  function arcadeTiles(post) { return window.KARC ? [{ href: '#arcade/drag' + post, icon: KARC.tile('pulse', 'drag').icon, name: KARC.tile('pulse', 'drag').name, sub: KARC.tile('pulse', 'drag').sub }, { href: '#arcade/cones' + post, icon: KARC.tile('pulse', 'cones').icon, name: KARC.tile('pulse', 'cones').name, sub: KARC.tile('pulse', 'cones').sub }] : []; }
  function kitTool(p) {
    stopTalk();
    var arcade = p[0] === 'arcade', id = arcade ? p[2] : p[1], sc = arcade && id ? SEC[id] : !arcade && DECKS[id] ? SEC[DECKSEC[id]] : null;
    if (id && (!sc || !secOpen(sc) || (!arcade && kOff('#cards/' + id)))) return page(['#', 'Home'], '<div class="card"><h2>Not open yet</h2><p class="lead">Your teacher hasn’t opened this yet.</p></div>');
    var back = sc ? ['#s/' + sc.id, sc.name] : ['#', 'Home'];
    page(null, '<div id="kit-tool"></div>'); var el = document.getElementById('kit-tool');
    if (arcade && window.KARC) return KARC.mount(el, { theme: 'pulse', game: p[1], title: sc ? 'Unit ' + unitOf(sc).num + ': ' + sc.name : 'Every open unit', back: back, readAloud: true, other: '#arcade/' + (p[1] === 'cones' ? 'drag' : 'cones') + (sc ? '/' + sc.id : ''),
      items: (sc ? [sc] : openSecs()).reduce(function (a, x) { return a.concat(kItems(x)); }, []) });
    if (!arcade && window.KPRES && sc) return KPRES.mount(el, { title: DECKS[id][0] + ' flashcards', back: back, readAloud: true, labels: ['Term', 'Meaning'], cards: DECKS[id][1]().filter(function (c) { return !qo(c[0]); }) });
    return home();
  }
  /* 👥 Class games + 🎮 solo games (2026-12-11): the shared pack ../kit/classpack.js (5 games on this site's multiple-choice items), loaded the first time.
     #classgames = the projector, #join = students join with a code, #solo = play alone. Teacher Portal ids: classgames, sologames.
     Items that need a picture show it on the projector (with the part lit up); student devices say "look at the board". */
  function gamesCard() { return '<div class="sem">Games</div><div class="card"><p class="small" style="margin-top:0">Play solo any time, at your own pace. Or play together in class: your teacher puts a game on the board, and you join with a code.</p><div class="actions" style="margin-top:0"><a class="btn primary" href="#join">🙋 Join a class game</a><a class="btn" href="#solo">🎮 Play solo</a><a class="btn ghost" href="#classgames">📽️ Run a class game (teachers)</a></div></div>'; }
  function classPack(mode) {
    function lit(html, p) { return p ? html.replace(new RegExp('class="hot([^"]*)" data-p="' + p + '"', 'g'), 'class="hot$1 hl" data-p="' + p + '"') : html; }
    var cfg = { site: 'anatomy', name: 'Human Anatomy & Physiology', url: 'asl.cool/anatomy',
      units: SECTIONS.filter(secOpen).map(function (s) { return { id: s.id, name: 'Unit ' + unitOf(s).num + ' · ' + s.name }; }),
      bank: function (ids) { var out = [], seen = {}; SECTIONS.forEach(function (s) { if (ids.indexOf(s.id) < 0) return; s.acts.forEach(function (a) { if (!a.gen) return; a.gen().forEach(function (id) {
        if (seen[id] || qo(qText(id))) return; seen[id] = 1; var it; try { it = makeItem(id); } catch (e) { return; }
        if (!it || it.type !== 'mc' || !it.ch || it.ch.length < 2) return;
        var right = 0; it.ch.forEach(function (c, k) { if (c.ok) right = k; });
        var fig = it.picBefore ? lit(diagram(it.pic), it.hl) : it.picTop ? diagram(it.picTop) : '';
        out.push({ id: id, q: it.q + (it.sub ? '<div style="font-size:.75em;font-weight:400">' + esc(it.sub) + '</div>' : ''), c: it.ch.map(function (c) { return esc(c.t); }), a: right, w: it.ch.map(function (c) { return c.why || ''; }), unit: s.id, fig: fig }); }); }); }); return out; } };
    if (window.CLASSPACK) return CLASSPACK.open(app, mode, cfg);
    app.innerHTML = '<div class="card">Loading the games…</div>';
    var sc = document.createElement('script'); sc.src = '../kit/classpack.js?v=2';
    sc.onload = function () { CLASSPACK.open(app, mode, cfg); }; sc.onerror = function () { app.innerHTML = '<div class="card">The games could not load. Check the internet and try again. <a href="#">Home</a></div>'; };
    document.body.appendChild(sc);
  }
  function route() {
    cleanBank();
    var h = location.hash.replace(/^#\/?/, '');
    var p = h.split('/');
    if (p[0] === 'g') return groupPage(p[1]);
    if (p[0] === 'go') return home(p.slice(1));
    if (p[0] === 'all') return courseHome();
    if (p[0] === 'u') return unitPage(p[1]);
    if (p[0] === 'final') return finalPage();
    if (p[0] === 'practical') return practicalPage(p[1]);
    if (p[0] === 'mix') return mixPage(p);
    if (p[0] === 'plan') return planPage();
    if (p[0] === 'packet') return packetPage(p[1]);
    if (p[0] === 'classgames' || p[0] === 'solo' || /^join/.test(p[0])) return classPack(p[0] === 'classgames' ? 'host' : p[0] === 'solo' ? 'solo' : 'join');
    if (p[0] === 's') return secPage(p[1], p[2] || '');
    if (p[0] === 'a') {
      var s = SEC[p[1]]; if (!s) return home();
      var a = s.acts.filter(function (x) { return x.id === p[2]; })[0]; if (!a) return secPage(s.id);
      return a.order ? orderAct(s, a) : a.match ? matchAct(s, a) : runAct(s, a);
    }
    if (p[0] === 'x') return explore(p[1]);
    if (p[0] === 'tissues') return tissuesPage();
    if (p[0] === 'sheet') return sheet();
    if (p[0] === 'guide') return guide(p[1]);
    if (p[0] === 'cards') return cards(p[1]);
    if (p[0] === 'arcade' || p[0] === 'present') return kitTool(p);
    if (p[0] === 'regions') return regionsPage();
    if (p[0] === 'reg') return regionPage(p[1]);
    if (p[0] === 'moves') return movesPage();
    if (p[0] === 'myo') return myoLab();
    if (p[0] === 'lab') return labPage(p[1]);
    if (p[0] === 'progress') return progressPage();
    if (p[0] === 'test') return test(p[1]);
    if (p[0] === 'exam') return exam(p[1]);
    if (p[0] === 'warm') return warmup();
    if (p[0] === 'print') return printTest();
    if (p[0] === 'write') return p[1] ? writeOne(p[1]) : writeList();
    if (p[0] === 'tricks') return tricksPage();
    if (p[0] === 'review') return review();
    home();
  }
  /* ---------- zoom for body pictures ---------- */
  var ZOOMS = { all: ['Whole body', '0 0 300 630'], head: ['Head & neck', '75 0 150 165'], arm: ['Arm', '5 95 160 215'], trunk: ['Trunk', '45 95 210 275'], leg: ['Legs', '40 262 220 345'] };
  var zoomNow = 'all';
  function applyZoom() {
    ['tapd', 'qpic', 'exd'].forEach(function (id) {
      var w = document.getElementById(id); if (!w || !w.classList.contains('bodyw')) return;
      var bar = w.previousElementSibling; if (bar && bar.classList.contains('fsbtn')) bar = bar.previousElementSibling;
      if (w.querySelector('svg.cu')) { if (bar && bar.classList.contains('zbar')) bar.remove(); w.classList.remove('zoomed'); return; }
      if (!bar || !bar.classList.contains('zbar')) {
        bar = document.createElement('div'); bar.className = 'zbar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Zoom the body picture');
        bar.innerHTML = '🔍 ' + Object.keys(ZOOMS).map(function (k) { return '<button type="button" data-z="' + k + '">' + ZOOMS[k][0] + '</button>'; }).join('');
        var fsb = w.previousElementSibling; w.parentNode.insertBefore(bar, fsb && fsb.classList.contains('fsbtn') ? fsb : w);
        bar.addEventListener('click', function (e) { var b = e.target.closest('[data-z]'); if (!b) return; zoomNow = b.getAttribute('data-z'); applyZoom(); });
      }
      bar.querySelectorAll('[data-z]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-z') === zoomNow); });
      var svg = w.querySelector('svg.body'); if (svg && svg.getAttribute('viewBox') !== ZOOMS[zoomNow][1]) svg.setAttribute('viewBox', ZOOMS[zoomNow][1]);
      w.classList.toggle('zoomed', zoomNow !== 'all');
    });
  }
  new MutationObserver(function () { applyZoom(); }).observe(app, { childList: true, subtree: true });

  /* ---------- full screen for tall pictures (2026-12-12) ----------
     The picture itself (same element, same tap spots) moves into a full-screen layer and comes back on Close. */
  var fsNow = null;
  function fsTall(svg) { var vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number); return vb.length === 4 && vb[2] > 0 && vb[3] / vb[2] >= 1.15; }
  function fsAdd() {
    app.querySelectorAll('.diawrap').forEach(function (w) {
      if (w.getAttribute('data-fs') || w.closest('.lifecard, .tiscard')) return;
      var svg = w.querySelector('svg.dia'); if (!svg || !fsTall(svg)) return;
      w.setAttribute('data-fs', '1');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'fsbtn';
      b.innerHTML = '<span aria-hidden="true">⛶</span> Full screen'; b.setAttribute('aria-label', 'Show this picture full screen');
      b.onclick = function () { fsOpen(w, b); };
      w.parentNode.insertBefore(b, w);
    });
  }
  function fsInfo() {
    if (!fsNow) return;
    var src = document.getElementById('info') || document.getElementById('fb');
    fsNow.info.textContent = src ? src.textContent.replace(/\uD83D\uDD0A/g, ' ').replace(/\s+/g, ' ').trim() : '';
  }
  function fsOpen(w, btn) {
    if (fsNow) fsClose();
    var ph = document.createComment('fs'), ov = document.createElement('div');
    ov.className = 'fsov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Picture, full screen');
    ov.innerHTML = '<div class="fsbar"><button type="button" class="fsclose">✕ Close full screen</button></div><div class="fsinfo" aria-live="polite"></div>';
    w.parentNode.insertBefore(ph, w);
    ov.insertBefore(w, ov.lastChild);
    document.body.appendChild(ov); document.body.classList.add('fsopen');
    fsNow = { w: w, ph: ph, ov: ov, btn: btn, info: ov.querySelector('.fsinfo') };
    ov.querySelector('.fsclose').onclick = fsClose;
    ov.addEventListener('click', function () { setTimeout(fsInfo, 60); });
    applyZoom(); fsInfo();
    ov.querySelector('.fsclose').focus();
  }
  function fsClose() {
    if (!fsNow) return;
    var f = fsNow; fsNow = null;
    f.ov.querySelectorAll('.zbar').forEach(function (z) { z.remove(); });
    if (f.ph.parentNode) { f.ph.parentNode.insertBefore(f.w, f.ph); f.ph.remove(); }
    f.ov.remove(); document.body.classList.remove('fsopen');
    applyZoom();
    if (document.body.contains(f.btn)) f.btn.focus();
  }
  document.addEventListener('keydown', function (e) { if (fsNow && e.key === 'Escape') { e.preventDefault(); fsClose(); } });
  window.addEventListener('hashchange', function () { if (fsNow) fsClose(); });
  new MutationObserver(fsAdd).observe(app, { childList: true, subtree: true });

  /* ---------- keyboard: A-D / 1-4 pick, Enter = next ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.key === 'Enter') {
      if (tag === 'button' || tag === 'a') return;
      var nb = document.getElementById('nextb'); if (nb) { e.preventDefault(); nb.click(); }
      return;
    }
    var k = e.key.toLowerCase(), idx = 'abcdefgh'.indexOf(k); if (idx < 0) idx = '12345678'.indexOf(k);
    if (idx < 0 || k === '') return;
    var bs = app.querySelectorAll('.choices .choice, .bins .choice'); if (!bs.length || document.getElementById('nextb')) return;
    var b = bs[idx]; if (b && !b.disabled) { e.preventDefault(); b.click(); }
  });

  /* ---------- reading options: text size + spaced-out text (saved on this device) ---------- */
  (function () {
    var RK = 'aslcool-anatomy-read', ZS = [0.9, 1, 1.15, 1.3, 1.5], rs = { z: 1, sp: false };
    try { var sv = JSON.parse(localStorage.getItem(RK)); if (sv) rs = { z: ZS.indexOf(sv.z) >= 0 ? sv.z : 1, sp: !!sv.sp }; } catch (e) {}
    var btn = document.getElementById('rdbtn'), pan = document.getElementById('rdpanel'); if (!btn || !pan) return;
    function apply() {
      document.documentElement.style.setProperty('--rz', rs.z);
      document.body.classList.toggle('spaced', rs.sp);
      document.getElementById('rdz').textContent = Math.round(rs.z * 100) + '%';
      document.getElementById('rdsp').checked = rs.sp;
      try { localStorage.setItem(RK, JSON.stringify(rs)); } catch (e) {}
    }
    btn.onclick = function () { var open = pan.hasAttribute('hidden'); if (open) pan.removeAttribute('hidden'); else pan.setAttribute('hidden', ''); btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.getElementById('rdnet').textContent = ('serviceWorker' in navigator) ? '📶 After your first visit, this site also works without internet on this device.' : ''; };
    pan.querySelectorAll('[data-z]').forEach(function (b) { b.onclick = function () { var i = ZS.indexOf(rs.z) + (+b.getAttribute('data-z')); rs.z = ZS[Math.max(0, Math.min(ZS.length - 1, i))]; apply(); }; });
    document.getElementById('rdsp').onchange = function () { rs.sp = this.checked; apply(); };
    apply();
  })();


  /* ---------- groups (kit/groups.js, 2026-12-15): the course home asks "What do you want to do?" with Learn / Practice / Simulators / Games / Quiz ---------- */
  var KG_SIM = /^#(x\/|lab\/|myo$|moves$|regions$|tissues$)/;
  function kgActs() {
    var L = [], seen = {};
    function add(g, u, href, t, d) { var k = g + '|' + u + '|' + href; if (seen[k]) return; seen[k] = 1; L.push({ g: g, u: u, href: href, t: t, d: d || '' }); }
    function txt(x) { return String(x || '').replace(/<[^>]*>/g, ''); }
    openUnits().forEach(function (un) {
      var n = parseFloat(un.num), secs = un.secs.filter(secOpen);
      add('learn', n, '#u/' + un.id, 'Unit ' + un.num + ' overview', un.name + ': every topic in one place');
      add('learn', n, '#guide/' + un.id, 'Study guide: Unit ' + un.num, 'The big ideas on one page');
      add('learn', n, '#packet/' + un.id, 'Printable packet: Unit ' + un.num, 'Blank diagrams, notes, and a key');
      secs.forEach(function (sc) {
        add('learn', n, '#s/' + sc.id + '/learn', sc.name + ': notes', 'Notes with pictures. Tap 🔊 to hear them.');
        (sc.links || []).forEach(function (l) {
          if (KG_SIM.test(l[0])) add('labs', n, l[0], txt(l[2]).replace(/^Explore: /, ''), txt(l[3]));
          else if (/^#cards\//.test(l[0])) add('practice', n, l[0], txt(l[2]), txt(l[3]));
          else add('learn', n, l[0], txt(l[2]), txt(l[3]));
        });
        Object.keys(DECKSEC).filter(function (k) { return DECKSEC[k] === sc.id && !kOff('#cards/' + k); }).forEach(function (k) { add('practice', n, '#cards/' + k, DECKS[k][0] + ' flashcards', 'Tap the card to flip it'); });
        sc.acts.forEach(function (a) { add(a.id === 'quiz' || a.id === 'life' ? 'tests' : 'practice', n, '#a/' + sc.id + '/' + a.id, a.name, a.p); });
        arcadeTiles('/' + sc.id).forEach(function (t) { add('games', n, t.href, t.name + ': ' + sc.name, t.sub); });
      });
      add('tests', n, '#test/' + un.id, 'Unit ' + un.num + ' practice test', 'Mixed questions from the whole unit.');
      add('tests', n, '#exam/' + un.id, 'Test conditions: Unit ' + un.num, 'One try per question, like the real test.');
      add('tests', n, '#practical/' + un.id, 'Lab practical: Unit ' + un.num, 'Label and name the parts on pictures.');
      if (MIX.some(function (m) { return m.unit === un.id && secOpen(SEC[m.sec]); })) add('tests', n, '#mix/u/' + un.id, 'Don’t mix these up: Unit ' + un.num, 'Pairs that look alike.');
      if (un.id === 'u4') { add('learn', n, '#sheet', 'Word-part decoder sheet', 'Prefixes, roots, and suffixes.'); }
    });
    add('learn', 0, '#tricks', 'Memory tricks', 'Little hooks that make it stick.');
    add('learn', 0, '#guide', 'Study guides', 'One page for each unit.');
    add('learn', 0, '#packet', 'Printable unit packets', 'Blank diagrams, notes, and a key.');
    add('learn', 0, '#plan', 'Study plan', 'Count down to your test.');
    add('practice', 0, '#warm', 'Daily warm-up', 'A few questions a day keeps it fresh.');
    add('practice', 0, '#review', 'Practice missed questions', 'Questions you missed wait here.');
    add('practice', 0, '#cards', 'Flashcards', 'Every deck.');
    add('practice', 0, '#progress', 'My progress', 'See what you have tried.');
    add('games', 0, '#join', 'Join a class game', 'Type the code on the board.');
    add('games', 0, '#solo', 'Play solo', 'Quiz games at your own pace.');
    add('games', 0, '#classgames', 'Run a class game', 'For teachers: put a game on the board.');
    arcadeTiles('').forEach(function (t) { add('games', 0, t.href, t.name, t.sub + ' (every open unit)'); });
    add('tests', 0, '#final', 'Practice final', 'Questions from every unit you pick.');
    add('tests', 0, '#practical', 'Lab practical', 'Label and name the parts.');
    add('tests', 0, '#mix', 'Don’t mix these up', 'Pairs that look alike.');
    add('tests', 0, '#test', 'Practice test (all units)', 'Mixed questions from everything.');
    add('tests', 0, '#exam', 'Test conditions', 'One try per question, like the real test.');
    add('tests', 0, '#write', 'Short answers', 'Write it in your own words.');
    add('tests', 0, '#print', 'Print a paper test', 'With an answer key.');
    return L;
  }
  function groupOf(hash) {
    var p = (hash || '#').replace(/^#\/?/, '').split('/'), k = p[0];
    if (k === 'g') return p[1];
    if (k === 'a') { var a = p[2]; return a === 'quiz' || a === 'life' ? 'tests' : 'practice'; }
    if (k === 's') return { sim: 'labs', practice: 'practice', quiz: 'tests', games: 'games' }[p[2]] || 'learn';
    if (k === 'arcade') return 'games';
    return { u: 'learn', guide: 'learn', packet: 'learn', sheet: 'learn', tricks: 'learn', plan: 'learn', warm: 'practice', review: 'practice', cards: 'practice', present: 'practice', progress: 'practice',
      x: 'labs', lab: 'labs', myo: 'labs', moves: 'labs', regions: 'labs', reg: 'labs', tissues: 'labs', join: 'games', solo: 'games', classgames: 'games',
      final: 'tests', practical: 'tests', mix: 'tests', test: 'tests', exam: 'tests', write: 'tests', print: 'tests' }[k.replace(/\?.*/, '')] || null;
  }
  function groupPage(g) { page(null, KG.hub(g)); document.title = (KG.GROUPS.filter(function (x) { return x.id === g; })[0] || { name: 'Activities' }).name + ' · ' + document.title.replace(/^.* · /, ''); }
  KG.init({ app: app, site: 'anatomy', units: openUnits().map(function (u) { return { n: parseFloat(u.num), name: u.name }; }), acts: kgActs, groupOf: groupOf, rerender: function () { route(); } });

  window.addEventListener('hashchange', route);
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === (location.hash || '#')) { e.preventDefault(); route(); } });
  route(); KG.sync();
})();
